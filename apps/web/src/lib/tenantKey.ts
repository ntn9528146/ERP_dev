export function canonicalSchoolKey(raw?: string | null): string {
  const v = String(raw || "").trim().toLowerCase();
  if (!v) return "jai-arihant-haldwani";
  if (v.includes("arihant")) return "jai-arihant-haldwani";
  if (v.includes("delhi public") || v.includes("dps")) return "dps-nainital";
  if (v.includes("aps")) return "aps-haldwani";
  return v.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
