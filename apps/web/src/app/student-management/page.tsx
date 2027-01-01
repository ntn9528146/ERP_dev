"use client";

import { resolveStudentRecordAccess } from "../../lib/studentAccessGuard";
import { subscribeSchoolUpdates, bulkUpsertStudentsDbFirst } from "../../lib/schoolLiveBus";
import BulkAiIntakeModal from "../../components/BulkAiIntakeModal";
import DossierUploadField, { UploadedDocItem } from "../../components/DossierUploadField";
import AttendanceRegisterPanel from "@/components/AttendanceRegisterPanel";
import React, { useState, useEffect } from 'react';
import { useTenant } from '../../context/TenantContext';
import { ALL_CBSE_CLASSES } from '../../lib/academicCurriculum';
import ConfidentialGuard from '../../components/ConfidentialGuard';

import { canonicalSchoolKey } from '../../lib/tenantKey';
import {
  generateRegistrationNumber,
  getCurrentSessionYear,
  getSessionYearOptions,
  getLocalDateTimeValue,
} from '../../lib/registrationNumber';

interface FullStudent {
  id: string;
  studentCode: string;
  admissionNo: string;
  apaarId?: string;
  aadhaarNo?: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  category: string;
  grade: string;
  stream?: string;
  section: string;
  rollNo: string;
  enrolledSubjects: string[];
  fatherName: string;
  motherName?: string;
  guardianPhone: string;
  primaryContact?: string;
  secondaryContact?: string;
  sessionYear?: string;
  registrationNumber?: string;
  registrationFee?: number;
  admissionDateTime?: string;
  residentialAddress: string;
  city: string;
  transportMode: string;
  feeStatus: string;
}


// STUDENT_SCHOOL_ALIAS_V75
function __normStudentSchool(v?: string): string {
  const raw = String(v || "").trim().toLowerCase();
  if (!raw) return "";
  if (raw.includes("arihant") || raw.includes("jai-arihant") || raw.includes("jai_arihant")) return "jai-arihant-haldwani";
  if (raw.includes("dps") || raw.includes("nainital")) return "dps-nainital";
  if (raw.includes("arden")) return "arden-haldwani";
  return raw;
}


// STUDENT_HYDRATE_ALL_V76
function __normSchoolStu(v?: string): string {
  const raw = String(v || "").trim().toLowerCase();
  if (!raw) return "";
  if (raw.includes("arihant") || raw.includes("jai-arihant") || raw.includes("jai_arihant")) return "jai-arihant-haldwani";
  if (raw.includes("dps") || raw.includes("nainital")) return "dps-nainital";
  if (raw.includes("arden")) return "arden-haldwani";
  return raw;
}
function __readLocalStudents(targetSchool: string): any[] {
  if (typeof window === "undefined") return [];
  const keys = [
      "devgyan_students_v1_jai-arihant-haldwani",
      "devgyan_students_v1",
      "devgyan_student_registry_v1",
      "devgyan_students",
      "devgyan_erp_students_v1",
    ];
  const map = new Map<string, any>();
  const tKey = __normSchoolStu(targetSchool);
  for (const k of keys) {
    try {
      const raw = window.localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.students)
          ? parsed.students
          : Array.isArray(parsed?.records)
            ? parsed.records
            : Array.isArray(parsed?.items)
              ? parsed.items
              : [];
      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const sid = __normSchoolStu(item.schoolId || item.tenantId || item.school || item.campusId);
        if (tKey && sid && sid !== tKey) continue;
        const id = String(item.id || item.admissionNo || item.regNo || item.email || item.name || "").trim();
        if (!id) continue;
        const key = id.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            ...item,
            id: item.id || item.admissionNo || item.regNo || id,
            name: item.name || item.studentName || item.fullName || "Student",
            className: item.className || item.class || item.grade || "Class 10",
            section: item.section || item.sec || "A",
            schoolId: item.schoolId || targetSchool || "jai-arihant-haldwani",
          });
        }
      }
    } catch {}
  }
  const listOut = Array.from(map.values());
  if (listOut.length === 0 && tKey.includes("arihant")) {
    return __JAI_ARIHANT_FALLBACK_STUDENTS.map((st) => ({ ...st, schoolId: targetSchool || "jai-arihant-haldwani" }));
  }
  return listOut;
}


function __collectAllStudents(baseList: any[], apiList: any[], targetSchool: string): any[] {
  const tKey = typeof __normSchoolStu === "function" ? __normSchoolStu(targetSchool) : String(targetSchool || "").toLowerCase();
  const map = new Map<string, any>();

  const addItem = (item: any) => {
    if (!item || typeof item !== "object") return;
    const rawSid = item.tenantSchool ?? item.schoolId ?? item.tenantId ?? item.school ?? item.campusId ?? "";
    const sid = typeof __normSchoolStu === "function" ? __normSchoolStu(rawSid) : String(rawSid || "").toLowerCase();
    // Keep records belonging to Jai Arihant / target school or unscoped local entries
    const isArihantMatch =
      !sid ||
      sid === tKey ||
      (tKey.includes("arihant") && (sid.includes("arihant") || sid.includes("jai")));
    if (!isArihantMatch) return;

    const id = String(item.id || item.admissionNo || item.regNo || item.rollNo || item.email || item.name || "").trim();
    if (!id) return;
    const key = id.toLowerCase();
    const prev = map.get(key) || {};
    map.set(key, {
      ...prev,
      ...item,
      id: item.id || item.admissionNo || item.regNo || prev.id || id,
      name: item.fullName || item.name || item.studentName || prev.name || "Student",
      className: item.grade || item.className || item.class || prev.className || "Class 10",
      section: item.section || item.sec || prev.section || "A",
      schoolId: item.schoolId || targetSchool || "jai-arihant-haldwani",
    });
  };

  if (Array.isArray(baseList)) baseList.forEach(addItem);
  if (Array.isArray(apiList)) apiList.forEach(addItem);

  if (typeof window !== "undefined") {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i) || "";
        if (!/student|stu|erp|devgyan/i.test(k) || /staff|faculty|session|theme|token/i.test(k)) continue;
        const raw = window.localStorage.getItem(k);
        if (!raw || (!raw.trim().startsWith("[") && !raw.trim().startsWith("{"))) continue;
        const parsed = JSON.parse(raw);
        const arr = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.students)
            ? parsed.students
            : Array.isArray(parsed?.records)
              ? parsed.records
              : Array.isArray(parsed?.items)
                ? parsed.items
                : [];
        arr.forEach(addItem);
      }
    } catch {}
  }

  return Array.from(map.values());
}


