"use client";
import { canEditEmployeeField, LOCKED_EMPLOYEE_FIELDS } from "../../lib/staffFieldAccess";
// DG_WIRE_EMPLOYEE_MODAL_V118
import EmployeeOnboardingModal from "@/components/EmployeeOnboardingModal";
// DG_DESIGNATION_RBAC_V115
import { SCHOOL_DESIGNATIONS, buildDesignationToken, getDesignationSpec, normalizeSchoolScope } from "../../lib/schoolDesignationRbac";

import { generateSchoolStaffToken, normalizeSchoolId, staffStoreKey } from "../../lib/staffToken";
// DG_STAFF_SECRET_TOKEN_V113

import { issueMandatoryStaffToken, lookupInviteTokenForPrefill, readInviteTokens } from "../../lib/staffInviteTokens";
import { canonicalSchoolKey } from "../../lib/schoolDirectorySync";
import BulkAiIntakeModal from "../../components/BulkAiIntakeModal";
import { FULL_SCHOOL_DEPARTMENTS, readUnifiedStaff, syncStaffWithApi, upsertUnifiedStaff } from "../../lib/schoolDirectorySync";
import CameraFileInput from "../../components/CameraFileInput";
function detectStaffWorkspaceMode(): "FACULTY" | "ADMIN" {
  if (typeof window === "undefined") return "ADMIN";
  try {
    const keys = [
      "devgyan_session",
      "erp_user",
      "devgyan_user",
      "devgyan_auth_user",
      "devgyan_active_user",
      "devgyan_role",
    ];
    const blobs = keys
      .map((k) => window.localStorage.getItem(k) || window.sessionStorage.getItem(k) || "")
      .join(" ");
    const headerText = document.querySelector("header")?.textContent || "";
    const combined = (blobs + " " + headerText).toLowerCase();

    if (/director|managing director|principal|vice principal|admin|architect|developer/i.test(combined)) {
      return "ADMIN";
    }
    if (/pgt|tgt|prt|faculty|teacher/i.test(combined)) {
      return "FACULTY";
    }
  } catch {}
  return "ADMIN";
}

import TeacherProfileWorkspace from "../../components/TeacherProfileWorkspace";
import AttendanceRegisterPanel from "@/components/AttendanceRegisterPanel";
import PrincipalAuthorityConsole from "@/components/PrincipalAuthorityConsole";
import PrincipalEmployeeHrDesk from "@/components/PrincipalEmployeeHrDesk";
import CampusStaffLedger from "@/components/CampusStaffLedger";
import TokenProfileOnboarding from "@/components/TokenProfileOnboarding";
import PrincipalAuthorityDesk from "@/components/PrincipalAuthorityDesk";
import ClassesOverview from "@/components/ClassesOverview";
import LeavePanel from "@/components/LeavePanel";
import React, { useState } from 'react';
import { StaffOnboardingDossierFields } from "../../components/StaffOnboardingDossierFields";
import { CBSE_SCHOOL_DEPARTMENTS, SCHOOL_CLASS_SECTIONS, UploadedDocMeta } from "../../lib/schoolOnboardingConfig";
import { useTenant } from '../../context/TenantContext';
import ConfidentialGuard from '../../components/ConfidentialGuard';

interface StaffMember {
  id: string;
  name: string;
  designation: string;
  dept: string;
  email: string;
  phone: string;
  workload: string;
  exp: string;
  status: 'On Duty' | 'On Leave' | 'Relieved';
  schoolId: string;
}


