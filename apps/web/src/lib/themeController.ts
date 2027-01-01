export type ThemeMode = "light" | "dark";
export type ColorSchema = "base" | "red" | "blue" | "yellow" | "cyan" | "violet";

export interface ThemeState {
  mode: ThemeMode;
  schema: ColorSchema;
}

const SCHEMA_PALETTE: Record<ColorSchema, { primary: string; hover: string; soft: string; ring: string }> = {
  base:   { primary: "#0f766e", hover: "#0d9488", soft: "rgba(15,118,110,0.14)", ring: "rgba(20,184,166,0.35)" },
  red:    { primary: "#e11d48", hover: "#be123c", soft: "rgba(225,29,72,0.14)",  ring: "rgba(244,63,94,0.35)" },
  blue:   { primary: "#2563eb", hover: "#1d4ed8", soft: "rgba(37,99,235,0.14)",  ring: "rgba(59,130,246,0.35)" },
  yellow: { primary: "#d97706", hover: "#b45309", soft: "rgba(217,119,6,0.16)",  ring: "rgba(245,158,11,0.38)" },
  cyan:   { primary: "#0891b2", hover: "#0e7490", soft: "rgba(8,145,178,0.14)",  ring: "rgba(6,182,212,0.35)" },
  violet: { primary: "#7c3aed", hover: "#6d28d9", soft: "rgba(124,58,237,0.14)", ring: "rgba(139,92,246,0.35)" },
};

const STORAGE_KEY = "devgyan_theme_v1";
const CHANNEL_KEY = "devgyan_theme_bus_v1";

export function readThemeState(): ThemeState {
  if (typeof window === "undefined") return { mode: "light", schema: "base" };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { mode: "light", schema: "base" };
    const parsed = JSON.parse(raw);
    const mode: ThemeMode = parsed?.mode === "dark" ? "dark" : "light";
    const schema: ColorSchema =
      parsed?.schema && parsed.schema in SCHEMA_PALETTE ? parsed.schema : "base";
    return { mode, schema };
  } catch {
    return { mode: "light", schema: "base" };
  }
}

export function applyThemeInstant(next: Partial<ThemeState>): ThemeState {
  const current = readThemeState();
  const state: ThemeState = {
    mode: next.mode === "dark" || next.mode === "light" ? next.mode : current.mode,
    schema: next.schema && next.schema in SCHEMA_PALETTE ? next.schema : current.schema,
  };

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    const palette = SCHEMA_PALETTE[state.schema];

    root.setAttribute("data-theme", state.mode);
    root.setAttribute("data-color-schema", state.schema);
    root.classList.toggle("dark", state.mode === "dark");
    root.classList.toggle("light", state.mode === "light");

    root.style.setProperty("--dg-accent", palette.primary);
    root.style.setProperty("--dg-accent-hover", palette.hover);
    root.style.setProperty("--dg-accent-soft", palette.soft);
    root.style.setProperty("--dg-accent-ring", palette.ring);
    root.style.setProperty("--dg-bg", state.mode === "dark" ? "#0b1120" : "#f8fafc");
    root.style.setProperty("--dg-surface", state.mode === "dark" ? "#111827" : "#ffffff");
    root.style.setProperty("--dg-text", state.mode === "dark" ? "#f8fafc" : "#0f172a");
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent("devgyan-theme-changed", { detail: state }));
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel(CHANNEL_KEY);
        ch.postMessage(state);
        ch.close();
      }
    } catch {}
  }

  return state;
}

export function attachThemeSyncListener(onChange?: (state: ThemeState) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const initial = readThemeState();
  applyThemeInstant(initial);
  onChange?.(initial);

  const handleCustom = (e: Event) => {
    const st = applyThemeInstant((e as CustomEvent).detail || {});
    onChange?.(st);
  };
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const st = applyThemeInstant(readThemeState());
      onChange?.(st);
    }
  };

  window.addEventListener("devgyan-theme-changed", handleCustom);
  window.addEventListener("storage", handleStorage);

  let ch: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    ch = new BroadcastChannel(CHANNEL_KEY);
    ch.onmessage = (ev) => {
      const st = applyThemeInstant(ev.data || {});
      onChange?.(st);
    };
  }

  return () => {
    window.removeEventListener("devgyan-theme-changed", handleCustom);
    window.removeEventListener("storage", handleStorage);
    ch?.close();
  };
}
