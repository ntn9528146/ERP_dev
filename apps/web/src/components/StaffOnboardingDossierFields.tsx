"use client";

import CameraFileInput from "./CameraFileInput";
import React, { useState } from "react";
import {
  CBSE_SCHOOL_DEPARTMENTS,
  SCHOOL_CLASS_SECTIONS,
  UploadedDocMeta,
  readFileAsDataUrl,
} from "../lib/schoolOnboardingConfig";

interface Props {
  department: string;
  onDepartmentChange: (val: string) => void;
  isClassTeacher: boolean;
  onIsClassTeacherChange: (val: boolean) => void;
  classTeacherOf: string;
  onClassTeacherOfChange: (val: string) => void;
  primaryPhone: string;
  secondaryPhone: string;
  onPrimaryPhoneChange: (val: string) => void;
  onSecondaryPhoneChange: (val: string) => void;
  photo: UploadedDocMeta | null;
  onPhotoChange: (doc: UploadedDocMeta | null) => void;
  resumeDoc: UploadedDocMeta | null;
  onResumeChange: (doc: UploadedDocMeta | null) => void;
  experienceLetterDoc: UploadedDocMeta | null;
  onExperienceLetterChange: (doc: UploadedDocMeta | null) => void;
  identityDoc: UploadedDocMeta | null;
  onIdentityDocChange: (doc: UploadedDocMeta | null) => void;
  hideDuplicateDepartmentAndPrimaryPhone?: boolean;
}

export const StaffOnboardingDossierFields: React.FC<Props> = ({
  department,
  onDepartmentChange,
  isClassTeacher,
  onIsClassTeacherChange,
  classTeacherOf,
  onClassTeacherOfChange,
  primaryPhone,
  secondaryPhone,
  onPrimaryPhoneChange,
  onSecondaryPhoneChange,
  photo,
  onPhotoChange,
  resumeDoc,
  onResumeChange,
  experienceLetterDoc,
  onExperienceLetterChange,
  identityDoc,
  onIdentityDocChange,
  hideDuplicateDepartmentAndPrimaryPhone = true,
}) => {
  const [activeTab, setActiveTab] = useState<"role" | "documents">("role");

  const handlePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (doc: UploadedDocMeta | null) => void
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      alert("File size 5MB se kam rakhein.");
      return;
    }
    cb(await readFileAsDataUrl(f));
  };

  const docCount = [photo, resumeDoc, experienceLetterDoc, identityDoc].filter(Boolean).length;

  const renderDocBox = (
    label: string,
    accept: string,
    doc: UploadedDocMeta | null,
    cb: (d: UploadedDocMeta | null) => void,
    isAvatar = false
  ) => (
    <div className="min-w-0 rounded-xl border border-slate-700/80 bg-slate-900/80 p-3 flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-slate-200 leading-snug">{label}</label>
        {doc && (
          <a
            href={doc.dataUrl}
            download={doc.name}
            className="text-[11px] font-medium text-amber-300 hover:underline shrink-0"
          >
            Download
          </a>
        )}
      </div>

      <input
        type="file"
        accept={accept}
        onChange={(e) => handlePick(e, cb)}
        className="block w-full min-w-0 text-xs text-slate-300 file:mr-2.5 file:rounded-md file:border-0 file:bg-sky-600 hover:file:bg-sky-500 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white cursor-pointer"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-doc-camera-btn="1"
          onClick={() => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.capture = "environment";
            input.onchange = (ev: Event) => {
              const target = ev.target as HTMLInputElement | null;
              const file = target?.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                cb({
                  name: file.name || `camera-${Date.now()}.jpg`,
                  type: file.type || "image/jpeg",
                  size: file.size || 0,
                  dataUrl: String(reader.result || ""),
                });
              };
              reader.readAsDataURL(file);
            };
            input.click();
          }}
          className="rounded-lg border border-cyan-500/40 bg-cyan-950/80 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-900"
        >
          Camera
        </button>
      </div>

      {doc ? (
        <div className="flex items-center gap-2 rounded-lg bg-slate-950/70 px-2.5 py-1.5 border border-slate-800">
          {isAvatar && doc.type.startsWith("image/") && (
            <img
              src={doc.dataUrl}
              alt={doc.name}
              className="h-8 w-8 rounded-full object-cover border border-slate-600 shrink-0"
            />
          )}
          <span className="text-[11px] text-emerald-300 truncate">{doc.name}</span>
        </div>
      ) : (
        <span className="text-[11px] text-slate-500">No file selected</span>
      )}
    </div>
  );

  return (
    <div className="w-full space-y-3 pt-3 border-t border-slate-800">
      <div className="inline-flex rounded-xl border border-slate-700/80 bg-slate-950/80 p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("role")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
            activeTab === "role"
              ? "bg-sky-600 text-white shadow"
              : "text-slate-300 hover:text-white hover:bg-slate-800/70"
          }`}
        >
          1. Role & Contacts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("documents")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
            activeTab === "documents"
              ? "bg-sky-600 text-white shadow"
              : "text-slate-300 hover:text-white hover:bg-slate-800/70"
          }`}
        >
          2. Documents & Photo ({docCount}/4)
        </button>
      </div>

      {activeTab === "role" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {!hideDuplicateDepartmentAndPrimaryPhone && (
            <div className="min-w-0">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Department *</label>
              <select
                value={department ?? ""}
                onChange={(e) => onDepartmentChange(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
              >
                {CBSE_SCHOOL_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="min-w-0 rounded-xl border border-slate-700/80 bg-slate-900/60 p-3 space-y-2.5">
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-100 cursor-pointer">
              <input
                type="checkbox"
                checked={isClassTeacher}
                onChange={(e) => onIsClassTeacherChange(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 accent-sky-500"
              />
              <span>Assign as Class Teacher</span>
            </label>
            {isClassTeacher && (
              <div className="space-y-1">
                <span className="block text-[11px] text-slate-400">Assigned Class Teacher Of</span>
                <select
                  value={classTeacherOf ?? ""}
                  onChange={(e) => onClassTeacherOfChange(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  {SCHOOL_CLASS_SECTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Secondary Contact Number
            </label>
            <input
              type="tel"
              value={secondaryPhone ?? ""}
              onChange={(e) => onSecondaryPhoneChange(e.target.value)}
              placeholder="+91 97XXXXXXXX"
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
            />
            {!hideDuplicateDepartmentAndPrimaryPhone && (
              <input
                type="tel"
                value={primaryPhone ?? ""}
                onChange={(e) => onPrimaryPhoneChange(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-2 w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[42vh] overflow-y-auto pr-1">
          {renderDocBox("Teacher Photo (JPG, PNG, WEBP)", "image/*", photo, onPhotoChange, true)}
          {renderDocBox("Resume / CV (PDF, DOC, DOCX, Image)", ".pdf,.doc,.docx,image/*", resumeDoc, onResumeChange)}
          {renderDocBox("Experience Letter (PDF, DOC, DOCX, Image)", ".pdf,.doc,.docx,image/*", experienceLetterDoc, onExperienceLetterChange)}
          {renderDocBox("Document / ID Proof (PDF, DOC, DOCX, Image)", ".pdf,.doc,.docx,image/*", identityDoc, onIdentityDocChange)}
        </div>
      )}
    </div>
  );
};
