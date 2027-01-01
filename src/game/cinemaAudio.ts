/**
 * Procedural Web Audio Cinema Score Engine for Indian open-world intros, trailer montages & mission cutscenes.
 * Synthesizes warm Sa-Pa tanpura drones, deep sub-bass pulses, subtle tuned tabla rhythms,
 * brass/synth swells, title-card booms, and smooth fade-outs with zero external audio files.
 */
class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeOscs: OscillatorNode[] = [];
  private introLoopTimer: number | null = null;
  private introActive = false;
  private introStep = 0;
  private muted = false;

  public setMuted(m: boolean): void {
    this.muted = m;
    if (m) {
      this.stopIntroSynth();
      this.stopAll(0.15);
    }
  }

  public isMuted(): boolean {
    return this.muted;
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

  /** Plays an original desi cinematic intro groove: warm Sa-Pa drone, deep sub-bass, subtle tabla rhythm & gentle raga plucks. */
  public startIntroSynth(): void {
    if (this.muted || this.introActive || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.introActive = true;
    this.introStep = 0;

    // Hindustani dusk mood (D minor / Bhairav-inspired tonic D = 73.42 Hz, fifth A = 110 Hz)
    const bassRoots = [73.42, 73.42, 58.27, 65.41];
    const ragaPlucks: number[][] = [
      [293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66, 220.0],
      [293.66, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 293.66],
      [233.08, 293.66, 349.23, 440.0, 392.0, 349.23, 293.66, 261.63],
      [261.63, 329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66],
    ];
    // Subtle 8-beat Kaherwa-style tabla accents
    const tablaPattern: Array<'dha' | 'ge' | 'tin' | 'na' | null> = [
      'dha', null, 'ge', 'na', 'tin', null, 'na', 'ge',
    ];

    const triggerTabla = (c: AudioContext, dest: AudioNode, stroke: 'dha' | 'ge' | 'tin' | 'na', t: number) => {
      if (stroke === 'dha' || stroke === 'ge') {
        // Warm pitch-bending bayan (low left drum) thump
        const bOsc = c.createOscillator();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(stroke === 'dha' ? 112 : 98, t);
        bOsc.frequency.exponentialRampToValueAtTime(62, t + 0.14);
        bOsc.frequency.exponentialRampToValueAtTime(76, t + 0.24);
        const bEnv = c.createGain();
        bEnv.gain.setValueAtTime(0.0001, t);
        bEnv.gain.linearRampToValueAtTime(stroke === 'dha' ? 0.28 : 0.18, t + 0.012);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        bOsc.connect(bEnv);
        bEnv.connect(dest);
        bOsc.start(t);
        bOsc.stop(t + 0.32);
      }
      if (stroke === 'dha' || stroke === 'tin' || stroke === 'na') {
        // Crisp resonant dayan (right drum) harmonic ping
        const dOsc = c.createOscillator();
        dOsc.type = 'triangle';
        const base = stroke === 'na' ? 330 : 293.66;
        dOsc.frequency.setValueAtTime(base * 1.03, t);
        dOsc.frequency.exponentialRampToValueAtTime(base, t + 0.045);
        const dFilt = c.createBiquadFilter();
        dFilt.type = 'bandpass';
        dFilt.frequency.setValueAtTime(base * 1.4, t);
        dFilt.Q.value = 3.2;
        const dEnv = c.createGain();
        dEnv.gain.setValueAtTime(0.0001, t);
        dEnv.gain.linearRampToValueAtTime(stroke === 'tin' ? 0.14 : 0.11, t + 0.006);
        dEnv.gain.exponentialRampToValueAtTime(0.0001, t + (stroke === 'tin' ? 0.24 : 0.13));
        dOsc.connect(dFilt);
        dFilt.connect(dEnv);
        dEnv.connect(dest);
        dOsc.start(t);
        dOsc.stop(t + 0.26);
      }
    };

    const triggerBar = () => {
      if (!this.introActive || this.muted) {
        this.stopIntroSynth();
        return;
      }
      const c = this.ctx;
      const mg = this.masterGain;
      if (!c || !mg || c.state === 'closed') return;

      const idx = this.introStep % 4;
      this.introStep += 1;
      const now = c.currentTime;
      const barDur = 3.2;

      // Warm tanpura-style Sa-Pa-Sa drone pad
      const droneFilter = c.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(380, now);
      droneFilter.frequency.linearRampToValueAtTime(860, now + barDur * 0.5);
      droneFilter.frequency.linearRampToValueAtTime(360, now + barDur);

      const droneGain = c.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.linearRampToValueAtTime(0.22, now + 0.5);
      droneGain.gain.setValueAtTime(0.18, now + barDur - 0.5);
      droneGain.gain.exponentialRampToValueAtTime(0.0001, now + barDur);

      droneFilter.connect(droneGain);
      droneGain.connect(mg);
      const rootHz = bassRoots[idx];
      [rootHz, rootHz * 1.5, rootHz * 2.0].forEach((hz, k) => {
        const osc = c.createOscillator();
        osc.type = k === 0 ? 'sine' : k === 1 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(hz, now);
        osc.detune.setValueAtTime((k - 1) * 3.8, now);
        osc.connect(droneFilter);
        osc.start(now);
        osc.stop(now + barDur + 0.08);
        this.activeOscs.push(osc);
      });

      // 8-step Kaherwa tabla groove + soft cinematic raga pluck accents
      const stepDur = barDur / 8;
      for (let s = 0; s < 8; s++) {
        const t = now + s * stepDur;
        const stroke = tablaPattern[s];
        if (stroke) triggerTabla(c, mg, stroke, t);

        if (s === 0 || s === 4) {
          const subOsc = c.createOscillator();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(rootHz * 0.5, t);
          const subEnv = c.createGain();
          subEnv.gain.setValueAtTime(0.0001, t);
          subEnv.gain.linearRampToValueAtTime(s === 0 ? 0.34 : 0.22, t + 0.03);
          subEnv.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 2.6);
          subOsc.connect(subEnv);
          subEnv.connect(mg);
          subOsc.start(t);
          subOsc.stop(t + stepDur * 2.8);
        }

        if (s % 2 === 0 || s === 3 || s === 7) {
          const pOsc = c.createOscillator();
          pOsc.type = 'triangle';
          pOsc.frequency.setValueAtTime(ragaPlucks[idx][s], t);
          const pEnv = c.createGain();
          pEnv.gain.setValueAtTime(0.0001, t);
          pEnv.gain.linearRampToValueAtTime(0.075, t + 0.015);
          pEnv.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 1.4);
          pOsc.connect(pEnv);
          pEnv.connect(mg);
          pOsc.start(t);
          pOsc.stop(t + stepDur * 1.5);
        }
      }

      if (this.activeOscs.length > 48) {
        this.activeOscs.splice(0, this.activeOscs.length - 32);
      }
    };

    triggerBar();
    this.introLoopTimer = window.setInterval(triggerBar, 3200);
  }

  public stopIntroSynth(): void {
    this.introActive = false;
    if (this.introLoopTimer !== null) {
      window.clearInterval(this.introLoopTimer);
      this.introLoopTimer = null;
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

  /** Deep sub-bass impact hit for title-card reveals and hard cut drops. */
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
    this.stopIntroSynth();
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
