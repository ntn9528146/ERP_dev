"use client";

import React from "react";
import { UploadedDocMeta, readFileAsDataUrl } from "../lib/schoolOnboardingConfig";

interface Props {
  primaryPhone: string;
  secondaryPhone: string;
  onPrimaryPhoneChange: (val: string) => void;
  onSecondaryPhoneChange: (val: string) => void;
  photo: UploadedDocMeta | null;
  onPhotoChange: (doc: UploadedDocMeta | null) => void;
  documentFile?: UploadedDocMeta | null;
  onDocumentChange?: (doc: UploadedDocMeta | null) => void;
  documentLabel?: string;
  documentAccept?: string;
  showDocument?: boolean;
}

export const OnboardingMediaFields: React.FC<Props> = ({
  primaryPhone,
  secondaryPhone,
  onPrimaryPhoneChange,
  onSecondaryPhoneChange,
  photo,
  onPhotoChange,
  documentFile = null,
  onDocumentChange,
  documentLabel = "Resume / CV (PDF, DOC, DOCX, Image)",
  documentAccept = ".pdf,.doc,.docx,image/*",
  showDocument = true,
}) => {
  const handlePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    cb?: (doc: UploadedDocMeta | null) => void
  ) => {
    const f = e.target.files?.[0];
    if (!f || !cb) return;
    if (f.size > 4 * 1024 * 1024) {
      alert("File size 4MB se kam rakhein.");
      return;
    }
    const meta = await readFileAsDataUrl(f);
    cb(meta);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-300 mb-1">Primary Contact Number *</label>
          <input
            type="tel"
            value={primaryPhone}
            onChange={(e) => onPrimaryPhoneChange(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
            required
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">Secondary Contact Number</label>
          <input
            type="tel"
            value={secondaryPhone}
            onChange={(e) => onSecondaryPhoneChange(e.target.value)}
            placeholder="+91 97XXXXXXXX"
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${showDocument ? "md:grid-cols-2" : ""} gap-3`}>
        <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
          <label className="block text-xs text-slate-300 mb-1">Photo Upload (JPG, PNG, WEBP)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handlePick(e, onPhotoChange)}
            className="block w-full text-xs text-slate-300 file:mr-2 file:rounded file:border-0 file:bg-blue-600 file:px-2.5 file:py-1 file:text-xs file:text-white"
          />
          {photo && (
            <div className="mt-2 flex items-center gap-2">
              <img src={photo.dataUrl} alt={photo.name} className="h-10 w-10 rounded-full object-cover border border-slate-600" />
              <span className="text-[11px] text-emerald-300 truncate">{photo.name}</span>
            </div>
          )}
        </div>

        {showDocument && onDocumentChange && (
          <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
            <label className="block text-xs text-slate-300 mb-1">{documentLabel}</label>
            <input
              type="file"
              accept={documentAccept}
              onChange={(e) => handlePick(e, onDocumentChange)}
              className="block w-full text-xs text-slate-300 file:mr-2 file:rounded file:border-0 file:bg-indigo-600 file:px-2.5 file:py-1 file:text-xs file:text-white"
            />
            {documentFile && (
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-sky-300">
                <span className="truncate">{documentFile.name}</span>
                <a
                  href={documentFile.dataUrl}
                  download={documentFile.name}
                  className="underline text-amber-300 shrink-0"
                >
                  Download
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
