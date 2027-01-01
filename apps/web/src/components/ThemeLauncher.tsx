"use client";

import React, { useEffect, useState } from "react";
import ThemeSettingsModal from "@/components/ThemeSettingsModal";
import { readStoredTheme, type ThemeConfig } from "@/lib/themeConfig";
import { applyThemeInstant, readThemeState } from "../lib/themeController";

export default function ThemeLauncher() {
  const [open, setOpen] = useState(false);
  const [schoolId, setSchoolId] = useState("jai-arihant-haldwani");
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<ThemeConfig>({ mode: "dark", schema: "base" });

  useEffect(() => {
    const readSid = () => {
      try {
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

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ mode?: string; schema?: string }>).detail;
      if (detail?.mode && detail?.schema) {
        setTheme((prev) => ({
          ...prev,
          mode: detail.mode as ThemeConfig["mode"],
          schema: detail.schema as ThemeConfig["schema"],
        }));
      } else {
        refresh();
      }
    };

    const onOpen = () => setOpen(true);

    refresh();
    window.addEventListener("devgyan-theme-change", onThemeChange);
    window.addEventListener("devgyan:theme-changed", refresh);
    window.addEventListener("devgyan:school-changed", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("devgyan:open-theme", onOpen);

    return () => {
      window.removeEventListener("devgyan-theme-change", onThemeChange);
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
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          applyThemeInstant(readThemeState());
          setOpen(true);
        }}
        title="Theme Settings"
        style={{ borderColor: "var(--accent, #38bdf8)" }}
        className="dg-theme-pill fixed bottom-4 right-4 z-[60] flex items-center gap-2 rounded-full border bg-slate-950/90 px-3.5 py-2 text-xs font-bold text-slate-100 shadow-lg backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
      >
        <span
          style={{ backgroundColor: "var(--accent, #38bdf8)" }}
          className="h-3 w-3 rounded-full ring-2 ring-white/30"
        />
        <span>Theme</span>
        <span suppressHydrationWarning className="hidden font-mono text-[10px] uppercase opacity-80 sm:inline">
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
