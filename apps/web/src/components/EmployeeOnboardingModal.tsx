"use client";

import React, { useEffect, useState } from "react";
import {
  SCHOOL_DESIGNATIONS,
  buildDesignationToken,
  getDesignationSpec,
  normalizeSchoolScope,
} from "@/lib/schoolDesignationRbac";

export interface EmployeeOnboardingPayload {
  fullName: string;
  designation: string;
  role: string;
  authorityTier: string;
  permissions: string[];
  department: string;
  phone: string;
  email: string;
  workload: string;
  experience: string;
  status: "On Duty" | "On Leave" | "Relieved";
  schoolId: string;
  tenantSchool: string;
  secretToken: string;
  allowCredentialSetup: boolean;
  canSelfUpdate: boolean;
}

interface EmployeeOnboardingModalProps {
  open: boolean;
  onClose: () => void;
  schoolId?: string;
  schoolName?: string;
  onSubmit?: (payload: EmployeeOnboardingPayload) => Promise<void> | void;
}

const DEPARTMENTS = [
  "Computer Science & AI",
  "Information Technology (CBSE 402)",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Hindi & Sanskrit",
  "Social Science",
  "Commerce & Accounts",
  "Administration",
  "Library & Labs",
  "Transport & Fleet",
];

export default function EmployeeOnboardingModal({
  open,
  onClose,
  schoolId = "jai-arihant-haldwani",
  schoolName = "Jai Arihant International School, Haldwani",
  onSubmit,
}: EmployeeOnboardingModalProps) {
  const scopedSchoolId = normalizeSchoolScope(schoolId, schoolName);
  const [fullName, setFullName] = useState("");
  const [selectedDesignation, setSelectedDesignation] = useState<string>(
    SCHOOL_DESIGNATIONS[5]?.label || "PGT (Post Graduate Teacher)"
  );
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [workload, setWorkload] = useState("24 Hrs/Wk");
  const [experience, setExperience] = useState("2 Yrs");
  const [status, setStatus] = useState<"On Duty" | "On Leave" | "Relieved">("On Duty");
  const [staffSecretToken, setStaffSecretToken] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const spec = getDesignationSpec(selectedDesignation);

  useEffect(() => {
    if (!open) return;
    const built = buildDesignationToken({
      schoolId: scopedSchoolId,
      schoolName,
      designation: selectedDesignation,
    });
    setStaffSecretToken(built.token);
    setCopied(false);
    setErrorMsg("");
  }, [open, scopedSchoolId, schoolName, selectedDesignation]);

  if (!open) return null;

  const regenerateToken = () => {
    const built = buildDesignationToken({
      schoolId: scopedSchoolId,
      schoolName,
      designation: selectedDesignation,
    });
    setStaffSecretToken(built.token);
    setCopied(true);
    try {
      void navigator.clipboard?.writeText(built.token);
    } catch {}
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg("Full Name aur Phone Number zaroori hain.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const payload: EmployeeOnboardingPayload = {
      fullName: fullName.trim(),
      designation: selectedDesignation,
      role: spec.role,
      authorityTier: spec.tier,
      permissions: spec.permissions,
      department,
      phone: phone.trim(),
      email: email.trim(),
      workload: workload.trim() || "24 Hrs/Wk",
      experience: experience.trim() || "0 Yrs",
      status,
      schoolId: scopedSchoolId,
      tenantSchool: schoolName,
      secretToken: staffSecretToken,
      allowCredentialSetup: true,
      canSelfUpdate: true,
    };

    try {
      if (typeof window !== "undefined") {
        const key = `devgyan_staff_v1_${scopedSchoolId}`;
        const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
        const arr = Array.isArray(existing) ? existing : [];
        arr.unshift({ id: `STF-${Date.now()}`, ...payload, createdAt: new Date().toISOString() });
        window.localStorage.setItem(key, JSON.stringify(arr));
        window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated", { detail: { schoolId: scopedSchoolId } }));
      }
      if (onSubmit) {
        await onSubmit(payload);
      }
      setFullName("");
      setPhone("");
      setEmail("");
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Employee save nahi ho paya.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleFormSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-bold">Onboard Staff into {schoolName}</h2>
            <p className="text-xs text-slate-500">
              School Scope: <span className="font-mono font-semibold">{scopedSchoolId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        {errorMsg ? (
          <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">Designation *</label>
            <select
              value={selectedDesignation}
              onChange={(e) => setSelectedDesignation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              {SCHOOL_DESIGNATIONS.map((d) => (
                <option key={`${d.code}-${d.label}`} value={d.label}>
                  {d.label} ({d.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">Phone Number *</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">Email ID</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@school.edu"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">Workload</label>
            <input
              value={workload}
              onChange={(e) => setWorkload(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">Experience</label>
            <input
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-slate-700">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EmployeeOnboardingPayload["status"])}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              <option value="On Duty">On Duty</option>
              <option value="On Leave">On Leave</option>
              <option value="Relieved">Relieved</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-amber-400/60 bg-amber-50 p-3.5 text-xs text-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">Employee Secret Login Token (School-Locked)</span>
            <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-amber-300">
              {scopedSchoolId} • {spec.tier}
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
              onClick={regenerateToken}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {copied ? "Copied & Rotated" : "Regenerate"}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-600">
            Authority: <span className="font-semibold">{spec.permissions.join(", ")}</span>. Token se
            login block nahi hoga; employee baad mein apna username/password aur profile khud update
            kar sakega.
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Add Employee"}
          </button>
        </div>
      </form>
    </div>
  );
}
