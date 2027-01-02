import * as THREE from 'three';
import type { AirdropKind, CustomAmmoType, PlateStyleId } from './types';
import type { WorldNpc } from './world';

export interface TacticalPackCallbacks {
  onSpendCash: (amount: number, reason: string) => boolean;
  onAddArmor: (amount: number) => void;
  onAddHealth: (amount: number) => void;
  onRefillAllAmmo: (mags: number) => void;
  onSpawnGetawayCar: (x: number, z: number) => void;
  onReduceWanted: (starsToClear: number) => void;
  onSyncPlateText: (text: string) => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onDamageNpcBurn: (npc: WorldNpc, dmg: number) => void;
  onPopup: (text: string, tone: 'gold' | 'cyan' | 'alert' | 'cash') => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onPlaySfx: (kind: 'cash' | 'spray' | 'drone' | 'flame' | 'pickup') => void;
  onNewsEvent: (tag: string, headline: string, sub: string, urgency: 'breaking' | 'empire' | 'sport' | 'stunt') => void;
}

export interface TacticalSaveData {
  ammoType: CustomAmmoType;
  incendiaryReserve: number;
  apReserve: number;
  plateText: string;
  plateStyle: PlateStyleId;
}

interface BurnEntry {
  npc: WorldNpc;
  timeLeft: number;
  tickAccum: number;
}

const PAY_N_SPRAY_BAYS: Array<{ name: string; x: number; z: number; rotY: number }> = [
  { name: 'Pay-n-Spray South', x: -50, z: -32, rotY: 0 },
  { name: 'Pay-n-Spray Harbour', x: 52, z: 32, rotY: Math.PI * 0.5 },
  { name: 'Pay-n-Spray Downtown', x: 8, z: -68, rotY: 0 },
];

const RANDOM_PLATES: Array<{ text: string; style: PlateStyleId }> = [
  { text: 'MH 01 VI 8821', style: 'private' },
  { text: 'DL 03 KR 4040', style: 'vip' },
  { text: 'GA 07 EV 0007', style: 'ev' },
  { text: 'KA 05 TR 7719', style: 'commercial' },
  { text: 'RJ 14 BG 2026', style: 'vip' },
  { text: 'MH 12 GT 5500', style: 'private' },
];

export class TacticalSystemsPack {
  public readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly cb: TacticalPackCallbacks;
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  // Custom Ammo
  public ammoType: CustomAmmoType = 'standard';
  public incendiaryReserve = 60;
  public apReserve = 45;
  private readonly burnTargets: BurnEntry[] = [];

  // Plate & Pay'n'Spray
  public plateText = 'DL 01 VI 0001';
  public plateStyle: PlateStyleId = 'private';
  private plateIdx = 0;
  private payNSprayCooldown = 0;
  private nearPayNSpray = false;
  private readonly sprayArchMats: THREE.MeshBasicMaterial[] = [];

  // Airdrop Drone & Crate
  private airdropStatus: 'idle' | 'inbound' | 'landed' | 'cooldown' = 'idle';
  private airdropKind: AirdropKind = 'supply';
  private airdropX = 0;
  private airdropZ = 0;
  private airdropTimer = 0;
  private airdropCooldown = 0;
  private readonly droneGroup = new THREE.Group();
  private readonly droneRotors: THREE.Mesh[] = [];
  private readonly crateGroup = new THREE.Group();
  private readonly chuteMesh: THREE.Mesh;
  private readonly flareBeacon: THREE.Mesh;
  private readonly flareMat: THREE.MeshBasicMaterial;

  private disposed = false;

