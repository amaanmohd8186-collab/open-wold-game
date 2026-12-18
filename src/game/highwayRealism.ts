import * as THREE from 'three';
import type { WorldVehicle } from './world';

const _dummy = new THREE.Object3D();
const _wheelPos = new THREE.Vector3();
const _color = new THREE.Color();

interface TollLane {
  laneX: number;
  pivot: THREE.Group;
  ledMat: THREE.MeshBasicMaterial;
  scannerMat: THREE.MeshBasicMaterial;
  openAnim: number;
  scanFlash: number;
}

interface SpeedBreaker {
  x: number;
  z: number;
  horizontal: boolean; // true = strip runs along Z (cars travel along X), false = strip runs along X (cars travel along Z)
  width: number;
}

interface SprayParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface HighwayRealismUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isRaining: boolean;
  isStorm: boolean;
  currentVehicle: WorldVehicle | null;
  isBraking: boolean;
  vehicles: WorldVehicle[];
  getSurfaceHeight: (x: number, z: number) => number;
  onFastagScan: (fee: number) => void;
  onSpeedBreakerHit: (intensity: number) => void;
}

export interface HighwayRealismOutput {
  bumpOffsetY: number;
  bumpPitch: number;
}

const NON_WHEEL_KINDS = new Set(['helicopter', 'seaplane', 'fighter_jet', 'submarine', 'speedboat', 'yacht', 'jetski']);

const SPEED_BREAKERS: SpeedBreaker[] = [
  { x: 38, z: -14, horizontal: false, width: 11.4 },
  { x: -38, z: 14, horizontal: false, width: 11.4 },
  { x: 14, z: 38, horizontal: true, width: 11.4 },
  { x: -14, z: -38, horizontal: true, width: 11.4 },
  { x: 76, z: 14, horizontal: false, width: 13.4 },
  { x: -76, z: -14, horizontal: false, width: 13.4 },
  { x: 76, z: -54, horizontal: false, width: 13.4 },
  { x: 18, z: 76, horizontal: true, width: 13.4 },
  { x: -18, z: -76, horizontal: true, width: 13.4 },
];

/**
 * Indian Highway Realism:
 * - Animated FASTag boom barriers, lane status LEDs & RFID scan flash on the (76, -38) toll plaza.
 * - Physical yellow-black painted speed breakers with damped spring suspension bounce.
 * - Glowing red-hot brake rotor discs synced to the active vehicle's 4 wheels under hard braking.
 * - Pooled instanced rain tire water spray mist kicked up behind fast wheels in rain/storm.
 */
export class HighwayRealismSystem {
  public readonly worldGroup = new THREE.Group();
  public readonly fxGroup = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private readonly tollLanes: TollLane[] = [];
  private fastagCooldown = 0;

  private breakerCooldown = 0;
  private bumpY = 0;
  private bumpVy = 0;
  private bumpPitch = 0;

  private readonly brakeDiscs: THREE.Mesh[] = [];
  private readonly brakeDiscMat: THREE.MeshBasicMaterial;
  private brakeHeat = 0;

  private readonly sprayMesh: THREE.InstancedMesh;
  private readonly sprays: SprayParticle[] = [];
  private sprayCursor = 0;
  private sprayAccum = 0;

