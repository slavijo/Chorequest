// Rich Web Audio API sound effects (zero external assets, mobile & Capacitor safe)
import { state } from './state.js';

let audioCtx = null;
let noiseBuffer = null;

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

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  if (typeof ctx.createBuffer !== 'function') return null;
  const length = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return noiseBuffer;
}

function tone(ctx, freq, startOffset, duration, type = 'sine', peakGain = 0.12, endFreq = null, attack = 0.012) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.025);
}

function noiseBurst(ctx, startOffset, duration, filterFreq = 1800, filterType = 'bandpass', peakGain = 0.06, endFreq = null) {
  const buf = getNoiseBuffer(ctx);
  if (!buf || typeof ctx.createBufferSource !== 'function') return;
  const now = ctx.currentTime + startOffset;
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = typeof ctx.createBiquadFilter === 'function' ? ctx.createBiquadFilter() : null;
  const gain = ctx.createGain();

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  if (filter) {
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration);
    }
    src.connect(filter);
    filter.connect(gain);
  } else {
    src.connect(gain);
  }

  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.02);
}

export function playChorePop(checked = true) {
  const ctx = getCtx();
  if (!ctx) return;
  if (checked) {
    // Tactile bubble pop + warm fifth sparkle
    noiseBurst(ctx, 0, 0.035, 2200, 'bandpass', 0.04, 3400);
    tone(ctx, 360, 0, 0.08, 'triangle', 0.13, 680, 0.008);
    tone(ctx, 540, 0.035, 0.11, 'sine', 0.11, 880, 0.01);
    tone(ctx, 1080, 0.07, 0.14, 'sine', 0.07, 1320, 0.01);
  } else {
    // Soft descending marimba tap
    tone(ctx, 380, 0, 0.07, 'triangle', 0.08, 250, 0.008);
    tone(ctx, 250, 0.04, 0.08, 'sine', 0.06, 180, 0.008);
  }
}

export function playStickerPeel() {
  const ctx = getCtx();
  if (!ctx) return;
  // Crisp paper peel rustle + 3-note shimmer reveal
  noiseBurst(ctx, 0, 0.11, 1400, 'highpass', 0.055, 4200);
  tone(ctx, 587.33, 0.03, 0.12, 'triangle', 0.1, 783.99, 0.01);
  tone(ctx, 880, 0.09, 0.15, 'sine', 0.1, 1174.66, 0.01);
  tone(ctx, 1318.51, 0.15, 0.22, 'sine', 0.08, null, 0.015);
  tone(ctx, 1760, 0.19, 0.24, 'sine', 0.045, null, 0.015);
}

export function playLevelUp() {
  const ctx = getCtx();
  if (!ctx) return;
  // Warm ascending major-9th arpeggio + octave shimmer chord
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((n, i) => {
    const t = i * 0.08;
    const dur = i === notes.length - 1 ? 0.42 : 0.22;
    tone(ctx, n, t, dur, 'triangle', 0.12, null, 0.012);
    tone(ctx, n * 2, t + 0.015, dur * 0.85, 'sine', 0.045, null, 0.015);
  });
  // Warm root support on final note
  tone(ctx, 261.63, 0.32, 0.45, 'sine', 0.08, null, 0.02);
}

export function playBossHit() {
  const ctx = getCtx();
  if (!ctx) return;
  // Heavy impact thud + crunch burst + crisp critical chime
  tone(ctx, 145, 0, 0.16, 'sine', 0.18, 48, 0.005);
  tone(ctx, 210, 0, 0.13, 'sawtooth', 0.1, 68, 0.006);
  noiseBurst(ctx, 0.005, 0.12, 950, 'bandpass', 0.09, 280);
  tone(ctx, 587.33, 0.045, 0.12, 'triangle', 0.09, 880, 0.008);
}

export function playBossVictory() {
  const ctx = getCtx();
  if (!ctx) return;
  // Triumphant brass-like fanfare + sustained victory chord
  const melody = [
    { f: 523.25, t: 0.0, d: 0.14 },
    { f: 659.25, t: 0.09, d: 0.14 },
    { f: 783.99, t: 0.18, d: 0.14 },
    { f: 1046.5, t: 0.28, d: 0.22 },
    { f: 783.99, t: 0.44, d: 0.15 },
    { f: 1046.5, t: 0.56, d: 0.52 },
  ];
  melody.forEach(({ f, t, d }) => {
    tone(ctx, f, t, d, 'triangle', 0.13, null, 0.012);
    tone(ctx, f * 1.5, t + 0.01, d * 0.8, 'sine', 0.04, null, 0.015);
  });
  // Final chord harmony (C5 + E5 + G5 + C6)
  tone(ctx, 523.25, 0.56, 0.52, 'sine', 0.08, null, 0.02);
  tone(ctx, 659.25, 0.56, 0.52, 'sine', 0.07, null, 0.02);
  tone(ctx, 783.99, 0.56, 0.52, 'sine', 0.07, null, 0.02);
  noiseBurst(ctx, 0.56, 0.18, 3200, 'highpass', 0.035, 5500);
}

export function playUiClick() {
  const ctx = getCtx();
  if (!ctx) return;
  // Subtle paper/wood tap
  noiseBurst(ctx, 0, 0.025, 2400, 'bandpass', 0.025, 1600);
  tone(ctx, 520, 0, 0.045, 'sine', 0.045, 360, 0.005);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const unlockAudio = () => {
    if (!state || state.soundEnabled === false) return;
    const ctx = getCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    document.removeEventListener('pointerdown', unlockAudio);
    document.removeEventListener('keydown', unlockAudio);
  };
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
  document.addEventListener('keydown', unlockAudio, { passive: true });
}
