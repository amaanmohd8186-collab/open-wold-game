import * as THREE from 'three';
import type { WorldVehicle } from './world';
import type { WeatherType } from './types';

export interface BharatBusinessDef {
  id: string;
  name: string;
  hindiTag: string;
  x: number;
  z: number;
  price: number;
  incomePerTick: number;
  color: number;
}

export interface RaceLeaderboardEntry {
  timeSec: number;
  dateLabel: string;
  plate: string;
}

export interface ProPackUiState {
  plateText: string;
  wrapHex: string;
  rimHex: string;
  ownedBusinessIds: string[];
  totalPassiveEarned: number;
  raceActive: boolean;
  raceCheckpoint: number;
  raceTotalCheckpoints: number;
  raceElapsedSec: number;
  bestRaceSec: number | null;
  leaderboard: RaceLeaderboardEntry[];
  ghostAvailable: boolean;
  convoyActive: boolean;
  trafficSignalsActive: boolean;
  currentSignalPhase: 'GREEN' | 'YELLOW' | 'RED';
  cutsceneActive: boolean;
  cutsceneTitle: string;
  cutsceneSubtitle: string;
  stuntScore: number;
  stuntComboText: string | null;
  lastIncomeToast: string | null;
}

export const BHARAT_WRAPS: Array<{ id: string; name: string; hex: string; roughness: number; metalness: number }> = [
  { id: 'obsidian', name: 'Jet Black', hex: '#0d1117', roughness: 0.12, metalness: 0.88 },
  { id: 'saffron', name: 'Saffron Fire', hex: '#f97316', roughness: 0.16, metalness: 0.72 },
  { id: 'emerald', name: 'Royal Emerald', hex: '#10b981', roughness: 0.16, metalness: 0.78 },
  { id: 'cyan', name: 'Neon Cyan', hex: '#06b6d4', roughness: 0.14, metalness: 0.82 },
  { id: 'pearl', name: 'Pearl White', hex: '#f8fafc', roughness: 0.18, metalness: 0.48 },
  { id: 'gold', name: '24K Gold', hex: '#f5b851', roughness: 0.10, metalness: 0.96 },
];

export const BHARAT_RIMS: Array<{ id: string; name: string; hex: string }> = [
  { id: 'silver', name: 'Chrome', hex: '#e2e8f0' },
  { id: 'gold', name: 'Gold Alloy', hex: '#fbbf24' },
  { id: 'cyan', name: 'Cyan Glow', hex: '#22d3ee' },
  { id: 'crimson', name: 'Red Sport', hex: '#f43f5e' },
];

export const BHARAT_BUSINESSES: BharatBusinessDef[] = [
  { id: 'chai_tapri', name: 'Sharma Ji Chai Tapri', hindiTag: 'गरम चाय & बन मस्का', x: 18, z: 22, price: 800, incomePerTick: 180, color: 0xf97316 },
  { id: 'punjabi_dhaba', name: 'NH-48 Punjabi Dhaba', hindiTag: 'हाईवे तड़का', x: -24, z: -18, price: 1800, incomePerTick: 420, color: 0xeab308 },
  { id: 'auto_customs', name: 'Bharat Auto Customs', hindiTag: 'मॉडिफिकेशन गैराज', x: 24, z: -48, price: 3200, incomePerTick: 750, color: 0x06b6d4 },
  { id: 'spice_emporium', name: 'Royal Spice Emporium', hindiTag: 'GI मसाला बाज़ार', x: -28, z: 42, price: 5000, incomePerTick: 1200, color: 0x10b981 },
];

const RACE_CHECKPOINTS: Array<{ x: number; z: number; yaw: number }> = [
  { x: 0, z: -26, yaw: 0 },
  { x: 0, z: -86, yaw: 0.35 },
  { x: 58, z: -96, yaw: 1.57 },
  { x: 86, z: -32, yaw: 3.14 },
  { x: 78, z: 36, yaw: 3.5 },
  { x: 14, z: 18, yaw: 4.71 },
];

const STORAGE_KEY_PRO = 'bharat_pro_pack_v1';
const STORAGE_KEY_GHOST = 'bharat_race_ghost_v1';

interface GhostSample {
  t: number;
  x: number;
  y: number;
  z: number;
  h: number;
}

interface TrafficSignalNode {
  group: THREE.Group;
  x: number;
  z: number;
  redMat: THREE.MeshBasicMaterial;
  yellowMat: THREE.MeshBasicMaterial;
  greenMat: THREE.MeshBasicMaterial;
  halo: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
}

interface StuntRampNode {
  group: THREE.Group;
  x: number;
  z: number;
  yaw: number;
  chevrons: THREE.Mesh[];
  cooldown: number;
}

interface BusinessNode {
  def: BharatBusinessDef;
  group: THREE.Group;
  coin: THREE.Mesh;
  beacon: THREE.Mesh;
  ring: THREE.Mesh;
  awningMat: THREE.MeshStandardMaterial;
}

interface ConvoyCar {
  group: THREE.Group;
  name: string;
  offsetRight: number;
  offsetBack: number;
  wheels: THREE.Mesh[];
  x: number;
  z: number;
  yaw: number;
  neonMat: THREE.MeshBasicMaterial;
}

interface ConfettiPiece {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  life: number;
}

interface PuddleRipple {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
}

interface CutsceneLine {
  title: string;
  subtitle: string;
  hindiVoice: string;
}

