/**
 * Procedural Web Audio 3D Spatial Soundscape Pack:
 * - Warm rain-on-car-roof cabin patter when driving during rain/storm
 * - Subtle acoustic tunnel / interior resonance hum
 * - Velocity-scaled traffic pass-by Doppler whoosh when zooming past cars
 */
export class SpatialAudioPack {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private roofGain: GainNode | null = null;
  private roofFilter: BiquadFilterNode | null = null;
  private tunnelGain: GainNode | null = null;
  private whooshCooldown = 0;
  private initialized = false;

  public unlock(): void {
    if (this.initialized) return;
    try {
      const AC =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      this.ctx = ctx;

      // 2-second looping pink-ish noise buffer
      const sr = ctx.sampleRate;
      const len = sr * 2;
      const buf = ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.95 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.18) * 0.35;
      }
      this.noiseBuffer = buf;

      // Rain-on-car-roof cabin loop (warm muffled patter)
      const roofSrc = ctx.createBufferSource();
      roofSrc.buffer = buf;
      roofSrc.loop = true;
      const roofFilter = ctx.createBiquadFilter();
      roofFilter.type = 'bandpass';
      roofFilter.frequency.value = 680;
      roofFilter.Q.value = 0.9;
      const roofGain = ctx.createGain();
      roofGain.gain.value = 0;
      roofSrc.connect(roofFilter);
      roofFilter.connect(roofGain);
      roofGain.connect(ctx.destination);
      roofSrc.start();
      this.roofFilter = roofFilter;
      this.roofGain = roofGain;

      // Subtle tunnel / indoor reverberant air hum
      const tunSrc = ctx.createBufferSource();
      tunSrc.buffer = buf;
      tunSrc.loop = true;
      const tunFilter = ctx.createBiquadFilter();
      tunFilter.type = 'lowpass';
      tunFilter.frequency.value = 210;
      const tunGain = ctx.createGain();
      tunGain.gain.value = 0;
      tunSrc.connect(tunFilter);
      tunFilter.connect(tunGain);
      tunGain.connect(ctx.destination);
      tunSrc.start();
      this.tunnelGain = tunGain;

      this.initialized = true;
    } catch {
      // Ignore Web Audio blocks gracefully until user interacts
    }
  }

  public triggerDopplerWhoosh(speedKmh: number, pan = 0): void {
    if (!this.ctx || !this.noiseBuffer || this.whooshCooldown > 0) return;
    if (this.ctx.state !== 'running') return;
    this.whooshCooldown = 0.65;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.2;
    const peak = Math.min(1800, 620 + speedKmh * 6.5);
    filter.frequency.setValueAtTime(peak * 1.45, now);
    filter.frequency.exponentialRampToValueAtTime(peak * 0.42, now + 0.42);

    const gain = this.ctx.createGain();
    const vol = Math.min(0.14, 0.04 + speedKmh * 0.00055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.11);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

    src.connect(filter);
    filter.connect(gain);
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      gain.connect(panner);
      panner.connect(this.ctx.destination);
    } else {
      gain.connect(this.ctx.destination);
    }
    src.start(now);
    src.stop(now + 0.5);
  }

  public update(params: {
    dt: number;
    muted: boolean;
    isDriving: boolean;
    isRaining: boolean;
    isStorm: boolean;
    isIndoorsOrTunnel: boolean;
    speedKmh: number;
    nearestTrafficDistM: number;
    nearestTrafficSide: number;
  }): void {
    if (this.whooshCooldown > 0) this.whooshCooldown = Math.max(0, this.whooshCooldown - params.dt);
    if (!this.initialized || !this.ctx || !this.roofGain || !this.tunnelGain || !this.roofFilter) return;

    const now = this.ctx.currentTime;
    const roofTarget =
      !params.muted && params.isDriving && params.isRaining ? (params.isStorm ? 0.13 : 0.085) : 0;
    this.roofGain.gain.setTargetAtTime(roofTarget, now, 0.18);
    this.roofFilter.frequency.setTargetAtTime(params.isStorm ? 860 : 620, now, 0.25);

    const tunTarget = !params.muted && params.isIndoorsOrTunnel ? 0.065 : 0;
    this.tunnelGain.gain.setTargetAtTime(tunTarget, now, 0.22);

    if (
      !params.muted &&
      params.isDriving &&
      params.speedKmh > 68 &&
      params.nearestTrafficDistM < 6.8
    ) {
      this.triggerDopplerWhoosh(params.speedKmh, params.nearestTrafficSide);
    }
  }

  public dispose(): void {
    try {
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.noiseBuffer = null;
    this.roofGain = null;
    this.roofFilter = null;
    this.tunnelGain = null;
    this.initialized = false;
  }
}