function FacultyWorkspaceScreen() {
  const [showBulkAiIntake, setShowBulkAiIntake] = React.useState(false);
  const { activeSchool, currentUser } = useTenant();
  const [campus, setCampus] = React.useState(activeSchool?.name || "Active School");
  const [userName, setUserName] = React.useState(currentUser?.name || "Faculty Member");
  const [designation, setDesignation] = React.useState(currentUser?.designation || currentUser?.role || "TEACHER");
  const [department, setDepartment] = React.useState("Science");
  const [email, setEmail] = React.useState(currentUser?.email || "");

  React.useEffect(() => {
    setCampus(activeSchool?.name || "Active School");
    setUserName(currentUser?.name || "");
    setDesignation(currentUser?.designation || currentUser?.role || "");
    setEmail(currentUser?.email || "");
  }, [currentUser?.id, currentUser?.name, currentUser?.email, currentUser?.role, currentUser?.designation, activeSchool?.id, activeSchool?.name]);

  React.useEffect(() => {
    try {
      const headerText = document.querySelector("header")?.textContent || "";
      const selectEl = document.querySelector("header select") as HTMLSelectElement | null;
      if (selectEl?.selectedOptions?.[0]?.textContent?.trim()) {
        setCampus(selectEl.selectedOptions[0].textContent.trim());
      }
      const match = headerText.match(/([A-Za-z ]+)\s*\((PGT[^)]*|TGT[^)]*|Faculty[^)]*|Teacher[^)]*)\)/i);
      if (match) {
        setUserName(match[1].trim());
        setDesignation(match[2].trim());
        const deptMatch = match[2].match(/(Science|Mathematics|Computer Science|English|Hindi|Commerce|Social Science)/i);
        if (deptMatch) setDepartment(deptMatch[1]);
      }
      const raw =
        window.localStorage.getItem("devgyan_session") ||
        window.localStorage.getItem("devgyan_user") ||
        window.localStorage.getItem("erp_user") ||
        "";
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.name) setUserName(String(parsed.name));
        if (parsed?.designation || parsed?.role) setDesignation(String(parsed.designation || parsed.role));
        if (parsed?.department) setDepartment(String(parsed.department));
        if (parsed?.email) setEmail(String(parsed.email));
        if (parsed?.campusName || parsed?.tenantName) setCampus(String(parsed.campusName || parsed.tenantName));
      }
    } catch {}
  }, []);

  
  const [editingProfile, setEditingProfile] = React.useState(false);
  const [phone, setPhone] = React.useState("+91 98765 22010");
  const [workload, setWorkload] = React.useState("24 Periods / Week");
  const [experience, setExperience] = React.useState("8 Yrs");
  const [profileSaved, setProfileSaved] = React.useState("");

  const [profileTab, setProfileTab] = React.useState<"DETAILS" | "DOCS">("DETAILS");
  const [qualification, setQualification] = React.useState("M.Sc., B.Ed.");
  const [joiningDate, setJoiningDate] = React.useState("2024-04-01");
  const [address, setAddress] = React.useState("");
  const [emergencyContact, setEmergencyContact] = React.useState("");
  const [photoName, setPhotoName] = React.useState("");
  const [resumeName, setResumeName] = React.useState("");
  const [idProofName, setIdProofName] = React.useState("");
  const [degreeName, setDegreeName] = React.useState("");
  const [experienceLetterName, setExperienceLetterName] = React.useState("");
  const [photoData, setPhotoData] = React.useState("");

  const DEPARTMENTS = [
    "Pre-Primary & Foundational (Nursery - UKG)",
    "Primary Wing (Classes I - V)",
    "Middle Wing (Classes VI - VIII)",
    "Secondary & Senior Secondary (Classes IX - XII)",
    "Administration",
    "Academic Coordination & Examination Cell",
    "Computer Science & AI",
    "Information Technology (CBSE 402)",
    "Mathematics & Computing",
    "Science Department",
    "Physics Lab",
    "Chemistry Lab",
    "Biology & Biotech Lab",
    "Robotics & IoT Lab",
    "English & Foreign Languages",
    "Hindi & Sanskrit",
    "Social Science & Humanities",
    "Commerce & Economics",
    "Physical Education & Sports",
    "Yoga & Wellness",
    "Fine Arts, Music & Performing Arts",
    "Library & Information Center",
    "Admissions & Counselling",
    "Accounts & Finance",
    "HR & Payroll",
    "Transport & Fleet Operations",
    "IT Infrastructure & ERP Support",
    "Security & Campus Safety",
    "Hostel & Mess Operations",
    "Housekeeping & Sanitation",
    "Support & Sanitation",
  ];

  const handleDocPick = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string) => void,
    isPhoto = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(file.name);
    if (isPhoto) {
      const reader = new FileReader();
      reader.onload = () => setPhotoData(String(reader.result || ""));
      reader.readAsDataURL(file);
    }
  };


  React.useEffect(() => {
    try {
      const raw =
        window.localStorage.getItem("devgyan_faculty_profile_v1") ||
        window.localStorage.getItem("devgyan_session") ||
        "";
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.name) setUserName(String(parsed.name));
        if (parsed?.designation) setDesignation(String(parsed.designation));
        if (parsed?.department) setDepartment(String(parsed.department));
        if (parsed?.email) setEmail(String(parsed.email));
        if (parsed?.phone) setPhone(String(parsed.phone));
        if (parsed?.workload) setWorkload(String(parsed.workload));
        if (parsed?.experience) setExperience(String(parsed.experience));
        if (parsed?.qualification) setQualification(String(parsed.qualification));
        if (parsed?.joiningDate) setJoiningDate(String(parsed.joiningDate));
        if (parsed?.address) setAddress(String(parsed.address));
        if (parsed?.emergencyContact) setEmergencyContact(String(parsed.emergencyContact));
        if (parsed?.photoName) setPhotoName(String(parsed.photoName));
        if (parsed?.resumeName) setResumeName(String(parsed.resumeName));
        if (parsed?.idProofName) setIdProofName(String(parsed.idProofName));
        if (parsed?.degreeName) setDegreeName(String(parsed.degreeName));
        if (parsed?.experienceLetterName) setExperienceLetterName(String(parsed.experienceLetterName));
        if (parsed?.photoData) setPhotoData(String(parsed.photoData));
      }
    } catch {}
  }, []);

  const saveSelfProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: userName.trim(),
      designation: designation.trim(),
      department: department.trim(),
      email: email.trim(),
      phone: phone.trim(),
      workload: workload.trim(),
      experience: experience.trim(),
      qualification: qualification.trim(),
      joiningDate,
      address: address.trim(),
      emergencyContact: emergencyContact.trim(),
      photoName,
      resumeName,
      idProofName,
      degreeName,
      photoData,
      campus,
    };
    try {
      try {
        const k = staffStoreKey(activeSchool?.id, activeSchool?.name);
        const cur = JSON.parse(localStorage.getItem(k) || "[]");
        if (Array.isArray(cur)) {
          cur.unshift({
            ...payload,
            schoolId: normalizeSchoolId(activeSchool?.id, activeSchool?.name),
            canSelfUpdate: true,
            updatedAt: Date.now(),
          });
          localStorage.setItem(k, JSON.stringify(cur));
        }
      } catch {}
      localStorage.setItem("devgyan_faculty_profile_v1", JSON.stringify(payload));
      const existingSession = JSON.parse(window.localStorage.getItem("devgyan_session") || "{}");
      window.localStorage.setItem(
        "devgyan_session",
        JSON.stringify({ ...existingSession, ...payload })
      );
    } catch {}
    setProfileSaved("Profile updated.");
    setEditingProfile(false);
  };

  const initials = userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || (currentUser?.role || "ST").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-[#040914] text-slate-100 px-4 py-6 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-[#071122] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-xl font-bold text-sky-300">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-sky-950 border border-sky-500/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                  Faculty Workspace
                </span>
                <span className="rounded bg-emerald-950 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  • On Duty
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-white">{userName}</h1>
              <p className="text-xs text-slate-400">
                {designation} • {department} • <span className="text-sky-400">{campus}</span>
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/cbse-studio"
              className="rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950"
            >
              + Generate Paper
            </a>
            <a
              href="/student-management"
              className="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100"
            >
              Student Roster
            </a>
            <button type="button" onClick={() => setShowBulkAiIntake(true)} className="rounded-lg border border-indigo-500/40 bg-indigo-950/70 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-900">Bulk AI Intake (Camera/Files)</button>
<button
              type="button"
              onClick={() => { setProfileSaved(""); setEditingProfile(true); }}
              className="rounded-lg border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 px-4 py-2 text-xs font-semibold text-amber-200"
            >
              Edit My Profile</button>
            <button type="button" onClick={() => document.getElementById("staff-attendance-register")?.scrollIntoView({ behavior: "smooth" })} className="rounded-lg border border-cyan-700 bg-cyan-950/60 px-3 py-1.5 text-xs font-semibold text-cyan-300">Attendance Tab
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-800 bg-[#071122] p-4">
            <div className="text-[11px] text-slate-400">Assigned Department</div>
            <div className="mt-1 text-lg font-bold text-white">{department}</div>
            <div className="text-[11px] text-slate-500">Academic Wing</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#071122] p-4">
            <div className="text-[11px] text-slate-400">Access Level</div>
            <div className="mt-1 text-lg font-bold text-white">Faculty (RBAC)</div>
            <div className="text-[11px] text-slate-500">Vault Protected</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#071122] p-4">
            <div className="text-[11px] text-slate-400">Academic Session</div>
            <div className="mt-1 text-lg font-bold text-white">2026–27</div>
            <div className="text-[11px] text-slate-500">{campus}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#071122] p-4">
            <div className="text-[11px] text-slate-400">Workspace Status</div>
            <div className="mt-1 text-lg font-bold text-emerald-400">Active</div>
            <div className="text-[11px] text-slate-500">Verified Institutional ID</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#071122] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-white">Academic Modules</h2>
              <span className="text-[11px] text-slate-400">Authorized Teacher Tools</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <a href="/cbse-studio" className="rounded-xl border border-slate-800 bg-[#040b17] hover:border-sky-500/50 p-4 block">
                <div className="text-sm font-semibold text-white">CBSE Paper Generator</div>
                <p className="mt-1 text-xs text-slate-400">Create syllabus-aligned question papers & PDF blueprints.</p>
              </a>
              <a href="/student-management" className="rounded-xl border border-slate-800 bg-[#040b17] hover:border-sky-500/50 p-4 block">
                <div className="text-sm font-semibold text-white">Student Management</div>
                <p className="mt-1 text-xs text-slate-400">View assigned classes, student dossiers & parent contacts.</p>
              </a>
              <a href="/exam-controller" className="rounded-xl border border-slate-800 bg-[#040b17] hover:border-sky-500/50 p-4 block">
                <div className="text-sm font-semibold text-white">Exam Controller</div>
                <p className="mt-1 text-xs text-slate-400">Access schedules, marks entry & assessment workflows.</p>
              </a>
              <a href="/blueprint-studio" className="rounded-xl border border-slate-800 bg-[#040b17] hover:border-sky-500/50 p-4 block">
                <div className="text-sm font-semibold text-white">Blueprint Studio</div>
                <p className="mt-1 text-xs text-slate-400">Design structured unit-wise marks distribution templates.</p>
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-[#071122] p-5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                Principal & Academic Head
              </div>
              <div className="mt-1 text-base font-bold text-white">Campus Head</div>
              <div className="text-xs text-slate-400 mt-1">{(activeSchool as any)?.principalEmail || "Principal desk"}</div>
              <div className="text-xs text-slate-500"></div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#071122] p-5">
              <div className="text-sm font-semibold text-white">Account Security</div>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Admin vault, token generation, aur school-wide credential controls sirf System Architect aur Principal ke liye restricted hain.
              </p>
            </div>
          </div>
        </div>
        {profileSaved ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/60 px-4 py-2.5 text-xs text-emerald-300">
            {profileSaved}
          </div>
        ) : null}
        {editingProfile ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onClick={() => setEditingProfile(false)}
          >
            <form
              onSubmit={saveSelfProfile}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#071122] p-6 space-y-4 text-slate-100 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white">Edit My Profile: {userName || "Assigned Staff"} • {String(activeSchool?.id || "jai-arihant-haldwani")}</h2>
                  <p className="text-xs text-slate-400">Update all registration details, department & documents</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Close
                </button>
              </div>

              <div className="flex gap-2 border-b border-slate-800 pb-3 text-xs">
                <button
                  type="button"
                  onClick={() => setProfileTab("DETAILS")}
                  className={
                    profileTab === "DETAILS"
                      ? "rounded-lg bg-sky-600 px-3 py-1.5 font-semibold text-white"
                      : "rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300 hover:bg-slate-800"
                  }
                >
                  1. Role & Contacts
                </button>
                <button
                  type="button"
                  onClick={() => setProfileTab("DOCS")}
                  className={
                    profileTab === "DOCS"
                      ? "rounded-lg bg-sky-600 px-3 py-1.5 font-semibold text-white"
                      : "rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300 hover:bg-slate-800"
                  }
                >
                  2. Documents & Photo ({[photoName, resumeName, idProofName, degreeName].filter(Boolean).length}/4)
                </button>
              </div>

              {profileTab === "DETAILS" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {/* DG_POST_SCOPED_EDIT_V183 */}
                  <div className="sm:col-span-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400">School Scope: </span>
                      <span className="font-semibold text-sky-300">{campus}</span>
                      <span className="text-slate-500"> ({String(activeSchool?.id || "jai-arihant-haldwani")})</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Post / Role: </span>
                      <span className="font-semibold text-amber-300">{designation}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Full Name *</label>
                    <input
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Email ID</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Department / Wing (School-Scoped)</label>
                    <select
                      value={department}
                      disabled={!getEditableFieldsForRole(designation).canEditDepartment}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white disabled:opacity-60"
                    >
                      {(SCHOOL_CAMPUS_OPTIONS[String(activeSchool?.id || "jai-arihant-haldwani")]?.wings || DEPARTMENTS).map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Qualification</label>
                    <input
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Workload</label>
                    <input
                      value={workload}
                      disabled={!getEditableFieldsForRole(designation).canEditWorkload}
                      onChange={(e) => setWorkload(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Experience</label>
                    <input
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Emergency Contact</label>
                    <input
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-400 mb-1">Residential Address</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Experience Letter (PDF / JPG / PNG)</label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          try {
                            const key = `devgyan_exp_letter_${currentUser?.id || "user"}_${activeSchool?.id || "school"}`;
                            localStorage.setItem(key, JSON.stringify({ name: f.name, dataUrl: reader.result, updatedAt: new Date().toISOString() }));
                            setExperienceLetterName(f.name);
                          } catch {}
                        };
                        reader.readAsDataURL(f);
                      }}
                      className="block w-full text-xs text-slate-300 file:mr-2 file:rounded-lg file:border-0 file:bg-cyan-600 file:px-2.5 py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-cyan-500"
                    />
<div className="mt-2">
  <CameraFileInput
    label="Live Camera Capture"
    accept="image/*"
    onSelect={({ name, dataUrl }) => {
      if (dataUrl && typeof setPhotoData === "function") setPhotoData(dataUrl);
      if (name && typeof setPhotoName === "function") setPhotoName(name);
    }}
  />
<div className="mt-2">
  <CameraFileInput
    label="Live Camera Capture"
    accept="image/*"
    onSelect={({ name, dataUrl }) => {
      if (dataUrl && typeof setPhotoData === "function") setPhotoData(dataUrl);
      if (name && typeof setPhotoName === "function") setPhotoName(name);
    }}
  />
</div>
</div>
                    <div className="text-[11px] text-slate-400">{experienceLetterName || "No file selected"}</div>
                  </div>
                </div>
              ) : null}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setEditingProfile(false)} className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300">Cancel</button>
                <button type="submit" className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white">Save Changes</button>
              </div>
            </form>
          </div>
        ) : null}

      </div>
