"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { QRCodeSVG } from "qrcode.react";
import {
  Copy,
  Check,
  Gift,
  Users,
  Calendar,
  Wallet,
  Shuffle,
  Send,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  Heart,
  Ban,
  Trash2,
  Hash,
  QrCode,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useTheme } from "@/components/ThemeContext";
import { useAuth } from "@/components/AuthContext";
import { CountdownTimer } from "@/components/CountdownTimer";
import { triggerFeedback } from "@/lib/feedback";
import type {
  AnonymousMessage,
  MyParticipantView,
  RoomHistoryItem,
  RoomPublic,
} from "@/lib/types";

export default function RoomPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const roomId = params.id;

  const [room, setRoom] = useState<RoomPublic | null>(null);
  const [me, setMe] = useState<MyParticipantView | null>(null);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [token, setToken] = useState<string>("");
  const [orgToken, setOrgToken] = useState<string>("");
  const [tokensReady, setTokensReady] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  // Join form
  const [joinName, setJoinName] = useState("");
  const [joinRole, setJoinRole] = useState("");
  const [joinWishlist, setJoinWishlist] = useState("");
  const [joinAnti, setJoinAnti] = useState("");
  const [joining, setJoining] = useState(false);

  // Wishlist edit
  const [editWishlist, setEditWishlist] = useState("");
  const [editAnti, setEditAnti] = useState("");
  const [editRole, setEditRole] = useState("");
  const [savingWish, setSavingWish] = useState(false);
  const [savedWish, setSavedWish] = useState(false);

  // Draw & reveal
  const [drawing, setDrawing] = useState(false);
  const [revealing, setRevealing] = useState(false);

  // Anonymous chat
  const [chatBox, setChatBox] = useState<"to-recipient" | "from-santa">(
    "to-recipient"
  );
  const [messages, setMessages] = useState<AnonymousMessage[]>([]);
  const [msgText, setMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  useEffect(() => {
    if (user && !joinName) {
      setJoinName(user.displayName);
    }
  }, [user, joinName]);

  useEffect(() => {
    const urlToken = searchParams.get("token");
    const urlOrg = searchParams.get("org");

    const storedToken =
      urlToken || localStorage.getItem(`santa-token-${roomId}`) || "";
    const storedOrg =
      urlOrg || localStorage.getItem(`santa-org-${roomId}`) || "";

    if (urlToken) localStorage.setItem(`santa-token-${roomId}`, urlToken);
    if (urlOrg) localStorage.setItem(`santa-org-${roomId}`, urlOrg);

    setToken(storedToken);
    setOrgToken(storedOrg);
    setTokensReady(true);
  }, [roomId, searchParams]);

  const saveLocalHistory = useCallback(
    (
      r: RoomPublic,
      hasOrg: boolean,
      pToken: string,
      oToken: string
    ) => {
      try {
        const raw = localStorage.getItem("santa-local-history");
        const list: RoomHistoryItem[] = raw ? JSON.parse(raw) : [];
        const filtered = list.filter((item) => item.id !== r.id);
        const role =
          hasOrg && pToken ? "both" : hasOrg ? "organizer" : "participant";
        const entry: RoomHistoryItem = {
          id: r.id,
          title: r.title,
          budget: r.budget,
          exchangeDate: r.exchangeDate,
          status: r.status,
          participantCount: r.participantCount,
          role,
          organizerToken: oToken || undefined,
          participantToken: pToken || undefined,
          createdAt: r.createdAt,
        };
        localStorage.setItem(
          "santa-local-history",
          JSON.stringify([entry, ...filtered].slice(0, 15))
        );
      } catch {
        // ignore storage quota
      }
    },
    []
  );

  const fetchRoom = useCallback(async () => {
    if (!tokensReady) return;
    try {
      const qs = new URLSearchParams();
      if (token) qs.set("token", token);
      if (orgToken) qs.set("org", orgToken);

      const res = await fetch(`/api/rooms/${roomId}?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Комната не найдена");
        return;
      }
      setRoom(data.room);
      setMe(data.me);
      setIsOrganizer(Boolean(data.isOrganizer));
      if (data.organizerToken) {
        setOrgToken(data.organizerToken);
        localStorage.setItem(`santa-org-${roomId}`, data.organizerToken);
      }
      if (data.me?.secretToken && !token) {
        setToken(data.me.secretToken);
        localStorage.setItem(`santa-token-${roomId}`, data.me.secretToken);
      }
      if (data.me) {
        setEditWishlist(data.me.wishlist);
        setEditAnti(data.me.antiWishlist);
        setEditRole(data.me.roleOrTeam);
      }
      if (data.me || data.isOrganizer) {
        saveLocalHistory(
          data.room,
          Boolean(data.isOrganizer),
          data.me?.secretToken || token,
          data.organizerToken || orgToken
        );
      }
    } catch {
      setError("Ошибка сети");
    } finally {
      setLoading(false);
    }
  }, [roomId, token, orgToken, tokensReady, saveLocalHistory]);

  useEffect(() => {
    fetchRoom();
  }, [fetchRoom]);

  const fetchMessages = useCallback(async () => {
    const activeToken = token || me?.secretToken;
    if (!activeToken || !room || room.status !== "drawn") return;
    try {
      const res = await fetch(
        `/api/rooms/${roomId}/messages?token=${encodeURIComponent(
          activeToken
        )}&box=${chatBox}`
      );
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch {
      // ignore polling error
    }
  }, [roomId, token, me, room, chatBox]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setJoining(true);
    setError("");
    try {
      const res = await fetch(`/api/rooms/${roomId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: joinName,
          roleOrTeam: joinRole,
          wishlist: joinWishlist,
          antiWishlist: joinAnti,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось войти");
        return;
      }
      localStorage.setItem(`santa-token-${roomId}`, data.secretToken);
      setToken(data.secretToken);
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.set("token", data.secretToken);
      router.replace(`/room/${roomId}?${nextParams.toString()}`);
    } finally {
      setJoining(false);
    }
  }

  async function handleRemoveParticipant(participantId: string) {
    const res = await fetch(`/api/rooms/${roomId}/participants`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId, organizerToken: orgToken }),
    });
    if (res.ok) {
      await fetchRoom();
    }
  }

  async function handleSaveWishlist(e: React.FormEvent) {
    e.preventDefault();
    const activeToken = token || me?.secretToken;
    if (!activeToken) return;
    setSavingWish(true);
    setSavedWish(false);
    try {
      const res = await fetch(`/api/rooms/${roomId}/wishlist`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: activeToken,
          wishlist: editWishlist,
          antiWishlist: editAnti,
          roleOrTeam: editRole,
        }),
      });
      if (res.ok) {
        setSavedWish(true);
        await fetchRoom();
        setTimeout(() => setSavedWish(false), 2000);
      }
    } finally {
      setSavingWish(false);
    }
  }

  async function handleDraw() {
    setDrawing(true);
    setError("");
    try {
      const res = await fetch(`/api/rooms/${roomId}/draw`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizerToken: orgToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось провести жеребьёвку");
        return;
      }
      triggerFeedback(theme, "success");
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      await fetchRoom();
    } finally {
      setDrawing(false);
    }
  }

  async function handleReveal() {
    const activeToken = token || me?.secretToken;
    if (!activeToken) return;
    setRevealing(true);
    triggerFeedback(theme, "success");
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.55 } });
    await fetch(`/api/rooms/${roomId}/reveal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: activeToken }),
    });
    await fetchRoom();
    setRevealing(false);
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const activeToken = token || me?.secretToken;
    if (!msgText.trim() || !activeToken) return;
    setSendingMsg(true);
    try {
      const res = await fetch(`/api/rooms/${roomId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: activeToken,
          box: chatBox,
          text: msgText,
        }),
      });
      if (res.ok) {
        setMsgText("");
        await fetchMessages();
      }
    } finally {
      setSendingMsg(false);
    }
  }

  function copyInviteLink() {
    const inviteUrl = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  }

  function copyRoomCode() {
    navigator.clipboard.writeText(roomId);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  const cardClass =
    theme === "cyber"
      ? "rounded-2xl border border-emerald-500/25 bg-slate-900/75 p-5 backdrop-blur-xl cyber-card"
      : theme === "bento"
      ? "rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm bento-card"
      : "rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm cozy-card";

  const inputClass =
    theme === "cyber"
      ? "w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-400 focus:outline-none transition-colors"
      : theme === "bento"
      ? "w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all"
      : "w-full rounded-xl border border-stone-200 bg-[#FBF9F7] px-3.5 py-2 text-sm text-stone-900 placeholder-stone-400 focus:border-[#B94A3E] focus:bg-white focus:outline-none transition-all";

  const primaryBtnClass =
    theme === "cyber"
      ? "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer cyber-btn"
      : theme === "bento"
      ? "inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer bento-btn"
      : "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B94A3E] via-[#C85A53] to-[#B94A3E] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 cursor-pointer cozy-btn";

  if (loading) {
    return (
      <>
        <Navbar subtitle={`Комната ${roomId}`} />
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm opacity-60">
          Загрузка комнаты...
        </div>
      </>
    );
  }

  if (!room) {
    return (
      <>
        <Navbar />
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <div className={cardClass}>
            <h1 className="text-xl font-bold">Комната не найдена</h1>
            <p className="mt-2 text-sm opacity-70">{error}</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar subtitle={`Код: ${room.id}`} />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* Room Summary Header */}
        <section className={cardClass}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium ${
                    room.status === "drawn"
                      ? theme === "cyber"
                        ? "rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "rounded-full bg-emerald-100 text-emerald-800"
                      : theme === "cyber"
                      ? "rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "rounded-full bg-amber-100 text-amber-800"
                  }`}
                >
                  {room.status === "drawn"
                    ? "Жеребьёвка проведена"
                    : "Идёт набор участников"}
                </span>
                <span className="text-xs opacity-60">Код: {room.id}</span>
              </div>

              <h1
                className={`text-2xl sm:text-3xl font-bold ${
                  theme === "cozy" ? "font-[var(--font-playfair)]" : ""
                }`}
              >
                {room.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs sm:text-sm opacity-80">
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="h-4 w-4" />
                  Бюджет: <strong>{room.budget}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Вручение: <strong>{room.exchangeDate}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  Участников: <strong>{room.participantCount}</strong>
                </span>
              </div>

              <CountdownTimer exchangeDate={room.exchangeDate} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerFeedback(theme, "tap");
                  setQrOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium cursor-pointer transition ${
                  theme === "cyber"
                    ? "rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 cyber-btn"
                    : theme === "bento"
                    ? "rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 bento-btn"
                    : "rounded-full border border-stone-300 bg-[#FBF9F7] text-stone-800 hover:bg-stone-100 cozy-btn"
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>QR-код</span>
              </button>
              <button
                type="button"
                onClick={copyRoomCode}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium cursor-pointer transition ${
                  theme === "cyber"
                    ? "rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    : theme === "bento"
                    ? "rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    : "rounded-full border border-stone-300 bg-[#FBF9F7] text-stone-800 hover:bg-stone-100"
                }`}
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Код скопирован</span>
                  </>
                ) : (
                  <>
                    <Hash className="h-3.5 w-3.5" />
                    <span>Код: {room.id}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={copyInviteLink}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer transition ${
                  theme === "cyber"
                    ? "rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                    : theme === "bento"
                    ? "rounded-2xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    : "rounded-full border border-[#B94A3E]/30 bg-[#B94A3E]/10 text-[#B94A3E] hover:bg-[#B94A3E]/15"
                }`}
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Ссылка скопирована</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Скопировать приглашение</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-500">
              {error}
            </div>
          )}
        </section>

        {/* Organizer Controls */}
        {isOrganizer && (
          <section
            className={`${cardClass} ${
              theme === "cyber"
                ? "border-cyan-500/30"
                : theme === "bento"
                ? "border-indigo-200 bg-indigo-50/40"
                : "border-[#2C4A3E]/25 bg-[#2C4A3E]/[0.03]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                <div>
                  <h2 className="text-sm font-bold">Панель организатора</h2>
                  <p className="text-xs opacity-75 mt-0.5">
                    {room.status === "open"
                      ? "Когда все участники зайдут по приглашению, запустите жеребьёвку."
                      : "Жеребьёвка завершена! Каждый участник видит только своего получателя."}
                  </p>
                </div>
              </div>

              {room.status === "open" && (
                <div className="flex flex-col items-end gap-1.5">
                  <button
                    type="button"
                    onClick={handleDraw}
                    disabled={drawing || room.participantCount < 2}
                    className={primaryBtnClass}
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>
                      {drawing
                        ? "Перемешиваем..."
                        : `Провести жеребьёвку (${room.participantCount})`}
                    </span>
                  </button>
                  {room.participantCount < 2 && (
                    <span className="text-[11px] opacity-70">
                      Нужно минимум 2 участника — отправьте приглашение выше
                    </span>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left column: Join OR Reveal + Wishlist + Chat */}
          <div className="space-y-6 lg:col-span-7">
            {/* Join form if not registered yet */}
            {!me && room.status === "open" && (
              <section className={cardClass}>
                <h2
                  className={`text-lg font-bold mb-1 ${
                    theme === "cozy" ? "font-[var(--font-playfair)] text-xl" : ""
                  }`}
                >
                  Присоединиться к игре
                </h2>
                <p className="text-xs opacity-70 mb-4">
                  Введите имя и пожелания к подарку — браузер запомнит ваш вход.
                </p>

                <form onSubmit={handleJoin} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder="Ваше имя *"
                    className={inputClass}
                  />
                  <textarea
                    rows={2}
                    value={joinWishlist}
                    onChange={(e) => setJoinWishlist(e.target.value)}
                    placeholder="Вишлист: что вам нравится, какие подарки порадуют?"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={joinAnti}
                    onChange={(e) => setJoinAnti(e.target.value)}
                    placeholder="Анти-вишлист: что точно не дарить (аллергии и т.д.)"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    disabled={joining}
                    className={`${primaryBtnClass} w-full`}
                  >
                    {joining ? "Входим..." : "Участвовать в Тайном Санте"}
                  </button>
                </form>
              </section>
            )}

            {!me && room.status === "drawn" && (
              <section className={cardClass}>
                <h2 className="text-base font-bold">Жеребьёвка уже прошла</h2>
                <p className="mt-1 text-sm opacity-75">
                  Если вы участвуете в этой комнате, откройте её с того же
                  браузера или войдите в свой аккаунт.
                </p>
              </section>
            )}

            {/* Reveal Card */}
            {me && room.status === "drawn" && me.assignedTo && (
              <section className={cardClass}>
                <AnimatePresence mode="wait">
                  {!me.hasRevealed ? (
                    <motion.div
                      key="sealed"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="py-8 text-center"
                    >
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 2.4 }}
                        className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${
                          theme === "cyber"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/40"
                            : theme === "bento"
                            ? "bg-indigo-100 text-indigo-600"
                            : "bg-[#B94A3E]/15 text-[#B94A3E]"
                        }`}
                      >
                        <Gift className="h-8 w-8" />
                      </motion.div>
                      <h2
                        className={`text-xl font-bold ${
                          theme === "cozy"
                            ? "font-[var(--font-playfair)] text-2xl"
                            : ""
                        }`}
                      >
                        Ваш получатель уже выбран!
                      </h2>
                      <p className="mx-auto mt-2 max-w-sm text-xs opacity-70">
                        Убедитесь, что никто не подглядывает в экран, и откройте
                        карточку.
                      </p>
                      <button
                        type="button"
                        onClick={handleReveal}
                        disabled={revealing}
                        className={`${primaryBtnClass} mt-5`}
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {revealing
                            ? "Открываем..."
                            : "Раскрыть, кому я дарю подарок"}
                        </span>
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="revealed"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-wider opacity-60">
                          Вы — Тайный Санта для:
                        </span>
                        <span className="text-xs opacity-60">
                          Бюджет: {room.budget}
                        </span>
                      </div>

                      <div
                        className={`rounded-2xl p-4 ${
                          theme === "cyber"
                            ? "bg-emerald-500/10 border border-emerald-500/30"
                            : theme === "bento"
                            ? "bg-gradient-to-br from-indigo-50 to-pink-50 border border-indigo-100"
                            : "bg-[#FBF9F7] border border-stone-200"
                        }`}
                      >
                        <div className="text-2xl font-bold">
                          {me.assignedTo.name}
                        </div>
                        {me.assignedTo.roleOrTeam && (
                          <div className="mt-0.5 text-xs opacity-70">
                            {me.assignedTo.roleOrTeam}
                          </div>
                        )}

                        <div className="mt-4 space-y-2.5 text-sm">
                          <div className="flex items-start gap-2">
                            <Heart className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                            <div>
                              <span className="font-semibold">Вишлист: </span>
                              <span className="opacity-85">
                                {me.assignedTo.wishlist ||
                                  "Пока не заполнен — можно спросить в анонимном чате ниже!"}
                              </span>
                            </div>
                          </div>

                          {me.assignedTo.antiWishlist && (
                            <div className="flex items-start gap-2">
                              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                              <div>
                                <span className="font-semibold">
                                  Точно не дарить:{" "}
                                </span>
                                <span className="opacity-85">
                                  {me.assignedTo.antiWishlist}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )}

            {/* Anonymous Chat */}
            {me && room.status === "drawn" && (
              <section className={cardClass}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    <h2 className="text-sm font-bold">Анонимный чат</h2>
                  </div>

                  <div className="flex gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setChatBox("to-recipient")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                        chatBox === "to-recipient"
                          ? theme === "cyber"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : theme === "bento"
                            ? "bg-indigo-600 text-white"
                            : "bg-[#B94A3E] text-white"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    >
                      Моему получателю
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatBox("from-santa")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                        chatBox === "from-santa"
                          ? theme === "cyber"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : theme === "bento"
                            ? "bg-indigo-600 text-white"
                            : "bg-[#B94A3E] text-white"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    >
                      От моего Санты
                    </button>
                  </div>
                </div>

                <div
                  className={`mb-3 max-h-52 space-y-2 overflow-y-auto rounded-xl p-3 text-xs ${
                    theme === "cyber"
                      ? "bg-slate-950/70 border border-slate-800"
                      : "bg-stone-100/70"
                  }`}
                >
                  {messages.length === 0 ? (
                    <div className="py-4 text-center opacity-60">
                      {chatBox === "to-recipient"
                        ? "Задайте анонимный вопрос получателю (например, размер или вкус)"
                        : "Здесь появятся сообщения от вашего Тайного Санты"}
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMine =
                        (chatBox === "to-recipient" &&
                          m.senderRole === "santa") ||
                        (chatBox === "from-santa" &&
                          m.senderRole === "recipient");
                      return (
                        <div
                          key={m.id}
                          className={`flex ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[80%] rounded-xl px-3 py-2 ${
                              isMine
                                ? theme === "cyber"
                                  ? "bg-emerald-500/20 text-emerald-200"
                                  : theme === "bento"
                                  ? "bg-indigo-600 text-white"
                                  : "bg-[#B94A3E] text-white"
                                : theme === "cyber"
                                ? "bg-slate-800 text-slate-200"
                                : "bg-white text-stone-800 shadow-xs"
                            }`}
                          >
                            <div className="mb-0.5 text-[10px] opacity-70">
                              {m.senderRole === "santa"
                                ? "Тайный Санта"
                                : "Получатель"}
                            </div>
                            <div>{m.text}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Написать анонимно..."
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !msgText.trim()}
                    className={primaryBtnClass}
                    aria-label="Отправить"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </section>
            )}

            {/* My Wishlist Editor */}
            {me && (
              <section className={cardClass}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold">
                    Ваш профиль и вишлист ({me.name})
                  </h2>
                  {savedWish && (
                    <span className="text-xs text-emerald-500 font-medium">
                      Сохранено!
                    </span>
                  )}
                </div>
                <form onSubmit={handleSaveWishlist} className="space-y-3">
                  <textarea
                    rows={2}
                    value={editWishlist}
                    onChange={(e) => setEditWishlist(e.target.value)}
                    placeholder="Что вам хотелось бы получить..."
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={editAnti}
                    onChange={(e) => setEditAnti(e.target.value)}
                    placeholder="Что точно не дарить..."
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    disabled={savingWish}
                    className={primaryBtnClass}
                  >
                    {savingWish ? "Сохраняю..." : "Обновить вишлист"}
                  </button>
                </form>
              </section>
            )}
          </div>

          {/* Right column: Participants */}
          <div className="lg:col-span-5">
            <section className={cardClass}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>Участники ({room.participantCount})</span>
                </h2>
              </div>

              {room.participants.length === 0 ? (
                <p className="text-xs opacity-60">
                  Пока никого нет. Отправьте приглашение участникам!
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {room.participants.map((p) => (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm ${
                        theme === "cyber"
                          ? "bg-slate-950/60 border border-slate-800"
                          : "bg-stone-50 border border-stone-200/60"
                      }`}
                    >
                      <div>
                        <div className="font-medium">
                          {p.name}
                          {me?.id === p.id && (
                            <span className="ml-2 text-xs opacity-60">(вы)</span>
                          )}
                        </div>
                        {p.roleOrTeam && (
                          <div className="text-xs opacity-60">
                            {p.roleOrTeam}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px]">
                        {p.hasWishlist && (
                          <span
                            className={`px-2 py-0.5 rounded-full ${
                              theme === "cyber"
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            Вишлист
                          </span>
                        )}
                        {room.status === "drawn" && p.hasRevealed && (
                          <span
                            className={`px-2 py-0.5 rounded-full ${
                              theme === "cyber"
                                ? "bg-cyan-500/15 text-cyan-300"
                                : "bg-indigo-100 text-indigo-700"
                            }`}
                          >
                            Открыл(а)
                          </span>
                        )}
                        {isOrganizer &&
                          room.status === "open" &&
                          me?.id !== p.id && (
                            <button
                              type="button"
                              onClick={() => handleRemoveParticipant(p.id)}
                              className="ml-1 rounded-md p-1 opacity-50 hover:text-rose-500 hover:opacity-100 cursor-pointer"
                              title="Удалить участника"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>

      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setQrOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className={`${cardClass} w-full max-w-sm text-center`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold">QR-код для входа</h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                className="rounded-lg p-1 opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto inline-flex rounded-2xl bg-white p-4 shadow-sm">
              <QRCodeSVG
                value={
                  typeof window !== "undefined"
                    ? `${window.location.origin}/room/${roomId}`
                    : roomId
                }
                size={200}
                level="M"
              />
            </div>

            <p className="mt-3 text-xs opacity-75">
              Наведите камеру телефона, чтобы сразу открыть комнату{" "}
              <strong>{room.title}</strong>
            </p>
            <div className="mt-2 text-xs font-mono opacity-60">
              Код: {roomId}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
