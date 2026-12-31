"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTenant } from "@/context/TenantContext";
import {
  ACADEMIC_SESSIONS,
  AttendanceAuditEntry,
  AttendanceCellRecord,
  AttendanceEntity,
  AttendanceEntityType,
  AttendanceMonthMap,
  AttendanceStatus,
  AuditActor,
  canConfigureCampusGeo,
  canMarkStaffAttendance,
  canMarkStudentAttendance,
  computeEntityStats,
  loadSessionAttendance,
  normalizeCell,
  saveSessionAttendance,
} from "@/lib/attendanceStore";
import SelfAttendanceGeoModal from "@/components/SelfAttendanceGeoModal";

interface Props {
  schoolId: string;
  selectedClass?: string;
  classStudents?: Array<{ id?: string; srNo?: string; admissionNo?: string; name?: string; className?: string; class?: string }>;
  entityType: AttendanceEntityType;
  title: string;
  entities: AttendanceEntity[];
  staffList?: Array<any>;
}

const STATUS_BADGE: Record<AttendanceStatus, string> = {
  P: "bg-emerald-600/30 border-emerald-500 text-emerald-200",
  A: "bg-rose-600/30 border-rose-500 text-rose-200",
  L: "bg-amber-600/30 border-amber-500 text-amber-200",
  H: "bg-slate-600/40 border-slate-500 text-slate-200",
};

const TODAY = new Date().toISOString().slice(0, 10);

