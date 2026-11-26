"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Lock,
  MessageSquareHeart,
  Shuffle,
  Rocket,
  KeyRound,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useTheme } from "@/components/ThemeContext";

export default function HomePage() {
  const router = useRouter();
  const { theme } = useTheme();

  const [title, setTitle] = useState("Web-лаборатория: Тайный Санта");
  const [budget, setBudget] = useState("1500 ₽");
  const [exchangeDate, setExchangeDate] = useState("2026-12-25");
  const [organizerName, setOrganizerName] = useState("");
  const [organizerRole, setOrganizerRole] = useState("");
  const [organizerWishlist, setOrganizerWishlist] = useState("");
  const [joinCode, setJoinCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          budget,
          exchangeDate,
          organizerName,
          organizerRole,
          organizerWishlist,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка создания комнаты");
        return;
      }
      localStorage.setItem(`santa-org-${data.roomId}`, data.organizerToken);
      if (data.participantToken) {
        localStorage.setItem(`santa-token-${data.roomId}`, data.participantToken);
      }
      const params = new URLSearchParams();
      params.set("org", data.organizerToken);
      if (data.participantToken) params.set("token", data.participantToken);
      router.push(`/room/${data.roomId}?${params.toString()}`);
    } catch {
      setError("Не удалось подключиться к серверу");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError("");
    setDemoLoading(true);
    try {
      const res = await fetch("/api/demo", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка демо");
        return;
      }
      localStorage.setItem(`santa-org-${data.roomId}`, data.organizerToken);
      localStorage.setItem(`santa-token-${data.roomId}`, data.participantToken);
      router.push(
        `/room/${data.roomId}?org=${data.organizerToken}&token=${data.participantToken}`
      );
    } catch {
      setError("Ошибка запуска демо");
    } finally {
      setDemoLoading(false);
    }
  }

  function handleJoinByCode(e: React.FormEvent) {
    e.preventDefault();
    const clean = joinCode.trim();
    if (!clean) return;
    router.push(`/room/${clean}`);
  }

  const cardClass =
    theme === "cyber"
      ? "rounded-2xl border border-emerald-500/25 bg-slate-900/75 p-6 backdrop-blur-xl shadow-2xl shadow-emerald-950/30"
      : theme === "bento"
      ? "rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
      : "rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm";

  const inputClass =
    theme === "cyber"
      ? "w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
      : theme === "bento"
      ? "w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
      : "w-full rounded-xl border border-stone-200 bg-[#FBF9F7] px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-[#B94A3E] focus:bg-white focus:outline-none";

  const primaryBtnClass =
    theme === "cyber"
      ? "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
      : theme === "bento"
      ? "inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
      : "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B94A3E] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#a23d32] disabled:opacity-50 cursor-pointer";

  const headingClass =
    theme === "cozy"
      ? "font-[var(--font-playfair)] text-4xl sm:text-5xl font-semibold tracking-tight text-stone-900 leading-[1.12]"
      : theme === "cyber"
      ? "text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]"
      : "text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]";

  const budgetPresets = ["1000 ₽", "1500 ₽", "2000 ₽", "3000 ₽"];

  return (
    <>
      <Navbar subtitle="Web-лаборатория" />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-12 text-center sm:text-left"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium border border-current/15 opacity-90">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {theme === "cyber"
                ? "LOCAL SQLITE • ZERO TRACKING • CRYPTO SHUFFLE"
                : "Без регистрации • Локальная SQLite • Анонимный чат"}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h1 className={headingClass}>
                {theme === "cyber" ? (
                  <>
                    Тайный Санта{" "}
                    <span className="text-emerald-400">для Web-лабы</span>
                  </>
                ) : theme === "bento" ? (
                  <>
                    Дарите подарки{" "}
                    <span className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">
                      без лишнего шума
                    </span>
                  </>
                ) : (
                  <>
                    Тёплый Тайный Санта{" "}
                    <span className="italic text-[#B94A3E]">для коллег</span>
                  </>
                )}
              </h1>

              <p
                className={`mt-4 max-w-xl text-base leading-relaxed ${
                  theme === "cyber" ? "text-slate-300" : "text-stone-600"
                }`}
              >
                Создайте комнату за 10 секунд, отправьте одну ссылку в рабочий
                чат и проведите честную жеребьёвку. Пары хранятся на сервере в
                SQLite — никто не подсмотрит в DevTools.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={demoLoading}
                  className={
                    theme === "cyber"
                      ? "inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                      : theme === "bento"
                      ? "inline-flex items-center gap-2 rounded-2xl bg-amber-400/20 border border-amber-400/40 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-400/30 cursor-pointer"
                      : "inline-flex items-center gap-2 rounded-full border border-[#2C4A3E]/30 bg-[#2C4A3E]/10 px-4 py-2.5 text-sm font-medium text-[#2C4A3E] hover:bg-[#2C4A3E]/15 cursor-pointer"
                  }
                >
                  <Rocket className="h-4 w-4" />
                  <span>
                    {demoLoading
                      ? "Создаю демо..."
                      : "Запустить демо (5 коллег)"}
                  </span>
                </button>

                <form onSubmit={handleJoinByCode} className="flex items-center gap-2">
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="Код комнаты..."
                      className={`${inputClass} w-40 pl-8 py-2`}
                    />
                  </div>
                  <button
                    type="submit"
                    className={`px-3 py-2 text-xs font-medium cursor-pointer ${
                      theme === "cyber"
                        ? "rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : theme === "bento"
                        ? "rounded-2xl bg-slate-900 text-white hover:bg-slate-800"
                        : "rounded-full border border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                    }`}
                  >
                    Войти
                  </button>
                </form>
              </div>
            </div>

            {/* Feature mini-grid */}
            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              {[
                {
                  icon: <Lock className="h-4 w-4" />,
                  title: "Серверная тайна",
                  desc: "Персональные токены. Даже в Network-вкладке чужие пары скрыты.",
                },
                {
                  icon: <Shuffle className="h-4 w-4" />,
                  title: "Честный цикл",
                  desc: "Каждый дарит и получает ровно 1 подарок, исключая совпадения с собой.",
                },
                {
                  icon: <MessageSquareHeart className="h-4 w-4" />,
                  title: "Анонимный чат",
                  desc: "Можно незаметно уточнить размер, цвет или любимый сорт кофе.",
                },
              ].map((item) => (
                <div key={item.title} className={`${cardClass} !p-4 flex items-start gap-3`}>
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      theme === "cyber"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : theme === "bento"
                        ? "bg-indigo-50 text-indigo-600"
                        : "bg-[#B94A3E]/10 text-[#B94A3E]"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{item.title}</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        theme === "cyber" ? "text-slate-400" : "text-stone-500"
                      }`}
                    >
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Create Room Form */}
        <section className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                className={`text-xl font-bold ${
                  theme === "cozy" ? "font-[var(--font-playfair)] text-2xl" : ""
                }`}
              >
                Создать новую комнату
              </h2>
              <p
                className={`text-xs mt-1 ${
                  theme === "cyber" ? "text-slate-400" : "text-stone-500"
                }`}
              >
                Заполните параметры игры — после создания вы получите ссылку для команды
              </p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-80">
                  Название события
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Например: Web-лаборатория 2027"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-80">
                  Бюджет подарка
                </label>
                <div className="mb-2 flex flex-wrap gap-2">
                  {budgetPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBudget(preset)}
                      className={`px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        budget === preset
                          ? theme === "cyber"
                            ? "rounded-lg bg-emerald-500 text-slate-950"
                            : theme === "bento"
                            ? "rounded-xl bg-indigo-600 text-white"
                            : "rounded-full bg-[#B94A3E] text-white"
                          : theme === "cyber"
                          ? "rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                          : theme === "bento"
                          ? "rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "rounded-full bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="Свой бюджет"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-80">
                  Дата вручения подарков
                </label>
                <input
                  type="date"
                  value={exchangeDate}
                  onChange={(e) => setExchangeDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-80">
                  Ваше имя (если вы тоже участвуете)
                </label>
                <input
                  type="text"
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="Например: Саша"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-80">
                  Роль / команда (необязательно)
                </label>
                <input
                  type="text"
                  value={organizerRole}
                  onChange={(e) => setOrganizerRole(e.target.value)}
                  placeholder="Frontend, Design, QA..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-80">
                  Ваш вишлист (подсказки для Санты)
                </label>
                <textarea
                  rows={2}
                  value={organizerWishlist}
                  onChange={(e) => setOrganizerWishlist(e.target.value)}
                  placeholder="Что бы хотелось получить (или оставьте пустым и заполните позже)"
                  className={inputClass}
                />
              </div>
            </div>

            {error && (
              <div className="md:col-span-2 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-sm text-red-500">
                {error}
              </div>
            )}

            <div className="md:col-span-2">
              <button type="submit" disabled={loading} className={primaryBtnClass}>
                <span>{loading ? "Создаём комнату..." : "Создать комнату"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
