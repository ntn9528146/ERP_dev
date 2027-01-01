// DG_THEME_LAUNCHER_V110
import { applyThemeInstant, readThemeState } from "../lib/themeController";
"use client";

import React, { useEffect, useState } from "react";
import ThemeSettingsModal from "@/components/ThemeSettingsModal";
import { readStoredTheme, type ThemeConfig } from "@/lib/themeConfig";

export default function ThemeLauncher() {
  const [open, setOpen] = useState(false);
  const [schoolId, setSchoolId] = useState("jai-arihant-haldwani");
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<ThemeConfig>({ mode: "dark", schema: "base" });

  useEffect(() => {
    const readSid = () => {
      try {
        
  useEffect(() => {
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ mode?: string; schema?: string }>).detail;
      if (detail?.mode && detail?.schema) {
        setTheme((prev) => ({ ...prev, mode: detail.mode as any, schema: detail.schema as any }));
      }
    };
    window.addEventListener("devgyan-theme-change", onThemeChange);
    return () => window.removeEventListener("devgyan-theme-change", onThemeChange);
  }, []);

  return (
          localStorage.getItem("devgyan_active_school_id") ||
          localStorage.getItem("activeSchoolId") ||
          localStorage.getItem("schoolId") ||
          "jai-arihant-haldwani"
        );
      } catch {
        return "jai-arihant-haldwani";
      }
    };

    setMounted(true);
    const refresh = () => {
      const sid = readSid();
      setSchoolId(sid);
      setTheme(readStoredTheme(sid));
    };

    refresh();
    window.addEventListener("devgyan:theme-changed", refresh);
    window.addEventListener("devgyan:school-changed", refresh);
    window.addEventListener("storage", refresh);
    const onOpen = () => setOpen(true);
    window.addEventListener("devgyan:open-theme", onOpen);
    return () => {
      window.removeEventListener("devgyan:theme-changed", refresh);
      window.removeEventListener("devgyan:school-changed", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("devgyan:open-theme", onOpen);
    };
  }, []);

  return (
    <>
      <button
        id="devgyan-theme-btn"
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); applyThemeInstant(readThemeState()); (() => setOpen(true))(e); }}
        title="Theme Settings"
        style={{ borderColor: "var(--accent)" }}
        className="dg-theme-pill fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
      >
        <span
          style={{ backgroundColor: "var(--accent)" }}
          className="h-3 w-3 rounded-full ring-2 ring-white/30"
        />
        <span>Theme</span>
        <span suppressHydrationWarning className="hidden sm:inline text-[10px] font-mono uppercase opacity-75">
          {mounted ? `${theme.mode}/${theme.schema}` : "dark/base"}
        </span>
      </button>

      <ThemeSettingsModal
        open={open}
        onClose={() => setOpen(false)}
        schoolId={schoolId}
        schoolName="Jai Arihant International School, Haldwani"
      />
    </>
  );
}
