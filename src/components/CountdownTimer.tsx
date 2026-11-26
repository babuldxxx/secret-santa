"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "./ThemeContext";
import { Clock } from "lucide-react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function calcTimeLeft(targetDate: string): TimeLeft {
  const target = new Date(`${targetDate}T18:00:00`).getTime();
  const diff = target - Date.now();
  if (Number.isNaN(target) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false,
  };
}

export function CountdownTimer({ exchangeDate }: { exchangeDate: string }) {
  const { theme } = useTheme();
  const [left, setLeft] = useState<TimeLeft>(() => calcTimeLeft(exchangeDate));

  useEffect(() => {
    setLeft(calcTimeLeft(exchangeDate));
    const timer = setInterval(() => {
      setLeft(calcTimeLeft(exchangeDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [exchangeDate]);

  if (left.passed) {
    return (
      <div
        className={`mt-4 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium ${
          theme === "cyber"
            ? "rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            : theme === "bento"
            ? "rounded-2xl bg-indigo-50 text-indigo-700"
            : "rounded-xl bg-[#B94A3E]/10 text-[#B94A3E]"
        }`}
      >
        <Clock className="h-3.5 w-3.5" />
        <span>День вручения подарков настал!</span>
      </div>
    );
  }

  const units = [
    { label: "дн", value: left.days },
    { label: "ч", value: left.hours },
    { label: "мин", value: left.minutes },
    { label: "сек", value: left.seconds },
  ];

  const boxClass =
    theme === "cyber"
      ? "min-w-[52px] rounded-xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-1.5 text-center"
      : theme === "bento"
      ? "min-w-[52px] rounded-2xl bg-slate-100 px-2.5 py-1.5 text-center"
      : "min-w-[52px] rounded-xl border border-stone-200 bg-[#FBF9F7] px-2.5 py-1.5 text-center";

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs opacity-65 mr-1">
        <Clock className="h-3.5 w-3.5" />
        <span>До вручения:</span>
      </span>
      {units.map((u) => (
        <div key={u.label} className={boxClass}>
          <div
            className={`text-sm font-bold tabular-nums ${
              theme === "cyber"
                ? "text-emerald-300"
                : theme === "bento"
                ? "text-indigo-600"
                : "text-[#B94A3E]"
            }`}
          >
            {String(u.value).padStart(2, "0")}
          </div>
          <div className="text-[10px] opacity-60">{u.label}</div>
        </div>
      ))}
    </div>
  );
}
