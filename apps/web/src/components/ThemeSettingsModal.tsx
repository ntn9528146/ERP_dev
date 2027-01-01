// DG_THEME_MODAL_V109
import { applyThemeInstant } from "../lib/themeController";
"use client";

import React, { useEffect, useState } from "react";
import {
  THEME_SCHEMAS,
  type ThemeConfig,
  type ThemeMode,
  type ThemeSchema,
  applyThemeToDom,
  readStoredTheme,
} from "@/lib/themeConfig";

interface ThemeSettingsModalProps {
  open: boolean;
  onClose: () => void;
  schoolId?: string;
  schoolName?: string;
}

export default function ThemeSettingsModal({
  open,
  onClose,
  schoolId,
  schoolName,
}: ThemeSettingsModalProps) {
  const [config, setConfig] = useState<ThemeConfig>(() => readStoredTheme(schoolId));

  useEffect(() => {
    const next = readStoredTheme(schoolId);
    setConfig(next);
    applyThemeToDom(next, schoolId);
  }, [schoolId, open]);

  if (!open) return null;

  
const applyThemeDom = (mode: string, schema: string) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme-mode", mode);
  root.setAttribute("data-theme-schema", schema); root.dataset.themeSchema = schema;
  root.classList.toggle("dark", mode === "dark");
  window.dispatchEvent(new CustomEvent("devgyan-theme-change", { detail: { mode, schema } }));
};


const syncThemeEverywhere = (mode: string, schema: string) => {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme-mode", mode);
  root.setAttribute("data-theme-schema", schema); root.dataset.themeSchema = schema;
  root.classList.toggle("dark", mode === "dark");
  try {
    localStorage.setItem("devgyan_theme_mode", mode);
    localStorage.setItem("devgyan_theme_schema", schema);
    localStorage.setItem("devgyan_theme_config", JSON.stringify({ mode, schema }));
  } catch {}
  window.dispatchEvent(new CustomEvent("devgyan-theme-change", { detail: { mode, schema } }));
};


// dg-single-click-sync
const dgApplyNow = (mode: string, schema: string) => {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme-mode", mode);
  root.setAttribute("data-theme-schema", schema); root.dataset.themeSchema = schema;
  root.classList.toggle("dark", mode === "dark");
  try {
    localStorage.setItem("devgyan_theme_config", JSON.stringify({ mode, schema }));
  } catch {}
  window.dispatchEvent(new CustomEvent("devgyan-theme-change", { detail: { mode, schema } }));
};

const updateMode = (mode: ThemeMode) => {
  dgApplyNow(mode, config.schema);
  syncThemeEverywhere(mode, config.schema);
  applyThemeDom(mode, config.schema);
    const next: ThemeConfig = { ...config, mode };
    setConfig(next);
    applyThemeToDom(next, schoolId);
  };

  const updateSchema = (schema: ThemeSchema) => {
  dgApplyNow(config.mode, schema);
  syncThemeEverywhere(config.mode, schema);
  applyThemeDom(config.mode, schema);
    const next: ThemeConfig = { ...config, schema };
    setConfig(next);
    applyThemeToDom(next, schoolId);
  };

  return (
    <div
      role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 p-6 shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Theme Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize and preview instantly
              {schoolName ? ` • ${schoolName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Theme Settings"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Theme Mode
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(["light", "dark"] as ThemeMode[]).map((mode) => {
              const active = config.mode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateMode(mode)}
                  style={
                    active
                      ? {
                          borderColor: "var(--dg-accent)",
                          backgroundColor: "var(--dg-accent-soft)",
                        }
                      : undefined
                  }
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3.5 text-sm font-semibold transition-all ${
                    active
                      ? "text-slate-900 dark:text-white"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <span aria-hidden="true">{mode === "light" ? "☀️" : "🌙"}</span>
                  <span>{mode === "light" ? "Light" : "Dark"}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Color Schema
          </div>
          <div className="grid grid-cols-3 gap-3">
            {THEME_SCHEMAS.map((item) => {
              const active = config.schema === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateSchema(item.id)}
                  className="group flex flex-col items-center gap-1.5 focus:outline-none"
                >
                  <span
                    style={{
                      backgroundColor: item.swatch,
                      boxShadow: active ? `0 0 0 3px var(--dg-ring)` : undefined,
                    }}
                    className={`flex h-12 w-full items-center justify-center rounded-xl text-white font-bold transition-transform group-active:scale-95 ${
                      active ? "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0B1120] ring-slate-900 dark:ring-white" : "opacity-90 hover:opacity-100"
                    }`}
                  >
                    {active ? "✓" : ""}
                  </span>
                  <span
                    style={active ? { color: "var(--dg-accent)" } : undefined}
                    className={`text-xs font-semibold ${
                      active ? "" : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              const def: ThemeConfig = { mode: "dark", schema: "base" };
              setConfig(def);
              applyThemeToDom(def, schoolId);
            }}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            Reset Default
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: "var(--dg-accent)" }}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white hover:opacity-95 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
