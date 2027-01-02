import * as THREE from 'three';
import { VEHICLE_SPECS } from './data';
import { LoadedGlbCharacter } from './glbLoader';
import { CharacterRig, createVehicleMesh, VehicleRig } from './models';
import { ProceduralTextureSet } from './textures';
import { EmoteId, ProtagonistId, VehicleKind, WeatherType } from './types';

import {
  DEFAULT_LOBBY_PAINT_HEX,
  LOBBY_PAINT_SWATCHES,
  LOBBY_STARTER_KINDS,
  type LobbyCameraPreset,
  type LobbySpawnId,
} from './starterData';

export {
  DEFAULT_LOBBY_PAINT_HEX,
  LOBBY_PAINT_SWATCHES,
  LOBBY_STARTER_KINDS,
  type LobbyCameraPreset,
  type LobbySpawnId,
};

export const LOBBY_STAGE_CENTER = { x: 76.5, z: -10.0 } as const;
export const LOBBY_STAGE_Y = 210.0;

const DAIS_TOP_Y = 0.6;
const TURNTABLE_OFFSET_X = 2.85;
const TURNTABLE_OFFSET_Z = 0.45;
const TURNTABLE_TOP_Y = 0.84;

const JASON_SLOT = { x: -3.75, z: 1.35, yaw: 0.24 } as const;
const LUCIA_SLOT = { x: -1.62, z: 1.05, yaw: -0.18 } as const;
const FOUNTAIN_POS = { x: 0.0, z: 4.85 } as const;

const YAW_MIN = -0.78;
const YAW_MAX = 0.78;
const PITCH_MIN = 0.08;
const PITCH_MAX = 0.48;
const MOTE_COUNT = 54;
const FOUNTAIN_DROP_COUNT = 42;
const AURA_SPARK_COUNT = 40;
const RAIN_COUNT = 90;

interface CameraPresetSpec {
  tx: number;
  ty: number;
  tz: number;
  yaw: number;
  pitch: number;
  dist: number;
  driftAmp: number;
  driftSpeed: number;
}

const CAMERA_PRESETS: Record<LobbyCameraPreset, CameraPresetSpec> = {
  duo: {
    tx: 0.15,
    ty: 2.55,
    tz: 0.55,
    yaw: 0.02,
    pitch: 0.15,
    dist: 12.1,
    driftAmp: 0.032,
    driftSpeed: 0.16,
  },
  hero: {
    tx: -2.4,
    ty: 1.58,
    tz: 1.15,
    yaw: 0.1,
    pitch: 0.08,
    dist: 4.5,
    driftAmp: 0.04,
    driftSpeed: 0.18,
  },
  ride: {
    tx: TURNTABLE_OFFSET_X + 0.35,
    ty: 1.88,
    tz: TURNTABLE_OFFSET_Z,
    yaw: -0.28,
    pitch: 0.17,
    dist: 6.4,
    driftAmp: 0.09,
    driftSpeed: 0.14,
  },
  wide: {
    tx: 0.0,
    ty: 2.75,
    tz: 0.2,
    yaw: 0.0,
    pitch: 0.19,
    dist: 16.0,
    driftAmp: 0.06,
    driftSpeed: 0.11,
  },
};

const _scratchTarget = new THREE.Vector3();
const _scratchCam = new THREE.Vector3();
const _scratchColor = new THREE.Color();
const _skyZenith = new THREE.Color();
const _skyMid = new THREE.Color();
const _skyHorizon = new THREE.Color();
const _skySun = new THREE.Color();

function createMarbleDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#e5dcd1');
    grad.addColorStop(0.5, '#d9cfc3');
    grad.addColorStop(1, '#cfc3b6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle travertine veining
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      const sx = rand() * size;
      const sy = rand() * size;
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(
        sx + (rand() - 0.5) * 90,
        sy + (rand() - 0.5) * 60,
        sx + (rand() - 0.5) * 120,
        sy + (rand() - 0.5) * 80,
      );
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(130,115,102,0.09)' : 'rgba(255,250,244,0.18)';
      ctx.lineWidth = 0.8 + rand() * 1.4;
      ctx.stroke();
    }

    // Large architectural marble tile joints
    const cols = 8;
    const rows = 4;
    ctx.strokeStyle = 'rgba(105, 92, 82, 0.28)';
    ctx.lineWidth = 1.2;
    for (let c = 1; c < cols; c++) {
      const x = (c / cols) * size;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = (r / rows) * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }

    // Subtle dark bronze inlaid border
    ctx.strokeStyle = 'rgba(120, 92, 58, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(9, 11, size - 18, size - 22);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createCobblestoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4e4640';
    ctx.fillRect(0, 0, size, size);

    const palette = ['#a48b78', '#8f7d72', '#b9a390', '#7e7672', '#9d826c', '#c3b2a2', '#706a68'];
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const grid = 10;
    const cell = size / grid;
    for (let gy = -1; gy <= grid; gy++) {
      for (let gx = -1; gx <= grid; gx++) {
        const cx = (gx + 0.5 + (rand() - 0.5) * 0.34) * cell;
        const cy = (gy + 0.5 + (rand() - 0.5) * 0.34) * cell;
        const rx = cell * (0.4 + rand() * 0.14);
        const ry = cell * (0.36 + rand() * 0.14);
        const sides = 5 + Math.floor(rand() * 2);
        const rot = rand() * Math.PI;
        ctx.beginPath();
        for (let s = 0; s < sides; s++) {
          const a = rot + (s / sides) * Math.PI * 2;
          const jitter = 0.86 + rand() * 0.24;
          const px = cx + Math.cos(a) * rx * jitter;
          const py = cy + Math.sin(a) * ry * jitter;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.fill();
        ctx.strokeStyle = 'rgba(46, 39, 35, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3.6);
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createTurntableDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size * 0.5;
    const cy = size * 0.5;
    const r = size * 0.49;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
    grad.addColorStop(0, '#494c54');
    grad.addColorStop(0.55, '#2b2e35');
    grad.addColorStop(0.86, '#1a1c21');
    grad.addColorStop(1, '#262930');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,248,235,0.035)' : 'rgba(0,0,0,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.14, Math.sin(a) * r * 0.14);
      ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
      ctx.stroke();
    }
    for (const frac of [0.28, 0.58, 0.84, 0.93]) {
      ctx.beginPath();
      ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
      ctx.strokeStyle = frac > 0.9 ? 'rgba(245, 184, 81, 0.72)' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = frac > 0.9 ? 3 : 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createSkylineWindowTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    let seed = 3141;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const cols = 10;
    const rows = 28;
    const cw = w / cols;
    const rh = h / rows;
    for (let r = 1; r < rows - 1; r++) {
      const bandLit = rand() > 0.25;
      for (let c = 1; c < cols - 1; c++) {
        if (bandLit && rand() > 0.44) {
          const pick = rand();
          ctx.fillStyle = pick > 0.65 ? '#ffe7b3' : pick > 0.3 ? '#ffd089' : '#c7e6ff';
          ctx.fillRect(c * cw + 2, r * rh + 2.5, cw - 4.5, rh - 5);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createBokehTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.38, 'rgba(255,255,255,0.68)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.16)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSkyDomeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color(0x52739d) },
      uMid: { value: new THREE.Color(0xd7a885) },
      uHorizon: { value: new THREE.Color(0xf7c98f) },
      uSunColor: { value: new THREE.Color(0xfff1c7) },
      uSunDir: { value: new THREE.Vector3(0.56, 0.24, -0.79).normalize() },
      uNightFactor: { value: 0.0 },
      uOvercast: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNightFactor;
      uniform float uOvercast;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.26, h));
        col = mix(col, uZenith, smoothstep(0.22, 0.78, h));

        // Soft painted sunset cloud bands
        if (h > 0.04) {
          float wisp1 = sin(d.x * 9.0 + d.z * 3.5) * cos(d.y * 28.0 - 1.2);
          float wisp2 = sin(d.x * 16.0 - d.z * 7.0) * sin(d.y * 44.0 + 0.8);
          float cloud = smoothstep(0.28, 0.88, (wisp1 * 0.65 + wisp2 * 0.35) * 0.5 + 0.5);
          float band = smoothstep(0.04, 0.22, h) * (1.0 - smoothstep(0.45, 0.88, h));
          vec3 cloudCol = mix(uHorizon * 1.08, uSunColor, 0.42);
          cloudCol = mix(cloudCol, vec3(0.42, 0.46, 0.52), uOvercast * 0.65);
          cloudCol = mix(cloudCol, vec3(0.14, 0.17, 0.28), uNightFactor * 0.82);
          col = mix(col, cloudCol, cloud * band * (0.28 + uOvercast * 0.22));
        }

        // Solar disc & warm atmospheric bloom
        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sunAmt, 8.0) * 0.46 + pow(sunAmt, 42.0) * 0.55;
        float disc = smoothstep(0.9965, 0.9992, sunAmt) * 1.15;
        col += uSunColor * (halo + disc) * (1.0 - uOvercast * 0.78) * (1.0 - uNightFactor * 0.72);

        // Subtle twinkling stars at night
        if (uNightFactor > 0.15 && h > 0.12) {
          vec2 sg = floor(d.xz / (d.y + 0.15) * 65.0);
          float st = step(0.992, hash21(sg));
          col += vec3(0.9, 0.95, 1.0) * st * uNightFactor * (1.0 - uOvercast) * smoothstep(0.12, 0.4, h) * 0.75;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function buildTopiaryTree(
  radius: number,
  trunkHeight: number,
  leafMatA: THREE.Material,
  leafMatB: THREE.Material,
  trunkMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  if (trunkHeight > 0.02) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.09, radius * 0.14, trunkHeight, 8),
      trunkMat,
    );
    trunk.position.y = trunkHeight * 0.5;
    g.add(trunk);
  }
  const crownY = trunkHeight + radius * 0.88;
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 2), leafMatA);
  core.position.y = crownY;
  core.scale.set(1.02, 0.96, 1.02);
  g.add(core);

  const offsets: Array<[number, number, number, number]> = [
    [0.42, 0.28, 0.22, 0.58],
    [-0.44, 0.22, 0.26, 0.55],
    [0.12, 0.46, -0.24, 0.52],
    [-0.22, -0.18, 0.44, 0.52],
    [0.36, -0.22, -0.32, 0.5],
  ];
  offsets.forEach(([ox, oy, oz, sc], idx) => {
    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius * sc, 1),
      idx % 2 === 0 ? leafMatB : leafMatA,
    );
    puff.position.set(ox * radius, crownY + oy * radius, oz * radius);
    g.add(puff);
  });
  return g;
}

