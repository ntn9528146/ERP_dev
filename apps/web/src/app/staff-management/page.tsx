"use client";
// DG_INLINE_TOKEN_MODAL_V129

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
                  <h2 className="text-base font-bold text-white">Edit My Profile: {currentUser?.name || currentUser?.name || 'My Profile'}</h2>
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
                  <div>
                    <label className="block text-slate-400 mb-1">Full Name *</label>
                    <input
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)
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
        }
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
        }}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
      >
        {SCHOOL_DESIGNATIONS.map((d) => (
          <option key={`${d.code}-${d.label}`} value={d.label}>
            {d.label} ({d.role})
          </option>
        ))}
      </select>
                    </div>
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">Department</label>
                      <select
  value={selectedDept}
  onChange={(e) => setSelectedDept(e.target.value)}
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
      {/* DG_WIRE_EMPLOYEE_MODAL_V127 */}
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
      {/* DG_INLINE_TOKEN_MODAL_V129 */}
      {showEmployeeOnboardingModal ? (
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
      ) : null}
    </div>
    </ConfidentialGuard>
  );
}
