"use client";

import { upsertVaultAccount } from "@/lib/credentialVault";

export interface StaffMemberRecord {
  id: string;
  employeeId: string;
  schoolId: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  designation: string;
  department: string;
  qualification: string;
  experience: string;
  workload: string;
  classesAssigned: string;
  grossSalary: number;
  joiningDate: string;
  status: "Active" | "On Leave";
  tokenVerified: boolean;
  createdAt: string;
}

const REGISTRY_KEY = "devgyan_staff_registry_v1";
const PROFILE_PREFIX = "devgyan_session_profile_v1_";

export function normalizeRole(role?: string): string {
  const r = String(role || "TEACHER").trim().toUpperCase();
  if (["DEVELOPER", "SUPER_ADMIN", "DIRECTOR", "PRINCIPAL", "TEACHER", "STAFF", "ACCOUNTANT"].includes(r)) {
    return r;
  }
  return "TEACHER";
}

export function getRoleFacilities(role?: string) {
  const r = normalizeRole(role);
  const isArchitect = ["DEVELOPER", "SUPER_ADMIN"].includes(r);
  const isPrincipal = r === "PRINCIPAL" || r === "DIRECTOR";
  const isAuthority = isArchitect || isPrincipal;

  return {
    role: r,
    isArchitect,
    isPrincipal,
    isAuthority,
    canOnboardStaff: isAuthority,
    canViewAllStaff: isAuthority,
    canApproveLeaves: isAuthority,
    canViewOrgPayroll: isAuthority,
    canOpenCockpit: isArchitect,
    canEditClasses: isAuthority || r === "TEACHER",
    canApplyLeave: true,
    canViewSelfPayroll: true,
  };
}

export function ensureDefaultSalary(role?: string, current?: number): number {
  if (typeof current === "number" && current > 0) return current;
  return normalizeRole(role) === "PRINCIPAL" ? 85000 : 38000;
}

export function loadStaffRegistry(schoolId: string): StaffMemberRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    const list: StaffMemberRecord[] = raw ? JSON.parse(raw) : [];
    return Array.isArray(list)
      ? list
          .filter((r) => r.schoolId === schoolId)
          .map((r) => ({ ...r, grossSalary: ensureDefaultSalary(r.role, r.grossSalary) }))
      : [];
  } catch {
    return [];
  }
}

export function upsertStaffMember(record: StaffMemberRecord): StaffMemberRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    const all: StaffMemberRecord[] = raw ? JSON.parse(raw) : [];
    const safeAll = Array.isArray(all) ? all : [];
    const idx = safeAll.findIndex(
      (r) =>
        r.schoolId === record.schoolId &&
        (r.id === record.id ||
          r.employeeId === record.employeeId ||
          (record.email && r.email.toLowerCase() === record.email.toLowerCase() && r.role === record.role))
    );
    if (idx >= 0) safeAll[idx] = { ...safeAll[idx], ...record };
    else safeAll.unshift(record);
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(safeAll));
    upsertVaultAccount({
      id: record.id,
      schoolId: record.schoolId,
      schoolName: "Jai Arihant International School, Haldwani",
      employeeId: record.employeeId,
      name: record.name,
      username: (record.email || record.employeeId).split("@")[0],
      email: record.email,
      phone: record.phone,
      role: record.role,
      designation: record.designation,
      department: record.department,
      qualification: record.qualification,
      experience: record.experience,
      workload: record.workload,
      classesAssigned: record.classesAssigned,
      grossSalary: record.grossSalary,
      joiningDate: record.joiningDate,
      status: record.status,
      password: (record as unknown as { password?: string }).password || "ChangeMe@123",
      updatedAt: new Date().toISOString(),
    });
    window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
    return safeAll.filter((r) => r.schoolId === record.schoolId);
  } catch {
    return [];
  }
}

export function loadSessionProfile(schoolId: string): Partial<StaffMemberRecord> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_PREFIX + schoolId);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSessionProfile(schoolId: string, profile: Partial<StaffMemberRecord>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROFILE_PREFIX + schoolId, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
  } catch {}
}

export function resolveDisplayName(
  schoolId: string,
  sessionName?: string | null,
  role?: string | null
): string {
  const profile = loadSessionProfile(schoolId);
  if (profile?.name && profile.name.trim()) return profile.name.trim();
  const cleanSession = String(sessionName || "").trim();
  if (cleanSession && !cleanSession.toLowerCase().includes("pending setup")) {
    return cleanSession;
  }
  return `${normalizeRole(role)} (Pending Setup)`;
}

export function deleteStaffMember(schoolId: string, id: string): StaffMemberRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const REGISTRY_KEY = "devgyan_staff_registry_v1";
    const raw = localStorage.getItem(REGISTRY_KEY);
    const all: StaffMemberRecord[] = raw ? JSON.parse(raw) : [];
    const safeAll = Array.isArray(all) ? all : [];
    const next = safeAll.filter((r) => !(r.schoolId === schoolId && r.id === id));
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
    return next.filter((r) => r.schoolId === schoolId);
  } catch {
    return [];
  }
}

export const ROLE_RANK: Record<string, number> = {
  DEVELOPER: 100,
  SUPER_ADMIN: 100,
  DIRECTOR: 90,
  PRINCIPAL: 80,
  VICE_PRINCIPAL: 70,
  ADMIN: 60,
  ACCOUNTS: 55,
  FINANCE: 55,
  TEACHER: 30,
  STAFF: 20,
};

export function getRoleRank(role?: string): number {
  const r = normalizeRole(role);
  return ROLE_RANK[r] ?? 25;
}

export function canViewPlanPricing(role?: string): boolean {
  const r = normalizeRole(role);
  return ["DEVELOPER", "SUPER_ADMIN", "DIRECTOR", "PRINCIPAL", "VICE_PRINCIPAL", "ADMIN", "ACCOUNTS", "FINANCE"].includes(r);
}

const AUTH_GRANTS_KEY = "devgyan_principal_grants_v1";

export function loadPrincipalGrants(schoolId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AUTH_GRANTS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Array.isArray(map[schoolId]) ? map[schoolId] : [];
  } catch {
    return [];
  }
}

export function togglePrincipalGrant(schoolId: string, targetId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AUTH_GRANTS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const list: string[] = Array.isArray(map[schoolId]) ? map[schoolId] : [];
    const next = list.includes(targetId) ? list.filter((x) => x !== targetId) : [...list, targetId];
    map[schoolId] = next;
    localStorage.setItem(AUTH_GRANTS_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
    return next;
  } catch {
    return [];
  }
}

export function canInspectMember(
  viewerRole: string,
  viewerId: string,
  member: StaffMemberRecord,
  grantedIds: string[]
): boolean {
  const vRank = getRoleRank(viewerRole);
  const mRank = getRoleRank(member.role);
  if (vRank >= mRank) return true;
  if (member.id === viewerId) return true;
  return grantedIds.includes(member.id);
}
