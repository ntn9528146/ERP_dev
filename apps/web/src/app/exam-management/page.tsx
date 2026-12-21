"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTenant } from "../../context/TenantContext";
import ExamSchedulerModal from "../../components/ExamSchedulerModal";
import {
  formatDisplayDate,
  generateExamSchedule,
  loadSavedExamSchedule,
  saveExamSchedule,
  type ExamDateSheetRow,
  type SchedulerConfig,
  type SeatingAllocationRow,
} from "../../lib/examScheduler";

const DEFAULT_CONFIG: SchedulerConfig = {
  examType: "Half Yearly Examination",
  customExamName: "",
  examTitle: "Half Yearly Examination",
  startDate: "2027-01-11",
  startTime: "09:30",
  durationHours: 3,
  timeSlot: "09:30 AM TO 12:30 PM",
  includePracticalDay: true,
  classes: ["Grade 9", "Grade 10", "Grade 11", "Grade 12"],
  studentsPerClass: 36,
  roomCount: 4,
  defaultTeachersPerRoom: 1,
  rooms: [
    { id: "r1", roomLabel: "18", rows: 4, columns: 4, studentsPerBench: 2, capacity: 32, teachersPerRoom: 1 },
    { id: "r2", roomLabel: "19", rows: 4, columns: 4, studentsPerBench: 2, capacity: 32, teachersPerRoom: 1 },
    { id: "r3", roomLabel: "32", rows: 4, columns: 4, studentsPerBench: 2, capacity: 32, teachersPerRoom: 1 },
    { id: "r4", roomLabel: "Hall 2", rows: 4, columns: 4, studentsPerBench: 2, capacity: 32, teachersPerRoom: 2 },
  ],
};

