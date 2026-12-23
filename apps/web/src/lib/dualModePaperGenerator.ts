import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { FullGeneratedQuestion } from "./subjectPaperBanks";

export type EngineProfile = "adaptive-synthesis" | "verified-repository";

export interface DualModePaperRequest {
  subject?: string;
  className?: string;
  engineProfile?: EngineProfile;
  maxMarks?: number;
  excludeTexts?: string[];
  sectionsConfig?: Array<{ marks: number; count: number }>;
  selectedTopics?: string[];
}

export interface DualModePaperResponse {
  engineLabel: string;
  generationSource: "google-live" | "curated-bank";
  totalQuestions: number;
  totalMarks: number;
  questions: FullGeneratedQuestion[];
}

const MODELS = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.5-flash"];
const HISTORY_FILE = path.join(process.cwd(), ".paper-history.json");
const MAX_HISTORY_PER_KEY = 250;

const SECTION_ANGLES = [
  "Use fresh Indian business/real-life scenarios, unusual numerical values, and newly invented entity names.",
  "Prioritize application-based HOTS, analytical comparison, and multi-step reasoning over direct recall.",
  "Avoid the top 5 most common textbook questions; pick underrepresented sub-concepts and edge cases.",
  "Frame questions around practical adjustments, error detection, journal/case interpretation, and data tables.",
  "Use varied cognitive stems (identify, evaluate, reconcile, justify, contrast) with distinct figures.",
];

function cleanOpt(v: unknown): string {
  return String(v || "").replace(/^\([A-D]\)[.):\s-]+/i, "").trim();
}

function fingerprint(text: string): string {
  return String(text || "")
    .toLowerCase()
    .replace(/\d+/g, "#")
    .replace(/[^a-z#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function loadHistory(key: string): string[] {
  try {
    if (!fs.existsSync(HISTORY_FILE)) return [];
    const data = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
    return Array.isArray(data?.[key]) ? data[key] : [];
  } catch {
    return [];
  }
}

function saveHistory(key: string, items: string[]): void {
  try {
    const existing = fs.existsSync(HISTORY_FILE)
      ? JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"))
      : {};
    const merged = Array.from(new Set([...(existing[key] || []), ...items])).slice(
      -MAX_HISTORY_PER_KEY
    );
    existing[key] = merged;
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(existing, null, 2), "utf8");
  } catch {}
}

function defaultBlocks(maxMarks?: number): Array<{ marks: number; count: number }> {
  if (maxMarks === 70) {
    return [
      { marks: 1, count: 18 },
      { marks: 2, count: 6 },
      { marks: 3, count: 6 },
      { marks: 4, count: 3 },
      { marks: 5, count: 4 },
    ];
  }
  return [
    { marks: 1, count: 20 },
    { marks: 3, count: 6 },
    { marks: 4, count: 3 },
    { marks: 6, count: 5 },
  ];
}

async function askGemini(apiKey: string, prompt: string): Promise<string> {
  let lastErr = "Gemini call failed";
  for (const model of MODELS) {
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      model +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    for (let tryNo = 1; tryNo <= 2; tryNo++) {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 1.0,
            topP: 0.95,
            topK: 40,
            responseMimeType: "application/json",
          },
        }),
      });

      if (resp.ok) {
        const payload = await resp.json();
        const out = payload?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (out.trim().length > 20) return out;
      } else {
        const bodyTxt = await resp.text();
        lastErr = model + " HTTP " + resp.status + ": " + bodyTxt.slice(0, 140);
        if ((resp.status === 503 || resp.status === 429) && tryNo < 2) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        break;
      }
    }
  }
  throw new Error(lastErr);
}

