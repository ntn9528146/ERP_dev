"use client";

import React, { useEffect, useState } from "react";
import {
  generateReceiptNumber,
  buildUpiLink,
  getAutoQrImageUrl,
} from "../lib/feeReceipt";

export const FEE_HEADS = [
  "Tuition Fee",
  "Registration / Admission Fee",
  "Transport / Bus Fee",
  "Exam Fee",
  "Lab Fee",
  "Library Fee",
  "Hostel Fee",
  "Annual / Development Fee",
  "Others",
] as const;

export const FEE_MONTHS = [
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
] as const;

export interface FeeReceiptItem {
  id: string;
  receiptNo: string;
  studentName: string;
  feeMonth: string;
  feeHead: string;
  totalFee: number;
  paidAmount: number;
  pendingFee: number;
  mode: "CASH" | "ONLINE" | "CHEQUE";
  detail: string;
  createdAt: string;
}

interface Props {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  schoolName?: string;
  upiId?: string;
  records: FeeReceiptItem[];
  onSaveReceipt: (item: FeeReceiptItem) => void;
  showFloatingButton?: boolean;
}

export default function FeeReceiptModal({
  open,
  onOpen,
  onClose,
  schoolName = "Jai Arihant International School",
  upiId = "7351324716@sbi",
  records,
  onSaveReceipt,
  showFloatingButton = true,
}: Props) {
  const [receiptNo, setReceiptNo] = useState(() =>
    generateReceiptNumber("2026-27", records.length)
  );
  const [studentName, setStudentName] = useState("");
  const [feeMonth, setFeeMonth] = useState<string>("December");
  const [feeHead, setFeeHead] = useState<string>("Tuition Fee");
  const [otherFeeHead, setOtherFeeHead] = useState("");
  const [totalFee, setTotalFee] = useState("2500");
  const [paidAmount, setPaidAmount] = useState("2000");

  const [mode, setMode] = useState<"CASH" | "ONLINE" | "CHEQUE">("CASH");
  const [cashReceivedBy, setCashReceivedBy] = useState("");
  const [onlineQrType, setOnlineQrType] = useState<"SCHOOL_QR" | "AUTO_QR">("AUTO_QR");
  const [utrRef, setUtrRef] = useState("");
  const [chequeHolderName, setChequeHolderName] = useState("");
  const [chequeBankName, setChequeBankName] = useState("");
  const [chequeNumber, setChequeNumber] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open) {
      setErr("");
      setReceiptNo(generateReceiptNumber("2026-27", records.length));
    }
  }, [open, records.length]);

  const numericTotal = Math.max(0, Number(totalFee) || 0);
  const numericPaid = Math.max(0, Number(paidAmount) || 0);
  const pendingFee = Math.max(0, numericTotal - numericPaid);
  const resolvedFeeHead =
    feeHead === "Others" ? otherFeeHead.trim() || "Others" : feeHead;

  const schoolQrUrl = getAutoQrImageUrl(
    `upi://pay?pa=${upiId}&pn=${encodeURIComponent(schoolName)}&cu=INR`
  );
  const autoQrUrl = getAutoQrImageUrl(
    buildUpiLink({
      upiId,
      payeeName: schoolName,
      amount: numericPaid,
      note: `${receiptNo} ${feeMonth} ${resolvedFeeHead}`.trim(),
    })
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");

    if (!studentName.trim() || numericPaid <= 0) {
      setErr("Student name and a valid paid amount are required.");
      return;
    }
    if (feeHead === "Others" && !otherFeeHead.trim()) {
      setErr("Please specify the custom fee head when Others is selected.");
      return;
    }
    if (mode === "CASH" && !cashReceivedBy.trim()) {
      setErr("Cash payment mein Received By (Cashier / Staff) naam zaroori hai.");
      return;
    }
    if (mode === "CHEQUE" && (!chequeHolderName.trim() || !chequeBankName.trim())) {
      setErr("Cheque mein Payee Name (On Cheque) aur Bank Name zaroori hai.");
      return;
    }

    const detail =
      mode === "CASH"
        ? `Cash | Received By: ${cashReceivedBy.trim()} (₹${numericPaid})`
        : mode === "ONLINE"
        ? `Online (${onlineQrType === "AUTO_QR" ? "Auto QR" : "School QR"})${
            utrRef.trim() ? ` • UTR: ${utrRef.trim()}` : ""
          }`
        : `Cheque | Payee: ${chequeHolderName.trim()} • ${chequeBankName.trim()} • ₹${numericPaid}${
            chequeNumber.trim() ? ` (#${chequeNumber.trim()})` : ""
          }`;

    const item: FeeReceiptItem = {
      id: String(Date.now()),
      receiptNo,
      studentName: studentName.trim(),
      feeMonth,
      feeHead: resolvedFeeHead,
      totalFee: numericTotal,
      paidAmount: numericPaid,
      pendingFee,
      mode,
      detail,
      createdAt: new Date().toLocaleString("en-IN"),
    };

    onSaveReceipt(item);
    setStudentName("");
    setOtherFeeHead("");
    setCashReceivedBy("");
    setUtrRef("");
    setChequeHolderName("");
    setChequeBankName("");
    setChequeNumber("");
    onClose();
  };

  return (
    <>
      {showFloatingButton && (
        <button
          type="button"
          onClick={onOpen}
          className="fixed bottom-5 right-5 z-[9990] px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-extrabold text-xs shadow-xl hover:bg-emerald-400"
        >
          + Collect Fee &amp; Receipt ({records.length})
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div
            className="bg-[#0B1120] border border-gray-700 rounded-2xl max-w-2xl w-full p-6 text-xs text-white space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold text-cyan-300">
                Collect Fee &amp; Generate Receipt
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-white text-base"
              >
                ✕
              </button>
            </div>

            {err && (
              <div className="rounded-lg border border-rose-700 bg-rose-950/60 p-2.5 text-rose-200">
                {err}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1">Receipt No (Auto)</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      readOnly
                      value={receiptNo}
                      className="w-full rounded-lg border border-cyan-700/60 bg-slate-950 px-3 py-2 font-mono text-cyan-300"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setReceiptNo(
                          generateReceiptNumber("2026-27", Math.floor(Math.random() * 900))
                        )
                      }
                      className="rounded-lg border border-gray-700 bg-gray-800 px-2.5"
                    >
                      Regen
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-1">Fee Month *</label>
                  <select
                    value={feeMonth}
                    onChange={(e) => setFeeMonth(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                  >
                    {FEE_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-300 mb-1">Fee Head (Structure) *</label>
                  <select
                    value={feeHead}
                    onChange={(e) => setFeeHead(e.target.value)}
                    className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                  >
                    {FEE_HEADS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {feeHead === "Others" ? (
                  <div className="sm:col-span-2">
                    <label className="block text-gray-300 mb-1">Other Fee Head (Specify) *</label>
                    <input
                      type="text"
                      required
                      value={otherFeeHead}
                      onChange={(e) => setOtherFeeHead(e.target.value)}
                      placeholder="e.g. Excursion, ID Card, Tie/Belt, Activity Fee"
                      className="w-full rounded-lg border border-amber-600/70 bg-[#030712] px-3 py-2 text-white"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-gray-300 mb-1">Total Fee (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={totalFee}
                        onChange={(e) => setTotalFee(e.target.value)}
                        className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 mb-1">Pending Fee (Auto ₹)</label>
                      <input
                        type="text"
                        readOnly
                        value={`₹${pendingFee}`}
                        className="w-full rounded-lg border border-rose-800/60 bg-slate-950 px-3 py-2 font-mono text-rose-300 font-bold"
                      />
                    </div>
                  </>
                )}
              </div>

              {feeHead === "Others" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 mb-1">Total Fee (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={totalFee}
                      onChange={(e) => setTotalFee(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Pending Fee (Auto ₹)</label>
                    <input
                      type="text"
                      readOnly
                      value={`₹${pendingFee}`}
                      className="w-full rounded-lg border border-rose-800/60 bg-slate-950 px-3 py-2 font-mono text-rose-300 font-bold"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {(["CASH", "ONLINE", "CHEQUE"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-4 py-2 rounded-lg font-bold border ${
                      mode === m
                        ? "bg-cyan-500 text-black border-cyan-400"
                        : "bg-gray-900 text-gray-300 border-gray-700"
                    }`}
                  >
                    {m === "CASH" ? "1. Cash" : m === "ONLINE" ? "2. Online QR" : "3. Cheque"}
                  </button>
                ))}
              </div>

              {mode === "CASH" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-gray-800 bg-slate-900/60 p-3">
                  <div>
                    <label className="block text-gray-300 mb-1">Received By (Cashier / Staff) *</label>
                    <input
                      type="text"
                      required
                      value={cashReceivedBy}
                      onChange={(e) => setCashReceivedBy(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Amount Paid (INR) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                    />
                  </div>
                </div>
              )}

              {mode === "ONLINE" && (
                <div className="space-y-3 rounded-xl border border-gray-800 bg-slate-900/60 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOnlineQrType("SCHOOL_QR")}
                        className={`px-3 py-1.5 rounded-lg font-semibold border ${
                          onlineQrType === "SCHOOL_QR"
                            ? "bg-emerald-500 text-black"
                            : "bg-gray-900 text-gray-300 border-gray-700"
                        }`}
                      >
                        i) School QR Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setOnlineQrType("AUTO_QR")}
                        className={`px-3 py-1.5 rounded-lg font-semibold border ${
                          onlineQrType === "AUTO_QR"
                            ? "bg-emerald-500 text-black"
                            : "bg-gray-900 text-gray-300 border-gray-700"
                        }`}
                      >
                        ii) Auto QR Code (₹{numericPaid})
                      </button>
                    </div>
                    <div className="w-36">
                      <input
                        type="number"
                        min="1"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(e.target.value)}
                        className="w-full rounded-lg border border-gray-700 bg-[#030712] px-2.5 py-1.5 font-mono text-white"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    <div className="bg-white text-black p-3 rounded-xl text-center">
                      <img
                        src={onlineQrType === "SCHOOL_QR" ? schoolQrUrl : autoQrUrl}
                        alt="QR Code"
                        className="w-36 h-36 mx-auto"
                      />
                      <div className="text-[10px] font-mono mt-1">
                        {onlineQrType === "SCHOOL_QR" ? upiId : receiptNo}
                      </div>
                    </div>
                    <div className="flex-1 w-full">
                      <label className="block text-gray-300 mb-1">UTR / Transaction Reference</label>
                      <input
                        type="text"
                        value={utrRef}
                        onChange={(e) => setUtrRef(e.target.value)}
                        className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {mode === "CHEQUE" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-gray-800 bg-slate-900/60 p-3">
                  <div>
                    <label className="block text-gray-300 mb-1">Payee Name (On Cheque) *</label>
                    <input
                      type="text"
                      required
                      value={chequeHolderName}
                      onChange={(e) => setChequeHolderName(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Amount (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Bank Name *</label>
                    <input
                      type="text"
                      required
                      value={chequeBankName}
                      onChange={(e) => setChequeBankName(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-1">Cheque Number</label>
                    <input
                      type="text"
                      value={chequeNumber}
                      onChange={(e) => setChequeNumber(e.target.value)}
                      className="w-full rounded-lg border border-gray-700 bg-[#030712] px-3 py-2 font-mono text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-500 text-black font-extrabold"
                >
                  Save Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
