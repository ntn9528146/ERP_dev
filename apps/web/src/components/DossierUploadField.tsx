"use client";
import React from "react";

export interface UploadedDocItem {
  label: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  sizeKb: number;
}

interface Props {
  label: string;
  hint?: string;
  accept?: string;
  value?: UploadedDocItem | null;
  onChange: (item: UploadedDocItem | null) => void;
}

export default function DossierUploadField({
  label,
  hint = "JPG, PNG or PDF",
  accept = "image/*,application/pdf",
  value,
  onChange,
}: Props) {
  const inputId = React.useId();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        label,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        dataUrl: String(reader.result || ""),
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-200">{label}</div>
          <div className="text-[11px] text-slate-400">{hint}</div>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor={inputId}
            className="cursor-pointer rounded-lg bg-cyan-500/15 border border-cyan-400/40 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25"
          >
            {value ? "Replace" : "Upload"}
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="rounded-lg border border-rose-500/40 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      <input id={inputId} type="file" accept={accept} onChange={handleFile} className="hidden" />
      {value && (
        <div className="flex items-center gap-3 rounded-lg bg-slate-950/80 border border-slate-800 p-2">
          {value.mimeType.startsWith("image/") ? (
            <img src={value.dataUrl} alt={value.label} className="h-12 w-12 rounded-md object-cover border border-slate-700" />
          ) : (
            <div className="h-12 w-12 rounded-md bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-[10px] font-bold text-amber-300">
              PDF
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-white">{value.fileName}</div>
            <div className="text-[11px] text-slate-400">{value.sizeKb} KB • Attached</div>
          </div>
        </div>
      )}
    </div>
  );
}
