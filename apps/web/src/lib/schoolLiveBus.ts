export interface SyncResult {
  ok: boolean;
  source: "neon_postgresql" | "error";
  error?: string;
  data?: any;
}

const CHANNEL_NAME = "devgyan_school_live_bus_v1";

export function schoolCacheKey(schoolKey = "jai-arihant-haldwani"): string {
  return `devgyan_students_v1_${schoolKey.toLowerCase().replace(/[^a-z0-9_-]/g, "_")}`;
}

export function broadcastSchoolUpdate(payload: {
  schoolKey: string;
  module: "students" | "staff" | "attendance" | "fees";
  records?: any[];
}) {
  if (typeof window === "undefined") return;
  try {
    const key = schoolCacheKey(payload.schoolKey);
    if (Array.isArray(payload.records)) {
      window.localStorage.setItem(key, JSON.stringify(payload.records));
    }
    window.dispatchEvent(new CustomEvent("devgyan-students-updated", { detail: payload }));
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ ...payload, at: Date.now() });
      ch.close();
    }
  } catch {}
}

// SCHOOL_BUS_TENANT_GUARD_V100
export function subscribeSchoolUpdates(onEvent: (detail: any) => void, expectedSchoolKey?: string): () => void {
  const norm = (v?: string) => String(v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  const isAllowed = (detail: any) => {
    if (!expectedSchoolKey) return true;
    const incoming = detail?.schoolKey || (typeof detail?.key === "string" ? detail.key.replace(/^devgyan_students_v1_/, "") : "");
    return !incoming || norm(incoming) === norm(expectedSchoolKey);
  };
  if (typeof window === "undefined") return () => {};
  const onCustom = (e: Event) => { const d = (e as CustomEvent).detail || {}; if (isAllowed(d)) onEvent(d); };
  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith("devgyan_students_v1_")) {
      const d = { module: "students", key: e.key }; if (isAllowed(d)) onEvent(d);
    }
  };
  window.addEventListener("devgyan-students-updated", onCustom);
  window.addEventListener("storage", onStorage);

  let ch: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    ch = new BroadcastChannel(CHANNEL_NAME);
    ch.onmessage = (ev) => { const d = ev.data || {}; if (isAllowed(d)) onEvent(d); };
  }

  return () => {
    window.removeEventListener("devgyan-students-updated", onCustom);
    window.removeEventListener("storage", onStorage);
    ch?.close();
  };
}

export async function commitStudentDbFirst(params: {
  method: "POST" | "PUT";
  payload: Record<string, any>;
  schoolKey: string;
}): Promise<SyncResult> {
  try {
    const res = await fetch("/api/students", {
      method: params.method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params.payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.success === false) {
      return {
        ok: false,
        source: "error",
        error: json?.error || `Database save failed (HTTP ${res.status})`,
      };
    }
    const saved = json?.data || params.payload;
    if (typeof window !== "undefined") {
      const key = schoolCacheKey(params.schoolKey);
      const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
      const arr = Array.isArray(existing) ? [...existing] : [];
      const idx = arr.findIndex(
        (r: any) =>
          (saved?.id && r?.id === saved.id) ||
          (saved?.admissionNo && r?.admissionNo === saved.admissionNo)
      );
      if (idx >= 0) arr[idx] = { ...arr[idx], ...saved };
      else arr.unshift(saved);
      broadcastSchoolUpdate({ schoolKey: params.schoolKey, module: "students", records: arr });
    }
    return { ok: true, source: "neon_postgresql", data: saved };
  } catch (err: any) {
    return { ok: false, source: "error", error: err?.message || "Network error while saving to DB" };
  }
}

export async function bulkUpsertStudentsDbFirst(params: {
  students: any[];
  tenantSchool: string;
  schoolKey: string;
}): Promise<SyncResult> {
  try {
    const res = await fetch("/api/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantSchool: params.tenantSchool,
        students: params.students,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.success === false) {
      return {
        ok: false,
        source: "error",
        error: json?.error || `Bulk DB sync failed (HTTP ${res.status})`,
      };
    }
    const rows = Array.isArray(json?.data) ? json.data : params.students;
    broadcastSchoolUpdate({ schoolKey: params.schoolKey, module: "students", records: rows });
    return { ok: true, source: "neon_postgresql", data: rows };
  } catch (err: any) {
    return { ok: false, source: "error", error: err?.message || "Network error during bulk sync" };
  }
}
