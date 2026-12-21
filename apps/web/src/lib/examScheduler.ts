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

export interface SeatingAllocationRow {
  id: string;
  roomLabel: string;
  matrix: string;
  capacity: number;
  assignedSeats: number;
  examDate: string;
  dayName: string;
  timeSlot: string;
  classMix: string;
  rollRanges: string;
  invigilators: string[];
  invigilator: string;
}

export interface SchedulerConfig {
  examType: string;
  customExamName: string;
  examTitle: string;
  startDate: string;
  startTime: string; // e.g. "09:30" (24h internal format)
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

export const DEFAULT_INVIGILATORS = [
  "Swati Ma'am",
  "Nitin Sir",
  "Deepa D Ma'am",
  "Aradhana Ma'am",
  "Deepa B Ma'am",
  "Arjun Sir",
  "Priyanka Ma'am",
  "Reeta Ma'am",
  "Karan Sir",
  "Kiran Ma'am",
  "Pushpa Ma'am",
  "Rakesh Sir",
  "Lalit Sir",
  "Mukesh Sir",
];

const STORAGE_KEY = "devgyan_exam_schedule_v3";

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

export function generateExamSchedule(config: SchedulerConfig): {
  dateSheet: ExamDateSheetRow[];
  seatingPlan: SeatingAllocationRow[];
} {
  const activeClasses = config.classes.length > 0 ? config.classes : ["Grade 9", "Grade 10", "Grade 12"];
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
            teachersPerRoom: Math.max(1, config.defaultTeachersPerRoom || 1),
          },
        ];

  const studentsPerClass = Math.max(5, Number(config.studentsPerClass) || 30);
  const maxRounds = Math.max(...activeClasses.map((c) => getSubjectsForClass(c).length));

  const dateSheet: ExamDateSheetRow[] = [];
  const seatingMap = new Map<string, SeatingAllocationRow>();

  let currentDay = nextWorkingDate(new Date(`${config.startDate}T09:00:00`));
  if (Number.isNaN(currentDay.getTime())) {
    currentDay = nextWorkingDate(new Date("2027-01-11T09:00:00"));
  }

  let seq = 1;
  let teacherCursor = 0;
  const isHalfOrAnnual = /half yearly|annual|pre-board/i.test(config.examType);

  const pickTeachers = (count: number): string[] => {
    const picked: string[] = [];
    for (let i = 0; i < count; i++) {
      picked.push(DEFAULT_INVIGILATORS[(teacherCursor + i) % DEFAULT_INVIGILATORS.length]);
    }
    teacherCursor = (teacherCursor + count) % DEFAULT_INVIGILATORS.length;
    return picked;
  };

  for (let round = 0; round < maxRounds; round++) {
    const isoDate = toIsoDate(currentDay);
    const dayName = currentDay.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    let roomCursor = 0;
    let roomSeatUsed = 0;

    for (let cIdx = 0; cIdx < activeClasses.length; cIdx++) {
      const classLabel = activeClasses[cIdx];
      const subjects = getSubjectsForClass(classLabel);
      if (round >= subjects.length) continue;
      const subj = subjects[round];

      const isNineTen = classLabel === "Grade 9" || classLabel === "Grade 10";
      const paperDuration =
        isHalfOrAnnual && isNineTen && subj.twoHourForNineTen ? 2 : config.durationHours;
      const slotLabel = formatTimeRange(config.startTime || "09:30", paperDuration);

      let remaining = studentsPerClass;
      let rollStart = 1;
      const roomChunks: string[] = [];
      let primaryInvigilator = "";

      while (remaining > 0) {
        const room = rooms[roomCursor % rooms.length];
        const available = Math.max(1, room.capacity - roomSeatUsed);
        const take = Math.min(remaining, available);
        const rollEnd = rollStart + take - 1;
        const rollTag = `${classLabel.replace(/\s+/g, "").toUpperCase()}-${String(rollStart).padStart(2, "0")}..${String(rollEnd).padStart(2, "0")}`;
        roomChunks.push(`${room.roomLabel} (${take})`);

        const seatKey = `${isoDate}__${room.roomLabel}`;
        const existingSeat = seatingMap.get(seatKey);

        if (!existingSeat) {
          const allottedTeachers = pickTeachers(room.teachersPerRoom);
          primaryInvigilator = allottedTeachers.join(", ");
          seatingMap.set(seatKey, {
            id: `SEAT-${seq}-${roomCursor}`,
            roomLabel: room.roomLabel,
            matrix: `${room.rows}R × ${room.columns}C × ${room.studentsPerBench}/Bench`,
            capacity: room.capacity,
            assignedSeats: take,
            examDate: isoDate,
            dayName,
            timeSlot: slotLabel,
            classMix: classLabel,
            rollRanges: rollTag,
            invigilators: allottedTeachers,
            invigilator: primaryInvigilator,
          });
        } else {
          primaryInvigilator = existingSeat.invigilator;
          existingSeat.assignedSeats += take;
          if (!existingSeat.classMix.includes(classLabel)) {
            existingSeat.classMix = `${existingSeat.classMix}, ${classLabel}`;
          }
          existingSeat.rollRanges = `${existingSeat.rollRanges}; ${rollTag}`;
        }

        roomSeatUsed += take;
        remaining -= take;
        rollStart = rollEnd + 1;

        if (roomSeatUsed >= room.capacity) {
          roomCursor += 1;
          roomSeatUsed = 0;
        }
      }

      dateSheet.push({
        id: `EX-${isoDate}-${seq}`,
        examId: `EXM-${subj.code}-${String(seq).padStart(2, "0")}`,
        subject: subj.subject,
        subjectCode: subj.code,
        classLabel,
        examDate: isoDate,
        dayName,
        timeSlot: `${slotLabel} (${paperDuration}h)`,
        durationHours: paperDuration,
        isPractical: false,
        roomLabel: roomChunks.join(" + "),
        rollRange: `${classLabel.replace(/\s+/g, "").toUpperCase()}-01..${String(studentsPerClass).padStart(2, "0")}`,
        candidateCount: studentsPerClass,
        invigilator: primaryInvigilator,
        maxWeightage: subj.marks,
        status: "Scheduled",
      });

      seq += 1;
    }

    currentDay.setDate(currentDay.getDate() + 1);
    currentDay = nextWorkingDate(currentDay);
  }

  if (config.includePracticalDay) {
    const practicalDate = toIsoDate(currentDay);
    const practicalDay = currentDay.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    for (const classLabel of activeClasses) {
      const practicalSubjects = getSubjectsForClass(classLabel).filter((s) => s.hasPractical);
      for (const subj of practicalSubjects) {
        const room = rooms[seq % rooms.length];
        const allottedTeachers = pickTeachers(room.teachersPerRoom);
        dateSheet.push({
          id: `PRAC-${practicalDate}-${seq}`,
          examId: `PRAC-${subj.code}-${String(seq).padStart(2, "0")}`,
          subject: `${subj.subject} (PRACTICAL)`,
          subjectCode: `${subj.code}-P`,
          classLabel,
          examDate: practicalDate,
          dayName: practicalDay,
          timeSlot: `${formatTimeRange("09:00", 2)} (2h Practical)`,
          durationHours: 2,
          isPractical: true,
          roomLabel: `${room.roomLabel} / Lab`,
          rollRange: `${classLabel.replace(/\s+/g, "").toUpperCase()}-01..${String(studentsPerClass).padStart(2, "0")}`,
          candidateCount: studentsPerClass,
          invigilator: allottedTeachers.join(", "),
          maxWeightage: Math.max(20, Math.round(subj.marks * 0.3)),
          status: "Scheduled",
        });
        seq += 1;
      }
    }
  }

  return {
    dateSheet,
    seatingPlan: Array.from(seatingMap.values()),
  };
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
