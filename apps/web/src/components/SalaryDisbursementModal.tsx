"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  getCurrentMonthInputValue,
  monthInputToPeriodLabel,
  periodLabelToMonthInput,
  REGISTERED_STAFF_ROSTER,
  SCHOOL_DEPARTMENTS,
  type RegisteredStaffMember,
  type SalaryDisbursementRecord,
} from "../lib/payrollArchive";

interface Props {
  open: boolean;
  onClose: () => void;
  archive: SalaryDisbursementRecord[];
  defaultPeriod?: string;
  onSave: (record: SalaryDisbursementRecord) => void;
}

export default function SalaryDisbursementModal({
  open,
  onClose,
  archive,
  defaultPeriod,
  onSave,
}: Props) {
  const staffRoster = useMemo<RegisteredStaffMember[]>(() => {
    const map = new Map<string, RegisteredStaffMember>();
    for (const s of REGISTERED_STAFF_ROSTER) {
      map.set(s.employeeId, s);
    }
    for (const r of archive) {
      if (r.employeeId && r.employeeName && !map.has(r.employeeId)) {
        map.set(r.employeeId, {
          employeeId: r.employeeId,
          employeeName: r.employeeName,
          designation: r.designation || "Staff",
          department: r.department || "Academics",
          baseSalary: r.basicSalary || 25000,
        });
      }
    }
    return Array.from(map.values());
  }, [archive]);

  const departmentOptions = useMemo<string[]>(() => {
    const set = new Set<string>(SCHOOL_DEPARTMENTS);
    for (const s of staffRoster) {
      if (s.department) set.add(s.department);
    }
    return Array.from(set);
  }, [staffRoster]);

  const initialStaff = staffRoster[0];
  const [monthValue, setMonthValue] = useState<string>(() =>
    defaultPeriod ? periodLabelToMonthInput(defaultPeriod) : getCurrentMonthInputValue()
  );
  const [employeeId, setEmployeeId] = useState<string>(initialStaff?.employeeId || "EMP-101");
  const [employeeName, setEmployeeName] = useState<string>(initialStaff?.employeeName || "");
  const [designation, setDesignation] = useState<string>(initialStaff?.designation || "PGT Faculty");
  const [department, setDepartment] = useState<string>(initialStaff?.department || "Academics");
  const [basicSalary, setBasicSalary] = useState<string>(String(initialStaff?.baseSalary || 35000));
  const [allowances, setAllowances] = useState<string>("3000");
  const [deductions, setDeductions] = useState<string>("2400");
  const [paymentMode, setPaymentMode] = useState<SalaryDisbursementRecord["paymentMode"]>("NEFT / RTGS");
  const [disbursedBy, setDisbursedBy] = useState<string>("Dr. R. K. Sharma (Principal)");
  const [referenceNo, setReferenceNo] = useState<string>("");
  const [status, setStatus] = useState<SalaryDisbursementRecord["status"]>("Paid");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (open) {
      setError("");
      setMonthValue(
        defaultPeriod ? periodLabelToMonthInput(defaultPeriod) : getCurrentMonthInputValue()
      );
    }
  }, [open, defaultPeriod]);

  if (!open) return null;

  const selectStaffById = (id: string) => {
    const member = staffRoster.find((m) => m.employeeId === id);
    if (!member) return;
    setEmployeeId(member.employeeId);
    setEmployeeName(member.employeeName);
    setDesignation(member.designation);
    setDepartment(member.department);
    setBasicSalary(String(member.baseSalary));
  };

  const selectStaffByName = (name: string) => {
    const member = staffRoster.find((m) => m.employeeName === name);
    if (!member) return;
    setEmployeeId(member.employeeId);
    setEmployeeName(member.employeeName);
    setDesignation(member.designation);
    setDepartment(member.department);
    setBasicSalary(String(member.baseSalary));
  };

  const shiftMonth = (deltaMonths: number) => {
    const [yStr, mStr] = monthValue.split("-");
    const base = new Date(Number(yStr) || new Date().getFullYear(), (Number(mStr) || 1) - 1 + deltaMonths, 1);
    const nextYm = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, "0")}`;
    setMonthValue(nextYm);
  };

  const periodLabel = monthInputToPeriodLabel(monthValue);
  const basicNum = Math.max(0, Number(basicSalary) || 0);
  const allowNum = Math.max(0, Number(allowances) || 0);
  const dedNum = Math.max(0, Number(deductions) || 0);
  const netPayable = Math.max(0, basicNum + allowNum - dedNum);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!employeeName.trim() || !disbursedBy.trim()) {
      setError("Employee selection and disbursing authority are required.");
      return;
    }

    const year = Number(monthValue.split("-")[0]) || new Date().getFullYear();
    const seq = String(archive.length + 1).padStart(2, "0");

    const record: SalaryDisbursementRecord = {
      id: String(Date.now()),
      voucherNo: `PAY-${year}-${seq}`,
      employeeId,
      employeeName: employeeName.trim(),
      designation: designation.trim() || "Staff",
      department,
      period: periodLabel,
      year,
      basicSalary: basicNum,
      allowances: allowNum,
      deductions: dedNum,
      netPayable,
      paymentMode,
      disbursedBy: disbursedBy.trim(),
      referenceNo: referenceNo.trim() || "PENDING-REF",
      status,
      disbursedAt: new Date().toLocaleDateString("en-GB"),
    };

    onSave(record);
    setReferenceNo("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0B1120] border border-gray-700 rounded-2xl max-w-2xl w-full p-6 text-xs text-white space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-cyan-300">
              Employee Salary Disbursement Entry
            </h3>
            <p className="text-[11px] text-gray-400">
              Period: {periodLabel} • Registered staff ID &amp; name stay synced automatically.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white text-base">
            ✕
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-700 bg-rose-950/60 p-2.5 text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-gray-300 mb-1">Payroll Calendar (Month &amp; Year) *</label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-2 text-gray-200 hover:bg-gray-800"
                  title="Previous Month"
                >
                  ‹
                </button>
                <input
                  type="month"
                  required
                  value={monthValue}
                  onChange={(e) => setMonthValue(e.target.value || getCurrentMonthInputValue())}
                  className="w-full rounded-lg border border-cyan-700/60 bg-[#030712] px-2.5 py-2 font-mono text-cyan-200"
                />
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-2 text-gray-200 hover:bg-gray-800"
                  title="Next Month"
                >
                  ›
                </button>
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Employee ID *</label>
              <select
                value={employeeId}
                onChange={(e) => selectStaffById(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
              >
                {staffRoster.map((m) => (
                  <option key={m.employeeId} value={m.employeeId}>
                    {m.employeeId}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Employee Name (Registered) *</label>
              <select
                value={employeeName}
                onChange={(e) => selectStaffByName(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              >
                {staffRoster.map((m) => (
                  <option key={m.employeeId} value={m.employeeName}>
                    {m.employeeName} ({m.employeeId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 mb-1">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Department *</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              >
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-gray-800 bg-slate-900/60 p-3">
            <div>
              <label className="block text-gray-300 mb-1">Basic Salary (INR)</label>
              <input
                type="number"
                min="0"
                value={basicSalary}
                onChange={(e) => setBasicSalary(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">HRA / Allowances</label>
              <input
                type="number"
                min="0"
                value={allowances}
                onChange={(e) => setAllowances(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">PF / TDS / LOP</label>
              <input
                type="number"
                min="0"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Net Payable (Auto)</label>
              <input
                type="text"
                readOnly
                value={`₹${netPayable.toLocaleString("en-IN")}`}
                className="w-full rounded-lg border border-emerald-700/60 bg-slate-950 px-3 py-2 font-mono text-emerald-300 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 mb-1">Disbursed By (Authorized Signatory) *</label>
              <input
                type="text"
                required
                value={disbursedBy}
                onChange={(e) => setDisbursedBy(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) =>
                  setPaymentMode(e.target.value as SalaryDisbursementRecord["paymentMode"])
                }
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              >
                <option value="NEFT / RTGS">NEFT / RTGS</option>
                <option value="IMPS">IMPS</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-1">UTR / Transaction / Cheque Ref</label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. SBIN000123456"
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Disbursement Status</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as SalaryDisbursementRecord["status"])
                }
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-500 text-black font-extrabold">
              Save Salary Disbursement
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
