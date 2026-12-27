"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTenant } from "@/context/TenantContext";
import {
  StaffMemberRecord,
  getRoleFacilities,
  loadSessionProfile,
  loadStaffRegistry,
  resolveDisplayName,
} from "@/lib/staffDirectory";
import SelfProfileEditorModal from "@/components/SelfProfileEditorModal";
import HomeEmployeeDashboardHub from "@/components/HomeEmployeeDashboardHub";
import PrincipalAuthorityConsole from "@/components/PrincipalAuthorityConsole";
import CampusPlanCard from "@/components/CampusPlanCard";

export default function HomeWorkspaceBanner() {
  const { activeSchool, currentUser, isAuthenticated } = useTenant();
  const schoolId = activeSchool?.id || "jais-haldwani";
  const schoolName = activeSchool?.name || "Jai Arihant International School, Haldwani";
  const roleUpper = String(currentUser?.role || "TEACHER").toUpperCase();
  const facilities = getRoleFacilities(roleUpper);
  const isAuthority = facilities.isAuthority;

  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<Partial<StaffMemberRecord> | null>(null);
  const [staff, setStaff] = useState<StaffMemberRecord[]>([]);
    const [selfEditOpen, setSelfEditOpen] = useState(false);

  const refresh = () => {
    setProfile(loadSessionProfile(schoolId));
    setStaff(loadStaffRegistry(schoolId));
  };

  useEffect(() => {
    setMounted(true);
    refresh();
    window.addEventListener("devgyan-staff-registry-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("devgyan-staff-registry-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [schoolId]);

  const fallbackName =
    currentUser?.name && !currentUser.name.toLowerCase().includes("pending setup")
      ? currentUser.name
      : `${roleUpper} (Pending Setup)`;

  const savedMatch =
    mounted && profile?.email && currentUser?.email && profile.email.toLowerCase() === currentUser.email.toLowerCase()
      ? profile.name?.trim()
      : "";
  const displayName = savedMatch || fallbackName;

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-cyan-400">
            Campus Workspace • {schoolName}
          </p>
          <h1 className="text-xl font-semibold text-white" suppressHydrationWarning>
            {displayName}{" "}
            <span className="ml-2 rounded bg-slate-800 px-2 py-0.5 text-xs font-normal text-cyan-300">
              {roleUpper}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5" suppressHydrationWarning>
            {(mounted ? profile?.email : null) ||
              currentUser?.email ||
              "Complete profile after token login"}{" "}
            •{" "}
            {isAuthority
              ? `${mounted ? staff.length : 0} registered employee(s) in this campus`
              : "Self-service faculty workspace"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/staff-management"
            className="rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            {isAuthority ? "Staff Directory & Approvals" : "My Profile & Classes"}
          </Link>
          <Link
            href="/staff-payroll"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white"
          >
            {isAuthority ? "Payroll Ledger" : "My Salary & Leave"}
          </Link>
          {facilities.canOpenCockpit && (
            <Link
              href="/admin/cockpit"
              className="rounded-lg border border-cyan-700/60 bg-cyan-950/60 px-3.5 py-2 text-xs font-medium text-cyan-200"
            >
              Architect Cockpit
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-cyan-800/60 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-cyan-400">
            Token-Confirmed Post: {roleUpper} • {schoolName}
          </p>
          <p className="text-xs text-slate-300">
            {isAuthority
              ? "Manage onboarding, edits, salaries, and approvals inside Staff Management."
              : "Edit your own profile details (post & salary stay locked)."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelfEditOpen(true)}
            className="rounded-lg border border-cyan-500/70 bg-cyan-950/70 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-900/70"
          >
            Edit My Profile
          </button>
          <Link
            href="/staff-management"
            className="rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            {isAuthority ? "Open Staff Management (Onboard / Edit)" : "Open Staff Management"}
          </Link>
        </div>
      </div>
      <SelfProfileEditorModal
        open={selfEditOpen}
        onClose={() => setSelfEditOpen(false)}
        schoolId={schoolId}
        schoolName={schoolName}
        role={roleUpper}
        currentName={displayName}
        currentEmail={(mounted ? profile?.email : null) || currentUser?.email || ""}
        onSaved={refresh}
      />

      {isAuthority && mounted && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Registered Campus Employees ({staff.length})
            </h2>
            <Link href="/staff-management" className="text-xs text-cyan-400 hover:underline">
              Manage All →
            </Link>
          </div>
          {staff.length === 0 ? (
            <p className="text-xs text-slate-400">
              No employees registered yet for {schoolName}. Complete your profile above or onboard staff in Staff Management.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
              {staff.slice(0, 6).map((m) => (
                <div
                  key={m.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs"
                >
                  <div className="font-semibold text-white">{m.name}</div>
                  <div className="text-cyan-300">
                    {m.designation} • {m.role}
                  </div>
                  <div className="text-slate-400">
                    {m.department} • {m.email}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {mounted && (
        <CampusPlanCard schoolId={schoolId} schoolName={schoolName} role={roleUpper} />
      )}
      {isAuthority && mounted && (
        <PrincipalAuthorityConsole
          schoolId={schoolId}
          schoolName={schoolName}
          role={roleUpper}
          actorName={displayName}
        />
      )}
      {mounted && (
        <HomeEmployeeDashboardHub
          schoolId={schoolId}
          schoolName={schoolName}
          role={roleUpper}
          userEmail={profile?.email || currentUser?.email || ""}
          userName={displayName}
        />
      )}
    </section>
  );
}
