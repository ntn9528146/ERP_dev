import { NextRequest, NextResponse } from "next/server";
import { defaultBillingRecords, TenantBillingRecord } from "@/lib/tenantBilling";

let memoryStore: TenantBillingRecord[] = defaultBillingRecords();

export async function GET() {
  return NextResponse.json({ tenants: memoryStore });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const record: TenantBillingRecord = body?.record;
  if (!record?.tenantCode) {
    return NextResponse.json({ error: "tenantCode required" }, { status: 400 });
  }
  const idx = memoryStore.findIndex((t) => t.tenantCode === record.tenantCode);
  if (idx >= 0) memoryStore[idx] = record;
  else memoryStore.push(record);
  return NextResponse.json({ ok: true, tenants: memoryStore });
}
