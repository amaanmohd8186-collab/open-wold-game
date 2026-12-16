import * as THREE from 'three';

export type CricketDeliveryKind = 'Fast Pace' | 'Yorker' | 'Bouncer' | 'Off-Spin';
export type CricketShotKind = 'loft' | 'drive' | 'defend';
export type CricketMatchPhase = 'ready' | 'bowler_runup' | 'ball_flight' | 'shot_live' | 'ball_result';

export interface CricketHudState {
  phase: CricketMatchPhase;
  ballsLeft: number;
  totalBalls: number;
  wicketsLeft: number;
  maxWickets: number;
  runs: number;
  targetRuns: number;
  prize: number;
  deliveryType: string;
  timingMeterPct: number;
  shotAim: number;
  lastBallText: string;
  canSwing: boolean;
}

export interface CricketMatchCallbacks {
  onBatHit: (power: number, runs: number, isBoundary: boolean) => void;
  onStumpsHit: () => void;
  onWicketCatch: () => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'sunset' | 'neon' | 'alert') => void;
  onMatchEnd: (won: boolean, runs: number, targetRuns: number, prize: number) => void;
}

interface FielderActor {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  runCycle: number;
}

interface StumpActor {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinZ: number;
  knocked: boolean;
}

const MAIDAN_CENTER_X = -105;
const MAIDAN_CENTER_Z = 8;
const BOWL_CREASE_X = -110.2;
const BOWL_RUNUP_START_X = -115.6;
const BAT_CREASE_X = -100.6;
const STUMP_X = -99.8;
const BOUNDARY_RADIUS = 20.5;

