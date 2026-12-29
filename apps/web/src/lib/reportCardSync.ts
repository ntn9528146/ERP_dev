export type ExamType =
  | "Unit Test-1"
  | "Unit Test-2"
  | "PA-1"
  | "PA-2"
  | "Half Yearly"
  | "Pre-Board"
  | "Annual Exam";

export const EXAM_TYPES: ExamType[] = [
  "Unit Test-1",
  "Unit Test-2",
  "PA-1",
  "PA-2",
  "Half Yearly",
  "Pre-Board",
  "Annual Exam",
];

export const CLASS_LIST = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10",
  "Class 11", "Class 12",
];

export interface LinkedStudent {
  id: string;
  name: string;
  rollNo: string;
  className: string;
  section: string;
  stream?: string;
  classDisplayLabel: string;
  fatherName?: string;
  admissionNo?: string;
  enrolledSubjects: string[];
  feeDueRaw?: boolean;
  schoolId: string;
}

export interface FeeDueStatus {
  isPending: boolean;
  pendingAmount: number;
  pendingMonths: number;
  pendingLabels: string[];
}

export interface SubjectMark {
  subject: string;
  theoryMarks: number;
  practicalMarks: number;
  maxMarks: number;
  grade: string;
  remarks?: string;
}

export interface ReportCardRecord {
  id: string;
  schoolId: string;
  schoolName: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  admissionNo: string;
  fatherName: string;
  className: string;
  section: string;
  stream?: string;
  session: string;
  examType: ExamType;
  mode: "AUTO_CBSE_STUDIO" | "MANUAL";
  subjects: SubjectMark[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  overallGrade: string;
  resultStatus: "PASS" | "COMPARTMENT" | "NEED IMPROVEMENT";
  attendance: string;
  conduct: string;
  teacherRemarks: string;
  remarksEditedManually?: boolean;
  feeStatusAtGeneration: FeeDueStatus;
  generatedWithPendingFee: boolean;
  updatedAt: string;
}

export function normalizeClassName(raw: string): string {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "Nursery";
  if (s.includes("nursery") || s === "nur") return "Nursery";
  if (s.includes("lkg")) return "LKG";
  if (s.includes("ukg")) return "UKG";
  const num = s.match(/\b(1[0-2]|[1-9])\b/);
  if (num) return `Class ${num[1]}`;
  return raw.trim();
}

export function detectStream(rawStream: any, rawSection: any, enrolledSubjects: string[]): string | undefined {
  const combined = `${String(rawStream || "")} ${String(rawSection || "")} ${enrolledSubjects.join(" ")}`.toLowerCase();
  if (combined.includes("commerce") || combined.includes("accountancy") || combined.includes("business studies")) {
    return "Commerce";
  }
  if (combined.includes("humanities") || combined.includes("arts") || combined.includes("political science") || combined.includes("history")) {
    return "Humanities";
  }
  if (combined.includes("science") || combined.includes("physics") || combined.includes("chemistry") || combined.includes("biology")) {
    return "Science";
  }
  return rawStream ? String(rawStream).trim() : undefined;
}

export function formatClassWithStream(className: string, section: string, stream?: string): string {
  const base = normalizeClassName(className);
  const isSenior = base === "Class 11" || base === "Class 12";
  if (isSenior && stream) {
    const cleanSec = section && section.toLowerCase() !== stream.toLowerCase() ? ` - ${section}` : "";
    return `${base} (${stream}${cleanSec})`;
  }
  return section ? `${base} - ${section}` : base;
}

export function parseEnrolledSubjects(raw: any): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x || "").trim()).filter(Boolean);
  }
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(/[,;|]/).map((x) => x.trim()).filter(Boolean);
  }
  return [];
}

