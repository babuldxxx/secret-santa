"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ThemeId } from "@/lib/types";
import {
  isSoundEnabled,
  setSoundEnabled as persistSound,
  triggerFeedback,
} from "@/lib/feedback";
import { Sparkles, Moon, LayoutGrid, Volume2, VolumeX } from "lucide-react";
import { AmbientBackground } from "./AmbientBackground";

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  soundOn: boolean;
  toggleSound: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "cozy",
  setTheme: () => {},
  soundOn: true,
  toggleSound: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("cozy");
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("santa-theme") as ThemeId | null;
    if (saved === "cozy" || saved === "cyber" || saved === "bento") {
      setThemeState(saved);
    }
    setSoundOn(isSoundEnabled());
  }, []);

  const setTheme = (t: ThemeId) => {
    setThemeState(t);
    localStorage.setItem("santa-theme", t);
    triggerFeedback(t, "switch");
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    persistSound(next);
    if (next) {
      triggerFeedback(theme, "tap");
    }
  };

  const wrapperClass =
    theme === "cozy"
      ? "min-h-screen bg-[#FBF9F7] text-[#222222] font-[var(--font-inter)]"
      : theme === "cyber"
      ? "min-h-screen bg-[#090D16] text-slate-100 cyber-grid cyber-scanlines font-[var(--font-mono)]"
      : "min-h-screen bg-[#F2F4F8] text-slate-900 font-[var(--font-jakarta)]";

  return (
    <ThemeContext.Provider value={{ theme, setTheme, soundOn, toggleSound }}>
      <div className={`relative ${wrapperClass}`}>
        <AmbientBackground />
        <div className="relative z-10">{children}</div>
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function SoundToggle() {
  const { theme, soundOn, toggleSound } = useTheme();

  const btnClass =
    theme === "cyber"
      ? "inline-flex items-center justify-center h-8 w-8 rounded-xl border border-slate-700 bg-slate-900 text-emerald-400 hover:border-emerald-500/40 cyber-btn cursor-pointer"
      : theme === "bento"
      ? "inline-flex items-center justify-center h-8 w-8 rounded-2xl border border-slate-200 bg-slate-50 text-indigo-600 hover:bg-slate-100 bento-btn cursor-pointer"
      : "inline-flex items-center justify-center h-8 w-8 rounded-full border border-stone-300 bg-white text-[#B94A3E] hover:bg-stone-100 cozy-btn cursor-pointer";

  return (
    <button
      type="button"
      onClick={toggleSound}
      className={btnClass}
      title={soundOn ? "Выключить звук откликов" : "Включить звук откликов"}
      aria-label={soundOn ? "Выключить звук" : "Включить звук"}
    >
      {soundOn ? (
        <Volume2 className="h-3.5 w-3.5" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 opacity-55" />
      )}
    </button>
  );
}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  const options: { id: ThemeId; label: string; icon: React.ReactNode }[] = [
    { id: "cozy", label: "Уютный", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: "cyber", label: "Тёмный", icon: <Moon className="w-3.5 h-3.5" /> },
    { id: "bento", label: "Bento", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  ];

  const containerClass =
    theme === "cyber"
      ? "inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-emerald-500/30"
      : theme === "bento"
      ? "inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-slate-200 shadow-sm"
      : "inline-flex items-center gap-1 p-1 rounded-full bg-stone-200/70 border border-stone-300/60";

  return (
    <div className={containerClass} role="group" aria-label="Выбор оформления">
      {options.map((opt) => {
        const active = theme === opt.id;
        let btnClass =
          "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ";
        if (theme === "cozy") {
          btnClass += active
            ? "rounded-full bg-[#B94A3E] text-white shadow-sm cozy-btn"
            : "rounded-full text-stone-600 hover:text-stone-900";
        } else if (theme === "cyber") {
          btnClass += active
            ? "rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 cyber-btn"
            : "rounded-lg text-slate-400 hover:text-slate-200 cyber-btn";
        } else {
          btnClass += active
            ? "rounded-xl bg-indigo-600 text-white shadow-sm bento-btn"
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
