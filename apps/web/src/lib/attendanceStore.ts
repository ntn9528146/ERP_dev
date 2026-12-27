export type AttendanceStatus = "P" | "A" | "L" | "H";
export type AttendanceEntityType = "STUDENT" | "STAFF";

export interface AttendanceEntity {
  id: string;
  name: string;
  meta?: string;
  email?: string;
  role?: string;
  department?: string;
}

export interface AuditActor {
  id: string;
  name: string;
  role: string;
  schoolId: string;
}

export interface AttendanceAuditEntry {
  status: AttendanceStatus;
  updatedById: string;
  updatedByName: string;
  updatedByRole: string;
  updatedAt: string;
  mode: "SELF_CAM_GPS" | "SENIOR_OVERRIDE" | "BULK";
  distanceMeters?: number;
  selfieDataUrl?: string;
}

export interface AttendanceCellRecord extends AttendanceAuditEntry {
  history: AttendanceAuditEntry[];
}

// shape: { "2026-12-27": { "<entityId>": AttendanceCellRecord | AttendanceStatus } }
export type AttendanceMonthMap = Record<string, Record<string, AttendanceCellRecord | AttendanceStatus>>;

export interface CampusGeoConfig {
  schoolId: string;
  address: string;
  iframeLink: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

export const ACADEMIC_SESSIONS = [
  "2024-25",
  "2025-26",
  "2026-27",
  "2027-28",
  "2028-29",
  "2029-30",
];

const ROLE_RANK: Record<string, number> = {
  STAFF: 1,
  TEACHER: 2,
  FINANCE: 3,
  ADMIN: 4,
  COORDINATOR: 4,
  HOD: 5,
  VICE_PRINCIPAL: 6,
  PRINCIPAL: 7,
  DIRECTOR: 8,
  SUPER_ADMIN: 9,
  DEVELOPER: 10,
};

export function getRoleRank(role?: string): number {
  const key = String(role || "").trim().toUpperCase().replace(/\s+/g, "_");
  return ROLE_RANK[key] ?? 1;
}

export function canMarkStudentAttendance(actor: AuditActor | null, targetSchoolId: string): boolean {
  if (!actor) return false;
  if (actor.schoolId !== targetSchoolId && getRoleRank(actor.role) < 9) return false;
  return getRoleRank(actor.role) >= 2; // TEACHER or higher
}

export function canMarkStaffAttendance(
  actor: AuditActor | null,
  targetSchoolId: string,
  targetEntity: { id: string; email?: string; role?: string }
): { allowed: boolean; isSelf: boolean; reason?: string } {
  if (!actor) return { allowed: false, isSelf: false, reason: "Login required." };
  if (actor.schoolId !== targetSchoolId && getRoleRank(actor.role) < 9) {
    return { allowed: false, isSelf: false, reason: "Cross-school access blocked." };
  }
  const isSelf =
    actor.id === targetEntity.id ||
    (!!targetEntity.email && actor.id.toLowerCase() === targetEntity.email.toLowerCase());
  if (isSelf) return { allowed: true, isSelf: true };

  const actorRank = getRoleRank(actor.role);
  const targetRank = getRoleRank(targetEntity.role || "TEACHER");
  if (actorRank > targetRank || actorRank >= 4) {
    return { allowed: true, isSelf: false };
  }
  return {
    allowed: false,
    isSelf: false,
    reason: "Only self or a senior post (HOD/Coordinator/Admin/Finance/VP/Principal) can update this record.",
  };
}

export function canConfigureCampusGeo(actor: AuditActor | null, targetSchoolId: string): boolean {
  if (!actor) return false;
  if (actor.schoolId !== targetSchoolId && getRoleRank(actor.role) < 9) return false;
  return getRoleRank(actor.role) >= 4; // ADMIN/COORDINATOR/HOD/PRINCIPAL/DIRECTOR/DEV
}

export function getGeoStorageKey(schoolId: string): string {
  const safeSchool = (schoolId || "jai-arihant-haldwani").trim().toLowerCase();
  return `devgyan_campus_geo_v1_${safeSchool}`;
}

export function loadCampusGeoConfig(schoolId: string): CampusGeoConfig {
  const defaults: CampusGeoConfig = {
    schoolId,
    address: "Jai Arihant International School, Halduchaur, Haldwani, Uttarakhand",
    iframeLink: "",
    latitude: 29.1525,
    longitude: 79.5126,
    radiusMeters: 500,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = localStorage.getItem(getGeoStorageKey(schoolId));
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      schoolId,
      latitude: Number(parsed.latitude ?? defaults.latitude),
      longitude: Number(parsed.longitude ?? defaults.longitude),
      radiusMeters: Number(parsed.radiusMeters ?? 500),
    };
  } catch {
    return defaults;
  }
}

export function saveCampusGeoConfig(config: CampusGeoConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(getGeoStorageKey(config.schoolId), JSON.stringify(config));
  window.dispatchEvent(new CustomEvent("devgyan-geo-updated"));
}

// Haversine formula in meters
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getStorageKey(
  schoolId: string,
  entityType: AttendanceEntityType,
  session: string
): string {
  const safeSchool = (schoolId || "jai-arihant-haldwani").trim().toLowerCase();
  return `devgyan_attendance_v1_${safeSchool}_${entityType}_${session}`;
}

export function normalizeCell(cell: AttendanceCellRecord | AttendanceStatus | undefined): AttendanceCellRecord | null {
  if (!cell) return null;
  if (typeof cell === "string") {
    return {
      status: cell,
      updatedById: "LEGACY",
      updatedByName: "Legacy Entry",
      updatedByRole: "STAFF",
      updatedAt: "",
      mode: "SENIOR_OVERRIDE",
      history: [],
    };
  }
  return cell;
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
  monthPrefix?: string
) {
  let P = 0;
  let A = 0;
  let L = 0;
  let H = 0;
  for (const [dateKey, dayRecord] of Object.entries(data)) {
    if (monthPrefix && !dateKey.startsWith(monthPrefix)) continue;
    const norm = normalizeCell(dayRecord?.[entityId]);
    const st = norm?.status;
    if (st === "P") P++;
    else if (st === "A") A++;
    else if (st === "L") L++;
    else if (st === "H") H++;
  }
  const workingDays = P + A + L;
  const pct = workingDays > 0 ? Math.round(((P + L * 0.5) / workingDays) * 100) : 0;
  return { P, A, L, H, workingDays, pct };
}
