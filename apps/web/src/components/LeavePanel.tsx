
// PRINCIPAL_TO_DIRECTOR_ROUTING_V1
function resolveLeaveApproverDesk(applicantRole?: string, schoolName?: string) {
  const r = String(applicantRole || "").trim().toUpperCase();
  const campus = schoolName || "Selected Campus";
  if (r === "PRINCIPAL" || r === "VICE_PRINCIPAL") {
    return { desk: "DIRECTOR_DESK", label: `Director / Managing Director Desk (${campus})` };
  }
  return { desk: "PRINCIPAL_DESK", label: `Principal Desk (${campus})` };
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ANNUAL_LEAVE_QUOTA,
  LeaveRequest,
  computeLeaveSummary,
  loadLeaveRequests,
  saveLeaveRequests,
} from "@/lib/leaveWorkflow";

interface LeavePanelProps {
  schoolId: string;
  schoolName: string;
  userEmail: string;
  userName: string;
  userRole: string;
}

const NAME_KEY = "devgyan_faculty_display_name";

function calcInclusiveDays(fromDate: string, toDate: string): number | null {
  if (!fromDate || !toDate) return null;
  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diff = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
  return diff > 0 ? diff : 1;
}

export default function LeavePanel({
  schoolId,
  schoolName,
  userEmail,
  userName,
  userRole,
}: LeavePanelProps) {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [fromDate, setFromDate] = useState("2026-12-28");
  const [toDate, setToDate] = useState("2026-12-30");
  const [days, setDays] = useState<number>(3);
  const [reason, setReason] = useState("");
  const [applicantNameInput, setApplicantNameInput] = useState("");
  const [rejectionDrafts, setRejectionDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  const roleUpper = String(userRole || "TEACHER").toUpperCase();
  const isPrincipalOrAdmin = ["PRINCIPAL", "DIRECTOR", "SUPER_ADMIN", "DEVELOPER"].includes(roleUpper);

  useEffect(() => {
    setRequests(loadLeaveRequests());
    try {
      const saved = localStorage.getItem(NAME_KEY) || "";
      if (saved.trim()) setApplicantNameInput(saved);
      else if (userName && !userName.includes("Pending Setup")) setApplicantNameInput(userName);
    } catch {}

    const onNameEvent = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") setApplicantNameInput(detail);
    };
    window.addEventListener("devgyan-faculty-name-change", onNameEvent);
    return () => window.removeEventListener("devgyan-faculty-name-change", onNameEvent);
  }, [userName]);

  useEffect(() => {
    const computed = calcInclusiveDays(fromDate, toDate);
    if (computed !== null) setDays(computed);
  }, [fromDate, toDate]);

  const effectiveName = (applicantNameInput.trim() || userName || "Faculty Member").trim();

  const summary = useMemo(
    () => computeLeaveSummary(requests, schoolId, userEmail),
    [requests, schoolId, userEmail]
  );

  const schoolQueue = useMemo(
    () => requests.filter((r) => r.schoolId === schoolId),
    [requests, schoolId]
  );

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const computedDays = calcInclusiveDays(fromDate, toDate) ?? Math.max(1, Number(days) || 1);
    if (!fromDate || !toDate || !reason.trim()) {
      setNotice("Please fill From date, To date, and reason.");
      return;
    }
    if (computedDays > summary.remaining) {
      setNotice(`Only ${summary.remaining} leave day(s) remaining out of ${ANNUAL_LEAVE_QUOTA}.`);
      return;
    }
    const item: LeaveRequest = {
      id: `LV-${Date.now()}`,
      schoolId,
      schoolName,
      applicantEmail: userEmail || "pending-setup@local",
      applicantName: effectiveName,
      applicantRole: roleUpper,
      fromDate,
      toDate,
      days: computedDays,
      reason: reason.trim(),
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...requests];
    setRequests(next);
    saveLeaveRequests(next);
    setReason("");
    setNotice(`Leave application (${computedDays} day(s)) sent to ${schoolName} Principal.`);
  };

  const handleDecision = (id: string, decision: "APPROVED" | "REJECTED") => {
    const reasonText = (rejectionDrafts[id] || "").trim();
    if (decision === "REJECTED" && !reasonText) {
      setNotice("Please enter a rejection reason before rejecting.");
      return;
    }
    const next = requests.map((r) =>
      r.id === id
        ? {
            ...r,
            status: decision,
            rejectionReason: decision === "REJECTED" ? reasonText : undefined,
            reviewedBy: effectiveName,
            reviewedAt: new Date().toISOString(),
          }
        : r
    );
    setRequests(next);
    saveLeaveRequests(next);
    setNotice(`Leave request ${decision.toLowerCase()} for ${schoolName}.`);
  };

  const handleClearApplications = () => {
    const remaining = requests.filter((r) => r.schoolId !== schoolId);
    setRequests(remaining);
    saveLeaveRequests(remaining);
    setNotice("Cleared local leave records for this campus.");
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">Leave Balance & Approval Desk</h3>
          <p className="text-xs text-slate-400">
            Scoped to {schoolName} • Annual Quota: {ANNUAL_LEAVE_QUOTA} days
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded bg-emerald-950 px-2.5 py-1 text-emerald-300">
            Remaining: {summary.remaining}
          </span>
          <span className="rounded bg-sky-950 px-2.5 py-1 text-sky-300">
            Taken: {summary.used}
          </span>
          <span className="rounded bg-amber-950 px-2.5 py-1 text-amber-300">
            Pending: {summary.pending}
          </span>
          {schoolQueue.length > 0 && (
            <button
              type="button"
              onClick={handleClearApplications}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-300 hover:text-white"
            >
              Reset Local Queue
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-sky-700/60 bg-sky-950/40 px-3 py-2 text-xs text-sky-200">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={applicantNameInput}
          onChange={(e) => {
            const val = e.target.value;
            setApplicantNameInput(val);
            try {
              if (val.trim()) localStorage.setItem(NAME_KEY, val);
              else localStorage.removeItem(NAME_KEY);
            } catch {}
            window.dispatchEvent(new CustomEvent("devgyan-faculty-name-change", { detail: val }));
          }}
          placeholder="Teacher full name (updates profile)"
          className="w-full max-w-xs rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
        />
      </div>

      <form onSubmit={handleApply} className="grid grid-cols-1 gap-3 md:grid-cols-5">
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        />
        <input
          type="number"
          min={1}
          max={Math.max(1, summary.remaining)}
          value={days}
          onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
          className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          placeholder="Days"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          placeholder="Reason for leave"
        />
        <button
          type="submit"
          className="rounded bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Apply Leave to Principal
        </button>
      </form>

      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-300">
          {isPrincipalOrAdmin ? "Campus Leave Applications" : "My Leave Applications"}
        </div>
        {(isPrincipalOrAdmin ? schoolQueue : summary.requests).length === 0 ? (
          <p className="text-xs text-slate-500">No leave applications recorded yet.</p>
        ) : (
          (isPrincipalOrAdmin ? schoolQueue : summary.requests).map((req) => (
            <div
              key={req.id}
              className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="font-medium text-white">
                  {req.applicantName.includes(req.applicantRole)
                    ? req.applicantName
                    : `${req.applicantName} (${req.applicantRole})`}{" "}
                  • {req.days} day(s) [{req.fromDate} → {req.toDate}]
                </div>
                <div className="text-slate-400">Reason: {req.reason}</div>
                {req.status === "REJECTED" && req.rejectionReason && (
                  <div className="text-rose-300">Rejection Reason: {req.rejectionReason}</div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-800 px-2 py-1 text-slate-200">{req.status}</span>
                {isPrincipalOrAdmin && req.status === "PENDING" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDecision(req.id, "APPROVED")}
                      className="rounded bg-emerald-600 px-2.5 py-1 text-white"
                    >
                      Approve
                    </button>
                    <input
                      type="text"
                      value={rejectionDrafts[req.id] || ""}
                      onChange={(e) =>
                        setRejectionDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder="Rejection reason"
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleDecision(req.id, "REJECTED")}
                      className="rounded bg-rose-600 px-2.5 py-1 text-white"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
