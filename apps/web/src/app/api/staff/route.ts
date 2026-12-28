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

function readRows(): any[] {
  try {
    if (!fs.existsSync(STORE_PATH)) return [];
    const data = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeRows(rows: any[]): void {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(rows, null, 2), "utf8");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const schoolId = canonicalSchoolId(searchParams.get("schoolId") || searchParams.get("tenant"));
  if (!schoolId) return NextResponse.json({ success: true, schoolId: "", data: [] });
  const rows = readRows().filter(
    (r) => canonicalSchoolId(r.schoolId || r.schoolName || r.tenantSchool) === schoolId
  );
  return NextResponse.json({ success: true, schoolId, data: rows });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const schoolName = String(body.schoolName || body.tenantSchool || body.tenant || "");
  const schoolId = canonicalSchoolId(body.schoolId || schoolName);
  if (!schoolId) {
    return NextResponse.json({ success: false, error: "schoolId is required" }, { status: 400 });
  }
  const rows = readRows();
  const record = {
    ...body,
    id: body.id || `STF-${Date.now()}`,
    staffCode: body.staffCode || `DG-STF-${Math.floor(100 + Math.random() * 900)}`,
    schoolName: schoolName || schoolId,
    schoolId,
    grossSalary: Number(body.grossSalary ?? 0),
    deductions: Number(body.deductions ?? 0),
    payrollStatus: body.payrollStatus || "Draft",
    updatedAt: new Date().toISOString(),
  };
  const next = [record, ...rows.filter((r) => r.id !== record.id)];
  writeRows(next);
  return NextResponse.json({ success: true, data: record });
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const schoolId = canonicalSchoolId(body.schoolId || body.schoolName || body.tenantSchool || body.tenant);
  const rows = readRows();
  let updated: any = null;
  const next = rows.map((r) => {
    const sameId = body.id && r.id === body.id;
    const sameCode = body.staffCode && r.staffCode === body.staffCode;
    const sameSchool = !schoolId || canonicalSchoolId(r.schoolId) === schoolId;
    if ((sameId || sameCode) && sameSchool) {
      updated = {
        ...r,
        ...body,
        schoolId: r.schoolId || schoolId,
        grossSalary: body.grossSalary !== undefined ? Number(body.grossSalary) : Number(r.grossSalary ?? 0),
        deductions: body.deductions !== undefined ? Number(body.deductions) : Number(r.deductions ?? 0),
        updatedAt: new Date().toISOString(),
      };
      return updated;
    }
    return r;
  });
  if (!updated) {
    return NextResponse.json({ success: false, error: "Staff not found in this school" }, { status: 404 });
  }
  writeRows(next);
  return NextResponse.json({ success: true, data: updated });
}
