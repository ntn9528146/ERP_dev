"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface SchoolTenant {
  id: string;
  name: string;
  code: string;
  domain: string;
  city: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'DEVELOPER' | 'SUPER_ADMIN' | 'PRINCIPAL' | 'DIRECTOR' | 'COORDINATOR' | 'TEACHER';
  designation?: string;
  schoolId: string;
  schoolName: string;
  assignedClasses?: string[];
}

interface TenantContextType {
  activeSchool: SchoolTenant;
  availableSchools: SchoolTenant[];
  setActiveSchool: (school: SchoolTenant) => void;
  addNewSchool: (school: Omit<SchoolTenant, 'id'>) => SchoolTenant;
  currentUser: UserSession | null;
  isAuthenticated: boolean;
  loginUser: (identifier: string, pass: string) => { success: boolean; message?: string };
  loginWithSecretToken: (token: string) => { success: boolean; message?: string };
  logout: () => void;
}

export const INITIAL_SCHOOLS: SchoolTenant[] = [
  { id: 'jai-arihant-haldwani', name: 'Jai Arihant International School, Haldwani', code: 'JAIS', domain: 'jaiarihant.edu', city: 'Haldwani' },
  { id: 'dps-nainital', name: 'Delhi Public School (Nainital)', code: 'DPS-NTL', domain: 'dpsnainital.edu', city: 'Nainital' },
];

const REGISTERED_STAFF_PROFILES = [
  { email: 'alok.cs@arden.edu', name: 'Alok Verma', designation: 'PGT Computer Science & AI', role: 'TEACHER', schoolId: 'jai-arihant-haldwani', classes: ['Class 10', 'Class 11 (Science)', 'Class 12 (Science)'] },
  { email: 'pooja.math@arden.edu', name: 'Pooja Bhatt', designation: 'Senior Faculty Mathematics', role: 'TEACHER', schoolId: 'jai-arihant-haldwani', classes: ['Class 10', 'Class 12 (Science)'] },
  { email: 'rajesh.cs@arden.edu', name: 'Dr. Rajesh Sharma', designation: 'HOD Computer Science', role: 'TEACHER', schoolId: 'jai-arihant-haldwani', classes: ['Class 11 (Science)', 'Class 12 (Science)'] },
  { email: 'principal@arden.edu', name: 'Dr. R. K. Sharma', designation: 'Principal & Academic Head', role: 'PRINCIPAL', schoolId: 'jai-arihant-haldwani', classes: [] },
  { email: 'meenakshi@dpsnainital.edu', name: 'Meenakshi Bisht', designation: 'PGT Science', role: 'TEACHER', schoolId: 'dps-nainital', classes: ['Class 9', 'Class 10'] },
  { email: 'principal@dpsnainital.edu', name: 'Virendra Joshi', designation: 'Principal', role: 'PRINCIPAL', schoolId: 'dps-nainital', classes: [] },
  { email: 'director@jaiarihant.edu', name: 'Pooja Pandey', designation: 'Managing Director', role: 'DIRECTOR', schoolId: 'jai-arihant-haldwani', classes: [] },
];

