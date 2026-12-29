"use client";

import ReportCardTab from "../../components/ReportCardTab";
import React, { useEffect, useMemo, useState } from "react";
import { useTenant } from "../../context/TenantContext";
import ExamSchedulerModal from "../../components/ExamSchedulerModal";
import {
  ALL_SCHOOL_CLASSES,
  formatDisplayDate,
  generateExamSchedule,
  loadSavedExamSchedule,
  saveExamSchedule,
  type ExamDateSheetRow,
  type SchedulerConfig,
  type SeatingAllocationRow,
} from "../../lib/examScheduler";
import { classToGradeNum } from "../../lib/staffRoster";

const DEFAULT_CONFIG: SchedulerConfig = {
  examType: "Half Yearly Examination",
  customExamName: "",
  examTitle: "Half Yearly Examination",
  startDate: "2027-01-11",
  startTime: "09:30",
  durationHours: 3,
  timeSlot: "09:30 AM TO 12:30 PM",
  includePracticalDay: true,
  classes: [...ALL_SCHOOL_CLASSES],
  studentsPerClass: 32,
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
  const [isScheduleOpen, setIsScheduleOpen] = React.useState(false);
  const tenantCtx = typeof useTenant === "function" ? (useTenant as any)() : undefined;
  const currentUser = (tenantCtx as any)?.user || (tenantCtx as any)?.currentUser || null;
  const [activeWorkspaceTab, setActiveWorkspaceTab] = React.useState<"SCHEDULE" | "MATRIX" | "SEATING" | "DUTY" | "REPORT_CARDS">("SCHEDULE");
  const [showScheduleDetails, setShowScheduleDetails] = React.useState(false);
  const { activeSchool } = useTenant();

  const initialSeed = useMemo(() => generateExamSchedule(DEFAULT_CONFIG), []);
  const [config, setConfig] = useState<SchedulerConfig>(DEFAULT_CONFIG);
  const [dateSheet, setDateSheet] = useState<ExamDateSheetRow[]>(initialSeed.dateSheet);
  const [seatingPlan, setSeatingPlan] = useState<SeatingAllocationRow[]>(initialSeed.seatingPlan);

  const [activeTab, setActiveTab] = useState<"DATESHEET" | "MATRIX" | "GATE" | "DUTY">("DATESHEET");
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const [dutyDayIdx, setDutyDayIdx] = useState<number>(0);
  const [showSchedulerModal, setShowSchedulerModal] = useState<boolean>(false);

  useEffect(() => {
    const saved = loadSavedExamSchedule();
    if (saved) {
      setConfig(saved.config);
      setDateSheet(saved.dateSheet);
      setSeatingPlan(saved.seatingPlan);
    }
  }, []);

  const dutyDates = useMemo(() => {
    return Array.from(new Set(seatingPlan.map((s) => s.examDate)));
  }, [seatingPlan]);

  const safeDutyDayIdx = Math.min(dutyDayIdx, Math.max(0, dutyDates.length - 1));
  const activeDutyDate = dutyDates[safeDutyDayIdx] || config.startDate;
  const activeDayDutyRows = useMemo(
    () => seatingPlan.filter((s) => s.examDate === activeDutyDate),
    [seatingPlan, activeDutyDate]
  );

  const visibleDateSheet = useMemo(() => {
    if (classFilter === "ALL") return dateSheet;
    return dateSheet.filter((r) => r.classLabel === classFilter);
  }, [dateSheet, classFilter]);

  const buildMatrixForClasses = (targetClasses: string[]) => {
    const dateMap = new Map<string, { date: string; day: string; cells: Record<string, string> }>();
    for (const row of dateSheet) {
      if (!targetClasses.includes(row.classLabel)) continue;
      if (!dateMap.has(row.examDate)) {
        dateMap.set(row.examDate, { date: row.examDate, day: row.dayName, cells: {} });
      }
      dateMap.get(row.examDate)!.cells[row.classLabel] = row.subject;
    }
    return Array.from(dateMap.values());
  };

  const downloadWordDoc = (filename: string, htmlBody: string) => {
    const fullHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>@page { size: A4 landscape; margin: 10mm; } body { font-family: "Times New Roman", serif; margin: 0; } table { width: 100%; border-collapse: collapse; table-layout: fixed; } th, td { border: 1px solid #000; padding: 4px 3px; font-size: 9pt; word-wrap: break-word; overflow-wrap: break-word; }</style><title>${filename}</title></head><body>${htmlBody}</body></html>`;
    const blob = new Blob(["\ufeff", fullHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportDateSheetBandWord = (
    label: string,
    timingText: string,
    filterFn: (cls: string) => boolean
  ) => {
    const cols = config.classes.filter(filterFn);
    const rows = buildMatrixForClasses(cols);
    const ths = cols
      .map((c) => `<th style="border:1px solid #000;padding:5px;background:#e2e8f0;">${c.toUpperCase()}</th>`)
      .join("");
    const trs = rows
      .map(
        (r) =>
          `<tr><td style="border:1px solid #000;padding:5px;text-align:center;font-weight:bold;">${formatDisplayDate(r.date)}</td><td style="border:1px solid #000;padding:5px;text-align:center;">${r.day}</td>${cols
            .map((c) => `<td style="border:1px solid #000;padding:5px;text-align:center;">${r.cells[c] || "---"}</td>`)
            .join("")}</tr>`
      )
      .join("");

    downloadWordDoc(
      `Datesheet-${label.replace(/\s+/g, "-")}.doc`,
      `<div style="text-align:center;"><h2 style="margin:0;">${activeSchool.name.toUpperCase()}</h2><h3 style="margin:4px 0;">DATESHEET OF ${config.examTitle.toUpperCase()} (${label})</h3><p style="margin:2px 0;"><strong>TIMING:</strong> ${timingText}</p></div>{isScheduleOpen && (<table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:11px;"><thead><tr><th style="border:1px solid #000;padding:5px;background:#e2e8f0;">DATE</th><th style="border:1px solid #000;padding:5px;background:#e2e8f0;">DAY</th>${ths}</tr></thead><tbody>${trs}</tbody></table><div style="margin-top:12px;font-size:11px;"><strong>NOTE:</strong><br/>1. School morning Time as usual.<br/>2. School ID Card must be carried on the day of examination.<br/>3. Unauthorized materials are prohibited.</div>`
    );
  };

  const exportDutyListWord = () => {
    const trs = activeDayDutyRows
      .map(
        (s, idx) =>
          `<tr><td style="border:1px solid #002060;padding:6px;text-align:center;font-weight:bold;">${idx + 1}</td><td style="border:1px solid #002060;padding:6px;text-align:center;font-weight:bold;">${s.roomLabel}</td><td style="border:1px solid #002060;padding:6px;text-align:center;font-weight:bold;">${s.invigilator}</td></tr>`
      )
      .join("");
    downloadWordDoc(
      `Duty-List-${activeDutyDate}.doc`,
      `<div style="text-align:center;color:#002060;"><h2 style="margin:0;">${activeSchool.name.toUpperCase()}</h2><div style="background:#002060;color:#fff;padding:6px;font-weight:bold;margin-top:8px;">EXAMINATION DUTY LIST</div><div style="background:#fde047;color:#000;padding:4px;font-weight:bold;margin-top:4px;">Date: ${formatDisplayDate(activeDutyDate)} (${activeDayDutyRows[0]?.dayName || ""}) • ${config.timeSlot}</div></div><table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:13px;"><thead><tr style="background:#002060;color:#fff;"><th style="border:1px solid #002060;padding:6px;">S. No.</th><th style="border:1px solid #002060;padding:6px;">Room No.</th><th style="border:1px solid #002060;padding:6px;">Duty Teachers</th></tr></thead><tbody>${trs}</tbody></table>`
    );
  };

  const matrixAllRows = buildMatrixForClasses(config.classes);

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

          
      <div className="my-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#071122] px-4 py-3">
        <div className="text-xs text-slate-300">
          Exam Schedule, Date Sheet Matrix, Seating Chart &amp; Duty List
        </div>
        <button
          type="button"
          onClick={() => setIsScheduleOpen((v) => !v)}
          className="rounded-lg border border-cyan-500/40 bg-cyan-950/70 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900"
        >
          {isScheduleOpen ? "Hide Exam Schedule Sheet" : "Open Detailed Schedule / Seating / Duty"}
        </button>
      </div>
    <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchedulerModal(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs"
            >
              ⚡ Auto-Generate
            </button>
            <button
              type="button"
              onClick={() => exportDateSheetBandWord("Nursery-to-8th", config.timeSlot, (c) => classToGradeNum(c) <= 8)}
              className="px-3 py-2.5 rounded-xl border border-blue-600/70 bg-blue-950/50 text-xs font-semibold text-blue-200"
            >
              Nursery–8th (.doc)
            </button>
            <button
              type="button"
              onClick={() => exportDateSheetBandWord("9th-to-12th", config.timeSlot, (c) => classToGradeNum(c) >= 9)}
              className="px-3 py-2.5 rounded-xl border border-cyan-600/70 bg-cyan-950/50 text-xs font-semibold text-cyan-200"
            >
              9th–12th (.doc)
            </button>
            <button
              type="button"
              onClick={() => exportDateSheetBandWord("Pre-Board-3h", "09:30 AM TO 12:30 PM", (c) => classToGradeNum(c) >= 10)}
              className="px-3 py-2.5 rounded-xl border border-purple-600/70 bg-purple-950/50 text-xs font-semibold text-purple-200"
            >
              Pre-Board 3h (.doc)
            </button>
            <button
              type="button"
              onClick={exportDutyListWord}
              className="px-3 py-2.5 rounded-xl border border-amber-600/70 bg-amber-950/50 text-xs font-semibold text-amber-200"
            >
              Duty List (.doc)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["DATESHEET", `Detailed Schedule (${dateSheet.length})`],
                ["MATRIX", "Printable Date Sheet Matrix"],
                ["GATE", "Class Gate Seating Chart"],
                ["DUTY", `Duty List Poster (${dutyDates.length} Days)`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                  activeTab === key
                    ? "bg-cyan-500 text-black border-cyan-400"
                    : "bg-gray-900 text-gray-300 border-gray-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {isScheduleOpen && activeTab === "DATESHEET" && (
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

        {isScheduleOpen && activeTab === "DATESHEET" && (
          <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-[#0B1120]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#030712] text-gray-400 font-mono uppercase text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Date &amp; Timing</th>
                  <th className="py-3 px-4">Room / Class</th>
                  <th className="py-3 px-4">Duty Teachers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {visibleDateSheet.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 px-4 font-semibold text-white">{row.subject}</td>
                    <td className="py-3 px-4 text-cyan-300">{row.classLabel}</td>
                    <td className="py-3 px-4 font-mono text-gray-300">
                      {formatDisplayDate(row.examDate)} ({row.dayName}) • {row.timeSlot}
                    </td>
                    <td className="py-3 px-4 text-gray-300">{row.roomLabel}</td>
                    <td className="py-3 px-4 text-amber-200">{row.invigilator}</td>
                  </tr>
                ))}
              </tbody>
          </table>
        </div>
      )}
        {isScheduleOpen && activeTab === "MATRIX" && (
          <div className="bg-white text-black rounded-2xl p-6 shadow-xl overflow-x-auto">
            <div className="text-center mb-4">
              <h2 className="text-xl font-extrabold text-[#002060]">{activeSchool.name.toUpperCase()}</h2>
              <h3 className="text-base font-bold mt-1">
                DATESHEET OF {config.examTitle.toUpperCase()} (Nursery – 12th)
              </h3>
              <p className="text-xs font-semibold mt-0.5">TIMING: {config.timeSlot}</p>
            </div>
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-black px-2 py-2">DATE</th>
                  <th className="border border-black px-2 py-2">DAY</th>
                  {config.classes.map((c) => (
                    <th key={c} className="border border-black px-2 py-2">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixAllRows.map((row) => (
                  <tr key={row.date}>
                    <td className="border border-black px-2 py-1.5 text-center font-bold">{formatDisplayDate(row.date)}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{row.day}</td>
                    {config.classes.map((c) => (
                      <td key={c} className="border border-black px-2 py-1.5 text-center">
                        {row.cells[c] || "---"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "GATE" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeDayDutyRows.map((seat) => (
              <div key={seat.id} className="rounded-2xl border border-gray-800 bg-[#0B1120] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                  <div>
                    <div className="text-sm font-bold text-cyan-300">
                      Gate Seating Chart — Room {seat.roomLabel}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {formatDisplayDate(seat.examDate)} • {seat.timeSlot} • {seat.matrix}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-amber-300">{seat.invigilator}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {seat.gateGrid.map((cell) => (
                    <div
                      key={`${cell.row}-${cell.col}`}
                      className="rounded-lg border border-gray-700 bg-[#030712] p-2 text-[10px]"
                    >
                      <div className="font-mono text-gray-400">
                        R{cell.row}·C{cell.col}
                      </div>
                      <div className="text-emerald-300 font-semibold">A: {cell.seatA}</div>
                      {cell.seatB && <div className="text-cyan-300 font-semibold">B: {cell.seatB}</div>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {isScheduleOpen && activeTab === "DUTY" && (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3 print:hidden">
              <button
                type="button"
                disabled={safeDutyDayIdx <= 0}
                onClick={() => setDutyDayIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-lg bg-gray-800 disabled:opacity-40 text-xs font-bold"
              >
                ← Previous Day
              </button>
              <span className="text-xs font-mono text-cyan-300">
                Day {safeDutyDayIdx + 1} of {Math.max(1, dutyDates.length)} • {formatDisplayDate(activeDutyDate)} • {config.timeSlot}
              </span>
              <button
                type="button"
                disabled={safeDutyDayIdx >= dutyDates.length - 1}
                onClick={() => setDutyDayIdx((i) => Math.min(dutyDates.length - 1, i + 1))}
                className="px-4 py-2 rounded-lg bg-gray-800 disabled:opacity-40 text-xs font-bold"
              >
                Next Day →
              </button>
            </div>

            <div className="bg-white text-[#002060] rounded-2xl p-6 max-w-2xl mx-auto shadow-2xl border-4 border-[#002060]">
              <div className="text-center">
                <h2 className="text-2xl font-black">{activeSchool.name.toUpperCase()}</h2>
                <p className="text-sm font-bold text-red-700 italic">Learn &bull; Grow &bull; Excel</p>
                <div className="mt-3 bg-[#002060] text-white py-2 rounded-full text-lg font-extrabold">
                  EXAMINATION DUTY LIST
                </div>
                <div className="mt-2 bg-[#fde047] text-black py-1.5 rounded-full text-sm font-bold">
                  Date: {formatDisplayDate(activeDutyDate)} ({activeDayDutyRows[0]?.dayName || ""}) | Timing: {config.timeSlot}
                </div>
              </div>

              <table className="w-full border-collapse mt-4 text-sm">
                <thead>
                  <tr className="bg-[#002060] text-white">
                    <th className="border border-[#002060] py-2 px-3">S. No.</th>
                    <th className="border border-[#002060] py-2 px-3">Room / Class</th>
                    <th className="border border-[#002060] py-2 px-3">Duty Teachers</th>
                  </tr>
                </thead>
                <tbody>
                  {activeDayDutyRows.map((seat, idx) => (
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
          </div>
        )}
      </div>

      <ExamSchedulerModal
        open={showSchedulerModal}
        onClose={() => setShowSchedulerModal(false)}
        initialConfig={config}
        onGenerated={(payload) => {
          setConfig(payload.config);
          setDateSheet(payload.dateSheet);
          setSeatingPlan(payload.seatingPlan);
          setDutyDayIdx(0);
          saveExamSchedule(payload);
        }}
      />
      <div className="mt-8">
        
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setActiveWorkspaceTab("SCHEDULE")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${activeWorkspaceTab === "SCHEDULE" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-200 border border-slate-700"}`}>Detailed Schedule</button>
        <button type="button" onClick={() => setActiveWorkspaceTab("MATRIX")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${activeWorkspaceTab === "MATRIX" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-200 border border-slate-700"}`}>Date Sheet Matrix</button>
        <button type="button" onClick={() => setActiveWorkspaceTab("SEATING")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${activeWorkspaceTab === "SEATING" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-200 border border-slate-700"}`}>Seating Chart</button>
        <button type="button" onClick={() => setActiveWorkspaceTab("DUTY")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${activeWorkspaceTab === "DUTY" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-200 border border-slate-700"}`}>Duty List</button>
        <button type="button" onClick={() => setActiveWorkspaceTab("REPORT_CARDS")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${activeWorkspaceTab === "REPORT_CARDS" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-200 border border-slate-700"}`}>Report Cards</button>
      </div>
      {activeWorkspaceTab === "REPORT_CARDS" && <ReportCardTab tenant={tenantCtx} sessionUser={currentUser} />}
    
      </div>
    </div>
  );
}