function clampAngleDiff(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function lerpAngle(from: number, to: number, alpha: number): number {
  return from + clampAngleDiff(from, to) * alpha;
}

function disposeObjectSubtree(root: THREE.Object3D): void {
  const stack: THREE.Object3D[] = [root];
  while (stack.length > 0) {
    const obj = stack.pop()!;
    if (obj.userData?._isCustomVehicle) continue;
    for (let i = 0; i < obj.children.length; i++) {
      stack.push(obj.children[i]);
    }
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
      if (obj.geometry) obj.geometry.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        for (const m of mat) m.dispose();
      } else if (mat) {
        mat.dispose();
      }
    }
  }
}

export class LobbyShowcaseStage {
  public readonly group = new THREE.Group();
  private readonly textures: ProceduralTextureSet;
  private readonly ownedTextures: THREE.Texture[] = [];

  private readonly turntableGroup = new THREE.Group();
  private readonly vehicleMount = new THREE.Group();
  private showcaseRig: VehicleRig | null = null;
  private showcaseKind: VehicleKind | null = null;
  private vehicleDropY = 0;
  private vehicleDropVel = 0;
  private turntableAngle = -0.66;

  private readonly skyMat: THREE.ShaderMaterial;
  private readonly bayWaterMat: THREE.MeshBasicMaterial;
  private readonly sunReflectMat: THREE.MeshBasicMaterial;
  private readonly skylineMat: THREE.MeshStandardMaterial;
  private readonly mountainMat: THREE.MeshBasicMaterial;
  private readonly amberLedMat: THREE.MeshStandardMaterial;
  private readonly turntableRingMat: THREE.MeshBasicMaterial;
  private readonly archGlowMat: THREE.MeshBasicMaterial;
  private readonly bridgeTrailWarmMat: THREE.MeshBasicMaterial;
  private readonly bridgeTrailRedMat: THREE.MeshBasicMaterial;
  private readonly fountainRipple: THREE.Mesh;

  private readonly warmRimLight: THREE.PointLight;
  private readonly coolFillLight: THREE.PointLight;
  private readonly frontFillLight: THREE.PointLight;

  private readonly moteGeo: THREE.BufferGeometry;
  private readonly moteMat: THREE.PointsMaterial;
  private readonly moteBaseX = new Float32Array(MOTE_COUNT);
  private readonly moteBaseY = new Float32Array(MOTE_COUNT);
  private readonly moteBaseZ = new Float32Array(MOTE_COUNT);
  private readonly moteSpeed = new Float32Array(MOTE_COUNT);
  private readonly motePhase = new Float32Array(MOTE_COUNT);

  private readonly dropGeo: THREE.BufferGeometry;
  private readonly dropAngle = new Float32Array(FOUNTAIN_DROP_COUNT);
  private readonly dropRadius = new Float32Array(FOUNTAIN_DROP_COUNT);
  private readonly dropHeight = new Float32Array(FOUNTAIN_DROP_COUNT);
  private readonly dropPhase = new Float32Array(FOUNTAIN_DROP_COUNT);

  // Live hero power-aura VFX (Lucia violet shadow burst / Jason golden fire embers)
  private readonly auraGroup = new THREE.Group();
  private readonly auraRing: THREE.Mesh;
  private readonly auraRingMat: THREE.MeshBasicMaterial;
  private readonly auraSparkGeo: THREE.BufferGeometry;
  private readonly auraSparkMat: THREE.PointsMaterial;
  private readonly auraSparkAngle = new Float32Array(AURA_SPARK_COUNT);
  private readonly auraSparkSpeed = new Float32Array(AURA_SPARK_COUNT);
  private readonly auraSparkRad = new Float32Array(AURA_SPARK_COUNT);

  // Lightweight terrace rain overlay for rainy/stormy lobby weather
  private readonly rainLines: THREE.LineSegments;
  private readonly rainGeo: THREE.BufferGeometry;
  private readonly rainX = new Float32Array(RAIN_COUNT);
  private readonly rainY = new Float32Array(RAIN_COUNT);
  private readonly rainZ = new Float32Array(RAIN_COUNT);

  // Game Creator Stage VFX: Volumetric spotlights, rotating holographic sweep rings & wheel dry-ice mist
  private readonly stageSpotCones: THREE.Mesh[] = [];
  private readonly holoSweepRing: THREE.Mesh;
  private readonly holoSweepRingMat: THREE.MeshBasicMaterial;
  private readonly heroHoloRing: THREE.Mesh;
  private readonly heroHoloRingMat: THREE.MeshBasicMaterial;
  private readonly mistGeo: THREE.BufferGeometry;
  private readonly mistMat: THREE.PointsMaterial;
  private readonly mistAngle = new Float32Array(28);
  private readonly mistSpeed = new Float32Array(28);
  private readonly mistPhase = new Float32Array(28);
  private readonly bridgeBeacons: THREE.MeshBasicMaterial[] = [];

  private active = false;
  private preset: LobbyCameraPreset = 'duo';
  private curYaw = CAMERA_PRESETS.duo.yaw;
  private targetYaw = CAMERA_PRESETS.duo.yaw;
  private curPitch = CAMERA_PRESETS.duo.pitch;
  private targetPitch = CAMERA_PRESETS.duo.pitch;
  private curDist = CAMERA_PRESETS.duo.dist;
  private targetDist = CAMERA_PRESETS.duo.dist;
  private readonly curLook = new THREE.Vector3(
    LOBBY_STAGE_CENTER.x + CAMERA_PRESETS.duo.tx,
    LOBBY_STAGE_Y + CAMERA_PRESETS.duo.ty,
    LOBBY_STAGE_CENTER.z + CAMERA_PRESETS.duo.tz,
  );
  private userOrbitCooldown = 0;
  private cameraSnapped = false;

