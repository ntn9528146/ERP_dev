import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const STAFF_STORE = path.join(process.cwd(), "src", "data", "staff-store.json");

function normSchool(v?: string | null): string {
  const s = String(v || "").trim().toLowerCase();
  if (!s) return "";
  if (s.includes("arihant")) return "jai-arihant-haldwani";
  if (s.includes("dps") || s.includes("delhi public")) return "dps-nainital";
  if (s.includes("aps")) return "aps-haldwani";
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawTenant = searchParams.get("schoolId") || searchParams.get("tenant") || "";
  const key = normSchool(rawTenant);
  if (!key) {
    return NextResponse.json({ success: true, schoolId: "", data: [] });
  }
  let staff: any[] = [];
  try {
    if (fs.existsSync(STAFF_STORE)) {
      const parsed = JSON.parse(fs.readFileSync(STAFF_STORE, "utf8"));
      if (Array.isArray(parsed)) staff = parsed;
    }
  } catch {}
  const strictRows = staff.filter(
    (r) => normSchool(r.schoolId || r.schoolName || r.tenantSchool) === key
  );
  return NextResponse.json({ success: true, schoolId: key, data: strictRows });
}
