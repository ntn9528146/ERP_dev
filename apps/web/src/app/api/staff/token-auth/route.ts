
// DG_TOKEN_AUTH_V144
export function __normToken(v: unknown): string {
  return String(v || "").trim().toUpperCase();
}

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getDesignationSpec, normalizeSchoolScope } from "@/lib/schoolDesignationRbac";

function readStaffRecords(): any[] {
  const candidates = [
    path.join(process.cwd(), "src/data/staff-store.json"),
    path.join(process.cwd(), "apps/web/src/data/staff-store.json"),
  ];
  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (Array.isArray(parsed)) return parsed;
      if (Array.isArray(parsed?.staff)) return parsed.staff;
    } catch {}
  }
  return [];
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = String(body?.secretToken || body?.token || "").trim().toUpperCase();
    const schoolId = normalizeSchoolScope(body?.schoolId, body?.tenantSchool);

    if (!token) {
      return NextResponse.json({ success: false, error: "Secret token is required." }, { status: 400 });
    }

    const rows = readStaffRecords();
    const matched = rows.find((r: any) => {
      const rToken = String(r?.secretToken || r?.accessToken || r?.inviteToken || "").trim().toUpperCase();
      const rSchool = normalizeSchoolScope(r?.schoolId, r?.tenantSchool);
      return rToken === token && rSchool === schoolId;
    });

    const spec = getDesignationSpec(matched?.designation || body?.designation);

    if (!matched) {
      return NextResponse.json(
        {
          success: false,
          schoolId,
          error: "Token does not match this school campus. Verify schoolId & token.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      schoolId,
      tenantSchool: matched.tenantSchool || "Jai Arihant International School, Haldwani",
      allowCredentialSetup: true,
      requiresPasswordSetup: !matched.passwordHash && !matched.passwordConfigured,
      staff: {
        id: matched.id,
        fullName: matched.fullName || matched.name || "",
        username: matched.username || "",
        designation: matched.designation || spec.label,
        role: spec.role,
        authorityTier: spec.tier,
        permissions: spec.permissions,
        department: matched.department || "",
        phone: matched.phone || "",
        email: matched.email || "",
        schoolId,
        canSelfUpdate: true,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Token authentication failed." },
      { status: 500 }
    );
  }
}