<BulkAiIntakeModal open={showBulkAiIntake} onClose={() => setShowBulkAiIntake(false)} targetType="staff" schoolId={String(activeSchool?.id || activeSchool?.name || "default")} schoolName={String(activeSchool?.name || "Campus")} onCommitted={() => { window.location.reload(); }} />
    </div>
  );
}


const LEADERSHIP_ROLES = new Set(["DIRECTOR", "PRINCIPAL", "VICE_PRINCIPAL", "COORDINATOR", "SUPER_ADMIN", "DEVELOPER"]);
const ONBOARDABLE_POSTS = ["TEACHER", "COORDINATOR", "VICE_PRINCIPAL", "PRINCIPAL", "DIRECTOR", "STAFF"] as const;

function hasUnlimitedAccess(user: { email?: string; name?: string; role?: string } | null | undefined): boolean {
  if (!user) return false;
  const email = String(user.email || "").trim().toLowerCase();
  const name = String(user.name || "").trim().toLowerCase();
  const role = String(user.role || "").trim().toUpperCase();
  return email === "nitin920580@gmail.com" || name === "nitin tripathi" || role === "DEVELOPER" || role === "SUPER_ADMIN";
}

function canManageStaffOnboarding(user: { email?: string; name?: string; role?: string } | null | undefined): boolean {
  if (hasUnlimitedAccess(user)) return true;
  const role = String(user?.role || "").trim().toUpperCase();
  return LEADERSHIP_ROLES.has(role);
}


