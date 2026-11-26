"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { UserPublic } from "@/lib/types";
import { useTheme } from "./ThemeContext";
import { X } from "lucide-react";

interface AuthContextValue {
  user: UserPublic | null;
  loading: boolean;
  openAuthModal: (mode?: "login" | "register") => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  openAuthModal: () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const [user, setUser] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function refreshUser() {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  function openAuthModal(initialMode: "login" | "register" = "login") {
    setMode(initialMode);
    setError("");
    setModalOpen(true);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { username, password }
            : { username, displayName, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка авторизации");
        return;
      }
      setUser(data.user);
      setModalOpen(false);
      setPassword("");
    } catch {
      setError("Не удалось выполнить запрос");
    } finally {
      setSubmitting(false);
    }
  }

  const modalCardClass =
    theme === "cyber"
      ? "w-full max-w-md rounded-2xl border border-emerald-500/30 bg-slate-900 p-6 text-slate-100 shadow-2xl"
      : theme === "bento"
      ? "w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl"
      : "w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 text-stone-900 shadow-2xl";

  const inputClass =
    theme === "cyber"
      ? "w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
      : theme === "bento"
      ? "w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
      : "w-full rounded-xl border border-stone-200 bg-[#FBF9F7] px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-[#B94A3E] focus:bg-white focus:outline-none";

  const submitBtnClass =
    theme === "cyber"
      ? "w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
      : theme === "bento"
      ? "w-full rounded-2xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
      : "w-full rounded-full bg-[#B94A3E] py-2.5 text-sm font-medium text-white hover:bg-[#a23d32] disabled:opacity-50 cursor-pointer";

  return (
    <AuthContext.Provider
      value={{ user, loading, openAuthModal, logout, refreshUser }}
    >
      {children}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className={modalCardClass}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                    mode === "login"
                      ? theme === "cyber"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : theme === "bento"
                        ? "bg-indigo-600 text-white"
                        : "bg-[#B94A3E] text-white"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  Вход
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                    mode === "register"
                      ? theme === "cyber"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : theme === "bento"
                        ? "bg-indigo-600 text-white"
                        : "bg-[#B94A3E] text-white"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  Регистрация
                </button>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mb-4 text-xs opacity-70">
              {mode === "login"
                ? "Войдите, чтобы видеть историю ваших комнат и открывать их с любого устройства."
                : "Создайте аккаунт за 10 секунд — все ваши игры и вишлисты сохранятся."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium opacity-80">
                  Логин
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Например: alex"
                  className={inputClass}
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-medium opacity-80">
                    Ваше имя (будет видно в комнатах)
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Например: Саша"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium opacity-80">
                  Пароль
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 4 символа"
                  className={inputClass}
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={submitBtnClass}
              >
                {submitting
                  ? "Подождите..."
                  : mode === "login"
                  ? "Войти"
                  : "Создать аккаунт"}
              </button>
            </form>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