const CUTSCENE_SCRIPTS: CutsceneLine[] = [
  {
    title: 'MISSION BRIEF · MUMBAI TO HIMALAYAS',
    subtitle: 'Bharat ke 37 states, neon highways aur Chandrayaan mission ab aapke control me hain!',
    hindiVoice: 'Namaskar Bharat! Mumbai Marine Drive se Himalayas aur Chandrayaan Moon tak, sab kuch aapke haath me hai. Engine start karo!',
  },
  {
    title: 'NH-48 STREET SYNDICATE',
    subtitle: 'Raat ko monsoon barish me drift maaro, stunt ramps koodo aur best ghost record tod do!',
    hindiVoice: 'Hoshiyar driver! NH-48 par street race shuru hone wali hai. Nitro full rakho aur rival crew ko piche chhod do!',
  },
  {
    title: 'BHARAT EMPIRE TYCOON',
    subtitle: 'Chai Tapri se Royal Spice Emporium tak apne businesses kharido aur har second passive kamayi pao!',
    hindiVoice: 'Apna karobaar badhao! Har dhaba aur garage aapko har pal paise kama kar dega. Taiyaar ho jao!',
  },
];

export interface BharatUpgradesCallbacks {
  getSurfaceHeight: (x: number, z: number) => number;
  onAddCash: (amount: number, reason: string) => void;
  onSpendCash: (amount: number, reason: string) => boolean;
  onSpeakHindi: (text: string) => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onForceStorm: () => void;
}

export class BharatUpgradesSystem {
  private readonly root = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly callbacks: BharatUpgradesCallbacks;

  private elapsed = 0;
  private plateText = 'MH 01 VI 2026';
  private wrapHex = '#0d1117';
  private rimHex = '#e2e8f0';
  private plateAttachedVehicle: WorldVehicle | null = null;
  private plateMesh: THREE.Mesh | null = null;
  private plateCanvas: HTMLCanvasElement;
  private plateTex: THREE.CanvasTexture;

  // Traffic signals
  private signals: TrafficSignalNode[] = [];
  private signalsActive = true;
  private signalTimer = 0;
  private signalPhase: 'GREEN' | 'YELLOW' | 'RED' = 'GREEN';

  // Weather FX: puddle ripples + 3D lightning bolt + sky flash
  private ripples: PuddleRipple[] = [];
  private rippleSpawnTimer = 0;
  private lightningMesh: THREE.Line;
  private lightningMat: THREE.LineBasicMaterial;
  private lightningLight: THREE.PointLight;
  private lightningTimer = 0;
  private lightningNextIn = 6.5;

  // Stunt ramps
  private ramps: StuntRampNode[] = [];
  private stuntScore = 0;
  private stuntComboText: string | null = null;
  private stuntComboTimer = 0;
  private airJumpActive = false;
  private airSpinTimer = 0;

  // Businesses
  private businessNodes: BusinessNode[] = [];
  private ownedBusinessIds = new Set<string>();
  private passiveTimer = 0;
  private totalPassiveEarned = 0;
  private lastIncomeToast: string | null = null;
  private incomeToastTimer = 0;

