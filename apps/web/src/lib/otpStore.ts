import crypto from "crypto";

export interface OtpEntry {
  email: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

const g = globalThis as typeof globalThis & { __dgOtpStore?: Map<string, OtpEntry> };
if (!g.__dgOtpStore) g.__dgOtpStore = new Map<string, OtpEntry>();

export function hashOtp(email: string, otp: string): string {
  const secret = process.env.OTP_SECRET || process.env.NEXTAUTH_SECRET || "devgyan-otp-secret";
  return crypto.createHmac("sha256", secret).update(`${email.toLowerCase()}:${otp}`).digest("hex");
}

export function createOtp(email: string, ttlMs = 10 * 60 * 1000): string {
  const otp = String(crypto.randomInt(100000, 999999));
  g.__dgOtpStore!.set(email.toLowerCase(), {
    email: email.toLowerCase(),
    otpHash: hashOtp(email, otp),
    expiresAt: Date.now() + ttlMs,
    attempts: 0,
  });
  return otp;
}

export function verifyOtp(email: string, otp: string): { ok: boolean; reason?: string } {
  const key = email.toLowerCase();
  const entry = g.__dgOtpStore!.get(key);
  if (!entry) return { ok: false, reason: "OTP not found or already used." };
  if (Date.now() > entry.expiresAt) {
    g.__dgOtpStore!.delete(key);
    return { ok: false, reason: "OTP expired. Request a new OTP." };
  }
  if (entry.attempts >= 5) {
    g.__dgOtpStore!.delete(key);
    return { ok: false, reason: "Too many invalid attempts." };
  }
  entry.attempts += 1;
  const valid = entry.otpHash === hashOtp(email, otp.trim());
  if (!valid) return { ok: false, reason: "Invalid OTP." };
  g.__dgOtpStore!.delete(key);
  return { ok: true };
}
