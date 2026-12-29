export interface StudentExamMarkEntry {
  schoolId: string;
  className: string;
  section?: string;
  rollNo?: string;
  studentName: string;
  subject: string;
  examType: string;
  marks: number | string;
  maxMarks?: number;
  sourceFile?: string;
  updatedAt: string;
}

const KEY_PREFIX = "devgyan_exam_marks_v1_";

export function loadSchoolMarks(schoolId: string): StudentExamMarkEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY_PREFIX + schoolId);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function upsertSchoolMarks(schoolId: string, entries: StudentExamMarkEntry[]): void {
  if (typeof window === "undefined") return;
  const existing = loadSchoolMarks(schoolId);
  const map = new Map<string, StudentExamMarkEntry>();
  for (const item of existing) {
    const k = `${item.schoolId}|${item.className}|${item.examType}|${item.subject}|${item.rollNo || ""}|${item.studentName.toLowerCase()}`;
    map.set(k, item);
  }
  for (const item of entries) {
    const k = `${item.schoolId}|${item.className}|${item.examType}|${item.subject}|${item.rollNo || ""}|${item.studentName.toLowerCase()}`;
    map.set(k, { ...item, schoolId });
  }
  localStorage.setItem(KEY_PREFIX + schoolId, JSON.stringify(Array.from(map.values())));
}