  constructor(mainWorldGroup: THREE.Group, scene: THREE.Scene) {
    this.worldGroup.name = 'HighwayRealismWorld';
    this.fxGroup.name = 'HighwayRealismFx';

    const track = <T extends { dispose: () => void }>(res: T): T => {
      this.disposables.push(res);
      return res;
    };

    // 1. FASTag Toll Plaza animated barriers & lane status LEDs at (76, 0, -38)
    const tollX = 76;
    const tollZ = -38;
    const redMat = track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }));
    const whiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
    const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.55 }));

    const laneConfigs = [
      { laneX: tollX - 2.9, hingeX: tollX - 4.9, dir: 1 },
      { laneX: tollX + 2.9, hingeX: tollX + 4.9, dir: -1 },
    ];
    for (const lc of laneConfigs) {
      const box = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 1.15, 0.42)), darkMat);
      box.position.set(lc.hingeX, 0.575, tollZ);
      this.worldGroup.add(box);

      const pivot = new THREE.Group();
      pivot.position.set(lc.hingeX, 1.02, tollZ);
      const segLen = 0.65;
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(track(new THREE.BoxGeometry(segLen, 0.11, 0.08)), i % 2 === 0 ? redMat : whiteMat);
        seg.position.set(lc.dir * (i * segLen + segLen * 0.5 + 0.1), 0, 0);
        pivot.add(seg);
      }
      this.worldGroup.add(pivot);

      const ledMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      for (const sz of [-2.42, 2.42]) {
        const led = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.42, 0.12)), ledMat);
        led.position.set(lc.laneX, 4.45, tollZ + sz);
        this.worldGroup.add(led);
      }

      const scannerMat = track(
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, depthWrite: false }),
      );
      const scanner = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.12, 0.35)), scannerMat);
      scanner.position.set(lc.laneX, 4.62, tollZ);
      this.worldGroup.add(scanner);

      this.tollLanes.push({ laneX: lc.laneX, pivot, ledMat, scannerMat, openAnim: 0, scanFlash: 0 });
    }

    // 2. Physical yellow-black painted speed breakers
    const sbCanvas = document.createElement('canvas');
    sbCanvas.width = 256;
    sbCanvas.height = 32;
    const sctx = sbCanvas.getContext('2d');
    if (sctx) {
      for (let i = 0; i < 16; i++) {
        sctx.fillStyle = i % 2 === 0 ? '#facc15' : '#0f172a';
        sctx.fillRect(i * 16, 0, 16, 32);
      }
    }
    const sbTex = track(new THREE.CanvasTexture(sbCanvas));
    sbTex.colorSpace = THREE.SRGBColorSpace;
    const sbMat = track(new THREE.MeshStandardMaterial({ map: sbTex, roughness: 0.72 }));
    const sbGeo = track(new THREE.CylinderGeometry(0.28, 0.42, 1.0, 10, 1, false, 0, Math.PI));
    sbGeo.rotateZ(Math.PI / 2);
    sbGeo.scale(1, 0.28, 1);

    for (const sb of SPEED_BREAKERS) {
      const m = new THREE.Mesh(sbGeo, sbMat);
      m.position.set(sb.x, 0.04, sb.z);
      m.scale.set(sb.width, 1, 1);
      if (sb.horizontal) m.rotation.y = Math.PI / 2;
      this.worldGroup.add(m);
    }

    // 3. Glowing red-hot brake discs (4 discs synced to active player vehicle wheels)
    this.brakeDiscMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xff4500,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const discGeo = track(new THREE.RingGeometry(0.11, 0.22, 14));
    discGeo.rotateY(Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const d = new THREE.Mesh(discGeo, this.brakeDiscMat);
      d.visible = false;
      this.fxGroup.add(d);
      this.brakeDiscs.push(d);
    }

    // 4. Pooled instanced rain tire spray mist (40 puffs)
    const maxSpray = 40;
    const sprayGeo = track(new THREE.SphereGeometry(0.28, 6, 5));
    const sprayMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    this.sprayMesh = new THREE.InstancedMesh(sprayGeo, sprayMat, maxSpray);
    this.sprayMesh.frustumCulled = false;
    this.sprayMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < maxSpray; i++) {
      _dummy.position.set(0, -100, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.sprayMesh.setMatrixAt(i, _dummy.matrix);
      this.sprays.push({ active: false, x: 0, y: -100, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.45, scale: 1 });
    }
    this.sprayMesh.instanceMatrix.needsUpdate = true;
    this.fxGroup.add(this.sprayMesh);

    mainWorldGroup.add(this.worldGroup);
    scene.add(this.fxGroup);
  }

  private spawnSpray(x: number, y: number, z: number, vx: number, vy: number, vz: number, scale: number): void {
    const p = this.sprays[this.sprayCursor];
    this.sprayCursor = (this.sprayCursor + 1) % this.sprays.length;
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.life = 0;
    p.maxLife = 0.34 + Math.random() * 0.24;
    p.scale = scale;
  }

  public update(input: HighwayRealismUpdateInput): HighwayRealismOutput {
    const dt = Math.min(0.05, Math.max(0.001, input.dt));
    if (this.fastagCooldown > 0) this.fastagCooldown = Math.max(0, this.fastagCooldown - dt);
    if (this.breakerCooldown > 0) this.breakerCooldown = Math.max(0, this.breakerCooldown - dt);

    const cv = input.currentVehicle;
    const isWheeled = Boolean(cv && !NON_WHEEL_KINDS.has(cv.spec.kind));
    const speedAbs = cv ? Math.abs(cv.speed) : 0;

    // 1. Update FASTag Toll Plaza lanes
    if (input.isMainOutdoor) {
      const tollZ = -38;
      for (let i = 0; i < this.tollLanes.length; i++) {
        const lane = this.tollLanes[i];
        let occupied = false;
        let playerHit = false;

        if (cv && isWheeled && cv.y < 3.5) {
          const dx = Math.abs(cv.x - lane.laneX);
          const dz = Math.abs(cv.z - tollZ);
          if (dx < 2.35 && dz < 14.5) {
            occupied = true;
            if (dz < 7.5 && this.fastagCooldown <= 0) {
              playerHit = true;
            }
          }
        }
        if (!occupied) {
          for (let v = 0; v < input.vehicles.length; v++) {
            const ov = input.vehicles[v];
            if (ov === cv || ov.y > 3.5) continue;
            if (Math.abs(ov.x - lane.laneX) < 2.2 && Math.abs(ov.z - tollZ) < 12.5) {
              occupied = true;
              break;
            }
          }
        }

        if (playerHit) {
          this.fastagCooldown = 8.0;
          lane.scanFlash = 1.0;
          input.onFastagScan(15);
        }
        if (lane.scanFlash > 0) lane.scanFlash = Math.max(0, lane.scanFlash - dt * 2.2);

        const targetOpen = occupied ? 1 : 0;
        lane.openAnim += (targetOpen - lane.openAnim) * (1 - Math.exp(-9 * dt));
        const dir = i === 0 ? 1 : -1;
        lane.pivot.rotation.z = dir * lane.openAnim * 1.42;
        lane.ledMat.color.setHex(lane.openAnim > 0.4 ? 0x10b981 : 0xef4444);
        lane.scannerMat.opacity = 0.14 + lane.scanFlash * 0.86;
        lane.scannerMat.color.setHex(lane.scanFlash > 0.1 ? 0x34d399 : 0x38bdf8);
      }

      // 2. Speed breaker crossing & damped spring bounce
      if (cv && isWheeled && speedAbs > 2.2 && this.breakerCooldown <= 0) {
        const groundY = input.getSurfaceHeight(cv.x, cv.z);
        if (Math.abs(cv.y - groundY) < 0.75) {
          for (let i = 0; i < SPEED_BREAKERS.length; i++) {
            const sb = SPEED_BREAKERS[i];
            const across = sb.horizontal ? Math.abs(cv.x - sb.x) : Math.abs(cv.z - sb.z);
            const along = sb.horizontal ? Math.abs(cv.z - sb.z) : Math.abs(cv.x - sb.x);
            if (across < 0.95 && along < sb.width * 0.5) {
              const intensity = THREE.MathUtils.clamp((speedAbs - 2) / 18, 0.25, 1.15);
              this.breakerCooldown = 0.52;
              this.bumpVy += 1.45 * intensity;
              this.bumpPitch -= 0.085 * intensity;
              input.onSpeedBreakerHit(intensity);
              break;
            }
          }
        }
      }
    }

    // Damped spring integration for speed breaker bounce
    const stiffness = 135;
    const damping = 12.5;
    const ay = -stiffness * this.bumpY - damping * this.bumpVy;
    this.bumpVy += ay * dt;
    this.bumpY += this.bumpVy * dt;
    this.bumpPitch *= Math.exp(-8.5 * dt);
    if (Math.abs(this.bumpY) < 0.0005 && Math.abs(this.bumpVy) < 0.002) {
      this.bumpY = 0;
      this.bumpVy = 0;
    }

    // 3. Glowing red-hot brake rotor discs on active wheeled vehicle
    const hardBraking = Boolean(cv && isWheeled && input.isBraking && speedAbs > 5.5);
    const heatTarget = hardBraking ? THREE.MathUtils.clamp(speedAbs / 20, 0.35, 1) : 0;
    this.brakeHeat += (heatTarget - this.brakeHeat) * (1 - Math.exp((hardBraking ? -4.8 : -0.95) * dt));
    const showDiscs = Boolean(cv && isWheeled && this.brakeHeat > 0.08 && cv.rig.group.visible);
    if (showDiscs && cv) {
      const wheels = [cv.rig.frontLeftWheel, cv.rig.frontRightWheel, cv.rig.rearLeftWheel, cv.rig.rearRightWheel];
      _color.setRGB(1.0, THREE.MathUtils.lerp(0.12, 0.58, this.brakeHeat), THREE.MathUtils.lerp(0.0, 0.08, this.brakeHeat));
      this.brakeDiscMat.color.copy(_color);
      this.brakeDiscMat.opacity = Math.min(0.88, this.brakeHeat * 0.92);
      const sideX = Math.cos(cv.heading);
      const sideZ = -Math.sin(cv.heading);
      for (let i = 0; i < 4; i++) {
        const w = wheels[i];
        const disc = this.brakeDiscs[i];
        if (!w || !w.visible) {
          disc.visible = false;
          continue;
        }
        w.getWorldPosition(_wheelPos);
        const sideSign = i % 2 === 0 ? -1 : 1;
        disc.position.set(_wheelPos.x + sideX * sideSign * 0.14, _wheelPos.y, _wheelPos.z + sideZ * sideSign * 0.14);
        disc.rotation.set(0, cv.heading + (i < 2 ? cv.steerAngle : 0), 0);
        disc.visible = true;
      }
    } else {
      for (const d of this.brakeDiscs) d.visible = false;
    }

    // 4. Rain tire water spray mist
    if (input.isRaining && cv && isWheeled && speedAbs > 6.5) {
      this.sprayAccum += dt * (input.isStorm ? 36 : 22) * Math.min(1.6, speedAbs / 18);
      const fwdX = Math.sin(cv.heading);
      const fwdZ = Math.cos(cv.heading);
      const sideX = Math.cos(cv.heading);
      const sideZ = -Math.sin(cv.heading);
      const hw = Math.max(0.25, cv.spec.width * 0.42);
      const hl = cv.spec.length * 0.42;
      while (this.sprayAccum >= 1) {
        this.sprayAccum -= 1;
        for (const s of [-1, 1]) {
          if (cv.spec.kind === 'bike' || cv.spec.kind === 'superbike' || cv.spec.kind === 'bullet_350' || cv.spec.kind === 'bmx') {
            if (s === 1) continue;
          }
          const ox = s === -1 && hw <= 0.35 ? 0 : sideX * s * hw;
          const oz = s === -1 && hw <= 0.35 ? 0 : sideZ * s * hw;
          this.spawnSpray(
            cv.x - fwdX * hl + ox + (Math.random() - 0.5) * 0.18,
            cv.y + 0.18,
            cv.z - fwdZ * hl + oz + (Math.random() - 0.5) * 0.18,
            -fwdX * (2.5 + speedAbs * 0.28) + sideX * s * (0.4 + Math.random() * 0.8),
            1.1 + Math.random() * 1.4,
            -fwdZ * (2.5 + speedAbs * 0.28) + sideZ * s * (0.4 + Math.random() * 0.8),
            0.55 + Math.random() * 0.55 + (speedAbs / 38) * 0.45,
          );
        }
      }
    }

    let dirty = false;
    for (let i = 0; i < this.sprays.length; i++) {
      const p = this.sprays[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.position.set(0, -100, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        this.sprayMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const u = p.life / p.maxLife;
      p.vy -= 4.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const sc = p.scale * (0.55 + u * 1.65) * (1 - u * 0.55);
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.scale.setScalar(Math.max(0.01, sc));
      _dummy.updateMatrix();
      this.sprayMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (dirty) this.sprayMesh.instanceMatrix.needsUpdate = true;

    return {
      bumpOffsetY: THREE.MathUtils.clamp(this.bumpY * 0.22, -0.09, 0.14),
      bumpPitch: this.bumpPitch,
    };
  }

  public dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.worldGroup.removeFromParent();
    this.fxGroup.removeFromParent();
  }
}
