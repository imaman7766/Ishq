import { MUSIC_PRESETS, MusicPresetId } from "../data/templates";

class GentleMusicBox {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;

  start(presetId: MusicPresetId = "music-box"): void {
    this.stop();
    if (typeof window === "undefined" || presetId === "none") return;
    const preset =
      MUSIC_PRESETS.find((p) => p.id === presetId) ?? MUSIC_PRESETS[1];
    if (!preset.notes.length) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    this.step = 0;
    this.playNote(preset.notes);
    this.timer = window.setInterval(() => {
      this.playNote(preset.notes);
    }, preset.intervalMs);
  }

  private playNote(notes: number[]): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const freq = notes[this.step % notes.length];
    this.step += 1;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const musicBox = new GentleMusicBox();