const dedupeSchools = (list: SchoolTenant[]): SchoolTenant[] => {
  const seen = new Set<string>();
  return list.filter((s) => {
    const key = s.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [availableSchools, setAvailableSchools] = useState<SchoolTenant[]>(INITIAL_SCHOOLS);
  const [activeSchool, setActiveSchoolState] = useState<SchoolTenant>(INITIAL_SCHOOLS[0]);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);

  useEffect(() => {
    let loadedSchools = INITIAL_SCHOOLS;
    const savedSchools = localStorage.getItem('devgyan_schools');
    if (savedSchools) {
      try {
        const parsed = JSON.parse(savedSchools);
        if (Array.isArray(parsed) && parsed.length > 0) {
          loadedSchools = dedupeSchools(parsed);
          setAvailableSchools(loadedSchools);
          setActiveSchoolState(loadedSchools[0]);
        }
      } catch (e) {
        console.error(e);
      }
    }

    const savedUser = localStorage.getItem('devgyan_user_session');
    if (savedUser) {
      try {
        const parsedUser: UserSession = JSON.parse(savedUser);
        setCurrentUser(parsedUser);
        const matched = loadedSchools.find((s) => s.id === parsedUser.schoolId);
        if (matched) setActiveSchoolState(matched);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const addNewSchool = (data: Omit<SchoolTenant, 'id'>) => {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 20);
    const newSchool: SchoolTenant = {
      ...data,
      id: `${slug}-${Date.now().toString().slice(-4)}`,
    };
    const updated = dedupeSchools([...availableSchools, newSchool]);
    setAvailableSchools(updated);
    setActiveSchoolState(newSchool);
    localStorage.setItem('devgyan_schools', JSON.stringify(updated));
    return newSchool;
  };

  const loginUser = (identifier: string, pass: string) => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId || !pass) {
      return { success: false, message: 'Please enter valid credentials.' };
    }

    if (
      (cleanId === 'ntn9528146' ||
        cleanId === 'ntn9528146@devgyan.com' ||
        cleanId === 'ntn9528146@gmail.com' ||
        cleanId === 'nitin.tripathi@devgyan.in' ||
        cleanId.includes('nitin')) &&
      pass === 'Nitin@123'
    ) {
      const devSession: UserSession = {
        id: 'SYS-ARCH-01',
        name: 'Nitin Tripathi',
        designation: 'System Architect & Chief Developer',
        email: cleanId.includes('@') ? cleanId : 'ntn9528146@devgyan.com',
        role: 'DEVELOPER',
        schoolId: activeSchool.id,
        schoolName: activeSchool.name,
      };
      setCurrentUser(devSession);
      localStorage.setItem('devgyan_user_session', JSON.stringify(devSession));
      return { success: true };
    }

    const staffMatch = REGISTERED_STAFF_PROFILES.find((p) => p.email.toLowerCase() === cleanId);
    if (staffMatch) {
      const school = availableSchools.find((s) => s.id === staffMatch.schoolId) || activeSchool;
      const session: UserSession = {
        id: `STF-${Date.now().toString().slice(-4)}`,
        name: staffMatch.name,
        designation: staffMatch.designation,
        email: staffMatch.email,
        role: staffMatch.role as UserSession['role'],
        schoolId: school.id,
        schoolName: school.name,
        assignedClasses: staffMatch.classes,
      };
      setCurrentUser(session);
      setActiveSchoolState(school);
      localStorage.setItem('devgyan_user_session', JSON.stringify(session));
      return { success: true };
    }

    return { success: false, message: 'Invalid login credentials. Please check your ID and password.' };
  };

  const loginWithSecretToken = (token: string) => {
    const clean = String(token || "").trim().toUpperCase();
    if (!clean) {
      return { success: false, message: "Please provide a valid Security Token." };
    }

    const envTokens = String(process.env.NEXT_PUBLIC_EXTRA_SECURITY_TOKENS || "")
      .split(",")
      .map((t) => t.trim().toUpperCase())
      .filter(Boolean);

    let cockpitTokens: Array<{ code?: string; status?: string; tenant?: string; role?: string }> = [];
    try {
      const rawCockpit = localStorage.getItem("devgyan_security_tokens");
      if (rawCockpit) cockpitTokens = JSON.parse(rawCockpit);
    } catch {
      cockpitTokens = [];
    }

    const matchedCockpit = cockpitTokens.find(
      (t) => String(t?.code || "").trim().toUpperCase() === clean && String(t?.status || "ACTIVE").toUpperCase() === "ACTIVE"
    );

    const matchedSchool =
      availableSchools.find(
        (sc) =>
          clean.includes(String(sc.code || "").toUpperCase()) ||
          clean.includes(String(sc.id || "").toUpperCase())
      ) || availableSchools[0];

    const isEnvAllowed = envTokens.includes(clean);
    const isSecCampusToken = /^SEC-[A-Z0-9-]+$/.test(clean);

    if (matchedCockpit || isEnvAllowed || isSecCampusToken) {
      const tenantSchool =
        availableSchools.find((sc) => sc.id === matchedCockpit?.tenant) || matchedSchool;
      const roleVal = (
        matchedCockpit?.role === "DIRECTOR" ? "DIRECTOR" : "DEVELOPER"
      ) as UserSession["role"];
      const sessionUser: UserSession = {
        id: `TOK-${Date.now().toString().slice(-6)}`,
        name: "Nitin Tripathi",
        designation: "System Architect & Chief Developer",
        email: "nitin920580@gmail.com",
        role: roleVal,
        schoolId: tenantSchool.id,
        schoolName: tenantSchool.name,
        assignedClasses: [],
      };
      setCurrentUser(sessionUser);
      setActiveSchoolState(tenantSchool);
      localStorage.setItem("devgyan_user_session", JSON.stringify(sessionUser));
      return { success: true };
    }

    const schoolMatch = availableSchools.find(
      (sc) =>
        clean.includes(String(sc.code || "").toUpperCase()) ||
        clean.includes(String(sc.id || "").toUpperCase())
    );

    if (schoolMatch && (clean.includes("DEV") || clean.includes("ROOT") || clean.includes("FULL"))) {
      const sessionUser: UserSession = {
        id: `TOK-${Date.now().toString().slice(-6)}`,
        name: "Nitin Tripathi",
        designation: "System Architect & Chief Developer",
        email: "nitin920580@gmail.com",
        role: "DEVELOPER",
        schoolId: schoolMatch.id,
        schoolName: schoolMatch.name,
        assignedClasses: [],
      };
      setCurrentUser(sessionUser);
      setActiveSchoolState(schoolMatch);
      localStorage.setItem("devgyan_user_session", JSON.stringify(sessionUser));
      return { success: true };
    }

    if (schoolMatch && (clean.includes("PR") || clean.includes("PRIN"))) {
      const principalSession: UserSession = {
        id: `PRIN-${Date.now().toString().slice(-6)}`,
        name: "Dr. R. K. Sharma",
        designation: "Principal",
        email: `principal@${schoolMatch.domain}`,
        role: "PRINCIPAL",
        schoolId: schoolMatch.id,
        schoolName: schoolMatch.name,
        assignedClasses: [],
      };
      setCurrentUser(principalSession);
      setActiveSchoolState(schoolMatch);
      localStorage.setItem("devgyan_user_session", JSON.stringify(principalSession));
      return { success: true };
    }

    return { success: false, message: "Unrecognized Security Token." };
  };
const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('devgyan_user_session');
  };

  return (
    <TenantContext.Provider
      value={{
        activeSchool,
        availableSchools,
        setActiveSchool: (school) => {
          if (!currentUser || currentUser.role === 'DEVELOPER' || currentUser.role === 'SUPER_ADMIN') {
            setActiveSchoolState(school);
            if (currentUser) {
              const updatedUser = { ...currentUser, schoolId: school.id, schoolName: school.name };
              setCurrentUser(updatedUser);
              localStorage.setItem('devgyan_user_session', JSON.stringify(updatedUser));
            }
          }
        },
        addNewSchool,
        currentUser,
        isAuthenticated: !!currentUser,
        loginUser,
        loginWithSecretToken,
        logout,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) throw new Error('useTenant must be used within TenantProvider');
  return context;
};
