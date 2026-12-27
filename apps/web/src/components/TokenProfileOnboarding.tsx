"use client";

import React, { useEffect, useState } from "react";
import {
  StaffMemberRecord,
  getRoleFacilities,
  loadSessionProfile,
  normalizeRole,
  saveSessionProfile,
  upsertStaffMember,
} from "@/lib/staffDirectory";

interface TokenProfileOnboardingProps {
  schoolId: string;
  schoolName: string;
  role: string;
  initialName?: string;
  initialEmail?: string;
  onSaved?: (record: StaffMemberRecord) => void;
}

export default function TokenProfileOnboarding({
  schoolId,
  schoolName,
  role,
  initialName = "",
  initialEmail = "",
  onSaved,
}: TokenProfileOnboardingProps) {
  const lockedRole = normalizeRole(role);
  const facilities = getRoleFacilities(lockedRole);
  const isPending = !initialName || initialName.toLowerCase().includes("pending setup");

  const [open, setOpen] = useState(isPending);
  const [employeeId, setEmployeeId] = useState(`${lockedRole.slice(0, 3)}-001`);
  const [name, setName] = useState(isPending ? "" : initialName);
  const [email, setEmail] = useState(initialEmail || "");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState(
    ["DIRECTOR", "MANAGING_DIRECTOR"].includes(String(lockedRole || "").toUpperCase())
      ? "Director & Campus Leadership"
      : lockedRole === "PRINCIPAL"
        ? "Principal & Head of Institution"
        : lockedRole === "DEVELOPER" || lockedRole === "SUPER_ADMIN"
          ? "System Architect"
          : "PGT Faculty"
  );
  const [department, setDepartment] = useState(
    facilities.isAuthority ? "Administration & Academic Leadership" : "Computer Science"
  );
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("5+ Years");
  const [workload, setWorkload] = useState(facilities.isAuthority ? "Campus-Wide" : "24 Periods/wk");
  const [classesAssigned, setClassesAssigned] = useState(
    facilities.isAuthority ? "Nursery – Class XII" : "Classes IX – XII"
  );
  const [grossSalary, setGrossSalary] = useState<string>(lockedRole === "PRINCIPAL" ? "85000" : "38000");
  const [joiningDate, setJoiningDate] = useState("2026-04-01");
  const [status, setStatus] = useState<"Active" | "On Leave">("Active");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const saved = loadSessionProfile(schoolId);
    if (saved) {
      if (saved.employeeId) setEmployeeId(saved.employeeId);
      if (saved.name) setName(saved.name);
      if (saved.email) setEmail(saved.email);
      if (saved.phone) setPhone(saved.phone);
      if (saved.designation) setDesignation(saved.designation);
      if (saved.department) setDepartment(saved.department);
      if (saved.qualification) setQualification(saved.qualification);
      if (saved.experience) setExperience(saved.experience);
      if (saved.workload) setWorkload(saved.workload);
      if (saved.classesAssigned) setClassesAssigned(saved.classesAssigned);
      if (typeof saved.grossSalary === "number") setGrossSalary(String(saved.grossSalary));
      if (saved.joiningDate) setJoiningDate(saved.joiningDate);
      if (saved.status) setStatus(saved.status);
    }
  }, [schoolId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setStatusMsg("Please enter full name to complete token registration.");
      return;
    }

    const record: StaffMemberRecord = {
      id: `${lockedRole}-${schoolId}-${employeeId.trim() || "EMP"}`,
      employeeId: employeeId.trim() || `${lockedRole.slice(0, 3)}-001`,
      schoolId,
      name: name.trim(),
      email: email.trim() || "not-provided@campus.local",
      phone: phone.trim() || "Not provided",
      role: lockedRole,
      designation: designation.trim() || lockedRole,
      department: department.trim() || "General",
      qualification: qualification.trim() || "Qualified",
      experience: experience.trim() || "Verified",
      workload: workload.trim() || "Assigned",
      classesAssigned: classesAssigned.trim() || "Nursery – Class XII",
      grossSalary: Math.max(0, Number(grossSalary) || 0),
      joiningDate: joiningDate || "2026-04-01",
      status,
      tokenVerified: true,
      createdAt: new Date().toISOString(),
    };

    saveSessionProfile(schoolId, record);
    upsertStaffMember(record);
    setOpen(false);
    setStatusMsg(`Verified ${record.name} under token post ${lockedRole} in ${schoolName}.`);
    onSaved?.(record);
  };

  const facilityBadges = [
    facilities.canOnboardStaff ? "Staff Onboarding" : null,
    facilities.canApproveLeaves ? "Leave Approvals" : "Leave Apply (11d)",
    facilities.canViewOrgPayroll ? "Campus Payroll" : "Self Payroll",
    facilities.canOpenCockpit ? "Architect Vault" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="rounded-xl border border-cyan-800/60 bg-slate-950/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-cyan-400">
            Token-Confirmed Post: {lockedRole} • {schoolName}
          </p>
          <h3 className="text-sm font-semibold text-white">
            {name ? `${name} — ${designation}` : `Complete Your ${lockedRole} Registration`}
          </h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {facilityBadges.map((badge) => (
              <span
                key={badge}
                className="rounded bg-slate-900 border border-slate-700 px-2 py-0.5 text-[10px] text-cyan-200"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded border border-cyan-500/60 bg-cyan-950/70 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-900/70"
        >
          {open ? "Close Form" : name ? "Edit My Profile" : "Register My Profile"}
        </button>
      </div>

      {statusMsg && (
        <div className="rounded border border-emerald-700/60 bg-emerald-950/40 px-3 py-1.5 text-xs text-emerald-200">
          {statusMsg}
        </div>
      )}

      {open && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-3 pt-1">
          <input
            type="text"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="Employee ID"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Official Email"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile / Desk Number"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={lockedRole}
            readOnly
            title="Post is confirmed by your login token"
            className="rounded border border-cyan-800/70 bg-slate-950 px-3 py-2 text-xs text-cyan-300 cursor-not-allowed"
          />
          <input
            type="text"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="Designation"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Department"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="Qualification (e.g., M.Sc., B.Ed.)"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="Experience (e.g., 13+ Years)"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={workload}
            onChange={(e) => setWorkload(e.target.value)}
            placeholder="Workload / Periods"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={classesAssigned}
            onChange={(e) => setClassesAssigned(e.target.value)}
            placeholder="Classes Covered (Nursery – Class XII)"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="number"
            min={0}
            value={grossSalary}
            onChange={(e) => setGrossSalary(e.target.value)}
            placeholder="Monthly Gross Salary (₹)"
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <input
            type="date"
            value={joiningDate}
            onChange={(e) => setJoiningDate(e.target.value)}
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value === "On Leave" ? "On Leave" : "Active")}
            className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
          </select>
          <button
            type="submit"
            className="rounded bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Save & Register ({lockedRole})
          </button>
        </form>
      )}
    </div>
  );
}
