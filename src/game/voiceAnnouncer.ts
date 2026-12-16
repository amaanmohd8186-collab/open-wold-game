// Offline Hindi/English voice announcer using the browser's built-in SpeechSynthesis API.
// Zero network requests, zero downloads, fully guarded for unsupported/sandboxed browsers.

const VOICE_MUTE_KEY = 'leonida_voice_muted_v1';

export type VoicePriority = 'low' | 'normal' | 'high';

export class VoiceAnnouncer {
  private muted = false;
  private globalMuted = false;
  private voices: SpeechSynthesisVoice[] = [];
  private lastSpokenAt = 0;
  private lastCategoryAt = new Map<string, number>();
  private voicesListenerAttached = false;
  private disposed = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(VOICE_MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    this.loadVoices();
  }

  private getSynth(): SpeechSynthesis | null {
    if (this.disposed || typeof window === 'undefined') return null;
    try {
      return 'speechSynthesis' in window && window.speechSynthesis ? window.speechSynthesis : null;
    } catch {
      return null;
    }
  }

  private handleVoicesChanged = (): void => {
    const synth = this.getSynth();
    if (!synth) return;
    try {
      this.voices = synth.getVoices() || [];
    } catch {
      this.voices = [];
    }
  };

  private loadVoices(): void {
    const synth = this.getSynth();
    if (!synth) return;
    this.handleVoicesChanged();
    if (!this.voicesListenerAttached && typeof synth.addEventListener === 'function') {
      try {
        synth.addEventListener('voiceschanged', this.handleVoicesChanged);
        this.voicesListenerAttached = true;
      } catch {
        // Ignore browsers without addEventListener on speechSynthesis
      }
    }
  }

  private pickVoice(preferHindi: boolean): SpeechSynthesisVoice | null {
    if (this.voices.length === 0) this.handleVoicesChanged();
    if (this.voices.length === 0) return null;
    const find = (prefix: string) =>
      this.voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
    if (preferHindi) {
      return find('hi-in') || find('hi') || find('en-in') || find('en-us') || find('en') || null;
    }
    return find('en-in') || find('hi-in') || find('en-us') || find('en-gb') || find('en') || null;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(VOICE_MUTE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
    if (muted) this.stop();
  }

  public toggleMuted(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted && !this.globalMuted) {
      this.speak('Voice announcements chalu ho gaye hain.', {
        category: 'toggle',
        priority: 'high',
        preferHindi: true,
        cooldownMs: 400,
      });
    }
    return this.muted;
  }

  public setGlobalMuted(muted: boolean): void {
    this.globalMuted = muted;
    if (muted) this.stop();
  }

