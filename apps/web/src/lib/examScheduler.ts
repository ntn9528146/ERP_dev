import {
  classToGradeNum,
  loadStaffDutyProfiles,
  type StaffDutyProfile,
} from "./staffRoster";

export interface RoomMatrixConfig {
  id: string;
  roomLabel: string;
  rows: number;
  columns: number;
  studentsPerBench: number;
  capacity: number;
  teachersPerRoom: number;
}

export interface ExamDateSheetRow {
  id: string;
  examId: string;
  subject: string;
  subjectCode: string;
  classLabel: string;
  examDate: string;
  dayName: string;
  timeSlot: string;
  durationHours: number;
  isPractical: boolean;
  roomLabel: string;
  rollRange: string;
  candidateCount: number;
  invigilator: string;
  maxWeightage: number;
  status: "Scheduled" | "Confirmed";
}

export interface GateBenchCell {
  row: number;
  col: number;
  seatA: string;
  seatB?: string;
}

export interface SeatingAllocationRow {
  id: string;
  roomLabel: string;
  bandLabel: "PRE_PRIMARY" | "PRIMARY_1_3" | "MIDDLE_4_8" | "SENIOR_9_12";
  matrix: string;
  rows: number;
  columns: number;
  capacity: number;
  assignedSeats: number;
  examDate: string;
  dayName: string;
  timeSlot: string;
  classMix: string;
  rollRanges: string;
  invigilators: string[];
  invigilator: string;
  gateGrid: GateBenchCell[];
}

export interface SchedulerConfig {
  examType: string;
  customExamName: string;
  examTitle: string;
  startDate: string;
  startTime: string;
  durationHours: number;
  timeSlot: string;
  includePracticalDay: boolean;
  classes: string[];
  studentsPerClass: number;
  roomCount: number;
  defaultTeachersPerRoom: number;
  rooms: RoomMatrixConfig[];
}

export const ALL_SCHOOL_CLASSES = [
  "Nursery",
  "LKG",
  "UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
] as const;

export const EXAM_SESSION_OPTIONS = [
  "Unit Test 1",
  "Unit Test 2",
  "Periodic Assessment 1 (PA-1)",
  "Periodic Assessment 2 (PA-2)",
  "Half Yearly Examination",
  "Annual Examination",
  "Pre-Board 1",
  "Pre-Board 2",
  "Others",
] as const;

const STORAGE_KEY = "devgyan_exam_schedule_v4";

interface SubjectSpec {
  code: string;
  subject: string;
  marks: number;
  twoHourForNineTen?: boolean;
  hasPractical?: boolean;
}