  constructor(getSurfaceHeight: (x: number, z: number) => number, cb: TacticalPackCallbacks) {
    this.root.name = 'TacticalSystemsPack';
    this.getSurfaceHeight = getSurfaceHeight;
    this.cb = cb;

    // 1. Build 3 Pay'n'Spray Roadside Booths
    const pillarGeo = new THREE.BoxGeometry(0.45, 3.8, 0.45);
    const roofGeo = new THREE.BoxGeometry(6.2, 0.5, 4.8);
    const stripGeo = new THREE.BoxGeometry(5.8, 0.16, 0.18);
    const padGeo = new THREE.PlaneGeometry(5.6, 4.4);
    padGeo.rotateX(-Math.PI * 0.5);
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.78 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    this.geos.push(pillarGeo, roofGeo, stripGeo, padGeo);
    this.mats.push(darkMetal, padMat);

    for (const bay of PAY_N_SPRAY_BAYS) {
      const y = getSurfaceHeight(bay.x, bay.z);
      const g = new THREE.Group();
      g.position.set(bay.x, y, bay.z);
      g.rotation.y = bay.rotY;

      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.y = 0.04;
      g.add(pad);

      for (const sx of [-2.75, 2.75]) {
        for (const sz of [-2.0, 2.0]) {
          const p = new THREE.Mesh(pillarGeo, darkMetal);
          p.position.set(sx, 1.9, sz);
          g.add(p);
        }
      }
      const roof = new THREE.Mesh(roofGeo, darkMetal);
      roof.position.y = 3.95;
      g.add(roof);

      const neonMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      this.mats.push(neonMat);
      this.sprayArchMats.push(neonMat);
      const frontStrip = new THREE.Mesh(stripGeo, neonMat);
      frontStrip.position.set(0, 3.88, 2.42);
      const backStrip = new THREE.Mesh(stripGeo, neonMat);
      backStrip.position.set(0, 3.88, -2.42);
      g.add(frontStrip, backStrip);

      this.root.add(g);
    }

    // 2. Build Black-Market Airdrop Drone + Crate + Smoke Beacon
    const droneMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3, metalness: 0.85 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.65 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.5, metalness: 0.35 });
    const chuteMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6, side: THREE.DoubleSide });
    this.flareMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.55 });
    this.mats.push(droneMat, cyanGlow, rotorMat, crateMat, chuteMat, this.flareMat);

    const bodyGeo = new THREE.BoxGeometry(1.1, 0.32, 1.1);
    const armGeo = new THREE.BoxGeometry(2.2, 0.1, 0.14);
    const rotorGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.03, 10);
    const crateGeo = new THREE.BoxGeometry(1.25, 0.92, 1.25);
    const chuteGeo = new THREE.ConeGeometry(1.65, 1.4, 10, 1, true);
    const flareGeo = new THREE.CylinderGeometry(0.22, 0.45, 7.5, 10, 1, true);
    this.geos.push(bodyGeo, armGeo, rotorGeo, crateGeo, chuteGeo, flareGeo);

    const dBody = new THREE.Mesh(bodyGeo, droneMat);
    const dArm1 = new THREE.Mesh(armGeo, droneMat);
    dArm1.rotation.y = Math.PI * 0.25;
    const dArm2 = new THREE.Mesh(armGeo, droneMat);
    dArm2.rotation.y = -Math.PI * 0.25;
    const dEye = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.15), cyanGlow);
    this.geos.push(dEye.geometry);
    dEye.position.set(0, -0.05, 0.56);
    this.droneGroup.add(dBody, dArm1, dArm2, dEye);

    for (const [rx, rz] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) {
      const r = new THREE.Mesh(rotorGeo, rotorMat);
      r.position.set(rx, 0.22, rz);
      this.droneGroup.add(r);
      this.droneRotors.push(r);
    }
    this.droneGroup.visible = false;
    this.root.add(this.droneGroup);

    const crateMesh = new THREE.Mesh(crateGeo, crateMat);
    crateMesh.position.y = 0.46;
    const crateBand = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 1.3), cyanGlow);
    this.geos.push(crateBand.geometry);
    crateBand.position.y = 0.48;
    this.chuteMesh = new THREE.Mesh(chuteGeo, chuteMat);
    this.chuteMesh.position.y = 2.1;
    this.crateGroup.add(crateMesh, crateBand, this.chuteMesh);
    this.crateGroup.visible = false;
    this.root.add(this.crateGroup);

    this.flareBeacon = new THREE.Mesh(flareGeo, this.flareMat);
    this.flareBeacon.visible = false;
    this.root.add(this.flareBeacon);
  }

  public loadSave(data: TacticalSaveData | undefined): void {
    if (!data) return;
    this.ammoType = data.ammoType ?? 'standard';
    this.incendiaryReserve = Math.max(0, data.incendiaryReserve ?? 60);
    this.apReserve = Math.max(0, data.apReserve ?? 45);
    this.plateText = data.plateText || 'DL 01 VI 0001';
    this.plateStyle = data.plateStyle || 'private';
  }

  public getSaveData(): TacticalSaveData {
    return {
      ammoType: this.ammoType,
      incendiaryReserve: this.incendiaryReserve,
      apReserve: this.apReserve,
      plateText: this.plateText,
      plateStyle: this.plateStyle,
    };
  }

  public cycleAmmoType(): CustomAmmoType {
    const order: CustomAmmoType[] = ['standard', 'incendiary', 'ap'];
    const curIdx = order.indexOf(this.ammoType);
    for (let step = 1; step <= order.length; step++) {
      const next = order[(curIdx + step) % order.length];
      if (next === 'standard' || (next === 'incendiary' && this.incendiaryReserve > 0) || (next === 'ap' && this.apReserve > 0)) {
        this.ammoType = next;
        break;
      }
    }
    const label =
      this.ammoType === 'incendiary'
        ? `Incendiary Rounds (${this.incendiaryReserve})`
        : this.ammoType === 'ap'
          ? `Armor-Piercing AP (${this.apReserve})`
          : 'Standard FMJ Rounds';
    this.cb.onPopup(`Ammo: ${label}`, this.ammoType === 'incendiary' ? 'alert' : this.ammoType === 'ap' ? 'cyan' : 'gold');
    return this.ammoType;
  }

  public consumeSpecialRound(): CustomAmmoType {
    if (this.ammoType === 'incendiary') {
      if (this.incendiaryReserve > 0) {
        this.incendiaryReserve -= 1;
        if (this.incendiaryReserve === 0) {
          this.ammoType = this.apReserve > 0 ? 'ap' : 'standard';
          this.cb.onPopup('Incendiary empty — switched ammo', 'gold');
        }
        return 'incendiary';
      }
      this.ammoType = 'standard';
    } else if (this.ammoType === 'ap') {
      if (this.apReserve > 0) {
        this.apReserve -= 1;
        if (this.apReserve === 0) {
          this.ammoType = this.incendiaryReserve > 0 ? 'incendiary' : 'standard';
          this.cb.onPopup('AP rounds empty — switched ammo', 'gold');
        }
        return 'ap';
      }
      this.ammoType = 'standard';
    }
    return 'standard';
  }

  public registerBurnHit(npc: WorldNpc): void {
    if (npc.state === 'downed') return;
    const existing = this.burnTargets.find((b) => b.npc === npc);
    if (existing) {
      existing.timeLeft = 3.2;
    } else {
      this.burnTargets.push({ npc, timeLeft: 3.2, tickAccum: 0 });
    }
    this.cb.onBurst(npc.x, this.getSurfaceHeight(npc.x, npc.z) + 1.1, npc.z, 6, 0xf97316, 3.6);
    this.cb.onPlaySfx('flame');
  }

  public requestAirdrop(kind: AirdropKind, px: number, pz: number, heading: number): boolean {
    if (this.airdropStatus === 'inbound' || this.airdropStatus === 'landed') {
      this.cb.onPopup('Airdrop already active nearby!', 'gold');
      return false;
    }
    if (this.airdropCooldown > 0) {
      this.cb.onPopup(`Drone recharging (${Math.ceil(this.airdropCooldown)}s)`, 'alert');
      return false;
    }
    const cost = kind === 'getaway' ? 1800 : kind === 'armor' ? 950 : 650;
    if (!this.cb.onSpendCash(cost, `Airdrop ${kind}`)) {
      this.cb.onPopup(`Need $${cost} for Black-Market Airdrop`, 'alert');
      return false;
    }
    this.airdropKind = kind;
    this.airdropX = THREE.MathUtils.clamp(px + Math.sin(heading) * 6.5, -240, 240);
    this.airdropZ = THREE.MathUtils.clamp(pz + Math.cos(heading) * 6.5, -185, 185);
    this.airdropStatus = 'inbound';
    this.airdropTimer = 3.6;

    const gy = this.getSurfaceHeight(this.airdropX, this.airdropZ);
    this.flareBeacon.position.set(this.airdropX, gy + 3.75, this.airdropZ);
    this.flareBeacon.visible = true;
    this.droneGroup.position.set(this.airdropX, gy + 36, this.airdropZ);
    this.droneGroup.visible = true;
    this.crateGroup.position.set(this.airdropX, gy + 34, this.airdropZ);
    this.crateGroup.visible = true;
    this.chuteMesh.visible = true;

    this.cb.onPlaySfx('drone');
    this.cb.onBanner(
      'Black-Market Drone Inbound!',
      `${kind === 'getaway' ? 'Emergency Supercar Drop' : kind === 'armor' ? 'Heavy Kevlar & AP Drop' : 'Combat Ammo & Incendiary Drop'} in 4s`,
      'neon',
    );
    return true;
  }

  public triggerPlateSwap(inPayNSprayBay: boolean, wantedStars: number): boolean {
    if (this.payNSprayCooldown > 0) {
      this.cb.onPopup(`Spray cooling down (${Math.ceil(this.payNSprayCooldown)}s)`, 'gold');
      return false;
    }
    const cost = inPayNSprayBay ? 250 : 450;
    if (!this.cb.onSpendCash(cost, "Pay'n'Spray Plate Swap")) {
      this.cb.onPopup(`Need $${cost} for Plate & Paint Swap`, 'alert');
      return false;
    }
    this.plateIdx = (this.plateIdx + 1) % RANDOM_PLATES.length;
    const next = RANDOM_PLATES[this.plateIdx];
    this.plateText = next.text;
    this.plateStyle = next.style;
    this.payNSprayCooldown = 14;
    this.cb.onSyncPlateText(this.plateText);
    if (wantedStars > 0) {
      this.cb.onReduceWanted(inPayNSprayBay ? 4 : 2);
    }
    this.cb.onPlaySfx('spray');
    this.cb.onBanner(
      "Pay'n'Spray Complete!",
      `New Plate: ${this.plateText} · Police scanners scrambled!`,
      'sunset',
    );
    if (wantedStars >= 2) {
      this.cb.onNewsEvent(
        'WANTED',
        `SUSPECT EVADES POLICE IN REPAINTED VEHICLE (${this.plateText})`,
        'Highway CCTV lost track after instant Pay-n-Spray plate swap.',
        'breaking',
      );
    }
    return true;
  }

  public update(dt: number, elapsed: number, px: number, pz: number, isOutdoor: boolean): void {
    if (this.disposed) return;
    this.root.visible = isOutdoor;

    if (this.payNSprayCooldown > 0) this.payNSprayCooldown = Math.max(0, this.payNSprayCooldown - dt);
    if (this.airdropCooldown > 0) {
      this.airdropCooldown = Math.max(0, this.airdropCooldown - dt);
      if (this.airdropCooldown <= 0 && this.airdropStatus === 'cooldown') {
        this.airdropStatus = 'idle';
      }
    }

    // Check Pay'n'Spray proximity + pulse signage
    let nearBay = false;
    if (isOutdoor) {
      for (const bay of PAY_N_SPRAY_BAYS) {
        if (Math.hypot(px - bay.x, pz - bay.z) < 5.5) {
          nearBay = true;
          break;
        }
      }
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.5);
      for (const m of this.sprayArchMats) {
        m.color.setHSL(0.52 + pulse * 0.05, 0.9, 0.55);
      }
    }
    this.nearPayNSpray = nearBay;

    // Update Burn DoT targets
    for (let i = this.burnTargets.length - 1; i >= 0; i--) {
      const b = this.burnTargets[i];
      if (b.npc.state === 'downed' || b.timeLeft <= 0) {
        this.burnTargets.splice(i, 1);
        continue;
      }
      b.timeLeft -= dt;
      b.tickAccum += dt;
      if (b.tickAccum >= 0.45) {
        b.tickAccum = 0;
        this.cb.onDamageNpcBurn(b.npc, 8);
        this.cb.onBurst(b.npc.x, this.getSurfaceHeight(b.npc.x, b.npc.z) + 1.0, b.npc.z, 3, 0xf97316, 2.2);
      }
    }

    // Update Airdrop Drone & Crate
    if (this.airdropStatus === 'inbound') {
      this.airdropTimer = Math.max(0, this.airdropTimer - dt);
      const t = 1 - this.airdropTimer / 3.6;
      const gy = this.getSurfaceHeight(this.airdropX, this.airdropZ);
      const crateY = THREE.MathUtils.lerp(gy + 34, gy + 0.05, t);
      this.crateGroup.position.set(this.airdropX, crateY, this.airdropZ);
      this.crateGroup.rotation.y = elapsed * 0.8;
      this.droneGroup.position.set(this.airdropX + Math.sin(elapsed * 1.8) * 0.4, crateY + 3.2, this.airdropZ);
      for (const r of this.droneRotors) r.rotation.y += dt * 36;
      this.flareMat.opacity = 0.38 + Math.sin(elapsed * 8) * 0.2;

      if (this.airdropTimer <= 0) {
        this.airdropStatus = 'landed';
        this.airdropTimer = 35; // 35s to collect before expiry
        this.chuteMesh.visible = false;
        this.crateGroup.position.set(this.airdropX, gy + 0.04, this.airdropZ);
        this.cb.onBurst(this.airdropX, gy + 0.6, this.airdropZ, 16, 0x22d3ee, 5.2);
        this.cb.onPopup('Airdrop Landed! Walk up to claim', 'cyan');
      }
    } else if (this.airdropStatus === 'landed') {
      // Fly drone upward out of view
      if (this.droneGroup.visible) {
        this.droneGroup.position.y += dt * 16;
        for (const r of this.droneRotors) r.rotation.y += dt * 36;
        if (this.droneGroup.position.y > 75) this.droneGroup.visible = false;
      }
      this.airdropTimer -= dt;
      this.flareMat.opacity = 0.3 + Math.sin(elapsed * 6) * 0.18;

      if (isOutdoor && Math.hypot(px - this.airdropX, pz - this.airdropZ) < 3.4) {
        this.claimAirdrop();
      } else if (this.airdropTimer <= 0) {
        this.airdropStatus = 'cooldown';
        this.airdropCooldown = 18;
        this.crateGroup.visible = false;
        this.flareBeacon.visible = false;
        this.droneGroup.visible = false;
      }
    }
  }

  private claimAirdrop(): void {
    const gy = this.getSurfaceHeight(this.airdropX, this.airdropZ);
    this.crateGroup.visible = false;
    this.flareBeacon.visible = false;
    this.droneGroup.visible = false;
    this.airdropStatus = 'cooldown';
    this.airdropCooldown = 25;

    if (this.airdropKind === 'supply') {
      this.incendiaryReserve += 50;
      this.apReserve += 40;
      this.cb.onRefillAllAmmo(4);
      this.cb.onAddArmor(40);
      this.cb.onPopup('+50 INC, +40 AP Ammo & +4 Mags!', 'gold');
    } else if (this.airdropKind === 'armor') {
      this.apReserve += 60;
      this.cb.onAddArmor(100);
      this.cb.onAddHealth(60);
      this.cb.onPopup('Heavy Armor +60 AP Rounds Equipped!', 'cyan');
    } else {
      this.cb.onSpawnGetawayCar(this.airdropX, this.airdropZ);
      this.cb.onPopup('Black-Market Supercar Delivered!', 'gold');
    }
    this.cb.onBurst(this.airdropX, gy + 0.8, this.airdropZ, 20, 0xfacc15, 6.2);
    this.cb.onPlaySfx('pickup');
  }

  public getHudState(px: number, pz: number) {
    return {
      ammoType: this.ammoType,
      ammoReserves: {
        incendiary: this.incendiaryReserve,
        ap: this.apReserve,
      },
      airdrop: {
        status: this.airdropStatus,
        kind: this.airdropKind,
        cooldownSec: Math.ceil(this.airdropCooldown),
        distM:
          this.airdropStatus === 'inbound' || this.airdropStatus === 'landed'
            ? Math.round(Math.hypot(px - this.airdropX, pz - this.airdropZ))
            : 0,
        timerSec: Math.ceil(this.airdropTimer),
      },
      plateText: this.plateText,
      plateStyle: this.plateStyle,
      nearPayNSpray: this.nearPayNSpray,
    };
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
