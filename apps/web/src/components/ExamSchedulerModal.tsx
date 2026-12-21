"use client";

import React, { useState } from "react";
import {
  ALL_SCHOOL_CLASSES,
  EXAM_SESSION_OPTIONS,
  formatTimeRange,
  generateExamSchedule,
  getDefaultDurationForExam,
  type ExamDateSheetRow,
  type RoomMatrixConfig,
  type SchedulerConfig,
  type SeatingAllocationRow,
} from "../lib/examScheduler";

interface Props {
  open: boolean;
  onClose: () => void;
  initialConfig: SchedulerConfig;
  onGenerated: (payload: {
    config: SchedulerConfig;
    dateSheet: ExamDateSheetRow[];
    seatingPlan: SeatingAllocationRow[];
  }) => void;
}

const HOURS_12 = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
const MINUTES_OPTS = ["00", "15", "30", "45"];

function split24To12(startTime: string): { hour: string; minute: string; period: "AM" | "PM" } {
  const [hStr, mStr] = (startTime || "09:30").split(":");
  const h24 = Number(hStr);
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const minute = MINUTES_OPTS.includes(mStr) ? mStr : "30";
  return { hour: String(h12).padStart(2, "0"), minute, period };
}

function join12To24(hour: string, minute: string, period: "AM" | "PM"): string {
  let h = Number(hour) || 9;
  if (period === "PM" && h < 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${minute}`;
}

export default function ExamSchedulerModal({
  open,
  onClose,
  initialConfig,
  onGenerated,
}: Props) {
  const initialTimeParts = split24To12(initialConfig.startTime || "09:30");

  const [examType, setExamType] = useState(initialConfig.examType || "Half Yearly Examination");
  const [customExamName, setCustomExamName] = useState(initialConfig.customExamName || "");
  const [startDate, setStartDate] = useState(initialConfig.startDate);
  const [startHour, setStartHour] = useState(initialTimeParts.hour);
  const [startMinute, setStartMinute] = useState(initialTimeParts.minute);
  const [startPeriod, setStartPeriod] = useState<"AM" | "PM">(initialTimeParts.period);
  const [durationHours, setDurationHours] = useState<number>(initialConfig.durationHours || 3);
  const [includePracticalDay, setIncludePracticalDay] = useState<boolean>(
    initialConfig.includePracticalDay ?? true
  );
  const [classes, setClasses] = useState<string[]>(initialConfig.classes);
  const [studentsPerClass, setStudentsPerClass] = useState(String(initialConfig.studentsPerClass));
  const [seatCapacityPerRoom, setSeatCapacityPerRoom] = useState<number>(32);
  const [totalStudents, setTotalStudents] = useState<number>(() =>
    Math.max(32, (initialConfig.classes.length || 4) * (initialConfig.studentsPerClass || 32))
  );
  const [defaultTeachersPerRoom, setDefaultTeachersPerRoom] = useState<number>(
    initialConfig.defaultTeachersPerRoom || 1
  );
  const [roomCount, setRoomCount] = useState<number>(initialConfig.rooms.length || 4);
  const [rooms, setRooms] = useState<RoomMatrixConfig[]>(
    initialConfig.rooms.map((r) => ({
      ...r,
      rows: r.rows || 4,
      columns: r.columns || 4,
      studentsPerBench: r.studentsPerBench || 2,
      teachersPerRoom: r.teachersPerRoom || initialConfig.defaultTeachersPerRoom || 1,
      capacity: (r.rows || 4) * (r.columns || 4) * (r.studentsPerBench || 2),
    }))
  );

  if (!open) return null;

  const startTime24 = join12To24(startHour, startMinute, startPeriod);

  const handleExamTypeChange = (val: string) => {
    setExamType(val);
    setDurationHours(getDefaultDurationForExam(val));
  };

  const toggleClass = (cls: string) => {
    setClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  
  const applyTotalStudentsAutoRooms = (nextTotalStudents: number, nextPerRoom: number) => {
    const safeTotal = Math.max(1, Number(nextTotalStudents) || 1);
    const safePerRoom = Math.max(8, Number(nextPerRoom) || 32);
    const neededRooms = Math.max(1, Math.min(30, Math.ceil(safeTotal / safePerRoom)));
    setTotalStudents(safeTotal);
    setSeatCapacityPerRoom(safePerRoom);
    setRoomCount(neededRooms);
    setRooms((prev) => {
      const next = [...prev];
      while (next.length < neededRooms) {
        const idx = next.length + 1;
        next.push({
          id: "room-" + Date.now() + "-" + idx,
          roomLabel: String(17 + idx),
          rows: 4,
          columns: 4,
          studentsPerBench: 2,
          teachersPerRoom: defaultTeachersPerRoom,
          capacity: safePerRoom,
        });
      }
      return next.slice(0, neededRooms).map((r) => ({
        ...r,
        rows: 4,
        columns: 4,
        studentsPerBench: 2,
        capacity: safePerRoom,
      }));
    });
  };

  const handleRoomCountChange = (val: number) => {
    const count = Math.max(1, Math.min(25, val || 1));
    setRoomCount(count);
    setRooms((prev) => {
      const next = [...prev];
      while (next.length < count) {
        const idx = next.length + 1;
        next.push({
          id: `room-${Date.now()}-${idx}`,
          roomLabel: `Room ${17 + idx}`,
          rows: 4,
          columns: 4,
          studentsPerBench: 2,
          teachersPerRoom: defaultTeachersPerRoom,
          capacity: 32,
        });
      }
      return next.slice(0, count);
    });
  };

  const applyDefaultTeachersToAllRooms = (count: number) => {
    const safe = Math.max(1, Math.min(10, count || 1));
    setDefaultTeachersPerRoom(safe);
    setRooms((prev) => prev.map((r) => ({ ...r, teachersPerRoom: safe })));
  };

  const updateRoom = (index: number, patch: Partial<RoomMatrixConfig>) => {
    setRooms((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        const merged = { ...r, ...patch };
        merged.capacity = Math.max(
          1,
          (Number(merged.rows) || 4) *
            (Number(merged.columns) || 4) *
            (Number(merged.studentsPerBench) || 2)
        );
        return merged;
      })
    );
  };

  const totalRoomCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const computedTitle =
    examType === "Others"
      ? customExamName.trim() || "Custom School Examination"
      : examType;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const config: SchedulerConfig = {
      examType,
      customExamName: customExamName.trim(),
      examTitle: computedTitle,
      startDate,
      startTime: startTime24,
      durationHours,
      timeSlot: formatTimeRange(startTime24, durationHours),
      includePracticalDay,
      classes: classes.length > 0 ? classes : ["Grade 9", "Grade 10"],
      studentsPerClass: Math.max(5, Number(studentsPerClass) || 30),
      roomCount: rooms.length,
      defaultTeachersPerRoom,
      rooms,
    };

    const result = generateExamSchedule(config);
    onGenerated({ config, ...result });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0B1120] border border-gray-700 rounded-2xl max-w-4xl w-full p-6 text-xs text-white space-y-5 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-cyan-300">
              Auto-Generate Date Sheet, Seating &amp; Duty List
            </h3>
            <p className="text-[11px] text-gray-400">
              Default: 4 Rows × 4 Columns × 2 Students/Bench (32 seats/room). Easy mouse time dropdowns.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white text-base">
            ✕
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5">
          {/* Exam Session, Start Date & Easy Mouse Time Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-gray-300 mb-1">Examination Session *</label>
              <select
                value={examType}
                onChange={(e) => handleExamTypeChange(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
              >
                {EXAM_SESSION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-cyan-200"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Start Time (Click Dropdown)</label>
              <div className="flex items-center gap-1">
                <select
                  aria-label="Start Hour"
                  value={startHour}
                  onChange={(e) => setStartHour(e.target.value)}
                  className="rounded-lg border border-cyan-700/60 bg-[#030712] px-2 py-2 font-mono text-cyan-200"
                >
                  {HOURS_12.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
                <span className="text-gray-400 font-bold">:</span>
                <select
                  aria-label="Start Minute"
                  value={startMinute}
                  onChange={(e) => setStartMinute(e.target.value)}
                  className="rounded-lg border border-cyan-700/60 bg-[#030712] px-2 py-2 font-mono text-cyan-200"
                >
                  {MINUTES_OPTS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select
                  aria-label="AM or PM"
                  value={startPeriod}
                  onChange={(e) => setStartPeriod(e.target.value as "AM" | "PM")}
                  className="rounded-lg border border-cyan-700/60 bg-[#030712] px-2 py-2 font-mono text-cyan-200"
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] text-gray-400">Duration:</span>
                <button
                  type="button"
                  onClick={() => setDurationHours((h) => Math.max(0.5, Number((h - 0.5).toFixed(1))))}
                  className="px-2 py-0.5 rounded bg-gray-800 border border-gray-700 hover:bg-gray-700 font-bold"
                >
                  −
                </button>
                <span className="font-mono text-emerald-300 font-bold">{durationHours}h</span>
                <button
                  type="button"
                  onClick={() => setDurationHours((h) => Math.min(5, Number((h + 0.5).toFixed(1))))}
                  className="px-2 py-0.5 rounded bg-gray-800 border border-gray-700 hover:bg-gray-700 font-bold"
                >
                  +
                </button>
                <span className="text-[10px] text-gray-400 font-mono ml-auto">
                  {formatTimeRange(startTime24, durationHours)}
                </span>
              </div>
            </div>
          </div>

          {examType === "Others" && (
            <div>
              <label className="block text-amber-300 mb-1">Custom Examination Name *</label>
              <input
                type="text"
                required
                value={customExamName}
                onChange={(e) => setCustomExamName(e.target.value)}
                placeholder="e.g. Monthly Class Assessment 2026-27"
                className="w-full rounded-lg border border-amber-600/70 bg-[#030712] px-3 py-2 text-white"
              />
            </div>
          )}

          {/* Classes Nursery to 12th */}
          <div className="space-y-2 rounded-xl border border-gray-800 bg-slate-900/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-semibold text-gray-200">
                Include / Exclude Classes (Nursery to 12th) — {classes.length} Selected
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setClasses([...ALL_SCHOOL_CLASSES])}
                  className="px-2.5 py-1 rounded bg-cyan-950 border border-cyan-700/60 text-cyan-300 text-[11px]"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setClasses([])}
                  className="px-2.5 py-1 rounded bg-gray-800 border border-gray-700 text-gray-300 text-[11px]"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {ALL_SCHOOL_CLASSES.map((cls) => {
                const checked = classes.includes(cls);
                return (
                  <label
                    key={cls}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer select-none ${
                      checked
                        ? "bg-cyan-500/15 border-cyan-500/60 text-cyan-200"
                        : "bg-[#030712] border-gray-800 text-gray-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleClass(cls)}
                      className="accent-cyan-400"
                    />
                    <span>{cls}</span>
                  </label>
                );
              })}
            </div>

            <label className="flex items-center gap-2 pt-1 text-emerald-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includePracticalDay}
                onChange={(e) => setIncludePracticalDay(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Allocate dedicated Practical Day for Computer/IT, Music/Yoga, Drawing &amp; Science Labs</span>
            </label>
          </div>

          {/* Room Setup Matrix + Teachers per Room */}
          <div className="space-y-3 rounded-xl border border-gray-800 bg-slate-900/50 p-3.5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-end gap-3">
                
                <div>
                  <label className="block text-cyan-300 mb-1">Total Students</label>
                  <input
                    type="number"
                    min="1"
                    max="2000"
                    value={totalStudents}
                    onChange={(e) => applyTotalStudentsAutoRooms(Number(e.target.value), seatCapacityPerRoom)}
                    className="w-28 rounded-lg border border-cyan-700/70 bg-[#030712] px-3 py-1.5 font-mono text-cyan-200"
                  />
                </div>
                <div>
                  <label className="block text-emerald-300 mb-1">Seats / Room (Default 32)</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => applyTotalStudentsAutoRooms(totalStudents, seatCapacityPerRoom - 4)}
                      className="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 font-bold"
                    >
                      −
                    </button>
                    <span className="font-mono text-emerald-300 font-bold min-w-[36px] text-center">
                      {seatCapacityPerRoom}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyTotalStudentsAutoRooms(totalStudents, seatCapacityPerRoom + 4)}
                      className="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 mb-1">Auto Rooms Needed</label>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    value={roomCount}
                    onChange={(e) => handleRoomCountChange(Number(e.target.value))}
                    className="w-24 rounded-lg border border-gray-700 bg-[#030712] px-3 py-1.5 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Students / Class</label>
                  <input
                    type="number"
                    min="5"
                    max="200"
                    value={studentsPerClass}
                    onChange={(e) => setStudentsPerClass(e.target.value)}
                    className="w-24 rounded-lg border border-gray-700 bg-[#030712] px-3 py-1.5 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-amber-300 mb-1">Teachers / Room (Duty)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={defaultTeachersPerRoom}
                    onChange={(e) => applyDefaultTeachersToAllRooms(Number(e.target.value))}
                    className="w-24 rounded-lg border border-amber-600/70 bg-[#030712] px-3 py-1.5 font-mono text-amber-200"
                  />
                </div>
              </div>
              <div className="text-right font-mono text-[11px]">
                <span className="text-gray-400 block">Total Seating Capacity</span>
                <span className="text-emerald-400 font-bold text-sm">{totalRoomCapacity} Seats</span>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {rooms.map((room, idx) => (
                <div
                  key={room.id}
                  className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end rounded-lg border border-gray-800 bg-[#030712] p-2.5"
                >
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-0.5">Room No / Name</label>
                    <input
                      type="text"
                      value={room.roomLabel}
                      onChange={(e) => updateRoom(idx, { roomLabel: e.target.value })}
                      className="w-full rounded border border-gray-700 bg-slate-950 px-2 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-0.5">Rows</label>
                    <input
                      type="number"
                      min="1"
                      value={room.rows}
                      onChange={(e) => updateRoom(idx, { rows: Number(e.target.value) })}
                      className="w-full rounded border border-gray-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-0.5">Columns</label>
                    <input
                      type="number"
                      min="1"
                      value={room.columns}
                      onChange={(e) => updateRoom(idx, { columns: Number(e.target.value) })}
                      className="w-full rounded border border-gray-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-0.5">Students / Bench</label>
                    <input
                      type="number"
                      min="1"
                      max="4"
                      value={room.studentsPerBench}
                      onChange={(e) => updateRoom(idx, { studentsPerBench: Number(e.target.value) })}
                      className="w-full rounded border border-gray-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-amber-300 mb-0.5">Duty Teachers</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={room.teachersPerRoom}
                      onChange={(e) => updateRoom(idx, { teachersPerRoom: Number(e.target.value) })}
                      className="w-full rounded border border-amber-700/60 bg-slate-950 px-2 py-1.5 font-mono text-amber-200"
                    />
                  </div>
                  <div className="text-right font-mono text-emerald-400 font-bold pb-1">
                    {room.capacity} seats
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-500 text-black font-extrabold">
              Generate Date Sheet, Seating &amp; Duty List
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
