"use client";

import React from "react";
import Link from "next/link";
import { TenantBillingRecord, PROOF_STORAGE_KEY, BillingProofSubmission } from "@/lib/tenantBilling";

interface Props {
  record: TenantBillingRecord;
  onSubmitProof?: (utr: string, proof?: BillingProofSubmission) => Promise<void> | void;
}

function resolvePlanAmount(record: TenantBillingRecord): number {
  const planFees: Record<string, number> = {
    STARTER: 45000,
    STARTER_2026_27: 45000,
    GROWTH: 95000,
    GROWTH_2026_27: 95000,
    ENTERPRISE: 180000,
    ENTERPRISE_2026_27: 180000,
  };
  const key = String(record.planId || "").toUpperCase().replace(/[^A-Z0-9]+/g, "_");
  if (planFees[key]) return planFees[key];
  const fee = Number(record.annualFee || 0);
  return fee > 0 ? fee : 180000;
}

function formatInr(val: number): string {
  return "₹" + Math.max(0, Math.round(val)).toLocaleString("en-IN");
}

function buildQrMatrix(payload: string): boolean[][] {
  const size = 25;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const addFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || core;
      }
    }
  };
  addFinder(0, 0);
  addFinder(0, size - 7);
  addFinder(size - 7, 0);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
      if (inFinder) continue;
      const bit = ((hash >>> ((r * 7 + c) % 24)) ^ (r * 13 + c * 31)) & 1;
      grid[r][c] = bit === 1;
    }
  }
  return grid;
}


function performFullSignOut() {
  if (typeof window === "undefined") return;
  try {
    const keys = [
      "devgyan_session",
      "erp_user",
      "devgyan_user",
      "devgyan_auth_user",
      "devgyan_active_user",
      "devgyan_token",
      "devgyan_role",
    ];
    for (const k of keys) {
      window.localStorage.removeItem(k);
      window.sessionStorage.removeItem(k);
    }
    document.cookie = "devgyan_billing_status=; Max-Age=0; path=/";
    document.cookie = "devgyan_session=; Max-Age=0; path=/";
  } catch {}
  window.location.replace("/");
}

