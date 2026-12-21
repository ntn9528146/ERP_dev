import { generateRegistrationNumber, getCurrentSessionYear, getSessionYearOptions, getLocalDateTimeValue } from "../../../lib/registrationNumber";
import { NextRequest, NextResponse } from "next/server";

const MODEL_CHAIN = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"];

export const maxDuration = 60;

async function callGeminiVision(apiKey: string, parts: any[]): Promise<string> {
  let lastErr = "Gemini Vision request failed";
  for (const model of MODEL_CHAIN) {
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      model +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    for (let attempt = 1; attempt <= 2; attempt++) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.2 },
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (text.trim().length > 10) return text;
      } else {
        const errText = await res.text();
        lastErr = `${model} HTTP ${res.status}: ${errText.slice(0, 140)}`;
        if ((res.status === 503 || res.status === 429) && attempt < 2) {
          await new Promise((r) => setTimeout(r, 900));
          continue;
        }
        break;
      }
    }
  }
  throw new Error(lastErr);
}

function toInlinePart(dataUrl: string) {
  const match = String(dataUrl || "").match(
    /^data:((?:image\/[a-zA-Z0-9+.-]+)|application\/pdf);base64,(.+)$/
  );
  if (!match) return null;
  return {
    inlineData: {
      mimeType: match[1],
      data: match[2],
    },
  };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const mode: "solve-paper" | "check-sheet" = body.mode || "solve-paper";
    const markingMode: "lenient" | "strict" =
      body.markingMode === "strict" ? "strict" : "lenient";
    const className = String(body.className || "Class 12");
    const subject = String(body.subject || "Information Technology (Code 402)");
    const studentName = String(body.studentName || "Unknown Student");
    const rollNo = String(body.rollNo || "N/A");
    const questionPaperImages: string[] = Array.isArray(body.questionPaperImages)
      ? body.questionPaperImages.slice(0, 10)
      : [];
    const answerSheetImages: string[] = Array.isArray(body.answerSheetImages)
      ? body.answerSheetImages.slice(0, 10)
      : [];
    const customAnswerKey = String(body.customAnswerKey || "");

    const parts: any[] = [];

    if (mode === "solve-paper") {
      if (questionPaperImages.length === 0) {
        return NextResponse.json(
          { error: "Alert: Question Paper upload nahi kiya gaya hai. Pehle Question Paper upload karein." },
          { status: 400 }
        );
      }

      parts.push({
        text: [
          `You are a senior CBSE Academic teacher for ${className} ${subject}.`,
          `Read ALL attached question paper pages/PDFs carefully and provide complete, accurate answers with step-by-step detailed explanation.`,
          `Return STRICT JSON only:`,
          `{ "maxMarks": 50, "questions": [ { "qNum": "1", "section": "Section A", "maxMarks": 1, "questionText": "...", "answer": "...", "detailedExplanation": "..." } ] }`,
        ].join("\n"),
      });

      for (const img of questionPaperImages) {
        const inline = toInlinePart(img);
        if (inline) parts.push(inline);
      }

      const raw = await callGeminiVision(apiKey, parts);
      const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/gim, "").trim();
      const match = cleaned.match(/\{[\s\S]*\}/);
      const parsed = match ? JSON.parse(match[0]) : { maxMarks: 0, questions: [] };
      return NextResponse.json({ success: true, data: parsed });
    }

    if (questionPaperImages.length === 0) {
      return NextResponse.json(
        { error: "Alert: Is subject ka Question Paper upload nahi kiya gaya hai. Pehle Question Paper upload karein." },
        { status: 400 }
      );
    }

    if (answerSheetImages.length === 0) {
      return NextResponse.json(
        { error: "Please upload or capture at least 1 student answer sheet page or PDF." },
        { status: 400 }
      );
    }

    const markingPolicyText =
      markingMode === "strict"
        ? "STRICT MARKING: Follow CBSE marking scheme rigidly. Award marks ONLY for exact concepts, formulas, keywords, and final answers."
        : "LENIENT MARKING (DEFAULT): Award generous step-wise credit for correct formulas, valid logic, or partial steps even if there is a minor slip.";

    parts.push({
      text: [
        `You are a physical copy-checking CBSE teacher checking a student's answer sheet with a RED PEN strictly against the uploaded Question Paper.`,
        `Class: ${className} | Subject: ${subject} | Student: ${studentName} | Roll No: ${rollNo}.`,
        `Marking Mode: ${markingMode.toUpperCase()} — ${markingPolicyText}`,
        `Instructions:`,
        `1. Check EVERY answer strictly against the uploaded Question Paper.`,
        `2. Specify exact "pageNumber" (1-based index matching the attached student answer sheet pages) where each answer appears.`,
        `3. Write clear "stepWiseBreakdown" (e.g., "+0.5 definition, +0.5 example, -0.5 missing keyword").`,
        `4. Write a short student-friendly "deductionNote" explaining WHERE marks were cut (or "Full marks — Well written" if no cut).`,
        `5. Calculate Section-wise marks obtained vs max marks and Grand Total.`,
        customAnswerKey ? `Reference Answer Key:\n${customAnswerKey.slice(0, 6000)}` : "",
        `Return STRICT JSON only:`,
        `{`,
        `  "studentName": "${studentName}",`,
        `  "rollNo": "${rollNo}",`,
        `  "markingMode": "${markingMode}",`,
        `  "totalObtained": 0,`,
        `  "totalMaxMarks": 40,`,
        `  "percentage": 0,`,
        `  "overallRemark": "Short constructive feedback",`,
        `  "sectionSummary": [ { "section": "Section A", "obtained": 0, "maxMarks": 24 } ],`,
        `  "evaluatedQuestions": [`,
        `    {`,
        `      "qNum": "1(ii)",`,
        `      "section": "Section A",`,
        `      "maxMarks": 1,`,
        `      "marksObtained": 1,`,
        `      "status": "correct",`,
        `      "stepWiseBreakdown": "Correct option (+1)",`,
        `      "deductionNote": "Full marks",`,
        `      "teacherRemark": "Good",`,
        `      "pageNumber": 1`,
        `    }`,
        `  ]`,
        `}`,
      ]
        .filter(Boolean)
        .join("\n"),
    });

    parts.push({ text: "=== UPLOADED QUESTION PAPER PAGES / PDFS ===" });
    for (const img of questionPaperImages) {
      const inline = toInlinePart(img);
      if (inline) parts.push(inline);
    }

    parts.push({ text: "=== STUDENT ANSWER SHEET PAGES (NUMBERED 1..N) ===" });
    for (const img of answerSheetImages) {
      const inline = toInlinePart(img);
      if (inline) parts.push(inline);
    }

    const raw = await callGeminiVision(apiKey, parts);
    const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/gim, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const parsed = match ? JSON.parse(match[0]) : null;
    if (!parsed) {
      return NextResponse.json(
        { error: "Could not parse evaluation response. Please retry with clearer photos or PDF." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Evaluation failed" },
      { status: 500 }
    );
  }
}
