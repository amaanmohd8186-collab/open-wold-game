import * as THREE from 'three';

export const GYM_ARENA_ANCHOR = { x: 42, z: 22, yaw: Math.PI * 0.5 };

export type GymEventId =
  | 'arm_wrestling'
  | 'bench_press'
  | 'deadlift'
  | 'punching_bag'
  | 'pull_ups'
  | 'akhara_duel';

export type GymDifficulty = 'rookie' | 'pehalwan' | 'titan';

export type AsiaEventId =
  | 'tokyo_drift'
  | 'bangkok_tuktuk'
  | 'dubai_rally'
  | 'kerala_boat'
  | 'india_nh48'
  | 'street_delivery'
  | 'patang_duel';

export interface GymEventDef {
  id: GymEventId;
  name: string;
  hindiTag: string;
  rewardCash: number;
  unit: string;
  description: string;
}

export interface AsiaEventDef {
  id: AsiaEventId;
  name: string;
  region: string;
  mode: 'race' | 'kite';
  rewardCash: number;
  points: number;
  colorHex: number;
  checkpoints: Array<[number, number]>;
  timeLimitSec: number;
}

export const GYM_EVENTS: GymEventDef[] = [
  {
    id: 'arm_wrestling',
    name: 'Arm Wrestling',
    hindiTag: 'Panja Ladana',
    rewardCash: 850,
    unit: 'WINS',
    description: 'Mash SPACE or Tap to pin your rival arm!',
  },
  {
    id: 'bench_press',
    name: 'Bench Press',
    hindiTag: 'Seena Taakat',
    rewardCash: 700,
    unit: 'REPS',
    description: 'Hit the green zone for perfect barbell reps!',
  },
  {
    id: 'deadlift',
    name: 'Deadlift Max',
    hindiTag: 'Bhaari Uthaan',
    rewardCash: 950,
    unit: 'KG',
    description: 'Pump power fast and lock out a massive lift!',
  },
  {
    id: 'punching_bag',
    name: 'Punch Bag Power',
    hindiTag: 'Mukka Force',
    rewardCash: 650,
    unit: 'KG FORCE',
    description: 'Time 3 peak strikes on the heavy bag!',
  },
  {
    id: 'pull_ups',
    name: 'Pull-Up Endurance',
    hindiTag: 'Latak Kasrat',
    rewardCash: 600,
    unit: 'REPS',
    description: 'Steady rhythm taps for max chin-ups in 15s!',
  },
  {
    id: 'akhara_duel',
    name: 'Akhara Reflex Duel',
    hindiTag: 'Dangal Strike',
    rewardCash: 900,
    unit: 'PTS',
    description: 'Strike the instant the gold flash triggers!',
  },
];

export const ASIA_EVENTS: AsiaEventDef[] = [
  {
    id: 'tokyo_drift',
    name: 'Tokyo Neon Drift',
    region: 'Japan',
    mode: 'race',
    rewardCash: 1800,
    points: 25,
    colorHex: 0x22d3ee,
    timeLimitSec: 55,
    checkpoints: [
      [0, 12],
      [26, -18],
      [58, -42],
      [34, -76],
      [-10, -56],
      [-28, -12],
    ],
  },
  {
    id: 'bangkok_tuktuk',
    name: 'Bangkok Tuk-Tuk Slalom',
    region: 'Thailand',
    mode: 'race',
    rewardCash: 1400,
    points: 20,
    colorHex: 0xf59e0b,
    timeLimitSec: 50,
    checkpoints: [
      [-14, 18],
      [-34, 4],
      [-52, 22],
      [-38, 44],
      [-12, 36],
    ],
  },
  {
    id: 'dubai_rally',
    name: 'Dubai Dune Rally',
    region: 'UAE',
    mode: 'race',
    rewardCash: 2200,
    points: 30,
    colorHex: 0xfbbf24,
    timeLimitSec: 60,
    checkpoints: [
      [22, 40],
      [68, 52],
      [110, 16],
      [88, -28],
      [44, -8],
    ],
  },
  {
    id: 'kerala_boat',
    name: 'Kerala Backwater Sprint',
    region: 'India',
    mode: 'race',
    rewardCash: 1650,
    points: 22,
    colorHex: 0x10b981,
    timeLimitSec: 55,
    checkpoints: [
      [-8, -28],
      [-46, -48],
      [-84, -22],
      [-74, 24],
      [-32, 30],
    ],
  },
  {
    id: 'india_nh48',
    name: 'India NH-48 Drag Cup',
    region: 'India',
    mode: 'race',
    rewardCash: 1950,
    points: 25,
    colorHex: 0xf97316,
    timeLimitSec: 45,
    checkpoints: [
      [0, -10],
      [0, -52],
      [0, -96],
      [0, -142],
    ],
  },
  {
    id: 'street_delivery',
    name: 'Asian Street Delivery',
    region: 'All-Asia',
    mode: 'race',
    rewardCash: 1500,
    points: 18,
    colorHex: 0xec4899,
    timeLimitSec: 52,
    checkpoints: [
      [28, 12],
      [-26, 20],
      [-20, -34],
      [34, -36],
      [42, 18],
    ],
  },
  {
    id: 'patang_duel',
    name: 'Patangbaazi Kite Duel',
    region: 'South Asia',
    mode: 'kite',
    rewardCash: 1100,
    points: 20,
    colorHex: 0xa855f7,
    timeLimitSec: 25,
    checkpoints: [],
  },
];

const STORAGE_KEY = 'bharat_asia_gym_progress_v1';

interface SavedProgress {
  gymBests: Partial<Record<GymEventId, number>>;
  gymWins: number;
  asiaCleared: AsiaEventId[];
  asiaPoints: number;
  totalPrizeCash: number;
}

