import * as THREE from 'three';
import { gameAudio } from './audio';
import type { WorldVehicle } from './world';

export interface StuntRamp {
  x: number;
  z: number;
  heading: number;
  length: number;
  height: number;
}

interface GulalCloudParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  colorHex: number;
  life: number;
  maxLife: number;
  scale: number;
}

interface DiwaliPatakaProjectile {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuseTimer: number;
}

interface PatakaSpark {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  colorHex: number;
  life: number;
  maxLife: number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _zero = new THREE.Matrix4().makeScale(0, 0, 0);

const GULAL_PALETTE = [
  0xec4899, // Hot Pink
  0xf97316, // Saffron Orange
  0x06b6d4, // Sky Cyan
  0x84cc16, // Lime Green
  0x8b5cf6, // Royal Violet
  0xfacc15, // Golden Yellow
];

/**
 * Bollywood Stunts & Festive Combat System:
 * - 6 High-velocity stunt ramps with 0.35x cinematic slow-mo, mid-air barrel rolls & Bollywood fanfare
 * - Holi Gulal powder cannon blasting high-pressure clouds in vivid Indian festival colors
 * - Diwali Pataka Sutli Bombs & rockets with crackling fuses, huge booms & spark shockwaves
 */
export class BollywoodStuntsAndCombatSystem {
  public readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;

  // Stunt Ramps
  public readonly ramps: StuntRamp[] = [
    { x: 12, z: 8, heading: 0.15, length: 7.5, height: 2.2 },
    { x: 65, z: -55, heading: 1.57, length: 8.0, height: 2.4 },
    { x: -85, z: 35, heading: -0.85, length: 7.2, height: 2.1 },
    { x: 110, z: 75, heading: 2.3, length: 8.5, height: 2.5 },
    { x: -40, z: -70, heading: -2.1, length: 7.5, height: 2.2 },
    { x: -115, z: -10, heading: 0.4, length: 8.0, height: 2.3 },
  ];

  // Active Stunt Jump State
  public stuntActive = false;
  public stuntAirTime = 0;
  public stuntStartX = 0;
  public stuntStartZ = 0;
  public stuntRollAngle = 0;
  private rampCooldown = 0;

  // Gulal Cloud Particles (Instanced)
  private readonly gulalMesh: THREE.InstancedMesh;
  private readonly gulalParticles: GulalCloudParticle[] = [];
  private gulalCursor = 0;

  // Diwali Pataka Projectiles & Sparks
  private readonly patakas: DiwaliPatakaProjectile[] = [];
  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly patakaSparks: PatakaSpark[] = [];
  private sparkCursor = 0;

