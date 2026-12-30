export interface SyncedStudentRecord {
  id?: string;
  srNo?: string;
  admissionNo?: string;
  fullName: string;
  className: string;
  section?: string;
  rollNo?: string;
  phone?: string;
  schoolId: string;
}

export const ALL_CBSE_CLASSES = [
  "Nursery",
  "LKG",
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11 (Science)",
  "Class 11 (Commerce)",
  "Class 11 (Humanities)",
  "Class 12 (Science)",
  "Class 12 (Commerce)",
  "Class 12 (Humanities)",
];

export function normalizeClassLabel(raw: string): string {
  const s = String(raw || "").trim();
  if (!s) return "Class 10";
  const m = s.match(/^(?:class|grade)s*0*(d{1,2})(.*)$/i);
  if (m) {
    const rest = (m[2] || "").replace(/^[s-]+/, "").trim();
    return rest ? `Class ${m[1]} ${rest}` : `Class ${m[1]}`;
  }
  return s;
}

export function cacheSchoolStudents(schoolId: string, rows: SyncedStudentRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`devgyan_students_v1_${schoolId}`, JSON.stringify(rows));
  } catch {}
}

export function readCachedSchoolStudents(schoolId: string): SyncedStudentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`devgyan_students_v1_${schoolId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function fetchSchoolStudents(schoolId: string): Promise<SyncedStudentRecord[]> {
  const cached = readCachedSchoolStudents(schoolId);
  try {
    const res = await fetch(`/api/students?schoolId=${encodeURIComponent(schoolId)}`, {
      cache: "no-store",
    });
    if (!res.ok) return cached;
    const data = await res.json();
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.students)
      ? data.students
      : Array.isArray(data?.records)
      ? data.records
      : [];
    const normalized: SyncedStudentRecord[] = list
      .filter((s: any) => !s?.schoolId || String(s.schoolId) === schoolId)
      .map((s: any) => ({
        id: s.id,
        srNo: s.srNo || s.admissionNo || "",
        admissionNo: s.admissionNo || s.srNo || "",
        fullName: String(s.fullName || s.name || "").trim(),
        className: normalizeClassLabel(String(s.className || s.class || "Class 10")),
        section: String(s.section || "A").trim(),
        rollNo: String(s.rollNo || s.roll || "").trim(),
        phone: String(s.phone || "").trim(),
        schoolId,
      }))
      .filter((s: SyncedStudentRecord) => Boolean(s.fullName));

    if (normalized.length > 0) {
      cacheSchoolStudents(schoolId, normalized);
      return normalized;
    }
    return cached;
  } catch {
    return cached;
  }
}

export function broadcastStudentsUpdated(schoolId: string, rows?: SyncedStudentRecord[]): void {
  if (typeof window === "undefined") return;
  if (Array.isArray(rows) && rows.length > 0) {
    cacheSchoolStudents(schoolId, rows);
  }
  window.dispatchEvent(new CustomEvent("devgyan:students-updated", { detail: { schoolId } }));
}
