import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface IncomingFile {
  name?: string;
  mimeType?: string;
  dataUrl?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const targetType = body?.targetType === "students" ? "students" : "staff";
    const files: IncomingFile[] = Array.isArray(body?.files) ? body.files : [];

    const apiKey = process.env.GEMINI_API_KEY;
    const records = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const cleanName = String(f?.name || `capture-${i + 1}`)
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();

      let extracted: Record<string, unknown> | null = null;
      if (apiKey && typeof f?.dataUrl === "string" && f.dataUrl.includes("base64,")) {
        const base64 = f.dataUrl.split("base64,")[1];
        const mimeType = f.mimeType || "image/jpeg";
        try {
          const prompt =
            targetType === "students"
              ? "Extract student details from this image as JSON: {fullName, phone, email, className, section, rollNo}."
              : "Extract teacher/staff details from this image as JSON: {fullName, phone, email, designation, department, grossSalary}.";
          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType, data: base64 } }] }],
                generationConfig: { responseMimeType: "application/json" },
              }),
            }
          );
          const gJson = await gRes.json().catch(() => null);
          const rawText = gJson?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) extracted = JSON.parse(rawText);
        } catch {
          extracted = null;
        }
      }

      records.push({
        tempId: `intake-${Date.now()}-${i}`,
        sourceName: f?.name || `file-${i + 1}`,
        confidence: extracted ? "high" : "review",
        fullName: String(extracted?.fullName || cleanName || `Record ${i + 1}`),
        phone: String(extracted?.phone || ""),
        email: String(extracted?.email || ""),
        className: String(extracted?.className || "Class 10"),
        section: String(extracted?.section || "A"),
        rollNo: String(extracted?.rollNo || `${i + 1}`),
        designation: String(extracted?.designation || "Teacher / Faculty"),
        department: String(extracted?.department || "Computer Science & AI"),
        grossSalary: Number(extracted?.grossSalary ?? 0),
        selected: true,
      });
    }

    return NextResponse.json({ ok: true, targetType, records });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Batch extraction error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
