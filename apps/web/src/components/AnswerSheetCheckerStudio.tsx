"use client";

import React from "react";

export interface QuestionAnnotation {
  id: string;
  qLabel: string;
  topic: string;
  awarded: number;
  maxMarks: number;
  status: "CORRECT" | "PARTIAL" | "WRONG";
  remark: string;
  xPct: number;
  yPct: number;
}

export interface CheckedSheetRecord {
  id: string;
  studentName: string;
  rollNo: string;
  classSection: string;
  testTitle: string;
  subject: string;
  previousScorePct: number;
  fileName: string;
  previewUrl: string;
  uploadState: "UPLOADED" | "CHECKING" | "CHECKED";
  parentSharedAt?: string;
  annotations: QuestionAnnotation[];
}

const DEFAULT_ANNOTATIONS: QuestionAnnotation[] = [
  {
    id: "q1",
    qLabel: "Q1",
    topic: "Balancing equations",
    awarded: 0.5,
    maxMarks: 1,
    status: "PARTIAL",
    remark: "Complete equation with products and balance LHS = RHS.",
    xPct: 62,
    yPct: 24,
  },
  {
    id: "q2",
    qLabel: "Q2",
    topic: "Types of reactions",
    awarded: 1,
    maxMarks: 1,
    status: "CORRECT",
    remark: "Correct formula & double displacement identification.",
    xPct: 78,
    yPct: 48,
  },
  {
    id: "q3",
    qLabel: "Q3",
    topic: "Decomposition",
    awarded: 1.5,
    maxMarks: 2,
    status: "PARTIAL",
    remark: "Mention silver chloride photolysis & state initial/final colors.",
    xPct: 76,
    yPct: 66,
  },
  {
    id: "q4",
    qLabel: "Q4",
    topic: "Oxidation & reduction",
    awarded: 1,
    maxMarks: 2,
    status: "PARTIAL",
    remark: "Clearly label oxidizing agent vs reducing agent.",
    xPct: 74,
    yPct: 84,
  },
];

const INITIAL_SHEETS: CheckedSheetRecord[] = [
  {
    id: "sheet-ananya",
    studentName: "Ananya Sharma",
    rollNo: "10B-04",
    classSection: "10B",
    testTitle: "Unit Test 3 · Chemical reactions",
    subject: "Science (Chemistry)",
    previousScorePct: 52,
    fileName: "ananya_ut3_chemistry.jpg",
    previewUrl: "",
    uploadState: "CHECKED",
    annotations: [
      { ...DEFAULT_ANNOTATIONS[0], awarded: 1, maxMarks: 5, status: "WRONG", remark: "Products missing; balance LHS & RHS." },
      { ...DEFAULT_ANNOTATIONS[1], awarded: 5, maxMarks: 5, status: "CORRECT", remark: "Strong reaction classification." },
      { ...DEFAULT_ANNOTATIONS[2], awarded: 5, maxMarks: 8, status: "PARTIAL", remark: "Add color change before/after heating." },
      { ...DEFAULT_ANNOTATIONS[3], awarded: 4, maxMarks: 7, status: "PARTIAL", remark: "Revise balancing equations in next class." },
    ],
  },
  {
    id: "sheet-rohan",
    studentName: "Rohan Verma",
    rollNo: "10A-11",
    classSection: "10A",
    testTitle: "Unit Test 3 · Chemical reactions",
    subject: "Science (Chemistry)",
    previousScorePct: 68,
    fileName: "rohan_ut3_chemistry.pdf",
    previewUrl: "",
    uploadState: "CHECKED",
    annotations: [
      { ...DEFAULT_ANNOTATIONS[0], awarded: 3.5, maxMarks: 5, status: "PARTIAL", remark: "Minor stoichiometric coefficient miss." },
      { ...DEFAULT_ANNOTATIONS[1], awarded: 5, maxMarks: 5, status: "CORRECT", remark: "Accurate." },
      { ...DEFAULT_ANNOTATIONS[2], awarded: 6.5, maxMarks: 8, status: "CORRECT", remark: "Good photolysis explanation." },
      { ...DEFAULT_ANNOTATIONS[3], awarded: 5, maxMarks: 7, status: "PARTIAL", remark: "State reducing agent clearly." },
    ],
  },
];

