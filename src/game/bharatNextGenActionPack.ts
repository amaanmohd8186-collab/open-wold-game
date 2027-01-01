import * as THREE from 'three';
import type { NextGenActionHudState } from './types';

export type BossId = 'kaal_bhairav' | 'raja_viper' | 'don_vikram';

export interface BossDefinition {
  id: BossId;
  name: string;
  title: string;
  arenaName: string;
  x: number;
  z: number;
  hp: number;
  rewardCash: number;
  rewardRespect: number;
  weapon: 'shotgun' | 'smg' | 'rifle';
  topColor: number;
  accentColor: number;
}

export const BOSS_DEFINITIONS: BossDefinition[] = [
  {
    id: 'kaal_bhairav',
    name: 'Kaal Bhairav',
    title: 'Iron Pit Champion',
    arenaName: 'Chor Bazaar Iron Cage',
    x: -64,
    z: 48,
    hp: 420,
    rewardCash: 6500,
    rewardRespect: 320,
    weapon: 'shotgun',
    topColor: 0x991b1b,
    accentColor: 0xf59e0b,
  },
  {
    id: 'raja_viper',
    name: 'Raja Viper',
    title: 'Expressway Enforcer',
    arenaName: 'Highway Oil Yard',
    x: 78,
    z: -64,
    hp: 560,
    rewardCash: 9000,
    rewardRespect: 450,
    weapon: 'smg',
    topColor: 0x4c1d95,
    accentColor: 0x22d3ee,
  },
  {
    id: 'don_vikram',
    name: 'Don Vikram',
    title: 'Harbor Syndicate King',
    arenaName: 'Dockyard Pit Arena',
    x: 96,
    z: 62,
    hp: 740,
    rewardCash: 14000,
    rewardRespect: 700,
    weapon: 'rifle',
    topColor: 0x0f172a,
    accentColor: 0xfacc15,
  },
];

export const KABADDI_COURT = {
  x: -36,
  z: -56,
  halfLen: 8.5,
  halfWid: 5.5,
};

export interface NextGenActionCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onAddRespect: (amount: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onPopup: (text: string, tone: 'gold' | 'cyan' | 'alert' | 'cash') => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onSetWaypoint: (x: number, z: number) => void;
  onSpawnBossUnit: (opts: {
    id: string;
    x: number;
    z: number;
    hp: number;
    weapon: 'shotgun' | 'smg' | 'rifle';
    topColor: number;
    accentColor: number;
    isBoss: boolean;
  }) => void;
  onTriggerBossKo: (x: number, z: number) => void;
  onPlaySfx: (kind: 'bass' | 'whistle' | 'boss_ko' | 'ramp' | 'cash') => void;
  onVoice: (line: string) => void;
  onSaveCareer: () => void;
}

export interface NextGenUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  wetness: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  isDriving: boolean;
  vehicleKind: string | null;
  vehicleSpeed: number;
  actionPressed: boolean;
  bossNpcHpLookup: (npcId: string) => { alive: boolean; hp: number; maxHp: number; x: number; z: number } | null;
  chopperSpotlightLockPct: number;
  activeLivery: string;
}

export interface NextGenSaveData {
  bossesDefeated: string[];
  kabaddiBestScore: number;
}

interface PortableRampEntry {
  group: THREE.Group;
  x: number;
  y: number;
  z: number;
  heading: number;
  cooldown: number;
}

interface KabaddiDefender {
  mesh: THREE.Group;
  baseX: number;
  baseZ: number;
  x: number;
  z: number;
  tagged: boolean;
  phase: number;
}

export interface MonsoonWadingInfo {
  floodDepthHere: number;
  waterDrag: number;
  splashChance: number;
  canBoatFloat: boolean;
}

const HEAVY_WADERS = new Set([
  'thar_4x4',
  'jcb_excavator',
  'tractor',
  'road_roller',
  'monster_truck',
  'desi_truck',
  'harvester',
  'mafia_suv',
]);

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
      else mesh.material.dispose();
    }
  });
}

