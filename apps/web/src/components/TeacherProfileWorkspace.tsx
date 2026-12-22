"use client";

import React from "react";
import Link from "next/link";

export interface TeacherProfileProps {
  name: string;
  designation: string;
  department: string;
  email: string;
  campusName: string;
  principalName?: string;
  principalEmail?: string;
  principalPhone?: string;
}

export default function TeacherProfileWorkspace({
  name,
  designation,
  department,
  email,
  campusName,
  principalName = "Virendra Joshi",
  principalEmail = "principal@dpsnainital.edu",
  principalPhone = "+91 98765 22001",
}: TeacherProfileProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-[#060B14] text-slate-100">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Top Professional Hero Card */}
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900/95 via-[#0B1526] to-slate-900/90 p-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-xl font-bold text-slate-950 shadow-lg shadow-sky-500/20 shrink-0">
                {initials || "TR"}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    Faculty Workspace
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    ● On Duty
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight">{name}</h1>
                <p className="text-sm text-slate-300 mt-0.5">
                  {designation} • {department} • <span className="text-sky-300">{campusName}</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">{email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/cbse-studio"
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-semibold transition"
              >
                + Generate Paper
              </Link>
              <Link
                href="/student-management"
                className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/70 hover:bg-slate-800 text-sm font-medium text-slate-200 transition"
              >
                Student Roster
              </Link>
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Assigned Department", value: department, sub: "Academic Wing" },
            { label: "Access Level", value: "Faculty (RBAC)", sub: "Vault Protected" },
            { label: "Academic Session", value: "2026–27", sub: campusName },
            { label: "Workspace Status", value: "Active", sub: "Verified Institutional ID" },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4"
            >
              <div className="text-xs text-slate-400">{kpi.label}</div>
              <div className="text-lg font-semibold text-white mt-1">{kpi.value}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Academic Modules */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Academic Modules</h2>
              <span className="text-xs text-slate-400">Authorized Teacher Tools</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  title: "CBSE Paper Generator",
                  desc: "Create syllabus-aligned question papers & PDF blueprints.",
                  href: "/cbse-studio",
                },
                {
                  title: "Student Management",
                  desc: "View assigned classes, student dossiers & parent contacts.",
                  href: "/student-management",
                },
                {
                  title: "Exam Controller",
                  desc: "Access schedules, marks entry & assessment workflows.",
                  href: "/exam-controller",
                },
                {
                  title: "Blueprint Studio",
                  desc: "Design structured unit-wise marks distribution templates.",
                  href: "/blueprint-studio",
                },
              ].map((mod) => (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="group rounded-xl border border-slate-800 bg-slate-950/50 hover:border-sky-500/40 hover:bg-slate-900 p-4 transition"
                >
                  <div className="text-sm font-semibold text-white group-hover:text-sky-300 transition">
                    {mod.title}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{mod.desc}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Campus Leadership & Support Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Campus Leadership</h2>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-sky-400 font-semibold">
                Principal & Academic Head
              </div>
              <div className="text-sm font-semibold text-white">{principalName}</div>
              <div className="text-xs text-slate-300">{principalEmail}</div>
              <div className="text-xs text-slate-400">{principalPhone}</div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4 space-y-1">
              <div className="text-xs font-medium text-slate-200">Account Security</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Admin vault, token generation, aur school-wide credential controls sirf System Architect aur Principal ke liye restricted hain.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
