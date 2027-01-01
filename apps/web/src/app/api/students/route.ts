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
  try {
    const { searchParams } = new URL(request.url);
    const tenant = searchParams.get("tenant") || searchParams.get("schoolId");
    const where = buildTenantWhere(tenant);

    const students = await prisma.student.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, count: students.length, data: students });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to fetch students" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
  try {
    const body = await request.json();
    const { id, ...updateData } = body;
    const updated = await prisma.student.update({
      where: { id },
      data: {
        admissionNo: updateData.admissionNo,
        apaarId: updateData.apaarId || null,
        aadhaarNo: updateData.aadhaarNo || null,
        fullName: updateData.fullName,
        dateOfBirth: updateData.dateOfBirth,
        gender: updateData.gender,
        bloodGroup: updateData.bloodGroup,
        category: updateData.category,
        grade: updateData.grade,
        stream: updateData.stream,
        section: updateData.section,
        rollNo: updateData.rollNo,
        enrolledSubjects: updateData.enrolledSubjects,
        fatherName: updateData.fatherName,
        fatherOccupation: updateData.fatherOccupation,
        motherName: updateData.motherName,
        motherOccupation: updateData.motherOccupation,
        guardianPhone: updateData.guardianPhone,
        guardianEmail: updateData.guardianEmail,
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
      },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update student" },
      { status: 500 }
    );
  }
}