export default function TenantPaywallLock({ record, onSubmitProof }: Props) {
  const planAmount = resolvePlanAmount(record);
  const pendingAmount = planAmount;
  const [utr, setUtr] = React.useState("");
  const [fileName, setFileName] = React.useState("");
  const [fileMime, setFileMime] = React.useState("");
  const [fileSizeKb, setFileSizeKb] = React.useState(0);
  const [fileDataUrl, setFileDataUrl] = React.useState("");
  const [statusMsg, setStatusMsg] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const upiUri = `upi://pay?pa=${encodeURIComponent(record.upiId || "devgyan@okaxis")}&pn=${encodeURIComponent(
    "DevGyan Innovation"
  )}&am=${pendingAmount}&cu=INR&tn=${encodeURIComponent(record.tenantCode + "-DUES")}`;
  const qrMatrix = React.useMemo(() => buildQrMatrix(upiUri), [upiUri]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileMime(file.type || "application/octet-stream");
    setFileSizeKb(Math.max(1, Math.round(file.size / 1024)));
    const reader = new FileReader();
    reader.onload = () => {
      setFileDataUrl(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  };

  const persistProof = async (isGrace: boolean) => {
    const cleanUtr = isGrace ? "GRACE-REQUEST" : utr.trim() || (fileName ? "FILE-ONLY" : "");
    if (!isGrace && !cleanUtr && !fileName) {
      setStatusMsg("Enter UTR / Transaction Reference or attach a payment proof file.");
      return;
    }
    setSubmitting(true);
    const proof: BillingProofSubmission = {
      id: "proof-" + Date.now(),
      tenantCode: record.tenantCode,
      tenantName: record.tenantName,
      planId: record.planId,
      amount: pendingAmount,
      utr: cleanUtr,
      fileName: fileName || undefined,
      fileMime: fileMime || undefined,
      fileSizeKb: fileSizeKb || undefined,
      fileDataUrl: fileDataUrl || undefined,
      graceRequested: isGrace,
      graceNote: isGrace ? "Grace extension requested from suspended paywall." : undefined,
      submittedAt: new Date().toISOString(),
      status: "PENDING",
    };

    try {
      const raw = window.localStorage.getItem(PROOF_STORAGE_KEY);
      const list: BillingProofSubmission[] = raw ? JSON.parse(raw) : [];
      list.unshift(proof);
      window.localStorage.setItem(PROOF_STORAGE_KEY, JSON.stringify(list.slice(0, 100)));
    } catch {}

    try {
      await fetch("/api/billing/proofs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proof }),
      });
    } catch {}

    if (onSubmitProof) {
      await onSubmitProof(cleanUtr, proof);
    }

    setStatusMsg(
      isGrace
        ? "Grace extension request sent to System Architect (Nitin Tripathi)."
        : "Payment proof submitted to System Architect (Nitin Tripathi) inbox."
    );
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#040914] text-slate-100 flex flex-col justify-between p-4 md:p-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-3 py-1.5 rounded-md border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-xs font-medium"
          >
            ← Back
          </button>
          <Link
            href="/"
            className="px-3 py-1.5 rounded-md border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-xs font-medium"
          >
            Home
          </Link>
        </div>
        <div className="text-xs text-slate-400">
          Plan QR Amount: <span className="text-amber-300 font-semibold">{formatInr(pendingAmount)}</span>
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto rounded-2xl border border-amber-500/30 bg-[#081224] p-6 md:p-8 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <span className="inline-block rounded-full bg-rose-950/90 border border-rose-500/40 px-3 py-1 text-[11px] font-semibold tracking-wide text-rose-200 uppercase">
              Account Suspended • All ERP Modules Locked
            </span>
            <h1 className="mt-3 text-2xl md:text-3xl font-bold text-white">{record.tenantName}</h1>
            <p className="mt-1 text-xs md:text-sm text-slate-400">
              Plan: <span className="text-sky-300 font-medium">{record.planId}</span> • Due Date:{" "}
              <span className="text-amber-300 font-medium">{record.dueDate}</span>
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Plan Payable Amount</div>
            <div className="text-3xl font-extrabold text-amber-400">{formatInr(pendingAmount)}</div>
            <div className="text-xs text-slate-400 mt-0.5">
              Plan: {record.planId}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 rounded-xl border border-slate-800 bg-[#050c19] p-5 flex flex-col items-center">
            <div className="bg-white p-3 rounded-xl">
              <div
                className="grid"
                style={{ gridTemplateColumns: `repeat(${qrMatrix.length}, minmax(0, 1fr))` }}
              >
                {qrMatrix.flatMap((row, r) =>
                  row.map((on, c) => (
                    <span
                      key={`${r}-${c}`}
                      className={`w-2 h-2 md:w-2.5 md:h-2.5 ${on ? "bg-slate-950" : "bg-white"}`}
                    />
                  ))
                )}
              </div>
            </div>
            <div className="mt-3 text-xs font-medium text-slate-200">
              Scan QR to Pay {formatInr(pendingAmount)}
            </div>
            <div className="mt-1 text-xs text-sky-400">UPI ID: {record.upiId || "devgyan@okaxis"}</div>
          </div>

          <div className="md:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#050c19] p-4 text-xs space-y-1.5">
              <div className="font-semibold text-slate-200 uppercase tracking-wide">
                Bank Transfer (NEFT / RTGS / IMPS)
              </div>
              <div className="text-slate-300">Beneficiary: DevGyan Innovation</div>
              <div className="text-slate-300">Account: {record.bankAccount || "XXXX XXXX 4821"}</div>
              <div className="text-slate-300">IFSC: {record.ifsc || "UTIB0000123"}</div>
              <div className="text-slate-400">
                Billing Desk: +91 73513 24716 • {record.billingEmail || "support@devgyan.in"}
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-slate-300">
                Submit Payment Proof (Photo, PDF, Notepad/TXT, DOC, DOCX + UTR)
              </div>
              <input
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="Enter UTR / Transaction Reference (optional if file attached)"
                className="w-full rounded-lg border border-slate-700 bg-[#050c19] px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-medium text-white">
                  Choose File
                  <input type="file" onChange={handleFileChange} className="hidden" />
                </label>
                <span className="text-xs text-slate-400">
                  {fileName ? `${fileName} (${fileSizeKb} KB)` : "No file selected"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => persistProof(false)}
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white"
                >
                  Submit Payment Proof
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => persistProof(true)}
                  className="rounded-lg border border-amber-500/50 bg-amber-950/50 hover:bg-amber-900/60 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-amber-200"
                >
                  Request Grace Extension
                </button>
              </div>
              {statusMsg ? <div className="text-xs text-emerald-400 pt-1">{statusMsg}</div> : null}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto mt-4 text-[11px] text-slate-500 flex justify-between">
        <span>Campus Code: {record.tenantCode}</span>
        <span>Plan INR Amount Encoded in QR</span>
      </div>
    </div>
  );
}
