"use client";

import React, { useState } from "react";

interface Props {
  schoolId: string;
  role: string;
  initialEmail?: string;
  onComplete: (profile: {
    username: string;
    email: string;
    mobile: string;
    password: string;
    profileCompleted: true;
  }) => void;
}

export default function CompleteProfileGateModal({
  schoolId,
  role,
  initialEmail = "",
  onComplete,
}: Props) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [retypePassword, setRetypePassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showRetype, setShowRetype] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMobile = mobile.replace(/\D/g, "");
    if (username.trim().length < 3) {
      setError("Username kam se kam 3 characters ka hona chahiye.");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("OTP recovery ke liye valid Email ID zaroori hai.");
      return;
    }
    if (cleanMobile.length < 10) {
      setError("Valid 10-digit mobile number enter karein.");
      return;
    }
    if (password.length < 8) {
      setError("Password kam se kam 8 characters ka hona chahiye.");
      return;
    }
    if (password !== retypePassword) {
      setError("Password aur Re-type Password match nahi kar rahe.");
      return;
    }
    setError("");
    onComplete({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      mobile: cleanMobile,
      password,
      profileCompleted: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-[#0B1120] p-6 text-slate-100 space-y-3 shadow-2xl"
      >
        <h3 className="text-base font-bold text-cyan-300">Complete Account Setup</h3>
        <p className="text-xs text-slate-400">
          Campus: {schoolId} • Role: {role}. Jab tak Email ID, Mobile aur Password confirm nahi honge, profile incomplete rahegi.
        </p>

        {error && (
          <div className="rounded-lg border border-rose-700 bg-rose-950/60 p-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        <input
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Full Name / Username"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email ID (OTP reset ke liye mandatory)"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <input
          type="tel"
          required
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Mobile Number (10 digits)"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <div className="relative flex items-center">
          <input
            type={showPass ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create Password (min 8 chars)"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 pr-14 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="absolute right-2.5 text-[11px] text-cyan-300"
          >
            {showPass ? "Hide" : "Show"}
          </button>
        </div>
        <input
          type={showPass ? "text" : "password"}
          required
          value={retypePassword}
          onChange={(e) => setRetypePassword(e.target.value)}
          placeholder="Re-type Password"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 pr-14 text-xs text-white"
        />

        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-xs font-bold text-white"
        >
          Save & Complete Profile
        </button>
      </form>
    </div>
  );
}
