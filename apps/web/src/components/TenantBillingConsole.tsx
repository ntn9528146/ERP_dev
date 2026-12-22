"use client";

import React from "react";
import { BillingProofSubmission, computeEffectiveStatus, defaultBillingRecords, mergeWithDefaultRecords, PROOF_STORAGE_KEY, STORAGE_KEY, TenantBillingRecord, BillingPlanId } from "@/lib/tenantBilling";

function formatInr(val: number): string {
  return "₹" + Math.max(0, Math.round(val)).toLocaleString("en-IN");
}

function readSelectedTenantToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const select = document.querySelector("header select") as HTMLSelectElement | null;
    if (select && select.value) return select.value.trim().toLowerCase();
    const text = (document.querySelector("header")?.textContent || "").toLowerCase();
    if (text.includes("aps")) return "aps";
    if (text.includes("nainital") || text.includes("dps")) return "dps";
    if (text.includes("arihant") || text.includes("jais")) return "jais";
  } catch {}
  return "";
}

function matchesSelectedTenant(record: TenantBillingRecord, token: string): boolean {
  if (!token || token === "all") return true;
  const hay = `${record.tenantCode} ${record.tenantName}`.toLowerCase();
  if (token.includes("aps")) return hay.includes("aps");
  if (token.includes("dps") || token.includes("nainital")) return hay.includes("dps") || hay.includes("nainital");
  if (token.includes("jais") || token.includes("arihant")) return hay.includes("arihant") || hay.includes("jais");
  return hay.includes(token);
}

function setBillingCookie(status: string) {
  if (typeof document === "undefined") return;
  document.cookie = `devgyan_billing_status=${encodeURIComponent(status)}; path=/; max-age=86400`;
}

