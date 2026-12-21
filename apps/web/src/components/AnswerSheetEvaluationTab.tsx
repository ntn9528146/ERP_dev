"use client";
import { generateRegistrationNumber, getCurrentSessionYear, getSessionYearOptions, getLocalDateTimeValue } from "../lib/registrationNumber";
import React, { useState } from "react";
import { CLASSES_LIST, REPORTS_STORAGE_KEY, type SavedStudentReport } from "./StudentReportsTab";

interface UploadedDoc {
  url: string;
  name: string;
  isPdf: boolean;
}

const SUBJECTS = [
  "Accountancy (Code 055)",
  "Business Studies (Code 054)",
  "Computer Science (Code 083)",
  "Information Technology (Code 402)",
  "Physical Education (Code 048)",
  "Mathematics (Code 041)",
  "Physics (Code 042)",
  "Chemistry (Code 043)",
  "Biology (Code 044)",
  "English Core (Code 301)",
  "Hindi Core (Code 302)",
  "Yoga (Code 841)",
  "Economics (Code 030)",
  "General / Primary Subject",
];

function fileToDoc(file: File): Promise<UploadedDoc> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        url: String(reader.result),
        name: file.name,
        isPdf: file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"),
      });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AnswerSheetEvaluationTab() {
  const [className, setClassName] = useState("Class 12");
  const [sessionYear, setSessionYear] = useState<string>(getCurrentSessionYear());
  const [registrationFee, setRegistrationFee] = useState<string>("500");
  const [registrationNumber, setRegistrationNumber] = useState<string>(() => generateRegistrationNumber(getCurrentSessionYear(), 0));
  const [motherName, setMotherName] = useState<string>("");
  const [primaryContact, setPrimaryContact] = useState<string>("");
  const [secondaryContact, setSecondaryContact] = useState<string>("");
  const [admissionDateTime, setAdmissionDateTime] = useState<string>(() => getLocalDateTimeValue());
  const [subject, setSubject] = useState("Accountancy (Code 055)");
  const [markingMode, setMarkingMode] = useState<"lenient" | "strict">("lenient");
  const [studentName, setStudentName] = useState("");
  const [rollNo, setRollNo] = useState("");

  const [qpDocs, setQpDocs] = useState<UploadedDoc[]>([]);
  const [asDocs, setAsDocs] = useState<UploadedDoc[]>([]);

  const [loadingSolve, setLoadingSolve] = useState(false);
  const [loadingCheck, setLoadingCheck] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [solvedResult, setSolvedResult] = useState<any>(null);
  const [checkedResult, setCheckedResult] = useState<SavedStudentReport | null>(null);

  async function handleFiles(files: FileList | null, target: "qp" | "as") {
    if (!files) return;
    const list = Array.from(files).slice(0, 10);
    const docs = await Promise.all(list.map(fileToDoc));
    setErrorMsg("");
    if (target === "qp") {
      setQpDocs((prev) => [...prev, ...docs].slice(0, 10));
    } else {
      setAsDocs((prev) => [...prev, ...docs].slice(0, 10));
    }
  }

  async function solvePaper() {
    setErrorMsg("");
    if (qpDocs.length === 0) {
      const msg = `Alert: ${subject} (${className}) ka Question Paper upload nahi kiya gaya hai. Pehle Question Paper upload/capture karein.`;
      setErrorMsg(msg);
      window.alert(msg);
      return;
    }
    setLoadingSolve(true);
    try {
      const res = await fetch("/api/evaluate-answer-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "solve-paper",
          className,
          subject,
          questionPaperImages: qpDocs.map((d) => d.url),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to solve paper");
      setSolvedResult(data.data);
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoadingSolve(false);
    }
  }

  async function checkAnswerSheet() {
    setErrorMsg("");
    if (qpDocs.length === 0) {
      const msg = `Alert: ${subject} (${className}) ka Question Paper upload nahi kiya gaya hai! Copy check uploaded Question Paper ke according hi hogi, isliye pehle Question Paper upload karein.`;
      setErrorMsg(msg);
      window.alert(msg);
      return;
    }
    if (asDocs.length === 0) {
      const msg = "Alert: Student Answer Sheet upload/capture nahi ki gayi hai.";
      setErrorMsg(msg);
      window.alert(msg);
      return;
    }

    setLoadingCheck(true);
    try {
      const res = await fetch("/api/evaluate-answer-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "check-sheet",
          markingMode,
          className,
          subject,
          studentName: studentName.trim() || "Unnamed Student",
          rollNo: rollNo.trim() || "N/A",
          questionPaperImages: qpDocs.map((d) => d.url),
          answerSheetImages: asDocs.map((d) => d.url),
          customAnswerKey: solvedResult ? JSON.stringify(solvedResult.questions) : "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to evaluate sheet");

      const r = data.data;
      const report: SavedStudentReport = {
        id: "rpt_" + Date.now(),
        date: new Date().toLocaleDateString("en-IN"),
        studentName: r.studentName || studentName || "Unnamed Student",
        rollNo: r.rollNo || rollNo || "N/A",
        className,
        subject: `${subject} (${markingMode === "strict" ? "Strict" : "Lenient"})`,
        totalObtained: Number(r.totalObtained || 0),
        totalMaxMarks: Number(r.totalMaxMarks || 80),
        percentage: Number(
          r.percentage ||
            (r.totalMaxMarks ? Math.round((r.totalObtained / r.totalMaxMarks) * 100) : 0)
        ),
        overallRemark: r.overallRemark || `Checked in ${markingMode} mode with step-wise marking.`,
        sectionSummary: Array.isArray(r.sectionSummary) ? r.sectionSummary : [],
        evaluatedQuestions: Array.isArray(r.evaluatedQuestions) ? r.evaluatedQuestions : [],
      };
      setCheckedResult(report);

      try {
        const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
        const prev: SavedStudentReport[] = raw ? JSON.parse(raw) : [];
        localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify([report, ...prev]));
      } catch {}
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoadingCheck(false);
    }
  }

  function renderDocs(docs: UploadedDoc[], onRemove: (idx: number) => void, prefix: string) {
    return (
      <div className="flex flex-wrap gap-2">
        {docs.map((doc, i) => (
          <div
            key={i}
            className="relative flex h-16 min-w-16 max-w-28 items-center justify-center overflow-hidden rounded border border-slate-600 bg-slate-900 px-1.5"
          >
            {doc.isPdf ? (
              <div className="text-center">
                <div className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">PDF</div>
                <div className="mt-0.5 truncate text-[10px] text-slate-300">{doc.name}</div>
              </div>
            ) : (
              <img src={doc.url} alt={`${prefix}-${i + 1}`} className="h-full w-full object-cover" />
            )}
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute right-0 top-0 bg-black/70 px-1 text-[10px] text-white"
            >
              x
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-xl border border-slate-700 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-cyan-300">Paper Solver &amp; Answer Sheet Checker (Up to 10 Pages / PDFs)</h2>
          <p className="text-xs text-slate-400">
            Copy checking strictly follows the uploaded Question Paper. Step-wise marks, remarks &amp; section-wise front page totals are auto-saved in Student Reports.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs">
          <span className="text-slate-300 font-medium">Marking:</span>
          <select
            value={markingMode}
            onChange={(e) => setMarkingMode(e.target.value === "strict" ? "strict" : "lenient")}
            className="rounded bg-slate-900 px-2 py-1 text-emerald-300 font-semibold border border-slate-600"
          >
            <option value="lenient">Lenient (Default)</option>
            <option value="strict">Strict</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <select value={className} onChange={(e) => setClassName(e.target.value)} className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm">
          {CLASSES_LIST.filter((c) => c !== "All Classes").map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm">
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input type="text" placeholder="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm" />
        <input type="text" placeholder="Roll No." value={rollNo} onChange={(e) => setRollNo(e.target.value)} className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm" />
      </div>

      {qpDocs.length === 0 && (
        <div className="rounded-lg border border-amber-500/70 bg-amber-950/50 px-4 py-2.5 text-xs text-amber-200">
          <b>Alert:</b> {subject} ({className}) ka Question Paper abhi upload nahi hua hai. Copy check ke liye pehle Question Paper upload/capture karein.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-amber-300">1. Question Paper ({qpDocs.length}/10 pages/PDFs) — Required</h3>
            {qpDocs.length > 0 && (
              <button type="button" onClick={() => setQpDocs([])} className="text-xs text-rose-400">Clear</button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer rounded bg-blue-600 px-3 py-1.5 text-xs font-medium hover:bg-blue-500">
              Upload Pages
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files, "qp")} />
            </label>
            <label className="cursor-pointer rounded bg-rose-600 px-3 py-1.5 text-xs font-medium hover:bg-rose-500">
              Upload PDF
              <input type="file" accept="application/pdf,.pdf" multiple className="hidden" onChange={(e) => handleFiles(e.target.files, "qp")} />
            </label>
            <label className="cursor-pointer rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium hover:bg-emerald-500">
              Camera Click
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFiles(e.target.files, "qp")} />
            </label>
          </div>
          {renderDocs(qpDocs, (idx) => setQpDocs((prev) => prev.filter((_, i) => i !== idx)), "QP")}
          <button
            type="button"
            disabled={qpDocs.length === 0 || loadingSolve}
            onClick={solvePaper}
            className="w-full rounded-lg bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
          >
            {loadingSolve ? "Generating Detailed Answers..." : "Generate Answer Key & Explanations"}
          </button>
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-emerald-300">2. Student Answer Sheet ({asDocs.length}/10 pages/PDFs)</h3>
            {asDocs.length > 0 && (
              <button type="button" onClick={() => setAsDocs([])} className="text-xs text-rose-400">Clear</button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer rounded bg-blue-600 px-3 py-1.5 text-xs font-medium hover:bg-blue-500">
              Upload Pages
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files, "as")} />
            </label>
            <label className="cursor-pointer rounded bg-rose-600 px-3 py-1.5 text-xs font-medium hover:bg-rose-500">
              Upload PDF
              <input type="file" accept="application/pdf,.pdf" multiple className="hidden" onChange={(e) => handleFiles(e.target.files, "as")} />
            </label>
            <label className="cursor-pointer rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium hover:bg-emerald-500">
              Camera Click
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFiles(e.target.files, "as")} />
            </label>
          </div>
          {renderDocs(asDocs, (idx) => setAsDocs((prev) => prev.filter((_, i) => i !== idx)), "AS")}
          <button
            type="button"
            disabled={asDocs.length === 0 || loadingCheck}
            onClick={checkAnswerSheet}
            className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {loadingCheck
              ? `Checking (${markingMode === "strict" ? "Strict" : "Lenient"})...`
              : `Evaluate (${markingMode === "strict" ? "Strict" : "Lenient"}) & Save to Student Reports`}
          </button>
        </div>
      </div>

      {errorMsg && <div className="rounded bg-rose-900/60 p-3 text-xs text-rose-200">{errorMsg}</div>}

      {solvedResult?.questions?.length > 0 && (
        <div className="space-y-2 rounded-lg border border-amber-700/60 bg-slate-800/70 p-4">
          <h3 className="font-bold text-amber-300">Detailed Answer Key &amp; Explanations</h3>
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {solvedResult.questions.map((q: any, idx: number) => (
              <div key={idx} className="rounded border border-slate-700 bg-slate-900/80 p-3 text-xs">
                <div className="font-semibold text-cyan-200">Q{q.qNum} ({q.section} • {q.maxMarks}M): {q.questionText}</div>
                <div className="mt-1 text-emerald-300"><b>Answer:</b> {q.answer}</div>
                <div className="mt-0.5 text-slate-300"><b>Explanation:</b> {q.detailedExplanation}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {checkedResult && (
        <div className="space-y-3 rounded-lg border border-emerald-600 bg-slate-800/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-emerald-300">
                Front Page Scorecard — {checkedResult.studentName} ({checkedResult.rollNo})
              </h3>
              <p className="text-xs text-slate-300">{checkedResult.className} | {checkedResult.subject} • Saved to Student Reports</p>
            </div>
            <div className="rounded-lg bg-emerald-700/40 px-4 py-1.5 text-lg font-bold text-emerald-300">
              Total: {checkedResult.totalObtained} / {checkedResult.totalMaxMarks} ({checkedResult.percentage}%)
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {checkedResult.sectionSummary.map((s) => (
              <div key={s.section} className="rounded border border-slate-700 bg-slate-900 p-2 text-center">
                <div className="text-xs text-slate-400">{s.section}</div>
                <div className="text-sm font-bold text-white">{s.obtained} / {s.maxMarks}</div>
              </div>
            ))}
          </div>

          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {checkedResult.evaluatedQuestions.map((q) => (
              <div key={q.qNum} className="rounded border border-slate-700 bg-slate-900 p-2.5 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>Q{q.qNum} ({q.section})</span>
                  <span className="text-emerald-400">Marks: {q.marksObtained} / {q.maxMarks}</span>
                </div>
                <p className="mt-1 text-slate-300"><b>Step-Wise Marking:</b> {q.stepWiseBreakdown}</p>
                <p className="mt-0.5 italic text-amber-300">Teacher Remark: {q.teacherRemark}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
