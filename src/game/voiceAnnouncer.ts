// Voice announcer with automatic ElevenLabs custom MP3 support (/public/voices/*.mp3)
// and graceful fallback to the browser's built-in SpeechSynthesis API.

const VOICE_MUTE_KEY = 'leonida_voice_muted_v1';

export type VoicePriority = 'low' | 'normal' | 'high';

const VOICE_CLIP_LOOKUP: Record<string, string> = {
  'all units! suspect spotted. picha karo aur ghera bandi karo!': 'police_dispatch',
  'control room! aage roadblock aur spike strip laga di gayi hai.': 'police_roadblock',
  'suspect ke tyre puncture ho gaye hain! move in!': 'police_spikes',
  'arre! koi police ko phone kar raha hai! jaldi roko!': 'police_witness',
  'haath upar! thana le chalo, fine bhar kar chhod diya jayega.': 'police_surrender',
  'theek hai bhai, is baar jaane de rahe hain. sambhal kar chalna.': 'police_bribe',
  'all units stand down. suspect nazar se gayab ho gaya hai.': 'police_cleared',
  'arey! nakabandi tod di! police peeche lag gayi hai!': 'police_nakabandi',
  'dhyan se! speed camera se e-challan kat gaya hai.': 'police_echallan',
  'checking complete. bharat upi se fine clear ho gaya.': 'police_checking_done',
  'namaste bhai! kya haal hain?': 'npc_greet_1',
  'are waah, bilkul hero lag rahe ho!': 'npc_greet_2',
  'ram ram ji!': 'npc_greet_3',
  'bachao! mujhe mat maarna!': 'npc_threaten_1',
  'arre baap re, chhod do mujhe!': 'npc_threaten_2',
  'ye lo saara cash, bas jaane do!': 'npc_rob_1',
  'please! mera purse mat lo!': 'npc_rob_2',
  'theek hai, phone rakh raha hoon! kisi ko nahi bolunga!': 'npc_intimidate',
  'bhai kya stunt tha! reel viral ho jayegi!': 'npc_film',
  'haath upar! jaldi saara cash bag mein daalo!': 'npc_holdup',
  'gaadi bilkul chamak gayi hai! safe drive karein.': 'street_carwash',
  'shabash! chhupa hua khazana mil gaya!': 'street_treasure',
  'atm se paanch sau rupaye nikal gaye.': 'street_atm',
  'delivery complete! bharat upi par tip aa gayi.': 'street_delivery',
  'puncture ban gaya bhai! gaadi ready hai.': 'street_puncture',
  'wah! garam cutting chai pi kar maza aa gaya!': 'street_chai',
  'voice announcements chalu ho gaye hain.': 'voice_on',
  'getaway car ready hai! ab vault ke paas jaakar breach karo!': 'heist_car_ready',
  'silent hack chal raha hai... thoda intezar karo!': 'heist_hack',
  'vault udd gaya! paisa le kar safehouse bhaago!': 'heist_breach_loud',
  'vault khul gaya! chup-chaap drop-off par pahucho!': 'heist_breach_stealth',
  'vikram six launchpad ready hai! rocket dabakar chaand par jayein.': 'space_ready',
  'three, two, one... liftoff! rocket antariksh ki taraf badh raha hai!': 'space_liftoff',
  'hum antariksh mein pahunch gaye! poora solar system dekhein ya chaand par land karein.': 'space_orbit',
  'mubarak ho! hum chaand par land kar chuke hain!': 'space_moon_land',
  'chaand par bharat ka tiranga lehra gaya! jai hind!': 'space_flag',
  'bharat mein wapsi mubarak ho!': 'space_return',
  'shandar selfie! postcard album mein save ho gayi hai.': 'space_selfie',
  'baraat dj truck hijack ho gaya! nacho aur bhaago!': 'empire_baraat_hijack',
  'armored cash convoy highway par nikal chuka hai! gher lo!': 'empire_convoy',
  'alert! rival gang tumhare mohalla turf par raid kar rahi hai!': 'empire_raid',
  'bho-kaata! patang kat gayi!': 'empire_bhokaata',
  'delivery aur contract safal! bharat upi par bonus aa gaya!': 'empire_contract_done',
  'akash diya sky lanterns aasman mein chhod diye gaye hain!': 'empire_lanterns',
  'savdhaan! underworld boss maidan mein utar aaya hai!': 'boss_spawn',
  'khatam! underworld boss knockout ho gaya!': 'boss_ko',
  'kabaddi kabaddi! defenders ko chhu kar wapas line par aao!': 'kabaddi_raid',
};

