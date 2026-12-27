"use client";

import React, { useEffect, useState } from "react";
import {
  StaffMemberRecord,
  loadSessionProfile,
  loadStaffRegistry,
  normalizeRole,
  saveSessionProfile,
  upsertStaffMember,
} from "@/lib/staffDirectory";

interface SelfProfileEditorModalProps {
  open: boolean;
  onClose: () => void;
  schoolId: string;
  schoolName: string;
  role: string;
  currentName?: string;
  currentEmail?: string;
  onSaved?: (record: StaffMemberRecord) => void;
}

export default function SelfProfileEditorModal({
  open,
  onClose,
  schoolId,
  schoolName,
  role,
  currentName = "",
  currentEmail = "",
  onSaved,
}: SelfProfileEditorModalProps) {
  const lockedRole = normalizeRole(role);

  // Post-based edit permissions
  const canEditOps = ["DEVELOPER", "SUPER_ADMIN", "DIRECTOR", "PRINCIPAL", "VICE_PRINCIPAL", "ADMIN"].includes(lockedRole);
  const canEditSalary = ["DEVELOPER", "SUPER_ADMIN", "DIRECTOR"].includes(lockedRole);

  const [tab, setTab] = useState<"ROLE" | "DOCS">("ROLE");
  const [recordId, setRecordId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("Administration");
  const [phone, setPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [email, setEmail] = useState("");
  const [workload, setWorkload] = useState("Campus-Wide");
  const [experience, setExperience] = useState("5+ Yrs");
  const [status, setStatus] = useState<"Active" | "On Leave">("Active");
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [qualification, setQualification] = useState("");
  const [grossSalary, setGrossSalary] = useState<number>(lockedRole === "PRINCIPAL" ? 85000 : 38000);
  const [joiningDate, setJoiningDate] = useState("2026-04-01");
  const [docFiles, setDocFiles] = useState<{
    photo?: string;
    resume?: string;
    experienceLetter?: string;
    idProof?: string;
  }>({});

  useEffect(() => {
    if (!open) return;
    const prof = loadSessionProfile(schoolId);
    const roster = loadStaffRegistry(schoolId);
    const match = roster.find(
      (r) =>
        (prof?.id && r.id === prof.id) ||
        (prof?.email && r.email.toLowerCase() === prof.email.toLowerCase()) ||
        (currentEmail && r.email.toLowerCase() === currentEmail.toLowerCase()) ||
        (prof?.name && r.name.toLowerCase() === prof.name.toLowerCase() && r.role === lockedRole)
    );
    const base = { ...match, ...prof };

  /* STRICT_SESSION_ISOLATION_V2 */
  const __sessionEmail = String(currentEmail || "").trim().toLowerCase();
  const __sessionSchool = String(schoolId || "").trim().toLowerCase();
  const __baseEmail = String(base?.email || "").trim().toLowerCase();
  const __baseSchool = String(base?.schoolId || "").trim().toLowerCase();
  const __nameLooksSeeded = /shipras*jain|vidhan|meenakshi/i.test(String(base?.name || match?.name || ""));
  const isProfileEmailMismatch = Boolean(
    __nameLooksSeeded ||
    (__sessionEmail && __baseEmail && __sessionEmail !== __baseEmail) ||
    (__sessionSchool && __baseSchool && __sessionSchool !== __baseSchool)
  );
  const safeBase = isProfileEmailMismatch ? null : base;
  const safeMatch = isProfileEmailMismatch ? undefined : match;
    const cleanName =
      base?.name && !base.name.toLowerCase().includes("pending setup")
        ? base.name
        : currentName && !currentName.toLowerCase().includes("pending setup")
          ? currentName
          : "";

    setTab("ROLE");
    setRecordId(match?.id || base?.id || `${lockedRole}-${schoolId}-SELF`);
    setEmployeeId(match?.employeeId || base?.employeeId || `${lockedRole.slice(0, 3)}-001`);
    setName(isProfileEmailMismatch ? (currentName || "") : (cleanName));
    setDesignation(
      safeBase?.designation ||
        (["DIRECTOR", "MANAGING_DIRECTOR"].includes(String(lockedRole || "").toUpperCase())
          ? "Director & Campus Leadership"
          : lockedRole === "PRINCIPAL"
            ? "Principal & Head of Institution"
            : "Teacher / Faculty")
    );
    setDepartment(safeBase?.department || (lockedRole === "PRINCIPAL" ? "Administration" : "Computer Science & AI"));
    setPhone(safeBase?.phone || "");
    setSecondaryPhone("");
    setEmail(isProfileEmailMismatch ? (currentEmail || "") : (safeBase?.email || currentEmail || ""));
    setWorkload(safeBase?.workload || (lockedRole === "PRINCIPAL" ? "Campus-Wide" : "28 Hrs/Wk"));
    setExperience(safeBase?.experience || "5+ Yrs");
    setStatus(safeBase?.status === "On Leave" ? "On Leave" : "Active");
    setIsClassTeacher(Boolean(base?.classesAssigned));
    setQualification(base?.qualification || "");
    setGrossSalary(
      Number(match?.grossSalary ?? base?.grossSalary ?? (lockedRole === "PRINCIPAL" ? 85000 : 38000))
    );
    setJoiningDate(base?.joiningDate || "2026-04-01");
    setDocFiles({});
  }, [open, schoolId, lockedRole, currentName, currentEmail]);

  if (!open) return null;

  const docCount = Object.values(docFiles).filter(Boolean).length;
  const lockedInputCls =
    "w-full rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-slate-300 cursor-not-allowed";
  const activeInputCls =
    "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record: StaffMemberRecord = {
      id: recordId || `${lockedRole}-${schoolId}-SELF`,
      employeeId: employeeId || `${lockedRole.slice(0, 3)}-001`,
      schoolId,
      name: name.trim() || `${lockedRole} Member`,
      email: email.trim() || "not-provided@campus.local",
      phone: phone.trim() || "Not provided",
      role: lockedRole,
      designation: canEditOps ? designation.trim() || lockedRole : designation,
      department: canEditOps ? department.trim() || "General" : department,
      qualification: qualification.trim() || "Qualified",
      experience: experience.trim() || "Verified",
      workload: canEditOps ? workload.trim() || "Assigned" : workload,
      classesAssigned: isClassTeacher ? "Assigned Class Teacher" : "Subject Faculty",
      grossSalary: canEditSalary ? Math.max(0, Number(grossSalary) || 0) : grossSalary,
      joiningDate: canEditOps ? joiningDate : joiningDate,
      status: canEditOps ? status : status,
      tokenVerified: true,
      createdAt: new Date().toISOString(),
    };

    saveSessionProfile(schoolId, record);
    upsertStaffMember(record);
    onSaved?.(record);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cyan-400">
              Self Profile Update • {schoolName}
            </p>
            <h2 className="text-lg font-semibold">Edit My Profile ({lockedRole})</h2>
            <p className="text-xs text-slate-400">
              Post is token-locked. Salary is {canEditSalary ? "editable" : "locked by management"}.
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

        <form onSubmit={(e) => {
    const el = e.currentTarget as HTMLFormElement;
    const fd = new FormData(el);
    const rawPhone = String(fd.get("phone") || fd.get("mobile") || phone || "");
    const digits = rawPhone.replace(/\D/g, "");
    const p1 = String(fd.get("password") || "");
    const p2 = String(fd.get("retypePassword") || "");
    if (digits.length !== 10) {
      e.preventDefault();
      alert("Phone number must be exactly 10 digits.");
      return;
    }
    if (p1 && p1 !== p2) {
      e.preventDefault();
      alert("Password and Re-type Password must match.");
      return;
    }
    (handleSave)(e);
  }} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="text-slate-300">Full Name *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={activeInputCls}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-slate-300">
                Designation {canEditOps ? "*" : "(Locked)"}
              </span>
              <input
                readOnly={!canEditOps}
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className={canEditOps ? activeInputCls : lockedInputCls}
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">
                Department {canEditOps ? "" : "(Locked)"}
              </span>
              <select className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
            <option value="Administration">Administration</option>
            <option value="Academics">Academics</option>
            <option value="Computer Science & AI">Computer Science & AI</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science (Physics / Chemistry / Biology)">Science (Physics / Chemistry / Biology)</option>
            <option value="English & Languages">English & Languages</option>
            <option value="Social Science & Humanities">Social Science & Humanities</option>
            <option value="Commerce & Economics">Commerce & Economics</option>
            <option value="Accounts & Finance">Accounts & Finance</option>
            <option value="Human Resources (HR)">Human Resources (HR)</option>
            <option value="Admissions & Front Desk">Admissions & Front Desk</option>
            <option value="Examination & CBSE Cell">Examination & CBSE Cell</option>
            <option value="Robotics & IoT Lab">Robotics & IoT Lab</option>
            <option value="Library & Media">Library & Media</option>
            <option value="Sports & Physical Education">Sports & Physical Education</option>
            <option value="Transport & Fleet">Transport & Fleet</option>
            <option value="IT & ERP Support">IT & ERP Support</option>
            <option value="Security & Housekeeping">Security & Housekeeping</option>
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
                className={activeInputCls}
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Email ID</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={activeInputCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className="text-slate-300">Workload {canEditOps ? "" : "(Locked)"}</span>
              <input
                readOnly={!canEditOps}
                value={workload}
                onChange={(e) => setWorkload(e.target.value)}
                className={canEditOps ? activeInputCls : lockedInputCls}
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Experience</span>
              <input
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className={activeInputCls}
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">Status {canEditOps ? "" : "(Locked)"}</span>
              <select
                disabled={!canEditOps}
                value={status}
                onChange={(e) => setStatus(e.target.value === "On Leave" ? "On Leave" : "Active")}
                className={canEditOps ? activeInputCls : lockedInputCls}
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
                    className={activeInputCls}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="text-slate-400">Post (Locked)</span>
                  <input readOnly value={lockedRole} className={lockedInputCls} />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">Qualification</span>
                  <input
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="M.Sc., B.Ed."
                    className={activeInputCls}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">
                    Gross Salary {canEditSalary ? "(₹)" : "(Locked)"}
                  </span>
                  <input
                    type={canEditSalary ? "number" : "text"}
                    readOnly={!canEditSalary}
                    value={
                      canEditSalary
                        ? grossSalary
                        : `₹${Number(grossSalary || 0).toLocaleString("en-IN")}`
                    }
                    onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value) || 0))}
                    className={canEditSalary ? activeInputCls : lockedInputCls}
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-slate-400">
                  Joining Date {canEditOps ? "" : "(Locked)"}
                </span>
                <input
                  type="date"
                  readOnly={!canEditOps}
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className={canEditOps ? activeInputCls : lockedInputCls}
                />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  ["photo", "Teacher Photo (JPG, PNG, WEBP)"],
                  ["resume", "Resume / CV (PDF, DOC, DOCX, Image)"],
                  ["experienceLetter", "Experience Letter (PDF, DOC, DOCX, Image)"],
                  ["idProof", "Document / ID Proof (PDF, DOC, DOCX, Image)"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1.5">
                  <div className="font-medium text-slate-200">{label}</div>
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      setDocFiles((prev) => ({ ...prev, [key]: f?.name || "" }));
                    }}
                    className="w-full text-[11px] text-slate-300"
                  />
                  <div className="text-[11px] text-slate-400">
                    {docFiles[key] ? `Selected: ${docFiles[key]}` : "No file chosen"}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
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
              Save My Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
