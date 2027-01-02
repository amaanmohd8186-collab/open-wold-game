import * as THREE from 'three';
import type { WorldNpc } from './world';

export interface WorldArenasCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onSpendCash: (amount: number, reason: string) => boolean;
  onAddRespect: (amount: number) => void;
  onDamagePlayer: (dmg: number) => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onSpawnRaidEnemies: (centerX: number, centerZ: number, count: number, idPrefix: string) => void;
  onPopup: (text: string, tone: 'gold' | 'cyan' | 'alert' | 'cash') => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onPlaySfx: (kind: 'cash' | 'alarm' | 'harpoon' | 'dj' | 'vault') => void;
  onNewsEvent: (tag: string, headline: string, sub: string, urgency: 'breaking' | 'empire' | 'sport' | 'stunt') => void;
  onSaveCareer: () => void;
}

export interface WorldArenasSaveData {
  clubOwned: boolean;
  clubVaultCash: number;
  clubHypePct: number;
  shipwreckLooted: number;
  akhadaChampionWon: boolean;
}

interface MarinePredator {
  kind: 'shark' | 'croc';
  group: THREE.Group;
  tailPivot: THREE.Group;
  cx: number;
  cz: number;
  radius: number;
  angle: number;
  speed: number;
  y: number;
  stunTimer: number;
  attackCooldown: number;
}

export const CLUB_POS = { x: 18, z: -64 };
export const SHIPWRECK_VAULT_POS = { x: 155, z: 18 };

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

export class WorldArenasPack {
  public readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly cb: WorldArenasCallbacks;
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  // Nightclub Empire State
  private clubOwned = false;
  private clubVaultCash = 0;
  private clubHypePct = 65;
  private clubPartyActive = true;
  private clubRaidActive = false;
  private clubRaidWave = 0;
  private clubRaidEnemiesLeft = 0;
  private clubGateHpPct = 100;
  private clubRaidTimer = 55;
  private clubIncomeAccum = 0;
  private clubNear = false;
  private readonly clubGroup = new THREE.Group();
  private readonly dancerInstanced: THREE.InstancedMesh;
  private readonly dancerBase: Array<{ x: number; z: number; phase: number; color: number }> = [];
  private readonly laserCones: THREE.Mesh[] = [];
  private readonly platterMeshes: THREE.Mesh[] = [];

  // Underwater Shipwreck Vault & Marine Hazards
  private readonly wreckGroup = new THREE.Group();
  private vaultLockPct = 0;
  private vaultOpen = false;
  private vaultCutting = false;
  private bullionLooted = 0;
  private vaultResetTimer = 0;
  private rebreatherOxygen = 100;
  private harpoonCooldown = 0;
  private sharkDistM: number | null = null;
  private hazardWarning: string | null = null;
  private readonly vaultDoorPivot = new THREE.Group();
  private readonly vaultRingMat: THREE.MeshBasicMaterial;
  private readonly predators: MarinePredator[] = [];

  // Akhada Slow-Mo Parry & Finisher State
  public akhadaParryWindow = false;
  public akhadaSlowMoTimer = 0;
  public akhadaFinisherReady = false;
  public akhadaTier = 1;
  public akhadaChampionWon = false;

  private disposed = false;

