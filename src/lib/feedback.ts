import type { ThemeId } from "./types";

export type FeedbackKind = "tap" | "switch" | "success";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const saved = localStorage.getItem("santa-sound");
  return saved === null ? true : saved === "1";
}

export function setSoundEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem("santa-sound", enabled ? "1" : "0");
}

function playCyberSound(ctx: AudioContext, kind: FeedbackKind) {
  const now = ctx.currentTime;

  if (kind === "success") {
    // Short retro 8-bit arpeggio
    const freqs = [440, 554.37, 659.25, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.025, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.085);
    });
    return;
  }

  // Short CRT static crackle + bit blip
  const bufferSize = Math.floor(ctx.sampleRate * 0.024);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = kind === "switch" ? 2600 : 1800;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.04, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(kind === "switch" ? 920 : 640, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);
  oscGain.gain.setValueAtTime(0.025, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

function playCozySound(ctx: AudioContext, kind: FeedbackKind) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";

  if (kind === "success") {
    [392, 523.25, 659.25].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + idx * 0.07);
      g.gain.setValueAtTime(0.035, now + idx * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.22);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + idx * 0.07);
      o.stop(now + idx * 0.07 + 0.24);
    });
    return;
  }

  osc.frequency.setValueAtTime(kind === "switch" ? 310 : 230, now);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

function playBentoSound(ctx: AudioContext, kind: FeedbackKind) {
  const now = ctx.currentTime;

  if (kind === "success") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.03, now + idx * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.14);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + idx * 0.045);
      o.stop(now + idx * 0.045 + 0.15);
    });
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(kind === "switch" ? 560 : 460, now);
  osc.frequency.exponentialRampToValueAtTime(
    kind === "switch" ? 840 : 680,
    now + 0.035
  );
  gain.gain.setValueAtTime(0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

export function triggerFeedback(theme: ThemeId, kind: FeedbackKind = "tap") {
  if (typeof window === "undefined") return;

  // Tactile vibration for mobile devices
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      if (theme === "cyber") {
        navigator.vibrate(kind === "success" ? [15, 25, 15, 25, 20] : [10, 18, 8]);
      } else if (theme === "bento") {
        navigator.vibrate(kind === "success" ? [14, 20, 18] : 14);
      } else {
        navigator.vibrate(kind === "success" ? [12, 30, 12] : 9);
      }
    } catch {
      // ignore unsupported environments
    }
  }

  if (!isSoundEnabled()) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (theme === "cyber") playCyberSound(ctx, kind);
    else if (theme === "bento") playBentoSound(ctx, kind);
    else playCozySound(ctx, kind);
  } catch {
    // ignore audio errors
  }
}
