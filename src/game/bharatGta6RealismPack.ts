import * as THREE from 'three';
import type {
  DalalXStockInfo,
  Gta6RealismHudState,
  NemesisLieutenantInfo,
} from './types';
import type { WorldNpc, WorldVehicle } from './world';

export interface Gta6RealismSaveData {
  holdings: Record<string, { shares: number; avgBuy: number }>;
  realizedProfit: number;
  nemeses: Array<{
    id: string;
    rank: number;
    status: 'active' | 'wounded' | 'eliminated';
    grudgeLevel: number;
  }>;
  vipCapturedCount: number;
  sabotageCount: number;
}

export interface Gta6RealismCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onSpendCash: (amount: number, reason: string) => boolean;
  onAddRespect: (amount: number) => void;
  onAddWanted: (stars: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onPopup: (text: string, tone: 'gold' | 'cyan' | 'alert' | 'cash') => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onExplosion: (x: number, y: number, z: number, radius: number, damage: number) => void;
  onSetWaypoint: (x: number, z: number) => void;
  onSpawnNemesisUnit: (opts: {
    id: string;
    x: number;
    z: number;
    hp: number;
    weapon: 'shotgun' | 'smg' | 'rifle';
    topColor: number;
    accentColor: number;
  }) => void;
  onPlaySfx: (kind: 'cash' | 'impact' | 'emp' | 'alert' | 'explosion') => void;
  onVoice: (line: string) => void;
  onSaveCareer: () => void;
}

export interface VehiclePartDamageState {
  frontBumperIntact: boolean;
  rearBumperIntact: boolean;
  leftDoorIntact: boolean;
  rightDoorIntact: boolean;
  hoodIntact: boolean;
  windshieldState: 'intact' | 'cracked' | 'shattered';
  frontImpactAccum: number;
  rearImpactAccum: number;
  leftImpactAccum: number;
  rightImpactAccum: number;
}

interface StockDef {
  symbol: string;
  name: string;
  sector: string;
  basePrice: number;
  volatility: number;
  rivalSymbol: string;
  sabotageTargetLabel: string;
  sabotagePos: { x: number; z: number };
}

const STOCK_CATALOG: StockDef[] = [
  {
    symbol: 'BHRM',
    name: 'Bharat Motors Ltd',
    sector: 'Auto & EV',
    basePrice: 420,
    volatility: 0.055,
    rivalSymbol: 'KALL',
    sabotageTargetLabel: 'BHRM Assembly Depot',
    sabotagePos: { x: -58, z: -64 },
  },
  {
    symbol: 'KALL',
    name: 'Kaal Syndicate Logistics',
    sector: 'Freight & Smuggling',
    basePrice: 285,
    volatility: 0.082,
    rivalSymbol: 'BHRM',
    sabotageTargetLabel: 'Kaal Dockside Depot',
    sabotagePos: { x: 84, z: 58 },
  },
  {
    symbol: 'VAIR',
    name: 'Vice Air Charters',
    sector: 'Aviation',
    basePrice: 540,
    volatility: 0.062,
    rivalSymbol: 'DMART',
    sabotageTargetLabel: 'Runway Fuel Bowser',
    sabotagePos: { x: -94, z: 72 },
  },
  {
    symbol: 'ZAVR',
    name: 'Zaveri Bullion Corp',
    sector: 'Gold & Diamonds',
    basePrice: 780,
    volatility: 0.048,
    rivalSymbol: 'GHAT',
    sabotageTargetLabel: 'Zaveri Vault Relay',
    sabotagePos: { x: 46, z: -56 },
  },
  {
    symbol: 'DMART',
    name: 'DesiMart 24x7 Retail',
    sector: 'Consumer',
    basePrice: 195,
    volatility: 0.045,
    rivalSymbol: 'VAIR',
    sabotageTargetLabel: 'Retail Supply Rig',
    sabotagePos: { x: -34, z: 32 },
  },
  {
    symbol: 'GHAT',
    name: 'Ghat Energy & Power',
    sector: 'Infrastructure',
    basePrice: 330,
    volatility: 0.068,
    rivalSymbol: 'ZAVR',
    sabotageTargetLabel: 'Substation Transformer',
    sabotagePos: { x: -74, z: -12 },
  },
];

interface NemesisSeed {
  id: string;
  name: string;
  alias: string;
  district: string;
  trait: string;
  weapon: 'shotgun' | 'smg' | 'rifle';
  topColor: number;
  accentColor: number;
  baseBounty: number;
}

const NEMESIS_SEEDS: NemesisSeed[] = [
  {
    id: 'nem_vikram_blaze',
    name: 'Vikram Nair',
    alias: 'Blaze',
    district: 'Colaba Bazaar',
    trait: 'Close-Range Breacher',
    weapon: 'shotgun',
    topColor: 0x991b1b,
    accentColor: 0xf97316,
    baseBounty: 4500,
  },
  {
    id: 'nem_shankar_katta',
    name: 'Shankar Yadav',
    alias: 'Katta King',
    district: 'Chor Bazaar',
    trait: 'Armored Enforcer',
    weapon: 'smg',
    topColor: 0x3b0764,
    accentColor: 0xeab308,
    baseBounty: 5500,
  },
  {
    id: 'nem_roxy_nitro',
    name: "Roxy D'Souza",
    alias: 'Nitro Queen',
    district: 'Marine Drive',
    trait: 'Street Ambush Tactician',
    weapon: 'smg',
    topColor: 0xbe185d,
    accentColor: 0x22d3ee,
    baseBounty: 6200,
  },
  {
    id: 'nem_babu_rifle',
    name: 'Babu Khan',
    alias: 'Deadeye',
    district: 'Dockyard',
    trait: 'Long-Range Marksman',
    weapon: 'rifle',
    topColor: 0x0f172a,
    accentColor: 0xf43f5e,
    baseBounty: 7500,
  },
];

interface DebrisPiece {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  life: number;
}

interface EmpStrip {
  group: THREE.Group;
  x: number;
  z: number;
  heading: number;
  triggered: boolean;
  life: number;
}

const MELA_POS = { x: 18, z: -46, radius: 13 };
const VIP_LOOP: Array<{ x: number; z: number }> = [
  { x: 76, z: -72 },
  { x: 76, z: 72 },
  { x: -72, z: 72 },
  { x: -72, z: -72 },
];

export class BharatGta6RealismPack {
  public readonly root = new THREE.Group();
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTex: THREE.Texture[] = [];

