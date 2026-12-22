import { NextResponse } from "next/server";

type ProofRecord = {
  id: string;
  tenantCode: string;
  tenantName: string;
  planId: string;
  amount: number;
  utr: string;
  fileName?: string;
  fileMime?: string;
  fileSizeKb?: number;
  fileDataUrl?: string;
  graceRequested?: boolean;
  graceNote?: string;
  submittedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
};

const proofsStore: ProofRecord[] = [];

export async function GET() {
  return NextResponse.json({ proofs: proofsStore });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const raw = (body?.proof || body) as Partial<ProofRecord>;
    if (!raw || typeof raw !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid proof payload" }, { status: 400 });
    }
    const record: ProofRecord = {
      id: String(raw.id || "proof-" + Date.now()),
      tenantCode: String(raw.tenantCode || "UNKNOWN"),
      tenantName: String(raw.tenantName || "Campus Tenant"),
      planId: String(raw.planId || "ENTERPRISE_2026_27"),
      amount: Math.max(0, Number(raw.amount || 0)),
      utr: String(raw.utr || "FILE-ONLY"),
      fileName: raw.fileName,
      fileMime: raw.fileMime,
      fileSizeKb: raw.fileSizeKb,
      fileDataUrl: raw.fileDataUrl,
      graceRequested: Boolean(raw.graceRequested),
      graceNote: raw.graceNote,
      submittedAt: String(raw.submittedAt || new Date().toISOString()),
      status: raw.status || "PENDING",
    };
    const idx = proofsStore.findIndex((p) => p.id === record.id);
    if (idx >= 0) proofsStore[idx] = record;
    else proofsStore.unshift(record);
    return NextResponse.json({ ok: true, proof: record }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to save proof" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = String(body?.id || "");
    const status = body?.status as ProofRecord["status"];
    const item = proofsStore.find((p) => p.id === id);
    if (!item || !["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ ok: false, error: "Proof not found" }, { status: 404 });
    }
    item.status = status;
    return NextResponse.json({ ok: true, proof: item });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to update proof" }, { status: 500 });
  }
}