function parseQuestions(
  raw: string,
  marks: number,
  count: number,
  seen: Set<string>
): FullGeneratedQuestion[] {
  const txt = String(raw || "").replace(/^```(?:json)?\s*|\s*```$/gim, "").trim();
  const list: FullGeneratedQuestion[] = [];

  try {
    const match = txt.match(/\{[\s\S]*\}/) || txt.match(/\[[\s\S]*\]/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.questions)
        ? parsed.questions
        : [];
      for (const row of arr) {
        if (list.length >= count) break;
        const qText = String(row?.text || row?.question || "").trim();
        const fp = fingerprint(qText);
        if (!qText || !fp || seen.has(fp)) continue;
        seen.add(fp);
        const o = row?.options || {};
        const hasOptions =
          marks === 1 && Boolean(o.optA || o.A || o.a || Array.isArray(row?.options));
        list.push({
          qNum: list.length + 1,
          marks,
          typeBadge: marks === 1 ? "MCQ" : "SUBJECTIVE",
          text: qText,
          options: hasOptions
            ? Array.isArray(row.options)
              ? {
                  optA: cleanOpt(row.options[0]) || "Option A",
                  optB: cleanOpt(row.options[1]) || "Option B",
                  optC: cleanOpt(row.options[2]) || "Option C",
                  optD: cleanOpt(row.options[3]) || "Option D",
                }
              : {
                  optA: cleanOpt(o.optA || o.A || o.a) || "Option A",
                  optB: cleanOpt(o.optB || o.B || o.b) || "Option B",
                  optC: cleanOpt(o.optC || o.C || o.c) || "Option C",
                  optD: cleanOpt(o.optD || o.D || o.d) || "Option D",
                }
            : undefined,
          answerKey: String(row?.answerKey || row?.answer || "CBSE 2026-27 Marking Scheme."),
        });
      }
    }
  } catch {}

  return list;
}

export async function generateDualModePaper(
  req: DualModePaperRequest
): Promise<DualModePaperResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY missing in .env.local");
  }

  const subj = req.subject || "Accountancy (Code 055)";
  const cls = req.className || "Class 12";
  const historyKey = (cls + "::" + subj).toLowerCase();
  const blocks =
    req.sectionsConfig && req.sectionsConfig.length > 0
      ? req.sectionsConfig
      : defaultBlocks(req.maxMarks);
  const topics =
    req.selectedTopics && req.selectedTopics.length > 0 ? req.selectedTopics.join(", ") : "";

  const pastSnippets = [
    ...loadHistory(historyKey),
    ...(req.excludeTexts || []).map((x) => String(x || "").trim().slice(0, 90)),
  ].filter(Boolean);

  const seen = new Set<string>(pastSnippets.map((x) => fingerprint(x)));
  const runSeed = crypto.randomBytes(6).toString("hex").toUpperCase();
  const angleOffset = Math.floor(Math.random() * SECTION_ANGLES.length);

  const perSection = await Promise.all(
    blocks.map(async (b, idx) => {
      const m = Number(b.marks || 1);
      const c = Number(b.count || 1);
      const sec = String.fromCharCode(65 + idx);
      const angle = SECTION_ANGLES[(angleOffset + idx) % SECTION_ANGLES.length];
      const avoid = pastSnippets.slice(-40).join(" | ");
      const prompt = [
        "CBSE Academic 2026-27 exam paper setter for " + cls + " " + subj + ".",
        "Unique Paper Seed: " + runSeed + "-SEC-" + sec + "-" + crypto.randomInt(1000, 9999),
        "Generate " + (c + 2) + " completely original questions for Section " + sec + " (" + m + " mark each). Keep each question distinct from the others in this section.",
        "Style directive: " + angle,
        topics ? "Syllabus topics: " + topics : "Follow official CBSE 2026-27 syllabus for " + subj + ".",
        m === 1
          ? "Provide 1-mark MCQs/Assertion-Reason/Match-the-Following with 4 options without (A)/(B)/(C)/(D) prefix."
          : "Provide CBSE 2026-27 subjective questions with mark breakup and OR options where standard.",
        avoid ? "STRICTLY DO NOT repeat or paraphrase any of these prior questions: " + avoid : "",
        "Return JSON: { \"questions\": [ { \"marks\": " +
          m +
          ", \"text\": \"...\"" +
          (m === 1
            ? ", \"options\": { \"optA\": \"...\", \"optB\": \"...\", \"optC\": \"...\", \"optD\": \"...\" }"
            : "") +
          ", \"answerKey\": \"...\" } ] }",
      ]
        .filter(Boolean)
        .join("\n");

      const raw = await askGemini(apiKey, prompt);
      return parseQuestions(raw, m, c, seen);
    })
  );

  const questions: FullGeneratedQuestion[] = [];
  let num = 1;
  for (const group of perSection) {
    for (const q of group) {
      questions.push({ ...q, qNum: num++ });
    }
  }

  saveHistory(
    historyKey,
    questions.map((q) => q.text.slice(0, 90))
  );

  return {
    engineLabel:
      req.engineProfile === "verified-repository"
        ? "CBSE Verified Blueprint Bank (Session 2026-27)"
        : "CBSE Adaptive Synthesis Engine (Session 2026-27)",
    generationSource: "google-live",
    totalQuestions: questions.length,
    totalMarks: questions.reduce((acc, item) => acc + (Number(item.marks) || 0), 0),
    questions,
  };
}