function buildFielderVisual(shirtColor: number, trouserColor: number): {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
} {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb87d56, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const trouserMat = new THREE.MeshStandardMaterial({ color: trouserColor, roughness: 0.75 });
  const capMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.55 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), shirtMat);
  torso.position.y = 1.06;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), skinMat);
  head.position.y = 1.5;
  head.castShadow = true;

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 10), capMat);
  cap.position.y = 1.61;

  const legGeo = new THREE.BoxGeometry(0.15, 0.68, 0.16);
  const leftLeg = new THREE.Mesh(legGeo, trouserMat);
  leftLeg.position.set(-0.11, 0.42, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, trouserMat);
  rightLeg.position.set(0.11, 0.42, 0);
  rightLeg.castShadow = true;

  const armGeo = new THREE.BoxGeometry(0.12, 0.5, 0.12);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.28, 1.05, 0);
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.28, 1.05, 0);

  group.add(torso, head, cap, leftLeg, rightLeg, leftArm, rightArm);
  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export class RealCricketMatchController {
  public active = false;
  public phase: CricketMatchPhase = 'ready';

  public ballsLeft = 12;
  public totalBalls = 12;
  public wicketsLeft = 3;
  public maxWickets = 3;
  public runs = 0;
  public targetRuns = 24;
  public prize = 2500;
  public shotAim = 0; // -1 leg side .. +1 off side
  public lastBallText = 'Ready at the Crease! Use A/D to Aim, Space=Sixer, J=Drive, Shift=Defend';
  public deliveryType: CricketDeliveryKind = 'Fast Pace';

  // Live Bat Swing animation timer used by Engine to swing protagonist arm + bat
  public batSwingTimer = 0;
  public batSwingType: CricketShotKind = 'drive';

  // Camera follow hint
  public ballWorldX = BOWL_CREASE_X;
  public ballWorldY = 0.07;
  public ballWorldZ = MAIDAN_CENTER_Z;

  private readonly root = new THREE.Group();
  private readonly ballMesh: THREE.Group;
  private readonly ballShadow: THREE.Mesh;
  private readonly bowler: FielderActor;
  private readonly fielders: FielderActor[] = [];
  private readonly stumps: StumpActor[] = [];
  private readonly bails: StumpActor[] = [];

  private phaseTimer = 0;
  private ballVx = 0;
  private ballVy = 0;
  private ballVz = 0;
  private ballSpinZ = 0;
  private ballBounced = false;
  private ballHitBatted = false;
  private shotBounceCount = 0;
  private ballReleaseX = BOWL_CREASE_X;
  private shotSwingQueued: CricketShotKind | null = null;
  private shotResultRecorded = false;
  private deliveryTargetX = -103.5;
  private deliveryTargetZ = MAIDAN_CENTER_Z;
  private deliverySpeed = 17.5;

  private readonly callbacks: CricketMatchCallbacks;

  constructor(scene: THREE.Scene, callbacks: CricketMatchCallbacks) {
    this.callbacks = callbacks;

    // 20.5m Boundary Chalk Ring + Orange Cones around the Maidan
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.72 });
    const rope = new THREE.Mesh(new THREE.TorusGeometry(BOUNDARY_RADIUS, 0.08, 6, 48), ringMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.set(MAIDAN_CENTER_X, 0.06, MAIDAN_CENTER_Z);
    this.root.add(rope);

    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const coneGeo = new THREE.ConeGeometry(0.18, 0.44, 8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(
        MAIDAN_CENTER_X + Math.cos(a) * BOUNDARY_RADIUS,
        0.24,
        MAIDAN_CENTER_Z + Math.sin(a) * BOUNDARY_RADIUS,
      );
      this.root.add(cone);
    }

    // 3 Breakable Wooden Stumps + 2 Bails at Batting Crease (-99.8, 8)
    const stumpMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 });
    const stumpGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.78, 8);
    const bailGeo = new THREE.BoxGeometry(0.032, 0.032, 0.14);

    for (const sz of [-0.14, 0, 0.14]) {
      const m = new THREE.Mesh(stumpGeo, stumpMat);
      m.position.set(STUMP_X, 0.41, MAIDAN_CENTER_Z + sz);
      m.castShadow = true;
      this.root.add(m);
      this.stumps.push({
        mesh: m,
        baseX: STUMP_X,
        baseY: 0.41,
        baseZ: MAIDAN_CENTER_Z + sz,
        vx: 0,
        vy: 0,
        vz: 0,
        spinX: 0,
        spinZ: 0,
        knocked: false,
      });
    }
    for (const bz of [-0.07, 0.07]) {
      const b = new THREE.Mesh(bailGeo, stumpMat);
      b.position.set(STUMP_X, 0.82, MAIDAN_CENTER_Z + bz);
      this.root.add(b);
      this.bails.push({
        mesh: b,
        baseX: STUMP_X,
        baseY: 0.82,
        baseZ: MAIDAN_CENTER_Z + bz,
        vx: 0,
        vy: 0,
        vz: 0,
        spinX: 0,
        spinZ: 0,
        knocked: false,
      });
    }

    // 3D Red Leather Cricket Ball + White Seam + Ground Shadow
    this.ballMesh = new THREE.Group();
    const leather = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.28, metalness: 0.12 }),
    );
    leather.castShadow = true;
    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.01, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    this.ballMesh.add(leather, seam);
    this.ballMesh.visible = false;
    this.root.add(this.ballMesh);

    this.ballShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 10),
      new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.45 }),
    );
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.ballShadow.visible = false;
    this.root.add(this.ballShadow);

    // Bowler + 4 Animated Fielders (Blue India Cricket Kits)
    const bowlerVis = buildFielderVisual(0x2563eb, 0xf8fafc);
    bowlerVis.group.position.set(BOWL_RUNUP_START_X, 0.02, MAIDAN_CENTER_Z);
    bowlerVis.group.rotation.y = Math.PI / 2;
    bowlerVis.group.visible = false;
    this.root.add(bowlerVis.group);
    this.bowler = {
      ...bowlerVis,
      homeX: BOWL_RUNUP_START_X,
      homeZ: MAIDAN_CENTER_Z,
      x: BOWL_RUNUP_START_X,
      z: MAIDAN_CENTER_Z,
      runCycle: 0,
    };

    const fielderSpots: Array<[number, number]> = [
      [MAIDAN_CENTER_X - 8, MAIDAN_CENTER_Z - 11.5], // Deep Cover / Point
      [MAIDAN_CENTER_X - 9, MAIDAN_CENTER_Z + 11.5], // Mid-Wicket / Square Leg
      [MAIDAN_CENTER_X - 15.5, MAIDAN_CENTER_Z - 6.5], // Long-Off
      [MAIDAN_CENTER_X - 15.5, MAIDAN_CENTER_Z + 6.5], // Long-On
    ];
    for (const [fx, fz] of fielderSpots) {
      const fVis = buildFielderVisual(0x1d4ed8, 0xe2e8f0);
      fVis.group.position.set(fx, 0.02, fz);
      fVis.group.rotation.y = Math.atan2(BAT_CREASE_X - fx, MAIDAN_CENTER_Z - fz);
      fVis.group.visible = false;
      this.root.add(fVis.group);
      this.fielders.push({
        ...fVis,
        homeX: fx,
        homeZ: fz,
        x: fx,
        z: fz,
        runCycle: 0,
      });
    }

    scene.add(this.root);
  }

  public startMatch(): void {
    this.active = true;
    this.ballsLeft = 12;
    this.totalBalls = 12;
    this.wicketsLeft = 3;
    this.maxWickets = 3;
    this.runs = 0;
    this.targetRuns = 24;
    this.prize = 2500;
    this.shotAim = 0;
    this.batSwingTimer = 0;
    this.lastBallText = 'Match Started! 2 Overs (12 Balls) · Chase 24 Runs!';
    this.resetStumpsAndBails();
    this.bowler.group.visible = true;
    for (const f of this.fielders) {
      f.x = f.homeX;
      f.z = f.homeZ;
      f.group.position.set(f.x, 0.02, f.z);
      f.group.rotation.y = Math.atan2(BAT_CREASE_X - f.x, MAIDAN_CENTER_Z - f.z);
      f.group.visible = true;
    }
    this.beginNextDelivery(1.0);
  }

  public stopMatch(): void {
    this.active = false;
    this.ballMesh.visible = false;
    this.ballShadow.visible = false;
    this.bowler.group.visible = false;
    for (const f of this.fielders) f.group.visible = false;
    this.resetStumpsAndBails();
  }

  public adjustAim(delta: number): void {
    if (!this.active) return;
    this.shotAim = THREE.MathUtils.clamp(this.shotAim + delta, -1, 1);
  }

  public setAim(value: number): void {
    if (!this.active) return;
    this.shotAim = THREE.MathUtils.clamp(value, -1, 1);
  }

  public swingShot(kind: CricketShotKind): void {
    if (!this.active) return;
    if (this.phase !== 'ball_flight' && this.phase !== 'bowler_runup') return;
    if (this.ballHitBatted || this.batSwingTimer > 0.14) return;
    this.batSwingType = kind;
    this.batSwingTimer = 0.34;
    this.shotSwingQueued = kind;

    if (this.phase === 'ball_flight') {
      this.tryBatContact(kind);
    }
  }

  public getHudState(): CricketHudState | null {
    if (!this.active) return null;
    // Timing meter fills smoothly as ball travels from bowler crease (-110.2) to bat crease (-100.6)
    let timingMeterPct = 0;
    if (this.phase === 'ball_flight' && !this.ballHitBatted) {
      const span = BAT_CREASE_X - BOWL_CREASE_X; // 9.6m
      const progress = THREE.MathUtils.clamp((this.ballWorldX - BOWL_CREASE_X) / span, 0, 1.15);
      timingMeterPct = Math.round(progress * 88);
    }
    return {
      phase: this.phase,
      ballsLeft: this.ballsLeft,
      totalBalls: this.totalBalls,
      wicketsLeft: this.wicketsLeft,
      maxWickets: this.maxWickets,
      runs: this.runs,
      targetRuns: this.targetRuns,
      prize: this.prize,
      deliveryType: this.deliveryType,
      timingMeterPct: THREE.MathUtils.clamp(timingMeterPct, 0, 100),
      shotAim: this.shotAim,
      lastBallText: this.lastBallText,
      canSwing: this.phase === 'ball_flight' && !this.ballHitBatted,
    };
  }

  private resetStumpsAndBails(): void {
    for (const s of this.stumps) {
      s.knocked = false;
      s.vx = s.vy = s.vz = 0;
      s.mesh.position.set(s.baseX, s.baseY, s.baseZ);
      s.mesh.rotation.set(0, 0, 0);
    }
    for (const b of this.bails) {
      b.knocked = false;
      b.vx = b.vy = b.vz = 0;
      b.mesh.position.set(b.baseX, b.baseY, b.baseZ);
      b.mesh.rotation.set(0, 0, 0);
    }
  }

  private beginNextDelivery(delay: number): void {
    this.phase = 'ready';
    this.phaseTimer = delay;
    this.ballHitBatted = false;
    this.ballBounced = false;
    this.shotBounceCount = 0;
    this.shotSwingQueued = null;
    this.shotResultRecorded = false;
    this.ballMesh.visible = false;
    this.ballShadow.visible = false;

    const kinds: CricketDeliveryKind[] = ['Fast Pace', 'Yorker', 'Bouncer', 'Off-Spin'];
    this.deliveryType = kinds[Math.floor(Math.random() * kinds.length)];

    this.bowler.x = BOWL_RUNUP_START_X;
    this.bowler.z = MAIDAN_CENTER_Z + (Math.random() - 0.5) * 0.5;
    this.bowler.group.position.set(this.bowler.x, 0.02, this.bowler.z);
    this.bowler.leftArm.rotation.x = 0;
    this.bowler.rightArm.rotation.x = 0;
  }

  private releaseBall(): void {
    this.phase = 'ball_flight';
    this.ballReleaseX = BOWL_CREASE_X;
    this.ballWorldX = BOWL_CREASE_X;
    this.ballWorldY = 1.92;
    this.ballWorldZ = this.bowler.z;
    this.ballBounced = false;
    this.ballHitBatted = false;
    this.shotBounceCount = 0;
    this.shotResultRecorded = false;

    if (this.deliveryType === 'Yorker') {
      this.deliverySpeed = 18.2;
      this.deliveryTargetX = BAT_CREASE_X - 0.5;
      this.deliveryTargetZ = MAIDAN_CENTER_Z + (Math.random() - 0.5) * 0.24;
      this.ballSpinZ = 0;
    } else if (this.deliveryType === 'Bouncer') {
      this.deliverySpeed = 17.4;
      this.deliveryTargetX = -105.4;
      this.deliveryTargetZ = MAIDAN_CENTER_Z + (Math.random() - 0.5) * 0.34;
      this.ballSpinZ = 0;
    } else if (this.deliveryType === 'Off-Spin') {
      this.deliverySpeed = 13.4;
      this.deliveryTargetX = -103.2;
      this.deliveryTargetZ = MAIDAN_CENTER_Z - 0.55;
      this.ballSpinZ = 1.45;
    } else {
      this.deliverySpeed = 16.8 + Math.random() * 1.8;
      this.deliveryTargetX = -103.6;
      this.deliveryTargetZ = MAIDAN_CENTER_Z + (Math.random() - 0.5) * 0.32;
      this.ballSpinZ = (Math.random() - 0.5) * 0.45;
    }

    const timeToPitch = Math.max(0.18, (this.deliveryTargetX - this.ballReleaseX) / this.deliverySpeed);
    this.ballVx = this.deliverySpeed;
    this.ballVz = (this.deliveryTargetZ - this.ballWorldZ) / timeToPitch;
    // Gravity = 9.8 -> pick vy so ball hits y = 0.075 at timeToPitch
    this.ballVy = (0.075 - this.ballWorldY + 0.5 * 9.8 * timeToPitch * timeToPitch) / timeToPitch;

    this.ballMesh.position.set(this.ballWorldX, this.ballWorldY, this.ballWorldZ);
    this.ballMesh.visible = true;
    this.ballShadow.visible = true;
  }

  private tryBatContact(kind: CricketShotKind): void {
    if (this.ballHitBatted) return;
    // Player bat sweeps around BAT_CREASE_X (-100.6)
    const dx = this.ballWorldX - BAT_CREASE_X;
    // Timing window: [-2.1m .. +0.75m] around crease (Defend has slightly wider forgiveness)
    const earlyLimit = kind === 'defend' ? -2.45 : -1.95;
    const lateLimit = kind === 'defend' ? 0.85 : 0.7;
    if (dx < earlyLimit || dx > lateLimit) {
      return; // Swung way too early or too late — misses ball!
    }

    const timingErr = Math.abs(dx + 0.25); // 0 = dead middle of bat
    const quality = THREE.MathUtils.clamp(1 - timingErr / 1.45, 0.18, 1.0);
    this.ballHitBatted = true;
    this.shotBounceCount = 0;
    this.phase = 'shot_live';
    this.phaseTimer = 4.2;

    // Shot direction in world coordinates: batting faces West (-X), so:
    // shotAim = 0 -> straight drive West (-X, Z=0)
    // shotAim = -1 -> Leg Side (Swings toward South +Z)
    // shotAim = +1 -> Off Side Cover Drive (Swings toward North -Z)
    const timingSpread = (dx + 0.25) * 0.28; // early goes leg, late goes off
    const angleFromWest = -(this.shotAim * 1.18) + timingSpread + (Math.random() - 0.5) * 0.14;

    const baseSpeed =
      kind === 'loft'
        ? 16.5 + quality * 11.2
        : kind === 'drive'
          ? 14.5 + quality * 8.6
          : 4.8 + quality * 3.8;

    this.ballVx = -Math.cos(angleFromWest) * baseSpeed;
    this.ballVz = Math.sin(angleFromWest) * baseSpeed;
    this.ballVy =
      kind === 'loft'
        ? 6.4 + quality * 5.8
        : kind === 'drive'
          ? 1.5 + quality * 2.4
          : 1.0 + quality * 1.2;

    this.callbacks.onBurst(this.ballWorldX, Math.max(0.5, this.ballWorldY), this.ballWorldZ, quality > 0.72 ? 14 : 8, quality > 0.72 ? 0xfacc15 : 0x38bdf8, 5.2);
    this.callbacks.onBatHit(quality, 0, false);
  }

  private shatterStumps(): void {
    this.callbacks.onStumpsHit();
    this.callbacks.onBurst(STUMP_X, 0.55, MAIDAN_CENTER_Z, 16, 0xfde047, 5.5);
    for (const s of this.stumps) {
      if (Math.abs(this.ballWorldZ - s.baseZ) < 0.28) {
        s.knocked = true;
        s.vx = 3.2 + Math.random() * 2.8;
        s.vy = 2.6 + Math.random() * 2.4;
        s.vz = (s.baseZ - this.ballWorldZ) * 8 + (Math.random() - 0.5) * 2.5;
        s.spinX = (Math.random() - 0.5) * 14;
        s.spinZ = -6 - Math.random() * 7;
      }
    }
    for (const b of this.bails) {
      b.knocked = true;
      b.vx = 3.6 + Math.random() * 2.5;
      b.vy = 4.2 + Math.random() * 2.2;
      b.vz = (Math.random() - 0.5) * 4.2;
      b.spinX = (Math.random() - 0.5) * 18;
      b.spinZ = (Math.random() - 0.5) * 16;
    }
  }

  private concludeBall(runsScored: number, wicketReason: string | null, summaryText: string, tone: 'sunset' | 'neon' | 'alert'): void {
    if (this.shotResultRecorded) return;
    this.shotResultRecorded = true;
    this.ballsLeft = Math.max(0, this.ballsLeft - 1);
    this.runs += runsScored;
    if (wicketReason) {
      this.wicketsLeft = Math.max(0, this.wicketsLeft - 1);
    }
    this.lastBallText = summaryText;
    this.callbacks.onBanner(
      wicketReason ? `OUT! ${wicketReason}` : runsScored === 6 ? 'CHHAKKA! 6 RUNS!' : runsScored === 4 ? 'CHAUKA! 4 RUNS!' : runsScored > 0 ? `+${runsScored} Run${runsScored > 1 ? 's' : ''}` : 'Dot Ball',
      summaryText,
      tone,
    );

    const won = this.runs >= this.targetRuns;
    const lost = this.wicketsLeft <= 0 || (this.ballsLeft <= 0 && !won);
    if (won || lost) {
      this.phase = 'ball_result';
      this.phaseTimer = 1.45;
    } else {
      this.phase = 'ball_result';
      this.phaseTimer = 1.65;
    }
  }

  public update(dt: number): void {
    if (!this.active) return;

    if (this.batSwingTimer > 0) {
      this.batSwingTimer = Math.max(0, this.batSwingTimer - dt);
    }

    // Update flying/falling knocked stumps & bails physics
    for (const piece of [...this.stumps, ...this.bails]) {
      if (!piece.knocked) continue;
      piece.vy -= 14 * dt;
      piece.mesh.position.x += piece.vx * dt;
      piece.mesh.position.z += piece.vz * dt;
      piece.mesh.position.y = Math.max(0.06, piece.mesh.position.y + piece.vy * dt);
      if (piece.mesh.position.y <= 0.065 && piece.vy < 0) {
        piece.vy *= -0.35;
        piece.vx *= 0.6;
        piece.vz *= 0.6;
        piece.spinX *= 0.45;
        piece.spinZ *= 0.45;
      }
      piece.mesh.rotation.x += piece.spinX * dt;
      piece.mesh.rotation.z += piece.spinZ * dt;
    }

    // Fielders return toward homes cleanly when idle
    if (this.phase === 'ready' || this.phase === 'bowler_runup' || this.phase === 'ball_result') {
      for (const f of this.fielders) {
        const dx = f.homeX - f.x;
        const dz = f.homeZ - f.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.15) {
          const step = Math.min(d, 5.2 * dt);
          f.x += (dx / d) * step;
          f.z += (dz / d) * step;
          f.runCycle += dt * 11;
          f.group.rotation.y = Math.atan2(dx, dz);
          f.leftLeg.rotation.x = Math.sin(f.runCycle) * 0.55;
          f.rightLeg.rotation.x = -Math.sin(f.runCycle) * 0.55;
        } else {
          f.group.rotation.y = Math.atan2(BAT_CREASE_X - f.x, MAIDAN_CENTER_Z - f.z);
          f.leftLeg.rotation.x = THREE.MathUtils.damp(f.leftLeg.rotation.x, 0, 12, dt);
          f.rightLeg.rotation.x = THREE.MathUtils.damp(f.rightLeg.rotation.x, 0, 12, dt);
        }
        f.group.position.set(f.x, 0.02, f.z);
      }
    }

    if (this.phase === 'ready') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = 'bowler_runup';
        this.bowler.runCycle = 0;
        this.resetStumpsAndBails();
      }
      return;
    }

    if (this.phase === 'bowler_runup') {
      this.bowler.x += 5.8 * dt;
      this.bowler.runCycle += dt * 14;
      this.bowler.group.position.set(this.bowler.x, 0.02, this.bowler.z);
      this.bowler.leftLeg.rotation.x = Math.sin(this.bowler.runCycle) * 0.65;
      this.bowler.rightLeg.rotation.x = -Math.sin(this.bowler.runCycle) * 0.65;
      this.bowler.rightArm.rotation.x = -this.bowler.runCycle * 0.85;
      if (this.bowler.x >= BOWL_CREASE_X) {
        this.bowler.leftLeg.rotation.x = 0;
        this.bowler.rightLeg.rotation.x = 0;
        this.bowler.rightArm.rotation.x = 0.25;
        this.releaseBall();
        if (this.shotSwingQueued) {
          this.tryBatContact(this.shotSwingQueued);
        }
      }
      return;
    }

    if (this.phase === 'ball_flight') {
      this.ballVy -= 9.8 * dt;
      this.ballWorldX += this.ballVx * dt;
      this.ballWorldY += this.ballVy * dt;
      this.ballWorldZ += this.ballVz * dt;

      if (this.ballWorldY <= 0.075 && this.ballVy < 0) {
        this.ballWorldY = 0.075;
        if (!this.ballBounced) {
          this.ballBounced = true;
          const bounceRest = this.deliveryType === 'Bouncer' ? 0.72 : this.deliveryType === 'Yorker' ? 0.42 : 0.56;
          this.ballVy = Math.abs(this.ballVy) * bounceRest + (this.deliveryType === 'Bouncer' ? 1.85 : 0);
          this.ballVz += this.ballSpinZ;
        } else {
          this.ballVy = Math.abs(this.ballVy) * 0.48;
        }
      }

      this.ballMesh.position.set(this.ballWorldX, this.ballWorldY, this.ballWorldZ);
      this.ballMesh.rotation.z -= this.ballVx * dt * 2.4;
      this.ballShadow.position.set(this.ballWorldX, 0.045, this.ballWorldZ);

      // Check early queued swing entering contact zone
      if (this.shotSwingQueued && this.batSwingTimer > 0.05) {
        this.tryBatContact(this.shotSwingQueued);
        if (this.ballHitBatted) return;
      }

      // Check Clean Bowled at Stumps (-99.8)
      if (this.ballWorldX >= STUMP_X) {
        const offZ = Math.abs(this.ballWorldZ - MAIDAN_CENTER_Z);
        if (offZ <= 0.24 && this.ballWorldY <= 0.88) {
          this.shatterStumps();
          this.concludeBall(0, 'CLEAN BOWLED!', `Timber! ${this.deliveryType} shattered the middle stump!`, 'alert');
          return;
        }
        // Missed stumps -> Keeper collects Dot Ball
        if (this.ballWorldX >= STUMP_X + 2.4) {
          this.concludeBall(0, null, `Dot Ball — ${this.deliveryType} beat the bat cleanly.`, 'alert');
          return;
        }
      }
      return;
    }

    if (this.phase === 'shot_live') {
      this.phaseTimer -= dt;
      this.ballVy -= 9.8 * dt;
      this.ballWorldX += this.ballVx * dt;
      this.ballWorldY += this.ballVy * dt;
      this.ballWorldZ += this.ballVz * dt;

      if (this.ballWorldY <= 0.075 && this.ballVy < 0) {
        this.ballWorldY = 0.075;
        this.shotBounceCount += 1;
        this.ballVy = Math.abs(this.ballVy) * 0.58;
        this.ballVx *= 0.86;
        this.ballVz *= 0.86;
      }
      if (this.ballWorldY <= 0.09) {
        const groundDrag = Math.exp(-0.95 * dt);
        this.ballVx *= groundDrag;
        this.ballVz *= groundDrag;
      }

      this.ballMesh.position.set(this.ballWorldX, this.ballWorldY, this.ballWorldZ);
      this.ballMesh.rotation.z += this.ballVx * dt * 2.2;
      this.ballShadow.position.set(this.ballWorldX, 0.045, this.ballWorldZ);

      // Check 20.5m Boundary Crossing (6 on full vs 4 after bounce!)
      const distFromCenter = Math.hypot(this.ballWorldX - MAIDAN_CENTER_X, this.ballWorldZ - MAIDAN_CENTER_Z);
      if (distFromCenter >= BOUNDARY_RADIUS) {
        if (this.shotBounceCount === 0) {
          this.callbacks.onBatHit(1, 6, true);
          this.concludeBall(6, null, 'MASSIVE CHHAKKA! Over the rope on the full! (+6 Runs)', 'neon');
        } else {
          this.callbacks.onBatHit(0.85, 4, true);
          this.concludeBall(4, null, 'CRACKING CHAUKA! Raced across the boundary rope! (+4 Runs)', 'sunset');
        }
        return;
      }

      // Fielders sprint to intercept ball
      let closestFielder: FielderActor | null = null;
      let closestDist = Infinity;
      for (const f of this.fielders) {
        const d = Math.hypot(this.ballWorldX - f.x, this.ballWorldZ - f.z);
        if (d < closestDist) {
          closestDist = d;
          closestFielder = f;
        }
      }
      if (closestFielder) {
        const dx = this.ballWorldX - closestFielder.x;
        const dz = this.ballWorldZ - closestFielder.z;
        const d = Math.max(0.01, Math.hypot(dx, dz));
        if (d > 0.45) {
          const step = Math.min(d, 7.6 * dt);
          closestFielder.x += (dx / d) * step;
          closestFielder.z += (dz / d) * step;
          closestFielder.runCycle += dt * 14;
          closestFielder.group.position.set(closestFielder.x, 0.02, closestFielder.z);
          closestFielder.group.rotation.y = Math.atan2(dx, dz);
          closestFielder.leftLeg.rotation.x = Math.sin(closestFielder.runCycle) * 0.65;
          closestFielder.rightLeg.rotation.x = -Math.sin(closestFielder.runCycle) * 0.65;
        }

        // Fielder Catch (before first bounce) or Stop!
        if (d < 1.15 && this.ballWorldY <= 1.85) {
          if (this.shotBounceCount === 0 && this.ballWorldY > 0.26) {
            this.callbacks.onWicketCatch();
            this.concludeBall(0, 'CAUGHT IN THE DEEP!', 'Fielder dived and took a sharp catch before the bounce!', 'alert');
            return;
          }
          // Ground stop -> 0, 1, or 2 runs by distance
          const travel = Math.hypot(this.ballWorldX - BAT_CREASE_X, this.ballWorldZ - MAIDAN_CENTER_Z);
          const runs = travel >= 14.5 ? 2 : travel >= 6.8 ? 1 : 0;
          this.concludeBall(
            runs,
            null,
            runs === 2 ? 'Great placement! Ran 2 quick runs.' : runs === 1 ? 'Single taken before fielder cut it off.' : 'Dot ball — straight to the fielder.',
            runs > 0 ? 'neon' : 'alert',
          );
          return;
        }
      }

      // If ball stops rolling before fielder catches up
      const speedHoriz = Math.hypot(this.ballVx, this.ballVz);
      if (this.phaseTimer <= 0 || (this.ballWorldY <= 0.1 && speedHoriz < 1.3 && this.shotBounceCount > 0)) {
        const travel = Math.hypot(this.ballWorldX - BAT_CREASE_X, this.ballWorldZ - MAIDAN_CENTER_Z);
        const runs = travel >= 15.5 ? 3 : travel >= 11 ? 2 : travel >= 5 ? 1 : 0;
        this.concludeBall(runs, null, runs > 0 ? `Sharp running between wickets: +${runs} Run${runs > 1 ? 's' : ''}!` : 'Dot ball in the circle.', runs > 0 ? 'neon' : 'alert');
      }
      return;
    }

    if (this.phase === 'ball_result') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        const won = this.runs >= this.targetRuns;
        const lost = this.wicketsLeft <= 0 || (this.ballsLeft <= 0 && !won);
        if (won || lost) {
          const prizeWon = this.prize;
          this.stopMatch();
          this.callbacks.onMatchEnd(won, this.runs, this.targetRuns, prizeWon);
        } else {
          this.beginNextDelivery(0.95);
        }
      }
    }
  }
}
