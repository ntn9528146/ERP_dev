export interface SessionIdentity {
  email?: string;
  name?: string;
  role?: string;
  schoolId?: string;
  schoolName?: string;
}

export function normalizeSchoolKey(raw?: string | null): string {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getActiveSchoolScope(tenant?: any, session?: SessionIdentity | null) {
  const rawId =
    session?.schoolId ||
    tenant?.activeSchool?.id ||
    tenant?.activeSchool?.slug ||
    tenant?.schoolId ||
    "";
  const rawName =
    session?.schoolName ||
    tenant?.activeSchool?.name ||
    tenant?.schoolName ||
    "";
  const key = normalizeSchoolKey(rawId || rawName);
  let fallbackId = "";
  let fallbackName = "";
  if (typeof window !== "undefined") {
    try {
      const keys = ["devgyan_active_school", "activeSchool", "selectedSchool", "tenant_school"];
      for (const k of keys) {
        const v = window.localStorage.getItem(k);
        if (!v) continue;
        if (v.startsWith("{")) {
          const p = JSON.parse(v);
          fallbackId = p?.id || p?.slug || p?.schoolId || "";
          fallbackName = p?.name || p?.schoolName || "";
          if (fallbackId || fallbackName) break;
        } else {
          fallbackName = v;
          break;
        }
      }
      if (!fallbackName) {
        const sel = document.querySelector("select option:checked")?.textContent || "";
        if (/delhi public school|aps haldwani|jai arihant/i.test(sel)) fallbackName = sel.trim();
      }
    } catch {}
  }
  const finalKey = key || normalizeSchoolKey(fallbackId || fallbackName) || "delhi-public-school-nainital";
  return {
    schoolId: finalKey,
    schoolName: String(rawName || rawId || fallbackName || "Delhi Public School (Nainital)"),
  };
}

export function getRoleAuthority(role?: string) {
  const r = String(role || "TEACHER").trim().toUpperCase();
  const isDeveloper = r === "DEVELOPER" || r === "SUPER_ADMIN";
  const isLeadership = isDeveloper || r === "PRINCIPAL" || r === "DIRECTOR" || r === "VICE_PRINCIPAL" || r === "ADMIN";
  const isExamController = isLeadership || r === "EXAM_CONTROLLER" || r === "COORDINATOR";
  return {
    role: r,
    isDeveloper,
    isLeadership,
    canManageSchedule: isExamController,
    canGenerateReportCard: isExamController || r === "TEACHER" || r === "PGT" || r === "TGT",
    canDeleteReportCard: isLeadership || r === "EXAM_CONTROLLER",
    canMarkAttendance: isExamController || r === "TEACHER" || r === "PGT" || r === "TGT",
  };
}