const CLASS_SUBJECTS: Record<string, SubjectSpec[]> = {
  Nursery: [
    { code: "PRE-01", subject: "ENGLISH", marks: 50 },
    { code: "PRE-02", subject: "HINDI", marks: 50 },
    { code: "PRE-03", subject: "MATHS", marks: 50 },
    { code: "PRE-04", subject: "G.K. ORAL", marks: 50 },
  ],
  LKG: [
    { code: "PRE-01", subject: "ENGLISH", marks: 50 },
    { code: "PRE-02", subject: "HINDI", marks: 50 },
    { code: "PRE-03", subject: "MATHS", marks: 50 },
    { code: "PRE-04", subject: "G.K. ORAL", marks: 50 },
  ],
  UKG: [
    { code: "PRE-01", subject: "ENGLISH", marks: 50 },
    { code: "PRE-02", subject: "HINDI", marks: 50 },
    { code: "PRE-03", subject: "MATHS", marks: 50 },
    { code: "PRE-04", subject: "G.K.", marks: 50 },
  ],
  "Grade 9": [
    { code: "041", subject: "MATHS", marks: 80 },
    { code: "086", subject: "SCIENCE", marks: 80, hasPractical: true },
    { code: "087", subject: "S.ST.", marks: 80 },
    { code: "184", subject: "ENGLISH", marks: 80 },
    { code: "002", subject: "HINDI", marks: 80 },
    { code: "402", subject: "I.T. / COMPUTER", marks: 50, twoHourForNineTen: true, hasPractical: true },
    { code: "YOG", subject: "YOGA / MUSIC", marks: 50, twoHourForNineTen: true, hasPractical: true },
    { code: "DRW", subject: "DRAWING", marks: 50, twoHourForNineTen: true, hasPractical: true },
  ],
  "Grade 10": [
    { code: "086", subject: "SCIENCE", marks: 80, hasPractical: true },
    { code: "184", subject: "ENGLISH", marks: 80 },
    { code: "041", subject: "MATHS", marks: 80 },
    { code: "087", subject: "S.ST.", marks: 80 },
    { code: "002", subject: "HINDI", marks: 80 },
    { code: "402", subject: "I.T. / COMPUTER", marks: 50, twoHourForNineTen: true, hasPractical: true },
  ],
  "Grade 11": [
    { code: "083", subject: "PHE / CS", marks: 70, hasPractical: true },
    { code: "301", subject: "ENGLISH", marks: 80 },
    { code: "042", subject: "PHYSICS", marks: 70, hasPractical: true },
    { code: "043", subject: "CHEMISTRY", marks: 70, hasPractical: true },
    { code: "041", subject: "MATH / BIO", marks: 80 },
    { code: "YOG", subject: "YOGA", marks: 50, hasPractical: true },
  ],
  "Grade 12": [
    { code: "083", subject: "PHE / CS", marks: 70, hasPractical: true },
    { code: "301", subject: "ENGLISH", marks: 80 },
    { code: "042", subject: "PHYSICS", marks: 70, hasPractical: true },
    { code: "043", subject: "CHEMISTRY", marks: 70, hasPractical: true },
    { code: "041", subject: "MATH / BIO", marks: 80 },
    { code: "YOG", subject: "YOGA", marks: 50, hasPractical: true },
  ],
};

function getSubjectsForClass(cls: string): SubjectSpec[] {
  if (CLASS_SUBJECTS[cls]) return CLASS_SUBJECTS[cls];
  if (["Grade 6", "Grade 7", "Grade 8"].includes(cls)) {
    return [
      { code: "GK", subject: "G.K.", marks: 50 },
      { code: "CMP", subject: "COMPUTER", marks: 50, hasPractical: true },
      { code: "MAT", subject: "MATHS", marks: 80 },
      { code: "ENG", subject: "ENGLISH", marks: 80 },
      { code: "SCI", subject: "SCIENCE", marks: 80 },
      { code: "HIN", subject: "HINDI", marks: 80 },
      { code: "SKT", subject: "SANSKRIT", marks: 80 },
      { code: "SST", subject: "S.ST.", marks: 80 },
    ];
  }
  return [
    { code: "CMP", subject: "COMPUTER", marks: 50, hasPractical: true },
    { code: "MAT", subject: "MATHS", marks: 80 },
    { code: "ENG", subject: "ENGLISH", marks: 80 },
    { code: "EVS", subject: "EVS / SCIENCE", marks: 80 },
    { code: "HIN", subject: "HINDI", marks: 80 },
    { code: "GK", subject: "G.K.", marks: 50 },
  ];
}