export function getDefaultSubjectsForClass(className: string, sectionOrStream?: string): string[] {
  const c = normalizeClassName(className).toLowerCase();
  const st = String(sectionOrStream || "").toLowerCase();
  if (c === "nursery" || c === "lkg" || c === "ukg") {
    return [
      "Foundational English & Rhymes",
      "Early Mathematics & Numbers",
      "EVS & General Awareness",
      "Art & Craft",
      "Drawing & Coloring",
    ];
  }
  if (["class 1", "class 2", "class 3", "class 4", "class 5"].includes(c)) {
    return ["English", "Hindi", "Mathematics", "EVS", "Computer", "GK & Moral Science"];
  }
  if (["class 6", "class 7", "class 8"].includes(c)) {
    return ["English", "Hindi", "Mathematics", "Science", "Social Science", "Sanskrit / Computer"];
  }
  if (["class 9", "class 10"].includes(c)) {
    return ["English", "Hindi", "Mathematics", "Science", "Social Science", "Information Technology (402)"];
  }
  if (c === "class 11" || c === "class 12") {
    if (st.includes("comm")) {
      return ["English Core", "Accountancy", "Business Studies", "Economics", "Mathematics / IP / PE"];
    }
    if (st.includes("human") || st.includes("arts")) {
      return ["English Core", "History", "Political Science", "Geography / Economics", "Hindi / Yoga / PE"];
    }
    return ["English Core", "Physics", "Chemistry", "Mathematics / Biology", "Computer Science (083) / PE"];
  }
  return ["English", "Mathematics", "Science", "Social Science", "Hindi"];
}

export function getSubjectsForStudent(
  student: LinkedStudent | null,
  fallbackClass: string,
  sectionOrStream?: string
): SubjectMark[] {
  const list =
    student && student.enrolledSubjects && student.enrolledSubjects.length > 0
      ? student.enrolledSubjects
      : getDefaultSubjectsForClass(
          student?.className || fallbackClass,
          student?.stream || sectionOrStream || student?.section
        );
  return list.map((sub) => ({
    subject: sub,
    theoryMarks: 0,
    practicalMarks: 0,
    maxMarks: 100,
    grade: "E",
  }));
}

export function getAvailableSections(students: LinkedStudent[], className: string): string[] {
  const norm = normalizeClassName(className).toLowerCase();
  const set = new Set<string>();
  students
    .filter((s) => normalizeClassName(s.className).toLowerCase() === norm)
    .forEach((s) => {
      if (s.stream) set.add(s.stream);
      if (s.section && s.section.trim()) set.add(s.section.trim());
    });
  return Array.from(set).sort();
}

export function calcCbseGrade(pct: number): string {
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  if (pct >= 33) return "D";
  return "E";
}

export function generateFeedbackByPercentage(pct: number, resultStatus: "PASS" | "COMPARTMENT" | "NEED IMPROVEMENT"): string {
  if (pct >= 90) return "Outstanding academic performance. Keep maintaining this excellence.";
  if (pct >= 75) return "Very good progress. Strong grasp of concepts; aim for A1 in weak areas.";
  if (pct >= 60) return "Good performance. Regular revision and practice will boost scores further.";
  if (pct >= 45) return "Satisfactory effort. Needs extra attention in core subjects and daily homework.";
  if (resultStatus === "COMPARTMENT") return "Compartment in select subject(s). Focused remedial coaching is advised.";
  return "Needs immediate academic support, parent-teacher meeting, and daily practice.";
}

export function clampSubjectMarks(theory: number, practical: number, maxMarks: number) {
  const safeMax = Math.max(1, Math.min(500, Number.isFinite(maxMarks) ? maxMarks : 100));
  const safeTheory = Math.max(0, Math.min(safeMax, Number.isFinite(theory) ? theory : 0));
  const safePractical = Math.max(0, Math.min(safeMax - safeTheory, Number.isFinite(practical) ? practical : 0));
  return { theoryMarks: safeTheory, practicalMarks: safePractical, maxMarks: safeMax };
}

