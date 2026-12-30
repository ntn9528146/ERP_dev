"use client";

import { useEffect } from "react";
import { applyThemeToDom, readStoredTheme } from "@/lib/themeConfig";

export default function ThemeBootstrap() {
  useEffect(() => {
    const getSchoolId = () => {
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

    const sync = () => {
      const sid = getSchoolId();
      applyThemeToDom(readStoredTheme(sid), sid);
    };

    sync();
    window.addEventListener("devgyan:school-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("devgyan:school-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return null;
}
