"use client";

import React, { useEffect, useState } from "react";
import {
  VaultCredentialRecord,
  issueEmailOtp,
  loadVaultAccounts,
  upsertVaultAccount,
  verifyAndUpdatePassword,
} from "@/lib/credentialVault";
import { ANNUAL_LEAVE_QUOTA, loadLeaveRequests } from "@/lib/leaveWorkflow";

interface HomeEmployeeDashboardHubProps {
  schoolId: string;
  schoolName: string;
  role: string;
  userEmail?: string;
  userName?: string;
}

export default function HomeEmployeeDashboardHub({
  schoolId,
  schoolName,
  role,
  userEmail = "",
  userName = "",
}: HomeEmployeeDashboardHubProps) {
  const [showCredPass, setShowCredPass] = React.useState(false);
  const [confirmCredPass, setConfirmCredPass] = React.useState("");
  const [showOtpNewPass, setShowOtpNewPass] = React.useState(false);
  const [accounts, setAccounts] = useState<VaultCredentialRecord[]>([]);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otpEmail, setOtpEmail] = useState(userEmail);
  const [otpInput, setOtpInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [leaveTaken, setLeaveTaken] = useState(0);

  const isArchitect = ["DEVELOPER", "SUPER_ADMIN"].includes(String(role || "").toUpperCase());

  const refresh = () => {
    const all = loadVaultAccounts(schoolId);
    setAccounts(all.length ? all : loadVaultAccounts());
    const mine =
      all.find((a) => userEmail && a.email.toLowerCase() === userEmail.toLowerCase()) ||
      all.find((a) => userName && a.name.toLowerCase() === userName.toLowerCase()) ||
      all[0];
    if (mine) {
      setUsername(mine.username || mine.email.split("@")[0]);
      setPassword(mine.password || "");
      if (!otpEmail) setOtpEmail(mine.email);
    }
    const leaves = loadLeaveRequests().filter(
      (l) => l.schoolId === schoolId && l.status === "APPROVED"
    );
    setLeaveTaken(leaves.reduce((s, l) => s + (Number(l.days) || 0), 0));
  };

  useEffect(() => {
    refresh();
    window.addEventListener("devgyan-vault-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("devgyan-vault-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [schoolId, userEmail, userName]);

  const visibleAccounts = isArchitect
    ? accounts
    : accounts.filter(
        (a) =>
          (userEmail && a.email.toLowerCase() === userEmail.toLowerCase()) ||
          (userName && a.name.toLowerCase() === userName.toLowerCase())
      );

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || password.trim().length < 6) {
      setStatusMsg("Username and password (min 6 chars) are mandatory for next login.");
      return;
    }
    const target = visibleAccounts[0] || accounts[0];
    if (!target) {
      setStatusMsg("Complete profile registration first so your account record exists.");
      return;
    }
    upsertVaultAccount({
      ...target,
      username: username.trim(),
      password: password.trim(),
    });
    setStatusMsg("Username & password saved. Next sign-in will require both.");
    refresh();
  };

  const handleSendOtp = async () => {
    if (!otpEmail.trim()) {
      setStatusMsg("Enter your registered email ID to receive OTP.");
      return;
    }
    const code = issueEmailOtp(otpEmail.trim());
    try {
      await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail.trim(), otp: code }),
      });
    } catch {}
    setStatusMsg(`OTP dispatched to ${otpEmail.trim()} (Dev/Local test code: ${code}).`);
  };

  const handleOtpReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      setStatusMsg("New password must be at least 6 characters.");
      return;
    }
    const res = verifyAndUpdatePassword(otpEmail, otpInput, newPassword.trim());
    setStatusMsg(res.message);
    if (res.ok) {
      setOtpInput("");
      setNewPassword("");
      refresh();
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-4 space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cyan-400">
              Home Dashboard • Credentials, OTP Security & Registered Staff
            </p>
            <h2 className="text-base font-semibold text-white">
              {schoolName} — {isArchitect ? `All Registered Employees (${accounts.length})` : "My Employee Dashboard"}
            </h2>
          </div>
          <span className="rounded bg-slate-900 border border-slate-700 px-3 py-1 text-xs text-cyan-200">
            Leave Balance: {Math.max(0, ANNUAL_LEAVE_QUOTA - leaveTaken)} / {ANNUAL_LEAVE_QUOTA}d
          </span>
        </div>

        {statusMsg && (
          <div className="rounded-lg border border-cyan-700/60 bg-cyan-950/40 px-3 py-2 text-xs text-cyan-200">
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <form onSubmit={handleSaveCredentials} className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 space-y-3 text-xs">
            <div className="font-semibold text-white">
              Mandatory Login Credentials (Required After Token Setup)
            </div>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username (e.g. teacher.name)"
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Set / Confirm Password (min 6 chars)"
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            />
      <button type="button" onClick={() => setShowCredPass((v) => !v)} className="mt-1 text-[11px] text-cyan-300 underline">
        {showCredPass ? "Hide Password" : "Show Password"}
      </button>
      <input
        type={showCredPass ? "text" : "password"}
        value={confirmCredPass}
        onChange={(e) => setConfirmCredPass(e.target.value)}
        placeholder="Re-type Password (must match)"
        className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
      />
            <button
              type="submit"
              className="rounded bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Save Username & Password
            </button>
          </form>

          <form onSubmit={handleOtpReset} className="rounded-xl border border-slate-800 bg-slate-900/65 p-4 space-y-3 text-xs">
            <div className="font-semibold text-white">Update Password via Registered Email OTP</div>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                placeholder="Registered Email ID"
                className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                className="rounded border border-amber-500/70 bg-amber-950/60 px-3 py-2 text-amber-200"
              >
                Send OTP
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="6-Digit OTP"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password"
                className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
      <button type="button" onClick={() => setShowOtpNewPass((v) => !v)} className="mt-1 text-[11px] text-cyan-300 underline">
        {showOtpNewPass ? "Hide" : "Show"}
      </button>
            </div>
            <button
              type="submit"
              className="rounded bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Verify OTP & Update Password
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-3">Employee</th>
                <th className="py-2 pr-3">Username & Email</th>
                <th className="py-2 pr-3">Post & Dept</th>
                <th className="py-2 pr-3">Salary</th>
                <th className="py-2 pr-3">Saved Password</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visibleAccounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-500">
                    No registered employee credentials synced yet.
                  </td>
                </tr>
              ) : (
                visibleAccounts.map((acc) => {
                  const revealed = Boolean(showPasswords[acc.id]);
                  return (
                    <tr key={acc.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-white">{acc.name}</div>
                        <div className="text-[11px] text-slate-400">{acc.employeeId} • {acc.phone}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="text-cyan-300">{acc.username}</div>
                        <div className="text-[11px] text-slate-400">{acc.email}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div>{acc.role} • {acc.designation}</div>
                        <div className="text-[11px] text-slate-400">{acc.department}</div>
                      </td>
                      <td className="py-2.5 pr-3">₹{(acc.grossSalary || 0).toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-3 font-mono text-amber-300">
                        {revealed ? acc.password : "••••••••"}
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))
                          }
                          className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-200"
                        >
                          {revealed ? "Hide" : "Show"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
