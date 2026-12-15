// Lightweight Web Audio API sound effects (zero external assets, mobile & Capacitor safe)
import { state } from './state.js';

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!state || state.soundEnabled === false) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(ctx, freq, startOffset, duration, type = 'sine', peakGain = 0.12, endFreq = null) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playChorePop(checked = true) {
  const ctx = getCtx();
  if (!ctx) return;
  if (checked) {
    tone(ctx, 420, 0, 0.09, 'triangle', 0.14, 720);
    tone(ctx, 760, 0.05, 0.11, 'sine', 0.1, 980);
  } else {
    tone(ctx, 340, 0, 0.08, 'sine', 0.07, 220);
  }
}

export function playStickerPeel() {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, 520, 0, 0.08, 'triangle', 0.1, 880);
  tone(ctx, 880, 0.06, 0.12, 'sine', 0.11, 1180);
  tone(ctx, 1320, 0.11, 0.14, 'sine', 0.08);
}

export function playLevelUp() {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(ctx, n, i * 0.085, 0.22, 'triangle', 0.13));
}

export function playBossHit() {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, 170, 0, 0.14, 'sawtooth', 0.13, 62);
  tone(ctx, 540, 0.04, 0.1, 'triangle', 0.1, 820);
}

export function playBossVictory() {
  const ctx = getCtx();
  if (!ctx) return;
  const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5];
  fanfare.forEach((n, i) => tone(ctx, n, i * 0.09, 0.28, 'triangle', 0.14));
}

export function playUiClick() {
  const ctx = getCtx();
  if (!ctx) return;
  tone(ctx, 480, 0, 0.045, 'sine', 0.05, 360);
}
