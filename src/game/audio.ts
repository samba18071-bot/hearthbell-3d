import { BEAT } from './constants.ts';

/**
 * 100% Procedural Web Audio synthesizer for Hearthbell.
 * Generates FM handbells, deep cathedral carillons, sleigh-bell jingles,
 * a warm winter wind bed, and a progressive music-box harmony layer.
 */
export class HearthAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private paused = false;
  private stepIdx = 0;
  private villageProgress = 0;
  private noiseBuffer: AudioBuffer | null = null;

  // Bright D-major / Lydian winter carol scale frequencies (Hz)
  private readonly scaleNotes = [
    587.33, // D5
    659.25, // E5
    739.99, // F#5
    880.0,  // A5
    987.77, // B5
    1174.66, // D6
    1318.51, // E6
    1479.98, // F#6
  ];

  // Classic festive bell-peal arpeggio motif
  private readonly lullabyNotes = [
    293.66, 440.0, 369.99, 440.0,
    329.63, 440.0, 392.0, 440.0,
    293.66, 493.88, 440.0, 369.99,
    293.66, 369.99, 440.0, 587.33,
  ];

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      const target = mute || this.paused ? 0 : 0.72;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (this.masterGain && this.ctx) {
      const target = this.muted ? 0 : paused ? 0.14 : 0.72;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  public resetMusicSequence(): void {
    this.stepIdx = 0;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setVillageProgress(progress: number): void {
    this.villageProgress = Math.max(0, Math.min(1, progress));
    if (this.padGain && this.ctx) {
      // Pad warmth blossoms as more hearths ignite
      this.padGain.gain.setTargetAtTime(0.03 + this.villageProgress * 0.055, this.ctx.currentTime, 0.35);
    }
    if (this.windGain && this.ctx) {
      // Winter wind softens into calm twilight serenity
      this.windGain.gain.setTargetAtTime(0.048 - this.villageProgress * 0.025, this.ctx.currentTime, 0.5);
    }
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.paused ? 0.14 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.initAmbientBed();
      this.unlocked = true;
    } catch {
      // Web Audio unsupported — silently fall back
    }
  }

  private initAmbientBed(): void {
    if (!this.ctx || !this.masterGain) return;
    // Soft winter breeze via looped filtered noise
    const bufLen = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.0;
    }
    this.noiseBuffer = buffer;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.9;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.042;
    noise.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    noise.start();

    // Gentle warm twilight drone (D3 + A3)
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.028;
    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 460;
    this.padGain.connect(padFilter);
    padFilter.connect(this.masterGain);

    for (const freq of [146.83, 220.0]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(this.padGain);
      osc.start();
    }
  }

  /** Triggered by the engine's unified beat clock so audio & visual pulse never drift apart. */
  public triggerBeatTick(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.paused) return;
    const note = this.lullabyNotes[this.stepIdx % this.lullabyNotes.length]!;
    this.stepIdx++;
    this.playMusicBoxTick(note, 0.025 + this.villageProgress * 0.045);
    if (this.villageProgress > 0.45 && this.stepIdx % 2 === 0) {
      this.playMusicBoxTick(note * 2, 0.015 + this.villageProgress * 0.02);
    }
  }

  /** Crisp snow-crunch footstep or delicate ice-skate scrape synced to Pip's stride. */
  public playFootstep(onIce: boolean): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted || this.paused) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const offset = Math.random() * 1.8;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(onIce ? 2100 + Math.random() * 500 : 720 + Math.random() * 240, now);
    filter.Q.setValueAtTime(onIce ? 3.2 : 1.1, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(onIce ? 0.045 : 0.06, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (onIce ? 0.14 : 0.095));

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, offset, 0.18);
  }

  /** Soft muffled snow thump when landing from a jump or glide. */
  public playLand(impactSpeed: number): void {
    if (!this.ctx || !this.masterGain || this.muted || this.paused) return;
    const now = this.ctx.currentTime;
    const amt = Math.min(1, Math.max(0.2, impactSpeed / 14));
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.12);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09 * amt, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /** Delicate brass clocktower tick for the final 10 seconds before midnight. */
  public playClockTick(isAccent: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted || this.paused) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isAccent ? 1040 : 820, now);
    osc.frequency.exponentialRampToValueAtTime(isAccent ? 480 : 380, now + 0.045);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isAccent ? 0.09 : 0.06, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Warm per-character talk blip during dialogue reveals. */
  public playTalkBlip(speaker: string): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const base: Record<string, number> = {
      narrator: 587.33,
      pip: 698.46,
      bram: 293.66,
      maren: 440.0,
      nora: 523.25,
    };
    const freq = (base[speaker] ?? 493.88) * (0.96 + Math.random() * 0.08);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = speaker === 'bram' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Soft harp-like chime when a storybook dialogue card advances. */
  public playDialogueChime(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(739.99, now);
    osc.frequency.exponentialRampToValueAtTime(880.0, now + 0.08);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  /** Keeps type compatibility check quiet if unused. */
  public getBeatIntervalSec(): number {
    return 60 / BEAT.bpm;
  }

  private playMusicBoxTick(freq: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.76);
  }

  public playBellRing(combo: number, onBeat: boolean): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const baseFreq = this.scaleNotes[combo % this.scaleNotes.length]!;

    // Handbell harmonic partials
    const partials: Array<[number, number, number]> = [
      [1.0, 0.24, 1.35],
      [2.0, 0.14, 0.9],
      [2.76, 0.08, 0.65],
      [4.07, 0.04, 0.4],
    ];
    const boost = onBeat ? 1.25 : 0.95;

    for (const [ratio, amp, dur] of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp * boost, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    if (onBeat) {
      // Shimmering fifth interval reward on rhythm hit
      const fifth = this.ctx.createOscillator();
      const fg = this.ctx.createGain();
      fifth.type = 'triangle';
      fifth.frequency.setValueAtTime(baseFreq * 1.5, now + 0.02);
      fg.gain.setValueAtTime(0.0001, now + 0.02);
      fg.gain.linearRampToValueAtTime(0.085, now + 0.035);
      fg.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      fifth.connect(fg);
      fg.connect(this.masterGain);
      fifth.start(now + 0.02);
      fifth.stop(now + 1.0);
    }
  }

  public playHearthIgnite(combo: number): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const chordRoot = this.scaleNotes[Math.min(combo, this.scaleNotes.length - 1)]! * 0.5;
    const ratios = [1, 1.25, 1.5, 2];
    ratios.forEach((r, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(chordRoot * r, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14 - i * 0.015, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  public playGreatBellToll(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Deep majestic church bell (D4 fundamental with authentic brass overtones)
    const fundamental = 293.66;
    const partials: Array<[number, number, number]> = [
      [0.5, 0.22, 3.6],
      [1.0, 0.28, 3.2],
      [1.2, 0.14, 2.5],
      [1.5, 0.15, 2.2],
      [2.0, 0.14, 1.9],
      [2.4, 0.08, 1.4],
      [3.0, 0.06, 1.1],
    ];
    for (const [ratio, amp, dur] of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * ratio, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    }
  }

  public playOrnamentSparkle(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [1174.66, 1479.98, 1760.0, 2349.32];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.04;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playSleighDash(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Quick sleigh-bell burst
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.032;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + i * 320 + Math.random() * 200, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  public playJump(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.13);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playSquallDispel(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51, 1567.98].forEach((f, idx) => {
      const t = now + idx * 0.03;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playFrostNudge(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.24);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playVictoryFanfare(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    this.playGreatBellToll();
    const now = this.ctx.currentTime;
    // Joyous festive peal phrase
    const melody = [587.33, 739.99, 880.0, 987.77, 1174.66, 987.77, 1174.66, 1479.98];
    const times = [0.0, 0.22, 0.44, 0.66, 0.9, 1.18, 1.4, 1.66];
    melody.forEach((f, idx) => {
      const t = now + times[idx]!;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }
}