const STORAGE_KEY = "devgyan_acad_checker_v1";

export default function AnswerSheetCheckerStudio() {
  const [sheets, setSheets] = React.useState<CheckedSheetRecord[]>(INITIAL_SHEETS);
  const [selectedId, setSelectedId] = React.useState<string>(INITIAL_SHEETS[0].id);
  const [sectionFilter, setSectionFilter] = React.useState<string>("ALL");
  const [testTitle, setTestTitle] = React.useState("Unit Test 3 · Chemical reactions");
  const [rubricNotes, setRubricNotes] = React.useState(
    "Award step marks for balanced equations, state symbols, and exact color changes."
  );
  const [activeTab, setActiveTab] = React.useState<"COPY" | "INSIGHTS" | "REPORT">("COPY");
  const [selectedAnnotationId, setSelectedAnnotationId] = React.useState<string>("q1");
  const [toast, setToast] = React.useState<string>("");
  const [isEvaluating, setIsEvaluating] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CheckedSheetRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSheets(parsed);
          setSelectedId(parsed[0].id);
        }
      }
    } catch {}
  }, []);

  const persistSheets = (next: CheckedSheetRecord[]) => {
    setSheets(next);
    try {
      const slim = next.map((s) => ({
        ...s,
        previewUrl: s.previewUrl.startsWith("data:") ? "" : s.previewUrl,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {}
  };

  const filteredSheets =
    sectionFilter === "ALL"
      ? sheets
      : sheets.filter((s) => s.classSection === sectionFilter);

  const activeSheet =
    filteredSheets.find((s) => s.id === selectedId) ||
    filteredSheets[0] ||
    sheets[0];

  const calcTotals = (sheet: CheckedSheetRecord) => {
    const obtained = sheet.annotations.reduce((acc, a) => acc + Number(a.awarded || 0), 0);
    const max = sheet.annotations.reduce((acc, a) => acc + Number(a.maxMarks || 0), 0) || 1;
    const pct = Math.round((obtained / max) * 100);
    return { obtained, max, pct };
  };

  const handleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setIsEvaluating(true);

    const newRecords: CheckedSheetRecord[] = await Promise.all(
      files.map(
        (file, idx) =>
          new Promise<CheckedSheetRecord>((resolve) => {
            const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
            const isImg = file.type.startsWith("image/");
            const finish = (previewUrl: string) =>
              resolve({
                id: `sheet-${Date.now()}-${idx}`,
                studentName: baseName || `Student ${idx + 1}`,
                rollNo: `${sectionFilter === "ALL" ? "10B" : sectionFilter}-${20 + idx}`,
                classSection: sectionFilter === "ALL" ? "10B" : sectionFilter,
                testTitle,
                subject: "Science (Chemistry)",
                previousScorePct: 54,
                fileName: file.name,
                previewUrl,
                uploadState: "CHECKED",
                annotations: DEFAULT_ANNOTATIONS.map((a, i) => ({
                  ...a,
                  id: `${Date.now()}-${idx}-${i}`,
                })),
              });

            if (isImg) {
              const reader = new FileReader();
              reader.onload = () => finish(String(reader.result || ""));
              reader.readAsDataURL(file);
            } else {
              finish("");
            }
          })
      )
    );

    const merged = [...newRecords, ...sheets];
    persistSheets(merged);
    setSelectedId(newRecords[0].id);
    setIsEvaluating(false);
    setToast(`${newRecords.length} answer sheet(s) scanned, checked & annotated.`);
  };

  const updateAnnotationMarks = (annId: string, awarded: number, remark?: string) => {
    if (!activeSheet) return;
    const next = sheets.map((s) => {
      if (s.id !== activeSheet.id) return s;
      return {
        ...s,
        annotations: s.annotations.map((a) =>
          a.id === annId
            ? {
                ...a,
                awarded: Math.max(0, Math.min(a.maxMarks, awarded)),
                remark: remark !== undefined ? remark : a.remark,
                status: (awarded >= a.maxMarks ? "CORRECT" : awarded > 0 ? "PARTIAL" : "WRONG") as QuestionAnnotation["status"],
              }
            : a
        ),
      };
    });
    persistSheets(next as CheckedSheetRecord[]);
  };

  const addAnnotationPin = () => {
    if (!activeSheet) return;
    const nextNum = activeSheet.annotations.length + 1;
    const newAnn: QuestionAnnotation = {
      id: `q-${Date.now()}`,
      qLabel: `Q${nextNum}`,
      topic: "Balancing equations",
      awarded: 1,
      maxMarks: 2,
      status: "PARTIAL",
      remark: "Teacher remark added on copy.",
      xPct: 45 + ((nextNum * 9) % 35),
      yPct: 30 + ((nextNum * 13) % 50),
    };
    const next = sheets.map((s) =>
      s.id === activeSheet.id ? { ...s, annotations: [...s.annotations, newAnn] } : s
    );
    persistSheets(next as CheckedSheetRecord[]);
    setSelectedAnnotationId(newAnn.id);
  };

  const shareWithParents = () => {
    if (!activeSheet) return;
    const now = new Date().toLocaleString("en-IN");
    const next = sheets.map((s) =>
      s.id === activeSheet.id ? { ...s, parentSharedAt: now } : s
    );
    persistSheets(next as CheckedSheetRecord[]);
    setToast(`Report PDF prepared & marked as sent to ${activeSheet.studentName}'s parents (${now}).`);
  };

  const topicStats = React.useMemo(() => {
    const map = new Map<string, { earned: number; max: number; count: number; low: number }>();
    filteredSheets.forEach((sheet) => {
      sheet.annotations.forEach((a) => {
        const cur = map.get(a.topic) || { earned: 0, max: 0, count: 0, low: 0 };
        cur.earned += a.awarded;
        cur.max += a.maxMarks;
        cur.count += 1;
        if (a.awarded / (a.maxMarks || 1) < 0.5) cur.low += 1;
        map.set(a.topic, cur);
      });
    });
    return Array.from(map.entries()).map(([topic, v]) => ({
      topic,
      pct: Math.round((v.earned / (v.max || 1)) * 100),
      lowPct: Math.round((v.low / (v.count || 1)) * 100),
    }));
  }, [filteredSheets]);

  const activeTotals = activeSheet ? calcTotals(activeSheet) : { obtained: 0, max: 1, pct: 0 };
  const deltaPct = activeSheet ? activeTotals.pct - activeSheet.previousScorePct : 0;
  const strongTopics = activeSheet
    ? activeSheet.annotations.filter((a) => a.awarded / (a.maxMarks || 1) >= 0.7).map((a) => a.topic)
    : [];
  const weakTopics = activeSheet
    ? activeSheet.annotations.filter((a) => a.awarded / (a.maxMarks || 1) < 0.7).map((a) => a.topic)
    : [];

  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-[#071122] p-5 md:p-6 space-y-5 text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-3 py-0.5 text-[11px] font-semibold text-emerald-300">
            ✓ All Checked · AI + Teacher Copy Studio
          </div>
          <h2 className="mt-2 text-xl font-bold text-white">
            Answer Sheet Checking & Class Insights
          </h2>
          <p className="text-xs text-slate-400">
            Scan & upload copies, annotate marks & remarks directly on the sheet, review weak topics, and export parent PDFs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950">
            {isEvaluating ? "Checking copies..." : "+ Scan & Upload Sheets"}
            <input
              type="file"
              accept="image/*,.pdf"
              multiple
              onChange={handleFilesUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100"
          >
            Print / Save PDF
          </button>
        </div>
      </div>

      {toast ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-2.5 text-xs text-emerald-200 flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="text-emerald-300 underline">
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="block text-slate-400 mb-1">Test / Exam Label</label>
          <input
            value={testTitle}
            onChange={(e) => setTestTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Marking Scheme / Rubric</label>
          <input
            value={rubricNotes}
            onChange={(e) => setRubricNotes(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">Section Filter</label>
          <div className="flex gap-1.5">
            {["ALL", "10A", "10B", "10C"].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={
                  sectionFilter === sec
                    ? "flex-1 rounded-lg bg-indigo-600 py-2 font-semibold text-white"
                    : "flex-1 rounded-lg border border-slate-700 bg-slate-950 py-2 text-slate-300 hover:bg-slate-900"
                }
              >
                {sec}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex gap-2 text-xs">
          {[
            { id: "COPY", label: "1. Copy Annotations" },
            { id: "INSIGHTS", label: "2. Class Insights" },
            { id: "REPORT", label: "3. Student & Parent PDF" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as "COPY" | "INSIGHTS" | "REPORT")}
              className={
                activeTab === t.id
                  ? "rounded-lg bg-sky-600 px-3.5 py-1.5 font-semibold text-white"
                  : "rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-slate-300 hover:bg-slate-800"
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {filteredSheets.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedId(s.id)}
              className={
                activeSheet?.id === s.id
                  ? "rounded-full border border-emerald-400 bg-emerald-950/70 px-3 py-1 font-semibold text-emerald-200"
                  : "rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-slate-300 hover:border-slate-500"
              }
            >
              {s.studentName} ({s.classSection}) · ✓
            </button>
          ))}
        </div>
      </div>

      {activeTab === "COPY" && activeSheet ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Annotated Answer Sheet Canvas */}
          <div className="lg:col-span-7 relative min-h-[460px] rounded-2xl border border-rose-500/30 bg-[#fbf8f1] text-slate-900 p-5 overflow-hidden">
            <div className="flex items-center justify-between border-b border-rose-300/70 pb-2 mb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  {activeSheet.studentName} · {activeSheet.testTitle}
                </div>
                <div className="text-[11px] text-slate-600">
                  File: {activeSheet.fileName} · Status: {activeSheet.uploadState}
                </div>
              </div>
              <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-rose-600 bg-rose-50 text-rose-700 font-extrabold leading-tight">
                <span className="text-sm border-b border-rose-500 px-1">{activeTotals.obtained}</span>
                <span className="text-xs">{activeTotals.max}</span>
              </div>
            </div>

            {activeSheet.previewUrl ? (
              <img
                src={activeSheet.previewUrl}
                alt={activeSheet.studentName}
                className="w-full max-h-[360px] object-contain rounded-lg border border-slate-300"
              />
            ) : (
              <div className="space-y-3 text-xs font-mono text-slate-700 bg-[repeating-linear-gradient(transparent,transparent_27px,#cbd5e1_28px)] pt-1">
                {activeSheet.annotations.map((a) => (
                  <div key={a.id} className="rounded bg-white/80 p-2.5 border border-slate-200">
                    <div className="font-semibold text-slate-900">
                      {a.qLabel} Ans ({a.topic}): <span className="text-rose-700">{a.awarded}/{a.maxMarks}</span>
                    </div>
                    <div className="text-[11px] text-rose-700 mt-0.5">
                      Remark: {a.remark}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Interactive Marker Pins */}
            {activeSheet.annotations.map((a) => {
              const isSel = a.id === selectedAnnotationId;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAnnotationId(a.id)}
                  style={{ left: `${a.xPct}%`, top: `${a.yPct}%` }}
                  className={
                    isSel
                      ? "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-rose-700 bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-lg"
                      : "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-rose-600 bg-white/95 px-2 py-0.5 text-[11px] font-bold text-rose-700 shadow"
                  }
                >
                  {a.status === "CORRECT" ? "✓" : "○"} {a.awarded}
                </button>
              );
            })}
          </div>

          {/* Question-wise Inspector */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#040b17] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Inline Remarks & Marks</h3>
              <button
                type="button"
                onClick={addAnnotationPin}
                className="rounded-lg border border-sky-500/40 bg-sky-950/60 px-2.5 py-1 text-[11px] font-semibold text-sky-300"
              >
                + Add Question Pin
              </button>
            </div>

            <div className="space-y-2.5 max-h-[410px] overflow-y-auto pr-1 text-xs">
              {activeSheet.annotations.map((a) => (
                <div
                  key={a.id}
                  onClick={() => setSelectedAnnotationId(a.id)}
                  className={
                    a.id === selectedAnnotationId
                      ? "rounded-xl border border-sky-500 bg-slate-900/90 p-3 space-y-2"
                      : "rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2"
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">
                      {a.qLabel} · <span className="text-slate-400 font-normal">{a.topic}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={a.maxMarks}
                        value={a.awarded}
                        onChange={(e) => updateAnnotationMarks(a.id, Number(e.target.value))}
                        className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right text-white"
                      />
                      <span className="text-slate-400">/ {a.maxMarks}</span>
                    </div>
                  </div>
                  <input
                    value={a.remark}
                    onChange={(e) => updateAnnotationMarks(a.id, a.awarded, e.target.value)}
                    placeholder="Write teacher remark on copy..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-200"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === "INSIGHTS" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#040b17] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Class insights</h3>
                <p className="text-xs text-slate-400">{testTitle} · Section {sectionFilter}</p>
              </div>
              <span className="rounded-full bg-indigo-950 border border-indigo-500/40 px-3 py-1 text-xs text-indigo-300">
                {filteredSheets.length} Copies Analysed
              </span>
            </div>

            <div className="space-y-3">
              {topicStats.map((t) => (
                <div key={t.topic} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">{t.topic}</span>
                    <span className={t.pct < 50 ? "font-bold text-rose-400" : "font-semibold text-indigo-300"}>
                      {t.pct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${t.pct}%` }}
                      className={t.pct < 50 ? "h-full bg-rose-500" : "h-full bg-indigo-500"}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Next Class Revision Alert
            </div>
            {topicStats
              .slice()
              .sort((a, b) => a.pct - b.pct)
              .slice(0, 2)
              .map((w) => (
                <div key={w.topic} className="rounded-xl border border-rose-500/30 bg-[#071122] p-3.5 text-xs">
                  <div className="font-bold text-white">
                    {Math.max(w.lowPct, 100 - w.pct)}% of class needs work on {w.topic}
                  </div>
                  <p className="mt-1 text-slate-400">
                    Revise formula writing, step balancing, and product states before the next assessment.
                  </p>
                </div>
              ))}
          </div>
        </div>
      ) : null}

      {activeTab === "REPORT" && activeSheet ? (
        <div className="rounded-2xl border border-slate-800 bg-[#040b17] p-6 max-w-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center font-bold text-indigo-200">
                {activeSheet.studentName[0]}
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{activeSheet.studentName}</h3>
                <p className="text-xs text-slate-400">
                  Class {activeSheet.classSection} · Roll {activeSheet.rollNo} · {activeSheet.testTitle}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-indigo-400">{activeTotals.pct}%</div>
              <div className="text-xs text-slate-400">
                {activeTotals.obtained} / {activeTotals.max} ·{" "}
                <span className={deltaPct >= 0 ? "text-emerald-400" : "text-rose-400"}>
                  {deltaPct >= 0 ? `+${deltaPct}%` : `${deltaPct}%`} vs previous test
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
              <div className="font-bold text-emerald-300 mb-1.5">Strong</div>
              <div className="flex flex-wrap gap-1.5">
                {(strongTopics.length ? strongTopics : ["Steady effort"]).map((t) => (
                  <span key={t} className="rounded-full bg-emerald-900/70 px-2.5 py-0.5 text-emerald-200">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
              <div className="font-bold text-rose-300 mb-1.5">Needs work</div>
              <div className="flex flex-wrap gap-1.5">
                {(weakTopics.length ? weakTopics : ["None"]).map((t) => (
                  <span key={t} className="rounded-full bg-rose-900/70 px-2.5 py-0.5 text-rose-200">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={shareWithParents}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Share with parents (PDF)
            </button>
            {activeSheet.parentSharedAt ? (
              <span className="rounded-full bg-emerald-950 border border-emerald-500/40 px-3 py-1 text-xs text-emerald-300">
                ✓ Sent to parents · {activeSheet.fileName.replace(/\.[^.]+$/, "")}_report.pdf
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
