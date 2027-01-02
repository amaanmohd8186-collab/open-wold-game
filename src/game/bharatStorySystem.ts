export type StoryAct = 1 | 2 | 3;

export type StoryEndingId = 'duty' | 'kingpin' | 'farar';

export interface StoryChoice {
  id: string;
  label: string;
  subtitle: string;
  trustDelta: number;
  cashDelta: number;
  respectDelta: number;
  replySpeaker: string;
  replyLine: string;
}

export interface StoryCallLine {
  speaker: string;
  role: string;
  text: string;
}

export interface StoryChapter {
  id: number;
  act: StoryAct;
  actTitle: string;
  title: string;
  hindiTag: string;
  villainCard?: {
    name: string;
    alias: string;
    quote: string;
  };
  summary: string;
  objective: string;
  locationName: string;
  targetX: number;
  targetZ: number;
  rewardCash: number;
  rewardRespect: number;
  autoLaunch?: 'meter_down' | 'isro' | 'mela';
  callLines: StoryCallLine[];
  choice?: {
    prompt: string;
    options: [StoryChoice, StoryChoice];
  };
  completionLine: string;
}

export interface StoryEndingDef {
  id: StoryEndingId;
  title: string;
  hindiTitle: string;
  badge: string;
  summary: string;
  bonusCash: number;
  bonusRespect: number;
}

export interface StoryUiState {
  started: boolean;
  currentChapterIndex: number;
  completedIds: number[];
  trust: number; // 0..100 (Arjun <-> Kavya bond)
  familyVengeance: number; // 0..100 (emotional stake)
  kingpinPower: number; // 0..100 (underworld grip)
  activeChapter: StoryChapter | null;
  distToTargetM: number;
  introCardOpen: boolean;
  callOpen: boolean;
  choiceMadeForChapter: boolean;
  endingModalOpen: boolean;
  selectedEnding: StoryEndingId | null;
  lastReply: { speaker: string; text: string } | null;
  journalOpen: boolean;
}

export interface StoryCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onAddRespect: (amount: number) => void;
  onSetWaypoint: (x: number, z: number, label: string) => void;
  onTeleportTo: (x: number, z: number, label: string) => void;
  onLaunchMeterDown: () => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onSpeakHindi: (text: string) => void;
  onPlayDing: () => void;
  onTrustChanged?: (trust: number) => void;
}

