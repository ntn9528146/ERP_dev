import { canonicalSchoolKey, readUnifiedStaff } from "./schoolDirectorySync";

export interface StudentAccessResult {
  allowed: boolean;
  resolvedRole: string;
  resolvedDept: string;
  reason?: string;
}

const LOWER_SUPPORT_PATTERN =
  /\b(peon|guard|security|driver|conductor|sweeper|housekeeping|sanitation|gardener|maintenance|cleaner|cook|mess|helper|attendant|watchman|chaprasi|support\s*&?\s*sanitation)\b/i;

const AUTHORIZED_ROLE_PATTERN =
  /\b(developer|super_admin|architect|director|principal|vice[\s_]?principal|coordinator|hod|head|teacher|faculty|pgt|tgt|prt|admin|administration|finance|account|accounts|accountant|clerk|hr|payroll|admission|counsellor|counselor|exam|controller|librarian|operator)\b/i;

export function resolveStudentRecordAccess(params: {
  schoolId?: string;
  user?: {
    email?: string;
    name?: string;
    role?: string;
    designation?: string;
    department?: string;
    staffId?: string;
  } | null;
}): StudentAccessResult {
  const user = params.user;
  if (!user) {
    return { allowed: true, resolvedRole: "GUEST", resolvedDept: "General" };
  }

  const schoolKey = canonicalSchoolKey(params.schoolId || "");
  const email = String(user.email || "").trim().toLowerCase();
  const name = String(user.name || "").trim().toLowerCase();
  const staffId = String(user.staffId || "").trim().toLowerCase();

  let role = String(user.role || "").trim();
  let designation = String(user.designation || "").trim();
  let department = String(user.department || "").trim();

  // Link directly with staff-management unified directory for this selected school
  try {
    const unified = readUnifiedStaff(schoolKey);
    const match = unified.find((st: any) => {
      const se = String(st?.email || "").trim().toLowerCase();
      const sn = String(st?.name || "").trim().toLowerCase();
      const sid = String(st?.id || "").trim().toLowerCase();
      return (email && se === email) || (staffId && sid === staffId) || (name && sn === name);
    });
    if (match) {
      designation = String(match.designation || designation || role).trim();
      department = String((match as any).dept || match.department || department).trim();
      if ((match as any).role) role = String((match as any).role).trim();
    }
  } catch {}

  const combined = `${role} ${designation} ${department}`.trim();

  // Always allow System Architect / Super Admin / Director / Principal
  if (
    email === "nitin920580@gmail.com" ||
    /\b(developer|super_admin|architect|director|principal|vice[\s_]?principal)\b/i.test(combined)
  ) {
    return {
      allowed: true,
      resolvedRole: designation || role || "Leadership",
      resolvedDept: department || "Administration",
    };
  }

  // Block support/lower-than-teacher posts unless they are in Admin/Finance/Accounts
  if (LOWER_SUPPORT_PATTERN.test(combined) && !/\b(admin|finance|account|hr|payroll|clerk)\b/i.test(combined)) {
    return {
      allowed: false,
      resolvedRole: designation || role || "Support Staff",
      resolvedDept: department || "Support",
      reason:
        "Student records sirf Teacher / Faculty aur usse upar ki posts ya Admin / Finance / HR / Accounts departments ke liye accessible hain.",
    };
  }

  if (AUTHORIZED_ROLE_PATTERN.test(combined)) {
    return {
      allowed: true,
      resolvedRole: designation || role || "Staff",
      resolvedDept: department || "Academic",
    };
  }

  return {
    allowed: false,
    resolvedRole: designation || role || "Staff",
    resolvedDept: department || "General",
    reason:
      "Aapki staff-management profile post student records dekhne ke liye authorized nahi hai.",
  };
}
