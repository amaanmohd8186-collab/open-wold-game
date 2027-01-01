import * as THREE from 'three';
import type { WeatherType } from './types';

interface CloudCluster {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  speed: number;
  puffCount: number;
  baseIdx: number;
}

interface SmokePuff {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  grow: number;
  life: number;
  maxLife: number;
  tint: number;
}

interface DebrisChunk {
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
  scale: number;
  life: number;
  maxLife: number;
  color: number;
}

interface SplashRing {
  active: boolean;
  x: number;
  y: number;
  z: number;
  life: number;
  maxLife: number;
  maxRadius: number;
}

export interface VolumetricWeatherUpdateInput {
  dt: number;
  elapsed: number;
  visible: boolean;
  isIndoors: boolean;
  playerX: number;
  playerZ: number;
  weather: WeatherType;
  wetness: number;
  windStrength: number;
  nightFactor: number;
  lightningFlash: number;
  getSurfaceHeight: (x: number, z: number) => number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const _zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);

function hash(n: number): number {
  const s = Math.sin(n * 91.345 + 17.13) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Pooled volumetric 3D weather & impact FX system (zero per-frame GC allocations):
 * - Multi-layered billowing 3D cloud decks with storm-darkening underbellies & lightning glow
 * - Expanding 3D raindrop splash rings on roads/rooftops
 * - Pooled volumetric 3D smoke spheres (explosions, hits, exhaust, tire water spray)
 * - Pooled tumbling 3D debris shards (concrete, timber, sparks, rubble)
 */
export class VolumetricWeatherFX {
  public readonly root = new THREE.Group();
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  // Multi-layer 3D clouds
  private readonly cloudMesh: THREE.InstancedMesh;
  private readonly cloudMat: THREE.MeshStandardMaterial;
  private readonly clusters: CloudCluster[] = [];
  private readonly totalCloudPuffs: number;

  // Volumetric 3D smoke / spray pool
  private readonly smokeMesh: THREE.InstancedMesh;
  private readonly smokeMat: THREE.MeshStandardMaterial;
  private readonly smokePool: SmokePuff[] = [];
  private smokeCursor = 0;

  // Tumbling 3D debris chunk pool
  private readonly debrisMesh: THREE.InstancedMesh;
  private readonly debrisMat: THREE.MeshStandardMaterial;
  private readonly debrisPool: DebrisChunk[] = [];
  private debrisCursor = 0;

  // Road rain-splash rings
  private readonly splashMesh: THREE.InstancedMesh;
  private readonly splashMat: THREE.MeshBasicMaterial;
  private readonly splashPool: SplashRing[] = [];
  private splashCursor = 0;
  private splashAccum = 0;

  private disposed = false;

  constructor(isTouchDevice: boolean, isSoftwareGl: boolean) {
    this.root.name = 'VolumetricWeatherFX';
    const isLite = isTouchDevice || isSoftwareGl;

    // --------------------------------------------------------------
    // 1. Billowing Multi-Layer 3D Cloud Decks
    // --------------------------------------------------------------
    const clusterCount = isLite ? 12 : 24;
    let totalPuffs = 0;
    for (let i = 0; i < clusterCount; i++) {
      const puffs = isLite ? 4 : 5 + (i % 3);
      this.clusters.push({
        x: (hash(i * 7.1) - 0.5) * 440,
        y: 66 + (i % 3) * 18 + hash(i * 11.3) * 10,
        z: (hash(i * 13.7) - 0.5) * 440,
        scaleX: 14 + hash(i * 3.3) * 16,
        scaleY: 4.8 + hash(i * 5.9) * 4.5,
        scaleZ: 12 + hash(i * 9.7) * 14,
        speed: 1.6 + (i % 3) * 1.15 + hash(i * 2.1) * 1.2,
        puffCount: puffs,
        baseIdx: totalPuffs,
      });
      totalPuffs += puffs;
    }
    this.totalCloudPuffs = totalPuffs;

    const cloudGeo = new THREE.IcosahedronGeometry(1, 1);
    this.geos.push(cloudGeo);
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.mats.push(this.cloudMat);
    this.cloudMesh = new THREE.InstancedMesh(cloudGeo, this.cloudMat, totalPuffs);
    this.cloudMesh.frustumCulled = false;
    this.root.add(this.cloudMesh);

    // --------------------------------------------------------------
    // 2. Volumetric 3D Smoke & Water-Spray Pool
    // --------------------------------------------------------------
    const smokeCap = isLite ? 48 : 96;
    const smokeGeo = new THREE.DodecahedronGeometry(0.45, 1);
    this.geos.push(smokeGeo);
    this.smokeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    this.mats.push(this.smokeMat);
    this.smokeMesh = new THREE.InstancedMesh(smokeGeo, this.smokeMat, smokeCap);
    this.smokeMesh.frustumCulled = false;
    for (let i = 0; i < smokeCap; i++) {
      this.smokePool.push({
        active: false, x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0, scale: 0.01, grow: 1,
        life: 0, maxLife: 1, tint: 0x94a3b8,
      });
      this.smokeMesh.setMatrixAt(i, _zeroMat);
    }
    this.smokeMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.smokeMesh);

    // --------------------------------------------------------------
    // 3. Tumbling 3D Debris Chunks Pool
    // --------------------------------------------------------------
    const debrisCap = isLite ? 36 : 72;
    const debrisGeo = new THREE.BoxGeometry(0.24, 0.14, 0.2);
    this.geos.push(debrisGeo);
    this.debrisMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.22,
    });
    this.mats.push(this.debrisMat);
    this.debrisMesh = new THREE.InstancedMesh(debrisGeo, this.debrisMat, debrisCap);
    this.debrisMesh.frustumCulled = false;
    for (let i = 0; i < debrisCap; i++) {
      this.debrisPool.push({
        active: false, x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0,
        avx: 0, avy: 0, avz: 0, scale: 1,
        life: 0, maxLife: 1.8, color: 0x64748b,
      });
      this.debrisMesh.setMatrixAt(i, _zeroMat);
    }
    this.debrisMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.debrisMesh);

    // --------------------------------------------------------------
    // 4. Road Rain-Splash Rings Pool
    // --------------------------------------------------------------
    const splashCap = isLite ? 32 : 68;
    const splashGeo = new THREE.RingGeometry(0.68, 0.96, 14);
    splashGeo.rotateX(-Math.PI / 2);
    this.geos.push(splashGeo);
    this.splashMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mats.push(this.splashMat);
    this.splashMesh = new THREE.InstancedMesh(splashGeo, this.splashMat, splashCap);
    this.splashMesh.frustumCulled = false;
    for (let i = 0; i < splashCap; i++) {
      this.splashPool.push({ active: false, x: 0, y: -999, z: 0, life: 0, maxLife: 0.5, maxRadius: 0.35 });
      this.splashMesh.setMatrixAt(i, _zeroMat);
    }
    this.splashMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.splashMesh);
  }

  public spawnExplosionFX(x: number, y: number, z: number, intensity = 1): void {
    const puffCount = Math.min(18, Math.round(10 * intensity));
    for (let i = 0; i < puffCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (1.5 + Math.random() * 5.2) * intensity;
      const isFire = i < puffCount * 0.42;
      this.spawnSmokePuff(
        x + (Math.random() - 0.5) * 1.4,
        y + 0.4 + Math.random() * 0.9,
        z + (Math.random() - 0.5) * 1.4,
        Math.cos(ang) * spd * 0.65,
        2.4 + Math.random() * 4.2,
        Math.sin(ang) * spd * 0.65,
        isFire ? 0.95 : 1.15,
        isFire ? 1.8 : 2.3,
        isFire ? 0.52 + Math.random() * 0.25 : 1.4 + Math.random() * 0.9,
        isFire ? (i % 2 === 0 ? 0xf97316 : 0xfacc15) : 0x334155,
      );
    }

    const chunkCount = Math.min(16, Math.round(9 * intensity));
    for (let i = 0; i < chunkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (4.5 + Math.random() * 9.5) * intensity;
      this.spawnDebrisChunk(
        x, y + 0.6, z,
        Math.cos(ang) * spd,
        5.5 + Math.random() * 7.5,
        Math.sin(ang) * spd,
        0.8 + Math.random() * 1.15,
        i % 3 === 0 ? 0x1e293b : i % 3 === 1 ? 0x64748b : 0xb45309,
      );
    }
  }

  public spawnImpactFX(x: number, y: number, z: number): void {
    this.spawnSmokePuff(
      x, y + 0.08, z,
      (Math.random() - 0.5) * 1.2,
      1.1 + Math.random() * 1.2,
      (Math.random() - 0.5) * 1.2,
      0.32, 1.35, 0.45,
      0x94a3b8,
    );
    for (let i = 0; i < 2; i++) {
      this.spawnDebrisChunk(
        x, y + 0.1, z,
        (Math.random() - 0.5) * 5.2,
        2.6 + Math.random() * 3.4,
        (Math.random() - 0.5) * 5.2,
        0.38 + Math.random() * 0.28,
        0x78716c,
      );
    }
  }

  public spawnTireSpray(x: number, y: number, z: number, vx: number, vz: number): void {
    this.spawnSmokePuff(
      x + (Math.random() - 0.5) * 0.45,
      y + 0.18,
      z + (Math.random() - 0.5) * 0.45,
      -vx * 0.18 + (Math.random() - 0.5) * 1.5,
      0.95 + Math.random() * 1.15,
      -vz * 0.18 + (Math.random() - 0.5) * 1.5,
      0.42, 1.85, 0.52,
      0xcbd5e1,
    );
  }

  private spawnSmokePuff(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    scale: number, grow: number, maxLife: number, tint: number,
  ): void {
    const s = this.smokePool[this.smokeCursor];
    this.smokeCursor = (this.smokeCursor + 1) % this.smokePool.length;
    s.active = true;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.scale = scale; s.grow = grow;
    s.life = 0; s.maxLife = maxLife; s.tint = tint;
  }

  private spawnDebrisChunk(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    scale: number, color: number,
  ): void {
    const d = this.debrisPool[this.debrisCursor];
    this.debrisCursor = (this.debrisCursor + 1) % this.debrisPool.length;
    d.active = true;
    d.x = x; d.y = y; d.z = z;
    d.vx = vx; d.vy = vy; d.vz = vz;
    d.rx = Math.random() * 6; d.ry = Math.random() * 6; d.rz = Math.random() * 6;
    d.avx = (Math.random() - 0.5) * 12;
    d.avy = (Math.random() - 0.5) * 12;
    d.avz = (Math.random() - 0.5) * 12;
    d.scale = scale; d.life = 0; d.maxLife = 1.65 + Math.random() * 0.7;
    d.color = color;
  }

  public update(input: VolumetricWeatherUpdateInput): void {
    if (this.disposed) return;
    this.root.visible = input.visible;
    if (!input.visible) return;

    const { dt, playerX, playerZ, weather, windStrength, nightFactor, lightningFlash, getSurfaceHeight } = input;
    const isStorm = weather === 'storm';
    const isRain = weather === 'rain' || isStorm;
    const cloudScaleBoost = isStorm ? 1.38 : isRain ? 1.22 : 0.92;

    // 1. Update billowing multi-layer 3D clouds around player
    this.cloudMesh.visible = !input.isIndoors;
    if (!input.isIndoors) {
      const targetColor = isStorm
        ? 0x475569
        : isRain
          ? 0x64748b
          : 0xf8fafc;
      _c.setHex(targetColor);
      if (nightFactor > 0.05) {
        _c.lerp(new THREE.Color(0x1e293b), nightFactor * 0.72);
      }
      if (lightningFlash > 0.02) {
        _c.lerp(new THREE.Color(0xe0f2fe), Math.min(0.9, lightningFlash * 1.15));
      }
      this.cloudMat.color.copy(_c);
      this.cloudMat.opacity = THREE.MathUtils.clamp(
        (isStorm ? 0.88 : isRain ? 0.8 : 0.62) * (1 - nightFactor * 0.15),
        0.32,
        0.92,
      );

      const windMul = 0.65 + windStrength * 2.2;
      for (let i = 0; i < this.clusters.length; i++) {
        const cl = this.clusters[i];
        cl.x += cl.speed * windMul * dt;
        if (cl.x - playerX > 220) cl.x -= 440;
        if (cl.x - playerX < -220) cl.x += 440;
        if (cl.z - playerZ > 220) cl.z -= 440;
        if (cl.z - playerZ < -220) cl.z += 440;

        for (let p = 0; p < cl.puffCount; p++) {
          const ang = (p / cl.puffCount) * Math.PI * 2 + i * 0.7;
          const dist = p === 0 ? 0 : (0.55 + hash(i * 17 + p * 5) * 0.42);
          _p.set(
            cl.x + Math.cos(ang) * cl.scaleX * dist * 0.65,
            cl.y + (p === 0 ? cl.scaleY * 0.35 : (hash(i + p * 3) - 0.5) * cl.scaleY * 0.5),
            cl.z + Math.sin(ang) * cl.scaleZ * dist * 0.65,
          );
          _e.set(0, ang, 0);
          _q.setFromEuler(_e);
          const puffMul = (p === 0 ? 0.92 : 0.58 + hash(i * 3 + p * 7) * 0.36) * cloudScaleBoost;
          _s.set(cl.scaleX * puffMul * 0.55, cl.scaleY * puffMul * 0.68, cl.scaleZ * puffMul * 0.55);
          _m.compose(_p, _q, _s);
          this.cloudMesh.setMatrixAt(cl.baseIdx + p, _m);
        }
      }
      this.cloudMesh.instanceMatrix.needsUpdate = true;
    }

    // 2. Update volumetric 3D smoke puffs
    let smokeDirty = false;
    for (let i = 0; i < this.smokePool.length; i++) {
      const s = this.smokePool[i];
      if (!s.active) continue;
      smokeDirty = true;
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.active = false;
        this.smokeMesh.setMatrixAt(i, _zeroMat);
        continue;
      }
      const t = s.life / s.maxLife;
      s.x += (s.vx + windStrength * 1.4) * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.vx *= Math.exp(-2.2 * dt);
      s.vz *= Math.exp(-2.2 * dt);
      const sc = s.scale * (1 + t * s.grow) * (1 - t * t * 0.65);
      _p.set(s.x, s.y, s.z);
      _e.set(t * 1.2, t * 2.1 + i, 0);
      _q.setFromEuler(_e);
      _s.set(sc, sc, sc);
      _m.compose(_p, _q, _s);
      this.smokeMesh.setMatrixAt(i, _m);
      _c.setHex(s.tint);
      this.smokeMesh.setColorAt(i, _c);
    }
    if (smokeDirty) {
      this.smokeMesh.instanceMatrix.needsUpdate = true;
      if (this.smokeMesh.instanceColor) this.smokeMesh.instanceColor.needsUpdate = true;
    }

    // 3. Update tumbling 3D debris chunks
    let debrisDirty = false;
    for (let i = 0; i < this.debrisPool.length; i++) {
      const d = this.debrisPool[i];
      if (!d.active) continue;
      debrisDirty = true;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        this.debrisMesh.setMatrixAt(i, _zeroMat);
        continue;
      }
      d.vy -= 18.5 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      const gy = getSurfaceHeight(d.x, d.z) + 0.08 * d.scale;
      if (d.y < gy) {
        d.y = gy;
        d.vy = Math.abs(d.vy) * 0.36;
        d.vx *= 0.62;
        d.vz *= 0.62;
        d.avx *= 0.55;
        d.avy *= 0.55;
        d.avz *= 0.55;
      }
      d.rx += d.avx * dt;
      d.ry += d.avy * dt;
      d.rz += d.avz * dt;
      const fade = d.life > d.maxLife * 0.72 ? (1 - d.life / d.maxLife) / 0.28 : 1;
      _p.set(d.x, d.y, d.z);
      _e.set(d.rx, d.ry, d.rz);
      _q.setFromEuler(_e);
      _s.set(d.scale * fade, d.scale * fade, d.scale * fade);
      _m.compose(_p, _q, _s);
      this.debrisMesh.setMatrixAt(i, _m);
      _c.setHex(d.color);
      this.debrisMesh.setColorAt(i, _c);
    }
    if (debrisDirty) {
      this.debrisMesh.instanceMatrix.needsUpdate = true;
      if (this.debrisMesh.instanceColor) this.debrisMesh.instanceColor.needsUpdate = true;
    }

    // 4. Spawn & animate road rain-splash rings
    this.splashMesh.visible = !input.isIndoors && (isRain || input.wetness > 0.25);
    if (!input.isIndoors && isRain) {
      const rate = isStorm ? 46 : 22;
      this.splashAccum += dt * rate;
      while (this.splashAccum >= 1) {
        this.splashAccum -= 1;
        const sp = this.splashPool[this.splashCursor];
        this.splashCursor = (this.splashCursor + 1) % this.splashPool.length;
        const ang = Math.random() * Math.PI * 2;
        const dist = 2 + Math.random() * 24;
        const sx = playerX + Math.cos(ang) * dist;
        const sz = playerZ + Math.sin(ang) * dist;
        sp.active = true;
        sp.x = sx;
        sp.z = sz;
        sp.y = getSurfaceHeight(sx, sz) + 0.064;
        sp.life = 0;
        sp.maxLife = 0.34 + Math.random() * 0.22;
        sp.maxRadius = 0.28 + Math.random() * 0.34;
      }
    }
    let splashDirty = false;
    for (let i = 0; i < this.splashPool.length; i++) {
      const sp = this.splashPool[i];
      if (!sp.active) continue;
      splashDirty = true;
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.active = false;
        this.splashMesh.setMatrixAt(i, _zeroMat);
        continue;
      }
      const t = sp.life / sp.maxLife;
      const r = sp.maxRadius * (0.25 + t * 0.95);
      _p.set(sp.x, sp.y, sp.z);
      _q.identity();
      _s.set(r, 1, r);
      _m.compose(_p, _q, _s);
      this.splashMesh.setMatrixAt(i, _m);
    }
    if (splashDirty) {
      this.splashMesh.instanceMatrix.needsUpdate = true;
    }
    void this.totalCloudPuffs;
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
