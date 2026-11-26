"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ThemeId } from "@/lib/types";
import { Sparkles, Terminal, LayoutGrid } from "lucide-react";

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "cozy",
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("cozy");

  useEffect(() => {
    const saved = localStorage.getItem("santa-theme") as ThemeId | null;
    if (saved === "cozy" || saved === "cyber" || saved === "bento") {
      setThemeState(saved);
    }
  }, []);

  const setTheme = (t: ThemeId) => {
    setThemeState(t);
    localStorage.setItem("santa-theme", t);
  };

  const wrapperClass =
    theme === "cozy"
      ? "min-h-screen bg-[#FBF9F7] text-[#222222] font-[var(--font-inter)]"
      : theme === "cyber"
      ? "min-h-screen bg-[#090D16] text-slate-100 cyber-grid font-[var(--font-mono)]"
      : "min-h-screen bg-[#F2F4F8] text-slate-900 font-[var(--font-jakarta)]";

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div className={wrapperClass}>{children}</div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  const options: { id: ThemeId; label: string; icon: React.ReactNode }[] = [
    { id: "cozy", label: "Cozy", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: "cyber", label: "Web-Lab", icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: "bento", label: "Bento", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  ];

  const containerClass =
    theme === "cyber"
      ? "inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-emerald-500/30"
      : theme === "bento"
      ? "inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-slate-200 shadow-sm"
      : "inline-flex items-center gap-1 p-1 rounded-full bg-stone-200/70 border border-stone-300/60";

  return (
    <div className={containerClass} role="group" aria-label="Выбор дизайна">
      {options.map((opt) => {
        const active = theme === opt.id;
        let btnClass =
          "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ";
        if (theme === "cozy") {
          btnClass += active
            ? "rounded-full bg-[#B94A3E] text-white shadow-sm"
            : "rounded-full text-stone-600 hover:text-stone-900";
        } else if (theme === "cyber") {
          btnClass += active
            ? "rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
            : "rounded-lg text-slate-400 hover:text-slate-200";
        } else {
          btnClass += active
            ? "rounded-xl bg-indigo-600 text-white shadow-sm"
            : "rounded-xl text-slate-600 hover:text-slate-900";
        }

        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            className={btnClass}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
