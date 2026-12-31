export interface StaffInviteTokenRecord {
  token: string;
  schoolId: string;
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

export function readInviteTokens(): StaffInviteTokenRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(TOKEN_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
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
  staffId: string;
  email: string;
  name: string;
  role: string;
  createdBy: string;
}): StaffInviteTokenRecord {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  const record: StaffInviteTokenRecord = {
    token: `DG-TOK-${stamp}-${rand}`,
    schoolId: String(input.schoolId || "jai-arihant-haldwani").trim().toLowerCase(),
    staffId: String(input.staffId || "").trim(),
    email: String(input.email || "").trim().toLowerCase(),
    name: String(input.name || "").trim(),
    role: String(input.role || "TEACHER").trim().toUpperCase(),
    createdBy: String(input.createdBy || "Leadership").trim(),
    createdAt: new Date().toISOString(),
    used: false,
  };

  const existing = readInviteTokens().filter(
    (r) => !(r.email && r.email === record.email && !r.used)
  );
  writeInviteTokens([record, ...existing]);
  return record;
}

export function verifyStaffInviteToken(identifier: string, token: string): {
  ok: boolean;
  reason?: string;
  record?: StaffInviteTokenRecord;
} {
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
}): { ok: boolean; reason?: string; record?: StaffInviteTokenRecord } {
  const check = verifyStaffInviteToken(params.identifier, params.token);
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
        passwordHash: simpleHash(`${username}:${password}`),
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
      const filtered = list.filter(
        (c: any) =>
          String(c?.username || "").toLowerCase() !== username &&
          String(c?.email || "").toLowerCase() !== updatedRecord!.email.toLowerCase()
      );
      filtered.push({
        username,
        email: updatedRecord.email,
        staffId: updatedRecord.staffId,
        name: updatedRecord.name,
        role: updatedRecord.role,
        schoolId: updatedRecord.schoolId,
        passwordHash: updatedRecord.passwordHash,
        updatedAt: new Date().toISOString(),
      });
      window.localStorage.setItem(CRED_STORE_KEY, JSON.stringify(filtered));
    } catch {}
  }

  return { ok: true, record: updatedRecord };
}

export function verifyStaffPasswordLogin(identifier: string, password: string): {
  ok: boolean;
  user?: {
    username: string;
    email: string;
    staffId: string;
    name: string;
    role: string;
    schoolId: string;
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
    const found = creds.find(
      (c: any) =>
        String(c?.username || "").toLowerCase() === idNorm ||
        String(c?.email || "").toLowerCase() === idNorm ||
        String(c?.staffId || "").toLowerCase() === idNorm
    );
    if (!found) return { ok: false };
    if (found.passwordHash !== simpleHash(`${String(found.username || "").toLowerCase()}:${pw}`)) {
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
        schoolId: found.schoolId,
      },
    };
  } catch {
    return { ok: false };
  }
}
