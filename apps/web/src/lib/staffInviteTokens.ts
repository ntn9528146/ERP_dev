export interface StaffInviteTokenRecord {
  token: string;
  schoolId: string;
  schoolName: string;
  staffId: string;
  email: string;
  name: string;
  role: string;
  createdBy: string;
  createdAt: string;
  used: boolean;
  usedAt?: string;
  username?: string;
  passwordHash?: string;
}

const TOKEN_STORE_KEY = "devgyan_staff_invite_tokens_v1";
const CRED_STORE_KEY = "devgyan_staff_credentials_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `dg_${(h >>> 0).toString(16)}`;
}

export function normalizeCampusKey(value?: string): string {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return "jai-arihant-haldwani";
  if (raw.includes("arihant") || raw.includes("jais")) return "jai-arihant-haldwani";
  if (raw.includes("dps") || raw.includes("nainital")) return "dps-nainital";
  if (raw.includes("arden")) return "arden-haldwani";
  return raw.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function campusCode(schoolId: string, schoolName: string): string {
  const key = normalizeCampusKey(schoolId || schoolName);
  if (key === "jai-arihant-haldwani") return "JAIS";
  if (key === "dps-nainital") return "DPSN";
  if (key === "arden-haldwani") return "ARDN";
  const cleaned = String(schoolName || schoolId).replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return (cleaned.slice(0, 4) || "CAMP");
}

export function readInviteTokens(schoolFilter?: string): StaffInviteTokenRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(TOKEN_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list: StaffInviteTokenRecord[] = Array.isArray(parsed) ? parsed : [];
    if (!schoolFilter) return list;
    const target = normalizeCampusKey(schoolFilter);
    return list.filter((r) => normalizeCampusKey(r.schoolId) === target);
  } catch {
    return [];
  }
}

