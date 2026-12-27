"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  StaffMemberRecord,
  getRoleFacilities,
  loadStaffRegistry,
} from "@/lib/staffDirectory";

interface CampusStaffLedgerProps {
  schoolId: string;
  schoolName: string;
  role: string;
}

export default function CampusStaffLedger({
  schoolId,
  schoolName,
  role,
}: CampusStaffLedgerProps) {
  const facilities = getRoleFacilities(role);
  const [rows, setRows] = useState<StaffMemberRecord[]>([]);
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("ALL");

  const refresh = () => setRows(loadStaffRegistry(schoolId));

  useEffect(() => {
    refresh();
    window.addEventListener("devgyan-staff-registry-updated", refresh);
    return () => window.removeEventListener("devgyan-staff-registry-updated", refresh);
  }, [schoolId]);

  const departments = useMemo(() => {
    const set = new Set(rows.map((r) => r.department).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const deptOk = dept === "ALL" || r.department === dept;
      const qOk =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q);
      return deptOk && qOk;
    });
  }, [rows, query, dept]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-4 space-y-3">
      <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Registered Campus Employees • {schoolName}
            </h2>
            <p className="text-xs text-slate-400">
              {facilities.canViewAllStaff
                ? "Full campus employee ledger scoped to your token."
                : "Self-scoped faculty view."}
            </p>
          </div>
          <span className="rounded bg-cyan-950/70 border border-cyan-700/50 px-3 py-1 text-xs font-medium text-cyan-200">
            Staff Count: {filtered.length} member(s)
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ID, email or post..."
            className="w-full max-w-xs rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
          />
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === "ALL" ? "All Departments" : d}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Name & Post</th>
                <th className="py-2 pr-3">Department</th>
                <th className="py-2 pr-3">Contact</th>
                <th className="py-2 pr-3">Qualification / Exp</th>
                <th className="py-2 pr-3">Workload</th>
                <th className="py-2 pr-3">Salary</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-slate-500">
                    No registered employees in this campus yet. Complete token self-registration above.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-mono text-cyan-300">{r.employeeId}</td>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-white">{r.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {r.designation} • {r.role}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">{r.department}</td>
                    <td className="py-2.5 pr-3">
                      <div>{r.email}</div>
                      <div className="text-[11px] text-slate-400">{r.phone}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div>{r.qualification}</div>
                      <div className="text-[11px] text-slate-400">{r.experience}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div>{r.workload}</div>
                      <div className="text-[11px] text-slate-400">{r.classesAssigned}</div>
                    </td>
                    <td className="py-2.5 pr-3">₹{(r.grossSalary || 0).toLocaleString("en-IN")}</td>
                    <td className="py-2.5">
                      <span className="rounded bg-emerald-950 px-2 py-0.5 text-emerald-300">
                        {r.status}
                      </span>
                    </td>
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
