import * as THREE from 'three';
import { CharacterRig, VehicleRig } from './models';
import { WeatherType } from './types';

type TimeBucket = 'dawn' | 'day' | 'sunset' | 'night';

interface PhysicsPiece {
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
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  life: number;
  maxLife: number;
  bounces: number;
}

interface DestructibleProp {
  mesh: THREE.Group;
  kind: 'cone' | 'barricade' | 'bollard' | 'bin';
  homeX: number;
  homeY: number;
  homeZ: number;
  homeHeading: number;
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
  radius: number;
  halfH: number;
  state: 'intact' | 'flying' | 'resting' | 'respawning';
  timer: number;
}

interface VortexPuff {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  grow: number;
  life: number;
  maxLife: number;
  rot: number;
}

interface SmokeWisp {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export interface NextGenUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isIndoors: boolean;
  gameTimeHours: number;
  weather: WeatherType;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  playerSpeed: number;
  playerGrounded: boolean;
  playerRagdollActive: boolean;
  playerRig: CharacterRig | null;
  vehicle: {
    x: number;
    y: number;
    z: number;
    vx: number;
    vz: number;
    heading: number;
    speed: number;
    steerAngle: number;
    isBraking: boolean;
    isAirCraft: boolean;
    isWaterCraft: boolean;
    isAirborne: boolean;
    isHelicopter: boolean;
    altitude: number;
    width: number;
    length: number;
    rig: VehicleRig;
  } | null;
  getSurfaceHeight: (x: number, z: number) => number;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _color = new THREE.Color();

function createSoftRadialTexture(size: number, innerColor: string, midColor: string, outerColor: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    const img = ctx.getImageData(0, 0, size, size);
    const d = img.data;
    // Tileable pseudo-random asphalt micro-aggregate
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const s1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const n1 = s1 - Math.floor(s1);
        const s2 = Math.sin((x % 64) * 0.196 + (y % 64) * 0.294) * 20;
        const v = Math.max(20, Math.min(240, Math.floor(108 + n1 * 48 + Math.sin(s2) * 14)));
        const idx = (y * size + x) * 4;
        d[idx] = v;
        d[idx + 1] = v;
        d[idx + 2] = v;
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // Subtle tar cracks for close-up realism
    ctx.strokeStyle = 'rgba(42,42,42,0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      let cx = (i * 47 + 19) % size;
      let cy = (i * 63 + 11) % size;
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += ((s * 29 + i * 17) % 24) - 11;
        cy += 10 + ((s * 13 + i * 7) % 14);
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function createWaterRippleTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const img = ctx.getImageData(0, 0, size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      const ty = (y / size) * Math.PI * 2;
      for (let x = 0; x < size; x++) {
        const tx = (x / size) * Math.PI * 2;
        const w1 = Math.sin(tx * 4 + ty * 3) * 0.35;
        const w2 = Math.sin(tx * 7 - ty * 5 + 1.2) * 0.25;
        const w3 = Math.cos(tx * 11 + ty * 9 + 2.1) * 0.16;
        const w4 = Math.sin(tx * 2 - ty * 13) * 0.14;
        const h = Math.max(0, Math.min(255, Math.floor(128 + (w1 + w2 + w3 + w4) * 115)));
        const idx = (y * size + x) * 4;
        d[idx] = h;
        d[idx + 1] = h;
        d[idx + 2] = h;
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

function createGodRayTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255, 226, 168, 0.32)');
    g.addColorStop(0.55, 'rgba(255, 198, 122, 0.12)');
    g.addColorStop(1, 'rgba(255, 180, 95, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Taper side edges smoothly so planes never look rectangular
    ctx.globalCompositeOperation = 'destination-in';
    const hg = ctx.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.28, 'rgba(0,0,0,1)');
    hg.addColorStop(0.72, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function bakeSkyEnvTexture(
  pmrem: THREE.PMREMGenerator,
  zenithHex: number,
  horizonHex: number,
  groundHex: number,
  sunHex: number,
  sunDir: [number, number, number],
  neonAccents: boolean,
): THREE.Texture {
  const envScene = new THREE.Scene();
  const sphereGeo = new THREE.SphereGeometry(20, 20, 12);
  const posAttr = sphereGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const zc = new THREE.Color(zenithHex);
  const hc = new THREE.Color(horizonHex);
  const gc = new THREE.Color(groundHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const ny = posAttr.getY(i) / 20;
    if (ny >= 0) {
      tmp.copy(hc).lerp(zc, Math.pow(ny, 0.72));
    } else {
      tmp.copy(hc).lerp(gc, Math.min(1, Math.pow(-ny, 0.55)));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  sphereGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const domeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  envScene.add(new THREE.Mesh(sphereGeo, domeMat));

  // Glowing solar/lunar reflector orb for sharp metallic car-paint highlights
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 12, 8),
    new THREE.MeshBasicMaterial({ color: sunHex }),
  );
  sunOrb.position.set(sunDir[0] * 15, sunDir[1] * 15, sunDir[2] * 15);
  envScene.add(sunOrb);

  // Subtle city neon reflection strips at night so wet roads & supercars pop
  if (neonAccents) {
    const strips: Array<[number, number, number, number]> = [
      [0x22d3ee, -14, 1.5, -8],
      [0xf43f5e, 14, 1.5, 8],
      [0xfbbf24, -4, 0.8, 15],
      [0xa855f7, 8, 1.2, -14],
    ];
    for (const [hex, sx, sy, sz] of strips) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(7, 2.2, 1.2),
        new THREE.MeshBasicMaterial({ color: hex }),
      );
      strip.position.set(sx, sy, sz);
      strip.lookAt(0, 1, 0);
      envScene.add(strip);
    }
  }

  const rt = pmrem.fromScene(envScene, 0.035);
  sphereGeo.dispose();
  domeMat.dispose();
  envScene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
      if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
      else m.material?.dispose();
    }
  });
  return rt.texture;
}

export class NextGenRealismSystem {
  private readonly scene: THREE.Scene;
  private readonly root: THREE.Group;
  private readonly isSoftwareGl: boolean;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly oceanMesh: THREE.Mesh | null;