  public speak(
    text: string,
    opts?: {
      category?: string;
      priority?: VoicePriority;
      preferHindi?: boolean;
      rate?: number;
      pitch?: number;
      volume?: number;
      cooldownMs?: number;
    }
  ): void {
    if (this.muted || this.globalMuted || this.disposed) return;
    const clean = text.trim();
    if (!clean) return;
    const synth = this.getSynth();
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;

    const now = performance.now();
    const priority: VoicePriority = opts?.priority ?? 'normal';
    const category = opts?.category ?? 'general';
    const cooldownMs = opts?.cooldownMs ?? (priority === 'high' ? 1400 : priority === 'normal' ? 3200 : 5200);

    const lastCat = this.lastCategoryAt.get(category) ?? 0;
    if (now - lastCat < cooldownMs) return;

    if (priority === 'low' && (synth.speaking || now - this.lastSpokenAt < 2600)) return;
    if (priority === 'normal' && synth.speaking && now - this.lastSpokenAt < 2200) return;

    try {
      if (priority === 'high' && (synth.speaking || synth.pending)) {
        synth.cancel();
      }
      const utter = new SpeechSynthesisUtterance(clean);
      const preferHindi = opts?.preferHindi ?? true;
      const voice = this.pickVoice(preferHindi);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = preferHindi ? 'en-IN' : 'en-US';
      }
      utter.rate = opts?.rate ?? 1.02;
      utter.pitch = opts?.pitch ?? 1.0;
      utter.volume = Math.max(0.15, Math.min(1, opts?.volume ?? 0.85));
      this.lastSpokenAt = now;
      this.lastCategoryAt.set(category, now);
      synth.speak(utter);
    } catch {
      // Never break gameplay on speech synthesis errors
    }
  }

  public announceStation(destLabel: string, phase: 'boarding' | 'departing' | 'arrived' | 'ticket'): void {
    if (phase === 'ticket') {
      this.speak(`Yatri kripya dhyan dein. ${destLabel} Vande Bharat Express ka ticket confirm ho gaya hai.`, {
        category: 'station',
        priority: 'high',
        preferHindi: true,
        rate: 0.98,
      });
    } else if (phase === 'boarding') {
      this.speak(`Yatri kripya dhyan dein. ${destLabel} jaane wali Vande Bharat Express platform ek par khadi hai.`, {
        category: 'station',
        priority: 'normal',
        preferHindi: true,
        rate: 0.96,
      });
    } else if (phase === 'departing') {
      this.speak(`Vande Bharat Express ${destLabel} ke liye rawana ho rahi hai. Darwaze band ho rahe hain.`, {
        category: 'station',
        priority: 'normal',
        preferHindi: true,
        rate: 0.98,
      });
    } else {
      this.speak(`${destLabel} junction par aapka swagat hai. Kripya apna saman check karke utrein.`, {
        category: 'station',
        priority: 'high',
        preferHindi: true,
        rate: 0.98,
      });
    }
  }

  public announceAirport(destLabel: string, phase: 'checkin' | 'boarding' | 'takeoff' | 'landed'): void {
    if (phase === 'checkin') {
      this.speak(`Attention passengers. Boarding pass issued for Air Bharat flight to ${destLabel}.`, {
        category: 'airport',
        priority: 'high',
        preferHindi: false,
        rate: 0.96,
      });
    } else if (phase === 'boarding') {
      this.speak(`Final boarding call for flight to ${destLabel}. Please proceed to gate one.`, {
        category: 'airport',
        priority: 'normal',
        preferHindi: false,
        rate: 0.96,
      });
    } else if (phase === 'takeoff') {
      this.speak(`Cabin crew, prepare for takeoff. Next stop, ${destLabel}.`, {
        category: 'airport',
        priority: 'normal',
        preferHindi: false,
        rate: 0.98,
      });
    } else {
      this.speak(`Welcome to ${destLabel}. Thank you for flying Air Bharat.`, {
        category: 'airport',
        priority: 'high',
        preferHindi: false,
        rate: 0.98,
      });
    }
  }

  public announceTransit(
    mode: 'bus' | 'cruise',
    destLabel: string,
    phase: 'ticket' | 'boarding' | 'departing' | 'arrived'
  ): void {
    if (mode === 'bus') {
      if (phase === 'ticket') {
        this.speak(`Bharat Volvo A C Sleeper ka ticket ${destLabel} ke liye confirm hai. Bay number do par aaiye.`, {
          category: 'transit',
          priority: 'high',
          preferHindi: true,
        });
      } else if (phase === 'boarding') {
        this.speak(`${destLabel} Volvo A C bus boarding shuru ho gayi hai. Kripya apni seat par baithein.`, {
          category: 'transit',
          priority: 'normal',
          preferHindi: true,
        });
      } else if (phase === 'departing') {
        this.speak(`Volvo express ${destLabel} highway ke liye chal padi hai. Shubh yatra.`, {
          category: 'transit',
          priority: 'normal',
          preferHindi: true,
        });
      } else {
        this.speak(`${destLabel} I S B T bus stand aa gaya hai. Aapki yatra mangalmay ho.`, {
          category: 'transit',
          priority: 'high',
          preferHindi: true,
        });
      }
    } else {
      if (phase === 'ticket') {
        this.speak(`Welcome aboard Sagarika Luxury Cruise to ${destLabel}. Please proceed to Jetty One.`, {
          category: 'transit',
          priority: 'high',
          preferHindi: false,
          rate: 0.95,
        });
      } else if (phase === 'boarding') {
        this.speak(`Sagarika Cruise boarding now for ${destLabel}. Enjoy the sea breeze.`, {
          category: 'transit',
          priority: 'normal',
          preferHindi: false,
          rate: 0.95,
        });
      } else if (phase === 'departing') {
        this.speak(`Anchors aweigh! Setting sail for ${destLabel}.`, {
          category: 'transit',
          priority: 'normal',
          preferHindi: false,
          rate: 0.95,
        });
      } else {
        this.speak(`We have docked at ${destLabel} Harbour. Welcome ashore.`, {
          category: 'transit',
          priority: 'high',
          preferHindi: false,
          rate: 0.95,
        });
      }
    }
  }

  public announcePolice(
    kind: 'dispatch' | 'roadblock' | 'spikes' | 'witness' | 'surrender' | 'bribe' | 'cleared'
  ): void {
    const lines: Record<typeof kind, string> = {
      dispatch: 'All units! Suspect spotted. Picha karo aur ghera bandi karo!',
      roadblock: 'Control room! Aage roadblock aur spike strip laga di gayi hai.',
      spikes: 'Suspect ke tyre puncture ho gaye hain! Move in!',
      witness: 'Arre! Koi police ko phone kar raha hai! Jaldi roko!',
      surrender: 'Haath upar! Thana le chalo, fine bhar kar chhod diya jayega.',
      bribe: 'Theek hai bhai, is baar jaane de rahe hain. Sambhal kar chalna.',
      cleared: 'All units stand down. Suspect nazar se gayab ho gaya hai.',
    };
    this.speak(lines[kind], {
      category: 'police',
      priority: kind === 'surrender' || kind === 'bribe' || kind === 'dispatch' ? 'high' : 'normal',
      preferHindi: true,
      rate: 1.08,
      pitch: 0.92,
      cooldownMs: 3600,
    });
  }

  public announceHeist(line: string, priority: VoicePriority = 'high'): void {
    this.speak(line, {
      category: 'heist',
      priority,
      preferHindi: true,
      rate: 1.04,
      cooldownMs: 1800,
    });
  }

  public announceEvent(line: string): void {
    this.speak(line, {
      category: 'event',
      priority: 'normal',
      preferHindi: true,
      rate: 1.03,
      cooldownMs: 4200,
    });
  }

  public announceNpc(kind: 'greet' | 'threaten' | 'rob' | 'intimidate' | 'film'): void {
    const pool: Record<typeof kind, string[]> = {
      greet: ['Namaste bhai! Kya haal hain?', 'Are waah, bilkul hero lag rahe ho!', 'Ram Ram ji!'],
      threaten: ['Bachao! Mujhe mat maarna!', 'Arre baap re, chhod do mujhe!'],
      rob: ['Ye lo saara cash, bas jaane do!', 'Please! Mera purse mat lo!'],
      intimidate: ['Theek hai, phone rakh raha hoon! Kisi ko nahi bolunga!'],
      film: ['Bhai kya stunt tha! Reel viral ho jayegi!'],
    };
    const arr = pool[kind];
    const line = arr[Math.floor(Math.random() * arr.length)];
    this.speak(line, {
      category: `npc_${kind}`,
      priority: kind === 'film' ? 'low' : 'normal',
      preferHindi: true,
      rate: kind === 'threaten' || kind === 'rob' ? 1.15 : 1.02,
      pitch: kind === 'threaten' ? 1.12 : 1.0,
      cooldownMs: kind === 'film' ? 7500 : 1800,
    });
  }

  public stop(): void {
    const synth = this.getSynth();
    if (!synth) return;
    try {
      synth.cancel();
    } catch {
      // Ignore
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.stop();
    const synth = this.getSynth();
    if (synth && this.voicesListenerAttached && typeof synth.removeEventListener === 'function') {
      try {
        synth.removeEventListener('voiceschanged', this.handleVoicesChanged);
      } catch {
        // Ignore
      }
    }
    this.voicesListenerAttached = false;
  }
}