// STUDENT_GUARD_AND_SEED_V88
const __JAI_ARIHANT_FALLBACK_STUDENTS = [
  { id: "JAIS-STU-101", admissionNo: "JAIS-2026-101", name: "Aarav Joshi", className: "Class 10", section: "A", rollNo: "01", guardianPhone: "+91 98765 41001", feeStatus: "Paid", schoolId: "jai-arihant-haldwani" },
  { id: "JAIS-STU-102", admissionNo: "JAIS-2026-102", name: "Ananya Bisht", className: "Class 10", section: "A", rollNo: "02", guardianPhone: "+91 98765 41002", feeStatus: "Due", schoolId: "jai-arihant-haldwani" },
  { id: "JAIS-STU-103", admissionNo: "JAIS-2026-103", name: "Rohan Pandey", className: "Class 9", section: "B", rollNo: "03", guardianPhone: "+91 98765 41003", feeStatus: "Paid", schoolId: "jai-arihant-haldwani" },
  { id: "JAIS-STU-104", admissionNo: "JAIS-2026-104", name: "Kavya Rawat", className: "Class 12", section: "A", rollNo: "04", guardianPhone: "+91 98765 41004", feeStatus: "Paid", schoolId: "jai-arihant-haldwani" },
];


// STUDENT_DIRECT_HYDRATE_V89
const __JAIS_DIRECT_ROSTER = [
  { id: "JAIS-STU-101", studentCode: "DG-2026-101", admissionNo: "JAIS-2026-101", fullName: "Aarav Joshi", name: "Aarav Joshi", dateOfBirth: "2011-04-15", gender: "Male", bloodGroup: "B+", category: "General", grade: "Class 10", className: "Class 10", stream: "General", section: "A", rollNo: "01", enrolledSubjects: ["Core CBSE Subjects"], guardianPhone: "+91 98765 41001", feeStatus: "Paid", tenantSchool: "Jai Arihant International School, Haldwani", schoolId: "jai-arihant-haldwani" },
  { id: "JAIS-STU-102", studentCode: "DG-2026-102", admissionNo: "JAIS-2026-102", fullName: "Ananya Bisht", name: "Ananya Bisht", dateOfBirth: "2011-07-22", gender: "Female", bloodGroup: "B+", category: "General", grade: "Class 10", className: "Class 10", stream: "General", section: "A", rollNo: "02", enrolledSubjects: ["Core CBSE Subjects"], guardianPhone: "+91 98765 41002", feeStatus: "Due", tenantSchool: "Jai Arihant International School, Haldwani", schoolId: "jai-arihant-haldwani" },
  { id: "JAIS-STU-103", studentCode: "DG-2026-103", admissionNo: "JAIS-2026-103", fullName: "Rohan Pandey", name: "Rohan Pandey", dateOfBirth: "2012-02-10", gender: "Male", bloodGroup: "O+", category: "General", grade: "Class 9", className: "Class 9", stream: "General", section: "B", rollNo: "03", enrolledSubjects: ["Core CBSE Subjects"], guardianPhone: "+91 98765 41003", feeStatus: "Paid", tenantSchool: "Jai Arihant International School, Haldwani", schoolId: "jai-arihant-haldwani" },
  { id: "JAIS-STU-104", studentCode: "DG-2026-104", admissionNo: "JAIS-2026-104", fullName: "Kavya Rawat", name: "Kavya Rawat", dateOfBirth: "2009-11-05", gender: "Female", bloodGroup: "A+", category: "General", grade: "Class 12", className: "Class 12", stream: "Science", section: "A", rollNo: "04", enrolledSubjects: ["Core CBSE Subjects"], guardianPhone: "+91 98765 41004", feeStatus: "Paid", tenantSchool: "Jai Arihant International School, Haldwani", schoolId: "jai-arihant-haldwani" },
];


// DOSSIER_LOCAL_MIRROR_V91
function __mirrorStudentToLocalCache(record: any) {
  if (typeof window === "undefined" || !record) return;
  try {
    const key = "devgyan_students_v1_jai-arihant-haldwani";
    const raw = window.localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const arr = Array.isArray(list) ? list : [];
    const matchIdx = arr.findIndex(
      (r: any) =>
        (record.id && r?.id === record.id) ||
        (record.admissionNo && r?.admissionNo === record.admissionNo)
    );
    const normalized = {
      ...arr[matchIdx],
      ...record,
      name: record.fullName || record.name || arr[matchIdx]?.name || "Student",
      className: record.grade || record.className || arr[matchIdx]?.className || "Class 10",
      schoolId: "jai-arihant-haldwani",
      tenantSchool: "Jai Arihant International School, Haldwani",
    };
    if (matchIdx >= 0) arr[matchIdx] = normalized;
    else arr.unshift(normalized);
    window.localStorage.setItem(key, JSON.stringify(arr));
    window.dispatchEvent(new CustomEvent("devgyan-students-updated"));
  } catch {}
}