  // 1. Dynamic Sky IBL & Rain Puddles
  private envMaps: Partial<Record<TimeBucket, THREE.Texture>> = {};
  private activeBucket: TimeBucket | null = null;
  private puddleMesh: THREE.InstancedMesh;
  private puddleMat: THREE.MeshStandardMaterial;
  private wetness = 0;

  // 2. Per-Wheel Suspension + Crash Debris & Sparks
  private wheelBaseY = new WeakMap<THREE.Object3D, number>();
  private suspOffsets = { fl: 0, fr: 0, rl: 0, rr: 0 };
  private suspVels = { fl: 0, fr: 0, rl: 0, rr: 0 };
  private prevVehSpeed = 0;
  private prevBrakeHeat = 0;
  private debrisInstanced: THREE.InstancedMesh;
  private debrisPool: PhysicsPiece[] = [];
  private debrisCursor = 0;
  private sparkInstanced: THREE.InstancedMesh;
  private sparkPool: PhysicsPiece[] = [];
  private sparkCursor = 0;

  // 3. Destructible Street Props
  private props: DestructibleProp[] = [];
  private propGeos: THREE.BufferGeometry[] = [];
  private propMats: THREE.Material[] = [];

  // 4. Empty Mag Drops, Weapon Recoil & Muzzle Smoke
  private magInstanced: THREE.InstancedMesh;
  private magPool: PhysicsPiece[] = [];
  private magCursor = 0;
  private smokeInstanced: THREE.InstancedMesh;
  private smokePool: SmokeWisp[] = [];
  private smokeCursor = 0;
  private recoilKick = 0;
  private recoilVel = 0;
  private lastWeaponHeat = 0;

  // 5. Volumetric Sun God-Rays, Contact Shadows & Vortex Dust
  private godRaysGroup: THREE.Group;
  private godRayMat: THREE.MeshBasicMaterial;
  private vehicleShadow: THREE.Mesh;
  private vortexInstanced: THREE.InstancedMesh;
  private vortexPool: VortexPuff[] = [];
  private vortexCursor = 0;
  private vortexSpawnAccum = 0;

  // 6. Procedural PBR Surface Maps & Ocean Ripples
  private asphaltBumpTex: THREE.CanvasTexture;
  private waterRippleTex: THREE.CanvasTexture;
  private sharedTextures: THREE.Texture[] = [];

  private disposed = false;

