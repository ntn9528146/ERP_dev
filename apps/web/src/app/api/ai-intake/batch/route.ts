import { NextRequest, NextResponse } from "next/server";

interface IncomingItem {
  name: string;
  mimeType: string;
  base64: string;
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let schoolId = "default";
    let targetType = "students";
    const items: IncomingItem[] = [];

    if (contentType.includes("application/json")) {
      const body = await req.json();
      schoolId = String(body?.schoolId || "default");
      targetType = String(body?.targetType || "students");
      const files = Array.isArray(body?.files) ? body.files : [];
      for (const f of files) {
        const dataUrl = String(f?.dataUrl || "");
        const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
        const mimeType = match ? match[1] : String(f?.mimeType || "image/jpeg");
        const base64 = match ? match[2] : dataUrl;
        if (base64) {
          items.push({ name: String(f?.name || "upload.jpg"), mimeType, base64 });
        }
      }
    } else {
      const formData = await req.formData();
      schoolId = String(formData.get("schoolId") || "default");
      targetType = String(formData.get("targetType") || "students");
      const files = formData.getAll("files").filter((f): f is File => f instanceof File);
      for (const f of files) {
        const buf = Buffer.from(await f.arrayBuffer());
        items.push({
          name: f.name,
          mimeType: f.type || "application/octet-stream",
          base64: buf.toString("base64"),
        });
      }
    }

    if (items.length === 0) {
      return NextResponse.json(
        { records: [], error: "No files received by /api/ai-intake/batch" },
        { status: 400 }
      );
    }

    const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
    const extractedRecords: Array<Record<string, any>> = [];
    const diagnostics: string[] = [];

    for (const item of items) {
      const isCsv =
        item.mimeType.includes("csv") || item.name.toLowerCase().endsWith(".csv");

      if (isCsv) {
        const text = Buffer.from(item.base64, "base64").toString("utf8");
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        lines.slice(1).forEach((line, idx) => {
          const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
          extractedRecords.push({
            tempId: `csv-${Date.now()}-${idx}`,
            fullName: cols[1] || cols[0] || `Student ${idx + 1}`,
            rollNo: cols[0] || String(idx + 1),
            className: cols[2] || "Class 10",
            section: cols[3] || "A",
            marks: cols[4] || "",
            subject: cols[5] || "IT (Code 402)",
            examType: cols[6] || "PREBOARD_IT",
            phone: cols[7] || "",
            email: "",
            destination: "STUDENT_AND_MARKS",
            sourceName: item.name,
            confidence: "high",
            selected: true,
          });
        });
        continue;
      }

      if (apiKey && (item.mimeType.startsWith("image/") || item.mimeType === "application/pdf")) {
        const prompt = [
          "You are an Indian school ERP AI data router.",
          "Extract EVERY student row from this marksheet, register, or image.",
          "Do NOT collapse multiple rows into one.",
          "Return ONLY a JSON array of objects with keys:",
          "fullName, rollNo, className, section, phone, email, subject, examType, marks, destination ('STUDENT_AND_MARKS' | 'EXAM_MARKS' | 'STUDENT').",
        ].join(" ");

        const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"];
        let gemRes: Response | null = null;
        for (const model of models) {
          gemRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      { text: prompt },
                      { inlineData: { mimeType: item.mimeType, data: item.base64 } },
                    ],
                  },
                ],
                generationConfig: { responseMimeType: "application/json" },
              }),
            }
          );
          if (gemRes.ok) break;
        }

        if (gemRes && gemRes.ok) {
          const gemJson = await gemRes.json();
          const rawText = gemJson?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
          const cleaned = rawText.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();
          const parsed = JSON.parse(cleaned);
          if (Array.isArray(parsed) && parsed.length > 0) {
            parsed.forEach((row: any, idx: number) => {
              const marksVal = row?.marks ?? "";
              extractedRecords.push({
                tempId: `ai-${Date.now()}-${idx}`,
                fullName: String(row?.fullName || row?.name || row?.studentName || "").trim(),
                rollNo: String(row?.rollNo || row?.roll || "").trim(),
                className: String(row?.className || row?.class || "Class 10").trim(),
                section: String(row?.section || "A").trim(),
                phone: String(row?.phone || "").trim(),
                email: String(row?.email || "").trim(),
                subject: String(row?.subject || "IT (Code 402)").trim(),
                examType: String(row?.examType || "PREBOARD_IT").trim(),
                marks: marksVal,
                destination:
                  row?.destination ||
                  (marksVal !== "" && marksVal !== undefined ? "STUDENT_AND_MARKS" : "STUDENT"),
                sourceName: item.name,
                confidence: "high",
                selected: true,
              });
            });
            continue;
          }
        } else {
          const errText = await gemRes.text().catch(() => "");
          diagnostics.push(`Gemini ${gemRes.status}: ${errText.slice(0, 180)}`);
        }
      } else if (!apiKey) {
        diagnostics.push("GEMINI_API_KEY missing in server env");
      }

      // Draft row fallback so teacher can edit & preview instead of getting 0 rows
      extractedRecords.push({
        tempId: `draft-${Date.now()}-${extractedRecords.length}`,
        fullName: "",
        rollNo: "",
        className: "Class 10",
        section: "A",
        phone: "",
        email: "",
        subject: "IT (Code 402)",
        examType: "PREBOARD_IT",
        marks: "",
        destination: targetType === "students" ? "STUDENT_AND_MARKS" : "EXAM_MARKS",
        sourceName: item.name,
        confidence: "review",
        isDraft: true,
        selected: false,
      });
    }

    return NextResponse.json({
      schoolId,
      targetType,
      count: extractedRecords.length,
      records: extractedRecords,
      diagnostics,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "AI intake failed", records: [] },
      { status: 500 }
    );
  }
}