export function formatTimeRange(startTime: string, durationHours: number): string {
  const [hStr, mStr] = startTime.split(":");
  const startMin = (Number(hStr) || 9) * 60 + (Number(mStr) || 30);
  const endMin = startMin + Math.round(durationHours * 60);

  const fmt = (total: number) => {
    const wrapped = ((total % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  return `${fmt(startMin)} TO ${fmt(endMin)}`;
}

export function getDefaultDurationForExam(examType: string): number {
  if (/unit test|periodic|pa-1|pa-2|p\.a\./i.test(examType)) return 1;
  return 3;
}

function nextWorkingDate(cursor: Date): Date {
  const d = new Date(cursor);
  while (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}-${m}-${y}`;
}

function getBandForGrade(grade: number): SeatingAllocationRow["bandLabel"] {
  if (grade <= 0) return "PRE_PRIMARY";
  if (grade <= 3) return "PRIMARY_1_3";
  if (grade <= 8) return "MIDDLE_4_8";
  return "SENIOR_9_12";
}

function pickEligibleTeachers(
  profiles: StaffDutyProfile[],
  gradesInRoom: number[],
  count: number,
  cursorRef: { value: number },
  classLabelForPrePrimary?: string
): string[] {
  if (classLabelForPrePrimary) {
    const ct = profiles.find(
      (p) => p.classTeacherFor?.toLowerCase() === classLabelForPrePrimary.toLowerCase()
    );
    if (ct) return [ct.name];
  }

  const minG = Math.min(...gradesInRoom);
  const maxG = Math.max(...gradesInRoom);
  const eligible = profiles.filter((p) => p.minGrade <= minG && p.maxGrade >= maxG);
  const pool = eligible.length > 0 ? eligible : profiles;

  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(pool[(cursorRef.value + i) % pool.length].name);
  }
  cursorRef.value = (cursorRef.value + count) % Math.max(1, pool.length);
  return picked;
}

function buildGateGrid(
  rows: number,
  columns: number,
  bandClasses: string[],
  studentsPerBench: number
): GateBenchCell[] {
  const sorted = [...bandClasses].sort((a, b) => classToGradeNum(a) - classToGradeNum(b));
  const grid: GateBenchCell[] = [];
  if (sorted.length === 0) return grid;

  const cellClassMatrix: string[][] = Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => "")
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const above = r > 0 ? cellClassMatrix[r - 1][c] : "";
      const left = c > 0 ? cellClassMatrix[r][c - 1] : "";

      // Prefer a class from the band that avoids immediate vertical/horizontal repeats
      let seatA = sorted[(r * 2 + c) % sorted.length];
      for (let i = 0; i < sorted.length; i++) {
        const cand = sorted[(r * columns + c + i) % sorted.length];
        if (cand !== above && cand !== left) {
          seatA = cand;
          break;
        }
      }
      cellClassMatrix[r][c] = seatA;

      let seatB: string | undefined;
      if (studentsPerBench >= 2) {
        if (sorted.length === 1) {
          seatB = sorted[0];
        } else {
          // Prefer >= 2 grade gap for Seat B, otherwise any different class in the band (e.g. Grade 1-3)
          const gapCandidate = sorted.find(
            (cls) => cls !== seatA && Math.abs(classToGradeNum(cls) - classToGradeNum(seatA)) >= 2
          );
          const diffCandidate = sorted.find((cls) => cls !== seatA);
          seatB = gapCandidate || diffCandidate || seatA;
        }
      }
      grid.push({ row: r + 1, col: c + 1, seatA, seatB });
    }
  }
  return grid;
}

export function generateExamSchedule(config: SchedulerConfig): {
  dateSheet: ExamDateSheetRow[];
  seatingPlan: SeatingAllocationRow[];
} {
  const staffProfiles = loadStaffDutyProfiles();
  const activeClasses =
    config.classes.length > 0 ? [...config.classes] : ["Grade 9", "Grade 10", "Grade 12"];
  const rooms =
    config.rooms.length > 0
      ? config.rooms.map((r) => ({
          ...r,
          rows: Math.max(1, Number(r.rows) || 4),
          columns: Math.max(1, Number(r.columns) || 4),
          studentsPerBench: Math.max(1, Number(r.studentsPerBench) || 2),
          teachersPerRoom: Math.max(1, Number(r.teachersPerRoom) || config.defaultTeachersPerRoom || 1),
          capacity: Math.max(
            1,
            (Number(r.rows) || 4) * (Number(r.columns) || 4) * (Number(r.studentsPerBench) || 2)
          ),
        }))
      : [
          {
            id: "room-1",
            roomLabel: "18",
            rows: 4,
            columns: 4,
            studentsPerBench: 2,
            capacity: 32,
            teachersPerRoom: 1,
          },
        ];

  const studentsPerClass = Math.max(5, Number(config.studentsPerClass) || 30);
  const maxRounds = Math.max(...activeClasses.map((c) => getSubjectsForClass(c).length));

  const dateSheet: ExamDateSheetRow[] = [];
  const seatingPlan: SeatingAllocationRow[] = [];

  let currentDay = nextWorkingDate(new Date(`${config.startDate}T09:00:00`));
  if (Number.isNaN(currentDay.getTime())) {
    currentDay = nextWorkingDate(new Date("2027-01-11T09:00:00"));
  }

  let seq = 1;
  const teacherCursor = { value: 0 };
  const isHalfOrAnnual = /half yearly|annual|pre-board/i.test(config.examType);

  for (let round = 0; round < maxRounds; round++) {
    const isoDate = toIsoDate(currentDay);
    const dayName = currentDay.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();

    const prePrimaryClasses = activeClasses.filter((c) => classToGradeNum(c) <= 0);
    const band1to3 = activeClasses.filter((c) => {
      const g = classToGradeNum(c);
      return g >= 1 && g <= 3;
    });
    const band4to8 = activeClasses.filter((c) => {
      const g = classToGradeNum(c);
      return g >= 4 && g <= 8;
    });
    const band9to12 = activeClasses.filter((c) => classToGradeNum(c) >= 9);

    // Pre-primary: exam in their own classroom, duty = allotted Class Teacher
    for (const cls of prePrimaryClasses) {
      const subjects = getSubjectsForClass(cls);
      const subj = subjects[round % subjects.length];
      const slotLabel = formatTimeRange(config.startTime || "09:30", config.durationHours);
      const teachers = pickEligibleTeachers(staffProfiles, [classToGradeNum(cls)], 1, teacherCursor, cls);

      dateSheet.push({
        id: `EX-${isoDate}-${seq}`,
        examId: `EXM-${subj.code}-${String(seq).padStart(2, "0")}`,
        subject: subj.subject,
        subjectCode: subj.code,
        classLabel: cls,
        examDate: isoDate,
        dayName,
        timeSlot: `${slotLabel} (${config.durationHours}h)`,
        durationHours: config.durationHours,
        isPractical: false,
        roomLabel: `Own Classroom (${cls})`,
        rollRange: `${cls.toUpperCase()}-01..${String(studentsPerClass).padStart(2, "0")}`,
        candidateCount: studentsPerClass,
        invigilator: teachers.join(", "),
        maxWeightage: subj.marks,
        status: "Scheduled",
      });

      seatingPlan.push({
        id: `SEAT-${isoDate}-${cls}-${seq}`,
        roomLabel: `Own Class (${cls})`,
        bandLabel: "PRE_PRIMARY",
        matrix: "Own Classroom",
        rows: 4,
        columns: 4,
        capacity: studentsPerClass,
        assignedSeats: studentsPerClass,
        examDate: isoDate,
        dayName,
        timeSlot: slotLabel,
        classMix: cls,
        rollRanges: `${cls}-01..${String(studentsPerClass).padStart(2, "0")}`,
        invigilators: teachers,
        invigilator: teachers.join(", "),
        gateGrid: buildGateGrid(4, 4, [cls], 1),
      });
      seq += 1;
    }

    const bands: Array<{
      key: SeatingAllocationRow["bandLabel"];
      classes: string[];
      grades: number[];
    }> = [
      { key: "PRIMARY_1_3", classes: band1to3, grades: [1, 2, 3] },
      { key: "MIDDLE_4_8", classes: band4to8, grades: [4, 5, 6, 7, 8] },
      { key: "SENIOR_9_12", classes: band9to12, grades: [9, 10, 11, 12] },
    ];

    let roomCursor = 0;

    for (const band of bands) {
      if (band.classes.length === 0) continue;
      const room = rooms[roomCursor % rooms.length];
      roomCursor += 1;

      const teachers = pickEligibleTeachers(
        staffProfiles,
        band.grades,
        room.teachersPerRoom,
        teacherCursor
      );
      const slotLabel = formatTimeRange(config.startTime || "09:30", config.durationHours);
      const assignedSeats = Math.min(room.capacity, band.classes.length * studentsPerClass);
      const gateGrid = buildGateGrid(room.rows, room.columns, band.classes, room.studentsPerBench);

      seatingPlan.push({
        id: `SEAT-${isoDate}-${band.key}-${seq}`,
        roomLabel: room.roomLabel,
        bandLabel: band.key,
        matrix: `${room.rows}R × ${room.columns}C × ${room.studentsPerBench}/Bench`,
        rows: room.rows,
        columns: room.columns,
        capacity: room.capacity,
        assignedSeats,
        examDate: isoDate,
        dayName,
        timeSlot: slotLabel,
        classMix: band.classes.join(", "),
        rollRanges: band.classes.map((c) => `${c}-01..${studentsPerClass}`).join(" | "),
        invigilators: teachers,
        invigilator: teachers.join(", "),
        gateGrid,
      });

      for (const cls of band.classes) {
        const subjects = getSubjectsForClass(cls);
        if (round >= subjects.length) continue;
        const subj = subjects[round];
        const isNineTen = cls === "Grade 9" || cls === "Grade 10";
        const paperDuration =
          isHalfOrAnnual && isNineTen && subj.twoHourForNineTen ? 2 : config.durationHours;
        const pSlot = formatTimeRange(config.startTime || "09:30", paperDuration);

        dateSheet.push({
          id: `EX-${isoDate}-${cls}-${seq}`,
          examId: `EXM-${subj.code}-${String(seq).padStart(2, "0")}`,
          subject: subj.subject,
          subjectCode: subj.code,
          classLabel: cls,
          examDate: isoDate,
          dayName,
          timeSlot: `${pSlot} (${paperDuration}h)`,
          durationHours: paperDuration,
          isPractical: false,
          roomLabel: room.roomLabel,
          rollRange: `${cls}-01..${String(studentsPerClass).padStart(2, "0")}`,
          candidateCount: studentsPerClass,
          invigilator: teachers.join(", "),
          maxWeightage: subj.marks,
          status: "Scheduled",
        });
        seq += 1;
      }
    }

    currentDay.setDate(currentDay.getDate() + 1);
    currentDay = nextWorkingDate(currentDay);
  }

  if (config.includePracticalDay) {
    const practicalDate = toIsoDate(currentDay);
    const practicalDay = currentDay.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    for (const cls of activeClasses) {
      const g = classToGradeNum(cls);
      if (g <= 0) continue;
      const practicalSubjects = getSubjectsForClass(cls).filter((s) => s.hasPractical);
      for (const subj of practicalSubjects) {
        const room = rooms[seq % rooms.length];
        const teachers = pickEligibleTeachers(staffProfiles, [g], room.teachersPerRoom, teacherCursor);
        dateSheet.push({
          id: `PRAC-${practicalDate}-${cls}-${seq}`,
          examId: `PRAC-${subj.code}-${String(seq).padStart(2, "0")}`,
          subject: `${subj.subject} (PRACTICAL)`,
          subjectCode: `${subj.code}-P`,
          classLabel: cls,
          examDate: practicalDate,
          dayName: practicalDay,
          timeSlot: `${formatTimeRange("09:00", 2)} (2h Practical)`,
          durationHours: 2,
          isPractical: true,
          roomLabel: `${room.roomLabel} / Lab`,
          rollRange: `${cls}-01..${String(studentsPerClass).padStart(2, "0")}`,
          candidateCount: studentsPerClass,
          invigilator: teachers.join(", "),
          maxWeightage: Math.max(20, Math.round(subj.marks * 0.3)),
          status: "Scheduled",
        });
        seq += 1;
      }
    }
  }

  return { dateSheet, seatingPlan };
}

export function loadSavedExamSchedule(): {
  config: SchedulerConfig;
  dateSheet: ExamDateSheetRow[];
  seatingPlan: SeatingAllocationRow[];
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.dateSheet) && Array.isArray(parsed?.seatingPlan)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveExamSchedule(payload: {
  config: SchedulerConfig;
  dateSheet: ExamDateSheetRow[];
  seatingPlan: SeatingAllocationRow[];
}): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}
