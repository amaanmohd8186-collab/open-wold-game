import * as THREE from 'three';
import { WeatherType } from './types';

interface SkidItem {
  active: boolean;
  x: number;
  y: number;
  z: number;
  heading: number;
  len: number;
  life: number;
}

interface RippleItem {
  x: number;
  y: number;
  z: number;
  age: number;
  maxAge: number;
}

interface SteamPlume {
  x: number;
  y: number;
  z: number;
  phase: number;
  height: number;
}

interface LeafItem {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  phase: number;
  rotY: number;
  rotX: number;
}

interface BirdItem {
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeY: number;
  homeZ: number;
  vx: number;
  vy: number;
  vz: number;
  flying: boolean;
  panicTimer: number;
  wingPhase: number;
}

interface TrafficSignalNode {
  x: number;
  z: number;
  axis: 'ns' | 'ew';
  redMat: THREE.MeshBasicMaterial;
  amberMat: THREE.MeshBasicMaterial;
  greenMat: THREE.MeshBasicMaterial;
  offset: number;
}

interface TollBarrier {
  x: number;
  z: number;
  pivot: THREE.Group;
  openAmt: number;
}

export interface GTA4WorldUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isIndoors: boolean;
  gameTimeHours: number;
  weather: WeatherType;
  playerX: number;
  playerZ: number;
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  getSurfaceHeight: (x: number, z: number) => number;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();

