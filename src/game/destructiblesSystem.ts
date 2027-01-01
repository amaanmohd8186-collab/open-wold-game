import * as THREE from 'three';

export interface DestructiblePole {
  id: number;
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
  polePivot: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  broken: boolean;
  tiltAngle: number;
  tiltVel: number;
  fallDirX: number;
  fallDirZ: number;
  sparkTimer: number;
}

interface SparkParticle {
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

interface GlassShard {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  avx: number;
  avy: number;
  avz: number;
  life: number;
  maxLife: number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const _zero = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * Destructible 3D roadside lampposts & traffic poles:
 * - Gunfire or vehicle impacts bend & topple the pole with angular momentum
 * - Bulb shatters immediately with pooled crackling electric sparks + bouncing glass shards
 * - Cleanly resets when player leaves the city or calls resetAll()
 */
export class DestructiblesSystem {
  public readonly root = new THREE.Group();
  public readonly poles: DestructiblePole[] = [];
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly sparks: SparkParticle[] = [];
  private sparkCursor = 0;

  private readonly glassMesh: THREE.InstancedMesh;
  private readonly shards: GlassShard[] = [];
  private glassCursor = 0;

  private readonly poleMat: THREE.MeshStandardMaterial;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private disposed = false;

  constructor(getSurfaceHeight: (x: number, z: number) => number, isTouchDevice: boolean) {
    this.root.name = 'DestructiblesSystem';
    this.getSurfaceHeight = getSurfaceHeight;

    this.poleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.38,
      metalness: 0.84,
    });
    this.mats.push(this.poleMat);

    const baseGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.48, 8);
    const shaftGeo = new THREE.CylinderGeometry(0.068, 0.1, 4.9, 8);
    const armGeo = new THREE.BoxGeometry(0.08, 0.08, 1.35);
    const hoodGeo = new THREE.BoxGeometry(0.32, 0.14, 0.52);
    const bulbGeo = new THREE.BoxGeometry(0.24, 0.07, 0.4);
    this.geos.push(baseGeo, shaftGeo, armGeo, hoodGeo, bulbGeo);

    // Place 24 destructible lampposts cleanly along mainland sidewalks
    const spots: Array<[number, number, number]> = [
      // Ocean Drive (x = 76)
      [68.4, -56, Math.PI * 0.5],
      [68.4, -18, Math.PI * 0.5],
      [68.4, 18, Math.PI * 0.5],
      [68.4, 56, Math.PI * 0.5],
      [83.6, -56, -Math.PI * 0.5],
      [83.6, -18, -Math.PI * 0.5],
      [83.6, 18, -Math.PI * 0.5],
      [83.6, 56, -Math.PI * 0.5],
      // Central Ave (x = 38 & -38)
      [31.4, -54, Math.PI * 0.5],
      [31.4, -14, Math.PI * 0.5],
      [31.4, 14, Math.PI * 0.5],
      [31.4, 54, Math.PI * 0.5],
      [-31.4, -54, -Math.PI * 0.5],
      [-31.4, -14, -Math.PI * 0.5],
      [-31.4, 14, -Math.PI * 0.5],
      [-31.4, 54, -Math.PI * 0.5],
      // Horizontal avenues (z = -38 & 38)
      [-56, -31.4, Math.PI],
      [-16, -31.4, Math.PI],
      [16, -31.4, Math.PI],
      [56, -31.4, Math.PI],
      [-56, 31.4, 0],
      [-16, 31.4, 0],
      [16, 31.4, 0],
      [56, 31.4, 0],
    ];

