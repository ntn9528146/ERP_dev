"use client";

import React from "react";
import { UploadedDocMeta, readFileAsDataUrl } from "../lib/schoolOnboardingConfig";

interface Props {
  primaryPhone: string;
  secondaryPhone: string;
  onPrimaryPhoneChange: (val: string) => void;
  onSecondaryPhoneChange: (val: string) => void;
  studentPhoto: UploadedDocMeta | null;
  onStudentPhotoChange: (doc: UploadedDocMeta | null) => void;
  fatherPhoto: UploadedDocMeta | null;
  onFatherPhotoChange: (doc: UploadedDocMeta | null) => void;
  motherPhoto: UploadedDocMeta | null;
  onMotherPhotoChange: (doc: UploadedDocMeta | null) => void;
}

export const StudentParentsMediaSection: React.FC<Props> = ({
  primaryPhone,
  secondaryPhone,
  onPrimaryPhoneChange,
  onSecondaryPhoneChange,
  studentPhoto,
  onStudentPhotoChange,
  fatherPhoto,
  onFatherPhotoChange,
  motherPhoto,
  onMotherPhotoChange,
}) => {
  const handlePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (doc: UploadedDocMeta | null) => void
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      alert("File size 4MB se kam rakhein.");
      return;
    }
    cb(await readFileAsDataUrl(f));
  };

  const renderPhotoBox = (
    label: string,
    doc: UploadedDocMeta | null,
    cb: (d: UploadedDocMeta | null) => void
  ) => (
    <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
      <label className="block text-xs text-slate-300 mb-1">{label}</label>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => handlePick(e, cb)}
        className="block w-full text-xs text-slate-300 file:mr-2 file:rounded file:border-0 file:bg-blue-600 file:px-2.5 file:py-1 file:text-xs file:text-white"
      />
      {doc && (
        <div className="mt-2 flex items-center gap-2">
          <img src={doc.dataUrl} alt={doc.name} className="h-10 w-10 rounded-full object-cover border border-slate-600" />
          <span className="text-[11px] text-emerald-300 truncate">{doc.name}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3 mt-3">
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {renderPhotoBox("Student Photo (JPG, PNG, WEBP)", studentPhoto, onStudentPhotoChange)}
        {renderPhotoBox("Father Photo (JPG, PNG, WEBP)", fatherPhoto, onFatherPhotoChange)}
        {renderPhotoBox("Mother Photo (JPG, PNG, WEBP)", motherPhoto, onMotherPhotoChange)}
      </div>
    </div>
  );
};