const BUILTIN_VOICE_FILES: Record<string, string> = {
  voice_on: '/assets/aistudio/Bighnesh-king-2027-01-01-20-45-Voice-announcements-chalu-ho-gaye-hain_fbbad81e.mp3',
  street_puncture: '/assets/aistudio/Bighnesh-king-2027-01-01-20-44-Puncture-ban-gaya-bhai_-Gaadi-ready-hai_f1125d79.mp3',
  street_delivery: '/assets/aistudio/Bighnesh-king-2027-01-01-20-44-Delivery-complete_-Bharat-UPI-par-tip-aa-gayi_3d5b964a.mp3',
  street_atm: '/assets/aistudio/Bighnesh-king-2027-01-01-20-43-ATM-se-paanch-sau-rupaye-nikal-gaye_7f25c7f6.mp3',
  street_treasure: '/assets/aistudio/Bighnesh-king-2027-01-01-20-43-Shabash_-Chhupa-hua-khazana-mil-gaya__65cb5417.mp3',
  street_carwash: '/assets/aistudio/Bighnesh-king-2027-01-01-20-42-Gaadi-bilkul-chamak-gayi-hai_-Safe-drive-karein_cf4e8621.mp3',
  npc_holdup: '/assets/aistudio/salman-khan-2027-01-01-20-38-Haath-upar_-Jaldi-saara-cash-bag-mein-daalo__c23584eb.mp3',
  npc_film: '/assets/aistudio/salman-khan-2027-01-01-20-38-Bhai-kya-stunt-tha_-Reel-viral-ho-jayegi__162ec95d.mp3',
  npc_intimidate: '/assets/aistudio/salman-khan-2027-01-01-20-37-Theek-hai_-phone-rakh-raha-hoon_-Kisi-ko-nahi-bo_b5518705.mp3',
  npc_rob_2: '/assets/aistudio/salman-khan-2027-01-01-20-37-Please_-Mera-purse-mat-lo__19f6a189.mp3',
  npc_rob_1: '/assets/aistudio/salman-khan-2027-01-01-20-36-Ye-lo-saara-cash_-bas-jaane-do__712513f4.mp3',
  npc_threaten_2: '/assets/aistudio/Narendra-Modi-2027-01-01-20-35-Arre-baap-re_-chhod-do-mujhe__68c22cfc.mp3',
  npc_greet_3: '/assets/aistudio/Narendra-Modi-2027-01-01-20-34-Ram-Ram-ji__5ae6f895.mp3',
  npc_greet_2: '/assets/aistudio/Narendra-Modi-2027-01-01-20-34-Are-waah_-bilkul-hero-lag-rahe-ho__85dcb8b0.mp3',
  npc_greet_1: '/assets/aistudio/Narendra-Modi-2027-01-01-20-33-Namaste-bhai_-Kya-haal-hain_387cdd4b.mp3',
  police_checking_done: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-29-Checking-complete.-Bharat-UPI-se-fine-clear-ho-g_9a07d756.mp3',
  police_echallan: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-28-Dhyan-se_-Speed-camera-se-E-Challan-kat-gaya-hai_d294f055.mp3',
  police_nakabandi: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-28-Arey_-Nakabandi-tod-di_-Police-peeche-lag-gayi-h_1f12e54e.mp3',
  police_cleared: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-27-All-units-stand-down.-Suspect-nazar-se-gayab-ho_7564c885.mp3',
  police_surrender: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-26-Haath-upar_-Thana-le-chalo_-fine-bhar-kar-chhod_6ffe8a02.mp3',
  police_witness: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-26-Arre_-Koi-police-ko-phone-kar-raha-hai_-Jaldi-ro_a84cc06a.mp3',
  police_spikes: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-25-Suspect-ke-tyre-puncture-ho-gaye-hain_-Move-in__0013b534.mp3',
  police_roadblock: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-25-Control-room_-Aage-roadblock-aur-spike-strip-lag_ea26053b.mp3',
  police_dispatch: '/assets/aistudio/____-____-anuj-and-dn-Yadav-2027-01-01-20-16-All-units_-Suspect-spotted.-Picha-karo-aur-ghera_2613edb9.mp3',
};

