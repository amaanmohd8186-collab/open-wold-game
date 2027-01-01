import * as THREE from 'three';
import type { MegaExpansionBusinessState, MegaExpansionHudState, TurfZoneState } from './types';

export interface MegaExpansionCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onSpendCash: (amount: number) => boolean;
  onAddRespect: (amount: number) => void;
  onAddWanted: (stars: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onPopup: (text: string, tone: 'gold' | 'cyan' | 'red' | 'green') => void;
  onSetWaypoint: (x: number, z: number) => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onDholBeat: (accent: boolean, volume: number) => void;
  onSpawnSquad: (x: number, z: number, count: number) => void;
  onSpawnRaidEnemies: (turfId: string, turfX: number, turfZ: number, radius: number, count: number) => void;
  onPlaySfx: (kind: 'patang' | 'lantern' | 'convoy' | 'cash' | 'raid' | 'hydraulic' | 'zipline') => void;
  onVoice?: (line: string) => void;
  onSaveCareer: () => void;
}

export interface MegaExpansionUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isNightOrGolden: boolean;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  speedKmh: number;
  isDriving: boolean;
  trainX: number;
  trainZ: number;
  turfs: TurfZoneState[];
  steerInput: number;
  throttleInput: number;
  actionPressed: boolean;
  hijackPressed: boolean;
}

export interface MegaExpansionSaveData {
  businessLevels: Record<string, number>;
  kitesCutTotal: number;
  contractStreak: number;
}

interface BusinessDef {
  id: string;
  name: string;
  district: string;
  turfIndex: number;
  baseIncome: number;
  baseUpgradeCost: number;
}

const BUSINESS_DEFS: BusinessDef[] = [
  { id: 'biz_chai', name: 'Rajdhani Chai Adda', district: 'Central Chowk', turfIndex: 0, baseIncome: 450, baseUpgradeCost: 2200 },
  { id: 'biz_garage', name: 'Bhaukaal Mod Garage', district: 'Industrial Ring', turfIndex: 1, baseIncome: 700, baseUpgradeCost: 3400 },
  { id: 'biz_dhaba', name: 'NH-44 Grand Dhaba', district: 'Highway Strip', turfIndex: 2, baseIncome: 950, baseUpgradeCost: 4600 },
  { id: 'biz_dj', name: 'Baraat DJ Club', district: 'Boulevard West', turfIndex: 3, baseIncome: 1150, baseUpgradeCost: 5800 },
  { id: 'biz_depot', name: 'Bharat Transport Depot', district: 'Kisan Bypass', turfIndex: 4, baseIncome: 1400, baseUpgradeCost: 7000 },
  { id: 'biz_export', name: 'Sea-Link Export Yard', district: 'Harbor Docks', turfIndex: 5, baseIncome: 1850, baseUpgradeCost: 9200 },
];

const KITE_SPOTS = [
  { x: 18, z: -12, label: 'Chowk Terrace' },
  { x: -122, z: -102, label: 'Gaon Rooftop' },
  { x: 76, z: 22, label: 'Marine Deck' },
];

const EXTRA_ZIPLINES = [
  { ax: -26, ay: 11, az: 16, bx: 24, by: 5, bz: 42 },
  { ax: 64, ay: 13, az: -18, bx: 94, by: 6, bz: 28 },
  { ax: -88, ay: 10, az: -44, bx: -48, by: 4, bz: -12 },
];

const CONTRACT_DROPS = [
  { x: 64, z: 36, label: 'Marine Drive Plaza' },
  { x: -72, z: -26, label: 'Old Bazaar Crossing' },
  { x: 34, z: -68, label: 'Kartavya Gate Circle' },
  { x: -132, z: -110, label: 'Swades Kisan Mandi' },
  { x: 112, z: -24, label: 'Expressway Toll Plaza' },
];

const LANTERN_COUNT = 64;
const DANCER_COUNT = 22;

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

export class BharatMegaExpansionPack {
  public readonly root = new THREE.Group();
  private readonly cb: MegaExpansionCallbacks;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly dummy = new THREE.Object3D();
  private readonly scratchColor = new THREE.Color();

  // Baraat DJ Truck Parade
  private djTruck = new THREE.Group();
  private djSpeakerMat!: THREE.MeshStandardMaterial;
  private djStrobeMat!: THREE.MeshBasicMaterial;
  private dancersMesh!: THREE.InstancedMesh;
  private djX = 12;
  private djZ = 30;
  private djHeading = Math.PI / 2;
  private djSpeed = 5.4;
  private djPathAngle = 0;
  private djBeatTimer = 0;
  private djBeatStep = 0;
  public baraatHijacked = false;

  // Armored Highway Convoy Heist
  private convoyGroup = new THREE.Group();
  private convoyBeaconL!: THREE.MeshBasicMaterial;
  private convoyBeaconR!: THREE.MeshBasicMaterial;
  private convoyLootMesh!: THREE.Mesh;
  private convoyActive = false;
  private convoyHp = 100;
  private convoyLootReady = false;
  private convoyPathT = 0;
  private convoyX = -110;
  private convoyZ = 0;
  private convoyHeading = 0;
  private convoyRespawnTimer = 18;

  // Moving Train Roof Chase Cargo Drops
  private trainCrates: Array<{ mesh: THREE.Mesh; active: boolean; offsetLocal: number }> = [];
  private trainLootCollected = 0;
  private trainCrateRespawn = 0;

