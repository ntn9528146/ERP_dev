export interface UnifiedStaffMember {
  id: string;
  staffCode: string;
  fullName: string;
  designation: string;
  department: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  workload: string;
  experience: string;
  status: string;
  isClassTeacher?: boolean;
  classTeacherOf?: string;
  schoolName: string;
  schoolId: string;
  grossSalary?: number;
  updatedAt: string;
}

export const FULL_SCHOOL_DEPARTMENTS = [
  "Computer Science & AI",
  "Information Technology (CBSE 402)",
  "Mathematics & Computing",
  "Science Department",
  "Physics & Applied Science",
  "Chemistry",
  "Biology & Biotech",
  "English & Languages",
  "Hindi & Sanskrit",
  "Social Science & Humanities",
  "Commerce & Economics",
  "Physical Education & Sports",
  "Robotics & Embedded Systems",
  "Robotics & ATL Lab",
  "Fine Arts & Music",
  "Library & Resource Centre",
  "Administration",
  "Executive Management",
  "Accounts & Finance",
  "Admissions & Front Office",
  "Examination & ERP Cell",
  "Transport & Fleet Operations",
  "Security & Campus Safety",
  "Support & Sanitation",
] as const;

export function canonicalSchoolKey(raw?: string | null): string {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "jai-arihant-haldwani";
  if (s.includes("arihant")) return "jai-arihant-haldwani";
  if (s.includes("dps") || s.includes("delhi public")) return "dps-nainital";
  if (s.includes("aps")) return "aps-haldwani";
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const staffStorageKey = (schoolName: string) =>
  `devgyan_staff_${canonicalSchoolKey(schoolName)}`;

export function readUnifiedStaff(schoolName: string): UnifiedStaffMember[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(staffStorageKey(schoolName)) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function writeUnifiedStaff(schoolName: string, list: UnifiedStaffMember[]): void {
  if (typeof window === "undefined") return;
  const schoolId = canonicalSchoolKey(schoolName);
  const normalized = list.map((m) => ({ ...m, schoolName, schoolId }));
  try {
    localStorage.setItem(staffStorageKey(schoolName), JSON.stringify(normalized));
    window.dispatchEvent(
      new CustomEvent("devgyan:staff-updated", { detail: { schoolId, schoolName } })
    );
  } catch {}
}

export function upsertUnifiedStaff(
  schoolName: string,
  member: UnifiedStaffMember
): UnifiedStaffMember[] {
  const existing = readUnifiedStaff(schoolName);
  const idx = existing.findIndex(
    (x) => x.id === member.id || (member.staffCode && x.staffCode === member.staffCode)
  );
  const next =
    idx >= 0
      ? existing.map((x, i) =>
          i === idx ? { ...x, ...member, updatedAt: new Date().toISOString() } : x
        )
      : [{ ...member, updatedAt: new Date().toISOString() }, ...existing];
  writeUnifiedStaff(schoolName, next);
  return next;
}

export async function syncStaffWithApi(schoolName: string): Promise<UnifiedStaffMember[]> {
  const schoolId = canonicalSchoolKey(schoolName);
  const local = readUnifiedStaff(schoolName);
  try {
    const res = await fetch(
      `/api/staff?tenant=${encodeURIComponent(schoolName)}&schoolId=${encodeURIComponent(schoolId)}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const json = await res.json().catch(() => null);
      const remote: UnifiedStaffMember[] = Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json)
        ? json
        : [];
      if (remote.length > 0) {
        const mergedMap = new Map<string, UnifiedStaffMember>();
        for (const r of remote) mergedMap.set(r.staffCode || r.id, { ...r, schoolName, schoolId });
        for (const l of local) mergedMap.set(l.staffCode || l.id, { ...l, schoolName, schoolId });
        const merged = Array.from(mergedMap.values());
        writeUnifiedStaff(schoolName, merged);
        return merged;
      }
    }
  } catch {}
  return local;
}