export default function TenantBillingConsole() {
  const [records, setRecords] = React.useState<TenantBillingRecord[]>(() => {
    if (typeof window === "undefined") return mergeWithDefaultRecords([]);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return mergeWithDefaultRecords(raw ? JSON.parse(raw) : defaultBillingRecords());
    } catch {
      return mergeWithDefaultRecords([]);
    }
  });

  const [selectedToken, setSelectedToken] = React.useState<string>(() => readSelectedTenantToken());
  const [showAllSchools, setShowAllSchools] = React.useState<boolean>(false);
  const [proofs, setProofs] = React.useState<BillingProofSubmission[]>([]);
  const [toast, setToast] = React.useState<string>("");
  const [previewProof, setPreviewProof] = React.useState<BillingProofSubmission | null>(null);

  const syncProofs = React.useCallback(async () => {
    let localList: BillingProofSubmission[] = [];
    try {
      const raw = window.localStorage.getItem(PROOF_STORAGE_KEY);
      localList = raw ? JSON.parse(raw) : [];
    } catch {}

    try {
      const res = await fetch("/api/billing/proofs", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const apiList: BillingProofSubmission[] = Array.isArray(data?.proofs) ? data.proofs : [];
        const map = new Map<string, BillingProofSubmission>();
        for (const item of localList) map.set(item.id, item);
        for (const item of apiList) map.set(item.id, item);
        const merged = Array.from(map.values()).sort((a, b) =>
          String(b.submittedAt || "").localeCompare(String(a.submittedAt || ""))
        );
        setProofs(merged);
        return;
      }
    } catch {}
    setProofs(localList);
  }, []);

  React.useEffect(() => {
    const syncHeader = () => setSelectedToken(readSelectedTenantToken());
    syncHeader();
    syncProofs();
    document.addEventListener("change", syncHeader, true);
    window.addEventListener("storage", syncProofs);
    const timer = window.setInterval(() => {
      syncHeader();
      syncProofs();
    }, 2000);
    return () => {
      document.removeEventListener("change", syncHeader, true);
      window.removeEventListener("storage", syncProofs);
      window.clearInterval(timer);
    };
  }, [syncProofs]);

  const saveRecords = (next: TenantBillingRecord[]) => {
    const merged = mergeWithDefaultRecords(next);
    setRecords(merged);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      const anySuspended = merged.some((r) => computeEffectiveStatus(r) === "SUSPENDED");
      setBillingCookie(anySuspended ? "SUSPENDED" : "ACTIVE");

    try {
      const mapRaw = window.localStorage.getItem("devgyan_billing_status_map_v1");
      const map = mapRaw ? JSON.parse(mapRaw) : {};
      for (const rec of merged) {
        map[rec.tenantCode] = rec.status;
        map[rec.tenantName] = rec.status;
        map[rec.tenantName.toLowerCase()] = rec.status;
      }
window.localStorage.setItem("devgyan_billing_status_map_v1", JSON.stringify(map));
      window.dispatchEvent(new Event("devgyan-billing-updated"));
    } catch {}
  
    } catch {}
  };

  const visibleRecords = showAllSchools
    ? records
    : records.filter((r) => matchesSelectedTenant(r, selectedToken));

  const tableRows = visibleRecords.length > 0 ? visibleRecords : records.slice(0, 1);

  const visibleProofs = showAllSchools
    ? proofs
    : proofs.filter((p) =>
        matchesSelectedTenant(
          {
            tenantCode: p.tenantCode,
            tenantName: p.tenantName,
            planId: p.planId as BillingPlanId,
            annualFee: p.amount,
            paidAmount: 0,
            dueDate: p.submittedAt,
            billingEmail: "",
            billingWhatsApp: "",
            upiId: "",
            bankAccount: "",
            ifsc: "",
            status: "ACTIVE",
            alertChannelLog: [],
          },
          selectedToken
        )
      );

  
  const isProofCampusActive = React.useCallback(
    (proof: BillingProofSubmission) => {
      const target = records.find(
        (r) =>
          r.tenantCode === proof.tenantCode ||
          r.tenantName.toLowerCase() === String(proof.tenantName || "").toLowerCase()
      );
      return target ? computeEffectiveStatus(target) === "ACTIVE" : false;
    },
    [records]
  );

  const handlePlanChange = (tenantCode: string, planId: string) => {
    const feeMap: Record<string, number> = {
      STARTER: 45000,
      STARTER_2026_27: 45000,
      GROWTH: 95000,
      GROWTH_2026_27: 95000,
      ENTERPRISE_2026_27: 180000,
    };
    const next = records.map((r) =>
      r.tenantCode === tenantCode ? { ...r, planId: planId as BillingPlanId, annualFee: feeMap[planId] || r.annualFee } : r
    );
    saveRecords(next);
  };

  const handleToggleSuspend = (tenantCode: string, suspend: boolean) => {
    const next = records.map((r) =>
      r.tenantCode === tenantCode
        ? { ...r, status: suspend ? ("SUSPENDED" as const) : ("ACTIVE" as const) }
        : r
    );
    saveRecords(next);
    setToast(suspend ? "School suspended & QR paywall enforced." : "School reactivated & pending proofs approved.");

    if (!suspend) {
      setProofs((prev) => {
        const updated = prev.map((p) =>
          p.tenantCode === tenantCode ||
          p.tenantName.toLowerCase() ===
            (records.find((r) => r.tenantCode === tenantCode)?.tenantName || "").toLowerCase()
            ? { ...p, status: "APPROVED" as const }
            : p
        );
        try {
          window.localStorage.setItem(PROOF_STORAGE_KEY, JSON.stringify(updated));
        for (const item of updated) {
          if (item.status === "APPROVED") {
            fetch("/api/billing/proofs", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: item.id, status: "APPROVED" }),
            }).catch(() => {});
          }
        }
        } catch {}
        return updated;
      });
    }

  };

  const handleMarkPaid = (tenantCode: string) => {
    const next = records.map((r) =>
      r.tenantCode === tenantCode
        ? { ...r, paidAmount: r.annualFee, status: "ACTIVE" as const }
        : r
    );
    saveRecords(next);
    setToast("Marked full paid & active.");
  };

  const handleProofDecision = async (proof: BillingProofSubmission, status: "APPROVED" | "REJECTED") => {
    const nextProofs = proofs.map((p) => (p.id === proof.id ? { ...p, status } : p));
    setProofs(nextProofs);
    try {
      window.localStorage.setItem(PROOF_STORAGE_KEY, JSON.stringify(nextProofs));
    } catch {}
    try {
      await fetch("/api/billing/proofs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: proof.id, status }),
      });
    } catch {}

    if (status === "APPROVED") {
      const nextRecords = records.map((r) =>
        r.tenantCode === proof.tenantCode ||
        r.tenantName.toLowerCase() === proof.tenantName.toLowerCase()
          ? { ...r, paidAmount: r.annualFee, status: "ACTIVE" as const }
          : r
      );
      saveRecords(nextRecords);
      setToast(`Approved proof for ${proof.tenantName} & unlocked access.`);
    } else {
      setToast(`Rejected proof for ${proof.tenantName}.`);
    }
  };

  const handleViewFile = (proof: BillingProofSubmission) => {
    setPreviewProof(proof);
  };

  const handleDownloadFile = (proof: BillingProofSubmission) => {
    const a = document.createElement("a");
    if (proof.fileDataUrl) {
      a.href = proof.fileDataUrl;
      a.download = proof.fileName || `${proof.tenantCode}-proof`;
    } else {
      const content = `DevGyan Payment Proof\nSchool: ${proof.tenantName}\nUTR: ${proof.utr}\nAmount: ${proof.amount}\nSubmitted: ${proof.submittedAt}`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      a.href = URL.createObjectURL(blob);
      a.download = proof.fileName || `${proof.tenantCode}-proof.txt`;
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#071122] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              SaaS Subscription, 7-Day Dunning & Suspension Control
            </div>
            <h2 className="text-lg font-bold text-white">
              School Plan & Payment Enforcement{" "}
              <span className="text-xs font-normal text-slate-400">
                ({showAllSchools ? `All ${records.length} Campuses` : `Scoped: ${tableRows[0]?.tenantName || "Selected Campus"}`})
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAllSchools((v) => !v)}
              className="rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs text-slate-200"
            >
              {showAllSchools ? "Show Selected School Only" : `Show All (${records.length})`}
            </button>
            <button
              type="button"
              onClick={() => syncProofs()}
              className="rounded-md border border-sky-500/40 bg-sky-950/50 hover:bg-sky-900/60 px-3 py-1.5 text-xs text-sky-200"
            >
              Refresh Proofs
            </button>
          </div>
        </div>

        {toast ? <div className="mb-3 text-xs text-emerald-400">{toast}</div> : null}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-3">School</th>
                <th className="py-2 px-3">Plan</th>
                <th className="py-2 px-3">Fee / Paid</th>
                <th className="py-2 px-3">Due Date</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 pl-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {tableRows.map((r) => {
                const eff = computeEffectiveStatus(r);
                const balance = Math.max(0, r.annualFee - r.paidAmount);
                return (
                  <tr key={r.tenantCode}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">{r.tenantName}</div>
                      <div className="text-[11px] text-slate-400">
                        {r.billingEmail} • {r.billingWhatsApp}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={r.planId}
                        onChange={(e) => handlePlanChange(r.tenantCode, e.target.value)}
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                      >
                        <option value="STARTER_2026_27">Starter (₹45,000)</option>
                        <option value="GROWTH_2026_27">Growth (₹95,000)</option>
                        <option value="ENTERPRISE_2026_27">Enterprise 2026-27 (₹1,80,000)</option>
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <div>
                        {formatInr(r.paidAmount)} / {formatInr(r.annualFee)}
                      </div>
                      <div className="text-[11px] text-amber-300">Balance: {formatInr(balance)}</div>
                    </td>
                    <td className="py-3 px-3">{r.dueDate}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                          eff === "SUSPENDED"
                            ? "bg-rose-950 text-rose-300 border border-rose-500/40"
                            : "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                        }`}
                      >
                        {eff}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleMarkPaid(r.tenantCode)}
                        className="rounded bg-emerald-700 hover:bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white"
                      >
                        Mark Full Paid
                      </button>
                      {eff === "SUSPENDED" ? (
                        <button
                          type="button"
                          onClick={() => handleToggleSuspend(r.tenantCode, false)}
                          className="rounded bg-sky-600 hover:bg-sky-500 px-2.5 py-1 text-xs font-medium text-white"
                        >
                          Reactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleSuspend(r.tenantCode, true)}
                          className="rounded bg-rose-700 hover:bg-rose-600 px-2.5 py-1 text-xs font-medium text-white"
                        >
                          Suspend School
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#071122] p-5">
        <div className="flex items-center justify-between gap-2 mb-3"><h3 className="text-sm font-bold uppercase tracking-wider text-sky-300 mb-3">
          Architect Action & Payment Proof Inbox ({visibleProofs.length})
        </h3><button type="button" onClick={() => { const next = proofs.filter((p) => p.status === "PENDING"); setProofs(next); try { window.localStorage.setItem(PROOF_STORAGE_KEY, JSON.stringify(next)); } catch {} }} className="rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300">Clear Resolved</button></div>
        {visibleProofs.length === 0 ? (
          <div className="text-xs text-slate-400">
            No payment proof receipts submitted for the selected school yet.
          </div>
        ) : (
          <div className="space-y-3">
            {visibleProofs.map((proof) => (
              <div
                key={proof.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#040b17] p-3.5 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">
                    {proof.tenantName} • {formatInr(proof.amount)} • UTR: {proof.utr}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {new Date(proof.submittedAt).toLocaleString()} •{" "}
                    {proof.graceRequested ? "Grace Extension Requested" : "Payment Proof"}
                    {proof.fileName ? ` • File: ${proof.fileName} (${proof.fileSizeKb || 1} KB)` : ""}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleViewFile(proof)}
                      className="rounded border border-sky-500/40 bg-sky-950/60 hover:bg-sky-900 px-2.5 py-1 text-[11px] text-sky-200"
                    >
                      View File
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(proof)}
                      className="rounded border border-emerald-500/40 bg-emerald-950/60 hover:bg-emerald-900 px-2.5 py-1 text-[11px] text-emerald-200"
                    >
                      Download File
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                    {proof.status === "PENDING" && isProofCampusActive(proof) ? "APPROVED" : proof.status}
                  </span>
                  <button
                    type="button"
                    disabled={proof.status === "APPROVED" || isProofCampusActive(proof)}
                    onClick={() => handleProofDecision(proof, "APPROVED")}
                    className="rounded bg-emerald-600 hover:bg-emerald-500 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Approve & Unlock
                  </button>
                  <button
                    type="button"
                    onClick={() => handleProofDecision(proof, "REJECTED")}
                    className="rounded border border-slate-600 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-xs text-slate-200"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewProof ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#071122] p-5 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-sm font-bold text-white">
                  {previewProof.fileName || "Payment Proof Receipt"}
                </div>
                <div className="text-xs text-slate-400">
                  {previewProof.tenantName} • UTR: {previewProof.utr} • {formatInr(previewProof.amount)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
              >
                Close ✕
              </button>
            </div>
            <div className="mt-4 max-h-[65vh] overflow-auto rounded-lg border border-slate-800 bg-[#040a16] p-3">
              {previewProof.fileDataUrl && previewProof.fileDataUrl.startsWith("data:image/") ? (
                <img
                  src={previewProof.fileDataUrl}
                  alt={previewProof.fileName || "Receipt"}
                  className="mx-auto max-h-[58vh] rounded object-contain"
                />
              ) : previewProof.fileDataUrl && previewProof.fileDataUrl.startsWith("data:application/pdf") ? (
                <iframe
                  src={previewProof.fileDataUrl}
                  title="PDF Receipt"
                  className="h-[58vh] w-full rounded"
                />
              ) : (
                <pre className="whitespace-pre-wrap text-xs text-slate-200">
                  {previewProof.fileDataUrl && previewProof.fileDataUrl.includes(",")
                    ? decodeURIComponent(escape(atob(previewProof.fileDataUrl.split(",")[1] || "")))
                    : `DevGyan Payment Proof\nCampus: ${previewProof.tenantName}\nUTR: ${previewProof.utr}\nAmount: ${previewProof.amount}\nStatus: ${previewProof.status}`}
                </pre>
              )}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownloadFile(previewProof)}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Download File
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