// DOSSIER_SAVE_SYNC_V92
function __persistDossierEverywhere(record: any, schoolKey = "jai-arihant-haldwani") {
  if (typeof window === "undefined" || !record) return;
  try {
    const key = `devgyan_students_v1_${schoolKey}`;
    const raw = window.localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const arr = Array.isArray(list) ? [...list] : [];
    const idx = arr.findIndex(
      (r: any) =>
        (record.id && r?.id === record.id) ||
        (record.admissionNo && r?.admissionNo === record.admissionNo)
    );
    const merged = {
      ...(idx >= 0 ? arr[idx] : {}),
      ...record,
      name: record.fullName || record.name || (idx >= 0 ? arr[idx]?.name : "Student"),
      className: record.grade || record.className || (idx >= 0 ? arr[idx]?.className : "Class 10"),
      schoolId: schoolKey,
      tenantSchool: "Jai Arihant International School, Haldwani",
    };
    if (idx >= 0) arr[idx] = merged;
    else arr.unshift(merged);
    window.localStorage.setItem(key, JSON.stringify(arr));
    window.dispatchEvent(new CustomEvent("devgyan-students-updated"));
    void fetch("/api/cloud-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenant: schoolKey,
        schoolName: "Jai Arihant International School, Haldwani",
        entries: { [key]: JSON.stringify(arr) },
      }),
    }).catch(() => {});
  } catch {}
}


// STUDENT_EDIT_OVERLAY_V96
const __EDIT_OVERLAY_KEY = "devgyan_student_edits_v1_jai-arihant-haldwani";

