import type { ChapterTheme, SimEvent } from './types';

// Gentle romantic pentatonic/major-7th music-box progressions per chapter
const THEME_CHORDS: Record<ChapterTheme, number[]> = {
  autumn: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23],
  winter: [293.66, 369.99, 440.0, 554.37, 440.0, 369.99, 246.94, 329.63, 392.0, 493.88, 392.0, 329.63],
  sea: [261.63, 329.63, 392.0, 523.25, 587.33, 523.25, 220.0, 261.63, 329.63, 392.0, 440.0, 392.0],
  waltz: [293.66, 440.0, 523.25, 587.33, 523.25, 440.0, 329.63, 440.0, 523.25, 659.25, 587.33, 523.25],
};

export class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private currentTheme: ChapterTheme = 'autumn';

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    } else {
      this.ensureContext();
      this.startMusic(this.currentTheme);
    }
    return this.muted;
  }

  public unlock(): void {
    this.ensureContext();
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startMusic(theme: ChapterTheme): void {
    this.currentTheme = theme;
    if (this.muted) return;
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const notes = THEME_CHORDS[this.currentTheme];
      const freq = notes[this.stepIdx % notes.length];
      this.stepIdx += 1;
      this.playMusicNote(freq, 0.042, 0.52);
    }, 460);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicNote(freq: number, gainPeak: number, duration: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12; // ±6% natural pitch variation
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd * jitter), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playEvent(ev: SimEvent): void {
    if (this.muted) return;
    switch (ev.type) {
      case 'jump':
        this.playTone(280, 520, 0.14, 'sine', 0.11);
        break;
      case 'double_jump':
        this.playTone(420, 760, 0.16, 'triangle', 0.12);
        break;
      case 'dash':
        this.playTone(620, 240, 0.18, 'sawtooth', 0.08);
        this.playTone(880, 1180, 0.12, 'sine', 0.08);
        break;
      case 'land':
        this.playTone(150, 82, 0.07, 'triangle', 0.08);
        break;
      case 'bounce':
        this.playTone(240, 680, 0.22, 'sine', 0.14);
        break;
      case 'spark':
        this.playTone(660, 990, 0.12, 'sine', 0.1);
        break;
      case 'heart':
        this.playTone(523.25, 783.99, 0.24, 'triangle', 0.14);
        break;
      case 'dash_crystal':
        this.playTone(587.33, 1174.66, 0.2, 'sine', 0.12);
        break;
      case 'stomp':
        this.playTone(320, 140, 0.14, 'square', 0.09);
        this.playTone(520, 780, 0.12, 'sine', 0.09);
        break;
      case 'hurt':
        this.playTone(210, 92, 0.24, 'sawtooth', 0.12);
        break;
      case 'telegraph':
        this.playTone(390, 510, 0.11, 'sine', 0.05);
        break;
      case 'checkpoint':
        this.playTone(440, 659.25, 0.24, 'triangle', 0.13);
        window.setTimeout(() => this.playTone(659.25, 880, 0.28, 'triangle', 0.12), 110);
        break;
      case 'polaroid':
        this.playTone(523.25, 659.25, 0.18, 'triangle', 0.14);
        window.setTimeout(() => this.playTone(659.25, 783.99, 0.22, 'triangle', 0.13), 100);
        window.setTimeout(() => this.playTone(783.99, 1046.5, 0.34, 'sine', 0.13), 200);
        break;
      case 'npc_dialogue':
        this.playTone(480, 600, 0.12, 'sine', 0.09);
        break;
      case 'switch_hit':
        this.playTone(620, 940, 0.18, 'triangle', 0.13);
        break;
      case 'gate_open':
        this.playTone(340, 680, 0.28, 'triangle', 0.13);
        window.setTimeout(() => this.playTone(520, 780, 0.24, 'sine', 0.11), 120);
        break;
      case 'gate_break':
        this.playTone(190, 75, 0.22, 'sawtooth', 0.12);
        this.playTone(440, 660, 0.14, 'triangle', 0.1);
        break;
      case 'boss_start':
        this.playTone(330, 440, 0.2, 'triangle', 0.12);
        break;
      case 'wall_jump':
        this.playTone(340, 560, 0.11, 'triangle', 0.11);
        break;
      case 'wind_gust':
        this.playTone(170, 290, 0.45, 'sine', 0.06);
        break;
      case 'boss_defeat':
      case 'chapter_clear':
        this.playVictoryChord();
        break;
      case 'defeat':
        this.playTone(311.13, 196, 0.38, 'triangle', 0.12);
        break;
    }
  }

  public playVictoryChord(): void {
    if (this.muted) return;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      window.setTimeout(() => this.playTone(n, n * 1.01, 0.45, 'triangle', 0.12), i * 110);
    });
  }

  public dispose(): void {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