export default function ExamManagementPage() {
  const { activeSchool } = useTenant();

  const initialSeed = useMemo(() => generateExamSchedule(DEFAULT_CONFIG), []);
  const [config, setConfig] = useState<SchedulerConfig>(DEFAULT_CONFIG);
  const [dateSheet, setDateSheet] = useState<ExamDateSheetRow[]>(initialSeed.dateSheet);
  const [seatingPlan, setSeatingPlan] = useState<SeatingAllocationRow[]>(initialSeed.seatingPlan);

  const [activeTab, setActiveTab] = useState<"DATESHEET" | "MATRIX" | "DUTY">("DATESHEET");
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const [showSchedulerModal, setShowSchedulerModal] = useState<boolean>(false);

  useEffect(() => {
    const saved = loadSavedExamSchedule();
    if (saved) {
      setConfig(saved.config);
      setDateSheet(saved.dateSheet);
      setSeatingPlan(saved.seatingPlan);
    }
  }, []);

  const visibleDateSheet = useMemo(() => {
    if (classFilter === "ALL") return dateSheet;
    return dateSheet.filter((r) => r.classLabel === classFilter);
  }, [dateSheet, classFilter]);

  // Build printable Date Sheet Matrix (DATE | DAY | CLASS 1 | CLASS 2 ...)
  const matrixRows = useMemo(() => {
    const dateMap = new Map<string, { date: string; day: string; cells: Record<string, string> }>();
    for (const row of dateSheet) {
      if (!dateMap.has(row.examDate)) {
        dateMap.set(row.examDate, { date: row.examDate, day: row.dayName, cells: {} });
      }
      const entry = dateMap.get(row.examDate)!;
      entry.cells[row.classLabel] = row.subject;
    }
    return Array.from(dateMap.values());
  }, [dateSheet]);

  const firstExamDate = seatingPlan[0]?.examDate || config.startDate;
  const firstDayDutyRows = useMemo(
    () => seatingPlan.filter((s) => s.examDate === firstExamDate),
    [seatingPlan, firstExamDate]
  );

  const handleGenerated = (payload: {
    config: SchedulerConfig;
    dateSheet: ExamDateSheetRow[];
    seatingPlan: SeatingAllocationRow[];
  }) => {
    setConfig(payload.config);
    setDateSheet(payload.dateSheet);
    setSeatingPlan(payload.seatingPlan);
    saveExamSchedule(payload);
  };

  const downloadWordDoc = (filename: string, htmlBody: string) => {
    const fullHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${filename}</title></head>
      <body style="font-family: 'Times New Roman', serif; margin: 18px;">
        ${htmlBody}
      </body>
      </html>
    `;
    const blob = new Blob(["\ufeff", fullHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportDutyListWord = () => {
    const rowsHtml = firstDayDutyRows
      .map(
        (s, idx) => `
          <tr>
            <td style="border:1px solid #002060; padding:6px; text-align:center; font-weight:bold;">${idx + 1}</td>
            <td style="border:1px solid #002060; padding:6px; text-align:center; font-weight:bold;">${s.roomLabel}</td>
            <td style="border:1px solid #002060; padding:6px; text-align:center; font-weight:bold;">${s.invigilator}</td>
          </tr>
        `
      )
      .join("");

    downloadWordDoc(
      `Examination-Duty-List-${firstExamDate}.doc`,
      `
        <div style="text-align:center; color:#002060;">
          <h2 style="margin:0; font-size:20px;">${activeSchool.name.toUpperCase()}</h2>
          <p style="margin:2px 0; color:#b91c1c; font-style:italic;">Learn &bull; Grow &bull; Excel</p>
          <div style="background:#002060; color:#ffffff; padding:6px; font-weight:bold; font-size:16px; margin-top:8px;">
            EXAMINATION DUTY LIST
          </div>
          <div style="background:#fde047; color:#000000; padding:4px; font-weight:bold; font-size:14px; margin-top:4px;">
            Date: ${formatDisplayDate(firstExamDate)} (${firstDayDutyRows[0]?.dayName || ""})
          </div>
        </div>
        <table style="width:100%; border-collapse:collapse; margin-top:10px; font-size:13px;">
          <thead>
            <tr style="background:#002060; color:#ffffff;">
              <th style="border:1px solid #002060; padding:6px;">S. No.</th>
              <th style="border:1px solid #002060; padding:6px;">Room No.</th>
              <th style="border:1px solid #002060; padding:6px;">Duty Teachers</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div style="background:#002060; color:#ffffff; padding:8px; margin-top:10px; font-size:12px;">
          <strong style="color:#fde047;">Note:</strong> All teachers are instructed to report to their allotted rooms on time.
        </div>
      `
    );
  };

  const exportDateSheetWord = () => {
    const classHeaders = config.classes
      .map(
        (c) => `<th style="border:1px solid #000; padding:5px; background:#e2e8f0;">${c.toUpperCase()}</th>`
      )
      .join("");
    const bodyRows = matrixRows
      .map(
        (row) => `
          <tr>
            <td style="border:1px solid #000; padding:5px; text-align:center; font-weight:bold;">${formatDisplayDate(row.date)}</td>
            <td style="border:1px solid #000; padding:5px; text-align:center;">${row.day}</td>
            ${config.classes
              .map(
                (c) =>
                  `<td style="border:1px solid #000; padding:5px; text-align:center;">${row.cells[c] || "---"}</td>`
              )
              .join("")}
          </tr>
        `
      )
      .join("");

    downloadWordDoc(
      `Datesheet-${config.examTitle.replace(/\s+/g, "-")}.doc`,
      `
        <div style="text-align:center;">
          <h2 style="margin:0;">${activeSchool.name.toUpperCase()}</h2>
          <h3 style="margin:4px 0;">DATESHEET OF ${config.examTitle.toUpperCase()} (2026-27)</h3>
          <p style="margin:2px 0;"><strong>TIMING:</strong> ${config.timeSlot}</p>
        </div>
        <table style="width:100%; border-collapse:collapse; margin-top:10px; font-size:11px;">
          <thead>
            <tr>
              <th style="border:1px solid #000; padding:5px; background:#e2e8f0;">DATE</th>
              <th style="border:1px solid #000; padding:5px; background:#e2e8f0;">DAY</th>
              ${classHeaders}
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
        </table>
        <div style="margin-top:12px; font-size:11px;">
          <strong>NOTE:</strong><br/>
          1. School morning Time as usual.<br/>
          2. School ID Card must be carried on the day of examination.<br/>
          3. Please refrain from bringing prohibited items or any unauthorized materials in the examination room.
          <br/><br/>
          <table style="width:100%; border:0; margin-top:20px;">
            <tr>
              <td style="text-align:left; font-weight:bold;">EXAMINATION</td>
              <td style="text-align:right; font-weight:bold;">PRINCIPAL</td>
            </tr>
          </table>
        </div>
      `
    );
  };

  const shareOnWhatsApp = () => {
    const lines = [
      `*${activeSchool.name.toUpperCase()}*`,
      `*DATESHEET: ${config.examTitle.toUpperCase()}*`,
      `Timing: ${config.timeSlot}`,
      "",
      ...matrixRows.map(
        (r) =>
          `${formatDisplayDate(r.date)} (${r.day}): ` +
          config.classes
            .filter((c) => r.cells[c])
            .map((c) => `${c}: ${r.cells[c]}`)
            .join(" | ")
      ),
      "",
      "Note: School ID Card is mandatory. Morning time as usual.",
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-6 print:hidden">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/50">
                EXAMINATION CONTROLLER • AUTO SCHEDULER
              </span>
              <span className="text-xs text-gray-500 font-mono">[{activeSchool.name}]</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Official CBSE Examination Portal</h1>
            <p className="text-gray-400 text-sm mt-1">
              {config.examTitle} • {config.timeSlot}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchedulerModal(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs"
            >
              ⚡ Auto-Generate Date Sheet &amp; Seating
            </button>
            <button
              type="button"
              onClick={exportDateSheetWord}
              className="px-3.5 py-2.5 rounded-xl border border-blue-600/70 bg-blue-950/50 hover:bg-blue-900/60 text-xs font-semibold text-blue-200"
            >
              Date Sheet (.doc)
            </button>
            <button
              type="button"
              onClick={exportDutyListWord}
              className="px-3.5 py-2.5 rounded-xl border border-amber-600/70 bg-amber-950/50 hover:bg-amber-900/60 text-xs font-semibold text-amber-200"
            >
              Duty List (.doc)
            </button>
            <button
              type="button"
              onClick={shareOnWhatsApp}
              className="px-3.5 py-2.5 rounded-xl border border-emerald-600/70 bg-emerald-950/50 hover:bg-emerald-900/60 text-xs font-semibold text-emerald-200"
            >
              WhatsApp Share
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2.5 rounded-xl border border-cyan-700/60 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200"
            >
              Print / PDF
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("DATESHEET")}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                activeTab === "DATESHEET"
                  ? "bg-cyan-500 text-black border-cyan-400"
                  : "bg-gray-900 text-gray-300 border-gray-700"
              }`}
            >
              Detailed Schedule ({dateSheet.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("MATRIX")}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                activeTab === "MATRIX"
                  ? "bg-cyan-500 text-black border-cyan-400"
                  : "bg-gray-900 text-gray-300 border-gray-700"
              }`}
            >
              Printable Date Sheet Matrix
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("DUTY")}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                activeTab === "DUTY"
                  ? "bg-amber-400 text-black border-amber-300"
                  : "bg-gray-900 text-gray-300 border-gray-700"
              }`}
            >
              Duty List Poster ({firstDayDutyRows.length} Rooms)
            </button>
          </div>

          {activeTab === "DATESHEET" && (
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="rounded-lg border border-gray-700 bg-[#0B1120] px-3 py-2 text-xs text-white"
            >
              <option value="ALL">All Classes</option>
              {config.classes.map((cls) => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          )}
        </div>

        {activeTab === "DATESHEET" && (
          <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-[#0B1120]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#030712] text-gray-400 font-mono uppercase text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-3 px-4">Exam ID / Subject</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Date &amp; Time Slot</th>
                  <th className="py-3 px-4">Room / Hall</th>
                  <th className="py-3 px-4">Duty Teachers</th>
                  <th className="py-3 px-4">Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {visibleDateSheet.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-900/50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{row.subject}</div>
                      <div className="font-mono text-[11px] text-cyan-400">{row.examId}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-200">{row.classLabel}</td>
                    <td className="py-3 px-4 font-mono text-gray-300">
                      {formatDisplayDate(row.examDate)} ({row.dayName}) • {row.timeSlot}
                    </td>
                    <td className="py-3 px-4 text-gray-300">{row.roomLabel}</td>
                    <td className="py-3 px-4 text-amber-200">{row.invigilator}</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">{row.maxWeightage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "MATRIX" && (
          <div className="bg-white text-black rounded-2xl p-6 shadow-xl overflow-x-auto">
            <div className="text-center mb-4">
              <h2 className="text-xl font-extrabold text-[#002060]">{activeSchool.name.toUpperCase()}</h2>
              <h3 className="text-base font-bold mt-1">
                DATESHEET OF {config.examTitle.toUpperCase()} (2026-27)
              </h3>
              <p className="text-xs font-semibold mt-0.5">TIMING: {config.timeSlot}</p>
            </div>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-black px-2 py-2">DATE</th>
                  <th className="border border-black px-2 py-2">DAY</th>
                  {config.classes.map((c) => (
                    <th key={c} className="border border-black px-2 py-2">{c.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixRows.map((row) => (
                  <tr key={row.date}>
                    <td className="border border-black px-2 py-1.5 text-center font-bold">{formatDisplayDate(row.date)}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{row.day}</td>
                    {config.classes.map((c) => (
                      <td key={c} className="border border-black px-2 py-1.5 text-center font-medium">
                        {row.cells[c] || "---"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 text-xs space-y-1">
              <div className="font-bold">NOTE:</div>
              <div>1. School morning Time as usual.</div>
              <div>2. School ID Card must be carried on the day of examination.</div>
              <div>3. Please refrain from bringing prohibited items or unauthorized materials.</div>
              <div className="flex justify-between font-bold pt-6">
                <span>EXAMINATION</span>
                <span>PRINCIPAL</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "DUTY" && (
          <div className="bg-white text-[#002060] rounded-2xl p-6 max-w-2xl mx-auto shadow-2xl border-4 border-[#002060]">
            <div className="text-center">
              <h2 className="text-2xl font-black tracking-wide">{activeSchool.name.toUpperCase()}</h2>
              <p className="text-sm font-bold text-red-700 italic">Learn &bull; Grow &bull; Excel</p>
              <div className="mt-3 bg-[#002060] text-white py-2 rounded-full text-lg font-extrabold tracking-wide">
                EXAMINATION DUTY LIST
              </div>
              <div className="mt-2 bg-[#fde047] text-black py-1.5 rounded-full text-base font-bold">
                Date: {formatDisplayDate(firstExamDate)} ({firstDayDutyRows[0]?.dayName || ""})
              </div>
            </div>

            <table className="w-full border-collapse mt-4 text-sm">
              <thead>
                <tr className="bg-[#002060] text-white">
                  <th className="border border-[#002060] py-2 px-3">S. No.</th>
                  <th className="border border-[#002060] py-2 px-3">Room No.</th>
                  <th className="border border-[#002060] py-2 px-3">Duty Teachers</th>
                </tr>
              </thead>
              <tbody>
                {firstDayDutyRows.map((seat, idx) => (
                  <tr key={seat.id} className="even:bg-blue-50">
                    <td className="border border-[#002060] py-2 px-3 text-center font-bold">{idx + 1}</td>
                    <td className="border border-[#002060] py-2 px-3 text-center font-bold">{seat.roomLabel}</td>
                    <td className="border border-[#002060] py-2 px-3 text-center font-bold">{seat.invigilator}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 bg-[#002060] text-white p-3 rounded-xl text-sm">
              <span className="text-[#fde047] font-extrabold">Note:</span> All teachers are instructed to report to their allotted rooms on time.
            </div>
          </div>
        )}
      </div>

      <ExamSchedulerModal
        open={showSchedulerModal}
        onClose={() => setShowSchedulerModal(false)}
        initialConfig={config}
        onGenerated={handleGenerated}
      />
    </div>
  );
}
