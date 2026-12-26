import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { questionPaperBase64, mimeType, className, subject, examType } = await req.json();
    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey || !questionPaperBase64) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY or uploaded question paper" },
        { status: 400 }
      );
    }

    const prompt = `You are a senior CBSE teacher. Solve the attached Question Paper completely for:
Class: ${className || "Class 12"} | Subject: ${subject || "Subject"} | Exam: ${examType || "Exam"}
Provide a clear, well-structured, question-by-question answer key & step-by-step marking scheme (plain text, easy to read and print).`;

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType || "application/pdf", data: questionPaperBase64 } },
              ],
            },
          ],
          generationConfig: { temperature: 0.2 },
        }),
      }
    );

    const data = await resp.json();
    if (!resp.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Gemini API error" },
        { status: resp.status }
      );
    }

    const solutionText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No solution generated.";
    return NextResponse.json({ solutionText });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Solution generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
