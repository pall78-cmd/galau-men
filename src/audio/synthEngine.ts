import { SONG_METADATA } from '../data/songData';

// D Major Chorus chord progression (Hz)
const CHORUS_CHORDS: number[][] = [
  [146.83, 220.0, 293.66, 369.99], // D major
  [110.0, 164.81, 220.0, 277.18],  // A major
  [123.47, 185.0, 246.94, 293.66], // Bm
  [98.0, 146.83, 196.0, 246.94],   // G major
];

const CHORUS_BASS_ROOTS: number[] = [73.42, 55.0, 61.74, 49.0];

export class SynthBackingEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private step = 0;
  private isRunning = false;
  private isMuted = false;
  private intensity = 0.9;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.28;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 0.4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isRunning) return;
    this.isRunning = true;

    const stepMs = (60 / SONG_METADATA.bpm / 2) * 1000;
    this.triggerStep();
    this.timerId = window.setInterval(() => {
      this.triggerStep();
    }, stepMs);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.28,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public updateIntensity(intensity: number): void {
    this.intensity = intensity;
  }

  private triggerStep(): void {
    if (!this.ctx || !this.masterGain || this.isMuted) {
      this.step = (this.step + 1) % 32;
      return;
    }

    const now = this.ctx.currentTime;
    const eighthInBar = this.step % 8;
    const barIndex = Math.floor(this.step / 8) % 4;
    const chord = CHORUS_CHORDS[barIndex];
    const bassFreq = CHORUS_BASS_ROOTS[barIndex];

    if (eighthInBar === 0) {
      this.playPadChord(chord, now, 1.9);
    }

    const bassAccent = eighthInBar % 2 === 0 ? 1.0 : 0.74;
    this.playBassPulse(
      bassFreq,
      now,
      0.22,
      0.16 * bassAccent * (0.7 + this.intensity * 0.35)
    );

    if (eighthInBar === 0 || eighthInBar === 4) {
      this.playKick(now, 0.32 * (0.65 + this.intensity * 0.35));
    }

    if (eighthInBar === 2 || eighthInBar === 6) {
      this.playSnare(now, 0.14 * this.intensity);
    }

    if (eighthInBar % 2 === 1) {
      const arpNote = chord[(eighthInBar + barIndex) % chord.length] * 2;
      this.playBellSparkle(arpNote, now, 0.045 * this.intensity);
    }

    this.step = (this.step + 1) % 32;
  }

  private playPadChord(freqs: number[], startTime: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900 + this.intensity * 900, startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(0.09, startTime + 0.16);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(env);
    env.connect(this.masterGain);

    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }

  private playBassPulse(
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420 + this.intensity * 300, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playKick(startTime: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.12);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + 0.2);
  }

  private playSnare(startTime: number, volume: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(startTime);
    noise.stop(startTime + 0.16);
  }

  private playBellSparkle(freq: number, startTime: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + 0.38);
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
