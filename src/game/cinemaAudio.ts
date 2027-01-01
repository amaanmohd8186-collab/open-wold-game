/**
 * Procedural Web Audio Cinema Score Engine for GTA 6-style trailer montages & mission cutscenes.
 * Synthesizes warm low brass/synth swells, deep sub-bass title-card booms, and smooth fade-outs
 * with zero external audio files or 404 risk.
 */
class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeOscs: OscillatorNode[] = [];
  private muted = false;

  public setMuted(m: boolean): void {
    this.muted = m;
    if (m) this.stopAll(0.15);
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.28;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Plays a warm cinematic minor-9th synth/brass pad swell over `durationSec`. */
  public playScoreSwell(durationSec = 4.2, isTrailer = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.stopAll(0.2);

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isTrailer ? 320 : 260, now);
    filter.frequency.exponentialRampToValueAtTime(isTrailer ? 1480 : 960, now + durationSec * 0.55);
    filter.frequency.exponentialRampToValueAtTime(340, now + durationSec);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(isTrailer ? 0.58 : 0.42, now + Math.min(1.1, durationSec * 0.32));
    env.gain.setValueAtTime(isTrailer ? 0.52 : 0.36, now + durationSec * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    filter.connect(env);
    env.connect(this.masterGain);
    this.activeNodes.push(filter, env);

    // Rich cinematic D-minor chord (low D1 sub + D2 + A2 + F3 + E3 shimmer)
    const freqs = isTrailer ? [36.71, 73.42, 110.0, 174.61, 164.81] : [55.0, 110.0, 164.81, 130.81];
    freqs.forEach((hz, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : idx % 2 === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(hz, now);
      osc.detune.setValueAtTime((idx - 2) * 5.5, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + durationSec + 0.08);
      this.activeOscs.push(osc);
    });
  }

  /** Deep Vice/Hollywood sub-bass impact hit for title-card reveals and hard cut drops. */
  public playTitleBoom(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.85);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.85, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.6);
    this.activeOscs.push(osc);
    this.activeNodes.push(g);
  }

  /** Crisp subtle camera-cut whoosh transition cue. */
  public playCutWhoosh(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + 0.2);
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public stopAll(fadeSec = 0.28): void {
    if (!this.ctx || !this.masterGain) {
      this.activeOscs = [];
      this.activeNodes = [];
      return;
    }
    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      const oldOscs = this.activeOscs;
      window.setTimeout(() => {
        for (const o of oldOscs) {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        }
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.setValueAtTime(0.28, this.ctx.currentTime);
        }
      }, fadeSec * 1000 + 40);
    } catch {
      // ignore closed audio context
    }
    this.activeOscs = [];
    this.activeNodes = [];
  }
}

export const cinemaAudio = new CinemaAudioEngine();
