"use client";

import React, { useEffect, useRef, useState } from "react";
import { canonicalSchoolKey } from "../lib/tenantKey";

export interface StaffDocItem {
  name: string;
  size: number;
  type: string;
  dataUrl: string;
  source: "file" | "camera";
  capturedAt: string;
}

export interface OnboardingStaffPayload {
  id: string;
  staffCode: string;
  fullName: string;
  designation: string;
  department: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  workload: string;
  experience: string;
  status: string;
  isClassTeacher: boolean;
  classTeacherOf?: string;
  schoolName: string;
  schoolId: string;
  documents: {
    teacherPhoto: StaffDocItem | null;
    resumeCv: StaffDocItem | null;
    experienceLetter: StaffDocItem | null;
    idProof: StaffDocItem | null;
  };
}

const ALL_DEPARTMENTS = [
  "Computer Science & AI",
  "Information Technology",
  "Mathematics & Computing",
  "Science Department",
  "Physics",
  "Chemistry",
  "Biology",
  "English & Languages",
  "Hindi & Sanskrit",
  "Social Science & Humanities",
  "Commerce & Economics",
  "Physical Education & Sports",
  "Fine Arts & Music",
  "Robotics & ATL Lab",
  "Library & Resource Centre",
  "Administration",
  "Accounts & Finance",
  "Admissions & Front Office",
  "Examination & ERP Cell",
  "Transport & Fleet",
  "Support & Sanitation",
  "Security & Housekeeping",
];

const CLASS_OPTIONS = [
  "Nursery - A",
  "LKG - A",
  "UKG - A",
  "Class 1 - A",
  "Class 2 - A",
  "Class 3 - A",
  "Class 4 - A",
  "Class 5 - A",
  "Class 6 - A",
  "Class 7 - A",
  "Class 8 - A",
  "Class 9 - A",
  "Class 10 - A",
  "Class 11 - Science",
  "Class 11 - Commerce",
  "Class 12 - Science",
  "Class 12 - Commerce",
];

interface Props {
  isOpen: boolean;
  schoolName: string;
  onClose: () => void;
  onCreated: (staff: OnboardingStaffPayload) => void;
}

type DocKey = "teacherPhoto" | "resumeCv" | "experienceLetter" | "idProof";