  // 1. Dalal X Stock Market & Sabotage
  private stockPrices: Record<string, { price: number; prev: number }> = {};
  private holdings: Record<string, { shares: number; avgBuy: number }> = {};
  private realizedProfit = 0;
  private marketTickTimer = 0;
  private sabotageCount = 0;
  private activeSabotage: {
    symbol: string;
    targetName: string;
    x: number;
    z: number;
    timeLeft: number;
    rewardCash: number;
  } | null = null;
  private sabotageMesh = new THREE.Group();

  // 2. Nemesis Rival Lieutenants
  private nemesisRecords: Array<{
    seed: NemesisSeed;
    rank: number;
    status: 'active' | 'wounded' | 'eliminated';
    grudgeLevel: number;
    activeNpcId: string | null;
    hp: number;
    maxHp: number;
    x: number;
    z: number;
  }> = [];
  private nemesisAmbushTimer = 42;

  // 3. 6-Star Army Fighter Jet Airstrike
  private jetGroup = new THREE.Group();
  private strikeBeacon = new THREE.Group();
  private jetFlyoverActive = false;
  private jetX = 0;
  private jetY = 48;
  private jetZ = 0;
  private jetHeading = 0;
  private jetCooldown = 12;
  private strikeCountdown = 0;
  private strikeTargetX = 0;
  private strikeTargetZ = 0;
  private strikeDetonated = false;

  // 4. VIP Motorcade
  private vipGroup = new THREE.Group();
  private vipBriefcaseMesh!: THREE.Mesh;
  private vipActive = false;
  private vipS = 0.2;
  private vipHp = 180;
  private vipMaxHp = 180;
  private vipX = 76;
  private vipZ = -30;
  private vipHeading = 0;
  private vipBriefcaseReady = false;
  private vipBriefcasePos = { x: 76, z: -30 };
  private vipCapturedCount = 0;

  // 5. Mela / Street Festival Crowd
  private melaGroup = new THREE.Group();
  private melaDancers: Array<{ group: THREE.Group; baseX: number; baseZ: number; phase: number }> = [];
  private melaPanicTimer = 0;

  // 6. EMP Roadblocks & PIT / Thermal toggles
  private empStrips: EmpStrip[] = [];
  private empDeployCooldown = 6;
  private empStallSec = 0;
  private pitWarningSec = 0;
  private sniperThermalOn = false;

  // 7. Detachable Vehicle Debris & Cracked Glass Texture
  private readonly damageMap = new WeakMap<object, VehiclePartDamageState>();
  private readonly debrisPool: DebrisPiece[] = [];
  private readonly crackedGlassTex: THREE.CanvasTexture;
  private readonly crackedGlassMat: THREE.MeshStandardMaterial;

