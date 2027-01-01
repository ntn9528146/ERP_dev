export function normalizeSchoolId(schoolId?: string, schoolName?: string): string {
  const raw = String(schoolId || schoolName || "jai-arihant-haldwani").trim().toLowerCase();
  if (raw.includes("arihant")) return "jai-arihant-haldwani";
  return raw.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "jai-arihant-haldwani";
}

export function generateSchoolStaffToken(params: {
  schoolId?: string;
  schoolName?: string;
  designation?: string;
}): string {
  const sid = normalizeSchoolId(params.schoolId, params.schoolName);
  const prefix = sid.split("-").map((w) => w[0] || "").join("").toUpperCase().slice(0, 4) || "SCH";
  const roleCode = String(params.designation || "STF")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 3) || "STF";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 6; i += 1) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `DG-${prefix}-${roleCode}-${rand}`;
}

export function staffStoreKey(schoolId?: string, schoolName?: string): string {
  return `devgyan_staff_v1_${normalizeSchoolId(schoolId, schoolName)}`;
}
