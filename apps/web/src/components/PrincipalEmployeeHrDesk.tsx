"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  StaffMemberRecord,
  getRoleFacilities,
  loadStaffRegistry,
} from "@/lib/staffDirectory";
import {
  ANNUAL_LEAVE_QUOTA,
  LeaveRequest,
  loadLeaveRequests,
} from "@/lib/leaveWorkflow";

interface PrincipalEmployeeHrDeskProps {
  schoolId: string;
  schoolName: string;
  role: string;
}

export default function PrincipalEmployeeHrDesk({
  schoolId,
  schoolName,
  role,
}: PrincipalEmployeeHrDeskProps) {
  const facilities = getRoleFacilities(role);
  const [staff, setStaff] = useState<StaffMemberRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);

  const refresh = () => {
    setStaff(loadStaffRegistry(schoolId));
    setLeaves(loadLeaveRequests().filter((l) => l.schoolId === schoolId));
  };

  useEffect(() => {
    refresh();
    window.addEventListener("devgyan-staff-registry-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("devgyan-staff-registry-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [schoolId]);

  const rows = useMemo(() => {
    return staff.map((emp) => {
      const empLeaves = leaves.filter(
        (l) =>
          (emp.email && l.applicantEmail?.toLowerCase() === emp.email.toLowerCase()) ||
          l.applicantName?.toLowerCase() === emp.name.toLowerCase()
      );
      const taken = empLeaves
        .filter((l) => l.status === "APPROVED")
        .reduce((acc, l) => acc + (Number(l.days) || 0), 0);
      const pending = empLeaves
        .filter((l) => l.status === "PENDING")
        .reduce((acc, l) => acc + (Number(l.days) || 0), 0);
      const remaining = Math.max(0, ANNUAL_LEAVE_QUOTA - taken);
      const gross = Number(emp.grossSalary) || 0;
      const epf = Math.round(gross * 0.12);
      const netPay = gross - epf;

      return { emp, taken, pending, remaining, gross, epf, netPay };
    });
  }, [staff, leaves]);

  if (!facilities.isAuthority) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-4">
      <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Campus Leave & Salary Ledger • {schoolName}
            </h2>
            <p className="text-xs text-slate-400">
              Full payroll & {ANNUAL_LEAVE_QUOTA}-day leave summary for employees registered in this school.
            </p>
          </div>
          <span className="rounded bg-emerald-950/70 border border-emerald-700/50 px-3 py-1 text-xs text-emerald-200">
            {rows.length} Employee Record(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-3">Employee</th>
                <th className="py-2 pr-3">Post / Dept</th>
                <th className="py-2 pr-3">Gross Salary</th>
                <th className="py-2 pr-3">EPF (12%)</th>
                <th className="py-2 pr-3">Net Pay</th>
                <th className="py-2 pr-3">Leave Taken</th>
                <th className="py-2 pr-3">Pending</th>
                <th className="py-2">Remaining ({ANNUAL_LEAVE_QUOTA}d)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-slate-500">
                    No employee salary or leave records yet for {schoolName}.
                  </td>
                </tr>
              ) : (
                rows.map(({ emp, taken, pending, remaining, gross, epf, netPay }) => (
                  <tr key={emp.id}>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-white">{emp.name}</div>
                      <div className="text-[11px] text-slate-400">{emp.email}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div>{emp.designation}</div>
                      <div className="text-[11px] text-cyan-300">{emp.role} • {emp.department}</div>
                    </td>
                    <td className="py-2.5 pr-3">₹{gross.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-3 text-amber-300">-₹{epf.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-3 font-semibold text-emerald-300">
                      ₹{netPay.toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 pr-3">{taken}d</td>
                    <td className="py-2.5 pr-3 text-amber-300">{pending}d</td>
                    <td className="py-2.5 font-semibold text-cyan-300">{remaining}d</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
