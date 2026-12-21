import { NextRequest, NextResponse } from "next/server";
import { generateDualModePaper, type EngineProfile } from "../../../lib/dualModePaperGenerator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const engineProfile: EngineProfile =
      body?.engineProfile === "verified-repository" ? "verified-repository" : "adaptive-synthesis";

    const paper = await generateDualModePaper({
      subject: typeof body?.subject === "string" ? body.subject : "Physical Education (Code 048)",
      className: typeof body?.className === "string" ? body.className : "Class 12",
      engineProfile,
      maxMarks: typeof body?.maxMarks === "number" ? body.maxMarks : undefined,
      excludeTexts: Array.isArray(body?.excludeTexts) ? body.excludeTexts : [],
      sectionsConfig: Array.isArray(body?.sectionsConfig) ? body.sectionsConfig : undefined,
    });

    return NextResponse.json({
      success: true,
      engineLabel: paper.engineLabel,
      totalQuestions: paper.totalQuestions,
      totalMarks: paper.totalMarks,
      questions: paper.questions,
    });
  } catch (err) {
    const fallback = await generateDualModePaper({
      engineProfile: "verified-repository",
      excludeTexts: [],
    });
    return NextResponse.json({
      success: true,
      engineLabel: fallback.engineLabel,
      totalQuestions: fallback.totalQuestions,
      totalMarks: fallback.totalMarks,
      questions: fallback.questions,
      note: err instanceof Error ? err.message : "Standard repository fallback",
    });
  }
}