export class BharatNextGenActionPack {
  public readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly cb: NextGenActionCallbacks;
  private readonly dummy = new THREE.Object3D();

  // Boss Fights
  private bossArenaGroup = new THREE.Group();
  private activeBoss: {
    def: BossDefinition;
    npcId: string;
    hp: number;
    maxHp: number;
  } | null = null;
  private bossesDefeated = new Set<string>();

  // Monsoon Flood & Ripples
  private floodMesh!: THREE.Mesh;
  private floodMat!: THREE.MeshStandardMaterial;
  private ripplesMesh!: THREE.InstancedMesh;
  private rippleAges = new Float32Array(14);
  private ripplePos = new Float32Array(14 * 3);
  private rippleIdx = 0;
  private floodDepthM = 0;
  public monsoonForced = false;

  // Kabaddi Mini-Game
  private kabaddiGroup = new THREE.Group();
  private kabaddiDefenders: KabaddiDefender[] = [];
  private kabaddiActive = false;
  private kabaddiPhase: 'idle' | 'raiding' | 'returning' = 'idle';
  private kabaddiBreath = 100;
  private kabaddiScore = 0;
  private kabaddiBestScore = 0;
  private kabaddiTagsThisRaid = 0;
  private kabaddiNearCourt = false;

  // Portable Nitro Stunt Ramps
  private ramps: PortableRampEntry[] = [];

  // Trunk DJ Bass Visualizer
  private bassPulseGroup = new THREE.Group();
  private bassRingMat!: THREE.MeshBasicMaterial;
  public trunkBassOn = false;
  private bassTimer = 0;
  public lastBassKickAt = -10;

  private lastHud: NextGenActionHudState = {
    activeBoss: null,
    bossesDefeated: [],
    monsoonFloodDepthM: 0,
    monsoonForced: false,
    chopperSpotlightLockPct: 0,
    kabaddi: {
      active: false,
      nearCourt: false,
      phase: 'idle',
      breathPct: 100,
      score: 0,
      bestScore: 0,
      tagsThisRaid: 0,
      defendersLeft: 4,
    },
    trunkBassOn: false,
    activeLivery: 'none',
    portableRampCount: 0,
  };

  constructor(
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: NextGenActionCallbacks,
  ) {
    this.getSurfaceHeight = getSurfaceHeight;
    this.cb = callbacks;
    this.root.name = 'BharatNextGenActionPack';

    this.buildBossArenas();
    this.buildMonsoonFloodLayer();
    this.buildKabaddiCourt();
    this.buildBassPulseRig();
  }

  public getSaveData(): NextGenSaveData {
    return {
      bossesDefeated: Array.from(this.bossesDefeated),
      kabaddiBestScore: this.kabaddiBestScore,
    };
  }

  public loadSaveData(data?: Partial<NextGenSaveData> | null): void {
    if (!data) return;
    if (Array.isArray(data.bossesDefeated)) {
      data.bossesDefeated.forEach((id) => {
        if (typeof id === 'string') this.bossesDefeated.add(id);
      });
    }
    if (typeof data.kabaddiBestScore === 'number' && Number.isFinite(data.kabaddiBestScore)) {
      this.kabaddiBestScore = Math.max(this.kabaddiBestScore, Math.round(data.kabaddiBestScore));
    }
  }

