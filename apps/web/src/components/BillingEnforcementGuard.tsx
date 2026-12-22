"use client";

import React from "react";
import { usePathname } from "next/navigation";
import TenantPaywallLock from "@/components/TenantPaywallLock";
import {
  computeEffectiveStatus,
  defaultBillingRecords,
  mergeWithDefaultRecords,
  STORAGE_KEY,
  TenantBillingRecord,
} from "@/lib/tenantBilling";

const STATUS_MAP_KEY = "devgyan_billing_status_map_v1";

function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

function isArchitectSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const keys = ["devgyan_session", "erp_user", "devgyan_user", "devgyan_auth_user"];
    const blobs = keys
      .map((k) => window.localStorage.getItem(k) || window.sessionStorage.getItem(k) || "")
      .join(" ");
    const headerText = document.querySelector("header")?.textContent || "";
    return /nitin tripathi|system architect|chief developer/i.test(blobs + " " + headerText);
  } catch {
    return false;
  }
}

function hasActiveUserSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const keys = [
      "devgyan_session",
      "erp_user",
      "devgyan_user",
      "devgyan_auth_user",
      "devgyan_active_user",
      "devgyan_token",
    ];
    const hasStorageUser = keys.some((k) => {
      const v = window.localStorage.getItem(k) || window.sessionStorage.getItem(k);
      return Boolean(v && v.trim() && v.trim() !== "null" && v.trim() !== "undefined");
    });
    if (hasStorageUser) return true;
    const headerText = (document.querySelector("header")?.textContent || "").trim();
    if (/sign out|log out|nitin tripathi|virendra joshi|meenakshi bisht/i.test(headerText)) {
      return true;
    }
    if (/sign in|enter secret code|protected login/i.test(headerText)) {
      return false;
    }
  } catch {}
  return false;
}

function resolveCampusStatus(record: TenantBillingRecord): "ACTIVE" | "SUSPENDED" {
  if (typeof window === "undefined") return "ACTIVE";
  try {
    const mapRaw = window.localStorage.getItem(STATUS_MAP_KEY);
    const statusMap: Record<string, string> = mapRaw ? JSON.parse(mapRaw) : {};
    const mapped =
      statusMap[record.tenantCode] ||
      statusMap[record.tenantName] ||
      statusMap[record.tenantName.toLowerCase()];

    // Explicit Reactivate / Approve & Unlock in Cockpit always wins
    if (mapped === "ACTIVE") return "ACTIVE";
    if (mapped === "SUSPENDED") return "SUSPENDED";
    if (record.status === "ACTIVE") return "ACTIVE";

    const eff = computeEffectiveStatus(record);
    if (eff === "SUSPENDED") return "SUSPENDED";
  } catch {}
  return "ACTIVE";
}

export default function BillingEnforcementGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const [lockedRecord, setLockedRecord] = React.useState<TenantBillingRecord | null>(null);

  const evaluateLock = React.useCallback(() => {
    if (typeof window === "undefined") return;
    if (pathname === "/" || pathname.startsWith("/login") || pathname.startsWith("/api")) {
      setLockedRecord(null);
      return;
    }
    if (!hasActiveUserSession() || isArchitectSession()) {
      setLockedRecord(null);
      return;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const list = mergeWithDefaultRecords(raw ? JSON.parse(raw) : defaultBillingRecords());
      const headerText = (document.querySelector("header")?.textContent || "").toLowerCase();

      const matched =
        list.find((t) => headerText.includes(t.tenantName.toLowerCase())) ||
        list.find((t) => t.tenantCode === "DPS-NTL" && headerText.includes("nainital")) ||
        list.find((t) => t.tenantCode === "APS-HLD" && headerText.includes("aps")) ||
        list.find((t) => t.tenantCode === "JAIS-HLD" && headerText.includes("arihant")) ||
        list[0] ||
        null;

      if (!matched) {
        setLockedRecord(null);
        return;
      }

      const effective = resolveCampusStatus(matched);
      if (effective === "ACTIVE") {
        // Keep cookie in sync with unlocked campus so stale SUSPENDED cookies don't re-lock
        const anySuspended = list.some((r) => resolveCampusStatus(r) === "SUSPENDED");
        document.cookie = `devgyan_billing_status=${anySuspended ? "SUSPENDED" : "ACTIVE"}; path=/; max-age=86400`;
        setLockedRecord(null);
        return;
      }

      setLockedRecord({ ...matched, status: "SUSPENDED" });
    } catch {
      setLockedRecord(null);
    }
  }, [pathname]);

  React.useEffect(() => {
    evaluateLock();
    const onSync = () => evaluateLock();
    window.addEventListener("storage", onSync);
    window.addEventListener("devgyan-billing-updated", onSync);
    document.addEventListener("change", onSync, true);
    const timer = window.setInterval(evaluateLock, 1000);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener("devgyan-billing-updated", onSync);
      document.removeEventListener("change", onSync, true);
      window.clearInterval(timer);
    };
  }, [evaluateLock]);

  if (lockedRecord && !pathname.startsWith("/billing-locked")) {
    return (
      <TenantPaywallLock
        record={lockedRecord}
        onSubmitProof={async (utr) => {
          try {
            await fetch("/api/billing/proofs", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                proof: {
                  id: "proof-" + Date.now(),
                  tenantCode: lockedRecord.tenantCode,
                  tenantName: lockedRecord.tenantName,
                  planId: lockedRecord.planId,
                  amount: Math.max(0, lockedRecord.annualFee - lockedRecord.paidAmount),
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

  return <>{children}</>;
}
