"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
  History,
  Users,
  Wallet,
  Calendar,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useTheme } from "@/components/ThemeContext";
import { useAuth } from "@/components/AuthContext";
import { triggerFeedback } from "@/lib/feedback";
import type { RoomHistoryItem } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const { theme } = useTheme();
  const { user, openAuthModal } = useAuth();

  const [title, setTitle] = useState("Новогодний обмен подарками");
  const [budgetAmount, setBudgetAmount] = useState("1500");
  const [exchangeDate, setExchangeDate] = useState("2026-12-25");
  const [organizerName, setOrganizerName] = useState("");
  const [organizerWishlist, setOrganizerWishlist] = useState("");
  const [joinInput, setJoinInput] = useState("");

  const [historyRooms, setHistoryRooms] = useState<RoomHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && !organizerName) {
      setOrganizerName(user.displayName);
    }
  }, [user, organizerName]);

  const loadHistory = useCallback(async () => {
    if (!user) {
      try {
        const raw = localStorage.getItem("santa-local-history");
        if (raw) {
          setHistoryRooms(JSON.parse(raw));
        } else {
          setHistoryRooms([]);
        }
      } catch {
        setHistoryRooms([]);
      }
      return;
    }

    setLoadingHistory(true);
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const data = await res.json();
        setHistoryRooms(data.rooms || []);
      }
    } finally {
      setLoadingHistory(false);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cleanAmount = budgetAmount.replace(/₽/g, "").trim() || "1500";
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          budget: `${cleanAmount} ₽`,
          exchangeDate,
          organizerName,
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
        setError(data.error || "Ошибка запуска демо");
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
    const raw = joinInput.trim();
    if (!raw) return;

    // Support pasting either a full room URL or just the room code
    const match = raw.match(/\/room\/([^/?#]+)/i);
    if (match && match[1]) {
      try {
        const parsed = new URL(raw);
        router.push(`${parsed.pathname}${parsed.search}`);
        return;
      } catch {
        router.push(`/room/${match[1]}`);
        return;
      }
    }
    router.push(`/room/${raw}`);
  }

  const cardClass =
    theme === "cyber"
      ? "rounded-2xl border border-emerald-500/25 bg-slate-900/75 p-6 backdrop-blur-xl shadow-2xl shadow-emerald-950/30 cyber-card"
      : theme === "bento"
      ? "rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm bento-card"
      : "rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm cozy-card";

  const inputClass =
    theme === "cyber"
      ? "w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-400 focus:outline-none transition-colors"
      : theme === "bento"
      ? "w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all"
      : "w-full rounded-xl border border-stone-200 bg-[#FBF9F7] px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-[#B94A3E] focus:bg-white focus:outline-none transition-all";

  const primaryBtnClass =
    theme === "cyber"
      ? "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer cyber-btn"
      : theme === "bento"
      ? "inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-50 cursor-pointer bento-btn"
      : "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B94A3E] via-[#C85A53] to-[#B94A3E] px-5 py-3 text-sm font-medium text-white shadow-sm disabled:opacity-50 cursor-pointer cozy-btn";

  const headingClass =
    theme === "cozy"
      ? "font-[var(--font-playfair)] text-4xl sm:text-5xl font-semibold tracking-tight text-stone-900 leading-[1.12]"
      : theme === "cyber"
      ? "text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]"
      : "text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]";

  const budgetPresets = ["1000", "1500", "2000", "3000"];

  return (
    <>
      <Navbar subtitle="Обмен подарками для команды и друзей" />

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center sm:text-left"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-current/15 px-3.5 py-1 text-xs font-medium opacity-90">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Быстрый старт • Вишлисты • Анонимный чат</span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h1 className={headingClass}>
                {theme === "cyber" ? (
                  <>
                    Тайный Санта{" "}
                    <span className="text-emerald-400">без лишних хлопот</span>
                  </>
                ) : theme === "bento" ? (
                  <>
                    Дарите подарки{" "}
                    <span className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">
                      легко и красиво
                    </span>
                  </>
                ) : (
                  <>
                    Уютный Тайный Санта{" "}
                    <span className="italic text-[#B94A3E]">для близких</span>
                  </>
                )}
              </h1>

              <p
                className={`mt-4 max-w-xl text-base leading-relaxed ${
                  theme === "cyber" ? "text-slate-300" : "text-stone-600"
                }`}
              >
                Создайте комнату за 10 секунд, отправьте ссылку в общий чат и
                проведите честную жеребьёвку. Каждый увидит только своего
                получателя и сможет анонимно уточнить детали подарка.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <button
                  type="button"
                  onClick={() => {
                    triggerFeedback(theme, "tap");
                    handleDemo();
                  }}
                  disabled={demoLoading}
                  className={
                    theme === "cyber"
                      ? "inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer cyber-btn"
                      : theme === "bento"
                      ? "inline-flex items-center gap-2 rounded-2xl bg-amber-400/20 border border-amber-400/40 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-400/30 cursor-pointer bento-btn"
                      : "inline-flex items-center gap-2 rounded-full border border-[#2C4A3E]/30 bg-[#2C4A3E]/10 px-4 py-2.5 text-sm font-medium text-[#2C4A3E] hover:bg-[#2C4A3E]/15 cursor-pointer cozy-btn"
                  }
                >
                  <Rocket className="h-4 w-4" />
                  <span>
                    {demoLoading ? "Создаю демо..." : "Попробовать демо"}
                  </span>
                </button>

                <form
                  onSubmit={handleJoinByCode}
                  className="flex items-center gap-2"
                >
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      value={joinInput}
                      onChange={(e) => setJoinInput(e.target.value)}
                      placeholder="Код или ссылка комнаты..."
                      className={`${inputClass} w-52 pl-8 py-2`}
                    />
                  </div>
                  <button
                    type="submit"
                    className={`px-3.5 py-2 text-xs font-medium cursor-pointer ${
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
                  title: "Настоящая тайна",
                  desc: "Никто не узнает, кто кому дарит подарок — даже организатор.",
                },
                {
                  icon: <Shuffle className="h-4 w-4" />,
                  title: "Честная жеребьёвка",
                  desc: "Каждый дарит и получает ровно 1 подарок, без совпадений с собой.",
                },
                {
                  icon: <MessageSquareHeart className="h-4 w-4" />,
                  title: "Анонимный чат",
                  desc: "Уточните размер, любимый вкус или цвет, не раскрывая себя.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className={`${cardClass} !p-4 flex items-start gap-3`}
                >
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

        {/* Room History */}
        <section className={cardClass}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 opacity-75" />
              <h2
                className={`text-lg font-bold ${
                  theme === "cozy" ? "font-[var(--font-playfair)] text-xl" : ""
                }`}
              >
                Мои комнаты
              </h2>
            </div>

            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="text-xs font-medium underline underline-offset-4 opacity-75 hover:opacity-100 cursor-pointer"
              >
                Войти в аккаунт, чтобы сохранять историю на всех устройствах
              </button>
            )}
          </div>

          {loadingHistory ? (
            <div className="py-4 text-xs opacity-60">Загружаем историю...</div>
          ) : historyRooms.length === 0 ? (
            <div
              className={`rounded-xl p-4 text-xs ${
                theme === "cyber"
                  ? "bg-slate-950/50 text-slate-400"
                  : "bg-stone-100/70 text-stone-600"
              }`}
            >
              У вас пока нет открытых или созданных комнат. Создайте новую ниже
              или присоединитесь по приглашению!
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {historyRooms.map((item) => {
                const qs = new URLSearchParams();
                if (item.organizerToken) qs.set("org", item.organizerToken);
                if (item.participantToken)
                  qs.set("token", item.participantToken);
                const href = `/room/${item.id}${
                  qs.toString() ? `?${qs.toString()}` : ""
                }`;

                return (
                  <Link
                    key={item.id}
                    href={href}
                    className={`group flex flex-col justify-between rounded-xl p-4 transition ${
                      theme === "cyber"
                        ? "border border-slate-800 bg-slate-950/60 hover:border-emerald-500/40"
                        : theme === "bento"
                        ? "border border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-white"
                        : "border border-stone-200 bg-[#FBF9F7] hover:border-[#B94A3E]/40"
                    }`}
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 text-[11px] font-medium ${
                            item.status === "drawn"
                              ? theme === "cyber"
                                ? "rounded-md bg-emerald-500/20 text-emerald-300"
                                : "rounded-full bg-emerald-100 text-emerald-800"
                              : theme === "cyber"
                              ? "rounded-md bg-amber-500/20 text-amber-300"
                              : "rounded-full bg-amber-100 text-amber-800"
                          }`}
                        >
                          {item.status === "drawn"
                            ? "Жеребьёвка проведена"
                            : "Набор участников"}
                        </span>
                        <span className="text-[11px] opacity-60">
                          {item.role === "both"
                            ? "Организатор и участник"
                            : item.role === "organizer"
                            ? "Организатор"
                            : "Участник"}
                        </span>
                      </div>

                      <div className="font-semibold group-hover:underline">
                        {item.title}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs opacity-70">
                      <span className="inline-flex items-center gap-1">
                        <Wallet className="h-3.5 w-3.5" />
                        {item.budget}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.exchangeDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {item.participantCount}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Create Room Form */}
        <section className={cardClass}>
          <div className="mb-5">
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
              Задайте параметры игры — после создания получите ссылку для
              приглашения
            </p>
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
                  placeholder="Например: Новогодний обмен подарками"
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
                      onClick={() => {
                        triggerFeedback(theme, "tap");
                        setBudgetAmount(preset);
                      }}
                      className={`px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        budgetAmount === preset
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
                      {preset} ₽
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={budgetAmount}
                    onChange={(e) =>
                      setBudgetAmount(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="1500"
                    className={`${inputClass} pr-9`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold opacity-60">
                    ₽
                  </span>
                </div>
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
                  Ваш вишлист (подсказки для Санты)
                </label>
                <textarea
                  rows={4}
                  value={organizerWishlist}
                  onChange={(e) => setOrganizerWishlist(e.target.value)}
                  placeholder="Что бы хотелось получить (можно заполнить позже)"
                  className={inputClass}
                />
              </div>
            </div>

            {error && (
              <div className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-500">
                {error}
              </div>
            )}

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className={primaryBtnClass}
              >
                <span>
                  {loading ? "Создаём комнату..." : "Создать комнату"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
