"use client";

import Link from "next/link";
import { Gift, LogIn, LogOut, User } from "lucide-react";
import { SoundToggle, ThemeSwitcher, useTheme } from "./ThemeContext";
import { triggerFeedback } from "@/lib/feedback";
import { useAuth } from "./AuthContext";

export function Navbar({ subtitle }: { subtitle?: string }) {
  const { theme } = useTheme();
  const { user, loading, openAuthModal, logout } = useAuth();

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

  const authBtnClass =
    theme === "cyber"
      ? "inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500/40 cursor-pointer"
      : theme === "bento"
      ? "inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
      : "inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100 cursor-pointer";

  return (
    <header className={headerClass}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className={`flex h-9 w-9 items-center justify-center transition-transform group-hover:scale-105 ${logoBg}`}
          >
            <Gift className="h-4 w-4" />
          </div>
          <div>
            <div className={titleClass}>Тайный Санта</div>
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

        <div className="flex flex-wrap items-center gap-2">
          <ThemeSwitcher />
          <SoundToggle />

          {!loading &&
            (user ? (
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium ${
                    theme === "cyber"
                      ? "rounded-xl bg-emerald-500/10 text-emerald-300"
                      : theme === "bento"
                      ? "rounded-2xl bg-indigo-50 text-indigo-700"
                      : "rounded-full bg-stone-200/70 text-stone-800"
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>{user.displayName}</span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className={authBtnClass}
                  title="Выйти"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Выйти</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  triggerFeedback(theme, "tap");
                  openAuthModal("login");
                }}
                className={authBtnClass}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Войти</span>
              </button>
            ))}
        </div>
      </div>
    </header>
  );
}
