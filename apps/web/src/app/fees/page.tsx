"use client";

import React, { useState, useMemo } from "react";
import { useTenant } from "../../context/TenantContext";
import ConfidentialGuard from "../../components/ConfidentialGuard";
import {
  generateReceiptNumber,
  buildUpiLink,
  getAutoQrImageUrl,
} from "../../lib/feeReceipt";

type PaymentMode = "CASH" | "ONLINE" | "CHEQUE";
type OnlineQrType = "SCHOOL_QR" | "AUTO_QR";

interface FeeRecord {
  id: string;
  receiptNo: string;
  studentName: string;
  registrationNumber: string;
  sessionYear: string;
  amount: number;
  mode: PaymentMode;
  cashReceivedBy?: string;
  onlineQrType?: OnlineQrType;
  utrRef?: string;
  chequeHolderName?: string;
  chequeBankName?: string;
  chequeNumber?: string;
  createdAt: string;
}

const DEFAULT_SCHOOL_UPI = "7351324716@sbi";

export default function FeesManagementPage() {
  const { activeSchool } = useTenant();
  const [records, setRecords] = useState<FeeRecord[]>([]);

  const [sessionYear, setSessionYear] = useState("2026-27");
  const [receiptNo, setReceiptNo] = useState(() =>
    generateReceiptNumber("2026-27", 0)
  );
  const [studentName, setStudentName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [amount, setAmount] = useState<string>("500");

  const [mode, setMode] = useState<PaymentMode>("CASH");
  // Cash fields
  const [cashReceivedBy, setCashReceivedBy] = useState("");
  // Online fields
  const [onlineQrType, setOnlineQrType] = useState<OnlineQrType>("AUTO_QR");
  const [utrRef, setUtrRef] = useState("");
  // Cheque fields
  const [chequeHolderName, setChequeHolderName] = useState("");
  const [chequeBankName, setChequeBankName] = useState("");
  const [chequeNumber, setChequeNumber] = useState("");

  const [msg, setMsg] = useState("");

  const numericAmount = Number(amount) || 0;

  const autoUpiLink = useMemo(
    () =>
      buildUpiLink({
        upiId: DEFAULT_SCHOOL_UPI,
        payeeName: activeSchool?.name || "DevGyan School",
        amount: numericAmount,
        note: `${receiptNo} ${studentName || "Fee"}`.trim(),
      }),
    [activeSchool?.name, numericAmount, receiptNo, studentName]
  );

  const autoQrUrl = useMemo(() => getAutoQrImageUrl(autoUpiLink), [autoUpiLink]);

  const handleSaveFee = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");

    if (!studentName.trim() || numericAmount <= 0) {
      setMsg("Please enter Student Name and a valid Amount.");
      return;
    }
    if (mode === "CASH" && !cashReceivedBy.trim()) {
      setMsg("Cash payment ke liye 'Kisko Di (Received By)' naam zaroori hai.");
      return;
    }
    if (mode === "CHEQUE" && (!chequeHolderName.trim() || !chequeBankName.trim())) {
      setMsg("Cheque ke liye 'Kiske Naam Se' aur 'Bank Name' zaroori hai.");
      return;
    }

    const newRec: FeeRecord = {
      id: String(Date.now()),
      receiptNo,
      studentName: studentName.trim(),
      registrationNumber: registrationNumber.trim(),
      sessionYear,
      amount: numericAmount,
      mode,
      cashReceivedBy: mode === "CASH" ? cashReceivedBy.trim() : undefined,
      onlineQrType: mode === "ONLINE" ? onlineQrType : undefined,
      utrRef: mode === "ONLINE" ? utrRef.trim() : undefined,
      chequeHolderName: mode === "CHEQUE" ? chequeHolderName.trim() : undefined,
      chequeBankName: mode === "CHEQUE" ? chequeBankName.trim() : undefined,
      chequeNumber: mode === "CHEQUE" ? chequeNumber.trim() : undefined,
      createdAt: new Date().toLocaleString("en-IN"),
    };

    const next = [newRec, ...records];
    setRecords(next);
    setReceiptNo(generateReceiptNumber(sessionYear, next.length));
    setMsg(`Receipt ${newRec.receiptNo} saved successfully!`);

    setStudentName("");
    setRegistrationNumber("");
    setCashReceivedBy("");
    setUtrRef("");
    setChequeHolderName("");
    setChequeBankName("");
    setChequeNumber("");
  };

  return (
    <ConfidentialGuard>
      <div className="min-h-screen bg-[#030712] text-white py-8 px-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="border-b border-gray-800 pb-4">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              FEES MANAGEMENT • {activeSchool?.name?.toUpperCase()}
            </span>
            <h1 className="text-3xl font-extrabold mt-1">Fee Collection & Receipts</h1>
          </div>

          <form
            onSubmit={handleSaveFee}
            className="bg-[#0B1120] border border-gray-800 rounded-2xl p-6 space-y-5 text-xs"
          >
            {msg && (
              <div className="rounded-lg border border-cyan-700 bg-cyan-950/40 px-3 py-2 text-cyan-200">
                {msg}
              </div>
            )}

            {/* Receipt No & Student Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  Fee Receipt Number (Auto)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={receiptNo}
                    readOnly
                    className="w-full rounded-lg border border-cyan-700/60 bg-slate-950 px-3 py-2 font-mono text-cyan-300"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setReceiptNo(
                        generateReceiptNumber(
                          sessionYear,
                          Math.floor(Math.random() * 900)
                        )
                      )
                    }
                    className="rounded-lg border border-gray-700 bg-gray-800 px-2.5 text-gray-200 hover:bg-gray-700"
                  >
                    Regen
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Student Name *</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student name"
                  className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  Registration No
                </label>
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="e.g. DG-2026-27-0001"
                  className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">Amount Paid (₹) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                />
              </div>
            </div>

            {/* Payment Mode Tabs */}
            <div className="space-y-3">
              <label className="block text-gray-300 font-semibold">Payment Mode</label>
              <div className="flex flex-wrap gap-2">
                {(["CASH", "ONLINE", "CHEQUE"] as PaymentMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-4 py-2 rounded-lg font-bold border transition-all ${
                      mode === m
                        ? "bg-cyan-500 text-black border-cyan-400"
                        : "bg-gray-900 text-gray-300 border-gray-700 hover:border-gray-500"
                    }`}
                  >
                    {m === "CASH" ? "1. Cash" : m === "ONLINE" ? "2. Online (QR)" : "3. Cheque"}
                  </button>
                ))}
              </div>
            </div>

            {/* 1. CASH */}
            {mode === "CASH" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-gray-800 bg-slate-900/60 p-4">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Kisko Di (Received By) *
                  </label>
                  <input
                    type="text"
                    required
                    value={cashReceivedBy}
                    onChange={(e) => setCashReceivedBy(e.target.value)}
                    placeholder="Cashier / Staff / Principal name"
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Kitni Pay Ki (₹)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                  />
                </div>
              </div>
            )}

            {/* 2. ONLINE (School QR Code vs Auto QR Code) */}
            {mode === "ONLINE" && (
              <div className="space-y-4 rounded-xl border border-gray-800 bg-slate-900/60 p-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlineQrType("SCHOOL_QR")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      onlineQrType === "SCHOOL_QR"
                        ? "bg-emerald-500 text-black border-emerald-400"
                        : "bg-gray-900 text-gray-300 border-gray-700"
                    }`}
                  >
                    i) School QR Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlineQrType("AUTO_QR")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      onlineQrType === "AUTO_QR"
                        ? "bg-emerald-500 text-black border-emerald-400"
                        : "bg-gray-900 text-gray-300 border-gray-700"
                    }`}
                  >
                    ii) Auto QR Code (₹{numericAmount})
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-gray-700 bg-white p-4 text-black max-w-[260px]">
                    {onlineQrType === "SCHOOL_QR" ? (
                      <>
                        <div className="text-xs font-bold mb-2 text-center">
                          Official School UPI QR
                        </div>
                        <img
                          src={getAutoQrImageUrl(`upi://pay?pa=${DEFAULT_SCHOOL_UPI}&pn=${encodeURIComponent(activeSchool?.name || "School")}&cu=INR`)}
                          alt="School QR Code"
                          className="w-44 h-44"
                        />
                        <div className="text-[11px] font-mono mt-2">{DEFAULT_SCHOOL_UPI}</div>
                      </>
                    ) : (
                      <>
                        <div className="text-xs font-bold mb-2 text-center">
                          Auto Amount QR (₹{numericAmount.toFixed(2)})
                        </div>
                        <img src={autoQrUrl} alt="Auto UPI QR Code" className="w-44 h-44" />
                        <div className="text-[11px] font-mono mt-2">{receiptNo}</div>
                      </>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-gray-300 font-semibold mb-1">
                        UTR / Transaction Reference No.
                      </label>
                      <input
                        type="text"
                        value={utrRef}
                        onChange={(e) => setUtrRef(e.target.value)}
                        placeholder="Enter 12-digit UPI UTR / Ref ID"
                        className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                      />
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Apni static school QR image dikhani ho toh <code>public/school-qr.png</code> mein save karke <code>src=&quot;/school-qr.png&quot;</code> use kar sakte hain.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. CHEQUE */}
            {mode === "CHEQUE" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-gray-800 bg-slate-900/60 p-4">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Kiske Naam Se (Cheque Holder) *
                  </label>
                  <input
                    type="text"
                    required
                    value={chequeHolderName}
                    onChange={(e) => setChequeHolderName(e.target.value)}
                    placeholder="Account / Drawer name"
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Bank Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={chequeBankName}
                    onChange={(e) => setChequeBankName(e.target.value)}
                    placeholder="e.g. SBI, HDFC, PNB"
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Cheque Number
                  </label>
                  <input
                    type="text"
                    value={chequeNumber}
                    onChange={(e) => setChequeNumber(e.target.value)}
                    placeholder="6-digit cheque no."
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-black font-extrabold"
              >
                Save Fee & Generate Receipt
              </button>
            </div>
          </form>

          {/* Receipts Ledger */}
          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#0B1120]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#030712] text-gray-400 uppercase font-mono border-b border-gray-800 text-[11px]">
                <tr>
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-gray-500 font-mono">
                      No fee receipts generated yet.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-800/30">
                      <td className="py-3 px-4 font-mono text-cyan-400 font-bold">{r.receiptNo}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{r.studentName}</div>
                        <div className="text-[10px] font-mono text-gray-400">{r.registrationNumber || "-"}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-400 font-bold">₹{r.amount}</td>
                      <td className="py-3 px-4 font-semibold">{r.mode}</td>
                      <td className="py-3 px-4 text-gray-300">
                        {r.mode === "CASH" && `Received by: ${r.cashReceivedBy}`}
                        {r.mode === "ONLINE" &&
                          `${r.onlineQrType === "AUTO_QR" ? "Auto QR" : "School QR"}${
                            r.utrRef ? ` • UTR: ${r.utrRef}` : ""
                          }`}
                        {r.mode === "CHEQUE" &&
                          `${r.chequeHolderName} • ${r.chequeBankName}${
                            r.chequeNumber ? ` (#${r.chequeNumber})` : ""
                          }`}
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-400">{r.createdAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ConfidentialGuard>
  );
}
