import * as THREE from 'three';
import { createNpcCharacter, createVehicleMesh, type CharacterRig, type VehicleRig } from './models';
import { VEHICLE_SPECS } from './data';
import type { ProceduralTextureSet } from './textures';
import type { VehicleKind } from './types';

export type StreetLeagueMode = 'drag' | 'drift';

export interface StreetLeagueHudState {
  active: boolean;
  mode: StreetLeagueMode;
  phase: 'countdown' | 'racing' | 'done';
  countdownSec: number;
  position: number;
  totalRacers: number;
  progressPct: number;
  driftScore: number;
  elapsedSec: number;
  bestDragSec: number;
  bestDriftScore: number;
  lastResult: string | null;
}

export interface ExpansionCallbacks {
  onTollPassed: (fee: number, isVip: boolean, gateLabel: string) => void;
  onCarWashProgress: (pct: number, finished: boolean) => void;
  onLeagueCountdownTick: (label: string, isGo: boolean) => void;
  onLeagueFinished: (
    mode: StreetLeagueMode,
    position: number,
    prize: number,
    metricValue: number,
    isNewBest: boolean,
  ) => void;
  onSwatDeployed: (count: number) => void;
  onRoadblockSlowMo: () => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onPlaySfx: (kind: 'beep' | 'go' | 'wash' | 'impact' | 'cash') => void;
}

interface TollPlazaUnit {
  label: string;
  x: number;
  z: number;
  rotY: number;
  armPivot: THREE.Group;
  armAngle: number;
  lightMat: THREE.MeshBasicMaterial;
  cooldown: number;
  openTimer: number;
}

interface LeagueRival {
  rig: VehicleRig;
  x: number;
  z: number;
  speed: number;
  maxSpeed: number;
  laneOffset: number;
  finished: boolean;
}

interface SwatRappelUnit {
  officer: CharacterRig;
  rope: THREE.Mesh;
  active: boolean;
  phase: 'rappel' | 'ground';
  x: number;
  y: number;
  z: number;
  startY: number;
  groundY: number;
  ropeAnchorX: number;
  ropeAnchorY: number;
  ropeAnchorZ: number;
  t: number;
  groundLife: number;
}

export interface ExpansionUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  speedKmh: number;
  isDriving: boolean;
  isDrifting: boolean;
  vipSirenOn: boolean;
  wantedStars: number;
  chopperActive: boolean;
  chopperX: number;
  chopperY: number;
  chopperZ: number;
  carWashActive: boolean;
}

