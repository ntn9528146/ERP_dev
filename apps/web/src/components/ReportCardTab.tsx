"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CLASS_LIST,
  EXAM_TYPES,
  ExamType,
  LinkedStudent,
  ReportCardRecord,
  fetchLinkedStudentsLive,
  fetchStudentFeeStatus,
  getAvailableSections,
  loadReportCards,
  normalizeClassName,
  saveReportCards,
} from "../lib/reportCardSync";
import { getActiveSchoolScope, getRoleAuthority, normalizeSchoolKey } from "../lib/tenantScope";
import ReportCardGeneratorModal from "./ReportCardGeneratorModal";

export default function ReportCardTab({
  tenant,
  sessionUser,
}: {
  tenant?: any;
  sessionUser?: { email?: string; name?: string; role?: string; schoolId?: string; schoolName?: string } | null;
}) {
  const scope = useMemo(() => getActiveSchoolScope(tenant, sessionUser), [tenant, sessionUser]);
  const authority = useMemo(() => getRoleAuthority(sessionUser?.role), [sessionUser?.role]);

  const [selectedClass, setSelectedClass] = useState("Nursery");
  const [selectedSection, setSelectedSection] = useState("ALL");
  const [examType, setExamType] = useState<ExamType>("Unit Test-1");
  const [students, setStudents] = useState<LinkedStudent[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [reportCards, setReportCards] = useState<ReportCardRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"AUTO_CBSE_STUDIO" | "MANUAL">("AUTO_CBSE_STUDIO");
  const [targetStudent, setTargetStudent] = useState<LinkedStudent | null>(null);
  const [editingRecord, setEditingRecord] = useState<ReportCardRecord | null>(null);
  const [previewCard, setPreviewCard] = useState<ReportCardRecord | null>(null);
  const [showAllExams, setShowAllExams] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingStudents(true);
    fetchLinkedStudentsLive(scope.schoolId, scope.schoolName).then((rows) => {
      if (!active) return;
      const scoped = rows.filter((r) => {
      const rk = normalizeSchoolKey(r.schoolId);
      if (!rk) return true;
      return rk === scope.schoolId || rk.includes(scope.schoolId.slice(0, 10)) || scope.schoolId.includes(rk.slice(0, 10));
    });
      setStudents(scoped);
      setLoadingStudents(false);
    });

    const primary = loadReportCards(scope.schoolId);
    const legacyKeys = ["default", "unassigned-school", "delhi-public-school-nainital"];
    const mergedMap = new Map<string, ReportCardRecord>();
    [...primary, ...legacyKeys.flatMap((k) => loadReportCards(k))].forEach((rc) => {
      if (!rc || !rc.id) return;
      const rk = normalizeSchoolKey(rc.schoolId);
      const belongsHere =
        !rk ||
        rk === "default" ||
        rk === "unassigned-school" ||
        rk === scope.schoolId ||
        rk.includes(scope.schoolId.slice(0, 8)) ||
        scope.schoolId.includes(rk.slice(0, 8));
      if (belongsHere) {
        mergedMap.set(rc.id, { ...rc, schoolId: scope.schoolId, schoolName: scope.schoolName });
      }
    });
    const cards = Array.from(mergedMap.values());
    if (cards.length > primary.length) saveReportCards(scope.schoolId, cards);
    setReportCards(cards);
    return () => {
      active = false;
    };
  }, [scope.schoolId, scope.schoolName]);

  const availableSections = useMemo(
    () => getAvailableSections(students, selectedClass),
    [students, selectedClass]
  );

  const classStudents = useMemo(() => {
    const norm = normalizeClassName(selectedClass).toLowerCase();
    return students.filter((s) => {
      if (normalizeClassName(s.className).toLowerCase() !== norm) return false;
      if (selectedSection !== "ALL") {
        const secMatch =
          s.section.toLowerCase() === selectedSection.toLowerCase() ||
          String(s.stream || "").toLowerCase() === selectedSection.toLowerCase();
        if (!secMatch) return false;
      }
      return true;
    });
  }, [students, selectedClass, selectedSection]);

  const filteredReportCards = useMemo(() => {
    const normClass = normalizeClassName(selectedClass).toLowerCase();
    const normExam = String(examType || "").trim().toLowerCase();
    return reportCards.filter((rc) => {
      if (normalizeClassName(rc.className).toLowerCase() !== normClass) return false;
      if (selectedSection !== "ALL") {
        const secMatch =
          String(rc.section || "").toLowerCase() === selectedSection.toLowerCase() ||
          String(rc.stream || "").toLowerCase() === selectedSection.toLowerCase();
        if (!secMatch) return false;
      }
      if (!showAllExams && String(rc.examType || "").trim().toLowerCase() !== normExam) {
        return false;
      }
      return true;
    });
  }, [reportCards, selectedClass, selectedSection, examType, showAllExams]);

  const handleSaveCard = (rec: ReportCardRecord) => {
    const scopedRec: ReportCardRecord = {
      ...rec,
      schoolId: scope.schoolId,
      schoolName: scope.schoolName,
    };
    setReportCards((prev) => {
      const idx = prev.findIndex((p) => p.id === scopedRec.id);
      const next = idx >= 0 ? prev.map((p) => (p.id === scopedRec.id ? scopedRec : p)) : [scopedRec, ...prev];
      saveReportCards(scope.schoolId, next);
      return next;
    });
  };

  const handleDeleteCard = (id: string) => {
    if (!authority.canDeleteReportCard) {
      alert("Only Principal / Admin / Exam Controller can delete report cards.");
      return;
    }
    if (!confirm("Delete this report card permanently?")) return;
    setReportCards((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveReportCards(scope.schoolId, next);
      return next;
    });
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-800 bg-[#071122] p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Report Cards • {scope.schoolName}</h2>
          <p className="text-xs text-slate-400">
            School Lock: <span className="text-cyan-300 font-mono">{scope.schoolId}</span> • Role:{" "}
            <span className="text-emerald-300">{authority.role}</span> • Enrolled:{" "}
            <span className="text-white font-semibold">{students.length}</span>
          </p>
        </div>
        {authority.canGenerateReportCard && (
          <button
            onClick={() => {
              setModalMode("MANUAL");
              setTargetStudent(null);
              setEditingRecord(null);
              setModalOpen(true);
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            + Manual Report Card
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Class (Nursery to 12th)</label>
          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedSection("ALL");
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          >
            {CLASS_LIST.map((c) => {
              const count = students.filter((s) => normalizeClassName(s.className).toLowerCase() === c.toLowerCase()).length;
              return (
                <option key={c} value={c}>
                  {c}{count > 0 ? ` (${count})` : ""}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Section / Stream</label>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="ALL">All Sections / Streams ({availableSections.length})</option>
            {availableSections.map((sec) => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Exam Type</label>
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value as ExamType)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          >
            {EXAM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-300">
            <tr>
              <th className="p-3">Roll</th>
              <th className="p-3">Student</th>
              <th className="p-3">Class / Stream</th>
              <th className="p-3">Fee Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loadingStudents ? (
              <tr><td colSpan={5} className="p-4 text-center text-slate-400">Loading {scope.schoolName} students...</td></tr>
            ) : classStudents.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-slate-400">
                  No students in {selectedClass} for {scope.schoolName}.
                </td>
              </tr>
            ) : (
              classStudents.map((stu) => {
                const fee = fetchStudentFeeStatus(scope.schoolId, stu);
                return (
                  <tr key={stu.id} className="hover:bg-slate-900/40">
                    <td className="p-3">{stu.rollNo}</td>
                    <td className="p-3 font-medium text-white">{stu.name}</td>
                    <td className="p-3">{stu.classDisplayLabel}</td>
                    <td className="p-3">
                      {fee.isPending ? (
                        <span className="rounded-full border border-amber-500/40 bg-amber-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          {fee.pendingAmount > 0 ? `Due ₹${fee.pendingAmount.toLocaleString("en-IN")} (${fee.pendingMonths} mo)` : "Fee Due"}
                        </span>
                      ) : (
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-0.5 text-[11px] text-emerald-300">
                          Cleared
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      {authority.canGenerateReportCard ? (
                        <button
                          onClick={() => {
                            setModalMode("AUTO_CBSE_STUDIO");
                            setTargetStudent(stu);
                            setEditingRecord(null);
                            setModalOpen(true);
                          }}
                          className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                        >
                          Generate Report Card
                        </button>
                      ) : (
                        <span className="text-slate-500">View Only</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-200">
          Saved Report Cards — {scope.schoolName} • {selectedClass} ({filteredReportCards.length})
        </h3><button type="button" onClick={() => setShowAllExams((v) => !v)} className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-slate-800">{showAllExams ? "Filter: " + examType : "Show All Exams"}</button></div>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-300">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Class</th>
                <th className="p-3">Exam</th>
                <th className="p-3">Score / Grade</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredReportCards.length === 0 ? (
                <tr><td colSpan={5} className="p-4 text-center text-slate-400">No report cards saved for {scope.schoolName}.</td></tr>
              ) : (
                filteredReportCards.map((rc) => (
                  <tr key={rc.id}>
                    <td className="p-3 font-medium text-white">{rc.studentName}</td>
                    <td className="p-3">{rc.className} - {rc.section}</td>
                    <td className="p-3">{rc.examType}</td>
                    <td className="p-3 font-semibold text-cyan-300">
                      {rc.totalObtained}/{rc.totalMax} ({rc.percentage}%) • {rc.overallGrade}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button onClick={() => setPreviewCard(rc)} className="text-cyan-400 hover:underline">View/Print</button>
                      {authority.canGenerateReportCard && (
                        <button
                          onClick={() => {
                            setEditingRecord(rc);
                            setModalMode(rc.mode);
                            setModalOpen(true);
                          }}
                          className="text-amber-300 hover:underline"
                        >
                          Edit
                        </button>
                      )}
                      {authority.canDeleteReportCard && (
                        <button onClick={() => handleDeleteCard(rc.id)} className="text-rose-400 hover:underline">Delete</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {previewCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-xl bg-white p-8 text-slate-900 shadow-2xl space-y-5">
            <div className="text-center border-b-2 border-slate-800 pb-3">
              <h2 className="text-2xl font-bold uppercase">{previewCard.schoolName}</h2>
              <p className="text-sm font-semibold">ACADEMIC REPORT CARD • {previewCard.examType} ({previewCard.session})</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><strong>Student:</strong> {previewCard.studentName}</div>
              <div><strong>Class / Sec:</strong> {previewCard.className} - {previewCard.section}</div>
              <div><strong>Roll No:</strong> {previewCard.rollNo}</div>
              <div><strong>Attendance:</strong> {previewCard.attendance}</div>
            </div>
            <table className="w-full border-collapse border border-slate-400 text-sm">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-400 p-2 text-left">Subject</th>
                  <th className="border border-slate-400 p-2">Theory</th>
                  <th className="border border-slate-400 p-2">Pract/IA</th>
                  <th className="border border-slate-400 p-2">Max</th>
                  <th className="border border-slate-400 p-2">Total</th>
                  <th className="border border-slate-400 p-2">Grade</th>
                </tr>
              </thead>
              <tbody>
                {previewCard.subjects.map((s, i) => (
                  <tr key={i}>
                    <td className="border border-slate-400 p-2">{s.subject}</td>
                    <td className="border border-slate-400 p-2 text-center">{s.theoryMarks}</td>
                    <td className="border border-slate-400 p-2 text-center">{s.practicalMarks}</td>
                    <td className="border border-slate-400 p-2 text-center">{s.maxMarks}</td>
                    <td className="border border-slate-400 p-2 text-center font-semibold">{s.theoryMarks + s.practicalMarks}</td>
                    <td className="border border-slate-400 p-2 text-center font-bold">{s.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm"><strong>Remarks:</strong> {previewCard.teacherRemarks}</p>
            <div className="flex justify-end gap-2 print:hidden pt-4 border-t">
              <button onClick={() => setPreviewCard(null)} className="rounded border px-4 py-1.5 text-sm">Close</button>
              <button onClick={() => window.print()} className="rounded bg-slate-900 px-4 py-1.5 text-sm text-white">Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <ReportCardGeneratorModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          schoolId={scope.schoolId}
          schoolName={scope.schoolName}
          students={students}
          initialMode={modalMode}
          initialStudent={targetStudent}
          initialExamType={examType}
          editingRecord={editingRecord}
          onSave={handleSaveCard}
        />
      )}
    </div>
  );
}