  constructor(opts: {
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    worldGroup: THREE.Group;
    oceanMesh?: THREE.Mesh | null;
    isSoftwareGl: boolean;
    getSurfaceHeight: (x: number, z: number) => number;
  }) {
    this.scene = opts.scene;
    this.isSoftwareGl = opts.isSoftwareGl;
    this.getSurfaceHeight = opts.getSurfaceHeight;
    this.oceanMesh = opts.oceanMesh ?? null;

    this.root = new THREE.Group();
    this.root.name = 'next_gen_realism_root';
    opts.worldGroup.add(this.root);

    // ── 1. Bake 4 Dynamic Sky IBL Environments (once, zero per-frame cost) ──
    if (!this.isSoftwareGl) {
      try {
        const pmrem = new THREE.PMREMGenerator(opts.renderer);
        pmrem.compileEquirectangularShader();
        this.envMaps.dawn = bakeSkyEnvTexture(pmrem, 0x3b4d8c, 0xfb923c, 0x5c3d2e, 0xfde68a, [-0.8, 0.25, 0.55], false);
        this.envMaps.day = bakeSkyEnvTexture(pmrem, 0x38bdf8, 0xdbeafe, 0x6b7280, 0xfffbeb, [-0.5, 0.78, 0.42], false);
        this.envMaps.sunset = bakeSkyEnvTexture(pmrem, 0x4c1d95, 0xf97316, 0x3f2a22, 0xfdba74, [0.78, 0.22, -0.58], true);
        this.envMaps.night = bakeSkyEnvTexture(pmrem, 0x090f24, 0x1e293b, 0x0b101a, 0xcbd5e1, [0.4, 0.65, -0.64], true);
        pmrem.dispose();
      } catch {
        // Keep engine's default RoomEnvironment if constrained driver refuses PMREM
      }
    }

    // ── Wet Road Rain Puddles (44 glossy reflective puddles on main roads) ──
    const puddleTex = createSoftRadialTexture(
      128,
      'rgba(186,230,253,0.95)',
      'rgba(56,189,248,0.65)',
      'rgba(15,23,42,0)',
    );
    this.sharedTextures.push(puddleTex);
    const puddleGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.036, 16);
    this.puddleMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      alphaMap: puddleTex,
      transparent: true,
      opacity: 0,
      metalness: 0.78,
      roughness: 0.06,
      envMapIntensity: 2.1,
      depthWrite: false,
    });
    const puddleSpots: Array<[number, number, number, number]> = [];
    const roadCoords = [-76, -38, 0, 38, 76];
    for (let i = 0; i < roadCoords.length; i++) {
      for (let j = 0; j < roadCoords.length; j++) {
        if (i === 2 && j === 2) continue;
        const rx = roadCoords[i] + ((i * 13 + j * 7) % 10) - 5;
        const rz = roadCoords[j] + ((i * 5 + j * 11) % 14) - 7;
        puddleSpots.push([rx, rz, 3.6 + ((i + j) % 3) * 1.4, 2.2 + (i % 2) * 1.1]);
        if (puddleSpots.length < 44 && (i + j) % 2 === 0) {
          puddleSpots.push([rx + 4.8, rz - 9.5, 2.8, 1.9]);
        }
      }
    }
    this.puddleMesh = new THREE.InstancedMesh(puddleGeo, this.puddleMat, puddleSpots.length);
    this.puddleMesh.frustumCulled = true;
    for (let i = 0; i < puddleSpots.length; i++) {
      const [px, pz, sx, sz] = puddleSpots[i];
      const py = this.getSurfaceHeight(px, pz) + 0.028;
      _pos.set(px, py, pz);
      _euler.set(0, (i * 0.71) % Math.PI, 0);
      _quat.setFromEuler(_euler);
      _scale.set(sx, 1, sz);
      _mat.compose(_pos, _quat, _scale);
      this.puddleMesh.setMatrixAt(i, _mat);
    }
    this.puddleMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.puddleMesh);

    // ── 2. Crash Debris / Glass Shards (72) & Metallic Sparks (64) ──
    const debrisGeo = new THREE.BoxGeometry(0.18, 0.08, 0.24);
    const debrisMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.45,
      roughness: 0.28,
    });
    this.debrisInstanced = new THREE.InstancedMesh(debrisGeo, debrisMat, 72);
    this.debrisInstanced.frustumCulled = false;
    this.debrisInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 72; i++) {
      this.debrisPool.push({
        active: false, x: 0, y: -60, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0,
        scaleX: 1, scaleY: 1, scaleZ: 1, life: 0, maxLife: 1, bounces: 0,
      });
      _mat.makeScale(0, 0, 0);
      this.debrisInstanced.setMatrixAt(i, _mat);
      this.debrisInstanced.setColorAt(i, _color.setHex(0x94a3b8));
    }
    this.root.add(this.debrisInstanced);

    const sparkGeo = new THREE.BoxGeometry(0.035, 0.035, 0.42);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    this.sparkInstanced = new THREE.InstancedMesh(sparkGeo, sparkMat, 64);
    this.sparkInstanced.frustumCulled = false;
    this.sparkInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 64; i++) {
      this.sparkPool.push({
        active: false, x: 0, y: -60, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0,
        scaleX: 1, scaleY: 1, scaleZ: 1, life: 0, maxLife: 1, bounces: 0,
      });
      _mat.makeScale(0, 0, 0);
      this.sparkInstanced.setMatrixAt(i, _mat);
    }
    this.root.add(this.sparkInstanced);

    // ── 3. Destructible Indian Street Props (44 breakable physics props) ──
    this.buildDestructibleProps();

    // ── 4. Empty Reload Magazines (16) & Muzzle Smoke Wisps (28) ──
    const magGeo = new THREE.BoxGeometry(0.06, 0.16, 0.09);
    const magMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
    this.magInstanced = new THREE.InstancedMesh(magGeo, magMat, 16);
    this.magInstanced.frustumCulled = false;
    this.magInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 16; i++) {
      this.magPool.push({
        active: false, x: 0, y: -60, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, avx: 0, avy: 0, avz: 0,
        scaleX: 1, scaleY: 1, scaleZ: 1, life: 0, maxLife: 1, bounces: 0,
      });
      _mat.makeScale(0, 0, 0);
      this.magInstanced.setMatrixAt(i, _mat);
    }
    this.root.add(this.magInstanced);

    const smokeTex = createSoftRadialTexture(
      64,
      'rgba(226,232,240,0.52)',
      'rgba(148,163,184,0.22)',
      'rgba(148,163,184,0)',
    );
    this.sharedTextures.push(smokeTex);
    const smokeGeo = new THREE.IcosahedronGeometry(0.24, 1);
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.smokeInstanced = new THREE.InstancedMesh(smokeGeo, smokeMat, 72);
    this.smokeInstanced.frustumCulled = false;
    this.smokeInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 72; i++) {
      this.smokePool.push({
        active: false, x: 0, y: -60, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1,
      });
      _mat.makeScale(0, 0, 0);
      this.smokeInstanced.setMatrixAt(i, _mat);
    }
    this.root.add(this.smokeInstanced);

    // ── 5. Volumetric Sun God-Rays, Contact Shadow & Vortex Dust ──
    const rayTex = createGodRayTexture();
    this.sharedTextures.push(rayTex);
    this.godRayMat = new THREE.MeshBasicMaterial({
      map: rayTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.godRaysGroup = new THREE.Group();
    const rayGeo = new THREE.ConeGeometry(4.2, 42, 12, 1, true);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(rayGeo, this.godRayMat);
      m.position.set((i - 1.5) * 14, 16, (i % 2 === 0 ? -1 : 1) * 10);
      m.rotation.z = -0.34;
      m.rotation.y = i * 0.42;
      this.godRaysGroup.add(m);
    }
    this.godRaysGroup.visible = false;
    this.root.add(this.godRaysGroup);

    const shadowTex = createSoftRadialTexture(
      128,
      'rgba(2,6,23,0.72)',
      'rgba(2,6,23,0.34)',
      'rgba(2,6,23,0)',
    );
    this.sharedTextures.push(shadowTex);
    const vShadowGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.025, 18);
    const vShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.vehicleShadow = new THREE.Mesh(vShadowGeo, vShadowMat);
    this.vehicleShadow.visible = false;
    this.root.add(this.vehicleShadow);

    const vortexTex = createSoftRadialTexture(
      64,
      'rgba(214,188,142,0.52)',
      'rgba(180,152,112,0.22)',
      'rgba(180,152,112,0)',
    );
    this.sharedTextures.push(vortexTex);
    const vortexGeo = new THREE.TorusGeometry(0.42, 0.16, 7, 14);
    const vortexMat = new THREE.MeshBasicMaterial({
      color: 0xd6bc8e,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.vortexInstanced = new THREE.InstancedMesh(vortexGeo, vortexMat, 56);
    this.vortexInstanced.frustumCulled = false;
    this.vortexInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 56; i++) {
      this.vortexPool.push({
        active: false, x: 0, y: -60, z: 0, vx: 0, vy: 0, vz: 0,
        size: 1, grow: 1, life: 0, maxLife: 1, rot: 0,
      });
      _mat.makeScale(0, 0, 0);
      this.vortexInstanced.setMatrixAt(i, _mat);
    }
    this.root.add(this.vortexInstanced);

    // ── 6. High-Detail Procedural PBR Maps & Ocean Ripples ──
    this.asphaltBumpTex = createAsphaltBumpTexture();
    this.waterRippleTex = createWaterRippleTexture();
    this.sharedTextures.push(this.asphaltBumpTex, this.waterRippleTex);
    this.upgradeWorldMaterials(opts.worldGroup);
  }

  private buildDestructibleProps(): void {
    const coneGeo = new THREE.ConeGeometry(0.24, 0.72, 8);
    const coneStripeGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.14, 8);
    const barricadeGeo = new THREE.BoxGeometry(1.65, 0.62, 0.28);
    const bollardGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.88, 8);
    const binGeo = new THREE.CylinderGeometry(0.26, 0.22, 0.78, 10);
    this.propGeos.push(coneGeo, coneStripeGeo, barricadeGeo, bollardGeo, binGeo);

    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.2 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.28, metalness: 0.78 });
    const binBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.48 });
    this.propMats.push(orangeMat, whiteMat, yellowMat, steelMat, binBlueMat);

    // Place along boulevard curbs & intersections so driving/combat feels alive and destructible
    const placements: Array<{ kind: DestructibleProp['kind']; x: number; z: number; h: number }> = [
      // Central Avenue cones & barricades
      { kind: 'cone', x: 6.2, z: -20, h: 0 },
      { kind: 'cone', x: 6.2, z: -15, h: 0.2 },
      { kind: 'cone', x: -6.2, z: -18, h: 0.4 },
      { kind: 'barricade', x: 7.4, z: -34, h: 0 },
      { kind: 'barricade', x: -7.4, z: 34, h: Math.PI },
      { kind: 'bin', x: -9.5, z: -12, h: 0 },
      { kind: 'bin', x: 9.5, z: 12, h: 0.6 },
      { kind: 'bollard', x: 8.6, z: -28, h: 0 },
      { kind: 'bollard', x: 8.6, z: -25, h: 0 },
      { kind: 'bollard', x: -8.6, z: 28, h: 0 },
      { kind: 'bollard', x: -8.6, z: 25, h: 0 },
      // East-West crossroad edges
      { kind: 'barricade', x: 31, z: -43, h: Math.PI * 0.5 },
      { kind: 'barricade', x: -31, z: 43, h: -Math.PI * 0.5 },
      { kind: 'cone', x: 24, z: -32, h: 0.1 },
      { kind: 'cone', x: 28, z: -32, h: 0.5 },
      { kind: 'cone', x: -24, z: 32, h: 0.3 },
      { kind: 'cone', x: -28, z: 32, h: 0.8 },
      { kind: 'bin', x: 43, z: -14, h: 0 },
      { kind: 'bin', x: -43, z: 14, h: 0 },
      { kind: 'bollard', x: 33, z: 43, h: 0 },
      { kind: 'bollard', x: 36, z: 43, h: 0 },
      { kind: 'bollard', x: -33, z: -43, h: 0 },
      { kind: 'bollard', x: -36, z: -43, h: 0 },
      // Outer boulevard corners
      { kind: 'cone', x: 69, z: -24, h: 0 },
      { kind: 'cone', x: 69, z: -19, h: 0.4 },
      { kind: 'cone', x: -69, z: 24, h: 0.2 },
      { kind: 'cone', x: -69, z: 19, h: 0.6 },
      { kind: 'barricade', x: 68, z: 44, h: 0.15 },
      { kind: 'barricade', x: -68, z: -44, h: -0.15 },
      { kind: 'bin', x: 82, z: -8, h: 0 },
      { kind: 'bin', x: -82, z: 8, h: 0 },
      { kind: 'bollard', x: 70, z: 28, h: 0 },
      { kind: 'bollard', x: 70, z: 31, h: 0 },
      { kind: 'bollard', x: -70, z: -28, h: 0 },
      { kind: 'bollard', x: -70, z: -31, h: 0 },
      { kind: 'cone', x: 46, z: 69, h: 0 },
      { kind: 'cone', x: 50, z: 69, h: 0.3 },
      { kind: 'barricade', x: -48, z: 68, h: 0.1 },
      { kind: 'bin', x: 14, z: -69, h: 0 },
      { kind: 'bin', x: -14, z: 69, h: 0 },
      { kind: 'bollard', x: -12, z: -69, h: 0 },
      { kind: 'bollard', x: 12, z: 69, h: 0 },
      { kind: 'cone', x: -44, z: -69, h: 0.2 },
      { kind: 'barricade', x: 44, z: -68, h: 0 },
    ];

    for (const p of placements) {
      const g = new THREE.Group();
      let radius = 0.35;
      let halfH = 0.36;
      if (p.kind === 'cone') {
        const body = new THREE.Mesh(coneGeo, orangeMat);
        const stripe = new THREE.Mesh(coneStripeGeo, whiteMat);
        stripe.position.y = 0.08;
        g.add(body, stripe);
        radius = 0.3;
        halfH = 0.36;
      } else if (p.kind === 'barricade') {
        const body = new THREE.Mesh(barricadeGeo, yellowMat);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 0.3), orangeMat);
        this.propGeos.push(stripe.geometry);
        stripe.position.y = 0.1;
        g.add(body, stripe);
        radius = 0.85;
        halfH = 0.31;
      } else if (p.kind === 'bollard') {
        const body = new THREE.Mesh(bollardGeo, steelMat);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 8), yellowMat);
        this.propGeos.push(cap.geometry);
        cap.position.y = 0.36;
        g.add(body, cap);
        radius = 0.25;
        halfH = 0.44;
      } else {
        const body = new THREE.Mesh(binGeo, binBlueMat);
        g.add(body);
        radius = 0.34;
        halfH = 0.39;
      }
      const hy = this.getSurfaceHeight(p.x, p.z) + halfH;
      g.position.set(p.x, hy, p.z);
      g.rotation.y = p.h;
      this.root.add(g);
      this.props.push({
        mesh: g,
        kind: p.kind,
        homeX: p.x,
        homeY: hy,
        homeZ: p.z,
        homeHeading: p.h,
        x: p.x,
        y: hy,
        z: p.z,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: p.h, rz: 0,
        avx: 0, avy: 0, avz: 0,
        radius,
        halfH,
        state: 'intact',
        timer: 0,
      });
    }
  }

  private upgradeWorldMaterials(worldGroup: THREE.Group): void {
    // 1. Upgrade Ocean Mesh with animated dual-octave wave bump ripples & bright specular reflections
    if (this.oceanMesh && this.oceanMesh.material instanceof THREE.MeshStandardMaterial) {
      const om = this.oceanMesh.material;
      om.bumpMap = this.waterRippleTex;
      om.bumpScale = 0.24;
      om.roughness = 0.16;
      om.metalness = 0.38;
      om.envMapIntensity = 1.65;
      om.needsUpdate = true;
    }

    // 2. Subtle asphalt/road surface grain & crack bump on large dark horizontal ground meshes
    if (this.isSoftwareGl) return;
    worldGroup.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      if (mesh === this.puddleMesh || mesh === this.debrisInstanced || mesh === this.sparkInstanced) return;
      const mat = mesh.material;
      if (!(mat instanceof THREE.MeshStandardMaterial)) return;
      if (mat.transparent || mat.bumpMap || mat.normalMap) return;
      // Dark asphalt/road materials benefit immediately from crisp procedural micro-bump & specular relief
      const lum = (mat.color.r + mat.color.g + mat.color.b) / 3;
      if (lum > 0.06 && lum < 0.28 && mat.roughness > 0.45) {
        mat.bumpMap = this.asphaltBumpTex;
        mat.bumpScale = 0.045;
        mat.roughness = Math.min(mat.roughness, 0.64);
        mat.metalness = Math.max(mat.metalness, 0.16);
        mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, 1.2);
        mat.needsUpdate = true;
      }
    });
  }

  public spawnCrashDebris(x: number, y: number, z: number, count = 12, impactVx = 0, impactVz = 0, glassCount = 4): void {
    const palette = [0x1f2937, 0x334155, 0xf97316, 0x94a3b8, 0xef4444];
    let any = false;
    for (let i = 0; i < count; i++) {
      const p = this.debrisPool[this.debrisCursor];
      this.debrisCursor = (this.debrisCursor + 1) % this.debrisPool.length;
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 6.5;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.8;
      p.y = y + 0.3 + Math.random() * 0.6;
      p.z = z + (Math.random() - 0.5) * 0.8;
      p.vx = impactVx * 0.3 + Math.cos(ang) * spd;
      p.vy = 2.8 + Math.random() * 5.2;
      p.vz = impactVz * 0.3 + Math.sin(ang) * spd;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.avx = (Math.random() - 0.5) * 18;
      p.avy = (Math.random() - 0.5) * 18;
      p.avz = (Math.random() - 0.5) * 18;
      const isGlass = i < glassCount;
      p.scaleX = isGlass ? 0.55 + Math.random() * 0.5 : 0.7 + Math.random() * 1.1;
      p.scaleY = isGlass ? 0.25 : 0.6 + Math.random() * 0.7;
      p.scaleZ = isGlass ? 0.55 + Math.random() * 0.5 : 0.7 + Math.random() * 1.0;
      p.life = 2.0 + Math.random() * 1.4;
      p.maxLife = p.life;
      p.bounces = 0;
      _color.setHex(isGlass ? 0xbae6fd : palette[i % palette.length]);
      this.debrisInstanced.setColorAt(
        (this.debrisCursor + this.debrisPool.length - 1) % this.debrisPool.length,
        _color,
      );
      any = true;
    }
    if (any && this.debrisInstanced.instanceColor) {
      this.debrisInstanced.instanceColor.needsUpdate = true;
    }
    this.spawnSparks(x, y + 0.3, z, Math.min(18, count + 4), impactVx * 0.35, impactVz * 0.35);
  }

  public spawnSparks(x: number, y: number, z: number, count = 10, baseVx = 0, baseVz = 0): void {
    for (let i = 0; i < count; i++) {
      const p = this.sparkPool[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % this.sparkPool.length;
      const ang = Math.random() * Math.PI * 2;
      const spd = 4.2 + Math.random() * 9.5;
      p.active = true;
      p.x = x;
      p.y = y + Math.random() * 0.25;
      p.z = z;
      p.vx = baseVx + Math.cos(ang) * spd;
      p.vy = 1.6 + Math.random() * 4.8;
      p.vz = baseVz + Math.sin(ang) * spd;
      p.rx = 0; p.ry = ang; p.rz = 0;
      p.avx = 0; p.avy = 0; p.avz = 0;
      p.scaleX = 1; p.scaleY = 1; p.scaleZ = 0.7 + Math.random() * 1.1;
      p.life = 0.35 + Math.random() * 0.28;
      p.maxLife = p.life;
      p.bounces = 0;
    }
  }

  public triggerWeaponShot(x: number, y: number, z: number, yaw: number, silenced = false): void {
    this.recoilVel += silenced ? 2.4 : 4.6;
    this.lastWeaponHeat = Math.min(1, this.lastWeaponHeat + 0.28);
    // Muzzle smoke wisp rising slowly
    const w = this.smokePool[this.smokeCursor];
    this.smokeCursor = (this.smokeCursor + 1) % this.smokePool.length;
    w.active = true;
    w.x = x + Math.sin(yaw) * 0.45;
    w.y = y + 0.05;
    w.z = z + Math.cos(yaw) * 0.45;
    w.vx = (Math.random() - 0.5) * 0.4 + Math.sin(yaw) * 0.6;
    w.vy = 0.9 + Math.random() * 0.7;
    w.vz = (Math.random() - 0.5) * 0.4 + Math.cos(yaw) * 0.6;
    w.life = 0.75 + Math.random() * 0.35;
    w.maxLife = w.life;
  }

  public spawnTireSmoke(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    heavy = false,
  ): void {
    const count = heavy ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const w = this.smokePool[this.smokeCursor];
      this.smokeCursor = (this.smokeCursor + 1) % this.smokePool.length;
      w.active = true;
      w.x = x + (Math.random() - 0.5) * 0.42;
      w.y = y + 0.14 + Math.random() * 0.18;
      w.z = z + (Math.random() - 0.5) * 0.42;
      w.vx = vx + (Math.random() - 0.5) * 1.4;
      w.vy = vy + Math.random() * 0.85;
      w.vz = vz + (Math.random() - 0.5) * 1.4;
      w.life = heavy ? 0.85 + Math.random() * 0.4 : 0.55 + Math.random() * 0.28;
      w.maxLife = w.life;
    }
  }

  public dropEmptyMagazine(x: number, y: number, z: number, heading: number): void {
    const m = this.magPool[this.magCursor];
    this.magCursor = (this.magCursor + 1) % this.magPool.length;
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);
    m.active = true;
    m.x = x + Math.sin(heading) * 0.28 + rx * 0.16;
    m.y = y;
    m.z = z + Math.cos(heading) * 0.28 + rz * 0.16;
    m.vx = rx * (0.6 + Math.random() * 0.5);
    m.vy = 0.8 + Math.random() * 0.5;
    m.vz = rz * (0.6 + Math.random() * 0.5);
    m.rx = 0; m.ry = heading; m.rz = 0;
    m.avx = (Math.random() - 0.5) * 14;
    m.avy = (Math.random() - 0.5) * 10;
    m.avz = (Math.random() - 0.5) * 14;
    m.scaleX = 1; m.scaleY = 1; m.scaleZ = 1;
    m.life = 3.2;
    m.maxLife = 3.2;
    m.bounces = 0;
  }

  public blastPropsAt(x: number, y: number, z: number, radius: number, force = 16): void {
    const r2 = radius * radius;
    for (const p of this.props) {
      if (p.state === 'respawning') continue;
      const dx = p.x - x;
      const dz = p.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 > r2) continue;
      const dist = Math.max(0.4, Math.sqrt(d2));
      const falloff = 1 - dist / radius;
      p.state = 'flying';
      p.timer = 14;
      p.vx += (dx / dist) * force * falloff;
      p.vz += (dz / dist) * force * falloff;
      p.vy += (5.5 + Math.random() * 5.0) * (0.45 + falloff * 0.55);
      p.avx = (Math.random() - 0.5) * 16;
      p.avy = (Math.random() - 0.5) * 14;
      p.avz = (Math.random() - 0.5) * 16;
    }
    this.spawnCrashDebris(x, y, z, 14, 0, 0, 5);
  }

  public spawnVortexPuff(x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number, grow: number): void {
    const vp = this.vortexPool[this.vortexCursor];
    this.vortexCursor = (this.vortexCursor + 1) % this.vortexPool.length;
    vp.active = true;
    vp.x = x;
    vp.y = y;
    vp.z = z;
    vp.vx = vx;
    vp.vy = vy;
    vp.vz = vz;
    vp.size = size;
    vp.grow = grow;
    vp.life = 0.65 + Math.random() * 0.45;
    vp.maxLife = vp.life;
    vp.rot = Math.random() * Math.PI * 2;
  }

  public update(input: NextGenUpdateInput): void {
    if (this.disposed) return;
    const { dt, elapsed, isMainOutdoor, isIndoors, gameTimeHours, weather } = input;
    this.root.visible = isMainOutdoor && !isIndoors;

    // 1. Dynamic Sky-Synced IBL Reflections
    const bucket: TimeBucket =
      gameTimeHours >= 5.0 && gameTimeHours < 7.6
        ? 'dawn'
        : gameTimeHours >= 7.6 && gameTimeHours < 16.8
          ? 'day'
          : gameTimeHours >= 16.8 && gameTimeHours < 19.6
            ? 'sunset'
            : 'night';
    if (bucket !== this.activeBucket && this.envMaps[bucket]) {
      this.activeBucket = bucket;
      this.scene.environment = this.envMaps[bucket]!;
    }
    const wetTarget = isIndoors ? 0 : weather === 'storm' ? 1.0 : weather === 'rain' ? 0.72 : 0;
    this.wetness += (wetTarget - this.wetness) * (1 - Math.exp(-0.9 * dt));
    const baseEnv = bucket === 'night' ? 0.6 : bucket === 'sunset' ? 0.74 : bucket === 'dawn' ? 0.64 : 0.56;
    this.scene.environmentIntensity = baseEnv + this.wetness * 0.28;

    // Wet puddles fade in smoothly during monsoon rain
    this.puddleMesh.visible = isMainOutdoor && !isIndoors && this.wetness > 0.03;
    this.puddleMat.opacity = this.wetness * 0.76;

    // 2. Animated Ocean Ripples
    this.waterRippleTex.offset.x = (elapsed * 0.022) % 1;
    this.waterRippleTex.offset.y = (elapsed * 0.015) % 1;

    // 3. Volumetric Sun God-Rays (Dawn & Golden Sunset)
    const rayIntensity =
      !isMainOutdoor || isIndoors || weather === 'storm'
        ? 0
        : bucket === 'sunset'
          ? 0.68
          : bucket === 'dawn'
            ? 0.54
            : 0.14;
    this.godRaysGroup.visible = rayIntensity > 0.02;
    if (this.godRaysGroup.visible) {
      this.godRayMat.opacity = rayIntensity * (0.88 + Math.sin(elapsed * 0.7) * 0.12);
      this.godRaysGroup.position.set(input.playerX, 0, input.playerZ);
      this.godRaysGroup.rotation.y = bucket === 'dawn' ? -0.65 : 0.72;
    }

    // 4. Per-Wheel Suspension, Body Brake Heat & Ground Contact Shadow
    const v = input.vehicle;
    if (v && !v.isAirCraft && !v.isWaterCraft && !isIndoors) {
      const accelG = THREE.MathUtils.clamp((v.speed - this.prevVehSpeed) / Math.max(0.016, dt) * 0.012, -0.14, 0.14);
      const latG = THREE.MathUtils.clamp(v.steerAngle * Math.abs(v.speed) * 0.0085, -0.11, 0.11);
      const roadRipple = v.isAirborne ? 0 : Math.sin(elapsed * Math.max(4, Math.abs(v.speed) * 0.9)) * Math.min(0.026, Math.abs(v.speed) * 0.0012);
      const roadBumpR = v.isAirborne ? 0 : Math.cos(elapsed * Math.max(4.5, Math.abs(v.speed) * 0.96) + 1.1) * Math.min(0.024, Math.abs(v.speed) * 0.0011);

      const targets = {
        fl: v.isAirborne ? -0.09 : Math.max(-0.08, Math.min(0.08, -accelG + latG + roadRipple)),
        fr: v.isAirborne ? -0.09 : Math.max(-0.08, Math.min(0.08, -accelG - latG + roadBumpR)),
        rl: v.isAirborne ? -0.08 : Math.max(-0.08, Math.min(0.08, accelG + latG - roadRipple * 0.7)),
        rr: v.isAirborne ? -0.08 : Math.max(-0.08, Math.min(0.08, accelG - latG - roadBumpR * 0.7)),
      };
      const keys = ['fl', 'fr', 'rl', 'rr'] as const;
      for (const k of keys) {
        const acc = (targets[k] - this.suspOffsets[k]) * 78 - this.suspVels[k] * 11.5;
        this.suspVels[k] += acc * dt;
        this.suspOffsets[k] += this.suspVels[k] * dt;
      }
      const wheelPairs: Array<[THREE.Group, number]> = [
        [v.rig.frontLeftWheel, this.suspOffsets.fl],
        [v.rig.frontRightWheel, this.suspOffsets.fr],
        [v.rig.rearLeftWheel, this.suspOffsets.rl],
        [v.rig.rearRightWheel, this.suspOffsets.rr],
      ];
      for (const [wg, off] of wheelPairs) {
        if (!this.wheelBaseY.has(wg)) {
          this.wheelBaseY.set(wg, wg.position.y);
        }
        wg.position.y = this.wheelBaseY.get(wg)! + off;
      }

      // Brake disc heat glow on rims during hard high-speed braking
      const brakeTarget = v.isBraking && Math.abs(v.speed) > 12 ? 1 : 0;
      this.prevBrakeHeat += (brakeTarget - this.prevBrakeHeat) * (1 - Math.exp(-3.5 * dt));
      if (v.rig.rimMat) {
        if (this.prevBrakeHeat > 0.08) {
          v.rig.rimMat.emissive.setHex(0xf97316);
          v.rig.rimMat.emissiveIntensity = this.prevBrakeHeat * 0.85;
        } else if (v.rig.rimMat.emissiveIntensity > 0) {
          v.rig.rimMat.emissiveIntensity = 0;
        }
      }

      // Soft contact shadow directly beneath vehicle
      const groundY = this.getSurfaceHeight(v.x, v.z);
      this.vehicleShadow.visible = true;
      this.vehicleShadow.position.set(v.x, groundY + 0.032, v.z);
      this.vehicleShadow.rotation.y = v.heading;
      const airScale = Math.max(0.45, 1 - Math.max(0, v.y - groundY) * 0.06);
      this.vehicleShadow.scale.set(v.width * 1.38 * airScale, 1, v.length * 1.24 * airScale);

      // Wheel dust & billowing tire smoke during drifts, speed, or hard braking
      this.vortexSpawnAccum += dt;
      if (
        !v.isAirborne &&
        ((Math.abs(v.speed) > 13 && Math.abs(v.steerAngle) > 0.1) || (v.isBraking && Math.abs(v.speed) > 8)) &&
        this.vortexSpawnAccum > 0.048
      ) {
        this.vortexSpawnAccum = 0;
        const backX = v.x - Math.sin(v.heading) * (v.length * 0.44);
        const backZ = v.z - Math.cos(v.heading) * (v.length * 0.44);
        const latX = Math.cos(v.heading) * (v.width * 0.36);
        const latZ = -Math.sin(v.heading) * (v.width * 0.36);
        this.spawnVortexPuff(backX, v.y + 0.25, backZ, -v.vx * 0.15, 0.85, -v.vz * 0.15, 0.65, 2.4);
        this.spawnTireSmoke(backX - latX, v.y, backZ + latZ, -v.vx * 0.12, 0.7, -v.vz * 0.12, v.isBraking);
        this.spawnTireSmoke(backX + latX, v.y, backZ - latZ, -v.vx * 0.12, 0.7, -v.vz * 0.12, v.isBraking);
      }
      this.prevVehSpeed = v.speed;
    } else if (v && v.isHelicopter && v.altitude < 16 && !isIndoors) {
      // Helicopter low-altitude rotor downwash dust vortex
      this.vehicleShadow.visible = false;
      this.vortexSpawnAccum += dt;
      if (this.vortexSpawnAccum > 0.055) {
        this.vortexSpawnAccum = 0;
        const ang = Math.random() * Math.PI * 2;
        const groundY = this.getSurfaceHeight(v.x, v.z);
        this.spawnVortexPuff(
          v.x + Math.cos(ang) * 2.2,
          groundY + 0.28,
          v.z + Math.sin(ang) * 2.2,
          Math.cos(ang) * 7.5,
          1.2,
          Math.sin(ang) * 7.5,
          1.0,
          2.8,
        );
      }
    } else {
      this.vehicleShadow.visible = false;
      this.prevVehSpeed = 0;
    }

    // 5. Weapon Recoil Spring & Grounded Character Stride Polish
    const rAcc = -this.recoilKick * 96 - this.recoilVel * 14.0;
    this.recoilVel += rAcc * dt;
    this.recoilKick += this.recoilVel * dt;
    this.lastWeaponHeat = Math.max(0, this.lastWeaponHeat - dt * 0.35);

    const rig = input.playerRig;
    if (rig && !v) {
      if (Math.abs(this.recoilKick) > 0.002 && !input.playerRagdollActive) {
        rig.rightShoulder.rotation.x -= this.recoilKick * 0.16;
        rig.bodyPivot.rotation.x -= this.recoilKick * 0.04;
      } else if (input.playerRagdollActive) {
        // Extra multi-limb flail for ragdoll hits
        rig.leftShoulder.rotation.z = -0.75 + Math.sin(elapsed * 18) * 0.4;
        rig.rightShoulder.rotation.z = 0.75 - Math.cos(elapsed * 18) * 0.4;
      }
      // Subtle grounded weight lean during sprint/stop
      if (input.playerGrounded && !input.playerRagdollActive && input.playerSpeed > 1.2) {
        rig.bodyPivot.rotation.x += Math.min(0.11, input.playerSpeed * 0.009) * dt * 8;
      }
    }

    // 6. Update Destructible Street Props
    if (isMainOutdoor && !isIndoors) {
      this.updateProps(dt, v);
    }

    // 7. Update Pooled Physics Systems
    this.updatePieces(this.debrisPool, this.debrisInstanced, dt, 19.5, 0.38, true);
    this.updatePieces(this.sparkPool, this.sparkInstanced, dt, 14.0, 0.55, false);
    this.updatePieces(this.magPool, this.magInstanced, dt, 18.0, 0.32, true);
    this.updateSmoke(dt);
    this.updateVortex(dt);
  }

  private updateProps(dt: number, veh: NextGenUpdateInput['vehicle']): void {
    const vRad = veh && !veh.isAirCraft ? Math.max(veh.width, veh.length) * 0.42 : 0;
    const vSpd = veh ? Math.abs(veh.speed) : 0;

    for (const p of this.props) {
      if (p.state === 'intact') {
        if (veh && !veh.isAirCraft && !veh.isAirborne && vSpd > 2.2) {
          const dx = p.x - veh.x;
          const dz = p.z - veh.z;
          const minD = vRad + p.radius;
          if (dx * dx + dz * dz < minD * minD) {
            const dist = Math.max(0.2, Math.hypot(dx, dz));
            const nx = dx / dist;
            const nz = dz / dist;
            p.state = 'flying';
            p.timer = 20;
            const kick = Math.max(6.5, vSpd * 0.72);
            p.vx = veh.vx * 0.55 + nx * kick;
            p.vz = veh.vz * 0.55 + nz * kick;
            p.vy = 3.2 + Math.min(8.5, vSpd * 0.24);
            p.avx = (Math.random() - 0.5) * 14;
            p.avy = (Math.random() - 0.5) * 12;
            p.avz = (Math.random() - 0.5) * 14;
            this.spawnSparks(p.x, p.y, p.z, p.kind === 'bollard' ? 9 : 4, p.vx * 0.2, p.vz * 0.2);
          }
        }
        continue;
      }

      p.timer -= dt;
      if (p.state === 'flying') {
        p.vy -= 18.5 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += p.avx * dt;
        p.ry += p.avy * dt;
        p.rz += p.avz * dt;
        const floorY = this.getSurfaceHeight(p.x, p.z) + p.halfH * 0.65;
        if (p.y <= floorY) {
          p.y = floorY;
          if (Math.abs(p.vy) > 2.2) {
            p.vy = -p.vy * 0.36;
            p.vx *= 0.68;
            p.vz *= 0.68;
            p.avx *= 0.65;
            p.avz *= 0.65;
          } else {
            p.vy = 0;
            p.vx *= 0.85;
            p.vz *= 0.85;
            if (Math.hypot(p.vx, p.vz) < 0.25) {
              p.state = 'resting';
            }
          }
        }
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.set(p.rx, p.ry, p.rz);
      }

      if (p.timer <= 0) {
        p.x = p.homeX;
        p.y = p.homeY;
        p.z = p.homeZ;
        p.vx = 0; p.vy = 0; p.vz = 0;
        p.rx = 0; p.ry = p.homeHeading; p.rz = 0;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.set(0, p.homeHeading, 0);
        p.state = 'intact';
      }
    }
  }

  private updatePieces(
    pool: PhysicsPiece[],
    mesh: THREE.InstancedMesh,
    dt: number,
    gravity: number,
    bounce: number,
    fadeScale: boolean,
  ): void {
    let any = false;
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (!p.active) continue;
      any = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _mat.makeScale(0, 0, 0);
        _mat.setPosition(0, -60, 0);
        mesh.setMatrixAt(i, _mat);
        continue;
      }
      p.vy -= gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += p.avx * dt;
      p.ry += p.avy * dt;
      p.rz += p.avz * dt;
      const gy = this.getSurfaceHeight(p.x, p.z) + 0.04;
      if (p.y < gy) {
        p.y = gy;
        p.vy = -p.vy * bounce;
        p.vx *= 0.62;
        p.vz *= 0.62;
        p.avx *= 0.55;
        p.avz *= 0.55;
        p.bounces += 1;
      }
      const s = fadeScale ? Math.min(1, p.life / (p.maxLife * 0.35)) : Math.min(1, p.life / p.maxLife);
      _pos.set(p.x, p.y, p.z);
      if (fadeScale) {
        _euler.set(p.rx, p.ry, p.rz);
      } else {
        // Align spark streak along its velocity vector
        _euler.set(0, Math.atan2(p.vx, p.vz), 0);
      }
      _quat.setFromEuler(_euler);
      _scale.set(p.scaleX * s, p.scaleY * s, p.scaleZ * s);
      _mat.compose(_pos, _quat, _scale);
      mesh.setMatrixAt(i, _mat);
    }
    if (any) mesh.instanceMatrix.needsUpdate = true;
  }

  private updateSmoke(dt: number): void {
    let any = false;
    for (let i = 0; i < this.smokePool.length; i++) {
      const w = this.smokePool[i];
      if (!w.active) continue;
      any = true;
      w.life -= dt;
      if (w.life <= 0) {
        w.active = false;
        _mat.makeScale(0, 0, 0);
        _mat.setPosition(0, -60, 0);
        this.smokeInstanced.setMatrixAt(i, _mat);
        continue;
      }
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.z += w.vz * dt;
      const t = 1 - w.life / w.maxLife;
      const s = 0.6 + t * 2.1;
      _pos.set(w.x, w.y, w.z);
      _euler.set(0, t * 2.2, 0);
      _quat.setFromEuler(_euler);
      _scale.set(s, s, s);
      _mat.compose(_pos, _quat, _scale);
      this.smokeInstanced.setMatrixAt(i, _mat);
    }
    if (any) this.smokeInstanced.instanceMatrix.needsUpdate = true;
  }

  private updateVortex(dt: number): void {
    let any = false;
    for (let i = 0; i < this.vortexPool.length; i++) {
      const vp = this.vortexPool[i];
      if (!vp.active) continue;
      any = true;
      vp.life -= dt;
      if (vp.life <= 0) {
        vp.active = false;
        _mat.makeScale(0, 0, 0);
        _mat.setPosition(0, -60, 0);
        this.vortexInstanced.setMatrixAt(i, _mat);
        continue;
      }
      vp.x += vp.vx * dt;
      vp.y += vp.vy * dt;
      vp.z += vp.vz * dt;
      vp.vx *= 1 - Math.min(1, 2.2 * dt);
      vp.vz *= 1 - Math.min(1, 2.2 * dt);
      vp.rot += 2.6 * dt;
      const t = 1 - vp.life / vp.maxLife;
      const s = vp.size + vp.grow * t;
      const fade = 1 - t * t;
      _pos.set(vp.x, vp.y, vp.z);
      _euler.set(-Math.PI * 0.5, vp.rot, 0);
      _quat.setFromEuler(_euler);
      _scale.set(s * fade + 0.15, s * fade + 0.15, 1);
      _mat.compose(_pos, _quat, _scale);
      this.vortexInstanced.setMatrixAt(i, _mat);
    }
    if (any) this.vortexInstanced.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    Object.values(this.envMaps).forEach((tex) => tex?.dispose());
    this.envMaps = {};
    this.sharedTextures.forEach((tex) => tex.dispose());
    this.sharedTextures = [];
    this.propGeos.forEach((g) => g.dispose());
    this.propMats.forEach((m) => m.dispose());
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
