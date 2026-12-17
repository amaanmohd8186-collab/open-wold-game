import * as THREE from 'three';
import { VEHICLE_SPECS } from './data';
import { LoadedGlbCharacter } from './glbLoader';
import { CharacterRig, createPalmTree, createVehicleMesh, VehicleRig } from './models';
import { ProceduralTextureSet } from './textures';
import { EmoteId, ProtagonistId, VehicleKind } from './types';

export type LobbyCameraPreset = 'duo' | 'hero' | 'ride' | 'wide';
export type LobbySpawnId = 'ocean_drive' | 'central_park' | 'starfish' | 'airfield' | 'custom_map';

export const LOBBY_STAGE_CENTER = { x: 76.5, z: -10.0 } as const;

export const LOBBY_STARTER_KINDS: VehicleKind[] = [
  'convertible',
  'pegassi',
  'cheetah',
  'thar_4x4',
  'superbike',
  'bullet_350',
  'bmx',
  'rickshaw',
  'truck',
];

export const LOBBY_PAINT_SWATCHES: Array<{ hex: number | null; label: string; css: string }> = [
  { hex: null, label: 'Factory', css: 'linear-gradient(135deg, #94a3b8 0%, #f8fafc 50%, #334155 100%)' },
  { hex: 0xf43f5e, label: 'Vice Coral', css: '#f43f5e' },
  { hex: 0x22d3ee, label: 'Ocean Cyan', css: '#22d3ee' },
  { hex: 0xfbbf24, label: 'Sunset Gold', css: '#fbbf24' },
  { hex: 0x10b981, label: 'Emerald', css: '#10b981' },
  { hex: 0x18181b, label: 'Obsidian', css: '#18181b' },
  { hex: 0xf8fafc, label: 'Pearl', css: '#f8fafc' },
];

const TURNTABLE_OFFSET_X = -0.95;
const TURNTABLE_OFFSET_Z = -1.15;
const TURNTABLE_TOP_Y = 0.22;
const TERRACE_TOP_Y = 0.14;

const HERO_SLOT_X = 2.05;
const HERO_SLOT_Z = 1.72;
const HERO_SLOT_YAW = 1.68;

const PARTNER_SLOT_X = 0.62;
const PARTNER_SLOT_Z = 3.16;
const PARTNER_SLOT_YAW = 1.38;

const YAW_MIN = 0.42;
const YAW_MAX = 2.72;
const PITCH_MIN = 0.06;
const PITCH_MAX = 0.5;
const MOTE_COUNT = 60;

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
    tx: 0.35,
    ty: 1.05,
    tz: 0.32,
    yaw: 1.5,
    pitch: 0.14,
    dist: 8.6,
    driftAmp: 0.12,
    driftSpeed: 0.18,
  },
  hero: {
    tx: 1.95,
    ty: 1.08,
    tz: 1.7,
    yaw: 1.62,
    pitch: 0.1,
    dist: 3.7,
    driftAmp: 0.07,
    driftSpeed: 0.22,
  },
  ride: {
    tx: TURNTABLE_OFFSET_X,
    ty: 0.82,
    tz: TURNTABLE_OFFSET_Z,
    yaw: 1.18,
    pitch: 0.19,
    dist: 5.5,
    driftAmp: 0.16,
    driftSpeed: 0.16,
  },
  wide: {
    tx: -0.35,
    ty: 1.48,
    tz: 0.0,
    yaw: 1.56,
    pitch: 0.23,
    dist: 12.8,
    driftAmp: 0.14,
    driftSpeed: 0.12,
  },
};

const _scratchTarget = new THREE.Vector3();
const _scratchCam = new THREE.Vector3();
const _scratchColor = new THREE.Color();

function createTurntableDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size * 0.5;
    const cy = size * 0.5;
    const r = size * 0.49;

    const grad = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
    grad.addColorStop(0, '#1e2536');
    grad.addColorStop(0.55, '#131926');
    grad.addColorStop(0.88, '#0c111b');
    grad.addColorStop(1, '#1b2232');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine brushed radial lines
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16);
      ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
      ctx.stroke();
    }

    // Precision concentric rings
    const rings = [0.22, 0.48, 0.72, 0.86, 0.94];
    rings.forEach((frac, idx) => {
      ctx.beginPath();
      ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 4
          ? 'rgba(251, 191, 36, 0.58)'
          : idx === 2
            ? 'rgba(34, 211, 238, 0.28)'
            : 'rgba(226, 232, 240, 0.14)';
      ctx.lineWidth = idx === 4 ? 2.6 : 1.4;
      ctx.stroke();
    });

    // Outer compass degree ticks
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const inner = r * (major ? 0.87 : 0.9);
      const outer = r * 0.935;
      ctx.strokeStyle = major ? 'rgba(251, 191, 36, 0.72)' : 'rgba(203, 213, 225, 0.24)';
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }

    // Center subtle brass medallion
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.48)';
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createTerraceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size * 0.5;
    const cy = size * 0.5;
    const r = size * 0.5;

    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#1f2634');
    grad.addColorStop(0.65, '#151b26');
    grad.addColorStop(1, '#0d121c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle stone terrazzo grain
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const s = 0.8 + rand() * 1.8;
      const bright = rand() > 0.5;
      ctx.fillStyle = bright ? 'rgba(226,232,240,0.045)' : 'rgba(2,6,23,0.16)';
      ctx.fillRect(x, y, s, s);
    }

    // Architectural brass inlay rings & tile seams
    ctx.save();
    ctx.translate(cx, cy);
    for (const frac of [0.38, 0.68, 0.92]) {
      ctx.beginPath();
      ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
      ctx.strokeStyle = frac > 0.9 ? 'rgba(217, 179, 108, 0.42)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = frac > 0.9 ? 2.5 : 1.3;
      ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38);
      ctx.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
      ctx.stroke();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createBeamGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.42)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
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
    grad.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    grad.addColorStop(0.75, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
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
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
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
  private turntableAngle = Math.PI * 0.72;

  private readonly coralNeonMat: THREE.MeshStandardMaterial;
  private readonly amberNeonMat: THREE.MeshStandardMaterial;
  private readonly cyanNeonMat: THREE.MeshStandardMaterial;
  private readonly turntableRingMat: THREE.MeshBasicMaterial;
  private readonly beamMaterials: THREE.MeshBasicMaterial[] = [];

  private readonly warmRimLight: THREE.PointLight;
  private readonly cyanRimLight: THREE.PointLight;
  private readonly frontFillLight: THREE.PointLight;

  private readonly moteGeo: THREE.BufferGeometry;
  private readonly moteMat: THREE.PointsMaterial;
  private readonly moteBaseX = new Float32Array(MOTE_COUNT);
  private readonly moteBaseY = new Float32Array(MOTE_COUNT);
  private readonly moteBaseZ = new Float32Array(MOTE_COUNT);
  private readonly moteSpeed = new Float32Array(MOTE_COUNT);
  private readonly motePhase = new Float32Array(MOTE_COUNT);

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
    CAMERA_PRESETS.duo.ty,
    LOBBY_STAGE_CENTER.z + CAMERA_PRESETS.duo.tz,
  );
  private userOrbitCooldown = 0;
  private cameraSnapped = false;

  private activeEmote: EmoteId | null = null;
  private emoteTarget: ProtagonistId = 'lucia';
  private emoteElapsed = 0;
  private emoteDuration = 2.4;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, maxAnisotropy: number) {
    this.textures = textures;
    this.group.name = 'LobbyShowcaseStage';
    this.group.position.set(LOBBY_STAGE_CENTER.x, 0, LOBBY_STAGE_CENTER.z);
    this.group.visible = false;

    const turntableTex = createTurntableDeckTexture(maxAnisotropy);
    const terraceTex = createTerraceTexture(maxAnisotropy);
    const beamTex = createBeamGradientTexture();
    const bokehTex = createBokehTexture();
    this.ownedTextures.push(turntableTex, terraceTex, beamTex, bokehTex);

    // Core architectural materials
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      roughness: 0.34,
      metalness: 0.62,
      envMapIntensity: 1.1,
    });
    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x181f2e,
      roughness: 0.56,
      metalness: 0.25,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a962,
      roughness: 0.26,
      metalness: 0.86,
      envMapIntensity: 1.35,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e2533,
      roughness: 0.32,
      metalness: 0.82,
    });
    const planterMat = new THREE.MeshStandardMaterial({
      color: 0x262c3a,
      roughness: 0.62,
      metalness: 0.18,
    });
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x241c16,
      roughness: 0.94,
      metalness: 0.0,
    });

    this.coralNeonMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.1,
    });
    this.amberNeonMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.1,
    });
    this.cyanNeonMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.1,
    });
    this.turntableRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.88,
    });

    // 1. Stepped VIP Dais (LatheGeometry)
    const daisProfile = [
      new THREE.Vector2(0.0, -0.04),
      new THREE.Vector2(6.35, -0.04),
      new THREE.Vector2(6.3, 0.06),
      new THREE.Vector2(6.14, 0.09),
      new THREE.Vector2(5.58, 0.09),
      new THREE.Vector2(5.48, 0.13),
      new THREE.Vector2(5.38, TERRACE_TOP_Y),
      new THREE.Vector2(0.0, TERRACE_TOP_Y),
    ];
    const daisGeo = new THREE.LatheGeometry(daisProfile, 64);
    const daisMesh = new THREE.Mesh(daisGeo, basaltMat);
    daisMesh.receiveShadow = true;
    this.group.add(daisMesh);

    // Textured top terrazzo surface on upper tier (polygonOffset avoids z-fighting)
    const terraceTopMat = new THREE.MeshStandardMaterial({
      map: terraceTex,
      roughness: 0.42,
      metalness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const terraceTop = new THREE.Mesh(new THREE.CircleGeometry(5.36, 64), terraceTopMat);
    terraceTop.rotation.x = -Math.PI / 2;
    terraceTop.position.y = TERRACE_TOP_Y + 0.004;
    terraceTop.receiveShadow = true;
    this.group.add(terraceTop);

    // Brushed brass & glowing perimeter collar rings
    const outerBrassRing = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.036, 12, 72), brassMat);
    outerBrassRing.rotation.x = Math.PI / 2;
    outerBrassRing.position.y = 0.088;
    this.group.add(outerBrassRing);

    const outerNeonRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.54, 0.022, 10, 72),
      this.coralNeonMat,
    );
    outerNeonRing.rotation.x = Math.PI / 2;
    outerNeonRing.position.y = 0.115;
    this.group.add(outerNeonRing);

    const midBrassRing = new THREE.Mesh(new THREE.TorusGeometry(5.38, 0.024, 10, 72), brassMat);
    midBrassRing.rotation.x = Math.PI / 2;
    midBrassRing.position.y = TERRACE_TOP_Y + 0.01;
    this.group.add(midBrassRing);

    // 2. Raised Rotating Inner Showcase Turntable
    const ttBaseProfile = [
      new THREE.Vector2(0.0, TERRACE_TOP_Y - 0.01),
      new THREE.Vector2(3.02, TERRACE_TOP_Y - 0.01),
      new THREE.Vector2(2.96, 0.205),
      new THREE.Vector2(2.88, TURNTABLE_TOP_Y),
      new THREE.Vector2(0.0, TURNTABLE_TOP_Y),
    ];
    const ttBase = new THREE.Mesh(new THREE.LatheGeometry(ttBaseProfile, 56), obsidianMat);
    ttBase.position.set(TURNTABLE_OFFSET_X, 0, TURNTABLE_OFFSET_Z);
    ttBase.receiveShadow = true;
    this.group.add(ttBase);

    const ttBrassTrim = new THREE.Mesh(new THREE.TorusGeometry(2.92, 0.024, 10, 64), brassMat);
    ttBrassTrim.rotation.x = Math.PI / 2;
    ttBrassTrim.position.set(TURNTABLE_OFFSET_X, TURNTABLE_TOP_Y + 0.004, TURNTABLE_OFFSET_Z);
    this.group.add(ttBrassTrim);

    const ttGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.01, 0.026, 10, 64),
      this.turntableRingMat,
    );
    ttGlowRing.rotation.x = Math.PI / 2;
    ttGlowRing.position.set(TURNTABLE_OFFSET_X, TERRACE_TOP_Y + 0.032, TURNTABLE_OFFSET_Z);
    this.group.add(ttGlowRing);

    this.turntableGroup.position.set(TURNTABLE_OFFSET_X, TURNTABLE_TOP_Y, TURNTABLE_OFFSET_Z);
    const ttDeckMat = new THREE.MeshStandardMaterial({
      map: turntableTex,
      roughness: 0.28,
      metalness: 0.52,
      envMapIntensity: 1.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ttDeck = new THREE.Mesh(new THREE.CircleGeometry(2.86, 56), ttDeckMat);
    ttDeck.rotation.x = -Math.PI / 2;
    ttDeck.position.y = 0.005;
    ttDeck.receiveShadow = true;
    this.turntableGroup.add(ttDeck);
    this.turntableGroup.add(this.vehicleMount);
    this.group.add(this.turntableGroup);

    // Subtle glowing hero spotlight floor ring around the foreground hero spot
    const heroPadRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.015, 8, 40),
      this.amberNeonMat,
    );
    heroPadRing.rotation.x = Math.PI / 2;
    heroPadRing.position.set(HERO_SLOT_X, TERRACE_TOP_Y + 0.01, HERO_SLOT_Z);
    this.group.add(heroPadRing);

    // 3. Curved Low Rear Horizon Curb Baffle (West edge)
    const baffleGeo = new THREE.CylinderGeometry(5.96, 6.08, 0.28, 40, 1, true, Math.PI * 1.08, Math.PI * 0.84);
    const baffleMat = new THREE.MeshStandardMaterial({
      color: 0x101622,
      roughness: 0.36,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });
    const baffle = new THREE.Mesh(baffleGeo, baffleMat);
    baffle.position.y = 0.22;
    this.group.add(baffle);

    const baffleStripCurvePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * 1.1 + (i / 24) * Math.PI * 0.8;
      baffleStripCurvePts.push(new THREE.Vector3(Math.sin(a) * 5.93, 0.35, Math.cos(a) * 5.93));
    }
    const baffleStrip = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(baffleStripCurvePts), 36, 0.022, 8, false),
      this.amberNeonMat,
    );
    this.group.add(baffleStrip);

    // 4. Curved Art-Deco Sunset Gateway Arch (West rear backdrop facing East)
    const buildArchCurve = (spanZ: number, peakY: number, baseX: number, curveBack: number) => {
      const pts: THREE.Vector3[] = [];
      const segs = 28;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const theta = t * Math.PI;
        const z = -Math.cos(theta) * spanZ;
        const sinT = Math.sin(theta);
        const y = 0.2 + Math.pow(sinT, 0.84) * (peakY - 0.2);
        const x = baseX - (1 - sinT) * curveBack;
        pts.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    const mainArchCurve = buildArchCurve(5.35, 5.85, -4.45, -0.55);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(mainArchCurve, 48, 0.14, 12, false), obsidianMat));

    const outerBrassArchCurve = buildArchCurve(5.58, 6.08, -4.52, -0.55);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(outerBrassArchCurve, 48, 0.055, 10, false), brassMat));

    const coralArchCurve = buildArchCurve(5.08, 5.56, -4.38, -0.52);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(coralArchCurve, 48, 0.036, 8, false), this.coralNeonMat));

    const amberArchCurve = buildArchCurve(4.82, 5.28, -4.34, -0.5);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(amberArchCurve, 44, 0.026, 8, false), this.amberNeonMat));

    const cyanArchCurve = buildArchCurve(4.56, 5.0, -4.3, -0.48);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(cyanArchCurve, 44, 0.022, 8, false), this.cyanNeonMat));

    // Twin fluted Art-Deco pedestal plinths anchoring the arch
    const plinthProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.42, 0.16),
      new THREE.Vector2(0.32, 0.24),
      new THREE.Vector2(0.28, 0.92),
      new THREE.Vector2(0.38, 1.04),
      new THREE.Vector2(0.34, 1.14),
      new THREE.Vector2(0.0, 1.14),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthProfile, 12);
    const plinthRingGeo = new THREE.TorusGeometry(0.35, 0.025, 8, 24);
    for (const side of [-1, 1] as const) {
      const px = -3.92;
      const pz = side * 5.22;
      const plinth = new THREE.Mesh(plinthGeo, obsidianMat);
      plinth.position.set(px, 0.08, pz);
      this.group.add(plinth);

      const collar = new THREE.Mesh(plinthRingGeo, brassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(px, 1.06, pz);
      this.group.add(collar);

      const glowBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.018, 8, 20),
        side < 0 ? this.coralNeonMat : this.cyanNeonMat,
      );
      glowBand.rotation.x = Math.PI / 2;
      glowBand.position.set(px, 0.62, pz);
      this.group.add(glowBand);
    }

    // Art-Deco apex crown sunburst rays
    for (let i = -2; i <= 2; i++) {
      const angle = i * 0.18;
      const len = i === 0 ? 0.68 : Math.abs(i) === 1 ? 0.48 : 0.34;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, len, 0.08), brassMat);
      fin.position.set(-4.52, 6.08 + Math.cos(angle) * (len * 0.52), Math.sin(angle) * 0.95);
      fin.rotation.x = angle;
      this.group.add(fin);
    }

    // 5. Three Angled Architectural Spotlight Pylons with Volumetric Light Cones
    const pylonDefs: Array<{
      x: number;
      z: number;
      h: number;
      aimX: number;
      aimY: number;
      aimZ: number;
      color: number;
    }> = [
      { x: -4.85, z: -3.75, h: 4.9, aimX: -0.9, aimY: 0.4, aimZ: -1.1, color: 0xfb7185 },
      { x: -5.2, z: 0.15, h: 5.4, aimX: 0.4, aimY: 0.35, aimZ: 0.25, color: 0xfde68a },
      { x: -4.85, z: 3.9, h: 4.9, aimX: 1.9, aimY: 0.6, aimZ: 1.75, color: 0x38bdf8 },
    ];
    const lensMatCache = new Map<number, THREE.MeshBasicMaterial>();
    for (const p of pylonDefs) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, p.h, 10), darkMetalMat);
      mast.position.set(p.x, 0.08 + p.h * 0.5, p.z);
      this.group.add(mast);

      const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.14, 12), brassMat);
      baseCollar.position.set(p.x, 0.15, p.z);
      this.group.add(baseCollar);

      const headGroup = new THREE.Group();
      headGroup.position.set(p.x + 0.12, 0.08 + p.h, p.z);
      headGroup.lookAt(
        LOBBY_STAGE_CENTER.x + p.aimX,
        p.aimY,
        LOBBY_STAGE_CENTER.z + p.aimZ,
      );

      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.34, 12), darkMetalMat);
      housing.rotation.x = Math.PI / 2;
      headGroup.add(housing);

      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 18), brassMat);
      bezel.position.z = 0.17;
      headGroup.add(bezel);

      let lensMat = lensMatCache.get(p.color);
      if (!lensMat) {
        lensMat = new THREE.MeshBasicMaterial({ color: p.color });
        lensMatCache.set(p.color, lensMat);
      }
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.165, 16), lensMat);
      lens.position.z = 0.175;
      headGroup.add(lens);

      const beamLen = 6.2;
      const beamGeo = new THREE.CylinderGeometry(0.18, 1.85, beamLen, 20, 1, true);
      beamGeo.translate(0, -beamLen * 0.5, 0);
      beamGeo.rotateX(-Math.PI / 2);
      const beamMat = new THREE.MeshBasicMaterial({
        color: p.color,
        map: beamTex,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      this.beamMaterials.push(beamMat);
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.z = 0.18;
      beam.renderOrder = 2;
      headGroup.add(beam);

      this.group.add(headGroup);
    }

    // 6. Four Minimalist LED Light Bollards on North & South flanks (East sightline open)
    const bollardAngles = [-0.52, -0.95, Math.PI + 0.52, Math.PI + 0.95];
    const bollardBodyGeo = new THREE.CylinderGeometry(0.075, 0.095, 0.62, 12);
    const bollardLensGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.16, 12);
    const bollardCapGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.045, 12);
    bollardAngles.forEach((a, idx) => {
      const bx = Math.sin(a) * 5.75;
      const bz = Math.cos(a) * 5.75;
      const body = new THREE.Mesh(bollardBodyGeo, darkMetalMat);
      body.position.set(bx, 0.39, bz);
      this.group.add(body);

      const glow = new THREE.Mesh(
        bollardLensGeo,
        idx % 2 === 0 ? this.amberNeonMat : this.cyanNeonMat,
      );
      glow.position.set(bx, 0.62, bz);
      this.group.add(glow);

      const cap = new THREE.Mesh(bollardCapGeo, brassMat);
      cap.position.set(bx, 0.72, bz);
      this.group.add(cap);
    });

    // 7. Two Potted Tropical Fan Palms flanking the arch
    const planterProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.56, 0.52),
      new THREE.Vector2(0.58, 0.68),
      new THREE.Vector2(0.48, 0.68),
      new THREE.Vector2(0.44, 0.56),
      new THREE.Vector2(0.0, 0.56),
    ];
    const planterGeo = new THREE.LatheGeometry(planterProfile, 16);
    const planterCoords: Array<[number, number, number]> = [
      [-2.85, -5.05, 0.4],
      [-2.85, 5.05, -2.2],
    ];
    for (const [px, pz, rotY] of planterCoords) {
      const pot = new THREE.Mesh(planterGeo, planterMat);
      pot.position.set(px, 0.08, pz);
      this.group.add(pot);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 8, 24), brassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(px, 0.75, pz);
      this.group.add(rim);

      const soil = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), soilMat);
      soil.rotation.x = -Math.PI / 2;
      soil.position.set(px, 0.66, pz);
      this.group.add(soil);

      const palm = createPalmTree(textures, 0.76);
      palm.position.set(px, 0.62, pz);
      palm.rotation.y = rotY;
      this.group.add(palm);
    }

    // 8. Drifting Golden / Rose / Cyan Bokeh Dust Motes
    const positions = new Float32Array(MOTE_COUNT * 3);
    const colors = new Float32Array(MOTE_COUNT * 3);
    const palette = [0xfde68a, 0xfb7185, 0x67e8f9, 0xfed7aa];
    for (let i = 0; i < MOTE_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = 0.8 + Math.random() * 5.2;
      this.moteBaseX[i] = Math.cos(a) * rad;
      this.moteBaseY[i] = 0.35 + Math.random() * 4.4;
      this.moteBaseZ[i] = Math.sin(a) * rad;
      this.moteSpeed[i] = 0.16 + Math.random() * 0.24;
      this.motePhase[i] = Math.random() * Math.PI * 2;
      positions[i * 3] = this.moteBaseX[i];
      positions[i * 3 + 1] = this.moteBaseY[i];
      positions[i * 3 + 2] = this.moteBaseZ[i];
      _scratchColor.setHex(palette[i % palette.length]);
      colors[i * 3] = _scratchColor.r;
      colors[i * 3 + 1] = _scratchColor.g;
      colors[i * 3 + 2] = _scratchColor.b;
    }
    this.moteGeo = new THREE.BufferGeometry();
    this.moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.moteGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.moteMat = new THREE.PointsMaterial({
      size: 0.19,
      map: bokehTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(this.moteGeo, this.moteMat);
    motes.frustumCulled = false;
    motes.renderOrder = 3;
    this.group.add(motes);

    // 9. Three-Point Theatrical Rim PointLights (zero extra shadows)
    this.warmRimLight = new THREE.PointLight(0xff7b54, 0, 18, 1.5);
    this.warmRimLight.position.set(-2.9, 4.1, -3.2);
    this.warmRimLight.castShadow = false;
    this.group.add(this.warmRimLight);

    this.cyanRimLight = new THREE.PointLight(0x22d3ee, 0, 18, 1.5);
    this.cyanRimLight.position.set(-2.6, 3.6, 3.6);
    this.cyanRimLight.castShadow = false;
    this.group.add(this.cyanRimLight);

    this.frontFillLight = new THREE.PointLight(0xfff1e4, 0, 16, 1.4);
    this.frontFillLight.position.set(4.8, 3.0, 1.6);
    this.frontFillLight.castShadow = false;
    this.group.add(this.frontFillLight);

    scene.add(this.group);
  }

  public setVisible(visible: boolean): void {
    this.active = visible;
    this.group.visible = visible;
    if (!visible) {
      this.warmRimLight.intensity = 0;
      this.cyanRimLight.intensity = 0;
      this.frontFillLight.intensity = 0;
      this.activeEmote = null;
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
        spec.ty,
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
    this.targetDist = THREE.MathUtils.clamp(this.targetDist + delta, 2.7, 15.8);
    this.userOrbitCooldown = 2.8;
  }

  public playEmote(emote: EmoteId, target: ProtagonistId): void {
    this.activeEmote = emote;
    this.emoteTarget = target;
    this.emoteElapsed = 0;
    this.emoteDuration = emote === 'dance' ? 3.2 : 2.3;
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
          ? 1.14
          : kind === 'truck'
            ? 0.92
            : 1.0;
      rig.group.scale.setScalar(scale);
      if (rig.shadow) {
        rig.shadow.position.y = 0.015;
      }
      if (rig.headlightBeamGroup) {
        rig.headlightBeamGroup.visible = false;
      }
      if (onApplyCustom) {
        onApplyCustom(kind, rig);
      }
      this.vehicleMount.add(rig.group);
      this.showcaseRig = rig;
      this.showcaseKind = kind;
      if (bounce) {
        this.vehicleDropY = 0.58;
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
    rig.paintMat.roughness = kind === 'rickshaw' ? 0.3 : 0.14;
    rig.paintMat.metalness = kind === 'rickshaw' ? 0.45 : 0.8;
    rig.paintMat.envMapIntensity = 1.45;

    const glowHex = paintHex !== null ? paintHex : 0x22d3ee;
    if (rig.neonStrip) {
      rig.neonStrip.visible = neonOn;
    }
    if (rig.neonMat) {
      rig.neonMat.color.setHex(glowHex);
    }
    if (rig.spoilerMesh) {
      rig.spoilerMesh.visible = spoilerOn;
    }
    rig.headlightMat.emissive.setHex(0xfff4d6);
    rig.headlightMat.emissiveIntensity = 1.65;
    rig.taillightMat.emissive.setHex(0xff2442);
    rig.taillightMat.emissiveIntensity = 1.5;

    this.turntableRingMat.color.setHex(neonOn ? glowHex : 0x64748b);
  }

  public snapProtagonists(
    selected: ProtagonistId,
    rigs: Record<ProtagonistId, CharacterRig>,
  ): void {
    for (const pid of ['lucia', 'jason'] as const) {
      const isHero = pid === selected;
      const r = rigs[pid];
      r.group.visible = true;
      r.group.position.set(
        LOBBY_STAGE_CENTER.x + (isHero ? HERO_SLOT_X : PARTNER_SLOT_X),
        TERRACE_TOP_Y,
        LOBBY_STAGE_CENTER.z + (isHero ? HERO_SLOT_Z : PARTNER_SLOT_Z),
      );
      r.group.rotation.set(0, isHero ? HERO_SLOT_YAW : PARTNER_SLOT_YAW, 0);
    }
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
  ): void {
    if (!this.active) return;

    // Adapt theatrical lights & volumetric beams to time of day
    const h = ((gameTimeHours % 24) + 24) % 24;
    const isNight = h >= 19.5 || h < 5.5;
    const isGolden = (h >= 16.0 && h < 19.5) || (h >= 5.5 && h < 8.0);
    const drama = isNight ? 1.0 : isGolden ? 0.72 : 0.34;

    this.warmRimLight.intensity = THREE.MathUtils.lerp(5.5, 22.0, drama);
    this.cyanRimLight.intensity = THREE.MathUtils.lerp(4.5, 19.0, drama);
    this.frontFillLight.intensity = THREE.MathUtils.lerp(4.0, 14.5, drama);
    this.coralNeonMat.emissiveIntensity = THREE.MathUtils.lerp(0.95, 1.85, drama);
    this.amberNeonMat.emissiveIntensity = THREE.MathUtils.lerp(0.85, 1.65, drama);
    this.cyanNeonMat.emissiveIntensity = THREE.MathUtils.lerp(0.9, 1.75, drama);
    this.moteMat.opacity = THREE.MathUtils.lerp(0.32, 0.78, drama);
    const beamOpacity = THREE.MathUtils.lerp(0.045, 0.145, drama);
    for (let i = 0; i < this.beamMaterials.length; i++) {
      this.beamMaterials[i].opacity = beamOpacity;
    }

    // Rotate showcase turntable smoothly & animate spring drop-in bounce
    this.turntableAngle += dt * 0.28;
    this.turntableGroup.rotation.y = this.turntableAngle;
    if (this.showcaseRig) {
      if (this.vehicleDropY > 0.0005 || Math.abs(this.vehicleDropVel) > 0.005) {
        const k = 120;
        const c = 13.5;
        const acc = -k * this.vehicleDropY - c * this.vehicleDropVel;
        this.vehicleDropVel += acc * dt;
        this.vehicleDropY += this.vehicleDropVel * dt;
        if (this.vehicleDropY < 0) {
          this.vehicleDropY = -this.vehicleDropY * 0.18;
          this.vehicleDropVel = Math.abs(this.vehicleDropVel) * 0.25;
        }
        if (this.vehicleDropY < 0.001 && Math.abs(this.vehicleDropVel) < 0.01) {
          this.vehicleDropY = 0;
          this.vehicleDropVel = 0;
        }
      }
      this.showcaseRig.group.position.y = this.vehicleDropY;
      this.showcaseRig.bodyTilt.rotation.x = Math.sin(elapsed * 1.4) * 0.004;
    }

    // Update drifting bokeh dust motes
    const posAttr = this.moteGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < MOTE_COUNT; i++) {
      const ph = this.motePhase[i];
      const sp = this.moteSpeed[i];
      const yCycle = ((this.moteBaseY[i] + elapsed * sp) % 4.6) + 0.3;
      posAttr.setXYZ(
        i,
        this.moteBaseX[i] + Math.sin(elapsed * 0.55 + ph) * 0.24,
        yCycle,
        this.moteBaseZ[i] + Math.cos(elapsed * 0.48 + ph * 1.3) * 0.24,
      );
    }
    posAttr.needsUpdate = true;

    // Advance active emote timer
    if (this.activeEmote) {
      this.emoteElapsed += dt;
      if (this.emoteElapsed >= this.emoteDuration) {
        this.activeEmote = null;
        this.emoteElapsed = 0;
      }
    }

    // Smoothly choreograph Lucia & Jason (positions, idle breathing, glances & emotes)
    const moveAlpha = 1 - Math.exp(-6.5 * dt);
    const poseAlpha = 1 - Math.exp(-9.0 * dt);
    for (const pid of ['lucia', 'jason'] as const) {
      const isHero = pid === selected;
      const r = rigs[pid];
      r.group.visible = true;

      const gx = LOBBY_STAGE_CENTER.x + (isHero ? HERO_SLOT_X : PARTNER_SLOT_X);
      const gz = LOBBY_STAGE_CENTER.z + (isHero ? HERO_SLOT_Z : PARTNER_SLOT_Z);
      const gyaw = isHero ? HERO_SLOT_YAW : PARTNER_SLOT_YAW;
      r.group.position.x = THREE.MathUtils.lerp(r.group.position.x, gx, moveAlpha);
      r.group.position.z = THREE.MathUtils.lerp(r.group.position.z, gz, moveAlpha);
      r.group.position.y = TERRACE_TOP_Y;
      r.group.rotation.y = lerpAngle(r.group.rotation.y, gyaw, moveAlpha);

      const glb = customGlb[pid];
      const playingEmote = this.activeEmote && this.emoteTarget === pid ? this.activeEmote : null;
      if (glb) {
        glb.updatePose(dt, {
          moving: false,
          sprint: false,
          grounded: true,
          swimming: false,
          crouch: false,
          speedFactor: 0,
          cycle: 0,
          elapsed,
          emote: playingEmote,
          emoteTime: playingEmote ? this.emoteElapsed : 0,
        });
      }

      // Procedural breathing & heroic stance
      const phase = pid === 'lucia' ? 0.0 : 1.75;
      const breath = Math.sin(elapsed * 2.0 + phase);
      const sway = Math.sin(elapsed * 0.95 + phase);
      const glance = Math.sin(elapsed * 0.58 + phase * 1.4);

      let bodyRotZ = sway * 0.025 + (isHero ? 0.02 : -0.02);
      let bodyRotY = Math.sin(elapsed * 0.45 + phase) * 0.06;
      let bodyRotX = breath * 0.015;
      let headRotY = glance * 0.18 + (isHero ? -0.06 : 0.22);
      let headRotX = -0.03 + breath * 0.018;
      let lShX = -0.04 + breath * 0.02;
      let lShZ = isHero ? 0.24 : 0.16;
      let lFoX = isHero ? -0.52 : -0.28;
      let rShX = isHero ? -0.14 - breath * 0.02 : -0.05;
      let rShZ = isHero ? -0.18 : -0.24;
      let rFoX = isHero ? -0.34 : -0.48;
      let lThX = isHero ? -0.06 : 0.04;
      let rThX = isHero ? 0.08 : -0.06;
      let lThZ = 0.06;
      let rThZ = -0.06;

      if (playingEmote) {
        const u = this.emoteElapsed / this.emoteDuration;
        const env = Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 5) * Math.PI * 0.5);
        const t = this.emoteElapsed;
        if (playingEmote === 'wave') {
          rShX = THREE.MathUtils.lerp(rShX, -0.35, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -2.45 + Math.sin(t * 10.5) * 0.32, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -0.45, env);
          headRotY += 0.1 * env;
        } else if (playingEmote === 'celebrate') {
          const pump = Math.sin(t * 8.0) * 0.26;
          lShZ = THREE.MathUtils.lerp(lShZ, 2.55 + pump, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -2.55 - pump, env);
          lFoX = THREE.MathUtils.lerp(lFoX, -0.35, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -0.35, env);
          bodyRotX -= 0.06 * env;
        } else if (playingEmote === 'flex') {
          lShZ = THREE.MathUtils.lerp(lShZ, 1.48, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -1.48, env);
          lFoX = THREE.MathUtils.lerp(lFoX, -1.65, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -1.65, env);
          lShX = THREE.MathUtils.lerp(lShX, -0.25, env);
          rShX = THREE.MathUtils.lerp(rShX, -0.25, env);
          bodyRotY += Math.sin(t * 3.0) * 0.16 * env;
        } else if (playingEmote === 'dance') {
          const beat = Math.sin(t * 7.5);
          bodyRotZ = beat * 0.14 * env;
          bodyRotY = Math.cos(t * 3.75) * 0.26 * env;
          lShZ = THREE.MathUtils.lerp(lShZ, 1.15 + beat * 0.65, env);
          rShZ = THREE.MathUtils.lerp(rShZ, -1.15 + beat * 0.65, env);
          lFoX = THREE.MathUtils.lerp(lFoX, -0.95, env);
          rFoX = THREE.MathUtils.lerp(rFoX, -0.95, env);
          lThX = beat * 0.18 * env;
          rThX = -beat * 0.18 * env;
        }
      }

      r.bodyPivot.rotation.x = THREE.MathUtils.lerp(r.bodyPivot.rotation.x, bodyRotX, poseAlpha);
      r.bodyPivot.rotation.y = THREE.MathUtils.lerp(r.bodyPivot.rotation.y, bodyRotY, poseAlpha);
      r.bodyPivot.rotation.z = THREE.MathUtils.lerp(r.bodyPivot.rotation.z, bodyRotZ, poseAlpha);
      r.headGroup.rotation.y = THREE.MathUtils.lerp(r.headGroup.rotation.y, headRotY, poseAlpha);
      r.headGroup.rotation.x = THREE.MathUtils.lerp(r.headGroup.rotation.x, headRotX, poseAlpha);
      r.leftShoulder.rotation.set(
        THREE.MathUtils.lerp(r.leftShoulder.rotation.x, lShX, poseAlpha),
        0,
        THREE.MathUtils.lerp(r.leftShoulder.rotation.z, lShZ, poseAlpha),
      );
      r.rightShoulder.rotation.set(
        THREE.MathUtils.lerp(r.rightShoulder.rotation.x, rShX, poseAlpha),
        0,
        THREE.MathUtils.lerp(r.rightShoulder.rotation.z, rShZ, poseAlpha),
      );
      r.leftForearm.rotation.x = THREE.MathUtils.lerp(r.leftForearm.rotation.x, lFoX, poseAlpha);
      r.rightForearm.rotation.x = THREE.MathUtils.lerp(r.rightForearm.rotation.x, rFoX, poseAlpha);
      r.leftThigh.rotation.set(lThX, 0, lThZ);
      r.rightThigh.rotation.set(rThX, 0, rThZ);
      r.leftShin.rotation.x = Math.max(0, -lThX * 0.45);
      r.rightShin.rotation.x = Math.max(0, -rThX * 0.45);
      if (r.ponytail) {
        r.ponytail.rotation.z = Math.sin(elapsed * 2.1 + 0.5) * 0.08 - bodyRotZ * 0.7;
        r.ponytail.rotation.x = 0.08 + breath * 0.03;
      }
      if (r.ponytailTip) {
        r.ponytailTip.rotation.z = Math.sin(elapsed * 2.1 + 1.2) * 0.1;
      }
      if (r.handGripPivot) {
        r.handGripPivot.rotation.set(Math.PI / 2, 0, 0);
      }
    }

    // Damped cinematic interactive orbit camera
    const spec = CAMERA_PRESETS[this.preset];
    if (this.userOrbitCooldown > 0) {
      this.userOrbitCooldown = Math.max(0, this.userOrbitCooldown - dt);
    }
    const driftFactor = this.userOrbitCooldown <= 0 ? 1 : 0;
    const driftYaw = driftFactor * Math.sin(elapsed * spec.driftSpeed) * spec.driftAmp;
    const driftPitch = driftFactor * Math.sin(elapsed * spec.driftSpeed * 1.45) * 0.022;

    const desiredYaw = THREE.MathUtils.clamp(this.targetYaw + driftYaw, YAW_MIN, YAW_MAX);
    const desiredPitch = THREE.MathUtils.clamp(this.targetPitch + driftPitch, PITCH_MIN, PITCH_MAX);
    const aspectScale = camera.aspect < 1.0 ? 1 + (1.0 - camera.aspect) * 0.52 : 1.0;
    const desiredDist = this.targetDist * aspectScale;

    _scratchTarget.set(
      LOBBY_STAGE_CENTER.x + spec.tx,
      spec.ty,
      LOBBY_STAGE_CENTER.z + spec.tz,
    );

    if (!this.cameraSnapped) {
      this.curYaw = desiredYaw;
      this.curPitch = desiredPitch;
      this.curDist = desiredDist;
      this.curLook.copy(_scratchTarget);
      this.cameraSnapped = true;
    } else {
      const camLambda = 5.5;
      this.curYaw = THREE.MathUtils.damp(this.curYaw, desiredYaw, camLambda, dt);
      this.curPitch = THREE.MathUtils.damp(this.curPitch, desiredPitch, camLambda, dt);
      this.curDist = THREE.MathUtils.damp(this.curDist, desiredDist, camLambda, dt);
      this.curLook.x = THREE.MathUtils.damp(this.curLook.x, _scratchTarget.x, camLambda, dt);
      this.curLook.y = THREE.MathUtils.damp(this.curLook.y, _scratchTarget.y, camLambda, dt);
      this.curLook.z = THREE.MathUtils.damp(this.curLook.z, _scratchTarget.z, camLambda, dt);
    }

    const horizR = Math.cos(this.curPitch) * this.curDist;
    const camY = Math.max(0.55, this.curLook.y + Math.sin(this.curPitch) * this.curDist);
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
