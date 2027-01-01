import * as THREE from 'three';
import { gameAudio } from './audio';
import type { WorldVehicle } from './world';

export interface SpeedBreaker {
  x: number;
  z: number;
  heading: number;
  length: number;
}

export interface Pothole {
  x: number;
  z: number;
  radius: number;
}

export interface RainPuddle {
  x: number;
  z: number;
  radiusX: number;
  radiusZ: number;
}

interface SparkDrop {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: number;
}

interface WaterSprayDrop {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const _zero = new THREE.Matrix4().makeScale(0, 0, 0);

const SPARK_COLORS = [0xfef08a, 0xfacc15, 0xf97316, 0xffffff];

function disposeObject3DResources(root: THREE.Object3D): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geos.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) mats.add(m);
      } else {
        mats.add(mesh.material);
      }
    }
  });
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
}

/**
 * Next-Level Bharat Physics & Destruction Engine:
 * - Vehicle crash deformation, hood pops, windshield spiderweb cracks & spark bursts
 * - Realistic Indian yellow/black speed breakers & road potholes with suspension thumps
 * - Autorickshaw 2-wheel tipping lean on high-speed drift turns
 * - Monsoon road puddles with rooster-tail water roosts & hydroplaning (rain/wet roads only!)
 * - Spike-strip tire blowout physics with grinding sparks & steering pull
 * - Distance-culled updates + full GPU resource disposal
 */
export class BharatPhysicsDestructionEngine {
  public readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;

  // Road Speed Breakers & Potholes
  public readonly speedBreakers: SpeedBreaker[] = [
    { x: 35, z: -25, heading: 0, length: 12 },
    { x: 75, z: 42, heading: Math.PI / 2, length: 14 },
    { x: -45, z: 65, heading: 0, length: 11 },
    { x: 110, z: -15, heading: Math.PI / 2, length: 13 },
    { x: -85, z: -35, heading: 0, length: 12 },
    { x: 5, z: 95, heading: Math.PI / 2, length: 14 },
    { x: -120, z: 15, heading: 0, length: 10 },
  ];

  public readonly potholes: Pothole[] = [
    { x: 18, z: -12, radius: 1.6 },
    { x: 52, z: 30, radius: 1.8 },
    { x: -62, z: 48, radius: 2.1 },
    { x: 92, z: -40, radius: 1.5 },
    { x: -30, z: 80, radius: 1.9 },
  ];

  public readonly puddles: RainPuddle[] = [
    { x: 42, z: -55, radiusX: 5.5, radiusZ: 3.5 },
    { x: -28, z: 18, radiusX: 4.8, radiusZ: 6.2 },
    { x: 88, z: 65, radiusX: 7.0, radiusZ: 4.5 },
    { x: -75, z: -10, radiusX: 5.2, radiusZ: 5.0 },
    { x: 15, z: 120, radiusX: 6.5, radiusZ: 4.0 },
  ];

  // Instanced Spark Particles
  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly sparks: SparkDrop[] = [];
  private sparkCursor = 0;
  private sparkColorsDirty = false;

  // Instanced Water Spray Particles
  private readonly waterSprayMesh: THREE.InstancedMesh;
  private readonly waterSprays: WaterSprayDrop[] = [];
  private waterCursor = 0;

  // Speed breaker cooldown map per vehicle
  private readonly breakerCooldowns = new Map<string, number>();
  private readonly puddleMeshes: THREE.Mesh[] = [];
  private disposed = false;