export interface ActiveMiniGameState {
  kind: 'gym' | 'kite';
  id: GymEventId | 'patang_duel';
  title: string;
  difficulty: GymDifficulty;
  phase: 'playing' | 'won' | 'lost';
  timeLeftSec: number;
  progress: number; // 0..100 (for arm wrestling: 50 center, 100 win, 0 lose)
  needle: number; // 0..100 oscillating cursor
  zoneMin: number;
  zoneMax: number;
  score: number;
  target: number;
  round: number;
  totalRounds: number;
  flashActive: boolean; // Akhara reflex cue
  statusText: string;
  rewardCash: number;
}

export interface ActiveAsiaRaceState {
  eventId: AsiaEventId;
  name: string;
  region: string;
  checkpointIdx: number;
  totalCheckpoints: number;
  timeLeftSec: number;
  distanceM: number;
  lastOutcome: string | null;
}

export interface AsiaGymUiState {
  rankTitle: string;
  asiaPoints: number;
  gymWins: number;
  trophiesWon: number;
  totalTrophies: number;
  totalPrizeCash: number;
  gymBests: Partial<Record<GymEventId, number>>;
  asiaCleared: AsiaEventId[];
  activeMiniGame: ActiveMiniGameState | null;
  activeRace: ActiveAsiaRaceState | null;
  toastText: string | null;
}

interface CrowdActor {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  phase: number;
  baseY: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export interface AsiaGymCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onSpeakHindi: (text: string) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onRewardStrength?: (amount: number) => void;
}

function getRankTitle(asiaPoints: number, gymWins: number): string {
  const score = asiaPoints + gymWins * 12;
  if (score >= 220) return 'Asia Champion';
  if (score >= 140) return 'Gym Beast';
  if (score >= 80) return 'Desi Pehalwan';
  if (score >= 30) return 'Street Fighter';
  return 'Rookie Contender';
}

export class AsiaAndGymSystem {
  private readonly root = new THREE.Group();
  private readonly arenaGroup = new THREE.Group();
  private readonly gateGroup = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly callbacks: AsiaGymCallbacks;

  private elapsed = 0;
  private disposed = false;

  // 3D animated gym apparatus refs
  private armPivot!: THREE.Group;
  private benchBar!: THREE.Group;
  private deadliftBar!: THREE.Group;
  private punchBagPivot!: THREE.Group;
  private punchBagVel = 0;
  private punchBagAngle = 0;
  private pullUpBar!: THREE.Group;
  private pullUpMarker!: THREE.Mesh;
  private crowds: CrowdActor[] = [];
  private gateMeshes: THREE.Mesh[] = [];
  private gateRingMesh: THREE.Mesh | null = null;
  private gateBeaconLight: THREE.PointLight | null = null;

  // Burst particles (chalk dust / victory confetti / impact sparks)
  private confettiParticles: ConfettiParticle[] = [];
  private confettiGeo!: THREE.BufferGeometry;
  private confettiPosAttr!: THREE.BufferAttribute;
  private confettiMat!: THREE.PointsMaterial;
  private confettiColorsAttr!: THREE.BufferAttribute;
  private confettiPoints!: THREE.Points;

  // Progress & active events
  private progress: SavedProgress;
  private activeMini: ActiveMiniGameState | null = null;
  private activeRaceDef: AsiaEventDef | null = null;
  private raceCheckpointIdx = 0;
  private raceTimeLeft = 0;
  private raceLastDist = 0;
  private raceLastOutcome: string | null = null;
  private toastText: string | null = null;
  private toastTimer = 0;

  // Mini-game internal timers
  private needleDir = 1;
  private flashWaitTimer = 0;
  private rivalPullCooldown = 0;
  private celebrateTimer = 0;
  private benchLiftTarget = 0;
  private deadliftTarget = 0;
  private pullUpTarget = 0;
  private armTargetAngle = 0;
  private armCurrentAngle = 0;

  // Reusable math
  private readonly _tmpColor = new THREE.Color();

  constructor(
    worldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: AsiaGymCallbacks,
  ) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.callbacks = callbacks;
    this.root.name = 'asia_and_gym_system';
    this.root.add(this.arenaGroup);
    this.root.add(this.gateGroup);
    this.worldGroup.add(this.root);

    this.progress = this.loadProgress();

