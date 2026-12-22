export type CockpitRole = "ARCHITECT" | "PRINCIPAL" | "TEACHER" | "STAFF" | "STUDENT";

export interface SessionUser {
  name?: string;
  email?: string;
  role?: string;
  designation?: string;
  tenantId?: string;
  tenantName?: string;
}

export function normalizeRole(role?: string, name?: string, designation?: string): CockpitRole {
  const combined = `${role || ""} ${designation || ""}`.toUpperCase();
  const n = (name || "").toLowerCase().trim();
  if (
    n.includes("nitin tripathi") ||
    combined.includes("ARCHITECT") ||
    combined.includes("CHIEF DEVELOPER") ||
    combined.includes("ROOT")
  ) {
    return "ARCHITECT";
  }
  if (combined.includes("PRINCIPAL")) return "PRINCIPAL";
  if (combined.includes("TEACHER") || combined.includes("FACULTY")) return "TEACHER";
  if (combined.includes("STUDENT")) return "STUDENT";
  return "STAFF";
}

export function isSystemArchitect(user?: SessionUser | null): boolean {
  if (!user) return false;
  return normalizeRole(user.role, user.name, user.designation) === "ARCHITECT";
}

export function canAccessCockpit(user?: SessionUser | null): boolean {
  if (!user) return false;
  const r = normalizeRole(user.role, user.name, user.designation);
  return r === "ARCHITECT" || r === "PRINCIPAL";
}

// Strict rule: ONLY Nitin Tripathi / System Architect can view passwords (Principal & Teacher = false)
export function canViewDecryptedPasswords(user?: SessionUser | null): boolean {
  return isSystemArchitect(user);
}