  // Street Race + Ghost Car
  private raceGates: Array<{ group: THREE.Group; ring: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  private raceActive = false;
  private raceCheckpoint = 0;
  private raceElapsedSec = 0;
  private leaderboard: RaceLeaderboardEntry[] = [];
  private recordedGhost: GhostSample[] = [];
  private bestGhost: GhostSample[] = [];
  private ghostRecordTimer = 0;
  private ghostGroup: THREE.Group;
  private confetti: ConfettiPiece[] = [];

  // AI Crew Convoy
  private convoyActive = false;
  private convoyCars: ConvoyCar[] = [];

  // Hindi Voice Cutscene camera override
  private cutsceneActive = false;
  private cutsceneTimer = 0;
  private cutsceneDuration = 7.5;
  private cutsceneIdx = 0;
  private cutsceneTitle = '';
  private cutsceneSubtitle = '';
  private cutsceneAnchor = new THREE.Vector3();

  private uiStateDirty = true;
  private cachedState: ProPackUiState | null = null;
  private disposed = false;

  constructor(worldGroup: THREE.Group, callbacks: BharatUpgradesCallbacks) {
    this.worldGroup = worldGroup;
    this.callbacks = callbacks;
    this.root.name = 'bharat_pro_upgrades_root';
    this.worldGroup.add(this.root);

    this.plateCanvas = document.createElement('canvas');
    this.plateCanvas.width = 512;
    this.plateCanvas.height = 128;
    this.plateTex = new THREE.CanvasTexture(this.plateCanvas);
    this.plateTex.anisotropy = 4;
    this.redrawPlateTexture();

    this.loadPersistence();
    this.buildTrafficSignals();
    this.buildStuntRamps();
    this.buildBusinesses();
    this.buildRaceGates();
    this.buildConvoyCars();

    // Ghost replay car
    this.ghostGroup = this.createStyledCarMesh(0x22d3ee, true).group;
    this.ghostGroup.visible = false;
    this.root.add(this.ghostGroup);

    // 3D Lightning bolt & flash light
    this.lightningMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95 });
    const lGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 88, 0),
      new THREE.Vector3(0, 0, 0),
    ]);
    this.lightningMesh = new THREE.Line(lGeo, this.lightningMat);
    this.lightningMesh.visible = false;
    this.root.add(this.lightningMesh);

    this.lightningLight = new THREE.PointLight(0xbae6fd, 0, 180, 1.4);
    this.lightningLight.position.set(0, 52, 0);
    this.root.add(this.lightningLight);

    // Monsoon road ripple pool
    const rippleGeo = new THREE.TorusGeometry(0.23, 0.045, 6, 20);
    rippleGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rippleGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.ripples.push({ mesh, mat, age: 10, maxAge: 0.9 });
    }
  }

  private loadPersistence(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRO);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.plateText === 'string' && parsed.plateText.trim()) this.plateText = parsed.plateText.trim().slice(0, 14).toUpperCase();
        if (typeof parsed.wrapHex === 'string') this.wrapHex = parsed.wrapHex;
        if (typeof parsed.rimHex === 'string') this.rimHex = parsed.rimHex;
        if (Array.isArray(parsed.ownedBusinessIds)) {
          for (const id of parsed.ownedBusinessIds) this.ownedBusinessIds.add(String(id));
        }
        if (Array.isArray(parsed.leaderboard)) this.leaderboard = parsed.leaderboard.slice(0, 5);
        if (typeof parsed.totalPassiveEarned === 'number') this.totalPassiveEarned = parsed.totalPassiveEarned;
      }
      const gRaw = localStorage.getItem(STORAGE_KEY_GHOST);
      if (gRaw) {
        const gParsed = JSON.parse(gRaw);
        if (Array.isArray(gParsed)) this.bestGhost = gParsed;
      }
    } catch {
      // Ignore storage failures
    }
  }

  private savePersistence(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY_PRO,
        JSON.stringify({
          plateText: this.plateText,
          wrapHex: this.wrapHex,
          rimHex: this.rimHex,
          ownedBusinessIds: Array.from(this.ownedBusinessIds),
          leaderboard: this.leaderboard,
          totalPassiveEarned: this.totalPassiveEarned,
        }),
      );
      if (this.bestGhost.length > 0) {
        localStorage.setItem(STORAGE_KEY_GHOST, JSON.stringify(this.bestGhost.slice(0, 260)));
      }
    } catch {
      // Ignore quota errors
    }
  }

  private redrawPlateTexture(): void {
    const ctx = this.plateCanvas.getContext('2d');
    if (!ctx) return;
    // White reflective Indian High-Security Plate (HSRP)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 128);
    // Border
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 118);
    // Left IND blue strip with tricolor micro-bar
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(10, 10, 62, 108);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(18, 22, 46, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(18, 32, 46, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(18, 42, 46, 10);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IND', 41, 86);
    // Bold plate number
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 58px monospace';
    ctx.fillText(this.plateText || 'MH 01 VI 26', 290, 66);
    this.plateTex.needsUpdate = true;
  }

  private attachPlateAndTuneToVehicle(v: WorldVehicle | null): void {
    if (!v) return;
    if (this.plateAttachedVehicle !== v) {
      if (this.plateMesh && this.plateMesh.parent) {
        this.plateMesh.parent.remove(this.plateMesh);
      }
      const pGeo = new THREE.BoxGeometry(0.92, 0.24, 0.06);
      const pMat = new THREE.MeshStandardMaterial({
        map: this.plateTex,
        roughness: 0.28,
        metalness: 0.2,
      });
      this.plateMesh = new THREE.Mesh(pGeo, pMat);
      this.plateMesh.position.set(0, 0.62, v.spec.length * 0.5 + 0.04);
      v.rig.group.add(this.plateMesh);
      this.plateAttachedVehicle = v;
    }
  }

  public setCustomPlate(text: string): void {
    const clean = text.trim().toUpperCase().slice(0, 14) || 'MH 01 VI 2026';
    this.plateText = clean;
    this.redrawPlateTexture();
    this.savePersistence();
    this.uiStateDirty = true;
    this.callbacks.onBanner('Number Plate Updated', `HSRP Plate: ${clean}`, 'neon');
  }

  public applyWrap(hex: string, vehicle: WorldVehicle | null): void {
    this.wrapHex = hex;
    const def = BHARAT_WRAPS.find((w) => w.hex === hex) ?? BHARAT_WRAPS[0];
    if (vehicle) {
      vehicle.rig.paintMat.color.set(hex);
      vehicle.rig.paintMat.roughness = def.roughness;
      vehicle.rig.paintMat.metalness = def.metalness;
      vehicle.rig.paintMat.needsUpdate = true;
      vehicle.rig.neonMat?.color.set(hex);
      vehicle.suspVy += 2.6; // bouncy hydraulic feedback animation!
    }
    this.savePersistence();
    this.uiStateDirty = true;
    this.callbacks.onBanner('Custom Car Wrap Applied', `${def.name} finish active!`, 'neon');
  }

  public applyRimColor(hex: string, vehicle: WorldVehicle | null): void {
    this.rimHex = hex;
    if (vehicle) {
      if (vehicle.rig.rimMat) {
        vehicle.rig.rimMat.color.set(hex);
        vehicle.rig.rimMat.emissive?.set(hex);
        if (vehicle.rig.rimMat.emissiveIntensity !== undefined) {
          vehicle.rig.rimMat.emissiveIntensity = hex === '#22d3ee' || hex === '#f43f5e' ? 0.85 : 0.15;
        }
      }
      vehicle.suspVy += 2.2;
    }
    this.savePersistence();
    this.uiStateDirty = true;
    this.callbacks.onBanner('Alloy Rims Updated', `Wheel finish set to ${hex}`, 'sunset');
  }

  private buildTrafficSignals(): void {
    const coords = [
      { x: 10, z: -10, yaw: 0 },
      { x: -10, z: -10, yaw: Math.PI },
      { x: 10, z: 54, yaw: 0 },
      { x: -10, z: -74, yaw: Math.PI },
    ];
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.35 });
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
    for (const c of coords) {
      const g = new THREE.Group();
      const gy = this.callbacks.getSurfaceHeight(c.x, c.z);
      g.position.set(c.x, gy, c.z);
      g.rotation.y = c.yaw;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.4, 8), poleMat);
      pole.position.y = 3.2;
      g.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 0.16), poleMat);
      arm.position.set(-1.7, 6.1, 0);
      g.add(arm);

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.55, 0.44), housingMat);
      box.position.set(-3.2, 5.65, 0);
      g.add(box);

      const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const yellowMat = new THREE.MeshBasicMaterial({ color: 0x422006 });
      const greenMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });

      const rL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), redMat);
      rL.position.set(-3.2, 6.12, 0.22);
      const yL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), yellowMat);
      yL.position.set(-3.2, 5.65, 0.22);
      const gL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), greenMat);
      gL.position.set(-3.2, 5.18, 0.22);
      g.add(rL, yL, gL);

      const haloMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.26, depthWrite: false });
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), haloMat);
      halo.position.set(-3.2, 5.18, 0.28);
      g.add(halo);

      this.root.add(g);
      this.signals.push({ group: g, x: c.x, z: c.z, redMat, yellowMat, greenMat, halo, haloMat });
    }
  }

  private buildStuntRamps(): void {
    const spots = [
      { x: 0, z: 2, yaw: 0 },
      { x: 26, z: -28, yaw: Math.PI * 0.5 },
      { x: -16, z: -56, yaw: 0 },
      { x: 48, z: 12, yaw: -Math.PI * 0.45 },
    ];
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
    for (const s of spots) {
      const g = new THREE.Group();
      const gy = this.callbacks.getSurfaceHeight(s.x, s.z);
      g.position.set(s.x, gy, s.z);
      g.rotation.y = s.yaw;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.36, 9.4), bodyMat);
      deck.position.set(0, 1.35, 0);
      deck.rotation.x = 0.28;
      g.add(deck);

      const chevrons: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const cm = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf5b851 : 0x22d3ee, transparent: true, opacity: 0.9 });
        const strip = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 0.46), cm);
        strip.position.set(0, 0.62 + i * 0.52, 3.0 - i * 2.0);
        strip.rotation.x = 0.28;
        g.add(strip);
        chevrons.push(strip);
      }

      this.root.add(g);
      this.ramps.push({ group: g, x: s.x, z: s.z, yaw: s.yaw, chevrons, cooldown: 0 });
    }
  }

  private buildBusinesses(): void {
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.55 });
    for (const def of BHARAT_BUSINESSES) {
      const g = new THREE.Group();
      const gy = this.callbacks.getSurfaceHeight(def.x, def.z);
      g.position.set(def.x, gy, def.z);

      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 3.8), baseMat);
      kiosk.position.y = 1.6;
      g.add(kiosk);

      const awningMat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      });
      const awning = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.45, 4.6), awningMat);
      awning.position.y = 3.4;
      g.add(awning);

      // Spinning golden ₹ hologram coin
      const coinMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.95,
        metalness: 0.95,
        roughness: 0.14,
      });
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 20), coinMat);
      coin.rotation.z = Math.PI / 2;
      coin.position.y = 5.4;
      g.add(coin);

      const beaconMat = new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.22, depthWrite: false });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.4, 9.5, 12, 1, true), beaconMat);
      beacon.position.y = 4.75;
      g.add(beacon);

      const ringMat = new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.65 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.22, 8, 32), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.scale.set(1, 1, 0.28);
      ring.position.y = 0.08;
      g.add(ring);

      this.root.add(g);
      this.businessNodes.push({ def, group: g, coin, beacon, ring, awningMat });
    }
  }

  private buildRaceGates(): void {
    const torusGeo = new THREE.TorusGeometry(4.8, 0.24, 12, 36);
    for (let i = 0; i < RACE_CHECKPOINTS.length; i++) {
      const cp = RACE_CHECKPOINTS[i];
      const g = new THREE.Group();
      const gy = this.callbacks.getSurfaceHeight(cp.x, cp.z);
      g.position.set(cp.x, gy + 4.4, cp.z);
      g.rotation.y = cp.yaw;
      const mat = new THREE.MeshBasicMaterial({
        color: i === RACE_CHECKPOINTS.length - 1 ? 0x10b981 : 0x22d3ee,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(torusGeo, mat);
      g.add(ring);
      g.visible = false;
      this.root.add(g);
      this.raceGates.push({ group: g, ring, mat });
    }
  }

  private createStyledCarMesh(colorHex: number, isGhost: boolean): { group: THREE.Group; wheels: THREE.Mesh[]; neonMat: THREE.MeshBasicMaterial } {
    const g = new THREE.Group();
    const bodyMat = isGhost
      ? new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.36, wireframe: false, depthWrite: false })
      : new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.84, roughness: 0.16 });
    const glassMat = isGhost
      ? bodyMat
      : new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.08 });
    const neonMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: isGhost ? 0.45 : 0.85 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 4.45), bodyMat);
    chassis.position.y = 0.72;
    g.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 2.3), glassMat);
    cabin.position.set(0, 1.32, 0.18);
    g.add(cabin);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 4.1), neonMat);
    strip.position.y = 0.28;
    g.add(strip);

    const wheels: THREE.Mesh[] = [];
    const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 12);
    wGeo.rotateZ(Math.PI / 2);
    const wMat = isGhost ? bodyMat : new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
    for (const [wx, wz] of [
      [-1.02, -1.35],
      [1.02, -1.35],
      [-1.02, 1.35],
      [1.02, 1.35],
    ]) {
      const wm = new THREE.Mesh(wGeo, wMat);
      wm.position.set(wx, 0.4, wz);
      g.add(wm);
      wheels.push(wm);
    }

    return { group: g, wheels, neonMat };
  }

  private buildConvoyCars(): void {
    const specs = [
      { name: 'ARJUN · THAR VI', color: 0xf97316, right: -5.8, back: -6.5 },
      { name: 'KAVYA · NEON GT', color: 0x22d3ee, right: 5.8, back: -7.5 },
    ];
    for (const s of specs) {
      const built = this.createStyledCarMesh(s.color, false);
      built.group.visible = false;
      this.root.add(built.group);
      this.convoyCars.push({
        group: built.group,
        name: s.name,
        offsetRight: s.right,
        offsetBack: s.back,
        wheels: built.wheels,
        x: 0,
        z: 0,
        yaw: 0,
        neonMat: built.neonMat,
      });
    }
  }

  public buyBusiness(id: string): void {
    const def = BHARAT_BUSINESSES.find((b) => b.id === id);
    if (!def || this.ownedBusinessIds.has(id)) return;
    if (!this.callbacks.onSpendCash(def.price, def.name)) {
      this.callbacks.onBanner('Insufficient Balance', `Need ₹${def.price.toLocaleString()} for ${def.name}`, 'alert');
      return;
    }
    this.ownedBusinessIds.add(id);
    this.savePersistence();
    this.uiStateDirty = true;
    this.callbacks.onBanner('Business Acquired!', `${def.name} now earns +₹${def.incomePerTick}/10s`, 'neon');
    this.callbacks.onSpeakHindi(`Badhai ho! Aapne ${def.name} kharid liya hai. Ab har 10 second me passive kamayi shuru!`);
  }

  public startStreetRace(): void {
    this.raceActive = true;
    this.raceCheckpoint = 0;
    this.raceElapsedSec = 0;
    this.recordedGhost = [];
    this.ghostRecordTimer = 0;
    for (let i = 0; i < this.raceGates.length; i++) {
      this.raceGates[i].group.visible = i === 0;
    }
    this.ghostGroup.visible = this.bestGhost.length > 1;
    this.uiStateDirty = true;
    this.callbacks.onBanner('NH-48 STREET RACE LIVE!', 'Pass through all 6 glowing cyan gates!', 'sunset');
    this.callbacks.onSpeakHindi('NH-48 street race shuru! Saare cheh glowing checkpoints sabse tez paar karo!');
  }

  public stopStreetRace(): void {
    this.raceActive = false;
    for (const g of this.raceGates) g.group.visible = false;
    this.ghostGroup.visible = false;
    this.uiStateDirty = true;
  }

  public toggleConvoy(px: number, pz: number, heading: number): void {
    this.convoyActive = !this.convoyActive;
    for (const c of this.convoyCars) {
      c.group.visible = this.convoyActive;
      if (this.convoyActive) {
        c.x = px + Math.cos(heading) * c.offsetRight + Math.sin(heading) * c.offsetBack;
        c.z = pz - Math.sin(heading) * c.offsetRight + Math.cos(heading) * c.offsetBack;
        c.yaw = heading;
        c.group.position.set(c.x, this.callbacks.getSurfaceHeight(c.x, c.z), c.z);
        c.group.rotation.y = c.yaw;
      }
    }
    this.uiStateDirty = true;
    this.callbacks.onBanner(
      this.convoyActive ? 'Bharat Crew Convoy Online!' : 'Convoy Dismissed',
      this.convoyActive ? 'Arjun & Kavya are cruising in formation!' : 'Solo free roam mode',
      'neon',
    );
    if (this.convoyActive) {
      this.callbacks.onSpeakHindi('Arjun aur Kavya apne convoy me aapke saath nikal pade hain!');
    }
  }

  public toggleTrafficSignals(): void {
    this.signalsActive = !this.signalsActive;
    for (const s of this.signals) s.group.visible = this.signalsActive;
    this.uiStateDirty = true;
  }

  public triggerMonsoonLightning(px: number, pz: number): void {
    this.callbacks.onForceStorm();
    this.spawnLightningBolt(px, pz);
    this.callbacks.onSpeakHindi('Mumbai monsoon toofan aa gaya hai! Sadak geeli hai, dhyan se drift karo.');
  }

  public playHindiCutscene(px: number, py: number, pz: number): void {
    const line = CUTSCENE_SCRIPTS[this.cutsceneIdx % CUTSCENE_SCRIPTS.length];
    this.cutsceneIdx += 1;
    this.cutsceneActive = true;
    this.cutsceneTimer = 0;
    this.cutsceneTitle = line.title;
    this.cutsceneSubtitle = line.subtitle;
    this.cutsceneAnchor.set(px, py + 1.5, pz);
    this.uiStateDirty = true;
    this.callbacks.onSpeakHindi(line.hindiVoice);
  }

  public stopCutscene(): void {
    this.cutsceneActive = false;
    this.uiStateDirty = true;
  }

  private spawnLightningBolt(px: number, pz: number): void {
    const bx = px + (Math.random() - 0.5) * 90;
    const bz = pz - 28 + (Math.random() - 0.5) * 65;
    const pts: THREE.Vector3[] = [];
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const jitter = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 7.5;
      pts.push(new THREE.Vector3(bx + jitter, 82 * (1 - t), bz + jitter * 0.6));
    }
    this.lightningMesh.geometry.dispose();
    this.lightningMesh.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    this.lightningMesh.visible = true;
    this.lightningLight.position.set(bx, 48, bz);
    this.lightningLight.intensity = 9.5;
    this.lightningTimer = 0.24;
  }

  private spawnConfettiBurst(x: number, y: number, z: number): void {
    const colors = [0xf97316, 0xf8fafc, 0x10b981, 0x22d3ee, 0xfbbf24];
    const geo = new THREE.BoxGeometry(0.28, 0.28, 0.08);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y + 1.6, z);
      this.root.add(mesh);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 8;
      this.confetti.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 6 + Math.random() * 8,
        vz: Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 12,
        ry: (Math.random() - 0.5) * 12,
        life: 1.8 + Math.random() * 0.8,
      });
    }
  }

  public applyCameraOverride(camera: THREE.PerspectiveCamera): boolean {
    if (!this.cutsceneActive) return false;
    const t = this.cutsceneTimer / this.cutsceneDuration;
    const angle = -0.85 + t * 2.15;
    const dist = 16.5 - Math.sin(t * Math.PI) * 4.5;
    const height = 4.2 + Math.sin(t * Math.PI) * 3.8;
    camera.position.set(
      this.cutsceneAnchor.x + Math.sin(angle) * dist,
      this.cutsceneAnchor.y + height,
      this.cutsceneAnchor.z + Math.cos(angle) * dist,
    );
    camera.lookAt(this.cutsceneAnchor.x, this.cutsceneAnchor.y + 0.6, this.cutsceneAnchor.z);
    return true;
  }

  public update(
    dt: number,
    playerX: number,
    playerY: number,
    playerZ: number,
    playerHeading: number,
    weather: WeatherType,
    activeVehicle: WorldVehicle | null,
    allVehicles: WorldVehicle[],
  ): void {
    if (this.disposed) return;
    this.elapsed += dt;

    // 1. Live HSRP Plate on player's active vehicle
    if (activeVehicle) {
      this.attachPlateAndTuneToVehicle(activeVehicle);
    }

    // 2. Traffic Signal Cycle + Smart Traffic Braking
    if (this.signalsActive) {
      this.signalTimer += dt;
      let nextPhase: 'GREEN' | 'YELLOW' | 'RED' = 'GREEN';
      if (this.signalTimer < 6.0) nextPhase = 'GREEN';
      else if (this.signalTimer < 8.0) nextPhase = 'YELLOW';
      else if (this.signalTimer < 13.0) nextPhase = 'RED';
      else this.signalTimer = 0;

      if (nextPhase !== this.signalPhase) {
        this.signalPhase = nextPhase;
        this.uiStateDirty = true;
      }
      for (const s of this.signals) {
        s.redMat.color.setHex(this.signalPhase === 'RED' ? 0xef4444 : 0x450a0a);
        s.yellowMat.color.setHex(this.signalPhase === 'YELLOW' ? 0xfacc15 : 0x422006);
        s.greenMat.color.setHex(this.signalPhase === 'GREEN' ? 0x22c55e : 0x052e16);
        const targetY = this.signalPhase === 'RED' ? 6.12 : this.signalPhase === 'YELLOW' ? 5.65 : 5.18;
        s.halo.position.y = targetY;
        s.haloMat.color.setHex(this.signalPhase === 'RED' ? 0xef4444 : this.signalPhase === 'YELLOW' ? 0xfacc15 : 0x22c55e);
        s.haloMat.opacity = 0.22 + Math.sin(this.elapsed * 6) * 0.08;
      }
      // Smart traffic slowing at red lights
      if (this.signalPhase === 'RED') {
        for (const tv of allVehicles) {
          if (!tv.isTraffic || tv === activeVehicle) continue;
          for (const s of this.signals) {
            const dist = Math.hypot(tv.x - s.x, tv.z - s.z);
            if (dist < 14 && dist > 3) {
              tv.speed *= Math.max(0.25, 1 - dt * 4.5);
            }
          }
        }
      }
    }

    // 3. Monsoon Weather FX: expanding road ripples + lightning bolts
    const wet = weather === 'rain' || weather === 'storm';
    if (wet) {
      this.rippleSpawnTimer -= dt;
      if (this.rippleSpawnTimer <= 0) {
        this.rippleSpawnTimer = weather === 'storm' ? 0.06 : 0.11;
        const r = this.ripples.find((p) => p.age >= p.maxAge);
        if (r) {
          const rx = playerX + (Math.random() - 0.5) * 28;
          const rz = playerZ + (Math.random() - 0.5) * 28;
          r.mesh.position.set(rx, this.callbacks.getSurfaceHeight(rx, rz) + 0.06, rz);
          r.mesh.visible = true;
          r.age = 0;
        }
      }
      if (weather === 'storm') {
        this.lightningNextIn -= dt;
        if (this.lightningNextIn <= 0) {
          this.lightningNextIn = 5.5 + Math.random() * 6.5;
          this.spawnLightningBolt(playerX, playerZ);
        }
      }
    }
    for (const r of this.ripples) {
      if (r.age < r.maxAge) {
        r.age += dt;
        const p = r.age / r.maxAge;
        const sc = 0.6 + p * 3.8;
        r.mesh.scale.set(sc, 1, sc);
        r.mat.opacity = (1 - p) * 0.45;
        if (r.age >= r.maxAge) r.mesh.visible = false;
      }
    }
    if (this.lightningTimer > 0) {
      this.lightningTimer -= dt;
      this.lightningLight.intensity = Math.max(0, (this.lightningTimer / 0.24) * 9.5);
      if (this.lightningTimer <= 0) {
        this.lightningMesh.visible = false;
        this.lightningLight.intensity = 0;
      }
    }

    // 4. Stunt Ramps animation & launch impulse
    for (const ramp of this.ramps) {
      if (ramp.cooldown > 0) ramp.cooldown -= dt;
      for (let i = 0; i < ramp.chevrons.length; i++) {
        const pulse = Math.sin(this.elapsed * 8 - i * 1.1) > 0;
        (ramp.chevrons[i].material as THREE.MeshBasicMaterial).opacity = pulse ? 1.0 : 0.35;
      }
      if (activeVehicle && ramp.cooldown <= 0 && Math.abs(activeVehicle.speed) > 8) {
        const dist = Math.hypot(activeVehicle.x - ramp.x, activeVehicle.z - ramp.z);
        if (dist < 4.5) {
          ramp.cooldown = 2.6;
          activeVehicle.vy = Math.max(activeVehicle.vy, 11.5 + Math.min(8, Math.abs(activeVehicle.speed) * 0.22));
          activeVehicle.suspVy = 6.5;
          this.airJumpActive = true;
          this.airSpinTimer = 0.65;
          const pts = Math.round(250 + Math.abs(activeVehicle.speed) * 18);
          this.stuntScore += pts;
          this.stuntComboText = `BOLLYWOOD STUNT JUMP! +${pts} PTS (+₹500)`;
          this.stuntComboTimer = 2.8;
          this.uiStateDirty = true;
          this.callbacks.onAddCash(500, 'Stunt Ramp Jump');
          this.spawnConfettiBurst(activeVehicle.x, activeVehicle.y, activeVehicle.z);
          this.callbacks.onSpeakHindi('Kamaal ka stunt jump! Paanch sau rupaye bonus mile!');
        }
      }
    }
    if (this.airSpinTimer > 0 && activeVehicle) {
      this.airSpinTimer -= dt;
      activeVehicle.flipRoll = Math.sin((1 - this.airSpinTimer / 0.65) * Math.PI) * 0.28;
    } else if (this.airJumpActive && activeVehicle) {
      activeVehicle.flipRoll *= 0.85;
      this.airJumpActive = false;
    }
    if (this.stuntComboTimer > 0) {
      this.stuntComboTimer -= dt;
      if (this.stuntComboTimer <= 0) {
        this.stuntComboText = null;
        this.uiStateDirty = true;
      }
    }

    // 5. Business Hologram Coin animations + Passive ₹ Income
    let passivePerTick = 0;
    for (const bn of this.businessNodes) {
      const owned = this.ownedBusinessIds.has(bn.def.id);
      bn.coin.rotation.y += dt * (owned ? 3.2 : 1.4);
      bn.coin.position.y = 5.4 + Math.sin(this.elapsed * 3.0 + bn.def.x) * 0.38;
      bn.ring.rotation.z += dt * (owned ? 1.5 : 0.4);
      bn.beacon.scale.setScalar(owned ? 1.0 + Math.sin(this.elapsed * 5) * 0.08 : 0.85);
      bn.awningMat.emissiveIntensity = owned ? 0.95 : 0.35;
      if (owned) passivePerTick += bn.def.incomePerTick;
    }
    if (passivePerTick > 0) {
      this.passiveTimer += dt;
      if (this.passiveTimer >= 10.0) {
        this.passiveTimer = 0;
        this.totalPassiveEarned += passivePerTick;
        this.lastIncomeToast = `Empire Income: +₹${passivePerTick.toLocaleString()}`;
        this.incomeToastTimer = 3.2;
        this.savePersistence();
        this.uiStateDirty = true;
        this.callbacks.onAddCash(passivePerTick, 'Business Passive Income');
      }
    }
    if (this.incomeToastTimer > 0) {
      this.incomeToastTimer -= dt;
      if (this.incomeToastTimer <= 0) {
        this.lastIncomeToast = null;
        this.uiStateDirty = true;
      }
    }

    // 6. Street Race Gate Animations + Ghost Replay + Finish Leaderboard
    if (this.raceActive) {
      this.raceElapsedSec += dt;
      this.ghostRecordTimer += dt;
      if (this.ghostRecordTimer >= 0.12 && this.recordedGhost.length < 260) {
        this.ghostRecordTimer = 0;
        this.recordedGhost.push({ t: this.raceElapsedSec, x: playerX, y: playerY, z: playerZ, h: playerHeading });
      }
      // Update ghost car along saved best run
      if (this.bestGhost.length > 1) {
        const sample = this.bestGhost.find((s) => s.t >= this.raceElapsedSec) ?? this.bestGhost[this.bestGhost.length - 1];
        this.ghostGroup.visible = true;
        this.ghostGroup.position.set(sample.x, sample.y, sample.z);
        this.ghostGroup.rotation.y = sample.h;
      }
      const gate = this.raceGates[this.raceCheckpoint];
      if (gate) {
        gate.ring.rotation.z += dt * 1.8;
        const sc = 1.0 + Math.sin(this.elapsed * 6) * 0.08;
        gate.group.scale.setScalar(sc);
        const cp = RACE_CHECKPOINTS[this.raceCheckpoint];
        if (Math.hypot(playerX - cp.x, playerZ - cp.z) < 9.5) {
          gate.group.visible = false;
          this.raceCheckpoint += 1;
          this.spawnConfettiBurst(cp.x, playerY, cp.z);
          if (this.raceCheckpoint >= RACE_CHECKPOINTS.length) {
            const finalTime = Number(this.raceElapsedSec.toFixed(2));
            this.raceActive = false;
            this.ghostGroup.visible = false;
            this.leaderboard.push({
              timeSec: finalTime,
              dateLabel: new Date().toLocaleDateString('en-IN'),
              plate: this.plateText,
            });
            this.leaderboard.sort((a, b) => a.timeSec - b.timeSec);
            this.leaderboard = this.leaderboard.slice(0, 5);
            if (this.bestGhost.length === 0 || finalTime <= this.leaderboard[0].timeSec) {
              this.bestGhost = [...this.recordedGhost];
            }
            this.savePersistence();
            this.callbacks.onAddCash(2500, 'NH-48 Race Victory');
            this.callbacks.onBanner('RACE COMPLETE!', `Time: ${finalTime}s · +₹2,500 Prize & Ghost Saved!`, 'neon');
            this.callbacks.onSpeakHindi(`Shabaash! Race ${finalTime} second me poori hui. Do hazaar paanch sau rupaye inaam!`);
          } else {
            this.raceGates[this.raceCheckpoint].group.visible = true;
          }
          this.uiStateDirty = true;
        }
      }
    }

    // 7. AI Crew Convoy smooth formation follow
    if (this.convoyActive) {
      for (const c of this.convoyCars) {
        const targetX = playerX + Math.cos(playerHeading) * c.offsetRight + Math.sin(playerHeading) * c.offsetBack;
        const targetZ = playerZ - Math.sin(playerHeading) * c.offsetRight + Math.cos(playerHeading) * c.offsetBack;
        const lerpF = Math.min(1, dt * 3.8);
        const dx = targetX - c.x;
        const dz = targetZ - c.z;
        c.x += dx * lerpF;
        c.z += dz * lerpF;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.15) {
          c.yaw = Math.atan2(dx, dz);
          for (const w of c.wheels) w.rotation.x += dist * 0.6;
        } else {
          c.yaw = playerHeading;
        }
        c.group.position.set(c.x, this.callbacks.getSurfaceHeight(c.x, c.z), c.z);
        c.group.rotation.y = c.yaw;
      }
    }

    // 8. Confetti burst particles
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const cf = this.confetti[i];
      cf.life -= dt;
      cf.vy -= 14 * dt;
      cf.mesh.position.x += cf.vx * dt;
      cf.mesh.position.y += cf.vy * dt;
      cf.mesh.position.z += cf.vz * dt;
      cf.mesh.rotation.x += cf.rx * dt;
      cf.mesh.rotation.y += cf.ry * dt;
      if (cf.life <= 0) {
        this.root.remove(cf.mesh);
        (cf.mesh.material as THREE.Material).dispose();
        this.confetti.splice(i, 1);
      }
    }

    // 9. Hindi Cutscene timer
    if (this.cutsceneActive) {
      this.cutsceneTimer += dt;
      if (this.cutsceneTimer >= this.cutsceneDuration) {
        this.cutsceneActive = false;
        this.uiStateDirty = true;
      }
    }
  }

  public getUiState(): ProPackUiState {
    if (!this.uiStateDirty && this.cachedState && !this.raceActive) {
      return this.cachedState;
    }
    this.cachedState = {
      plateText: this.plateText,
      wrapHex: this.wrapHex,
      rimHex: this.rimHex,
      ownedBusinessIds: Array.from(this.ownedBusinessIds),
      totalPassiveEarned: this.totalPassiveEarned,
      raceActive: this.raceActive,
      raceCheckpoint: this.raceCheckpoint,
      raceTotalCheckpoints: RACE_CHECKPOINTS.length,
      raceElapsedSec: Number(this.raceElapsedSec.toFixed(1)),
      bestRaceSec: this.leaderboard.length > 0 ? this.leaderboard[0].timeSec : null,
      leaderboard: this.leaderboard,
      ghostAvailable: this.bestGhost.length > 1,
      convoyActive: this.convoyActive,
      trafficSignalsActive: this.signalsActive,
      currentSignalPhase: this.signalPhase,
      cutsceneActive: this.cutsceneActive,
      cutsceneTitle: this.cutsceneTitle,
      cutsceneSubtitle: this.cutsceneSubtitle,
      stuntScore: this.stuntScore,
      stuntComboText: this.stuntComboText,
      lastIncomeToast: this.lastIncomeToast,
    };
    this.uiStateDirty = false;
    return this.cachedState;
  }

  public dispose(): void {
    this.disposed = true;
    this.plateTex.dispose();
    this.worldGroup.remove(this.root);
    this.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
  }
}
