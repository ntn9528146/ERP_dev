export function generateReceiptNumber(
  sessionYear = "2026-27",
  existingCount = 0,
  prefix = "REC"
): string {
  const cleanSession = sessionYear.replace(/[^0-9-]/g, "") || "2026-27";
  const seq = String(Math.max(1, existingCount + 1)).padStart(4, "0");
  return `${prefix}-${cleanSession}-${seq}`;
}

export function buildUpiLink(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  note: string;
}): string {
  const q = new URLSearchParams({
    pa: params.upiId,
    pn: params.payeeName,
    am: params.amount > 0 ? params.amount.toFixed(2) : "",
    cu: "INR",
    tn: params.note,
  });
  return `upi://pay?${q.toString()}`;
}

export function getAutoQrImageUrl(upiLink: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiLink)}`;
}
