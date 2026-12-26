"use client";

import React, { useState } from "react";

const ALL_CLASSES = [
  "Nursery", "LKG", "UKG",
  "Class I", "Class II", "Class III", "Class IV", "Class V",
  "Class VI", "Class VII", "Class VIII", "Class IX", "Class X",
  "Class XI", "Class XII",
];

interface ClassesOverviewProps {
  schoolName: string;
}

export default function ClassesOverview({ schoolName }: ClassesOverviewProps) {
  const [selected, setSelected] = useState<string[]>(["Class VIII", "Class IX", "Class X", "Class XI", "Class XII"]);

  const toggleClass = (cls: string) => {
    setSelected((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white">Classes Covered (Nursery – Class XII)</h3>
          <p className="text-xs text-slate-400">
            Select classes assigned at {schoolName} • {selected.length} active
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {ALL_CLASSES.map((cls) => {
          const active = selected.includes(cls);
          return (
            <button
              key={cls}
              type="button"
              onClick={() => toggleClass(cls)}
              className={
                active
                  ? "rounded-md border border-cyan-500/70 bg-cyan-950/70 px-3 py-1.5 text-xs font-medium text-cyan-200"
                  : "rounded-md border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              }
            >
              {cls}
            </button>
          );
        })}
      </div>
    </section>
  );
}