  // GPU-Instanced Sky Lanterns (Akash Diya)
  private lanternsMesh!: THREE.InstancedMesh;
  private lanternPos = new Float32Array(LANTERN_COUNT * 3);
  private lanternPhase = new Float32Array(LANTERN_COUNT);
  private lanternSpeed = new Float32Array(LANTERN_COUNT);
  private lanternsBoostTimer = 0;
  private skyLanternsActive = 26;

  // Interactive Kite Flying (Patangbaazi)
  private kiteSpotsGroup = new THREE.Group();
  private playerKiteMesh!: THREE.Mesh;
  private rivalKiteMesh!: THREE.Mesh;
  private kiteActive = false;
  private kiteTension = 35;
  private kiteRivalProgress = 0;
  private kiteWindDir = 1;
  private kiteWindTimer = 3.2;
  private kitesCutTotal = 0;
  private kiteAnchor = { x: 18, z: -12 };

  // Rooftop Ziplines decorative towers & cables
  private ziplineVisuals = new THREE.Group();

  // Street Hustle Contracts (Hot Tiffin Delivery & VIP Desi Taxi)
  private contractBeacon!: THREE.Mesh;
  private activeContract: {
    kind: 'food_delivery' | 'vip_taxi';
    title: string;
    targetLabel: string;
    targetX: number;
    targetZ: number;
    timeLeft: number;
    baseReward: number;
    damagePct: number;
  } | null = null;
  private contractStreak = 0;

  // Empire Business Tiers & Rival Raids
  private businessLevels: Record<string, number> = {};
  private raidTimer = 55;
  private activeRaid: { turfId: string; turfName: string; turfX: number; turfZ: number; timeLeft: number } | null = null;
  private squadCooldown = 0;

  private lastHud: MegaExpansionHudState = {
    contextPrompt: null,
    baraatHijacked: false,
    baraatSpeedKmh: 0,
    convoyActive: false,
    convoyHpPct: 100,
    convoyLootReady: false,
    convoyDistM: 0,
    trainChaseActive: false,
    trainLootCount: 0,
    kiteActive: false,
    kiteTensionPct: 0,
    kiteRivalProgressPct: 0,
    kiteWindLabel: 'Calm',
    kitesCutTotal: 0,
    skyLanternsActive: 26,
    activeContract: null,
    contractStreak: 0,
    activeRaid: null,
    squadCooldownSec: 0,
    empireControlPct: 0,
    businesses: [],
  };

  constructor(
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: MegaExpansionCallbacks,
  ) {
    this.getSurfaceHeight = getSurfaceHeight;
    this.cb = callbacks;
    this.root.name = 'BharatMegaExpansionPack';

    for (const def of BUSINESS_DEFS) {
      this.businessLevels[def.id] = 1;
    }

    this.buildBaraatDjTruck();
    this.buildConvoyHeist();
    this.buildTrainCargoCrates();
    this.buildSkyLanterns();
    this.buildKiteSpotsAndArena();
    this.buildZiplineVisuals();
    this.buildContractBeacon();
  }

  public getExtraZiplines(): Array<{ ax: number; ay: number; az: number; bx: number; by: number; bz: number }> {
    return EXTRA_ZIPLINES;
  }

  public getSaveData(): MegaExpansionSaveData {
    return {
      businessLevels: { ...this.businessLevels },
      kitesCutTotal: this.kitesCutTotal,
      contractStreak: this.contractStreak,
    };
  }

  public loadSaveData(data?: Partial<MegaExpansionSaveData> | null): void {
    if (!data) return;
    if (data.businessLevels && typeof data.businessLevels === 'object') {
      for (const def of BUSINESS_DEFS) {
        const lv = data.businessLevels[def.id];
        if (typeof lv === 'number' && lv >= 1 && lv <= 3) {
          this.businessLevels[def.id] = Math.floor(lv);
        }
      }
    }
    if (typeof data.kitesCutTotal === 'number') this.kitesCutTotal = Math.max(0, Math.floor(data.kitesCutTotal));
    if (typeof data.contractStreak === 'number') this.contractStreak = Math.max(0, Math.floor(data.contractStreak));
  }

  public getBonusPassiveIncome(turfs: TurfZoneState[]): number {
    let bonus = 0;
    for (const def of BUSINESS_DEFS) {
      const turf = turfs[def.turfIndex];
      const unlocked = turf ? turf.captured : false;
      if (!unlocked) continue;
      const lv = this.businessLevels[def.id] || 1;
      if (lv > 1) {
        bonus += Math.round(def.baseIncome * (lv - 1) * 0.75);
      }
    }
    return bonus;
  }

  public upgradeBusiness(businessId: string, turfs: TurfZoneState[]): boolean {
    const def = BUSINESS_DEFS.find((b) => b.id === businessId);
    if (!def) return false;
    const turf = turfs[def.turfIndex];
    if (!turf || !turf.captured) {
      this.cb.onPopup(`Capture ${turf?.name || def.district} first!`, 'red');
      return false;
    }
    const curLv = this.businessLevels[def.id] || 1;
    if (curLv >= 3) {
      this.cb.onPopup(`${def.name} is already MAX Lv 3!`, 'gold');
      return false;
    }
    const cost = Math.round(def.baseUpgradeCost * (curLv === 1 ? 1 : 1.75));
    if (!this.cb.onSpendCash(cost)) {
      this.cb.onPopup(`Need $${cost.toLocaleString()} to upgrade!`, 'red');
      return false;
    }
    this.businessLevels[def.id] = curLv + 1;
    this.cb.onAddRespect(120 * curLv);
    this.cb.onPlaySfx('cash');
    this.cb.onBanner(
      `${def.name} -> Lv ${curLv + 1}!`,
      `Higher passive payout unlocked · +${120 * curLv} Respect`,
      'neon',
    );
    this.cb.onSaveCareer();
    return true;
  }