export const STORY_ENDINGS: StoryEndingDef[] = [
  {
    id: 'duty',
    title: 'DUTY & PARIVAAR',
    hindiTitle: 'कर्तव्य और सम्मान',
    badge: 'GOOD ENDING',
    summary:
      'Arjun aur Kavya ne Vikram aur corrupt netaon ko ISRO live feed par expose kar diya. Prof. Nair aur Rohan ka naam saaf hua, aur dono ko Bharat ka sabse bada honour mila.',
    bonusCash: 50000,
    bonusRespect: 500,
  },
  {
    id: 'kingpin',
    title: 'MUMBAI KINGPIN',
    hindiTitle: 'गली का बादशाह',
    badge: 'VICE CITY ENDING',
    summary:
      'Purani gully se nikal kar Arjun ne Vikram ki poori syndicate apni mutthi me kar li. Dadar se Marine Drive tak ab ek hi naam chalta hai — Bade Sahab.',
    bonusCash: 125000,
    bonusRespect: 800,
  },
  {
    id: 'farar',
    title: 'FARAR: HUM DONO',
    hindiTitle: 'फरार — दुनिया से दूर',
    badge: 'BONNIE & CLYDE ENDING',
    summary:
      'System, dushman aur syndicate sab peeche chhoot gaye. Vault ka paisa aur secret satellite drive lekar Arjun aur Kavya ek saath samundar paar gaayab ho gaye.',
    bonusCash: 85000,
    bonusRespect: 400,
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 1,
    act: 1,
    actTitle: 'ACT I · CHAWL SE SHURUAT',
    title: 'Meter Down, Sapne Up',
    hindiTag: 'जब अपने ही छत छीन लें, तब गली साथ देती है',
    villainCard: {
      name: 'ARJUN & KAVYA',
      alias: 'Suspended Agents · Underdog Duo',
      quote: 'Na badge bacha, na bank balance — bas ek auto aur ek-dusre ka bharosa.',
    },
    summary:
      'Jhoote ilzaam ke baad Major Arjun aur Agent Kavya suspend ho gaye. Arjun ke bhai Rohan ka ilaaj aur chhup kar zinda rehne ke liye dono Mumbai me Meter Down auto chala rahe hain.',
    objective: 'Dadar–Thane Mumbai gully me auto chalao aur informant drop point tak pahuncho.',
    locationName: 'Mumbai Amrutulya Chai Naka',
    targetX: -74,
    targetZ: -12,
    rewardCash: 3500,
    rewardRespect: 120,
    autoLaunch: 'meter_down',
    callLines: [
      {
        speaker: 'Kavya Nair',
        role: 'Partner · Encrypted Line',
        text: 'Arjun, agency ne saare account freeze kar diye. Aaj se ye kaali-peeli nahi, apna yellow-green auto hi apna shelter hai.',
      },
      {
        speaker: 'Major Arjun',
        role: 'Ex-Special Ops',
        text: 'Fikar mat kar. Rohan ki fees aur sach dono isi gully se nikalenge. Amrutulya Naka pe khabri wait kar raha hai.',
      },
    ],
    choice: {
      prompt: 'Chai Naka par ek local goonda driver se hafta maang raha hai:',
      options: [
        {
          id: 'ch1_fight',
          label: 'Use Sabak Sikhao',
          subtitle: 'Gully respect & Kavya trust badhega',
          trustDelta: 12,
          cashDelta: 800,
          respectDelta: 90,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Wah heavy driver! Poori gully dekh rahi thi — ab log hume jaanenge.',
        },
        {
          id: 'ch1_pay',
          label: 'Chupchaap Hafta Do',
          subtitle: 'Cover safe rahega, thoda cash jayega',
          trustDelta: -4,
          cashDelta: -500,
          respectDelta: 25,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Smart move, abhi hum low-profile rehna hai. Baad me hisaab karenge.',
        },
      ],
    },
    completionLine: 'Pehla kadam pura! Khabri ne Inspector Patil ka naam aur ek laal diary ka suraag diya.',
  },
  {
    id: 2,
    act: 1,
    actTitle: 'ACT I · CHAWL SE SHURUAT',
    title: 'Laal Diary & Inspector Patil',
    hindiTag: 'जिस वर्दी से उम्मीद थी, वही बिकी हुई है',
    villainCard: {
      name: 'INSPECTOR PATIL',
      alias: 'Corrupt Crime Branch Officer',
      quote: 'Mumbai me sach nahi, sirf rate card chalta hai beta.',
    },
    summary:
      'Khabri ki jaankari se pata chalta hai ki frame karne me corrupt Inspector Patil shaamil tha — aur usi ke paas Prof. Nair (Kavya ke pita) ki gaayab file hai.',
    objective: 'Central City junction par Inspector Patil ke rendezvous point tak pahuncho.',
    locationName: 'Central Chowk Precinct',
    targetX: 0,
    targetZ: 28,
    rewardCash: 5500,
    rewardRespect: 160,
    callLines: [
      {
        speaker: 'Inspector Patil',
        role: 'Crime Branch',
        text: 'Arjun beta, zyaada hero mat ban. Tera bhai hospital me hai aur tera dossier mere table pe. Chupchaap nikal ja!',
      },
      {
        speaker: 'Kavya Nair',
        role: 'Partner · Encrypted Line',
        text: 'Mere baba ki diary usi ke paas hai! Aaj baat sirf mission ki nahi, apne parivaar ki hai.',
      },
    ],
    choice: {
      prompt: 'Inspector Patil deal offer kar raha hai — file chahiye ya uska network todo?',
      options: [
        {
          id: 'ch2_bribe',
          label: 'Bribe Dekar File Lo',
          subtitle: 'Jaldi file milegi, risk kam (-₹1,200)',
          trustDelta: 6,
          cashDelta: -1200,
          respectDelta: 40,
          replySpeaker: 'Inspector Patil',
          replyLine: 'Shabaash! Sahi samjhe. Ye lo diary — ab mujhse door rehna.',
        },
        {
          id: 'ch2_threaten',
          label: 'Expose Ki Dhamki Do',
          subtitle: 'Power & revenge feel (+₹1,500 recovered)',
          trustDelta: 10,
          cashDelta: 1500,
          respectDelta: 120,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Ab Patil kaap raha hai! File ke peeche ek bada naam hai — "Bade Bhai".',
        },
      ],
    },
    completionLine: 'Laal diary mil gayi! Isme har illegal deal ke neeche sirf ek hi code sign hai: V-B.',
  },
  {
    id: 3,
    act: 1,
    actTitle: 'ACT I · CHAWL SE SHURUAT',
    title: 'Gully Ka Badshah',
    hindiTag: 'बड़ा खेल खेलने से पहले गली पर राज करना पड़ता है',
    summary:
      'Diary me likha tha ki Mumbai ke teen illegal racing/cargo addas "V-B" syndicate chalati hai. Apni taqat badhane ke liye Arjun & Kavya ko pehla turf kabza karna hoga.',
    objective: 'Old Market Bazaar sector me jakar pehla turf & contact secure karo.',
    locationName: 'Dadar / Bazaar Stronghold',
    targetX: -74,
    targetZ: 52,
    rewardCash: 8000,
    rewardRespect: 220,
    callLines: [
      {
        speaker: 'Major Arjun',
        role: 'Ex-Special Ops',
        text: 'Agar syndicate ko todna hai toh humein sirf sipahi nahi, Mumbai ka naam banana padega.',
      },
      {
        speaker: 'Kavya Nair',
        role: 'Partner',
        text: 'Dhyan rakhna Arjun — hum badla lene aaye hain, wahi banne nahi jinke khilaaf lad rahe hain.',
      },
    ],
    choice: {
      prompt: 'Turf jeetne ke baad local dukandar darr rahe hain:',
      options: [
        {
          id: 'ch3_protect',
          label: 'Unki Protection Free Karo',
          subtitle: 'Janta & Kavya ka dil jeeto (Duty path)',
          trustDelta: 15,
          cashDelta: 1000,
          respectDelta: 180,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Isliye main tumpe bharosa karti hoon Arjun. Gully ab apne saath hai.',
        },
        {
          id: 'ch3_tax',
          label: 'Syndicate Cut Wasoolo',
          subtitle: 'Vice City style empire cash (+₹4,500)',
          trustDelta: -8,
          cashDelta: 4500,
          respectDelta: 140,
          replySpeaker: 'Major Arjun',
          replyLine: 'Bade dushman se ladne ke liye mota paisa chahiye, Kavya. Thoda sabr rakh.',
        },
      ],
    },
    completionLine: 'Act I Complete! Gully ab tumhara naam leti hai — par ek purana chehra wapas aa raha hai.',
  },
  {
    id: 4,
    act: 2,
    actTitle: 'ACT II · DHOKHA & SYNDICATE',
    title: 'Sabse Bada Dhokha',
    hindiTag: 'सबसे गहरा ज़ख्म वही देता है जिसे आप उस्ताद कहते हैं',
    villainCard: {
      name: 'COMMANDER VIKRAM',
      alias: 'Bade Bhai · Syndicate Mastermind',
      quote: 'Maine tujhe chalna sikhaya Arjun… aur tujhe lagta tha tu mujhe gira sakta hai?',
    },
    summary:
      'Diary decode hone par sabke hosh ud gaye — "V-B" koi gunda nahi, balki Arjun ka apna mentor **Commander Vikram** hai! Usi ne mission sabotage kiya aur Rohan par hamla karwaya tha.',
    objective: 'Coastal Highway drop point par jaakar Vikram ka encrypted message intercept karo.',
    locationName: 'Marine Drive Signal Point',
    targetX: 28,
    targetZ: -28,
    rewardCash: 10000,
    rewardRespect: 260,
    callLines: [
      {
        speaker: 'Commander Vikram',
        role: 'Bade Bhai · Unknown Signal',
        text: 'Hello Arjun. Auto-rickshaw chalana achha lag raha hai? Tumhare bhai aur Kavya ke papa ki file… dono mere paas hain.',
      },
      {
        speaker: 'Major Arjun',
        role: 'Shaken · Angry',
        text: 'Vikram sir… maine aapko baap maana tha! Ab ye jang Khatam sirf meri taraf se hogi.',
      },
    ],
    choice: {
      prompt: 'Kavya emotional hokar akeli raid karna chahti hai:',
      options: [
        {
          id: 'ch4_together',
          label: 'Use Roko — "Hum Saath Chalenge"',
          subtitle: 'GTA 6 Bonnie & Clyde trust boost',
          trustDelta: 18,
          cashDelta: 0,
          respectDelta: 100,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Sorry Arjun… par ab koi akele nahi jayega. Hum dono vs poori duniya.',
        },
        {
          id: 'ch4_split',
          label: 'Alag-Alag Attack Plan Banao',
          subtitle: 'Fast loot & empire control (+₹3,000)',
          trustDelta: -5,
          cashDelta: 3000,
          respectDelta: 130,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Theek hai… par agar mujhe kuch hua toh Vikram ko mat chhodna.',
        },
      ],
    },
    completionLine: 'Dhokhe ka parda uth gaya! Ab Bharat ke alag-alag shehron se Vikram ka supply network todna hoga.',
  },
  {
    id: 5,
    act: 2,
    actTitle: 'ACT II · DHOKHA & SYNDICATE',
    title: 'Kaali-Peeli & Chai Empire',
    hindiTag: 'दुश्मन को पैसों से नहीं, उसके नेटवर्क से काटो',
    summary:
      'Vikram ke smuggling cash ko rokne ke liye Arjun & Kavya ko shehar ka business hub aur garage network apne haath me lena hoga.',
    objective: 'Sharma Ji Chai Tapri / Business Plaza ke paas jakar supply line freeze karo.',
    locationName: 'Sharma Ji Chai & Business Hub',
    targetX: 18,
    targetZ: 22,
    rewardCash: 14000,
    rewardRespect: 310,
    callLines: [
      {
        speaker: 'Sharma Ji',
        role: 'Old Family Friend',
        text: 'Arjun beta, tere pita ji ne is gully ko sambhala tha. Aaj poora bazaar tere saath khada hai — cutting chai meri taraf se!',
      },
      {
        speaker: 'Major Arjun',
        role: 'Rising Kingpin',
        text: 'Shukriya Sharma Ji. Vikram ka har black paisa ab seedha Mumbai ke logon ki madad me jayega.',
      },
    ],
    choice: {
      prompt: 'Vikram ka ₹25,000 black money bag hath laga:',
      options: [
        {
          id: 'ch5_keep',
          label: 'Empire Upgrade Me Lagao',
          subtitle: 'Huge cash boost (+₹8,000)',
          trustDelta: -6,
          cashDelta: 8000,
          respectDelta: 160,
          replySpeaker: 'Major Arjun',
          replyLine: 'Bina power ke nyay nahi milta. Isse hum apne cars, guns aur safe house banayenge.',
        },
        {
          id: 'ch5_hospital',
          label: 'Rohan & Chawl Fund Me Do',
          subtitle: 'Massive Trust & Family Respect',
          trustDelta: 16,
          cashDelta: 2000,
          respectDelta: 240,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Tum sach me dil ke ameer ho Arjun. Ye faisla Vikram se bilkul alag hai.',
        },
      ],
    },
    completionLine: 'Syndicate ki aadhi kamayi ruk chuki hai! Vikram ab bohot gusse me hai.',
  },
  {
    id: 6,
    act: 2,
    actTitle: 'ACT II · DHOKHA & SYNDICATE',
    title: 'Parivaar Ka Badla',
    hindiTag: 'खून का रिश्ता और दोस्ती — यही असली ताकत है',
    summary:
      'Vikram ke aadmi Arjun ke bhai Rohan aur Prof. Nair ko shift kar rahe hain. Aaj raat koi compromise nahi — seedha rescue operation!',
    objective: 'North Industrial Zone par rescue coordinates tak pahuncho.',
    locationName: 'North Syndicate Warehouse',
    targetX: -28,
    targetZ: -44,
    rewardCash: 18000,
    rewardRespect: 380,
    callLines: [
      {
        speaker: 'Kavya Nair',
        role: 'Tactical Comms',
        text: 'Arjun, warehouse ke bahar Vikram ke guards hain. Baba aur Rohan andar band hain — mujhe lag raha hai ye jaal hai.',
      },
      {
        speaker: 'Major Arjun',
        role: 'Locked & Loaded',
        text: 'Jaal ho ya maut — aaj apne parivaar ko ghar lekar hi lautenge. Ready? 3… 2… 1!',
      },
    ],
    choice: {
      prompt: 'Rescue ke waqt sirf 10 second hain — pehle kya bachao?',
      options: [
        {
          id: 'ch6_family',
          label: 'Pehle Rohan & Prof. Nair Nikalo',
          subtitle: 'Family safe, Kavya emotional trust +20',
          trustDelta: 20,
          cashDelta: 2500,
          respectDelta: 260,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Baba… Rohan… dono safe hain! Arjun, main ye zindagi bhar nahi bhulungi.',
        },
        {
          id: 'ch6_vault',
          label: 'Syndicate Vault Drive Uthao',
          subtitle: 'Huge payout (+₹10,000), tension high',
          trustDelta: -10,
          cashDelta: 10000,
          respectDelta: 190,
          replySpeaker: 'Major Arjun',
          replyLine: 'Drive mil gayi! Parivaar bhi nikal aaya… bas thoda close tha. Ab Vikram khatam!',
        },
      ],
    },
    completionLine: 'Act II Complete! Parivaar safe hai — aur tumhare paas ab Vikram ke khilaaf aakhiri saboot hai.',
  },
  {
    id: 7,
    act: 3,
    actTitle: 'ACT III · FINAL HISAAB',
    title: 'Mission Antariksh (ISRO Leak)',
    hindiTag: 'अब लड़ाई सिर्फ मुंबई की नहीं, पूरे देश की है',
    summary:
      'Prof. Nair ne raaz khola: Vikram **ISRO HQ / Antariksh Bhavan** ke confidential Gaganyaan satellite codes bech kar desh se bhaagne wala hai!',
    objective: 'ISRO HQ Antariksh Bhavan coordinates tak pahuncho aur satellite lock activate karo.',
    locationName: 'ISRO HQ · Antariksh Bhavan',
    targetX: 26,
    targetZ: -28,
    rewardCash: 25000,
    rewardRespect: 450,
    callLines: [
      {
        speaker: 'Prof. Nair',
        role: 'Senior Scientist',
        text: 'Arjun beta, Kavya… agar Vikram ke haath wo satellite codes lag gaye toh poora desh khatre me pad jayega.',
      },
      {
        speaker: 'Major Arjun',
        role: 'Back on Duty',
        text: 'Chawl se chale the auto lekar, aaj antariksh tak rokenge is gaddar ko!',
      },
    ],
    choice: {
      prompt: 'Antariksh Bhavan ke control room ka code kaise unlock karo?',
      options: [
        {
          id: 'ch7_protocol',
          label: 'Live National Broadcast Se',
          subtitle: 'Honour path (+Duty points)',
          trustDelta: 14,
          cashDelta: 4000,
          respectDelta: 320,
          replySpeaker: 'Kavya Nair',
          replyLine: 'Poore desh ko live dikh raha hai! Vikram ki saari political backing khatam ho gayi.',
        },
        {
          id: 'ch7_blackout',
          label: 'City Blackout & Silent Takeover',
          subtitle: 'Shadow / Kingpin path (+₹9,000)',
          trustDelta: 4,
          cashDelta: 9000,
          respectDelta: 280,
          replySpeaker: 'Major Arjun',
          replyLine: 'Control room apna hai. Ab Vikram akela aayega — seedha aamne-saamne.',
        },
      ],
    },
    completionLine: 'Satellite codes safe! Par Vikram ne aakhiri chaal chali hai — Launchpad par final showdown!',
  },
  {
    id: 8,
    act: 3,
    actTitle: 'ACT III · FINAL HISAAB',
    title: 'Aakhiri Hisaab: Bade Bhai vs Heavy Driver',
    hindiTag: 'खेल खत्म — अब फैसला तुम्हारे हाथ में है',
    villainCard: {
      name: 'FINAL SHOWDOWN',
      alias: 'Arjun & Kavya vs Commander Vikram',
      quote: 'Tumhare 3 faisle decide karenge: Desh ka Hero, Mumbai ka Kingpin, ya Farar Couple.',
    },
    summary:
      'Barish aur golden-hour ki roshni ke beech aakhiri mukaabla! Vikram haar chuka hai — ab Arjun aur Kavya ko apna future aur story ka **FINAL ENDING** chunna hai.',
    objective: 'Final Showdown Point par pahunch kar apna Aakhiri Faisla (Ending) chuno.',
    locationName: 'Grand Finale Plaza',
    targetX: 0,
    targetZ: 0,
    rewardCash: 35000,
    rewardRespect: 600,
    callLines: [
      {
        speaker: 'Commander Vikram',
        role: 'Defeated Mentor',
        text: 'Tu jeet gaya Arjun… par ab dekh: sarkar tujhe phir bhool jayegi. Mera empire le le — ya is ladki ke saath bhaag ja!',
      },
      {
        speaker: 'Kavya Nair',
        role: 'Partner · Heartbeat High',
        text: 'Arjun, jo bhi faisla karoge… main tumhare saath hoon. Bolo, hum kya banenge?',
      },
    ],
    completionLine: 'OP-SINDHOOR Finale Ready! Apni pasand ka ending chuno.',
  },
];