// DEPT_FILTER_WIRED_V70
function __normDept(v?: string): string {
  const raw = String(v || "").trim().toLowerCase();
  if (!raw || raw === "all" || raw === "all departments") return "all";
  if (raw.includes("computer") || raw.includes("ai") || raw.includes("it") || raw.includes("cbse 402")) return "cs_it";
  if (raw.includes("math")) return "math";
  if (raw.includes("chem")) return "chemistry";
  if (raw.includes("phys")) return "physics";
  if (raw.includes("bio")) return "biology";
  if (raw.includes("science") && !raw.includes("computer") && !raw.includes("social")) return "science";
  if (raw.includes("english")) return "english";
  if (raw.includes("hindi") || raw.includes("sanskrit")) return "hindi";
  if (raw.includes("social")) return "social";
  if (raw.includes("commerce") || raw.includes("econ")) return "commerce";
  if (raw.includes("admin")) return "administration";
  return raw.replace(/\s+department$/i, "").trim();
}

export default function StaffManagementPage() {
  const [showBulkAiIntake, setShowBulkAiIntake] = React.useState(false);

const [__teacherSession, set__teacherSession] = React.useState<{
    name: string;
    designation: string;
    department: string;
    email: string;
    campusName: string;
  } | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const allValues: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k) allValues.push(window.localStorage.getItem(k) || "");
      }
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (k) allValues.push(window.sessionStorage.getItem(k) || "");
      }
      const joined = allValues.join(" ");
      const headerText = document.querySelector("header")?.textContent || "";

      const isArchitect = /nitin tripathi|system architect|chief developer|root/i.test(joined + " " + headerText);
      const isPrincipal = /principal@|principal\s*\(/i.test(headerText);
      const isTeacher =
        !isArchitect &&
        !isPrincipal &&
        (/pgt|faculty|teacher/i.test(headerText) || /"role"s*:s*"(TEACHER|FACULTY|PGT)"/i.test(joined));

      if (isTeacher) {
        let sessionObj: any = {};
        for (const raw of allValues) {
          if (!raw.trim().startsWith("{")) continue;
          try {
            const parsed = JSON.parse(raw);
            const u = parsed?.user || parsed?.profile || parsed;
            if (u && (u.email || u.name || u.role)) {
              sessionObj = u;
              break;
            }
          } catch {}
        }
        const name = sessionObj?.name || "Faculty Member";
        const designation = sessionObj?.designation || sessionObj?.role || "TEACHER";
        const department = sessionObj?.department || "Science";
        const email = sessionObj?.email || "";
        const campusName = sessionObj?.campusName || sessionObj?.tenantName || "Active School";
        set__teacherSession({ name, designation, department, email, campusName });
      }
    } catch {}
  }, []);

  // Only allow TeacherProfileWorkspace if actual session role is TEACHER/FACULTY (never Director/Principal/Admin/Developer)

  // STAFF_INVITE_TOKEN_HOOK_V79
  return <StaffManagementDirectory />;
}


// DG_ONBOARDING_EDIT_PROFILE_V182: Post-based editable fields & school-scoped options
const SCHOOL_CAMPUS_OPTIONS: Record<string, { schoolName: string; wings: string[] }> = {
  "jai-arihant-haldwani": {
    schoolName: "Jai Arihant International School, Haldwani",
    wings: [
      "Computer Science & AI",
      "Information Technology (CBSE 402)",
      "Mathematics & Computing",
      "Science Department",
      "Robotics & ATL Lab",
      "Administration",
      "Accounts & Finance",
      "Transport & Fleet Operations",
    ],
  },
};

function getEditableFieldsForRole(roleRaw: string) {
  const role = String(roleRaw || "TEACHER").toUpperCase();
  const isLeadership = ["ADMIN", "PRINCIPAL", "DIRECTOR", "SUPER_ADMIN"].includes(role);
  const isOps = ["ACCOUNTS", "TRANSPORT", "SUPPORT", "SECURITY"].includes(role);
  return {
    role,
    isLeadership,
    canEditDepartment: isLeadership || role === "TEACHER" || role === "FACULTY",
    canEditWorkload: isLeadership || role === "TEACHER" || role === "FACULTY",
    canEditDesignation: isLeadership,
    canEditStatus: isLeadership || isOps,
    canEditContacts: true,
    canEditDocuments: true,
  };
}

