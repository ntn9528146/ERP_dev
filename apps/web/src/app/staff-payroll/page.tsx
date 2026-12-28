"use client";

import React, { useEffect, useState } from "react";
import { useTenant } from "../../context/TenantContext";
import { canonicalSchoolKey } from "../../lib/schoolDirectorySync";
import ConfidentialGuard from "../../components/ConfidentialGuard";

interface PayrollRow {
  id: string;
  staffCode?: string;
  fullName?: string;
  name?: string;
  designation?: string;
  department?: string;
  dept?: string;
  grossSalary?: number;
  deductions?: number;
  payrollStatus?: string;
  schoolId?: string;
}

export default function StaffPayrollPage() {
  const { activeSchool } = useTenant();
  const schoolId = canonicalSchoolKey(activeSchool?.name || activeSchool?.id);
  const [rows, setRows] = useState<PayrollRow[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [grossSalary, setGrossSalary] = useState<string>("0");
  const [deductions, setDeductions] = useState<string>("0");
  const [payrollStatus, setPayrollStatus] = useState<string>("Approved");
  const [saving, setSaving] = useState(false);

  const loadSchoolPayroll = async () => {
    try {
      const res = await fetch(
        `/api/payroll?schoolId=${encodeURIComponent(schoolId)}&tenant=${encodeURIComponent(activeSchool?.name || "")}`,
        { cache: "no-store" }
      );
      const json = await res.json().catch(() => null);
      const list: PayrollRow[] = Array.isArray(json?.data) ? json.data : [];
      setRows(list);
      if (list.length > 0) {
        const current = list.find((r) => r.id === selectedId) || list[0];
        setSelectedId(current.id);
        setGrossSalary(String(current.grossSalary ?? 0));
        setDeductions(String(current.deductions ?? 0));
        setPayrollStatus(current.payrollStatus || "Draft");
      } else {
        setSelectedId("");
        setGrossSalary("0");
        setDeductions("0");
      }
    } catch {
      setRows([]);
    }
  };

  useEffect(() => {
    void loadSchoolPayroll();
    const onSync = () => void loadSchoolPayroll();
    window.addEventListener("devgyan:staff-updated", onSync);
    return () => window.removeEventListener("devgyan:staff-updated", onSync);
  }, [schoolId, activeSchool?.name]);

  const handleSelectEmployee = (id: string) => {
    setSelectedId(id);
    const emp = rows.find((r) => r.id === id);
    if (emp) {
      setGrossSalary(String(emp.grossSalary ?? 0));
      setDeductions(String(emp.deductions ?? 0));
      setPayrollStatus(emp.payrollStatus || "Draft");
    }
  };

  const handleSaveSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    try {
      await fetch("/api/payroll", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedId,
          schoolId,
          grossSalary: Number(grossSalary) || 0,
          deductions: Number(deductions) || 0,
          payrollStatus,
        }),
      });
      await loadSchoolPayroll();
      window.dispatchEvent(new CustomEvent("devgyan:staff-updated", { detail: { schoolId } }));
    } finally {
      setSaving(false);
    }
  };

  const grossNum = Number(grossSalary) || 0;
  const dedNum = Number(deductions) || 0;
  const netPayable = Math.max(0, grossNum - dedNum);

  return (
    <ConfidentialGuard>
      <div className="min-h-screen bg-[#030712] text-white py-8 px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="border-b border-gray-800 pb-4">
            <span className="text-xs font-mono text-cyan-400">TENANT ISOLATED • {schoolId}</span>
            <h1 className="text-2xl font-bold mt-1">Staff & Payroll Engine — {activeSchool?.name}</h1>
          </div>

          <form onSubmit={handleSaveSalary} className="grid grid-cols-1 md:grid-cols-5 gap-3 rounded-xl border border-gray-800 bg-[#0B1120] p-4 text-xs">
            <select value={selectedId} onChange={(e) => handleSelectEmployee(e.target.value)} className="rounded-lg border border-gray-700 bg-slate-950 px-3 py-2 text-white">
              {rows.length === 0 && <option value="">No registered staff in this school</option>}
              {rows.map((r) => (
                <option key={r.id} value={r.id}>{r.fullName || r.name} ({r.staffCode || r.id})</option>
              ))}
            </select>
            <input type="number" min="0" value={grossSalary} onChange={(e) => setGrossSalary(e.target.value)} placeholder="Gross Salary" className="rounded-lg border border-gray-700 bg-slate-950 px-3 py-2 text-white" />
            <input type="number" min="0" value={deductions} onChange={(e) => setDeductions(e.target.value)} placeholder="Deductions" className="rounded-lg border border-gray-700 bg-slate-950 px-3 py-2 text-white" />
            <select value={payrollStatus} onChange={(e) => setPayrollStatus(e.target.value)} className="rounded-lg border border-gray-700 bg-slate-950 px-3 py-2 text-white">
              <option value="Draft">Draft</option>
              <option value="Approved">Approved</option>
              <option value="Paid">Paid</option>
            </select>
            <button type="submit" disabled={saving || !selectedId} className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 font-bold text-white">
              {saving ? "Updating..." : "Update Salary"}
            </button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#0B1120]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#030712] text-gray-400 uppercase font-mono border-b border-gray-800">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Gross</th>
                  <th className="py-3 px-4">Deductions</th>
                  <th className="py-3 px-4">Net Payable</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {rows.length === 0 ? (
                  <tr><td colSpan={7} className="py-8 text-center text-gray-500 font-mono">No staff registered for {activeSchool?.name}.</td></tr>
                ) : (
                  rows.map((r) => {
                    const g = Number(r.grossSalary ?? 0);
                    const d = Number(r.deductions ?? 0);
                    return (
                      <tr key={r.id} onClick={() => handleSelectEmployee(r.id)} className="cursor-pointer hover:bg-gray-800/30">
                        <td className="py-3 px-4 font-mono text-cyan-400">{r.staffCode || r.id}</td>
                        <td className="py-3 px-4 font-semibold text-white">{r.fullName || r.name}</td>
                        <td className="py-3 px-4 text-gray-300">{r.department || r.dept}</td>
                        <td className="py-3 px-4 font-mono">₹{g.toLocaleString("en-IN")}</td>
                        <td className="py-3 px-4 font-mono text-rose-400">-₹{d.toLocaleString("en-IN")}</td>
                        <td className="py-3 px-4 font-mono text-emerald-400">₹{Math.max(0, g - d).toLocaleString("en-IN")}</td>
                        <td className="py-3 px-4">{r.payrollStatus || "Draft"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="text-xs font-mono text-gray-400">Selected Net Payable: ₹{netPayable.toLocaleString("en-IN")}</div>
        </div>
      </div>
    </ConfidentialGuard>
  );
}
