export type AttendanceStatus = "P" | "A" | "L" | "H";
export type AttendanceEntityType = "STUDENT" | "STAFF";

export interface AttendanceEntity {
  id: string;
  name: string;
  meta?: string; // e.g. Class/Section for student, Dept/Role for staff
}

// shape: { "2026-12-27": { "<entityId>": "P" } }
export type AttendanceMonthMap = Record<string, Record<string, AttendanceStatus>>;

export const ACADEMIC_SESSIONS = [
  "2024-25",
  "2025-26",
  "2026-27",
  "2027-28",
  "2028-29",
  "2029-30",
];

export function getStorageKey(
  schoolId: string,
  entityType: AttendanceEntityType,
  session: string
): string {
  const safeSchool = (schoolId || "jai-arihant-haldwani").trim().toLowerCase();
  return `devgyan_attendance_v1_${safeSchool}_${entityType}_${session}`;
}

export function loadSessionAttendance(
  schoolId: string,
  entityType: AttendanceEntityType,
  session: string
): AttendanceMonthMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(getStorageKey(schoolId, entityType, session));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSessionAttendance(
  schoolId: string,
  entityType: AttendanceEntityType,
  session: string,
  data: AttendanceMonthMap
): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(getStorageKey(schoolId, entityType, session), JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("devgyan-attendance-updated"));
}

export function computeEntityStats(
  data: AttendanceMonthMap,
  entityId: string,
  monthPrefix?: string // e.g. "2026-12"
) {
  let P = 0;
  let A = 0;
  let L = 0;
  let H = 0;
  for (const [dateKey, dayRecord] of Object.entries(data)) {
    if (monthPrefix && !dateKey.startsWith(monthPrefix)) continue;
    const st = dayRecord?.[entityId];
    if (st === "P") P++;
    else if (st === "A") A++;
    else if (st === "L") L++;
    else if (st === "H") H++;
  }
  const workingDays = P + A + L;
  const pct = workingDays > 0 ? Math.round(((P + L * 0.5) / workingDays) * 100) : 0;
  return { P, A, L, H, workingDays, pct };
}
