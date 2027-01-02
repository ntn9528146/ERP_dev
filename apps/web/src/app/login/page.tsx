"use client";

// DG_COMPULSORY_TOKEN_SETUP_V148
type VerifiedTokenInvite = {
  token: string;
  role?: string;
  schoolId?: string;
  schoolName?: string;
  staffId?: string;
  name?: string;
  email?: string;
  designation?: string;
  department?: string;
  draft?: Record<string, any>;
};

function persistActivatedEmployeeSession(user: Record<string, any>, remember: boolean) {
  // DG_SESSION_SHAPE_V180
  try {
    const u = arguments[0] || {};
    const sid = String(u.schoolId || "jai-arihant-haldwani");
    const norm = {
      ...u,
      id: u.id || u.username || u.email || "staff-user",
      username: u.username || "",
      name: u.name || u.username || "Assigned Staff",
      role: u.role || "TEACHER",
      schoolId: sid,
      schoolName: u.schoolName || "Jai Arihant International School, Haldwani",
      authenticated: true,
    };
    const raw = JSON.stringify(norm);
    window.localStorage.setItem("devgyan_session", raw);
    window.localStorage.setItem("devgyan_user", raw);
    window.localStorage.setItem("devgyan_user_session", raw);
    window.localStorage.setItem("erp_user", raw);
    window.localStorage.setItem("devgyan_session_profile_v1_" + sid, raw);
  } catch {}
  // DG_SYNC_ACTIVATED_POOL_V162
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({ ...user, authenticatedAt: Date.now() });
  window.localStorage.setItem("devgyan_session", payload);
  window.localStorage.setItem("devgyan_user", payload);
  window.localStorage.setItem("erp_user", payload);
  if (remember) {
    window.localStorage.setItem("devgyan_remember_user", payload);
  }
  try {
    const poolRaw = window.localStorage.getItem("devgyan_activated_staff_users") || "[]";
    const pool = JSON.parse(poolRaw);
    const list = Array.isArray(pool) ? pool : [];
    const key = String(user?.username || user?.email || "").trim().toLowerCase();
    const filtered = list.filter((x: any) => String(x?.username || x?.email || "").trim().toLowerCase() !== key);
    filtered.unshift({ ...user, activatedAt: Date.now() });
    window.localStorage.setItem("devgyan_activated_staff_users", JSON.stringify(filtered.slice(0, 200)));
  } catch {}
}

// DG_WIRE_TOKEN_SETUP_V149
async function verifyStaffInviteTokenRemote(rawToken: string) {
  const token = String(rawToken || "").trim().toUpperCase();
  if (!token) return { ok: false, error: "Secret token is required." };
  const res = await fetch("/api/staff/token-auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "VERIFY_TOKEN", token }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    return { ok: false, error: data?.error || "Unrecognized Security Token." };
  }
  return { ok: true, data };
}