function makeSignTex(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 58);
    ctx.fillStyle = accent;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 98);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class BharatGameplayExpansionPack {
  public readonly group = new THREE.Group();
  private readonly textures: ProceduralTextureSet;
  private readonly cb: ExpansionCallbacks;
  private readonly ownedTextures: THREE.Texture[] = [];

  // 1. Expressway FASTag Toll Plazas
  private readonly tolls: TollPlazaUnit[] = [];

  // 2. Drive-Thru Foam Wash Curtain & Extra Arch FX (augments Pay 'n' Spray @ 50, 38)
  private readonly foamPoints: THREE.Points;
  private readonly foamGeo: THREE.BufferGeometry;
  private readonly foamBase = new Float32Array(96 * 3);
  private readonly washSprayBarMat: THREE.MeshBasicMaterial;
  private washProgress = 0;

  // 3. Midnight Street Drag & Drift Racing League
  private readonly leagueGantry = new THREE.Group();
  private readonly treeLights: THREE.MeshBasicMaterial[] = [];
  private readonly leagueRivals: LeagueRival[] = [];
  private leagueActive = false;
  private leagueMode: StreetLeagueMode = 'drag';
  private leaguePhase: 'countdown' | 'racing' | 'done' = 'done';
  private leagueCountdown = 0;
  private leagueLastBeep = -1;
  private leagueElapsed = 0;
  private leagueDriftScore = 0;
  private leagueStartZ = -76;
  private leagueStartX = -72;
  private leagueFinishX = 72;
  private leagueBestDragSec = 0;
  private leagueBestDrift = 0;
  private leagueLastResult: string | null = null;
  private leagueFinishBannerTimer = 0;

  // 4. 5-Star SWAT Chopper Rappel Team
  private readonly swatUnits: SwatRappelUnit[] = [];
  private swatCooldown = 8;

  // 5. Roadblock Smash Slow-Mo Chase Cam Punch
  private slowMoTimer = 0;

  constructor(cb: ExpansionCallbacks, textures: ProceduralTextureSet) {
    this.cb = cb;
    this.textures = textures;
    this.group.name = 'BharatGameplayExpansionPack';

    // Build 2 working Expressway FASTag Toll Plazas on wide clear avenues
    this.buildTollPlaza('NH-48 FASTag Plaza', -18, 38, Math.PI / 2);
    this.buildTollPlaza('Sea Link Express Toll', 38, -38, 0);

    // Build Foam Car Wash overhead spray bar & soapy mist curtain around existing bay (50, 38)
    const washArchGroup = new THREE.Group();
    washArchGroup.position.set(50, 0, 38);
    washArchGroup.rotation.y = Math.PI / 2;
    this.washSprayBarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
    });
    const sprayBar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 0.35), this.washSprayBarMat);
    sprayBar.position.set(0, 4.35, 0);
    washArchGroup.add(sprayBar);

    const foamPositions = new Float32Array(96 * 3);
    for (let i = 0; i < 96; i++) {
      const fx = (Math.random() - 0.5) * 7.8;
      const fy = 0.2 + Math.random() * 4.0;
      const fz = (Math.random() - 0.5) * 1.4;
      this.foamBase[i * 3] = fx;
      this.foamBase[i * 3 + 1] = fy;
      this.foamBase[i * 3 + 2] = fz;
      foamPositions[i * 3] = fx;
      foamPositions[i * 3 + 1] = fy;
      foamPositions[i * 3 + 2] = fz;
    }
    this.foamGeo = new THREE.BufferGeometry();
    this.foamGeo.setAttribute('position', new THREE.BufferAttribute(foamPositions, 3));
    this.foamPoints = new THREE.Points(
      this.foamGeo,
      new THREE.PointsMaterial({
        color: 0xf8fafc,
        size: 0.55,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    this.foamPoints.visible = false;
    washArchGroup.add(this.foamPoints);
    this.group.add(washArchGroup);

    // Build Midnight Street Drag/Drift Racing League start gantry + light tree @ (-72, -76)
    this.buildLeagueGantry(-72, -76);
    this.buildLeagueRivals();

    // Build 2 pooled SWAT Rappel Officers & Rope Lines
    this.buildSwatUnits();
  }

  private buildTollPlaza(label: string, x: number, z: number, rotY: number): void {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const boothMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });

    // Overhead canopy gantry spanning road width
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.72, 2.8), steelMat);
    canopy.position.set(0, 5.2, 0);
    canopy.castShadow = true;
    g.add(canopy);

    const signTex = makeSignTex('FASTag EXPRESS', 'AUTO BOOM · $50', '#22d3ee');
    this.ownedTextures.push(signTex);
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(7.55, 1.65, 2.98),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.8 }),
    );
    signBox.position.set(0, 5.95, 0);
    signBox.castShadow = true;
    const signTrimTop = new THREE.Mesh(
      new THREE.BoxGeometry(7.72, 0.12, 3.12),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    signTrimTop.position.set(0, 6.82, 0);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signF = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.45, 0.06), signMat);
    signF.position.set(0, 5.95, 1.51);
    const signB = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.45, 0.06), signMat);
    signB.position.set(0, 5.95, -1.51);
    signB.rotation.y = Math.PI;
    g.add(signBox, signTrimTop, signF, signB);

    // Side booth & concrete island
    for (const sx of [-5.1, 5.1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.65), steelMat);
      col.position.set(sx, 2.6, 0);
      g.add(col);
    }
    const booth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 2.2), boothMat);
    booth.position.set(-4.3, 1.3, 0);
    booth.castShadow = true;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.95, 1.45), glassMat);
    win.position.set(-4.3, 1.75, 0);
    g.add(booth, win);

    // Pass signal LED light
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const lightBulb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.35, 0.25), lightMat);
    lightBulb.position.set(-4.3, 4.65, 1.35);
    g.add(lightBulb);

    // Animated hinged boom barrier arm
    const armPivot = new THREE.Group();
    armPivot.position.set(-3.45, 1.08, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.14), yellowMat);
    arm.position.x = 3.4;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    for (let i = 0; i < 4; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.16), redMat);
      stripe.position.x = 1.1 + i * 1.65;
      armPivot.add(stripe);
    }
    armPivot.add(arm);
    g.add(armPivot);

    this.group.add(g);
    this.tolls.push({
      label,
      x,
      z,
      rotY,
      armPivot,
      armAngle: 0,
      lightMat,
      cooldown: 0,
      openTimer: 0,
    });
  }

  private buildLeagueGantry(x: number, z: number): void {
    this.leagueGantry.position.set(x, 0, z);
    this.leagueGantry.rotation.y = Math.PI / 2;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
    for (const sx of [-5.8, 5.8]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 0.55), frameMat);
      p.position.set(sx, 3.1, 0);
      this.leagueGantry.add(p);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.9, 0.75), frameMat);
    cross.position.set(0, 5.9, 0);
    this.leagueGantry.add(cross);

    const signTex = makeSignTex('MIDNIGHT LEAGUE', 'DRAG & DRIFT · 3-2-1 GO', '#f43f5e');
    this.ownedTextures.push(signTex);
    const leagueBox = new THREE.Mesh(
      new THREE.BoxGeometry(8.55, 1.82, 0.86),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.34, metalness: 0.82 }),
    );
    leagueBox.position.set(0, 7.0, 0);
    leagueBox.castShadow = true;
    const leagueNeonTop = new THREE.Mesh(
      new THREE.BoxGeometry(8.7, 0.12, 0.96),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e }),
    );
    leagueNeonTop.position.set(0, 7.95, 0);
    const lSignMat = new THREE.MeshBasicMaterial({ map: signTex });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.6, 0.06), lSignMat);
    sign.position.set(0, 7.0, 0.45);
    const signBack = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.6, 0.06), lSignMat);
    signBack.position.set(0, 7.0, -0.45);
    signBack.rotation.y = Math.PI;
    this.leagueGantry.add(leagueBox, leagueNeonTop, sign, signBack);

    // 3-Stage Christmas Tree Countdown Lights (Red, Amber, Green)
    const colors = [0xef4444, 0xfacc15, 0x10b981];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat);
      bulb.position.set((i - 1) * 1.15, 5.9, 0.5);
      this.leagueGantry.add(bulb);
      this.treeLights.push(mat);
      // subtle housing ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.05, 6, 16),
        new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.55 }),
      );
      ring.position.set((i - 1) * 1.15, 5.9, 0.48);
      this.leagueGantry.add(ring);
    }

    this.group.add(this.leagueGantry);
  }

  private buildLeagueRivals(): void {
    const specs: Array<{ kind: VehicleKind; color: number; lane: number; maxSpeed: number }> = [
      { kind: 'pegassi', color: 0xf43f5e, lane: -3.2, maxSpeed: 36 },
      { kind: 'thar_4x4', color: 0x22d3ee, lane: 3.2, maxSpeed: 32 },
      { kind: 'convertible', color: 0xfacc15, lane: -0.2, maxSpeed: 34 },
    ];
    for (const s of specs) {
      const baseSpec = VEHICLE_SPECS[s.kind] ?? VEHICLE_SPECS.pegassi;
      const spec = { ...baseSpec, primaryColor: s.color };
      const rig = createVehicleMesh(spec, this.textures, false);
      rig.group.visible = false;
      this.group.add(rig.group);
      this.leagueRivals.push({
        rig,
        x: this.leagueStartX,
        z: this.leagueStartZ + s.lane,
        speed: 0,
        maxSpeed: s.maxSpeed,
        laneOffset: s.lane,
        finished: false,
      });
    }
  }

  private buildSwatUnits(): void {
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    for (let i = 0; i < 2; i++) {
      const officer = createNpcCharacter(0x0f172a, 0x090d16, 0xd19c73, false, this.textures, 'smg', 'police');
      officer.group.visible = false;
      this.group.add(officer.group);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), ropeMat);
      rope.visible = false;
      this.group.add(rope);
      this.swatUnits.push({
        officer,
        rope,
        active: false,
        phase: 'rappel',
        x: 0,
        y: 0,
        z: 0,
        startY: 22,
        groundY: 0,
        ropeAnchorX: 0,
        ropeAnchorY: 22,
        ropeAnchorZ: 0,
        t: 0,
        groundLife: 0,
      });
    }
  }

  public startStreetLeague(mode: StreetLeagueMode): { spawnX: number; spawnZ: number; heading: number } {
    this.leagueActive = true;
    this.leagueMode = mode;
    this.leaguePhase = 'countdown';
    this.leagueCountdown = 3.2;
    this.leagueLastBeep = 4;
    this.leagueElapsed = 0;
    this.leagueDriftScore = 0;
    this.leagueLastResult = null;
    this.leagueFinishBannerTimer = 0;

    for (let i = 0; i < this.treeLights.length; i++) this.treeLights[i].color.setHex(0x1e293b);

    this.leagueRivals.forEach((r, idx) => {
      r.x = this.leagueStartX - (idx === 2 ? 3.8 : 0);
      r.z = this.leagueStartZ + r.laneOffset;
      r.speed = 0;
      r.finished = false;
      r.rig.group.position.set(r.x, 0.05, r.z);
      r.rig.group.rotation.y = Math.PI / 2;
      r.rig.group.visible = true;
    });

    return {
      spawnX: this.leagueStartX - 3.5,
      spawnZ: this.leagueStartZ + 1.6,
      heading: Math.PI / 2,
    };
  }

  public cancelStreetLeague(): void {
    this.leagueActive = false;
    this.leaguePhase = 'done';
    for (const r of this.leagueRivals) r.rig.group.visible = false;
    for (const l of this.treeLights) l.color.setHex(0x1e293b);
  }

  public triggerRoadblockImpact(x: number, z: number, speedKmh: number): boolean {
    if (speedKmh < 42 || this.slowMoTimer > 0) return false;
    this.slowMoTimer = 0.52;
    this.cb.onBurst(x, 1.4, z, 22, 0xfacc15, 7.2);
    this.cb.onBurst(x, 1.2, z, 14, 0xef4444, 6.0);
    this.cb.onPlaySfx('impact');
    this.cb.onRoadblockSlowMo();
    return true;
  }

  public getTimeScale(): number {
    if (this.slowMoTimer <= 0) return 1.0;
    return this.slowMoTimer > 0.16 ? 0.42 : THREE.MathUtils.lerp(0.42, 1.0, (0.16 - this.slowMoTimer) / 0.16);
  }

  public getLeagueHud(): StreetLeagueHudState {
    const progress = this.leagueActive
      ? this.leagueMode === 'drag'
        ? THREE.MathUtils.clamp((this.leagueRivals[0] ? 1 : 0) * ((this.leagueElapsed / 6.0) * 100), 0, 100)
        : THREE.MathUtils.clamp((this.leagueElapsed / 32) * 100, 0, 100)
      : 0;
    return {
      active: this.leagueActive,
      mode: this.leagueMode,
      phase: this.leaguePhase,
      countdownSec: Math.max(0, Math.ceil(this.leagueCountdown)),
      position: 1,
      totalRacers: 4,
      progressPct: Math.round(progress),
      driftScore: Math.round(this.leagueDriftScore),
      elapsedSec: Number(this.leagueElapsed.toFixed(1)),
      bestDragSec: this.leagueBestDragSec,
      bestDriftScore: Math.round(this.leagueBestDrift),
      lastResult: this.leagueLastResult,
    };
  }

  public syncBestRecords(dragSec: number, driftBest: number): void {
    if (dragSec > 0 && (this.leagueBestDragSec <= 0 || dragSec < this.leagueBestDragSec)) {
      this.leagueBestDragSec = Number(dragSec.toFixed(1));
    }
    if (driftBest > this.leagueBestDrift) this.leagueBestDrift = Math.round(driftBest);
  }

  public update(input: ExpansionUpdateInput): void {
    const { dt, elapsed, isMainOutdoor } = input;
    this.group.visible = isMainOutdoor;

    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    }

    if (!isMainOutdoor) return;

    // 1. Update FASTag Toll Plazas (boom barrier lift + green pass light + beep)
    for (const toll of this.tolls) {
      if (toll.cooldown > 0) toll.cooldown = Math.max(0, toll.cooldown - dt);
      if (toll.openTimer > 0) toll.openTimer = Math.max(0, toll.openTimer - dt);

      const d = Math.hypot(input.playerX - toll.x, input.playerZ - toll.z);
      if (d < 10.5 && input.isDriving) {
        if (toll.openTimer <= 0 && toll.cooldown <= 0) {
          const fee = input.vipSirenOn ? 0 : 50;
          toll.cooldown = 7.0;
          this.cb.onTollPassed(fee, input.vipSirenOn, toll.label);
          this.cb.onPlaySfx('beep');
        }
        toll.openTimer = 2.8;
      }

      const targetAngle = toll.openTimer > 0 ? Math.PI * 0.44 : 0;
      toll.armAngle = THREE.MathUtils.lerp(toll.armAngle, targetAngle, 1 - Math.exp(-7 * dt));
      toll.armPivot.rotation.z = toll.armAngle;
      toll.lightMat.color.setHex(toll.openTimer > 0 ? 0x10b981 : 0xf43f5e);
    }

    // 2. Drive-Thru Foam Car Wash Curtain FX (overlays Pay 'n' Spray @ 50, 38)
    if (input.carWashActive) {
      this.foamPoints.visible = true;
      this.washSprayBarMat.color.setHex(Math.sin(elapsed * 14) > 0 ? 0x38bdf8 : 0xf8fafc);
      this.washSprayBarMat.opacity = 0.85;
      this.washProgress = Math.min(100, this.washProgress + dt * 32);
      const pos = this.foamGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < 96; i++) {
        const bx = this.foamBase[i * 3];
        const by = this.foamBase[i * 3 + 1];
        const bz = this.foamBase[i * 3 + 2];
        const fallY = ((by - elapsed * 4.2) % 4.0 + 4.0) % 4.0 + 0.15;
        pos.setXYZ(i, bx + Math.sin(elapsed * 3 + i) * 0.15, fallY, bz);
      }
      pos.needsUpdate = true;
      this.cb.onCarWashProgress(Math.round(this.washProgress), false);
    } else if (this.foamPoints.visible) {
      this.foamPoints.visible = false;
      this.washSprayBarMat.opacity = 0.25;
      if (this.washProgress > 25) {
        this.cb.onCarWashProgress(100, true);
      }
      this.washProgress = 0;
    }

    // 3. Midnight Street Drag & Drift Racing League
    if (this.leagueActive) {
      if (this.leaguePhase === 'countdown') {
        this.leagueCountdown -= dt;
        const sec = Math.ceil(this.leagueCountdown);
        if (sec < this.leagueLastBeep && sec >= 0) {
          this.leagueLastBeep = sec;
          if (sec === 3) {
            this.treeLights[0]?.color.setHex(0xef4444);
            this.cb.onLeagueCountdownTick('3', false);
            this.cb.onPlaySfx('beep');
          } else if (sec === 2) {
            this.treeLights[1]?.color.setHex(0xfacc15);
            this.cb.onLeagueCountdownTick('2', false);
            this.cb.onPlaySfx('beep');
          } else if (sec === 1) {
            this.treeLights[1]?.color.setHex(0xfbbf24);
            this.cb.onLeagueCountdownTick('1', false);
            this.cb.onPlaySfx('beep');
          } else {
            this.treeLights[0]?.color.setHex(0x10b981);
            this.treeLights[1]?.color.setHex(0x10b981);
            this.treeLights[2]?.color.setHex(0x10b981);
            this.cb.onLeagueCountdownTick('GO!', true);
            this.cb.onPlaySfx('go');
          }
        }
        if (this.leagueCountdown <= 0) {
          this.leaguePhase = 'racing';
        }
      } else if (this.leaguePhase === 'racing') {
        this.leagueElapsed += dt;
        if (this.leagueMode === 'drift' && input.isDrifting && input.speedKmh > 18) {
          this.leagueDriftScore += input.speedKmh * dt * 3.8;
        }
        // Advance AI rival racers
        let rivalsFinished = 0;
        for (const r of this.leagueRivals) {
          if (r.x < this.leagueFinishX) {
            const accel = r.speed < r.maxSpeed ? 11.5 : 0;
            r.speed = Math.min(r.maxSpeed, r.speed + accel * dt);
            r.x += r.speed * dt;
            r.rig.group.position.set(r.x, 0.05, r.z);
            r.rig.group.rotation.y = Math.PI / 2;
          } else {
            r.finished = true;
            rivalsFinished++;
          }
        }

        const dragDone = this.leagueMode === 'drag' && input.playerX >= this.leagueFinishX;
        const driftDone = this.leagueMode === 'drift' && this.leagueElapsed >= 32;
        if (dragDone || driftDone || this.leagueElapsed > 45) {
          this.leaguePhase = 'done';
          const pos = this.leagueMode === 'drag' ? 1 + rivalsFinished : this.leagueDriftScore >= 1800 ? 1 : 2;
          const prize = pos === 1 ? 6500 : pos === 2 ? 3200 : 1200;
          let isBest = false;
          let metric = 0;
          if (this.leagueMode === 'drag') {
            metric = Number(this.leagueElapsed.toFixed(2));
            if (this.leagueBestDragSec <= 0 || metric < this.leagueBestDragSec) {
              this.leagueBestDragSec = metric;
              isBest = true;
            }
            this.leagueLastResult = `P${pos} Drag · ${metric}s`;
          } else {
            metric = Math.round(this.leagueDriftScore);
            if (metric > this.leagueBestDrift) {
              this.leagueBestDrift = metric;
              isBest = true;
            }
            this.leagueLastResult = `P${pos} Drift · ${metric} pts`;
          }
          this.leagueFinishBannerTimer = 4.5;
          this.cb.onLeagueFinished(this.leagueMode, pos, prize, metric, isBest);
          this.cb.onPlaySfx('cash');
          for (const r of this.leagueRivals) r.rig.group.visible = false;
        }
      } else {
        this.leagueFinishBannerTimer -= dt;
        if (this.leagueFinishBannerTimer <= 0) {
          this.leagueActive = false;
          for (const l of this.treeLights) l.color.setHex(0x1e293b);
        }
      }
    }

    // 4. 5-Star SWAT Helicopter Rappel Deployment
    if (this.swatCooldown > 0) this.swatCooldown = Math.max(0, this.swatCooldown - dt);
    if (input.wantedStars >= 5 && input.chopperActive && this.swatCooldown <= 0) {
      let spawned = 0;
      for (let i = 0; i < this.swatUnits.length; i++) {
        const u = this.swatUnits[i];
        if (!u.active) {
          u.active = true;
          u.phase = 'rappel';
          u.t = 0;
          u.groundLife = 16;
          u.ropeAnchorX = input.chopperX + (i === 0 ? -1.4 : 1.4);
          u.ropeAnchorY = input.chopperY - 0.8;
          u.ropeAnchorZ = input.chopperZ;
          u.x = u.ropeAnchorX;
          u.z = u.ropeAnchorZ;
          u.startY = u.ropeAnchorY;
          u.y = u.startY;
          u.groundY = 0;
          u.officer.group.visible = true;
          u.rope.visible = true;
          spawned++;
        }
      }
      if (spawned > 0) {
        this.swatCooldown = 26;
        this.cb.onSwatDeployed(spawned);
      }
    }

    for (const u of this.swatUnits) {
      if (!u.active) continue;
      if (u.phase === 'rappel') {
        u.t += dt * 0.42;
        u.ropeAnchorX = input.chopperX;
        u.ropeAnchorY = input.chopperY - 0.8;
        u.ropeAnchorZ = input.chopperZ;
        u.y = THREE.MathUtils.lerp(u.startY, u.groundY, Math.min(1, u.t));
        u.officer.group.position.set(u.x, u.y, u.z);
        u.officer.group.rotation.y = Math.atan2(input.playerX - u.x, input.playerZ - u.z);
        // Stretch tactical rope between chopper & rappelling officer
        const ropeLen = Math.max(0.5, u.ropeAnchorY - u.y);
        u.rope.scale.set(1, ropeLen, 1);
        u.rope.position.set((u.x + u.ropeAnchorX) * 0.5, (u.y + u.ropeAnchorY) * 0.5 + 0.9, (u.z + u.ropeAnchorZ) * 0.5);
        if (u.t >= 1) {
          u.phase = 'ground';
          u.rope.visible = false;
          this.cb.onBurst(u.x, 0.3, u.z, 8, 0xe2e8f0, 3.0);
        }
      } else {
        u.groundLife -= dt;
        const dx = input.playerX - u.x;
        const dz = input.playerZ - u.z;
        const d = Math.hypot(dx, dz) || 1;
        if (d > 6.5) {
          u.x += (dx / d) * dt * 4.4;
          u.z += (dz / d) * dt * 4.4;
        }
        u.officer.group.position.set(u.x, u.groundY, u.z);
        u.officer.group.rotation.y = Math.atan2(dx, dz);
        // Animate stride legs slightly
        const walk = Math.sin(elapsed * 9.5);
        u.officer.leftThigh.rotation.x = walk * 0.45;
        u.officer.rightThigh.rotation.x = -walk * 0.45;
        if (u.groundLife <= 0 || input.wantedStars < 3) {
          u.active = false;
          u.officer.group.visible = false;
          u.rope.visible = false;
        }
      }
    }
  }

  public dispose(): void {
    this.ownedTextures.forEach((t) => t.dispose());
    this.ownedTextures.length = 0;
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
    this.group.parent?.remove(this.group);
  }
}