export default function AttendanceRegisterPanel({
  schoolId,
  selectedClass,
  classStudents,
  entityType,
  entities,
  title,
  staffList,
}: Props) {
  const { currentUser } = useTenant();

  const actor: AuditActor | null = currentUser
    ? {
        id: currentUser.id || currentUser.email,
        name: currentUser.name,
        role: currentUser.role,
        schoolId: currentUser.schoolId,
      }
    : null;

  const [session, setSession] = useState("2026-27");
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [viewMode, setViewMode] = useState<"daily" | "summary">("daily");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<AttendanceMonthMap>({});
  const [savedNotice, setSavedNotice] = useState("");
  const [errorNotice, setErrorNotice] = useState("");
  const [geoTargetEntity, setGeoTargetEntity] = useState<AttendanceEntity | null>(null);
  const [showGeoSetupOnly, setShowGeoSetupOnly] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<{
    name: string;
    record: AttendanceCellRecord;
  } | null>(null);

  useEffect(() => {
    setData(loadSessionAttendance(schoolId, entityType, session));
  }, [schoolId, entityType, session]);


  const matchesSelectedClassRoster = (row: any) => {
    if (entityType !== "STUDENT") return true;
    const sel = String(selectedClass || "").trim().toLowerCase();
    if (!sel || sel === "all" || sel.startsWith("all classes")) return true;
    const roster = Array.isArray(classStudents) ? classStudents : [];
  // ATTENDANCE_MERGE_STAFFLIST_V63
  if (entityType === ('staff' as any) && Array.isArray(staffList) && staffList.length > 0) {
    const __seen = new Set((roster as any[]).map((x: any) => String(x?.email || x?.id || "").toLowerCase()));
    for (const st of staffList) {
      const __key = String(st?.email || st?.id || "").toLowerCase();
      if (__key && !__seen.has(__key)) {
        __seen.add(__key);
        (roster as any[]).push({
          id: st.id,
          name: st.name,
          role: [st.designation || "Faculty / Staff", st.classTeacherOf || st.assignedClass ? `CT: ${st.classTeacherOf || st.assignedClass}` : "", st.phone && st.phone !== "N/A" ? st.phone : ""].filter(Boolean).join(" • "),
          department: st.dept || st.department || "General",
          email: st.email || "",
          schoolId: st.schoolId || schoolId,
        });
      }
    }
  }
  // FULL_SCHOOL_ATTENDANCE_ROSTER_V2

    const rosterIds = new Set(
      roster.flatMap((st: any) => [st?.id, st?.srNo, st?.admissionNo].filter(Boolean).map((v: any) => String(v).toLowerCase()))
    );
    const rosterNames = new Set(
      roster.map((st: any) => String(st?.name || "").trim().toLowerCase()).filter(Boolean)
    );
    const rowIds = [row?.studentId, row?.id, row?.srNo, row?.admissionNo].filter(Boolean).map((v: any) => String(v).toLowerCase());
    const rowName = String(row?.name || "").trim().toLowerCase();
    const rowClass = String(row?.className || row?.class || row?.grade || "").trim().toLowerCase();
    if (rosterIds.size > 0 || rosterNames.size > 0) {
      return rowIds.some((id) => rosterIds.has(id)) || (rowName && rosterNames.has(rowName));
    }
    return rowClass ? rowClass.includes(sel) || sel.includes(rowClass) : false;
  };

  const monthPrefix = selectedDate.slice(0, 7);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const classScoped = entityType === "STUDENT" ? entities.filter((r: any) => matchesSelectedClassRoster(r)) : entities;
    if (!q) return classScoped;
    return classScoped.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        String(e.meta || "").toLowerCase().includes(q)
    );
  }, [entities, search, entityType, selectedClass, classStudents]);

  const commitCell = (
    entityId: string,
    status: AttendanceStatus,
    mode: AttendanceAuditEntry["mode"],
    extra?: { distanceMeters?: number; selfieDataUrl?: string }
  ) => {
    if (!actor) return;
    const prev = normalizeCell(data[selectedDate]?.[entityId]);
    const entry: AttendanceAuditEntry = {
      status,
      updatedById: actor.id,
      updatedByName: actor.name,
      updatedByRole: actor.role,
      updatedAt: new Date().toLocaleString("en-IN"),
      mode,
      ...extra,
    };
    const nextCell: AttendanceCellRecord = {
      ...entry,
      history: prev ? [prev, ...(prev.history || [])].slice(0, 10) : [],
    };
    const next: AttendanceMonthMap = {
      ...data,
      [selectedDate]: {
        ...(data[selectedDate] || {}),
        [entityId]: nextCell,
      },
    };
    setData(next);
    saveSessionAttendance(schoolId, entityType, session, next);
    setErrorNotice("");
    setSavedNotice(`Saved by ${actor.name} (${actor.id})`);
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleStatusClick = (entity: AttendanceEntity, status: AttendanceStatus) => {
    setErrorNotice("");
    if (!actor) {
      setErrorNotice("Please sign in first to mark attendance.");
      return;
    }

    if (entityType === "STUDENT") {
      if (!canMarkStudentAttendance(actor, schoolId)) {
        setErrorNotice("Only Teacher or higher post from this school can update student attendance.");
        return;
      }
      commitCell(entity.id, status, "SENIOR_OVERRIDE");
      return;
    }

    const perm = canMarkStaffAttendance(actor, schoolId, entity);
    if (!perm.allowed) {
      setErrorNotice(perm.reason || "Not authorized.");
      return;
    }

    // Self attendance requires live Camera + 500m GPS verification
    if (perm.isSelf && status === "P") {
      setGeoTargetEntity(entity);
      return;
    }

    commitCell(entity.id, status, perm.isSelf ? "SELF_CAM_GPS" : "SENIOR_OVERRIDE");
  };

  const markAll = (status: AttendanceStatus) => {
    if (!actor) {
      setErrorNotice("Please sign in first.");
      return;
    }
    if (entityType === "STUDENT" && !canMarkStudentAttendance(actor, schoolId)) {
      setErrorNotice("Only Teacher or higher post from this school can bulk mark.");
      return;
    }
    const dayObj = { ...(data[selectedDate] || {}) };
    for (const e of filtered) {
      if (entityType === "STAFF") {
        const perm = canMarkStaffAttendance(actor, schoolId, e);
        if (!perm.allowed || perm.isSelf) continue;
      }
      const prev = normalizeCell(dayObj[e.id]);
      const entry: AttendanceAuditEntry = {
        status,
        updatedById: actor.id,
        updatedByName: actor.name,
        updatedByRole: actor.role,
        updatedAt: new Date().toLocaleString("en-IN"),
        mode: "BULK",
      };
      dayObj[e.id] = {
        ...entry,
        history: prev ? [prev, ...(prev.history || [])].slice(0, 10) : [],
      };
    }
    const next: AttendanceMonthMap = { ...data, [selectedDate]: dayObj };
    setData(next);
    saveSessionAttendance(schoolId, entityType, session, next);
    setSavedNotice(`Bulk updated by ${actor.name} (${actor.id})`);
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const exportCsv = () => {
    const header = [
      "ID",
      "Name",
      "Details",
      "Month_P",
      "Month_A",
      "Month_L",
      "Month_%",
      "Session_P",
      "Session_A",
      "Session_L",
      "Session_%",
      "Last_Updated_By",
    ];
    // ATTENDANCE_FULL_ROSTER_V65
  const __fullFiltered = (() => {
    const base = Array.isArray(filtered) ? filtered : [];
    if (String(entityType || "").toLowerCase() !== "staff" || !Array.isArray(staffList) || staffList.length === 0) {
      return base;
    }
    const map = new Map<string, any>();
    for (const r of base as any[]) {
      const k = String(r?.email || r?.id || "").toLowerCase();
      if (k) map.set(k, r);
    }
    for (const st of staffList) {
      const k = String(st?.email || st?.id || "").toLowerCase();
      if (k && !map.has(k)) {
        const clsTag = st?.classTeacherOf || st?.assignedClass || (st?.isClassTeacher ? "Class Teacher" : "");
        map.set(k, {
          id: st.id,
          name: st.name,
          role: [st.designation || "Faculty / Staff", st.classTeacherOf || st.assignedClass ? `CT: ${st.classTeacherOf || st.assignedClass}` : "", st.phone && st.phone !== "N/A" ? `Ph: ${st.phone}` : ""].filter(Boolean).join(" • ") /* ATTENDANCE_CT_PHONE_V66 */,
          department: st.dept || st.department || "General",
          email: st.email || "",
          schoolId: st.schoolId || schoolId,
        });
      }
    }
    return Array.from(map.values());
  })();
  // ATT_HYDRATE_CT_PHONE_V68
  const rows = (__fullFiltered).map((e) => {
    const __match = Array.isArray(staffList)
      ? staffList.find((st: any) => String(st?.email || st?.id || "").toLowerCase() === String((e as any)?.email || (e as any)?.id || "").toLowerCase())
      : null;
    const __ct = (__match as any)?.classTeacherOf || (__match as any)?.assignedClass || ((__match as any)?.isClassTeacher ? "Class Teacher" : "");
    const __ph = (__match as any)?.phone || (__match as any)?.primaryPhone || "";
    const __meta = [__ct ? `CT: ${__ct}` : "", __ph && __ph !== "N/A" ? `Ph: ${__ph}` : ""].filter(Boolean).join(" • ");
    const __baseRole = ($2 as any)?.role || ($2 as any)?.designation || "Faculty / Staff";
    const __displayRole = [__baseRole, __meta].filter(Boolean).join(" • "); /* ATT_RENDER_META_V69 */
      const m = computeEntityStats(data, e.id, monthPrefix);
      const y = computeEntityStats(data, e.id);
      const rec = normalizeCell(data[selectedDate]?.[e.id]);
      const audit = rec ? `${rec.updatedByName} (${rec.updatedById})` : "-";
      return [
        e.id,
        `"${e.name.replace(/"/g, '""')}"`,
        `"${String(e.meta || "").replace(/"/g, '""')}"`,
        m.P,
        m.A,
        m.L,
        `${m.pct}%`,
        y.P,
        y.A,
        y.L,
        `${y.pct}%`,
        `"${audit}"`,
      ].join(",");
    });
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${schoolId}_${entityType.toLowerCase()}_attendance_${session}_${monthPrefix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };


  const __externalRoster = Array.isArray({ schoolId, selectedClass, classStudents, entityType, entities, title, staffList }?.staffList) ? { schoolId, selectedClass, classStudents, entityType, entities, title, staffList }.staffList : [];
  return (
    <div className="mt-6 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-cyan-300">{title}</h2>
          <p className="text-xs text-slate-400">
            School-isolated ({schoolId}) • Session {session} • Audit Logged (ID + Name + Role) • Student: Teacher+ | Staff: Self (Cam+500m GPS) or Senior Post
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={session}
            onChange={(e) => setSession(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
          >
            {ACADEMIC_SESSIONS.map((s) => (
              <option key={s} value={s}>
                Session {s}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
          />

          <button
            type="button"
            onClick={() => setViewMode(viewMode === "daily" ? "summary" : "daily")}
            className="rounded-lg border border-cyan-700 bg-cyan-950/60 px-3 py-1.5 font-semibold text-cyan-300 hover:bg-cyan-900/60"
          >
            {viewMode === "daily" ? "View Session Summary" : "Back to Daily Mark"}
          </button>

                    {entityType === "STAFF" && actor && (
            <button
              type="button"
              onClick={() => {
                setShowGeoSetupOnly(false);
                setGeoTargetEntity({
                  id: actor.id,
                  name: actor.name,
                  role: actor.role,
                  meta: "Self Attendance",
                });
              }}
              className="rounded-lg border border-amber-600 bg-amber-950/50 px-3 py-1.5 font-semibold text-amber-300 hover:bg-amber-900/50"
            >
              Self Check-In (Cam + 500m GPS)
            </button>
          )}
          {entityType === "STAFF" && actor && canConfigureCampusGeo(actor, schoolId) && (
            <button
              type="button"
              onClick={() => {
                setShowGeoSetupOnly(true);
                setGeoTargetEntity({
                  id: actor.id,
                  name: actor.name,
                  role: actor.role,
                  meta: "Geo Config",
                });
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-slate-200 hover:border-cyan-500"
            >
              School Geo Setup
            </button>
          )}
<button
            type="button"
            onClick={exportCsv}
            className="rounded-lg border border-emerald-700 bg-emerald-950/50 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-900/50"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, ID, class or department..."
          className="w-full max-w-xs rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-white"
        />

        <div className="flex flex-wrap items-center gap-2">
          {errorNotice && <span className="text-rose-400 font-semibold">{errorNotice}</span>}
          {savedNotice && <span className="text-emerald-400 font-mono">{savedNotice}</span>}
          {viewMode === "daily" && (
            <>
              <button
                type="button"
                onClick={() => markAll("P")}
                className="rounded bg-emerald-700/80 px-2.5 py-1 font-semibold hover:bg-emerald-600"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => markAll("H")}
                className="rounded bg-slate-700 px-2.5 py-1 font-semibold hover:bg-slate-600"
              >
                Holiday
              </button>
            </>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
          No records available yet for attendance. Add records above first.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Details</th>
                {viewMode === "daily" ? (
                  <>
                    <th className="py-2 pr-3">Status ({selectedDate})</th>
                    <th className="py-2 pr-3">Updated By (Audit Trail)</th>
                  </>
                ) : (
                  <>
                    <th className="py-2 pr-3">Month ({monthPrefix}) P/A/L</th>
                    <th className="py-2 pr-3">Month %</th>
                    <th className="py-2 pr-3">Session ({session}) P/A/L</th>
                    <th className="py-2 pr-3">Session %</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => {
                const cellRec = normalizeCell(data[selectedDate]?.[e.id]);
                const dayStatus = cellRec?.status;
                const mStats = computeEntityStats(data, e.id, monthPrefix);
                const yStats = computeEntityStats(data, e.id);
                return (
                  <tr key={e.id} className="border-b border-slate-800/60 hover:bg-slate-900/40">
                    <td className="py-2 pr-3 font-mono text-slate-300">{e.id}</td>
                    <td className="py-2 pr-3 font-semibold text-white">{e.name}</td>
                    <td className="py-2 pr-3 text-slate-400">{e.meta || "-"}</td>
                    {viewMode === "daily" ? (
                      <>
                        <td className="py-2 pr-3">
                          <div className="flex items-center gap-1.5">
                            {(["P", "A", "L", "H"] as AttendanceStatus[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleStatusClick(e, st)}
                                className={`rounded border px-2 py-0.5 font-bold transition-all ${
                                  dayStatus === st
                                    ? STATUS_BADGE[st]
                                    : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-2 pr-3">
                          {cellRec ? (
                            <div className="flex items-center gap-2">
                              <div>
                                <div className="text-[11px] text-cyan-300 font-semibold">
                                  {cellRec.updatedByName} ({cellRec.updatedById})
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {cellRec.updatedByRole} • {cellRec.mode === "SELF_CAM_GPS" ? `CAM+GPS ${cellRec.distanceMeters ?? 0}m` : cellRec.mode} • {cellRec.updatedAt}
                                </div>
                              </div>
                              {cellRec.history && cellRec.history.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setHistoryTarget({ name: e.name, record: cellRec })}
                                  className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-amber-300 hover:border-amber-500"
                                >
                                  Log ({cellRec.history.length})
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500 text-[11px]">Not marked yet</span>
                          )}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-2 pr-3 font-mono text-slate-200">
                          {mStats.P} / {mStats.A} / {mStats.L}
                        </td>
                        <td className="py-2 pr-3 font-bold text-cyan-300">{mStats.pct}%</td>
                        <td className="py-2 pr-3 font-mono text-slate-200">
                          {yStats.P} / {yStats.A} / {yStats.L}
                        </td>
                        <td className="py-2 pr-3 font-bold text-emerald-300">{yStats.pct}%</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {geoTargetEntity && actor && (
        <SelfAttendanceGeoModal
          schoolId={schoolId}
          actorId={actor.id}
          actorName={actor.name}
          canEditConfig={canConfigureCampusGeo(actor, schoolId)}
          onClose={() => setGeoTargetEntity(null)}
          onVerifiedMark={({ distanceMeters, selfieDataUrl }) => {
            commitCell(geoTargetEntity.id, "P", "SELF_CAM_GPS", {
              distanceMeters,
              selfieDataUrl,
            });
            setGeoTargetEntity(null);
          }}
        />
      )}

      {historyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0B1120] p-5 text-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="font-bold text-cyan-300">Audit History — {historyTarget.name}</h4>
              <button
                type="button"
                onClick={() => setHistoryTarget(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {[historyTarget.record, ...(historyTarget.record.history || [])].map((h, i) => (
                <div key={i} className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                  <div className="font-semibold text-white">
                    Status: <span className="text-cyan-300">{h.status}</span> • By {h.updatedByName} ({h.updatedById}) [{h.updatedByRole}]
                  </div>
                  <div className="text-slate-400">
                    {h.mode} {h.distanceMeters !== undefined ? `• ${h.distanceMeters}m` : ""} • {h.updatedAt}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