  constructor(
    getSurfaceHeight: (x: number, z: number) => number,
    isTouchDevice: boolean,
    cb: WorldArenasCallbacks,
  ) {
    this.root.name = 'WorldArenasPack';
    this.getSurfaceHeight = getSurfaceHeight;
    this.cb = cb;

    // ---------------------------------------------------------
    // 1. Nightclub Outdoor DJ Plaza & Instanced Dance Crowd
    // ---------------------------------------------------------
    const clubY = getSurfaceHeight(CLUB_POS.x, CLUB_POS.z);
    this.clubGroup.position.set(CLUB_POS.x, clubY, CLUB_POS.z);

    const floorGeo = new THREE.BoxGeometry(16, 0.25, 14);
    const djDeckGeo = new THREE.BoxGeometry(4.4, 1.25, 1.4);
    const platterGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12);
    const archGeo = new THREE.BoxGeometry(15.2, 0.35, 0.4);
    const pillarGeo = new THREE.BoxGeometry(0.42, 4.6, 0.42);
    const laserGeo = new THREE.ConeGeometry(1.9, 6.2, 10, 1, true);
    this.geos.push(floorGeo, djDeckGeo, platterGeo, archGeo, pillarGeo, laserGeo);

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.65 });
    const neonTrimMat = new THREE.MeshBasicMaterial({ color: 0xec4899 });
    const platterMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.25, metalness: 0.85 });
    const laserMatA = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const laserMatB = new THREE.MeshBasicMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mats.push(floorMat, neonTrimMat, platterMat, laserMatA, laserMatB);

    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = 0.12;
    this.clubGroup.add(floor);

    const booth = new THREE.Mesh(djDeckGeo, floorMat);
    booth.position.set(0, 0.72, -5.4);
    const boothGlow = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.22, 1.46), neonTrimMat);
    this.geos.push(boothGlow.geometry);
    boothGlow.position.set(0, 1.25, -5.4);
    this.clubGroup.add(booth, boothGlow);

    for (const px of [-1.05, 1.05]) {
      const p = new THREE.Mesh(platterGeo, platterMat);
      p.position.set(px, 1.38, -5.4);
      this.clubGroup.add(p);
      this.platterMeshes.push(p);
    }

    for (const px of [-7.4, 7.4]) {
      for (const pz of [-6.4, 6.4]) {
        const pil = new THREE.Mesh(pillarGeo, floorMat);
        pil.position.set(px, 2.3, pz);
        this.clubGroup.add(pil);
      }
    }
    const frontArch = new THREE.Mesh(archGeo, neonTrimMat);
    frontArch.position.set(0, 4.55, 6.4);
    const backArch = new THREE.Mesh(archGeo, neonTrimMat);
    backArch.position.set(0, 4.55, -6.4);
    this.clubGroup.add(frontArch, backArch);

    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(laserGeo, i % 2 === 0 ? laserMatA : laserMatB);
      cone.position.set(-4.5 + i * 3.0, 3.2, -4.8);
      cone.rotation.x = 0.42;
      this.clubGroup.add(cone);
      this.laserCones.push(cone);
    }

    const dancerCount = isTouchDevice ? 14 : 24;
    const dancerGeo = new THREE.CapsuleGeometry(0.24, 0.95, 4, 8);
    const dancerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
    this.geos.push(dancerGeo);
    this.mats.push(dancerMat);
    this.dancerInstanced = new THREE.InstancedMesh(dancerGeo, dancerMat, dancerCount);
    const palette = [0xec4899, 0x22d3ee, 0xfacc15, 0xa855f7, 0x38bdf8, 0xf97316];
    for (let i = 0; i < dancerCount; i++) {
      const row = Math.floor(i / 6);
      const col = i % 6;
      this.dancerBase.push({
        x: -4.8 + col * 1.9 + ((i % 2) - 0.5) * 0.45,
        z: -2.4 + row * 1.95,
        phase: i * 0.72,
        color: palette[i % palette.length],
      });
    }
    this.clubGroup.add(this.dancerInstanced);
    this.root.add(this.clubGroup);

    // ---------------------------------------------------------
    // 2. Underwater Shipwreck Bullion Vault & Sharks/Crocs
    // ---------------------------------------------------------
    this.wreckGroup.position.set(SHIPWRECK_VAULT_POS.x, -4.95, SHIPWRECK_VAULT_POS.z);

    const vaultMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.84 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.92 });
    this.vaultRingMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const buoyMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    this.mats.push(vaultMat, goldMat, this.vaultRingMat, buoyMat);

    const podGeo = new THREE.BoxGeometry(3.4, 2.2, 3.8);
    const doorGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.26, 12);
    doorGeo.rotateX(Math.PI * 0.5);
    const ringGeo = new THREE.TorusGeometry(1.06, 0.08, 8, 24);
    const bullionGeo = new THREE.BoxGeometry(0.65, 0.35, 0.42);
    const buoyGeo = new THREE.OctahedronGeometry(0.55, 0);
    this.geos.push(podGeo, doorGeo, ringGeo, bullionGeo, buoyGeo);

    const pod = new THREE.Mesh(podGeo, vaultMat);
    pod.position.y = 1.1;
    this.wreckGroup.add(pod);

    this.vaultDoorPivot.position.set(0, 1.1, 1.92);
    const door = new THREE.Mesh(doorGeo, vaultMat);
    const ring = new THREE.Mesh(ringGeo, this.vaultRingMat);
    ring.position.z = 0.08;
    this.vaultDoorPivot.add(door, ring);
    this.wreckGroup.add(this.vaultDoorPivot);

    // Bullion stack inside vault
    for (let b = 0; b < 4; b++) {
      const bar = new THREE.Mesh(bullionGeo, goldMat);
      bar.position.set(-0.65 + (b % 2) * 0.85, 0.45 + Math.floor(b / 2) * 0.38, 0.6);
      this.wreckGroup.add(bar);
    }

    // Floating surface marker buoy directly over the vault
    const buoy = new THREE.Mesh(buoyGeo, buoyMat);
    buoy.position.set(0, 5.15, 0);
    this.wreckGroup.add(buoy);
    this.root.add(this.wreckGroup);

    // Build 2 Reef Sharks & 1 Saltwater Croc patrolling the deep wreck
    const sharkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.2 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 });
    const crocMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.72 });
    this.mats.push(sharkMat, bellyMat, crocMat);

    const predBodyGeo = new THREE.ConeGeometry(0.42, 2.35, 8);
    predBodyGeo.rotateX(Math.PI * 0.5);
    const finGeo = new THREE.ConeGeometry(0.22, 0.62, 4);
    const tailGeo = new THREE.BoxGeometry(0.12, 0.65, 0.75);
    this.geos.push(predBodyGeo, finGeo, tailGeo);

    const specs: Array<{ kind: 'shark' | 'croc'; r: number; spd: number; y: number; ang: number }> = [
      { kind: 'shark', r: 9.5, spd: 0.52, y: -2.4, ang: 0 },
      { kind: 'shark', r: 13.5, spd: -0.44, y: -3.4, ang: 2.3 },
      { kind: 'croc', r: 7.2, spd: 0.38, y: -1.1, ang: 4.1 },
    ];
    for (const sp of specs) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(predBodyGeo, sp.kind === 'croc' ? crocMat : sharkMat);
      if (sp.kind === 'croc') body.scale.set(1.25, 0.62, 1.15);
      g.add(body);
      if (sp.kind === 'shark') {
        const fin = new THREE.Mesh(finGeo, sharkMat);
        fin.position.set(0, 0.48, -0.1);
        fin.rotation.x = -0.35;
        g.add(fin);
      }
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0, -1.15);
      const tail = new THREE.Mesh(tailGeo, sp.kind === 'croc' ? crocMat : bellyMat);
      tail.position.z = -0.35;
      tailPivot.add(tail);
      g.add(tailPivot);
      this.root.add(g);

      this.predators.push({
        kind: sp.kind,
        group: g,
        tailPivot,
        cx: SHIPWRECK_VAULT_POS.x,
        cz: SHIPWRECK_VAULT_POS.z,
        radius: sp.r,
        angle: sp.ang,
        speed: sp.spd,
        y: sp.y,
        stunTimer: 0,
        attackCooldown: 0,
      });
    }
  }

  public loadSave(data: WorldArenasSaveData | undefined): void {
    if (!data) return;
    this.clubOwned = Boolean(data.clubOwned);
    this.clubVaultCash = Math.max(0, data.clubVaultCash ?? 0);
    this.clubHypePct = THREE.MathUtils.clamp(data.clubHypePct ?? 65, 15, 100);
    this.bullionLooted = Math.max(0, data.shipwreckLooted ?? 0);
    this.akhadaChampionWon = Boolean(data.akhadaChampionWon);
  }

  public getSaveData(): WorldArenasSaveData {
    return {
      clubOwned: this.clubOwned,
      clubVaultCash: Math.round(this.clubVaultCash),
      clubHypePct: Math.round(this.clubHypePct),
      shipwreckLooted: this.bullionLooted,
      akhadaChampionWon: this.akhadaChampionWon,
    };
  }

  public interactNightclub(): boolean {
    if (!this.clubOwned) {
      if (!this.cb.onSpendCash(12000, 'Buy Neon Nightclub Empire')) {
        this.cb.onPopup('Need $12,000 to claim Neon Nightclub!', 'alert');
        return false;
      }
      this.clubOwned = true;
      this.clubVaultCash = 1500;
      this.clubHypePct = 85;
      this.cb.onPlaySfx('dj');
      this.cb.onBanner('NIGHTCLUB EMPIRE CLAIMED!', 'DJ Nights live · Safe fills passively — defend against raids!', 'neon');
      this.cb.onNewsEvent(
        'EMPIRE',
        'NEW MOGUL TAKES OVER NEON NIGHTCLUB',
        'Sold-out DJ crowd surges while rival gangs plot a turf ambush.',
        'empire',
      );
      this.cb.onSaveCareer();
      return true;
    }

    if (this.clubVaultCash > 0) {
      const cash = Math.round(this.clubVaultCash);
      this.clubVaultCash = 0;
      this.cb.onAddCash(cash, 'Nightclub Safe Collection');
      this.cb.onPlaySfx('cash');
      this.cb.onPopup(`Collected $${cash.toLocaleString()} Club Safe!`, 'cash');
      this.cb.onSaveCareer();
      return true;
    }

    // Trigger VIP DJ Hype Boost
    this.clubPartyActive = !this.clubPartyActive;
    if (this.clubPartyActive) {
      this.clubHypePct = Math.min(100, this.clubHypePct + 15);
      this.cb.onPlaySfx('dj');
      this.cb.onPopup('DJ Bass Drop! Hype +15%', 'cyan');
    } else {
      this.cb.onPopup('Club set to Quiet Hours', 'gold');
    }
    return true;
  }

  public triggerClubRaid(wave = 1): void {
    if (this.clubRaidActive) return;
    this.clubRaidActive = true;
    this.clubRaidWave = wave;
    this.clubGateHpPct = 100;
    const count = 4 + wave * 2;
    this.clubRaidEnemiesLeft = count;
    this.cb.onSpawnRaidEnemies(CLUB_POS.x, CLUB_POS.z + 11, count, 'club_raid_');
    this.cb.onPlaySfx('alarm');
    this.cb.onBanner(
      'NIGHTCLUB UNDER RAID!',
      `Rival gunmen storming Neon Club (Wave ${wave})! Defend the crowd!`,
      'alert',
    );
    this.cb.onNewsEvent(
      'EMPIRE',
      'SHOOTOUT OUTSIDE NEON NIGHTCLUB AS RIVALS RAID VIP PARTY',
      'Bouncers and club crew locked down Ocean Drive.',
      'breaking',
    );
  }

  public triggerHarpoonDefense(px: number, py: number, pz: number, heading: number): boolean {
    if (this.harpoonCooldown > 0) {
      this.cb.onPopup(`Harpoon reloading (${Math.ceil(this.harpoonCooldown)}s)`, 'gold');
      return false;
    }
    this.harpoonCooldown = 3.2;
    this.cb.onPlaySfx('harpoon');
    this.cb.onBurst(px + Math.sin(heading) * 2.2, py + 0.8, pz + Math.cos(heading) * 2.2, 12, 0x22d3ee, 5.5);

    let stunned = 0;
    for (const p of this.predators) {
      const dist = Math.hypot(p.group.position.x - px, p.group.position.z - pz);
      if (dist < 16) {
        p.stunTimer = 9.0;
        stunned += 1;
        this.cb.onBurst(p.group.position.x, p.group.position.y, p.group.position.z, 10, 0xf97316, 4.4);
      }
    }
    this.cb.onPopup(
      stunned > 0 ? `Flare Harpoon stunned ${stunned} predator${stunned > 1 ? 's' : ''}!` : 'Fired Underwater Flare!',
      stunned > 0 ? 'cyan' : 'gold',
    );
    return true;
  }

  public update(
    dt: number,
    elapsed: number,
    isOutdoor: boolean,
    px: number,
    py: number,
    pz: number,
    isSwimming: boolean,
    npcs: WorldNpc[],
  ): void {
    if (this.disposed) return;
    this.root.visible = isOutdoor;

    if (this.harpoonCooldown > 0) this.harpoonCooldown = Math.max(0, this.harpoonCooldown - dt);
    if (this.akhadaSlowMoTimer > 0) this.akhadaSlowMoTimer = Math.max(0, this.akhadaSlowMoTimer - dt);

    // ---------------------------------------------------------
    // 1. Nightclub Crowd & Defense Update
    // ---------------------------------------------------------
    const clubDist = isOutdoor ? Math.hypot(px - CLUB_POS.x, pz - CLUB_POS.z) : 999;
    this.clubNear = clubDist < 13.5;

    if (isOutdoor && clubDist < 78) {
      for (const pl of this.platterMeshes) pl.rotation.y += dt * (this.clubPartyActive ? 4.8 : 0.8);
      for (let i = 0; i < this.laserCones.length; i++) {
        const cone = this.laserCones[i];
        cone.visible = this.clubPartyActive;
        cone.rotation.z = Math.sin(elapsed * 2.4 + i * 1.5) * 0.55;
        cone.rotation.x = 0.35 + Math.cos(elapsed * 1.9 + i) * 0.2;
      }
      for (let i = 0; i < this.dancerBase.length; i++) {
        const d = this.dancerBase[i];
        const hop = this.clubPartyActive ? Math.abs(Math.sin(elapsed * 6.5 + d.phase)) * 0.28 : 0;
        const sway = this.clubPartyActive ? Math.sin(elapsed * 3.2 + d.phase) * 0.16 : 0;
        _p.set(d.x + sway, 0.92 + hop, d.z);
        _e.set(0, elapsed * (this.clubPartyActive ? 1.5 : 0.2) + d.phase, sway * 0.4);
        _q.setFromEuler(_e);
        _s.set(1, 1 + hop * 0.25, 1);
        _m.compose(_p, _q, _s);
        this.dancerInstanced.setMatrixAt(i, _m);
        _c.setHex(d.color);
        this.dancerInstanced.setColorAt(i, _c);
      }
      this.dancerInstanced.instanceMatrix.needsUpdate = true;
      if (this.dancerInstanced.instanceColor) this.dancerInstanced.instanceColor.needsUpdate = true;
    }

    if (this.clubOwned) {
      this.clubIncomeAccum += dt;
      if (this.clubIncomeAccum >= 4.0) {
        this.clubIncomeAccum = 0;
        const gain = (this.clubPartyActive ? 180 : 80) * (this.clubHypePct / 100);
        this.clubVaultCash = Math.min(15000, this.clubVaultCash + gain);
      }
      if (!this.clubRaidActive) {
        this.clubRaidTimer -= dt;
        if (this.clubRaidTimer <= 0) {
          this.clubRaidTimer = 95;
          if (isOutdoor && clubDist < 120) this.triggerClubRaid(1);
        }
      } else {
        let alive = 0;
        for (const n of npcs) {
          if (n.id.startsWith('club_raid_') && n.state !== 'downed') alive += 1;
        }
        this.clubRaidEnemiesLeft = alive;
        if (alive > 0) {
          this.clubGateHpPct = Math.max(0, this.clubGateHpPct - dt * 1.35 * Math.min(3, alive));
          if (this.clubGateHpPct <= 0) {
            this.clubRaidActive = false;
            this.clubHypePct = Math.max(20, this.clubHypePct - 25);
            this.clubVaultCash = Math.max(0, this.clubVaultCash - 1200);
            this.cb.onBanner('CLUB RAID LOST!', 'Rivals trashed the VIP bar — Hype & Safe reduced!', 'alert');
          }
        } else {
          this.clubRaidActive = false;
          this.clubHypePct = Math.min(100, this.clubHypePct + 18);
          this.cb.onAddCash(4500, 'Nightclub Raid Defended');
          this.cb.onAddRespect(160);
          this.cb.onPlaySfx('cash');
          this.cb.onBanner('NIGHTCLUB DEFENDED!', '+$4,500 Bonus · Crowd Hype Maximized!', 'neon');
          this.cb.onSaveCareer();
        }
      }
    }

    // ---------------------------------------------------------
    // 2. Underwater Shipwreck Vault & Marine Hazards
    // ---------------------------------------------------------
    const wreckDist = isOutdoor ? Math.hypot(px - SHIPWRECK_VAULT_POS.x, pz - SHIPWRECK_VAULT_POS.z) : 999;
    const divingDeep = isOutdoor && isSwimming && py < -1.1;

    if (divingDeep) {
      this.rebreatherOxygen = Math.max(0, this.rebreatherOxygen - dt * 2.2);
      if (this.rebreatherOxygen <= 0) {
        this.cb.onDamagePlayer(dt * 8);
      }
    } else {
      this.rebreatherOxygen = Math.min(100, this.rebreatherOxygen + dt * 26);
    }

    if (this.vaultOpen) {
      this.vaultDoorPivot.rotation.y += (-1.65 - this.vaultDoorPivot.rotation.y) * Math.min(1, dt * 4);
      this.vaultResetTimer -= dt;
      if (this.vaultResetTimer <= 0) {
        this.vaultOpen = false;
        this.vaultLockPct = 0;
        this.vaultDoorPivot.rotation.y = 0;
      }
    }

    this.vaultCutting = false;
    if (divingDeep && wreckDist < 4.5 && !this.vaultOpen) {
      this.vaultCutting = true;
      this.vaultLockPct = Math.min(100, this.vaultLockPct + dt * 24);
      this.vaultRingMat.color.setHex(Math.floor(elapsed * 12) % 2 === 0 ? 0xf97316 : 0xfacc15);
      if (this.vaultLockPct >= 100) {
        this.vaultOpen = true;
        this.vaultResetTimer = 75;
        this.bullionLooted += 1;
        this.cb.onAddCash(14500, 'Shipwreck Vault Bullion');
        this.cb.onAddRespect(340);
        this.cb.onPlaySfx('vault');
        this.cb.onBurst(SHIPWRECK_VAULT_POS.x, -3.5, SHIPWRECK_VAULT_POS.z, 26, 0xfacc15, 6.2);
        this.cb.onBanner('SHIPWRECK VAULT CRACKED!', '+$14,500 Sunken Bullion · Swim back to surface!', 'gold' as unknown as 'sunset');
        this.cb.onNewsEvent(
          'HEIST',
          'SUNKEN COASTAL BULLION VAULT BREACHED OFF VICE BEACH',
          'Coast guard divers spotted thermal cutter sparks near the eastern reef.',
          'breaking',
        );
        this.cb.onSaveCareer();
      }
    } else if (!this.vaultOpen) {
      this.vaultRingMat.color.setHex(0x22d3ee);
    }

    // Update Sharks & Crocodiles
    let closestPredDist: number | null = null;
    let warn: string | null = null;
    if (isOutdoor && wreckDist < 90) {
      for (const p of this.predators) {
        if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
        if (p.stunTimer > 0) {
          p.stunTimer = Math.max(0, p.stunTimer - dt);
          p.group.rotation.z = 0.7;
          continue;
        }
        p.group.rotation.z = 0;
        const dPlayer = Math.hypot(px - p.group.position.x, pz - p.group.position.z);
        if (closestPredDist === null || dPlayer < closestPredDist) closestPredDist = dPlayer;

        if (divingDeep && dPlayer < 18) {
          // Stalk / lunge toward diver
          const ang = Math.atan2(px - p.group.position.x, pz - p.group.position.z);
          const chaseSpd = 4.6;
          p.group.position.x += Math.sin(ang) * chaseSpd * dt;
          p.group.position.z += Math.cos(ang) * chaseSpd * dt;
          p.group.position.y += (py + 0.3 - p.group.position.y) * Math.min(1, dt * 2.5);
          p.group.rotation.y = ang;
          warn = p.kind === 'shark' ? 'SHARK INBOUND — USE HARPOON!' : 'SALTWATER CROC CHARGING!';
          if (dPlayer < 2.2 && p.attackCooldown <= 0) {
            p.attackCooldown = 2.4;
            this.cb.onDamagePlayer(16);
            this.cb.onBurst(px, py + 0.4, pz, 8, 0xf43f5e, 3.8);
            this.cb.onPopup(`${p.kind === 'shark' ? 'Shark' : 'Croc'} Bite! (-16 HP)`, 'alert');
          }
        } else {
          p.angle += p.speed * dt;
          const nx = p.cx + Math.cos(p.angle) * p.radius;
          const nz = p.cz + Math.sin(p.angle) * p.radius;
          const heading = Math.atan2(-Math.sin(p.angle) * Math.sign(p.speed), Math.cos(p.angle) * Math.sign(p.speed));
          p.group.position.set(nx, p.y + Math.sin(elapsed * 1.8 + p.angle) * 0.22, nz);
          p.group.rotation.y = heading;
        }
        p.tailPivot.rotation.y = Math.sin(elapsed * 9 + p.angle) * 0.42;
      }
    }
    this.sharkDistM = closestPredDist !== null ? Math.round(closestPredDist) : null;
    this.hazardWarning = warn;
  }

  public getHudState(isSwimming: boolean, py: number, px: number, pz: number) {
    const wreckDist = Math.hypot(px - SHIPWRECK_VAULT_POS.x, pz - SHIPWRECK_VAULT_POS.z);
    return {
      nightclub: {
        owned: this.clubOwned,
        vaultCash: Math.round(this.clubVaultCash),
        hypePct: Math.round(this.clubHypePct),
        raidActive: this.clubRaidActive,
        raidWave: this.clubRaidWave,
        raidEnemiesLeft: this.clubRaidEnemiesLeft,
        gateHpPct: Math.round(this.clubGateHpPct),
        nearClub: this.clubNear,
        partyActive: this.clubPartyActive,
      },
      shipwreck: {
        nearWreck: wreckDist < 28,
        underwater: isSwimming && py < -0.9,
        oxygenPct: Math.round(this.rebreatherOxygen),
        lockPct: Math.round(this.vaultLockPct),
        vaultOpen: this.vaultOpen,
        cutting: this.vaultCutting,
        hazardWarning: this.hazardWarning,
        sharkDistM: this.sharkDistM,
        harpoonCooldownSec: Math.ceil(this.harpoonCooldown),
        bullionLooted: this.bullionLooted,
      },
      akhada: {
        parryWindowActive: this.akhadaParryWindow,
        slowMoActive: this.akhadaSlowMoTimer > 0,
        finisherReady: this.akhadaFinisherReady,
        tier: this.akhadaTier,
        title: this.akhadaChampionWon ? 'Bharat Kesari Champion' : `Akhaada Tier ${this.akhadaTier}`,
        championWon: this.akhadaChampionWon,
      },
    };
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
