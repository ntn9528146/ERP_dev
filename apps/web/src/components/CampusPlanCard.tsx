"use client";

import React, { useEffect, useState } from "react";
import { canViewPlanPricing, loadStaffRegistry } from "@/lib/staffDirectory";

interface CampusPlanCardProps {
  schoolId: string;
  schoolName: string;
  role: string;
}

interface PaymentLogEntry {
  id: string;
  planTier: string;
  billingCycle: string;
  amount: number;
  utr: string;
  paidAt: string;
}

const PLAN_KEY = "devgyan_campus_plan_v1_";
const PAY_KEY = "devgyan_campus_payments_v1_";

export default function CampusPlanCard({ schoolId, schoolName, role }: CampusPlanCardProps) {
  const [planTier, setPlanTier] = useState<"Starter" | "Growth Campus" | "Enterprise Multi-Campus">("Growth Campus");
  const [billingCycle, setBillingCycle] = useState<"Monthly" | "Annual">("Annual");
  const [staffCount, setStaffCount] = useState(0);
  const [payOpen, setPayOpen] = useState(false);
  const [upiId, setUpiId] = useState("devgyan.innovation@upi");
  const [utr, setUtr] = useState("");
  const [payments, setPayments] = useState<PaymentLogEntry[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setStaffCount(loadStaffRegistry(schoolId).length);
    try {
      const raw = localStorage.getItem(PLAN_KEY + schoolId);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.planTier) setPlanTier(parsed.planTier);
        if (parsed.billingCycle) setBillingCycle(parsed.billingCycle);
      }
      const pRaw = localStorage.getItem(PAY_KEY + schoolId);
      if (pRaw) setPayments(JSON.parse(pRaw));
    } catch {}
  }, [schoolId]);

  if (!canViewPlanPricing(role)) return null;

  const monthlyPrice =
    planTier === "Enterprise Multi-Campus"
      ? billingCycle === "Annual" ? 19999 : 24999
      : planTier === "Growth Campus"
        ? billingCycle === "Annual" ? 9999 : 12999
        : billingCycle === "Annual" ? 4999 : 6499;

  const payableAmount = billingCycle === "Annual" ? monthlyPrice * 12 : monthlyPrice;

  const savePlan = (nextTier: typeof planTier, nextCycle: typeof billingCycle) => {
    setPlanTier(nextTier);
    setBillingCycle(nextCycle);
    try {
      localStorage.setItem(PLAN_KEY + schoolId, JSON.stringify({ planTier: nextTier, billingCycle: nextCycle }));
      setMsg(`Updated plan to ${nextTier} (${nextCycle}).`);
    } catch {}
  };

  const recordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: PaymentLogEntry = {
      id: `PAY-${Date.now().toString().slice(-6)}`,
      planTier,
      billingCycle,
      amount: payableAmount,
      utr: utr.trim() || "UPI-PENDING-VERIFY",
      paidAt: new Date().toLocaleString("en-IN"),
    };
    const next = [entry, ...payments];
    setPayments(next);
    setUtr("");
    setPayOpen(false);
    setMsg(`Recorded ${entry.id} for ₹${payableAmount.toLocaleString("en-IN")}.`);
    try {
      localStorage.setItem(PAY_KEY + schoolId, JSON.stringify(next));
    } catch {}
  };

  const upiHref = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("DevGyan Innovation")}&am=${payableAmount}&cu=INR`;

  return (
    <section className="mx-auto max-w-6xl px-4 py-2 space-y-2">
      <div className="rounded-2xl border border-amber-700/50 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-amber-300">
            School Subscription & Payment • {schoolName}
          </p>
          <h2 className="text-base font-semibold text-white">
            {planTier} ({billingCycle}) — ₹{monthlyPrice.toLocaleString("en-IN")}/mo • Total ₹{payableAmount.toLocaleString("en-IN")}
          </h2>
          <p className="text-xs text-slate-400">
            Authorized for Principal, Director, Vice Principal, Admin, Accounts & Finance • Active Roster: {staffCount} staff
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(["Starter", "Growth Campus", "Enterprise Multi-Campus"] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => savePlan(tier, billingCycle)}
              className={`rounded px-3 py-1.5 border ${
                planTier === tier
                  ? "border-amber-400 bg-amber-500/20 text-amber-200 font-semibold"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              {tier}
            </button>
          ))}
          <button
            type="button"
            onClick={() => savePlan(planTier, billingCycle === "Annual" ? "Monthly" : "Annual")}
            className="rounded border border-cyan-600/60 bg-cyan-950/60 px-3 py-1.5 text-cyan-200"
          >
            Cycle: {billingCycle}
          </button>
          <button
            type="button"
            onClick={() => setPayOpen((v) => !v)}
            className="rounded bg-emerald-500 px-3.5 py-1.5 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            {payOpen ? "Close Payment" : "Pay / Upgrade Plan"}
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-700/60 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200">
          {msg}
        </div>
      )}

      {payOpen && (
        <form onSubmit={recordPayment} className="rounded-2xl border border-emerald-700/50 bg-slate-950/90 p-4 grid grid-cols-1 gap-3 md:grid-cols-4 text-xs">
          <input
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder="Receiver UPI ID"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white"
          />
          <input
            value={utr}
            onChange={(e) => setUtr(e.target.value)}
            placeholder="UTR / Transaction Ref"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white"
          />
          <a
            href={upiHref}
            className="flex items-center justify-center rounded border border-cyan-500/60 bg-cyan-950/60 px-3 py-2 font-medium text-cyan-200 hover:bg-cyan-900/60"
          >
            Open UPI App (₹{payableAmount.toLocaleString("en-IN")})
          </a>
          <button
            type="submit"
            className="rounded bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Confirm Payment Receipt
          </button>
        </form>
      )}

      {payments.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs space-y-1">
          <div className="font-semibold text-slate-200">Payment Receipts ({payments.length})</div>
          {payments.slice(0, 3).map((p) => (
            <div key={p.id} className="flex flex-wrap justify-between text-slate-400">
              <span>{p.id} • {p.planTier} ({p.billingCycle}) • UTR: {p.utr}</span>
              <span className="text-emerald-300">₹{p.amount.toLocaleString("en-IN")} • {p.paidAt}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
