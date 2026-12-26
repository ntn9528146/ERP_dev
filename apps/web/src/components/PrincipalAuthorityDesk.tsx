"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import LeavePanel from "@/components/LeavePanel";
import ClassesOverview from "@/components/ClassesOverview";

interface PrincipalAuthorityDeskProps {
  schoolId: string;
  schoolName: string;
  userName: string;
  userEmail: string;
  userRole: string;
}

const PROFILE_KEY = "devgyan_principal_profile_v1";

export default function PrincipalAuthorityDesk({
  schoolId,
  schoolName,
  userName,
  userEmail,
  userRole,
}: PrincipalAuthorityDeskProps) {
  const [editing, setEditing] = useState(false);
  const [principalName, setPrincipalName] = useState(
    userName && !userName.includes("Pending Setup") ? userName : "Principal"
  );
  const [principalEmail, setPrincipalEmail] = useState(userEmail || "");
  const [phone, setPhone] = useState("+91 98765 22001");
  const [officeNote, setOfficeNote] = useState("Full campus authority: staff onboarding, leave approvals, payroll review.");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.schoolId === schoolId) {
          if (parsed.principalName) setPrincipalName(parsed.principalName);
          if (parsed.principalEmail) setPrincipalEmail(parsed.principalEmail);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.officeNote) setOfficeNote(parsed.officeNote);
        }
      }
    } catch {}
  }, [schoolId]);

  const handleSave = () => {
    try {
      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({ schoolId, principalName, principalEmail, phone, officeNote })
      );
      setEditing(false);
      setSavedMsg("Principal profile & campus desk updated.");
    } catch {}
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-cyan-400">
              Principal Authority • {schoolName}
            </p>
            <h2 className="text-xl font-semibold text-white">
              {principalName} ({userRole})
            </h2>
            <p className="text-xs text-slate-400">
              {principalEmail || "Email not entered yet"} • {phone}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded border border-cyan-500/60 bg-cyan-950/60 px-3 py-1.5 text-xs font-medium text-cyan-200"
            >
              {editing ? "Cancel Edit" : "Edit Principal Profile"}
            </button>
            <Link
              href="/staff-payroll"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:text-white"
            >
              Payroll & Slips
            </Link>
            <Link
              href="/admin/cockpit"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:text-white"
            >
              Security Vault
            </Link>
          </div>
        </div>

        {savedMsg && (
          <div className="mt-3 rounded border border-emerald-700/60 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200">
            {savedMsg}
          </div>
        )}

        {editing && (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={principalName}
              onChange={(e) => setPrincipalName(e.target.value)}
              placeholder="Principal Name"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
            <input
              type="email"
              value={principalEmail}
              onChange={(e) => setPrincipalEmail(e.target.value)}
              placeholder="Principal Email"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Contact Number"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={officeNote}
              onChange={(e) => setOfficeNote(e.target.value)}
              placeholder="Authority Note"
              className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white md:col-span-2"
            />
            <button
              type="button"
              onClick={handleSave}
              className="rounded bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Save Principal Profile
            </button>
          </div>
        )}
      </div>

      <ClassesOverview schoolName={schoolName} />

      <LeavePanel
        schoolId={schoolId}
        schoolName={schoolName}
        userEmail={principalEmail || userEmail}
        userName={principalName}
        userRole={userRole}
      />
    </div>
  );
}