    spots.forEach(([x, z, ry], id) => {
      const y = getSurfaceHeight(x, z);
      const group = new THREE.Group();
      group.position.set(x, y, z);

      const base = new THREE.Mesh(baseGeo, this.poleMat);
      base.position.y = 0.24;
      group.add(base);

      const polePivot = new THREE.Group();
      polePivot.position.y = 0.16;

      const shaft = new THREE.Mesh(shaftGeo, this.poleMat);
      shaft.position.y = 2.45;
      shaft.rotation.y = ry;

      const arm = new THREE.Mesh(armGeo, this.poleMat);
      arm.position.set(Math.sin(ry) * 0.62, 4.82, Math.cos(ry) * 0.62);
      arm.rotation.y = ry;

      const hood = new THREE.Mesh(hoodGeo, this.poleMat);
      hood.position.set(Math.sin(ry) * 1.18, 4.74, Math.cos(ry) * 1.18);
      hood.rotation.y = ry;

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xffd27d,
        emissiveIntensity: 0.35,
        roughness: 0.18,
      });
      this.mats.push(bulbMat);
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.sin(ry) * 1.18, 4.65, Math.cos(ry) * 1.18);
      bulb.rotation.y = ry;

      polePivot.add(shaft, arm, hood, bulb);
      group.add(polePivot);
      this.root.add(group);

      this.poles.push({
        id,
        x,
        y,
        z,
        group,
        polePivot,
        bulbMat,
        broken: false,
        tiltAngle: 0,
        tiltVel: 0,
        fallDirX: 1,
        fallDirZ: 0,
        sparkTimer: 0,
      });
    });

    // Pooled electric sparks
    const sparkCap = isTouchDevice ? 48 : 96;
    const sparkGeo = new THREE.BoxGeometry(0.055, 0.055, 0.19);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    this.geos.push(sparkGeo);
    this.mats.push(sparkMat);
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCap);
    this.sparkMesh.frustumCulled = false;
    for (let i = 0; i < sparkCap; i++) {
      this.sparks.push({ active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.5, color: 0x38bdf8 });
      this.sparkMesh.setMatrixAt(i, _zero);
    }
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.sparkMesh);

    // Pooled flying glass shards
    const glassCap = isTouchDevice ? 36 : 72;
    const glassGeo = new THREE.TetrahedronGeometry(0.095, 0);
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.18,
      metalness: 0.9,
      roughness: 0.08,
      transparent: true,
      opacity: 0.85,
    });
    this.geos.push(glassGeo);
    this.mats.push(glassMat);
    this.glassMesh = new THREE.InstancedMesh(glassGeo, glassMat, glassCap);
    this.glassMesh.frustumCulled = false;
    for (let i = 0; i < glassCap; i++) {
      this.shards.push({
        active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0, life: 0, maxLife: 1.8,
      });
      this.glassMesh.setMatrixAt(i, _zero);
    }
    this.glassMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.glassMesh);
  }

  public hitAt(x: number, y: number, z: number, radius: number, impulseX: number, impulseZ: number): boolean {
    let brokeAny = false;
    const len = Math.hypot(impulseX, impulseZ) || 1;
    const dxN = impulseX / len;
    const dzN = impulseZ / len;

    for (let i = 0; i < this.poles.length; i++) {
      const p = this.poles[i];
      if (p.broken) continue;
      if (Math.hypot(p.x - x, p.z - z) < radius && y >= p.y - 0.5 && y <= p.y + 5.8) {
        p.broken = true;
        p.fallDirX = dxN;
        p.fallDirZ = dzN;
        p.tiltVel = 2.6 + Math.min(3.4, len * 0.14);
        p.sparkTimer = 2.6;
        p.bulbMat.emissiveIntensity = 0;
        p.bulbMat.color.setHex(0x1e293b);
        this.spawnSparks(p.x, p.y + 0.5, p.z, 18);
        this.spawnGlass(p.x + dxN * 0.6, p.y + 4.4, p.z + dzN * 0.6, 12);
        brokeAny = true;
      }
    }
    return brokeAny;
  }

  public checkBulletHit(bx: number, by: number, bz: number, vx: number, vz: number): boolean {
    return this.hitAt(bx, by, bz, 0.55, vx, vz);
  }

  public checkVehicleCollision(vx: number, vy: number, vz: number, speedX: number, speedZ: number): boolean {
    if (Math.hypot(speedX, speedZ) < 3.5) return false;
    return this.hitAt(vx, vy + 1.0, vz, 1.55, speedX, speedZ);
  }

  public spawnSparks(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const s = this.sparks[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % this.sparks.length;
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 6.8;
      s.active = true;
      s.x = x; s.y = y; s.z = z;
      s.vx = Math.cos(ang) * spd;
      s.vy = 2.2 + Math.random() * 5.2;
      s.vz = Math.sin(ang) * spd;
      s.life = 0;
      s.maxLife = 0.25 + Math.random() * 0.35;
      s.color = i % 2 === 0 ? 0x38bdf8 : 0xfef08a;
    }
  }

  public spawnGlass(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const g = this.shards[this.glassCursor];
      this.glassCursor = (this.glassCursor + 1) % this.shards.length;
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.5;
      g.active = true;
      g.x = x; g.y = y; g.z = z;
      g.vx = Math.cos(ang) * spd;
      g.vy = 0.8 + Math.random() * 2.8;
      g.vz = Math.sin(ang) * spd;
      g.rx = Math.random() * 6; g.ry = Math.random() * 6; g.rz = Math.random() * 6;
      g.avx = (Math.random() - 0.5) * 14;
      g.avy = (Math.random() - 0.5) * 14;
      g.avz = (Math.random() - 0.5) * 14;
      g.life = 0;
      g.maxLife = 1.6 + Math.random() * 0.8;
    }
  }

  public update(dt: number, visible: boolean, nightFactor: number): void {
    if (this.disposed) return;
    this.root.visible = visible;
    if (!visible) return;

    for (let i = 0; i < this.poles.length; i++) {
      const p = this.poles[i];
      if (!p.broken) {
        p.bulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 2.2, nightFactor);
        continue;
      }
      if (p.tiltAngle < 1.48) {
        p.tiltVel += 9.8 * dt;
        p.tiltAngle = Math.min(1.48, p.tiltAngle + p.tiltVel * dt);
        if (p.tiltAngle >= 1.48) {
          this.spawnGlass(p.x + p.fallDirX * 4.5, p.y + 0.35, p.z + p.fallDirZ * 4.5, 8);
          this.spawnSparks(p.x + p.fallDirX * 4.5, p.y + 0.35, p.z + p.fallDirZ * 4.5, 10);
        }
        const axisAngle = Math.atan2(p.fallDirX, p.fallDirZ);
        p.polePivot.rotation.set(Math.cos(axisAngle) * p.tiltAngle, 0, -Math.sin(axisAngle) * p.tiltAngle);
      }
      if (p.sparkTimer > 0) {
        p.sparkTimer -= dt;
        if (Math.random() < dt * 7.5) {
          this.spawnSparks(p.x, p.y + 0.42, p.z, 3);
        }
      }
    }

    // Update electric sparks
    let sparkDirty = false;
    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      sparkDirty = true;
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.active = false;
        this.sparkMesh.setMatrixAt(i, _zero);
        continue;
      }
      s.vy -= 14 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      const gy = this.getSurfaceHeight(s.x, s.z) + 0.04;
      if (s.y < gy) {
        s.y = gy;
        s.vy = Math.abs(s.vy) * 0.4;
      }
      const fade = 1 - s.life / s.maxLife;
      _p.set(s.x, s.y, s.z);
      _e.set(Math.atan2(s.vy, Math.hypot(s.vx, s.vz)), Math.atan2(s.vx, s.vz), 0);
      _q.setFromEuler(_e);
      _s.set(fade, fade, fade * 1.4);
      _m.compose(_p, _q, _s);
      this.sparkMesh.setMatrixAt(i, _m);
      _c.setHex(s.color);
      this.sparkMesh.setColorAt(i, _c);
    }
    if (sparkDirty) {
      this.sparkMesh.instanceMatrix.needsUpdate = true;
      if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
    }

    // Update bouncing glass shards
    let glassDirty = false;
    for (let i = 0; i < this.shards.length; i++) {
      const g = this.shards[i];
      if (!g.active) continue;
      glassDirty = true;
      g.life += dt;
      if (g.life >= g.maxLife) {
        g.active = false;
        this.glassMesh.setMatrixAt(i, _zero);
        continue;
      }
      g.vy -= 16 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      const gy = this.getSurfaceHeight(g.x, g.z) + 0.04;
      if (g.y < gy) {
        g.y = gy;
        g.vy = Math.abs(g.vy) * 0.35;
        g.vx *= 0.65;
        g.vz *= 0.65;
      }
      g.rx += g.avx * dt;
      g.ry += g.avy * dt;
      g.rz += g.avz * dt;
      const fade = g.life > g.maxLife * 0.7 ? (1 - g.life / g.maxLife) / 0.3 : 1;
      _p.set(g.x, g.y, g.z);
      _e.set(g.rx, g.ry, g.rz);
      _q.setFromEuler(_e);
      _s.set(fade, fade, fade);
      _m.compose(_p, _q, _s);
      this.glassMesh.setMatrixAt(i, _m);
    }
    if (glassDirty) {
      this.glassMesh.instanceMatrix.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
