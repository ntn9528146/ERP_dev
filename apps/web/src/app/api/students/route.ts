import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export const dynamic = "force-dynamic";

function buildTenantWhere(tenantParam: string | null) {
  const raw = String(tenantParam || "").trim();
  if (!raw) return undefined;
  const norm = raw.toLowerCase();
  const variants = new Set<string>([raw, norm]);

  if (norm.includes("arihant") || norm.includes("jais")) {
    variants.add("jai-arihant-haldwani");
    variants.add("jai-arihant");
    variants.add("jai_arihant");
    variants.add("Jai Arihant International School, Haldwani");
  } else if (norm.includes("dps") || norm.includes("nainital")) {
    variants.add("dps-nainital");
    variants.add("Delhi Public School (Nainital)");
  } else if (norm.includes("arden")) {
    variants.add("arden-haldwani");
  }

  return {
    OR: Array.from(variants).map((v) => ({
      tenantSchool: { contains: v, mode: "insensitive" as const },
    })),
  };
}

export async function GET(request: Request) {
  // SAFE_GET_STUDENTS_V103
  const { searchParams } = new URL(request.url);
  const tenantParam = String(searchParams.get("tenant") || searchParams.get("tenantSchool") || "").trim();
  const schoolIdParam = String(searchParams.get("schoolId") || "").trim();
  const gradeParam = String(searchParams.get("grade") || searchParams.get("className") || "").trim().toLowerCase();
  const allSchools = searchParams.get("allSchools") === "1" || tenantParam.toLowerCase() === "all";

  const norm = (v: string) =>
    String(v || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const targetKey = allSchools ? "" : norm(schoolIdParam || tenantParam);

  const applyFilters = (rows: any[]) =>
    rows.filter((r: any) => {
      const tenantOk =
        !targetKey ||
        (() => {
          const rk = norm(r?.tenantSchool || r?.schoolId || "");
          return !rk || rk === targetKey || rk.includes(targetKey) || targetKey.includes(rk);
        })();
      const gradeOk =
        !gradeParam ||
        gradeParam === "all" ||
        String(r?.grade || r?.className || "").toLowerCase().includes(gradeParam);
      return tenantOk && gradeOk;
    });

  try {
    let rows: any[] = [];
    try {
      rows = await prisma.student.findMany({ orderBy: { createdAt: "desc" } });
    } catch {
      rows = await prisma.student.findMany();
    }

    const filtered = applyFilters(rows);
    return NextResponse.json({
      success: true,
      dbConnected: true,
      tenant: allSchools ? "all" : tenantParam || schoolIdParam || "all",
      count: filtered.length,
      data: filtered,
    });
  } catch (err: any) {
    // Fallback to cloud snapshot files if Neon DB is temporarily 503/unreachable
    try {
      const fsMod = require("fs");
      const pathMod = require("path");
      const snapDir = pathMod.join(process.cwd(), ".dg_cloud_snapshots");
      const snapshotRows: any[] = [];
      if (fsMod.existsSync(snapDir)) {
        for (const file of fsMod.readdirSync(snapDir)) {
          if (!file.endsWith(".json")) continue;
          const snap = JSON.parse(fsMod.readFileSync(pathMod.join(snapDir, file), "utf8"));
          const entries = snap?.entries && typeof snap.entries === "object" ? snap.entries : {};
          for (const [k, v] of Object.entries(entries)) {
            if (!k.includes("student")) continue;
            const parsed = typeof v === "string" ? JSON.parse(v) : v;
            if (Array.isArray(parsed)) snapshotRows.push(...parsed);
          }
        }
      }
      const filteredSnap = applyFilters(snapshotRows);
      return NextResponse.json({
        success: true,
        dbConnected: false,
        fallback: "cloud_snapshot",
        error: err?.message || "Database unavailable (503)",
        code: err?.code || "DB_503",
        tenant: allSchools ? "all" : tenantParam || schoolIdParam || "all",
        count: filteredSnap.length,
        data: filteredSnap,
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          dbConnected: false,
          error: err?.message || "Database query failed on /api/students",
          code: err?.code || "DB_503",
          data: [],
        },
        { status: 503 }
      );
    }
  }
}

export async function POST(request: Request) {
  // SAFE_POST_TENANT_V101
  try {
    const body = await request.json();
    const studentCode = `DG-2026-${Math.floor(100 + Math.random() * 900)}`;

    const newStudent = await prisma.student.create({
      data: {
        studentCode,
        admissionNo: body.admissionNo || `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        apaarId: body.apaarId || null,
        aadhaarNo: body.aadhaarNo || null,
        fullName: body.fullName || body.name || "Student",
        dateOfBirth: body.dateOfBirth || "2011-04-15",
        gender: body.gender || "Male",
        bloodGroup: body.bloodGroup || "B+",
        category: body.category || "General",
        grade: body.grade || body.className || "Class 10",
        stream: body.stream || "General",
        section: body.section || "A",
        rollNo: body.rollNo || "1001",
        enrolledSubjects: body.enrolledSubjects || [],
        fatherName: body.fatherName || "",
        fatherOccupation: body.fatherOccupation || "",
        motherName: body.motherName || "",
        motherOccupation: body.motherOccupation || "",
        guardianPhone: body.guardianPhone || body.phone || "",
        guardianEmail: body.guardianEmail || body.email || "",
        familyAnnualIncome: body.familyAnnualIncome || "",
        residentialAddress: body.residentialAddress || "",
        city: body.city || "Haldwani",
        district: body.district || "Nainital",
        state: body.state || "Uttarakhand",
        pincode: body.pincode || "263139",
        transportMode: body.transportMode || "School Bus Fleet",
        busStopName: body.busStopName || "",
        feeStatus: body.feeStatus || "Due",
        tenantSchool: body.tenantSchool || body.schoolId || "Jai Arihant International School, Haldwani",
      },
    });

    return NextResponse.json({ success: true, data: newStudent }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to create student" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  // PUT_TRACE_V92
  try {
    const body = await request.json();
    const { id, ...updateData } = body;
    // SAFE_PUT_FALLBACK_V91
    const existing =
      (id ? await prisma.student.findUnique({ where: { id } }).catch(() => null) : null) ||
      (updateData.admissionNo
        ? await prisma.student.findFirst({ where: { admissionNo: String(updateData.admissionNo) } })
        : null);

    const dataPayload = {
      admissionNo: updateData.admissionNo,
      apaarId: updateData.apaarId || null,
      aadhaarNo: updateData.aadhaarNo || null,
      fullName: updateData.fullName || updateData.name,
      dateOfBirth: updateData.dateOfBirth,
      gender: updateData.gender,
      bloodGroup: updateData.bloodGroup,
      category: updateData.category,
      grade: updateData.grade || updateData.className,
      stream: updateData.stream,
      section: updateData.section,
      rollNo: updateData.rollNo,
      enrolledSubjects: updateData.enrolledSubjects,
      fatherName: updateData.fatherName,
      fatherOccupation: updateData.fatherOccupation,
      motherName: updateData.motherName,
      motherOccupation: updateData.motherOccupation,
      guardianPhone: updateData.guardianPhone || updateData.phone,
      guardianEmail: updateData.guardianEmail || updateData.email,
      familyAnnualIncome: updateData.familyAnnualIncome,
      residentialAddress: updateData.residentialAddress,
      city: updateData.city,
      district: updateData.district,
      state: updateData.state,
      pincode: updateData.pincode,
      transportMode: updateData.transportMode,
      busStopName: updateData.busStopName,
      feeStatus: updateData.feeStatus,
      tenantSchool: updateData.tenantSchool,
    };

    const updated = existing
      ? await prisma.student.update({ where: { id: existing.id }, data: dataPayload })
      : await prisma.student.create({
          data: {
            ...dataPayload,
            studentCode: updateData.studentCode || `DG-2026-${Math.floor(100 + Math.random() * 900)}`,
            admissionNo: updateData.admissionNo || `JAIS-2026-${Math.floor(100 + Math.random() * 900)}`,
            fullName: dataPayload.fullName || "Student",
            dateOfBirth: dataPayload.dateOfBirth || "2011-04-15",
            gender: dataPayload.gender || "Male",
            bloodGroup: dataPayload.bloodGroup || "B+",
            category: dataPayload.category || "General",
            grade: dataPayload.grade || "Class 10",
            stream: dataPayload.stream || "General",
            section: dataPayload.section || "A",
            rollNo: dataPayload.rollNo || "01",
            enrolledSubjects: Array.isArray(dataPayload.enrolledSubjects) ? dataPayload.enrolledSubjects : [],
            tenantSchool: dataPayload.tenantSchool || "Jai Arihant International School, Haldwani",
          },
        });
    return NextResponse.json({ success: true, data: updated, persistedTo: existing ? "db_update" : "db_create" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update student" },
      { status: 500 }
    );
  }
}

// BULK_UPSERT_V99
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const records = Array.isArray(body?.students) ? body.students : Array.isArray(body) ? body : [];
    const tenantSchool = String(body?.tenantSchool || "Jai Arihant International School, Haldwani");

    if (records.length === 0) {
      return NextResponse.json({ success: false, error: "No student records provided for bulk sync." }, { status: 400 });
    }

    let upserted = 0;
    const saved: any[] = [];

    for (const raw of records.slice(0, 500)) {
      const admissionNo = String(raw?.admissionNo || raw?.admission_no || "").trim();
      const studentCode = String(raw?.studentCode || raw?.student_code || "").trim();
      const fullName = String(raw?.fullName || raw?.name || "").trim();
      if (!fullName && !admissionNo) continue;

      // STRICT_TENANT_LOCK_V100: lookup scoped strictly to tenantSchool
      const rowTenant = String(raw?.tenantSchool || tenantSchool).trim();
      const existingById = raw?.id
        ? await prisma.student.findUnique({ where: { id: String(raw.id) } }).catch(() => null)
        : null;
      const existing =
        (existingById && String(existingById.tenantSchool || "").trim() === rowTenant ? existingById : null) ||
        (admissionNo ? await prisma.student.findFirst({ where: { admissionNo, tenantSchool: rowTenant } }) : null) ||
        (studentCode ? await prisma.student.findFirst({ where: { studentCode, tenantSchool: rowTenant } }) : null);

      const payload = {
        admissionNo: admissionNo || existing?.admissionNo || `JAIS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        studentCode: studentCode || existing?.studentCode || `DG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        apaarId: raw?.apaarId ?? existing?.apaarId ?? null,
        aadhaarNo: raw?.aadhaarNo ?? existing?.aadhaarNo ?? null,
        fullName: fullName || existing?.fullName || "Student",
        dateOfBirth: String(raw?.dateOfBirth || existing?.dateOfBirth || "2011-04-15"),
        gender: String(raw?.gender || existing?.gender || "Male"),
        bloodGroup: String(raw?.bloodGroup || existing?.bloodGroup || "B+"),
        category: String(raw?.category || existing?.category || "General"),
        grade: String(raw?.grade || raw?.className || existing?.grade || "Class 10"),
        stream: String(raw?.stream || existing?.stream || "General"),
        section: String(raw?.section || existing?.section || "A"),
        rollNo: String(raw?.rollNo || existing?.rollNo || "01"),
        enrolledSubjects: Array.isArray(raw?.enrolledSubjects)
          ? raw.enrolledSubjects
          : Array.isArray(existing?.enrolledSubjects)
            ? existing.enrolledSubjects
            : ["Core CBSE Subjects"],
        fatherName: String(raw?.fatherName ?? existing?.fatherName ?? ""),
        fatherOccupation: String(raw?.fatherOccupation ?? existing?.fatherOccupation ?? ""),
        motherName: String(raw?.motherName ?? existing?.motherName ?? ""),
        motherOccupation: String(raw?.motherOccupation ?? existing?.motherOccupation ?? ""),
        guardianPhone: String(raw?.guardianPhone || raw?.phone || existing?.guardianPhone || ""),
        guardianEmail: String(raw?.guardianEmail || raw?.email || existing?.guardianEmail || ""),
        familyAnnualIncome: String(raw?.familyAnnualIncome ?? existing?.familyAnnualIncome ?? ""),
        residentialAddress: String(raw?.residentialAddress ?? existing?.residentialAddress ?? ""),
        city: String(raw?.city || existing?.city || "Haldwani"),
        district: String(raw?.district || existing?.district || "Nainital"),
        state: String(raw?.state || existing?.state || "Uttarakhand"),
        pincode: String(raw?.pincode || existing?.pincode || "263139"),
        transportMode: String(raw?.transportMode || existing?.transportMode || "School Bus Fleet"),
        busStopName: String(raw?.busStopName ?? existing?.busStopName ?? ""),
        feeStatus: String(raw?.feeStatus || existing?.feeStatus || "Due"),
        tenantSchool: existing ? existing.tenantSchool : rowTenant,
      };

      const row = existing
        ? await prisma.student.update({ where: { id: existing.id }, data: payload })
        : await prisma.student.create({ data: payload });

      saved.push(row);
      upserted += 1;
    }

    return NextResponse.json({ success: true, upserted, data: saved, persistedTo: "neon_postgresql" });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Bulk DB upsert failed" },
      { status: 500 }
    );
  }
}
