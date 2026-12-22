"use client";
import React from "react";
import {
  BillingPlanId,
  computeEffectiveStatus,
  daysUntil,
  defaultBillingRecords,
  PLAN_CATALOG,
  STORAGE_KEY,
  TenantBillingRecord,
} from "@/lib/tenantBilling";

export default function TenantBillingConsole({ activeTenantName }: { activeTenantName?: string }) {
  const [records, setRecords] = React.useState<TenantBillingRecord[]>(() => {
    if (typeof window === "undefined") return defaultBillingRecords();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultBillingRecords();
    } catch {
      return defaultBillingRecords();
    }
  });
  const [toast, setToast] = React.useState("");

  const persist = (next: TenantBillingRecord[]) => {
    setRecords(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      const anySuspended = next.some((item: { status: string }) => item.status === "SUSPENDED");
      document.cookie = `devgyan_billing_status=${anySuspended ? "SUSPENDED" : "ACTIVE"}; path=/; SameSite=Lax`;
    }
  };

  const updateRecord = (code: string, patch: Partial<TenantBillingRecord>) => {
    const next = records.map((r) => {
      if (r.tenantCode !== code) return r;
      const merged = { ...r, ...patch };
      return merged;
    });
    persist(next);
  };

  const runDunning = async (force = false) => {
    const res = await fetch("/api/billing/dunning", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenants: records, force }),
    });
    const data = await res.json();
    const now = new Date().toLocaleString("en-IN");
    const sentCodes = new Set((data.results || []).map((x: { tenantCode: string }) => x.tenantCode));
    const next = records.map((r) =>
      sentCodes.has(r.tenantCode)
        ? {
            ...r,
            lastAlertSentAt: now,
            alertChannelLog: [...r.alertChannelLog.slice(-4), `Email+WhatsApp @ ${now}`],
          }
        : r
    );
    persist(next);
    setToast(`Dispatched ${data.dispatched || 0} Email + WhatsApp alerts.`);
  };

  return (
    <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            SaaS Subscription, 7-Day Dunning & Suspension Control
          </div>
          <h3 className="text-lg font-bold text-white">
            School Plan & Payment Enforcement {activeTenantName ? `• ${activeTenantName}` : ""}
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runDunning(false)}
            className="rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            Auto-Send ≤7-Day Alerts (Email + WA)
          </button>
          <button
            type="button"
            onClick={() => runDunning(true)}
            className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            Send Test Alert Now
          </button>
        </div>
      </div>

      {toast && <div className="text-xs text-emerald-400 font-medium">{toast}</div>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 pr-3">School</th>
              <th className="py-2 pr-3">Plan</th>
              <th className="py-2 pr-3">Fee / Paid</th>
              <th className="py-2 pr-3">Due Date</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 text-right">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {records.map((r) => {
              const eff = computeEffectiveStatus(r);
              const due = Math.max(0, r.annualFee - r.paidAmount);
              const d = daysUntil(r.dueDate);
              return (
                <tr key={r.tenantCode}>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-white">{r.tenantName}</div>
                    <div className="text-[11px] text-slate-400">{r.billingEmail} • {r.billingWhatsApp}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={r.planId}
                      onChange={(e) => {
                        const planId = e.target.value as BillingPlanId;
                        updateRecord(r.tenantCode, { planId, annualFee: PLAN_CATALOG[planId].defaultFee });
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                    >
                      <option value="STARTER">Starter</option>
                      <option value="GROWTH">Growth</option>
                      <option value="ENTERPRISE_2026_27">Enterprise 2026-27</option>
                    </select>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="text-slate-200">₹{r.paidAmount.toLocaleString("en-IN")} / ₹{r.annualFee.toLocaleString("en-IN")}</div>
                    <div className="text-[11px] text-amber-300">Balance: ₹{due.toLocaleString("en-IN")}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <input
                      type="date"
                      value={r.dueDate}
                      onChange={(e) => updateRecord(r.tenantCode, { dueDate: e.target.value })}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                    />
                    <div className="text-[11px] text-slate-400">{d <= 7 ? `Alert window (${d}d)` : `${d}d left`}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${eff === "SUSPENDED" ? "bg-rose-500/20 text-rose-300" : eff === "PARTIAL_DUE" || eff === "DUE_SOON" ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                      {eff}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => updateRecord(r.tenantCode, { paidAmount: r.annualFee, status: "ACTIVE" })}
                      className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-emerald-200 hover:bg-emerald-500/30"
                    >
                      Mark Full Paid
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateRecord(r.tenantCode, {
                          status: eff === "SUSPENDED" ? "ACTIVE" : "SUSPENDED",
                        })
                      }
                      className={`rounded-lg px-2.5 py-1 font-semibold ${eff === "SUSPENDED" ? "bg-cyan-500 text-slate-950" : "bg-rose-500/20 border border-rose-500/40 text-rose-200"}`}
                    >
                      {eff === "SUSPENDED" ? "Reactivate" : "Suspend School"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