  constructor(
    scene: THREE.Scene,
    private readonly getSurfaceHeight: (x: number, z: number) => number,
    private readonly cb: Gta6RealismCallbacks,
  ) {
    this.root.name = 'BharatGta6RealismPack';

    for (const s of STOCK_CATALOG) {
      this.stockPrices[s.symbol] = { price: s.basePrice, prev: s.basePrice };
      this.holdings[s.symbol] = { shares: 0, avgBuy: 0 };
    }
    this.nemesisRecords = NEMESIS_SEEDS.map((seed) => ({
      seed,
      rank: 1,
      status: 'active',
      grudgeLevel: 25,
      activeNpcId: null,
      hp: 260,
      maxHp: 260,
      x: 0,
      z: 0,
    }));

    this.crackedGlassTex = this.createCrackedGlassTexture();
    this.ownedTex.push(this.crackedGlassTex);
    this.crackedGlassMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        map: this.crackedGlassTex,
        transparent: true,
        opacity: 0.72,
        roughness: 0.25,
        metalness: 0.4,
      }),
    );

    this.buildSabotageTarget();
    this.buildFighterJetAndStrike();
    this.buildVipMotorcade();
    this.buildFestivalMelaCrowd();

    scene.add(this.root);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  private createCrackedGlassTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.fillRect(0, 0, 256, 256);
      const cx = 128;
      const cy = 124;
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.14;
        const len = 55 + ((i * 37) % 62);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.55);
        ctx.lineTo(cx + Math.cos(a + 0.12) * len, cy + Math.sin(a + 0.12) * len);
        ctx.stroke();
      }
      for (const r of [24, 52, 84]) {
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  private buildSabotageTarget(): void {
    const crateMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.42, metalness: 0.35 }),
    );
    const frameMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.7 }),
    );
    const crate = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.1, 1.45, 2.1)), crateMat);
    crate.position.y = 0.75;
    const cage = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.26, 0.18, 2.26)), frameMat);
    cage.position.y = 1.45;
    const beacon = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 22, 8)),
      this.trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
        }),
      ),
    );
    beacon.position.y = 11;
    this.sabotageMesh.add(crate, cage, beacon);
    this.sabotageMesh.visible = false;
    this.root.add(this.sabotageMesh);
  }

  private buildFighterJetAndStrike(): void {
    const bodyMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.32, metalness: 0.78 }),
    );
    const glowMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    const fuse = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.95, 11.5, 8)), bodyMat);
    fuse.rotation.x = Math.PI / 2;
    const wing = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(8.8, 0.14, 3.2)), bodyMat);
    wing.position.set(0, 0, -1.2);
    const tail = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.18, 2.1, 1.8)), bodyMat);
    tail.position.set(0, 1.05, -4.4);
    const burner = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.68, 8, 8)), glowMat);
    burner.position.set(0, 0, -5.8);
    this.jetGroup.add(fuse, wing, tail, burner);
    this.jetGroup.visible = false;
    this.root.add(this.jetGroup);

    const ringMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
      }),
    );
    const ring = new THREE.Mesh(this.trackGeo(new THREE.RingGeometry(4.2, 5.2, 24)), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    const laser = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.18, 0.4, 42, 8)),
      this.trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        }),
      ),
    );
    laser.position.y = 21;
    this.strikeBeacon.add(ring, laser);
    this.strikeBeacon.visible = false;
    this.root.add(this.strikeBeacon);
  }

  private buildVipMotorcade(): void {
    const blackMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.22, metalness: 0.85 }),
    );
    const chromeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 }),
    );
    const amberMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));

    // Lead Armored Limo-SUV + 2 offset escort SUV silhouettes
    const offsets: Array<[number, number, number]> = [
      [0, 0, 1.0],
      [-2.8, -6.5, 0.85],
      [2.8, 6.5, 0.85],
    ];
    for (const [ox, oz, sc] of offsets) {
      const car = new THREE.Group();
      car.position.set(ox, 0, oz);
      car.scale.setScalar(sc);
      const body = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.05, 0.85, 4.9)), blackMat);
      body.position.y = 0.72;
      const cabin = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.78, 0.65, 2.9)), blackMat);
      cabin.position.set(0, 1.38, -0.2);
      const grill = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.4, 0.36, 0.12)), chromeMat);
      grill.position.set(0, 0.7, 2.46);
      const siren = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.6, 0.14, 0.22)), amberMat);
      siren.position.set(0, 1.76, 0.1);
      car.add(body, cabin, grill, siren);
      this.vipGroup.add(car);
    }
    this.vipGroup.visible = false;
    this.root.add(this.vipGroup);

    this.vipBriefcaseMesh = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.85, 0.55, 0.28)),
      this.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xd97706,
          emissiveIntensity: 0.7,
          metalness: 0.85,
          roughness: 0.22,
        }),
      ),
    );
    this.vipBriefcaseMesh.visible = false;
    this.root.add(this.vipBriefcaseMesh);
  }

  private buildFestivalMelaCrowd(): void {
    this.melaGroup.position.set(MELA_POS.x, 0, MELA_POS.z);
    const poleMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
    const bannerColors = [0xf43f5e, 0xfacc15, 0x22d3ee, 0x10b981];
    // Festive overhead canopy arches
    for (const [ax, az] of [
      [-6.5, -5.5],
      [6.5, -5.5],
      [-6.5, 5.5],
      [6.5, 5.5],
    ]) {
      const pole = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 4.4, 8)), poleMat);
      pole.position.set(ax, 2.2, az);
      this.melaGroup.add(pole);
    }
    for (let i = 0; i < 12; i++) {
      const t = (i / 11) * 2 - 1;
      const flag = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(0.65, 0.48, 0.08)),
        this.trackMat(new THREE.MeshBasicMaterial({ color: bannerColors[i % bannerColors.length] })),
      );
      flag.position.set(t * 6.2, 4.15 - Math.cos(t * 1.1) * 0.45, 0);
      this.melaGroup.add(flag);
    }
    // 12 lively celebrating festival NPCs
    const bodyGeo = this.trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 1.05, 8));
    const headGeo = this.trackGeo(new THREE.SphereGeometry(0.22, 8, 8));
    const skinMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xb97d56, roughness: 0.65 }));
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rad = 2.8 + (i % 3) * 2.1;
      const bx = Math.cos(ang) * rad;
      const bz = Math.sin(ang) * rad;
      const dancer = new THREE.Group();
      const outfit = this.trackMat(
        new THREE.MeshStandardMaterial({ color: bannerColors[i % bannerColors.length], roughness: 0.6 }),
      );
      const torso = new THREE.Mesh(bodyGeo, outfit);
      torso.position.y = 0.75;
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.46;
      dancer.add(torso, head);
      dancer.position.set(bx, 0, bz);
      this.melaGroup.add(dancer);
      this.melaDancers.push({ group: dancer, baseX: bx, baseZ: bz, phase: i * 0.65 });
    }
    this.root.add(this.melaGroup);
  }

  public getVehicleDamageState(v: WorldVehicle): VehiclePartDamageState {
    let st = this.damageMap.get(v);
    if (!st) {
      st = {
        frontBumperIntact: true,
        rearBumperIntact: true,
        leftDoorIntact: true,
        rightDoorIntact: true,
        hoodIntact: true,
        windshieldState: 'intact',
        frontImpactAccum: 0,
        rearImpactAccum: 0,
        leftImpactAccum: 0,
        rightImpactAccum: 0,
      };
      this.damageMap.set(v, st);
    }
    return st;
  }

  public repairAllVehicleParts(v: WorldVehicle): void {
    const st = this.getVehicleDamageState(v);
    st.frontBumperIntact = true;
    st.rearBumperIntact = true;
    st.leftDoorIntact = true;
    st.rightDoorIntact = true;
    st.hoodIntact = true;
    st.windshieldState = 'intact';
    st.frontImpactAccum = 0;
    st.rearImpactAccum = 0;
    st.leftImpactAccum = 0;
    st.rightImpactAccum = 0;

    const r = v.rig;
    if (r.frontBumperPivot) r.frontBumperPivot.visible = true;
    if (r.rearBumperPivot) r.rearBumperPivot.visible = true;
    if (r.driverDoorPivot) {
      r.driverDoorPivot.visible = true;
      r.driverDoorPivot.rotation.y = 0;
    }
    if (r.rightDoorPivot) {
      r.rightDoorPivot.visible = true;
      r.rightDoorPivot.rotation.y = 0;
    }
    if (r.hoodPivot) {
      r.hoodPivot.visible = true;
      r.hoodPivot.rotation.x = 0;
    }
    if (r.windshieldMesh) {
      r.windshieldMesh.visible = true;
      if (r.glassMat) r.windshieldMesh.material = r.glassMat;
    }
  }

  private spawnDebrisPart(
    x: number,
    y: number,
    z: number,
    heading: number,
    colorHex: number,
    w: number,
    h: number,
    d: number,
    forceSpd: number,
  ): void {
    if (this.debrisPool.length >= 24) {
      const oldest = this.debrisPool.shift();
      if (oldest) {
        oldest.mesh.removeFromParent();
        oldest.mesh.geometry.dispose();
        (oldest.mesh.material as THREE.Material).dispose();
      }
    }
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, metalness: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + 0.6, z);
    mesh.rotation.y = heading;
    this.root.add(mesh);

    const sideAng = heading + (Math.random() - 0.5) * 2.2;
    const spd = Math.min(18, 5 + forceSpd * 0.45);
    this.debrisPool.push({
      mesh,
      vx: Math.sin(sideAng) * spd,
      vy: 4.5 + Math.random() * 4.2,
      vz: Math.cos(sideAng) * spd,
      rx: (Math.random() - 0.5) * 9,
      ry: (Math.random() - 0.5) * 9,
      rz: (Math.random() - 0.5) * 9,
      life: 7.5,
    });
  }

  public applyVehiclePartImpact(
    v: WorldVehicle,
    zone: 'front' | 'rear' | 'left' | 'right',
    forceSpd: number,
    isPlayerVehicle: boolean,
  ): void {
    if (forceSpd < 7) return;
    const st = this.getVehicleDamageState(v);
    const r = v.rig;
    const paintHex = v.baseColor ?? v.spec.primaryColor ?? 0x334155;
    let detachedLabel: string | null = null;

    if (zone === 'front') {
      st.frontImpactAccum += forceSpd;
      if (st.frontBumperIntact && st.frontImpactAccum >= 18 && r.frontBumperPivot) {
        st.frontBumperIntact = false;
        r.frontBumperPivot.visible = false;
        this.spawnDebrisPart(v.x, v.y, v.z, v.heading, 0x1e293b, 1.75, 0.24, 0.28, forceSpd);
        detachedLabel = 'Front Bumper Torn Off!';
      }
      if (st.hoodIntact && st.frontImpactAccum >= 34 && r.hoodPivot) {
        st.hoodIntact = false;
        r.hoodPivot.visible = false;
        this.spawnDebrisPart(v.x, v.y + 0.4, v.z, v.heading, paintHex, 1.4, 0.1, 1.05, forceSpd);
        detachedLabel = 'Hood Detached!';
      }
      if (st.windshieldState === 'intact' && st.frontImpactAccum >= 15 && r.windshieldMesh) {
        st.windshieldState = 'cracked';
        r.windshieldMesh.material = this.crackedGlassMat;
        this.cb.onBurst(v.x, v.y + 1.35, v.z, 6, 0xbae6fd, 4.2);
      } else if (st.windshieldState === 'cracked' && st.frontImpactAccum >= 32 && r.windshieldMesh) {
        st.windshieldState = 'shattered';
        r.windshieldMesh.visible = false;
        this.cb.onBurst(v.x, v.y + 1.35, v.z, 14, 0xe0f2fe, 6.2);
        detachedLabel = 'Windshield Shattered!';
      }
    } else if (zone === 'rear') {
      st.rearImpactAccum += forceSpd;
      if (st.rearBumperIntact && st.rearImpactAccum >= 18 && r.rearBumperPivot) {
        st.rearBumperIntact = false;
        r.rearBumperPivot.visible = false;
        this.spawnDebrisPart(v.x, v.y, v.z, v.heading, 0x1e293b, 1.75, 0.24, 0.28, forceSpd);
        detachedLabel = 'Rear Bumper Ripped Off!';
      }
    } else if (zone === 'left') {
      st.leftImpactAccum += forceSpd;
      if (st.leftDoorIntact && r.driverDoorPivot) {
        if (st.leftImpactAccum >= 22) {
          st.leftDoorIntact = false;
          r.driverDoorPivot.visible = false;
          this.spawnDebrisPart(v.x, v.y + 0.3, v.z, v.heading, paintHex, 0.12, 0.55, 1.05, forceSpd);
          detachedLabel = 'Left Door Knocked Off!';
        } else {
          r.driverDoorPivot.rotation.y = Math.min(0.65, r.driverDoorPivot.rotation.y + 0.28);
        }
      }
    } else if (zone === 'right') {
      st.rightImpactAccum += forceSpd;
      if (st.rightDoorIntact && r.rightDoorPivot) {
        if (st.rightImpactAccum >= 22) {
          st.rightDoorIntact = false;
          r.rightDoorPivot.visible = false;
          this.spawnDebrisPart(v.x, v.y + 0.3, v.z, v.heading, paintHex, 0.12, 0.55, 1.05, forceSpd);
          detachedLabel = 'Right Door Knocked Off!';
        } else {
          r.rightDoorPivot.rotation.y = Math.max(-0.65, r.rightDoorPivot.rotation.y - 0.28);
        }
      }
    }

    if (detachedLabel && isPlayerVehicle) {
      this.cb.onPopup(detachedLabel, 'alert');
      this.cb.onPlaySfx('impact');
    }
  }

  public toggleSniperThermal(): boolean {
    this.sniperThermalOn = !this.sniperThermalOn;
    return this.sniperThermalOn;
  }

  public isSniperThermalOn(): boolean {
    return this.sniperThermalOn;
  }

  public getEmpStallSec(): number {
    return this.empStallSec;
  }

  public notifyPitManeuver(): void {
    this.pitWarningSec = 2.4;
    this.cb.onPopup('COP PIT MANEUVER!', 'alert');
  }

  public buyStock(symbol: string, qty: number): boolean {
    const st = this.stockPrices[symbol];
    if (!st || qty <= 0) return false;
    const cost = Math.round(st.price * qty);
    if (!this.cb.onSpendCash(cost, `Bought ${qty} ${symbol}`)) return false;
    const h = this.holdings[symbol] ?? { shares: 0, avgBuy: 0 };
    const totalCost = h.shares * h.avgBuy + cost;
    h.shares += qty;
    h.avgBuy = Math.round((totalCost / Math.max(1, h.shares)) * 100) / 100;
    this.holdings[symbol] = h;
    this.cb.onPlaySfx('cash');
    this.cb.onPopup(`Bought ${qty} ${symbol} @ $${Math.round(st.price)}`, 'cyan');
    this.cb.onSaveCareer();
    return true;
  }

  public sellStock(symbol: string, qty: number): boolean {
    const st = this.stockPrices[symbol];
    const h = this.holdings[symbol];
    if (!st || !h || h.shares <= 0) return false;
    const actualQty = Math.min(h.shares, qty);
    const revenue = Math.round(st.price * actualQty);
    const costBasis = Math.round(h.avgBuy * actualQty);
    const profit = revenue - costBasis;
    this.realizedProfit += profit;
    h.shares -= actualQty;
    if (h.shares === 0) h.avgBuy = 0;
    this.cb.onAddCash(revenue, `${symbol} Sale`);
    this.cb.onPlaySfx('cash');
    this.cb.onPopup(
      `Sold ${actualQty} ${symbol} (${profit >= 0 ? '+' : ''}$${profit})`,
      profit >= 0 ? 'gold' : 'alert',
    );
    this.cb.onSaveCareer();
    return true;
  }

  public startSabotageMission(symbol: string): boolean {
    const def = STOCK_CATALOG.find((s) => s.symbol === symbol);
    if (!def) return false;
    this.activeSabotage = {
      symbol: def.symbol,
      targetName: def.sabotageTargetLabel,
      x: def.sabotagePos.x,
      z: def.sabotagePos.z,
      timeLeft: 95,
      rewardCash: 3500,
    };
    const sy = this.getSurfaceHeight(def.sabotagePos.x, def.sabotagePos.z);
    this.sabotageMesh.position.set(def.sabotagePos.x, sy, def.sabotagePos.z);
    this.sabotageMesh.visible = true;
    this.cb.onSetWaypoint(def.sabotagePos.x, def.sabotagePos.z);
    this.cb.onBanner(
      `SABOTAGE: ${def.sabotageTargetLabel}`,
      `Destroy target to crash ${def.symbol} & pump ${def.rivalSymbol}!`,
      'alert',
    );
    return true;
  }

  public launchVipMotorcade(playerX: number, playerZ: number): void {
    this.vipActive = true;
    this.vipBriefcaseReady = false;
    this.vipHp = this.vipMaxHp;
    this.vipS = 0.05;
    this.vipX = VIP_LOOP[0].x;
    this.vipZ = VIP_LOOP[0].z;
    this.vipBriefcaseMesh.visible = false;
    this.vipGroup.visible = true;
    this.cb.onSetWaypoint(this.vipX, this.vipZ);
    this.cb.onBanner(
      'SYNDICATE VIP MOTORCADE SPOTTED',
      `Ambush armored convoy (${Math.round(Math.hypot(this.vipX - playerX, this.vipZ - playerZ))}m) for $5,500 Briefcase!`,
      'sunset',
    );
  }

  public triggerNemesisVendetta(playerX: number, playerZ: number, forceId?: string): boolean {
    const candidates = this.nemesisRecords.filter(
      (n) => n.status !== 'eliminated' && !n.activeNpcId && (!forceId || n.seed.id === forceId),
    );
    if (candidates.length === 0) return false;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const ang = Math.random() * Math.PI * 2;
    const sx = THREE.MathUtils.clamp(playerX + Math.cos(ang) * 26, -88, 88);
    const sz = THREE.MathUtils.clamp(playerZ + Math.sin(ang) * 26, -88, 88);
    const npcId = `nemesis_${pick.seed.id}_${Date.now()}`;
    const hp = 240 + pick.rank * 90;
    pick.activeNpcId = npcId;
    pick.hp = hp;
    pick.maxHp = hp;
    pick.x = sx;
    pick.z = sz;
    this.cb.onSpawnNemesisUnit({
      id: npcId,
      x: sx,
      z: sz,
      hp,
      weapon: pick.seed.weapon,
      topColor: pick.seed.topColor,
      accentColor: pick.seed.accentColor,
    });
    this.cb.onBanner(
      `NEMESIS AMBUSH: "${pick.seed.alias}" ${pick.seed.name}`,
      `Rank ${pick.rank} · ${pick.seed.trait} · Bounty $${(pick.seed.baseBounty + pick.rank * 1200).toLocaleString()}`,
      'alert',
    );
    this.cb.onVoice(`${pick.seed.name} ne ambush lagaya hai! Dhyaan se!`);
    return true;
  }

  public notifyWorldEvent(kind: 'heist' | 'convoy' | 'turf' | 'sabotage', symbol?: string): void {
    const shift = (sym: string, pct: number) => {
      const s = this.stockPrices[sym];
      if (!s) return;
      s.prev = s.price;
      s.price = Math.max(45, Math.round(s.price * (1 + pct) * 100) / 100);
    };
    if (kind === 'heist') {
      shift('ZAVR', 0.16);
      shift('VAIR', -0.09);
    } else if (kind === 'convoy') {
      shift('KALL', -0.18);
      shift('BHRM', 0.14);
    } else if (kind === 'turf') {
      shift('DMART', 0.11);
    } else if (kind === 'sabotage' && symbol) {
      const def = STOCK_CATALOG.find((c) => c.symbol === symbol);
      shift(symbol, -0.28);
      if (def) shift(def.rivalSymbol, 0.22);
    }
  }

  public getTrophyCounts(bossesDefeatedCount: number): {
    bossesDefeated: number;
    nemesesEliminated: number;
    totalHonorScore: number;
  } {
    const nemEl = this.nemesisRecords.filter((n) => n.status === 'eliminated').length;
    return {
      bossesDefeated: bossesDefeatedCount,
      nemesesEliminated: nemEl,
      totalHonorScore: bossesDefeatedCount * 500 + nemEl * 350 + this.vipCapturedCount * 200 + this.sabotageCount * 150,
    };
  }

  public update(params: {
    dt: number;
    elapsed: number;
    isMainOutdoor: boolean;
    wantedStars: number;
    isRaining: boolean;
    playerX: number;
    playerY: number;
    playerZ: number;
    isDriving: boolean;
    currentVehicle: WorldVehicle | null;
    speedKmh: number;
    playerFired: boolean;
    shotPoint: { x: number; z: number } | null;
    vehicles: WorldVehicle[];
    npcs: WorldNpc[];
  }): void {
    const { dt, elapsed } = params;

    if (this.empStallSec > 0) this.empStallSec = Math.max(0, this.empStallSec - dt);
    if (this.pitWarningSec > 0) this.pitWarningSec = Math.max(0, this.pitWarningSec - dt);

    // 1. Live Stock Market Ticks every 4.5s
    this.marketTickTimer += dt;
    if (this.marketTickTimer >= 4.5) {
      this.marketTickTimer = 0;
      for (const s of STOCK_CATALOG) {
        const cur = this.stockPrices[s.symbol];
        cur.prev = cur.price;
        const delta = (Math.random() - 0.49) * s.volatility;
        const revert = ((s.basePrice - cur.price) / s.basePrice) * 0.08;
        cur.price = Math.max(40, Math.round(cur.price * (1 + delta + revert) * 100) / 100);
      }
    }

    // 2. Update Falling Car Debris Physics
    for (let i = this.debrisPool.length - 1; i >= 0; i--) {
      const d = this.debrisPool[i];
      d.life -= dt;
      d.vy -= 14 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      d.mesh.rotation.z += d.rz * dt;
      const gY = this.getSurfaceHeight(d.mesh.position.x, d.mesh.position.z) + 0.14;
      if (d.mesh.position.y < gY) {
        d.mesh.position.y = gY;
        d.vy = Math.abs(d.vy) * 0.35;
        d.vx *= 0.72;
        d.vz *= 0.72;
      }
      if (d.life <= 0) {
        d.mesh.removeFromParent();
        d.mesh.geometry.dispose();
        (d.mesh.material as THREE.Material).dispose();
        this.debrisPool.splice(i, 1);
      }
    }

    this.root.visible = params.isMainOutdoor;
    if (!params.isMainOutdoor) return;

    // 3. Sabotage Target Interaction
    if (this.activeSabotage) {
      this.activeSabotage.timeLeft -= dt;
      this.sabotageMesh.rotation.y += dt * 1.4;
      const dSab = Math.hypot(params.playerX - this.activeSabotage.x, params.playerZ - this.activeSabotage.z);
      const hitByShot =
        params.shotPoint &&
        Math.hypot(params.shotPoint.x - this.activeSabotage.x, params.shotPoint.z - this.activeSabotage.z) < 4.5;
      const hitByRam = params.isDriving && params.speedKmh > 25 && dSab < 3.6;
      if (hitByShot || hitByRam) {
        const sab = this.activeSabotage;
        this.activeSabotage = null;
        this.sabotageMesh.visible = false;
        this.sabotageCount++;
        this.cb.onExplosion(sab.x, this.getSurfaceHeight(sab.x, sab.z) + 0.5, sab.z, 7, 40);
        this.cb.onAddCash(sab.rewardCash, `Sabotage (${sab.symbol})`);
        this.cb.onAddRespect(140);
        this.cb.onAddWanted(2);
        this.notifyWorldEvent('sabotage', sab.symbol);
        this.cb.onBanner(
          `SABOTAGE COMPLETE · ${sab.symbol} CRASHED!`,
          `+$${sab.rewardCash.toLocaleString()} · Market shifted in your favor!`,
          'neon',
        );
        this.cb.onSaveCareer();
      } else if (this.activeSabotage.timeLeft <= 0) {
        this.activeSabotage = null;
        this.sabotageMesh.visible = false;
        this.cb.onPopup('Sabotage Window Closed', 'alert');
      }
    }

    // 4. Nemesis Lieutenant Vendetta Tracking & Random Escalation
    let anyActiveNemesis = false;
    for (const rec of this.nemesisRecords) {
      if (!rec.activeNpcId) continue;
      const found = params.npcs.find((n) => n.id === rec.activeNpcId);
      if (!found || found.state === 'downed') {
        rec.activeNpcId = null;
        rec.status = 'eliminated';
        rec.grudgeLevel = 0;
        const payout = rec.seed.baseBounty + rec.rank * 1200;
        this.cb.onAddCash(payout, `Nemesis Bounty: ${rec.seed.name}`);
        this.cb.onAddRespect(220);
        this.cb.onBanner(
          `NEMESIS ELIMINATED: ${rec.seed.name}`,
          `+$${payout.toLocaleString()} · Gold Trophy Unlocked in Penthouse War Room!`,
          'sunset',
        );
        this.cb.onSaveCareer();
      } else {
        anyActiveNemesis = true;
        rec.hp = Math.max(0, Math.round(found.hp));
        rec.maxHp = Math.max(1, Math.round(found.maxHp));
        rec.x = found.x;
        rec.z = found.z;
      }
    }
    if (!anyActiveNemesis && params.wantedStars >= 2) {
      this.nemesisAmbushTimer -= dt;
      if (this.nemesisAmbushTimer <= 0) {
        this.nemesisAmbushTimer = 55;
        this.triggerNemesisVendetta(params.playerX, params.playerZ);
      }
    }

    // 5. 6-Star Army Fighter Jet Airstrike Passes
    if (params.wantedStars >= 6) {
      if (!this.jetFlyoverActive && this.strikeCountdown <= 0) {
        this.jetCooldown -= dt;
        if (this.jetCooldown <= 0) {
          this.jetCooldown = 14;
          this.jetFlyoverActive = true;
          this.strikeCountdown = 2.4;
          this.strikeDetonated = false;
          this.strikeTargetX = params.playerX + (Math.random() - 0.5) * 8;
          this.strikeTargetZ = params.playerZ + (Math.random() - 0.5) * 8;
          const sy = this.getSurfaceHeight(this.strikeTargetX, this.strikeTargetZ);
          this.strikeBeacon.position.set(this.strikeTargetX, sy, this.strikeTargetZ);
          this.strikeBeacon.visible = true;
          this.jetHeading = Math.random() * Math.PI * 2;
          this.jetX = this.strikeTargetX - Math.sin(this.jetHeading) * 140;
          this.jetZ = this.strikeTargetZ - Math.cos(this.jetHeading) * 140;
          this.jetY = 52;
          this.jetGroup.visible = true;
          this.cb.onPopup('6-STAR AIRSTRIKE LOCK! MOVE OUT OF RED RING!', 'alert');
          this.cb.onPlaySfx('alert');
        }
      }
      if (this.jetFlyoverActive) {
        this.jetX += Math.sin(this.jetHeading) * 105 * dt;
        this.jetZ += Math.cos(this.jetHeading) * 105 * dt;
        this.jetGroup.position.set(this.jetX, this.jetY, this.jetZ);
        this.jetGroup.rotation.set(0, this.jetHeading, 0.14);
        if (this.strikeCountdown > 0) {
          this.strikeCountdown -= dt;
          this.strikeBeacon.rotation.y += dt * 4;
          if (this.strikeCountdown <= 0 && !this.strikeDetonated) {
            this.strikeDetonated = true;
            this.strikeBeacon.visible = false;
            const ey = this.getSurfaceHeight(this.strikeTargetX, this.strikeTargetZ);
            this.cb.onExplosion(this.strikeTargetX, ey + 0.4, this.strikeTargetZ, 9.5, 42);
            this.cb.onPlaySfx('explosion');
          }
        }
        if (Math.hypot(this.jetX - this.strikeTargetX, this.jetZ - this.strikeTargetZ) > 160) {
          this.jetFlyoverActive = false;
          this.jetGroup.visible = false;
          this.strikeBeacon.visible = false;
        }
      }
    } else {
      this.jetFlyoverActive = false;
      this.jetGroup.visible = false;
      this.strikeBeacon.visible = false;
      this.strikeCountdown = 0;
    }

    // 6. VIP Motorcade Movement & Ambush
    if (this.vipActive) {
      this.vipS = (this.vipS + dt * 0.014) % 1;
      const segs = VIP_LOOP.length;
      const f = this.vipS * segs;
      const idx = Math.floor(f) % segs;
      const next = (idx + 1) % segs;
      const k = f - Math.floor(f);
      const a = VIP_LOOP[idx];
      const b = VIP_LOOP[next];
      this.vipX = THREE.MathUtils.lerp(a.x, b.x, k);
      this.vipZ = THREE.MathUtils.lerp(a.z, b.z, k);
      this.vipHeading = Math.atan2(b.x - a.x, b.z - a.z);
      const vy = this.getSurfaceHeight(this.vipX, this.vipZ);
      this.vipGroup.position.set(this.vipX, vy, this.vipZ);
      this.vipGroup.rotation.y = this.vipHeading;

      const dVip = Math.hypot(params.playerX - this.vipX, params.playerZ - this.vipZ);
      let dmg = 0;
      if (params.isDriving && params.speedKmh > 28 && dVip < 5.0) {
        dmg += params.speedKmh * 0.65;
      }
      if (params.shotPoint && Math.hypot(params.shotPoint.x - this.vipX, params.shotPoint.z - this.vipZ) < 5.5) {
        dmg += 44;
      }
      if (dmg > 0) {
        this.vipHp -= dmg;
        this.cb.onBurst(this.vipX, vy + 1.1, this.vipZ, 7, 0xfbbf24, 4.5);
        this.cb.onAddWanted(1);
        if (this.vipHp <= 0) {
          this.vipActive = false;
          this.vipGroup.visible = false;
          this.vipBriefcaseReady = true;
          this.vipBriefcasePos = { x: this.vipX, z: this.vipZ };
          this.vipBriefcaseMesh.position.set(this.vipX, vy + 0.6, this.vipZ);
          this.vipBriefcaseMesh.visible = true;
          this.cb.onExplosion(this.vipX, vy + 0.6, this.vipZ, 6, 15);
          this.cb.onBanner('VIP MOTORCADE DISABLED!', 'Grab the dropped Golden Vault Briefcase!', 'sunset');
        }
      }
    }
    if (this.vipBriefcaseReady) {
      this.vipBriefcaseMesh.rotation.y += dt * 2.4;
      if (Math.hypot(params.playerX - this.vipBriefcasePos.x, params.playerZ - this.vipBriefcasePos.z) < 3.8) {
        this.vipBriefcaseReady = false;
        this.vipBriefcaseMesh.visible = false;
        this.vipCapturedCount++;
        this.cb.onAddCash(5500, 'VIP Syndicate Briefcase');
        this.cb.onAddRespect(190);
        this.notifyWorldEvent('convoy');
        this.cb.onPlaySfx('cash');
        this.cb.onPopup('+$5,500 VIP Briefcase!', 'gold');
        this.cb.onSaveCareer();
      }
    }

    // 7. Street Festival (Mela) Crowd Animation & Dynamic Scatter
    const distMela = Math.hypot(params.playerX - MELA_POS.x, params.playerZ - MELA_POS.z);
    if (distMela < MELA_POS.radius + 6 && (params.playerFired || (params.isDriving && params.speedKmh > 38))) {
      this.melaPanicTimer = 6.5;
    }
    if (this.melaPanicTimer > 0) this.melaPanicTimer = Math.max(0, this.melaPanicTimer - dt);
    const melaBaseY = this.getSurfaceHeight(MELA_POS.x, MELA_POS.z);
    this.melaGroup.position.y = melaBaseY;
    for (let i = 0; i < this.melaDancers.length; i++) {
      const md = this.melaDancers[i];
      if (this.melaPanicTimer > 0) {
        const outAng = Math.atan2(md.baseZ, md.baseX);
        const scatter = (6.5 - this.melaPanicTimer) * 2.4;
        md.group.position.set(
          md.baseX + Math.cos(outAng) * Math.min(8, scatter),
          Math.abs(Math.sin(elapsed * 12 + md.phase)) * 0.18,
          md.baseZ + Math.sin(outAng) * Math.min(8, scatter),
        );
      } else {
        md.group.position.set(
          md.baseX + Math.sin(elapsed * 1.4 + md.phase) * 0.35,
          Math.abs(Math.sin(elapsed * 5.2 + md.phase)) * 0.22,
          md.baseZ + Math.cos(elapsed * 1.4 + md.phase) * 0.35,
        );
        md.group.rotation.y = Math.sin(elapsed * 2.2 + md.phase) * 0.55;
      }
    }

    // 8. EMP Pulse Strip Roadblocks at 3+ Wanted Stars
    if (params.wantedStars >= 3 && params.isDriving && params.speedKmh > 42) {
      this.empDeployCooldown -= dt;
      if (this.empDeployCooldown <= 0 && this.empStrips.length < 3) {
        this.empDeployCooldown = 14;
        const vehHeading = params.currentVehicle?.heading ?? 0;
        const ex = THREE.MathUtils.clamp(params.playerX + Math.sin(vehHeading) * 44, -84, 84);
        const ez = THREE.MathUtils.clamp(params.playerZ + Math.cos(vehHeading) * 44, -84, 84);
        const ey = this.getSurfaceHeight(ex, ez);
        const grp = new THREE.Group();
        grp.position.set(ex, ey + 0.08, ez);
        grp.rotation.y = vehHeading;
        const bar = new THREE.Mesh(
          this.trackGeo(new THREE.BoxGeometry(5.6, 0.16, 0.55)),
          this.trackMat(new THREE.MeshBasicMaterial({ color: 0x06b6d4 })),
        );
        grp.add(bar);
        this.root.add(grp);
        this.empStrips.push({ group: grp, x: ex, z: ez, heading: vehHeading, triggered: false, life: 16 });
      }
    }
    for (let i = this.empStrips.length - 1; i >= 0; i--) {
      const strip = this.empStrips[i];
      strip.life -= dt;
      if (!strip.triggered && params.isDriving) {
        const dEmp = Math.hypot(params.playerX - strip.x, params.playerZ - strip.z);
        if (dEmp < 3.4) {
          strip.triggered = true;
          this.empStallSec = 3.5;
          if (params.currentVehicle) params.currentVehicle.speed *= 0.45;
          this.cb.onBurst(strip.x, this.getSurfaceHeight(strip.x, strip.z) + 0.5, strip.z, 14, 0x22d3ee, 6.5);
          this.cb.onPlaySfx('emp');
          this.cb.onPopup('EMP ROADBLOCK HIT! Electronics Scrambled 3.5s', 'alert');
        }
      }
      if (strip.life <= 0 || strip.triggered) {
        strip.group.removeFromParent();
        this.empStrips.splice(i, 1);
      }
    }
  }

  public getHudState(opts: {
    playerX: number;
    playerZ: number;
    wantedStars: number;
    vehicles: WorldVehicle[];
    currentVehicle: WorldVehicle | null;
    isRaining: boolean;
    bossesDefeatedCount: number;
  }): Gta6RealismHudState {
    let portfolioValue = 0;
    let totalInvested = 0;
    const stocks: DalalXStockInfo[] = STOCK_CATALOG.map((def) => {
      const st = this.stockPrices[def.symbol];
      const h = this.holdings[def.symbol] ?? { shares: 0, avgBuy: 0 };
      const changePct = st.prev > 0 ? Math.round(((st.price - st.prev) / st.prev) * 1000) / 10 : 0;
      portfolioValue += Math.round(st.price * h.shares);
      totalInvested += Math.round(h.avgBuy * h.shares);
      return {
        symbol: def.symbol,
        name: def.name,
        sector: def.sector,
        price: Math.round(st.price * 100) / 100,
        prevPrice: Math.round(st.prev * 100) / 100,
        changePct,
        sharesOwned: h.shares,
        avgBuyPrice: h.avgBuy,
        sabotageTargetLabel: def.sabotageTargetLabel,
      };
    });

    const nemeses: NemesisLieutenantInfo[] = this.nemesisRecords.map((r) => ({
      id: r.seed.id,
      name: r.seed.name,
      alias: r.seed.alias,
      district: r.seed.district,
      trait: r.seed.trait,
      rank: r.rank,
      status: r.status,
      grudgeLevel: r.grudgeLevel,
      bountyCash: r.seed.baseBounty + r.rank * 1200,
      activeInWorld: Boolean(r.activeNpcId),
      hp: r.hp,
      maxHp: r.maxHp,
      distM: r.activeNpcId ? Math.round(Math.hypot(r.x - opts.playerX, r.z - opts.playerZ)) : 0,
    }));

    const activeNem = this.nemesisRecords.find((r) => Boolean(r.activeNpcId));
    let nearestTankDist = 999;
    let tankActive = false;
    for (const v of opts.vehicles) {
      if (v.spec.kind === 'rhino' && !v.wrecked) {
        tankActive = true;
        const d = Math.round(Math.hypot(v.x - opts.playerX, v.z - opts.playerZ));
        if (d < nearestTankDist) nearestTankDist = d;
      }
    }

    const dmgState = opts.currentVehicle ? this.getVehicleDamageState(opts.currentVehicle) : null;

    return {
      stocks,
      portfolioValue,
      totalStockProfit: this.realizedProfit + (portfolioValue - totalInvested),
      activeSabotage: this.activeSabotage
        ? {
            symbol: this.activeSabotage.symbol,
            targetName: this.activeSabotage.targetName,
            distM: Math.round(Math.hypot(this.activeSabotage.x - opts.playerX, this.activeSabotage.z - opts.playerZ)),
            timeLeftSec: Math.max(0, Math.ceil(this.activeSabotage.timeLeft)),
            rewardCash: this.activeSabotage.rewardCash,
          }
        : null,
      nemeses,
      activeNemesisVendetta: activeNem
        ? {
            name: activeNem.seed.name,
            alias: activeNem.seed.alias,
            trait: activeNem.seed.trait,
            hp: activeNem.hp,
            maxHp: activeNem.maxHp,
            distM: Math.round(Math.hypot(activeNem.x - opts.playerX, activeNem.z - opts.playerZ)),
            bountyCash: activeNem.seed.baseBounty + activeNem.rank * 1200,
          }
        : null,
      armyLockdown: {
        active: opts.wantedStars >= 6,
        tankActive,
        tankDistM: tankActive ? nearestTankDist : 0,
        jetIncomingSec: this.strikeCountdown > 0 ? Math.ceil(this.strikeCountdown * 10) / 10 : null,
        airstrikeWarning: this.strikeCountdown > 0,
      },
      vipMotorcade: {
        active: this.vipActive,
        hpPct: Math.max(0, Math.round((this.vipHp / this.vipMaxHp) * 100)),
        distM: Math.round(
          Math.hypot(
            (this.vipBriefcaseReady ? this.vipBriefcasePos.x : this.vipX) - opts.playerX,
            (this.vipBriefcaseReady ? this.vipBriefcasePos.z : this.vipZ) - opts.playerZ,
          ),
        ),
        briefcaseReady: this.vipBriefcaseReady,
        rewardCash: 5500,
      },
      festivalCrowd: {
        active: true,
        name: 'Central Mela Square',
        distM: Math.round(Math.hypot(MELA_POS.x - opts.playerX, MELA_POS.z - opts.playerZ)),
        panicActive: this.melaPanicTimer > 0,
      },
      empStallSec: Math.round(this.empStallSec * 10) / 10,
      pitWarningSec: Math.round(this.pitWarningSec * 10) / 10,
      sniperThermalOn: this.sniperThermalOn,
      rainLensActive: opts.isRaining,
      vehicleDamageParts: dmgState
        ? {
            frontBumperIntact: dmgState.frontBumperIntact,
            rearBumperIntact: dmgState.rearBumperIntact,
            leftDoorIntact: dmgState.leftDoorIntact,
            rightDoorIntact: dmgState.rightDoorIntact,
            hoodIntact: dmgState.hoodIntact,
            windshieldState: dmgState.windshieldState,
          }
        : null,
      penthouseTrophies: this.getTrophyCounts(opts.bossesDefeatedCount),
    };
  }

  public getSaveData(): Gta6RealismSaveData {
    return {
      holdings: { ...this.holdings },
      realizedProfit: this.realizedProfit,
      nemeses: this.nemesisRecords.map((r) => ({
        id: r.seed.id,
        rank: r.rank,
        status: r.status,
        grudgeLevel: r.grudgeLevel,
      })),
      vipCapturedCount: this.vipCapturedCount,
      sabotageCount: this.sabotageCount,
    };
  }

  public loadSaveData(data: Partial<Gta6RealismSaveData>): void {
    if (data.holdings) {
      for (const [k, v] of Object.entries(data.holdings)) {
        if (this.holdings[k] && typeof v?.shares === 'number') {
          this.holdings[k] = { shares: Math.max(0, v.shares), avgBuy: Number(v.avgBuy) || 0 };
        }
      }
    }
    if (typeof data.realizedProfit === 'number') this.realizedProfit = data.realizedProfit;
    if (typeof data.vipCapturedCount === 'number') this.vipCapturedCount = data.vipCapturedCount;
    if (typeof data.sabotageCount === 'number') this.sabotageCount = data.sabotageCount;
    if (Array.isArray(data.nemeses)) {
      for (const saved of data.nemeses) {
        const rec = this.nemesisRecords.find((r) => r.seed.id === saved.id);
        if (rec) {
          rec.rank = Math.max(1, Math.min(3, saved.rank || 1));
          rec.status = saved.status === 'eliminated' || saved.status === 'wounded' ? saved.status : 'active';
          rec.grudgeLevel = typeof saved.grudgeLevel === 'number' ? saved.grudgeLevel : 25;
        }
      }
    }
  }

  public dispose(): void {
    for (const d of this.debrisPool) {
      d.mesh.removeFromParent();
      d.mesh.geometry.dispose();
      (d.mesh.material as THREE.Material).dispose();
    }
    this.debrisPool.length = 0;
    for (const s of this.empStrips) s.group.removeFromParent();
    this.empStrips.length = 0;
    for (const g of this.ownedGeos) g.dispose();
    for (const m of this.ownedMats) m.dispose();
    for (const t of this.ownedTex) t.dispose();
    this.root.removeFromParent();
  }
}