  public callSquadBackup(px: number, pz: number): boolean {
    if (this.squadCooldown > 0) {
      this.cb.onPopup(`Squad ready in ${Math.ceil(this.squadCooldown)}s`, 'red');
      return false;
    }
    this.squadCooldown = 40;
    const targetX = this.activeRaid ? this.activeRaid.turfX : px;
    const targetZ = this.activeRaid ? this.activeRaid.turfZ : pz;
    this.cb.onSpawnSquad(targetX, targetZ, 3);
    this.cb.onBanner('Mohalla Squad Inbound!', '3 allied shooters deploying to back you up!', 'neon');
    this.cb.onPlaySfx('raid');
    return true;
  }

  public startContract(kind: 'food_delivery' | 'vip_taxi', px: number, pz: number): void {
    const candidates = CONTRACT_DROPS.filter((d) => Math.hypot(d.x - px, d.z - pz) > 38);
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] ||
      CONTRACT_DROPS[Math.floor(Math.random() * CONTRACT_DROPS.length)];
    const dist = Math.hypot(pick.x - px, pick.z - pz);
    const isFood = kind === 'food_delivery';
    this.activeContract = {
      kind,
      title: isFood ? 'Hot Tiffin / Chai Express' : 'VIP Desi Taxi Run',
      targetLabel: pick.label,
      targetX: pick.x,
      targetZ: pick.z,
      timeLeft: Math.max(38, Math.min(95, dist * 0.65 + 22)),
      baseReward: isFood ? 1400 : 2100,
      damagePct: 0,
    };
    this.cb.onSetWaypoint(pick.x, pick.z);
    this.cb.onBanner(
      isFood ? 'Hot Tiffin Delivery Live!' : 'VIP Desi Taxi Contract!',
      `Reach ${pick.label} before the timer runs out · Streak x${this.contractStreak + 1}`,
      'sunset',
    );
    this.cb.onPlaySfx('convoy');
  }

  public triggerConvoyTrack(): void {
    if (!this.convoyActive && !this.convoyLootReady) {
      this.spawnConvoy();
    }
    this.cb.onSetWaypoint(this.convoyX, this.convoyZ);
    this.cb.onBanner('Armored Convoy Marked!', 'Intercept the flashing cash van on the highway loop!', 'alert');
    this.cb.onPlaySfx('convoy');
  }

  public launchSkyLanterns(px: number, pz: number): void {
    this.lanternsBoostTimer = 28;
    for (let i = 0; i < 14; i++) {
      const idx = Math.floor(Math.random() * LANTERN_COUNT);
      const ang = Math.random() * Math.PI * 2;
      const rad = 3 + Math.random() * 14;
      this.lanternPos[idx * 3] = px + Math.cos(ang) * rad;
      this.lanternPos[idx * 3 + 1] = this.getSurfaceHeight(px, pz) + 1.8 + Math.random() * 3;
      this.lanternPos[idx * 3 + 2] = pz + Math.sin(ang) * rad;
    }
    this.cb.onBurst(px, this.getSurfaceHeight(px, pz) + 3.5, pz, 16, 0xfbbf24, 3.8);
    this.cb.onPlaySfx('lantern');
    this.cb.onBanner('Akash Diya Launched!', 'Warm glowing sky lanterns drifting across Bharat!', 'sunset');
    this.cb.onVoice?.('Akash diya sky lanterns aasman mein chhod diye gaye hain!');
    this.cb.onAddRespect(25);
  }

  public notifyContractImpact(intensity: number): void {
    if (!this.activeContract) return;
    this.activeContract.damagePct = Math.min(100, this.activeContract.damagePct + intensity * 12);
  }

  public notifyBulletPop(px: number, pz: number): void {
    if (this.convoyActive && Math.hypot(this.convoyX - px, this.convoyZ - pz) < 28) {
      this.damageConvoy(12);
    }
  }

  public damageConvoy(amount: number): void {
    if (!this.convoyActive || this.convoyLootReady) return;
    this.convoyHp = Math.max(0, this.convoyHp - amount);
    this.cb.onBurst(this.convoyX, this.getSurfaceHeight(this.convoyX, this.convoyZ) + 1.5, this.convoyZ, 8, 0xf97316, 5.2);
    if (this.convoyHp <= 0) {
      this.convoyActive = false;
      this.convoyLootReady = true;
      this.convoyLootMesh.visible = true;
      this.convoyLootMesh.position.set(this.convoyX, this.getSurfaceHeight(this.convoyX, this.convoyZ) + 1.2, this.convoyZ);
      this.cb.onAddWanted(2);
      this.cb.onPlaySfx('convoy');
      this.cb.onBanner('CONVOY BREACHED!', 'Grab the glowing Cash Crate before police lock down!', 'alert');
    }
  }

  public getHudState(): MegaExpansionHudState {
    return this.lastHud;
  }

  public getHijackedBaraatPos(): { x: number; z: number; heading: number } | null {
    if (!this.baraatHijacked) return null;
    return { x: this.djX, z: this.djZ, heading: this.djHeading };
  }

  public exitBaraat(): void {
    this.baraatHijacked = false;
    this.djSpeed = 5.4;
  }

  private buildBaraatDjTruck(): void {
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.9, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.35, metalness: 0.4 }),
    );
    chassis.position.y = 0.85;
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 1.55, 1.9),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.3 }),
    );
    cab.position.set(0, 1.8, 1.95);
    const speakerDeck = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 1.95, 3.65),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6, metalness: 0.3 }),
    );
    speakerDeck.position.set(0, 2.05, -0.95);
    this.djSpeakerMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.6,
      roughness: 0.25,
    });
    const ringGeo = new THREE.TorusGeometry(0.45, 0.08, 8, 16);
    for (const rowY of [1.7, 2.55]) {
      for (const sideX of [-0.65, 0.65]) {
        const sp = new THREE.Mesh(ringGeo, this.djSpeakerMat);
        sp.position.set(sideX, rowY, -2.8);
        this.djTruck.add(sp);
      }
    }
    this.djStrobeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.28), this.djStrobeMat);
    lightBar.position.set(0, 3.16, -0.95);
    const wheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.42, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    for (const wx of [-1.32, 1.32]) {
      for (const wz of [-1.85, 1.85]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, 0.52, wz);
        this.djTruck.add(w);
      }
    }
    this.djTruck.add(chassis, cab, speakerDeck, lightBar);
    this.root.add(this.djTruck);

    // Instanced dancing celebrants following the Baraat DJ truck
    const dancerGeo = new THREE.CapsuleGeometry(0.24, 0.85, 4, 8);
    const dancerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
    this.dancersMesh = new THREE.InstancedMesh(dancerGeo, dancerMat, DANCER_COUNT);
    this.dancersMesh.frustumCulled = false;
    const palette = [0xf97316, 0xeab308, 0xec4899, 0x22d3ee, 0x10b981, 0xf43f5e];
    for (let i = 0; i < DANCER_COUNT; i++) {
      this.scratchColor.setHex(palette[i % palette.length]);
      this.dancersMesh.setColorAt(i, this.scratchColor);
    }
    if (this.dancersMesh.instanceColor) this.dancersMesh.instanceColor.needsUpdate = true;
    this.root.add(this.dancersMesh);
  }

  private buildConvoyHeist(): void {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.85, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 }),
    );
    body.position.y = 1.35;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.42, 0.3, 4.9),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.7 }),
    );
    stripe.position.y = 1.4;
    this.convoyBeaconL = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.convoyBeaconR = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const bL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.28), this.convoyBeaconL);
    bL.position.set(-0.55, 2.38, 1.2);
    const bR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.28), this.convoyBeaconR);
    bR.position.set(0.55, 2.38, 1.2);
    this.convoyGroup.add(body, stripe, bL, bR);
    this.convoyGroup.visible = false;
    this.root.add(this.convoyGroup);

    this.convoyLootMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.5, metalness: 0.4 }),
    );
    this.convoyLootMesh.visible = false;
    this.root.add(this.convoyLootMesh);
  }

  private spawnConvoy(): void {
    this.convoyActive = true;
    this.convoyLootReady = false;
    this.convoyHp = 100;
    this.convoyLootMesh.visible = false;
    this.convoyGroup.visible = true;
  }

  private buildTrainCargoCrates(): void {
    const crateGeo = new THREE.BoxGeometry(1.15, 0.85, 1.15);
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.3,
    });
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(crateGeo, crateMat.clone());
      this.root.add(m);
      this.trainCrates.push({ mesh: m, active: true, offsetLocal: (i - 1) * 5.2 });
    }
  }

  private buildSkyLanterns(): void {
    const geo = new THREE.CylinderGeometry(0.32, 0.2, 0.56, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0.88,
    });
    this.lanternsMesh = new THREE.InstancedMesh(geo, mat, LANTERN_COUNT);
    this.lanternsMesh.frustumCulled = false;
    for (let i = 0; i < LANTERN_COUNT; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 25 + Math.random() * 145;
      this.lanternPos[i * 3] = Math.cos(ang) * rad;
      this.lanternPos[i * 3 + 1] = 14 + Math.random() * 58;
      this.lanternPos[i * 3 + 2] = Math.sin(ang) * rad;
      this.lanternPhase[i] = Math.random() * Math.PI * 2;
      this.lanternSpeed[i] = 0.85 + Math.random() * 1.15;
    }
    this.root.add(this.lanternsMesh);
  }

  private buildKiteSpotsAndArena(): void {
    const markerGeo = new THREE.RingGeometry(1.1, 1.55, 24);
    markerGeo.rotateX(-Math.PI / 2);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.78 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    for (const spot of KITE_SPOTS) {
      const gy = this.getSurfaceHeight(spot.x, spot.z);
      const ring = new THREE.Mesh(markerGeo, markerMat);
      ring.position.set(spot.x, gy + 0.14, spot.z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), poleMat);
      pole.position.set(spot.x + 1.3, gy + 1.1, spot.z);
      this.kiteSpotsGroup.add(ring, pole);
    }
    this.root.add(this.kiteSpotsGroup);

    const kiteGeo = new THREE.OctahedronGeometry(0.72, 0);
    kiteGeo.scale(1.0, 1.35, 0.14);
    this.playerKiteMesh = new THREE.Mesh(
      kiteGeo,
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide }),
    );
    this.rivalKiteMesh = new THREE.Mesh(
      kiteGeo,
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide }),
    );
    this.playerKiteMesh.visible = false;
    this.rivalKiteMesh.visible = false;
    this.root.add(this.playerKiteMesh, this.rivalKiteMesh);
  }

  private buildZiplineVisuals(): void {
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.45 });
    const cableMat = new THREE.LineBasicMaterial({ color: 0x22d3ee });
    for (const zl of EXTRA_ZIPLINES) {
      const pA = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.4, 0.45), towerMat);
      pA.position.set(zl.ax, zl.ay - 0.8, zl.az);
      const pB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.4, 0.45), towerMat);
      pB.position.set(zl.bx, zl.by - 0.8, zl.bz);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const sag = Math.sin(t * Math.PI) * -1.1;
        pts.push(
          new THREE.Vector3(
            zl.ax + (zl.bx - zl.ax) * t,
            zl.ay + (zl.by - zl.ay) * t + sag,
            zl.az + (zl.bz - zl.az) * t,
          ),
        );
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat);
      this.ziplineVisuals.add(pA, pB, line);
    }
    this.root.add(this.ziplineVisuals);
  }

  private buildContractBeacon(): void {
    const geo = new THREE.CylinderGeometry(1.1, 1.5, 16, 16, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.contractBeacon = new THREE.Mesh(geo, mat);
    this.contractBeacon.visible = false;
    this.root.add(this.contractBeacon);
  }

  public update(inp: MegaExpansionUpdateInput): { hijackedDelta: { x: number; z: number; heading: number } | null } {
    this.root.visible = inp.isMainOutdoor;
    if (!inp.isMainOutdoor) return { hijackedDelta: null };

    const dt = Math.min(0.05, inp.dt);
    let contextPrompt: MegaExpansionHudState['contextPrompt'] = null;
    let hijackedDelta: { x: number; z: number; heading: number } | null = null;

    if (this.squadCooldown > 0) this.squadCooldown = Math.max(0, this.squadCooldown - dt);

    // 1. HIJACKABLE BARAAT DJ TRUCK PARADE
    if (this.baraatHijacked) {
      const accel = inp.throttleInput;
      this.djSpeed = THREE.MathUtils.clamp(this.djSpeed + accel * 14 * dt - this.djSpeed * 0.85 * dt, -7, 22);
      if (Math.abs(this.djSpeed) > 0.35) {
        this.djHeading -= inp.steerInput * 1.85 * dt * Math.sign(this.djSpeed);
      }
      this.djX = THREE.MathUtils.clamp(this.djX + Math.sin(this.djHeading) * this.djSpeed * dt, -175, 175);
      this.djZ = THREE.MathUtils.clamp(this.djZ + Math.cos(this.djHeading) * this.djSpeed * dt, -175, 175);
      hijackedDelta = { x: this.djX, z: this.djZ, heading: this.djHeading };
      contextPrompt = { label: 'Leave Baraat DJ Deck', keyHint: 'F', accent: 'cyan' };
      if (inp.hijackPressed) {
        this.exitBaraat();
      }
    } else {
      this.djPathAngle += dt * 0.14;
      const targetX = Math.cos(this.djPathAngle) * 44;
      const targetZ = Math.sin(this.djPathAngle) * 32;
      this.djHeading = Math.atan2(targetX - this.djX, targetZ - this.djZ);
      this.djX += (targetX - this.djX) * Math.min(1, dt * 1.8);
      this.djZ += (targetZ - this.djZ) * Math.min(1, dt * 1.8);
      this.djSpeed = 5.4;
      const distDj = Math.hypot(inp.playerX - this.djX, inp.playerZ - this.djZ);
      if (!inp.isDriving && distDj < 5.6) {
        contextPrompt = { label: 'Hijack Baraat DJ Truck', keyHint: 'F', accent: 'gold' };
        if (inp.hijackPressed) {
          this.baraatHijacked = true;
          this.cb.onBanner('BARAAT DJ HIJACKED!', 'Drive the party! Dhol beats & crowd follow you!', 'sunset');
          this.cb.onVoice?.('Baraat DJ truck hijack ho gaya! Nacho aur bhaago!');
          this.cb.onAddRespect(75);
          this.cb.onPlaySfx('cash');
        }
      }
    }
    const djY = this.getSurfaceHeight(this.djX, this.djZ);
    this.djTruck.position.set(this.djX, djY, this.djZ);
    this.djTruck.rotation.y = this.djHeading;

    // Pulse speaker lights & dhol beat when close
    const playerDistDj = Math.hypot(inp.playerX - this.djX, inp.playerZ - this.djZ);
    const pulse = 0.9 + Math.abs(Math.sin(inp.elapsed * 9.5)) * 1.4;
    this.djSpeakerMat.emissiveIntensity = pulse;
    this.djStrobeMat.color.setHex(Math.floor(inp.elapsed * 6) % 2 === 0 ? 0x22d3ee : 0xfacc15);
    if (playerDistDj < 42 || this.baraatHijacked) {
      this.djBeatTimer -= dt;
      if (this.djBeatTimer <= 0) {
        this.djBeatTimer = 0.34;
        this.djBeatStep = (this.djBeatStep + 1) % 4;
        const vol = Math.max(0.05, 0.24 * (1 - Math.min(1, playerDistDj / 42)));
        this.cb.onDholBeat(this.djBeatStep === 0 || this.djBeatStep === 2, this.baraatHijacked ? 0.24 : vol);
      }
    }
    // Instanced dancers following behind DJ truck
    const sinH = Math.sin(this.djHeading);
    const cosH = Math.cos(this.djHeading);
    for (let i = 0; i < DANCER_COUNT; i++) {
      const row = Math.floor(i / 4);
      const col = (i % 4) - 1.5;
      const distBack = 5.4 + row * 1.65;
      const sideOff = col * 1.45 + Math.sin(inp.elapsed * 3.1 + i) * 0.28;
      const dx = this.djX - sinH * distBack + cosH * sideOff;
      const dz = this.djZ - cosH * distBack - sinH * sideOff;
      const bounce = Math.abs(Math.sin(inp.elapsed * 9.2 + i * 0.9)) * 0.38;
      this.dummy.position.set(dx, this.getSurfaceHeight(dx, dz) + 0.72 + bounce, dz);
      this.dummy.rotation.set(0, this.djHeading + Math.sin(inp.elapsed * 5 + i) * 0.45, Math.sin(inp.elapsed * 8 + i) * 0.16);
      this.dummy.scale.setScalar(0.95 + (i % 3) * 0.06);
      this.dummy.updateMatrix();
      this.dancersMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.dancersMesh.instanceMatrix.needsUpdate = true;

    // 2. ARMORED HIGHWAY CONVOY HEIST
    if (!this.convoyActive && !this.convoyLootReady) {
      this.convoyRespawnTimer -= dt;
      if (this.convoyRespawnTimer <= 0) {
        this.spawnConvoy();
        this.cb.onBanner('Highway Convoy Spotted!', 'Ram or fire on the flashing cash van for big loot!', 'alert');
        this.cb.onVoice?.('Armored cash convoy highway par nikal chuka hai! Gher lo!');
      }
    } else if (this.convoyActive) {
      this.convoyPathT += dt * 0.11;
      const prevX = this.convoyX;
      const prevZ = this.convoyZ;
      this.convoyX = Math.cos(this.convoyPathT) * 112;
      this.convoyZ = Math.sin(this.convoyPathT) * 96;
      this.convoyHeading = Math.atan2(this.convoyX - prevX, this.convoyZ - prevZ);
      this.convoyGroup.position.set(this.convoyX, this.getSurfaceHeight(this.convoyX, this.convoyZ), this.convoyZ);
      this.convoyGroup.rotation.y = this.convoyHeading;
      const blink = Math.floor(inp.elapsed * 8) % 2 === 0;
      this.convoyBeaconL.color.setHex(blink ? 0xef4444 : 0x450a0a);
      this.convoyBeaconR.color.setHex(blink ? 0x172554 : 0x3b82f6);
      const distC = Math.hypot(inp.playerX - this.convoyX, inp.playerZ - this.convoyZ);
      if (inp.isDriving && distC < 5.8 && inp.speedKmh > 25) {
        this.damageConvoy(22 + inp.speedKmh * 0.25);
      }
    } else if (this.convoyLootReady) {
      this.convoyLootMesh.rotation.y += dt * 2.2;
      this.convoyLootMesh.position.y = this.getSurfaceHeight(this.convoyX, this.convoyZ) + 1.15 + Math.sin(inp.elapsed * 4) * 0.2;
      if (Math.hypot(inp.playerX - this.convoyX, inp.playerZ - this.convoyZ) < 6.0) {
        this.convoyLootReady = false;
        this.convoyLootMesh.visible = false;
        this.convoyGroup.visible = false;
        this.convoyRespawnTimer = 65;
        this.cb.onAddCash(5500, 'Convoy Heist');
        this.cb.onAddRespect(320);
        this.cb.onPlaySfx('cash');
        this.cb.onBanner('CONVOY HEIST CLEARED!', '+$5,500 Cash · +320 Respect!', 'neon');
        this.cb.onSaveCareer();
      }
    }

    // 3. MOVING TRAIN ROOF CHASE CARGO
    let activeTrainCrates = 0;
    for (const c of this.trainCrates) {
      if (!c.active) continue;
      activeTrainCrates += 1;
      const cx = inp.trainX;
      const cz = inp.trainZ + c.offsetLocal;
      c.mesh.position.set(cx, this.getSurfaceHeight(cx, cz) + 4.35 + Math.sin(inp.elapsed * 4 + c.offsetLocal) * 0.14, cz);
      c.mesh.rotation.y += dt * 1.8;
      if (Math.hypot(inp.playerX - cx, inp.playerZ - cz) < 4.5 && Math.abs(inp.playerY - 4.0) < 3.6) {
        c.active = false;
        c.mesh.visible = false;
        this.trainLootCollected += 1;
        this.cb.onAddCash(3200, 'Train Roof Crate');
        this.cb.onAddRespect(240);
        this.cb.onPlaySfx('cash');
        this.cb.onBurst(cx, 4.4, cz, 14, 0x22d3ee, 4.8);
      }
    }
    if (activeTrainCrates === 0) {
      this.trainCrateRespawn += dt;
      if (this.trainCrateRespawn > 45) {
        this.trainCrateRespawn = 0;
        for (const c of this.trainCrates) {
          c.active = true;
          c.mesh.visible = true;
        }
      }
    }

    // 4. GPU-INSTANCED SKY LANTERNS (AKASH DIYA)
    const showLanterns = inp.isNightOrGolden || this.lanternsBoostTimer > 0;
    if (this.lanternsBoostTimer > 0) this.lanternsBoostTimer = Math.max(0, this.lanternsBoostTimer - dt);
    this.lanternsMesh.visible = showLanterns;
    this.skyLanternsActive = showLanterns ? LANTERN_COUNT : 0;
    if (showLanterns) {
      for (let i = 0; i < LANTERN_COUNT; i++) {
        const bi = i * 3;
        this.lanternPos[bi + 1] += this.lanternSpeed[i] * dt;
        this.lanternPos[bi] += Math.sin(inp.elapsed * 0.55 + this.lanternPhase[i]) * 0.45 * dt;
        if (this.lanternPos[bi + 1] > 76) {
          this.lanternPos[bi + 1] = 6 + Math.random() * 8;
        }
        this.dummy.position.set(this.lanternPos[bi], this.lanternPos[bi + 1], this.lanternPos[bi + 2]);
        const s = 0.85 + Math.sin(inp.elapsed * 3.5 + this.lanternPhase[i]) * 0.12;
        this.dummy.scale.setScalar(s);
        this.dummy.rotation.set(0, inp.elapsed * 0.4 + this.lanternPhase[i], 0);
        this.dummy.updateMatrix();
        this.lanternsMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.lanternsMesh.instanceMatrix.needsUpdate = true;
    }

    // 5. INTERACTIVE KITE FLYING (PATANGBAAZI)
    if (this.kiteActive) {
      this.kiteWindTimer -= dt;
      if (this.kiteWindTimer <= 0) {
        this.kiteWindTimer = 2.6 + Math.random() * 2.2;
        this.kiteWindDir = Math.random() < 0.5 ? -1 : 1;
      }
      this.kiteTension = THREE.MathUtils.clamp(
        this.kiteTension + (inp.steerInput * this.kiteWindDir * 36 + Math.abs(inp.throttleInput) * 14 - 8) * dt,
        5,
        100,
      );
      this.kiteRivalProgress = THREE.MathUtils.clamp(
        this.kiteRivalProgress + (this.kiteTension > 58 ? 28 : 9) * dt,
        0,
        100,
      );
      const baseY = this.getSurfaceHeight(this.kiteAnchor.x, this.kiteAnchor.z) + 12;
      this.playerKiteMesh.visible = true;
      this.rivalKiteMesh.visible = true;
      this.playerKiteMesh.position.set(
        this.kiteAnchor.x + Math.sin(inp.elapsed * 2.4) * 3 + inp.steerInput * 3,
        baseY + (this.kiteTension / 100) * 6,
        this.kiteAnchor.z - 6,
      );
      this.playerKiteMesh.rotation.z = inp.steerInput * 0.45 + Math.sin(inp.elapsed * 5) * 0.12;
      this.rivalKiteMesh.position.set(
        this.kiteAnchor.x + Math.cos(inp.elapsed * 2.1) * 4.5,
        baseY + 4 + Math.sin(inp.elapsed * 3.1) * 1.4,
        this.kiteAnchor.z - 7.5,
      );
      this.rivalKiteMesh.rotation.z = Math.sin(inp.elapsed * 4.8) * 0.3;
      contextPrompt = { label: 'Pull & Cut Rival Kite! (A/D + W)', keyHint: 'E Exit', accent: 'cyan' };
      if (this.kiteRivalProgress >= 100) {
        this.kitesCutTotal += 1;
        this.kiteActive = false;
        this.playerKiteMesh.visible = false;
        this.rivalKiteMesh.visible = false;
        this.cb.onAddCash(850, 'Bho-Kaata!');
        this.cb.onAddRespect(90);
        this.cb.onPlaySfx('patang');
        this.cb.onBanner('BHO-KAATA! KAI PO CHE!', `Rival kite cut! +$850 · Total Cuts: ${this.kitesCutTotal}`, 'sunset');
        this.cb.onVoice?.('Bho-Kaata! Patang kat gayi!');
        this.cb.onSaveCareer();
      } else if (inp.actionPressed || Math.hypot(inp.playerX - this.kiteAnchor.x, inp.playerZ - this.kiteAnchor.z) > 12) {
        this.kiteActive = false;
        this.playerKiteMesh.visible = false;
        this.rivalKiteMesh.visible = false;
      }
    } else if (!contextPrompt && !inp.isDriving) {
      for (const spot of KITE_SPOTS) {
        if (Math.hypot(inp.playerX - spot.x, inp.playerZ - spot.z) < 4.5) {
          contextPrompt = { label: `Fly Patang & Launch Lanterns (${spot.label})`, keyHint: 'E', accent: 'gold' };
          if (inp.actionPressed) {
            this.kiteAnchor = { x: spot.x, z: spot.z };
            this.kiteActive = true;
            this.kiteTension = 35;
            this.kiteRivalProgress = 0;
            this.launchSkyLanterns(spot.x, spot.z);
          }
          break;
        }
      }
    }

    // 6. STREET HUSTLE CONTRACTS (TIFFIN DELIVERY / VIP TAXI)
    if (this.activeContract) {
      this.activeContract.timeLeft -= dt;
      const dist = Math.hypot(inp.playerX - this.activeContract.targetX, inp.playerZ - this.activeContract.targetZ);
      this.contractBeacon.visible = true;
      this.contractBeacon.position.set(
        this.activeContract.targetX,
        this.getSurfaceHeight(this.activeContract.targetX, this.activeContract.targetZ) + 8,
        this.activeContract.targetZ,
      );
      if (dist < 7.5) {
        const cleanBonus = Math.max(0.45, 1 - this.activeContract.damagePct / 150);
        const streakMult = 1 + Math.min(1.5, this.contractStreak * 0.25);
        const payout = Math.round(this.activeContract.baseReward * cleanBonus * streakMult);
        this.contractStreak += 1;
        this.cb.onAddCash(payout, this.activeContract.title);
        this.cb.onAddRespect(110);
        this.cb.onPlaySfx('cash');
        this.cb.onBanner(
          'CONTRACT DELIVERED!',
          `+$${payout.toLocaleString()} (Streak x${this.contractStreak}) · +110 Respect!`,
          'neon',
        );
        this.cb.onVoice?.('Delivery aur contract safal! Bharat UPI par bonus aa gaya!');
        this.activeContract = null;
        this.contractBeacon.visible = false;
        this.cb.onSaveCareer();
      } else if (this.activeContract.timeLeft <= 0) {
        this.contractStreak = 0;
        this.cb.onBanner('Contract Expired!', 'Be faster next run to keep your hustle streak!', 'alert');
        this.activeContract = null;
        this.contractBeacon.visible = false;
      }
    } else {
      this.contractBeacon.visible = false;
    }

    // 7. RIVAL COUNTER-RAIDS ON CAPTURED MOHALLAS
    const capturedTurfs = inp.turfs.filter((t) => t.captured);
    if (!this.activeRaid && capturedTurfs.length > 0) {
      this.raidTimer -= dt;
      if (this.raidTimer <= 0) {
        this.raidTimer = 140 + Math.random() * 50;
        const pick = capturedTurfs[Math.floor(Math.random() * capturedTurfs.length)];
        this.activeRaid = {
          turfId: pick.id,
          turfName: pick.name,
          turfX: pick.x,
          turfZ: pick.z,
          timeLeft: 75,
        };
        this.cb.onSpawnRaidEnemies(pick.id, pick.x, pick.z, pick.radius, 4);
        this.cb.onSetWaypoint(pick.x, pick.z);
        this.cb.onPlaySfx('raid');
        this.cb.onBanner(`TURF RAID: ${pick.name}!`, 'Defend your mohalla or call Squad Backup from Empire tab!', 'alert');
        this.cb.onVoice?.('Alert! Rival gang tumhare mohalla turf par raid kar rahi hai!');
      }
    } else if (this.activeRaid) {
      this.activeRaid.timeLeft -= dt;
      const raidTurf = inp.turfs.find((t) => t.id === this.activeRaid?.turfId);
      const enemiesLeft = raidTurf?.enemiesLeft ?? 0;
      if (enemiesLeft === 0 && this.activeRaid.timeLeft < 72) {
        this.cb.onAddCash(1800, 'Raid Defended');
        this.cb.onAddRespect(180);
        this.cb.onBanner(`${this.activeRaid.turfName} Defended!`, '+$1,800 Bonus · Mohalla Respect +180!', 'neon');
        this.activeRaid = null;
      } else if (this.activeRaid.timeLeft <= 0) {
        this.cb.onBanner(`${this.activeRaid.turfName} Raid Ended`, 'Stay alert for rival retaliation!', 'sunset');
        this.activeRaid = null;
      }
    }

    // Build snapshot
    const businesses: MegaExpansionBusinessState[] = BUSINESS_DEFS.map((def) => {
      const turf = inp.turfs[def.turfIndex];
      const unlocked = Boolean(turf?.captured);
      const level = this.businessLevels[def.id] || 1;
      const upgradeCost = level >= 3 ? 0 : Math.round(def.baseUpgradeCost * (level === 1 ? 1 : 1.75));
      const currentIncome = Math.round(def.baseIncome * (1 + (level - 1) * 0.75));
      return {
        id: def.id,
        name: def.name,
        district: turf?.name || def.district,
        turfId: turf?.id || def.id,
        level,
        maxLevel: 3,
        upgradeCost,
        baseIncome: def.baseIncome,
        currentIncome,
        unlocked,
      };
    });

    const empireControlPct = inp.turfs.length > 0 ? Math.round((capturedTurfs.length / inp.turfs.length) * 100) : 0;
    const activeRaidTurf = this.activeRaid ? inp.turfs.find((t) => t.id === this.activeRaid?.turfId) : null;

    this.lastHud = {
      contextPrompt,
      baraatHijacked: this.baraatHijacked,
      baraatSpeedKmh: Math.round(Math.abs(this.djSpeed) * 3.6),
      convoyActive: this.convoyActive,
      convoyHpPct: Math.round(this.convoyHp),
      convoyLootReady: this.convoyLootReady,
      convoyDistM: Math.round(Math.hypot(inp.playerX - this.convoyX, inp.playerZ - this.convoyZ)),
      trainChaseActive: activeTrainCrates > 0 && Math.hypot(inp.playerX - inp.trainX, inp.playerZ - inp.trainZ) < 42,
      trainLootCount: this.trainLootCollected,
      kiteActive: this.kiteActive,
      kiteTensionPct: Math.round(this.kiteTension),
      kiteRivalProgressPct: Math.round(this.kiteRivalProgress),
      kiteWindLabel: this.kiteWindDir > 0 ? 'East Gust →' : '← West Gust',
      kitesCutTotal: this.kitesCutTotal,
      skyLanternsActive: this.skyLanternsActive,
      activeContract: this.activeContract
        ? {
            kind: this.activeContract.kind,
            title: this.activeContract.title,
            targetLabel: this.activeContract.targetLabel,
            timeLeftSec: Math.max(0, Math.round(this.activeContract.timeLeft)),
            distM: Math.round(Math.hypot(inp.playerX - this.activeContract.targetX, inp.playerZ - this.activeContract.targetZ)),
            rewardCash: this.activeContract.baseReward,
            streak: this.contractStreak,
            damagePct: Math.round(this.activeContract.damagePct),
          }
        : null,
      contractStreak: this.contractStreak,
      activeRaid: this.activeRaid
        ? {
            turfId: this.activeRaid.turfId,
            turfName: this.activeRaid.turfName,
            timeLeftSec: Math.max(0, Math.round(this.activeRaid.timeLeft)),
            enemiesLeft: activeRaidTurf?.enemiesLeft ?? 0,
          }
        : null,
      squadCooldownSec: Math.ceil(this.squadCooldown),
      empireControlPct,
      businesses,
    };

    return { hijackedDelta };
  }

  public dispose(): void {
    disposeObjectTree(this.root);
    this.root.clear();
  }
}