    this.buildGymArena();
    this.buildConfettiSystem();
  }

  private loadProgress(): SavedProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedProgress>;
        return {
          gymBests: parsed.gymBests ?? {},
          gymWins: typeof parsed.gymWins === 'number' ? parsed.gymWins : 0,
          asiaCleared: Array.isArray(parsed.asiaCleared) ? parsed.asiaCleared : [],
          asiaPoints: typeof parsed.asiaPoints === 'number' ? parsed.asiaPoints : 0,
          totalPrizeCash: typeof parsed.totalPrizeCash === 'number' ? parsed.totalPrizeCash : 0,
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      gymBests: {},
      gymWins: 0,
      asiaCleared: [],
      asiaPoints: 0,
      totalPrizeCash: 0,
    };
  }

  private saveProgress(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // ignore storage errors
    }
  }

  private createMarqueeTexture(text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0c1220';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#f5b851';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, 500, 116);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 42px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 256, 64);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  private buildGymArena(): void {
    const gy = this.getSurfaceHeight(GYM_ARENA_ANCHOR.x, GYM_ARENA_ANCHOR.z);
    this.arenaGroup.position.set(GYM_ARENA_ANCHOR.x, gy, GYM_ARENA_ANCHOR.z);
    this.arenaGroup.name = 'bharat_gym_akhara_arena';

    const matRubber = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      roughness: 0.88,
      metalness: 0.08,
    });
    const matAkhara = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      roughness: 0.94,
      metalness: 0.04,
    });
    const matSteel = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.88,
    });
    const matDarkSteel = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.42,
      metalness: 0.72,
    });
    const matGold = new THREE.MeshStandardMaterial({
      color: 0xf5b851,
      emissive: 0xd97706,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.92,
    });
    const matRed = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.56,
      metalness: 0.14,
    });
    const matBlue = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.45,
      metalness: 0.2,
    });
    const matSkin = new THREE.MeshStandardMaterial({
      color: 0xd49a6a,
      roughness: 0.72,
      metalness: 0.05,
    });
    const matSkinRival = new THREE.MeshStandardMaterial({
      color: 0xa46c44,
      roughness: 0.72,
      metalness: 0.05,
    });

    // 1. Grounded Gym Floor Deck + Akhara ring
    const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.26, 18), matRubber);
    deck.position.y = 0.13;
    deck.receiveShadow = true;
    this.arenaGroup.add(deck);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.2, 18.4), matGold);
    trim.position.y = 0.1;
    this.arenaGroup.add(trim);

    const akharaPad = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.25, 0.16, 24), matAkhara);
    akharaPad.position.set(0, 0.3, -2.5);
    this.arenaGroup.add(akharaPad);

    // 2. Overhead Steel Truss Arch + Marquee Sign
    for (const sx of [-9.8, 9.8]) {
      for (const sz of [-7.8, 7.8]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 6.2, 8), matDarkSteel);
        post.position.set(sx, 3.2, sz);
        post.castShadow = true;
        this.arenaGroup.add(post);
      }
      const beamSide = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 16), matDarkSteel);
      beamSide.position.set(sx, 6.2, 0);
      this.arenaGroup.add(beamSide);
    }
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(20, 0.32, 0.28), matDarkSteel);
    frontBeam.position.set(0, 6.2, 7.8);
    this.arenaGroup.add(frontBeam);
    const backBeam = new THREE.Mesh(new THREE.BoxGeometry(20, 0.32, 0.28), matDarkSteel);
    backBeam.position.set(0, 6.2, -7.8);
    this.arenaGroup.add(backBeam);

    const signTex = this.createMarqueeTexture('GYM • AKHARA • PANJA');
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.45, 0.24), signMat);
    signBoard.position.set(0, 7.05, 7.8);
    this.arenaGroup.add(signBoard);

    const arenaLight = new THREE.PointLight(0xffe4a0, 2.6, 30, 1.3);
    arenaLight.position.set(0, 5.6, 1.5);
    this.arenaGroup.add(arenaLight);

    // 3. Centerpiece: Composite Arm Wrestling Table (Panja Ladana)
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0.26, 2.8);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 1.05, 10), matDarkSteel);
    pedestal.position.y = 0.525;
    tableGroup.add(pedestal);
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 1.5), matGold);
    basePlate.position.y = 0.06;
    tableGroup.add(basePlate);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.18, 1.55), matBlue);
    tableTop.position.y = 1.12;
    tableGroup.add(tableTop);
    for (const side of [-1, 1]) {
      const elbowPad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.48), matRed);
      elbowPad.position.set(side * 0.65, 1.24, 0.15);
      tableGroup.add(elbowPad);
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), matSteel);
      peg.position.set(side * 0.92, 1.34, -0.45);
      tableGroup.add(peg);
    }

    // Animated interlocked forearms & hands pivoting at center
    this.armPivot = new THREE.Group();
    this.armPivot.position.set(0, 1.28, 0.12);

    const playerArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.24), matSkin);
    playerArm.position.set(-0.22, 0.44, 0);
    playerArm.rotation.z = -0.22;
    this.armPivot.add(playerArm);
    const playerSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.26, 0.29), matBlue);
    playerSleeve.position.set(-0.3, 0.14, 0);
    this.armPivot.add(playerSleeve);

    const rivalArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.24), matSkinRival);
    rivalArm.position.set(0.22, 0.44, 0);
    rivalArm.rotation.z = 0.22;
    this.armPivot.add(rivalArm);
    const rivalSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.26, 0.29), matRed);
    rivalSleeve.position.set(0.3, 0.14, 0);
    this.armPivot.add(rivalSleeve);

    const claspedHands = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), matGold);
    claspedHands.position.set(0, 0.92, 0);
    this.armPivot.add(claspedHands);

    tableGroup.add(this.armPivot);
    this.arenaGroup.add(tableGroup);

    // 4. Bench Press Station (left side)
    const benchGroup = new THREE.Group();
    benchGroup.position.set(-6.2, 0.26, 2.2);
    const benchPad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 2.4), matRed);
    benchPad.position.set(0, 0.56, 0);
    benchGroup.add(benchPad);
    for (const sx of [-0.78, 0.78]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 0.18), matDarkSteel);
      rack.position.set(sx, 0.92, -0.72);
      benchGroup.add(rack);
    }
    this.benchBar = this.createBarbell(matSteel, matRed, matBlue, 2.8);
    this.benchBar.position.set(0, 1.48, -0.72);
    benchGroup.add(this.benchBar);
    this.arenaGroup.add(benchGroup);

    // 5. Deadlift Station (right side)
    const deadGroup = new THREE.Group();
    deadGroup.position.set(6.2, 0.26, 2.2);
    const woodDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 2.4), matAkhara);
    woodDeck.position.y = 0.06;
    deadGroup.add(woodDeck);
    this.deadliftBar = this.createBarbell(matSteel, matGold, matDarkSteel, 3.1);
    this.deadliftBar.position.set(0, 0.52, 0);
    deadGroup.add(this.deadliftBar);
    this.arenaGroup.add(deadGroup);

    // 6. Heavy Punching Bag (back left)
    const bagFrame = new THREE.Group();
    bagFrame.position.set(-5.8, 0.26, -4.4);
    const bagStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.8, 8), matDarkSteel);
    bagStand.position.set(-1.1, 1.9, 0);
    bagFrame.add(bagStand);
    const bagArm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.18), matDarkSteel);
    bagArm.position.set(-0.4, 3.75, 0);
    bagFrame.add(bagArm);

    this.punchBagPivot = new THREE.Group();
    this.punchBagPivot.position.set(0.18, 3.7, 0);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 6), matSteel);
    chain.position.y = -0.32;
    this.punchBagPivot.add(chain);
    const bagBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.75, 14), matRed);
    bagBody.position.y = -1.45;
    bagBody.castShadow = true;
    this.punchBagPivot.add(bagBody);
    const bagStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 14), matGold);
    bagStripe.position.y = -1.15;
    this.punchBagPivot.add(bagStripe);
    bagFrame.add(this.punchBagPivot);
    this.arenaGroup.add(bagFrame);

    // 7. Pull-Up Rig (back right)
    this.pullUpBar = new THREE.Group();
    this.pullUpBar.position.set(5.8, 0.26, -4.4);
    for (const sx of [-1.25, 1.25]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.2, 8), matDarkSteel);
      p.position.set(sx, 1.6, 0);
      this.pullUpBar.add(p);
    }
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.7, 8), matSteel);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.y = 3.05;
    this.pullUpBar.add(topBar);
    this.pullUpMarker = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), matGold);
    this.pullUpMarker.position.set(0, 1.6, 0);
    this.pullUpBar.add(this.pullUpMarker);
    this.arenaGroup.add(this.pullUpBar);

    // 8. Golden Trophy Podium (rear center behind Akhara pad)
    const podium = new THREE.Group();
    podium.position.set(0, 0.26, -6.4);
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 1.4), matDarkSteel);
    step1.position.y = 0.375;
    podium.add(step1);
    const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.6, 10), matGold);
    cupStem.position.y = 1.05;
    podium.add(cupStem);
    const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.18, 0.62, 12), matGold);
    cupBowl.position.y = 1.62;
    podium.add(cupBowl);
    this.arenaGroup.add(podium);

    // 9. Cheering NPC Spectator Crowd ring around the arena
    const shirtColors = [0xf97316, 0x22d3ee, 0x10b981, 0xe11d48, 0xfbbf24, 0x8b5cf6];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      if (Math.sin(ang) > 0.72) continue; // keep front entrance wide open
      const cx = Math.cos(ang) * 9.0;
      const cz = Math.sin(ang) * 6.5;
      const crowd = this.createSpectator(shirtColors[i % shirtColors.length], matSkin, matDarkSteel);
      crowd.group.position.set(cx, 0.26, cz);
      crowd.group.lookAt(0, 0.26, 1.5);
      this.arenaGroup.add(crowd.group);
      this.crowds.push(crowd);
    }
  }

  private createBarbell(
    steel: THREE.MeshStandardMaterial,
    plateA: THREE.MeshStandardMaterial,
    plateB: THREE.MeshStandardMaterial,
    width: number,
  ): THREE.Group {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, width, 10), steel);
    shaft.rotation.z = Math.PI / 2;
    g.add(shaft);
    for (const side of [-1, 1]) {
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 16), plateA);
      p1.rotation.z = Math.PI / 2;
      p1.position.x = side * (width * 0.38);
      g.add(p1);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.09, 16), plateB);
      p2.rotation.z = Math.PI / 2;
      p2.position.x = side * (width * 0.44);
      g.add(p2);
    }
    return g;
  }

  private createSpectator(
    shirtHex: number,
    skinMat: THREE.MeshStandardMaterial,
    pantsMat: THREE.MeshStandardMaterial,
  ): CrowdActor {
    const group = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.7 });

    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.26), pantsMat);
    legs.position.y = 0.36;
    group.add(legs);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.3), shirtMat);
    torso.position.y = 1.05;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), skinMat);
    head.position.y = 1.62;
    group.add(head);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.16), shirtMat);
    leftArm.position.set(-0.36, 1.32, 0);
    group.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.16), shirtMat);
    rightArm.position.set(0.36, 1.32, 0);
    group.add(rightArm);

    return { group, leftArm, rightArm, phase: Math.random() * Math.PI * 2, baseY: 0.26 };
  }

  private buildConfettiSystem(): void {
    const count = 90;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] = -999;
      this.confettiParticles.push({
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
      });
      this._tmpColor.setHSL((i / count) % 1, 0.9, 0.6);
      col[i * 3] = this._tmpColor.r;
      col[i * 3 + 1] = this._tmpColor.g;
      col[i * 3 + 2] = this._tmpColor.b;
    }
    this.confettiGeo = new THREE.BufferGeometry();
    this.confettiPosAttr = new THREE.BufferAttribute(pos, 3);
    this.confettiColorsAttr = new THREE.BufferAttribute(col, 3);
    this.confettiGeo.setAttribute('position', this.confettiPosAttr);
    this.confettiGeo.setAttribute('color', this.confettiColorsAttr);
    this.confettiMat = new THREE.PointsMaterial({
      size: 0.36,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    this.confettiPoints = new THREE.Points(this.confettiGeo, this.confettiMat);
    this.confettiPoints.frustumCulled = false;
    this.arenaGroup.add(this.confettiPoints);
  }

  private spawnBurst(x: number, y: number, z: number, colorHex?: number, count = 42): void {
    let spawned = 0;
    for (let i = 0; i < this.confettiParticles.length && spawned < count; i++) {
      const p = this.confettiParticles[i];
      if (p.life > 0) continue;
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.5;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = Math.cos(ang) * spd;
      p.vy = 2.8 + Math.random() * 5.2;
      p.vz = Math.sin(ang) * spd;
      p.maxLife = 1.2 + Math.random() * 1.1;
      p.life = p.maxLife;
      if (colorHex !== undefined) {
        this._tmpColor.setHex(colorHex);
      } else {
        this._tmpColor.setHSL(Math.random(), 0.95, 0.62);
      }
      const cArr = this.confettiColorsAttr.array as Float32Array;
      cArr[i * 3] = this._tmpColor.r;
      cArr[i * 3 + 1] = this._tmpColor.g;
      cArr[i * 3 + 2] = this._tmpColor.b;
      spawned++;
    }
    this.confettiColorsAttr.needsUpdate = true;
  }

  private showToast(msg: string): void {
    this.toastText = msg;
    this.toastTimer = 3.6;
  }

  public startGymEvent(id: GymEventId, difficulty: GymDifficulty = 'pehalwan'): void {
    const def = GYM_EVENTS.find((e) => e.id === id);
    if (!def) return;
    const diffMult = difficulty === 'rookie' ? 0.85 : difficulty === 'titan' ? 1.35 : 1.05;
    this.activeRaceDef = null;
    this.clearRaceGate();

    if (id === 'arm_wrestling') {
      this.activeMini = {
        kind: 'gym',
        id,
        title: `${def.name} (${def.hindiTag})`,
        difficulty,
        phase: 'playing',
        timeLeftSec: 20,
        progress: 50,
        needle: 50,
        zoneMin: 0,
        zoneMax: 100,
        score: 0,
        target: 100,
        round: 1,
        totalRounds: 1,
        flashActive: false,
        statusText: 'MASH SPACE / TAP TO PIN THE RIVAL!',
        rewardCash: Math.round(def.rewardCash * diffMult),
      };
    } else if (id === 'bench_press') {
      this.activeMini = {
        kind: 'gym',
        id,
        title: `${def.name} (${def.hindiTag})`,
        difficulty,
        phase: 'playing',
        timeLeftSec: 18,
        progress: 0,
        needle: 50,
        zoneMin: difficulty === 'titan' ? 40 : 34,
        zoneMax: difficulty === 'titan' ? 60 : 66,
        score: 0,
        target: difficulty === 'rookie' ? 4 : difficulty === 'titan' ? 8 : 6,
        round: 1,
        totalRounds: 1,
        flashActive: false,
        statusText: 'Tap SPACE when the marker hits GREEN!',
        rewardCash: Math.round(def.rewardCash * diffMult),
      };
    } else if (id === 'deadlift') {
      this.activeMini = {
        kind: 'gym',
        id,
        title: `${def.name} (${def.hindiTag})`,
        difficulty,
        phase: 'playing',
        timeLeftSec: 10,
        progress: 12,
        needle: 0,
        zoneMin: 80,
        zoneMax: 100,
        score: 0,
        target: difficulty === 'rookie' ? 140 : difficulty === 'titan' ? 280 : 210,
        round: 1,
        totalRounds: 1,
        flashActive: false,
        statusText: 'MASH SPACE to pump bar weight & lock out!',
        rewardCash: Math.round(def.rewardCash * diffMult),
      };
    } else if (id === 'punching_bag') {
      this.activeMini = {
        kind: 'gym',
        id,
        title: `${def.name} (${def.hindiTag})`,
        difficulty,
        phase: 'playing',
        timeLeftSec: 15,
        progress: 0,
        needle: 20,
        zoneMin: 72,
        zoneMax: 94,
        score: 0,
        target: difficulty === 'rookie' ? 650 : difficulty === 'titan' ? 1100 : 880,
        round: 1,
        totalRounds: 3,
        flashActive: false,
        statusText: 'Strike 3 times near peak orange power!',
        rewardCash: Math.round(def.rewardCash * diffMult),
      };
    } else if (id === 'pull_ups') {
      this.activeMini = {
        kind: 'gym',
        id,
        title: `${def.name} (${def.hindiTag})`,
        difficulty,
        phase: 'playing',
        timeLeftSec: 15,
        progress: 0,
        needle: 50,
        zoneMin: 30,
        zoneMax: 70,
        score: 0,
        target: difficulty === 'rookie' ? 6 : difficulty === 'titan' ? 12 : 9,
        round: 1,
        totalRounds: 1,
        flashActive: false,
        statusText: 'Tap in rhythm inside the sweet spot!',
        rewardCash: Math.round(def.rewardCash * diffMult),
      };
    } else {
      // akhara_duel
      this.flashWaitTimer = 1.0 + Math.random() * 1.4;
      this.activeMini = {
        kind: 'gym',
        id,
        title: `${def.name} (${def.hindiTag})`,
        difficulty,
        phase: 'playing',
        timeLeftSec: 18,
        progress: 0,
        needle: 0,
        zoneMin: 0,
        zoneMax: 100,
        score: 0,
        target: difficulty === 'rookie' ? 2 : 3,
        round: 1,
        totalRounds: 3,
        flashActive: false,
        statusText: 'WAIT for GOLD FLASH, then strike!',
        rewardCash: Math.round(def.rewardCash * diffMult),
      };
    }
    this.callbacks.onSpeakHindi(`${def.hindiTag} shuru!`);
  }

  public stopGymEvent(): void {
    this.activeMini = null;
  }

  public triggerGymAction(): void {
    const m = this.activeMini;
    if (!m || m.phase !== 'playing') return;

    if (m.id === 'arm_wrestling') {
      const power = m.difficulty === 'titan' ? 6.2 : m.difficulty === 'rookie' ? 10.5 : 8.2;
      m.progress = Math.min(100, m.progress + power);
      this.spawnBurst(0, 2.25, 2.8, 0xfde68a, 8);
      if (m.progress >= 100) {
        this.finishMiniGame(true, 1);
      }
      return;
    }

    if (m.id === 'patang_duel') {
      const hit = m.needle >= m.zoneMin && m.needle <= m.zoneMax;
      if (hit) {
        m.score += 1;
        m.progress = Math.min(100, (m.score / m.target) * 100);
        m.statusText = `DHAAGAA CUT! (${m.score}/${m.target})`;
        this.spawnBurst(0, 5.5, 0, 0xc084fc, 18);
        if (m.score >= m.target) this.finishMiniGame(true, m.score);
      } else {
        m.statusText = 'Missed the wind gust — keep steady!';
      }
      return;
    }

    if (m.id === 'bench_press') {
      const perfect = m.needle >= m.zoneMin && m.needle <= m.zoneMax;
      if (perfect) {
        m.score += 1;
        m.progress = Math.min(100, (m.score / m.target) * 100);
        this.benchLiftTarget = 1.0;
        m.statusText = `PERFECT REP! (${m.score}/${m.target})`;
        this.spawnBurst(-6.2, 1.9, 1.5, 0x34d399, 14);
        if (m.score >= m.target) this.finishMiniGame(true, m.score);
      } else {
        this.benchLiftTarget = 0.25;
        m.statusText = 'Too early/late! Hit GREEN zone!';
      }
      return;
    }

    if (m.id === 'deadlift') {
      m.progress = Math.min(100, m.progress + 9.5);
      m.score = Math.round((m.progress / 100) * (m.target + 40));
      this.deadliftTarget = m.progress / 100;
      this.spawnBurst(6.2, 0.7, 2.2, 0xe5e7eb, 10);
      if (m.score >= m.target) {
        this.finishMiniGame(true, m.score);
      }
      return;
    }

    if (m.id === 'punching_bag') {
      const power = Math.round(140 + (m.needle / 100) * 310);
      m.score += power;
      this.punchBagVel += 3.6 + (m.needle / 100) * 4.2;
      this.spawnBurst(-5.6, 2.4, -4.4, 0xfb923c, 18);
      if (m.round >= m.totalRounds) {
        m.progress = Math.min(100, (m.score / m.target) * 100);
        this.finishMiniGame(m.score >= m.target, m.score);
      } else {
        m.round += 1;
        m.statusText = `BOOM! ${power} KG — Strike ${m.round}/${m.totalRounds}!`;
      }
      return;
    }

    if (m.id === 'pull_ups') {
      const hit = m.needle >= m.zoneMin && m.needle <= m.zoneMax;
      if (hit) {
        m.score += 1;
        m.progress = Math.min(100, (m.score / m.target) * 100);
        this.pullUpTarget = 1.0;
        m.statusText = `CLEAN REP ${m.score}/${m.target}!`;
        this.spawnBurst(5.8, 3.1, -4.4, 0x38bdf8, 12);
        if (m.score >= m.target) this.finishMiniGame(true, m.score);
      } else {
        m.statusText = 'Off rhythm! Stay centered!';
      }
      return;
    }

    if (m.id === 'akhara_duel') {
      if (m.flashActive) {
        m.score += 1;
        m.flashActive = false;
        m.progress = Math.min(100, (m.score / m.target) * 100);
        this.celebrateTimer = 1.2;
        this.spawnBurst(0, 1.8, -2.5, 0xfbbf24, 24);
        if (m.score >= m.target || m.round >= m.totalRounds) {
          this.finishMiniGame(m.score >= m.target, m.score);
        } else {
          m.round += 1;
          this.flashWaitTimer = 0.9 + Math.random() * 1.4;
          m.statusText = `GREAT HIT! Wait for round ${m.round}...`;
        }
      } else {
        m.statusText = 'Too early! Wait for GOLD FLASH!';
        this.flashWaitTimer = Math.max(0.8, this.flashWaitTimer);
      }
    }
  }

  private finishMiniGame(won: boolean, bestValue: number): void {
    const m = this.activeMini;
    if (!m) return;
    m.phase = won ? 'won' : 'lost';
    m.statusText = won
      ? `VICTORY! +₹${m.rewardCash} earned!`
      : 'Tough match! Train & rematch to win!';

    if (won) {
      this.celebrateTimer = 4.2;
      this.spawnBurst(0, 2.8, 0, undefined, 70);
      this.callbacks.onAddCash(m.rewardCash, m.title);
      this.callbacks.onRewardStrength?.(4);
      this.progress.totalPrizeCash += m.rewardCash;

      if (m.id === 'patang_duel') {
        if (!this.progress.asiaCleared.includes('patang_duel')) {
          this.progress.asiaCleared.push('patang_duel');
          this.progress.asiaPoints += 20;
        }
      } else {
        this.progress.gymWins += 1;
        const prev = this.progress.gymBests[m.id] ?? 0;
        if (m.id === 'arm_wrestling') {
          this.progress.gymBests[m.id] = prev + 1;
        } else if (bestValue > prev) {
          this.progress.gymBests[m.id] = bestValue;
        }
      }
      this.saveProgress();
      this.showToast(`🏆 ${m.title} Won! +₹${m.rewardCash}`);
      this.callbacks.onBanner(m.title, `Champion Victory! +₹${m.rewardCash}`, 'sunset');
      this.callbacks.onSpeakHindi(`Shabaash! ${m.title} jeet gaye!`);
    } else {
      this.callbacks.onSpeakHindi('Koi baat nahi, phir se try karo!');
    }
  }

  public startAsiaEvent(eventId: AsiaEventId): void {
    const def = ASIA_EVENTS.find((e) => e.id === eventId);
    if (!def) return;

    if (def.mode === 'kite') {
      this.activeRaceDef = null;
      this.clearRaceGate();
      this.activeMini = {
        kind: 'kite',
        id: 'patang_duel',
        title: `${def.name} (${def.region})`,
        difficulty: 'pehalwan',
        phase: 'playing',
        timeLeftSec: def.timeLimitSec,
        progress: 0,
        needle: 50,
        zoneMin: 35,
        zoneMax: 65,
        score: 0,
        target: 5,
        round: 1,
        totalRounds: 5,
        flashActive: false,
        statusText: 'Cut 5 rival kites in the PURPLE wind zone!',
        rewardCash: def.rewardCash,
      };
      this.callbacks.onSpeakHindi('Patangbaazi muqabla shuru! Kaat daalo!');
      return;
    }

    this.activeMini = null;
    this.activeRaceDef = def;
    this.raceCheckpointIdx = 0;
    this.raceTimeLeft = def.timeLimitSec;
    this.raceLastOutcome = null;
    this.showCheckpointGate(def.checkpoints[0], def.colorHex);
    this.callbacks.onBanner(def.name, `${def.region} • Pass ${def.checkpoints.length} glowing gates!`, 'neon');
    this.callbacks.onSpeakHindi(`${def.name} shuru!`);
  }

  public stopAsiaEvent(): void {
    this.activeRaceDef = null;
    this.clearRaceGate();
  }

  private clearRaceGate(): void {
    while (this.gateGroup.children.length > 0) {
      const ch = this.gateGroup.children[0];
      this.gateGroup.remove(ch);
    }
    this.gateMeshes = [];
    this.gateRingMesh = null;
    this.gateBeaconLight = null;
  }

  private showCheckpointGate([cx, cz]: [number, number], colorHex: number): void {
    this.clearRaceGate();
    const gy = this.getSurfaceHeight(cx, cz);

    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.34, 10, 32), mat);
    ring.position.set(cx, gy + 4.2, cz);
    this.gateGroup.add(ring);
    this.gateRingMesh = ring;
    this.gateMeshes.push(ring);

    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.6, 48, 12, 1, true), beamMat);
    beam.position.set(cx, gy + 24, cz);
    this.gateGroup.add(beam);
    this.gateMeshes.push(beam);

    const light = new THREE.PointLight(colorHex, 2.8, 28, 1.3);
    light.position.set(cx, gy + 4.2, cz);
    this.gateGroup.add(light);
    this.gateBeaconLight = light;
  }

  public getUiState(): AsiaGymUiState {
    const trophiesWon = this.progress.asiaCleared.length + Object.keys(this.progress.gymBests).length;
    return {
      rankTitle: getRankTitle(this.progress.asiaPoints, this.progress.gymWins),
      asiaPoints: this.progress.asiaPoints,
      gymWins: this.progress.gymWins,
      trophiesWon,
      totalTrophies: GYM_EVENTS.length + ASIA_EVENTS.length,
      totalPrizeCash: this.progress.totalPrizeCash,
      gymBests: { ...this.progress.gymBests },
      asiaCleared: [...this.progress.asiaCleared],
      activeMiniGame: this.activeMini ? { ...this.activeMini } : null,
      activeRace: this.activeRaceDef
        ? {
            eventId: this.activeRaceDef.id,
            name: this.activeRaceDef.name,
            region: this.activeRaceDef.region,
            checkpointIdx: this.raceCheckpointIdx,
            totalCheckpoints: this.activeRaceDef.checkpoints.length,
            timeLeftSec: this.raceTimeLeft,
            distanceM: this.raceLastDist,
            lastOutcome: this.raceLastOutcome,
          }
        : null,
      toastText: this.toastText,
    };
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, playerX, playerZ, isMainOutdoor } = params;
    this.elapsed += dt;

    this.root.visible = isMainOutdoor;
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }

    // 1. Active Gym or Patangbaazi mini-game physics
    const m = this.activeMini;
    if (m && m.phase === 'playing') {
      m.timeLeftSec = Math.max(0, m.timeLeftSec - dt);
      const speedMult = m.difficulty === 'titan' ? 1.38 : m.difficulty === 'rookie' ? 0.78 : 1.05;

      // Oscillating needle for timing events
      m.needle += this.needleDir * dt * 88 * speedMult;
      if (m.needle >= 100) {
        m.needle = 100;
        this.needleDir = -1;
      } else if (m.needle <= 0) {
        m.needle = 0;
        this.needleDir = 1;
      }

      if (m.id === 'arm_wrestling') {
        const pull = (m.difficulty === 'titan' ? 18.5 : m.difficulty === 'rookie' ? 10.5 : 14.2) * dt;
        m.progress = Math.max(0, m.progress - pull);
        if (m.progress <= 0) {
          this.finishMiniGame(false, 0);
        }
        this.armTargetAngle = ((50 - m.progress) / 50) * 1.15;
      } else if (m.id === 'deadlift') {
        m.progress = Math.max(0, m.progress - 9.0 * dt);
        m.score = Math.round((m.progress / 100) * (m.target + 40));
        this.deadliftTarget = m.progress / 100;
      } else if (m.id === 'akhara_duel') {
        this.flashWaitTimer -= dt;
        if (!m.flashActive && this.flashWaitTimer <= 0) {
          m.flashActive = true;
          this.flashWaitTimer = 0.72; // window to react
          m.statusText = '⚡ STRIKE NOW! (SPACE)';
        } else if (m.flashActive && this.flashWaitTimer <= 0) {
          m.flashActive = false;
          if (m.round >= m.totalRounds) {
            this.finishMiniGame(m.score >= m.target, m.score);
          } else {
            m.round += 1;
            this.flashWaitTimer = 0.9 + Math.random() * 1.2;
            m.statusText = `Missed! Get ready for round ${m.round}...`;
          }
        }
      }

      if (m.timeLeftSec <= 0 && m.phase === 'playing') {
        const won =
          m.id === 'arm_wrestling'
            ? m.progress >= 55
            : m.score >= m.target;
        this.finishMiniGame(won, m.score);
      }
    } else {
      // Gentle idle sway on arm wrestling table
      this.armTargetAngle = Math.sin(this.elapsed * 0.8) * 0.14;
      this.rivalPullCooldown = Math.max(0, this.rivalPullCooldown - dt);
    }

    // 2. Active All-Asia 3D Checkpoint Race loop
    if (this.activeRaceDef) {
      this.raceTimeLeft = Math.max(0, this.raceTimeLeft - dt);
      const cp = this.activeRaceDef.checkpoints[this.raceCheckpointIdx];
      if (cp) {
        const dx = playerX - cp[0];
        const dz = playerZ - cp[1];
        const dist = Math.hypot(dx, dz);
        this.raceLastDist = Math.round(dist);
        if (this.gateRingMesh) {
          this.gateRingMesh.rotation.y += dt * 1.65;
        }
        if (dist <= 6.2) {
          this.raceCheckpointIdx += 1;
          this.spawnBurst(playerX - GYM_ARENA_ANCHOR.x, 3.0, playerZ - GYM_ARENA_ANCHOR.z, this.activeRaceDef.colorHex, 16);
          if (this.raceCheckpointIdx >= this.activeRaceDef.checkpoints.length) {
            const wonDef = this.activeRaceDef;
            this.activeRaceDef = null;
            this.clearRaceGate();
            this.celebrateTimer = 4.5;
            this.callbacks.onAddCash(wonDef.rewardCash, wonDef.name);
            this.progress.totalPrizeCash += wonDef.rewardCash;
            if (!this.progress.asiaCleared.includes(wonDef.id)) {
              this.progress.asiaCleared.push(wonDef.id);
              this.progress.asiaPoints += wonDef.points;
            }
            this.saveProgress();
            this.showToast(`🏆 ${wonDef.name} Cleared! +₹${wonDef.rewardCash}`);
            this.callbacks.onBanner(wonDef.name, `Asia Cup Victory! +${wonDef.points} pts • +₹${wonDef.rewardCash}`, 'sunset');
            this.callbacks.onSpeakHindi(`Shabaash! ${wonDef.region} Cup jeet liya!`);
          } else {
            this.showCheckpointGate(this.activeRaceDef.checkpoints[this.raceCheckpointIdx], this.activeRaceDef.colorHex);
            this.callbacks.onSpeakHindi('Agla gate!');
          }
        }
      }
      if (this.raceTimeLeft <= 0 && this.activeRaceDef) {
        const lostName = this.activeRaceDef.name;
        this.activeRaceDef = null;
        this.clearRaceGate();
        this.showToast(`Time up in ${lostName}! Try again.`);
      }
    }

    // 3. Animate 3D Gym Apparatus with smooth exponential damping
    const damp = 1 - Math.exp(-10 * dt);
    this.armCurrentAngle += (this.armTargetAngle - this.armCurrentAngle) * damp;
    const tremble =
      m?.id === 'arm_wrestling' && m.phase === 'playing'
        ? Math.sin(this.elapsed * 42) * 0.045
        : 0;
    this.armPivot.rotation.z = this.armCurrentAngle + tremble;

    // Bench press barbell motion
    this.benchLiftTarget = Math.max(0, this.benchLiftTarget - dt * 1.4);
    this.benchBar.position.y = 1.48 + this.benchLiftTarget * 0.65;

    // Deadlift barbell motion
    this.deadliftBar.position.y = 0.52 + this.deadliftTarget * 0.92;

    // Punching bag spring pendulum physics
    this.punchBagVel += -this.punchBagAngle * 14 * dt;
    this.punchBagVel *= Math.exp(-2.8 * dt);
    this.punchBagAngle += this.punchBagVel * dt;
    this.punchBagPivot.rotation.z = this.punchBagAngle;

    // Pull-up marker oscillation
    this.pullUpTarget = Math.max(0, this.pullUpTarget - dt * 1.8);
    this.pullUpMarker.position.y = 1.6 + this.pullUpTarget * 1.1 + Math.sin(this.elapsed * 2) * 0.06;
    this.pullUpMarker.rotation.y += dt * 1.5;

    // 4. Cheering Spectator Crowd Animation
    if (this.celebrateTimer > 0) this.celebrateTimer -= dt;
    const excite = this.celebrateTimer > 0 ? 2.4 : m?.phase === 'playing' ? 1.6 : 0.75;
    for (const c of this.crowds) {
      c.group.position.y = c.baseY + Math.abs(Math.sin(this.elapsed * 4.5 * excite + c.phase)) * 0.16 * excite;
      c.leftArm.rotation.z = 0.35 + Math.sin(this.elapsed * 7 * excite + c.phase) * 0.45 * Math.min(1.4, excite);
      c.rightArm.rotation.z = -0.35 - Math.cos(this.elapsed * 7 * excite + c.phase) * 0.45 * Math.min(1.4, excite);
    }

    // 5. Burst particles physics (confetti / chalk / sparks)
    const pArr = this.confettiPosAttr.array as Float32Array;
    for (let i = 0; i < this.confettiParticles.length; i++) {
      const p = this.confettiParticles[i];
      if (p.life <= 0) {
        pArr[i * 3 + 1] = -999;
        continue;
      }
      p.life -= dt;
      p.vy -= 9.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.28) {
        p.y = 0.28;
        p.vy *= -0.25;
      }
      pArr[i * 3] = p.x;
      pArr[i * 3 + 1] = p.y;
      pArr[i * 3 + 2] = p.z;
    }
    this.confettiPosAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.disposed = true;
    this.clearRaceGate();
    this.worldGroup.remove(this.root);
    this.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
    if (this.gateBeaconLight) this.gateBeaconLight = null;
  }
}