export function recomputeReportTotals(subjects: SubjectMark[]) {
  const normalized = subjects.map((sub) => {
    const clamped = clampSubjectMarks(sub.theoryMarks, sub.practicalMarks, sub.maxMarks);
    const obtained = clamped.theoryMarks + clamped.practicalMarks;
    const pct = (obtained / clamped.maxMarks) * 100;
    return {
      ...sub,
      ...clamped,
      grade: calcCbseGrade(pct),
    };
  });
  const totalObtained = normalized.reduce((a, b) => a + b.theoryMarks + b.practicalMarks, 0);
  const totalMax = normalized.reduce((a, b) => a + b.maxMarks, 0);
  const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
  const failedCount = normalized.filter(
    (s) => ((s.theoryMarks + s.practicalMarks) / Math.max(1, s.maxMarks)) * 100 < 33
  ).length;
  const resultStatus: "PASS" | "COMPARTMENT" | "NEED IMPROVEMENT" =
    failedCount === 0 ? "PASS" : failedCount <= 2 ? "COMPARTMENT" : "NEED IMPROVEMENT";

  return {
    subjects: normalized,
    totalObtained,
    totalMax,
    percentage,
    overallGrade: calcCbseGrade(percentage),
    resultStatus,
    suggestedFeedback: generateFeedbackByPercentage(percentage, resultStatus),
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mapRawStudent(r: any, i: number, schoolId: string): LinkedStudent {
  const rawClass = String(r.className || r.class || r.grade || "Nursery");
  const section = String(r.section || "A").trim();
  const enrolledSubjects = parseEnrolledSubjects(r.enrolledSubjects ?? r.subjects ?? r.subjectList);
  const stream = detectStream(r.stream, section, enrolledSubjects);
  const className = normalizeClassName(rawClass);
  const feeStr = String(r.feeStatus || r.feeClearance || r.fees || "").toLowerCase();
  return {
    id: String(r.id || r.studentId || r.srNo || r.admissionNo || `STU-${i + 1}`),
    name: String(r.name || r.fullName || r.studentName || "Unnamed Student"),
    rollNo: String(r.rollNo || r.roll || i + 1),
    className,
    section,
    stream,
    classDisplayLabel: formatClassWithStream(className, section, stream),
    fatherName: String(r.fatherName || r.parentName || r.guardianName || ""),
    admissionNo: String(r.admissionNo || r.srNo || r.regNo || r.id || `ADM-${100 + i}`),
    enrolledSubjects,
    feeDueRaw: feeStr.includes("due") || feeStr.includes("pending"),
    schoolId: String(r.schoolId || schoolId),
  };
}

function matchesSchool(recordSchool: any, schoolId: string, schoolName?: string): boolean {
  if (!recordSchool) return false;
  const rs = String(recordSchool).toLowerCase().replace(/[^a-z0-9]/g, "");
  const sid = String(schoolId || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const sname = String(schoolName || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!sid || sid === "default") return true;
  return rs === sid || (!!sname && (rs.includes(sname.slice(0, 8)) || sname.includes(rs.slice(0, 8))));
}

export async function fetchLinkedStudentsLive(schoolId: string, schoolName?: string): Promise<LinkedStudent[]> {
  if (typeof window === "undefined") return [];

  try {
    const qs = schoolId && schoolId !== "default" ? `?schoolId=${encodeURIComponent(schoolId)}` : "";
    const res = await fetch(`/api/students${qs}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const rows = Array.isArray(data) ? data : Array.isArray(data?.students) ? data.students : Array.isArray(data?.data) ? data.data : [];
      if (rows.length > 0) {
        const filtered = rows.filter((r: any) => matchesSchool(r.schoolId || r.schoolName || r.campus, schoolId, schoolName));
        if (filtered.length > 0) {
          return filtered.map((r: any, i: number) => mapRawStudent(r, i, schoolId));
        }
      }
    }
  } catch {
    // fallback to localStorage
  }

  const directKeys = [
    `devgyan_students_${schoolId}`,
    `students_${schoolId}`,
    "devgyan_students",
    "students",
    "erp_students",
  ];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && /student/i.test(k) && !directKeys.includes(k)) directKeys.push(k);
  }
  const seen = new Set<string>();
  const collected: LinkedStudent[] = [];
  for (const key of directKeys) {
    const rows = safeReadJson<any[]>(key, []);
    if (!Array.isArray(rows) || rows.length === 0) continue;
    rows.forEach((r, idx) => {
      if (!r || typeof r !== "object" || (!r.name && !r.fullName && !r.studentName)) return;
      if (!matchesSchool(r.schoolId || r.schoolName || r.campus, schoolId, schoolName) && !key.includes(schoolId)) return;
      const mapped = mapRawStudent(r, idx, schoolId);
      const dedupeKey = `${mapped.name.toLowerCase()}|${mapped.className.toLowerCase()}|${mapped.rollNo}`;
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        collected.push(mapped);
      }
    });
  }
  return collected;
}

export function fetchStudentFeeStatus(schoolId: string, student: LinkedStudent): FeeDueStatus {
  if (typeof window === "undefined") {
    return { isPending: false, pendingAmount: 0, pendingMonths: 0, pendingLabels: [] };
  }
  const candidateKeys = [
    `devgyan_fees_${schoolId}`,
    `fees_${schoolId}`,
    "devgyan_fee_ledger",
    "fee_records",
  ];
  for (const key of candidateKeys) {
    const rows = safeReadJson<any[]>(key, []);
    if (!Array.isArray(rows) || rows.length === 0) continue;
    const matched = rows.filter(
      (r) =>
        matchesSchool(r.schoolId, schoolId) &&
        (String(r.studentId || "") === student.id ||
          String(r.name || r.studentName || "").toLowerCase() === student.name.toLowerCase())
    );
    if (matched.length > 0) {
      const pendingRows = matched.filter(
        (r) => String(r.status || "").toLowerCase() !== "paid" && Number(r.dueAmount ?? r.pendingAmount ?? r.amount ?? 0) > 0
      );
      const pendingAmount = pendingRows.reduce(
        (sum, r) => sum + Number(r.dueAmount ?? r.pendingAmount ?? r.amount ?? 0),
        0
      );
      return {
        isPending: pendingAmount > 0,
        pendingAmount,
        pendingMonths: pendingRows.length,
        pendingLabels: pendingRows.map((r) => String(r.month || r.label || "Fee Due")).filter(Boolean),
      };
    }
  }
  if (student.feeDueRaw) {
    return { isPending: true, pendingAmount: 0, pendingMonths: 1, pendingLabels: ["Fee Due in student-management"] };
  }
  return { isPending: false, pendingAmount: 0, pendingMonths: 0, pendingLabels: [] };
}

export function fetchMarksFromCbseStudio(
  schoolId: string,
  student: LinkedStudent,
  examType: ExamType
): SubjectMark[] {
  if (typeof window === "undefined") return [];
  const candidateKeys = [
    `cbse_studio_results_${schoolId}`,
    `devgyan_cbse_marks_${schoolId}`,
    "cbse_studio_checked_sheets",
    "cbse_studio_results",
  ];
  for (const key of candidateKeys) {
    const rows = safeReadJson<any[]>(key, []);
    if (!Array.isArray(rows) || rows.length === 0) continue;
    const matched = rows.filter(
      (r) =>
        matchesSchool(r.schoolId, schoolId) &&
        (!r.examType || String(r.examType).toLowerCase() === examType.toLowerCase()) &&
        (String(r.studentId || "") === student.id ||
          String(r.rollNo || "") === student.rollNo ||
          String(r.studentName || r.name || "").toLowerCase() === student.name.toLowerCase())
    );
    if (matched.length > 0) {
      return matched.map((m) => {
        const clamped = clampSubjectMarks(
          Number(m.theoryMarks ?? m.obtainedMarks ?? m.marks ?? 0),
          Number(m.practicalMarks ?? 0),
          Number(m.maxMarks ?? 100)
        );
        return {
          subject: String(m.subject || "General"),
          ...clamped,
          grade: calcCbseGrade(((clamped.theoryMarks + clamped.practicalMarks) / clamped.maxMarks) * 100),
          remarks: String(m.remarks || ""),
        };
      });
    }
  }
  return [];
}

const REPORT_STORAGE_KEY = (schoolId: string) => `devgyan_report_cards_${schoolId}`;

export function loadReportCards(schoolId: string): ReportCardRecord[] {
  return safeReadJson<ReportCardRecord[]>(REPORT_STORAGE_KEY(schoolId), []);
}

export function saveReportCards(schoolId: string, list: ReportCardRecord[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REPORT_STORAGE_KEY(schoolId), JSON.stringify(list));
}