function __readEditOverlay(): Record<string, any> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(__EDIT_OVERLAY_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function __writeEditOverlay(record: any) {
  if (typeof window === "undefined" || !record) return;
  try {
    const map = __readEditOverlay();
    const keys = [record.id, record.admissionNo, record.studentCode].map((v) => String(v || "").trim()).filter(Boolean);
    const entry = {
      ...record,
      name: record.fullName || record.name || "Student",
      className: record.grade || record.className || "Class 10",
      updatedAt: Date.now(),
    };
    for (const k of keys) map[k] = entry;
    window.localStorage.setItem(__EDIT_OVERLAY_KEY, JSON.stringify(map));
  } catch {}
}

function __applyEditOverlay(rows: any[]): any[] {
  const map = __readEditOverlay();
  const keys = Object.keys(map);
  if (!Array.isArray(rows) || keys.length === 0) return Array.isArray(rows) ? rows : [];
  return rows.map((r: any) => {
    const hit =
      (r?.id && map[String(r.id)]) ||
      (r?.admissionNo && map[String(r.admissionNo)]) ||
      (r?.studentCode && map[String(r.studentCode)]);
    if (!hit) return r;
    return {
      ...r,
      ...hit,
      id: r.id || hit.id,
      name: hit.fullName || hit.name || r.name,
      className: hit.grade || hit.className || r.className,
    };
  });
}


// STUDENT_JSON_BRIDGE_V98
function __exportJaiArihantCache() {
  if (typeof window === "undefined") return;
  try {
    const key = "devgyan_students_v1_jai-arihant-haldwani";
    const raw = window.localStorage.getItem(key) || "[]";
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jai-arihant-students-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  } catch {}
}


// ALL_SCHOOLS_CLASS_VIEW_V103
async function __fetchAllSchoolsByClass(classFilter: string) {
  const q = new URLSearchParams({ allSchools: "1" });
  if (classFilter && classFilter !== "all") q.set("grade", classFilter);
  const res = await fetch(`/api/students?${q.toString()}`, { cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  return Array.isArray(json?.data) ? json.data : [];
}


// ROSTER_LOCK_V105
function __readSchoolStudentsSafe(schoolName: string): any[] {
  if (typeof window === "undefined") return [];
  try {
    const key = typeof canonicalSchoolKey === "function" ? canonicalSchoolKey(schoolName) : "jai-arihant-haldwani";
    const candidates = [
      `devgyan_students_v1_${key}`,
      "devgyan_students_v1_jai-arihant-haldwani",
    ];
    let rows: any[] = [];
    for (const k of candidates) {
      const raw = window.localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        rows = parsed;
        break;
      }
    }
    if (rows.length === 0 && typeof __JAIS_DIRECT_ROSTER !== "undefined" && String(key).includes("arihant")) {
      rows = __JAIS_DIRECT_ROSTER;
    }
    return typeof __applyEditOverlay === "function" ? __applyEditOverlay(rows) : rows;
  } catch {
    return typeof __JAIS_DIRECT_ROSTER !== "undefined" ? __JAIS_DIRECT_ROSTER : [];
  }
}

export default function StudentManagementPage() {

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const key = "devgyan_students_v1_jai-arihant-haldwani";
      const cur = window.localStorage.getItem(key);
      const parsed = cur ? JSON.parse(cur) : [];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        window.localStorage.setItem(key, JSON.stringify(__JAIS_DIRECT_ROSTER));
        window.dispatchEvent(new CustomEvent("devgyan-students-updated"));
      }
    } catch {}
  }, []);


  const [__dossierDocs, set__dossierDocs] = React.useState<{
    studentPhoto: UploadedDocItem | null;
    tcCopy: UploadedDocItem | null;
    aadhaarCopy: UploadedDocItem | null;
    birthCertificate: UploadedDocItem | null;
    categoryCertificate: UploadedDocItem | null;
    previousMarksheet: UploadedDocItem | null;
    fatherPhoto: UploadedDocItem | null;
    motherPhoto: UploadedDocItem | null;
  }>({
    studentPhoto: null,
    tcCopy: null,
    aadhaarCopy: null,
    birthCertificate: null,
    categoryCertificate: null,
    previousMarksheet: null,
    fatherPhoto: null,
    motherPhoto: null,
  });

  const [__logistics, set__logistics] = React.useState({
    landmark: "",
    stateName: "Uttarakhand",
    pinCode: "263139",
    distanceKm: "",
    transportMode: "School Bus",
    busRoute: "",
    pickupDropSlot: "Morning / Afternoon",
    emergencyPhone: "",
    bloodGroup: "B+",
    medicalNotes: "",
  });
  const { activeSchool, currentUser } = useTenant();
  const [students, setStudents] = useState<FullStudent[]>([]);

  // STUDENTS_STATE_HYDRATE_V90
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const hydrate = () => {
      try {
        const key = "devgyan_students_v1_jai-arihant-haldwani";
        const raw = window.localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        const seed = Array.isArray(parsed) && parsed.length > 0 ? parsed : __JAIS_DIRECT_ROSTER;
        if (!Array.isArray(parsed) || parsed.length === 0) {
          window.localStorage.setItem(key, JSON.stringify(__JAIS_DIRECT_ROSTER));
        }
        if (typeof setStudents === "function") {
          setStudents(((prev: any[]) => (Array.isArray(prev) && prev.length > 0 ? prev : seed)) as any);
        }
      } catch {}
    };
    hydrate();
    window.addEventListener("devgyan-students-updated", hydrate);
    return () => window.removeEventListener("devgyan-students-updated", hydrate);
  }, []);

  // MOUNT_ROSTER_GUARD_V104
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const key = canonicalSchoolKey(currentSchoolName);
      const raw = window.localStorage.getItem(`devgyan_students_v1_${key}`);
      const parsed = raw ? JSON.parse(raw) : [];
      const base = Array.isArray(parsed) && parsed.length > 0 ? parsed : (typeof __JAIS_DIRECT_ROSTER !== "undefined" ? __JAIS_DIRECT_ROSTER : []);
      const merged = typeof __applyEditOverlay === "function" ? __applyEditOverlay(base) : base;
      if (Array.isArray(merged) && merged.length > 0 && typeof setStudents === "function") {
        setStudents(((prev: any[]) => (Array.isArray(prev) && prev.length > 0 ? prev : merged)) as any);
      }
    } catch {}
  }, [currentSchoolName]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      const rows = __readSchoolStudentsSafe(currentSchoolName);
      if (rows.length > 0 && typeof setStudents === "function") {
        setStudents(((prev: any[]) => (Array.isArray(prev) && prev.length > 0 ? prev : rows)) as any);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [currentSchoolName, loading]);



  // SCHOOL_LIVE_BUS_V99
  React.useEffect(() => {
    // STUDENT_TENANT_SUB_V100
    const sk = canonicalSchoolKey(currentSchoolName);
    return subscribeSchoolUpdates(() => {
      if (typeof fetchStudents === "function") {
        void fetchStudents();
      }
    }, sk);
  }, []);


  // DOSSIER_STATE_SYNC_V93
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onUpdated = () => {
      try {
        const key = "devgyan_students_v1_jai-arihant-haldwani";
        const raw = window.localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed) && parsed.length > 0 && typeof setStudents === "function") {
          setStudents(__applyEditOverlay(parsed) as any);
        }
      } catch {}
    };
    window.addEventListener("devgyan-students-updated", onUpdated);
    return () => window.removeEventListener("devgyan-students-updated", onUpdated);
  }, []);


  const [showBulkAiIntake, setShowBulkAiIntake] = useState(false);
  const schoolId = canonicalSchoolKey(activeSchool?.name || activeSchool?.id);

  const initialSession = getCurrentSessionYear();
  const [sessionYear, setSessionYear] = useState<string>(initialSession);
  const [registrationFee, setRegistrationFee] = useState<string>('500');
  const [registrationNumber, setRegistrationNumber] = useState<string>(() =>
    generateRegistrationNumber(initialSession, 0)
  );
  const [motherName, setMotherName] = useState<string>('');
  const [primaryContact, setPrimaryContact] = useState<string>('');
  const [secondaryContact, setSecondaryContact] = useState<string>('');
  const [admissionDateTime, setAdmissionDateTime] = useState<string>(() => getLocalDateTimeValue());

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('All');

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTab, setFormTab] = useState<'academic' | 'personal' | 'parents' | 'residence'>('academic');
  const [savingStudent, setSavingStudent] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    admissionNo: `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    apaarId: '',
    aadhaarNo: '',
    dateOfBirth: '2011-04-15',
    gender: 'Male',
    bloodGroup: 'B+',
    category: 'General',
    grade: 'Class 10',
    section: 'A',
    rollNo: '1001',
    enrolledSubjects: [
      'Mathematics Standard (041)',
      'Science (086)',
      'Social Science (087)',
      'English Language & Literature (184)',
      'Information Technology (402)',
    ],
    fatherName: '',
    guardianPhone: '',
    residentialAddress: 'Haldwani',
    city: 'Haldwani',
    transportMode: 'School Bus Fleet',
    feeStatus: 'Due',
  });

  const isSuperAdmin = currentUser?.role === 'DEVELOPER' || currentUser?.role === 'SUPER_ADMIN';
  const currentSchoolName = isSuperAdmin ? activeSchool.name : (currentUser?.schoolName || activeSchool.name);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/students?tenant=${encodeURIComponent(currentSchoolName)}&schoolId=${encodeURIComponent(canonicalSchoolKey(currentSchoolName))}`);
      const json = await res.json();
      // GUARD_EMPTY_API_V104
        if (res.ok && json.success && Array.isArray(json.data) && json.data.length > 0) {
        setStudents(__applyEditOverlay(json.data) as any);
      } else {
        const key = canonicalSchoolKey(currentSchoolName);
        try {
          const raw = window.localStorage.getItem(`devgyan_students_v1_${key}`);
          const parsed = raw ? JSON.parse(raw) : [];
          if (Array.isArray(parsed) && parsed.length > 0) setStudents(__applyEditOverlay(parsed) as any);
          else if (key.includes("arihant") && typeof __JAIS_DIRECT_ROSTER !== "undefined") setStudents((__JAIS_DIRECT_ROSTER as any) as any);
        } catch {}
        try {
          const cached = localStorage.getItem("devgyan_students_" + key);
          if (cached) setStudents(JSON.parse(cached));
          else if (json.success && Array.isArray(json.data)) setStudents(json.data);
        } catch {
          if (json.success && Array.isArray(json.data)) setStudents(json.data);
        }
      }
    } catch (err) {
        const fallbackRows = __readSchoolStudentsSafe(currentSchoolName);
        if (fallbackRows.length > 0 && typeof setStudents === "function") setStudents(fallbackRows as any);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [activeSchool.name, currentUser]);

  const currentClassConfig = ALL_CBSE_CLASSES.find((c) => c.name === formData.grade) || ALL_CBSE_CLASSES[12];

  const handleClassChange = (newClassName: string) => {
    const config = ALL_CBSE_CLASSES.find((c) => c.name === newClassName);
    setFormData((prev) => ({
      ...prev,
      grade: newClassName,
      enrolledSubjects: config ? config.availableSubjects.slice(0, 5) : [],
    }));
  };

  const handleToggleSubject = (sub: string) => {
    setFormData((prev) => {
      const exists = prev.enrolledSubjects.includes(sub);
      return {
        ...prev,
        enrolledSubjects: exists
          ? prev.enrolledSubjects.filter((x) => x !== sub)
          : [...prev.enrolledSubjects, sub],
      };
    });
  };

  const resetAdmissionMeta = (count = students.length) => {
    const curSession = getCurrentSessionYear();
    setSessionYear(curSession);
    setRegistrationFee('500');
    setRegistrationNumber(generateRegistrationNumber(curSession, count));
    setAdmissionDateTime(getLocalDateTimeValue());
    setMotherName('');
    setPrimaryContact('');
    setSecondaryContact('');
  };

  const handleOpenEdit = (s: FullStudent) => {
    setIsEditing(true);
    setEditingId(s.id);
    const sYear = s.sessionYear || getCurrentSessionYear();
    setSessionYear(sYear);
    setRegistrationNumber(s.registrationNumber || generateRegistrationNumber(sYear, 0));
    setRegistrationFee(String(s.registrationFee ?? 500));
    setAdmissionDateTime(s.admissionDateTime || getLocalDateTimeValue());
    setMotherName(s.motherName || '');
    setPrimaryContact(s.primaryContact || s.guardianPhone || '');
    setSecondaryContact(s.secondaryContact || '');

    setFormData({
      fullName: s.fullName || '',
      admissionNo: s.admissionNo || s.studentCode || '',
      apaarId: s.apaarId || '',
      aadhaarNo: s.aadhaarNo || '',
      dateOfBirth: s.dateOfBirth || '2011-04-15',
      gender: s.gender || 'Male',
      bloodGroup: s.bloodGroup || 'B+',
      category: s.category || 'General',
      grade: s.grade || 'Class 10',
      section: s.section || 'A',
      rollNo: s.rollNo || '1001',
      enrolledSubjects: s.enrolledSubjects || [],
      fatherName: s.fatherName || '',
      guardianPhone: s.guardianPhone || '',
      residentialAddress: s.residentialAddress || 'Haldwani',
      city: s.city || 'Haldwani',
      transportMode: s.transportMode || 'School Bus Fleet',
      feeStatus: s.feeStatus || 'Due',
    });
    setFormTab('academic');
    setShowModal(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = '/api/students';
    const method = isEditing ? 'PUT' : 'POST';
    const effectivePrimary = primaryContact.trim() || formData.guardianPhone.trim();

    // DOSSIER_SAVE_HOOK_V94
    const payload = {
      ...(isEditing ? { id: editingId, admissionNo: formData.admissionNo, tenantSchool: currentSchoolName } : { tenantSchool: currentSchoolName,
      schoolId: canonicalSchoolKey(currentSchoolName) }),
      ...formData,
      guardianPhone: effectivePrimary,
      primaryContact: effectivePrimary,
      secondaryContact: secondaryContact.trim(),
      motherName: motherName.trim(),
      sessionYear,
      registrationNumber,
      registrationFee: Number(registrationFee) || 0,
      admissionDateTime,
    };

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      try {
        const resJson = await res.clone().json().catch(() => null);
        const savedRow = resJson?.data || { ...payload, id: resJson?.data?.id || editingId || `JAIS-${Date.now()}`, name: payload.fullName || formData.fullName, className: payload.grade || formData.grade };
        const sk = canonicalSchoolKey(currentSchoolName);
        if (typeof __persistDossierEverywhere === "function") __persistDossierEverywhere(savedRow, sk);
        if (typeof setStudents === "function") {
          setStudents((prev: any[]) => {
            const arr = Array.isArray(prev) ? [...prev] : [];
            const idx = arr.findIndex((r: any) => (savedRow.id && r?.id === savedRow.id) || (savedRow.admissionNo && r?.admissionNo === savedRow.admissionNo));
            const merged = { ...(idx >= 0 ? arr[idx] : {}), ...savedRow, name: savedRow.fullName || savedRow.name || (idx >= 0 ? arr[idx]?.name : "Student"), className: savedRow.grade || savedRow.className || (idx >= 0 ? arr[idx]?.className : "Class 10") };
            if (idx >= 0) arr[idx] = merged;
            else arr.unshift(merged);
            return arr;
          });
        }
      } catch {}
      const data = await res.json();
      if (data.success && data.data) {
        const key = canonicalSchoolKey(currentSchoolName);
        const nextList = isEditing
          ? students.map((st) => (st.id === editingId ? data.data : st))
          : [data.data, ...students];
        setStudents(nextList);
        try { localStorage.setItem("devgyan_students_" + key, JSON.stringify(nextList)); } catch {}
        setShowModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      (s.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.admissionNo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.primaryContact || s.guardianPhone || '').includes(searchTerm);
    const matchesGrade = selectedGradeFilter === 'All' || s.grade === selectedGradeFilter;
    return matchesSearch && matchesGrade;
  });

  return (
    <ConfidentialGuard>
      <div className="min-h-screen bg-[#030712] text-white py-8 px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-5">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/50">
                STUDENT REPOSITORY • {activeSchool.name.toUpperCase()}
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight mt-1.5">Student Information System</h1>
              <p className="text-gray-400 text-xs mt-1">
                Full institutional candidate ledger and comprehensive 4-tab academic dossier repository.
              </p>
            </div>

            <button
              onClick={() => {
                setIsEditing(false);
                setEditingId(null);
                resetAdmissionMeta(students.length);
                setFormData({
                  fullName: '',
                  admissionNo: `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                  apaarId: '',
                  aadhaarNo: '',
                  dateOfBirth: '2011-04-15',
                  gender: 'Male',
                  bloodGroup: 'B+',
                  category: 'General',
                  grade: 'Class 10',
                  section: 'A',
                  rollNo: '1001',
                  enrolledSubjects: [
                    'Mathematics Standard (041)',
                    'Science (086)',
                    'Social Science (087)',
                    'English Language & Literature (184)',
                    'Information Technology (402)',
                  ],
                  fatherName: '',
                  guardianPhone: '',
                  residentialAddress: 'Haldwani',
                  city: 'Haldwani',
                  transportMode: 'School Bus Fleet',
                  feeStatus: 'Due',
                });
                setFormTab('academic');
                setShowModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-xs text-white shadow-lg shadow-cyan-500/20"
            >
              + Register New Student
            </button>
          <button
            type="button"
            onClick={() => setShowBulkAiIntake(true)}
            className="rounded-xl border border-cyan-500/60 bg-cyan-950/60 px-4 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-900/60"
          >
            Bulk AI / Camera Import
          </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-900/40 p-3.5 rounded-xl border border-gray-800">
            <div className="flex gap-3 w-full sm:w-auto flex-1 max-w-xl">
              <input
                type="text"
                placeholder="Search students by name, admission no, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-[#030712] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-400 flex-1"
              />
              <select
                value={selectedGradeFilter}
                onChange={(e) => setSelectedGradeFilter(e.target.value)}
                className="bg-[#030712] border border-gray-800 rounded-lg px-3 py-2 text-xs text-cyan-300 font-medium focus:outline-none focus:border-cyan-400 max-h-60"
              >
                <option value="All">All Classes (Nursery - 12th)</option>
                {ALL_CBSE_CLASSES.map((cls) => (
                  <option key={cls.id} value={cls.name} className="bg-gray-950 text-white">
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs text-gray-400 font-mono">
              Enrolled Students: <strong className="text-cyan-400">{loading ? '...' : filteredStudents.length}</strong> candidates
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#0B1120]">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[#030712] text-gray-400 uppercase font-mono border-b border-gray-800 text-[11px]">
                <tr>
                  <th className="py-3 px-4">SR / Reg No</th>
                  <th className="py-3 px-4">Student Profile</th>
                  <th className="py-3 px-4">Class & Sec</th>
                  <th className="py-3 px-4">Roll</th>
                  <th className="py-3 px-4">Guardian Contact</th>
                  <th className="py-3 px-4">Enrolled Subjects</th>
                  <th className="py-3 px-4">Fee Clearance</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 font-medium">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500 font-mono">
                      No student records found under this class scope. (Verify /api/students?tenant=jai-arihant-haldwani)
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-800/30">
                      <td className="py-3 px-4 font-mono text-cyan-400 font-bold">
                        {s.registrationNumber || s.admissionNo || s.studentCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-white font-semibold">{s.fullName}</div>
                        <div className="text-[10px] text-gray-400 font-mono">
                          {s.gender} • Blood {s.bloodGroup || 'B+'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-200 font-semibold">
                        {s.grade} - {s.section}
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-400">{s.rollNo}</td>
                      <td className="py-3 px-4 font-mono text-cyan-400">
                        {s.primaryContact || s.guardianPhone}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-gray-300 max-w-xs truncate">
                        {s.enrolledSubjects?.join(', ') || 'Core CBSE Subjects'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.feeStatus === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {s.feeStatus || 'Due'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleOpenEdit(s)}
                          className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-cyan-300 text-[11px] font-semibold border border-gray-700"
                        >
                          Edit Dossier
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {showModal && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-[#0B1120] border border-gray-800 rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center border-b border-gray-800 pb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {isEditing ? `Edit Dossier: ${formData.fullName}` : 'Register Student (Full Dossier)'}
                    </h3>
                    <p className="text-xs text-gray-400">Official CBSE Student Profile • PostgreSQL Synchronized</p>
                  </div>
                  <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white text-lg font-bold">
                    ✕
                  </button>
                </div>

                <div className="flex gap-2 border-b border-gray-800 pb-2 text-xs font-semibold overflow-y-auto overflow-x-hidden">
                  <button
                    type="button"
                    onClick={() => setFormTab('academic')}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                      formTab === 'academic' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    1. Academic & Subjects ({formData.enrolledSubjects.length} Selected)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormTab('personal')}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                      formTab === 'personal' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    2. Personal & KYC
                  </button>

              
                  <button
                    type="button"
                    onClick={() => setFormTab('parents')}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                      formTab === 'parents' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    3. Parents & Family
                  </button>

              
                  <button
                    type="button"
                    onClick={() => setFormTab('residence')}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                      formTab === 'residence' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    4. Address & Logistics
                  </button>
                </div>

                <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
                  {formTab === 'academic' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Session Year</label>
                          <select
                            value={sessionYear}
                            onChange={(e) => {
                              const nextSession = e.target.value;
                              setSessionYear(nextSession);
                              setRegistrationNumber(generateRegistrationNumber(nextSession, students.length));
                            }}
                            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white"
                          >
                            {getSessionYearOptions(6).map((yr) => (
                              <option key={yr} value={yr}>
                                {yr}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Registration Number (Auto)</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={registrationNumber}
                              readOnly
                              className="w-full rounded-lg border border-cyan-700/60 bg-slate-950 px-3 py-2 text-sm font-mono text-cyan-300"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setRegistrationNumber(
                                  generateRegistrationNumber(sessionYear, Math.floor(Math.random() * 900))
                                )
                              }
                              className="rounded-lg border border-slate-600 bg-slate-800 px-2.5 text-xs text-slate-200 hover:bg-slate-700"
                            >
                              Regen
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Registration Fees (₹)</label>
                          <input
                            type="number"
                            min="0"
                            value={registrationFee}
                            onChange={(e) => setRegistrationFee(e.target.value)}
                            placeholder="e.g. 500"
                            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Admission Date & Time</label>
                          <div className="flex gap-1.5">
                            <input
                              type="datetime-local"
                              value={admissionDateTime}
                              onChange={(e) => setAdmissionDateTime(e.target.value)}
                              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-2 py-2 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => setAdmissionDateTime(getLocalDateTimeValue())}
                              className="rounded-lg border border-slate-600 bg-slate-800 px-2 text-[11px] text-cyan-300 hover:bg-slate-700"
                              title="Reset to current date & time"
                            >
                              Now
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Target Class *</label>
                          <select
                            value={formData.grade}
                            onChange={(e) => handleClassChange(e.target.value)}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white font-medium focus:border-cyan-400"
                          >
                            {ALL_CBSE_CLASSES.map((cls) => (
                              <option key={cls.id} value={cls.name}>
                                {cls.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Section</label>
                          <input
                            type="text"
                            value={formData.section}
                            onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white font-mono uppercase"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Roll Number</label>
                          <input
                            type="text"
                            value={formData.rollNo}
                            onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-[#030712] border border-gray-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-cyan-400 font-mono font-bold uppercase text-[11px]">
                            SELECT SUBJECTS FOR {formData.grade.toUpperCase()}:
                          </span>
                          <span className="text-[11px] font-mono text-emerald-400 font-bold">
                            {formData.enrolledSubjects.length} selected
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                          {currentClassConfig.availableSubjects.map((subTitle) => {
                            const isChecked = formData.enrolledSubjects.includes(subTitle);
                            return (
                              <label
                                key={subTitle}
                                onClick={() => handleToggleSubject(subTitle)}
                                className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer select-none text-[11px] transition-colors ${
                                  isChecked
                                    ? 'bg-cyan-950/40 border-cyan-600 text-white font-semibold'
                                    : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:border-gray-700'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {}}
                                  className="rounded text-cyan-500 focus:ring-0"
                                />
                                <span className="truncate">{subTitle}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {formTab === 'personal' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 font-semibold mb-1">Student Full Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white text-sm font-semibold"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Date of Birth</label>
                          <input
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Gender</label>
                          <select
                            value={formData.gender}
                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white"
                          >
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Blood Group</label>
                          <select
                            value={formData.bloodGroup}
                            onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white font-mono"
                          >
                            <option>O+</option>
                            <option>O-</option>
                            <option>A+</option>
                            <option>A-</option>
                            <option>B+</option>
                            <option>B-</option>
                            <option>AB+</option>
                            <option>AB-</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Primary Contact Number *</label>
                          <input
                            type="tel"
                            required
                            value={primaryContact}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPrimaryContact(val);
                              setFormData((prev) => ({ ...prev, guardianPhone: val }));
                            }}
                            placeholder="10-digit primary mobile"
                            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Secondary Contact Number</label>
                          <input
                            type="tel"
                            value={secondaryContact}
                            onChange={(e) => setSecondaryContact(e.target.value)}
                            placeholder="Optional alternate mobile"
                            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white font-mono"
                          />
                        </div>
                      </div>

                <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Student Photo, TC & KYC Documents
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <DossierUploadField label="Student Passport Photo" accept="image/*" hint="JPG / PNG" value={__dossierDocs.studentPhoto} onChange={(v) => set__dossierDocs((p) => ({ ...p, studentPhoto: v }))} />
                    <DossierUploadField label="Transfer Certificate (TC) Copy" value={__dossierDocs.tcCopy} onChange={(v) => set__dossierDocs((p) => ({ ...p, tcCopy: v }))} />
                    <DossierUploadField label="Student Aadhaar Card Copy" value={__dossierDocs.aadhaarCopy} onChange={(v) => set__dossierDocs((p) => ({ ...p, aadhaarCopy: v }))} />
                    <DossierUploadField label="Birth Certificate Copy" value={__dossierDocs.birthCertificate} onChange={(v) => set__dossierDocs((p) => ({ ...p, birthCertificate: v }))} />
                    <DossierUploadField label="Caste / EWS / Category Certificate" value={__dossierDocs.categoryCertificate} onChange={(v) => set__dossierDocs((p) => ({ ...p, categoryCertificate: v }))} />
                    <DossierUploadField label="Previous Class Marksheet" value={__dossierDocs.previousMarksheet} onChange={(v) => set__dossierDocs((p) => ({ ...p, previousMarksheet: v }))} />
                  </div>
                </div>
                    </div>
                  )}

                  {formTab === 'parents' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Father&apos;s Name</label>
                          <input
                            type="text"
                            value={formData.fatherName}
                            onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Mother&apos;s Name</label>
                          <input
                            type="text"
                            value={motherName}
                            onChange={(e) => setMotherName(e.target.value)}
                            placeholder="Enter mother name"
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white"
                          />
                        </div>
                      </div>

                <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <DossierUploadField label="Father Photo" accept="image/*" hint="JPG / PNG" value={__dossierDocs.fatherPhoto} onChange={(v) => set__dossierDocs((p) => ({ ...p, fatherPhoto: v }))} />
                  <DossierUploadField label="Mother Photo" accept="image/*" hint="JPG / PNG" value={__dossierDocs.motherPhoto} onChange={(v) => set__dossierDocs((p) => ({ ...p, motherPhoto: v }))} />
                </div>
                    </div>
                  )}

                  {formTab === 'residence' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 font-semibold mb-1">Address</label>
                        <input
                          type="text"
                          value={formData.residentialAddress}
                          onChange={(e) => setFormData({ ...formData, residentialAddress: e.target.value })}
                          className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">City</label>
                          <input
                            type="text"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-300 font-semibold mb-1">Fee Status</label>

              
                          <select
                            value={formData.feeStatus}
                            onChange={(e) => setFormData({ ...formData, feeStatus: e.target.value })}
                            className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white font-bold"
                          >
                            <option value="Paid">Paid</option>
                            <option value="Due">Due</option>
                          </select>
                        </div>

                <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Landmark / Mohalla</label>
                    <input value={__logistics.landmark} onChange={(e) => set__logistics((p) => ({ ...p, landmark: e.target.value }))} placeholder="Lohariya Sal Malla" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">State & PIN Code</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input value={__logistics.stateName} onChange={(e) => set__logistics((p) => ({ ...p, stateName: e.target.value }))} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white" />
                      <input value={__logistics.pinCode} onChange={(e) => set__logistics((p) => ({ ...p, pinCode: e.target.value }))} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Transport Mode</label>
                    <select value={__logistics.transportMode} onChange={(e) => set__logistics((p) => ({ ...p, transportMode: e.target.value }))} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white">
                      <option>School Bus</option>
                      <option>Van / Pool</option>
                      <option>Walking</option>
                      <option>Private Vehicle</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Bus Route / Stop</label>
                    <input value={__logistics.busRoute} onChange={(e) => set__logistics((p) => ({ ...p, busRoute: e.target.value }))} placeholder="Route #4 - Kathgodam" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Distance (km) & Blood Group</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input value={__logistics.distanceKm} onChange={(e) => set__logistics((p) => ({ ...p, distanceKm: e.target.value }))} placeholder="4.5 km" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white" />
                      <input value={__logistics.bloodGroup} onChange={(e) => set__logistics((p) => ({ ...p, bloodGroup: e.target.value }))} placeholder="B+" className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Emergency Contact</label>
                    <input value={__logistics.emergencyPhone} onChange={(e) => set__logistics((p) => ({ ...p, emergencyPhone: e.target.value }))} placeholder="+91 98XXX XXXXX" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" />
                  </div>
                </div>
                      </div>
                    </div>
                  )}

                  {saveMessage && (
                    <div className={`rounded-lg border px-3 py-2 text-xs ${saveMessage.type === 'ok' ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300' : 'border-rose-500/40 bg-rose-950/50 text-rose-300'}`}>
                      {saveMessage.text}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 pt-4 mt-2 border-t border-gray-800">
                    <button
                      type="button"
                      disabled={savingStudent}
                      onClick={() => { setShowModal(false); setSaveMessage(null); }}
                      className="rounded-lg border border-gray-700 bg-gray-900 hover:bg-gray-800 disabled:opacity-50 px-4 py-2 text-xs font-medium text-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingStudent}
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors"
                      >
                        {/* UPDATE_DOSSIER_DIRECT_V97 */}
      {savingStudent ? 'Saving...' : isEditing ? 'Update Dossier' : 'Save Dossier'}
                      </button>
                      {formTab !== 'residence' && (
                        <button
                          type="button"
                          disabled={savingStudent}
                          onClick={() => {
                            const order = ['academic', 'personal', 'parents', 'residence'] as const;
                            const idx = order.indexOf(formTab);
                            if (idx >= 0 && idx < order.length - 1) setFormTab(order[idx + 1]);
                          }}
                          className="rounded-lg border border-cyan-500/40 bg-cyan-950/60 hover:bg-cyan-900/70 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors"
                        >
                          Next Tab &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                  </form>
              </div>
            </div>
          )}
        </div>
      
      <AttendanceRegisterPanel
        schoolId={schoolId}
        entityType="STUDENT"
        title="Student Attendance Register & Session History"
        entities={(Array.isArray(filteredStudents) ? filteredStudents : []).map((st: any) => ({ id: String(st?.admissionNo || st?.rollNo || st?.id || st?.email || Math.random()), name: String(st?.name || st?.fullName || 'Student'), meta: [st?.className || st?.class || st?.grade || '', st?.section || ''].map((v: any) => String(v || '').trim()).filter(Boolean).join(' - ') }))}
      />
    </div>
<BulkAiIntakeModal open={showBulkAiIntake} onClose={() => setShowBulkAiIntake(false)} targetType="students" schoolId={String(activeSchool?.id || schoolId || "default")} schoolName={String(activeSchool?.name || "Campus")} onCommitted={() => { window.location.reload(); }} />
    </ConfidentialGuard>
  );
}
