export interface StaffDutyProfile {
  id: string;
  name: string;
  designation: string;
  minGrade: number; // -2: Nursery, -1: LKG, 0: UKG, 1..12: Grade 1..12
  maxGrade: number;
  classTeacherFor?: string;
}

const ROSTER_STORAGE_KEY = "devgyan_staff_duty_profiles_v1";

export const GRADE_LEVEL_OPTIONS = [
  { label: "Nursery", value: -2 },
  { label: "LKG", value: -1 },
  { label: "UKG", value: 0 },
  { label: "Grade 1", value: 1 },
  { label: "Grade 2", value: 2 },
  { label: "Grade 3", value: 3 },
  { label: "Grade 4", value: 4 },
  { label: "Grade 5", value: 5 },
  { label: "Grade 6", value: 6 },
  { label: "Grade 7", value: 7 },
  { label: "Grade 8", value: 8 },
  { label: "Grade 9", value: 9 },
  { label: "Grade 10", value: 10 },
  { label: "Grade 11", value: 11 },
  { label: "Grade 12", value: 12 },
] as const;

export const DEFAULT_STAFF_PROFILES: StaffDutyProfile[] = [
  { id: "ST-01", name: "Swati Ma'am", designation: "Pre-Primary Class Teacher", minGrade: -2, maxGrade: 0, classTeacherFor: "Nursery" },
  { id: "ST-02", name: "Priyanka Ma'am", designation: "KG Class Teacher", minGrade: -2, maxGrade: 0, classTeacherFor: "LKG" },
  { id: "ST-03", name: "Reeta Ma'am", designation: "UKG Class Teacher", minGrade: -2, maxGrade: 0, classTeacherFor: "UKG" },
  { id: "ST-04", name: "Deepa D Ma'am", designation: "Primary Faculty", minGrade: 1, maxGrade: 5, classTeacherFor: "Grade 2" },
  { id: "ST-05", name: "Deepa B Ma'am", designation: "Primary Faculty", minGrade: 1, maxGrade: 5, classTeacherFor: "Grade 4" },
  { id: "ST-06", name: "Aradhana Ma'am", designation: "Middle School Faculty", minGrade: 4, maxGrade: 8, classTeacherFor: "Grade 6" },
  { id: "ST-07", name: "Rajesh Bisht", designation: "Middle & Science Faculty", minGrade: 4, maxGrade: 8, classTeacherFor: "Grade 8" },
  { id: "ST-08", name: "Nitin Tripathi", designation: "PGT Computer Science", minGrade: 9, maxGrade: 12, classTeacherFor: "Grade 12" },
  { id: "ST-09", name: "Kavita Joshi", designation: "Senior Mathematics Faculty", minGrade: 9, maxGrade: 12, classTeacherFor: "Grade 10" },
  { id: "ST-10", name: "Arjun Sir", designation: "TGT / PGT Faculty", minGrade: 6, maxGrade: 12 },
  { id: "ST-11", name: "Karan Sir", designation: "Senior Faculty", minGrade: 9, maxGrade: 12 },
  { id: "ST-12", name: "Kiran Ma'am", designation: "Middle Faculty", minGrade: 4, maxGrade: 8 },
  { id: "ST-13", name: "Pushpa Ma'am", designation: "Primary Faculty", minGrade: 1, maxGrade: 5 },
  { id: "ST-14", name: "Rakesh Sir", designation: "Senior Faculty", minGrade: 9, maxGrade: 12 },
  { id: "ST-15", name: "Lalit Sir", designation: "Middle Faculty", minGrade: 4, maxGrade: 8 },
  { id: "ST-16", name: "Mukesh Sir", designation: "Senior Faculty", minGrade: 9, maxGrade: 12 },
];

export function classToGradeNum(classLabel: string): number {
  const norm = classLabel.trim().toLowerCase();
  if (norm === "nursery" || norm === "nr") return -2;
  if (norm === "lkg") return -1;
  if (norm === "ukg") return 0;
  const match = norm.match(/(\d+)/);
  return match ? Number(match[1]) : 9;
}

export function loadStaffDutyProfiles(): StaffDutyProfile[] {
  if (typeof window === "undefined") return DEFAULT_STAFF_PROFILES;
  try {
    const raw = window.localStorage.getItem(ROSTER_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(DEFAULT_STAFF_PROFILES));
      return DEFAULT_STAFF_PROFILES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_STAFF_PROFILES;
  } catch {
    return DEFAULT_STAFF_PROFILES;
  }
}

export function saveStaffDutyProfiles(profiles: StaffDutyProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage errors
  }
}
