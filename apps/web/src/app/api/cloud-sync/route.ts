import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "../../../lib/prisma";

export const dynamic = "force-dynamic";

const SNAPSHOT_DIR = path.join(process.cwd(), ".dg_cloud_snapshots");

function safeKey(raw: string): string {
  return String(raw || "default")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .slice(0, 80);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tenant = safeKey(searchParams.get("tenant") || "jai-arihant-haldwani");
    const filePath = path.join(SNAPSHOT_DIR, `${tenant}.json`);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ success: true, tenant, snapshot: null });
    }
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return NextResponse.json({ success: true, tenant, snapshot: raw });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to read cloud snapshot" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tenant = safeKey(body?.tenant || body?.schoolId || "jai-arihant-haldwani");
    const entries = body?.entries && typeof body.entries === "object" ? body.entries : {};

    fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
    const payload = {
      tenant,
      updatedAt: new Date().toISOString(),
      entries,
    };
    fs.writeFileSync(path.join(SNAPSHOT_DIR, `${tenant}.json`), JSON.stringify(payload), "utf8");

    // Best-effort mirror of student arrays into Prisma Student table when present
    const studentBuckets = Object.entries(entries).filter(([k]) => k.includes("student"));
    let syncedStudents = 0;
    for (const [, val] of studentBuckets) {
      let arr: any[] = [];
      try {
        arr = typeof val === "string" ? JSON.parse(val) : Array.isArray(val) ? val : [];
      } catch {
        arr = [];
      }
      for (const st of arr.slice(0, 200)) {
        const adm = String(st?.admissionNo || st?.admission_no || "").trim();
        if (!adm) continue;
        const existing = await prisma.student.findFirst({ where: { admissionNo: adm } });
        if (!existing) {
          await prisma.student.create({
            data: {
              studentCode: String(st?.studentCode || `DG-${Math.floor(1000 + Math.random() * 9000)}`),
              admissionNo: adm,
              apaarId: st?.apaarId || null,
              aadhaarNo: st?.aadhaarNo || null,
              fullName: String(st?.fullName || st?.name || "Student"),
              dateOfBirth: String(st?.dateOfBirth || "2011-04-15"),
              gender: String(st?.gender || "Male"),
              bloodGroup: String(st?.bloodGroup || "B+"),
              category: String(st?.category || "General"),
              grade: String(st?.grade || st?.className || "Class 10"),
              stream: String(st?.stream || "General"),
              section: String(st?.section || "A"),
              rollNo: String(st?.rollNo || "01"),
              enrolledSubjects: Array.isArray(st?.enrolledSubjects) ? st.enrolledSubjects : [],
              fatherName: String(st?.fatherName || ""),
              fatherOccupation: String(st?.fatherOccupation || ""),
              motherName: String(st?.motherName || ""),
              motherOccupation: String(st?.motherOccupation || ""),
              guardianPhone: String(st?.guardianPhone || st?.phone || ""),
              guardianEmail: String(st?.guardianEmail || st?.email || ""),
              familyAnnualIncome: String(st?.familyAnnualIncome || ""),
              residentialAddress: String(st?.residentialAddress || ""),
              city: String(st?.city || "Haldwani"),
              district: String(st?.district || "Nainital"),
              state: String(st?.state || "Uttarakhand"),
              pincode: String(st?.pincode || "263139"),
              transportMode: String(st?.transportMode || "School Bus Fleet"),
              busStopName: String(st?.busStopName || ""),
              feeStatus: String(st?.feeStatus || "Due"),
              tenantSchool: String(st?.tenantSchool || body?.schoolName || "Jai Arihant International School, Haldwani"),
            },
          });
          syncedStudents += 1;
        }
      }
    }

    return NextResponse.json({
      success: true,
      tenant,
      syncedStudents,
      updatedAt: payload.updatedAt,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to persist cloud snapshot" },
      { status: 500 }
    );
  }
}
