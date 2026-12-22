"use client";
import React from "react";
import { buildUpiQrUrl, TenantBillingRecord } from "@/lib/tenantBilling";

export default function TenantPaywallLock({
  record,
  onSubmitProof,
}: {
  record: TenantBillingRecord;
  onSubmitProof: (utr: string) => void;
}) {
  const [utr, setUtr] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const due = Math.max(0, record.annualFee - record.paidAmount);

  return (
    <div className="fixed inset-0 z-50 bg-[#050913]/95 backdrop-blur-md text-slate-100 flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-3xl w-full rounded-3xl border border-amber-500/40 bg-slate-900/95 p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-rose-500/20 border border-rose-500/40 px-3 py-1 text-xs font-semibold text-rose-300">
              SERVICE SUSPENDED • SUBSCRIPTION LOCKED
            </span>
            <h1 className="text-2xl font-bold text-white mt-2">{record.tenantName}</h1>
            <p className="text-sm text-slate-400">
              Plan: <strong className="text-cyan-300">{record.planId}</strong> • Due Date: <strong className="text-amber-300">{record.dueDate}</strong>
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Outstanding Balance</div>
            <div className="text-3xl font-extrabold text-amber-400">₹{due.toLocaleString("en-IN")}</div>
            <div className="text-[11px] text-slate-400">
              Paid: ₹{record.paidAmount.toLocaleString("en-IN")} / ₹{record.annualFee.toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col items-center rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-3">
            <img
              src={buildUpiQrUrl(record)}
              alt="UPI Payment QR Code"
              className="h-48 w-48 rounded-xl bg-white p-2"
            />
            <div className="text-xs text-slate-300 font-medium">Scan QR with GPay / PhonePe / Paytm / Bank App</div>
            <div className="text-xs font-mono text-cyan-300">UPI ID: {record.upiId}</div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-1.5 text-xs">
              <div className="font-semibold text-slate-200 uppercase tracking-wider">NEFT / RTGS / IMPS Transfer</div>
              <div className="text-slate-300">Beneficiary: <strong>DevGyan Innovation</strong></div>
              <div className="text-slate-300">Account: <span className="font-mono">{record.bankAccount}</span></div>
              <div className="text-slate-300">IFSC: <span className="font-mono">{record.ifsc}</span></div>
              <div className="text-slate-300">Support Desk: <strong>+91 73513 24716</strong></div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-slate-300">Submit UTR / Transaction Reference for Verification</label>
              <div className="flex gap-2">
                <input
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="Enter 12-digit UTR / Receipt No."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!utr.trim()) return;
                    onSubmitProof(utr.trim());
                    setSubmitted(true);
                  }}
                  className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Submit Proof
                </button>
              </div>
              {submitted && (
                <p className="text-xs text-emerald-400">
                  Payment proof logged. System Architect will verify & unlock access shortly.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
