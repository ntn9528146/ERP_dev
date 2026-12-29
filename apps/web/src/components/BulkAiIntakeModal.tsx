"use client";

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
      const extracted: ExtractedIntakeRecord[] = Array.isArray(json?.records) ? json.records : [];
      setRecords(extracted.map((r) => ({ ...r, selected: true })));
      setStatusMsg(`Extracted ${extracted.length} record(s). Review & edit before saving.`);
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
        for (const r of selected) {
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
      setQueue([]);
      setRecords([]);
      setStatusMsg(`Saved ${selected.length} ${targetType} record(s) into ${schoolName}.`);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-[#0B1120] p-5 text-white space-y-4 max-h-[90vh] overflow-y-auto">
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
      </div>
    </div>
  );
}
