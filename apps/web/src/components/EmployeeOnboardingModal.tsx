"use client";

import React, { useEffect, useState } from "react";
import {
  StaffMemberRecord,
  normalizeRole,
  saveSessionProfile,
  upsertStaffMember,
} from "@/lib/staffDirectory";

interface EmployeeOnboardingModalProps {
  open: boolean;
  onClose: () => void;
  schoolId: string;
  schoolName: string;
  mode: "SELF_TOKEN" | "NEW_EMPLOYEE";
  lockedRole?: string;
  initialRecord?: Partial<StaffMemberRecord> | null;
  onSaved?: (record: StaffMemberRecord) => void;
}

export default function EmployeeOnboardingModal({
  open,
  onClose,
  schoolId,
  schoolName,
  mode,
  lockedRole = "TEACHER",
  initialRecord = null,
  onSaved,
}: EmployeeOnboardingModalProps) {
  const roleLocked = normalizeRole(initialRecord?.role || lockedRole);
  const [tab, setTab] = useState<"ROLE" | "DOCS">("ROLE");
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("Computer Science & AI");
  const [phone, setPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [email, setEmail] = useState("");
  const [workload, setWorkload] = useState("28 Hrs/Wk");
  const [experience, setExperience] = useState("2 Yrs");
  const [status, setStatus] = useState<"Active" | "On Leave">("Active");
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [role, setRole] = useState(roleLocked);
  const [qualification, setQualification] = useState("");
  const [grossSalary, setGrossSalary] = useState("38000");
  const [joiningDate, setJoiningDate] = useState("2026-04-01");
  const [docCount, setDocCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    const r = normalizeRole(initialRecord?.role || lockedRole);
    setTab("ROLE");
    setRole(r);
    setName(
      initialRecord?.name && !initialRecord.name.toLowerCase().includes("pending setup")
        ? initialRecord.name
        : ""
    );
    setDesignation(
      initialRecord?.designation ||
        (r === "PRINCIPAL"
          ? "Principal & Head of Institution"
          : r === "DIRECTOR"
            ? "Director"
            : r === "VICE_PRINCIPAL"
              ? "Vice Principal"
              : "Teacher / Faculty")
    );
    setDepartment(initialRecord?.department || (r === "PRINCIPAL" ? "Administration" : "Computer Science & AI"));
    setPhone(initialRecord?.phone || "");
    setSecondaryPhone("");
    setEmail(initialRecord?.email || "");
    setWorkload(initialRecord?.workload || "28 Hrs/Wk");
    setExperience(initialRecord?.experience || "2 Yrs");
    setStatus(initialRecord?.status === "On Leave" ? "On Leave" : "Active");
    setIsClassTeacher(Boolean(initialRecord?.classesAssigned));
    setQualification(initialRecord?.qualification || "");
    setGrossSalary(String(initialRecord?.grossSalary ?? (r === "PRINCIPAL" ? 85000 : 38000)));
    setJoiningDate(initialRecord?.joiningDate || "2026-04-01");
    setDocCount(0);
    setErrorMsg("");
  }, [open, lockedRole, initialRecord]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Full Name is required.");
      return;
    }
    const finalRole = mode === "SELF_TOKEN" ? roleLocked : normalizeRole(role);
    const empId = initialRecord?.employeeId || `${finalRole.slice(0, 3)}-${Math.floor(100 + Math.random() * 899)}`;

    const record: StaffMemberRecord = {
      id: initialRecord?.id || `${finalRole}-${schoolId}-${empId}`,
      employeeId: empId,
      schoolId,
      name: name.trim(),
      email: email.trim() || "staff@school.edu",
      phone: phone.trim() || "+91 9800000000",
      role: finalRole,
      designation: designation.trim() || finalRole,
      department: department.trim() || "Computer Science & AI",
      qualification: qualification.trim() || "Qualified",
      experience: experience.trim() || "2 Yrs",
      workload: workload.trim() || "28 Hrs/Wk",
      classesAssigned: isClassTeacher ? "Assigned Class Teacher" : "Subject Faculty",
      grossSalary: Math.max(0, Number(grossSalary) || 0),
      joiningDate: joiningDate || "2026-04-01",
      status,
      tokenVerified: mode === "SELF_TOKEN" ? true : Boolean(initialRecord?.tokenVerified),
      createdAt: initialRecord?.createdAt || new Date().toISOString(),
    };

    upsertStaffMember(record);
    if (mode === "SELF_TOKEN") {
      saveSessionProfile(schoolId, record);
    }
    onSaved?.(record);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {mode === "SELF_TOKEN"
                ? `Complete ${roleLocked} Profile in ${schoolName}`
                : `Onboard Staff into ${schoolName}`}
            </h2>
            <p className="text-xs text-slate-400">
              {mode === "SELF_TOKEN"
                ? "Post is locked by your login token."
                : "Add faculty, admin, accounts, or support staff."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            ✕
          </button>
        </div>

        {errorMsg && (
          <div className="rounded border border-rose-700/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="text-slate-300">Full Name *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-slate-300">Designation *</span>
              <input
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Teacher / Faculty"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Department</span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              >
                <option value="Administration">Administration</option>
                <option value="Computer Science & AI">Computer Science & AI</option>
                <option value="Accounts & Finance">Accounts & Finance</option>
                <option value="Academics">Academics</option>
                <option value="Support Staff">Support Staff</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-slate-300">Phone Number *</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9800000000"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Email ID</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@school.edu"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className="text-slate-300">Workload</span>
              <input
                value={workload}
                onChange={(e) => setWorkload(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Experience</span>
              <input
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value === "On Leave" ? "On Leave" : "Active")}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-white"
              >
                <option value="Active">On Duty</option>
                <option value="On Leave">On Leave</option>
              </select>
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTab("ROLE")}
              className={`rounded-lg px-3 py-1.5 font-medium ${
                tab === "ROLE" ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300"
              }`}
            >
              1. Role & Contacts
            </button>
            <button
              type="button"
              onClick={() => setTab("DOCS")}
              className={`rounded-lg px-3 py-1.5 font-medium ${
                tab === "DOCS" ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300"
              }`}
            >
              2. Documents & Photo ({docCount}/4)
            </button>
          </div>

          {tab === "ROLE" ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-slate-200">
                  <input
                    type="checkbox"
                    checked={isClassTeacher}
                    onChange={(e) => setIsClassTeacher(e.target.checked)}
                  />
                  Assign as Class Teacher
                </label>
                <label className="space-y-1 flex-1 min-w-[180px]">
                  <span className="text-slate-400">Secondary Contact Number</span>
                  <input
                    value={secondaryPhone}
                    onChange={(e) => setSecondaryPhone(e.target.value)}
                    placeholder="+91 9XXXXXXXXX"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {mode === "SELF_TOKEN" ? (
                  <input
                    value={roleLocked}
                    readOnly
                    className="rounded-lg border border-cyan-800/70 bg-slate-950 px-2.5 py-1.5 text-cyan-300 cursor-not-allowed"
                  />
                ) : (
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                  >
                    <option value="TEACHER">TEACHER</option>
                    <option value="STAFF">STAFF</option>
                    <option value="ACCOUNTS">ACCOUNTS</option>
                    <option value="FINANCE">FINANCE</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="VICE_PRINCIPAL">VICE_PRINCIPAL</option>
                    <option value="PRINCIPAL">PRINCIPAL</option>
                    <option value="DIRECTOR">DIRECTOR</option>
                  </select>
                )}
                <input
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="Qualification (M.Sc., B.Ed.)"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={grossSalary}
                  onChange={(e) => setGrossSalary(e.target.value)}
                  placeholder="Gross Salary (₹)"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-2">
              <p className="text-slate-300">Attach up to 4 verification documents / photo:</p>
              <input
                type="file"
                multiple
                accept="image/*,.pdf"
                onChange={(e) => setDocCount(Math.min(4, e.target.files?.length || 0))}
                className="w-full text-xs text-slate-300"
              />
              <p className="text-[11px] text-slate-400">
                Selected: {docCount}/4 (Aadhaar, Degree, Photo, Joining Letter)
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-500 px-5 py-2 font-semibold text-slate-950 hover:bg-sky-400"
            >
              {mode === "SELF_TOKEN" ? "Save Profile" : "Add Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
