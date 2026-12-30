// Proposal soundtrack: romantic twilight felt-piano arpeggio with warm ambient pad & harp glissando in D major.

let audioCtx: AudioContext | null = null;
let melodyTimer: number | null = null;
let noteTimers: number[] = [];
let isPlayingState = false;
let stepIndex = 0;

function clearScheduledAudio(): void {
  if (melodyTimer !== null) {
    window.clearTimeout(melodyTimer);
    melodyTimer = null;
  }
  noteTimers.forEach((id) => window.clearTimeout(id));
  noteTimers = [];
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

interface ProposalBar {
  pad: number[];
  notes: Array<{ freq: number; ms: number; dur: number; gain?: number }>;
  lengthMs: number;
}

const PROPOSAL_BARS: ProposalBar[] = [
  // Dmaj7 — gentle dawn longing
  {
    pad: [146.83, 220.0, 277.18],
    lengthMs: 3200,
    notes: [
      { freq: 293.66, ms: 0, dur: 1.8, gain: 0.048 },
      { freq: 369.99, ms: 420, dur: 1.6, gain: 0.044 },
      { freq: 440.0, ms: 840, dur: 1.9, gain: 0.05 },
      { freq: 554.37, ms: 1260, dur: 2.2, gain: 0.056 },
      { freq: 440.0, ms: 1850, dur: 1.6, gain: 0.042 },
      { freq: 587.33, ms: 2350, dur: 2.1, gain: 0.052 },
    ],
  },
  // A/C# — soft yearning resolution
  {
    pad: [138.59, 220.0, 277.18],
    lengthMs: 3200,
    notes: [
      { freq: 554.37, ms: 0, dur: 2.0, gain: 0.054 },
      { freq: 440.0, ms: 460, dur: 1.5, gain: 0.042 },
      { freq: 329.63, ms: 900, dur: 1.6, gain: 0.042 },
      { freq: 493.88, ms: 1380, dur: 1.8, gain: 0.048 },
      { freq: 440.0, ms: 2050, dur: 2.1, gain: 0.05 },
      { freq: 369.99, ms: 2620, dur: 1.6, gain: 0.04 },
    ],
  },
  // Bm7 — tender emotional heart
  {
    pad: [123.47, 185.0, 293.66],
    lengthMs: 3200,
    notes: [
      { freq: 293.66, ms: 0, dur: 1.7, gain: 0.046 },
      { freq: 369.99, ms: 420, dur: 1.6, gain: 0.044 },
      { freq: 493.88, ms: 860, dur: 1.9, gain: 0.052 },
      { freq: 587.33, ms: 1360, dur: 2.3, gain: 0.056 },
      { freq: 659.25, ms: 1980, dur: 1.9, gain: 0.054 },
      { freq: 554.37, ms: 2560, dur: 1.8, gain: 0.048 },
    ],
  },
  // Gmaj7 — luminous hope under lanterns
  {
    pad: [196.0, 246.94, 369.99],
    lengthMs: 3200,
    notes: [
      { freq: 493.88, ms: 0, dur: 2.0, gain: 0.052 },
      { freq: 392.0, ms: 460, dur: 1.6, gain: 0.042 },
      { freq: 587.33, ms: 920, dur: 2.1, gain: 0.054 },
      { freq: 739.99, ms: 1460, dur: 2.5, gain: 0.052 },
      { freq: 659.25, ms: 2150, dur: 1.9, gain: 0.046 },
      { freq: 587.33, ms: 2680, dur: 1.7, gain: 0.042 },
    ],
  },
  // Em7 — quiet breath
  {
    pad: [164.81, 246.94, 293.66],
    lengthMs: 3000,
    notes: [
      { freq: 329.63, ms: 0, dur: 1.8, gain: 0.046 },
      { freq: 392.0, ms: 440, dur: 1.6, gain: 0.044 },
      { freq: 493.88, ms: 880, dur: 1.8, gain: 0.05 },
      { freq: 587.33, ms: 1400, dur: 2.0, gain: 0.05 },
      { freq: 493.88, ms: 2150, dur: 1.9, gain: 0.044 },
    ],
  },
  // A7sus4 -> A7 — warm golden resolve back into D
  {
    pad: [110.0, 220.0, 329.63],
    lengthMs: 3400,
    notes: [
      { freq: 392.0, ms: 0, dur: 1.7, gain: 0.046 },
      { freq: 440.0, ms: 440, dur: 1.6, gain: 0.046 },
      { freq: 587.33, ms: 900, dur: 1.9, gain: 0.052 },
      { freq: 554.37, ms: 1750, dur: 2.4, gain: 0.054 },
      { freq: 440.0, ms: 2480, dur: 2.2, gain: 0.042 },
    ],
  },
];

function playFeltPianoTone(freq: number, duration: number, gainLevel = 0.05) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const oscMain = ctx.createOscillator();
  const oscSoft = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscMain.type = 'triangle';
  oscMain.frequency.setValueAtTime(freq, now);
  oscSoft.type = 'sine';
  oscSoft.frequency.setValueAtTime(freq * 1.0022, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 4.2, 2400), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.6, 520), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.045);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscMain.connect(filter);
  oscSoft.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  oscMain.start(now);
  oscSoft.start(now);
  oscMain.stop(now + duration + 0.12);
  oscSoft.stop(now + duration + 0.12);
}

function playWarmPad(freqs: number[], durationSec: number) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(640, now);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.028, now + 0.9);
  master.gain.setValueAtTime(0.024, now + durationSec * 0.65);
  master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.6);

  filter.connect(master);
  master.connect(ctx.destination);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f * (idx === 1 ? 0.9985 : 1.0012), now);
    osc.connect(filter);
    osc.start(now);
    osc.stop(now + durationSec + 0.7);
  });
}

function scheduleNextStep() {
  if (!isPlayingState) return;
  const bar = PROPOSAL_BARS[stepIndex % PROPOSAL_BARS.length];
  playWarmPad(bar.pad, bar.lengthMs / 1000);
  noteTimers = bar.notes.map((n) =>
    window.setTimeout(() => {
      if (isPlayingState) {
        playFeltPianoTone(n.freq, n.dur, n.gain ?? 0.048);
      }
    }, n.ms)
  );
  stepIndex += 1;
  melodyTimer = window.setTimeout(scheduleNextStep, bar.lengthMs);
}

export function startMusic(): void {
  if (isPlayingState) return;
  ensureContext();
  isPlayingState = true;
  stepIndex = 0;
  scheduleNextStep();
}

export function stopMusic(): void {
  isPlayingState = false;
  clearScheduledAudio();
}

export function isMusicPlaying(): boolean {
  return isPlayingState;
}

export function playChime(): void {
  const harp = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99];
  harp.forEach((freq, idx) => {
    window.setTimeout(() => {
      playFeltPianoTone(freq, 1.35, 0.036 - idx * 0.002);
    }, idx * 72);
  });
}