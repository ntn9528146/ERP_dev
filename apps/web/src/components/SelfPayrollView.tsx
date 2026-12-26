"use client";

import React, { useEffect, useState } from "react";
import LeavePanel from "@/components/LeavePanel";

interface SelfPayrollViewProps {
  schoolId: string;
  schoolName: string;
  userName: string;
  userEmail: string;
  userRole: string;
}

const NAME_KEY = "devgyan_faculty_display_name";

export default function SelfPayrollView({
  schoolId,
  schoolName,
  userName,
  userEmail,
  userRole,
}: SelfPayrollViewProps) {
  const [displayName, setDisplayName] = useState<string>("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(NAME_KEY) || "";
      if (saved.trim()) {
        setDisplayName(saved);
      } else if (userName && !userName.includes("Pending Setup")) {
        setDisplayName(userName);
      }
    } catch {}
  }, [userName]);

  const handleNameChange = (val: string) => {
    setDisplayName(val);
    try {
      if (val.trim()) localStorage.setItem(NAME_KEY, val);
      else localStorage.removeItem(NAME_KEY);
    } catch {}
    window.dispatchEvent(new CustomEvent("devgyan-faculty-name-change", { detail: val }));
  };

  const shownName = (displayName.trim() || userName || "Faculty Member").trim();
  const gross = 38000;
  const epf = Math.round(gross * 0.12);
  const tds = 0;
  const lop = 0;
  const netPay = gross - epf - tds - lop;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-cyan-400">
              Self-Service Payroll • {schoolName}
            </p>
            <h2 className="text-xl font-semibold text-white">
              {shownName.includes(userRole) ? shownName : `${shownName} (${userRole})`}
            </h2>
            <p className="text-xs text-slate-400">
              {userEmail || "Email not entered yet"} • Other staff salaries are restricted
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-emerald-950 px-3 py-1 text-xs text-emerald-300">
              Self-Scoped RBAC Active
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Set teacher name"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[11px] text-slate-400">Gross Salary</div>
            <div className="mt-1 text-lg font-semibold text-white">₹{gross.toLocaleString("en-IN")}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[11px] text-slate-400">EPF (12%)</div>
            <div className="mt-1 text-lg font-semibold text-amber-300">-₹{epf.toLocaleString("en-IN")}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[11px] text-slate-400">TDS</div>
            <div className="mt-1 text-lg font-semibold text-slate-200">₹{tds.toLocaleString("en-IN")}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-[11px] text-slate-400">LOP Deduction</div>
            <div className="mt-1 text-lg font-semibold text-slate-200">₹{lop.toLocaleString("en-IN")}</div>
          </div>
          <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/30 p-3">
            <div className="text-[11px] text-emerald-300">Net Payable</div>
            <div className="mt-1 text-lg font-semibold text-emerald-200">₹{netPay.toLocaleString("en-IN")}</div>
          </div>
        </div>
      </div>

      <LeavePanel
        schoolId={schoolId}
        schoolName={schoolName}
        userEmail={userEmail}
        userName={shownName}
        userRole={userRole}
      />
    </div>
  );
}