function writeInviteTokens(rows: StaffInviteTokenRecord[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(TOKEN_STORE_KEY, JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent("devgyan-staff-tokens-updated"));
}

export function issueMandatoryStaffToken(input: {
  schoolId: string;
  schoolName?: string;
  staffId: string;
  email: string;
  name: string;
  role: string;
  createdBy: string;
}): StaffInviteTokenRecord {
  const schoolId = normalizeCampusKey(input.schoolId || input.schoolName);
  const schoolName = String(input.schoolName || input.schoolId || "Active School").trim();
  const code = campusCode(schoolId, schoolName);
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();

  const record: StaffInviteTokenRecord = {
    token: `DG-${code}-TOK-${stamp}-${rand}`,
    schoolId,
    schoolName,
    staffId: String(input.staffId || "").trim(),
    email: String(input.email || "").trim().toLowerCase(),
    name: String(input.name || "").trim(),
    role: String(input.role || "TEACHER").trim().toUpperCase(),
    createdBy: String(input.createdBy || "Leadership").trim(),
    createdAt: new Date().toISOString(),
    used: false,
  };

  const existing = readInviteTokens().filter(
    (r) => !(r.email && r.email === record.email && normalizeCampusKey(r.schoolId) === schoolId && !r.used)
  );
  writeInviteTokens([record, ...existing]);
  return record;
}

export function verifyStaffInviteToken(
  identifier: string,
  token: string,
  expectedSchoolId?: string
): { ok: boolean; reason?: string; record?: StaffInviteTokenRecord } {
  const idNorm = String(identifier || "").trim().toLowerCase();
  const tokNorm = String(token || "").trim().toUpperCase();
  if (!idNorm || !tokNorm) {
    return { ok: false, reason: "Email/Staff ID aur Secret Token dono compulsory hain." };
  }

  const rows = readInviteTokens();
  const match = rows.find(
    (r) =>
      r.token.toUpperCase() === tokNorm &&
      (r.email.toLowerCase() === idNorm || r.staffId.toLowerCase() === idNorm)
  );

  if (!match) {
    return { ok: false, reason: "Invalid Secret Token ya Staff ID/Email match nahi hua." };
  }
  if (expectedSchoolId && normalizeCampusKey(match.schoolId) !== normalizeCampusKey(expectedSchoolId)) {
    return { ok: false, reason: `Yeh token ${match.schoolName} ke liye issued hai, selected school ke liye nahi.` };
  }
  if (match.used) {
    return { ok: false, reason: "Yeh Secret Token pehle hi use ho chuka hai. Ab username/password se login karein." };
  }
  return { ok: true, record: match };
}

export function activateStaffCredentialsWithToken(params: {
  identifier: string;
  token: string;
  username: string;
  password: string;
  expectedSchoolId?: string;
}): { ok: boolean; reason?: string; record?: StaffInviteTokenRecord } {
  const check = verifyStaffInviteToken(params.identifier, params.token, params.expectedSchoolId);
  if (!check.ok || !check.record) return check;

  const username = String(params.username || "").trim().toLowerCase();
  const password = String(params.password || "");
  if (username.length < 3 || password.length < 6) {
    return { ok: false, reason: "Username kam se kam 3 chars aur password kam se kam 6 chars ka hona chahiye." };
  }

  const rows = readInviteTokens();
  let updatedRecord: StaffInviteTokenRecord | undefined;
  const nextRows = rows.map((r) => {
    if (r.token.toUpperCase() === params.token.trim().toUpperCase()) {
      updatedRecord = {
        ...r,
        used: true,
        usedAt: new Date().toISOString(),
        username,
        passwordHash: simpleHash(`${normalizeCampusKey(r.schoolId)}:${username}:${password}`),
      };
      return updatedRecord;
    }
    return r;
  });
  writeInviteTokens(nextRows);

  if (isBrowser() && updatedRecord) {
    try {
      const raw = window.localStorage.getItem(CRED_STORE_KEY);
      const creds = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(creds) ? creds : [];
      const scopedSchool = normalizeCampusKey(updatedRecord.schoolId);
      const filtered = list.filter(
        (c: any) =>
          !(
            normalizeCampusKey(c?.schoolId) === scopedSchool &&
            (String(c?.username || "").toLowerCase() === username ||
              String(c?.email || "").toLowerCase() === updatedRecord!.email.toLowerCase())
          )
      );
      filtered.push({
        username,
        email: updatedRecord.email,
        staffId: updatedRecord.staffId,
        name: updatedRecord.name,
        role: updatedRecord.role,
        schoolId: scopedSchool,
        schoolName: updatedRecord.schoolName,
        passwordHash: updatedRecord.passwordHash,
        updatedAt: new Date().toISOString(),
      });
      window.localStorage.setItem(CRED_STORE_KEY, JSON.stringify(filtered));
    } catch {}
  }

  return { ok: true, record: updatedRecord };
}

export function verifyStaffPasswordLogin(
  identifier: string,
  password: string,
  expectedSchoolId?: string
): {
  ok: boolean;
  user?: {
    username: string;
    email: string;
    staffId: string;
    name: string;
    role: string;
    schoolId: string;
    schoolName: string;
  };
} {
  if (!isBrowser()) return { ok: false };
  const idNorm = String(identifier || "").trim().toLowerCase();
  const pw = String(password || "");
  if (!idNorm || !pw) return { ok: false };

  try {
    const raw = window.localStorage.getItem(CRED_STORE_KEY);
    const creds = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(creds)) return { ok: false };
    const found = creds.find((c: any) => {
      const idMatch =
        String(c?.username || "").toLowerCase() === idNorm ||
        String(c?.email || "").toLowerCase() === idNorm ||
        String(c?.staffId || "").toLowerCase() === idNorm;
      if (!idMatch) return false;
      if (!expectedSchoolId) return true;
      return normalizeCampusKey(c?.schoolId) === normalizeCampusKey(expectedSchoolId);
    });
    if (!found) return { ok: false };
    const scopedSchool = normalizeCampusKey(found.schoolId);
    const expectedHash = simpleHash(`${scopedSchool}:${String(found.username || "").toLowerCase()}:${pw}`);
    const legacyHash = simpleHash(`${String(found.username || "").toLowerCase()}:${pw}`);
    if (found.passwordHash !== expectedHash && found.passwordHash !== legacyHash) {
      return { ok: false };
    }
    return {
      ok: true,
      user: {
        username: found.username,
        email: found.email,
        staffId: found.staffId,
        name: found.name,
        role: found.role,
        schoolId: scopedSchool,
        schoolName: String(found.schoolName || scopedSchool),
      },
    };
  } catch {
    return { ok: false };
  }
}
