"use client";

import Link from "next/link";
import { Gift } from "lucide-react";
import { ThemeSwitcher, useTheme } from "./ThemeContext";

export function Navbar({ subtitle }: { subtitle?: string }) {
  const { theme } = useTheme();

  const headerClass =
    theme === "cyber"
      ? "sticky top-0 z-30 border-b border-emerald-500/20 bg-[#090D16]/85 backdrop-blur-xl"
      : theme === "bento"
      ? "sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl"
      : "sticky top-0 z-30 border-b border-stone-200/80 bg-[#FBF9F7]/85 backdrop-blur-xl";

  const logoBg =
    theme === "cyber"
      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-xl"
      : theme === "bento"
      ? "bg-indigo-600 text-white rounded-2xl shadow-sm"
      : "bg-[#B94A3E] text-white rounded-full";

  const titleClass =
    theme === "cozy"
      ? "font-[var(--font-playfair)] text-lg font-semibold tracking-tight text-stone-900"
      : theme === "cyber"
      ? "text-base font-bold tracking-tight text-emerald-300"
      : "text-lg font-bold tracking-tight text-slate-900";

  return (
    <header className={headerClass}>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className={`flex h-9 w-9 items-center justify-center transition-transform group-hover:scale-105 ${logoBg}`}>
            <Gift className="h-4 w-4" />
          </div>
          <div>
            <div className={titleClass}>
              {theme === "cyber" ? "> secret_santa.sh" : "Тайный Санта"}
            </div>
            {subtitle && (
              <div
                className={`text-xs ${
                  theme === "cyber" ? "text-slate-400" : "text-stone-500"
                }`}
              >
                {subtitle}
              </div>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <span
            className={`hidden text-xs sm:inline ${
              theme === "cyber" ? "text-slate-400" : "text-stone-500"
            }`}
          >
            Дизайн:
          </span>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
