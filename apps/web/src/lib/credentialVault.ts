"use client";

export interface VaultCredentialRecord {
  id: string;
  schoolId: string;
  schoolName: string;
  employeeId: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  designation: string;
  department: string;
  qualification: string;
  experience: string;
  workload: string;
  classesAssigned: string;
  grossSalary: number;
  joiningDate: string;
  status: "Active" | "On Leave";
  password: string;
  tokenCode?: string;
  updatedAt: string;
}

const VAULT_KEY = "devgyan_credential_vault_v1";
const OTP_KEY = "devgyan_password_otp_v1";

export function loadVaultAccounts(schoolId?: string): VaultCredentialRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    const list: VaultCredentialRecord[] = raw ? JSON.parse(raw) : [];
    const safe = Array.isArray(list) ? list : [];
    if (!schoolId) return safe;
    return safe.filter((r) => r.schoolId === schoolId);
  } catch {
    return [];
  }
}

export function upsertVaultAccount(rec: VaultCredentialRecord): VaultCredentialRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    const all: VaultCredentialRecord[] = raw ? JSON.parse(raw) : [];
    const safe = Array.isArray(all) ? all : [];
    const idx = safe.findIndex(
      (r) =>
        r.schoolId === rec.schoolId &&
        (r.id === rec.id ||
          (rec.email && r.email.toLowerCase() === rec.email.toLowerCase()) ||
          (rec.username && r.username.toLowerCase() === rec.username.toLowerCase()))
    );
    if (idx >= 0) safe[idx] = { ...safe[idx], ...rec, updatedAt: new Date().toISOString() };
    else safe.unshift({ ...rec, updatedAt: new Date().toISOString() });
    localStorage.setItem(VAULT_KEY, JSON.stringify(safe));
    window.dispatchEvent(new CustomEvent("devgyan-vault-updated"));
    window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
    return safe.filter((r) => r.schoolId === rec.schoolId);
  } catch {
    return [];
  }
}

export function verifyCredentials(
  identifier: string,
  password: string,
  schoolId?: string
): VaultCredentialRecord | null {
  const idClean = identifier.trim().toLowerCase();
  const pool = loadVaultAccounts(schoolId);
  const allPool = pool.length ? pool : loadVaultAccounts();
  return (
    allPool.find(
      (r) =>
        (r.email.toLowerCase() === idClean || r.username.toLowerCase() === idClean) &&
        r.password === password
    ) || null
  );
}

export function issueEmailOtp(email: string): string {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(OTP_KEY);
      const map = raw ? JSON.parse(raw) : {};
      map[email.trim().toLowerCase()] = { code, expiresAt: Date.now() + 10 * 60 * 1000 };
      localStorage.setItem(OTP_KEY, JSON.stringify(map));
    } catch {}
  }
  return code;
}

export function verifyAndUpdatePassword(
  email: string,
  otp: string,
  newPassword: string
): { ok: boolean; message: string } {
  if (typeof window === "undefined") return { ok: false, message: "Client required." };
  const key = email.trim().toLowerCase();
  try {
    const raw = localStorage.getItem(OTP_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const entry = map[key];
    if (!entry || entry.code !== otp.trim() || Date.now() > entry.expiresAt) {
      return { ok: false, message: "Invalid or expired OTP." };
    }
    const vRaw = localStorage.getItem(VAULT_KEY);
    const all: VaultCredentialRecord[] = vRaw ? JSON.parse(vRaw) : [];
    let updated = false;
    const next = all.map((r) => {
      if (r.email.toLowerCase() === key) {
        updated = true;
        return { ...r, password: newPassword, updatedAt: new Date().toISOString() };
      }
      return r;
    });
    if (!updated) return { ok: false, message: "Registered account not found for this email." };
    localStorage.setItem(VAULT_KEY, JSON.stringify(next));
    delete map[key];
    localStorage.setItem(OTP_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent("devgyan-vault-updated"));
    return { ok: true, message: "Password updated via email OTP verification." };
  } catch {
    return { ok: false, message: "Failed to update password." };
  }
}
