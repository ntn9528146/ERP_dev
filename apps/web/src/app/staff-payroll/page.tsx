"use client";

import React, { useEffect, useMemo, useState } from "react";
import SelfPayrollView from "@/components/SelfPayrollView";
import { useTenant } from "../../context/TenantContext";
import SalaryDisbursementModal from "../../components/SalaryDisbursementModal";
import {
  getCurrentMonthInputValue,
  loadPayrollArchive,
  monthInputToPeriodLabel,
  periodLabelToMonthInput,
  savePayrollArchive,
  type SalaryDisbursementRecord,
} from "../../lib/payrollArchive";

interface PayrollRecord {
  id: string;
  staffId: string;
  name: string;
  designation: string;
  department: string;
  bankAccount: string;
  ifsc: string;
  basicPay: number;
  hra: number;
  da: number;
  specialAllowance: number;
  pfDeduction: number;
  taxDeduction: number;
  unpaidLeaveDays: number;
  status: "Disbursed" | "Approved" | "Draft";
  paymentDate: string;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const SEED_ARCHIVE: SalaryDisbursementRecord[] = [
  {
    id: "seed-2025-12",
    voucherNo: "PAY-2025-12-01",
    employeeId: "EMP-101",
    employeeName: "Nitin Tripathi",
    designation: "PGT Computer Science",
    department: "Computer Science & IT",
    period: "December 2025",
    year: 2025,
    basicSalary: 38000,
    allowances: 4500,
    deductions: 3200,
    netPayable: 39300,
    paymentMode: "NEFT / RTGS",
    disbursedBy: "Dr. R. K. Sharma (Principal)",
    referenceNo: "SBIN251200841",
    status: "Paid",
    disbursedAt: "31/12/2025",
  },
  {
    id: "seed-2026-08",
    voucherNo: "PAY-2026-08-01",
    employeeId: "EMP-102",
    employeeName: "Kavita Joshi",
    designation: "Senior Mathematics Faculty",
    department: "Academics",
    period: "August 2026",
    year: 2026,
    basicSalary: 36000,
    allowances: 3500,
    deductions: 2900,
    netPayable: 36600,
    paymentMode: "Bank Transfer",
    disbursedBy: "Accounts Desk",
    referenceNo: "HDFC260800192",
    status: "Paid",
    disbursedAt: "31/08/2026",
  },
  {
    id: "seed-2026-09",
    voucherNo: "PAY-2026-09-01",
    employeeId: "EMP-103",
    employeeName: "Rajesh Bisht",
    designation: "Lab Assistant",
    department: "Science & Robotics",
    period: "September 2026",
    year: 2026,
    basicSalary: 22000,
    allowances: 1800,
    deductions: 1600,
    netPayable: 22200,
    paymentMode: "UPI",
    disbursedBy: "Accounts Desk",
    referenceNo: "UTR260944110",
    status: "Paid",
    disbursedAt: "30/09/2026",
  },
  {
    id: "seed-2026-10",
    voucherNo: "PAY-2026-10-01",
    employeeId: "EMP-104",
    employeeName: "Sunita Rawat",
    designation: "Administrative Officer",
    department: "Administration",
    period: "October 2026",
    year: 2026,
    basicSalary: 28000,
    allowances: 2200,
    deductions: 2100,
    netPayable: 28100,
    paymentMode: "NEFT / RTGS",
    disbursedBy: "Dr. R. K. Sharma (Principal)",
    referenceNo: "ICIC261000553",
    status: "Paid",
    disbursedAt: "31/10/2026",
  },
];

const initialPayrollData: PayrollRecord[] = [
  {
    id: "PAY-2026-10-01",
    staffId: "DG-FAC-101",
    name: "Dr. Rajesh Sharma",
    designation: "Head of Department",
    department: "Computer Science & AI",
    bankAccount: "•••• •••• 4819",
    ifsc: "SBIN0001248",
    basicPay: 55000,
    hra: 16500,
    da: 11000,
    specialAllowance: 6500,
    pfDeduction: 6600,
    taxDeduction: 4500,
    unpaidLeaveDays: 0,
    status: "Disbursed",
    paymentDate: "2026-10-01",
  },
  {
    id: "PAY-2026-10-02",
    staffId: "DG-FAC-102",
    name: "Pooja Bhatt",
    designation: "Senior Faculty",
    department: "Mathematics & Computing",
    bankAccount: "•••• •••• 9924",
    ifsc: "HDFC0000312",
    basicPay: 46000,
    hra: 13800,
    da: 9200,
    specialAllowance: 4000,
    pfDeduction: 5520,
    taxDeduction: 2800,
    unpaidLeaveDays: 1,
    status: "Disbursed",
    paymentDate: "2026-10-01",
  },
  {
    id: "PAY-2026-10-03",
    staffId: "DG-FAC-103",
    name: "Manoj Joshi",
    designation: "Technical Coordinator",
    department: "Robotics & Embedded Systems",
    bankAccount: "•••• •••• 1042",
    ifsc: "PUNB0024900",
    basicPay: 42000,
    hra: 12600,
    da: 8400,
    specialAllowance: 3500,
    pfDeduction: 5040,
    taxDeduction: 2100,
    unpaidLeaveDays: 0,
    status: "Approved",
    paymentDate: "2026-10-04",
  },
  {
    id: "PAY-2026-10-04",
    staffId: "DG-FAC-104",
    name: "Kavita Sundaram",
    designation: "Assistant Professor",
    department: "Physics & Applied Science",
    bankAccount: "•••• •••• 7731",
    ifsc: "ICIC0000941",
    basicPay: 38000,
    hra: 11400,
    da: 7600,
    specialAllowance: 3000,
    pfDeduction: 4560,
    taxDeduction: 1500,
    unpaidLeaveDays: 2,
    status: "Approved",
    paymentDate: "2026-10-04",
  },
  {
    id: "PAY-2026-10-05",
    staffId: "DG-FAC-105",
    name: "Vikram Singh Negi",
    designation: "Sports Director",
    department: "Physical Education & Sports",
    bankAccount: "•••• •••• 3318",
    ifsc: "BARB0HALDWA",
    basicPay: 36000,
    hra: 10800,
    da: 7200,
    specialAllowance: 2500,
    pfDeduction: 4320,
    taxDeduction: 1200,
    unpaidLeaveDays: 0,
    status: "Draft",
    paymentDate: "Pending Run",
  },
];

export default function StaffPayrollPage() {
  const __tenant = useTenant();
  const activeSchool = __tenant.activeSchool;
  const currentUser = __tenant.currentUser;
  const roleUpper = String(currentUser?.role || "TEACHER").toUpperCase();
  const isOrgPayrollAdmin = ["DEVELOPER", "SUPER_ADMIN", "DIRECTOR", "PRINCIPAL"].includes(roleUpper);

  if (!isOrgPayrollAdmin) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <SelfPayrollView
          schoolId={activeSchool?.id || "default-school"}
          schoolName={activeSchool?.name || "Active School"}
          userName={currentUser?.name || "Faculty Member"}
          userEmail={currentUser?.email || ""}
          userRole={roleUpper}
        />
      </main>
    );
  }

  

  if (!isOrgPayrollAdmin) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <SelfPayrollView
          schoolId={activeSchool?.id || "default-school"}
          schoolName={activeSchool?.name || "Active School"}
          userName={currentUser?.name || "Faculty Member"}
          userEmail={currentUser?.email || ""}
          userRole={roleUpper}
        />
      </main>
    );
  }

  

  const [payrollArchive, setPayrollArchive] = useState<SalaryDisbursementRecord[]>(SEED_ARCHIVE);
  const [payrollHydrated, setPayrollHydrated] = useState(false);

  const [selectedPayrollPeriod, setSelectedPayrollPeriod] = useState<string>("December 2026");
  const [selectedPayrollYear, setSelectedPayrollYear] = useState<string>("2026");
  const [selectedPayrollMonth, setSelectedPayrollMonth] = useState<string>("December");
  const [payrollCalendarYm, setPayrollCalendarYm] = useState<string>("2026-12");
  const [showAllPayrollHistory, setShowAllPayrollHistory] = useState<boolean>(false);
  const [showSalaryModal, setShowSalaryModal] = useState(false);

  const [payrolls, setPayrolls] = useState<PayrollRecord[]>(initialPayrollData);
  const [selectedMonth, setSelectedMonth] = useState("December 2026");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [viewingSlip, setViewingSlip] = useState<PayrollRecord | null>(null);
  const [showRunPayrollModal, setShowRunPayrollModal] = useState(false);

  // STRICT_PAYROLL_TENANT_SYNC
  useEffect(() => {
    const saved = loadPayrollArchive();
    if (saved.length > 0) setPayrollArchive(saved);
    const currentYm = getCurrentMonthInputValue();
    const currentLabel = monthInputToPeriodLabel(currentYm);
    const [mName, yStr] = currentLabel.split(" ");
    setPayrollCalendarYm(currentYm);
    setSelectedPayrollPeriod(currentLabel);
    setSelectedMonth(currentLabel);
    if (yStr) setSelectedPayrollYear(yStr);
    if (mName) setSelectedPayrollMonth(mName);
    setPayrollHydrated(true);
  }, []);

  const calculateGross = (p: PayrollRecord) => p.basicPay + p.hra + p.da + p.specialAllowance;
  const calculateLOP = (p: PayrollRecord) => Math.round((p.basicPay / 30) * p.unpaidLeaveDays);
  const calculateTotalDeductions = (p: PayrollRecord) =>
    p.pfDeduction + p.taxDeduction + calculateLOP(p);
  const calculateNetPay = (p: PayrollRecord) => calculateGross(p) - calculateTotalDeductions(p);

  const totalGrossDisbursement = payrolls.reduce((acc, curr) => acc + calculateGross(curr), 0);
  const totalNetDisbursement = payrolls.reduce((acc, curr) => acc + calculateNetPay(curr), 0);
  const totalPFAccumulated = payrolls.reduce((acc, curr) => acc + curr.pfDeduction, 0);
  const totalTDS = payrolls.reduce((acc, curr) => acc + curr.taxDeduction, 0);

  const filteredPayrolls = payrolls.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.staffId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "All" || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const periodOptions = useMemo(() => {
    const baseYear = Number(selectedPayrollYear) || 2026;
    const all = new Set<string>([
      ...MONTHS.map((m) => `${m} ${baseYear}`),
      ...MONTHS.map((m) => `${m} 2026`),
      ...payrollArchive.map((r) => r.period),
      selectedPayrollPeriod,
    ]);
    return Array.from(all).sort((a, b) => {
      const [mA, yA] = a.split(" ");
      const [mB, yB] = b.split(" ");
      const yd = Number(yB || 0) - Number(yA || 0);
      if (yd !== 0) return yd;
      return MONTHS.indexOf(mB as (typeof MONTHS)[number]) - MONTHS.indexOf(mA as (typeof MONTHS)[number]);
    });
  }, [payrollArchive, selectedPayrollPeriod, selectedPayrollYear]);

  const archiveYears = useMemo(() => {
    return Array.from(
      new Set(["2026", "2025", "2024", ...payrollArchive.map((r) => String(r.year))])
    ).sort((a, b) => Number(b) - Number(a));
  }, [payrollArchive]);

  const filteredArchiveRecords = useMemo(() => {
    if (showAllPayrollHistory) return payrollArchive;
    return payrollArchive.filter((r) => {
      const [mName, yStr] = r.period.split(" ");
      const yearMatch =
        selectedPayrollYear === "ALL" ||
        String(r.year) === selectedPayrollYear ||
        yStr === selectedPayrollYear;
      const monthMatch = selectedPayrollMonth === "ALL" || mName === selectedPayrollMonth;
      return yearMatch && monthMatch;
    });
  }, [payrollArchive, showAllPayrollHistory, selectedPayrollYear, selectedPayrollMonth]);

  const totalNetFiltered = filteredArchiveRecords.reduce(
    (acc, r) => acc + (Number(r.netPayable) || 0),
    0
  );
  const paidFilteredCount = filteredArchiveRecords.filter((r) => r.status === "Paid").length;

  const syncFromYearMonth = (nextYear: string, nextMonth: string) => {
    setShowAllPayrollHistory(false);
    setSelectedPayrollYear(nextYear);
    setSelectedPayrollMonth(nextMonth);
    if (nextYear !== "ALL" && nextMonth !== "ALL") {
      const mIdx = MONTHS.indexOf(nextMonth as (typeof MONTHS)[number]);
      const ym = `${nextYear}-${String((mIdx >= 0 ? mIdx : 0) + 1).padStart(2, "0")}`;
      const label = monthInputToPeriodLabel(ym);
      setPayrollCalendarYm(ym);
      setSelectedPayrollPeriod(label);
      setSelectedMonth(label);
    } else if (nextYear !== "ALL") {
      const fallbackMonth = nextMonth === "ALL" ? "December" : nextMonth;
      const label = `${fallbackMonth} ${nextYear}`;
      setSelectedPayrollPeriod(label);
      setSelectedMonth(label);
    }
  };

  const syncFromCalendar = (ym: string) => {
    if (!ym) return;
    const [yStr, mStr] = ym.split("-");
    const mName = MONTHS[Math.min(11, Math.max(0, (Number(mStr) || 1) - 1))];
    const label = monthInputToPeriodLabel(ym);
    setShowAllPayrollHistory(false);
    setPayrollCalendarYm(ym);
    setSelectedPayrollYear(yStr);
    setSelectedPayrollMonth(mName);
    setSelectedPayrollPeriod(label);
    setSelectedMonth(label);
  };

  const handleRunPayroll = () => {
    setPayrolls(
      payrolls.map((p) => ({
        ...p,
        status: "Disbursed",
        paymentDate: "2026-12-21",
      }))
    );
    setShowRunPayrollModal(false);
    alert(`Monthly Payroll for ${selectedMonth} computed and disbursed to bank gateway!`);
  };
  return (
    <div className="min-h-screen bg-[#030712] text-white py-10 px-6 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/50">
                MODULE 04 • FINANCIAL OPERATIONS
              </span>
              <span className="text-xs text-gray-500 font-mono">[{activeSchool.name}]</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Staff &amp; Payroll Engine</h1>
            <p className="text-gray-400 text-sm mt-1">
              Automated salary computation, statutory compliance (PF, ESI, TDS), LOP sync &amp; direct electronic bank slips.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Payroll Cycle Period"
              value={selectedPayrollPeriod}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedPayrollPeriod(val);
                setSelectedMonth(val);
                const [mName, yStr] = val.trim().split(/\s+/);
                const mIdx = MONTHS.indexOf((mName || "December") as (typeof MONTHS)[number]);
                const yr = yStr || "2026";
                setSelectedPayrollYear(yr);
                setSelectedPayrollMonth(mName || "December");
                setShowAllPayrollHistory(false);
                if (mIdx >= 0) {
                  setPayrollCalendarYm(`${yr}-${String(mIdx + 1).padStart(2, "0")}`);
                }
              }}
              className="rounded-lg border border-cyan-700/60 bg-[#030712] px-3 py-2 text-xs font-mono text-cyan-200"
            >
              {periodOptions.map((periodOpt) => (
                <option key={periodOpt} value={periodOpt}>
                  {periodOpt}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowRunPayrollModal(true)}
              className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 font-semibold text-xs text-white shadow-lg shadow-cyan-500/20 transition-all"
            >
              ⚡ Run Monthly Payroll
            </button>

            <button
              type="button"
              onClick={() => setShowSalaryModal(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs hover:bg-emerald-400"
            >
              + Record Salary Disbursement
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800">
            <span className="text-xs text-gray-400 font-medium">Net Payout This Cycle</span>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              ₹{totalNetDisbursement.toLocaleString("en-IN")}
            </div>
            <span className="text-xs text-emerald-500 font-mono mt-2 block">100% Direct Bank Transfer</span>
          </div>

          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800">
            <span className="text-xs text-gray-400 font-medium">Gross Institutional Cost</span>
            <div className="text-2xl font-black text-white mt-1">
              ₹{totalGrossDisbursement.toLocaleString("en-IN")}
            </div>
            <span className="text-xs text-gray-400 font-mono mt-2 block">Basic + HRA + DA + Allowances</span>
          </div>

          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800">
            <span className="text-xs text-gray-400 font-medium">EPF Statutory Remittance</span>
            <div className="text-2xl font-black text-cyan-400 mt-1">
              ₹{totalPFAccumulated.toLocaleString("en-IN")}
            </div>
            <span className="text-xs text-cyan-400 font-mono mt-2 block">12% Employee Contribution</span>
          </div>

          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800">
            <span className="text-xs text-gray-400 font-medium">Income Tax (TDS) Holding</span>
            <div className="text-2xl font-black text-amber-400 mt-1">
              ₹{totalTDS.toLocaleString("en-IN")}
            </div>
            <span className="text-xs text-amber-500 font-mono mt-2 block">Form 16 Real-Time Ledger</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-900/40 p-4 rounded-xl border border-gray-800">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-1 max-w-xl">
            <input
              type="text"
              placeholder="Search faculty name, staff ID, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#030712] border border-gray-800 rounded-lg px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-400 flex-1"
            />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-[#030712] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Statuses</option>
              <option value="Disbursed">Disbursed</option>
              <option value="Approved">Approved</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <div className="text-xs text-gray-400 font-mono">
            Roster: <span className="text-cyan-400 font-bold">{filteredPayrolls.length}</span> staff entries
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-900/30">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-gray-950/80 text-gray-400 uppercase font-mono border-b border-gray-800 text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Staff ID &amp; Name</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Gross Salary</th>
                <th className="py-3.5 px-4">Deductions (PF+Tax+LOP)</th>
                <th className="py-3.5 px-4">Net Payable</th>
                <th className="py-3.5 px-4">Bank Account</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 font-medium">
              {filteredPayrolls.map((row) => {
                const gross = calculateGross(row);
                const deductions = calculateTotalDeductions(row);
                const net = calculateNetPay(row);
                return (
                  <tr key={row.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="text-white font-semibold">{row.name}</div>
                      <div className="text-[11px] font-mono text-cyan-400">
                        {row.staffId} • {row.designation}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-300 text-xs">{row.department}</td>
                    <td className="py-3 px-4 font-mono text-white font-semibold">
                      ₹{gross.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4 font-mono text-rose-400 text-xs">
                      -₹{deductions.toLocaleString("en-IN")}
                      {row.unpaidLeaveDays > 0 && (
                        <span className="block text-[10px] text-gray-500">
                          LOP: {row.unpaidLeaveDays} day(s)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-emerald-400 font-bold text-sm">
                      ₹{net.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4 font-mono text-gray-400 text-[11px]">
                      <div>{row.bankAccount}</div>
                      <div className="text-[10px] text-gray-500">{row.ifsc}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          row.status === "Disbursed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : row.status === "Approved"
                            ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setViewingSlip(row)}
                        className="px-3 py-1 rounded bg-gray-800 hover:bg-gray-700 text-cyan-300 text-xs font-semibold"
                      >
                        📄 View Slip
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#0B1120] overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-cyan-300">
                Salary Disbursement &amp; Multi-Year Payroll Archive
              </h3>
              <p className="text-[11px] text-gray-400">
                {showAllPayrollHistory
                  ? `Showing All Archived Years (${filteredArchiveRecords.length} vouchers)`
                  : `Filtered Period: ${selectedPayrollMonth === "ALL" ? "All Months" : selectedPayrollMonth} ${selectedPayrollYear === "ALL" ? "All Years" : selectedPayrollYear} • ${filteredArchiveRecords.length} matching vouchers • Net Payout: ₹${totalNetFiltered.toLocaleString("en-IN")} • Paid: ${paidFilteredCount}`}
                {payrollHydrated ? "" : " • Syncing..."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Payroll Year"
                value={selectedPayrollYear}
                onChange={(e) => syncFromYearMonth(e.target.value, selectedPayrollMonth)}
                className="rounded-lg border border-gray-700 bg-[#030712] px-3 py-1.5 text-xs text-white"
              >
                <option value="ALL">All Years</option>
                {archiveYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>

              <select
                aria-label="Payroll Month"
                value={selectedPayrollMonth}
                onChange={(e) => syncFromYearMonth(selectedPayrollYear, e.target.value)}
                className="rounded-lg border border-gray-700 bg-[#030712] px-3 py-1.5 text-xs text-white"
              >
                <option value="ALL">All Months</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <input
                type="month"
                aria-label="Payroll Calendar Picker"
                value={payrollCalendarYm}
                onChange={(e) => syncFromCalendar(e.target.value)}
                className="rounded-lg border border-cyan-700/60 bg-[#030712] px-2.5 py-1.5 text-xs font-mono text-cyan-200"
              />

              <button
                type="button"
                onClick={() => setShowAllPayrollHistory((v) => !v)}
                className="px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-900 text-gray-200 text-xs font-semibold hover:bg-gray-800"
              >
                {showAllPayrollHistory ? "Apply Filter" : "All History"}
              </button>

              <button
                type="button"
                onClick={() => setShowSalaryModal(true)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-extrabold text-xs hover:bg-emerald-400"
              >
                + Record Salary
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#030712] text-gray-400 font-mono uppercase text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-2.5 px-4">Voucher</th>
                  <th className="py-2.5 px-4">Employee &amp; Role</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Period</th>
                  <th className="py-2.5 px-4">Gross / Ded.</th>
                  <th className="py-2.5 px-4">Net Payable</th>
                  <th className="py-2.5 px-4">Mode &amp; Ref</th>
                  <th className="py-2.5 px-4">Disbursed By</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {filteredArchiveRecords.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 text-center text-gray-400 font-mono">
                      No salary disbursements found for the selected Year/Month. Click &quot;+ Record Salary&quot; or &quot;All History&quot;.
                    </td>
                  </tr>
                ) : (
                  filteredArchiveRecords.map((r) => {
                    const gross = (Number(r.basicSalary) || 0) + (Number(r.allowances) || 0);
                    return (
                      <tr key={r.id} className="hover:bg-slate-900/40">
                        <td className="py-2.5 px-4 font-mono text-cyan-400">{r.voucherNo}</td>
                        <td className="py-2.5 px-4 text-white font-semibold">
                          {r.employeeName}{" "}
                          <span className="text-gray-400 font-normal">
                            ({r.employeeId} • {r.designation})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-gray-300">{r.department}</td>
                        <td className="py-2.5 px-4 text-gray-200 font-medium">{r.period}</td>
                        <td className="py-2.5 px-4 font-mono text-gray-300">
                          ₹{gross.toLocaleString("en-IN")} /{" "}
                          <span className="text-rose-300">
                            -₹{(Number(r.deductions) || 0).toLocaleString("en-IN")}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-emerald-400 font-bold">
                          ₹{(Number(r.netPayable) || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-2.5 px-4 text-gray-300">
                          {r.paymentMode} • <span className="font-mono">{r.referenceNo}</span>
                        </td>
                        <td className="py-2.5 px-4 text-gray-300">{r.disbursedBy}</td>
                        <td className="py-2.5 px-4 font-semibold text-amber-300">{r.status}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {viewingSlip && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1120] border border-gray-800 rounded-3xl max-w-2xl w-full p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-start border-b border-gray-800 pb-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  DEVGYAN INNOVATION • SALARY ADVICE
                </div>
                <h3 className="text-xl font-bold text-white mt-1">{activeSchool.name}</h3>
                <p className="text-xs text-gray-400">Official Payslip for {selectedMonth}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingSlip(null)}
                className="w-8 h-8 rounded-full bg-gray-800 text-gray-400 hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-200"
              >
                🖨 Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setViewingSlip(null)}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold"
              >
                Close Advice
              </button>
            </div>
          </div>
        </div>
      )}

      {showRunPayrollModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1120] border border-gray-800 rounded-3xl max-w-md w-full p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold text-white">Execute Payroll Run</h3>
              <button
                type="button"
                onClick={() => setShowRunPayrollModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-gray-300">
              Authorize disbursement for{" "}
              <span className="text-cyan-400 font-bold">{selectedMonth}</span> under{" "}
              <span className="text-white font-semibold">{activeSchool.name}</span>.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRunPayrollModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRunPayroll}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-500 text-white text-xs font-bold"
              >
                Confirm &amp; Disburse
              </button>
            </div>
          </div>
        </div>
      )}

      <SalaryDisbursementModal
        open={showSalaryModal}
        onClose={() => setShowSalaryModal(false)}
        archive={payrollArchive}
        defaultPeriod={selectedPayrollPeriod || periodLabelToMonthInput(payrollCalendarYm)}
        onSave={(rec) => {
          const next = [rec, ...payrollArchive];
          setPayrollArchive(next);
          savePayrollArchive(next);
          setShowAllPayrollHistory(false);
          setSelectedPayrollYear(String(rec.year));
          setSelectedPayrollMonth(rec.period.split(" ")[0] || "ALL");
          setPayrollCalendarYm(periodLabelToMonthInput(rec.period));
          setSelectedPayrollPeriod(rec.period);
          setSelectedMonth(rec.period);
        }}
      />
    </div>
  );
}