const STORAGE_KEY = 'bharat_op_sindhoor_story_v1';

interface SavedStoryData {
  started: boolean;
  currentChapterIndex: number;
  completedIds: number[];
  trust: number;
  familyVengeance: number;
  kingpinPower: number;
  selectedEnding: StoryEndingId | null;
}

export class BharatStorySystem {
  private readonly callbacks: StoryCallbacks;
  private started = false;
  private currentChapterIndex = 0;
  private completedIds = new Set<number>();
  private trust = 62;
  private familyVengeance = 55;
  private kingpinPower = 20;
  private introCardOpen = false;
  private callOpen = false;
  private choiceMadeForChapter = false;
  private endingModalOpen = false;
  private selectedEnding: StoryEndingId | null = null;
  private lastReply: { speaker: string; text: string } | null = null;
  private journalOpen = false;
  private lastDistM = 0;

  constructor(callbacks: StoryCallbacks) {
    this.callbacks = callbacks;
    this.load();
  }

  private load(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedStoryData>;
      if (typeof parsed.started === 'boolean') this.started = parsed.started;
      if (typeof parsed.currentChapterIndex === 'number') {
        this.currentChapterIndex = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, parsed.currentChapterIndex));
      }
      if (Array.isArray(parsed.completedIds)) {
        this.completedIds = new Set(parsed.completedIds.filter((n) => typeof n === 'number'));
      }
      if (typeof parsed.trust === 'number') this.trust = Math.max(0, Math.min(100, parsed.trust));
      if (typeof parsed.familyVengeance === 'number') {
        this.familyVengeance = Math.max(0, Math.min(100, parsed.familyVengeance));
      }
      if (typeof parsed.kingpinPower === 'number') {
        this.kingpinPower = Math.max(0, Math.min(100, parsed.kingpinPower));
      }
      if (parsed.selectedEnding === 'duty' || parsed.selectedEnding === 'kingpin' || parsed.selectedEnding === 'farar') {
        this.selectedEnding = parsed.selectedEnding;
      }
    } catch {
      // ignore corrupted storage
    }
  }

  private save(): void {
    try {
      const payload: SavedStoryData = {
        started: this.started,
        currentChapterIndex: this.currentChapterIndex,
        completedIds: Array.from(this.completedIds),
        trust: this.trust,
        familyVengeance: this.familyVengeance,
        kingpinPower: this.kingpinPower,
        selectedEnding: this.selectedEnding,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }

  public getActiveChapter(): StoryChapter | null {
    if (this.currentChapterIndex >= STORY_CHAPTERS.length) return null;
    return STORY_CHAPTERS[this.currentChapterIndex] ?? null;
  }

  public startOrResume(): void {
    this.started = true;
    this.journalOpen = false;
    this.endingModalOpen = false;
    const ch = this.getActiveChapter();
    if (!ch) {
      this.endingModalOpen = true;
      return;
    }
    this.choiceMadeForChapter = false;
    this.lastReply = null;
    this.introCardOpen = true;
    this.callOpen = false;
    this.callbacks.onSetWaypoint(ch.targetX, ch.targetZ, ch.locationName);
    this.callbacks.onPlayDing();
    this.callbacks.onSpeakHindi(`Chapter ${ch.id}: ${ch.title}. ${ch.hindiTag}`);
    this.callbacks.onBanner(`STORY CH.${ch.id}: ${ch.title}`, ch.objective, 'sunset');
    if (ch.autoLaunch === 'meter_down') {
      this.callbacks.onLaunchMeterDown();
    }
    this.save();
  }

  public dismissIntroAndOpenCall(): void {
    this.introCardOpen = false;
    this.callOpen = true;
    this.callbacks.onPlayDing();
  }

  public closeCall(): void {
    this.callOpen = false;
  }

  public toggleJournal(force?: boolean): void {
    this.journalOpen = typeof force === 'boolean' ? force : !this.journalOpen;
  }

  public teleportToActiveTarget(): void {
    const ch = this.getActiveChapter();
    if (!ch) return;
    if (ch.autoLaunch === 'meter_down') {
      this.callbacks.onLaunchMeterDown();
    } else {
      this.callbacks.onTeleportTo(ch.targetX, ch.targetZ, ch.locationName);
    }
    this.callbacks.onSetWaypoint(ch.targetX, ch.targetZ, ch.locationName);
    this.journalOpen = false;
    this.callOpen = false;
    this.introCardOpen = false;
  }

  public pickChoice(choiceId: string): void {
    const ch = this.getActiveChapter();
    if (!ch?.choice || this.choiceMadeForChapter) return;
    const opt = ch.choice.options.find((o) => o.id === choiceId);
    if (!opt) return;
    this.choiceMadeForChapter = true;
    this.trust = Math.max(0, Math.min(100, this.trust + opt.trustDelta));
    if (opt.trustDelta > 0) this.familyVengeance = Math.min(100, this.familyVengeance + 8);
    if (opt.cashDelta >= 3000) this.kingpinPower = Math.min(100, this.kingpinPower + 18);
    if (opt.cashDelta !== 0) {
      this.callbacks.onAddCash(opt.cashDelta, `Story Choice: ${opt.label}`);
    }
    if (opt.respectDelta > 0) {
      this.callbacks.onAddRespect(opt.respectDelta);
    }
    this.lastReply = { speaker: opt.replySpeaker, text: opt.replyLine };
    this.callbacks.onSpeakHindi(opt.replyLine);
    this.callbacks.onPlayDing();
    this.callbacks.onTrustChanged?.(this.trust);
    this.save();
  }

  public setSyncedTrust(nextTrust: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(nextTrust)));
    if (this.trust !== clamped) {
      this.trust = clamped;
      this.save();
    }
  }

  public completeCurrentChapter(): void {
    const ch = this.getActiveChapter();
    if (!ch) return;
    if (!this.completedIds.has(ch.id)) {
      this.completedIds.add(ch.id);
      this.callbacks.onAddCash(ch.rewardCash, `Chapter ${ch.id} Reward: ${ch.title}`);
      this.callbacks.onAddRespect(ch.rewardRespect);
    }
    this.callOpen = false;
    this.introCardOpen = false;
    this.choiceMadeForChapter = false;
    this.lastReply = null;
    this.callbacks.onPlayDing();
    this.callbacks.onSpeakHindi(ch.completionLine);

    if (this.currentChapterIndex >= STORY_CHAPTERS.length - 1) {
      this.endingModalOpen = true;
      this.callbacks.onBanner('OP-SINDHOOR FINALE', 'Apna aakhiri ending chuno — Duty, Kingpin ya Farar!', 'neon');
    } else {
      this.currentChapterIndex += 1;
      const next = this.getActiveChapter();
      if (next) {
        this.introCardOpen = true;
        this.callbacks.onSetWaypoint(next.targetX, next.targetZ, next.locationName);
        this.callbacks.onBanner(`Chapter ${next.id}: ${next.title}`, next.hindiTag, 'sunset');
      }
    }
    this.save();
  }

  public selectEnding(endingId: StoryEndingId): void {
    const def = STORY_ENDINGS.find((e) => e.id === endingId);
    if (!def) return;
    this.selectedEnding = endingId;
    this.endingModalOpen = true;
    this.callbacks.onAddCash(def.bonusCash, `Ending Bonus: ${def.title}`);
    this.callbacks.onAddRespect(def.bonusRespect);
    this.callbacks.onPlayDing();
    this.callbacks.onSpeakHindi(`${def.title}. ${def.summary}`);
    this.callbacks.onBanner(`ENDING: ${def.title}`, def.badge, 'neon');
    this.save();
  }

  public closeEndingModal(): void {
    this.endingModalOpen = false;
  }

  public replayStory(): void {
    this.started = true;
    this.currentChapterIndex = 0;
    this.completedIds.clear();
    this.trust = 62;
    this.familyVengeance = 55;
    this.kingpinPower = 20;
    this.selectedEnding = null;
    this.endingModalOpen = false;
    this.choiceMadeForChapter = false;
    this.lastReply = null;
    this.startOrResume();
  }

  public jumpToChapter(index: number): void {
    if (index < 0 || index >= STORY_CHAPTERS.length) return;
    this.started = true;
    this.currentChapterIndex = index;
    this.choiceMadeForChapter = false;
    this.lastReply = null;
    this.journalOpen = false;
    const ch = STORY_CHAPTERS[index];
    this.introCardOpen = true;
    this.callOpen = false;
    this.callbacks.onSetWaypoint(ch.targetX, ch.targetZ, ch.locationName);
    this.callbacks.onBanner(`Chapter ${ch.id}: ${ch.title}`, ch.objective, 'sunset');
    this.callbacks.onPlayDing();
    this.save();
  }

  public update(playerX: number, playerZ: number): void {
    const ch = this.getActiveChapter();
    if (!this.started || !ch) {
      this.lastDistM = 0;
      return;
    }
    this.lastDistM = Math.round(Math.hypot(playerX - ch.targetX, playerZ - ch.targetZ));
  }

  public getUiState(): StoryUiState {
    return {
      started: this.started,
      currentChapterIndex: this.currentChapterIndex,
      completedIds: Array.from(this.completedIds),
      trust: this.trust,
      familyVengeance: this.familyVengeance,
      kingpinPower: this.kingpinPower,
      activeChapter: this.getActiveChapter(),
      distToTargetM: this.lastDistM,
      introCardOpen: this.introCardOpen,
      callOpen: this.callOpen,
      choiceMadeForChapter: this.choiceMadeForChapter,
      endingModalOpen: this.endingModalOpen,
      selectedEnding: this.selectedEnding,
      lastReply: this.lastReply,
      journalOpen: this.journalOpen,
    };
  }
}
