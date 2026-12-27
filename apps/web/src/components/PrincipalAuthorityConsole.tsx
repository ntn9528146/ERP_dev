"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  StaffMemberRecord,
  canInspectMember,
  deleteStaffMember,
  getRoleFacilities,
  getRoleRank,
  loadPrincipalGrants,
  loadStaffRegistry,
  togglePrincipalGrant,
  upsertStaffMember,
} from "@/lib/staffDirectory";
import {
  ANNUAL_LEAVE_QUOTA,
  LeaveRequest,
  loadLeaveRequests,
  saveLeaveRequests,
} from "@/lib/leaveWorkflow";

interface PrincipalAuthorityConsoleProps {
  schoolId: string;
  schoolName: string;
  role: string;
  actorName: string;
}

export default function PrincipalAuthorityConsole({
  schoolId,
  schoolName,
  role,
  actorName,
}: PrincipalAuthorityConsoleProps) {
  const facilities = getRoleFacilities(role);
  const [staff, setStaff] = useState<StaffMemberRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [grantedIds, setGrantedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<StaffMemberRecord>>({});
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  const refresh = () => {
    setStaff(loadStaffRegistry(schoolId));
    setLeaves(loadLeaveRequests().filter((l) => l.schoolId === schoolId));
    setGrantedIds(loadPrincipalGrants(schoolId));
  };

  useEffect(() => {
    refresh();
    window.addEventListener("devgyan-staff-registry-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("devgyan-staff-registry-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [schoolId]);

  const enriched = useMemo(() => {
    return staff.map((emp) => {
      const empLeaves = leaves.filter(
        (l) =>
          (emp.email && l.applicantEmail?.toLowerCase() === emp.email.toLowerCase()) ||
          l.applicantName?.toLowerCase() === emp.name.toLowerCase()
      );
      const taken = empLeaves
        .filter((l) => l.status === "APPROVED")
        .reduce((s, l) => s + (Number(l.days) || 0), 0);
      const pending = empLeaves
        .filter((l) => l.status === "PENDING")
        .reduce((s, l) => s + (Number(l.days) || 0), 0);
      const remaining = Math.max(0, ANNUAL_LEAVE_QUOTA - taken);
      const gross = Number(emp.grossSalary) || 0;
      const epf = Math.round(gross * 0.12);
      const net = gross - epf;
      return { emp, empLeaves, taken, pending, remaining, gross, epf, net };
    });
  }, [staff, leaves]);

  if (!facilities.isAuthority) return null;

  const startEdit = (emp: StaffMemberRecord) => {
    setEditingId(emp.id);
    setDraft({ ...emp });
  };

  const saveEdit = () => {
    if (!editingId || !draft.name?.trim()) return;
    const updated: StaffMemberRecord = {
      ...(draft as StaffMemberRecord),
      id: editingId,
      schoolId,
      name: draft.name.trim(),
      grossSalary: Math.max(0, Number(draft.grossSalary) || 0),
      status: draft.status === "On Leave" ? "On Leave" : "Active",
    };
    upsertStaffMember(updated);
    if (updated.email && updated.email === (JSON.parse(localStorage.getItem("devgyan_session_profile_v1_" + schoolId) || "{}").email || "")) {
      localStorage.setItem("devgyan_session_profile_v1_" + schoolId, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
    }
    setEditingId(null);
    setNotice(`Updated ${updated.name} (Salary ₹${updated.grossSalary.toLocaleString("en-IN")}, Status ${updated.status}).`);
    refresh();
  };

  const removeEmployee = (emp: StaffMemberRecord) => {
    deleteStaffMember(schoolId, emp.id);
    setNotice(`Removed ${emp.name} (${emp.employeeId}) from ${schoolName} directory.`);
    refresh();
  };

  const decideLeave = (leaveId: string, status: "APPROVED" | "REJECTED") => {
    const reason = (rejectReasons[leaveId] || "").trim();
    if (status === "REJECTED" && !reason) {
      setNotice("Rejection reason is mandatory before rejecting a leave.");
      return;
    }
    const all = loadLeaveRequests();
    const next = all.map((l) =>
      l.id === leaveId
        ? {
            ...l,
            status,
            rejectionReason: status === "REJECTED" ? reason : undefined,
            reviewedBy: actorName || "Principal",
            reviewedAt: new Date().toISOString(),
          }
        : l
    );
    saveLeaveRequests(next);
    setNotice(`Leave ${status.toLowerCase()} for ${schoolName}.`);
    refresh();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-4 space-y-4">
      <div className="rounded-2xl border border-cyan-800/60 bg-slate-950/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cyan-400">
              Full Campus Authority • {schoolName}
            </p>
            <h2 className="text-base font-semibold text-white">
              Employee Directory, Salary & Leave Control ({staff.length})
            </h2>
          </div>
          <span className="rounded bg-emerald-950 border border-emerald-700/60 px-3 py-1 text-xs text-emerald-200">
            View • Edit • Salary • Leave • Delete
          </span>
        </div>

        {notice && (
          <div className="rounded-lg border border-cyan-700/60 bg-cyan-950/40 px-3 py-2 text-xs text-cyan-200">
            {notice}
          </div>
        )}

        <div className="space-y-3">
          {enriched.length === 0 ? (
            <p className="text-xs text-slate-400">
              No employees registered in {schoolName} yet. Complete token registration above or onboard staff.
            </p>
          ) : (
            enriched.map(({ emp, empLeaves, taken, pending, remaining, gross, epf, net }) => {
              const canSee = canInspectMember(role, actorName, emp, grantedIds);
              const canManageRow = getRoleRank(role) >= getRoleRank(emp.role);
              const isEditing = editingId === emp.id && canManageRow;
              return (
                <div
                  key={emp.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {emp.name}{" "}
                        <span className="ml-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] text-cyan-300">
                          {emp.role}
                        </span>
                      </div>
                      <div className="text-slate-400">
                        {emp.employeeId} • {emp.designation} • {emp.department} • {emp.email} • {emp.phone}
                      </div>
                      {canSee ? (
                        <div className="text-slate-400 mt-0.5">
                          Qualification: {emp.qualification} • Exp: {emp.experience} • Workload: {emp.workload} • Classes: {emp.classesAssigned} • Joined: {emp.joiningDate}
                        </div>
                      ) : (
                        <div className="text-amber-300/90 mt-0.5">
                          Higher-authority record locked until Principal grants access.
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/staff-management?edit=${encodeURIComponent(emp.id)}&school=${encodeURIComponent(schoolId)}`}
                        className="rounded border border-cyan-600/70 bg-cyan-950/60 px-3 py-1 text-cyan-200 hover:bg-cyan-900/60"
                      >
                        Edit in Staff Mgmt
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeEmployee(emp)}
                        className="rounded border border-rose-700/70 bg-rose-950/60 px-3 py-1 text-rose-200 hover:bg-rose-900/60"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 md:grid-cols-6">
                    <div className="rounded bg-slate-950/80 p-2 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Gross Salary</div>
                      <div className="font-semibold text-white">₹{gross.toLocaleString("en-IN")}</div>
                    </div>
                    <div className="rounded bg-slate-950/80 p-2 border border-slate-800">
                      <div className="text-[10px] text-slate-400">EPF (12%)</div>
                      <div className="font-semibold text-amber-300">-₹{epf.toLocaleString("en-IN")}</div>
                    </div>
                    <div className="rounded bg-slate-950/80 p-2 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Net Payable</div>
                      <div className="font-semibold text-emerald-300">₹{net.toLocaleString("en-IN")}</div>
                    </div>
                    <div className="rounded bg-slate-950/80 p-2 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Leave Taken</div>
                      <div className="font-semibold text-sky-300">{taken}d</div>
                    </div>
                    <div className="rounded bg-slate-950/80 p-2 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Pending</div>
                      <div className="font-semibold text-amber-300">{pending}d</div>
                    </div>
                    <div className="rounded bg-slate-950/80 p-2 border border-slate-800">
                      <div className="text-[10px] text-slate-400">Remaining ({ANNUAL_LEAVE_QUOTA}d)</div>
                      <div className="font-semibold text-cyan-300">{remaining}d</div>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-4 pt-2 border-t border-slate-800">
                      <input
                        type="text"
                        value={draft.name || ""}
                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                        placeholder="Full Name"
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        value={draft.designation || ""}
                        onChange={(e) => setDraft((d) => ({ ...d, designation: e.target.value }))}
                        placeholder="Designation"
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        value={draft.department || ""}
                        onChange={(e) => setDraft((d) => ({ ...d, department: e.target.value }))}
                        placeholder="Department"
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="number"
                        value={draft.grossSalary ?? 0}
                        onChange={(e) => setDraft((d) => ({ ...d, grossSalary: Number(e.target.value) || 0 }))}
                        placeholder="Gross Salary"
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        value={draft.qualification || ""}
                        onChange={(e) => setDraft((d) => ({ ...d, qualification: e.target.value }))}
                        placeholder="Qualification"
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        value={draft.workload || ""}
                        onChange={(e) => setDraft((d) => ({ ...d, workload: e.target.value }))}
                        placeholder="Workload"
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                      <select
                        value={draft.status || "Active"}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, status: e.target.value === "On Leave" ? "On Leave" : "Active" }))
                        }
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="rounded bg-cyan-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-cyan-400"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}

                  {empLeaves.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                      <div className="text-[11px] font-medium text-slate-300">Leave Requests</div>
                      {empLeaves.map((lv) => (
                        <div
                          key={lv.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-950/70 px-3 py-2"
                        >
                          <div>
                            <span className="text-white">{lv.days}d</span> [{lv.fromDate} → {lv.toDate}] — {lv.reason}{" "}
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-amber-200">
                              {lv.status}
                            </span>
                            {lv.rejectionReason && (
                              <span className="ml-2 text-rose-300">Reason: {lv.rejectionReason}</span>
                            )}
                          </div>
                          {lv.status === "PENDING" && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => decideLeave(lv.id, "APPROVED")}
                                className="rounded bg-emerald-600 px-2.5 py-1 text-white"
                              >
                                Approve
                              </button>
                              <input
                                type="text"
                                value={rejectReasons[lv.id] || ""}
                                onChange={(e) =>
                                  setRejectReasons((prev) => ({ ...prev, [lv.id]: e.target.value }))
                                }
                                placeholder="Rejection reason"
                                className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                              />
                              <button
                                type="button"
                                onClick={() => decideLeave(lv.id, "REJECTED")}
                                className="rounded bg-rose-600 px-2.5 py-1 text-white"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
