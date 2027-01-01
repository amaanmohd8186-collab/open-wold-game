// 100% Procedural Web Audio API synthesizer (zero external audio files)
import type { AudioMixerSettings, HornStyleId, RadioStationId, VehicleKind } from './types';

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private driftGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private surfGain: GainNode | null = null;
  private cityGain: GainNode | null = null;
  private ambBirdTimer = 4.5;
  private ambCricketTimer = 2.8;
  private ambHornTimer = 11.0;
  private ambBellTimer = 16.0;
  private radioGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private radioStation: RadioStationId = 'off';
  private radioStep = 0;
  private radioTimer: number | null = null;
  private muted = false;
  private masterVolume = 0.7;
  private mixer: AudioMixerSettings = { sfx: 0.9, radio: 0.75, ambience: 0.7, bassBoost: false };
  private initialized = false;
  private customTracks: Array<{ name: string; url: string }> = [];
  private customTrackIndex = 0;
  private customAudioEl: HTMLAudioElement | null = null;
  private customPlaying = false;

  public init(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : this.masterVolume * 0.65;

      const bassEq = ctx.createBiquadFilter();
      bassEq.type = 'lowshelf';
      bassEq.frequency.value = 115;
      bassEq.gain.value = this.mixer.bassBoost ? 9.5 : 0;

      master.connect(bassEq);
      bassEq.connect(ctx.destination);

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = this.mixer.sfx;
      sfxBus.connect(master);

      const ambBus = ctx.createGain();
      ambBus.gain.value = this.mixer.ambience;
      ambBus.connect(master);

      const engGain = ctx.createGain();
      engGain.gain.value = 0;
      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 280;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 54;

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 108;

      osc1.connect(engFilter);
      osc2.connect(engFilter);
      engFilter.connect(engGain);
      engGain.connect(sfxBus);

      osc1.start();
      osc2.start();

      // Shared white noise buffer for tire screech & gunshots
      const bufferSize = ctx.sampleRate;
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const out = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        out[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = noiseBuf;

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const driftFilter = ctx.createBiquadFilter();
      driftFilter.type = 'bandpass';
      driftFilter.frequency.value = 1400;
      driftFilter.Q.value = 5.5;

      const dGain = ctx.createGain();
      dGain.gain.value = 0;

      noiseSrc.connect(driftFilter);
      driftFilter.connect(dGain);
      dGain.connect(sfxBus);
      noiseSrc.start();

      // Continuous rain hiss loop (modulated by WeatherType)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 950;
      rainFilter.Q.value = 0.7;
      const rGain = ctx.createGain();
      rGain.gain.value = 0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(rGain);
      rGain.connect(ambBus);
      rainSrc.start();

      const radGain = ctx.createGain();
      radGain.gain.value = 0.28 * this.mixer.radio;
      radGain.connect(master);

      // Continuous soft ambient noise beds (wind, coastal surf, distant city/bazaar murmur)
      const makeAmbBed = (type: BiquadFilterType, freq: number, q: number): GainNode => {
        const s = ctx.createBufferSource();
        s.buffer = noiseBuf;
        s.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = 0;
        s.connect(f);
        f.connect(g);
        g.connect(ambBus);
        s.start();
        return g;
      };
      this.windGain = makeAmbBed('bandpass', 420, 1.35);
      this.surfGain = makeAmbBed('lowpass', 260, 0.65);
      this.cityGain = makeAmbBed('lowpass', 185, 0.8);

      this.ctx = ctx;
      this.masterGain = master;
      this.bassFilter = bassEq;
      this.sfxGain = sfxBus;
      this.ambienceGain = ambBus;
      this.engineOsc = osc1;
      this.engineSubOsc = osc2;
      this.engineGain = engGain;
      this.driftGain = dGain;
      this.rainGain = rGain;
      this.radioGain = radGain;
      this.initialized = true;
      if (this.radioStation !== 'off') {
        this.startRadioSequencer();
      }
    } catch {
      // AudioContext unavailable
    }
  }

  private syncCustomAudioVolume(): void {
    if (!this.customAudioEl) return;
    const v = this.muted ? 0 : Math.max(0, Math.min(1, this.masterVolume * this.mixer.radio));
    this.customAudioEl.volume = v;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        mute ? 0 : this.masterVolume * 0.65,
        this.ctx.currentTime,
        0.04,
      );
    }
    this.syncCustomAudioVolume();
  }

  public setVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume * 0.65, this.ctx.currentTime, 0.04);
    }
    this.syncCustomAudioVolume();
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  public setAudioMixer(next: Partial<AudioMixerSettings>): void {
    this.mixer = { ...this.mixer, ...next };
    this.syncCustomAudioVolume();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(Math.max(0, Math.min(1, this.mixer.sfx)), now, 0.04);
    }
    if (this.radioGain) {
      this.radioGain.gain.setTargetAtTime(Math.max(0, Math.min(1, this.mixer.radio)) * 0.3, now, 0.04);
    }
    if (this.ambienceGain) {
      this.ambienceGain.gain.setTargetAtTime(Math.max(0, Math.min(1, this.mixer.ambience)), now, 0.04);
    }
    if (this.bassFilter) {
      this.bassFilter.gain.setTargetAtTime(this.mixer.bassBoost ? 9.5 : 0, now, 0.06);
    }
  }

  public getAudioMixer(): AudioMixerSettings {
    return { ...this.mixer };
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateDrivingAudio(
    active: boolean,
    speedRatio: number,
    drifting: boolean,
    kind?: VehicleKind,
    exhaustTone?: 'stock' | 'sport_v8' | 'hyper' | 'pataka',
  ): void {
    if (!this.ctx || !this.engineGain || !this.engineOsc || !this.engineSubOsc || !this.driftGain) {
      return;
    }
    const now = this.ctx.currentTime;
    if (!active || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      this.driftGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const clamped = Math.max(0, Math.min(1.3, speedRatio));
    const isBullet = kind === 'bullet_350';
    const isTractor = kind === 'tractor';
    let baseFreq = isBullet
      ? 36 + clamped * 64
      : isTractor
        ? 30 + clamped * 44
        : 48 + clamped * 96;
    let subRatio = isBullet ? 1.5 : 1.98;
    let volBoost = isBullet ? 0.07 : 0.05;

    if (exhaustTone === 'sport_v8') {
      baseFreq *= 0.86;
      subRatio = 1.5;
      volBoost += 0.025;
    } else if (exhaustTone === 'hyper') {
      baseFreq *= 1.48;
      subRatio = 2.5;
      volBoost += 0.02;
    } else if (exhaustTone === 'pataka') {
      baseFreq *= 1.18;
      subRatio = 2.02;
      volBoost += 0.032;
    }

    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.06);
    this.engineSubOsc.frequency.setTargetAtTime(baseFreq * subRatio, now, 0.06);
    this.engineGain.gain.setTargetAtTime(volBoost + clamped * 0.075, now, 0.08);

    const screech = drifting && clamped > 0.16 ? 0.055 + Math.min(0.055, clamped * 0.052) : 0;
    this.driftGain.gain.setTargetAtTime(screech, now, 0.045);
  }

  public playPatakaPop(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175 + Math.random() * 55, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playZiplineWhoosh(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.65);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(750, now + 0.64);
    filter.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.66);
  }

  public playPatangCut(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    for (let i = 0; i < notes.length; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(notes[i], t);
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    }
  }

  public playLanternChime(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    for (const freq of [587.33, 880]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.92);
    }
  }

  public playJcbHydraulic(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.linearRampToValueAtTime(106, now + 0.18);
    osc.frequency.linearRampToValueAtTime(68, now + 0.36);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playConvoyAlert(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.18;
      osc.frequency.setValueAtTime(i === 0 ? 640 : 480, t);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  public setRainAmbience(intensity: number): void {
    if (!this.ctx || !this.rainGain) return;
    const target = this.muted ? 0 : Math.max(0, Math.min(0.11, intensity * 0.1));
    this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
  }

  public updateWorldAmbience(
    dt: number,
    a: {
      active: boolean;
      indoors: boolean;
      isNight: boolean;
      isCold: boolean;
      isCoastal: boolean;
      isMainCity: boolean;
      isSpiritual: boolean;
      rainIntensity: number;
      elapsed: number;
    },
  ): void {
    if (!this.ctx || !this.windGain || !this.surfGain || !this.cityGain) return;
    const now = this.ctx.currentTime;
    const silence = !a.active || this.muted;
    const duck = a.indoors ? 0.18 : 1.0;

    const windGust = 0.72 + 0.28 * Math.sin(a.elapsed * 0.45) * Math.cos(a.elapsed * 0.19);
    const windTarget = silence ? 0 : (a.isCold ? 0.048 : 0.011 + a.rainIntensity * 0.016) * windGust * duck;
    const wavePulse = 0.65 + 0.35 * Math.sin(a.elapsed * 0.62);
    const surfTarget = silence ? 0 : (a.isCoastal ? 0.052 : 0) * wavePulse * duck;
    const cityTarget = silence ? 0 : (a.isMainCity ? (a.isNight ? 0.014 : 0.032) : 0.008) * duck;

    this.windGain.gain.setTargetAtTime(windTarget, now, 0.5);
    this.surfGain.gain.setTargetAtTime(surfTarget, now, 0.5);
    this.cityGain.gain.setTargetAtTime(cityTarget, now, 0.5);

    if (silence || a.indoors || !this.ambienceGain) return;

    // Gentle morning/daytime bird chirps (when not raining heavily)
    if (!a.isNight && a.rainIntensity < 0.25) {
      this.ambBirdTimer -= dt;
      if (this.ambBirdTimer <= 0) {
        this.ambBirdTimer = (a.isCold ? 7.5 : 4.8) + Math.random() * 5.5;
        this.playAmbientBird();
      }
    }
    // Soft nighttime crickets
    if (a.isNight && !a.isCold && a.rainIntensity < 0.2) {
      this.ambCricketTimer -= dt;
      if (this.ambCricketTimer <= 0) {
        this.ambCricketTimer = 2.6 + Math.random() * 3.2;
        this.playAmbientCricket();
      }
    }
    // Subtle distant Indian traffic horn in the main city during day/evening
    if (a.isMainCity && !a.isNight) {
      this.ambHornTimer -= dt;
      if (this.ambHornTimer <= 0) {
        this.ambHornTimer = 10.5 + Math.random() * 11.0;
        this.playDistantCityHorn();
      }
    }
    // Faint distant monastery/temple bell in Ladakh/Kashmir/Varanasi
    if (a.isSpiritual) {
      this.ambBellTimer -= dt;
      if (this.ambBellTimer <= 0) {
        this.ambBellTimer = 18.0 + Math.random() * 14.0;
        this.playDistantBell();
      }
    }
  }

  private playAmbientBird(): void {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    const base = 2400 + Math.random() * 1100;
    for (let i = 0; i < 2; i++) {
      const t0 = now + i * 0.13;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t0);
      osc.frequency.exponentialRampToValueAtTime(base * 1.32, t0 + 0.055);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t0 + 0.1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.018, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(t0);
      osc.stop(t0 + 0.12);
    }
  }

  private playAmbientCricket(): void {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t0 = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4200 + (i % 2) * 180, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.009, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);
      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(t0);
      osc.stop(t0 + 0.046);
    }
  }

  private playDistantCityHorn(): void {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    const f1 = Math.random() < 0.5 ? 390 : 460;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f1, now);
    lp.type = 'lowpass';
    lp.frequency.value = 620;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.014, now + 0.03);
    g.gain.setValueAtTime(0.012, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.ambienceGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  private playDistantBell(): void {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.02, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(g);
    g.connect(this.ambienceGain);
    osc.start(now);
    osc.stop(now + 2.45);
  }

  public playThunder(): void {
    this.init();
    const bus = this.ambienceGain ?? this.masterGain;
    if (!this.ctx || !bus || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + 1.9);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(now);
    src.stop(now + 2.15);
  }

  public playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0,
  ): void {
    const bus = this.sfxGain ?? this.masterGain;
    if (!this.ctx || !bus || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(filterFreq: number, duration: number, gainPeak: number): void {
    const bus = this.sfxGain ?? this.masterGain;
    if (!this.ctx || !bus || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playGunshot(
    kind: 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'sniper' | 'minigun' | 'suppressed',
  ): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    if (kind === 'suppressed') {
      this.playNoiseBurst(2100, 0.06, 0.09);
      this.playTone(260, 0.055, 'sine', 0.08, 0);
    } else if (kind === 'sniper') {
      this.playNoiseBurst(4400, 0.28, 0.36);
      this.playTone(82, 0.22, 'sawtooth', 0.26, 0);
    } else if (kind === 'shotgun') {
      this.playNoiseBurst(2600, 0.24, 0.34);
      this.playTone(95, 0.16, 'sawtooth', 0.22, 0);
    } else if (kind === 'minigun') {
      this.playNoiseBurst(4100, 0.065, 0.2);
      this.playTone(145, 0.05, 'sawtooth', 0.15, 0);
    } else if (kind === 'smg') {
      this.playNoiseBurst(3800, 0.085, 0.19);
      this.playTone(175, 0.065, 'sawtooth', 0.13, 0);
    } else if (kind === 'rifle') {
      this.playNoiseBurst(3400, 0.12, 0.24);
      this.playTone(130, 0.09, 'sawtooth', 0.16, 0);
    } else {
      this.playNoiseBurst(3100, 0.14, 0.22);
      this.playTone(155, 0.1, 'triangle', 0.15, 0);
    }
  }

  public playKatanaSlash(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(5200, 0.12, 0.18);
    this.playTone(920, 0.09, 'sine', 0.07, 0.01);
  }

  public playChainsawBuzz(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1600, 0.1, 0.18);
    this.playTone(98, 0.11, 'sawtooth', 0.16, 0);
    this.playTone(196, 0.09, 'square', 0.08, 0.01);
  }

  public playTankCannon(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1100, 0.52, 0.42);
    this.playTone(68, 0.44, 'sawtooth', 0.34, 0);
    this.playTone(42, 0.55, 'sine', 0.28, 0.02);
  }

  public playWaterSpray(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(2600, 0.12, 0.11);
  }

  public playRocketLaunch(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1600, 0.42, 0.3);
    this.playTone(125, 0.32, 'sawtooth', 0.19, 0);
  }

  public playTaser(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1150, 0.08, 'square', 0.09, 0);
    this.playTone(1480, 0.11, 'sawtooth', 0.08, 0.04);
    this.playNoiseBurst(4600, 0.1, 0.12);
  }

  public playFlamethrower(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(950, 0.18, 0.18);
    this.playTone(88, 0.12, 'sawtooth', 0.07, 0);
  }

  public playC4Beep(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1760, 0.06, 'sine', 0.11, 0);
    this.playTone(2120, 0.07, 'sine', 0.09, 0.07);
  }

  public playAfterburner(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1400, 0.38, 0.28);
    this.playTone(110, 0.32, 'sawtooth', 0.18, 0);
  }

  public playPunch(): void {
    this.init();
    this.playNoiseBurst(900, 0.09, 0.16);
    this.playTone(92, 0.11, 'sine', 0.19, 0);
  }

  public playBatHit(): void {
    this.init();
    this.playNoiseBurst(1600, 0.11, 0.2);
    this.playTone(210, 0.1, 'triangle', 0.18, 0);
    this.playTone(75, 0.14, 'sine', 0.2, 0.01);
  }

  public playReload(): void {
    this.init();
    this.playTone(620, 0.06, 'square', 0.06, 0);
    this.playTone(840, 0.07, 'square', 0.07, 0.14);
  }

  public playMissionStart(): void {
    this.init();
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
    notes.forEach((n, i) => {
      this.playTone(n, 0.34, 'sawtooth', 0.075, i * 0.06);
    });
  }

  public playMissionComplete(): void {
    this.init();
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.45, 'triangle', 0.14, i * 0.065);
    });
  }

  public playCheckpoint(): void {
    this.init();
    this.playTone(440, 0.16, 'triangle', 0.12, 0);
    this.playTone(587.33, 0.24, 'triangle', 0.13, 0.06);
  }

  public playStashPickup(): void {
    this.init();
    this.playTone(523.25, 0.18, 'sine', 0.13, 0);
    this.playTone(659.25, 0.22, 'sine', 0.13, 0.055);
    this.playTone(783.99, 0.3, 'triangle', 0.12, 0.11);
  }

  public playHorn(kind?: VehicleKind, style: HornStyleId = 'stock'): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    if (style === 'la_cucaracha') {
      const notes = [392, 392, 392, 523.25, 659.25];
      const times = [0, 0.13, 0.26, 0.39, 0.56];
      notes.forEach((f, idx) => this.playTone(f, 0.12, 'sawtooth', 0.085, times[idx]));
      return;
    }
    if (style === 'truck_air') {
      this.playTone(165, 0.42, 'sawtooth', 0.12, 0);
      this.playTone(215, 0.42, 'sawtooth', 0.11, 0);
      return;
    }
    if (style === 'siren_chirp') {
      this.playTone(720, 0.09, 'sine', 0.12, 0);
      this.playTone(1040, 0.09, 'sine', 0.12, 0.09);
      this.playTone(720, 0.09, 'sine', 0.11, 0.19);
      return;
    }
    if (style === 'nagin_tune') {
      const notes = [440, 493.88, 523.25, 493.88, 440, 392, 440];
      notes.forEach((f, idx) => this.playTone(f, 0.1, 'sawtooth', 0.095, idx * 0.1));
      return;
    }
    if (style === 'dhoom_horn') {
      const notes = [329.63, 392, 440, 392, 523.25];
      const times = [0, 0.12, 0.24, 0.36, 0.5];
      notes.forEach((f, idx) => this.playTone(f, 0.13, 'sawtooth', 0.105, times[idx]));
      return;
    }
    if (kind === 'rickshaw' || kind === 'kaali_peeli') {
      // Iconic Desi Auto-Rickshaw / Taxi crisp double peep-peep!
      this.playTone(640, 0.08, 'square', 0.09, 0);
      this.playTone(690, 0.08, 'square', 0.08, 0.11);
      return;
    }
    if (
      kind === 'truck' ||
      kind === 'firetruck' ||
      kind === 'desi_truck' ||
      kind === 'monster_truck' ||
      kind === 'tractor'
    ) {
      // Deep highway airhorn chord
      this.playTone(185, 0.35, 'sawtooth', 0.1, 0);
      this.playTone(233, 0.35, 'sawtooth', 0.09, 0);
      return;
    }
    if (kind === 'bmx') {
      // Crisp metallic double "tring-tring!" Indian brass cycle bell
      this.playTone(2420, 0.22, 'sine', 0.11, 0);
      this.playTone(3180, 0.18, 'triangle', 0.06, 0);
      this.playTone(2460, 0.26, 'sine', 0.12, 0.13);
      this.playTone(3240, 0.2, 'triangle', 0.065, 0.13);
      return;
    }
    if (kind === 'bike' || kind === 'pizza_boy' || kind === 'superbike' || kind === 'bullet_350') {
      this.playTone(kind === 'bullet_350' ? 520 : 760, 0.11, 'triangle', 0.1, 0);
      this.playTone(kind === 'bullet_350' ? 520 : 760, 0.11, 'triangle', 0.09, 0.14);
      return;
    }
    if (kind === 'patrol' || kind === 'ambulance' || kind === 'scorpio_police') {
      this.playTone(780, 0.12, 'sine', 0.11, 0);
      this.playTone(990, 0.12, 'sine', 0.11, 0.12);
      return;
    }
    this.playTone(349.23, 0.15, 'sawtooth', 0.07, 0);
    this.playTone(440.0, 0.15, 'sawtooth', 0.07, 0);
    this.playTone(349.23, 0.22, 'sawtooth', 0.07, 0.19);
    this.playTone(440.0, 0.22, 'sawtooth', 0.07, 0.19);
  }

  public playDogBark(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1200, 0.07, 0.16);
    this.playTone(240, 0.09, 'sawtooth', 0.14, 0);
    this.playTone(170, 0.1, 'triangle', 0.12, 0.09);
  }

  public playSpecialActivation(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(110, 0.35, 'sine', 0.22, 0);
    this.playTone(330, 0.28, 'triangle', 0.14, 0.04);
    this.playTone(660, 0.32, 'sine', 0.12, 0.1);
  }

  public playCricketBatHit(power = 1): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1650, 0.055, Math.min(0.28, 0.14 + power * 0.12));
    this.playTone(390 + power * 110, 0.085, 'triangle', 0.2, 0);
    this.playTone(680 + power * 140, 0.13, 'sine', 0.13, 0.03);
  }

  public playCricketStumpsHit(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(2400, 0.09, 0.26);
    this.playTone(540, 0.07, 'square', 0.14, 0);
    this.playTone(320, 0.11, 'triangle', 0.16, 0.04);
    this.playTone(190, 0.14, 'triangle', 0.12, 0.09);
  }

  public playCarAlarmChirp(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(960, 0.1, 'square', 0.12, 0);
    this.playTone(1240, 0.1, 'square', 0.11, 0.13);
    this.playTone(960, 0.1, 'square', 0.11, 0.28);
  }

  public playHotwireSpark(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(3200, 0.06, 0.18);
    this.playTone(760, 0.08, 'sawtooth', 0.1, 0);
  }

  public playCasinoWin(): void {
    this.init();
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.14, i * 0.06);
    });
  }

  public playCheatUnlock(): void {
    this.init();
    this.playTone(587.33, 0.14, 'square', 0.08, 0);
    this.playTone(880.0, 0.22, 'triangle', 0.12, 0.08);
  }

  public playDoorClunk(): void {
    this.init();
    this.playTone(115, 0.11, 'sine', 0.18, 0);
    this.playTone(72, 0.09, 'triangle', 0.12, 0.03);
  }

  public playJump(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playImpact(strength = 1): void {
    this.init();
    const peak = Math.min(0.24, 0.08 + strength * 0.12);
    this.playTone(88, 0.14, 'triangle', peak, 0);
    this.playTone(54, 0.18, 'sine', peak * 0.8, 0.01);
  }

  public playPigeonFlap(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    // Rapid soft flutter bursts resembling scattering pigeons
    for (let i = 0; i < 4; i++) {
      const delay = i * 0.065;
      window.setTimeout(() => {
        this.playNoiseBurst(1650 + i * 220, 0.055, 0.075);
      }, Math.round(delay * 1000));
    }
  }

  public playCowMoo(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(142, now + 0.16);
    osc.frequency.linearRampToValueAtTime(108, now + 0.52);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.linearRampToValueAtTime(480, now + 0.22);
    filter.frequency.linearRampToValueAtTime(280, now + 0.52);
    filter.Q.value = 3.2;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  public playSpeedBreakerThump(): void {
    this.init();
    this.playTone(72, 0.12, 'triangle', 0.16, 0);
    this.playTone(58, 0.16, 'sine', 0.13, 0.09);
    this.playNoiseBurst(420, 0.07, 0.05);
  }

  public playMeterDing(): void {
    this.init();
    this.playTone(1320, 0.09, 'sine', 0.14, 0);
    this.playTone(1760, 0.16, 'triangle', 0.13, 0.08);
  }

  public playLocalTrainHorn(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    for (const freq of [296, 372]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
      gain.gain.setValueAtTime(0.04, now + 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    }
  }

  public playChaiSip(): void {
    this.init();
    this.playTone(620, 0.08, 'sine', 0.09, 0);
    this.playTone(880, 0.11, 'sine', 0.1, 0.1);
    this.playTone(1180, 0.14, 'triangle', 0.09, 0.18);
  }

  public playExplosion(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1250, 0.92, 0.45);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(72, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.68);
    gain.gain.setValueAtTime(0.34, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  public playNitroWhoosh(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(2400, 0.22, 0.16);
    this.playTone(145, 0.2, 'sawtooth', 0.08, 0);
  }

  public playSpikePop(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(3800, 0.16, 0.28);
    this.playTone(110, 0.12, 'square', 0.14, 0.01);
  }

  public playPoliceScanner(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    // Authentic squelch burst + dispatch dual tone pips
    this.playNoiseBurst(4200, 0.06, 0.07);
    this.playTone(1380, 0.07, 'sine', 0.045, 0.06);
    this.playTone(1040, 0.07, 'sine', 0.045, 0.14);
    this.playTone(1380, 0.08, 'sine', 0.04, 0.23);
  }

  public playSpeedCameraFlash(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    this.playNoiseBurst(5200, 0.05, 0.14);
    this.playTone(1760, 0.06, 'sine', 0.09, 0.02);
    this.playTone(2349, 0.09, 'triangle', 0.08, 0.08);
  }

  public playBoxingBell(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1174.66, 0.55, 'triangle', 0.16, 0);
    this.playTone(2349.32, 0.45, 'sine', 0.1, 0);
    this.playTone(1174.66, 0.5, 'triangle', 0.15, 0.18);
  }

  public playCashRegister(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1318.51, 0.12, 'triangle', 0.12, 0);
    this.playTone(1975.53, 0.28, 'sine', 0.14, 0.07);
  }

  public playStealthThud(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(640, 0.09, 0.14);
    this.playTone(68, 0.13, 'sine', 0.2, 0);
  }

  public playOutcomeSting(busted: boolean): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    if (busted) {
      this.playTone(220, 0.4, 'sawtooth', 0.12, 0);
      this.playTone(164.81, 0.75, 'sawtooth', 0.14, 0.18);
    } else {
      this.playTone(146.83, 0.35, 'triangle', 0.16, 0);
      this.playTone(98, 0.9, 'sine', 0.22, 0.14);
    }
  }

  public playHydraulics(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(2900, 0.14, 0.2);
    this.playTone(76, 0.14, 'triangle', 0.18, 0);
    this.playTone(132, 0.09, 'sine', 0.12, 0.03);
  }

  public playWhooshZoom(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(1800, 0.48, 0.18);
    this.playTone(140, 0.42, 'sine', 0.11, 0);
    this.playTone(260, 0.36, 'triangle', 0.09, 0.16);
  }

  public playRangeHit(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1480, 0.11, 'triangle', 0.14, 0);
    this.playTone(2217, 0.14, 'sine', 0.12, 0.04);
  }

  public playDanceBeat(perfect: boolean): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    if (perfect) {
      this.playTone(523.25, 0.12, 'triangle', 0.12, 0);
      this.playTone(783.99, 0.14, 'sine', 0.11, 0.04);
    } else {
      this.playTone(130.81, 0.14, 'sawtooth', 0.09, 0);
    }
  }

  public playSprayPaint(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playNoiseBurst(5200, 0.34, 0.2);
    this.playNoiseBurst(4600, 0.28, 0.15);
    this.playTone(659.25, 0.14, 'sine', 0.1, 0.2);
  }

  public playAirportChime(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    // Classic 3-tone airport terminal PA chime (G5 -> E5 -> C5)
    this.playTone(783.99, 0.48, 'sine', 0.14, 0);
    this.playTone(1567.98, 0.24, 'sine', 0.05, 0);
    this.playTone(659.25, 0.52, 'sine', 0.14, 0.24);
    this.playTone(523.25, 0.72, 'sine', 0.15, 0.48);
    this.playTone(1046.5, 0.32, 'triangle', 0.04, 0.48);
  }

  public playSecurityBeep(): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playTone(1980, 0.08, 'sine', 0.09, 0);
    this.playTone(2480, 0.1, 'sine', 0.075, 0.065);
  }

  public playJetTakeoff(durationSec = 4.2): void {
    this.init();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = Math.max(1.5, Math.min(8, durationSec));
    // Filtered jet exhaust roar
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(0.85, now);
    bp.frequency.setValueAtTime(220, now);
    bp.frequency.exponentialRampToValueAtTime(1450, now + dur * 0.65);
    bp.frequency.exponentialRampToValueAtTime(480, now + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + dur * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.18, now + dur * 0.78);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.05);

    // Turbine spool-up whine
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + dur * 0.7);
    osc.frequency.exponentialRampToValueAtTime(360, now + dur);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, now);
    oGain.gain.setValueAtTime(0.0005, now);
    oGain.gain.exponentialRampToValueAtTime(0.045, now + dur * 0.45);
    oGain.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    osc.connect(lp);
    lp.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  public setRadioStation(station: RadioStationId): void {
    if (this.radioStation === station && station !== 'my_playlist') return;
    this.radioStation = station;
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    if (station === 'my_playlist') {
      this.playCurrentCustomTrack(true);
      return;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
    this.customPlaying = false;
    if (station === 'off') return;
    this.init();
    this.radioStep = 0;
    this.startRadioSequencer();
  }

  private ensureCustomAudioEl(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (!this.customAudioEl) {
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('ended', () => {
        if (this.customTracks.length > 0 && this.radioStation === 'my_playlist') {
          this.nextCustomTrack();
        } else {
          this.customPlaying = false;
        }
      });
      this.customAudioEl = el;
    }
    return this.customAudioEl;
  }

  private playCurrentCustomTrack(autoplay: boolean): void {
    if (this.customTracks.length === 0) {
      this.customPlaying = false;
      return;
    }
    const el = this.ensureCustomAudioEl();
    if (!el) return;
    const idx = ((this.customTrackIndex % this.customTracks.length) + this.customTracks.length) % this.customTracks.length;
    this.customTrackIndex = idx;
    const track = this.customTracks[idx];
    if (el.src !== track.url) {
      el.src = track.url;
    }
    this.syncCustomAudioVolume();
    if (autoplay) {
      this.customPlaying = true;
      void el.play().catch(() => {
        this.customPlaying = false;
      });
    } else {
      el.pause();
      this.customPlaying = false;
    }
  }

  public setCustomPlaylist(files: File[], autoPlay = false): void {
    this.clearCustomPlaylist();
    const audioFiles = files.filter((f) => /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name) || f.type.startsWith('audio/'));
    this.customTracks = audioFiles.map((f) => ({
      name: f.name.replace(/\.[^.]+$/, '').slice(0, 48),
      url: URL.createObjectURL(f),
    }));
    this.customTrackIndex = 0;
    if (autoPlay && this.customTracks.length > 0) {
      this.setRadioStation('my_playlist');
    }
  }

  public clearCustomPlaylist(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.removeAttribute('src');
      this.customAudioEl.load();
    }
    for (const t of this.customTracks) {
      try {
        URL.revokeObjectURL(t.url);
      } catch {
        // ignore
      }
    }
    this.customTracks = [];
    this.customTrackIndex = 0;
    this.customPlaying = false;
  }

  public nextCustomTrack(): void {
    if (this.customTracks.length === 0) return;
    this.customTrackIndex = (this.customTrackIndex + 1) % this.customTracks.length;
    this.radioStation = 'my_playlist';
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    this.playCurrentCustomTrack(true);
  }

  public prevCustomTrack(): void {
    if (this.customTracks.length === 0) return;
    this.customTrackIndex = (this.customTrackIndex - 1 + this.customTracks.length) % this.customTracks.length;
    this.radioStation = 'my_playlist';
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    this.playCurrentCustomTrack(true);
  }

  public toggleCustomPlaylistPlayback(): void {
    if (this.customTracks.length === 0) return;
    if (this.customPlaying && this.customAudioEl) {
      this.customAudioEl.pause();
      this.customPlaying = false;
    } else {
      this.radioStation = 'my_playlist';
      if (this.radioTimer !== null) {
        window.clearInterval(this.radioTimer);
        this.radioTimer = null;
      }
      this.playCurrentCustomTrack(true);
    }
  }

  public getPlaylistInfo(): { count: number; trackName: string | null; playing: boolean } {
    const count = this.customTracks.length;
    const trackName = count > 0 ? this.customTracks[this.customTrackIndex]?.name ?? null : null;
    return { count, trackName, playing: this.customPlaying && count > 0 };
  }

  public getRadioStation(): RadioStationId {
    return this.radioStation;
  }

  private startRadioSequencer(): void {
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    if (this.radioStation === 'off' || this.radioStation === 'my_playlist') return;
    const stepMs =
      this.radioStation === 'desi_mirchi' || this.radioStation === 'punjabi_bass'
        ? 108
        : this.radioStation === 'vice_rock'
          ? 114
          : this.radioStation === 'fever_105'
            ? 121
            : 128;
    this.radioTimer = window.setInterval(() => {
      this.playRadioStep();
    }, stepMs);
  }

  private playRadioTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    peak: number,
    filterHz = 2200,
  ): void {
    if (!this.ctx || !this.radioGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.radioGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playRadioHat(peak: number): void {
    if (!this.ctx || !this.radioGain || !this.noiseBuffer || this.muted || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4800, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.radioGain);
    src.start(now);
    src.stop(now + 0.055);
  }

  private playRadioStep(): void {
    if (!this.ctx || this.muted || this.radioStation === 'off' || this.ctx.state !== 'running') return;
    const s = this.radioStep % 16;
    this.radioStep = (this.radioStep + 1) % 64;

    if (this.radioStation === 'flash_fm') {
      // 80s Vice Synthpop: A-minor / F-major / G-major neon arpeggio + punchy bass
      const bar = Math.floor((this.radioStep % 64) / 16);
      const roots = [110.0, 87.31, 98.0, 82.41]; // A2, F2, G2, E2
      const root = roots[bar];
      // Driving 8th-note synth bass
      if (s % 2 === 0) {
        this.playRadioTone(s % 4 === 2 ? root * 2 : root, 0.14, 'sawtooth', 0.14, 720);
      }
      // Bright synthpop arp lead
      const arpRatios = [4, 4.8, 6, 4.8, 8, 6, 4.8, 6];
      const leadFreq = root * arpRatios[s % arpRatios.length];
      if (s % 2 === 0 || s % 8 === 5) {
        this.playRadioTone(leadFreq, 0.16, 'triangle', 0.095, 2800);
      }
      if (s % 4 === 0) {
        this.playRadioTone(55, 0.11, 'sine', 0.22, 320); // Kick
      }
      if (s === 4 || s === 12) {
        this.playRadioHat(0.11);
      } else if (s % 2 === 1) {
        this.playRadioHat(0.045);
      }
    } else if (this.radioStation === 'fever_105') {
      // Neon Club Disco: funky octave bassline + electric chord stabs
      const discoBass = [87.31, 174.61, 87.31, 174.61, 103.83, 207.65, 116.54, 233.08];
      if (s % 2 === 0) {
        this.playRadioTone(discoBass[(s / 2) % discoBass.length], 0.13, 'triangle', 0.17, 980);
      }
      if (s === 2 || s === 6 || s === 10 || s === 14) {
        this.playRadioTone(349.23, 0.11, 'sawtooth', 0.065, 1800);
        this.playRadioTone(440.0, 0.11, 'sawtooth', 0.055, 1800);
      }
      if (s % 4 === 0) {
        this.playRadioTone(62, 0.12, 'sine', 0.24, 340);
      }
      if (s % 4 === 2) {
        this.playRadioHat(0.09);
      }
    } else if (this.radioStation === 'vice_rock') {
      // V-Rock Sunset Drive: crunchy power-chord progression
      const riff = [164.81, 0, 164.81, 196.0, 220.0, 0, 196.0, 146.83];
      const f = riff[s % riff.length];
      if (f > 0) {
        this.playRadioTone(f, 0.16, 'sawtooth', 0.11, 1500);
        this.playRadioTone(f * 1.5, 0.16, 'sawtooth', 0.075, 1500);
      }
      if (s % 2 === 0) {
        this.playRadioTone(82.41, 0.1, 'triangle', 0.16, 620);
      }
      if (s === 0 || s === 6 || s === 8) {
        this.playRadioTone(58, 0.11, 'sine', 0.23, 300);
      }
      if (s === 4 || s === 12) {
        this.playRadioHat(0.13);
      }
    } else if (this.radioStation === 'desi_mirchi') {
      // DESI MIRCHI FM: Energetic Bhangra Dhol + Punjabi Tumbi Pentatonic Groove
      // Dhol deep thump & syncopated dhamaal bounce
      if (s === 0 || s === 3 || s === 6 || s === 8 || s === 11) {
        this.playRadioTone(s === 0 || s === 8 ? 64 : 78, 0.14, 'sine', 0.24, 340);
      }
      // Tabla / Chatka crisp snap
      if (s === 4 || s === 10 || s === 12 || s === 14) {
        this.playRadioHat(s === 4 || s === 12 ? 0.14 : 0.08);
      }
      // Punjabi Tumbi high-energy plucked melody (D minor / Bhairav-inspired hook)
      const tumbiNotes = [
        587.33, 0, 698.46, 587.33, 659.25, 0, 783.99, 698.46,
        587.33, 659.25, 698.46, 0, 880.0, 783.99, 698.46, 659.25,
      ];
      const note = tumbiNotes[s];
      if (note > 0) {
        this.playRadioTone(note, 0.11, 'sawtooth', 0.085, 3400);
        this.playRadioTone(note * 0.5, 0.11, 'triangle', 0.06, 1200);
      }
      // Driving sub bass pulse
      if (s % 4 === 0) {
        this.playRadioTone(146.83, 0.16, 'triangle', 0.15, 680);
      }
    } else if (this.radioStation === 'punjabi_bass') {
      // PUNJABI BASS FM: Heavy 808 Desi Trap + Algoza/Dhol Bounce
      if (s === 0 || s === 6 || s === 10 || s === 12) {
        this.playRadioTone(52, 0.22, 'sine', 0.27, 260); // Deep 808 sub drop
      }
      if (s === 4 || s === 12) {
        this.playRadioHat(0.16);
      } else if (s % 2 === 1) {
        this.playRadioHat(0.05);
      }
      const trapHook = [
        440, 0, 523.25, 493.88, 440, 0, 659.25, 587.33,
        440, 523.25, 587.33, 0, 698.46, 659.25, 523.25, 493.88,
      ];
      const f = trapHook[s];
      if (f > 0) {
        this.playRadioTone(f, 0.12, 'sawtooth', 0.08, 2900);
        this.playRadioTone(f * 0.25, 0.12, 'triangle', 0.12, 420);
      }
    }
  }

  public playFootstepSkid(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.24);
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.28);
  }

  public playFuelTick(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.035);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playCarWashSpray(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.linearRampToValueAtTime(3400, now + 0.45);
    filter.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.75);
  }

  public playReloadClick(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.095;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 1150 : 1580, t);
      osc.frequency.exponentialRampToValueAtTime(i === 0 ? 340 : 480, t + 0.045);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  public playSipDrink(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playFistBump(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 900;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.11, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.07);
  }

  public playBlinkerTick(on: boolean): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 1280 : 940, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 620 : 480, now + 0.022);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.038, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  public playReverseBeep(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.015);
    g.gain.setValueAtTime(0.065, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playBackfirePop(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.22, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(og);
    og.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, now);
    bp.Q.value = 0.9;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.1);
  }

  public playDholBeat(accent: boolean, volume = 0.2): void {
    if (this.muted || !this.ctx || !this.sfxGain || volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const v = Math.min(0.32, volume);
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 132 : 178, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 54 : 88, now + 0.18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(v, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
    if (accent && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1900;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(v * 0.45, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.075);
    }
  }

  public playWaterSplash(intensity = 0.7): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const dur = 0.24 + intensity * 0.22;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(460, now + dur);
    bp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18 * intensity, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  public playDroneEmp(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.42);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, now);
    lp.frequency.exponentialRampToValueAtTime(240, now + 0.42);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playTempleBell(volume = 0.14): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const partials = [528, 1056, 1588];
    for (let i = 0; i < partials.length; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(partials[i], now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(volume / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + (1.4 - i * 0.35));
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.45);
    }
  }

  public playTrainHorn(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (const freq of [185, 233, 311]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.08);
      g.gain.setValueAtTime(0.085, now + 0.95);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.4);
    }
  }

  public playTrainWhistle(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2420, now);
    osc.frequency.setValueAtTime(2680, now + 0.14);
    osc.frequency.setValueAtTime(2440, now + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  public playTrainChug(vol = 0.09): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const clamped = Math.max(0.01, Math.min(0.24, vol));
    this.playNoiseBurst(540, 0.09, clamped);
    this.playTone(72, 0.07, 'triangle', clamped * 0.45, 0);
  }

  public playSeatbeltChime(fasten = true): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (fasten) {
      this.playTone(587.33, 0.36, 'sine', 0.14, 0);
      this.playTone(1174.66, 0.18, 'sine', 0.04, 0);
      this.playTone(440, 0.42, 'sine', 0.13, 0.22);
    } else {
      this.playTone(880, 0.34, 'sine', 0.13, 0);
      this.playTone(1760, 0.14, 'sine', 0.035, 0);
    }
  }

  public playGearClunk(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(215, now + 0.32);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.38);
    this.playTone(76, 0.16, 'triangle', 0.18, 0.28);
    if (this.noiseBuffer) this.playNoiseBurst(320, 0.14, 0.14);
  }

  public playTouchdownScreech(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 6.5;
    bp.frequency.setValueAtTime(2600, now);
    bp.frequency.exponentialRampToValueAtTime(1450, now + 0.38);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.44);
    this.playTone(62, 0.26, 'sine', 0.24, 0);
  }

  public playBrakeHiss(durationSec = 0.65): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const dur = Math.max(0.2, Math.min(1.6, durationSec));
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);
    hp.frequency.exponentialRampToValueAtTime(1100, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + dur + 0.04);
  }

  public playDoorBeep(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.playTone(1380, 0.09, 'sine', 0.1, 0);
    this.playTone(1380, 0.09, 'sine', 0.1, 0.14);
    this.playTone(1380, 0.12, 'sine', 0.09, 0.28);
  }

  public playRailCrossingBell(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.playTone(1180, 0.22, 'triangle', 0.08, 0);
    this.playTone(2390, 0.14, 'sine', 0.045, 0);
    this.playTone(1180, 0.22, 'triangle', 0.075, 0.22);
    this.playTone(2390, 0.14, 'sine', 0.04, 0.22);
  }

  public playPantographSpark(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    this.playNoiseBurst(5800, 0.055, 0.085);
    this.playTone(3200, 0.04, 'square', 0.025, 0);
  }

  public playFastagBeep(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.playTone(1840, 0.075, 'sine', 0.11, 0);
    this.playTone(2460, 0.11, 'sine', 0.12, 0.085);
  }

  public playBumpThump(intensity = 0.7): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const lvl = Math.max(0.15, Math.min(1.2, intensity));
    this.playTone(84, 0.14, 'sine', 0.18 * lvl, 0);
    this.playTone(52, 0.18, 'triangle', 0.14 * lvl, 0.04);
    this.playNoiseBurst(260, 0.09, 0.11 * lvl);
  }

  public playSlideSwoosh(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.42);
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.48);
  }

  public playShipHorn(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = [92, 138, 184];
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(f === 92 ? 0.095 : 0.048, now + 0.18);
      g.gain.setValueAtTime(f === 92 ? 0.09 : 0.044, now + 1.15);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.9);
    }
  }

  public playLadderStep(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.playTone(540 + Math.random() * 90, 0.045, 'triangle', 0.06, 0);
    this.playTone(190, 0.055, 'sine', 0.05, 0.01);
  }

  public playPrayerWheelChime(isBell = false): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (isBell) {
      this.playTone(528, 1.45, 'sine', 0.14, 0);
      this.playTone(1056, 1.05, 'sine', 0.07, 0.01);
      this.playTone(1584, 0.72, 'triangle', 0.03, 0.02);
    } else {
      const notes = [432, 540, 648, 864];
      for (let i = 0; i < notes.length; i++) {
        this.playTone(notes[i], 0.52, 'sine', 0.07, i * 0.075);
      }
    }
  }

  public playBorderAlert(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.playTone(680, 0.09, 'triangle', 0.065, 0);
    this.playTone(520, 0.12, 'triangle', 0.065, 0.11);
  }

  public playFireworkLaunch(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.42);
    bp.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.48);
  }

  public playFireworkBoom(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    this.playNoiseBurst(420, 0.48, 0.22);
    this.playTone(96, 0.28, 'sine', 0.16, 0);
  }

  public playGrappleFire(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);
    this.playTone(1920, 0.08, 'square', 0.06, 0.12);
  }

  public playHoofStep(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.playTone(190, 0.045, 'triangle', 0.07, 0);
    this.playTone(255, 0.04, 'triangle', 0.055, 0.065);
  }

  public playBurnerFlame(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    this.playNoiseBurst(380, 0.26, 0.14);
  }

  public playRedAlertSiren(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.62;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.linearRampToValueAtTime(790, t + 0.34);
      osc.frequency.linearRampToValueAtTime(410, t + 0.58);
      osc2.frequency.setValueAtTime(210, t);
      osc2.frequency.linearRampToValueAtTime(395, t + 0.34);
      osc2.frequency.linearRampToValueAtTime(205, t + 0.58);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, t);
      filter.Q.value = 1.6;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.05);
      g.gain.setValueAtTime(0.15, t + 0.44);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.59);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + 0.6);
      osc2.stop(t + 0.6);
    }
  }

  public playBugleSalute(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    // Ceremonial rising brass bugle motif (C5 - E5 - G5 - C6 - G5 - C6)
    const notes: Array<{ f: number; t: number; d: number }> = [
      { f: 392.0, t: 0.0, d: 0.24 },
      { f: 523.25, t: 0.26, d: 0.24 },
      { f: 659.25, t: 0.52, d: 0.24 },
      { f: 783.99, t: 0.78, d: 0.42 },
      { f: 659.25, t: 1.24, d: 0.2 },
      { f: 1046.5, t: 1.46, d: 0.78 },
    ];
    for (const n of notes) {
      const start = now + n.t;
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, start);
      harm.frequency.setValueAtTime(n.f * 0.5, start);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2100, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.11, start + 0.045);
      g.gain.setValueAtTime(0.095, start + Math.max(0.06, n.d - 0.1));
      g.gain.exponentialRampToValueAtTime(0.001, start + n.d);
      osc.connect(lp);
      harm.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(start);
      harm.start(start);
      osc.stop(start + n.d + 0.03);
      harm.stop(start + n.d + 0.03);
    }
  }

  public playPhoneRing(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const bursts = [0, 0.16, 0.32, 0.62, 0.78];
    bursts.forEach((offset, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx % 2 === 0 ? 980 : 1240, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playShockwaveBoom(): void {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.62);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    sub.connect(g);
    g.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.72);
    if (this.noiseBuffer) {
      this.playNoiseBurst(260, 0.56, 0.24);
    }
  }

  public playSurfaceFootstep(surface: 'asphalt' | 'dirt' | 'water'): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const freq = surface === 'water' ? 920 : surface === 'dirt' ? 540 : 1280;
    const vol = surface === 'water' ? 0.08 : surface === 'dirt' ? 0.065 : 0.05;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * (0.9 + Math.random() * 0.2), now);
    filter.Q.value = surface === 'water' ? 1.1 : surface === 'dirt' ? 0.7 : 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (surface === 'water' ? 0.14 : 0.065));
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.16);
  }

  public playGlassShatter(intensity = 0.7): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.24, 0.08 + intensity * 0.14);
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.022 + Math.random() * 0.015;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2200 + Math.random() * 3400, t);
      osc.frequency.exponentialRampToValueAtTime(900 + Math.random() * 800, t + 0.08);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * (0.5 + Math.random() * 0.5), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.1);
    }
    if (this.noiseBuffer) {
      this.playNoiseBurst(3800, 0.18, vol * 0.85);
    }
  }

  public playMetalCrunch(intensity = 0.8): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.32, 0.1 + intensity * 0.18);
    const thud = this.ctx.createOscillator();
    thud.type = 'sawtooth';
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(vol, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    thud.connect(tg);
    tg.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.26);
    if (this.noiseBuffer) {
      this.playNoiseBurst(920, 0.24, vol * 0.72);
    }
  }

  public playRicochet(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const startF = 1650 + Math.random() * 900;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(480 + Math.random() * 240, now + 0.18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playShellClink(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime + 0.18 + Math.random() * 0.12;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(4200 + Math.random() * 1400, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.032, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playTireBlowout(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playTone(85, 0.12, 'sawtooth', 0.25, 0);
    this.playTone(45, 0.18, 'triangle', 0.28, 0.04);
    if (this.noiseBuffer) {
      this.playNoiseBurst(1800, 0.38, 0.22);
    }
  }

  public playPuriCrunch(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.018;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(3200 + Math.random() * 2200, t);
      osc.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  public playGulalBurst(): void {
    if (this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(600, now + 0.35);
    bp.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.4);
  }

  public playPatakaBlast(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    // Crackling sparks before the explosion
    for (let i = 0; i < 5; i++) {
      this.playTone(2800 + i * 400, 0.03, 'square', 0.06, i * 0.04);
    }
    // Main boom
    const thud = this.ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(160, now + 0.2);
    thud.frequency.exponentialRampToValueAtTime(35, now + 0.65);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.35, now + 0.2);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    thud.connect(tg);
    tg.connect(this.sfxGain);
    thud.start(now + 0.2);
    thud.stop(now + 0.75);
    if (this.noiseBuffer) {
      const noiseSrc = this.ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, now + 0.2);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now + 0.2);
      ng.gain.linearRampToValueAtTime(0.28, now + 0.215);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      noiseSrc.connect(filter);
      filter.connect(ng);
      ng.connect(this.sfxGain);
      noiseSrc.start(now + 0.2);
      noiseSrc.stop(now + 0.58);
    }
  }

  public playBollywoodHorn(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const chords = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 fanfare
    chords.forEach((freq, idx) => {
      this.playTone(freq, 0.28, 'sawtooth', 0.12, idx * 0.08);
    });
  }

  public playCityGunEcho(silenced = false): void {
    if (silenced || this.muted || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime + 0.11;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.55);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.65);
  }

  public playSirenDopplerPass(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.linearRampToValueAtTime(840, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(520, now + 1.05);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 1.15);
  }

  public playUpiSuccess(): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [880, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playDesiMusicalHorn(index: number): void {
    this.init();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const tunes: number[][][] = [
      // Nagin-style brass
      [[440, 0], [493.88, 0.09], [523.25, 0.18], [493.88, 0.27], [440, 0.36], [392, 0.45], [440, 0.54]],
      // Dhoom-style airhorn riff
      [[329.63, 0], [392, 0.11], [440, 0.22], [392, 0.33], [523.25, 0.46]],
      // Baraat dholki double-blast pressure horn
      [[261.63, 0], [329.63, 0.07], [392, 0.14], [523.25, 0.24], [392, 0.36], [523.25, 0.46]],
      // Heavy highway dual pressure truck horn
      [[174.61, 0], [220, 0], [174.61, 0.22], [220, 0.22]],
    ];
    const seq = tunes[Math.abs(index) % tunes.length];
    seq.forEach(([f, t]) => this.playTone(f, 0.14, 'sawtooth', 0.1, t));
  }

  public playSpaceRocketLiftoff(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 2.8);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.4);
    g.gain.exponentialRampToValueAtTime(0.01, now + 4.4);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 4.5);
    this.playTone(58, 2.2, 'sawtooth', 0.12, 0);
  }

  public playMoonFootstep(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.16);
  }

  public playFlagPlant(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
      this.playTone(f, 0.36, 'triangle', 0.12, idx * 0.09);
    });
  }

  public playPunctureRepair(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playTone(620, 0.11, 'square', 0.08, 0);
    this.playTone(760, 0.11, 'square', 0.08, 0.16);
    this.playTone(900, 0.14, 'square', 0.08, 0.32);
  }

  public playTrunkBassDrop(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(64, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.34);
    this.playTone(92, 0.12, 'triangle', 0.09, 0);
  }

  public playKabaddiWhistle(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playTone(2350, 0.16, 'sine', 0.08, 0);
    this.playTone(2550, 0.12, 'sine', 0.07, 0.08);
    this.playTone(2420, 0.2, 'sine', 0.08, 0.18);
  }

  public playBossKoImpact(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playTone(54, 0.55, 'sawtooth', 0.18, 0);
    [130.81, 196.0, 261.63, 392.0].forEach((f, idx) => {
      this.playTone(f, 0.42, 'triangle', 0.12, 0.05 + idx * 0.06);
    });
  }

  public playRampDeploy(): void {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playTone(220, 0.1, 'square', 0.09, 0);
    this.playTone(340, 0.12, 'triangle', 0.11, 0.06);
  }

  public dispose(): void {
    try {
      this.clearCustomPlaylist();
      this.customAudioEl = null;
      if (this.radioTimer !== null) {
        window.clearInterval(this.radioTimer);
        this.radioTimer = null;
      }
      if (this.ctx) {
        void this.ctx.close();
        this.ctx = null;
      }
      this.masterGain = null;
      this.bassFilter = null;
      this.sfxGain = null;
      this.ambienceGain = null;
      this.engineOsc = null;
      this.engineSubOsc = null;
      this.engineGain = null;
      this.driftGain = null;
      this.rainGain = null;
      this.windGain = null;
      this.surfGain = null;
      this.cityGain = null;
      this.radioGain = null;
      this.noiseBuffer = null;
      this.initialized = false;
    } catch {
      // ignore
    }
  }
}

export const gameAudio = new GameAudioEngine();
