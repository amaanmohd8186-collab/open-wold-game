import * as THREE from 'three';
import { VehicleRig } from './models';
import { WeatherType } from './types';
import { getSoftCumulusCloudTexture } from './cloudTexture';

interface DecalItem {
  active: boolean;
  x: number;
  y: number;
  z: number;
  radius: number;
  rotY: number;
  life: number;
  maxLife: number;
}

interface DetachedPart {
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
  kind: 'bumper' | 'tyre' | 'door';
  life: number;
}

interface CloudPuff {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  speed: number;
  rotY: number;
}

export interface WorldFXUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isIndoors: boolean;
  gameTimeHours: number;
  weather: WeatherType;
  playerX: number;
  playerZ: number;
  hemiLight: THREE.HemisphereLight;
  vehicle: {
    x: number;
    y: number;
    z: number;
    speed: number;
    steerAngle: number;
    hpRatio: number;
    isAirCraft: boolean;
    isWaterCraft: boolean;
    rig: VehicleRig;
  } | null;
  getSurfaceHeight: (x: number, z: number) => number;
  cameraQuat?: THREE.Quaternion;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _col = new THREE.Color();

function createCraterTexture(): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s * 0.48);
    g.addColorStop(0, 'rgba(6,6,8,0.94)');
    g.addColorStop(0.32, 'rgba(24,20,18,0.82)');
    g.addColorStop(0.68, 'rgba(42,38,34,0.42)');
    g.addColorStop(1, 'rgba(42,38,34,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Jagged radial blast soot rays
    ctx.strokeStyle = 'rgba(10,10,12,0.55)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.14;
      const r1 = 10 + (i % 4) * 4;
      const r2 = 34 + (i % 5) * 6;
      ctx.beginPath();
      ctx.moveTo(s / 2 + Math.cos(a) * r1, s / 2 + Math.sin(a) * r1);
      ctx.lineTo(s / 2 + Math.cos(a) * r2, s / 2 + Math.sin(a) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBulletMarkTexture(): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s * 0.45);
    g.addColorStop(0, 'rgba(5,5,7,0.95)');
    g.addColorStop(0.3, 'rgba(30,28,26,0.75)');
    g.addColorStop(0.6, 'rgba(110,105,100,0.35)');
    g.addColorStop(1, 'rgba(110,105,100,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMistTexture(): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 6, s / 2, s / 2, s * 0.5);
    g.addColorStop(0, 'rgba(241,245,249,0.55)');
    g.addColorStop(0.5, 'rgba(226,232,240,0.22)');
    g.addColorStop(1, 'rgba(226,232,240,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class NextGenWorldFX {
  private readonly root: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly textures: THREE.Texture[] = [];
  private disposed = false;

  // 1. Bullet holes & Blast Scorch Craters
  private craterMesh: THREE.InstancedMesh;
  private craters: DecalItem[] = [];
  private craterCursor = 0;
  private bulletMesh: THREE.InstancedMesh;
  private bullets: DecalItem[] = [];
  private bulletCursor = 0;

  // 2. Detached Vehicle Parts (bumper / tyre / door)
  private partBumpers: THREE.InstancedMesh;
  private partTyres: THREE.InstancedMesh;
  private parts: DetachedPart[] = [];
  private partCursor = 0;

  // 3. Drifting 3D Cloud Banks & Low Coastal Mist
  private cloudMesh: THREE.InstancedMesh;
  private cloudMat: THREE.MeshStandardMaterial;
  private clouds: CloudPuff[] = [];
  private mistMesh: THREE.InstancedMesh;
  private mistMat: THREE.MeshBasicMaterial;
  private mists: CloudPuff[] = [];

  // 4. Thunderstorm Lightning Flash
  private lightningCooldown = 5.5;
  private lightningFlash = 0;

  // Track base colors for vehicle glass restore? Stored per-material safely
  private damagedGlass = new WeakSet<THREE.MeshStandardMaterial>();

  constructor(opts: {
    worldGroup: THREE.Group;
    getSurfaceHeight: (x: number, z: number) => number;
  }) {
    this.getSurfaceHeight = opts.getSurfaceHeight;
    this.root = new THREE.Group();
    this.root.name = 'next_gen_world_fx';
    opts.worldGroup.add(this.root);

    // ── Blast Scorch Craters (24 solid 3D recessed crater discs) ──
    const craterTex = createCraterTexture();
    this.textures.push(craterTex);
    const craterGeo = new THREE.CylinderGeometry(0.48, 0.36, 0.08, 16);
    const craterMat = new THREE.MeshStandardMaterial({
      map: craterTex,
      roughness: 0.94,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    this.craterMesh = new THREE.InstancedMesh(craterGeo, craterMat, 24);
    this.craterMesh.frustumCulled = false;
    this.craterMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 24; i++) {
      this.craters.push({ active: false, x: 0, y: -50, z: 0, radius: 1, rotY: 0, life: 0, maxLife: 1 });
      _mat.makeScale(0, 0, 0);
      this.craterMesh.setMatrixAt(i, _mat);
    }
    this.root.add(this.craterMesh);

    // ── Bullet Impact Decals (96 3D flattened divot spheres) ──
    const bTex = createBulletMarkTexture();
    this.textures.push(bTex);
    const bGeo = new THREE.SphereGeometry(0.14, 8, 6);
    bGeo.scale(1, 0.25, 1);
    const bMat = new THREE.MeshStandardMaterial({
      map: bTex,
      roughness: 0.88,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    this.bulletMesh = new THREE.InstancedMesh(bGeo, bMat, 96);
    this.bulletMesh.frustumCulled = false;
    this.bulletMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 96; i++) {
      this.bullets.push({ active: false, x: 0, y: -50, z: 0, radius: 1, rotY: 0, life: 0, maxLife: 1 });
      _mat.makeScale(0, 0, 0);
      this.bulletMesh.setMatrixAt(i, _mat);
    }
    this.root.add(this.bulletMesh);

    // ── Detached Car Parts (12 panels + 6 tyres pooled) ──
    const bumperGeo = new THREE.BoxGeometry(1.15, 0.26, 0.34);
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.38 });
    this.partBumpers = new THREE.InstancedMesh(bumperGeo, bumperMat, 12);
    this.partBumpers.frustumCulled = false;
    this.partBumpers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 12; i++) {
      _mat.makeScale(0, 0, 0);
      this.partBumpers.setMatrixAt(i, _mat);
    }
    this.root.add(this.partBumpers);

    const tyreGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
    tyreGeo.rotateZ(Math.PI / 2);
    const tyreMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.86, metalness: 0.1 });
    this.partTyres = new THREE.InstancedMesh(tyreGeo, tyreMat, 8);
    this.partTyres.frustumCulled = false;
    this.partTyres.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 8; i++) {
      _mat.makeScale(0, 0, 0);
      this.partTyres.setMatrixAt(i, _mat);
    }
    this.root.add(this.partTyres);

    for (let i = 0; i < 20; i++) {
      this.parts.push({
        active: false, x: 0, y: -60, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0,
        kind: i < 12 ? 'bumper' : 'tyre', life: 0,
      });
    }

    // ── Drifting Soft Fluffy Cumulus Billboards (never horizontal flat saucers!) ──
    const cloudGeo = new THREE.PlaneGeometry(2.4, 1.25);
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: getSoftCumulusCloudTexture(),
      roughness: 1.0,
      metalness: 0,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.cloudMesh = new THREE.InstancedMesh(cloudGeo, this.cloudMat, 22);
    this.cloudMesh.frustumCulled = false;
    for (let i = 0; i < 22; i++) {
      const ang = (i / 22) * Math.PI * 2;
      const rad = 65 + (i % 5) * 44;
      this.clouds.push({
        x: Math.cos(ang) * rad,
        y: 74 + (i % 4) * 9,
        z: Math.sin(ang) * rad,
        sx: 18 + (i % 4) * 7,
        sy: 4.5 + (i % 3) * 1.8,
        sz: 12 + (i % 3) * 5,
        speed: 1.4 + (i % 5) * 0.45,
        rotY: i * 0.55,
      });
    }
    this.root.add(this.cloudMesh);

    // ── Volumetric 3D Coastal Mist Fog Clusters (10 3D ellipsoid puffs) ──
    const mistTex = createMistTexture();
    this.textures.push(mistTex);
    const mistGeo = new THREE.IcosahedronGeometry(0.55, 1);
    this.mistMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    this.mistMesh = new THREE.InstancedMesh(mistGeo, this.mistMat, 10);
    this.mistMesh.frustumCulled = false;
    for (let i = 0; i < 10; i++) {
      this.mists.push({
        x: (i - 4.5) * 42,
        y: 6.5 + (i % 3) * 2.5,
        z: 110 + (i % 4) * 28,
        sx: 46,
        sy: 12,
        sz: 24,
        speed: 2.2 + (i % 3) * 0.7,
        rotY: -0.25 + (i % 3) * 0.25,
      });
    }
    this.root.add(this.mistMesh);
  }

  public spawnBlastCrater(x: number, z: number, radius = 3.2): void {
    const idx = this.craterCursor;
    this.craterCursor = (this.craterCursor + 1) % this.craters.length;
    const c = this.craters[idx];
    c.active = true;
    c.x = x;
    c.y = this.getSurfaceHeight(x, z) + 0.036;
    c.z = z;
    c.radius = radius * 1.55;
    c.rotY = Math.random() * Math.PI * 2;
    c.life = 48;
    c.maxLife = 48;
    _pos.set(c.x, c.y, c.z);
    _euler.set(0, c.rotY, 0);
    _quat.setFromEuler(_euler);
    _scale.set(c.radius, 1, c.radius);
    _mat.compose(_pos, _quat, _scale);
    this.craterMesh.setMatrixAt(idx, _mat);
    this.craterMesh.instanceMatrix.needsUpdate = true;
  }

  public spawnBulletMark(x: number, z: number): void {
    const idx = this.bulletCursor;
    this.bulletCursor = (this.bulletCursor + 1) % this.bullets.length;
    const b = this.bullets[idx];
    b.active = true;
    b.x = x;
    b.y = this.getSurfaceHeight(x, z) + 0.04;
    b.z = z;
    b.radius = 0.85 + Math.random() * 0.5;
    b.rotY = Math.random() * Math.PI * 2;
    b.life = 28;
    b.maxLife = 28;
    _pos.set(b.x, b.y, b.z);
    _euler.set(0, b.rotY, 0);
    _quat.setFromEuler(_euler);
    _scale.set(b.radius, 1, b.radius);
    _mat.compose(_pos, _quat, _scale);
    this.bulletMesh.setMatrixAt(idx, _mat);
    this.bulletMesh.instanceMatrix.needsUpdate = true;
  }

  public detachVehiclePart(x: number, y: number, z: number, vx: number, vz: number, isExplosion = false): void {
    const count = isExplosion ? 4 : 1;
    for (let k = 0; k < count; k++) {
      const idx = this.partCursor;
      this.partCursor = (this.partCursor + 1) % this.parts.length;
      const p = this.parts[idx];
      p.active = true;
      p.kind = k % 2 === 1 || Math.random() < 0.38 ? 'tyre' : 'bumper';
      const ang = Math.random() * Math.PI * 2;
      const spd = isExplosion ? 5.5 + Math.random() * 9.5 : 3.2 + Math.random() * 4.5;
      p.x = x + (Math.random() - 0.5) * 1.1;
      p.y = y + 0.5 + Math.random() * 0.4;
      p.z = z + (Math.random() - 0.5) * 1.1;
      p.vx = vx * 0.35 + Math.cos(ang) * spd;
      p.vy = (isExplosion ? 7.5 : 4.2) + Math.random() * 4.5;
      p.vz = vz * 0.35 + Math.sin(ang) * spd;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.avx = (Math.random() - 0.5) * 14;
      p.avy = (Math.random() - 0.5) * 10;
      p.avz = (Math.random() - 0.5) * 14;
      p.life = 16;
    }
  }

  /** Sync wave height helper for boat / jetski / swim buoyancy */
  public static getWaveHeightAt(x: number, z: number, elapsed: number, isStorm: boolean): number {
    const amp = isStorm ? 0.42 : 0.2;
    return (
      Math.sin(x * 0.08 + elapsed * 1.65) * amp * 0.65 +
      Math.cos(z * 0.065 - elapsed * 1.25) * amp * 0.55 +
      Math.sin((x + z) * 0.12 + elapsed * 2.1) * amp * 0.25
    );
  }

  public getLightningFlash(): number {
    return this.lightningFlash;
  }

  public update(input: WorldFXUpdateInput): void {
    if (this.disposed) return;
    const { dt, elapsed, isMainOutdoor, isIndoors, gameTimeHours, weather } = input;
    this.root.visible = isMainOutdoor && !isIndoors;

    // 1. Live Thunderstorm Lightning Flash
    if (!isIndoors && isMainOutdoor && weather === 'storm') {
      this.lightningCooldown -= dt;
      if (this.lightningCooldown <= 0) {
        this.lightningCooldown = 3.8 + Math.random() * 5.2;
        this.lightningFlash = 1.0;
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.4);
      const pulse = Math.sin(this.lightningFlash * Math.PI * 2.5) > 0.2 ? 1.0 : 0.35;
      input.hemiLight.intensity += this.lightningFlash * pulse * 2.4;
    }

    // 2. Drifting 3D Cloud Banks tinted by Time of Day & Weather
    const isDawn = gameTimeHours >= 5.0 && gameTimeHours < 7.8;
    const isSunset = gameTimeHours >= 16.5 && gameTimeHours < 19.6;
    const isNight = gameTimeHours >= 19.6 || gameTimeHours < 5.0;
    if (weather === 'storm') {
      _col.setHex(this.lightningFlash > 0.2 ? 0xcbd5e1 : 0x475569);
      this.cloudMat.opacity = 0.68;
    } else if (weather === 'rain') {
      _col.setHex(0x94a3b8);
      this.cloudMat.opacity = 0.62;
    } else if (isSunset) {
      _col.setHex(0xffdfc2);
      this.cloudMat.opacity = 0.54;
    } else if (isDawn) {
      _col.setHex(0xffe4e6);
      this.cloudMat.opacity = 0.52;
    } else if (isNight) {
      _col.setHex(0x334155);
      this.cloudMat.opacity = 0.34;
    } else {
      _col.setHex(0xffffff);
      this.cloudMat.opacity = 0.52;
    }
    this.cloudMat.color.copy(_col);
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed * (weather === 'storm' ? 2.6 : 1.0) * dt;
      if (c.x > 260) c.x = -260;
      _pos.set(c.x, c.y, c.z);
      if (input.cameraQuat) {
        _quat.copy(input.cameraQuat);
      } else {
        _euler.set(0, c.rotY, 0);
        _quat.setFromEuler(_euler);
      }
      _scale.set(c.sx * 1.15, c.sx * 0.55, 1);
      _mat.compose(_pos, _quat, _scale);
      this.cloudMesh.setMatrixAt(i, _mat);
    }
    this.cloudMesh.instanceMatrix.needsUpdate = true;

    // 3. Low Coastal Mist Fog Bands
    const mistAlpha = isDawn || isSunset ? 0.22 : weather !== 'clear' ? 0.26 : 0.08;
    this.mistMat.opacity = mistAlpha;
    for (let i = 0; i < this.mists.length; i++) {
      const m = this.mists[i];
      m.x += m.speed * dt;
      if (m.x > 240) m.x = -240;
      _pos.set(m.x, m.y, m.z);
      _euler.set(0, m.rotY, 0);
      _quat.setFromEuler(_euler);
      _scale.set(m.sx, m.sy, m.sz);
      _mat.compose(_pos, _quat, _scale);
      this.mistMesh.setMatrixAt(i, _mat);
    }
    this.mistMesh.instanceMatrix.needsUpdate = true;

    // 4. Live Vehicle Damage State (rattling hood, swinging ajar door/trunk, cracked tinted glass)
    const v = input.vehicle;
    if (v && !v.isAirCraft && !v.isWaterCraft) {
      const spdAbs = Math.abs(v.speed);
      if (v.rig.hoodPivot) {
        if (v.hpRatio < 0.72) {
          const rattle = Math.sin(elapsed * 26) * (0.04 + (0.72 - v.hpRatio) * 0.06);
          v.rig.hoodPivot.rotation.x = -(0.12 + (0.72 - v.hpRatio) * 0.28 + rattle * (spdAbs > 2 ? 1 : 0.25));
        } else {
          v.rig.hoodPivot.rotation.x *= 0.9;
        }
      }
      if (v.rig.driverDoorPivot) {
        if (v.hpRatio < 0.48) {
          const swing = Math.sin(elapsed * 5.2) * 0.08 + THREE.MathUtils.clamp(-v.steerAngle * 0.45, -0.35, 0.35);
          v.rig.driverDoorPivot.rotation.y = 0.28 + swing;
        }
      }
      if (v.rig.trunkPivot) {
        if (v.hpRatio < 0.42) {
          v.rig.trunkPivot.rotation.x = 0.22 + Math.sin(elapsed * 14) * 0.04;
        }
      }
      if (v.rig.glassMat && v.hpRatio < 0.58 && !this.damagedGlass.has(v.rig.glassMat)) {
        this.damagedGlass.add(v.rig.glassMat);
        v.rig.glassMat.roughness = 0.52;
        v.rig.glassMat.opacity = Math.max(0.45, (v.rig.glassMat.opacity || 0.78) * 0.75);
        v.rig.glassMat.needsUpdate = true;
      }
    }

    // 5. Update Detached Vehicle Parts (physics bounce & settle)
    let anyBumper = false;
    let anyTyre = false;
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (!p.active) continue;
      p.life -= dt;
      const isBumper = p.kind === 'bumper';
      const targetMesh = isBumper ? this.partBumpers : this.partTyres;
      const localIdx = isBumper ? i : i - 12;
      if (p.life <= 0) {
        p.active = false;
        _mat.makeScale(0, 0, 0);
        _mat.setPosition(0, -60, 0);
        targetMesh.setMatrixAt(localIdx, _mat);
        if (isBumper) anyBumper = true;
        else anyTyre = true;
        continue;
      }
      p.vy -= 18.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += p.avx * dt;
      p.ry += p.avy * dt;
      p.rz += p.avz * dt;
      const gy = this.getSurfaceHeight(p.x, p.z) + (isBumper ? 0.14 : 0.34);
      if (p.y < gy) {
        p.y = gy;
        p.vy = -p.vy * 0.38;
        p.vx *= 0.68;
        p.vz *= 0.68;
        p.avx *= 0.62;
        p.avz *= 0.62;
      }
      const s = p.life < 2 ? p.life / 2 : 1;
      _pos.set(p.x, p.y, p.z);
      _euler.set(p.rx, p.ry, p.rz);
      _quat.setFromEuler(_euler);
      _scale.set(s, s, s);
      _mat.compose(_pos, _quat, _scale);
      targetMesh.setMatrixAt(localIdx, _mat);
      if (isBumper) anyBumper = true;
      else anyTyre = true;
    }
    if (anyBumper) this.partBumpers.instanceMatrix.needsUpdate = true;
    if (anyTyre) this.partTyres.instanceMatrix.needsUpdate = true;

    // 6. Fade old craters & bullet marks gently
    this.tickDecals(this.craters, this.craterMesh, dt);
    this.tickDecals(this.bullets, this.bulletMesh, dt);
  }

  private tickDecals(items: DecalItem[], mesh: THREE.InstancedMesh, dt: number): void {
    let any = false;
    for (let i = 0; i < items.length; i++) {
      const d = items[i];
      if (!d.active) continue;
      d.life -= dt;
      if (d.life <= 0) {
        d.active = false;
        _mat.makeScale(0, 0, 0);
        _mat.setPosition(0, -50, 0);
        mesh.setMatrixAt(i, _mat);
        any = true;
      } else if (d.life < 4) {
        const s = d.radius * (d.life / 4);
        _pos.set(d.x, d.y, d.z);
        _euler.set(0, d.rotY, 0);
        _quat.setFromEuler(_euler);
        _scale.set(s, 1, s);
        _mat.compose(_pos, _quat, _scale);
        mesh.setMatrixAt(i, _mat);
        any = true;
      }
    }
    if (any) mesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.textures.forEach((t) => t.dispose());
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material?.dispose();
      }
    });
    this.root.parent?.remove(this.root);
  }
}
