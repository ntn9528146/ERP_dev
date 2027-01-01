"use client";
// DG_MODAL_DESIGNATION_TOKEN_V116
import { SCHOOL_DESIGNATIONS, buildDesignationToken, getDesignationSpec, normalizeSchoolScope } from "../lib/schoolDesignationRbac";
// DG_STAFF_SECRET_TOKEN_V112
import { generateSchoolStaffToken, normalizeSchoolId, staffStoreKey } from "../lib/staffToken";
"use client";

import React, { useState } from "react";
import CameraFileInput from "./CameraFileInput";
import { FULL_SCHOOL_DEPARTMENTS, canonicalSchoolKey } from "../lib/schoolDirectorySync";

type DocKey = "teacherPhoto" | "resumeCv" | "experienceLetter" | "idProof";

interface Props {
  isOpen: boolean;
  schoolName: string;
  onClose: () => void;
  onCreated: (staff: any) => void;
}

export default function EmployeeOnboardingModal({
  const [selectedDesignation, setSelectedDesignation] = React.useState(SCHOOL_DESIGNATIONS[5].label);
  const [staffSecretToken, setStaffSecretToken] = React.useState("");
  const [tokenCopied, setTokenCopied] = React.useState(false);

  // DG_MODAL_TOKEN_SYNC_V116
  React.useEffect(() => {
    const sid = normalizeSchoolScope((typeof schoolId !== "undefined" ? schoolId : "jai-arihant-haldwani"), (typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani"));
    const built = buildDesignationToken({
      schoolId: sid,
      schoolName: typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani",
      designation: selectedDesignation,
    });
    setStaffSecretToken((prev) => prev || built.token);
  }, [selectedDesignation]);
 isOpen, schoolName, onClose, onCreated }: Props) {
  const [tab, setTab] = useState<"role" | "docs">("role");
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("Teacher / Faculty");
  const [department, setDepartment] = useState<string>(FULL_SCHOOL_DEPARTMENTS[0]);
  const [phone, setPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [email, setEmail] = useState("");
  const [workload, setWorkload] = useState("20 Hrs/Wk");
  const [experience, setExperience] = useState("2 Yrs");
  const [status, setStatus] = useState("On Duty");
  const [grossSalary, setGrossSalary] = useState("35000");
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [classTeacherOf, setClassTeacherOf] = useState("Class 1 - A");
  const [saving, setSaving] = useState(false);
  const [docs, setDocs] = useState<Record<DocKey, { name: string; dataUrl: string; source: "file" | "camera" } | null>>({
    teacherPhoto: null,
    resumeCv: null,
    experienceLetter: null,
    idProof: null,
  });

  if (!isOpen) return null;

  const schoolId = canonicalSchoolKey(schoolName);
  const docCount = Object.values(docs).filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setSaving(true);
    const payload = {
      id: `STF-${Date.now()}`,
      staffCode: `DG-STF-${Math.floor(100 + Math.random() * 900)}`,
      fullName: fullName.trim(),
      name: fullName.trim(),
      designation: designation.trim(),
      department,
      dept: department,
      phone: phone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      email: email.trim(),
      workload: workload.trim(),
      experience: experience.trim(),
      exp: experience.trim(),
      status,
      grossSalary: Number(grossSalary) || 0,
      deductions: 0,
      payrollStatus: "Draft",
      isClassTeacher,
      classTeacherOf: isClassTeacher ? classTeacherOf : undefined,
      schoolName,
      tenantSchool: schoolName,
      schoolId,
      documents: docs,
    };
    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      const saved = json?.data || payload;
      try {
        const key = `devgyan_staff_${schoolId}`;
        const prev = JSON.parse(localStorage.getItem(key) || "[]");
        const next = [saved, ...(Array.isArray(prev) ? prev.filter((x: any) => x.id !== saved.id) : [])];
        (() => { try { const k = staffStoreKey(schoolId, schoolName); const cur = JSON.parse(localStorage.getItem(k) || "[]"); if (Array.isArray(cur)) { cur.unshift({ secretToken: staffSecretToken, schoolId: normalizeSchoolId(schoolId, schoolName), canSelfUpdate: true, updatedAt: Date.now() }); localStorage.setItem(k, JSON.stringify(cur)); } } catch {} })();
      localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent("devgyan:staff-updated", { detail: { schoolId } }));
      } catch {}
      onCreated(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const slots: Array<{ key: DocKey; label: string; accept: string }> = [
    { key: "teacherPhoto", label: "Teacher Photo (JPG, PNG, WEBP)", accept: "image/*" },
    { key: "resumeCv", label: "Resume / CV (PDF, DOC, DOCX, Image)", accept: ".pdf,.doc,.docx,image/*" },
    { key: "experienceLetter", label: "Experience Letter (PDF, DOC, DOCX, Image)", accept: ".pdf,.doc,.docx,image/*" },
    { key: "idProof", label: "Document / ID Proof (PDF, DOC, DOCX, Image)", accept: ".pdf,.doc,.docx,image/*" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-[#0B1120] p-6 text-white max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold">Onboard Staff into {schoolName}</h3>
            <p className="text-[11px] font-mono text-cyan-400">Tenant: {schoolId}</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white text-lg font-bold">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-slate-300 mb-1">Full Name *</label>
              <input required placeholder="e.g. Ramesh Kumar" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Department</label>
              <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {FULL_SCHOOL_DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Designation *</label>
              <select
    value={selectedDesignation}
    onChange={(e) => {
      const nextDes = e.target.value;
      setSelectedDesignation(nextDes);
      const built = buildDesignationToken({
        schoolId: normalizeSchoolScope((typeof schoolId !== "undefined" ? schoolId : "jai-arihant-haldwani"), (typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani")),
        schoolName: typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani",
        designation: nextDes,
      });
      setStaffSecretToken(built.token);
    }}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
  >
    {SCHOOL_DESIGNATIONS.map((d) => (
      <option key={d.code + "-" + d.label} value={d.label}>
        {d.label} ({d.role})
      </option>
    ))}
  </select>
<input required value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Phone Number *</label>
              <input required placeholder="+91 9800000000" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Email ID</label>
              <input placeholder="staff@school.edu" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Initial Gross Salary (₹)</label>
              <input type="number" min="0" value={grossSalary} onChange={(e) => setGrossSalary(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
            </div>
          </div>

          <div className="flex gap-2 border-y border-slate-800 py-2">
            <button type="button" onClick={() => setTab("role")} className={`rounded-lg px-3 py-1.5 font-semibold ${tab === "role" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-300"}`}>1. Role & Contacts</button>
            <button type="button" onClick={() => setTab("docs")} className={`rounded-lg px-3 py-1.5 font-semibold ${tab === "docs" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-300"}`}>2. Documents & Photo ({docCount}/4)</button>
          </div>

          {tab === "role" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-slate-300 mb-1">Workload</label>
                <input value={workload} onChange={(e) => setWorkload(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Experience</label>
                <input value={experience} onChange={(e) => setExperience(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Secondary Contact</label>
                <input value={secondaryPhone} onChange={(e) => setSecondaryPhone(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <div className="sm:col-span-3 flex items-center gap-3">
                <label className="flex items-center gap-2 text-slate-200">
                  <input type="checkbox" checked={isClassTeacher} onChange={(e) => setIsClassTeacher(e.target.checked)} />
                  Assign as Class Teacher
                </label>
                {isClassTeacher && (
                  <input value={classTeacherOf} onChange={(e) => setClassTeacherOf(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white" />
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {slots.map((slot) => (
                <CameraFileInput
                  key={slot.key}
                  label={slot.label}
                  accept={slot.accept}
                  valueName={docs[slot.key]?.name}
                  onSelect={(item) => setDocs((prev) => ({ ...prev, [slot.key]: item }))}
                />
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 px-4 py-2 text-slate-300">Cancel</button>
            
  {/* DG_MODAL_TOKEN_BOX_V116 */}
  <div className="my-3 rounded-xl border border-amber-500/40 bg-amber-50/80 p-3 text-xs text-slate-900">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-semibold">Employee Secret Login Token (School-Scoped)</span>
      <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-amber-300">
        {normalizeSchoolScope((typeof schoolId !== "undefined" ? schoolId : "jai-arihant-haldwani"), (typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani"))} • {getDesignationSpec(selectedDesignation).tier}
      </span>
    </div>
    <div className="mt-2 flex items-center gap-2">
      <input
        type="text"
        readOnly
        value={staffSecretToken}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-900"
      />
      <button
        type="button"
        onClick={() => {
          const built = buildDesignationToken({
            schoolId: normalizeSchoolScope((typeof schoolId !== "undefined" ? schoolId : "jai-arihant-haldwani"), (typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani")),
            schoolName: typeof schoolName !== "undefined" ? schoolName : "Jai Arihant International School, Haldwani",
            designation: selectedDesignation,
          });
          setStaffSecretToken(built.token);
          setTokenCopied(true);
          try { navigator.clipboard?.writeText(built.token); } catch {}
        }}
        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
      >
        {tokenCopied ? "Copied & Rotated" : "Regenerate"}
      </button>
    </div>
    <p className="mt-1 text-[11px] text-slate-600">
      Authority: {getDesignationSpec(selectedDesignation).permissions.join(", ")} — Login ke baad employee apna username/password & profile khud update kar sakega.
    </p>
  </div>

<button type="submit" disabled={saving} className="rounded-lg bg-cyan-500 px-4 py-2 font-bold text-slate-950">{saving ? "Saving..." : "Add Employee"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