function StaffManagementDirectory() {
  // DG_DEFER_SHELL_SYNC_V181
  const [showEmployeeOnboardingModal, setShowEmployeeOnboardingModal] = React.useState(false);
  const [selectedDesignation, setSelectedDesignation] = React.useState(SCHOOL_DESIGNATIONS[5].label);
  const [employeeUsername, setEmployeeUsername] = React.useState("");
  const [employeePassword, setEmployeePassword] = React.useState("");
  const [staffSecretToken, setStaffSecretToken] = React.useState("");
  const [showBulkAiIntake, setShowBulkAiIntake] = React.useState(false);
  const [mode, setMode] = React.useState<"FACULTY" | "ADMIN">("ADMIN");
  React.useEffect(() => { setMode(detectStaffWorkspaceMode()); }, []);
  const { activeSchool, currentUser } = useTenant();
  const [searchTerm, setSearchTerm] = useState('');
  const [__registryTick, set__registryTick] = useState(0); // STAFF_LIVE_SYNC_V69
  const schoolId = canonicalSchoolKey(activeSchool?.name || activeSchool?.id);
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onSync = () => set__registryTick((n) => n + 1);
    window.addEventListener("devgyan-staff-registry-updated", onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener("devgyan-staff-registry-updated", onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);
    const [tokenTargetRole, setTokenTargetRole] = useState<(typeof ONBOARDABLE_POSTS)[number]>("TEACHER");

  // DG_AUTO_TOKEN_EFFECT_V115
  React.useEffect(() => {
    const built = buildDesignationToken({
      schoolId,
      schoolName: activeSchool?.name || schoolId,
      designation: selectedDesignation,
    });
    setTokenTargetRole(built.spec.role as any);
    setStaffSecretToken((prev) => prev || built.token);
  }, [schoolId, activeSchool?.name, selectedDesignation]);
  const [issuedOneTimeTokens, setIssuedOneTimeTokens] = useState<Array<{ code: string; role: string; schoolId?: string; used: boolean; createdAt: string }>>([]);
const [lastGeneratedInvite, setLastGeneratedInvite] = React.useState<{ name: string; email: string; staffId: string; token: string; schoolId: string; schoolName: string } | null>(null);
  const generateOnboardingSecretToken = (draft: { name: string; email: string; phone: string; designation: string; department: string; workload?: string; experience?: string; status?: "On Duty" | "On Leave" | "Relieved"; isClassTeacher?: boolean; classTeacherOf?: string; staffId?: string }) => {
    const issued = issueMandatoryStaffToken({
      schoolId,
      schoolName: activeSchool?.name || schoolId,
      staffId: draft.staffId || `DG-STF-${Math.floor(100 + Math.random() * 900)}`,
      email: draft.email,
      name: draft.name,
      role: tokenTargetRole,
      createdBy: currentUser?.name || currentUser?.email || "Leadership",
      draft: { ...draft, schoolId, schoolName: activeSchool?.name || schoolId },
    });
    setLastGeneratedInvite({ name: issued.name, email: issued.email, staffId: issued.staffId, token: issued.token, schoolId: issued.schoolId, schoolName: issued.schoolName });
    try {
      fetch("/api/staff/token-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REGISTER_INVITE", invite: issued }),
      }).catch(() => {});
    } catch {}
    return issued;
  };
const [dossierDept, setDossierDept] = useState<string>(CBSE_SCHOOL_DEPARTMENTS[0]);
  const [isClassTeacher, setIsClassTeacher] = useState<boolean>(false);
  const [classTeacherOf, setClassTeacherOf] = useState<string>(SCHOOL_CLASS_SECTIONS[0]);
  const [primaryPhone, setPrimaryPhone] = useState<string>("");
  const [secondaryPhone, setSecondaryPhone] = useState<string>("");
  const [photoDoc, setPhotoDoc] = useState<UploadedDocMeta | null>(null);
  const [resumeDoc, setResumeDoc] = useState<UploadedDocMeta | null>(null);
  const [experienceLetterDoc, setExperienceLetterDoc] = useState<UploadedDocMeta | null>(null);
  const [identityDoc, setIdentityDoc] = useState<UploadedDocMeta | null>(null);
  const [selectedDept, setSelectedDept] = useState('All');

  // Permission Check: Leadership (Principal, VP, Director) and Developer (Nitin) have full Add/Edit power
  const canManageStaff =
    currentUser?.role === 'DEVELOPER' ||
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'PRINCIPAL' ||
    currentUser?.role === 'DIRECTOR' ||
    currentUser?.role === 'COORDINATOR';

  