  private activeEmote: EmoteId | null = null;
  private emoteTarget: ProtagonistId = 'jason';
  private emoteElapsed = 0;
  private emoteDuration = 2.6;
  private fxUpdateAccum = 0;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, maxAnisotropy: number) {
    this.textures = textures;
    this.group.name = 'LobbyShowcaseStage';
    this.group.position.set(LOBBY_STAGE_CENTER.x, LOBBY_STAGE_Y, LOBBY_STAGE_CENTER.z);
    this.group.visible = false;

    const marbleTex = createMarbleDeckTexture(maxAnisotropy);
    const cobbleTex = createCobblestoneTexture(maxAnisotropy);
    const turntableTex = createTurntableDeckTexture(maxAnisotropy);
    const windowTex = createSkylineWindowTexture();
    const bokehTex = createBokehTexture();
    this.ownedTextures.push(marbleTex, cobbleTex, turntableTex, windowTex, bokehTex);

    // 1. Dynamic Gradient Sky Dome (Golden Hour / Dawn / Day / Night)
    this.skyMat = createSkyDomeMaterial();
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(235, 32, 20), this.skyMat);
    skyDome.renderOrder = -10;
    this.group.add(skyDome);

    // Core architectural PBR materials
    const stoneLightMat = new THREE.MeshStandardMaterial({
      color: 0xd8cec2,
      roughness: 0.62,
      metalness: 0.06,
    });
    const stoneMidMat = new THREE.MeshStandardMaterial({
      color: 0xb7a796,
      roughness: 0.72,
      metalness: 0.05,
    });
    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: 0xc29873,
      roughness: 0.74,
      metalness: 0.05,
    });
    const stepDarkMat = new THREE.MeshStandardMaterial({
      color: 0x3b3d42,
      roughness: 0.48,
      metalness: 0.25,
    });
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x1e2025,
      roughness: 0.3,
      metalness: 0.72,
      envMapIntensity: 1.25,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xc69b57,
      roughness: 0.28,
      metalness: 0.85,
      envMapIntensity: 1.35,
    });
    const leafMatA = new THREE.MeshStandardMaterial({
      color: 0x4b6431,
      roughness: 0.84,
      metalness: 0.02,
    });
    const leafMatB = new THREE.MeshStandardMaterial({
      color: 0x5f7d3a,
      roughness: 0.8,
      metalness: 0.02,
    });
    const deepCanopyMat = new THREE.MeshStandardMaterial({
      color: 0x2d4225,
      roughness: 0.9,
      metalness: 0.0,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x4a3525,
      roughness: 0.92,
      metalness: 0.0,
    });
    this.amberLedMat = new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.1,
    });
    this.turntableRingMat = new THREE.MeshBasicMaterial({
      color: 0xf5b851,
      transparent: true,
      opacity: 0.95,
    });
    this.archGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffb86c,
      transparent: true,
      opacity: 0.82,
    });

    // 2. Cobblestone Forecourt & Terrace Slab
    const cobbleMat = new THREE.MeshStandardMaterial({
      map: cobbleTex,
      roughness: 0.78,
      metalness: 0.06,
    });
    const forecourt = new THREE.Mesh(new THREE.BoxGeometry(36, 0.8, 18), cobbleMat);
    forecourt.position.set(0, -0.4, 2.8);
    forecourt.receiveShadow = true;
    this.group.add(forecourt);

    // 3. Three-Stepped Rectangular Cream-Marble Dais with Warm Amber LED Under-Glow
    const steps: Array<{ w: number; d: number; y: number; h: number }> = [
      { w: 13.8, d: 6.9, y: 0.1, h: 0.2 },
      { w: 13.0, d: 6.1, y: 0.3, h: 0.2 },
      { w: 12.2, d: 5.3, y: 0.5, h: 0.2 },
    ];
    for (const s of steps) {
      const riser = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, s.d), stepDarkMat);
      riser.position.set(0, s.y, 0.35);
      riser.receiveShadow = true;
      this.group.add(riser);

      const tread = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.06, 0.035, s.d + 0.06), stoneLightMat);
      tread.position.set(0, s.y + s.h * 0.5, 0.35);
      tread.receiveShadow = true;
      this.group.add(tread);

      // Subtle warm amber under-step LED strip along front & sides
      const frontLed = new THREE.Mesh(new THREE.BoxGeometry(s.w - 0.12, 0.024, 0.03), this.amberLedMat);
      frontLed.position.set(0, s.y + s.h * 0.5 - 0.032, 0.35 + s.d * 0.5 + 0.012);
      this.group.add(frontLed);

      for (const side of [-1, 1] as const) {
        const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.024, s.d - 0.12), this.amberLedMat);
        sideLed.position.set(side * (s.w * 0.5 + 0.012), s.y + s.h * 0.5 - 0.032, 0.35);
        this.group.add(sideLed);
      }
    }

    // Textured cream marble top slab
    const marbleTopMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.34,
      metalness: 0.14,
      envMapIntensity: 1.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const marbleTop = new THREE.Mesh(new THREE.BoxGeometry(12.06, 0.04, 5.16), marbleTopMat);
    marbleTop.position.set(0, DAIS_TOP_Y + 0.005, 0.35);
    marbleTop.receiveShadow = true;
    this.group.add(marbleTop);

    // 4. Raised Circular Dark-Obsidian & Golden-Ring Vehicle Turntable (Right Side)
    const ttProfile = [
      new THREE.Vector2(0.0, DAIS_TOP_Y),
      new THREE.Vector2(2.74, DAIS_TOP_Y),
      new THREE.Vector2(2.68, DAIS_TOP_Y + 0.12),
      new THREE.Vector2(2.5, DAIS_TOP_Y + 0.15),
      new THREE.Vector2(2.42, TURNTABLE_TOP_Y),
      new THREE.Vector2(0.0, TURNTABLE_TOP_Y),
    ];
    const ttBase = new THREE.Mesh(new THREE.LatheGeometry(ttProfile, 56), obsidianMat);
    ttBase.position.set(TURNTABLE_OFFSET_X, 0, TURNTABLE_OFFSET_Z);
    ttBase.receiveShadow = true;
    this.group.add(ttBase);

    const ttBrassTrim = new THREE.Mesh(new THREE.TorusGeometry(2.44, 0.022, 10, 64), bronzeMat);
    ttBrassTrim.rotation.x = Math.PI / 2;
    ttBrassTrim.position.set(TURNTABLE_OFFSET_X, TURNTABLE_TOP_Y + 0.005, TURNTABLE_OFFSET_Z);
    this.group.add(ttBrassTrim);

    const ttInnerGlow = new THREE.Mesh(new THREE.TorusGeometry(2.56, 0.028, 10, 64), this.turntableRingMat);
    ttInnerGlow.rotation.x = Math.PI / 2;
    ttInnerGlow.position.set(TURNTABLE_OFFSET_X, DAIS_TOP_Y + 0.155, TURNTABLE_OFFSET_Z);
    this.group.add(ttInnerGlow);

    // Segmented warm golden-amber light bars embedded around the turntable skirt
    const segGeo = new THREE.BoxGeometry(0.68, 0.042, 0.045);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const seg = new THREE.Mesh(segGeo, this.turntableRingMat);
      seg.position.set(
        TURNTABLE_OFFSET_X + Math.sin(a) * 2.71,
        DAIS_TOP_Y + 0.065,
        TURNTABLE_OFFSET_Z + Math.cos(a) * 2.71,
      );
      seg.rotation.y = a;
      this.group.add(seg);
    }

    this.turntableGroup.position.set(TURNTABLE_OFFSET_X, TURNTABLE_TOP_Y, TURNTABLE_OFFSET_Z);
    const ttDeckMat = new THREE.MeshStandardMaterial({
      map: turntableTex,
      roughness: 0.24,
      metalness: 0.56,
      envMapIntensity: 1.3,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ttDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.38, 0.02, 48), ttDeckMat);
    ttDeck.position.y = 0.0;
    ttDeck.receiveShadow = true;
    this.turntableGroup.add(ttDeck);
    this.turntableGroup.add(this.vehicleMount);
    this.group.add(this.turntableGroup);

    // 5. Sculpted Quatrefoil Turquoise Fountain with Animated Water Jets (Front Center)
    const fountainGroup = new THREE.Group();
    fountainGroup.position.set(FOUNTAIN_POS.x, 0, FOUNTAIN_POS.z);
    const basinRimGeo = new THREE.TorusGeometry(0.88, 0.14, 10, 28);
    const lobeOffsets: Array<[number, number]> = [
      [0.82, 0],
      [-0.82, 0],
      [0, 0.62],
      [0, -0.62],
    ];
    for (const [lx, lz] of lobeOffsets) {
      const lobe = new THREE.Mesh(basinRimGeo, stoneMidMat);
      lobe.rotation.x = Math.PI / 2;
      lobe.position.set(lx, 0.16, lz);
      fountainGroup.add(lobe);
    }
    const basinFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.72, 0.22, 32), stoneMidMat);
    basinFloor.position.y = 0.09;
    basinFloor.scale.set(1.06, 1, 0.84);
    fountainGroup.add(basinFloor);

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x3b8ea5,
      emissive: 0x164e63,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.35,
      envMapIntensity: 1.4,
    });
    const waterDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.04, 28), waterMat);
    waterDisc.position.y = 0.195;
    waterDisc.scale.set(1.04, 1, 0.82);
    fountainGroup.add(waterDisc);

    this.fountainRipple = new THREE.Mesh(
      new THREE.TorusGeometry(0.315, 0.028, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    this.fountainRipple.rotation.x = Math.PI / 2;
    this.fountainRipple.position.y = 0.22;
    fountainGroup.add(this.fountainRipple);

    const spoutProfile = [
      new THREE.Vector2(0.0, 0.18),
      new THREE.Vector2(0.28, 0.18),
      new THREE.Vector2(0.12, 0.45),
      new THREE.Vector2(0.42, 0.56),
      new THREE.Vector2(0.36, 0.62),
      new THREE.Vector2(0.09, 0.68),
      new THREE.Vector2(0.06, 1.05),
      new THREE.Vector2(0.0, 1.08),
    ];
    const spout = new THREE.Mesh(new THREE.LatheGeometry(spoutProfile, 20), stoneLightMat);
    fountainGroup.add(spout);

    const dropPositions = new Float32Array(FOUNTAIN_DROP_COUNT * 3);
    for (let i = 0; i < FOUNTAIN_DROP_COUNT; i++) {
      this.dropAngle[i] = (i / FOUNTAIN_DROP_COUNT) * Math.PI * 2 + (i % 3) * 0.2;
      const inner = i % 3 === 0;
      this.dropRadius[i] = inner ? 0.28 + (i % 4) * 0.06 : 0.68 + (i % 5) * 0.11;
      this.dropHeight[i] = inner ? 1.45 + (i % 3) * 0.18 : 0.85 + (i % 4) * 0.14;
      this.dropPhase[i] = (i * 0.173) % 1;
    }
    this.dropGeo = new THREE.BufferGeometry();
    this.dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));
    const dropMat = new THREE.PointsMaterial({
      color: 0xf0f9ff,
      size: 0.16,
      map: bokehTex,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const drops = new THREE.Points(this.dropGeo, dropMat);
    drops.frustumCulled = false;
    fountainGroup.add(drops);
    this.group.add(fountainGroup);

    // 6. Low Rear Sandstone Balustrade Parapet
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(28, 0.92, 0.42), stoneMidMat);
    rearWall.position.set(0, 0.46, -4.65);
    this.group.add(rearWall);
    const rearCap = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.12, 0.58), stoneLightMat);
    rearCap.position.set(0, 0.96, -4.65);
    this.group.add(rearCap);
    const pillarGeo = new THREE.BoxGeometry(0.68, 1.18, 0.68);
    for (let px = -12; px <= 12; px += 4.8) {
      const p = new THREE.Mesh(pillarGeo, stoneLightMat);
      p.position.set(px, 0.58, -4.65);
      this.group.add(p);
    }

    // 7. Left Heritage Terrace Wing & 3 Manicured Spherical Topiary Trees
    const leftDeck = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 10.5), stoneLightMat);
    leftDeck.position.set(-12.2, 0.25, -2.1);
    this.group.add(leftDeck);
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 0.12), this.amberLedMat);
    leftTrim.position.set(-12.2, 1.24, 3.16);
    this.group.add(leftTrim);
    const leftTopiaryCoords: Array<[number, number, number, number]> = [
      [-10.6, 0.0, -0.6, 1.02],
      [-8.7, 0.0, -2.2, 0.92],
      [-6.8, 0.0, -3.5, 0.84],
    ];
    for (const [tx, ty, tz, rad] of leftTopiaryCoords) {
      const tree = buildTopiaryTree(rad, 0.85, leafMatA, leafMatB, trunkMat);
      tree.position.set(tx, ty, tz);
      this.group.add(tree);
    }

    // 8. Right Mughal / Indo-Saracenic Arched Pavilion with Ribbed Onion Dome
    const pav = new THREE.Group();
    pav.position.set(11.6, 0.0, -2.4);
    pav.rotation.y = -0.35;
    const pavBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.7, 5.4), sandstoneMat);
    pavBase.position.y = 0.35;
    pav.add(pavBase);
    const pavBody = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.6, 4.6), sandstoneMat);
    pavBody.position.y = 2.5;
    pav.add(pavBody);
    const pavCornice = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.24, 5.4), stoneLightMat);
    pavCornice.position.y = 4.35;
    pav.add(pavCornice);
    const pavParapet = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.38, 4.8), sandstoneMat);
    pavParapet.position.y = 4.64;
    pav.add(pavParapet);

    // 3 warm glowing 3D extruded arched alcoves facing the terrace
    const alcoveShape = new THREE.Shape();
    alcoveShape.moveTo(-0.59, 0);
    alcoveShape.lineTo(0.59, 0);
    alcoveShape.lineTo(0.59, 2.0);
    alcoveShape.absarc(0, 2.0, 0.59, 0, Math.PI, false);
    alcoveShape.closePath();
    const alcoveGeo = new THREE.ExtrudeGeometry(alcoveShape, { depth: 0.08, bevelEnabled: false });
    for (let i = -1; i <= 1; i++) {
      const ax = i * 2.0;
      const arch3d = new THREE.Mesh(alcoveGeo, this.archGlowMat);
      arch3d.position.set(ax, 0.85, 2.29);
      pav.add(arch3d);
    }

    // Classic Indian onion dome (LatheGeometry) + golden kalash finial
    const domeProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.9, 0.0),
      new THREE.Vector2(2.05, 0.7),
      new THREE.Vector2(1.88, 1.55),
      new THREE.Vector2(1.15, 2.35),
      new THREE.Vector2(0.32, 2.85),
      new THREE.Vector2(0.08, 3.05),
      new THREE.Vector2(0.0, 3.12),
    ];
    const dome = new THREE.Mesh(new THREE.LatheGeometry(domeProfile, 24), sandstoneMat);
    dome.position.y = 4.8;
    pav.add(dome);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.14, 0.78, 10), bronzeMat);
    finial.position.y = 8.22;
    pav.add(finial);

    // Side mini chhatri cupola
    const chhatriDome = new THREE.Mesh(new THREE.LatheGeometry(domeProfile, 16), sandstoneMat);
    chhatriDome.scale.setScalar(0.42);
    chhatriDome.position.set(-2.45, 4.82, 1.45);
    pav.add(chhatriDome);
    this.group.add(pav);

    // 9. Right & Foreground Framing Round Topiary Trees (kept clear of hero sightlines)
    const fgTopiaries: Array<[number, number, number, number]> = [
      [5.9, 0.0, 4.9, 1.18],
      [8.6, 0.0, 3.6, 1.32],
      [2.45, -0.35, 7.1, 0.88],
      [-2.85, -0.35, 7.2, 0.92],
    ];
    for (const [tx, ty, tz, rad] of fgTopiaries) {
      const th = tz > 6.5 ? 0.02 : 0.95;
      const tree = buildTopiaryTree(rad, th, leafMatA, leafMatB, trunkMat);
      tree.position.set(tx, ty, tz);
      this.group.add(tree);
    }

    // Lush deep tree-line canopy peeking behind the rear terrace wall
    const canopyGeo = new THREE.IcosahedronGeometry(2.4, 1);
    for (let i = 0; i < 13; i++) {
      const cx = -16 + i * 2.75;
      const bush = new THREE.Mesh(canopyGeo, i % 2 === 0 ? deepCanopyMat : leafMatA);
      const sc = 0.85 + ((i * 37) % 10) * 0.05;
      bush.scale.set(sc * 1.2, sc * 0.8, sc);
      bush.position.set(cx, -1.65 - (i % 3) * 0.3, -6.9 - (i % 2) * 1.2);
      this.group.add(bush);
    }

    // 10. Sweeping Bay Water Plane + Sun Reflection Path
    this.bayWaterMat = new THREE.MeshBasicMaterial({
      color: 0xb79b8e,
      fog: false,
    });
    const bayWater = new THREE.Mesh(new THREE.CylinderGeometry(225, 225, 0.4, 40), this.bayWaterMat);
    bayWater.position.set(0, -18.2, 0);
    bayWater.renderOrder = -6;
    this.group.add(bayWater);

    this.sunReflectMat = new THREE.MeshBasicMaterial({
      color: 0xffe4ad,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const sunReflect = new THREE.Mesh(new THREE.BoxGeometry(36, 0.08, 175), this.sunReflectMat);
    sunReflect.rotation.y = -0.34;
    sunReflect.position.set(42, -17.85, -96);
    this.group.add(sunReflect);

    // 11. Iconic 3D Mumbai Bandra-Worli Sea Link (Left Bay Horizon)
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(-46, -18, -74);
    bridgeGroup.rotation.y = 0.38;
    const bridgeConcreteMat = new THREE.MeshBasicMaterial({ color: 0x8e7d7e, fog: false });
    const bridgeGoldMat = new THREE.MeshBasicMaterial({ color: 0xffd084, fog: false });
    this.bridgeTrailWarmMat = new THREE.MeshBasicMaterial({
      color: 0xffe3a3,
      transparent: true,
      opacity: 0.88,
      fog: false,
    });
    this.bridgeTrailRedMat = new THREE.MeshBasicMaterial({
      color: 0xff7b6b,
      transparent: true,
      opacity: 0.72,
      fog: false,
    });

    const deckLen = 128;
    const deckY = 17.5;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(deckLen, 1.45, 4.2), bridgeConcreteMat);
    deck.position.set(0, deckY, 0);
    bridgeGroup.add(deck);

    // Glowing highway traffic light trails
    const trailWarm = new THREE.Mesh(new THREE.BoxGeometry(deckLen, 0.38, 0.55), this.bridgeTrailWarmMat);
    trailWarm.position.set(0, deckY + 0.95, 1.1);
    const trailRed = new THREE.Mesh(new THREE.BoxGeometry(deckLen, 0.32, 0.45), this.bridgeTrailRedMat);
    trailRed.position.set(0, deckY + 0.92, -0.9);
    bridgeGroup.add(trailWarm, trailRed);

    // Support piers down into the bay
    const pierGeo = new THREE.BoxGeometry(1.8, deckY, 2.2);
    for (let px = -56; px <= 56; px += 11.2) {
      const pier = new THREE.Mesh(pierGeo, bridgeConcreteMat);
      pier.position.set(px, deckY * 0.5, 0);
      bridgeGroup.add(pier);
    }

    // Twin iconic A-frame cable-stayed pylons + stay cable fan
    const pylonH = 44;
    const cableVerts: number[] = [];
    for (const pz of [-2.4, 2.4]) {
      for (const leg of [-1, 1] as const) {
        const legMesh = new THREE.Mesh(new THREE.BoxGeometry(1.35, pylonH, 1.35), bridgeConcreteMat);
        legMesh.position.set(leg * 3.1, deckY + pylonH * 0.46 - 2, pz);
        legMesh.rotation.z = leg * 0.13;
        bridgeGroup.add(legMesh);

        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, pylonH * 0.92, 0.28), bridgeGoldMat);
        strip.position.set(leg * 2.55, deckY + pylonH * 0.46 - 2, pz + 0.55);
        strip.rotation.z = leg * 0.13;
        bridgeGroup.add(strip);
      }
      const crossTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 1.5), bridgeConcreteMat);
      crossTop.position.set(0, deckY + pylonH - 4.2, pz);
      bridgeGroup.add(crossTop);

      // Fan stay cables sweeping down both sides of the deck
      for (let c = 1; c <= 10; c++) {
        const anchorY = deckY + pylonH - 4.5 - c * 1.45;
        const reachX = 5.5 + c * 4.4;
        cableVerts.push(0, anchorY, pz, -reachX, deckY + 0.6, pz * 0.72);
        cableVerts.push(0, anchorY, pz, reachX, deckY + 0.6, pz * 0.72);
      }
    }
    const cableGeo = new THREE.BufferGeometry();
    cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cableVerts, 3));
    const cables = new THREE.LineSegments(
      cableGeo,
      new THREE.LineBasicMaterial({ color: 0xfce7c2, transparent: true, opacity: 0.58, fog: false }),
    );
    bridgeGroup.add(cables);
    this.group.add(bridgeGroup);

    // 12. Layered Modern Indian City Skyline (Left Mumbai & Right Metro Clusters)
    this.skylineMat = new THREE.MeshStandardMaterial({
      color: 0x6c6e85,
      emissive: 0xffd28a,
      emissiveMap: windowTex,
      emissiveIntensity: 0.72,
      roughness: 0.75,
      metalness: 0.2,
      fog: false,
    });
    const addSkylineCluster = (xStart: number, xEnd: number, zBase: number, count: number, seedInit: number) => {
      let s = seedInit;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const bx = THREE.MathUtils.lerp(xStart, xEnd, t) + (rand() - 0.5) * 4;
        const bz = zBase - rand() * 24;
        const bw = 4.2 + rand() * 6.8;
        const bd = 4.2 + rand() * 6.0;
        const bh = 16 + rand() * 38 + (i % 7 === 0 ? 18 : 0);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), this.skylineMat);
        tower.position.set(bx, -18 + bh * 0.5, bz);
        this.group.add(tower);
        if (bh > 42 && i % 2 === 0) {
          const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.55, 8.5, 6), this.skylineMat);
          spire.position.set(bx, -18 + bh + 4.2, bz);
          this.group.add(spire);
        }
      }
    };
    addSkylineCluster(-126, -16, -108, 30, 7711);
    addSkylineCluster(22, 118, -112, 22, 5519);

    // 13. Majestic Snow-Capped Himalayan Peaks (Right Horizon, below the Golden Sun)
    this.mountainMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      fog: false,
      color: 0xffffff,
    });
    const peaks: Array<{ x: number; z: number; r: number; h: number }> = [
      { x: 54, z: -158, r: 44, h: 66 },
      { x: 84, z: -162, r: 52, h: 86 },
      { x: 112, z: -154, r: 48, h: 72 },
      { x: 34, z: -168, r: 38, h: 48 },
      { x: 70, z: -148, r: 36, h: 52 },
    ];
    for (const pk of peaks) {
      const geo = new THREE.ConeGeometry(pk.r, pk.h, 7, 4);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const cols = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const frac = THREE.MathUtils.clamp((vy + pk.h * 0.5) / pk.h, 0, 1);
        if (frac < 0.96 && frac > 0.05) {
          const jag = 1 + Math.sin(vx * 0.27 + vz * 0.19) * 0.16;
          pos.setX(i, vx * jag);
          pos.setZ(i, vz * jag);
        }
        if (frac > 0.62) {
          _scratchColor.setHex(0xfff1dc).lerp(new THREE.Color(0xffffff), (frac - 0.62) / 0.38);
        } else if (frac > 0.28) {
          _scratchColor.setHex(0x9a8ea6).lerp(new THREE.Color(0xe6ccb8), (frac - 0.28) / 0.34);
        } else {
          _scratchColor.setHex(0xdcb493).lerp(new THREE.Color(0x9a8ea6), frac / 0.28);
        }
        cols[i * 3] = _scratchColor.r;
        cols[i * 3 + 1] = _scratchColor.g;
        cols[i * 3 + 2] = _scratchColor.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, this.mountainMat);
      mesh.position.set(pk.x, -18 + pk.h * 0.5, pk.z);
      mesh.renderOrder = -7;
      this.group.add(mesh);
    }

    // 14. Drifting Warm Golden Dust Motes
    const motePositions = new Float32Array(MOTE_COUNT * 3);
    const moteColors = new Float32Array(MOTE_COUNT * 3);
    const motePalette = [0xffe7b3, 0xffc878, 0xffffff, 0xfbd3a0];
    for (let i = 0; i < MOTE_COUNT; i++) {
      this.moteBaseX[i] = (Math.random() - 0.5) * 14.5;
      this.moteBaseY[i] = 0.7 + Math.random() * 4.5;
      this.moteBaseZ[i] = -2.2 + Math.random() * 8.0;
      this.moteSpeed[i] = 0.12 + Math.random() * 0.22;
      this.motePhase[i] = Math.random() * Math.PI * 2;
      motePositions[i * 3] = this.moteBaseX[i];
      motePositions[i * 3 + 1] = this.moteBaseY[i];
      motePositions[i * 3 + 2] = this.moteBaseZ[i];
      _scratchColor.setHex(motePalette[i % motePalette.length]);
      moteColors[i * 3] = _scratchColor.r;
      moteColors[i * 3 + 1] = _scratchColor.g;
      moteColors[i * 3 + 2] = _scratchColor.b;
    }
    this.moteGeo = new THREE.BufferGeometry();
    this.moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    this.moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
    this.moteMat = new THREE.PointsMaterial({
      size: 0.15,
      map: bokehTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(this.moteGeo, this.moteMat);
    motes.frustumCulled = false;
    this.group.add(motes);

    // 15. Hero Power-Aura Shockwave & Swirling Spark VFX (matches user's showcase video!)
    this.auraRingMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.09, 8, 32), this.auraRingMat);
    this.auraRing.rotation.x = Math.PI / 2;
    this.auraRing.position.y = 0.08;
    this.auraGroup.add(this.auraRing);

    const sparkPositions = new Float32Array(AURA_SPARK_COUNT * 3);
    for (let i = 0; i < AURA_SPARK_COUNT; i++) {
      this.auraSparkAngle[i] = (i / AURA_SPARK_COUNT) * Math.PI * 2;
      this.auraSparkSpeed[i] = 2.6 + (i % 5) * 0.7;
      this.auraSparkRad[i] = 0.45 + (i % 7) * 0.14;
    }
    this.auraSparkGeo = new THREE.BufferGeometry();
    this.auraSparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    this.auraSparkMat = new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 0.24,
      map: bokehTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraSparks = new THREE.Points(this.auraSparkGeo, this.auraSparkMat);
    auraSparks.frustumCulled = false;
    this.auraGroup.add(auraSparks);
    this.auraGroup.visible = false;
    this.group.add(this.auraGroup);

    // 16. Lightweight Lobby Rain Streaks
    const rainPos = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      this.rainX[i] = (Math.random() - 0.5) * 20;
      this.rainY[i] = Math.random() * 11;
      this.rainZ[i] = -3 + Math.random() * 14;
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainLines = new THREE.LineSegments(
      this.rainGeo,
      new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.36, depthWrite: false }),
    );
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.group.add(this.rainLines);

    // 17. Three-Point Warm Golden-Hour Terrace Lights (zero extra shadow casters)
    this.warmRimLight = new THREE.PointLight(0xffb35c, 0, 26, 1.35);
    this.warmRimLight.position.set(8.5, 6.2, -4.8);
    this.group.add(this.warmRimLight);

    this.frontFillLight = new THREE.PointLight(0xfff0db, 0, 24, 1.3);
    this.frontFillLight.position.set(-1.5, 4.4, 8.2);
    this.group.add(this.frontFillLight);

    this.coolFillLight = new THREE.PointLight(0x8bb8e8, 0, 22, 1.4);
    this.coolFillLight.position.set(-9.0, 4.8, -1.5);
    this.group.add(this.coolFillLight);

    // 18. Game Creator Stage VFX: Volumetric Spotlight Cones, Holographic Sweep Rings & Wheel Dry-Ice Mist
    const coneMatWarm = new THREE.MeshBasicMaterial({
      color: 0xffd28a,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const coneMatCyan = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.075,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const spotSpecs: Array<{ x: number; y: number; z: number; tx: number; ty: number; tz: number; mat: THREE.MeshBasicMaterial }> = [
      { x: TURNTABLE_OFFSET_X + 1.8, y: 7.4, z: -2.2, tx: TURNTABLE_OFFSET_X, ty: TURNTABLE_TOP_Y, tz: TURNTABLE_OFFSET_Z, mat: coneMatCyan },
      { x: -3.2, y: 7.2, z: -1.8, tx: JASON_SLOT.x, ty: DAIS_TOP_Y, tz: JASON_SLOT.z, mat: coneMatWarm },
      { x: -1.2, y: 7.2, z: -1.6, tx: LUCIA_SLOT.x, ty: DAIS_TOP_Y, tz: LUCIA_SLOT.z, mat: coneMatWarm },
    ];
    for (const sp of spotSpecs) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 7.6, 20, 1, true), sp.mat);
      cone.position.set((sp.x + sp.tx) * 0.5, (sp.y + sp.ty) * 0.5, (sp.z + sp.tz) * 0.5);
      cone.rotation.set(0.24, 0, (sp.tx - sp.x) * 0.14);
      cone.renderOrder = 2;
      this.group.add(cone);
      this.stageSpotCones.push(cone);
    }

    this.holoSweepRingMat = new THREE.MeshBasicMaterial({
      color: 0xf5b851,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.holoSweepRing = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.055, 8, 48, Math.PI * 1.15), this.holoSweepRingMat);
    this.holoSweepRing.rotation.x = -Math.PI / 2;
    this.holoSweepRing.position.set(TURNTABLE_OFFSET_X, DAIS_TOP_Y + 0.04, TURNTABLE_OFFSET_Z);
    this.group.add(this.holoSweepRing);

    this.heroHoloRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.heroHoloRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 36), this.heroHoloRingMat);
    this.heroHoloRing.rotation.x = -Math.PI / 2;
    this.heroHoloRing.position.set(JASON_SLOT.x, DAIS_TOP_Y + 0.035, JASON_SLOT.z);
    this.group.add(this.heroHoloRing);

    const mistPos = new Float32Array(28 * 3);
    for (let i = 0; i < 28; i++) {
      this.mistAngle[i] = (i / 28) * Math.PI * 2;
      this.mistSpeed[i] = 0.25 + (i % 5) * 0.09;
      this.mistPhase[i] = (i * 0.29) % 1;
    }
    this.mistGeo = new THREE.BufferGeometry();
    this.mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    this.mistMat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.85,
      map: bokehTex,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const mistPoints = new THREE.Points(this.mistGeo, this.mistMat);
    mistPoints.frustumCulled = false;
    this.group.add(mistPoints);

    // Subtle aviation strobe beacons on distant Bandra-Worli Sea Link pylons
    const beaconGeo = new THREE.SphereGeometry(0.75, 8, 8);
    for (const bx of [-48, -44]) {
      const bm = new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false });
      const b = new THREE.Mesh(beaconGeo, bm);
      b.position.set(bx, 39.5, -74);
      this.group.add(b);
      this.bridgeBeacons.push(bm);
    }

    scene.add(this.group);
  }

  public setVisible(visible: boolean): void {
    this.active = visible;
    this.group.visible = visible;
    if (!visible) {
      this.warmRimLight.intensity = 0;
      this.frontFillLight.intensity = 0;
      this.coolFillLight.intensity = 0;
      this.activeEmote = null;
      this.auraGroup.visible = false;
      this.rainLines.visible = false;
      this.cameraSnapped = false;
    }
  }

  public getPreset(): LobbyCameraPreset {
    return this.preset;
  }

  public setPreset(preset: LobbyCameraPreset, immediate = false): void {
    this.preset = preset;
    const spec = CAMERA_PRESETS[preset];
    this.targetYaw = spec.yaw;
    this.targetPitch = spec.pitch;
    this.targetDist = spec.dist;
    this.userOrbitCooldown = 0;
    if (immediate) {
      this.curYaw = spec.yaw;
      this.curPitch = spec.pitch;
      this.curDist = spec.dist;
      this.curLook.set(
        LOBBY_STAGE_CENTER.x + spec.tx,
        LOBBY_STAGE_Y + spec.ty,
        LOBBY_STAGE_CENTER.z + spec.tz,
      );
      this.cameraSnapped = false;
    }
  }

  public addOrbit(deltaYaw: number, deltaPitch: number): void {
    this.targetYaw = THREE.MathUtils.clamp(this.targetYaw + deltaYaw, YAW_MIN, YAW_MAX);
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + deltaPitch, PITCH_MIN, PITCH_MAX);
    this.userOrbitCooldown = 4.2;
  }

  public addZoom(delta: number): void {
    this.targetDist = THREE.MathUtils.clamp(this.targetDist + delta, 2.9, 18.5);
    this.userOrbitCooldown = 2.8;
  }

  public playEmote(emote: EmoteId, target: ProtagonistId): void {
    this.activeEmote = emote;
    this.emoteTarget = target;
    this.emoteElapsed = 0;
    this.emoteDuration = emote === 'dance' ? 3.2 : emote === 'power' ? 2.8 : 2.3;
  }

  public setVehicle(
    kind: VehicleKind,
    paintHex: number | null,
    neonOn: boolean,
    spoilerOn: boolean,
    onApplyCustom?: (kind: VehicleKind, rig: VehicleRig) => void,
    bounce = true,
  ): void {
    const spec = VEHICLE_SPECS[kind];
    if (!spec) return;
    if (this.showcaseRig && this.showcaseKind !== kind) {
      this.vehicleMount.remove(this.showcaseRig.group);
      disposeObjectSubtree(this.showcaseRig.group);
      this.showcaseRig = null;
    }
    if (!this.showcaseRig) {
      const rig = createVehicleMesh(spec, this.textures, false);
      const scale =
        kind === 'superbike' || kind === 'bullet_350'
          ? 1.12
          : kind === 'truck'
            ? 0.88
            : kind === 'bmx'
              ? 1.15
              : 0.96;
      rig.group.scale.setScalar(scale);
      if (rig.shadow) rig.shadow.position.y = 0.015;
      if (rig.headlightBeamGroup) rig.headlightBeamGroup.visible = false;
      if (onApplyCustom) onApplyCustom(kind, rig);
      this.vehicleMount.add(rig.group);
      this.showcaseRig = rig;
      this.showcaseKind = kind;
      if (bounce) {
        this.vehicleDropY = 0.52;
        this.vehicleDropVel = 0;
      }
    }
    this.setVehicleStyle(paintHex, neonOn, spoilerOn);
  }

  public refreshCustomVehicle(
    kind: VehicleKind,
    paintHex: number | null,
    neonOn: boolean,
    spoilerOn: boolean,
    onApplyCustom: (kind: VehicleKind, rig: VehicleRig) => void,
  ): void {
    if (this.showcaseKind !== kind || !this.showcaseRig) return;
    onApplyCustom(kind, this.showcaseRig);
    this.setVehicleStyle(paintHex, neonOn, spoilerOn);
  }

  public setVehicleStyle(paintHex: number | null, neonOn: boolean, spoilerOn: boolean): void {
    const rig = this.showcaseRig;
    const kind = this.showcaseKind;
    if (!rig || !kind) return;
    const spec = VEHICLE_SPECS[kind];
    const appliedHex = paintHex !== null ? paintHex : spec.primaryColor;
    rig.paintMat.color.setHex(appliedHex);
    rig.paintMat.roughness = kind === 'rickshaw' ? 0.3 : 0.16;
    rig.paintMat.metalness = kind === 'rickshaw' ? 0.45 : 0.82;
    rig.paintMat.envMapIntensity = 1.5;

    const ringHex = paintHex === DEFAULT_LOBBY_PAINT_HEX || paintHex === null ? 0xf5b851 : paintHex;
    if (rig.neonStrip) rig.neonStrip.visible = neonOn;
    if (rig.neonMat) rig.neonMat.color.setHex(ringHex);
    if (rig.spoilerMesh) rig.spoilerMesh.visible = spoilerOn;
    rig.headlightMat.emissive.setHex(0xfff4d6);
    rig.headlightMat.emissiveIntensity = 1.7;
    rig.taillightMat.emissive.setHex(0xff2442);
    rig.taillightMat.emissiveIntensity = 1.4;
    this.turntableRingMat.color.setHex(neonOn ? ringHex : 0x64748b);
  }

  public snapProtagonists(
    _selected: ProtagonistId,
    rigs: Record<ProtagonistId, CharacterRig>,
  ): void {
    const j = rigs.jason;
    j.group.visible = true;
    j.group.position.set(LOBBY_STAGE_CENTER.x + JASON_SLOT.x, LOBBY_STAGE_Y + DAIS_TOP_Y + 0.02, LOBBY_STAGE_CENTER.z + JASON_SLOT.z);
    j.group.rotation.set(0, JASON_SLOT.yaw, 0);

    const l = rigs.lucia;
    l.group.visible = true;
    l.group.position.set(LOBBY_STAGE_CENTER.x + LUCIA_SLOT.x, LOBBY_STAGE_Y + DAIS_TOP_Y + 0.02, LOBBY_STAGE_CENTER.z + LUCIA_SLOT.z);
    l.group.rotation.set(0, LUCIA_SLOT.yaw, 0);
  }

  public resetRigPoses(rigs: Record<ProtagonistId, CharacterRig>): void {
    for (const pid of ['lucia', 'jason'] as const) {
      const r = rigs[pid];
      r.bodyPivot.rotation.set(0, 0, 0);
      r.bodyPivot.position.y = 0;
      r.headGroup.rotation.set(0, 0, 0);
      r.leftThigh.rotation.set(0, 0, 0);
      r.rightThigh.rotation.set(0, 0, 0);
      r.leftShin.rotation.set(0, 0, 0);
      r.rightShin.rotation.set(0, 0, 0);
      r.leftShoulder.rotation.set(0, 0, 0);
      r.rightShoulder.rotation.set(0, 0, 0);
      r.leftForearm.rotation.set(0, 0, 0);
      r.rightForearm.rotation.set(0, 0, 0);
      r.ponytail?.rotation.set(0, 0, 0);
      r.ponytailTip?.rotation.set(0, 0, 0);
    }
  }

  public update(
    dt: number,
    elapsed: number,
    camera: THREE.PerspectiveCamera,
    selected: ProtagonistId,
    rigs: Record<ProtagonistId, CharacterRig>,
    customGlb: Record<ProtagonistId, LoadedGlbCharacter | null>,
    gameTimeHours: number,
    weather: WeatherType = 'clear',
  ): void {
    if (!this.active) return;

    // Update sky dome, water, skyline & lighting across Dawn / Day / Golden / Night
    const h = ((gameTimeHours % 24) + 24) % 24;
    const isNight = h >= 19.6 || h < 5.2;
    const isDay = h >= 8.5 && h < 16.2;
    const isDawn = h >= 5.2 && h < 8.5;
    const overcast = weather === 'storm' ? 0.78 : weather === 'rain' ? 0.45 : 0.0;

    if (isNight) {
      _skyZenith.setHex(0x090f21);
      _skyMid.setHex(0x1b2342);
      _skyHorizon.setHex(0x2e2e4f);
      _skySun.setHex(0xcbd5e1);
      this.bayWaterMat.color.setHex(0x172038);
      this.skylineMat.color.setHex(0x1f253c);
      this.skylineMat.emissiveIntensity = 1.45;
      this.mountainMat.color.setHex(0x3a4664);
      this.sunReflectMat.opacity = 0.14;
    } else if (isDay) {
      _skyZenith.setHex(0x2e75b8);
      _skyMid.setHex(0x8bc2ea);
      _skyHorizon.setHex(0xdfeef7);
      _skySun.setHex(0xfffbe6);
      this.bayWaterMat.color.setHex(0x4b87ad);
      this.skylineMat.color.setHex(0x7c90a8);
      this.skylineMat.emissiveIntensity = 0.18;
      this.mountainMat.color.setHex(0xf1f5f9);
      this.sunReflectMat.opacity = 0.28;
    } else if (isDawn) {
      _skyZenith.setHex(0x425b8c);
      _skyMid.setHex(0xe59d8d);
      _skyHorizon.setHex(0xfdd8b0);
      _skySun.setHex(0xffe9c2);
      this.bayWaterMat.color.setHex(0xb89693);
      this.skylineMat.color.setHex(0x6e6a84);
      this.skylineMat.emissiveIntensity = 0.62;
      this.mountainMat.color.setHex(0xfce7d6);
      this.sunReflectMat.opacity = 0.36;
    } else {
      // Iconic golden-hour 18:45 Bharat sunset matching reference artwork
      _skyZenith.setHex(0x52749c);
      _skyMid.setHex(0xdcb089);
      _skyHorizon.setHex(0xf8cc8e);
      _skySun.setHex(0xfff2c7);
      this.bayWaterMat.color.setHex(0xb89c8f);
      this.skylineMat.color.setHex(0x6b6d85);
      this.skylineMat.emissiveIntensity = 0.85;
      this.mountainMat.color.setHex(0xffffff);
      this.sunReflectMat.opacity = 0.44;
    }

    if (overcast > 0) {
      _skyZenith.lerp(_scratchColor.setHex(0x374151), overcast * 0.65);
      _skyMid.lerp(_scratchColor.setHex(0x525c6b), overcast * 0.6);
      _skyHorizon.lerp(_scratchColor.setHex(0x6e7785), overcast * 0.52);
      this.bayWaterMat.color.lerp(_scratchColor.setHex(0x4b5563), overcast * 0.55);
      this.sunReflectMat.opacity *= 1 - overcast * 0.82;
    }

    this.skyMat.uniforms.uZenith.value.copy(_skyZenith);
    this.skyMat.uniforms.uMid.value.copy(_skyMid);
    this.skyMat.uniforms.uHorizon.value.copy(_skyHorizon);
    this.skyMat.uniforms.uSunColor.value.copy(_skySun);
    this.skyMat.uniforms.uNightFactor.value = isNight ? 1.0 : 0.0;
    this.skyMat.uniforms.uOvercast.value = overcast;

    const drama = isNight ? 1.0 : isDay ? 0.32 : 0.78;
    this.warmRimLight.intensity = THREE.MathUtils.lerp(13.5, 29.0, drama);
    this.frontFillLight.intensity = THREE.MathUtils.lerp(14.0, 22.5, drama);
    this.coolFillLight.intensity = THREE.MathUtils.lerp(8.0, 18.5, drama);
    this.amberLedMat.emissiveIntensity = THREE.MathUtils.lerp(0.95, 1.85, drama);
    this.archGlowMat.opacity = THREE.MathUtils.lerp(0.45, 0.92, drama);
    this.bridgeTrailWarmMat.opacity = THREE.MathUtils.lerp(0.48, 0.95, drama);
    this.bridgeTrailRedMat.opacity = THREE.MathUtils.lerp(0.38, 0.86, drama);
    this.moteMat.opacity = THREE.MathUtils.lerp(0.32, 0.68, drama) * (1 - overcast * 0.7);

    // Rotate showcase turntable smoothly & animate drop-in spring bounce
    this.turntableAngle += dt * 0.16;
    this.turntableGroup.rotation.y = this.turntableAngle;
    if (this.showcaseRig) {
      if (this.vehicleDropY > 0.0005 || Math.abs(this.vehicleDropVel) > 0.005) {
        const acc = -125 * this.vehicleDropY - 14 * this.vehicleDropVel;
        this.vehicleDropVel += acc * dt;
        this.vehicleDropY += this.vehicleDropVel * dt;
        if (this.vehicleDropY < 0) {
          this.vehicleDropY = -this.vehicleDropY * 0.16;
          this.vehicleDropVel = Math.abs(this.vehicleDropVel) * 0.24;
        }
        if (this.vehicleDropY < 0.001 && Math.abs(this.vehicleDropVel) < 0.01) {
          this.vehicleDropY = 0;
          this.vehicleDropVel = 0;
        }
      }
      this.showcaseRig.group.position.y = this.vehicleDropY;
      this.showcaseRig.bodyTilt.rotation.x = Math.sin(elapsed * 1.4) * 0.003;
    }

    // Animate Creator stage volumetric spotlights, holographic rings, mist & pylon beacons
    this.holoSweepRing.rotation.z = elapsed * 1.15;
    this.holoSweepRingMat.opacity = 0.42 + Math.sin(elapsed * 2.4) * 0.22;
    this.holoSweepRingMat.color.copy(this.turntableRingMat.color);
    const activeSlot = selected === 'jason' ? JASON_SLOT : LUCIA_SLOT;
    this.heroHoloRing.position.set(activeSlot.x, DAIS_TOP_Y + 0.036, activeSlot.z);
    const ringPulse = 0.92 + Math.sin(elapsed * 2.8) * 0.14;
    this.heroHoloRing.scale.setScalar(ringPulse);
    this.heroHoloRingMat.color.setHex(selected === 'lucia' ? 0xc084fc : 0xf5b851);
    this.heroHoloRingMat.opacity = (isNight ? 0.65 : 0.42) + Math.sin(elapsed * 3.1) * 0.14;

    const coneOpacity = isNight ? 0.12 : isDay ? 0.035 : 0.075;
    for (let i = 0; i < this.stageSpotCones.length; i++) {
      const mat = this.stageSpotCones[i].material as THREE.MeshBasicMaterial;
      mat.opacity = coneOpacity + Math.sin(elapsed * 1.5 + i * 1.3) * 0.015;
    }
    this.fxUpdateAccum += dt;
    const fxThreshold = dt > 0.025 ? 0.075 : 0.055;
    const doFxUpload = this.fxUpdateAccum >= fxThreshold;
    if (doFxUpload) {
      const fxDt = this.fxUpdateAccum;
      this.fxUpdateAccum = 0;

      const mistAttr = this.mistGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < 28; i++) {
        const u = (elapsed * this.mistSpeed[i] + this.mistPhase[i]) % 1;
        const a = this.mistAngle[i] + elapsed * 0.18;
        const rad = 1.9 + u * 1.45;
        mistAttr.setXYZ(
          i,
          TURNTABLE_OFFSET_X + Math.cos(a) * rad,
          DAIS_TOP_Y + 0.14 + u * 0.55,
          TURNTABLE_OFFSET_Z + Math.sin(a) * rad,
        );
      }
      mistAttr.needsUpdate = true;

      // Animate fountain arching water droplets
      const dAttr = this.dropGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < FOUNTAIN_DROP_COUNT; i++) {
        const u = (elapsed * 1.25 + this.dropPhase[i]) % 1;
        const a = this.dropAngle[i];
        const rad = this.dropRadius[i] * u;
        const y = 1.02 + this.dropHeight[i] * (u * (1 - u) * 4) - u * 0.82;
        dAttr.setXYZ(i, Math.cos(a) * rad, Math.max(0.22, y), Math.sin(a) * rad * 0.85);
      }
      dAttr.needsUpdate = true;

      // Animate warm drifting dust motes
      const mAttr = this.moteGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < MOTE_COUNT; i++) {
        const ph = this.motePhase[i];
        const yCycle = ((this.moteBaseY[i] + elapsed * this.moteSpeed[i]) % 4.6) + 0.65;
        mAttr.setXYZ(
          i,
          this.moteBaseX[i] + Math.sin(elapsed * 0.5 + ph) * 0.25,
          yCycle,
          this.moteBaseZ[i] + Math.cos(elapsed * 0.42 + ph) * 0.2,
        );
      }
      mAttr.needsUpdate = true;

      // Optional terrace rain streaks
      if (weather !== 'clear') {
        this.rainLines.visible = true;
        const rAttr = this.rainGeo.getAttribute('position') as THREE.BufferAttribute;
        const speed = weather === 'storm' ? 22 : 14;
        for (let i = 0; i < RAIN_COUNT; i++) {
          this.rainY[i] -= fxDt * speed;
          if (this.rainY[i] < 0) this.rainY[i] = 10 + Math.random() * 2;
          const rx = this.rainX[i];
          const ry = this.rainY[i];
          const rz = this.rainZ[i];
          rAttr.setXYZ(i * 2, rx, ry, rz);
          rAttr.setXYZ(i * 2 + 1, rx - 0.14, ry - 0.72, rz);
        }
        rAttr.needsUpdate = true;
      } else {
        this.rainLines.visible = false;
      }
    }

    const beaconOn = Math.sin(elapsed * 4.5) > 0.35;
    for (const bm of this.bridgeBeacons) {
      bm.color.setHex(beaconOn ? 0xff453a : 0x551212);
    }

    const rip = (elapsed * 0.65) % 1;
    this.fountainRipple.scale.setScalar(0.8 + rip * 2.8);
    (this.fountainRipple.material as THREE.MeshBasicMaterial).opacity = (1 - rip) * 0.45;

    // Advance active emote timer
    if (this.activeEmote) {
      this.emoteElapsed += dt;
      if (this.emoteElapsed >= this.emoteDuration) {
        this.activeEmote = null;
        this.emoteElapsed = 0;
      }
    }

    // Choreograph Jason (left) & Lucia (center-left) with iconic lobby stances
    const moveAlpha = 1 - Math.exp(-6.5 * dt);
    const poseAlpha = 1 - Math.exp(-9.0 * dt);
    let powerVfxActive = false;

    for (const pid of ['jason', 'lucia'] as const) {
      const slot = pid === 'jason' ? JASON_SLOT : LUCIA_SLOT;
      const isSelected = pid === selected;
      const r = rigs[pid];
      r.group.visible = true;

      const gx = LOBBY_STAGE_CENTER.x + slot.x;
      const gz = LOBBY_STAGE_CENTER.z + slot.z + (this.preset === 'hero' && isSelected ? 0.18 : 0);
      r.group.position.x = THREE.MathUtils.lerp(r.group.position.x, gx, moveAlpha);
      r.group.position.z = THREE.MathUtils.lerp(r.group.position.z, gz, moveAlpha);
      r.group.position.y = LOBBY_STAGE_Y + DAIS_TOP_Y + 0.02;
      r.group.rotation.y = lerpAngle(r.group.rotation.y, slot.yaw, moveAlpha);

      const glb = customGlb[pid];
      const playingEmote = this.activeEmote && this.emoteTarget === pid ? this.activeEmote : null;
      if (glb) {
        glb.updatePose(dt, {
          moving: false,
          sprint: false,
          grounded: true,
          swimming: false,
          crouch: playingEmote === 'power' && pid === 'lucia',
          speedFactor: 0,
          cycle: 0,
          elapsed,
          emote: playingEmote,
          emoteTime: playingEmote ? this.emoteElapsed : 0,
        });
      }

      const phase = pid === 'lucia' ? 0.0 : 1.7;
      const breath = Math.sin(elapsed * 1.95 + phase);
      const sway = Math.sin(elapsed * 0.85 + phase);
      const glance = Math.sin(elapsed * 0.48 + phase * 1.3);

      let bodyPosY = 0;
      let bodyRotX = breath * 0.014;
      let bodyRotY = sway * 0.04;
      let bodyRotZ = sway * 0.018;
      let headRotY = glance * 0.12;
      let headRotX = -0.02 + breath * 0.015;
      let lShX = 0;
      let lShY = 0;
      let lShZ = 0;
      let lFoX = 0;
      let rShX = 0;
      let rShY = 0;
      let rShZ = 0;
      let rFoX = 0;
      let lThX = 0;
      let rThX = 0;
      let lThZ = 0.075;
      let rThZ = -0.075;
      let lShnX = 0;
      let rShnX = 0;

      if (pid === 'jason') {
        // Confident heroic biker stance (right fist raised up, left arm ready at side)
        rShX = -0.58 + breath * 0.03;
        rShY = -0.18;
        rShZ = -0.78;
        rFoX = -1.78 + breath * 0.03;
        lShX = -0.08 - breath * 0.02;
        lShY = 0.08;
        lShZ = 0.22;
        lFoX = -0.32;
        lThX = -0.03;
        rThX = 0.04;
        lThZ = 0.095;
        rThZ = -0.095;
      } else {
        // Lucia confident arms-crossed stance matching reference artwork
        lShX = -0.68 + breath * 0.02;
        lShY = 0.56;
        lShZ = 0.2;
        lFoX = -1.32;
        rShX = -0.74 + breath * 0.02;
        rShY = -0.58;
        rShZ = -0.2;
        rFoX = -1.38;
        lThX = 0.04;
        rThX = -0.04;
        lThZ = 0.07;
        rThZ = -0.07;
      }

      if (playingEmote) {
        const u = this.emoteElapsed / this.emoteDuration;
        const env =
          Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) *
          Math.sin(Math.min(1, (1 - u) * 5) * Math.PI * 0.5);
        const t = this.emoteElapsed;
        if (playingEmote === 'wave') {
          rShX = THREE.MathUtils.lerp(rShX, -0.35, env);
          rShY = THREE.MathUtils.lerp(rShY, 0, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -2.45 + Math.sin(t * 10.5) * 0.32, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -0.45, env);
        } else if (playingEmote === 'celebrate') {
          const pump = Math.sin(t * 8.0) * 0.26;
          lShZ = THREE.MathUtils.lerp(lShZ, 2.55 + pump, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -2.55 - pump, env);
          lShY = 0;
          rShY = 0;
          lFoX = THREE.MathUtils.lerp(lFoX, -0.35, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -0.35, env);
        } else if (playingEmote === 'flex') {
          lShZ = THREE.MathUtils.lerp(lShZ, 1.48, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -1.48, env);
          lShY = 0;
          rShY = 0;
          lFoX = THREE.MathUtils.lerp(lFoX, -1.65, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -1.65, env);
          bodyRotY += Math.sin(t * 3.0) * 0.16 * env;
        } else if (playingEmote === 'dance') {
          const beat = Math.sin(t * 7.5);
          bodyRotZ = beat * 0.14 * env;
          bodyRotY = Math.cos(t * 3.75) * 0.24 * env;
          lShY = 0;
          rShY = 0;
          lShZ = THREE.MathUtils.lerp(lShZ, 1.15 + beat * 0.65, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -1.15 + beat * 0.65, env);
          lFoX = THREE.MathUtils.lerp(lFoX, -0.95, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -0.95, env);
        } else if (playingEmote === 'salute') {
          rShX = THREE.MathUtils.lerp(rShX, -2.22, env);
          rShY = THREE.MathUtils.lerp(rShY, -0.35, env);
          rShZ = THREE.MathUtils.lerp(rShZ, 0.52, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -1.35, env);
          lShX = THREE.MathUtils.lerp(lShX, 0.04, env);
          lShY = 0;
          lShZ = THREE.MathUtils.lerp(lShZ, -0.06, env);
          lFoX = THREE.MathUtils.lerp(lFoX, -0.08, env);
        } else if (playingEmote === 'power') {
          powerVfxActive = true;
          const burstU = Math.min(1, u * 1.45);
          this.auraGroup.visible = true;
          this.auraGroup.position.set(slot.x, DAIS_TOP_Y + 0.04, slot.z);

          if (pid === 'lucia') {
            // Crouched purple shadow-burst pose from showcase video
            bodyPosY = THREE.MathUtils.lerp(0, -0.28, env);
            bodyRotX = THREE.MathUtils.lerp(bodyRotX, 0.28, env);
            lShX = THREE.MathUtils.lerp(lShX, -0.35, env);
            lShY = 0;
            lShZ = THREE.MathUtils.lerp(lShZ, 1.05, env);
            lFoX = THREE.MathUtils.lerp(lFoX, -0.45, env);
            rShX = THREE.MathUtils.lerp(rShX, 0.45, env);
            rShY = 0;
            rShZ = THREE.MathUtils.lerp(rShZ, -1.15, env);
            rFoX = THREE.MathUtils.lerp(rFoX, -0.35, env);
            lThX = THREE.MathUtils.lerp(lThX, -0.68, env);
            rThX = THREE.MathUtils.lerp(rThX, -0.52, env);
            lThZ = 0.24;
            rThZ = -0.24;
            lShnX = 0.85 * env;
            rShnX = 0.72 * env;
            this.auraRingMat.color.setHex(0x9333ea);
            this.auraSparkMat.color.setHex(0xc084fc);
          } else {
            // Jason warrior martial-arts guard -> double-fist golden fire roar
            const roar = THREE.MathUtils.smoothstep(u, 0.35, 0.58);
            bodyPosY = THREE.MathUtils.lerp(0, -0.09, env);
            bodyRotX = THREE.MathUtils.lerp(bodyRotX, 0.14 - roar * 0.22, env);
            lShX = THREE.MathUtils.lerp(-0.95, -0.42, roar);
            lShY = THREE.MathUtils.lerp(0.35, 0.0, roar);
            lShZ = THREE.MathUtils.lerp(0.38, 0.72, roar);
            lFoX = THREE.MathUtils.lerp(-1.35, -1.48, roar);
            rShX = THREE.MathUtils.lerp(-0.82, -0.42, roar);
            rShY = THREE.MathUtils.lerp(-0.28, 0.0, roar);
            rShZ = THREE.MathUtils.lerp(-0.42, -0.72, roar);
            rFoX = THREE.MathUtils.lerp(-1.18, -1.48, roar);
            lThZ = 0.19;
            rThZ = -0.19;
            lThX = -0.18 * env;
            rThX = -0.18 * env;
            lShnX = 0.28 * env;
            rShnX = 0.28 * env;
            this.auraRingMat.color.setHex(0xf59e0b);
            this.auraSparkMat.color.setHex(0xfde047);
          }

          this.auraRing.scale.setScalar(0.5 + burstU * 3.1);
          this.auraRingMat.opacity = Math.sin(burstU * Math.PI) * 0.82;
          const sAttr = this.auraSparkGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < AURA_SPARK_COUNT; i++) {
            const ang = this.auraSparkAngle[i] + t * this.auraSparkSpeed[i];
            const rad = this.auraSparkRad[i] * (0.75 + burstU * 1.4);
            const sy = ((t * 1.65 + i * 0.13) % 2.15) + 0.08;
            sAttr.setXYZ(i, Math.cos(ang) * rad, sy, Math.sin(ang) * rad);
          }
          sAttr.needsUpdate = true;
          this.auraSparkMat.opacity = env * 0.92;
        }
      }

      r.bodyPivot.position.y = THREE.MathUtils.lerp(r.bodyPivot.position.y, bodyPosY, poseAlpha);
      r.bodyPivot.rotation.x = THREE.MathUtils.lerp(r.bodyPivot.rotation.x, bodyRotX, poseAlpha);
      r.bodyPivot.rotation.y = THREE.MathUtils.lerp(r.bodyPivot.rotation.y, bodyRotY, poseAlpha);
      r.bodyPivot.rotation.z = THREE.MathUtils.lerp(r.bodyPivot.rotation.z, bodyRotZ, poseAlpha);
      r.headGroup.rotation.y = THREE.MathUtils.lerp(r.headGroup.rotation.y, headRotY, poseAlpha);
      r.headGroup.rotation.x = THREE.MathUtils.lerp(r.headGroup.rotation.x, headRotX, poseAlpha);
      r.leftShoulder.rotation.set(
        THREE.MathUtils.lerp(r.leftShoulder.rotation.x, lShX, poseAlpha),
        THREE.MathUtils.lerp(r.leftShoulder.rotation.y, lShY, poseAlpha),
        THREE.MathUtils.lerp(r.leftShoulder.rotation.z, lShZ, poseAlpha),
      );
      r.rightShoulder.rotation.set(
        THREE.MathUtils.lerp(r.rightShoulder.rotation.x, rShX, poseAlpha),
        THREE.MathUtils.lerp(r.rightShoulder.rotation.y, rShY, poseAlpha),
        THREE.MathUtils.lerp(r.rightShoulder.rotation.z, rShZ, poseAlpha),
      );
      r.leftForearm.rotation.x = THREE.MathUtils.lerp(r.leftForearm.rotation.x, lFoX, poseAlpha);
      r.rightForearm.rotation.x = THREE.MathUtils.lerp(r.rightForearm.rotation.x, rFoX, poseAlpha);
      r.leftThigh.rotation.set(
        THREE.MathUtils.lerp(r.leftThigh.rotation.x, lThX, poseAlpha),
        0,
        THREE.MathUtils.lerp(r.leftThigh.rotation.z, lThZ, poseAlpha),
      );
      r.rightThigh.rotation.set(
        THREE.MathUtils.lerp(r.rightThigh.rotation.x, rThX, poseAlpha),
        0,
        THREE.MathUtils.lerp(r.rightThigh.rotation.z, rThZ, poseAlpha),
      );
      r.leftShin.rotation.x = THREE.MathUtils.lerp(r.leftShin.rotation.x, lShnX, poseAlpha);
      r.rightShin.rotation.x = THREE.MathUtils.lerp(r.rightShin.rotation.x, rShnX, poseAlpha);
      if (r.ponytail) {
        r.ponytail.rotation.z = Math.sin(elapsed * 2.0 + 0.5) * 0.08 - bodyRotZ * 0.6;
        r.ponytail.rotation.x = 0.09 + breath * 0.03;
      }
      if (r.ponytailTip) {
        r.ponytailTip.rotation.z = Math.sin(elapsed * 2.0 + 1.1) * 0.1;
      }
      if (r.handGripPivot) {
        r.handGripPivot.rotation.set(Math.PI / 2, 0, 0);
      }
    }

    if (!powerVfxActive) {
      this.auraGroup.visible = false;
    }

    // Damped cinematic interactive orbit camera
    const spec = CAMERA_PRESETS[this.preset];
    if (this.userOrbitCooldown > 0) {
      this.userOrbitCooldown = Math.max(0, this.userOrbitCooldown - dt);
    }
    const driftFactor = this.userOrbitCooldown <= 0 ? 1 : 0;
    const driftYaw = driftFactor * Math.sin(elapsed * spec.driftSpeed) * spec.driftAmp;
    const driftPitch = driftFactor * Math.sin(elapsed * spec.driftSpeed * 1.4) * 0.015;

    const desiredYaw = THREE.MathUtils.clamp(this.targetYaw + driftYaw, YAW_MIN, YAW_MAX);
    const desiredPitch = THREE.MathUtils.clamp(this.targetPitch + driftPitch, PITCH_MIN, PITCH_MAX);
    const aspectScale = camera.aspect < 1.1 ? 1 + (1.1 - camera.aspect) * 0.58 : 1.0;
    const desiredDist = this.targetDist * aspectScale;

    let lookX = spec.tx;
    let lookZ = spec.tz;
    if (this.preset === 'hero') {
      const slot = selected === 'jason' ? JASON_SLOT : LUCIA_SLOT;
      lookX = slot.x + 1.08;
      lookZ = slot.z;
    }
    _scratchTarget.set(
      LOBBY_STAGE_CENTER.x + lookX,
      LOBBY_STAGE_Y + spec.ty,
      LOBBY_STAGE_CENTER.z + lookZ,
    );

    if (!this.cameraSnapped) {
      this.curYaw = desiredYaw;
      this.curPitch = desiredPitch;
      this.curDist = desiredDist;
      this.curLook.copy(_scratchTarget);
      this.cameraSnapped = true;
    } else {
      const camLambda = 5.4;
      this.curYaw = THREE.MathUtils.damp(this.curYaw, desiredYaw, camLambda, dt);
      this.curPitch = THREE.MathUtils.damp(this.curPitch, desiredPitch, camLambda, dt);
      this.curDist = THREE.MathUtils.damp(this.curDist, desiredDist, camLambda, dt);
      this.curLook.x = THREE.MathUtils.damp(this.curLook.x, _scratchTarget.x, camLambda, dt);
      this.curLook.y = THREE.MathUtils.damp(this.curLook.y, _scratchTarget.y, camLambda, dt);
      this.curLook.z = THREE.MathUtils.damp(this.curLook.z, _scratchTarget.z, camLambda, dt);
    }

    const horizR = Math.cos(this.curPitch) * this.curDist;
    const camY = Math.max(LOBBY_STAGE_Y + 0.9, this.curLook.y + Math.sin(this.curPitch) * this.curDist);
    _scratchCam.set(
      this.curLook.x + Math.sin(this.curYaw) * horizR,
      camY,
      this.curLook.z + Math.cos(this.curYaw) * horizR,
    );
    camera.position.copy(_scratchCam);
    camera.lookAt(this.curLook);
  }

  public dispose(): void {
    this.setVisible(false);
    if (this.showcaseRig) {
      this.vehicleMount.remove(this.showcaseRig.group);
      disposeObjectSubtree(this.showcaseRig.group);
      this.showcaseRig = null;
    }
    disposeObjectSubtree(this.group);
    for (const tex of this.ownedTextures) {
      tex.dispose();
    }
    this.ownedTextures.length = 0;
    this.group.parent?.remove(this.group);
  }
}
