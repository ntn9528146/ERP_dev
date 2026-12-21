export interface SalaryDisbursementRecord {
  id: string;
  voucherNo: string;
  employeeId: string;
  employeeName: string;
  designation: string;
  department: string;
  period: string; // e.g. "December 2026"
  year: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netPayable: number;
  paymentMode: "NEFT / RTGS" | "IMPS" | "UPI" | "Bank Transfer" | "Cheque" | "Cash";
  disbursedBy: string;
  referenceNo: string;
  status: "Paid" | "Pending" | "On Hold";
  disbursedAt: string;
}

export interface RegisteredStaffMember {
  employeeId: string;
  employeeName: string;
  designation: string;
  department: string;
  baseSalary: number;
}

export const SCHOOL_DEPARTMENTS = [
  "Academics",
  "Administration",
  "Accounts & Finance",
  "Science & Robotics",
  "Computer Science & IT",
  "Sports & Physical Education",
  "Library",
  "Transport",
  "Hostel & Warden",
  "Examination Cell",
  "Support & Housekeeping",
  "Security",
] as const;

export const REGISTERED_STAFF_ROSTER: RegisteredStaffMember[] = [
  {
    employeeId: "EMP-101",
    employeeName: "Nitin Tripathi",
    designation: "PGT Computer Science",
    department: "Computer Science & IT",
    baseSalary: 38000,
  },
  {
    employeeId: "EMP-102",
    employeeName: "Kavita Joshi",
    designation: "Senior Mathematics Faculty",
    department: "Academics",
    baseSalary: 36000,
  },
  {
    employeeId: "EMP-103",
    employeeName: "Rajesh Bisht",
    designation: "Lab Assistant",
    department: "Science & Robotics",
    baseSalary: 22000,
  },
  {
    employeeId: "EMP-104",
    employeeName: "Sunita Rawat",
    designation: "Administrative Officer",
    department: "Administration",
    baseSalary: 28000,
  },
  {
    employeeId: "EMP-105",
    employeeName: "Deepak Negi",
    designation: "Accountant",
    department: "Accounts & Finance",
    baseSalary: 26000,
  },
  {
    employeeId: "EMP-106",
    employeeName: "Meena Pant",
    designation: "Librarian",
    department: "Library",
    baseSalary: 21000,
  },
  {
    employeeId: "EMP-107",
    employeeName: "Vikram Bohra",
    designation: "Physical Education Teacher",
    department: "Sports & Physical Education",
    baseSalary: 27000,
  },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const STORAGE_KEY = "devgyan_payroll_archive_v1";

export function getCurrentYearPeriod(): string {
  const now = new Date();
  return `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;
}

export function getCurrentMonthInputValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function monthInputToPeriodLabel(ym: string): string {
  const [yStr, mStr] = ym.split("-");
  const year = Number(yStr) || new Date().getFullYear();
  const monthIdx = Math.min(11, Math.max(0, (Number(mStr) || 1) - 1));
  return `${MONTH_NAMES[monthIdx]} ${year}`;
}

export function periodLabelToMonthInput(period: string): string {
  const parts = period.trim().split(/\s+/);
  const monthIdx = MONTH_NAMES.indexOf(parts[0]);
  const year = Number(parts[1]) || new Date().getFullYear();
  if (monthIdx === -1) return getCurrentMonthInputValue();
  return `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
}

export function buildPayrollPeriods(archivedRecords: SalaryDisbursementRecord[]): string[] {
  const nowYear = new Date().getFullYear();
  const currentYearPeriods = MONTH_NAMES.map((m) => `${m} ${nowYear}`);

  const historicalPeriods = Array.from(
    new Set(archivedRecords.map((r) => r.period).filter(Boolean))
  ).sort((a, b) => {
    const [mA, yA] = a.split(" ");
    const [mB, yB] = b.split(" ");
    const yearDiff = Number(yB || 0) - Number(yA || 0);
    if (yearDiff !== 0) return yearDiff;
    return MONTH_NAMES.indexOf(mB) - MONTH_NAMES.indexOf(mA);
  });

  return Array.from(new Set([...currentYearPeriods, ...historicalPeriods]));
}

export function loadPayrollArchive(): SalaryDisbursementRecord[] {
  const defaults: SalaryDisbursementRecord[] = [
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

  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaults;
  } catch {
    return defaults;
  }
}

export function savePayrollArchive(records: SalaryDisbursementRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}
