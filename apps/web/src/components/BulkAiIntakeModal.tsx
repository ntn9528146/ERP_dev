"use client";

import { broadcastStudentsUpdated } from "@/lib/studentRegistrySync";
import { upsertSchoolMarks } from "@/lib/studentExamMarks";

import React, { useRef, useState } from "react";

export type IntakeTargetType = "students" | "staff";

export interface ExtractedIntakeRecord {
  tempId: string;
  sourceName: string;
  confidence: "high" | "review";
  fullName: string;
  phone: string;
  email: string;
  // Student fields
  className?: string;
  section?: string;
  rollNo?: string;
  // Staff fields
  designation?: string;
  department?: string;
  grossSalary?: number;
  selected: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  targetType: IntakeTargetType;
  schoolId: string;
  schoolName: string;
  onCommitted: () => Promise<void> | void;
}

export default function BulkAiIntakeModal({
  open,
  onClose,
  targetType,
  schoolId,
  schoolName,
  onCommitted,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [showReviewPreview, setShowReviewPreview] = useState(false);
  const [records, setRecords] = useState<ExtractedIntakeRecord[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>("");

  if (!open) return null;

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const arr = Array.from(incoming);
    setQueue((prev) => [...prev, ...arr]);
    setStatusMsg(`${arr.length} file(s) queued for AI extraction.`);
  };

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleExtract = async () => {
    if (queue.length === 0) return;
    setExtracting(true);
    setStatusMsg("");
    try {
      const items = await Promise.all(
        queue.map(async (f) => ({
          name: f.name,
          mimeType: f.type || "image/jpeg",
          dataUrl: await toBase64(f),
        }))
      );
      const res = await fetch("/api/ai-intake/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId, targetType, files: items }),
      });
      const json = await res.json().catch(() => null);
      const rawRows: any[] = Array.isArray(json?.records) ? json.records : [];
        const extracted: ExtractedIntakeRecord[] = rawRows.map((r: any, i: number) => ({
          tempId: r?.tempId || `ai-${Date.now()}-${i}`,
          selected: r?.selected !== false,
          sourceFile: r?.sourceFile || "upload",
          fullName: String(r?.fullName || r?.name || r?.studentName || "").trim(),
          phone: String(r?.phone || "").trim(),
          className: String(r?.className || r?.class || "Class 10").trim(),
          section: String(r?.section || "A").trim(),
          rollNo: String(r?.rollNo || r?.roll || "").trim(),
          subject: String(r?.subject || "IT (Code 402)").trim(),
          examType: String(r?.examType || "PREBOARD_IT").trim(),
          marks: r?.marks ?? "",
          destination: r?.destination || "STUDENT_AND_MARKS",
          sourceName: String(r?.sourceName || r?.sourceFile || "upload").trim(),
          confidence: typeof r?.confidence === "number" ? r.confidence : 0.9,
          email: String(r?.email || "").trim(),
        }));
      setRecords(extracted.map((r: any) => ({ ...r, selected: !r?.isDraft && Boolean(String(r?.fullName || "").trim()) })));
      const diag = Array.isArray(json?.diagnostics) && json.diagnostics.length > 0 ? ` (${json.diagnostics[0]})` : "";
      setStatusMsg(`Extracted ${extracted.length} record(s). Review & edit before saving.${diag}`);
    } catch {
      setStatusMsg("Extraction failed. Retry or edit manually.");
    } finally {
      setExtracting(false);
    }
  };

  const updateRecord = (tempId: string, patch: Partial<ExtractedIntakeRecord>) => {
    setRecords((prev) => prev.map((r) => (r.tempId === tempId ? { ...r, ...patch } : r)));
  };

  const handleCommitAll = async () => {
    const selected = records.filter((r) => r.selected && r.fullName.trim());
      const marksToSave = selected
        .filter((r: any) => r && r.marks !== undefined && r.marks !== "")
        .map((r: any) => ({
          schoolId,
          className: String(r.className || "Class 10"),
          section: String(r.section || "A"),
          rollNo: String(r.rollNo || ""),
          studentName: String(r.fullName || r.name || ""),
          subject: String(r.subject || "IT (Code 402)"),
          examType: String(r.examType || "PREBOARD_IT"),
          marks: r.marks,
          sourceFile: String(r.sourceFile || r.sourceName || ""),
          updatedAt: new Date().toISOString(),
        }));
      if (marksToSave.length > 0) {
        upsertSchoolMarks(schoolId, marksToSave);
      }
    if (selected.length === 0) return;
    setSaving(true);
    setStatusMsg("");
    try {
      if (targetType === "staff") {
        for (const r of selected) {
          await fetch("/api/staff", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              schoolId,
              fullName: r.fullName.trim(),
              designation: r.designation || "Teacher / Faculty",
              department: r.department || "Computer Science & AI",
              phone: r.phone || "",
              email: r.email || "",
              grossSalary: Number(r.grossSalary ?? 0),
              status: "On Duty",
            }),
          });
        }
        window.dispatchEvent(new CustomEvent("devgyan:staff-updated", { detail: { schoolId } }));
      } else {
        const seenKeys = new Set<string>();
        const dedupedStudents = selected.filter((item) => {
          const k = `${schoolId}|${String(item.className || "Class 10").toLowerCase()}|${String(item.rollNo || "").trim().toLowerCase() || item.fullName.trim().toLowerCase()}`;
          if (seenKeys.has(k)) return false;
          seenKeys.add(k);
          return true;
        });
        for (const r of dedupedStudents) {
          await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              schoolId,
              fullName: r.fullName.trim(),
              className: r.className || "Class 10",
              section: r.section || "A",
              rollNo: r.rollNo || "",
              phone: r.phone || "",
              email: r.email || "",
            }),
          });
        }
      }
      await onCommitted();
      broadcastStudentsUpdated(schoolId);
      setQueue([]);
      setRecords([]);
      setStatusMsg(`Saved ${selected.length} ${targetType} record(s) into ${schoolName}.`);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-2 sm:p-4">
      <div className="w-full max-w-4xl rounded-t-2xl sm:rounded-2xl border border-slate-700 bg-[#0B1120] p-3.5 sm:p-5 text-white space-y-3 sm:space-y-4 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="text-[11px] font-mono text-cyan-400">
              AI MULTI-RECORD INTAKE • {schoolId} • {targetType.toUpperCase()}
            </div>
            <h2 className="text-lg font-bold">Bulk Camera / Upload → AI Extract & Save ({schoolName})</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:bg-slate-800">
            Close
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="rounded-lg border border-cyan-500/50 bg-cyan-950/70 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900"
          >
            Open Camera (Batch)
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            Upload Multiple Files
          </button>
          <button
            type="button"
            disabled={queue.length === 0 || extracting}
            onClick={handleExtract}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            {extracting ? "Extracting with AI..." : `Extract ${queue.length} File(s)`}
          </button>
          {queue.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQueue([]);
                setRecords([]);
              }}
              className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-300 hover:bg-rose-950/40"
            >
              Clear Queue
            </button>
          )}
        </div>

        {statusMsg && <div className="text-xs font-mono text-amber-300">{statusMsg}</div>}

        {queue.length > 0 && (
          <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
            {queue.map((f, idx) => (
              <span key={`${f.name}-${idx}`} className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1">
                {f.name}
              </span>
            ))}
          </div>
        )}

        {records.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono">
                <tr>
                  <th className="p-2">Save</th>
                  <th className="p-2">Source</th>
                  <th className="p-2">Full Name</th>
                  <th className="p-2">Phone</th>
                  {targetType === "students" ? (
                    <>
                      <th className="p-2">Class</th>
                      <th className="p-2">Section</th>
                      <th className="p-2">Roll</th>
                    </>
                  ) : (
                    <>
                      <th className="p-2">Designation</th>
                      <th className="p-2">Department</th>
                      <th className="p-2">Gross ₹</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {records.map((r) => (
                  <tr key={r.tempId}>
                    <td className="p-2">
                      <input
                        type="checkbox"
                        checked={r.selected}
                        onChange={(e) => updateRecord(r.tempId, { selected: e.target.checked })}
                      />
                    </td>
                    <td className="p-2 font-mono text-[11px] text-slate-400">{r.sourceName}</td>
                    <td className="p-2">
                      <input
                        value={r.fullName}
                        onChange={(e) => updateRecord(r.tempId, { fullName: e.target.value })}
                        className="w-36 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        value={r.phone}
                        onChange={(e) => updateRecord(r.tempId, { phone: e.target.value })}
                        className="w-28 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                      />
                    </td>
                    {targetType === "students" ? (
                      <>
                        <td className="p-2">
                          <input
                            value={r.className || ""}
                            onChange={(e) => updateRecord(r.tempId, { className: e.target.value })}
                            className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            value={r.section || ""}
                            onChange={(e) => updateRecord(r.tempId, { section: e.target.value })}
                            className="w-14 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            value={r.rollNo || ""}
                            onChange={(e) => updateRecord(r.tempId, { rollNo: e.target.value })}
                            className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-2">
                          <input
                            value={r.designation || ""}
                            onChange={(e) => updateRecord(r.tempId, { designation: e.target.value })}
                            className="w-32 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            value={r.department || ""}
                            onChange={(e) => updateRecord(r.tempId, { department: e.target.value })}
                            className="w-36 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={r.grossSalary ?? 0}
                            onChange={(e) => updateRecord(r.tempId, { grossSalary: Number(e.target.value) || 0 })}
                            className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1"
                          />
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 px-4 py-2 text-xs">
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || records.filter((r) => r.selected).length === 0}
            onClick={handleCommitAll}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            {saving ? "Saving Records..." : `Save ${records.filter((r) => r.selected).length} Record(s)`}
          </button>
        </div>
      
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReviewPreview((v) => !v)}
            className="rounded-lg border border-cyan-600/70 bg-cyan-950/50 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-900/60"
          >
            {showReviewPreview ? "Hide Review Preview" : "Review Save Preview"}
          </button>
          <button
            type="button"
            onClick={() =>
              setRecords((prev: any[]) => [
                ...(Array.isArray(prev) ? prev : []),
                {
                  selected: true,
                  sourceFile: "manual-entry",
                  name: "",
                  rollNo: "",
                  className: "Class 10",
                  section: "A",
                  phone: "",
                  subject: "IT (Code 402)",
                  examType: "PREBOARD_IT",
                  marks: "",
                  destination: "STUDENT_AND_MARKS",
                },
              ])
            }
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-slate-200 hover:border-cyan-500"
          >
            + Add Row
          </button>
        </div>
        <span className="text-[11px] text-slate-400">
          Tenant: <strong className="text-cyan-300">{schoolId}</strong> • Marks key: <code className="text-emerald-300">devgyan_exam_marks_v1_{schoolId}</code>
        </span>
      </div>

      {showReviewPreview && (
        <div className="mt-3 rounded-xl border border-cyan-800/60 bg-slate-950 p-3 text-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] text-cyan-300 font-semibold">
            <span>Pre-Save Destination Preview (Students API + Exam Marks Store)</span>
            <span>{(Array.isArray(records) ? records : []).length} row(s)</span>
          </div>
          <div className="max-h-48 overflow-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1.5 px-2">Student</th>
                  <th className="py-1.5 px-2">Class-Sec</th>
                  <th className="py-1.5 px-2">Roll</th>
                  <th className="py-1.5 px-2">Exam / Subject</th>
                  <th className="py-1.5 px-2">Marks</th>
                  <th className="py-1.5 px-2">Target</th>
                </tr>
              </thead>
              <tbody>
                {(Array.isArray(records) ? records : []).map((r: any, i: number) => (
                  <tr key={i} className="border-b border-slate-900">
                    <td className="py-1.5 px-2 text-white">{r?.name || r?.studentName || "-"}</td>
                    <td className="py-1.5 px-2 text-slate-300">{r?.className || r?.class || "Class 10"} - {r?.section || "A"}</td>
                    <td className="py-1.5 px-2 font-mono text-slate-300">{r?.rollNo || r?.roll || "-"}</td>
                    <td className="py-1.5 px-2 text-cyan-200">{r?.examType || "PREBOARD_IT"} • {r?.subject || "IT (Code 402)"}</td>
                    <td className="py-1.5 px-2 font-mono text-emerald-300">{r?.marks ?? "-"}</td>
                    <td className="py-1.5 px-2 text-amber-300">{r?.destination || (r?.marks !== "" && r?.marks !== undefined ? "STUDENT_AND_MARKS" : "STUDENT")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <pre className="max-h-32 overflow-auto rounded-lg bg-black/70 p-2 text-[10px] text-slate-300">
{JSON.stringify({
  schoolId,
  studentsPayloadCount: (Array.isArray(records) ? records : []).filter((r: any) => r?.selected !== false).length,
  marksKey: `devgyan_exam_marks_v1_${schoolId}`,
}, null, 2)}
          </pre>
        </div>
      )}
</div>
    </div>
  );
}