export default function EmployeeOnboardingModal({
  isOpen,
  schoolName,
  onClose,
  onCreated,
}: Props) {
  const [tab, setTab] = useState<"role" | "docs">("role");
  const [fullName, setFullName] = useState("Ramesh Kumar");
  const [designation, setDesignation] = useState("Teacher / Faculty");
  const [department, setDepartment] = useState("Computer Science & AI");
  const [phone, setPhone] = useState("+91 9800000000");
  const [secondaryPhone, setSecondaryPhone] = useState("+91 97XXXXXXXX");
  const [email, setEmail] = useState("staff@school.edu");
  const [workload, setWorkload] = useState("20 Hrs/Wk");
  const [experience, setExperience] = useState("2 Yrs");
  const [status, setStatus] = useState("On Duty");
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [classTeacherOf, setClassTeacherOf] = useState("Class 3 - A");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [docs, setDocs] = useState<Record<DocKey, StaffDocItem | null>>({
    teacherPhoto: null,
    resumeCv: null,
    experienceLetter: null,
    idProof: null,
  });

  // Live webcam modal state for desktop + mobile fallback
  const [cameraTarget, setCameraTarget] = useState<DocKey | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraTarget(null);
  };

  useEffect(() => {
    if (!isOpen) stopCamera();
    return () => stopCamera();
  }, [isOpen]);

  if (!isOpen) return null;

  const schoolKey = canonicalSchoolKey(schoolName);
  const docCount = Object.values(docs).filter(Boolean).length;

  const readFileToDoc = (
    file: File,
    source: "file" | "camera"
  ): Promise<StaffDocItem> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
          dataUrl: String(reader.result || ""),
          source,
          capturedAt: new Date().toISOString(),
        });
      reader.onerror = () => reject(new Error("File read failed"));
      reader.readAsDataURL(file);
    });

  const handleFileChange = async (
    key: DocKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const item = await readFileToDoc(file, "file");
    setDocs((prev) => ({ ...prev, [key]: item }));
  };

  const openCamera = async (key: DocKey) => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      const fallbackInput = document.getElementById(
        `cam-fallback-${key}`
      ) as HTMLInputElement | null;
      fallbackInput?.click();
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: key === "teacherPhoto" ? "user" : "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraTarget(key);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      const fallbackInput = document.getElementById(
        `cam-fallback-${key}`
      ) as HTMLInputElement | null;
      fallbackInput?.click();
    }
  };

  const capturePhoto = () => {
    if (!cameraTarget || !videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setDocs((prev) => ({
      ...prev,
      [cameraTarget]: {
        name: `${cameraTarget}-${Date.now()}.jpg`,
        size: Math.round(dataUrl.length * 0.75),
        type: "image/jpeg",
        dataUrl,
        source: "camera",
        capturedAt: new Date().toISOString(),
      },
    }));
    stopCamera();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg("Full Name and Phone Number are required.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);

    const payload: OnboardingStaffPayload = {
      id: `STF-${Date.now()}`,
      staffCode: `DG-STF-${Math.floor(100 + Math.random() * 900)}`,
      fullName: fullName.trim(),
      designation: designation.trim(),
      department,
      phone: phone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      email: email.trim(),
      workload: workload.trim(),
      experience: experience.trim(),
      status,
      isClassTeacher,
      classTeacherOf: isClassTeacher ? classTeacherOf : undefined,
      schoolName,
      schoolId: schoolKey,
      documents: docs,
    };

    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, tenant: schoolName }),
      });
      let saved = payload;
      if (res.ok) {
        const json = await res.json().catch(() => null);
        if (json?.data?.id) saved = { ...payload, ...json.data, schoolId: schoolKey };
      }

      // Persist per-school mirror so reload never drops newly onboarded staff
      try {
        const storageKey = `devgyan_staff_${schoolKey}`;
        const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
        const nextList = [saved, ...(Array.isArray(existing) ? existing : [])];
        localStorage.setItem(storageKey, JSON.stringify(nextList));
      } catch {}

      onCreated(saved);
      onClose();
    } catch {
      setErrorMsg("Could not sync employee record to server.");
    } finally {
      setSubmitting(false);
    }
  };

  const docSlots: Array<{ key: DocKey; label: string; accept: string }> = [
    {
      key: "teacherPhoto",
      label: "Teacher Photo (JPG, PNG, WEBP)",
      accept: "image/jpeg,image/png,image/webp",
    },
    {
      key: "resumeCv",
      label: "Resume / CV (PDF, DOC, DOCX, Image)",
      accept: ".pdf,.doc,.docx,image/*",
    },
    {
      key: "experienceLetter",
      label: "Experience Letter (PDF, DOC, DOCX, Image)",
      accept: ".pdf,.doc,.docx,image/*",
    },
    {
      key: "idProof",
      label: "Document / ID Proof (PDF, DOC, DOCX, Image)",
      accept: ".pdf,.doc,.docx,image/*",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-[#0B1120] p-6 text-white shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold">Onboard Staff into {schoolName}</h3>
            <p className="text-[11px] font-mono text-cyan-400">Tenant Scope: {schoolKey}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-slate-400 hover:text-white text-lg font-bold"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-slate-300 mb-1">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                {ALL_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Designation *</label>
              <input
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Phone Number *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Email ID</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-slate-300 mb-1">Workload</label>
                <input
                  value={workload}
                  onChange={(e) => setWorkload(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Exp</label>
                <input
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-white"
                >
                  <option>On Duty</option>
                  <option>On Leave</option>
                  <option>Probation</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-2 border-y border-slate-800 py-2">
            <button
              type="button"
              onClick={() => setTab("role")}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                tab === "role" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-300"
              }`}
            >
              1. Role & Contacts
            </button>
            <button
              type="button"
              onClick={() => setTab("docs")}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                tab === "docs" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-300"
              }`}
            >
              2. Documents & Photo ({docCount}/4)
            </button>
          </div>

          {tab === "role" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <label className="flex items-center gap-2 font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={isClassTeacher}
                    onChange={(e) => setIsClassTeacher(e.target.checked)}
                  />
                  Assign as Class Teacher
                </label>
                {isClassTeacher && (
                  <select
                    value={classTeacherOf}
                    onChange={(e) => setClassTeacherOf(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                  >
                    {CLASS_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Secondary Contact Number</label>
                <input
                  value={secondaryPhone}
                  onChange={(e) => setSecondaryPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {docSlots.map((slot) => {
                const current = docs[slot.key];
                return (
                  <div
                    key={slot.key}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2"
                  >
                    <div className="font-semibold text-slate-200">{slot.label}</div>
                    <div className="flex flex-wrap gap-2">
                      <label className="cursor-pointer rounded-lg bg-blue-600 hover:bg-blue-500 px-2.5 py-1.5 text-[11px] font-semibold text-white">
                        Choose File
                        <input
                          type="file"
                          accept={slot.accept}
                          onChange={(e) => void handleFileChange(slot.key, e)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => void openCamera(slot.key)}
                        className="rounded-lg border border-cyan-500/40 bg-cyan-950/70 hover:bg-cyan-900 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200"
                      >
                        Camera
                      </button>
                      <input
                        id={`cam-fallback-${slot.key}`}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => void handleFileChange(slot.key, e)}
                        className="hidden"
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {current ? `${current.name} (${current.source})` : "No file selected"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {cameraTarget && (
            <div className="rounded-xl border border-cyan-500/40 bg-slate-950 p-3 space-y-2">
              <div className="text-[11px] font-semibold text-cyan-300">
                Live Camera Capture — {cameraTarget}
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full max-h-56 rounded-lg bg-black object-cover"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-300"
                >
                  Close Camera
                </button>
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 font-semibold text-white"
                >
                  Capture Photo
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2 font-medium text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 px-4 py-2 font-bold text-slate-950"
            >
              {submitting ? "Saving..." : "Add Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