export class VoiceAnnouncer {
  private muted = false;
  private globalMuted = false;
  private voices: SpeechSynthesisVoice[] = [];
  private lastSpokenAt = 0;
  private lastCategoryAt = new Map<string, number>();
  private voicesListenerAttached = false;
  private disposed = false;
  private customClips = new Set<string>(Object.keys(BUILTIN_VOICE_FILES));
  private activeAudio: HTMLAudioElement | null = null;
  private manifestLoaded = false;
  private failedClips = new Set<string>();

  constructor() {
    try {
      this.muted = localStorage.getItem(VOICE_MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    this.loadVoices();
    void this.loadCustomManifest();
  }

  private async loadCustomManifest(): Promise<void> {
    if (this.manifestLoaded || this.disposed || typeof fetch !== 'function') return;
    this.manifestLoaded = true;
    try {
      const res = await fetch('/voices/manifest.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const data = (await res.json()) as { clips?: unknown };
      if (Array.isArray(data?.clips)) {
        for (const id of data.clips) {
          if (typeof id === 'string' && /^[a-z0-9_-]{1,64}$/i.test(id.trim())) {
            this.customClips.add(id.trim().toLowerCase());
          }
        }
      }
    } catch {
      // Optional custom MP3 manifest; ignore cleanly if unavailable
    }
  }

  private tryPlayCustomClip(clipId: string, priority: VoicePriority, volume: number): boolean {
    if (
      this.disposed ||
      this.failedClips.has(clipId) ||
      !this.customClips.has(clipId) ||
      typeof Audio === 'undefined'
    ) {
      return false;
    }
    const url = BUILTIN_VOICE_FILES[clipId] ?? `/voices/${clipId}.mp3`;
    try {
      if (priority === 'high' && this.activeAudio) {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
        this.activeAudio = null;
      } else if (priority === 'low' && this.activeAudio && !this.activeAudio.ended && !this.activeAudio.paused) {
        return true;
      }
      const audio = new Audio(url);
      audio.volume = Math.max(0.15, Math.min(1, volume));
      audio.onended = () => {
        if (this.activeAudio === audio) this.activeAudio = null;
      };
      audio.onerror = () => {
        this.failedClips.add(clipId);
        if (this.activeAudio === audio) this.activeAudio = null;
      };
      this.activeAudio = audio;
      void audio.play().catch(() => {
        if (this.activeAudio === audio) this.activeAudio = null;
      });
      return true;
    } catch {
      return false;
    }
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

  public playClipById(clipId: string, volume = 0.9, priority: VoicePriority = 'high'): boolean {
    if (this.muted || this.globalMuted || this.disposed) return false;
    return this.tryPlayCustomClip(clipId.toLowerCase(), priority, volume);
  }

  public speak(
    text: string,
    opts?: {
      clipId?: string;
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

    const now = performance.now();
    const priority: VoicePriority = opts?.priority ?? 'normal';
    const category = opts?.category ?? 'general';
    const cooldownMs = opts?.cooldownMs ?? (priority === 'high' ? 1400 : priority === 'normal' ? 3200 : 5200);

    const lastCat = this.lastCategoryAt.get(category) ?? 0;
    if (now - lastCat < cooldownMs) return;

    const mappedClip = opts?.clipId?.toLowerCase() ?? VOICE_CLIP_LOOKUP[clean.toLowerCase()];
    if (mappedClip && this.tryPlayCustomClip(mappedClip, priority, opts?.volume ?? 0.9)) {
      this.lastSpokenAt = now;
      this.lastCategoryAt.set(category, now);
      return;
    }

    const synth = this.getSynth();
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;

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
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore
      }
      this.activeAudio = null;
    }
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
