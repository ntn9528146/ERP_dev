import { NextResponse } from 'next/server';

const RETRY_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash-lite',
];

export async function POST(req: Request) {
  try {
    const {
      prompt,
      className,
      subjectName,
      examPattern,
      totalMarks,
      sections,
      generationSeed,
      avoidRepeatedSnippets,
    } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY missing in .env.local' }, { status: 400 });
    }

    const enabledSections = Array.isArray(sections)
      ? sections.filter((s: any) => s.enabled && s.count > 0)
      : [];
    const totalExpectedQs = enabledSections.reduce((sum: number, s: any) => sum + Number(s.count || 0), 0);
    const blueprintSummary =
      enabledSections.length > 0
        ? enabledSections
            .map(
              (s: any) =>
                `- ${s.name}: ${s.count} questions x ${s.marksPerQ} mark(s) = ${s.count * s.marksPerQ} marks`
            )
            .join('\n')
        : `Total Marks: ${totalMarks}`;

    const isCs083 =
      String(subjectName || '').toLowerCase().includes('083') ||
      String(subjectName || '').toLowerCase().includes('computer science') ||
      String(prompt || '').toLowerCase().includes('083');

    const csRules = isCs083
      ? `
- STRICT CBSE CLASS 12 COMPUTER SCIENCE (CODE 083) RULES:
  * Focus strictly on real CBSE 083 syllabus: Python functions/recursion, text & binary file handling, CSV module (csv.reader, csv.writer), Stack using list (append/pop), SQL queries (SELECT, WHERE, ORDER BY, GROUP BY, HAVING, joins), Python-MySQL connectivity (mysql.connector), and Computer Networks (protocols, topologies, switching, IP/MAC, network devices).
  * STRICTLY EXCLUDE out-of-syllabus topics: OOP classes/objects/__init__/__del__/4 pillars, K-Map, Queue data structure, XML, and SQL TCL COMMIT/ROLLBACK.`
      : '';

    const systemInstruction = `You are a senior CBSE curriculum paper setter for Session 2026-27.
Generate a COMPLETE, authentic, exam-ready CBSE question paper strictly matching the user's prompt language and exact section blueprint:
- If the prompt is in Hindi (Devanagari or Hinglish asking for Hindi paper), write ALL instructions, section titles, questions, MCQ options, and marking scheme answers in pure Hindi.
- If the prompt is in English, write everything in English.
- Strictly use real NCERT / CBSE Session 2026-27 syllabus topics for the requested subject and class. NEVER use generic placeholder questions.
- Every single generation MUST produce fresh, distinct questions with varied numbers, scenarios, and code/case examples—never repeat standard placeholder text like "identify the correct concept".
- CRITICAL: Generate ALL ${totalExpectedQs > 0 ? totalExpectedQs : 'required'} questions across ALL enabled sections sequentially (qNum 1 to ${totalExpectedQs > 0 ? totalExpectedQs : 'end'}). Do NOT stop after Section A.
- For all 1-mark MCQs, include realistic options in "opts": {"optA": "...", "optB": "...", "optC": "...", "optD": "..."}.${csRules}

Return ONLY valid JSON matching this exact schema:
{
  "detectedClass": "e.g., Class 12 (Science)",
  "detectedSubject": "e.g., Computer Science (Code 083)",
  "instructions": ["Instruction 1", "Instruction 2"],
  "questions": [
    {
      "qNum": 1,
      "partTitle": "SECTION A (only on the first question of each section)",
      "marks": 1,
      "typeBadge": "MCQ",
      "text": "Question text",
      "opts": { "optA": "...", "optB": "...", "optC": "...", "optD": "..." },
      "orOptionText": "Optional internal choice question",
      "answerKey": "Correct option / stepwise marking scheme"
    }
  ]
}`;

    const avoidBlock =
      Array.isArray(avoidRepeatedSnippets) && avoidRepeatedSnippets.length > 0
        ? `\nDo NOT repeat questions from these recent papers:\n${avoidRepeatedSnippets.join('\n---\n')}`
        : '';

    const userMessage = `${prompt ? `Request: ${prompt}\n` : ''}Uniqueness Seed: ${generationSeed || Date.now()}
Class: ${className}
Subject: ${subjectName}
Examination Pattern: ${examPattern}
Maximum Marks: ${totalMarks}
Mandatory Section Blueprint (Generate EVERY question in EVERY section below):
${blueprintSummary}${avoidBlock}`;

    let lastError = 'Gemini API did not return valid paper content';

    for (const modelName of RETRY_FALLBACK_MODELS) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemInstruction }] },
                contents: [{ role: 'user', parts: [{ text: userMessage }] }],
                generationConfig: {
                  responseMimeType: 'application/json',
                  temperature: 0.8,
                  maxOutputTokens: 8192,
                },
              }),
            }
          );

          const data = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

          if (rawText) {
            return NextResponse.json(JSON.parse(rawText));
          }

          lastError = data?.error?.message || lastError;
          const isOverloaded =
            response.status === 503 ||
            response.status === 429 ||
            lastError.toLowerCase().includes('high demand') ||
            lastError.toLowerCase().includes('overloaded');

          if (!isOverloaded) {
            break;
          }
          await new Promise((r) => setTimeout(r, attempt === 0 ? 1000 : 2500));
        } catch (err: any) {
          lastError = err?.message || lastError;
          await new Promise((r) => setTimeout(r, 1000));
        }
      }
    }

    return NextResponse.json({ error: lastError }, { status: 500 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
