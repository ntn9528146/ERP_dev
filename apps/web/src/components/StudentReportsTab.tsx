"use client";
import { generateRegistrationNumber, getCurrentSessionYear, getSessionYearOptions, getLocalDateTimeValue } from "../lib/registrationNumber";
import React, { useEffect, useState } from "react";

export interface SavedStudentReport {
  id: string;
  date: string;
  studentName: string;
  rollNo: string;
  className: string;
  subject: string;
  totalObtained: number;
  totalMaxMarks: number;
  percentage: number;
  overallRemark: string;
  sectionSummary: Array<{ section: string; obtained: number; maxMarks: number }>;
  evaluatedQuestions: Array<{
    qNum: string;
    section: string;
    maxMarks: number;
    marksObtained: number;
    stepWiseBreakdown: string;
    teacherRemark: string;
    pageNumber?: number;
  }>;
}

export const REPORTS_STORAGE_KEY = "dg_student_evaluation_reports_v1";

export const CLASSES_LIST = [
  "All Classes",
  "Nursery",
  "LKG",
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

export default function StudentReportsTab() {
  const [reports, setReports] = useState<SavedStudentReport[]>([]);
  const [sessionYear, setSessionYear] = useState<string>(getCurrentSessionYear());
  const [registrationFee, setRegistrationFee] = useState<string>("500");
  const [registrationNumber, setRegistrationNumber] = useState<string>(() => generateRegistrationNumber(getCurrentSessionYear(), 0));
  const [motherName, setMotherName] = useState<string>("");
  const [primaryContact, setPrimaryContact] = useState<string>("");
  const [secondaryContact, setSecondaryContact] = useState<string>("");
  const [admissionDateTime, setAdmissionDateTime] = useState<string>(() => getLocalDateTimeValue());
  const [classFilter, setClassFilter] = useState("All Classes");
  const [subjectFilter, setSubjectFilter] = useState("All Subjects");
  const [searchText, setSearchText] = useState("");
  const [activeReport, setActiveReport] = useState<SavedStudentReport | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
      if (raw) setReports(JSON.parse(raw));
    } catch {}
  }, []);

  const subjects = ["All Subjects", ...Array.from(new Set(reports.map((r) => r.subject)))];

  const filtered = reports.filter((r) => {
    if (classFilter !== "All Classes" && r.className !== classFilter) return false;
    if (subjectFilter !== "All Subjects" && r.subject !== subjectFilter) return false;
    if (
      searchText.trim() &&
      !r.studentName.toLowerCase().includes(searchText.toLowerCase()) &&
      !r.rollNo.toLowerCase().includes(searchText.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  function deleteReport(id: string) {
    const next = reports.filter((r) => r.id !== id);
    setReports(next);
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(next));
    if (activeReport?.id === id) setActiveReport(null);
  }

  function printFrontPage(r: SavedStudentReport) {
    const w = window.open("", "_blank");
    if (!w) return;
    const secRows = r.sectionSummary
      .map(
        (s) =>
          `<tr><td style="border:1px solid #333;padding:6px">${s.section}</td><td style="border:1px solid #333;padding:6px;text-align:center">${s.obtained} / ${s.maxMarks}</td></tr>`
      )
      .join("");
    const qRows = r.evaluatedQuestions
      .map(
        (q) =>
          `<tr><td style="border:1px solid #ccc;padding:6px">Q${q.qNum} (${q.section})</td><td style="border:1px solid #ccc;padding:6px">${q.stepWiseBreakdown}<br/><small><i>Remark: ${q.teacherRemark}</i></small></td><td style="border:1px solid #ccc;padding:6px;text-align:center"><b>${q.marksObtained} / ${q.maxMarks}</b></td></tr>`
      )
      .join("");
    w.document.write(`
      <html><head><title>Evaluation Report - ${r.studentName}</title></head>
      <body style="font-family:Times New Roman,serif;padding:24px;color:#111">
        <h2 style="text-align:center;margin:0">JAI ARIHANT INTERNATIONAL SCHOOL, HALDWANI</h2>
        <p style="text-align:center;margin:4px 0 16px"><b>STUDENT EVALUATION FRONT PAGE &amp; STEP-WISE SCORECARD</b></p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px">
          <tr><td style="padding:4px"><b>Student Name:</b> ${r.studentName}</td><td style="padding:4px"><b>Roll No:</b> ${r.rollNo}</td></tr>
          <tr><td style="padding:4px"><b>Class:</b> ${r.className}</td><td style="padding:4px"><b>Subject:</b> ${r.subject}</td></tr>
          <tr><td style="padding:4px"><b>Date:</b> ${r.date}</td><td style="padding:4px"><b>Grand Total:</b> ${r.totalObtained} / ${r.totalMaxMarks} (${r.percentage}%)</td></tr>
        </table>
        <h3>Section-Wise Marks Summary</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
          <tr style="background:#f0f0f0"><th style="border:1px solid #333;padding:6px;text-align:left">Section</th><th style="border:1px solid #333;padding:6px">Marks Obtained</th></tr>
          ${secRows}
        </table>
        <h3>Question-Wise Step-Wise Marking</h3>
        <table style="width:100%;border-collapse:collapse">
          <tr style="background:#f0f0f0"><th style="border:1px solid #ccc;padding:6px;text-align:left">Question</th><th style="border:1px solid #ccc;padding:6px;text-align:left">Step-Wise Evaluation &amp; Remark</th><th style="border:1px solid #ccc;padding:6px">Marks</th></tr>
          ${qRows}
        </table>
        <p style="margin-top:16px"><b>Overall Teacher Remark:</b> ${r.overallRemark}</p>
        <script>window.print()</script>
      </body></html>
    `);
    w.document.close();
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-cyan-300">Student Reports &amp; Evaluation Archive</h2>
          <p className="text-xs text-slate-400">Filter saved evaluated answer sheets by Class (Nursery–12th), Subject, or Student Name</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm"
          >
            {CLASSES_LIST.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Search name / roll no..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
          No saved student reports found. Evaluate an answer sheet in the Paper Solver &amp; Answer Sheet Checker tab to auto-save it here.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-700 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-3">Student</th>
                <th className="py-2 pr-3">Class</th>
                <th className="py-2 pr-3">Subject</th>
                <th className="py-2 pr-3">Total Marks</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-medium">{r.studentName} <span className="text-xs text-slate-400">({r.rollNo})</span></td>
                  <td className="py-2.5 pr-3">{r.className}</td>
                  <td className="py-2.5 pr-3">{r.subject}</td>
                  <td className="py-2.5 pr-3 font-semibold text-emerald-400">{r.totalObtained} / {r.totalMaxMarks} ({r.percentage}%)</td>
                  <td className="py-2.5 pr-3 text-xs text-slate-400">{r.date}</td>
                  <td className="flex gap-2 py-2.5">
                    <button onClick={() => setActiveReport(r)} className="rounded bg-blue-600 px-2.5 py-1 text-xs hover:bg-blue-500">View</button>
                    <button onClick={() => printFrontPage(r)} className="rounded bg-emerald-600 px-2.5 py-1 text-xs hover:bg-emerald-500">Print Scorecard</button>
                    <button onClick={() => deleteReport(r.id)} className="rounded bg-rose-700 px-2.5 py-1 text-xs hover:bg-rose-600">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeReport && (
        <div className="mt-4 rounded-lg border border-cyan-700 bg-slate-800/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-cyan-300">
              {activeReport.studentName} ({activeReport.rollNo}) — {activeReport.className} | {activeReport.subject}
            </h3>
            <button onClick={() => setActiveReport(null)} className="text-xs text-slate-400 hover:text-white">Close</button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {activeReport.sectionSummary.map((s) => (
              <div key={s.section} className="rounded bg-slate-900 p-2 text-center">
                <div className="text-xs text-slate-400">{s.section}</div>
                <div className="text-sm font-bold text-emerald-400">{s.obtained} / {s.maxMarks}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {activeReport.evaluatedQuestions.map((q) => (
              <div key={q.qNum} className="rounded border border-slate-700 bg-slate-900/70 p-2.5 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>Q{q.qNum} ({q.section})</span>
                  <span className="text-emerald-400">{q.marksObtained} / {q.maxMarks} Marks</span>
                </div>
                <p className="mt-1 text-slate-300">{q.stepWiseBreakdown}</p>
                <p className="mt-0.5 italic text-amber-300">Remark: {q.teacherRemark}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
