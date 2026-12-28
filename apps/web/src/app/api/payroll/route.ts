import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const STORE_PATH = path.join(process.cwd(), "src", "data", "staff-store.json");

function canonicalSchoolId(raw?: string | null): string {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  if (s.includes("arihant")) return "jai-arihant-haldwani";
  if (s.includes("dps") || s.includes("delhi public")) return "dps-nainital";
  if (s.includes("aps")) return "aps-haldwani";
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const schoolId = canonicalSchoolId(searchParams.get("schoolId") || searchParams.get("tenant"));
  if (!schoolId) return NextResponse.json({ success: true, schoolId: "", data: [] });
  let rows: any[] = [];
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
      if (Array.isArray(parsed)) rows = parsed;
    }
  } catch {}
  const scoped = rows.filter(
    (r) => canonicalSchoolId(r.schoolId || r.schoolName || r.tenantSchool) === schoolId
  );
  return NextResponse.json({ success: true, schoolId, data: scoped });
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const schoolId = canonicalSchoolId(body.schoolId || body.schoolName || body.tenant);
  if (!schoolId || !body.id) {
    return NextResponse.json({ success: false, error: "schoolId and id are required" }, { status: 400 });
  }
  let rows: any[] = [];
  try {
    if (fs.existsSync(STORE_PATH)) {
      rows = JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) || [];
    }
  } catch {}
  let updated: any = null;
  const next = rows.map((r) => {
    if (r.id === body.id && canonicalSchoolId(r.schoolId) === schoolId) {
      updated = {
        ...r,
        grossSalary: Number(body.grossSalary ?? r.grossSalary ?? 0),
        deductions: Number(body.deductions ?? r.deductions ?? 0),
        payrollStatus: body.payrollStatus || r.payrollStatus || "Approved",
        updatedAt: new Date().toISOString(),
      };
      return updated;
    }
    return r;
  });
  if (!updated) {
    return NextResponse.json({ success: false, error: "Employee not found in active school" }, { status: 404 });
  }
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(next, null, 2), "utf8");
  return NextResponse.json({ success: true, data: updated });
}