  constructor(getSurfaceHeight: (x: number, z: number) => number) {
    this.root.name = 'BharatPhysicsDestructionEngine';
    this.getSurfaceHeight = getSurfaceHeight;

    // 1. Build Speed Breakers 3D Visuals
    const breakerGeo = new THREE.BoxGeometry(1.4, 0.16, 0.75);
    const yellowMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.85,
      metalness: 0.1,
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.9,
      metalness: 0.05,
    });

    for (const b of this.speedBreakers) {
      const g = new THREE.Group();
      const numSegments = Math.max(3, Math.floor(b.length / 0.8));
      for (let i = 0; i < numSegments; i++) {
        const mat = i % 2 === 0 ? yellowMat : blackMat;
        const seg = new THREE.Mesh(breakerGeo, mat);
        seg.position.x = (i - numSegments / 2 + 0.5) * 0.78;
        seg.castShadow = false;
        seg.receiveShadow = true;
        g.add(seg);
      }
      const gy = this.getSurfaceHeight(b.x, b.z);
      g.position.set(b.x, gy + 0.07, b.z);
      g.rotation.y = b.heading;
      this.root.add(g);
    }

    // 2. Build Potholes Decals
    const potholeGeo = new THREE.CircleGeometry(1.6, 12);
    potholeGeo.rotateX(-Math.PI / 2);
    const potholeMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.98,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    for (const p of this.potholes) {
      const mesh = new THREE.Mesh(potholeGeo, potholeMat);
      const gy = this.getSurfaceHeight(p.x, p.z);
      mesh.position.set(p.x, gy + 0.015, p.z);
      mesh.scale.set(p.radius / 1.6, 1, p.radius / 1.6);
      this.root.add(mesh);
    }

    // 3. Build Monsoon Puddles (visible only when roads are wet)
    const puddleGeo = new THREE.CircleGeometry(4, 16);
    puddleGeo.rotateX(-Math.PI / 2);
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.08,
      metalness: 0.92,
      transparent: true,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    for (const pud of this.puddles) {
      const pMesh = new THREE.Mesh(puddleGeo, puddleMat);
      const gy = this.getSurfaceHeight(pud.x, pud.z);
      pMesh.position.set(pud.x, gy + 0.022, pud.z);
      pMesh.scale.set(pud.radiusX / 4, 1, pud.radiusZ / 4);
      pMesh.visible = false;
      this.puddleMeshes.push(pMesh);
      this.root.add(pMesh);
    }

    // 4. Instanced Crash Sparks (128 max) with true per-instance hot colors
    const sparkGeo = new THREE.BoxGeometry(0.06, 0.06, 0.22);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, 128);
    this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.sparkMesh.frustumCulled = false;
    for (let i = 0; i < 128; i++) {
      this.sparkMesh.setMatrixAt(i, _zero);
      this.sparkMesh.setColorAt(i, _c.setHex(0xfacc15));
      this.sparks.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        color: 0xfacc15,
      });
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
    this.root.add(this.sparkMesh);

    // 5. Instanced Water Spray (128 max)
    const waterGeo = new THREE.SphereGeometry(0.18, 5, 5);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.8,
      transparent: true,
      opacity: 0.68,
    });
    this.waterSprayMesh = new THREE.InstancedMesh(waterGeo, waterMat, 128);
    this.waterSprayMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.waterSprayMesh.frustumCulled = false;
    for (let i = 0; i < 128; i++) {
      this.waterSprayMesh.setMatrixAt(i, _zero);
      this.waterSprays.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.6,
        size: 0.18,
      });
    }
    this.waterSprayMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.waterSprayMesh);
  }

  /**
   * Spawn spark burst showering away from collision impact point.
   */
  public spawnCrashSparks(x: number, y: number, z: number, count = 18, baseDirX = 0, baseDirZ = 0): void {
    if (this.disposed) return;
    for (let i = 0; i < count; i++) {
      const idx = this.sparkCursor;
      const sp = this.sparks[idx];
      this.sparkCursor = (this.sparkCursor + 1) % this.sparks.length;
      sp.active = true;
      sp.x = x + (Math.random() - 0.5) * 0.4;
      sp.y = y + Math.random() * 0.3;
      sp.z = z + (Math.random() - 0.5) * 0.4;
      const angle = Math.random() * Math.PI * 2;
      const speed = 4.5 + Math.random() * 8.5;
      sp.vx = (baseDirX * 0.6 + Math.cos(angle) * 0.4) * speed;
      sp.vy = 2.5 + Math.random() * 5.5;
      sp.vz = (baseDirZ * 0.6 + Math.sin(angle) * 0.4) * speed;
      sp.life = 0;
      sp.maxLife = 0.28 + Math.random() * 0.32;
      sp.color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
      this.sparkMesh.setColorAt(idx, _c.setHex(sp.color));
      this.sparkColorsDirty = true;
    }
  }

  /**
   * Spawn twin rooster-tail water roosts for monsoon puddles.
   */
  public spawnWaterSpray(x: number, y: number, z: number, heading: number, count = 12): void {
    if (this.disposed) return;
    const leftX = x - Math.cos(heading) * 1.1;
    const leftZ = z + Math.sin(heading) * 1.1;
    const rightX = x + Math.cos(heading) * 1.1;
    const rightZ = z - Math.sin(heading) * 1.1;

    for (let i = 0; i < count; i++) {
      const isLeft = i % 2 === 0;
      const drop = this.waterSprays[this.waterCursor];
      this.waterCursor = (this.waterCursor + 1) % this.waterSprays.length;
      drop.active = true;
      drop.x = isLeft ? leftX : rightX;
      drop.y = y + 0.1;
      drop.z = isLeft ? leftZ : rightZ;
      const spread = (Math.random() - 0.5) * 2.5;
      const sprayAngle = heading + (isLeft ? -1.35 : 1.35) + spread * 0.2;
      const spd = 3.5 + Math.random() * 5.0;
      drop.vx = Math.sin(sprayAngle) * spd;
      drop.vy = 2.0 + Math.random() * 3.8;
      drop.vz = Math.cos(sprayAngle) * spd;
      drop.life = 0;
      drop.maxLife = 0.35 + Math.random() * 0.25;
      drop.size = 0.14 + Math.random() * 0.14;
    }
  }

  /**
   * Apply collision damage and deformation to a vehicle upon impact.
   */
  public applyCrashDamage(
    vehicle: WorldVehicle,
    impactSpeed: number,
    normalX: number,
    normalZ: number,
    applyHpDamage = false,
  ): void {
    if (this.disposed || impactSpeed < 7.0) return;

    // 1. Audio and Metal Crunch
    const intensity = Math.min(1.2, impactSpeed / 22);
    gameAudio.playMetalCrunch(intensity);
    if (impactSpeed > 14) {
      gameAudio.playGlassShatter(0.75);
    }

    // 2. Physical deformations (clamped so mesh never flips wildly)
    vehicle.deformPitch = THREE.MathUtils.clamp(
      (vehicle.deformPitch || 0) + (Math.random() - 0.5) * 0.14,
      -0.16,
      0.22,
    );
    vehicle.hoodPopped = Math.min(0.9, (vehicle.hoodPopped ?? 0) + 0.38);
    if (vehicle.rig.hoodPivot) {
      vehicle.rig.hoodPivot.rotation.x = -Math.min(0.55, (vehicle.hoodPopped ?? 0) * 0.6);
    }

    // 3. Windshield spiderweb crack on heavy front collisions
    if (impactSpeed > 14 && !vehicle.windshieldCracked) {
      vehicle.windshieldCracked = true;
      if (vehicle.rig.glassMat) {
        vehicle.rig.glassMat.color.setHex(0xe2e8f0);
        vehicle.rig.glassMat.opacity = 0.88;
        vehicle.rig.glassMat.roughness = 0.9;
        vehicle.rig.glassMat.metalness = 0.08;
      }
    }

    // 4. Spark shower
    const contactX = vehicle.x - normalX * 1.5;
    const contactZ = vehicle.z - normalZ * 1.5;
    this.spawnCrashSparks(contactX, vehicle.y + 0.65, contactZ, 20, -normalX, -normalZ);

    vehicle.crashSparkTimer = 0.85;
    if (applyHpDamage) {
      vehicle.hp = Math.max(10, vehicle.hp - Math.round(impactSpeed * 2.2));
    }
  }

  /**
   * Trigger spike strip / sharp road hazard tire blowout (guarded for all 4 tires).
   */
  public triggerTireBlowout(vehicle: WorldVehicle, tire: 'FL' | 'FR' | 'RL' | 'RR'): void {
    if (this.disposed) return;
    if (tire === 'FL' && vehicle.tireBlowoutFL) return;
    if (tire === 'FR' && vehicle.tireBlowoutFR) return;
    if (tire === 'RL' && vehicle.tireBlowoutRL) return;
    if (tire === 'RR' && vehicle.tireBlowoutRR) return;

    gameAudio.playTireBlowout();
    if (tire === 'FL') {
      vehicle.tireBlowoutFL = true;
      vehicle.rig.frontLeftWheel.position.y -= 0.14;
      vehicle.rig.frontLeftWheel.rotation.z += 0.18;
    } else if (tire === 'FR') {
      vehicle.tireBlowoutFR = true;
      vehicle.rig.frontRightWheel.position.y -= 0.14;
      vehicle.rig.frontRightWheel.rotation.z -= 0.18;
    } else if (tire === 'RL') {
      vehicle.tireBlowoutRL = true;
      vehicle.rig.rearLeftWheel.position.y -= 0.14;
    } else if (tire === 'RR') {
      vehicle.tireBlowoutRR = true;
      vehicle.rig.rearRightWheel.position.y -= 0.14;
    }

    this.spawnCrashSparks(vehicle.x, vehicle.y + 0.2, vehicle.z, 16);
  }

  /**
   * Update road dynamics, speed breaker bumps, potholes, auto 2-wheel lean, and wet hydroplaning.
   */
  public update(
    dt: number,
    vehicles: WorldVehicle[],
    playerVehicle: WorldVehicle | null,
    isWetRoad: boolean,
  ): { speedBreakerHit: boolean; hydroplaneActive: boolean } {
    if (this.disposed) return { speedBreakerHit: false, hydroplaneActive: false };

    let speedBreakerHit = false;
    let hydroplaneActive = false;

    // Show puddles only when raining/wet roads
    for (let i = 0; i < this.puddleMeshes.length; i++) {
      this.puddleMeshes[i].visible = isWetRoad;
    }

    // Decay cooldowns
    for (const [id, cd] of this.breakerCooldowns.entries()) {
      if (cd <= dt) this.breakerCooldowns.delete(id);
      else this.breakerCooldowns.set(id, cd - dt);
    }

    // Cull road hazard checks to vehicles within 95m of player vehicle (or active spark trails)
    const refX = playerVehicle?.x ?? 0;
    const refZ = playerVehicle?.z ?? 0;
    const cullSq = 95 * 95;

    for (const v of vehicles) {
      if (v.wrecked) continue;
      const moving = Math.abs(v.speed) > 0.5;
      if (!moving && !(v.crashSparkTimer && v.crashSparkTimer > 0)) continue;

      if (playerVehicle && v !== playerVehicle) {
        const cdx = v.x - refX;
        const cdz = v.z - refZ;
        if (cdx * cdx + cdz * cdz > cullSq) continue;
      }

      // 1. Speed Breaker Detection
      const cd = this.breakerCooldowns.get(v.id) ?? 0;
      if (cd <= 0 && Math.abs(v.speed) > 4.5) {
        for (const b of this.speedBreakers) {
          const dx = v.x - b.x;
          const dz = v.z - b.z;
          const distSq = dx * dx + dz * dz;
          if (distSq < (b.length * 0.5) ** 2 + 4.0) {
            const cosH = Math.cos(b.heading);
            const sinH = Math.sin(b.heading);
            const perpDist = Math.abs(-sinH * dx + cosH * dz);
            const alongDist = Math.abs(cosH * dx + sinH * dz);
            if (perpDist < 1.35 && alongDist < b.length * 0.55) {
              this.breakerCooldowns.set(v.id, 0.85);
              const bumpForce = Math.min(6.8, Math.abs(v.speed) * 0.36);
              v.suspVy = (v.suspVy || 0) + bumpForce;
              v.deformPitch = THREE.MathUtils.clamp((v.deformPitch || 0) + 0.08, -0.16, 0.22);
              gameAudio.playBumpThump(Math.min(1.0, 0.4 + Math.abs(v.speed) / 22));
              if (v === playerVehicle) {
                speedBreakerHit = true;
              }
              break;
            }
          }
        }
      }

      // 2. Road Potholes
      if (Math.abs(v.speed) > 5.0) {
        for (const p of this.potholes) {
          const dx = v.x - p.x;
          const dz = v.z - p.z;
          if (dx * dx + dz * dz < p.radius * p.radius) {
            if (Math.random() < 0.12) {
              v.suspVy = (v.suspVy || 0) + 3.4;
              v.autoLeanRoll = THREE.MathUtils.clamp(
                (v.autoLeanRoll || 0) + (Math.random() - 0.5) * 0.15,
                -0.5,
                0.5,
              );
              gameAudio.playBumpThump(0.55);
              this.spawnCrashSparks(v.x, v.y + 0.1, v.z, 6);
            }
          }
        }
      }

      // 3. Autorickshaw Dynamic 2-Wheel Lean
      if (v.spec.kind === 'rickshaw') {
        const lateralG = v.speed * v.steerAngle * 0.38;
        const targetRoll = THREE.MathUtils.clamp(-lateralG * 0.65, -0.52, 0.52);
        v.autoLeanRoll = THREE.MathUtils.lerp(v.autoLeanRoll ?? 0, targetRoll, Math.min(1, dt * 9));
        v.rig.bodyTilt.rotation.z = v.autoLeanRoll;
      }

      // 4. Monsoon Rain Puddles & Hydroplaning (strictly on wet/rainy roads!)
      let inPuddle = false;
      if (isWetRoad && Math.abs(v.speed) > 6.0) {
        for (const pud of this.puddles) {
          const dx = (v.x - pud.x) / pud.radiusX;
          const dz = (v.z - pud.z) / pud.radiusZ;
          if (dx * dx + dz * dz <= 1.0) {
            inPuddle = true;
            this.spawnWaterSpray(v.x, v.y, v.z, v.heading, 4);
            // Hydroplane grip loss: mild yaw wobble & water drag
            v.heading += Math.sin(v.x * 0.8 + v.z * 0.8) * 0.16 * dt;
            v.speed *= Math.max(0.88, 1 - dt * 0.55);
            if (Math.random() < 0.25) {
              gameAudio.playWaterSplash(0.5);
            }
            break;
          }
        }
      }
      v.puddleHydroplaning = inPuddle;
      if (inPuddle && v === playerVehicle) {
        hydroplaneActive = true;
      }

      // 5. Tire Blowout Drag
      const hasBlowout = v.tireBlowoutFL || v.tireBlowoutFR;
      if (hasBlowout) {
        const pullDir = v.tireBlowoutFL ? 0.08 : -0.08;
        v.heading += pullDir * dt * (v.speed / 10);
        if (Math.abs(v.speed) > 6.0 && Math.random() < 0.4) {
          this.spawnCrashSparks(v.x, v.y + 0.15, v.z, 4);
        }
      }

      // Spark timer decay
      if (v.crashSparkTimer && v.crashSparkTimer > 0) {
        v.crashSparkTimer -= dt;
        if (Math.random() < 0.3) {
          this.spawnCrashSparks(v.x, v.y + 0.4, v.z, 3);
        }
      }
    }

    // 6. Update Instanced Spark Particles (dirty-flag skip when idle)
    let sparkNeedsUpdate = false;
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      if (!sp.active) continue;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.active = false;
        this.sparkMesh.setMatrixAt(i, _zero);
        sparkNeedsUpdate = true;
        continue;
      }
      sp.vy -= 14.5 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.z += sp.vz * dt;
      const groundY = this.getSurfaceHeight(sp.x, sp.z);
      if (sp.y <= groundY) {
        sp.y = groundY + 0.02;
        sp.vy *= -0.35;
        sp.vx *= 0.7;
        sp.vz *= 0.7;
      }
      const scale = 1.0 - sp.life / sp.maxLife;
      _p.set(sp.x, sp.y, sp.z);
      _s.set(scale, scale, scale);
      _m.compose(_p, _q, _s);
      this.sparkMesh.setMatrixAt(i, _m);
      sparkNeedsUpdate = true;
    }
    if (sparkNeedsUpdate) {
      this.sparkMesh.instanceMatrix.needsUpdate = true;
    }
    if (this.sparkColorsDirty && this.sparkMesh.instanceColor) {
      this.sparkMesh.instanceColor.needsUpdate = true;
      this.sparkColorsDirty = false;
    }

    // 7. Update Instanced Water Spray Particles
    let waterNeedsUpdate = false;
    for (let i = 0; i < this.waterSprays.length; i++) {
      const w = this.waterSprays[i];
      if (!w.active) continue;
      w.life += dt;
      if (w.life >= w.maxLife) {
        w.active = false;
        this.waterSprayMesh.setMatrixAt(i, _zero);
        waterNeedsUpdate = true;
        continue;
      }
      w.vy -= 11.0 * dt;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.z += w.vz * dt;
      const progress = w.life / w.maxLife;
      const scale = (1.0 + progress * 1.8) * w.size;
      _p.set(w.x, w.y, w.z);
      _s.set(scale, scale, scale);
      _m.compose(_p, _q, _s);
      this.waterSprayMesh.setMatrixAt(i, _m);
      waterNeedsUpdate = true;
    }
    if (waterNeedsUpdate) {
      this.waterSprayMesh.instanceMatrix.needsUpdate = true;
    }

    return { speedBreakerHit, hydroplaneActive };
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    disposeObject3DResources(this.root);
    this.root.clear();
    this.breakerCooldowns.clear();
    this.puddleMeshes.length = 0;
    this.speedBreakers.length = 0;
    this.potholes.length = 0;
    this.puddles.length = 0;
    this.sparks.length = 0;
    this.waterSprays.length = 0;
  }
}