  private buildBossArenas(): void {
    const ringGeo = new THREE.RingGeometry(11.4, 12.2, 8);
    const pillarGeo = new THREE.CylinderGeometry(0.28, 0.36, 4.8, 6);
    const capGeo = new THREE.BoxGeometry(0.55, 0.35, 0.55);

    for (const boss of BOSS_DEFINITIONS) {
      const grp = new THREE.Group();
      const gy = this.getSurfaceHeight(boss.x, boss.z);
      grp.position.set(boss.x, gy + 0.05, boss.z);

      const ringMat = new THREE.MeshBasicMaterial({
        color: boss.accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      grp.add(ring);

      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.45,
        metalness: 0.65,
      });
      const capMat = new THREE.MeshBasicMaterial({ color: boss.accentColor });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const px = Math.cos(ang) * 12;
        const pz = Math.sin(ang) * 12;
        const p = new THREE.Mesh(pillarGeo, pillarMat);
        p.position.set(px, 2.4, pz);
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.set(px, 4.9, pz);
        grp.add(p, cap);
      }
      this.bossArenaGroup.add(grp);
    }
    this.root.add(this.bossArenaGroup);
  }

  private buildMonsoonFloodLayer(): void {
    const floodGeo = new THREE.PlaneGeometry(188, 188, 1, 1);
    this.floodMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a4c,
      roughness: 0.08,
      metalness: 0.62,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.floodMesh = new THREE.Mesh(floodGeo, this.floodMat);
    this.floodMesh.rotation.x = -Math.PI / 2;
    this.floodMesh.position.set(0, 0.04, 0);
    this.floodMesh.visible = false;
    this.root.add(this.floodMesh);

    const ripGeo = new THREE.RingGeometry(0.45, 0.72, 16);
    ripGeo.rotateX(-Math.PI / 2);
    const ripMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.ripplesMesh = new THREE.InstancedMesh(ripGeo, ripMat, 14);
    this.ripplesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.ripplesMesh.frustumCulled = false;
    for (let i = 0; i < 14; i++) {
      this.rippleAges[i] = 99;
      this.dummy.scale.setScalar(0.001);
      this.dummy.updateMatrix();
      this.ripplesMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.ripplesMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.ripplesMesh);
  }

  private buildKabaddiCourt(): void {
    const gy = this.getSurfaceHeight(KABADDI_COURT.x, KABADDI_COURT.z);
    this.kabaddiGroup.position.set(KABADDI_COURT.x, gy + 0.04, KABADDI_COURT.z);

    // Mat base
    const matGeo = new THREE.PlaneGeometry(KABADDI_COURT.halfLen * 2, KABADDI_COURT.halfWid * 2);
    const matMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      roughness: 0.75,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    });
    const base = new THREE.Mesh(matGeo, matMat);
    base.rotation.x = -Math.PI / 2;
    this.kabaddiGroup.add(base);

    // Midline & borders
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const midLine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, KABADDI_COURT.halfWid * 2), lineMat);
    midLine.position.y = 0.02;
    const baulkLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.04, KABADDI_COURT.halfWid * 2),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    baulkLine.position.set(3.2, 0.02, 0);
    const edgeN = new THREE.Mesh(new THREE.BoxGeometry(KABADDI_COURT.halfLen * 2, 0.05, 0.18), lineMat);
    edgeN.position.set(0, 0.02, -KABADDI_COURT.halfWid);
    const edgeS = edgeN.clone();
    edgeS.position.set(0, 0.02, KABADDI_COURT.halfWid);
    this.kabaddiGroup.add(midLine, baulkLine, edgeN, edgeS);

    // 4 Rival Defenders in +X half
    const bodyGeo = new THREE.CapsuleGeometry(0.32, 0.86, 4, 8);
    const headGeo = new THREE.SphereGeometry(0.24, 8, 8);
    const defBodyMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 });
    const defHeadMat = new THREE.MeshStandardMaterial({ color: 0xb47b56, roughness: 0.6 });
    for (let i = 0; i < 4; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, defBodyMat);
      body.position.y = 0.78;
      const head = new THREE.Mesh(headGeo, defHeadMat);
      head.position.y = 1.56;
      grp.add(body, head);
      const bx = 2.6 + (i % 2) * 3.0;
      const bz = -3.6 + i * 2.4;
      grp.position.set(bx, 0, bz);
      this.kabaddiGroup.add(grp);
      this.kabaddiDefenders.push({
        mesh: grp,
        baseX: bx,
        baseZ: bz,
        x: bx,
        z: bz,
        tagged: false,
        phase: i * 1.4,
      });
    }

    this.root.add(this.kabaddiGroup);
  }

  private buildBassPulseRig(): void {
    const ringGeo = new THREE.RingGeometry(1.6, 2.35, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.bassRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, this.bassRingMat);
    this.bassPulseGroup.add(ring);
    this.bassPulseGroup.visible = false;
    this.root.add(this.bassPulseGroup);
  }

  public startBossFight(bossId: BossId): { spawnPlayerX: number; spawnPlayerZ: number; heading: number } | null {
    const def = BOSS_DEFINITIONS.find((b) => b.id === bossId);
    if (!def) return null;
    const bossNpcId = `ng_boss_${def.id}_${Date.now()}`;
    const sy = this.getSurfaceHeight(def.x, def.z);

    this.cb.onSpawnBossUnit({
      id: bossNpcId,
      x: def.x + 5.5,
      z: def.z,
      hp: def.hp,
      weapon: def.weapon,
      topColor: def.topColor,
      accentColor: def.accentColor,
      isBoss: true,
    });
    for (let i = 0; i < 2; i++) {
      this.cb.onSpawnBossUnit({
        id: `ng_boss_guard_${def.id}_${Date.now()}_${i}`,
        x: def.x + 6.5,
        z: def.z + (i === 0 ? -4.2 : 4.2),
        hp: 130,
        weapon: 'smg',
        topColor: 0x1f2937,
        accentColor: def.accentColor,
        isBoss: false,
      });
    }

    this.activeBoss = {
      def,
      npcId: bossNpcId,
      hp: def.hp,
      maxHp: def.hp,
    };
    this.lastHud.activeBoss = {
      id: def.id,
      name: def.name,
      title: def.title,
      arenaName: def.arenaName,
      hp: def.hp,
      maxHp: def.hp,
      rewardCash: def.rewardCash,
      distM: 15,
    };
    this.cb.onSetWaypoint(def.x, def.z);
    this.cb.onBurst(def.x, sy + 1.5, def.z, 18, def.accentColor, 5.5);
    this.cb.onBanner(`BOSS FIGHT: ${def.name.toUpperCase()}`, `${def.title} · ${def.arenaName} · +$${def.rewardCash.toLocaleString()}`, 'alert');
    this.cb.onVoice('Savdhaan! Underworld boss maidan mein utar aaya hai!');
    return {
      spawnPlayerX: def.x - 9.5,
      spawnPlayerZ: def.z,
      heading: Math.PI / 2,
    };
  }

  public toggleMonsoonFlood(): boolean {
    this.monsoonForced = !this.monsoonForced;
    this.lastHud.monsoonForced = this.monsoonForced;
    this.cb.onBanner(
      this.monsoonForced ? 'MONSOON FLOOD ACTIVE!' : 'Flood Draining...',
      this.monsoonForced
        ? 'Streets flooded! Drive Thar 4x4, JCB, Road Roller or Boats to plow puddles!'
        : 'Water levels returning to normal.',
      this.monsoonForced ? 'sunset' : 'neon',
    );
    return this.monsoonForced;
  }

  public toggleTrunkBass(isDriving: boolean): boolean {
    this.trunkBassOn = !this.trunkBassOn;
    this.lastHud.trunkBassOn = this.trunkBassOn;
    if (this.trunkBassOn) {
      this.cb.onPlaySfx('bass');
      this.cb.onPopup(
        isDriving ? 'Trunk DJ Subwoofer ON!' : 'Trunk Bass Armed (Enter vehicle!)',
        'cyan',
      );
    } else {
      this.bassPulseGroup.visible = false;
      this.cb.onPopup('Trunk DJ Subwoofer OFF', 'gold');
    }
    return this.trunkBassOn;
  }

  public toggleKabaddiMatch(px: number, pz: number): { movePlayerToCourt?: { x: number; z: number } } {
    if (this.kabaddiActive) {
      this.kabaddiActive = false;
      this.kabaddiPhase = 'idle';
      this.lastHud.kabaddi = {
        ...this.lastHud.kabaddi,
        active: false,
        phase: 'idle',
      };
      this.cb.onPopup('Kabaddi Match Ended', 'gold');
      return {};
    }
    this.kabaddiActive = true;
    this.kabaddiPhase = 'raiding';
    this.kabaddiBreath = 100;
    this.kabaddiTagsThisRaid = 0;
    this.lastHud.kabaddi = {
      active: true,
      nearCourt: true,
      phase: 'raiding',
      breathPct: 100,
      score: this.kabaddiScore,
      bestScore: this.kabaddiBestScore,
      tagsThisRaid: 0,
      defendersLeft: this.kabaddiDefenders.length,
    };
    for (const d of this.kabaddiDefenders) {
      d.tagged = false;
      d.mesh.scale.setScalar(1);
    }
    this.cb.onPlaySfx('whistle');
    this.cb.onVoice('Kabaddi kabaddi! Defenders ko chhu kar wapas line par aao!');
    this.cb.onSetWaypoint(KABADDI_COURT.x, KABADDI_COURT.z);
    this.cb.onBanner(
      'GULLY KABADDI RAID!',
      'Tag red defenders on the right half & sprint back left before breath hits 0%!',
      'neon',
    );
    const dist = Math.hypot(px - KABADDI_COURT.x, pz - KABADDI_COURT.z);
    if (dist > 18) {
      return { movePlayerToCourt: { x: KABADDI_COURT.x - 5.2, z: KABADDI_COURT.z } };
    }
    return {};
  }

  public deployPortableRamp(px: number, pz: number, heading: number): void {
    const rx = px + Math.sin(heading) * 9.5;
    const rz = pz + Math.cos(heading) * 9.5;
    const ry = this.getSurfaceHeight(rx, rz);

    if (this.ramps.length >= 2) {
      const oldest = this.ramps.shift();
      if (oldest) {
        this.root.remove(oldest.group);
        disposeObjectTree(oldest.group);
      }
    }

    const grp = new THREE.Group();
    grp.position.set(rx, ry, rz);
    grp.rotation.y = heading;

    const deckMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.35,
      metalness: 0.65,
    });
    const stripMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 6.2), deckMat);
    deck.position.set(0, 0.92, 0);
    deck.rotation.x = -0.32;
    const lipL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 6.2), stripMat);
    lipL.position.set(-1.82, 1.04, 0);
    lipL.rotation.x = -0.32;
    const lipR = lipL.clone();
    lipR.position.x = 1.82;
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.7, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.7 }),
    );
    leg.position.set(0, 0.85, 2.5);
    grp.add(deck, lipL, lipR, leg);
    this.root.add(grp);

    this.ramps.push({ group: grp, x: rx, y: ry, z: rz, heading, cooldown: 0 });
    this.cb.onPlaySfx('ramp');
    this.cb.onBurst(rx, ry + 1.0, rz, 12, 0x22d3ee, 4.4);
    this.cb.onPopup('Nitro Stunt Ramp Deployed Ahead!', 'cyan');
  }

  public getWadingInfo(
    vehicleKind: string | null,
    isAirCraft: boolean,
    isWaterCraft: boolean,
    x: number,
    z: number,
  ): MonsoonWadingInfo {
    const floodHere =
      this.floodDepthM > 0.04 && Math.abs(x) < 92 && Math.abs(z) < 92 && this.getSurfaceHeight(x, z) < 0.35
        ? this.floodDepthM
        : 0;
    if (floodHere <= 0.02 || isAirCraft) {
      return { floodDepthHere: 0, waterDrag: 0, splashChance: 0, canBoatFloat: false };
    }
    if (isWaterCraft) {
      return {
        floodDepthHere: floodHere,
        waterDrag: 0.02,
        splashChance: 0.55,
        canBoatFloat: floodHere >= 0.2,
      };
    }
    const heavy = vehicleKind ? HEAVY_WADERS.has(vehicleKind) : false;
    return {
      floodDepthHere: floodHere,
      waterDrag: heavy ? 0.05 : 0.22 * (floodHere / 0.42),
      splashChance: heavy ? 0.75 : 0.45,
      canBoatFloat: false,
    };
  }

  public checkPortableRampLaunch(
    x: number,
    y: number,
    z: number,
    speed: number,
  ): { launchVy: number; boostSpeed: number; surfaceY: number } | null {
    if (speed < 9 || this.ramps.length === 0) return null;
    for (const r of this.ramps) {
      if (r.cooldown > 0) continue;
      const dx = x - r.x;
      const dz = z - r.z;
      const sinH = Math.sin(r.heading);
      const cosH = Math.cos(r.heading);
      const localRight = dx * cosH - dz * sinH;
      const localFwd = dx * sinH + dz * cosH;
      if (Math.abs(localRight) < 2.25 && localFwd >= -2.9 && localFwd <= 3.2 && Math.abs(y - r.y) < 3.2) {
        const progress = THREE.MathUtils.clamp((localFwd + 2.9) / 6.1, 0, 1);
        const slopeY = r.y + progress * 1.95;
        if (localFwd >= 2.15) {
          r.cooldown = 0.75;
          this.cb.onBurst(x, slopeY + 0.4, z, 14, 0xf97316, 5.2);
          this.cb.onPlaySfx('ramp');
          return {
            launchVy: Math.min(18.5, 8.2 + speed * 0.28),
            boostSpeed: speed + 6.5,
            surfaceY: slopeY,
          };
        }
        return { launchVy: 0, boostSpeed: speed, surfaceY: slopeY };
      }
    }
    return null;
  }

  public getNextBossToFight(): BossDefinition {
    return BOSS_DEFINITIONS.find((b) => !this.bossesDefeated.has(b.id)) ?? BOSS_DEFINITIONS[0];
  }

  private spawnRipple(x: number, z: number): void {
    const idx = this.rippleIdx % 14;
    this.rippleIdx += 1;
    this.rippleAges[idx] = 0.01;
    this.ripplePos[idx * 3] = x;
    this.ripplePos[idx * 3 + 1] = Math.max(0.05, this.floodDepthM + 0.04);
    this.ripplePos[idx * 3 + 2] = z;
  }

  public update(inp: NextGenUpdateInput): void {
    const { dt, elapsed, isMainOutdoor } = inp;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    // 1. Monsoon Flood Depth & Water Ripples
    const targetDepth = this.monsoonForced ? 0.42 : inp.wetness > 0.35 ? (inp.wetness - 0.35) * 0.62 : 0;
    this.floodDepthM += (targetDepth - this.floodDepthM) * Math.min(1, dt * 0.9);
    if (this.floodDepthM > 0.025) {
      this.floodMesh.visible = true;
      this.floodMesh.position.y = 0.04 + this.floodDepthM * 0.55 + Math.sin(elapsed * 2.1) * 0.012;
      this.floodMat.opacity = THREE.MathUtils.clamp(0.18 + this.floodDepthM * 1.15, 0, 0.58);
      if (Math.abs(inp.vehicleSpeed) > 5 && Math.abs(inp.playerX) < 90 && Math.abs(inp.playerZ) < 90 && Math.random() < 0.35) {
        this.spawnRipple(inp.playerX, inp.playerZ);
      }
    } else {
      this.floodMesh.visible = false;
    }

    for (let i = 0; i < 14; i++) {
      if (this.rippleAges[i] > 1.35) {
        this.dummy.scale.setScalar(0.001);
      } else {
        this.rippleAges[i] += dt;
        const t = this.rippleAges[i] / 1.35;
        this.dummy.position.set(this.ripplePos[i * 3], this.ripplePos[i * 3 + 1], this.ripplePos[i * 3 + 2]);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.setScalar(0.8 + t * 4.4);
      }
      this.dummy.updateMatrix();
      this.ripplesMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.ripplesMesh.instanceMatrix.needsUpdate = true;

    // 2. Boss Fight Tracking
    if (this.activeBoss) {
      const state = inp.bossNpcHpLookup(this.activeBoss.npcId);
      if (!state || !state.alive || state.hp <= 0) {
        const won = this.activeBoss.def;
        this.activeBoss = null;
        this.bossesDefeated.add(won.id);
        this.cb.onAddCash(won.rewardCash, `${won.name} KO`);
        this.cb.onAddRespect(won.rewardRespect);
        this.cb.onPlaySfx('boss_ko');
        this.cb.onTriggerBossKo(won.x, won.z);
        this.cb.onBurst(won.x, this.getSurfaceHeight(won.x, won.z) + 1.5, won.z, 26, 0xfacc15, 6.8);
        this.cb.onBanner(
          `BOSS KNOCKOUT: ${won.name.toUpperCase()}!`,
          `+$${won.rewardCash.toLocaleString()} Bounty · +${won.rewardRespect} Respect!`,
          'neon',
        );
        this.cb.onVoice('Khatam! Underworld boss knockout ho gaya!');
        this.cb.onSaveCareer();
      } else {
        this.activeBoss.hp = state.hp;
        this.activeBoss.maxHp = state.maxHp;
      }
    }

    // 3. Gully Kabaddi Mini-Game
    const courtDist = Math.hypot(inp.playerX - KABADDI_COURT.x, inp.playerZ - KABADDI_COURT.z);
    this.kabaddiNearCourt = !inp.isDriving && courtDist < 12;
    if (this.kabaddiNearCourt && !this.kabaddiActive && inp.actionPressed) {
      this.toggleKabaddiMatch(inp.playerX, inp.playerZ);
    }
    for (const d of this.kabaddiDefenders) {
      if (!d.tagged) {
        d.x = d.baseX + Math.sin(elapsed * 2.2 + d.phase) * 1.1;
        d.z = d.baseZ + Math.cos(elapsed * 2.7 + d.phase) * 1.45;
        d.mesh.position.set(d.x, 0, d.z);
        d.mesh.rotation.y = Math.atan2(inp.playerX - (KABADDI_COURT.x + d.x), inp.playerZ - (KABADDI_COURT.z + d.z));
      }
    }

    if (this.kabaddiActive) {
      if (inp.isDriving || courtDist > 20) {
        this.kabaddiActive = false;
        this.kabaddiPhase = 'idle';
      } else {
        this.kabaddiBreath = Math.max(0, this.kabaddiBreath - dt * 8.4);
        const relX = inp.playerX - KABADDI_COURT.x;
        const inEnemyHalf = relX > 0.35;
        if (inEnemyHalf) {
          this.kabaddiPhase = 'raiding';
          for (const d of this.kabaddiDefenders) {
            if (d.tagged) continue;
            const wx = KABADDI_COURT.x + d.x;
            const wz = KABADDI_COURT.z + d.z;
            if (Math.hypot(inp.playerX - wx, inp.playerZ - wz) < 1.9) {
              d.tagged = true;
              d.mesh.scale.setScalar(0.35);
              this.kabaddiTagsThisRaid += 1;
              this.kabaddiScore += 150;
              this.cb.onBurst(wx, this.getSurfaceHeight(wx, wz) + 1.0, wz, 10, 0xfacc15, 4.2);
              this.cb.onPlaySfx('cash');
              this.cb.onPopup(`TAG! +150 Kabaddi Pts (${this.kabaddiTagsThisRaid}x)`, 'gold');
            }
          }
          if (this.kabaddiTagsThisRaid > 0) this.kabaddiPhase = 'returning';
        } else if (this.kabaddiTagsThisRaid > 0 && relX <= -0.8) {
          const raidBonus = this.kabaddiTagsThisRaid * 260 + 200;
          this.kabaddiScore += 100;
          this.kabaddiBestScore = Math.max(this.kabaddiBestScore, this.kabaddiScore);
          this.cb.onAddCash(raidBonus, 'Kabaddi Raid');
          this.cb.onAddRespect(45 * this.kabaddiTagsThisRaid);
          this.cb.onPlaySfx('whistle');
          this.cb.onBanner(
            'SUPER RAID SAFE RETURN!',
            `Tagged ${this.kabaddiTagsThisRaid} defenders · +$${raidBonus.toLocaleString()}!`,
            'neon',
          );
          this.kabaddiTagsThisRaid = 0;
          this.kabaddiBreath = 100;
          this.kabaddiPhase = 'raiding';
          for (const d of this.kabaddiDefenders) {
            d.tagged = false;
            d.mesh.scale.setScalar(1);
          }
          this.cb.onSaveCareer();
        }
        if (this.kabaddiBreath <= 0) {
          this.cb.onBanner('OUT OF BREATH!', `Caught by defenders! Final Score: ${this.kabaddiScore}`, 'alert');
          this.kabaddiActive = false;
          this.kabaddiPhase = 'idle';
          this.kabaddiBestScore = Math.max(this.kabaddiBestScore, this.kabaddiScore);
          this.kabaddiScore = 0;
        }
      }
    }

    // 4. Portable Ramps Cooldown
    for (const r of this.ramps) {
      if (r.cooldown > 0) r.cooldown = Math.max(0, r.cooldown - dt);
    }

    // 5. Trunk DJ Bass Pulse Visualizer
    if (this.trunkBassOn && inp.isDriving) {
      this.bassPulseGroup.visible = true;
      this.bassTimer -= dt;
      if (this.bassTimer <= 0) {
        this.bassTimer = 0.44;
        this.lastBassKickAt = elapsed;
        this.cb.onPlaySfx('bass');
        this.cb.onBurst(inp.playerX, inp.playerY + 0.35, inp.playerZ, 4, 0x22d3ee, 2.8);
      }
      const beatPhase = Math.max(0, 1 - (elapsed - this.lastBassKickAt) * 3.2);
      this.bassPulseGroup.position.set(inp.playerX, inp.playerY + 0.12, inp.playerZ);
      this.bassPulseGroup.scale.setScalar(1.0 + beatPhase * 0.65);
      this.bassRingMat.opacity = 0.25 + beatPhase * 0.65;
      this.bassRingMat.color.setHex(Math.floor(elapsed * 2.5) % 2 === 0 ? 0x22d3ee : 0xf97316);
    } else {
      this.bassPulseGroup.visible = false;
    }

    // Update HUD Cache
    this.lastHud = {
      activeBoss: this.activeBoss
        ? {
            id: this.activeBoss.def.id,
            name: this.activeBoss.def.name,
            title: this.activeBoss.def.title,
            arenaName: this.activeBoss.def.arenaName,
            hp: Math.round(this.activeBoss.hp),
            maxHp: this.activeBoss.maxHp,
            rewardCash: this.activeBoss.def.rewardCash,
            distM: Math.round(Math.hypot(inp.playerX - this.activeBoss.def.x, inp.playerZ - this.activeBoss.def.z)),
          }
        : null,
      bossesDefeated: Array.from(this.bossesDefeated),
      monsoonFloodDepthM: Number(this.floodDepthM.toFixed(2)),
      monsoonForced: this.monsoonForced,
      chopperSpotlightLockPct: Math.round(inp.chopperSpotlightLockPct),
      kabaddi: {
        active: this.kabaddiActive,
        nearCourt: this.kabaddiNearCourt,
        phase: this.kabaddiPhase,
        breathPct: Math.round(this.kabaddiBreath),
        score: this.kabaddiScore,
        bestScore: this.kabaddiBestScore,
        tagsThisRaid: this.kabaddiTagsThisRaid,
        defendersLeft: this.kabaddiDefenders.filter((d) => !d.tagged).length,
      },
      trunkBassOn: this.trunkBassOn,
      activeLivery: inp.activeLivery,
      portableRampCount: this.ramps.length,
    };
  }

  public getHudState(): NextGenActionHudState {
    return this.lastHud;
  }

  public dispose(): void {
    for (const r of this.ramps) {
      disposeObjectTree(r.group);
    }
    this.ramps = [];
    disposeObjectTree(this.root);
    this.root.clear();
  }
}