  constructor(getSurfaceHeight: (x: number, z: number) => number) {
    this.root.name = 'BollywoodStuntsAndCombatSystem';
    this.getSurfaceHeight = getSurfaceHeight;

    // 1. Build Stunt Ramps 3D Models
    const yellowMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.4,
      roughness: 0.35,
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.75,
    });
    const neonArrowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
    });

    for (const r of this.ramps) {
      const g = new THREE.Group();
      // Wedge geometry for smooth ramp launch
      const rampGeo = new THREE.BoxGeometry(3.6, r.height, r.length);
      rampGeo.rotateX(0.24); // Inclined ramp surface
      const rampMesh = new THREE.Mesh(rampGeo, yellowMat);
      rampMesh.position.y = r.height * 0.45;
      g.add(rampMesh);

      // Warning chevron side rails
      const railGeo = new THREE.BoxGeometry(0.25, 0.4, r.length);
      const railL = new THREE.Mesh(railGeo, blackMat);
      railL.position.set(-1.75, r.height * 0.55, 0);
      railL.rotation.x = 0.24;
      const railR = new THREE.Mesh(railGeo, blackMat);
      railR.position.set(1.75, r.height * 0.55, 0);
      railR.rotation.x = 0.24;
      g.add(railL, railR);

      // Glowing Cyan Arrow Chevron Decal
      const arrowGeo = new THREE.ConeGeometry(0.65, 1.4, 3);
      arrowGeo.rotateX(-Math.PI / 2);
      const arrow = new THREE.Mesh(arrowGeo, neonArrowMat);
      arrow.position.set(0, r.height * 0.5 + 0.1, 0.8);
      g.add(arrow);

      const gy = this.getSurfaceHeight(r.x, r.z);
      g.position.set(r.x, gy, r.z);
      g.rotation.y = r.heading;
      this.root.add(g);
    }

    // 2. Build Gulal Powder Particles (96 max)
    const gulalGeo = new THREE.DodecahedronGeometry(0.35, 1);
    const gulalMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      roughness: 0.95,
      transparent: true,
      opacity: 0.75,
    });
    this.gulalMesh = new THREE.InstancedMesh(gulalGeo, gulalMat, 96);
    this.gulalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 96; i++) {
      this.gulalMesh.setMatrixAt(i, _zero);
      this.gulalParticles.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        colorHex: 0xec4899,
        life: 0,
        maxLife: 1.2,
        scale: 1,
      });
    }
    this.gulalMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.gulalMesh);

    // 3. Build Diwali Pataka Sparks (128 max)
    const sparkGeo = new THREE.SphereGeometry(0.12, 5, 5);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      blending: THREE.AdditiveBlending,
    });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, 128);
    this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 128; i++) {
      this.sparkMesh.setMatrixAt(i, _zero);
      this.patakaSparks.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        colorHex: 0xfef08a,
        life: 0,
        maxLife: 0.7,
      });
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.sparkMesh);
  }

  /**
   * Shoot a high-pressure cloud plume of Holi Gulal powder.
   */
  public fireGulalCannon(originX: number, originY: number, originZ: number, heading: number): void {
    gameAudio.playGulalBurst();
    const color = GULAL_PALETTE[Math.floor(Math.random() * GULAL_PALETTE.length)];

    for (let i = 0; i < 20; i++) {
      const p = this.gulalParticles[this.gulalCursor];
      this.gulalCursor = (this.gulalCursor + 1) % this.gulalParticles.length;
      p.active = true;
      p.x = originX + (Math.random() - 0.5) * 0.3;
      p.y = originY + 0.8 + (Math.random() - 0.5) * 0.3;
      p.z = originZ + (Math.random() - 0.5) * 0.3;
      const spread = (Math.random() - 0.5) * 0.65;
      const spd = 8.5 + Math.random() * 8.0;
      p.vx = Math.sin(heading + spread) * spd;
      p.vy = 2.2 + Math.random() * 3.5;
      p.vz = Math.cos(heading + spread) * spd;
      p.colorHex = color;
      p.life = 0;
      p.maxLife = 0.85 + Math.random() * 0.55;
      p.scale = 0.6 + Math.random() * 0.8;
    }
  }

  /**
   * Throw a Diwali Pataka Sutli Bomb firecracker.
   */
  public throwDiwaliPataka(originX: number, originY: number, originZ: number, dirX: number, dirZ: number): void {
    gameAudio.playTone(2200, 0.08, 'sawtooth', 0.14, 0); // Lighting fuse sound
    this.patakas.push({
      active: true,
      x: originX,
      y: originY + 1.2,
      z: originZ,
      vx: dirX * 16 + (Math.random() - 0.5) * 2,
      vy: 6.5,
      vz: dirZ * 16 + (Math.random() - 0.5) * 2,
      fuseTimer: 1.25,
    });
  }

  private detonatePataka(x: number, y: number, z: number): void {
    gameAudio.playPatakaBlast();
    // Spawn 28 sparkling colorful star embers
    for (let i = 0; i < 28; i++) {
      const sp = this.patakaSparks[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % this.patakaSparks.length;
      sp.active = true;
      sp.x = x;
      sp.y = y + 0.2;
      sp.z = z;
      const angle = Math.random() * Math.PI * 2;
      const spd = 6.0 + Math.random() * 9.5;
      sp.vx = Math.cos(angle) * spd;
      sp.vy = 3.5 + Math.random() * 6.5;
      sp.vz = Math.sin(angle) * spd;
      sp.colorHex = GULAL_PALETTE[i % GULAL_PALETTE.length];
      sp.life = 0;
      sp.maxLife = 0.45 + Math.random() * 0.35;
    }
  }

  /**
   * Update Stunt Ramps, Aerial Roll Physics, Gulal Clouds & Diwali Patakas.
   */
  public update(
    dt: number,
    playerVehicle: WorldVehicle | null,
    rollInput: number, // -1 (left), +1 (right)
  ): {
    slowMoScale: number;
    stuntToast: string | null;
    stuntCash: number;
    stuntHud: {
      active: boolean;
      airTimeSec: number;
      distanceM: number;
      rating: string;
      rotationRoll: number;
    } | null;
  } {
    let slowMoScale = 1.0;
    let stuntToast: string | null = null;
    let stuntCash = 0;
    let stuntHud = null;

    if (this.rampCooldown > 0) this.rampCooldown = Math.max(0, this.rampCooldown - dt);

    // 1. Stunt Ramp Launch Detection
    if (playerVehicle && Math.abs(playerVehicle.speed) > 16.0 && this.rampCooldown <= 0 && !this.stuntActive) {
      for (const r of this.ramps) {
        const dx = playerVehicle.x - r.x;
        const dz = playerVehicle.z - r.z;
        if (dx * dx + dz * dz < 4.5 * 4.5) {
          // Launch into stunt jump!
          this.stuntActive = true;
          this.stuntAirTime = 0;
          this.stuntStartX = playerVehicle.x;
          this.stuntStartZ = playerVehicle.z;
          this.stuntRollAngle = 0;
          this.rampCooldown = 4.0;
          playerVehicle.vy = Math.max(9.5, Math.abs(playerVehicle.speed) * 0.45);
          gameAudio.playBollywoodHorn();
          break;
        }
      }
    }

    // 2. Process Aerial Stunt Flight & Barrel Roll
    if (this.stuntActive && playerVehicle) {
      this.stuntAirTime += dt;
      slowMoScale = 0.35; // Cinematic Bollywood Slow-Mo!

      // Mid-Air Barrel Roll Key Controls
      if (Math.abs(rollInput) > 0.1) {
        this.stuntRollAngle += rollInput * dt * 4.8;
        playerVehicle.flipRoll = this.stuntRollAngle;
        playerVehicle.rig.bodyTilt.rotation.z = this.stuntRollAngle;
      }

      const gy = this.getSurfaceHeight(playerVehicle.x, playerVehicle.z);
      const isLanded = playerVehicle.y <= gy + 0.4 && this.stuntAirTime > 0.65;

      const dx = playerVehicle.x - this.stuntStartX;
      const dz = playerVehicle.z - this.stuntStartZ;
      const distance = Math.round(Math.sqrt(dx * dx + dz * dz));

      stuntHud = {
        active: true,
        airTimeSec: Number(this.stuntAirTime.toFixed(1)),
        distanceM: distance,
        rating: distance > 60 ? 'BOLLYWOOD BLOCKBUSTER!' : 'FILMI STUNT JUMP!',
        rotationRoll: Math.round((this.stuntRollAngle * 180) / Math.PI),
      };

      if (isLanded) {
        this.stuntActive = false;
        playerVehicle.flipRoll = 0;
        playerVehicle.rig.bodyTilt.rotation.z = 0;

        if (distance > 70 || this.stuntAirTime > 2.8) {
          stuntToast = `BOLLYWOOD BLOCKBUSTER! ${distance}m Air Time! +$3,500`;
          stuntCash = 3500;
        } else if (distance > 45 || this.stuntAirTime > 1.8) {
          stuntToast = `DILWALE DHAMAKA JUMP! ${distance}m · +$2,000`;
          stuntCash = 2000;
        } else {
          stuntToast = `CLEAN FILMI STUNT! ${distance}m · +$1,000`;
          stuntCash = 1000;
        }
        gameAudio.playBollywoodHorn();
      }
    }

    // 3. Update Gulal Cloud Particles
    let gulalNeedsUpdate = false;
    for (let i = 0; i < this.gulalParticles.length; i++) {
      const p = this.gulalParticles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this.gulalMesh.setMatrixAt(i, _zero);
        gulalNeedsUpdate = true;
        continue;
      }
      p.vx *= 0.94; // air resistance
      p.vz *= 0.94;
      p.vy += 0.4 * dt; // gentle rise
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const progress = p.life / p.maxLife;
      const scale = p.scale * (0.8 + progress * 2.2);
      _p.set(p.x, p.y, p.z);
      _s.set(scale, scale, scale);
      _m.compose(_p, _q, _s);
      this.gulalMesh.setMatrixAt(i, _m);
      gulalNeedsUpdate = true;
    }
    if (gulalNeedsUpdate) {
      this.gulalMesh.instanceMatrix.needsUpdate = true;
    }

    // 4. Update Diwali Pataka Projectiles
    for (let i = this.patakas.length - 1; i >= 0; i--) {
      const pataka = this.patakas[i];
      pataka.fuseTimer -= dt;
      pataka.vy -= 16.0 * dt;
      pataka.x += pataka.vx * dt;
      pataka.y += pataka.vy * dt;
      pataka.z += pataka.vz * dt;

      const gy = this.getSurfaceHeight(pataka.x, pataka.z);
      if (pataka.y <= gy) {
        pataka.y = gy + 0.1;
        pataka.vy *= -0.35;
        pataka.vx *= 0.7;
        pataka.vz *= 0.7;
      }

      if (pataka.fuseTimer <= 0) {
        this.detonatePataka(pataka.x, pataka.y, pataka.z);
        this.patakas.splice(i, 1);
      }
    }

    // 5. Update Pataka Sparks
    let sparkNeedsUpdate = false;
    for (let i = 0; i < this.patakaSparks.length; i++) {
      const sp = this.patakaSparks[i];
      if (!sp.active) continue;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.active = false;
        this.sparkMesh.setMatrixAt(i, _zero);
        sparkNeedsUpdate = true;
        continue;
      }
      sp.vy -= 14.0 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.z += sp.vz * dt;
      const scale = (1.0 - sp.life / sp.maxLife) * 1.2;
      _p.set(sp.x, sp.y, sp.z);
      _s.set(scale, scale, scale);
      _m.compose(_p, _q, _s);
      this.sparkMesh.setMatrixAt(i, _m);
      sparkNeedsUpdate = true;
    }
    if (sparkNeedsUpdate) {
      this.sparkMesh.instanceMatrix.needsUpdate = true;
    }

    return { slowMoScale, stuntToast, stuntCash, stuntHud };
  }

  public dispose(): void {
    this.ramps.length = 0;
    this.gulalParticles.length = 0;
    this.patakas.length = 0;
    this.patakaSparks.length = 0;
  }
}
