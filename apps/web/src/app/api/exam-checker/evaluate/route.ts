import { NextResponse } from "next/server";

const FALLBACK_MODELS = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
];

async function callGeminiWithRetry(apiKey: string, body: unknown) {
  let lastError = "Gemini API error";
  let lastStatus = 500;

  for (const model of Array.from(new Set(FALLBACK_MODELS))) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const data = await resp.json().catch(() => ({}));
      if (resp.ok) {
        return { ok: true as const, data, model };
      }
      lastStatus = resp.status;
      lastError = data?.error?.message || `Gemini API error (${resp.status})`;
      const isRetryable = resp.status === 429 || resp.status === 503 || resp.status >= 500;
      if (!isRetryable) break;
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
  }
  return { ok: false as const, status: lastStatus, error: lastError };
}


function auditAnnotations(raw: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(raw)) return [];
  const strongWrongPhrases = [
    "incorrect option", "wrong option", "wrong answer", "incorrect answer",
    "does not match", "not match", "completely wrong", "false statement", "blank"
  ];
  return raw.map((entry, idx) => {
    const item = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    const maxMarks = Math.max(0.5, Number(item.maxMarks ?? 1));
    let awarded = Number(item.awarded ?? 0);
    let status = String(item.status || "PARTIAL").toUpperCase();
    const qLabel = String(item.qLabel || `Q${idx + 1}`);
    const topic = String(item.topic || "");
    const studentAnswer = String(item.studentAnswer || "").trim();
    const expectedAnswer = String(item.expectedAnswer || "").trim();
    const mistakeText = String(item.mistakeText || "").trim();
    const remark = String(item.remark || "").trim();

    const meta = `${qLabel} ${topic} ${mistakeText} ${remark}`.toLowerCase();
    const isObjective =
      maxMarks <= 1 ||
      /\b(mcq|true.?false|fill.?in|blank|assertion|reason|option)\b/.test(meta);
    const explicitWrong = strongWrongPhrases.some((p) => meta.includes(p));

    // Only force 0 when model explicitly says WRONG or strongWrongPhrases or awarded <= 0
    if (status === "WRONG" || awarded <= 0 || (isObjective && explicitWrong && !/\bcorrect\b/.test(remark.toLowerCase()))) {
      status = "WRONG";
      awarded = 0;
    } else if (status === "CORRECT" && explicitWrong) {
      status = "PARTIAL";
      awarded = Math.min(awarded, Number((maxMarks * 0.5).toFixed(1)));
    } else if (awarded >= maxMarks) {
      status = "CORRECT";
      awarded = maxMarks;
    } else {
      status = "PARTIAL";
    }

    return {
      ...item,
      qLabel,
      studentAnswer,
      expectedAnswer,
      mistakeText,
      maxMarks,
      awarded,
      status,
    };
  });
}

export async function POST(req: Request) {
  try {
    const {
      imageBase64,
      mimeType,
      questionPaperBase64,
      questionPaperMimeType,
      testTitle,
      rubricNotes,
      fileName,
      pageNumber,
      className,
      subject,
    } = await req.json();

    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey || !imageBase64) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY or answer sheet data" },
        { status: 400 }
      );
    }

    if (!questionPaperBase64) {
      return NextResponse.json(
        { error: "Question Paper missing! Random checking blocked. Please upload the Question Paper first." },
        { status: 400 }
      );
    }

    const parts: Array<Record<string, unknown>> = [
      {
        text: `You are a STRICT CBSE board examiner checking a handwritten student answer sheet page-by-page.
MANDATORY QUESTION-PAPER MATCHING & STRICT VERIFICATION:
STEP 1: Read the student's actual handwritten option/answer on the sheet (e.g. if rotated 90/180/270 deg, read it upright).
STEP 2: Compare that exact answer against the attached Question Paper / Marking Scheme.
STEP 3: Be STRICT on MCQs and 1-word answers. If the student's written option/answer does NOT match the exact Question Paper key (or is wrong/blank), set status = "WRONG" and awarded = 0. Do NOT give benefit of doubt on wrong MCQs.
STEP 4: For EVERY visible question/sub-part on this page (Q1(i)..Q1(vi), Q2(i)..), return a separate annotation with its own vertical row position yPct (spread from 12 to 88) and xPct (around 72-84 on the right margin of the answer line).
Extract the exact printed Maximum Marks from the Question Paper into "paperTotalMarks" (e.g. 50, 70, 80).

Page Number: ${pageNumber || 1} | Class: ${className || "Unspecified"} | Subject: ${subject || "Auto-detect"} | Exam: ${testTitle || "Pre-Board"}
File: ${fileName || "sheet"}
Rubric: ${rubricNotes || "Check every visible answer on this page, award step marks, write red-pen remarks, and give accurate explanations."}

CRITICAL TALLY & ANTI-LENIENCY RULE:
For EVERY question/sub-part on this page:
1) First transcribe the student's actual handwritten answer (e.g. "Designing Software", "Biodiversity", option letter/text) into "studentAnswer".
2) Look up the exact question and correct answer/marking scheme from the attached Question Paper into "expectedAnswer".
3) Compare studentAnswer vs expectedAnswer. If studentAnswer is wrong, off-topic, incomplete, or a different MCQ option/concept, you MUST set status = "WRONG", awarded = 0, and explain the mismatch in "mistakeText". Never award 1/1 for a wrong MCQ or wrong term.
4) Only award full marks when studentAnswer genuinely satisfies expectedAnswer for that exact subject's paper.
Return STRICT JSON ONLY (no markdown fences):
{
  "detectedSubject": "string",
  "paperTotalMarks": 50,
  "studentName": "string",
  "rollNo": "string",
  "annotations": [
    {
      "id": "q1",
      "qLabel": "Q1",
      "topic": "topic name",
      "awarded": 1,
      "maxMarks": 2,
      "status": "PARTIAL",
      "studentAnswer": "exact text/option student wrote",
      "expectedAnswer": "exact answer from question paper",
      "mistakeText": "exact mistake or missing part",
      "remark": "short red-pen remark",
      "correctExplanation": "accurate step-wise explanation",
      "xPct": 70,
      "yPct": 24
    }
  ]
}`,
      },
      { inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } },
      {
        inline_data: {
          mime_type: questionPaperMimeType || "application/pdf",
          data: questionPaperBase64,
        },
      },
    ];

    const result = await callGeminiWithRetry(apiKey, {
      contents: [{ parts }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const rawText = result.data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const cleaned = rawText.replace(/^```json\s*|```$/g, "").trim();
    const parsed = JSON.parse(cleaned);
    parsed.annotations = auditAnnotations(parsed?.annotations);
    return NextResponse.json({ ...parsed, modelUsed: result.model });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Evaluation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
