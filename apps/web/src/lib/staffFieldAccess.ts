export const LOCKED_EMPLOYEE_FIELDS = [
  "designation",
  "role",
  "salary",
  "ctc",
  "schoolId",
  "employeeId",
] as const;

export const LEADERSHIP_OVERRIDE_ROLES = new Set([
  "DIRECTOR",
  "MANAGING_DIRECTOR",
  "PRINCIPAL",
  "VICE_PRINCIPAL",
  "COORDINATOR",
  "SUPER_ADMIN",
  "DEVELOPER",
]);

export function normalizeSchoolCode(schoolId?: string | null, schoolName?: string | null): string {
  return String(schoolId || schoolName || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function canEditEmployeeField(params: {
  actorRole?: string | null;
  actorEmail?: string | null;
  actorSchoolId?: string | null;
  targetSchoolId?: string | null;
  field: string;
  isSelfEdit?: boolean;
}): boolean {
  const email = String(params.actorEmail || "").trim().toLowerCase();
  const role = String(params.actorRole || "").trim().toUpperCase();
  const isArchitect = email === "nitin920580@gmail.com" || role === "DEVELOPER" || role === "SUPER_ADMIN";

  const actorSchool = normalizeSchoolCode(params.actorSchoolId);
  const targetSchool = normalizeSchoolCode(params.targetSchoolId);
  if (!isArchitect && actorSchool && targetSchool && actorSchool !== targetSchool) {
    return false;
  }

  if (isArchitect || LEADERSHIP_OVERRIDE_ROLES.has(role)) {
    return true;
  }

  const isLocked = (LOCKED_EMPLOYEE_FIELDS as readonly string[]).includes(params.field);
  if (params.isSelfEdit && isLocked) {
    return false;
  }
  return Boolean(params.isSelfEdit);
}