import { activateStaffCredentialsWithToken, lookupInviteTokenForPrefill, verifyStaffPasswordLogin } from "../../lib/staffInviteTokens";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '../../context/TenantContext';

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
  return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function LoginPage() {
  const [pendingTokenInvite, setPendingTokenInvite] = React.useState<VerifiedTokenInvite | null>(null);
  const [rememberTokenDevice, setRememberTokenDevice] = React.useState<boolean>(true);

  // TOKEN_ACTIVATION_STATE_V87
  const [__inviteMode, set__inviteMode] = React.useState(false);
  const [__inviteToken, set__inviteToken] = React.useState("");
  const [__inviteId, set__inviteId] = React.useState("");
  const [__inviteUsername, set__inviteUsername] = React.useState("");
  const [__invitePassword, set__invitePassword] = React.useState("");
  const [__inviteStatus, set__inviteStatus] = React.useState("");
  const [__invitePrefill, set__invitePrefill] = React.useState<any>(null);

  const handleLookupToken = () => {
    const res = lookupInviteTokenForPrefill(__inviteToken);
    if (!res.ok || !res.record) {
      set__invitePrefill(null);
      set__inviteStatus(res.reason || "Token invalid hai.");
      return;
    }
    set__invitePrefill(res.record);
    set__inviteId(res.record.email || res.record.staffId || "");
    const suggestedUser = String(res.record.email || res.record.name || "")
      .split("@")[0]
      .replace(/[^a-z0-9._]/gi, "")
      .toLowerCase();
    if (!__inviteUsername && suggestedUser) set__inviteUsername(suggestedUser);
    set__inviteStatus(`Verified: ${res.record.name} (${res.record.schoolName}) — details auto-filled.`);
  };

  const handleActivateToken = (e: React.FormEvent) => {
    e.preventDefault();
    // DG_MIN6_V160
    if (__invitePassword.trim().length < 6) {
      set__inviteStatus("At least 6 characters ka password enter karna compulsory hai.");
      return;
    }
    const res = activateStaffCredentialsWithToken({
      identifier: __inviteId || __invitePrefill?.email || "",
      token: __inviteToken,
      username: __inviteUsername,
      password: __invitePassword,
      expectedSchoolId: __invitePrefill?.schoolId,
    });
    if (!res.ok) {
      set__inviteStatus(res.reason || "Activation failed.");
      return;
    }
    set__inviteStatus("Credentials created! Token consumed. Ab normal username/password se login karein.");
    set__inviteMode(false);
  };

  const router = useRouter();
  const { loginUser, loginWithSecretToken } = useTenant();

  const [authMode, setAuthMode] = useState<'credentials' | 'secretToken'>('credentials');
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [fpStep, setFpStep] = useState<1 | 2>(1);
  const [fpEmail, setFpEmail] = useState("");
  const [fpOtp, setFpOtp] = useState("");
  const [fpNewPass, setFpNewPass] = useState("");
  const [fpMsg, setFpMsg] = useState("");
  const [fpErr, setFpErr] = useState("");
  const [fpLoading, setFpLoading] = useState(false);

  const handleForgotSendOtp = async () => {
    setFpErr(""); setFpMsg("");
    if (!fpEmail.trim() || !fpEmail.includes("@")) {
      setFpErr("Please enter your valid registered email address.");
      return;
    }
    setFpLoading(true);
    try {
      const r = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim() }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d.error || "Failed to send OTP");
      setFpMsg(d.message || "OTP sent to your registered email.");
      setFpStep(2);
    } catch (e: any) {
      setFpErr(e.message || "Error sending OTP");
    } finally {
      setFpLoading(false);
    }
  };

  const handleResetPass = async () => {
    setFpErr(""); setFpMsg("");
    if (!fpOtp.trim() || fpNewPass.length < 8) {
      setFpErr("Enter the 6-digit OTP from your email and new password (min 8 chars).");
      return;
    }
    setFpLoading(true);
    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim(), otp: fpOtp.trim(), newPassword: fpNewPass }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d.error || "Reset failed");
      setFpMsg("Password reset successful! Ab aap naye password se login kar sakte hain.");
      setPassword(fpNewPass);
      setTimeout(() => { setShowForgotModal(false); setFpStep(1); }, 1600);
    } catch (e: any) {
      setFpErr(e.message || "Error resetting password");
    } finally {
      setFpLoading(false);
    }
  };

  const [secretCode, setSecretCode] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [requiredTokenForGoogle, setRequiredTokenForGoogle] = useState('');

  useEffect(() => {
    const savedCreds = localStorage.getItem('devgyan_saved_login');
    if (savedCreds) {
      try {
        const parsed = JSON.parse(savedCreds);
        if (parsed.identifier) setIdentifier(parsed.identifier);
        if (parsed.password) setPassword(parsed.password);
        if (parsed.secretCode) setSecretCode(parsed.secretCode);
        setRememberMe(false);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    if (rememberMe) {
      localStorage.setItem(
        'devgyan_saved_login',
        JSON.stringify({ identifier, password, secretCode: authMode === 'secretToken' ? secretCode : '' })
      );
    } else {
      localStorage.removeItem('devgyan_saved_login');
    }

    if (authMode === 'secretToken') {
      setRememberTokenDevice(rememberMe);
      const cleanToken = secretCode.trim().toUpperCase();
      try {
        const verifyRes = await verifyStaffInviteTokenRemote(cleanToken);
        if (verifyRes.ok && verifyRes.data?.requiresCredentialSetup) {
          setLoading(false);
          setPendingTokenInvite(
            verifyRes.data.invite || {
              token: cleanToken,
              schoolId: "jai-arihant-haldwani",
              schoolName: "Jai Arihant International School, Haldwani",
            }
          );
          return;
        }
        if (verifyRes.ok && verifyRes.data?.user) {
          persistActivatedEmployeeSession(verifyRes.data.user, rememberMe);
          setLoading(false);
          router.replace("/staff-management");
          return;
        }
      } catch {}

      const res = loginWithSecretToken(cleanToken);
      setLoading(false);
      if (res.success) {
        router.push('/student-management');
      } else {
        setErrorMessage(res.message || 'Invalid or expired Secret Code Token.');
      }
      return;
    }

    // DG_PRIMARY_TOKEN_AUTH_V171: verify against persistent token-auth store first
    try {
      const apiRes = await fetch("/api/staff/token-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "LOGIN_CREDENTIALS",
          identifier: identifier.trim(),
          password,
        }),
      });
      const apiData = await apiRes.json().catch(() => ({}));
      if (apiRes.ok && apiData?.ok && apiData?.user) {
        persistActivatedEmployeeSession(apiData.user, rememberMe);
        window.dispatchEvent(new Event("storage"));
        setLoading(false);
        window.location.replace("/staff-management");
        return;
      }
    } catch (err: any) {
      console.error("[LOGIN_CREDENTIALS_ERR]", err);
    }

    // DG_SURFACE_LOGIN_ERR_V172: if primary API did not redirect, show exact status if available
    const res = loginUser(identifier, password);
    if (res.success) {
      setLoading(false);
      router.replace("/staff-management");
      return;
    }
    // DG_LOCAL_POOL_LOGIN_V163
    try {
      const pool = JSON.parse(window.localStorage.getItem("devgyan_activated_staff_users") || "[]");
      const idNorm = identifier.trim().toLowerCase();
      const hit = Array.isArray(pool)
        ? pool.find((u: any) =>
            [u?.username, u?.email].filter(Boolean).some((v: string) => String(v).trim().toLowerCase() === idNorm) &&
            String(u?.password || "") === password
          )
        : null;
      if (hit) {
        persistActivatedEmployeeSession(hit, rememberMe);
        setLoading(false);
        router.replace("/staff-management");
        return;
      }
    } catch {}
    // DG_CRED_FALLBACK_V158: check token-activated staff credentials
    try {
      const apiRes = await fetch("/api/staff/token-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "LOGIN_CREDENTIALS", identifier: identifier.trim(), password }),
      });
      const apiData = await apiRes.json().catch(() => ({}));
      if (apiRes.ok && apiData?.ok && apiData?.user) {
        persistActivatedEmployeeSession(apiData.user, rememberMe);
        setLoading(false);
        router.replace("/staff-management");
        return;
      }
    } catch {}
    setLoading(false);
    setErrorMessage(res.message || 'Invalid login credentials. Please check your ID and password.');
  };

  const handleInitiateGoogleAuth = () => {
    setGoogleEmail('educator.cbse@gmail.com');
    setOtpSent(false);
    setOtpCode('');
    setRequiredTokenForGoogle(authMode === 'secretToken' ? secretCode : '');
    setShowOtpModal(true);
  };

  const handleVerifyOtpAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requiredTokenForGoogle.trim()) {
      alert('Mandatory Security Rule: An authorized Campus Secret Token is required to complete Google signup/linking.');
      return;
    }
    if (otpCode !== '7125' && otpCode.length < 4) {
      alert('Please enter the 4-digit OTP sent to your email (Demo Code: 7125).');
      return;
    }

    const tokenRes = loginWithSecretToken(requiredTokenForGoogle);
    if (tokenRes.success) {
      const savedUser = localStorage.getItem('devgyan_user_session');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        parsed.name = googleEmail.split('@')[0].toUpperCase();
        parsed.email = googleEmail;
        localStorage.setItem('devgyan_user_session', JSON.stringify(parsed));
      }
      setShowOtpModal(false);
      router.push('/student-management');
    } else {
      alert(tokenRes.message || 'Secret token verification failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#0B1120] border border-gray-800 rounded-3xl p-8 space-y-6 shadow-2xl relative">
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xl font-black text-black shadow-lg shadow-cyan-500/20">
            DG
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Institutional Access Portal</h1>
          <p className="text-xs text-gray-400">
            DevGyan Innovation Cloud ERP • Confidential Entry
          </p>
        </div>

        <div className="flex bg-[#030712] p-1 rounded-xl border border-gray-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setAuthMode('credentials'); setErrorMessage(''); }}
            className={`flex-1 py-2 rounded-lg transition-all ${authMode === 'credentials' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400 hover:text-white'}`}
          >
            Credentials Login
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('secretToken'); setErrorMessage(''); }}
            className={`flex-1 py-2 rounded-lg transition-all ${authMode === 'secretToken' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400 hover:text-white'}`}
          >
            Secret Code Token 🔑
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-800 text-red-300 text-xs font-mono">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs" autoComplete="off">
          {authMode === 'credentials' ? (
            <>
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  User ID or Institutional Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter assigned User ID or school email"
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Password</label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 pr-11 text-white font-mono focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 text-gray-400 hover:text-cyan-300 transition-colors"
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => { setShowForgotModal(true); setFpStep(1); setFpErr(""); setFpMsg(""); }}
                    className="text-xs font-medium text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-gray-300 font-semibold mb-1">
                Authorized Single-Use Secret Code / Token *
              </label>
              <input
                type="text"
                required
                value={secretCode}
                onChange={(e) => setSecretCode(e.target.value)}
                placeholder="SEC-ARDEN-2026-A1"
                className="w-full bg-[#030712] border border-cyan-800/80 rounded-xl p-3 text-cyan-300 font-mono tracking-wider focus:border-cyan-400 focus:outline-none uppercase"
              />
              <span className="text-[10px] text-gray-500 font-mono mt-1.5 block">
                Required for onboarding or instant verification without traditional password.
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-gray-700 bg-gray-900 text-cyan-500 focus:ring-0 w-3.5 h-3.5"
              />
              <span className="text-gray-300 text-[11px] font-medium">Save Me / Remember My Device</span>
            </label>
            <span className="text-[10px] text-gray-500 font-mono">Encrypted Local Key</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50"
          >
            {loading ? 'Validating Credentials...' : 'Authenticate & Open Workspace →'}
          </button>
        {pendingTokenInvite ? (
          <CompulsoryTokenSignupCard
            invite={pendingTokenInvite}
            rememberDevice={rememberTokenDevice}
            onCancel={() => setPendingTokenInvite(null)}
            onCompleted={() => {
              router.replace("/staff-management");
            }}
          />
        ) : null}

        </form>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-gray-800"></div>
          <span className="flex-shrink mx-3 text-gray-500 text-[10px] uppercase font-mono tracking-widest">
            Or Continue With
          </span>
          <div className="flex-grow border-t border-gray-800"></div>
        </div>

        <div>
          <button
            type="button"
            onClick={handleInitiateGoogleAuth}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-gray-700/80 hover:border-gray-600 text-white font-semibold text-xs flex items-center justify-center gap-3 transition-all"
          >
            <span>Connect with Google (Email OTP Sync)</span>
          </button>
          <span className="text-[10px] text-gray-500 font-mono text-center block mt-1.5">
            Requires valid Campus Secret Token on signup for security isolation.
          </span>
        </div>

        {showOtpModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0B1120] border border-cyan-500/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
              <div className="flex justify-between items-center border-b border-gray-800 pb-3">
                <h3 className="text-sm font-bold text-white">Google Account OTP Verification</h3>
                <button onClick={() => setShowOtpModal(false)} className="text-gray-400 hover:text-white">✕</button>
              </div>
              <form onSubmit={handleVerifyOtpAndLogin} className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Google Email Address</label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      className="flex-1 bg-[#030712] border border-gray-800 rounded-lg p-2.5 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setOtpSent(true)}
                      className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-bold text-[11px] text-white"
                    >
                      {otpSent ? 'Resend' : 'Send OTP'}
                    </button>
                  </div>
                </div>
                {otpSent && (
                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">Enter Email OTP *</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="7125"
                      className="w-full bg-[#030712] border border-cyan-800 rounded-lg p-2.5 text-center text-cyan-300 font-mono text-base tracking-widest"
                    />
                  </div>
                )}
                <div className="p-3 bg-cyan-950/30 border border-cyan-800/50 rounded-xl space-y-1.5">
                  <label className="block text-cyan-300 font-semibold text-[11px]">
                    Institutional Token / Secret Code * (Mandatory for Signup)
                  </label>
                  <input
                    type="text"
                    required
                    value={requiredTokenForGoogle}
                    onChange={(e) => setRequiredTokenForGoogle(e.target.value)}
                    placeholder="SEC-ARDEN-2026-A1"
                    className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-white font-mono uppercase text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
                  <button type="button" onClick={() => setShowOtpModal(false)} className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 font-bold text-white shadow-lg">Verify & Auto-Sync Profile →</button>
                </div>
              </form>
      {/* TOKEN_ACTIVATION_PANEL_V85 */}
      <div className="mt-4 rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 text-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-semibold text-white">First-Time Staff Activation (Secret Token)</div>
            <div className="text-slate-400">Onboarding token daalein — aapki saved info auto-fill ho jayegi.</div>
          </div>
          <button
            type="button"
            onClick={() => set__inviteMode((v) => !v)}
            className="rounded-lg border border-slate-600 px-3 py-1.5 font-semibold text-slate-100 hover:bg-slate-800"
          >
            {__inviteMode ? "Hide" : "Activate Token"}
          </button>
        </div>

        {__inviteMode ? (
          <form onSubmit={handleActivateToken} className="space-y-2.5 pt-2 border-t border-slate-800">
            <div className="flex gap-2">
              <input
                value={__inviteToken}
                onChange={(e) => set__inviteToken(e.target.value)}
                placeholder="DG-JAIS-TOK-XXXX-XXXX"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white uppercase"
              />
              <button
                type="button"
                onClick={handleLookupToken}
                className="rounded-lg bg-[#124e66] px-3 py-2 font-semibold text-white hover:opacity-95"
              >
                Verify & Prefill
              </button>
            </div>

            {__invitePrefill ? (
              <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/30 p-2.5 text-[11px] text-emerald-200 space-y-1">
                <div><strong>School:</strong> {__invitePrefill.schoolName} ({__invitePrefill.schoolId})</div>
                <div><strong>Name:</strong> {__invitePrefill.draft?.name || __invitePrefill.name}</div>
                <div><strong>Designation:</strong> {__invitePrefill.draft?.designation || __invitePrefill.role} • <strong>Dept:</strong> {__invitePrefill.draft?.department || "General"}</div>
                <div><strong>Phone:</strong> {__invitePrefill.draft?.phone || "—"} • <strong>Email:</strong> {__invitePrefill.email}</div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={__inviteUsername}
                onChange={(e) => set__inviteUsername(e.target.value)}
                placeholder="Create Username"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
              <input
                type="password"
                value={__invitePassword}
                onChange={(e) => set__invitePassword(e.target.value)}
                placeholder="Create Password (min 6 chars)"
                minLength={6}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#212a31] px-4 py-2 font-semibold text-white border border-slate-600 hover:bg-slate-800"
            >
              Save Username & Password (Consume Token)
            </button>

            {__inviteStatus ? <div className="text-amber-300">{__inviteStatus}</div> : null}
          </form>
        ) : null}
      </div>

            </div>
          </div>
        )}

        <div className="pt-2 text-center border-t border-gray-800 text-[11px] text-gray-500">
          <span>DevGyan Cloud ERP • Secure Role Resolution</span>
        </div>
      </div>

      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-cyan-300">Reset Password (Email OTP)</h3>
              <button type="button" onClick={() => setShowForgotModal(false)} className="text-slate-400 hover:text-white text-sm">✕</button>
            </div>
            {fpErr && <div className="rounded-lg bg-rose-900/60 border border-rose-700 p-2.5 text-xs text-rose-200">{fpErr}</div>}
            {fpMsg && <div className="rounded-lg bg-emerald-900/60 border border-emerald-700 p-2.5 text-xs text-emerald-200">{fpMsg}</div>}
            {fpStep === 1 ? (
              <div className="space-y-3">
                <label className="block text-xs text-slate-300">Registered Email ID</label>
                <input
                  type="email"
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
                />
                <button
                  type="button"
                  disabled={fpLoading}
                  onClick={handleForgotSendOtp}
                  className="w-full rounded-lg bg-cyan-600 py-2 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
                >
                  {fpLoading ? "Sending OTP..." : "Send OTP to Email"}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-xs text-slate-300">6-Digit OTP (from Email)</label>
                <input
                  type="text"
                  value={fpOtp}
                  onChange={(e) => setFpOtp(e.target.value)}
                  placeholder="Enter OTP"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
                />
                <label className="block text-xs text-slate-300">New Password (min 8 chars)</label>
                <div className="relative flex items-center">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={fpNewPass}
                    onChange={(e) => setFpNewPass(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 pr-11 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                    title={showNewPassword ? "Hide new password" : "Show new password"}
                    className="absolute right-3 text-slate-400 hover:text-cyan-300 transition-colors"
                  >
                    <EyeIcon open={showNewPassword} />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={fpLoading}
                  onClick={handleResetPass}
                  className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {fpLoading ? "Verifying..." : "Verify OTP & Reset Password"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// DG_COMPULSORY_TOKEN_SETUP_V148
function CompulsoryTokenSignupCard({
  invite,
  rememberDevice,
  onCompleted,
  onCancel,
}: {
  invite: VerifiedTokenInvite;
  rememberDevice: boolean;
  onCompleted: () => void;
  onCancel: () => void;
}) {
  const draft = invite.draft || {};
  const [username, setUsername] = React.useState(
    String(draft.username || invite.email?.split("@")[0] || "").replace(/[^a-zA-Z0-9._-]/g, "").toLowerCase()
  );
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  // DG_PW_TOGGLE_V161
  const [showSetupPassword, setShowSetupPassword] = React.useState(false);
  const [showSetupConfirm, setShowSetupConfirm] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (username.trim().length < 3) {
      setErrorMsg("Username kam se kam 3 characters ka hona compulsory hai.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password kam se kam 6 characters ka hona compulsory hai.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Password aur Confirm Password match nahi kar rahe.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/staff/token-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ACTIVATE_CREDENTIALS",
          token: invite.token,
          username: username.trim(),
          password,
          profile: {
            ...draft,
            name: invite.name || draft.name || username.trim(),
            email: invite.email || draft.email || "",
            designation: invite.designation || draft.designation || "Teacher / Faculty",
            department: invite.department || draft.department || "Computer Science & AI",
            schoolId: invite.schoolId || "jai-arihant-haldwani",
            schoolName: invite.schoolName || "Jai Arihant International School, Haldwani",
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || "Credential activation failed.");
        setSubmitting(false);
        return;
      }
      persistActivatedEmployeeSession({ ...(data.user || invite), username: username.trim(), password }, rememberDevice);
      onCompleted();
    } catch {
      setErrorMsg("Network error while saving username & password.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleActivate} className="mt-4 rounded-xl border border-slate-300 bg-white p-4 space-y-3 text-left">
      <div className="text-xs font-bold text-slate-900">
        Complete First-Time Employee Profile Setup (Mandatory)
      </div>
      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-[11px] text-slate-700 space-y-0.5">
        <div><span className="font-semibold">Name:</span> {invite.name || draft.name || "Assigned Staff"}</div>
        <div><span className="font-semibold">School:</span> {invite.schoolName || invite.schoolId || "Jai Arihant International School, Haldwani"}</div>
        <div><span className="font-semibold">Post / Dept:</span> {invite.designation || draft.designation || "Teacher"} • {invite.department || draft.department || "Academic"}</div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">Create Username *</label>
        <input
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. gauravi.pgt"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">Create Password *</label>
        <div className="relative flex items-center">
          <input
            type={showSetupPassword ? "text" : "password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 characters"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-xs text-slate-900"
          />
          <button
            type="button"
            onClick={() => setShowSetupPassword((v) => !v)}
            aria-label={showSetupPassword ? "Hide password" : "Show password"}
            title={showSetupPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 text-slate-500 hover:text-slate-900"
          >
            <EyeIcon open={showSetupPassword} />
          </button>
        </div>
        {password.length > 0 && password.length < 6 ? (
          <p className="mt-1 text-[11px] font-medium text-red-700">At least 6 characters ka password enter karein ({password.length}/6).</p>
        ) : null}
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">Confirm Password *</label>
        <div className="relative flex items-center">
          <input
            type={showSetupConfirm ? "text" : "password"}
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-xs text-slate-900"
          />
          <button
            type="button"
            onClick={() => setShowSetupConfirm((v) => !v)}
            aria-label={showSetupConfirm ? "Hide confirm password" : "Show confirm password"}
            title={showSetupConfirm ? "Hide confirm password" : "Show confirm password"}
            className="absolute right-2.5 text-slate-500 hover:text-slate-900"
          >
            <EyeIcon open={showSetupConfirm} />
          </button>
        </div>
      </div>
      {errorMsg ? (
        <div role="alert" className="rounded-lg border border-red-600 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
          {errorMsg}
        </div>
      ) : null}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={submitting || password.length < 6 || password !== confirmPassword}
          className="flex-1 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {submitting ? "Saving Credentials..." : "Save Username & Password & Enter Workspace"}
        </button>
      </div>
    </form>
  );
}
