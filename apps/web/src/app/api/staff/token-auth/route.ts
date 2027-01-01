import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

function normSchool(v: string): string {
  const s = String(v || "").trim().toLowerCase();
  if (s.includes("arihant")) return "jai-arihant-haldwani";
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function readStaffFile(): any[] {
  const candidates = [
    path.join(process.cwd(), "src/data/staff-store.json"),
    path.join(process.cwd(), "apps/web/src/data/staff-store.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(p, "utf8"));
        if (Array.isArray(parsed)) return parsed;
        if (Array.isArray(parsed?.staff)) return parsed.staff;
      } catch {}
    }
  }
  return [];
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = String(body?.secretToken || body?.token || "").trim().toUpperCase();
    const schoolId = normSchool(body?.schoolId || body?.tenantSchool || "jai-arihant-haldwani");

    if (!token) {
      return NextResponse.json({ success: false, error: "Secret token is required." }, { status: 400 });
    }

    const rows = readStaffFile();
    const match = rows.find((r: any) => {
      const rToken = String(r?.secretToken || r?.accessToken || "").trim().toUpperCase();
      const rSchool = normSchool(r?.schoolId || r?.tenantSchool || "");
      return rToken === token && (!rSchool || rSchool === schoolId);
    });

    if (!match) {
      return NextResponse.json(
        { success: false, error: "Invalid token for this school campus." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      schoolId,
      staff: {
        id: match.id,
        fullName: match.fullName || match.name,
        designation: match.designation,
        department: match.department,
        phone: match.phone,
        email: match.email,
        schoolId: normSchool(match.schoolId || match.tenantSchool || schoolId),
        tenantSchool: match.tenantSchool || "Jai Arihant International School, Haldwani",
        canSelfUpdate: match.canSelfUpdate !== false,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Token verification failed." },
      { status: 500 }
    );
  }
}
