export const ANNUAL_LEAVE_QUOTA = 11;

export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface LeaveRequest {
  id: string;
  schoolId: string;
  schoolName: string;
  applicantEmail: string;
  applicantName: string;
  applicantRole: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

const STORAGE_KEY = "devgyan_leave_requests_v1";

export function loadLeaveRequests(): LeaveRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLeaveRequests(items: LeaveRequest[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export function computeLeaveSummary(requests: LeaveRequest[], schoolId: string, email: string) {
  const mine = requests.filter(
    (r) => r.schoolId === schoolId && r.applicantEmail.toLowerCase() === email.toLowerCase()
  );
  const used = mine
    .filter((r) => r.status === "APPROVED")
    .reduce((sum, r) => sum + (Number(r.days) || 0), 0);
  const pending = mine.filter((r) => r.status === "PENDING").length;
  const remaining = Math.max(0, ANNUAL_LEAVE_QUOTA - used);
  return { quota: ANNUAL_LEAVE_QUOTA, used, remaining, pending, requests: mine };
}
