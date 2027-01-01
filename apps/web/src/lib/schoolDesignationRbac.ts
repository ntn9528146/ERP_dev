export type AuthorityTier = "ROOT_LEADERSHIP" | "CAMPUS_HEAD" | "ACADEMIC_OPS" | "FACULTY" | "STAFF_OPS";

export interface DesignationSpec {
  label: string;
  role: "DIRECTOR" | "PRINCIPAL" | "VICE_PRINCIPAL" | "COORDINATOR" | "TEACHER" | "STAFF";
  tier: AuthorityTier;
  code: string;
  permissions: string[];
}

export const SCHOOL_DESIGNATIONS: DesignationSpec[] = [
  { label: "Managing Director / Chairman", role: "DIRECTOR", tier: "ROOT_LEADERSHIP", code: "DIR", permissions: ["ALL_CAMPUS", "STAFF_ONBOARD", "TOKEN_ISSUE", "FINANCE_VIEW"] },
  { label: "Principal", role: "PRINCIPAL", tier: "CAMPUS_HEAD", code: "PRN", permissions: ["CAMPUS_READ", "CAMPUS_WRITE", "STAFF_ONBOARD", "TOKEN_ISSUE", "EXAMS_APPROVE"] },
  { label: "Vice Principal", role: "VICE_PRINCIPAL", tier: "CAMPUS_HEAD", code: "VPN", permissions: ["CAMPUS_READ", "STAFF_ONBOARD", "TOKEN_ISSUE", "ATTENDANCE_MANAGE"] },
  { label: "Academic Coordinator", role: "COORDINATOR", tier: "ACADEMIC_OPS", code: "CRD", permissions: ["ACADEMICS_MANAGE", "SYLLABUS_EDIT", "TIMETABLE_MANAGE"] },
  { label: "Examination Controller", role: "COORDINATOR", tier: "ACADEMIC_OPS", code: "EXM", permissions: ["EXAMS_MANAGE", "MARKS_LOCK", "BLUEPRINT_EDIT"] },
  { label: "PGT (Post Graduate Teacher)", role: "TEACHER", tier: "FACULTY", code: "PGT", permissions: ["CLASS_11_12", "PAPER_GEN", "ATTENDANCE_MARK", "SELF_PROFILE_EDIT"] },
  { label: "TGT (Trained Graduate Teacher)", role: "TEACHER", tier: "FACULTY", code: "TGT", permissions: ["CLASS_6_10", "PAPER_GEN", "ATTENDANCE_MARK", "SELF_PROFILE_EDIT"] },
  { label: "PRT (Primary Teacher)", role: "TEACHER", tier: "FACULTY", code: "PRT", permissions: ["CLASS_1_5", "ATTENDANCE_MARK", "SELF_PROFILE_EDIT"] },
  { label: "NTT / Pre-Primary Teacher", role: "TEACHER", tier: "FACULTY", code: "NTT", permissions: ["FOUNDATION_WING", "ATTENDANCE_MARK", "SELF_PROFILE_EDIT"] },
  { label: "Special Educator / Counsellor", role: "STAFF", tier: "ACADEMIC_OPS", code: "CNS", permissions: ["STUDENT_WELLBEING", "SELF_PROFILE_EDIT"] },
  { label: "Librarian", role: "STAFF", tier: "STAFF_OPS", code: "LIB", permissions: ["LIBRARY_MANAGE", "SELF_PROFILE_EDIT"] },
  { label: "Lab Assistant (CS / Physics / Chem / Bio)", role: "STAFF", tier: "STAFF_OPS", code: "LAB", permissions: ["LAB_INVENTORY", "SELF_PROFILE_EDIT"] },
  { label: "Accountant / Finance Officer", role: "STAFF", tier: "STAFF_OPS", code: "ACC", permissions: ["FEE_LEDGER", "SELF_PROFILE_EDIT"] },
  { label: "HR & Payroll Executive", role: "STAFF", tier: "STAFF_OPS", code: "HRX", permissions: ["STAFF_DOCS_VIEW", "SELF_PROFILE_EDIT"] },
  { label: "Transport & Fleet Manager", role: "STAFF", tier: "STAFF_OPS", code: "TRN", permissions: ["FLEET_MANAGE", "SELF_PROFILE_EDIT"] },
  { label: "Administrative Officer", role: "STAFF", tier: "ACADEMIC_OPS", code: "ADM", permissions: ["CAMPUS_READ", "ADMISSIONS_ASSIST", "SELF_PROFILE_EDIT"] },
  { label: "Front Desk / Admission Counsellor", role: "STAFF", tier: "STAFF_OPS", code: "FDO", permissions: ["INQUIRY_LOG", "SELF_PROFILE_EDIT"] },
  { label: "IT & ERP Support Engineer", role: "STAFF", tier: "STAFF_OPS", code: "ITS", permissions: ["DEVICE_SYNC", "SELF_PROFILE_EDIT"] },
];

export function getDesignationSpec(designation?: string): DesignationSpec {
  const needle = String(designation || "").trim().toLowerCase();
  return (
    SCHOOL_DESIGNATIONS.find((d) => d.label.toLowerCase() === needle) ||
    SCHOOL_DESIGNATIONS.find((d) => needle && d.label.toLowerCase().includes(needle)) ||
    SCHOOL_DESIGNATIONS.find((d) => d.code === "TGT")!
  );
}

export function normalizeSchoolScope(schoolId?: string, schoolName?: string): string {
  const raw = String(schoolId || schoolName || "jai-arihant-haldwani").trim().toLowerCase();
  if (raw.includes("arihant")) return "jai-arihant-haldwani";
  return raw.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "jai-arihant-haldwani";
}

export function buildDesignationToken(params: {
  schoolId?: string;
  schoolName?: string;
  designation?: string;
}): { token: string; spec: DesignationSpec; schoolId: string } {
  const schoolId = normalizeSchoolScope(params.schoolId, params.schoolName);
  const spec = getDesignationSpec(params.designation);
  const schoolCode =
    schoolId
      .split("-")
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase()
      .slice(0, 4) || "SCH";
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return {
    token: `DG-${schoolCode}-${spec.code}-${suffix}`,
    spec,
    schoolId,
  };
}
