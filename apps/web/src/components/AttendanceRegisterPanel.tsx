"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ACADEMIC_SESSIONS,
  AttendanceEntity,
  AttendanceEntityType,
  AttendanceMonthMap,
  AttendanceStatus,
  computeEntityStats,
  loadSessionAttendance,
  saveSessionAttendance,
} from "@/lib/attendanceStore";

interface Props {
  schoolId: string;
  entityType: AttendanceEntityType;
  title: string;
  entities: AttendanceEntity[];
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
  entityType,
  title,
  entities,
}: Props) {
  const [session, setSession] = useState("2026-27");
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [viewMode, setViewMode] = useState<"daily" | "summary">("daily");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<AttendanceMonthMap>({});
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    setData(loadSessionAttendance(schoolId, entityType, session));
  }, [schoolId, entityType, session]);

  const monthPrefix = selectedDate.slice(0, 7);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entities;
    return entities.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        String(e.meta || "").toLowerCase().includes(q)
    );
  }, [entities, search]);

  const setStatus = (entityId: string, status: AttendanceStatus) => {
    const next: AttendanceMonthMap = {
      ...data,
      [selectedDate]: {
        ...(data[selectedDate] || {}),
        [entityId]: status,
      },
    };
    setData(next);
    saveSessionAttendance(schoolId, entityType, session, next);
    setSavedNotice(`Saved ${selectedDate}`);
    setTimeout(() => setSavedNotice(""), 1500);
  };

  const markAll = (status: AttendanceStatus) => {
    const dayObj: Record<string, AttendanceStatus> = { ...(data[selectedDate] || {}) };
    for (const e of filtered) {
      dayObj[e.id] = status;
    }
    const next: AttendanceMonthMap = { ...data, [selectedDate]: dayObj };
    setData(next);
    saveSessionAttendance(schoolId, entityType, session, next);
    setSavedNotice(`Marked all ${status} for ${selectedDate}`);
    setTimeout(() => setSavedNotice(""), 1800);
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
    ];
    const rows = filtered.map((e) => {
      const m = computeEntityStats(data, e.id, monthPrefix);
      const y = computeEntityStats(data, e.id);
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
      ].join(",");
    });
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${entityType.toLowerCase()}_attendance_${session}_${monthPrefix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-6 rounded-2xl border border-slate-800 bg-[#0B1120] p-5 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-cyan-300">{title}</h2>
          <p className="text-xs text-slate-400">
            Session-wise register & full year history ({session}) • Total: {entities.length}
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

        <div className="flex items-center gap-2">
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
                  <th className="py-2 pr-3">Status ({selectedDate})</th>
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
                const dayStatus = data[selectedDate]?.[e.id];
                const mStats = computeEntityStats(data, e.id, monthPrefix);
                const yStats = computeEntityStats(data, e.id);
                return (
                  <tr key={e.id} className="border-b border-slate-800/60 hover:bg-slate-900/40">
                    <td className="py-2 pr-3 font-mono text-slate-300">{e.id}</td>
                    <td className="py-2 pr-3 font-semibold text-white">{e.name}</td>
                    <td className="py-2 pr-3 text-slate-400">{e.meta || "-"}</td>
                    {viewMode === "daily" ? (
                      <td className="py-2 pr-3">
                        <div className="flex items-center gap-1.5">
                          {(["P", "A", "L", "H"] as AttendanceStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStatus(e.id, st)}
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
    </div>
  );
}