const DEVGYAN_SEED_ACCOUNTS = [
  { id: "DG-ACC-DPS-1", name: "Virendra Joshi", designation: "PRINCIPAL", department: "Administration", email: "principal@dpsnainital.edu", schoolId: "dps-nainital", status: "On Duty" as const },
  { id: "DG-ACC-DPS-2", name: "Meenakshi Bisht", designation: "PRINCIPAL", department: "Science", email: "meenakshi@dpsnainital.edu", schoolId: "dps-nainital", status: "On Duty" as const },
  { id: "DG-ACC-ARD-1", name: "Dr. R. K. Sharma", designation: "PRINCIPAL", department: "Administration", email: "principal@arden.edu", schoolId: "arden-haldwani", status: "On Duty" as const },
  { id: "DG-ACC-ARD-2", name: "Alok Verma", designation: "Dept. Head", department: "Computer Science", email: "alok.cs@arden.edu", schoolId: "arden-haldwani", status: "On Duty" as const },
  { id: "DG-ACC-JAI-1", name: "Pooja Pandey", designation: "DIRECTOR", department: "Management", email: "director@jaiarihant.edu", schoolId: "jai-arihant", status: "On Duty" as const },
];

  const [staffList, setStaffList] = useState<StaffMember[]>([
    { id: 'DG-FAC-101', name: 'Dr. Rajesh Sharma', designation: 'Head of Department', dept: 'Computer Science & AI', email: 'rajesh.sharma@example.com', phone: '+91 98765 11001', workload: '18 Hrs/Wk', exp: '12 Yrs', status: 'On Duty', schoolId: 'arden-haldwani' },
    { id: 'DG-FAC-102', name: 'Pooja Bhatt', designation: 'Senior Faculty', dept: 'Mathematics & Computing', email: 'pooja.bhatt@example.com', phone: '+91 98765 11002', workload: '22 Hrs/Wk', exp: '8 Yrs', status: 'On Duty', schoolId: 'arden-haldwani' },
    { id: 'DG-FAC-103', name: 'Manoj Joshi', designation: 'Technical Coordinator', dept: 'Robotics & Embedded Systems', email: 'manoj.j@example.com', phone: '+91 98765 11003', workload: '20 Hrs/Wk', exp: '6 Yrs', status: 'On Duty', schoolId: 'arden-haldwani' },
    { id: 'DG-FAC-104', name: 'Ramesh Singh', designation: 'Campus Maintenance & Sanitation Staff', dept: 'Support & Sanitation', email: 'ramesh.support@arden.edu', phone: '+91 98765 11004', workload: 'Full Time', exp: '5 Yrs', status: 'On Duty', schoolId: 'arden-haldwani' },
    { id: 'DG-FAC-201', name: 'Dr. R. K. Sharma', designation: 'Principal & Academic Head', dept: 'Administration', email: "principal@jaiarihant.edu", phone: '', workload: 'Administrative', exp: '16 Yrs', status: 'On Duty', schoolId: 'jai-arihant-haldwani' },
    { id: 'DG-FAC-301', name: 'Pooja Pandey', designation: 'Managing Director', dept: 'Executive Management', email: 'director@jaiarihant.edu', phone: '+91 98765 33001', workload: 'Executive', exp: '15 Yrs', status: 'On Duty', schoolId: 'jai-arihant-haldwani' },
  ]);

  const mergedStaffList: StaffMember[] = (() => {
    void __registryTick;
    // HYDRATE_MODAL_STAFF_FIELDS_V68
    const __regRows: any[] = (() => {
      try {
        if (typeof window === "undefined") return [];
        const raw = window.localStorage.getItem("devgyan_staff_registry_v1");
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : Array.isArray(parsed?.records) ? parsed.records : [];
      } catch { return []; }
    })();
    const activeKey = String(schoolId || activeSchool?.id || activeSchool?.name || "dps-nainital").toLowerCase();
    const seeded: StaffMember[] = DEVGYAN_SEED_ACCOUNTS
      .filter((a) => {
        const sid = a.schoolId.toLowerCase();
        return sid === activeKey || (activeKey.includes("jai-arihant") && sid === "jai-arihant");
      })
      .map((a) => ({
        id: a.id,
        name: a.name,
        designation: a.designation,
        dept: a.department,
        email: a.email,
        phone: (a as any).phone || (a as any).contact || "N/A",
        workload: "20 Hrs/Wk",
        exp: "5 Yrs",
        status: a.status,
        schoolId: a.schoolId,
      }));
    const map = new Map<string, StaffMember>();
    for (const item of seeded) map.set((item.email || item.id).toLowerCase(), item);
    for (const item of staffList) {
      const sid = String(item.schoolId || "").toLowerCase();
      if (!sid || sid === activeKey || (activeKey.includes("jai-arihant") && sid.startsWith("jai-arihant"))) {
        map.set((item.email || item.id).toLowerCase(), item);
      }
    }
    for (const r of __regRows) {
      const k = String(r?.email || r?.id || r?.name || "").toLowerCase();
      if (!k) continue;
      const prev = map.get(k);
      if (prev) {
        map.set(k, {
          ...prev,
          name: r.name || prev.name,
          designation: r.designation || prev.designation,
          dept: r.department || r.dept || prev.dept,
          phone: r.phone || r.primaryPhone || prev.phone,
          secondaryPhone: r.secondaryPhone || (prev as any).secondaryPhone || "",
          isClassTeacher: Boolean(r.isClassTeacher ?? (prev as any).isClassTeacher),
          classTeacherOf: r.classTeacherOf || r.assignedClass || (prev as any).classTeacherOf || "",
        } as any);
      }
    }
    return Array.from(map.values());
  })();
  const activeSchoolIdNorm = String(activeSchool?.id || '').trim().toLowerCase();
  /* HYDRATE_SCHOOL_STAFF_V1 */
  const schoolScopedStaff = (() => {
    const baseList = Array.isArray(staffList) ? staffList : [];
    let extraList: any[] = [];
    try {
      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem("devgyan_staff_records_v1") || window.localStorage.getItem("devgyan_employees_v1") || "[]";
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) extraList = parsed;
      }
    } catch {}
    const mergedMap = new Map<string, any>();
    for (const item of [...baseList, ...extraList]) {
      if (!item) continue;
      const key = String(item.id || item.email || item.name || "").trim().toLowerCase();
      if (!key) continue;
      mergedMap.set(key, item);
    }
    const merged = Array.from(mergedMap.values()).map((m: any) => {
      const isPrincipalRow = String(m?.id || "") === "DG-FAC-201";
      const principalOverride = (activeSchool as any)?.principalName;
      if (isPrincipalRow && principalOverride) {
        return { ...m, name: String(principalOverride) };
      }
      return m;
    });
    if (!activeSchoolIdNorm) return merged;
    return merged.filter((m: any) => {
      // DEPT_FILTER_APPLY_V71
      const __dSel = __normDept(selectedDept);
      if (__dSel !== "all") {
        const __mDept = __normDept((m as any)?.dept || (m as any)?.department || (m as any)?.designation || "");
        if (__mDept !== __dSel && !__mDept.includes(__dSel) && !__dSel.includes(__mDept)) return false;
      }
      const sid = String(m?.schoolId || "").trim().toLowerCase();
      return sid === activeSchoolIdNorm || sid.includes(activeSchoolIdNorm) || activeSchoolIdNorm.includes(sid);
    });
  })();

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    designation: 'Teacher / Faculty',
    dept: 'Computer Science & AI',
    email: '',
    phone: '',
    workload: '20 Hrs/Wk',
    exp: '3 Yrs',
    status: 'On Duty' as StaffMember['status'],
  });

  const isSuperAdmin = currentUser?.role === 'DEVELOPER' || currentUser?.role === 'SUPER_ADMIN';
  const targetSchoolId = isSuperAdmin ? activeSchool.id : (currentUser?.schoolId || activeSchool.id);
  /* HYDRATE_API_STAFF_V1 */
  React.useEffect(() => {
    let active = true;
    const sid = String(targetSchoolId || "").trim().toLowerCase();
    if (!sid) return;
    (async () => {
      try {
        const res = await fetch(`/api/staff?schoolId=${encodeURIComponent(sid)}&tenant=${encodeURIComponent(activeSchool?.name || "")}`, { cache: "no-store" });
        const json = await res.json().catch(() => null);
        if (active && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setStaffList((prev) => {
            const map = new Map<string, StaffMember>();
    try { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated")); } catch {}
            for (const item of prev) map.set(item.id, item);
            for (const row of json.data) {
              map.set(row.id, {
                id: row.id,
                name: row.name || row.fullName || "Staff",
                designation: row.designation || "Teacher / Faculty",
                dept: row.dept || row.department || "Administration",
                email: row.email || "",
                phone: row.phone || "",
                workload: row.workload || "20 Hrs/Wk",
                exp: row.exp || row.experience || "2 Yrs",
                status: (row.status === "On Leave" || row.status === "Relieved" ? row.status : "On Duty"),
                schoolId: row.schoolId || sid,
              });
            }
            return Array.from(map.values());
          });
        }
      } catch {}
    })();
    return () => { active = false; };
  }, [targetSchoolId, activeSchool?.name]);

  // Strict School Isolation
  const filteredStaff = mergedStaffList.filter((s) => {
    const matchesSchool = s.schoolId === targetSchoolId;
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = __normDept(selectedDept) === "all" || __normDept(s.dept || (s as any).department || s.designation) === __normDept(selectedDept);
    return matchesSchool && matchesSearch && matchesDept;
  });

  const handleOpenAdd = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      name: '',
      designation: 'Teacher / Faculty',
      dept: 'Computer Science & AI',
      email: '',
      phone: '',
      workload: '20 Hrs/Wk',
      exp: '2 Yrs',
      status: 'On Duty',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (st: StaffMember) => {
    setIsEditing(true);
    setEditingId(st.id);
    setFormData({
      name: st.name,
      designation: st.designation,
      dept: st.dept,
      email: st.email,
      phone: st.phone,
      workload: st.workload,
      exp: st.exp,
      status: st.status,
    });
    setShowModal(true);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Staff Name and Contact Phone are required!');
      return;
    }

    if (isEditing && editingId) {
      setStaffList(mergedStaffList.map((s) => s.id === editingId ? { ...s, ...formData } : s));
    } else {
      const newStaff: StaffMember = {
        id: `DG-STF-${Math.floor(100 + Math.random() * 900)}`,
        ...formData,
        schoolId: targetSchoolId,
      };
      const nextList = [newStaff, ...staffList];
      setStaffList(nextList);
      try {
        localStorage.setItem("devgyan_staff_records_v1", JSON.stringify(nextList));
        await fetch("/api/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...newStaff, tenantSchool: activeSchool?.name, schoolId: targetSchoolId }),
        });
        window.dispatchEvent(new CustomEvent("devgyan:staff-updated", { detail: { schoolId: targetSchoolId } }));
      } catch {}
    }
    setShowModal(false);
  };

  if (mode === "FACULTY") return <FacultyWorkspaceScreen />;

  return (
    <ConfidentialGuard>
      <div className="min-h-screen bg-[#030712] text-white py-8 px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-5">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/50">
                STAFF DIRECTORY • {activeSchool.name.toUpperCase()}
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight mt-1.5">Faculty & Staff Management</h1>
              <p className="text-gray-400 text-xs mt-1">
                Institutional employee ledger: Academic teachers, administrative personnel & support staff.
              </p>
            </div>

            {canManageStaff && (
          canManageStaffOnboarding(currentUser) ? (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-xs text-white shadow-lg shadow-cyan-500/20"
            >
              + Onboard New Staff / Employee
            </button>
          ) : (
            <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-400">
              Onboarding restricted to Director / Principal / VP / Coordinator
            </span>
          )
        )}
      </div>

      {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-900/40 p-3.5 rounded-xl border border-gray-800">
            <div className="flex gap-3 w-full sm:w-auto flex-1 max-w-xl max-h-[88vh] overflow-y-auto">
              <input
                type="text"
                placeholder="Search staff by name, ID or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-[#030712] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-400 flex-1"
              />
              <select
  value={selectedDept}
  onChange={(e) => {
    const nextDept = e.target.value;
    setSelectedDept(nextDept);
    if (typeof setDossierDept === "function") setDossierDept(nextDept);
    if (typeof setFormData === "function") {
      setFormData((prev: any) => ({ ...prev, department: nextDept, dept: nextDept }));
    }
  }}
  className="bg-[#030712] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-400"
>
                  <option value="All">All Departments</option>
                  <option value="Computer Science & AI">Computer Science & AI</option>
                  <option value="Information Technology (CBSE 402)">Information Technology (CBSE 402)</option>
                  <option value="Mathematics & Computing">Mathematics & Computing</option>
                  <option value="Science Department">Science Department</option>
                  <option value="Physics & Applied Science">Physics & Applied Science</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology & Biotech">Biology & Biotech</option>
                  <option value="English & Languages">English & Languages</option>
                  <option value="Hindi & Sanskrit">Hindi & Sanskrit</option>
                  <option value="Social Science & Humanities">Social Science & Humanities</option>
                  <option value="Commerce & Economics">Commerce & Economics</option>
                  <option value="Physical Education & Sports">Physical Education & Sports</option>
                  <option value="Robotics & Embedded Systems">Robotics & Embedded Systems</option>
                  <option value="Robotics & ATL Lab">Robotics & ATL Lab</option>
                  <option value="Fine Arts & Music">Fine Arts & Music</option>
                  <option value="Library & Resource Centre">Library & Resource Centre</option>
                  <option value="Administration">Administration</option>
                  <option value="Executive Management">Executive Management</option>
                  <option value="Accounts & Finance">Accounts & Finance</option>
                  <option value="Admissions & Front Office">Admissions & Front Office</option>
                  <option value="Examination & ERP Cell">Examination & ERP Cell</option>
                  <option value="Transport & Fleet Operations">Transport & Fleet Operations</option>
                  <option value="Security & Campus Safety">Security & Campus Safety</option>
                  <option value="Support & Sanitation">Support & Sanitation</option>
                </select>
            </div>
            <div className="text-xs text-gray-400 font-mono">
              Staff Count: <strong className="text-cyan-400">{filteredStaff.length}</strong> members
            </div>
          </div>

          {/* Staff Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#0B1120]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#030712] text-gray-400 uppercase font-mono border-b border-gray-800 text-[11px]">
                <tr>
                  <th className="py-3 px-4">Faculty ID</th>
                  <th className="py-3 px-4">Name & Designation</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">Workload</th>
                  <th className="py-3 px-4">Experience</th>
                  <th className="py-3 px-4">Status</th>
                  {canManageStaff && <th className="py-3 px-4 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 font-medium">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500 font-mono">
                      No staff records found for this campus.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((f) => (
                    <tr key={f.id} className="hover:bg-gray-800/30">
                      <td className="py-3 px-4 font-mono text-cyan-400 font-bold">{f.id}</td>
                      <td className="py-3 px-4">
                        <div className="text-white font-semibold">{f.name}</div>
                        <div className="text-[10px] text-gray-400">{f.designation}</div>
                      </td>
                      <td className="py-3 px-4 text-gray-300">{f.dept}</td>
                      <td className="py-3 px-4 font-mono">
                        <div className="text-cyan-400">{f.email || 'N/A'}</div>
                        <div className="text-gray-500 text-[10px]">{f.phone}</div>
                      </td>
                      <td className="py-3 px-4 text-gray-300 font-mono">{f.workload}</td>
                      <td className="py-3 px-4 text-gray-300">{f.exp}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          ● {f.status}
                        </span>
                      </td>
                      {canManageStaff && (
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleOpenEdit(f)}
                            className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-cyan-300 text-[11px] font-semibold border border-gray-700"
                          >
                            ✏️ Edit Staff
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Modal for Add / Edit Staff */}
          {showModal && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-[#0B1120] border border-gray-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[88vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b border-gray-800 pb-3">
                  <h3 className="text-base font-bold text-white">
                    {isEditing ? `Edit Staff: ${formData.name}` : `Onboard Staff into ${activeSchool.name}`}
                  </h3>
                  <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">✕</button>
                </div>

                <form onSubmit={handleSaveStaff} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Kumar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Designation *</label>
                      <select
  value={selectedDesignation}
  onChange={(e) => {
    const nextDes = e.target.value;
    setSelectedDesignation(nextDes);
    const built = buildDesignationToken({
      schoolId,
      schoolName: activeSchool?.name || "Jai Arihant International School, Haldwani",
      designation: nextDes,
    });
    setStaffSecretToken(built.token);
    if (typeof setFormData === "function") {
      setFormData((prev: any) => ({ ...prev, designation: nextDes, role: built.spec.role }));
    }
  }}
  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white"
>
  {SCHOOL_DESIGNATIONS.map((d) => (
    <option key={`${d.code}-${d.label}`} value={d.label}>
      {d.label} ({d.role} • Tier {d.tier})
    </option>
  ))}
</select>
                    </div>
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Department</label>
                      <select
  value={selectedDept}
  onChange={(e) => {
    const nextDept = e.target.value;
    setSelectedDept(nextDept);
    if (typeof setDossierDept === "function") setDossierDept(nextDept);
    if (typeof setFormData === "function") {
      setFormData((prev: any) => ({ ...prev, department: nextDept, dept: nextDept }));
    }
  }}
  className="bg-[#030712] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-400"
>
                  <option value="Computer Science & AI">Computer Science & AI</option>
                  <option value="Information Technology (CBSE 402)">Information Technology (CBSE 402)</option>
                  <option value="Mathematics & Computing">Mathematics & Computing</option>
                  <option value="Science Department">Science Department</option>
                  <option value="Physics & Applied Science">Physics & Applied Science</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology & Biotech">Biology & Biotech</option>
                  <option value="English & Languages">English & Languages</option>
                  <option value="Hindi & Sanskrit">Hindi & Sanskrit</option>
                  <option value="Social Science & Humanities">Social Science & Humanities</option>
                  <option value="Commerce & Economics">Commerce & Economics</option>
                  <option value="Physical Education & Sports">Physical Education & Sports</option>
                  <option value="Robotics & Embedded Systems">Robotics & Embedded Systems</option>
                  <option value="Robotics & ATL Lab">Robotics & ATL Lab</option>
                  <option value="Fine Arts & Music">Fine Arts & Music</option>
                  <option value="Library & Resource Centre">Library & Resource Centre</option>
                  <option value="Administration">Administration</option>
                  <option value="Executive Management">Executive Management</option>
                  <option value="Accounts & Finance">Accounts & Finance</option>
                  <option value="Admissions & Front Office">Admissions & Front Office</option>
                  <option value="Examination & ERP Cell">Examination & ERP Cell</option>
                  <option value="Transport & Fleet Operations">Transport & Fleet Operations</option>
                  <option value="Security & Campus Safety">Security & Campus Safety</option>
                  <option value="Support & Sanitation">Support & Sanitation</option>
                </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Email ID</label>
                      <input
                        type="email"
                        placeholder="staff@school.edu"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Workload</label>
                      <input
                        type="text"
                        value={formData.workload}
                        onChange={(e) => setFormData({ ...formData, workload: e.target.value })}
                        className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Experience</label>
                      <input
                        type="text"
                        value={formData.exp}
                        onChange={(e) => setFormData({ ...formData, exp: e.target.value })}
                        className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white"
                      >
                        <option value="On Duty">On Duty</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Relieved">Relieved</option>
                      </select>
                    </div>
                  </div>

                  
        <div className="col-span-full mt-2">
          <StaffOnboardingDossierFields
            department={dossierDept}
            onDepartmentChange={setDossierDept}
            isClassTeacher={isClassTeacher}
            onIsClassTeacherChange={setIsClassTeacher}
            classTeacherOf={classTeacherOf}
            onClassTeacherOfChange={setClassTeacherOf}
            primaryPhone={primaryPhone}
            secondaryPhone={secondaryPhone}
            onPrimaryPhoneChange={setPrimaryPhone}
            onSecondaryPhoneChange={setSecondaryPhone}
            photo={photoDoc}
            onPhotoChange={setPhotoDoc}
            resumeDoc={resumeDoc}
            onResumeChange={setResumeDoc}
            experienceLetterDoc={experienceLetterDoc}
            onExperienceLetterChange={setExperienceLetterDoc}
            identityDoc={identityDoc}
            onIdentityDocChange={setIdentityDoc}
            hideDuplicateDepartmentAndPrimaryPhone={true}
          />
        </div>
    {/* DG_SECRET_TOKEN_STRIP_V138 */}
    <div className="col-span-full rounded-xl border border-cyan-500/30 bg-slate-950/90 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-cyan-300">School-Locked Secret Onboarding Token</span>
        <button
          type="button"
          onClick={() => {
            const built = buildDesignationToken({
              schoolId,
              schoolName: activeSchool?.name || "Jai Arihant International School, Haldwani",
              designation: selectedDesignation,
            });
            setStaffSecretToken(built.token);
            if (typeof generateOnboardingSecretToken === "function") {
              generateOnboardingSecretToken({
                name: formData?.name || "",
                email: formData?.email || "",
                phone: formData?.phone || primaryPhone || "",
                designation: selectedDesignation,
                department: (typeof selectedDept === 'string' && selectedDept) ? selectedDept : (dossierDept || CBSE_SCHOOL_DEPARTMENTS[0]) || "",
                workload: formData?.workload,
                experience: formData?.exp,
                status: formData?.status,
                isClassTeacher,
                classTeacherOf,
              });
            }
          }}
          className="rounded-lg bg-cyan-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-cyan-500"
        >
          Generate / Regenerate Token
        </button>
      </div>
      <input
        type="text"
        readOnly
        value={staffSecretToken}
        className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-emerald-300"
      />
      <p className="text-[11px] text-slate-400">
        Signup par ye form snapshot save hoga. Teacher/Staff self-edit mein post, role, salary aur school lock rahenge; same-school leadership sab kuch edit kar sakti hai.
      </p>
    </div>
  

        <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg bg-gray-800">
                      Cancel
                    </button>
                    <button type="submit" className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-bold text-white">
                      {isEditing ? 'Update Employee' : 'Add Employee'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      
      <div id="staff-attendance-register"><AttendanceRegisterPanel
        schoolId={activeSchool.id}
        entityType="STAFF"
        title="Teacher & Staff Attendance Register & Session History"
        entities={schoolScopedStaff.map((m: any) => ({ id: String(m?.employeeId || m?.id || m?.email || Math.random()), name: String(m?.name || m?.fullName || 'Staff'), meta: [m?.department || '', m?.role || m?.designation || ''].filter(Boolean).join(' • ') }))}
      /></div>
      {/* DG_WIRE_EMPLOYEE_MODAL_V133 */}
      <EmployeeOnboardingModal
        open={showEmployeeOnboardingModal}
        onClose={() => setShowEmployeeOnboardingModal(false)}
        schoolId={schoolId}
        schoolName={activeSchool?.name || "Jai Arihant International School, Haldwani"}
        onSubmit={async (payload) => {
          try {
            await fetch("/api/staff", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
          } catch {}
          set__registryTick((n) => n + 1);
        }}
      />
      {/* DG_WIRE_EMPLOYEE_MODAL_V126 */}
      <EmployeeOnboardingModal
        open={showEmployeeOnboardingModal}
        onClose={() => setShowEmployeeOnboardingModal(false)}
        schoolId={schoolId}
        schoolName={activeSchool?.name || "Jai Arihant International School, Haldwani"}
        onSubmit={async (payload) => {
          try {
            await fetch("/api/staff", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
          } catch {}
              set__registryTick((n) => n + 1);
            }}
          />
      </div>
    </ConfidentialGuard>
  );
}
