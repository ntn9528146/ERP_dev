import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const STORE_PATH = path.join(process.cwd(), "src", "data", "staff-store.json");

function normSchool(v?: string | null): string {
  const s = String(v || "").trim().toLowerCase();
  if (!s) return "jai-arihant-haldwani";
  if (s.includes("arihant")) return "jai-arihant-haldwani";
  if (s.includes("dps") || s.includes("delhi public")) return "dps-nainital";
  if (s.includes("aps")) return "aps-haldwani";
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function readAll(): any[] {
  try {
    if (!fs.existsSync(STORE_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(rows: any[]): void {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(rows, null, 2), "utf8");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = normSchool(searchParams.get("schoolId") || searchParams.get("tenant"));
  const all = readAll();
  const filtered = searchParams.get("tenant") || searchParams.get("schoolId")
    ? all.filter((r) => normSchool(r.schoolId || r.schoolName || r.tenantSchool) === key)
    : all;
  return NextResponse.json({ success: true, schoolId: key, data: filtered });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const schoolName = String(body.schoolName || body.tenantSchool || body.tenant || "Jai Arihant International School, Haldwani");
  const schoolId = normSchool(body.schoolId || schoolName);
  const record = {
    ...body,
    id: body.id || `STF-${Date.now()}`,
    staffCode: body.staffCode || `DG-STF-${Math.floor(100 + Math.random() * 900)}`,
    schoolName,
    schoolId,
    updatedAt: new Date().toISOString(),
  };
  const all = readAll();
  const next = [record, ...all.filter((r) => r.id !== record.id)];
  writeAll(next);
  return NextResponse.json({ success: true, data: record });
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const schoolName = String(body.schoolName || body.tenantSchool || body.tenant || "Jai Arihant International School, Haldwani");
  const schoolId = normSchool(body.schoolId || schoolName);
  const all = readAll();
  let updated: any = null;
  const next = all.map((r) => {
    if (r.id === body.id || (body.staffCode && r.staffCode === body.staffCode)) {
      updated = { ...r, ...body, schoolName, schoolId, updatedAt: new Date().toISOString() };
      return updated;
    }
    return r;
  });
  if (!updated) {
    updated = { ...body, id: body.id || `STF-${Date.now()}`, schoolName, schoolId, updatedAt: new Date().toISOString() };
    next.unshift(updated);
  }
  writeAll(next);
  return NextResponse.json({ success: true, data: updated });
}
