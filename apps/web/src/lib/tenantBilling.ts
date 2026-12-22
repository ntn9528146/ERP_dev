export type BillingProofStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface BillingProofSubmission {
  id: string;
  tenantCode: string;
  tenantName: string;
  planId: string;
  amount: number;
  utr: string;
  fileName?: string;
  fileMime?: string;
  fileSizeKb?: number;
  fileDataUrl?: string;
  graceRequested?: boolean;
  graceNote?: string;
  submittedAt: string;
  status: BillingProofStatus;
}

export const PROOF_STORAGE_KEY = "devgyan_billing_proofs_v1";

export type BillingPlanId = "STARTER" | "GROWTH" | "ENTERPRISE_2026_27";
export type BillingStatus = "ACTIVE" | "DUE_SOON" | "PARTIAL_DUE" | "SUSPENDED";

export interface TenantBillingRecord {
  tenantCode: string;
  tenantName: string;
  planId: BillingPlanId;
  annualFee: number;
  paidAmount: number;
  dueDate: string; // YYYY-MM-DD
  billingEmail: string;
  billingWhatsApp: string;
  upiId: string;
  bankAccount: string;
  ifsc: string;
  status: BillingStatus;
  lastAlertSentAt?: string;
  alertChannelLog: string[];
  paymentRef?: string;
}

export const PLAN_CATALOG: Record<BillingPlanId, { label: string; defaultFee: number; seats: string }> = {
  STARTER: { label: "Starter Campus", defaultFee: 45000, seats: "Up to 500 students" },
  GROWTH: { label: "Growth CBSE Suite", defaultFee: 95000, seats: "Up to 1,500 students" },
  ENTERPRISE_2026_27: { label: "Enterprise 2026-27", defaultFee: 180000, seats: "Multi-campus + AI Studio" },
};

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + "T00:00:00").getTime();
  if (Number.isNaN(target)) return 999;
  return Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
}

export function computeEffectiveStatus(rec: TenantBillingRecord): BillingStatus {
  if (rec.status === "SUSPENDED") return "SUSPENDED";
  const balance = Math.max(0, rec.annualFee - rec.paidAmount);
  const days = daysUntil(rec.dueDate);
  if (balance > 0 && days < 0) return "SUSPENDED";
  if (rec.paidAmount > 0 && balance > 0) return "PARTIAL_DUE";
  if (balance > 0 && days <= 7) return "DUE_SOON";
  return "ACTIVE";
}

export function buildUpiQrUrl(rec: TenantBillingRecord): string {
  const due = Math.max(0, rec.annualFee - rec.paidAmount);
  const upiUri = encodeURIComponent(
    `upi://pay?pa=${rec.upiId}&pn=DevGyan%20Innovation&am=${due}&cu=INR&tn=${rec.tenantCode}-ERP-DUE`
  );
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${upiUri}`;
}

export const STORAGE_KEY = "devgyan_tenant_billing_v1";

export function defaultBillingRecords(): TenantBillingRecord[] {
  const in5Days = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const in25Days = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10);
  return [
    {
      tenantCode: "APS-HLD",
      tenantName: "APS Haldwani",
      planId: "ENTERPRISE_2026_27",
      annualFee: 180000,
      paidAmount: 90000,
      dueDate: in5Days,
      billingEmail: "accounts@apshaldwani.edu.in",
      billingWhatsApp: "+919800000001",
      upiId: "devgyan@okaxis",
      bankAccount: "XXXX XXXX 4821",
      ifsc: "UTIB0000123",
      status: "PARTIAL_DUE",
      alertChannelLog: [],
    },
    {
      tenantCode: "DPS-NTL",
      tenantName: "Delhi Public School (Nainital)",
      planId: "ENTERPRISE_2026_27",
      annualFee: 180000,
      paidAmount: 180000,
      dueDate: in25Days,
      billingEmail: "principal@dpsnainital.edu",
      billingWhatsApp: "+919800000002",
      upiId: "devgyan@okaxis",
      bankAccount: "XXXX XXXX 4821",
      ifsc: "UTIB0000123",
      status: "ACTIVE",
      alertChannelLog: [],
    },
  ];
}

export function mergeWithDefaultRecords(existing: TenantBillingRecord[]): TenantBillingRecord[] {
  const in5Days = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const in25Days = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10);
  const defaults: TenantBillingRecord[] = [
    {
      tenantCode: "JAIS-HLD",
      tenantName: "Jai Arihant International School, Haldwani",
      planId: "ENTERPRISE_2026_27",
      annualFee: 180000,
      paidAmount: 180000,
      dueDate: in25Days,
      billingEmail: "principal@jaiarihant.edu.in",
      billingWhatsApp: "+919800000003",
      upiId: "devgyan@okaxis",
      bankAccount: "XXXX XXXX 4821",
      ifsc: "UTIB0000123",
      status: "ACTIVE",
      alertChannelLog: [],
    },
    {
      tenantCode: "APS-HLD",
      tenantName: "APS Haldwani",
      planId: "ENTERPRISE_2026_27",
      annualFee: 180000,
      paidAmount: 90000,
      dueDate: in5Days,
      billingEmail: "accounts@apshaldwani.edu.in",
      billingWhatsApp: "+919800000001",
      upiId: "devgyan@okaxis",
      bankAccount: "XXXX XXXX 4821",
      ifsc: "UTIB0000123",
      status: "PARTIAL_DUE",
      alertChannelLog: [],
    },
    {
      tenantCode: "DPS-NTL",
      tenantName: "Delhi Public School (Nainital)",
      planId: "ENTERPRISE_2026_27",
      annualFee: 180000,
      paidAmount: 180000,
      dueDate: in25Days,
      billingEmail: "principal@dpsnainital.edu",
      billingWhatsApp: "+919800000002",
      upiId: "devgyan@okaxis",
      bankAccount: "XXXX XXXX 4821",
      ifsc: "UTIB0000123",
      status: "ACTIVE",
      alertChannelLog: [],
    },
  ];
  const map = new Map<string, TenantBillingRecord>();
  for (const d of defaults) map.set(d.tenantCode, d);
  for (const e of existing || []) map.set(e.tenantCode, e);
  return Array.from(map.values());
}
