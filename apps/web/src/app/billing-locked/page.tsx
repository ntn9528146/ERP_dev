"use client";
import React from "react";
import TenantPaywallLock from "@/components/TenantPaywallLock";
import { defaultBillingRecords, STORAGE_KEY, TenantBillingRecord } from "@/lib/tenantBilling";

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : "";
}

export default function BillingLockedPage() {
  const [record, setRecord] = React.useState<TenantBillingRecord>(() => {
    const fallback = defaultBillingRecords()[0];
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const list: TenantBillingRecord[] = raw ? JSON.parse(raw) : defaultBillingRecords();
      const cookieStatus = readCookie("devgyan_billing_status");
      const suspended = list.find((r) => r.status === "SUSPENDED");
      if (suspended) return suspended;
      if (cookieStatus === "SUSPENDED" && list[0]) {
        return { ...list[0], status: "SUSPENDED" };
      }
      return list[0] || fallback;
    } catch {
      return fallback;
    }
  });

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const list: TenantBillingRecord[] = raw ? JSON.parse(raw) : defaultBillingRecords();
      const suspended = list.find((r) => r.status === "SUSPENDED");
      if (suspended) {
        setRecord(suspended);
      } else if (readCookie("devgyan_billing_status") === "SUSPENDED" && list[0]) {
        setRecord({ ...list[0], status: "SUSPENDED" });
      }
    } catch {}
  }, []);

  return (
    <TenantPaywallLock
      record={record}
      onSubmitProof={async (utr) => {
        try {
          await fetch("/api/billing/proofs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              proof: {
                id: "proof-" + Date.now(),
                tenantCode: record.tenantCode,
                tenantName: record.tenantName,
                planId: record.planId,
                amount: Math.max(0, record.annualFee - record.paidAmount),
                utr,
                submittedAt: new Date().toISOString(),
                status: "PENDING",
              },
            }),
          });
        } catch {}
      }}
    />
  );
}
