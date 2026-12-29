"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CLASS_LIST,
  EXAM_TYPES,
  ExamType,
  FeeDueStatus,
  LinkedStudent,
  ReportCardRecord,
  SubjectMark,
  clampSubjectMarks,
  fetchMarksFromCbseStudio,
  fetchStudentFeeStatus,
  getSubjectsForStudent,
  normalizeClassName,
  recomputeReportTotals,
} from "../lib/reportCardSync";

interface Props {
  open: boolean;
  onClose: () => void;
  schoolId: string;
  schoolName: string;
  students: LinkedStudent[];
  initialMode: "AUTO_CBSE_STUDIO" | "MANUAL";
  initialStudent?: LinkedStudent | null;
  initialExamType?: ExamType;
  editingRecord?: ReportCardRecord | null;
  onSave: (record: ReportCardRecord) => void;
}

export default function ReportCardGeneratorModal({
  open,
  onClose,
  schoolId,
  schoolName,
  students,
  initialMode,
  initialStudent,
  initialExamType = "Half Yearly",
  editingRecord,
  onSave,
}: Props) {
  const [selectedClass, setSelectedClass] = useState(
    normalizeClassName(editingRecord?.className || initialStudent?.className || "Nursery")
  );
  const [selectedStudentId, setSelectedStudentId] = useState(
    editingRecord?.studentId || initialStudent?.id || ""
  );
  const [examType, setExamType] = useState<ExamType>(
    editingRecord?.examType || initialExamType
  );
  const [session, setSession] = useState(editingRecord?.session || "2026-27");
  const [attendance, setAttendance] = useState(editingRecord?.attendance || "92%");
  const [conduct, setConduct] = useState(editingRecord?.conduct || "Good");
  const [teacherRemarks, setTeacherRemarks] = useState(
    editingRecord?.teacherRemarks || ""
  );
  const [remarksEditedManually, setRemarksEditedManually] = useState(
    Boolean(editingRecord?.remarksEditedManually)
  );
  const [subjects, setSubjects] = useState<SubjectMark[]>([]);
  const [feeConfirmOpen, setFeeConfirmOpen] = useState(false);

  const classStudents = useMemo(
    () => students.filter((s) => normalizeClassName(s.className).toLowerCase() === selectedClass.toLowerCase()),
    [students, selectedClass]
  );

  const activeStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || initialStudent || classStudents[0] || null,
    [students, selectedStudentId, initialStudent, classStudents]
  );

  useEffect(() => {
    if (!open) return;
    if (editingRecord?.subjects?.length) {
      setSubjects(editingRecord.subjects);
      return;
    }
    if (initialMode === "AUTO_CBSE_STUDIO" && activeStudent) {
      const fetched = fetchMarksFromCbseStudio(schoolId, activeStudent, examType);
      if (fetched.length > 0) {
        setSubjects(fetched);
        return;
      }
    }
    setSubjects(getSubjectsForStudent(activeStudent, selectedClass));
  }, [open, editingRecord, activeStudent?.id, selectedClass, examType, initialMode, schoolId]);

  const feeStatus: FeeDueStatus = useMemo(() => {
    if (!activeStudent) return { isPending: false, pendingAmount: 0, pendingMonths: 0, pendingLabels: [] };
    return fetchStudentFeeStatus(schoolId, activeStudent);
  }, [schoolId, activeStudent]);

  const computed = useMemo(() => recomputeReportTotals(subjects), [subjects]);

  useEffect(() => {
    if (!remarksEditedManually) {
      setTeacherRemarks(computed.suggestedFeedback);
    }
  }, [computed.suggestedFeedback, remarksEditedManually]);

  if (!open) return null;

  const handlePullFromCbseStudio = () => {
    if (!activeStudent) return;
    const fetched = fetchMarksFromCbseStudio(schoolId, activeStudent, examType);
    if (fetched.length > 0) {
      setSubjects(fetched);
    } else {
      alert(`No checked marks found in cbse-studio for ${activeStudent.name} (${examType}). Enter marks manually below.`);
    }
  };

  const commitSave = (allowPendingFee: boolean) => {
    if (!activeStudent) return;
    const record: ReportCardRecord = {
      id: editingRecord?.id || `RC-${Date.now()}`,
      schoolId,
      schoolName,
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      rollNo: activeStudent.rollNo,
      admissionNo: activeStudent.admissionNo || activeStudent.id,
      fatherName: activeStudent.fatherName || "-",
      className: activeStudent.className,
      section: activeStudent.section,
      stream: activeStudent.stream,
      session,
      examType,
      mode: editingRecord?.mode || initialMode,
      subjects: computed.subjects,
      totalObtained: computed.totalObtained,
      totalMax: computed.totalMax,
      percentage: computed.percentage,
      overallGrade: computed.overallGrade,
      resultStatus: computed.resultStatus,
      attendance,
      conduct,
      teacherRemarks,
      remarksEditedManually,
      feeStatusAtGeneration: feeStatus,
      generatedWithPendingFee: allowPendingFee && feeStatus.isPending,
      updatedAt: new Date().toISOString(),
    };
    onSave(record);
    setFeeConfirmOpen(false);
    onClose();
  };

  const handleSaveClick = () => {
    if (!activeStudent) return;
    if (feeStatus.isPending && !editingRecord) {
      setFeeConfirmOpen(true);
      return;
    }
    commitSave(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-[#071122] p-6 text-slate-100 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white">
              {editingRecord ? "Edit Report Card" : initialMode === "AUTO_CBSE_STUDIO" ? "Auto Report Card Generator (cbse-studio)" : "Manual Report Card Builder"}
            </h2>
            <p className="text-xs text-slate-400">
              {schoolName} • {activeStudent ? activeStudent.classDisplayLabel : selectedClass}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs hover:bg-slate-800">
            Close
          </button>
        </div>

        {feeStatus.isPending && (
          <div className="rounded-xl border border-amber-500/50 bg-amber-950/50 p-3 text-sm text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-semibold">Fee Alert:</span>{" "}
              {feeStatus.pendingAmount > 0
                ? `Pending ₹${feeStatus.pendingAmount.toLocaleString("en-IN")} (${feeStatus.pendingMonths} month${feeStatus.pendingMonths > 1 ? "s" : ""})`
                : `Fee Due (${feeStatus.pendingMonths || 1} month)`}
            </div>
            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-semibold">From fee-management</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedStudentId("");
                setRemarksEditedManually(false);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            >
              {CLASS_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Student</label>
            <select
              value={activeStudent?.id || ""}
              onChange={(e) => {
                setSelectedStudentId(e.target.value);
                setRemarksEditedManually(false);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            >
              {classStudents.length === 0 && <option value="">No students in {selectedClass}</option>}
              {classStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  Roll {s.rollNo} - {s.name} ({s.classDisplayLabel})
                </option>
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
          <div>
            <label className="block text-xs text-slate-400 mb-1">Session</label>
            <input
              value={session}
              onChange={(e) => setSession(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePullFromCbseStudio}
            className="rounded-lg border border-cyan-500/40 bg-cyan-950/70 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900"
          >
            Fetch Checked Marks from cbse-studio
          </button>
          <button
            type="button"
            onClick={() =>
              setSubjects((prev) => [
                ...prev,
                { subject: "Additional Subject", theoryMarks: 0, practicalMarks: 0, maxMarks: 100, grade: "E" },
              ])
            }
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs hover:bg-slate-800"
          >
            + Add Subject
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-300">
              <tr>
                <th className="p-2.5">Subject</th>
                <th className="p-2.5 w-24">Theory (Type)</th>
                <th className="p-2.5 w-24">Pract/IA (Type)</th>
                <th className="p-2.5 w-24">Max Marks</th>
                <th className="p-2.5 w-20">Total</th>
                <th className="p-2.5 w-16">Grade</th>
                <th className="p-2.5 w-16">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {computed.subjects.map((sub, idx) => (
                <tr key={idx}>
                  <td className="p-2">
                    <input
                      value={sub.subject}
                      onChange={(e) => {
                        const copy = [...subjects];
                        copy[idx] = { ...copy[idx], subject: e.target.value };
                        setSubjects(copy);
                      }}
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={String(sub.theoryMarks)}
                      onChange={(e) => {
                        const raw = Number(e.target.value.replace(/[^0-9.]/g, "") || 0);
                        const clamped = clampSubjectMarks(raw, sub.practicalMarks, sub.maxMarks);
                        const copy = [...subjects];
                        copy[idx] = { ...copy[idx], ...clamped };
                        setSubjects(copy);
                      }}
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={String(sub.practicalMarks)}
                      onChange={(e) => {
                        const raw = Number(e.target.value.replace(/[^0-9.]/g, "") || 0);
                        const clamped = clampSubjectMarks(sub.theoryMarks, raw, sub.maxMarks);
                        const copy = [...subjects];
                        copy[idx] = { ...copy[idx], ...clamped };
                        setSubjects(copy);
                      }}
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={String(sub.maxMarks)}
                      onChange={(e) => {
                        const raw = Number(e.target.value.replace(/[^0-9.]/g, "") || 100);
                        const clamped = clampSubjectMarks(sub.theoryMarks, sub.practicalMarks, raw);
                        const copy = [...subjects];
                        copy[idx] = { ...copy[idx], ...clamped };
                        setSubjects(copy);
                      }}
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1"
                    />
                  </td>
                  <td className="p-2 font-semibold">{sub.theoryMarks + sub.practicalMarks}</td>
                  <td className="p-2 font-bold text-cyan-300">{sub.grade}</td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-400 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-xs text-slate-400">Overall Score (Capped)</div>
            <div className="text-lg font-bold text-white">
              {computed.totalObtained} / {computed.totalMax} ({computed.percentage}%)
            </div>
            <div className="text-xs text-emerald-300">Grade: {computed.overallGrade} • {computed.resultStatus}</div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Attendance &amp; Conduct</label>
            <div className="flex gap-2">
              <input value={attendance} onChange={(e) => setAttendance(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
              <input value={conduct} onChange={(e) => setConduct(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">Remarks / Feedback (Editable)</label>
              {remarksEditedManually && (
                <button
                  type="button"
                  onClick={() => {
                    setRemarksEditedManually(false);
                    setTeacherRemarks(computed.suggestedFeedback);
                  }}
                  className="text-[11px] text-cyan-400 hover:underline"
                >
                  Auto-Sync
                </button>
              )}
            </div>
            <input
              value={teacherRemarks}
              onChange={(e) => {
                setRemarksEditedManually(true);
                setTeacherRemarks(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
          <button onClick={onClose} className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800">Cancel</button>
          <button
            onClick={handleSaveClick}
            disabled={!activeStudent}
            className="rounded-lg bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {editingRecord ? "Update Report Card" : "Generate & Save Report Card"}
          </button>
        </div>

        {feeConfirmOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-md rounded-2xl border border-amber-500/60 bg-[#0b1628] p-5 space-y-4">
              <h3 className="text-lg font-bold text-amber-300">Pending Fees Detected</h3>
              <p className="text-sm text-slate-200">
                <strong>{activeStudent?.name}</strong> has{" "}
                <strong>{feeStatus.pendingAmount > 0 ? `₹${feeStatus.pendingAmount.toLocaleString("en-IN")}` : "pending fees"}</strong> for{" "}
                <strong>{feeStatus.pendingMonths || 1} month{(feeStatus.pendingMonths || 1) > 1 ? "s" : ""}</strong>.
                Generate report card anyway?
              </p>
              <div className="flex justify-end gap-2">
                <button onClick={() => setFeeConfirmOpen(false)} className="rounded-lg border border-slate-700 px-4 py-2 text-xs hover:bg-slate-800">
                  Cancel
                </button>
                <button
                  onClick={() => commitSave(true)}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  Generate Anyway
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