function createSteamTexture(): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s * 0.48);
    g.addColorStop(0, 'rgba(226,232,240,0.48)');
    g.addColorStop(0.55, 'rgba(203,213,225,0.18)');
    g.addColorStop(1, 'rgba(203,213,225,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRippleTexture(): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.strokeStyle = 'rgba(224,242,254,0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.36, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * GTA 4 VFX & Living World Pack:
 * - Persistent tire skidmarks
 * - Rain puddle ripple splashes
 * - Manhole steam vents & drifting leaves/papers
 * - Working 3D traffic signals (Red / Amber / Green)
 * - Blinking roadwork/construction zones
 * - Startleable bird flocks that scatter on gunshots/explosions/horns
 * - Animated highway toll barriers
 * - Subtle gritty GTA 4 cinematic exposure & atmospheric fog grading
 */
export class GTA4WorldPack {
  private readonly root: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly textures: THREE.Texture[] = [];
  private disposed = false;

  // Skidmarks
  private skidMesh: THREE.InstancedMesh;
  private skids: SkidItem[] = [];
  private skidCursor = 0;

  // Rain puddle ripples
  private rippleMesh: THREE.InstancedMesh;
  private ripples: RippleItem[] = [];

  // Manhole steam vents
  private steamMesh: THREE.InstancedMesh;
  private steams: SteamPlume[] = [];

  // Drifting leaves / street papers
  private leafMesh: THREE.InstancedMesh;
  private leaves: LeafItem[] = [];

  // Startleable bird flocks
  private birdBodyMesh: THREE.InstancedMesh;
  private birdWingMesh: THREE.InstancedMesh;
  private birds: BirdItem[] = [];

  // Traffic signals
  private signals: TrafficSignalNode[] = [];
  private signalTimer = 0;

  // Construction blinking beacons
  private beaconMats: THREE.MeshBasicMaterial[] = [];

  // Toll barriers
  private tolls: TollBarrier[] = [];

  constructor(opts: {
    worldGroup: THREE.Group;
    getSurfaceHeight: (x: number, z: number) => number;
  }) {
    this.getSurfaceHeight = opts.getSurfaceHeight;
    this.root = new THREE.Group();
    this.root.name = 'gta4_world_pack';
    opts.worldGroup.add(this.root);

    // 1. Persistent Tire Skidmarks (180)
    const skidGeo = new THREE.PlaneGeometry(0.28, 1);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: 0x0b0d11,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.skidMesh = new THREE.InstancedMesh(skidGeo, skidMat, 180);
    this.skidMesh.frustumCulled = false;
    this.skidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 180; i++) {
      this.skids.push({ active: false, x: 0, y: -60, z: 0, heading: 0, len: 1, life: 0 });
      _mat.makeScale(0, 0, 0);
      this.skidMesh.setMatrixAt(i, _mat);
    }
    this.root.add(this.skidMesh);

    // 2. Rain Puddle Ripple Splashes (36)
    const ripTex = createRippleTexture();
    this.textures.push(ripTex);
    const ripGeo = new THREE.PlaneGeometry(0.9, 0.9);
    ripGeo.rotateX(-Math.PI / 2);
    const ripMat = new THREE.MeshBasicMaterial({
      map: ripTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    this.rippleMesh = new THREE.InstancedMesh(ripGeo, ripMat, 36);
    this.rippleMesh.frustumCulled = false;
    this.rippleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 36; i++) {
      this.ripples.push({ x: 0, y: -60, z: 0, age: Math.random() * 0.9, maxAge: 0.7 + Math.random() * 0.45 });
      _mat.makeScale(0, 0, 0);
      this.rippleMesh.setMatrixAt(i, _mat);
    }
    this.root.add(this.rippleMesh);

    // 3. Manhole Steam Vents (10 vents × 3 rising puffs = 30 instances)
    const steamTex = createSteamTexture();
    this.textures.push(steamTex);
    const steamGeo = new THREE.IcosahedronGeometry(0.72, 0);
    const steamMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const ventCoords: Array<[number, number]> = [
      [0, 12], [-42, 0], [42, 0], [0, -48], [62, 42],
      [-58, 36], [28, -28], [-28, -56], [82, -16], [-72, -24],
    ];
    for (let i = 0; i < ventCoords.length; i++) {
      const [vx, vz] = ventCoords[i];
      const vy = this.getSurfaceHeight(vx, vz);
      for (let p = 0; p < 3; p++) {
        this.steams.push({ x: vx, y: vy, z: vz, phase: i * 0.6 + p * 0.33, height: 3.4 });
      }
    }
    this.steamMesh = new THREE.InstancedMesh(steamGeo, steamMat, this.steams.length);
    this.steamMesh.frustumCulled = false;
    this.steamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.root.add(this.steamMesh);

    // 4. Drifting 3D Leaves & Street Papers (32)
    const leafGeo = new THREE.BoxGeometry(0.24, 0.035, 0.16);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0xd6d3d1,
      roughness: 0.85,
    });
    this.leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, 32);
    this.leafMesh.frustumCulled = false;
    this.leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 32; i++) {
      this.leaves.push({
        x: (Math.random() - 0.5) * 90,
        y: 0.6 + Math.random() * 4,
        z: (Math.random() - 0.5) * 90,
        vx: 1.6 + Math.random() * 2.2,
        vz: (Math.random() - 0.5) * 1.4,
        phase: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotX: Math.random() * Math.PI,
      });
    }
    this.root.add(this.leafMesh);

    // 5. Startleable Bird Flocks (28 birds)
    const bBodyGeo = new THREE.SphereGeometry(0.11, 6, 5);
    bBodyGeo.scale(0.85, 0.72, 1.5);
    const bBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    this.birdBodyMesh = new THREE.InstancedMesh(bBodyGeo, bBodyMat, 28);
    this.birdBodyMesh.frustumCulled = false;
    const bWingGeo = new THREE.BoxGeometry(0.46, 0.025, 0.14);
    const bWingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    this.birdWingMesh = new THREE.InstancedMesh(bWingGeo, bWingMat, 28);
    this.birdWingMesh.frustumCulled = false;
    const flockCenters: Array<[number, number]> = [
      [14, 14], [-26, 18], [52, -14], [-18, -42],
    ];
    for (let i = 0; i < 28; i++) {
      const [fx, fz] = flockCenters[i % flockCenters.length];
      const bx = fx + (Math.random() - 0.5) * 8;
      const bz = fz + (Math.random() - 0.5) * 8;
      const by = this.getSurfaceHeight(bx, bz) + 0.14;
      this.birds.push({
        x: bx, y: by, z: bz, homeX: bx, homeY: by, homeZ: bz,
        vx: 0, vy: 0, vz: 0, flying: false, panicTimer: 0, wingPhase: Math.random() * Math.PI * 2,
      });
    }
    this.root.add(this.birdBodyMesh, this.birdWingMesh);

    // 6. Working 3D Traffic Signals at 4 Key Intersections
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.7, roughness: 0.45 });
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
    const inters: Array<[number, number, 'ns' | 'ew', number]> = [
      [6, 6, 'ns', 0],
      [-46, 6, 'ew', 6],
      [48, 6, 'ew', 3],
      [6, -54, 'ns', 9],
    ];
    for (const [ix, iz, axis, offset] of inters) {
      const gy = this.getSurfaceHeight(ix, iz);
      const grp = new THREE.Group();
      grp.position.set(ix, gy, iz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8), poleMat);
      pole.position.y = 2.6;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(axis === 'ns' ? 2.4 : 0.14, 0.14, axis === 'ns' ? 0.14 : 2.4), poleMat);
      arm.position.set(axis === 'ns' ? -1.1 : 0, 4.95, axis === 'ns' ? 0 : -1.1);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.08, 0.34), housingMat);
      box.position.set(axis === 'ns' ? -2.0 : 0, 4.55, axis === 'ns' ? 0 : -2.0);
      const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const amberMat = new THREE.MeshBasicMaterial({ color: 0x422006 });
      const greenMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });
      const mkBulb = (dy: number, mat: THREE.MeshBasicMaterial) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat);
        b.position.set(0, dy, 0.18);
        box.add(b);
        const b2 = b.clone();
        b2.position.z = -0.18;
        box.add(b2);
      };
      mkBulb(0.32, redMat);
      mkBulb(0, amberMat);
      mkBulb(-0.32, greenMat);
      grp.add(pole, arm, box);
      this.root.add(grp);
      this.signals.push({ x: ix, z: iz, axis, redMat, amberMat, greenMat, offset });
    }

    // 7. Blinking Roadwork / Construction Zones (3)
    const barMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const zones: Array<[number, number]> = [
      [24, -18], [-34, 24], [64, -36],
    ];
    for (const [zx, zz] of zones) {
      const gy = this.getSurfaceHeight(zx, zz);
      const bMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
      this.beaconMats.push(bMat);
      for (let k = -1; k <= 1; k += 2) {
        const bx = zx + k * 2.1;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 0.24), barMat);
        bar.position.set(bx, gy + 0.45, zz);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 0.26), stripeMat);
        stripe.position.y = 0.18;
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), bMat);
        lamp.position.y = 0.58;
        bar.add(stripe, lamp);
        this.root.add(bar);
      }
    }

    // 8. Working Highway Toll Barriers (2)
    const boothMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
    const boomMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const tollCoords: Array<[number, number]> = [
      [92, 4], [-88, 4],
    ];
    for (const [tx, tz] of tollCoords) {
      const gy = this.getSurfaceHeight(tx, tz);
      const booth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 1.6), boothMat);
      booth.position.set(tx, gy + 1.2, tz + 3.2);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 2.2), boomMat);
      roof.position.y = 1.32;
      booth.add(roof);
      const pivot = new THREE.Group();
      pivot.position.set(tx, gy + 1.05, tz + 2.3);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.4), boomMat);
      arm.position.set(0, 0, -2.2);
      pivot.add(arm);
      this.root.add(booth, pivot);
      this.tolls.push({ x: tx, z: tz, pivot, openAmt: 0 });
    }
  }

  public spawnSkidmark(x: number, z: number, heading: number, length = 1.15): void {
    const idx = this.skidCursor;
    this.skidCursor = (this.skidCursor + 1) % this.skids.length;
    const s = this.skids[idx];
    s.active = true;
    s.x = x;
    s.y = this.getSurfaceHeight(x, z) + 0.032;
    s.z = z;
    s.heading = heading;
    s.len = length;
    s.life = 28;
    _pos.set(s.x, s.y, s.z);
    _euler.set(0, s.heading, 0);
    _quat.setFromEuler(_euler);
    _scale.set(1, 1, s.len);
    _mat.compose(_pos, _quat, _scale);
    this.skidMesh.setMatrixAt(idx, _mat);
    this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  public scatterBirdsAt(x: number, z: number, radius = 26): void {
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      const d = Math.hypot(b.x - x, b.z - z);
      if (d < radius) {
        b.flying = true;
        b.panicTimer = 6.5 + Math.random() * 4;
        const ang = Math.atan2(b.x - x, b.z - z) + (Math.random() - 0.5) * 0.9;
        const spd = 7.5 + Math.random() * 4.5;
        b.vx = Math.sin(ang) * spd;
        b.vz = Math.cos(ang) * spd;
        b.vy = 4.2 + Math.random() * 3.0;
      }
    }
  }

  /** Used by traffic AI to stop smoothly at red intersection lights */
  public isRedSignalAhead(x: number, z: number, heading: number): boolean {
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    for (let i = 0; i < this.signals.length; i++) {
      const sig = this.signals[i];
      const phase = (this.signalTimer + sig.offset) % 12;
      const isRed = phase < 5.5;
      if (!isRed) continue;
      const dx = sig.x - x;
      const dz = sig.z - z;
      const dist = Math.hypot(dx, dz);
      if (dist > 3.5 && dist < 12.5) {
        const dot = (dx * fx + dz * fz) / dist;
        if (dot > 0.72) return true;
      }
    }
    return false;
  }

  public update(input: GTA4WorldUpdateInput): void {
    if (this.disposed) return;
    const { dt, elapsed, isMainOutdoor, isIndoors, gameTimeHours, weather, playerX, playerZ, scene, renderer } = input;
    this.root.visible = isMainOutdoor && !isIndoors;

    // 1. Gritty GTA 4 Cinematic Exposure & Fog Balance
    if (isMainOutdoor && !isIndoors) {
      const isNight = gameTimeHours >= 19.6 || gameTimeHours < 5.0;
      const isSunset = gameTimeHours >= 16.5 && gameTimeHours < 19.6;
      const targetExp =
        weather === 'storm' ? 0.84 : weather === 'rain' ? 0.88 : isNight ? 0.96 : isSunset ? 0.91 : 0.93;
      renderer.toneMappingExposure += (targetExp - renderer.toneMappingExposure) * (1 - Math.exp(-2.5 * dt));
      if (scene.fog instanceof THREE.FogExp2) {
        const targetDensity = weather === 'storm' ? 0.0052 : weather === 'rain' ? 0.0038 : isNight ? 0.0032 : 0.0022;
        scene.fog.density += (targetDensity - scene.fog.density) * (1 - Math.exp(-2.0 * dt));
      }
    }

    // 2. Traffic Signal Cycle (Red 5.5s -> Green 5s -> Amber 1.5s)
    this.signalTimer += dt;
    for (let i = 0; i < this.signals.length; i++) {
      const s = this.signals[i];
      const phase = (this.signalTimer + s.offset) % 12;
      const red = phase < 5.5;
      const green = phase >= 5.5 && phase < 10.5;
      const amber = phase >= 10.5;
      s.redMat.color.setHex(red ? 0xff2d2d : 0x3b0a0a);
      s.greenMat.color.setHex(green ? 0x22c55e : 0x052e16);
      s.amberMat.color.setHex(amber ? 0xfacc15 : 0x422006);
    }

    // 3. Construction Blinking Beacons
    const blinkOn = Math.sin(elapsed * 6.5) > 0;
    for (let i = 0; i < this.beaconMats.length; i++) {
      this.beaconMats[i].color.setHex(blinkOn ? 0xfbbf24 : 0x451a03);
    }

    // 4. Highway Toll Barrier Auto-Lift
    for (let i = 0; i < this.tolls.length; i++) {
      const t = this.tolls[i];
      const near = Math.hypot(playerX - t.x, playerZ - t.z) < 16;
      const target = near ? 1 : 0;
      t.openAmt += (target - t.openAmt) * (1 - Math.exp(-5.5 * dt));
      t.pivot.rotation.x = t.openAmt * 1.38;
    }

    // 5. Rain Puddle Ripple Splashes around player
    const raining = weather === 'rain' || weather === 'storm';
    if (raining && this.root.visible) {
      for (let i = 0; i < this.ripples.length; i++) {
        const r = this.ripples[i];
        r.age += dt;
        if (r.age >= r.maxAge) {
          r.age = 0;
          r.x = playerX + (Math.random() - 0.5) * 34;
          r.z = playerZ + (Math.random() - 0.5) * 34;
          r.y = this.getSurfaceHeight(r.x, r.z) + 0.045;
        }
        const t = r.age / r.maxAge;
        const sc = 0.25 + t * 1.15;
        _pos.set(r.x, r.y, r.z);
        _quat.identity();
        _scale.set(sc, 1, sc);
        _mat.compose(_pos, _quat, _scale);
        this.rippleMesh.setMatrixAt(i, _mat);
      }
      this.rippleMesh.instanceMatrix.needsUpdate = true;
      this.rippleMesh.visible = true;
    } else {
      this.rippleMesh.visible = false;
    }

    // 6. Manhole Steam Vents
    for (let i = 0; i < this.steams.length; i++) {
      const st = this.steams[i];
      const t = (elapsed * 0.42 + st.phase) % 1;
      const y = st.y + 0.35 + t * st.height;
      const sc = 0.45 + t * 1.25;
      _pos.set(st.x + Math.sin(elapsed + st.phase * 4) * 0.35, y, st.z);
      _euler.set(0, elapsed * 0.25 + st.phase, 0);
      _quat.setFromEuler(_euler);
      _scale.set(sc, sc * (1 - t * 0.25), 1);
      _mat.compose(_pos, _quat, _scale);
      this.steamMesh.setMatrixAt(i, _mat);
    }
    this.steamMesh.instanceMatrix.needsUpdate = true;

    // 7. Drifting Leaves & Street Litter
    const windBoost = weather === 'storm' ? 2.8 : weather === 'rain' ? 1.7 : 1.0;
    for (let i = 0; i < this.leaves.length; i++) {
      const lf = this.leaves[i];
      lf.x += lf.vx * windBoost * dt;
      lf.z += (lf.vz + Math.sin(elapsed * 1.8 + lf.phase) * 0.9) * windBoost * dt;
      lf.y = this.getSurfaceHeight(lf.x, lf.z) + 0.45 + Math.abs(Math.sin(elapsed * 1.6 + lf.phase)) * 1.8;
      lf.rotY += dt * 2.4 * windBoost;
      lf.rotX += dt * 1.7;
      if (lf.x - playerX > 48) lf.x = playerX - 46;
      if (lf.x - playerX < -48) lf.x = playerX + 46;
      if (lf.z - playerZ > 48) lf.z = playerZ - 46;
      if (lf.z - playerZ < -48) lf.z = playerZ + 46;
      _pos.set(lf.x, lf.y, lf.z);
      _euler.set(lf.rotX, lf.rotY, 0);
      _quat.setFromEuler(_euler);
      _scale.set(1, 1, 1);
      _mat.compose(_pos, _quat, _scale);
      this.leafMesh.setMatrixAt(i, _mat);
    }
    this.leafMesh.instanceMatrix.needsUpdate = true;

    // 8. Startleable Bird Flocks
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      if (!b.flying && Math.hypot(playerX - b.x, playerZ - b.z) < 6.5) {
        this.scatterBirdsAt(playerX, playerZ, 12);
      }
      if (b.flying) {
        b.panicTimer -= dt;
        b.wingPhase += dt * 22;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.vy += (0 - b.vy) * dt * 1.4;
        if (b.panicTimer <= 0) {
          // Return home gracefully
          const hx = b.homeX - b.x;
          const hz = b.homeZ - b.z;
          const hd = Math.hypot(hx, hz);
          if (hd < 2.2) {
            b.flying = false;
            b.x = b.homeX;
            b.y = b.homeY;
            b.z = b.homeZ;
            b.vx = 0; b.vy = 0; b.vz = 0;
          } else {
            b.vx = (hx / hd) * 6.5;
            b.vz = (hz / hd) * 6.5;
            b.vy = (b.homeY - b.y) * 0.9;
          }
        }
      } else {
        b.wingPhase = 0;
      }
      const yaw = b.flying ? Math.atan2(b.vx, b.vz) : (i * 1.7);
      _pos.set(b.x, b.y, b.z);
      _euler.set(0, yaw, 0);
      _quat.setFromEuler(_euler);
      _scale.set(1, 1, 1);
      _mat.compose(_pos, _quat, _scale);
      this.birdBodyMesh.setMatrixAt(i, _mat);

      const flap = b.flying ? Math.sin(b.wingPhase) * 0.65 : 0;
      _euler.set(0, yaw, flap);
      _quat.setFromEuler(_euler);
      _scale.set(b.flying ? 1.1 : 0.45, 1, 1);
      _mat.compose(_pos, _quat, _scale);
      this.birdWingMesh.setMatrixAt(i, _mat);
    }
    this.birdBodyMesh.instanceMatrix.needsUpdate = true;
    this.birdWingMesh.instanceMatrix.needsUpdate = true;

    // 9. Fade old tire skidmarks
    let anySkid = false;
    for (let i = 0; i < this.skids.length; i++) {
      const sk = this.skids[i];
      if (!sk.active) continue;
      sk.life -= dt;
      if (sk.life <= 0) {
        sk.active = false;
        _mat.makeScale(0, 0, 0);
        _mat.setPosition(0, -60, 0);
        this.skidMesh.setMatrixAt(i, _mat);
        anySkid = true;
      }
    }
    if (anySkid) this.skidMesh.instanceMatrix.needsUpdate = true;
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
