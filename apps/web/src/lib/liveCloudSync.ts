const SYNC_PREFIXES = [
  "devgyan_students",
  "devgyan_student_",
  "devgyan_staff_",
  "devgyan_faculty_",
  "devgyan_fee_",
  "devgyan_attendance_",
  "devgyan_exp_letter_",
  "devgyan_staff_invite_tokens",
  "devgyan_staff_credentials",
];

const QUEUE_KEY = "devgyan_cloud_sync_queue_v1";
let timer: ReturnType<typeof setTimeout> | null = null;
let installed = false;

function isTrackedKey(key: string): boolean {
  return SYNC_PREFIXES.some((p) => key.startsWith(p));
}

function collectTrackedEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  if (typeof window === "undefined") return entries;
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (!k || !isTrackedKey(k)) continue;
    const val = window.localStorage.getItem(k);
    if (val !== null) entries[k] = val;
  }
  return entries;
}

export async function flushCloudSync(tenant = "jai-arihant-haldwani", schoolName = "Jai Arihant International School, Haldwani") {
  if (typeof window === "undefined") return;
  const entries = collectTrackedEntries();
  const keys = Object.keys(entries);
  if (keys.length === 0) return;

  try {
    const res = await fetch("/api/cloud-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenant, schoolName, entries }),
      keepalive: true,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    window.localStorage.removeItem(QUEUE_KEY);
    window.dispatchEvent(new CustomEvent("devgyan-cloud-synced", { detail: { at: Date.now(), count: keys.length } }));
  } catch {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify({ tenant, schoolName, at: Date.now() }));
  }
}

export async function restoreCloudSnapshotIfEmpty(tenant = "jai-arihant-haldwani") {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch(`/api/cloud-sync?tenant=${encodeURIComponent(tenant)}`, { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    const entries = data?.snapshot?.entries;
    if (!entries || typeof entries !== "object") return false;

    let restored = 0;
    for (const [k, v] of Object.entries(entries)) {
      if (!isTrackedKey(k) || typeof v !== "string") continue;
      const existing = window.localStorage.getItem(k);
      if (!existing || existing === "[]" || existing === "{}") {
        window.localStorage.setItem(k, v);
        restored += 1;
      }
    }
    if (restored > 0) {
      window.dispatchEvent(new CustomEvent("devgyan-students-updated"));
      window.dispatchEvent(new CustomEvent("devgyan-staff-registry-updated"));
    }
    return restored > 0;
  } catch {
    return false;
  }
}

export function installLiveCloudSync(getTenant?: () => { id: string; name: string }) {
  if (typeof window === "undefined" || installed) return;
  installed = true;

  const origSetItem = window.localStorage.setItem.bind(window.localStorage);
  window.localStorage.setItem = function (key: string, value: string) {
    origSetItem(key, value);
    if (isTrackedKey(key)) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const meta = getTenant?.() || { id: "jai-arihant-haldwani", name: "Jai Arihant International School, Haldwani" };
        void flushCloudSync(meta.id, meta.name);
      }, 900);
    }
  };

  window.addEventListener("online", () => {
    const meta = getTenant?.() || { id: "jai-arihant-haldwani", name: "Jai Arihant International School, Haldwani" };
    void flushCloudSync(meta.id, meta.name);
  });

  window.addEventListener("beforeunload", () => {
    const meta = getTenant?.() || { id: "jai-arihant-haldwani", name: "Jai Arihant International School, Haldwani" };
    void flushCloudSync(meta.id, meta.name);
  });
}
