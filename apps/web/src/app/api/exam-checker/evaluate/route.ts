import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { imageBase64, mimeType, testTitle, rubricNotes, fileName } = await req.json();
    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey || !imageBase64) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY or imageBase64" },
        { status: 400 }
      );
    }

    const prompt = `You are an experienced CBSE teacher checking a handwritten student answer sheet for "${testTitle || "Exam"}".
Rubric: ${rubricNotes || "Give step marks, mark exact mistakes, and write crisp teacher remarks."}
Inspect the uploaded answer sheet image/PDF and return STRICT JSON ONLY (no markdown fences) in this exact format:
{
  "studentName": "string (detected or from filename ${fileName || "Student"})",
  "annotations": [
    {
      "id": "q1",
      "qLabel": "Q1",
      "topic": "short topic name",
      "awarded": 1.5,
      "maxMarks": 2,
      "status": "CORRECT",
      "remark": "short teacher remark written on the copy",
      "xPct": 72,
      "yPct": 28
    }
  ]
}
Rules:
- status must be exactly "CORRECT", "PARTIAL", or "WRONG".
- xPct and yPct must be integers between 15 and 88 pointing to where the answer sits on the page.`;

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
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
                {
                  inline_data: {
                    mime_type: mimeType || "image/jpeg",
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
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

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);
    return NextResponse.json(parsed);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Evaluation failed" },
      { status: 500 }
    );
  }
}
