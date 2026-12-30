export type ThemeMode = "light" | "dark";
export type ThemeSchema = "base" | "red" | "blue" | "yellow" | "cyan" | "violet";

export interface ThemeConfig {
  mode: ThemeMode;
  schema: ThemeSchema;
}

export interface SchemaPalette {
  id: ThemeSchema;
  label: string;
  swatch: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  ring: string;
}

export const THEME_SCHEMAS: SchemaPalette[] = [
  {
    id: "base",
    label: "Base",
    swatch: "#0f9f8f",
    accent: "#0d9488",
    accentHover: "#0f766e",
    accentSoft: "rgba(13, 148, 136, 0.14)",
    ring: "rgba(20, 184, 166, 0.45)",
  },
  {
    id: "red",
    label: "Red",
    swatch: "#e11d48",
    accent: "#dc2626",
    accentHover: "#b91c1c",
    accentSoft: "rgba(220, 38, 38, 0.14)",
    ring: "rgba(248, 113, 113, 0.45)",
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "#2563eb",
    accent: "#2563eb",
    accentHover: "#1d4ed8",
    accentSoft: "rgba(37, 99, 235, 0.14)",
    ring: "rgba(96, 165, 250, 0.45)",
  },
  {
    id: "yellow",
    label: "Yellow",
    swatch: "#f59e0b",
    accent: "#d97706",
    accentHover: "#b45309",
    accentSoft: "rgba(217, 119, 6, 0.16)",
    ring: "rgba(251, 191, 36, 0.45)",
  },
  {
    id: "cyan",
    label: "Cyan",
    swatch: "#06b6d4",
    accent: "#0284c7",
    accentHover: "#0369a1",
    accentSoft: "rgba(2, 132, 199, 0.14)",
    ring: "rgba(56, 189, 248, 0.45)",
  },
  {
    id: "violet",
    label: "Violet",
    swatch: "#7c3aed",
    accent: "#7c3aed",
    accentHover: "#6d28d9",
    accentSoft: "rgba(124, 58, 237, 0.14)",
    ring: "rgba(167, 139, 250, 0.45)",
  },
];

export const DEFAULT_THEME: ThemeConfig = {
  mode: "dark",
  schema: "base",
};

function getThemeKey(schoolId?: string): string {
  const clean = String(schoolId || "").trim();
  return clean ? `devgyan_theme_v1_${clean}` : "devgyan_theme_v1";
}

export function readStoredTheme(schoolId?: string): ThemeConfig {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const raw =
      localStorage.getItem(getThemeKey(schoolId)) ||
      localStorage.getItem("devgyan_theme_v1");
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw);
    const mode: ThemeMode = parsed?.mode === "light" ? "light" : "dark";
    const valid = THEME_SCHEMAS.some((s) => s.id === parsed?.schema);
    const schema: ThemeSchema = valid ? parsed.schema : "base";
    return { mode, schema };
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyThemeToDom(config: ThemeConfig, schoolId?: string): void {
  if (typeof document === "undefined") return;
  const palette =
    THEME_SCHEMAS.find((s) => s.id === config.schema) || THEME_SCHEMAS[0];
  const root = document.documentElement;
  root.dataset.themeMode = config.mode;
  root.dataset.themeSchema = palette.id;
  root.classList.toggle("dark", config.mode === "dark");
  root.style.setProperty("--dg-accent", palette.accent);
  root.style.setProperty("--dg-accent-hover", palette.accentHover);
  root.style.setProperty("--dg-accent-soft", palette.accentSoft);
  root.style.setProperty("--dg-ring", palette.ring);

  try {
    const payload = JSON.stringify(config);
    localStorage.setItem("devgyan_theme_v1", payload);
    if (schoolId) {
      localStorage.setItem(getThemeKey(schoolId), payload);
    }
  } catch {}

  window.dispatchEvent(
    new CustomEvent("devgyan:theme-changed", {
      detail: { ...config, schoolId: schoolId || null },
    })
  );
}
