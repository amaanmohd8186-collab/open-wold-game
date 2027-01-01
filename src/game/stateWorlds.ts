import * as THREE from 'three';
import {
  sampleWorldWind,
  stepNpcClothPivots,
  type WindSample,
} from './clothWindSystem';
const _biomeStateWind: WindSample = {
  wx: -2.2,
  wz: 0.6,
  speed: 2.3,
  gust: 0.25,
  coastalFactor: 0.2,
};
import { VEHICLE_SPECS } from './data';
import { CharacterRig, createNpcCharacter, createVehicleMesh } from './models';
import { ProceduralTextureSet } from './textures';
import {
  BiomeMissionHudState,
  IndiaStateInfo,
  InteractiveSpot,
  StateBiomeId,
  VehicleKind,
} from './types';
import { ColliderBox, WorldVehicle } from './world';
import {
  BIOME_PLAYABLE_HALF,
  BIOME_TERRAIN_SIZE,
  buildStateWorldExtras,
  createStateGroundTexture,
  type StateWorldExtrasRig,
} from './stateWorldExtras';
import { buildStateSignatureProps, type StateSignatureHandle } from './stateSignatureProps';
import { buildMultiCityStateWorld, type MultiCityCityZone, type MultiCityHandle } from './stateMultiCityPack';
import {
  buildStateVisualRealism,
  createRealisticStateWaterMaterial,
  createTerrainMicroNormalTexture,
  type StateVisualRealismHandle,
} from './stateVisualRealismPack';
export { BIOME_PLAYABLE_HALF };

export interface AirportAnchor {
  planeX: number;
  planeZ: number;
  heading: number; // Math.PI = nose pointing toward -Z, port door facing -X (terminal)
  checkInX: number;
  checkInZ: number;
  arrivalSpawnX: number;
  arrivalSpawnZ: number;
  arrivalHeading: number;
  isBiomeAirport: boolean;
}

export const MAIN_AIRPORT_ANCHOR: AirportAnchor = {
  planeX: -132,
  planeZ: 46,
  heading: Math.PI,
  checkInX: -147,
  checkInZ: 38,
  arrivalSpawnX: -140,
  arrivalSpawnZ: 49,
  arrivalHeading: -Math.PI / 2,
  isBiomeAirport: false,
};

export const BIOME_AIRPORT_ANCHOR: AirportAnchor = {
  planeX: -76,
  planeZ: 46,
  heading: Math.PI,
  checkInX: -91,
  checkInZ: 38,
  arrivalSpawnX: -84,
  arrivalSpawnZ: 49,
  arrivalHeading: Math.PI / 2,
  isBiomeAirport: true,
};

export interface RailwayAnchor {
  trackX: number;
  trackZ: number;
  heading: number;
  ticketX: number;
  ticketZ: number;
  arrivalSpawnX: number;
  arrivalSpawnZ: number;
  arrivalHeading: number;
  isBiomeStation: boolean;
}

export const MAIN_RAILWAY_ANCHOR: RailwayAnchor = {
  trackX: -132,
  trackZ: -74,
  heading: -Math.PI / 2,
  ticketX: -132,
  ticketZ: -60.8,
  arrivalSpawnX: -132,
  arrivalSpawnZ: -58,
  arrivalHeading: 0,
  isBiomeStation: false,
};

export const BIOME_RAILWAY_ANCHOR: RailwayAnchor = {
  trackX: -130,
  trackZ: 18,
  heading: 0,
  ticketX: -116.8,
  ticketZ: 18,
  arrivalSpawnX: -114,
  arrivalSpawnZ: 18,
  arrivalHeading: Math.PI / 2,
  isBiomeStation: true,
};

import {
  BIOME_LABELS,
  getStateInfo,
  getStateTravelMeta,
  STATE_TRAVEL_META,
  type StateTravelMeta,
} from './uiMeta';
export { BIOME_LABELS, getStateInfo, getStateTravelMeta, STATE_TRAVEL_META, type StateTravelMeta };

export interface BiomeAtmosphere {
  skyHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  fogHex: number;
  fogDensity: number;
  sunTintHex: number;
}

interface AnimatedBiomeNpc {
  rig: CharacterRig;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  speed: number;
  phase: number;
  heading: number;
  radius: number;
}

interface GondolaRig {
  cabin: THREE.Group;
  start: THREE.Vector3;
  end: THREE.Vector3;
  t: number; // 0..1
  dir: 1 | -1;
}

interface WeatherParticles {
  mesh: THREE.InstancedMesh;
  count: number;
  xs: Float32Array;
  ys: Float32Array;
  zs: Float32Array;
  vy: Float32Array;
  vx: Float32Array;
  phase: Float32Array;
  kind: 'snow' | 'dust' | 'rain';
}

interface MissionDef {
  title: string;
  rewardCash: number;
  timeLimit: number;
  points: Array<{ x: number; z: number }>;
}

export interface ActiveBiomeWorld {
  biome: Exclude<StateBiomeId, 'main'>;
  stateInfo: IndiaStateInfo;
  meta: StateTravelMeta;
  group: THREE.Group;
  anchor: AirportAnchor;
  atmosphere: BiomeAtmosphere;
  isCold: boolean;
  gripMultiplier: number;
  waterLevel: number;
  colliders: ColliderBox[];
  spots: InteractiveSpot[];
  vehicles: WorldVehicle[];
  npcs: AnimatedBiomeNpc[];
  gondola: GondolaRig | null;
  movingTram?: { group: THREE.Group; minZ: number; maxZ: number; speed: number; dir: number } | null;
  missionDef: MissionDef;
  getHeight: (x: number, z: number) => number;
  isWater: (x: number, z: number) => boolean;
  isDirtOrSand: (x: number, z: number) => boolean;
  stallMessage: string;
  radarDish: THREE.Object3D | null;
  beaconGroup: THREE.Object3D | null;
  bobbingBoats: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  prayerFlags: THREE.Object3D[];
  waterfallTex: THREE.CanvasTexture | null;
  seagulls: Array<{ group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; cx: number; cz: number; r: number; y: number; speed: number; phase: number }>;
  aartiFlames?: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  floatingDiyas?: {
    mesh: THREE.InstancedMesh;
    count: number;
    xs: Float32Array;
    zs: Float32Array;
    speeds: Float32Array;
    phases: Float32Array;
    baseY: number;
  } | null;
  weather: WeatherParticles | null;
  extras: StateWorldExtrasRig;
  signature?: StateSignatureHandle;
  multiCity?: MultiCityHandle;
  visualRealism?: StateVisualRealismHandle;
  ownedTextures: THREE.Texture[];
  ownedMaterials: Set<THREE.Material>;
  ownedGeometries: Set<THREE.BufferGeometry>;
}

// Reusable scratch objects (zero per-frame allocations)
const _dummy = new THREE.Object3D();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createSignTexture(
  topLine: string,
  bottomLine: string,
  bgHex: string,
  accentHex: string,
  textHex = '#f8fafc',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillRect(0, 118, 512, 10);
    ctx.fillStyle = textHex;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(topLine.slice(0, 34), 256, 48);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(bottomLine.slice(0, 44), 256, 90);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fefce8';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#78350f';
    ctx.stroke();
    ctx.strokeStyle = '#1e293b';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42);
      ctx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64, 30);
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(88, 52);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaterfallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(186,230,253,0.18)');
    grad.addColorStop(0.25, 'rgba(224,242,254,0.85)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.75, 'rgba(224,242,254,0.85)');
    grad.addColorStop(1, 'rgba(186,230,253,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    const rng = seededRand(9021);
    for (let i = 0; i < 46; i++) {
      const x = 14 + rng() * 100;
      const y = rng() * 256;
      const h = 28 + rng() * 68;
      ctx.fillStyle = rng() > 0.4 ? 'rgba(255,255,255,0.72)' : 'rgba(103,232,249,0.55)';
      ctx.fillRect(x, y, 2 + rng() * 5, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function airportFlattenMask(x: number, z: number): number {
  // Returns 1 inside the flat airport plateau or adjacent railway station plaza, 0 outside blended rim
  const dx = Math.max(0, Math.max(-120 - x, x - -52));
  const dz = Math.max(0, Math.max(-68 - z, z - 98));
  const apFlat = 1 - smoothstep(0, 22, Math.hypot(dx, dz));
  const rdx = Math.max(0, Math.max(-148 - x, x - -108));
  const rdz = Math.max(0, Math.max(-26 - z, z - 62));
  const railFlat = 1 - smoothstep(0, 14, Math.hypot(rdx, rdz));
  return Math.max(apFlat, railFlat);
}

function ellipseMask(x: number, z: number, cx: number, cz: number, rx: number, rz: number): number {
  const nx = (x - cx) / rx;
  const nz = (z - cz) / rz;
  return Math.hypot(nx, nz);
}

function createBiomeVehicle(
  id: string,
  kind: VehicleKind,
  x: number,
  y: number,
  z: number,
  heading: number,
  textures: ProceduralTextureSet,
  overrideColor?: number,
  reskin?: 'snowmobile' | 'shikara' | 'kettuvallam',
): WorldVehicle {
  const spec = { ...VEHICLE_SPECS[kind] };
  if (overrideColor !== undefined) spec.primaryColor = overrideColor;
  if (reskin === 'snowmobile') spec.name = 'Himalayan Snowmobile';
  if (reskin === 'shikara') spec.name = 'Dal Lake Shikara';
  if (reskin === 'kettuvallam') spec.name = 'Alleppey Houseboat';
  const rig = createVehicleMesh(spec, textures, false);

  if (reskin === 'snowmobile') {
    const skiMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.45 });
    const cowlMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35, metalness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15, transparent: true, opacity: 0.72 });
    for (const sx of [-0.58, 0.58]) {
      const ski = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.35), skiMat);
      ski.position.set(sx, 0.08, 0.95);
      rig.bodyTilt.add(ski);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.34), skiMat);
      tip.position.set(sx, 0.16, 1.66);
      tip.rotation.x = -0.48;
      rig.bodyTilt.add(tip);
    }
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 1.05), cowlMat);
    hood.position.set(0, 0.68, 0.75);
    hood.rotation.x = 0.22;
    rig.bodyTilt.add(hood);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.42, 0.06), glassMat);
    shield.position.set(0, 1.08, 0.48);
    shield.rotation.x = -0.45;
    rig.bodyTilt.add(shield);
  } else if (reskin === 'shikara' || reskin === 'kettuvallam') {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
    const isKettu = reskin === 'kettuvallam';
    const canopyMat = new THREE.MeshStandardMaterial({
      color: isKettu ? 0xb48a4e : 0xe11d48,
      roughness: isKettu ? 0.9 : 0.72,
      side: THREE.DoubleSide,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: isKettu ? 0x65a30d : 0xfacc15,
      roughness: 0.65,
    });
    for (const sx of [-0.82, 0.82]) {
      for (const sz of [-1.25, 1.1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.25, 6), poleMat);
        pole.position.set(sx, 1.12, sz);
        rig.bodyTilt.add(pole);
      }
    }
    const arch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 2.7, 14, 1, true, 0, Math.PI),
      canopyMat,
    );
    arch.rotation.z = Math.PI / 2;
    arch.rotation.y = Math.PI / 2;
    arch.position.set(0, 1.65, -0.08);
    arch.scale.set(1, isKettu ? 1.15 : 0.78, 1);
    rig.bodyTilt.add(arch);
    for (const sz of [-1.42, 1.26]) {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 0.1), trimMat);
      rim.position.set(0, 1.72, sz);
      rig.bodyTilt.add(rim);
    }
  }

  rig.group.position.set(x, y, z);
  rig.group.rotation.y = heading;

  return {
    id,
    spec,
    rig,
    x,
    y,
    z,
    heading,
    speed: 0,
    vy: 0,
    vx: 0,
    vz: 0,
    steerAngle: 0,
    wheelSpin: 0,
    rotorSpin: 0,
    isTraffic: false,
    isPatrol: false,
    modColorIndex: 0,
    turbo: false,
    neon: false,
    spoiler: false,
    truckArt: false,
    rimStyle: 'alloy',
    suspensionMode: 'stock',
    windowTint: 'clear',
    hornStyle: 'stock',
    hp: 120,
    maxHp: 120,
    fuel: 100,
    maxFuel: 100,
    suspY: 0,
    suspVy: 0,
    deformPitch: 0,
    flipRoll: 0,
    waterSinkProgress: 0,
    headlightBroken: false,
    wrecked: false,
    wreckTimer: 0,
    spawnX: x,
    spawnZ: z,
    spawnHeading: heading,
    baseColor: rig.paintMat.color.getHex(),
  };
}

function buildRegionalAirport(
  parent: THREE.Group,
  colliders: ColliderBox[],
  spots: InteractiveSpot[],
  ownedTextures: THREE.Texture[],
  stateInfo: IndiaStateInfo,
  meta: StateTravelMeta,
  biome: Exclude<StateBiomeId, 'main'>,
): { radarDish: THREE.Object3D } {
  const ap = new THREE.Group();
  parent.add(ap);

  // Concrete apron
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9, metalness: 0.04 });
  const apron = new THREE.Mesh(new THREE.BoxGeometry(58, 0.2, 68), apronMat);
  apron.position.set(-88, -0.08, 46);
  apron.receiveShadow = true;
  ap.add(apron);

  // Solid 3D Asphalt runway & link road slabs
  const runwayMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.05 });
  const runway = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 152), runwayMat);
  runway.position.set(-76, -0.02, 16);
  runway.receiveShadow = true;
  ap.add(runway);

  // Exit link road heading east into the biome
  const linkRoad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.14, 11), runwayMat);
  linkRoad.position.set(-48, -0.025, 44);
  linkRoad.receiveShadow = true;
  ap.add(linkRoad);

  // Raised 3D Runway centerline dashes & thresholds
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const dashGeo = new THREE.BoxGeometry(0.85, 0.04, 4.8);
  for (let rz = -48; rz <= 80; rz += 10) {
    const dash = new THREE.Mesh(dashGeo, whiteMat);
    dash.position.set(-76, 0.06, rz);
    ap.add(dash);
  }
  const barGeo = new THREE.BoxGeometry(1.5, 0.04, 5.2);
  for (const tz of [-54, 86]) {
    for (let tx = -84; tx <= -68; tx += 3.2) {
      const bar = new THREE.Mesh(barGeo, yellowMat);
      bar.position.set(tx, 0.06, tz);
      ap.add(bar);
    }
  }
  // Runway edge marker lamps
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.8,
  });
  const lampGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.44, 6);
  for (let lz = -52; lz <= 84; lz += 17) {
    for (const lx of [-87.4, -64.6]) {
      const m = new THREE.Mesh(lampGeo, lampMat);
      m.position.set(lx, 0.22, lz);
      ap.add(m);
    }
  }

  // Regional terminal palette & roof style
  const wallHex =
    biome === 'rajasthan'
      ? 0xe8a598
      : biome === 'ladakh'
        ? 0xf1f5f9
        : biome === 'kashmir'
          ? 0xe2d5c3
          : biome === 'kerala'
            ? 0xfef3c7
            : biome === 'northeast'
              ? 0xd6d3d1
              : biome === 'varanasi'
                ? 0xfef3e2
                : biome === 'mumbai'
                  ? 0xfde8d0
                  : biome === 'punjab'
                    ? 0xf8fafc
                    : biome === 'kolkata'
                      ? 0xfef3c7
                      : biome === 'hyderabad'
                        ? 0xfde68a
                        : 0xfef9c3;
  const roofHex =
    biome === 'kashmir'
      ? 0xe2e8f0
      : biome === 'ladakh'
        ? 0x7f1d1d
        : biome === 'rajasthan'
          ? 0xc2410c
          : biome === 'varanasi' || biome === 'mumbai'
            ? 0x991b1b
            : biome === 'punjab'
              ? 0xd97706
              : biome === 'kolkata'
                ? 0x0f766e
                : biome === 'hyderabad'
                  ? 0xb45309
                  : biome === 'goa' || biome === 'kerala'
                    ? 0xb45309
                    : 0x166534;

  const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.68, metalness: 0.08 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.65,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 });

  // Main terminal body (x = -109..-95, z = 30..58)
  const termBody = new THREE.Mesh(new THREE.BoxGeometry(14, 6.8, 28), wallMat);
  termBody.position.set(-102, 3.4, 44);
  termBody.castShadow = true;
  termBody.receiveShadow = true;
  ap.add(termBody);

  // Glass concourse facade on tarmac-facing east side (x = -94.9)
  const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 22), glassMat);
  glassWall.position.set(-94.95, 2.7, 44);
  ap.add(glassWall);
  for (let mz = 34; mz <= 54; mz += 4) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, 0.26), frameMat);
    mullion.position.set(-94.85, 2.7, mz);
    ap.add(mullion);
  }
  // Cantilevered boarding canopy overhang
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 28), frameMat);
  canopy.position.set(-92.8, 5.8, 44);
  canopy.castShadow = true;
  ap.add(canopy);
  for (const pz of [32, 40, 48, 56]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.6, 8), frameMat);
    pillar.position.set(-90.6, 2.8, pz);
    ap.add(pillar);
  }

  // Regional roof accent
  if (biome === 'kashmir' || biome === 'northeast' || biome === 'goa' || biome === 'kerala') {
    const pitch = new THREE.Mesh(new THREE.ConeGeometry(13.5, 4.2, 4), roofMat);
    pitch.rotation.y = Math.PI / 4;
    pitch.scale.set(0.85, 1, 1.55);
    pitch.position.set(-102, 8.9, 44);
    pitch.castShadow = true;
    ap.add(pitch);
  } else if (biome === 'ladakh') {
    const band = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.1, 28.6), roofMat);
    band.position.set(-102, 7.2, 44);
    ap.add(band);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.8 });
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.16, 8, 16), goldMat);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(-94.6, 8.6, 44);
    ap.add(wheel);
  } else {
    // Rajasthan chhatri domes
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.8, 28.5), roofMat);
    parapet.position.set(-102, 7.2, 44);
    ap.add(parapet);
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    for (const dz of [34, 44, 54]) {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      dome.position.set(-97, 8.5, dz);
      ap.add(dome);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 1.1, 8), roofMat);
      base.position.set(-97, 7.9, dz);
      ap.add(base);
    }
  }

  // Dynamic Airport Fascia Sign
  const signTex = createSignTexture(
    `${meta.iata} · ${meta.airportName.toUpperCase()}`,
    `GATE 1 · ${meta.cityLabel.toUpperCase()} · AIR BHARAT`,
    '#0f172a',
    stateInfo.accentColor,
  );
  ownedTextures.push(signTex);
  const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.65 });
  const signCase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.5, 21.4), signFrameMat);
  signCase.position.set(-90.06, 6.9, 44);
  ap.add(signCase);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(21, 3.2, 0.14),
    [signFrameMat, signFrameMat, signFrameMat, signFrameMat, new THREE.MeshBasicMaterial({ map: signTex }), signFrameMat],
  );
  signMesh.rotation.y = Math.PI / 2;
  signMesh.position.set(-89.84, 6.9, 44);
  ap.add(signMesh);

  // ATC Control Tower at (-104, 14)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.7, 13.5, 10), wallMat);
  shaft.position.set(-104, 6.75, 14);
  shaft.castShadow = true;
  ap.add(shaft);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 2.6, 2.8, 10), glassMat);
  cab.position.set(-104, 14.8, 14);
  ap.add(cab);
  const cabRoof = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.9, 0.7, 10), roofMat);
  cabRoof.position.set(-104, 16.5, 14);
  ap.add(cabRoof);
  const radarDish = new THREE.Group();
  radarDish.position.set(-104, 17.6, 14);
  const radarBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 0.25), whiteMat);
  radarDish.add(radarBar);
  ap.add(radarDish);

  // Windsock at (-61, -6)
  const sockPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 6), frameMat);
  sockPole.position.set(-61, 2.6, -6);
  ap.add(sockPole);
  const sock = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.9, 8, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.75, side: THREE.DoubleSide }),
  );
  sock.rotation.z = -Math.PI / 2 + 0.2;
  sock.position.set(-60, 4.9, -6);
  ap.add(sock);

  // Welcome Arch framing exit toward scenic world at x = -56, z = 44
  const archTex = createSignTexture(
    `WELCOME TO ${meta.cityLabel.toUpperCase()}`,
    `${stateInfo.landmark} · ${meta.tempC}°C ${meta.weatherLabel}`,
    '#0f172a',
    stateInfo.accentColor,
  );
  ownedTextures.push(archTex);
  for (const az of [37.5, 50.5]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.4, 1.1), roofMat);
    col.position.set(-56, 3.7, az);
    col.castShadow = true;
    ap.add(col);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 14.5), frameMat);
  archBeam.position.set(-56, 7.6, 44);
  ap.add(archBeam);
  const archFaceMat = new THREE.MeshBasicMaterial({ map: archTex });
  for (const side of [-1, 1]) {
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 2.1, 0.12),
      [frameMat, frameMat, frameMat, frameMat, archFaceMat, archFaceMat],
    );
    face.rotation.y = side * (Math.PI / 2);
    face.position.set(-56 + side * 0.68, 7.6, 44);
    ap.add(face);
  }

  colliders.push(
    { minX: -109.5, maxX: -94.6, minZ: 29.8, maxZ: 58.2, label: `${meta.iata} Terminal` },
    { minX: -107.2, maxX: -100.8, minZ: 10.8, maxZ: 17.2, label: 'ATC Tower' },
    { minX: -56.68, maxX: -55.32, minZ: 36.82, maxZ: 38.18, label: 'Welcome Arch Pillar' },
    { minX: -56.68, maxX: -55.32, minZ: 49.82, maxZ: 51.18, label: 'Welcome Arch Pillar' },
    { minX: -61.3, maxX: -60.7, minZ: -6.3, maxZ: -5.7, label: 'Windsock Pole' },
  );

  spots.push({
    id: 'biome_airport_checkin',
    kind: 'biome_airport',
    name: `${meta.iata} · ${meta.airportName}`,
    actionLabel: 'Check-In / Book Next Flight',
    x: BIOME_AIRPORT_ANCHOR.checkInX,
    z: BIOME_AIRPORT_ANCHOR.checkInZ,
    cost: 0,
    rewardRespect: 10,
    staminaBoost: 0,
  });

  spots.push({
    id: 'biome_railway_ticket',
    kind: 'biome_railway',
    name: `${meta.cityLabel} Railway Jn`,
    actionLabel: 'Board / Book Vande Bharat Train',
    x: BIOME_RAILWAY_ANCHOR.ticketX,
    z: BIOME_RAILWAY_ANCHOR.ticketZ,
    cost: 0,
    rewardRespect: 10,
    staminaBoost: 0,
  });

  return { radarDish };
}

function addLocalStall(
  parent: THREE.Group,
  ownedTextures: THREE.Texture[],
  spots: InteractiveSpot[],
  x: number,
  y: number,
  z: number,
  title: string,
  subtitle: string,
  awningHex: number,
  accentHex: string,
  actionLabel: string,
  colliders?: ColliderBox[],
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const trimWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.82 });
  const awningMat = new THREE.MeshStandardMaterial({ color: awningHex, roughness: 0.68 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.35 });
  const tawaMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.45 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.4 });

  // Stone base apron + front wood counter with corner beams & stainless counter top
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.85), trimWoodMat);
  plinth.position.set(0, 0.07, 0);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 1.38), woodMat);
  counter.position.set(0, 0.66, 0);
  counter.castShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.09, 1.48), steelMat);
  counterTop.position.set(0, 1.22, 0);
  const backShelf = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.12, 0.45), trimWoodMat);
  backShelf.position.set(0, 1.85, -0.52);
  g.add(plinth, counter, counterTop, backShelf);

  // Brass chai kettle / samovar, steaming pot, spice jars & glowing tawa
  const samovar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.56, 10), brassMat);
  samovar.position.set(-1.05, 1.54, 0.08);
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), steelMat);
  kettle.position.set(0.15, 1.46, 0.12);
  const tawa = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.08, 12), tawaMat);
  tawa.position.set(0.95, 1.3, 0.1);
  const coalGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 10), emberMat);
  coalGlow.position.set(0.95, 1.25, 0.1);
  for (let j = -2; j <= 2; j++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 8), j % 2 === 0 ? brassMat : steelMat);
    jar.position.set(j * 0.48, 2.04, -0.5);
    g.add(jar);
  }
  g.add(samovar, kettle, tawa, coalGlow);

  for (const sx of [-1.55, 1.55]) {
    for (const sz of [-0.55, 0.55]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 2.7, 7), trimWoodMat);
      p.position.set(sx, 1.38, sz);
      g.add(p);
    }
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.22, 2.35), awningMat);
  roof.position.set(0, 2.78, 0.08);
  roof.rotation.x = 0.16;
  roof.castShadow = true;
  const valence = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.24, 0.12), trimWoodMat);
  valence.position.set(0, 2.52, 1.22);
  g.add(roof, valence);

  const tex = createSignTexture(title, subtitle, '#1c1917', accentHex);
  ownedTextures.push(tex);
  const signCase = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.94, 0.18), trimWoodMat);
  signCase.position.set(0, 3.3, 0.8);
  const stallFaceMat = new THREE.MeshBasicMaterial({ map: tex });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.16, 0.74, 0.1),
    [woodMat, woodMat, woodMat, woodMat, stallFaceMat, woodMat],
  );
  sign.position.set(0, 3.3, 0.92);
  g.add(signCase, sign);
  parent.add(g);
  colliders?.push({ minX: x - 1.8, maxX: x + 1.8, minZ: z - 0.82, maxZ: z + 0.82, label: title });

  spots.push({
    id: 'biome_local_stall',
    kind: 'biome_stall',
    name: title,
    actionLabel,
    x,
    z: z + 2.1,
    cost: 0,
    rewardRespect: 25,
    staminaBoost: 100,
  });
}

function addMissionPodium(
  parent: THREE.Group,
  spots: InteractiveSpot[],
  x: number,
  y: number,
  z: number,
  missionDef: MissionDef,
  colorHex: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, y + 0.08, z);
  const ringGeo = new THREE.TorusGeometry(1.82, 0.24, 8, 28);
  ringGeo.rotateX(Math.PI / 2);
  const ring = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 }),
  );
  g.add(ring);
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.65, 5.5, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
  );
  beacon.position.y = 2.75;
  g.add(beacon);
  parent.add(g);

  spots.push({
    id: 'biome_mission_start',
    kind: 'biome_mission',
    name: missionDef.title,
    actionLabel: `Start Challenge ($${missionDef.rewardCash.toLocaleString()})`,
    x,
    z,
    cost: 0,
    rewardRespect: 80,
    staminaBoost: 0,
  });
}

function createWeatherParticles(
  parent: THREE.Group,
  kind: 'snow' | 'dust' | 'rain',
  count: number,
  colorHex: number,
): WeatherParticles {
  const geo =
    kind === 'rain'
      ? new THREE.BoxGeometry(0.035, 1.35, 0.035)
      : kind === 'snow'
        ? new THREE.OctahedronGeometry(0.14, 0)
        : new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: kind === 'snow' ? 0.88 : kind === 'rain' ? 0.42 : 0.45,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const zs = new Float32Array(count);
  const vy = new Float32Array(count);
  const vx = new Float32Array(count);
  const phase = new Float32Array(count);
  const rng = seededRand(kind === 'snow' ? 101 : kind === 'rain' ? 202 : 303);
  for (let i = 0; i < count; i++) {
    xs[i] = (rng() - 0.5) * 120;
    ys[i] = rng() * 44;
    zs[i] = (rng() - 0.5) * 120;
    vy[i] = kind === 'rain' ? -(26 + rng() * 10) : kind === 'snow' ? -(2.2 + rng() * 1.8) : -(0.6 + rng() * 0.8);
    vx[i] = kind === 'dust' ? 5.5 + rng() * 4.5 : kind === 'snow' ? (rng() - 0.5) * 1.6 : 2.2;
    phase[i] = rng() * Math.PI * 2;
  }
  parent.add(mesh);
  return { mesh, count, xs, ys, zs, vy, vx, phase, kind };
}

function addAlignedCable(
  parent: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
): void {
  const dist = a.distanceTo(b);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dist, 6), mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  _vDir.copy(b).sub(a).normalize();
  _quat.setFromUnitVectors(_up, _vDir);
  mesh.quaternion.copy(_quat);
  parent.add(mesh);
}

function spawnBiomeNpcs(
  parent: THREE.Group,
  textures: ProceduralTextureSet,
  getHeight: (x: number, z: number) => number,
  spots: Array<{ x: number; z: number; r: number }>,
  shirts: number[],
  pants: number[],
  hasKurta: boolean,
): AnimatedBiomeNpc[] {
  const skins = [0xd4a07a, 0xc68a62, 0xb6764f, 0xdfb08e, 0xc1835b];
  const out: AnimatedBiomeNpc[] = [];
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    const rig = createNpcCharacter(
      shirts[i % shirts.length],
      pants[i % pants.length],
      skins[i % skins.length],
      hasKurta,
      textures,
    );
    const y = getHeight(s.x, s.z);
    rig.group.position.set(s.x, y, s.z);
    parent.add(rig.group);
    out.push({
      rig,
      x: s.x,
      z: s.z,
      homeX: s.x,
      homeZ: s.z,
      targetX: s.x + s.r * 0.6,
      targetZ: s.z - s.r * 0.4,
      speed: 1.45 + (i % 3) * 0.35,
      phase: i * 1.15,
      heading: 0,
      radius: s.r,
    });
  }
  return out;
}

function buildBiomeWorld(
  biome: Exclude<StateBiomeId, 'main'>,
  stateInfo: IndiaStateInfo,
  meta: StateTravelMeta,
  textures: ProceduralTextureSet,
): ActiveBiomeWorld {
  const group = new THREE.Group();
  const colliders: ColliderBox[] = [];
  const spots: InteractiveSpot[] = [];
  const vehicles: WorldVehicle[] = [];
  const ownedTextures: THREE.Texture[] = [];
  const bobbingBoats: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  const prayerFlags: THREE.Object3D[] = [];
  const seagulls: ActiveBiomeWorld['seagulls'] = [];
  const aartiFlames: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  let floatingDiyas: ActiveBiomeWorld['floatingDiyas'] = null;
  let waterfallTex: THREE.CanvasTexture | null = null;
  let beaconGroup: THREE.Object3D | null = null;
  let gondola: GondolaRig | null = null;
  let movingTram: ActiveBiomeWorld['movingTram'] = null;
  let weather: WeatherParticles | null = null;

  const waterLevel = -0.35;

  // Define each biome's height, water, bridge, and vertex coloring
  let rawHeight: (x: number, z: number) => number;
  let bridgeHeight: (x: number, z: number) => number = () => -999;
  let colorAt: (x: number, z: number, y: number, out: THREE.Color) => void;
  let isDirtOrSandFn: (x: number, z: number) => boolean = () => false;
  let atmosphere: BiomeAtmosphere;
  let isCold = false;
  let gripMultiplier = 1.0;
  let missionDef: MissionDef;
  let stallMessage = 'Refreshed! Health & Stamina restored.';

  if (biome === 'kashmir') {
    isCold = true;
    gripMultiplier = 0.62;
    atmosphere = {
      skyHex: 0xcbe5ff,
      hemiSkyHex: 0xe0f2fe,
      hemiGroundHex: 0x94a3b8,
      fogHex: 0xd8ecff,
      fogDensity: 0.0025,
      sunTintHex: 0xfff8eb,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      // Outer Himalayan mountain ring
      const rim = smoothstep(235, 395, r);
      const peakNoise =
        Math.sin(x * 0.045 + 0.6) * Math.cos(z * 0.041) * 0.5 +
        Math.sin((x + z) * 0.075) * 0.3 +
        Math.cos((x - z) * 0.03) * 0.2;
      let h = rim * (44 + peakNoise * 28);
      // Gulmarg gondola hill in NE
      const hillD = ellipseMask(x, z, 96, -120, 44, 38);
      h += (1 - smoothstep(0.15, 1.15, hillD)) * 28;
      // Gentle valley snow rolls
      h += (Math.sin(x * 0.032) * Math.cos(z * 0.028) * 1.3 + 0.7) * (1 - rim);
      // Flatten boulevard & Ghanta Ghar square
      const sqDx = Math.max(0, Math.max(-54 - x, x - -14));
      const sqDz = Math.max(0, Math.max(8 - z, z - 56));
      const sqFlat = 1 - smoothstep(0, 12, Math.hypot(sqDx, sqDz));
      h = lerp(h, 0.35, sqFlat * 0.9);
      // Dal Lake basin
      const lakeD = ellipseMask(x, z, 42, 14, 54, 46);
      if (lakeD < 1.12) {
        const carve = 1 - smoothstep(0.76, 1.12, lakeD);
        h = lerp(h, -4.0, carve);
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Wooden jetty pier into Dal Lake: x = -18..4, z = 23..29
      if (x >= -18 && x <= 4 && z >= 23 && z <= 29) return 0.45;
      return -999;
    };
    colorAt = (_x, _z, y, out) => {
      if (y < -0.5) out.setHex(0x3b6e75);
      else if (y < 0.05) out.setHex(0xcbd5e1);
      else if (y > 16 && y < 34) out.setHex(0x64748b).lerp(_tmpCol.setHex(0xf1f5f9), (y - 16) / 18);
      else out.setHex(0xeef6ff);
    };
    isDirtOrSandFn = (_x, _z) => true; // snowy traction dust
    missionDef = {
      title: 'Dal Lake Shikara Express',
      rewardCash: 4500,
      timeLimit: 95,
      points: [
        { x: -18, z: 26 },
        { x: 18, z: 22 },
        { x: 52, z: -6 },
        { x: 64, z: 36 },
        { x: 12, z: -48 },
      ],
    };
    stallMessage = 'Hot Kashmiri Kahwa & Saffron served! Full Health & Warmth!';
  } else if (biome === 'ladakh') {
    isCold = true;
    gripMultiplier = 0.78;
    atmosphere = {
      skyHex: 0x60a5fa,
      hemiSkyHex: 0xbae6fd,
      hemiGroundHex: 0xb48a5a,
      fogHex: 0xbfe3ff,
      fogDensity: 0.0018,
      sunTintHex: 0xfffbeb,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(235, 395, r);
      const ridge =
        Math.abs(Math.sin(x * 0.038 + z * 0.02)) * 22 +
        Math.cos(z * 0.055 - x * 0.03) * 12;
      let h = rim * (38 + ridge);
      // Monastery bluff at (-10, -28)
      const monD = ellipseMask(x, z, -10, -34, 24, 20);
      h += (1 - smoothstep(0.3, 1.15, monD)) * 9.5;
      // High plateau undulations
      h += (Math.sin(x * 0.025 + 1.1) * Math.sin(z * 0.028) * 1.8 + 0.8) * (1 - rim);
      // Flatten plaza around (-28, 36)
      const pFlat = 1 - smoothstep(14, 30, Math.hypot(x + 28, z - 36));
      h = lerp(h, 0.3, pFlat);
      // Khardung La scenic climbable pass ridge at (-18, -156)
      const klD = ellipseMask(x, z, -18, -156, 58, 42);
      h += (1 - smoothstep(0.28, 1.15, klD)) * 12.5;
      // Pangong Tso lake
      const lakeD = ellipseMask(x, z, 52, 22, 62, 34);
      if (lakeD < 1.1) {
        h = lerp(h, -4.2, 1 - smoothstep(0.75, 1.1, lakeD));
      }
      return lerp(h, 0, flat);
    };
    colorAt = (x, z, y, out) => {
      if (y < -0.5) out.setHex(0x1d4ed8);
      else if (y < 0.25) out.setHex(0xd6c3a5);
      else if (y > 42) out.setHex(0xf1f5f9);
      else {
        const band = Math.sin(y * 0.35 + x * 0.02 + z * 0.02) * 0.5 + 0.5;
        out.setHex(0xb47b48).lerp(_tmpCol.setHex(0x8d5b3a), band);
      }
    };
    isDirtOrSandFn = () => true;
    missionDef = {
      title: 'Khardung La Pass Run',
      rewardCash: 5000,
      timeLimit: 90,
      points: [
        { x: -26, z: 20 },
        { x: 14, z: -16 },
        { x: 56, z: -24 },
        { x: 102, z: 18 },
        { x: 42, z: 68 },
      ],
    };
    stallMessage = 'Steaming Tibetan Butter Tea! Full Health & Stamina!';
  } else if (biome === 'rajasthan') {
    gripMultiplier = 0.76;
    atmosphere = {
      skyHex: 0xfde2a6,
      hemiSkyHex: 0xfef3c7,
      hemiGroundHex: 0xd99b52,
      fogHex: 0xf7d8a3,
      fogDensity: 0.0028,
      sunTintHex: 0xffedd5,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(245, 405, r);
      // Sculptural wind-swept dunes
      const dune =
        Math.sin(x * 0.045 + Math.sin(z * 0.03) * 1.4) * 3.8 +
        Math.cos(z * 0.052 - x * 0.02) * 2.4 +
        3.2;
      let h = dune + rim * 20;
      // Hill Fort bluff at (78, -68)
      const fortD = ellipseMask(x, z, 78, -68, 30, 26);
      h += (1 - smoothstep(0.42, 1.1, fortD)) * 13;
      // Flatten Pink City Hawa Mahal courtyard
      const cDx = Math.max(0, Math.max(-52 - x, x - 6));
      const cDz = Math.max(0, Math.max(-24 - z, z - 52));
      const cFlat = 1 - smoothstep(0, 14, Math.hypot(cDx, cDz));
      h = lerp(h, 0.25, cFlat);
      // Desert Oasis
      const oD = ellipseMask(x, z, 54, 28, 28, 22);
      if (oD < 1.15) {
        h = lerp(h, -3.2, 1 - smoothstep(0.68, 1.15, oD));
      }
      return lerp(h, 0, flat);
    };
    colorAt = (x, z, y, out) => {
      const oD = ellipseMask(x, z, 54, 28, 32, 26);
      if (y < -0.45) out.setHex(0x0f766e);
      else if (oD < 1.05 && y < 1.8) out.setHex(0x4d7c0f);
      else if (stateInfo.id === 'gujarat' && z > 60 && y < 4.5) out.setHex(0xf1f5f9); // Rann of Kutch white salt touch!
      else {
        const t = clamp(y / 14, 0, 1);
        out.setHex(0xe4a756).lerp(_tmpCol.setHex(0xf6cf86), t);
      }
    };
    isDirtOrSandFn = () => true;
    missionDef = {
      title: 'Thar Desert Dune Rally',
      rewardCash: 4500,
      timeLimit: 90,
      points: [
        { x: -12, z: 16 },
        { x: 24, z: 32 },
        { x: 64, z: -22 },
        { x: 96, z: 42 },
        { x: 18, z: 88 },
      ],
    };
    stallMessage = 'Royal Dal Baati Churma & Masala Chhaas! Full Health!';
  } else if (biome === 'goa') {
    gripMultiplier = 0.86;
    atmosphere = {
      skyHex: 0x7dd3fc,
      hemiSkyHex: 0xe0f2fe,
      hemiGroundHex: 0xfde68a,
      fogHex: 0xc2ecff,
      fogDensity: 0.0017,
      sunTintHex: 0xfffbeb,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      // Curved crescent coastline near x = 24 + sin(z * 0.022) * 14
      const shoreX = 24 + Math.sin(z * 0.022) * 14;
      const distSea = x - shoreX;
      let h: number;
      if (distSea > 0) {
        h = -smoothstep(0, 26, distSea) * 4.4;
      } else {
        h = smoothstep(0, 32, -distSea) * 2.4;
      }
      // Aguada lighthouse headland (28, -58)
      const headD = ellipseMask(x, z, 28, -60, 28, 26);
      h = Math.max(h, (1 - smoothstep(0.32, 1.15, headD)) * 12.5 - 1.2);
      // Coral sandbar islet (108, 42)
      const islD = ellipseMask(x, z, 112, 42, 24, 20);
      h = Math.max(h, (1 - smoothstep(0.25, 1.05, islD)) * 3.8 - 1.5);
      // Green back hills west/north outside airport
      const westHill = smoothstep(225, 370, -x) * 20 + smoothstep(225, 370, -z) * 16;
      if (x < 60) h += westHill * 0.55;
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Wooden beach pier x = 18..48, z = 27.5..32.5
      if (x >= 18 && x <= 48 && z >= 27.5 && z <= 32.5) return 0.5;
      return -999;
    };
    colorAt = (x, z, y, out) => {
      const shoreX = 24 + Math.sin(z * 0.022) * 14;
      if (y < -1.8) out.setHex(0x0369a1);
      else if (y < -0.3) out.setHex(0x22d3ee);
      else if (x > shoreX - 24 && y < 3.5) out.setHex(0xfef3c7);
      else out.setHex(0x4d7c0f).lerp(_tmpCol.setHex(0x65a30d), clamp(y / 12, 0, 1));
    };
    isDirtOrSandFn = (x, z) => x > Math.sin(z * 0.022) * 14 - 4;
    missionDef = {
      title: 'Island Buoy Water Sprint',
      rewardCash: 4500,
      timeLimit: 90,
      points: [
        { x: 56, z: 26 },
        { x: 84, z: -14 },
        { x: 108, z: 16 },
        { x: 86, z: 72 },
        { x: 46, z: 58 },
      ],
    };
    stallMessage = 'Chilled Kokum Cooler & Beach Shack Platter! Full Health!';
  } else if (biome === 'kerala') {
    gripMultiplier = 0.84;
    atmosphere = {
      skyHex: 0x99f6e4,
      hemiSkyHex: 0xccfbf1,
      hemiGroundHex: 0x166534,
      fogHex: 0xc2ece4,
      fogDensity: 0.0026,
      sunTintHex: 0xfefce8,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(245, 405, r);
      let h = 0.85 + Math.sin(x * 0.03) * Math.cos(z * 0.03) * 0.35 + rim * 28;
      // Main winding north-south canal centered near x = 18 + sin(z * 0.028) * 14
      const canalX = 18 + Math.sin(z * 0.028) * 14;
      const dCanal = Math.abs(x - canalX);
      if (dCanal < 20) {
        h = lerp(h, -3.4, 1 - smoothstep(10, 20, dCanal));
      }
      // East-west crossing lagoon near z = 14 + cos(x * 0.03) * 10
      const lagZ = 14 + Math.cos(x * 0.03) * 10;
      const dLag = Math.abs(z - lagZ);
      if (x > -24 && dLag < 19) {
        h = lerp(h, -3.4, 1 - smoothstep(9, 19, dLag));
      }
      // Wide Alleppey lagoon pool at (58, 18)
      const poolD = ellipseMask(x, z, 58, 18, 42, 34);
      if (poolD < 1.1) {
        h = lerp(h, -3.6, 1 - smoothstep(0.7, 1.1, poolD));
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Curved wooden footbridge across main canal at z = 41..47, x = 8..46
      if (z >= 41 && z <= 47 && x >= 10 && x <= 44) {
        const t = (x - 10) / 34;
        return 0.65 + Math.sin(t * Math.PI) * 2.4;
      }
      return -999;
    };
    colorAt = (x, z, y, out) => {
      if (y < -0.45) out.setHex(0x115e59);
      else if (y < 0.25) out.setHex(0x854d0e);
      else if (x < -12 && z < 8 && y < 2) out.setHex(0x84cc16); // bright paddy green
      else out.setHex(0x15803d).lerp(_tmpCol.setHex(0x166534), clamp(y / 18, 0, 1));
    };
    isDirtOrSandFn = () => false;
    missionDef = {
      title: 'Alleppey Lagoon Cruise',
      rewardCash: 4500,
      timeLimit: 95,
      points: [
        { x: 26, z: 32 },
        { x: 52, z: 10 },
        { x: 78, z: 28 },
        { x: 34, z: -28 },
        { x: 6, z: -56 },
      ],
    };
    stallMessage = 'Authentic Banana-Leaf Sadya & Filter Coffee! Full Health!';
  } else if (biome === 'varanasi') {
    gripMultiplier = 0.96;
    atmosphere = {
      skyHex: 0x3b2449,
      hemiSkyHex: 0xfdba74,
      hemiGroundHex: 0x451a03,
      fogHex: 0x56314c,
      fogDensity: 0.0023,
      sunTintHex: 0xffd08a,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(255, 405, r);
      let h = 0.25 + rim * 12;
      // Sacred Ganga River covering eastern half (x > 24) with gentle curve
      const bankX = 24 + Math.sin(z * 0.025) * 3.5;
      if (x > bankX - 2) {
        const carve = smoothstep(bankX - 2, bankX + 10, x);
        h = lerp(h, -3.8, carve);
      }
      // Subtle courtyard rise under Taj Mahal (-16, -42)
      const tajDx = Math.max(0, Math.abs(x + 16) - 18);
      const tajDz = Math.max(0, Math.abs(z + 42) - 18);
      const tajFlat = 1 - smoothstep(0, 8, Math.hypot(tajDx, tajDz));
      h = lerp(h, 0.35, tajFlat);
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Sandstone ghat steps terrace descending to Ganga
      if (x >= 12 && x <= 23.5 && z >= -46 && z <= 60) {
        if (x < 17) return 0.95;
        if (x < 19.8) return 0.55;
        if (x < 22) return 0.2;
        return -0.05;
      }
      // Wooden boat jetty into Ganga
      if (x >= 22 && x <= 31 && z >= 18 && z <= 23) return 0.18;
      return -999;
    };
    colorAt = (x, z, y, out) => {
      if (y < -0.45) out.setHex(0x1e3a5f);
      else if (x >= -34 && x <= 2 && z >= -26 && z <= 16) out.setHex(0x15803d); // Charbagh Mughal garden lawn
      else if (x >= 8 && x <= 26 && z >= -48 && z <= 62) out.setHex(0xd6a675); // Warm sandstone ghats
      else if (x >= -62 && x <= 14 && Math.abs(z - 40) < 6) out.setHex(0x475569); // Heritage road
      else if (Math.abs(x + 16) < 6 && z >= 16 && z <= 44) out.setHex(0xb45309); // Red sandstone entry plaza
      else out.setHex(0xc8a97e);
    };
    isDirtOrSandFn = (x, _z) => x > 18 && x < 26;
    missionDef = {
      title: 'Kashi & Taj Heritage Circuit',
      rewardCash: 5500,
      timeLimit: 105,
      points: [
        { x: -16, z: 26 },
        { x: -16, z: -20 },
        { x: 15, z: -12 },
        { x: 18, z: 20 },
        { x: 46, z: 12 },
      ],
    };
    stallMessage = 'Sweet Agra Petha & Banarasi Kulhad Lassi! Full Health!';
  } else if (biome === 'mumbai') {
    gripMultiplier = 0.96;
    atmosphere = {
      skyHex: 0xfb923c,
      hemiSkyHex: 0xfde68a,
      hemiGroundHex: 0x1e293b,
      fogHex: 0xfdba74,
      fogDensity: 0.002,
      sunTintHex: 0xffedd5,
    };
    const mumbaiShoreX = (z: number) => 28 + Math.sin(z * 0.018) * 14;
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const sx = mumbaiShoreX(z);
      const distSea = x - sx;
      let h = 0.35;
      if (distSea > 0) {
        h = lerp(0.35, -4.4, smoothstep(0, 14, distSea));
      } else if (x < -215) {
        h += smoothstep(215, 375, -x) * 18;
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Bandra-Worli Sea Link cable-stayed deck across Arabian Sea (x = 24..122, z = -42..-30)
      if (x >= 24 && x <= 122 && z >= -42 && z <= -30) {
        const t = (x - 24) / 98;
        return 0.45 + Math.sin(t * Math.PI) * 9.5;
      }
      // Gateway of India stone promenade deck
      if (x >= 8 && x <= 34 && z >= -2 && z <= 22) return 0.42;
      return -999;
    };
    colorAt = (x, z, y, out) => {
      const sx = mumbaiShoreX(z);
      if (y < -0.5) out.setHex(0x0c4a6e);
      else if (x >= sx - 4 && x <= sx + 1.5) out.setHex(0xe2e8f0); // Marine Drive stone promenade
      else if (x >= sx - 16 && x < sx - 4) out.setHex(0x334155); // Marine Drive boulevard asphalt
      else if (x >= -60 && x <= 26 && Math.abs(z - 42) < 6) out.setHex(0x334155); // Airport connector road
      else if (x >= -6 && x <= sx - 16 && z >= -10 && z <= 32) out.setHex(0xd6cfc2); // Gateway plaza
      else if (y > 4) out.setHex(0x15803d); // Malabar Hill greenery
      else out.setHex(0x475569);
    };
    isDirtOrSandFn = () => false;
    missionDef = {
      title: 'Marine Drive & Sea Link Sprint',
      rewardCash: 6000,
      timeLimit: 95,
      points: [
        { x: 16, z: 62 },
        { x: 18, z: 18 },
        { x: 18, z: -26 },
        { x: 72, z: -36 },
        { x: 112, z: -36 },
      ],
    };
    stallMessage = 'Hot Mumbai Vada Pav & Cutting Chai! Full Health!';
  } else if (biome === 'punjab') {
    gripMultiplier = 0.94;
    atmosphere = {
      skyHex: 0x38bdf8,
      hemiSkyHex: 0xfef9c3,
      hemiGroundHex: 0x854d0e,
      fogHex: 0xdbeafe,
      fogDensity: 0.0017,
      sunTintHex: 0xfffbeb,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(260, 410, r);
      let h = 0.28 + rim * 10;
      // Sacred Amrit Sarovar rectangular pool centered at (22, -6)
      const sdx = Math.max(0, Math.abs(x - 22) - 32);
      const sdz = Math.max(0, Math.abs(z + 6) - 30);
      const sd = Math.hypot(sdx, sdz);
      if (sd < 4.5) {
        h = lerp(h, -2.8, 1 - smoothstep(0.5, 4.5, sd));
      }
      // Central Golden Temple island plinth (22, -6)
      if (Math.abs(x - 22) < 9.5 && Math.abs(z + 6) < 9.5) {
        h = 0.35;
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Guru's Bridge marble causeway from west parikrama to Golden Temple
      if (x >= -14 && x <= 16 && z >= -9.2 && z <= -2.8) return 0.52;
      // White marble parikrama walkway rim around sarovar
      const inOuter = Math.abs(x - 22) <= 44 && Math.abs(z + 6) <= 42;
      const inPool = Math.abs(x - 22) < 33 && Math.abs(z + 6) < 31;
      if (inOuter && !inPool) return 0.4;
      if (Math.abs(x - 22) <= 9.5 && Math.abs(z + 6) <= 9.5) return 0.52;
      return -999;
    };
    colorAt = (x, z, y, out) => {
      const inOuter = Math.abs(x - 22) <= 45 && Math.abs(z + 6) <= 43;
      const inPool = Math.abs(x - 22) < 33 && Math.abs(z + 6) < 31;
      if (y < -0.45) out.setHex(0x0369a1);
      else if (inOuter && !inPool) out.setHex(0xf8fafc); // Gleaming white marble parikrama
      else if (Math.abs(x - 22) <= 9.5 && Math.abs(z + 6) <= 9.5) out.setHex(0xfefce8);
      else if (x >= -64 && x <= -20 && Math.abs(z - 42) < 5.5) out.setHex(0x475569); // Grand Trunk link road
      else if (Math.abs(x + 28) < 5 && z >= -10 && z <= 46) out.setHex(0x64748b);
      else out.setHex(0xeab308).lerp(_tmpCol.setHex(0x65a30d), 0.32 + Math.sin(x * 0.08 + z * 0.08) * 0.14); // Golden sarson & green wheat
    };
    isDirtOrSandFn = (x, z) => Math.abs(x - 22) > 46 || Math.abs(z + 6) > 44;
    missionDef = {
      title: 'Golden Sarson & Pind Rally',
      rewardCash: 5500,
      timeLimit: 95,
      points: [
        { x: -32, z: 22 },
        { x: -30, z: -48 },
        { x: 46, z: -58 },
        { x: 78, z: 12 },
        { x: 18, z: 72 },
      ],
    };
    stallMessage = 'Amritsari Kulcha, Makki di Roti & Sweet Lassi! Full Health!';
  } else if (biome === 'kolkata') {
    gripMultiplier = 0.96;
    atmosphere = {
      skyHex: 0x60a5fa,
      hemiSkyHex: 0xfef3c7,
      hemiGroundHex: 0x3f6212,
      fogHex: 0xfde68a,
      fogDensity: 0.0019,
      sunTintHex: 0xffedd5,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(260, 410, r);
      let h = 0.26 + rim * 9;
      // Hooghly River channel running N-S around x = 52
      const riverDist = Math.abs(x - (52 + Math.sin(z * 0.02) * 8));
      if (riverDist < 20) {
        h = lerp(h, -3.2, 1 - smoothstep(11, 20, riverDist));
      }
      // Victoria Memorial reflecting pool centered at (-6, -24)
      if (Math.abs(x + 6) < 12 && Math.abs(z + 24) < 5.5) {
        h = -1.2;
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Drivable Howrah Bridge steel deck spanning Hooghly River at z = -8..8, x = 22..84
      if (x >= 22 && x <= 84 && z >= -7.5 && z <= 7.5) {
        const rampL = smoothstep(22, 34, x);
        const rampR = 1 - smoothstep(72, 84, x);
        return 0.4 + Math.min(rampL, rampR) * 4.4;
      }
      return -999;
    };
    colorAt = (x, z, y, out) => {
      if (y < -0.45) out.setHex(0x0e7490);
      else if (Math.abs(x + 28) < 5.5 && z >= -72 && z <= 76) out.setHex(0x334155); // Park Street & Tram Avenue
      else if (x >= -64 && x <= 28 && Math.abs(z) < 6) out.setHex(0x475569); // Howrah approach road
      else if (x >= -64 && x <= -22 && Math.abs(z - 42) < 5.5) out.setHex(0x475569);
      else if (Math.abs(x + 6) < 28 && Math.abs(z + 36) < 28) out.setHex(0x16a34a); // Victoria Maidan lawns
      else out.setHex(0x65a30d).lerp(_tmpCol.setHex(0x4d7c0f), 0.35);
    };
    isDirtOrSandFn = (x, z) => Math.abs(x + 28) > 10 && Math.abs(z) > 10 && Math.abs(x + 6) > 26;
    missionDef = {
      title: 'Howrah Bridge & Tram Dash',
      rewardCash: 6000,
      timeLimit: 95,
      points: [
        { x: -28, z: 24 },
        { x: -28, z: -34 },
        { x: 18, z: 0 },
        { x: 52, z: 0 },
        { x: 92, z: 12 },
      ],
    };
    stallMessage = 'Kolkata Kathi Roll, Phuchka & Warm Rosogolla! Full Health!';
  } else if (biome === 'hyderabad') {
    gripMultiplier = 0.96;
    atmosphere = {
      skyHex: 0x38bdf8,
      hemiSkyHex: 0xfde68a,
      hemiGroundHex: 0x78350f,
      fogHex: 0xfef3c7,
      fogDensity: 0.0016,
      sunTintHex: 0xfef08a,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      // Keep roads, Charminar plaza & city center cleanly level, while outer Deccan plateau rolls into granite hills
      const roadClear =
        Math.min(
          Math.abs(x + 6),
          Math.abs(z + 10),
          z > 28 && z < 56 ? Math.abs(z - 42) : 999,
        );
      const roadFlatMask = smoothstep(8.5, 19.0, roadClear);
      const outerMask = smoothstep(74, 128, r) * roadFlatMask;
      const rim = smoothstep(205, 365, r);
      const undulation =
        Math.sin(x * 0.032 + z * 0.018) * Math.cos(z * 0.028 - x * 0.015) * 3.1 +
        Math.sin(x * 0.082 - z * 0.068) * 1.15;
      let h = 0.28 + Math.max(0, undulation + 1.1) * outerMask + rim * 22;
      // Hussain Sagar Lake centered at (58, -10)
      const ld = Math.hypot((x - 58) / 30, (z + 10) / 36);
      if (ld < 1.15) {
        h = lerp(h, -3.0, 1 - smoothstep(0.75, 1.15, ld));
      }
      // Gibraltar Rock central island for Buddha statue (58, -10)
      if (Math.hypot(x - 58, z + 10) < 7.5) {
        h = 0.8;
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Necklace Road causeway jetty toward Hussain Sagar Buddha island
      if (x >= 26 && x <= 56 && Math.abs(z + 10) < 3.4) return 0.55;
      return -999;
    };
    colorAt = (x, z, y, out) => {
      if (y < -0.45) out.setHex(0x0284c7);
      else if (Math.abs(x + 6) < 6 && z >= -70 && z <= 70) out.setHex(0x475569); // Charminar N-S avenue
      else if (Math.abs(z + 10) < 6 && x >= -62 && x <= 34) out.setHex(0x475569); // Laad Bazaar E-W road
      else if (Math.hypot(x + 6, z + 10) < 18) out.setHex(0xd6d3d1); // Charminar stone plaza
      else if (x >= -64 && x <= -12 && Math.abs(z - 42) < 5.5) out.setHex(0x475569);
      else {
        const patch = 0.5 + 0.5 * Math.sin(x * 0.045 + z * 0.038) * Math.cos(z * 0.052 - x * 0.029);
        const trail = 0.5 + 0.5 * Math.sin(x * 0.095 - z * 0.088);
        if (y > 4.2) {
          out.setHex(0x78716c).lerp(_tmpCol.setHex(0x65a30d), 0.35); // Deccan granite slopes
        } else if (trail > 0.78) {
          out.setHex(0xa16227).lerp(_tmpCol.setHex(0xca8a04), 0.45); // Warm Deccan laterite earth
        } else {
          out.setHex(0xb49030).lerp(_tmpCol.setHex(0x3f7d32), 0.38 + patch * 0.48); // Savanna gold <-> monsoon scrub green
        }
      }
    };
    isDirtOrSandFn = (x, z) => Math.abs(x + 6) > 10 && Math.abs(z + 10) > 10;
    missionDef = {
      title: 'Charminar & Deccan Heritage Run',
      rewardCash: 6200,
      timeLimit: 95,
      points: [
        { x: -6, z: 24 },
        { x: -6, z: -10 },
        { x: -6, z: -52 },
        { x: 24, z: -10 },
        { x: 52, z: -10 },
      ],
    };
    stallMessage = 'Hyderabadi Dum Biryani & Osmania Irani Chai! Full Health!';
  } else {
    // northeast
    gripMultiplier = 0.80;
    atmosphere = {
      skyHex: 0xbfe3e8,
      hemiSkyHex: 0xdbeafe,
      hemiGroundHex: 0x14532d,
      fogHex: 0xc5e3e5,
      fogDensity: 0.0031,
      sunTintHex: 0xf0fdf4,
    };
    rawHeight = (x, z) => {
      const flat = airportFlattenMask(x, z);
      const r = Math.hypot(x, z);
      const rim = smoothstep(240, 400, r);
      let h = 0.9 + Math.sin(x * 0.032) * Math.cos(z * 0.036) * 1.1 + rim * 46;
      // Sheer waterfall cliff wall in NE (centered at 32, -78)
      const cliffD = ellipseMask(x, z, 32, -82, 58, 44);
      const cliff = 1 - smoothstep(0.68, 0.98, cliffD);
      h = Math.max(h, cliff * 38);
      // Southern stepped tea garden hill at (16, 84)
      const teaD = ellipseMask(x, z, 16, 86, 48, 34);
      if (teaD < 1.1) {
        const rawT = (1 - smoothstep(0.15, 1.1, teaD)) * 12;
        h += Math.floor(rawT / 2.2) * 2.2 + (rawT % 2.2) * 0.25;
      }
      // Turquoise plunge pool at (32, -16) & winding gorge going SE
      const poolD = ellipseMask(x, z, 32, -16, 26, 20);
      if (poolD < 1.12) {
        h = lerp(h, -3.8, 1 - smoothstep(0.7, 1.12, poolD));
      }
      const gorgeX = 32 + Math.max(0, z + 10) * 0.65;
      const dGorge = Math.abs(x - gorgeX);
      if (z > -16 && z < 88 && dGorge < 14) {
        h = lerp(h, -3.5, 1 - smoothstep(6, 14, dGorge));
      }
      return lerp(h, 0, flat);
    };
    bridgeHeight = (x, z) => {
      // Living Root Bridge arching over gorge around z = 22..26, x = 36..68
      if (z >= 20.5 && z <= 27.5 && x >= 38 && x <= 68) {
        const t = (x - 38) / 30;
        return 0.7 + Math.sin(t * Math.PI) * 2.6;
      }
      return -999;
    };
    colorAt = (x, z, y, out) => {
      const teaD = ellipseMask(x, z, 16, 86, 48, 34);
      if (y < -0.45) out.setHex(0x0891b2);
      else if (y > 14 && z < -28 && x > -25 && x < 92) out.setHex(0x334155); // wet basalt cliff
      else if (teaD < 1.0 && y > 1.2) out.setHex(0x65a30d); // vibrant Assam tea terraces
      else out.setHex(0x166534).lerp(_tmpCol.setHex(0x15803d), clamp(y / 22, 0, 1));
    };
    isDirtOrSandFn = () => false;
    missionDef = {
      title: 'Cloud Valley Summit Drive',
      rewardCash: 5000,
      timeLimit: 95,
      points: [
        { x: -24, z: 18 },
        { x: 10, z: -4 },
        { x: 52, z: 24 },
        { x: 18, z: 66 },
        { x: -16, z: 92 },
      ],
    };
    stallMessage = 'Fresh Assam Masala Chai & Steaming Momos! Full Health!';
  }

  let extrasDeckFn: ((x: number, z: number) => number | null) | null = null;

  const getHeight = (x: number, z: number): number => {
    const bh = bridgeHeight(x, z);
    const rh = rawHeight(x, z);
    let h = bh > -100 ? Math.max(bh, rh) : rh;
    if (extrasDeckFn) {
      const dh = extrasDeckFn(x, z);
      if (dh !== null && dh > h) h = dh;
    }
    return h;
  };

  const isWater = (x: number, z: number): boolean => {
    if (bridgeHeight(x, z) > waterLevel) return false;
    if (extrasDeckFn) {
      const dh = extrasDeckFn(x, z);
      if (dh !== null && dh > waterLevel) return false;
    }
    return rawHeight(x, z) < waterLevel - 0.08;
  };

  // Build sculpted vertex-colored + textured terrain mesh (880x880m, playable +-310m)
  const size = BIOME_TERRAIN_SIZE;
  const segs = 160;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = rawHeight(x, z);
    posAttr.setY(i, y);
    colorAt(x, z, y, col);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  const groundTex = createStateGroundTexture(biome, ownedTextures);
  const groundNormalTex = createTerrainMicroNormalTexture(biome, ownedTextures);
  const terrainMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    normalMap: groundNormalTex,
    normalScale: new THREE.Vector2(0.55, 0.55),
    vertexColors: true,
    roughness: biome === 'kashmir' ? 0.74 : 0.88,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Animated 3D GLSL rippling water body with sun specular glints & Fresnel sky reflection
  const { material: waterMat, uniforms: waterUniforms } = createRealisticStateWaterMaterial(biome);
  const waterMesh = new THREE.Mesh(new THREE.BoxGeometry(BIOME_TERRAIN_SIZE, 2.2, BIOME_TERRAIN_SIZE), waterMat);
  waterMesh.position.y = waterLevel - 1.1;
  group.add(waterMesh);

  // Standardized Regional Airport
  const { radarDish } = buildRegionalAirport(group, colliders, spots, ownedTextures, stateInfo, meta, biome);

  const rng = seededRand(
    biome.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 77),
  );

  // Biome-specific hero landmarks, flora, vehicles, NPCs, weather
  let npcs: AnimatedBiomeNpc[] = [];

  if (biome === 'mumbai') {
    const mumbaiShoreX = (z: number) => 28 + Math.sin(z * 0.018) * 14;
    const basaltMat = new THREE.MeshStandardMaterial({ color: 0xd6a662, roughness: 0.72, metalness: 0.05 });
    const basaltDark = new THREE.MeshStandardMaterial({ color: 0xa6783a, roughness: 0.78 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3e2, roughness: 0.74 });
    const crimsonDomeMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.14 });
    const winGlowMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xfde68a,
      emissiveIntensity: 0.62,
      roughness: 0.2,
    });
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.62 });

    // 1. Gateway of India monument arch at (20, 10) facing Arabian Sea (+X)
    const gw = new THREE.Group();
    gw.position.set(20, 0.4, 10);
    const pierGeo = new THREE.BoxGeometry(7.2, 13.5, 4.4);
    for (const sz of [-6.4, 6.4]) {
      const pier = new THREE.Mesh(pierGeo, basaltMat);
      pier.position.set(0, 6.75, sz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      gw.add(pier);
      // Flanking side wings
      const wing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 10.2, 3.4), basaltDark);
      wing.position.set(0, 5.1, sz + (sz < 0 ? -3.6 : 3.6));
      wing.castShadow = true;
      gw.add(wing);
      for (const sx of [-2.4, 2.4]) {
        const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 17.2, 8), basaltDark);
        turret.position.set(sx, 8.6, sz + (sz < 0 ? -1.8 : 1.8));
        gw.add(turret);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1.12, 10, 8), basaltMat);
        cap.position.set(sx, 17.6, sz + (sz < 0 ? -1.8 : 1.8));
        gw.add(cap);
      }
      colliders.push(
        sz < 0
          ? { minX: 16.2, maxX: 23.8, minZ: 10 + sz - 5.2, maxZ: 10 + sz + 2.2, label: 'Gateway of India Pier' }
          : { minX: 16.2, maxX: 23.8, minZ: 10 + sz - 2.2, maxZ: 10 + sz + 5.2, label: 'Gateway of India Pier' },
      );
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.2, 18.8), basaltMat);
    lintel.position.set(0, 15.6, 0);
    lintel.castShadow = true;
    gw.add(lintel);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.1, 20.6), basaltDark);
    parapet.position.set(0, 18.6, 0);
    gw.add(parapet);
    const mainDome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), basaltMat);
    mainDome.scale.set(1, 0.85, 1);
    mainDome.position.set(0, 20.4, 0);
    gw.add(mainDome);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.6, 8), basaltDark);
    finial.position.set(0, 25.0, 0);
    gw.add(finial);
    const gwSignTex = createSignTexture('GATEWAY OF INDIA', 'MUMBAI · MAHARASHTRA', '#451a03', '#facc15');
    ownedTextures.push(gwSignTex);
    const gwCase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.82, 9.16), basaltDark);
    gwCase.position.set(-3.98, 15.6, 0);
    const gwFaceMat = new THREE.MeshBasicMaterial({ map: gwSignTex });
    const gwSign = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 1.5, 0.12),
      [basaltDark, basaltDark, basaltDark, basaltDark, gwFaceMat, basaltDark],
    );
    gwSign.position.set(-4.15, 15.6, 0);
    gwSign.rotation.y = -Math.PI / 2;
    gw.add(gwCase, gwSign);
    group.add(gw);

    // 2. Taj Mahal Palace Hotel overlooking Gateway at (-20, 10)
    const taj = new THREE.Group();
    taj.position.set(-20, 0.35, 10);
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(14, 15.5, 34), creamMat);
    tBody.position.y = 7.75;
    tBody.castShadow = true;
    taj.add(tBody);
    const tRoof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.2, 34.8), crimsonDomeMat);
    tRoof.position.y = 16.0;
    taj.add(tRoof);
    const tDome = new THREE.Mesh(new THREE.SphereGeometry(5.2, 16, 12), crimsonDomeMat);
    tDome.scale.set(1, 1.15, 1);
    tDome.position.set(0, 19.6, 0);
    taj.add(tDome);
    const tSpire = new THREE.Mesh(new THREE.ConeGeometry(0.38, 3.2, 8), creamMat);
    tSpire.position.set(0, 26.8, 0);
    taj.add(tSpire);
    for (const tz of [-14.5, 14.5]) {
      const sd = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), crimsonDomeMat);
      sd.position.set(5.4, 17.8, tz);
      taj.add(sd);
    }
    for (let wy = 3.2; wy <= 13.5; wy += 3.2) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 29), winGlowMat);
      strip.position.set(7.08, wy, 0);
      taj.add(strip);
    }
    group.add(taj);
    colliders.push({ minX: -27.2, maxX: -12.8, minZ: -7.2, maxZ: 27.2, label: 'Taj Mahal Palace' });

    // 3. Marine Drive Queen's Necklace amber curved streetlamps & seawall tetrapods
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65 });
    const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const lampCount = 28;
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 5.4, 6), lampPoleMat, lampCount);
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 8, 8), lampBulbMat, lampCount);
    const tetraMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
    const tetras = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1.15, 0), tetraMat, 56);
    for (let i = 0; i < lampCount; i++) {
      const lz = -86 + (i / (lampCount - 1)) * 176;
      const lx = mumbaiShoreX(lz) - 1.2;
      _dummy.position.set(lx, 3.0, lz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      poles.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(lx, 5.85, lz);
      _dummy.updateMatrix();
      bulbs.setMatrixAt(i, _dummy.matrix);
      for (let t = 0; t < 2; t++) {
        _dummy.position.set(lx + 2.8 + t * 1.4, -0.05 + (t === 0 ? 0.35 : 0.1), lz + (t === 0 ? -1.2 : 1.5));
        _dummy.rotation.set(i * 0.7, t * 1.4, i * 0.4);
        _dummy.updateMatrix();
        tetras.setMatrixAt(i * 2 + t, _dummy.matrix);
      }
    }
    group.add(poles, bulbs, tetras);

    // 4. Bandra-Worli Sea Link twin-pylon cable-stayed bridge (x = 24..122, z = -36)
    const segCount = 16;
    const segLen = 98 / segCount;
    for (let i = 0; i < segCount; i++) {
      const t0 = i / segCount;
      const t1 = (i + 1) / segCount;
      const tm = (t0 + t1) * 0.5;
      const y0 = 0.45 + Math.sin(t0 * Math.PI) * 9.5;
      const y1 = 0.45 + Math.sin(t1 * Math.PI) * 9.5;
      const ym = (y0 + y1) * 0.5;
      const xm = 24 + tm * 98;
      const span = Math.hypot(segLen, y1 - y0);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(span + 0.25, 0.85, 11.8), roadMat);
      deck.position.set(xm, ym - 0.4, -36);
      deck.rotation.z = Math.atan2(y1 - y0, segLen);
      deck.receiveShadow = true;
      group.add(deck);
      for (const rz of [-41.6, -30.4]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(span + 0.2, 0.7, 0.35), concreteMat);
        rail.position.set(xm, ym + 0.35, rz);
        rail.rotation.z = deck.rotation.z;
        group.add(rail);
      }
    }
    const cableMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    for (const px of [56, 90]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(2.1, 38, 1.8), concreteMat);
        leg.position.set(px, 18.5, -36 + sz * 3.8);
        leg.rotation.x = sz * 0.14;
        leg.castShadow = true;
        group.add(leg);
      }
      const crown = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 4.6), concreteMat);
      crown.position.set(px, 37.5, -36);
      group.add(crown);
      // Fan of stay cables down to bridge deck
      for (let c = -5; c <= 5; c++) {
        if (c === 0) continue;
        const ax = px + c * 5.2;
        if (ax < 28 || ax > 118) continue;
        const at = (ax - 24) / 98;
        const ay = 0.5 + Math.sin(at * Math.PI) * 9.5;
        for (const az of [-41.2, -30.8]) {
          _vA.set(px, 36.2, -36);
          _vB.set(ax, ay, az);
          _vDir.subVectors(_vB, _vA);
          const len = _vDir.length();
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 4), cableMat);
          cable.position.copy(_vA).addScaledVector(_vDir, 0.5);
          _quat.setFromUnitVectors(_up, _vDir.divideScalar(len));
          cable.quaternion.copy(_quat);
          group.add(cable);
        }
      }
    }

    // 5. Art Deco Marine Drive skyline towers
    const decoColors = [0xfef3c7, 0xfecdd3, 0xd1fae5, 0xfde68a, 0xe0f2fe, 0xfed7aa];
    const towerSpots: Array<[number, number, number, number, number]> = [
      [-18, -66, 13, 28, 12],
      [-4, -64, 12, 22, 11],
      [-26, -42, 14, 34, 14],
      [-14, 58, 13, 26, 13],
      [2, 62, 11, 20, 12],
      [-28, 72, 14, 31, 13],
      [-12, 82, 12, 24, 12],
    ];
    for (let i = 0; i < towerSpots.length; i++) {
      const [bx, bz, bw, bh, bd] = towerSpots[i];
      const bMat = new THREE.MeshStandardMaterial({ color: decoColors[i % decoColors.length], roughness: 0.7 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bMat);
      b.position.set(bx, bh * 0.5 + 0.3, bz);
      b.castShadow = true;
      group.add(b);
      for (let wy = 4; wy < bh - 2; wy += 4.2) {
        const ws = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, bd * 0.78), winGlowMat);
        ws.position.set(bx + bw * 0.5 + 0.05, wy, bz);
        group.add(ws);
      }
      colliders.push({ minX: bx - bw * 0.5, maxX: bx + bw * 0.5, minZ: bz - bd * 0.5, maxZ: bz + bd * 0.5, maxY: bh, label: 'Art Deco Tower' });
    }

    // Palm promenade & coastal gulls
    addInstancedPalms(group, 46, rawHeight, isWater, rng, (x, z) => x < mumbaiShoreX(z) - 17 && x > -46 && Math.abs(z - 10) > 22 && Math.abs(z - 42) > 9, colliders);
    const gullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const gullTipMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const gullBeakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
    const makeGullWingGeo = (side: 1 | -1): THREE.ExtrudeGeometry => {
      const ws = new THREE.Shape();
      ws.moveTo(0, 0.14);
      ws.lineTo(side * 0.56, 0.08);
      ws.lineTo(side * 0.92, -0.08);
      ws.lineTo(side * 0.48, -0.15);
      ws.lineTo(0, -0.12);
      ws.closePath();
      const geo = new THREE.ExtrudeGeometry(ws, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1 });
      geo.rotateX(-Math.PI / 2);
      return geo;
    };
    const gullWingGeoL = makeGullWingGeo(-1);
    const gullWingGeoR = makeGullWingGeo(1);
    for (let gi = 0; gi < 6; gi++) {
      const gg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), gullMat);
      body.scale.set(0.85, 0.72, 2.35);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.2, 6), gullBeakMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.01, 0.4);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 4), gullTipMat);
      tail.rotation.x = -Math.PI / 2;
      tail.scale.set(1.2, 1, 0.25);
      tail.position.set(0, 0.02, -0.36);
      const wingL = new THREE.Mesh(gullWingGeoL, gullMat);
      wingL.position.set(-0.08, 0.04, 0);
      const wingR = new THREE.Mesh(gullWingGeoR, gullMat);
      wingR.position.set(0.08, 0.04, 0);
      gg.add(body, beak, tail, wingL, wingR);
      group.add(gg);
      seagulls.push({ group: gg, wingL, wingR, cx: 54 + (gi % 3) * 14, cz: -12 + gi * 16, r: 14 + (gi % 2) * 8, y: 16 + (gi % 3) * 4, speed: 0.45 + gi * 0.06, phase: gi * 1.1 });
    }
    addLocalStall(group, ownedTextures, spots, 4, 0.38, 28, 'MUMBAI VADA PAV', 'Cutting Chai & Marine Snacks', 0xdc2626, '#facc15', 'Eat Vada Pav & Chai', colliders);
    addMissionPodium(group, spots, -38, 0.35, 34, missionDef, 0xf97316);

    vehicles.push(
      createBiomeVehicle('mum_best_bus', 'double_decker', -56, 0.05, 44, Math.PI / 2, textures, 0xdc2626),
      createBiomeVehicle('mum_taxi', 'kaali_peeli', -46, 0.05, 50, Math.PI / 2, textures),
      createBiomeVehicle('mum_auto', 'rickshaw', -38, 0.05, 56, Math.PI / 2, textures),
      createBiomeVehicle('mum_bike', 'superbike', -48, 0.05, 36, Math.PI / 2, textures, 0x0ea5e9),
      createBiomeVehicle('mum_boat', 'boat', 48, waterLevel + 0.15, 18, Math.PI / 2, textures, 0xf8fafc),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: 10, z: 12, r: 6 },
        { x: 12, z: -4, r: 6 },
        { x: 14, z: 24, r: 5 },
        { x: 24, z: -18, r: 5 },
        { x: 22, z: 46, r: 6 },
        { x: -6, z: 10, r: 5 },
      ],
      [0xf97316, 0x0ea5e9, 0xec4899, 0xfacc15, 0x22c55e, 0xf8fafc],
      [0x1e293b, 0x334155],
      false,
    );
  } else if (biome === 'punjab') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.08 });
    const marbleTrim = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.82,
    });
    const archGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.72,
      roughness: 0.2,
    });
    const saffronMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5, side: THREE.DoubleSide });

    // 1. Harmandir Sahib (Golden Temple) centered on Amrit Sarovar island (22, -6)
    const gt = new THREE.Group();
    gt.position.set(22, 0.5, -6);
    const island = new THREE.Mesh(new THREE.BoxGeometry(19, 1.2, 19), marbleMat);
    island.position.y = -0.58;
    island.receiveShadow = true;
    gt.add(island);
    const baseHall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.2, 11.6), marbleMat);
    baseHall.position.y = 2.1;
    baseHall.castShadow = true;
    gt.add(baseHall);
    const goldMid = new THREE.Mesh(new THREE.BoxGeometry(11.2, 4.6, 11.2), goldMat);
    goldMid.position.y = 6.5;
    goldMid.castShadow = true;
    gt.add(goldMid);
    const goldTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.0, 6.8), goldMat);
    goldTop.position.y = 10.3;
    goldTop.castShadow = true;
    gt.add(goldTop);
    // Iconic inverted-lotus golden main dome + kalash spire
    const mainDome = new THREE.Mesh(new THREE.SphereGeometry(3.6, 18, 14), goldMat);
    mainDome.scale.set(1, 1.08, 1);
    mainDome.position.y = 13.4;
    mainDome.castShadow = true;
    gt.add(mainDome);
    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.48, 3.2, 10), goldMat);
    kalash.position.y = 18.6;
    gt.add(kalash);
    // 4 corner golden chhatri kiosks
    for (const sx of [-4.6, 4.6]) {
      for (const sz of [-4.6, 4.6]) {
        const kiosk = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 1.6, 8), goldMat);
        kiosk.position.set(sx, 9.6, sz);
        const kd = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), goldMat);
        kd.position.set(sx, 11.0, sz);
        gt.add(kiosk, kd);
      }
    }
    // Warm glowing arched doorway panels on all 4 facades
    const faceDirs: Array<[number, number, number]> = [
      [0, 5.84, 0],
      [0, -5.84, Math.PI],
      [5.84, 0, Math.PI / 2],
      [-5.84, 0, -Math.PI / 2],
    ];
    for (const [fx, fz, ry] of faceDirs) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 0.22), archGlowMat);
      door.position.set(fx, 1.8, fz);
      door.rotation.y = ry;
      gt.add(door);
    }
    group.add(gt);
    colliders.push({ minX: 16.0, maxX: 28.0, minZ: -12.0, maxZ: 0.0, label: 'Harmandir Sahib' });

    // 2. Guru's Bridge marble causeway (x = -14..16, z = -6) & Darshani Deorhi arch at (-16, -6)
    const causeway = new THREE.Mesh(new THREE.BoxGeometry(30, 0.75, 6.2), marbleMat);
    causeway.position.set(1, 0.14, -6);
    causeway.receiveShadow = true;
    group.add(causeway);
    for (const rz of [-8.85, -3.15]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(30, 0.72, 0.28), goldMat);
      rail.position.set(1, 0.88, rz);
      group.add(rail);
      for (let lx = -11; lx <= 13; lx += 6) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), goldMat);
        post.position.set(lx, 1.9, rz);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        orb.position.set(lx, 3.1, rz);
        group.add(post, orb);
      }
    }
    // Darshani Deorhi entrance archway (walkable center)
    for (const sz of [-10.2, -1.8]) {
      const dp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.6, 3.4), marbleMat);
      dp.position.set(-16, 4.6, sz);
      dp.castShadow = true;
      group.add(dp);
      colliders.push({ minX: -18.2, maxX: -13.8, minZ: sz - 1.8, maxZ: sz + 1.8, label: 'Darshani Deorhi' });
    }
    const dArch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 12.6), marbleMat);
    dArch.position.set(-16, 9.8, -6);
    group.add(dArch);
    const dDome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 10), goldMat);
    dDome.position.set(-16, 12.6, -6);
    group.add(dDome);

    // 3. Parikrama marble perimeter walkways, twin Ramgarhia minarets & fluttering Nishan Sahib flags
    const rimBlocks: Array<[number, number, number, number]> = [
      [22, -46, 88, 3.4],
      [22, 34, 88, 3.4],
      [64, -6, 3.4, 82],
    ];
    for (const [rx, rz, rw, rd] of rimBlocks) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(rw, 5.4, rd), marbleTrim);
      wall.position.set(rx, 3.0, rz);
      wall.castShadow = true;
      group.add(wall);
      colliders.push({ minX: rx - rw * 0.5, maxX: rx + rw * 0.5, minZ: rz - rd * 0.5, maxZ: rz + rd * 0.5, label: 'Parikrama Colonnade' });
    }
    for (const mz of [-22, 10]) {
      const min = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 22, 10), marbleMat);
      min.position.set(60, 11.2, mz);
      const md = new THREE.Mesh(new THREE.SphereGeometry(1.9, 10, 8), goldMat);
      md.position.set(60, 23.0, mz);
      group.add(min, md);
    }
    for (const fz of [-13.5, 1.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 19, 8), saffronMat);
      pole.position.set(-19, 9.8, fz);
      group.add(pole);
      const flag = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.6, 3), saffronMat);
      flag.rotation.z = -Math.PI / 2;
      flag.position.set(-17.2, 17.6, fz);
      group.add(flag);
      prayerFlags.push(flag);
    }

    // 4. Vast golden Sarson (mustard) blossom fields
    const stalkGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.85, 5);
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
    const bloomGeo = new THREE.DodecahedronGeometry(0.68, 0);
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.14, roughness: 0.65 });
    const maxSarson = 380;
    const stalks = new THREE.InstancedMesh(stalkGeo, stalkMat, maxSarson);
    const blooms = new THREE.InstancedMesh(bloomGeo, bloomMat, maxSarson);
    let sCnt = 0;
    for (let k = 0; k < 1400 && sCnt < maxSarson; k++) {
      const sx = (rng() - 0.5) * 260;
      const sz = (rng() - 0.5) * 260;
      if (airportFlattenMask(sx, sz) > 0.05) continue;
      if (Math.abs(sx - 22) < 50 && Math.abs(sz + 6) < 48) continue; // keep sarovar & parikrama clear
      if (sx > -66 && sx < -16 && Math.abs(sz - 42) < 12) continue; // keep road clear
      if (Math.abs(sx + 28) < 10 && sz > -14 && sz < 50) continue;
      if (sx > -42 && sx < 24 && sz > 62 && sz < 94) continue; // keep pind village houses clear
      const sy = rawHeight(sx, sz);
      if (sy < 0.05 || sy > 6) continue;
      const sc = 0.75 + rng() * 0.95;
      _dummy.position.set(sx, sy + 0.42 * sc, sz);
      _dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      _dummy.scale.set(sc * 1.4, sc, sc * 1.4);
      _dummy.updateMatrix();
      stalks.setMatrixAt(sCnt, _dummy.matrix);
      _dummy.position.set(sx, sy + 0.98 * sc, sz);
      _dummy.scale.set(sc * 1.65, sc * 0.68, sc * 1.65);
      _dummy.updateMatrix();
      blooms.setMatrixAt(sCnt, _dummy.matrix);
      sCnt++;
    }
    stalks.count = blooms.count = sCnt;
    group.add(stalks, blooms);

    // 5. Detailed 3D Punjabi Pind Houses (plinth, veranda, pillars, charpai, windows, chajjas & rooftop water tank)
    const pindColors = [0xfef08a, 0x99f6e4, 0xfed7aa, 0xfbcfe8, 0xbbf7d0];
    const houses: Array<[number, number]> = [
      [-28, 72],
      [-14, 76],
      [2, 74],
      [14, 80],
    ];
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.72 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
    const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });
    const winGlassMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 });
    const ropeCotMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });

    for (let i = 0; i < houses.length; i++) {
      const [hx, hz] = houses[i];
      const hg = new THREE.Group();
      hg.position.set(hx, 0, hz);

      const hMat = new THREE.MeshStandardMaterial({ color: pindColors[i % pindColors.length], roughness: 0.78 });
      // Stepped brick plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.55, 7.2), plinthMat);
      plinth.position.set(0, 0.28, 0.35);
      plinth.receiveShadow = true;
      hg.add(plinth);

      // Main house mass
      const house = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.1, 5.4), hMat);
      house.position.set(0, 2.55, -0.35);
      house.castShadow = true;
      house.receiveShadow = true;
      hg.add(house);

      // Covered front verandah roof + 4 pillars
      const verandahRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 1.9), trimMat);
      verandahRoof.position.set(0, 3.05, 3.05);
      verandahRoof.castShadow = true;
      hg.add(verandahRoof);
      for (const px of [-3.3, -1.1, 1.1, 3.3]) {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 2.55, 10), pillarMat);
        pil.position.set(px, 1.78, 3.72);
        pil.castShadow = true;
        hg.add(pil);
      }

      // Carved wooden double door + arch lintel
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.45, 0.18), winFrameMat);
      doorFrame.position.set(0, 1.76, 2.34);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.25, 0.16), woodDoorMat);
      door.position.set(0, 1.72, 2.38);
      const doorStep = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.65), pillarMat);
      doorStep.position.set(0, 0.56, 2.7);
      hg.add(doorFrame, door, doorStep);

      // Recessed glowing windows with chajja sunshades (front, sides & rear)
      const winPositions: Array<[number, number, number, number]> = [
        [-2.25, 2.15, 2.36, 0],
        [2.25, 2.15, 2.36, 0],
        [-2.25, 2.15, -3.06, Math.PI],
        [2.25, 2.15, -3.06, Math.PI],
        [3.62, 2.15, -0.35, Math.PI / 2],
        [-3.62, 2.15, -0.35, -Math.PI / 2],
      ];
      for (const [wx, wy, wz, ry] of winPositions) {
        const wg = new THREE.Group();
        wg.position.set(wx, wy, wz);
        wg.rotation.y = ry;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.15, 0.14), winFrameMat);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.92, 0.06), winGlassMat);
        glass.position.z = 0.06;
        const chajja = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.48), trimMat);
        chajja.position.set(0, 0.66, 0.22);
        chajja.rotation.x = 0.16;
        wg.add(frame, glass, chajja);
        hg.add(wg);
      }

      // Traditional charpai cot resting on the front verandah
      const cot = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.85), ropeCotMat);
      cot.position.set(-2.15, 0.92, 3.12);
      hg.add(cot);
      for (const lx of [-2.82, -1.48]) {
        for (const lz of [2.78, 3.46]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 6), woodDoorMat);
          leg.position.set(lx, 0.72, lz);
          hg.add(leg);
        }
      }

      // Decorative terracotta parapet walls + rooftop Sintex-style water tank + brick chimney
      const para = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.68, 5.8), trimMat);
      para.position.set(0, 4.92, -0.35);
      const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.16, 5.2), pillarMat);
      roofDeck.position.set(0, 5.24, -0.35);
      hg.add(para, roofDeck);

      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 16), tankMat);
      tank.position.set(2.1, 5.9, -1.35);
      tank.castShadow = true;
      const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.1, 16), trimMat);
      tankLid.position.set(2.1, 6.5, -1.35);
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.55), plinthMat);
      chimney.position.set(-2.15, 5.95, -1.65);
      hg.add(tank, tankLid, chimney);

      group.add(hg);
      colliders.push({ minX: hx - 3.9, maxX: hx + 3.9, minZ: hz - 3.2, maxZ: hz + 4.0, label: 'Pind House' });
    }

    addLocalStall(group, ownedTextures, spots, -34, 0.3, 52, 'AMRITSARI DHABA', 'Kulcha · Makki Roti · Lassi', 0xea580c, '#facc15', 'Eat Kulcha & Lassi', colliders);
    addMissionPodium(group, spots, -38, 0.3, 28, missionDef, 0xfacc15);

    vehicles.push(
      createBiomeVehicle('pb_tractor', 'tractor', -46, 0.05, 58, Math.PI / 2, textures, 0x2563eb),
      createBiomeVehicle('pb_thar', 'thar_4x4', -54, 0.05, 48, Math.PI / 2, textures, 0x18181b),
      createBiomeVehicle('pb_bullet', 'bullet_350', -40, 0.05, 46, Math.PI / 2, textures, 0x18181b),
      createBiomeVehicle('pb_harvester', 'harvester', -52, 0.05, 72, Math.PI / 2, textures, 0x16a34a),
      createBiomeVehicle('pb_truck', 'desi_truck', -32, 0.05, 62, Math.PI / 2, textures),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -12, z: -20, r: 5 },
        { x: -10, z: 12, r: 5 },
        { x: 12, z: 28, r: 6 },
        { x: 36, z: 28, r: 6 },
        { x: -24, z: 54, r: 5 },
        { x: -6, z: 68, r: 5 },
      ],
      [0xf97316, 0xfacc15, 0x2563eb, 0xec4899, 0x16a34a, 0xf8fafc],
      [0xf8fafc, 0x1e293b],
      true,
    );
  } else if (biome === 'kolkata') {
    // 1. Howrah Bridge (twin-tower steel cantilever truss spanning Hooghly River x=22..84, z=0)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.72 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const midDeck = new THREE.Mesh(new THREE.BoxGeometry(38, 0.7, 14.5), deckMat);
    midDeck.position.set(53, 4.45, 0);
    group.add(midDeck);
    const rampL = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.7, 14.5), deckMat);
    rampL.position.set(28, 2.4, 0);
    rampL.rotation.z = 0.34;
    const rampR = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.7, 14.5), deckMat);
    rampR.position.set(78, 2.4, 0);
    rampR.rotation.z = -0.34;
    group.add(rampL, rampR);

    for (const tx of [36, 70]) {
      for (const tz of [-6.8, 6.8]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 26, 2.0), steelMat);
        tower.position.set(tx, 13, tz);
        tower.castShadow = true;
        group.add(tower);
        colliders.push({ minX: tx - 1.2, maxX: tx + 1.2, minZ: tz - 1.1, maxZ: tz + 1.1, label: 'Howrah Tower' });
      }
      const crossTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.2, 15.8), steelMat);
      crossTop.position.set(tx, 24.5, 0);
      const crossMid = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 15.2), steelMat);
      crossMid.position.set(tx, 16.5, 0);
      group.add(crossTop, crossMid);
    }
    // Cantilever arch truss chords & vertical suspenders
    for (const tz of [-6.8, 6.8]) {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const bx = 36 + t * 34;
        const archY = 12 + Math.abs(t - 0.5) * 24;
        const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.45, archY - 4.4, 0.45), steelMat);
        hanger.position.set(bx, 4.4 + (archY - 4.4) / 2, tz);
        group.add(hanger);
      }
      const chordL = new THREE.Mesh(new THREE.BoxGeometry(19, 1.1, 0.9), steelMat);
      chordL.position.set(44.5, 18.2, tz);
      chordL.rotation.z = -0.6;
      const chordR = new THREE.Mesh(new THREE.BoxGeometry(19, 1.1, 0.9), steelMat);
      chordR.position.set(61.5, 18.2, tz);
      chordR.rotation.z = 0.6;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(14, 0.95, 0.8), steelMat);
      sideL.position.set(30, 18.5, tz);
      sideL.rotation.z = 0.88;
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(14, 0.95, 0.8), steelMat);
      sideR.position.set(76, 18.5, tz);
      sideR.rotation.z = -0.88;
      group.add(chordL, chordR, sideL, sideR);
    }

    // 2. Victoria Memorial (white Makrana marble dome + 4 corner chhatris at (-6, -44))
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.08 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
    const vx = -6;
    const vz = -44;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(30, 1.6, 20), trimMat);
    plinth.position.set(vx, 0.8, vz);
    const vBody = new THREE.Mesh(new THREE.BoxGeometry(26, 9.2, 16), marbleMat);
    vBody.position.set(vx, 6.0, vz);
    vBody.castShadow = true;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 4.5, 16), marbleMat);
    drum.position.set(vx, 12.8, vz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5.1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), marbleMat);
    dome.position.set(vx, 15.0, vz);
    const angel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.3, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.2 })
    );
    angel.position.set(vx, 21.4, vz);
    group.add(plinth, vBody, drum, dome, angel);
    for (const cx of [-11.5, 11.5]) {
      for (const cz of [-6.8, 6.8]) {
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 3.8, 10), marbleMat);
        ch.position.set(vx + cx, 12.5, vz + cz);
        const cd = new THREE.Mesh(new THREE.SphereGeometry(2.0, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), marbleMat);
        cd.position.set(vx + cx, 14.4, vz + cz);
        group.add(ch, cd);
      }
    }
    colliders.push({ minX: vx - 14.5, maxX: vx + 14.5, minZ: vz - 9.5, maxZ: vz + 9.5, label: 'Victoria Memorial' });

    // 3. Vintage Blue/Cream Kolkata Tram gliding on Park Street rails (x = -28)
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
    for (const rx of [-29.0, -27.0]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 140), railMat);
      rail.position.set(rx, 0.3, 0);
      group.add(rail);
    }
    const tram = new THREE.Group();
    const tramLow = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.4, 11.5),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
    );
    tramLow.position.y = 1.1;
    const tramTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.38, 1.35, 11.4),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
    );
    tramTop.position.y = 2.45;
    const tramWin = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.72, 10.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 })
    );
    tramWin.position.y = 2.42;
    const panto = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 1.4), steelMat);
    panto.position.y = 3.8;
    tram.add(tramLow, tramTop, tramWin, panto);
    tram.position.set(-28, 0.32, -30);
    group.add(tram);
    movingTram = { group: tram, minZ: -64, maxZ: 64, speed: 6.8, dir: 1 };

    // 4. Park Street colonial buildings along west side
    const colColors = [0xfef3c7, 0xfde68a, 0xfed7aa, 0xfecdd3];
    for (let i = 0; i < 6; i++) {
      const bz = -48 + i * 20;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(10, 9 + (i % 3) * 3, 14),
        new THREE.MeshStandardMaterial({ color: colColors[i % colColors.length], roughness: 0.72 })
      );
      b.position.set(-44, (9 + (i % 3) * 3) / 2, bz);
      group.add(b);
      colliders.push({ minX: -49.2, maxX: -38.8, minZ: bz - 7.2, maxZ: bz + 7.2, label: 'Park Street Heritage' });
    }

    addLocalStall(group, ownedTextures, spots, -16, 0.3, 28, 'KOLKATA KATHI ROLL', 'Egg Roll · Phuchka · Rosogolla', 0x0284c7, '#fde047', 'Eat Kathi Roll & Sweet', colliders);
    addMissionPodium(group, spots, -20, 0.3, 14, missionDef, 0xeab308);

    vehicles.push(
      createBiomeVehicle('kol_taxi_1', 'kaali_peeli', -20, 0.3, 38, 0, textures, 0xfacc15),
      createBiomeVehicle('kol_taxi_2', 'kaali_peeli', -14, 0.3, 44, Math.PI / 2, textures, 0xeab308),
      createBiomeVehicle('kol_auto', 'rickshaw', -36, 0.3, 52, Math.PI / 2, textures, 0x16a34a),
      createBiomeVehicle('kol_bullet', 'bullet_350', -36, 0.3, 42, Math.PI / 2, textures, 0x18181b),
      createBiomeVehicle('kol_boat', 'boat', 52, waterLevel + 0.15, 28, 0, textures, 0x7c2d12),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -16, z: 18, r: 5 },
        { x: -12, z: -12, r: 6 },
        { x: 4, z: -16, r: 6 },
        { x: -20, z: -4, r: 5 },
        { x: 14, z: 16, r: 5 },
        { x: -18, z: 48, r: 5 },
      ],
      [0xf8fafc, 0xfacc15, 0xe11d48, 0x0284c7, 0xf97316, 0x10b981],
      [0xf8fafc, 0x1e293b],
      true,
    );
  } else if (biome === 'hyderabad') {
    // 1. Charminar at (-6, -10): 4 tall minarets, open pointed arches on all 4 sides, twin balconies, domes
    const limeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.62 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.68 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.78 });
    const chX = -6;
    const chZ = -10;
    // Upper double-story deck above open arches (drive right through!)
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(15.6, 5.4, 15.6), limeMat);
    upperDeck.position.set(chX, 11.4, chZ);
    upperDeck.castShadow = true;
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(16.2, 2.2, 16.2), stoneMat);
    topDeck.position.set(chX, 15.2, chZ);
    group.add(upperDeck, topDeck);
    // 4 corner minarets with colliders
    for (const mx of [-7.4, 7.4]) {
      for (const mz of [-7.4, 7.4]) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 10.5, 3.2), limeMat);
        base.position.set(chX + mx, 5.25, chZ + mz);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 17, 14), limeMat);
        shaft.position.set(chX + mx, 18.8, chZ + mz);
        const bal1 = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.0, 0.75, 14), stoneMat);
        bal1.position.set(chX + mx, 17.5, chZ + mz);
        const bal2 = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.85, 0.7, 14), stoneMat);
        bal2.position.set(chX + mx, 23.2, chZ + mz);
        const mDome = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 10), limeMat);
        mDome.position.set(chX + mx, 27.9, chZ + mz);
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.8, 8), goldMat);
        finial.position.set(chX + mx, 29.8, chZ + mz);
        group.add(base, shaft, bal1, bal2, mDome, finial);
        colliders.push({
          minX: chX + mx - 1.7,
          maxX: chX + mx + 1.7,
          minZ: chZ + mz - 1.7,
          maxZ: chZ + mz + 1.7,
          label: 'Charminar Minaret',
        });
      }
    }

    // 2. Towering colorful stepped South Indian Temple Gopuram at (-6, -68)
    const gx = -6;
    const gz = -68;
    const gopColors = [0xf59e0b, 0xe11d48, 0x0ea5e9, 0x10b981, 0xf97316, 0x8b5cf6];
    for (let tier = 0; tier < 6; tier++) {
      const w = 18 - tier * 2.2;
      const d = 10 - tier * 1.1;
      const h = 3.6;
      const tm = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: gopColors[tier % gopColors.length], roughness: 0.55 })
      );
      tm.position.set(gx, h / 2 + tier * h, gz);
      group.add(tm);
    }
    // Golden kalasham finials along top crest
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 8.2, 12), goldMat);
    crest.rotation.z = Math.PI / 2;
    crest.position.set(gx, 22.8, gz);
    group.add(crest);
    for (const kx of [-2.8, -1.4, 0, 1.4, 2.8]) {
      const kal = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.6, 8), goldMat);
      kal.position.set(gx + kx, 25.0, gz);
      group.add(kal);
    }
    colliders.push({ minX: gx - 9.2, maxX: gx + 9.2, minZ: gz - 5.2, maxZ: gz + 5.2, label: 'Temple Gopuram' });

    // 3. Hussain Sagar Lake causeway + Golden Buddha statue on central island (58, -10)
    const causeway = new THREE.Mesh(new THREE.BoxGeometry(30, 0.7, 6.4), stoneMat);
    causeway.position.set(41, 0.25, -10);
    group.add(causeway);
    const bx = 58;
    const bz = -10;
    const lotus = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 6.4, 2.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.45 })
    );
    lotus.position.set(bx, 1.5, bz);
    const bTorso = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.9, 10.5, 14), goldMat);
    bTorso.position.set(bx, 7.8, bz);
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 12), goldMat);
    bHead.position.set(bx, 14.5, bz);
    const bCrown = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), goldMat);
    bCrown.position.set(bx, 16.4, bz);
    group.add(lotus, bTorso, bHead, bCrown);
    colliders.push({ minX: bx - 4.8, maxX: bx + 4.8, minZ: bz - 4.8, maxZ: bz + 4.8, label: 'Buddha Statue' });

    // 4. Laad Bazaar arched bangle shops along E-W road (sculpted open-front arcades)
    const awningCols = [0xec4899, 0xf59e0b, 0x06b6d4, 0x10b981];
    const bazaarWallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.76 });
    const bazaarTrimMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    const bangleGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
    for (let i = 0; i < 4; i++) {
      const sx = -40 + i * 10;
      const sg = new THREE.Group();
      sg.position.set(sx, 0, -22);
      const col = awningCols[i];
      const awnMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.58 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.32, 5.2), bazaarTrimMat);
      plinth.position.y = 0.16;
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.9, 1.2), bazaarWallMat);
      backWall.position.set(0, 2.15, -1.8);
      backWall.castShadow = true;
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.9, 4.8), bazaarWallMat);
      sideL.position.set(-2.98, 2.15, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.9, 4.8), bazaarWallMat);
      sideR.position.set(2.98, 2.15, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.38, 5.1), bazaarTrimMat);
      roof.position.set(0, 4.2, 0);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.14, 2.1), awnMat);
      awning.position.set(0, 3.35, 3.25);
      awning.rotation.x = 0.3;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.05, 0.95), bazaarTrimMat);
      counter.position.set(0, 0.84, 1.65);
      const signF = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.6, 0.18), awnMat);
      signF.position.set(0, 4.55, 2.48);
      sg.add(plinth, backWall, sideL, sideR, roof, awning, counter, signF);
      for (const px of [-2.4, -0.8, 0.8, 2.4]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 6, 12), i % 2 === 0 ? bangleGlowMat : awnMat);
        ring.position.set(px, 2.7, 1.75);
        sg.add(ring);
      }
      group.add(sg);
      colliders.push({ minX: sx - 3.5, maxX: sx + 3.5, minZ: -24.6, maxZ: -19.4, label: 'Laad Bazaar' });
    }

    addInstancedPalms(group, 42, rawHeight, isWater, rng, (x, z) => Math.abs(x + 6) > 16 && Math.abs(z + 10) > 16 && Math.hypot(x - 58, z + 10) > 36, colliders);
    addLocalStall(group, ownedTextures, spots, -22, 0.3, 14, 'PARADISE DUM BIRYANI', 'Biryani · Haleem · Irani Chai', 0xb45309, '#fde047', 'Eat Biryani & Chai', colliders);
    addMissionPodium(group, spots, 14, 0.3, 12, missionDef, 0xf59e0b);

    vehicles.push(
      createBiomeVehicle('hyd_auto', 'rickshaw', -28, 0.3, 44, Math.PI / 2, textures, 0x16a34a),
      createBiomeVehicle('hyd_thar', 'thar_4x4', -38, 0.3, 50, Math.PI / 2, textures, 0xf8fafc),
      createBiomeVehicle('hyd_bike', 'superbike', -18, 0.3, 48, 0, textures, 0xe11d48),
      createBiomeVehicle('hyd_taxi', 'kaali_peeli', 12, 0.3, 30, 0, textures, 0xfacc15),
      createBiomeVehicle('hyd_boat', 'boat', 48, waterLevel + 0.15, 16, Math.PI / 2, textures, 0x38bdf8),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -16, z: 4, r: 5 },
        { x: 6, z: 4, r: 5 },
        { x: 10, z: -20, r: 5 },
        { x: -24, z: -12, r: 6 },
        { x: -6, z: -36, r: 6 },
        { x: 24, z: -18, r: 5 },
      ],
      [0xf8fafc, 0xf59e0b, 0xec4899, 0x10b981, 0x38bdf8, 0xe11d48],
      [0xf8fafc, 0x1e293b],
      true,
    );
  } else if (biome === 'kashmir') {
    // 1. Wooden Jetty Pier (x = -18..4, z = 23..29)
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.8 });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 6), cedarMat);
    pier.position.set(-7, 0.28, 26);
    pier.receiveShadow = true;
    group.add(pier);
    for (let px = -14; px <= 3; px += 4.2) {
      for (const pz of [23.4, 28.6]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.2, 6), cedarMat);
        post.position.set(px, -1.0, pz);
        group.add(post);
      }
    }

    // 2. 5 Ornate Kashmiri Houseboats on Dal Lake
    const hbCoords = [
      { x: 24, z: 4, ry: 0.3, roof: 0x0f766e },
      { x: 42, z: -12, ry: -0.25, roof: 0x9f1239 },
      { x: 58, z: 10, ry: 0.8, roof: 0x1d4ed8 },
      { x: 38, z: 32, ry: -0.6, roof: 0xb45309 },
      { x: 68, z: -8, ry: 0.15, roof: 0x0f766e },
    ];
    const hbWinMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
    });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf5e6cc, roughness: 0.78 });
    for (let i = 0; i < hbCoords.length; i++) {
      const h = hbCoords[i];
      const hb = new THREE.Group();
      hb.position.set(h.x, waterLevel + 0.25, h.z);
      hb.rotation.y = h.ry;
      const hull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 13.5), cedarMat);
      hull.position.y = 0.25;
      hb.add(hull);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.7, 2.5, 9.6), creamMat);
      cabin.position.set(0, 2.0, -0.5);
      cabin.castShadow = true;
      hb.add(cabin);
      for (const sx of [-1.88, 1.88]) {
        for (let wz = -3.8; wz <= 2.8; wz += 2.2) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 1.1), hbWinMat);
          w.position.set(sx, 2.1, wz);
          hb.add(w);
        }
      }
      const rMesh = new THREE.Mesh(
        new THREE.ConeGeometry(3.4, 1.6, 4),
        new THREE.MeshStandardMaterial({ color: h.roof, roughness: 0.65 }),
      );
      rMesh.rotation.y = Math.PI / 4;
      rMesh.scale.set(0.95, 1, 2.5);
      rMesh.position.set(0, 4.05, -0.5);
      hb.add(rMesh);
      group.add(hb);
      bobbingBoats.push({ obj: hb, baseY: waterLevel + 0.25, phase: i * 1.3 });
      const ca = Math.abs(Math.cos(h.ry));
      const sa = Math.abs(Math.sin(h.ry));
      const hx = 2.1 * ca + 6.7 * sa;
      const hz = 2.1 * sa + 6.7 * ca;
      colliders.push({ minX: h.x - hx, maxX: h.x + hx, minZ: h.z - hz, maxZ: h.z + hz, label: 'Dal Lake Houseboat' });
    }

    // 3. Floating Lotus Pads & Pink Blooms on Dal Lake
    const padGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.06, 10);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
    const pads = new THREE.InstancedMesh(padGeo, padMat, 55);
    const bloomGeo = new THREE.ConeGeometry(0.28, 0.36, 6);
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 });
    const blooms = new THREE.InstancedMesh(bloomGeo, bloomMat, 26);
    let pi = 0;
    let bi = 0;
    for (let k = 0; k < 160 && pi < 55; k++) {
      const lx = 4 + rng() * 72;
      const lz = -24 + rng() * 72;
      if (!isWater(lx, lz)) continue;
      _dummy.position.set(lx, waterLevel + 0.04, lz);
      _dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      const sc = 0.6 + rng() * 0.9;
      _dummy.scale.set(sc, 1, sc);
      _dummy.updateMatrix();
      pads.setMatrixAt(pi++, _dummy.matrix);
      if (bi < 26 && rng() > 0.45) {
        _dummy.position.set(lx, waterLevel + 0.22, lz);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        blooms.setMatrixAt(bi++, _dummy.matrix);
      }
    }
    pads.count = pi;
    blooms.count = bi;
    group.add(pads, blooms);

    // 4. Ghanta Ghar Clock Tower at (-30, 22)
    const ggY = getHeight(-30, 22);
    const gg = new THREE.Group();
    gg.position.set(-30, ggY, 22);
    const brickMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 });
    const ggBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 5.6), brickMat);
    ggBase.position.y = 2.6;
    ggBase.castShadow = true;
    gg.add(ggBase);
    const ggMid = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.2, 4.2), creamMat);
    ggMid.position.y = 9.3;
    ggMid.castShadow = true;
    gg.add(ggMid);
    const clockTex = createClockTexture();
    ownedTextures.push(clockTex);
    const clockMat = new THREE.MeshBasicMaterial({ map: clockTex });
    const dirs: Array<[number, number, number]> = [
      [0, 2.14, 0],
      [0, -2.14, Math.PI],
      [2.14, 0, Math.PI / 2],
      [-2.14, 0, -Math.PI / 2],
    ];
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.24 });
    const handMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.3 });
    for (const [cx, cz, ry] of dirs) {
      const cg = new THREE.Group();
      cg.position.set(cx, 11.4, cz);
      cg.rotation.y = ry;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.11, 10, 24), brassMat);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 22), clockMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.z = 0.03;
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.58, 0.06), handMat);
      hourHand.position.set(0.14, 0.2, 0.07);
      hourHand.rotation.z = -0.58;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.86, 0.06), handMat);
      minHand.position.set(-0.22, 0.3, 0.09);
      minHand.rotation.z = 0.62;
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10), brassMat);
      boss.rotation.x = Math.PI / 2;
      boss.position.z = 0.08;
      cg.add(rim, dial, hourHand, minHand, boss);
      gg.add(cg);
    }
    const ggSpire = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 5.2, 4),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.6 }),
    );
    ggSpire.rotation.y = Math.PI / 4;
    ggSpire.position.y = 16.0;
    gg.add(ggSpire);
    group.add(gg);
    colliders.push({ minX: -33, maxX: -27, minZ: 19, maxZ: 25, label: 'Ghanta Ghar' });

    // 5. Kashmiri Sloping-Roof Timber Chalets with Chimneys, Verandas & Recessed Windows
    const houseCoords = [
      { x: -34, z: -4, ry: 0.4 },
      { x: -20, z: -18, ry: 0.2 },
      { x: -32, z: 62, ry: -0.3 },
      { x: -12, z: 68, ry: 0.1 },
      { x: 14, z: 72, ry: -0.2 },
    ];
    const snowRoofMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
    const stonePlinthMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
    const trimTimberMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.82 });
    const chimneyBrickMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.86 });
    for (const hc of houseCoords) {
      const hy = getHeight(hc.x, hc.z);
      const hg = new THREE.Group();
      hg.position.set(hc.x, hy, hc.z);
      hg.rotation.y = hc.ry;

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.55, 6.8), stonePlinthMat);
      plinth.position.y = 0.275;
      const body = new THREE.Mesh(new THREE.BoxGeometry(7.5, 4.7, 6.2), cedarMat);
      body.position.y = 2.85;
      body.castShadow = true;
      body.receiveShadow = true;
      hg.add(plinth, body);

      // Corner timber log posts + horizontal eave timber beams
      for (const px of [-3.65, 3.65]) {
        for (const pz of [-3.0, 3.0]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.85, 0.36), trimTimberMat);
          post.position.set(px, 2.85, pz);
          hg.add(post);
        }
      }
      const trimBand = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.28, 6.6), trimTimberMat);
      trimBand.position.y = 5.15;
      hg.add(trimBand);

      // Covered front timber veranda porch + carved door + steps
      const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 1.5), trimTimberMat);
      deck.position.set(0, 0.5, 3.78);
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 1.75), snowRoofMat);
      porchRoof.position.set(0, 3.45, 3.8);
      porchRoof.rotation.x = 0.16;
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.25, 0.16), trimTimberMat);
      door.position.set(0, 1.65, 3.12);
      hg.add(deck, porchRoof, door);
      for (const vx of [-2.4, 2.4]) {
        const vPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.9, 6), trimTimberMat);
        vPost.position.set(vx, 1.98, 4.4);
        hg.add(vPost);
      }

      // Recessed multi-pane glowing windows with frames & snowy window sills on front/back/sides
      for (const wx of [-2.25, 2.25]) {
        for (const wz of [3.12, -3.12]) {
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.18, 0.16), trimTimberMat);
          wFrame.position.set(wx, 2.75, wz);
          const wGlass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.94, 0.1), hbWinMat);
          wGlass.position.set(wx, 2.75, wz + Math.sign(wz) * 0.05);
          hg.add(wFrame, wGlass);
        }
      }
      for (const sx of [-3.78, 3.78]) {
        for (const sz of [-1.4, 1.4]) {
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.16, 1.38), trimTimberMat);
          wFrame.position.set(sx, 2.75, sz);
          const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, 1.12), hbWinMat);
          wGlass.position.set(sx + Math.sign(sx) * 0.05, 2.75, sz);
          hg.add(wFrame, wGlass);
        }
      }

      // Steep snow-laden gabled pyramid roof + stone chimney stack (aligned with smokeAnchors!)
      const roof = new THREE.Mesh(new THREE.ConeGeometry(6.15, 3.8, 4), snowRoofMat);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.12, 1, 0.95);
      roof.position.y = 6.95;
      roof.castShadow = true;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.6, 0.86), chimneyBrickMat);
      chimney.position.set(1.7, 6.95, -0.8);
      const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.18, 1.04), stonePlinthMat);
      chimneyCap.position.set(1.7, 8.28, -0.8);
      hg.add(roof, chimney, chimneyCap);

      group.add(hg);
      colliders.push({ minX: hc.x - 4.1, maxX: hc.x + 4.1, minZ: hc.z - 3.6, maxZ: hc.z + 3.6, label: 'Kashmiri Chalet' });
    }

    // 6. Gulmarg Gondola (Cable Car)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
    const gStart = new THREE.Vector3(12, getHeight(12, -52) + 4.8, -52);
    const gEnd = new THREE.Vector3(88, getHeight(88, -112) + 5.2, -112);
    for (const [tx, tz] of [
      [12, -52],
      [38, -72],
      [64, -92],
      [88, -112],
    ]) {
      const ty = getHeight(tx, tz);
      const tFrac = (tx - 12) / 76;
      const topY = lerp(gStart.y, gEnd.y, tFrac);
      const hPylon = Math.max(5.5, topY - ty);
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, hPylon, 8), steelMat);
      pylon.position.set(tx, ty + hPylon / 2, tz);
      group.add(pylon);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 0.45), steelMat);
      cross.position.set(tx, topY, tz);
      group.add(cross);
      colliders.push({ minX: tx - 0.85, maxX: tx + 0.85, minZ: tz - 0.85, maxZ: tz + 0.85, label: 'Gondola Pylon' });
    }
    addAlignedCable(group, gStart, gEnd, 0.08, steelMat);

    const cabin = new THREE.Group();
    const cabMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.25 });
    const cabGlass = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, roughness: 0.1 });
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 6), steelMat);
    hanger.position.y = -0.9;
    cabin.add(hanger);
    const cabBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 2.4), cabMat);
    cabBox.position.y = -2.85;
    cabin.add(cabBox);
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.0, 2.25), cabGlass);
    cabWin.position.y = -1.95;
    cabin.add(cabWin);
    const cabTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 2.5), snowRoofMat);
    cabTop.position.y = -1.35;
    cabin.add(cabTop);
    cabin.position.copy(gStart);
    group.add(cabin);
    gondola = { cabin, start: gStart, end: gEnd, t: 0, dir: 1 };

    spots.push({
      id: 'kashmir_gondola',
      kind: 'biome_gondola',
      name: 'Gulmarg Gondola Cable Car',
      actionLabel: 'Ride Gondola Over Valley',
      x: 10,
      z: -48,
      cost: 0,
      rewardRespect: 40,
      staminaBoost: 0,
    });

    // 7. Instanced 3-Tier Snow-Dusted Pines & Crimson/Gold Chinar Trees
    const buildMergedTieredGeo = (tiers: Array<{ r: number; h: number; y: number }>) => {
      const pos: number[] = [];
      const norm: number[] = [];
      for (const t of tiers) {
        const g = new THREE.ConeGeometry(t.r, t.h, 7).toNonIndexed();
        g.translate(0, t.y, 0);
        const pAttr = g.getAttribute('position');
        const nAttr = g.getAttribute('normal');
        for (let k = 0; k < pAttr.count; k++) {
          pos.push(pAttr.getX(k), pAttr.getY(k), pAttr.getZ(k));
          norm.push(nAttr.getX(k), nAttr.getY(k), nAttr.getZ(k));
        }
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      return out;
    };
    const pineTrunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.24, 0.42, 4.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 }),
      140,
    );
    const pineCrowns = new THREE.InstancedMesh(
      buildMergedTieredGeo([
        { r: 2.65, h: 3.6, y: -1.7 },
        { r: 2.05, h: 3.2, y: 0.35 },
        { r: 1.4, h: 2.7, y: 2.2 },
      ]),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.84 }),
      140,
    );
    const pineSnow = new THREE.InstancedMesh(
      buildMergedTieredGeo([
        { r: 1.85, h: 2.2, y: -1.2 },
        { r: 1.25, h: 2.0, y: 0.55 },
      ]),
      snowRoofMat,
      140,
    );
    const chinarTrunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.32, 0.52, 4.8, 6),
      new THREE.MeshStandardMaterial({ color: 0x57361c, roughness: 0.88 }),
      42,
    );
    const chinarCrowns = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(3.2, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 }),
      42,
    );
    let pCnt = 0;
    let cCnt = 0;
    const chinarColors = [0xdc2626, 0xea580c, 0xd97706, 0xb91c1c];
    for (let k = 0; k < 520 && (pCnt < 140 || cCnt < 42); k++) {
      const tx = (rng() - 0.5) * 290;
      const tz = (rng() - 0.5) * 290;
      if (airportFlattenMask(tx, tz) > 0.05) continue;
      if (isWater(tx, tz)) continue;
      if (tx > -56 && tx < -10 && tz > 12 && tz < 56) continue; // keep square/road open
      const ty = rawHeight(tx, tz);
      if (ty < 0.15 || ty > 28) continue;
      const sc = 0.78 + rng() * 0.72;
      if (cCnt < 42 && ty < 6.5 && rng() < 0.28) {
        _dummy.position.set(tx, ty + 2.2 * sc, tz);
        _dummy.scale.set(sc, sc, sc);
        _dummy.rotation.set(0, rng() * Math.PI, 0);
        _dummy.updateMatrix();
        chinarTrunks.setMatrixAt(cCnt, _dummy.matrix);
        _dummy.position.set(tx, ty + 5.6 * sc, tz);
        _dummy.updateMatrix();
        chinarCrowns.setMatrixAt(cCnt, _dummy.matrix);
        col.setHex(chinarColors[cCnt % chinarColors.length]);
        chinarCrowns.setColorAt(cCnt, col);
        if (Math.abs(tx) <= 148 && Math.abs(tz) <= 148) {
          const r = 0.46 * sc;
          colliders.push({ minX: tx - r, maxX: tx + r, minZ: tz - r, maxZ: tz + r, label: 'Chinar Tree' });
        }
        cCnt++;
      } else if (pCnt < 140) {
        _dummy.position.set(tx, ty + 2.0 * sc, tz);
        _dummy.scale.set(sc, sc, sc);
        _dummy.rotation.set(0, rng() * Math.PI, 0);
        _dummy.updateMatrix();
        pineTrunks.setMatrixAt(pCnt, _dummy.matrix);
        _dummy.position.set(tx, ty + 6.4 * sc, tz);
        _dummy.updateMatrix();
        pineCrowns.setMatrixAt(pCnt, _dummy.matrix);
        _dummy.position.set(tx, ty + 8.3 * sc, tz);
        _dummy.updateMatrix();
        pineSnow.setMatrixAt(pCnt, _dummy.matrix);
        if (Math.abs(tx) <= 148 && Math.abs(tz) <= 148) {
          const r = 0.4 * sc;
          colliders.push({ minX: tx - r, maxX: tx + r, minZ: tz - r, maxZ: tz + r, label: 'Pine Tree' });
        }
        pCnt++;
      }
    }
    pineTrunks.count = pineCrowns.count = pineSnow.count = pCnt;
    chinarTrunks.count = chinarCrowns.count = cCnt;
    if (chinarCrowns.instanceColor) chinarCrowns.instanceColor.needsUpdate = true;
    group.add(pineTrunks, pineCrowns, pineSnow, chinarTrunks, chinarCrowns);

    addLocalStall(group, ownedTextures, spots, -20, getHeight(-20, 38), 38, 'KASHMIRI KAHWA', 'Saffron Tea & Walnuts', 0x9f1239, '#fbbf24', 'Drink Hot Kahwa', colliders);
    addMissionPodium(group, spots, -40, getHeight(-40, 36), 36, missionDef, 0x38bdf8);

    vehicles.push(
      createBiomeVehicle('kash_snowmobile', 'quad_bike', -82, 0, 58, Math.PI / 2, textures, 0xe11d48, 'snowmobile'),
      createBiomeVehicle('kash_thar', 'thar_4x4', -74, 0, 64, Math.PI / 2, textures, 0xf8fafc),
      createBiomeVehicle('kash_shikara_1', 'boat', 9, waterLevel + 0.15, 25, 0.2, textures, 0x7c2d12, 'shikara'),
      createBiomeVehicle('kash_shikara_2', 'boat', 11, waterLevel + 0.15, 31, 0.5, textures, 0x1e3a8a, 'shikara'),
    );

    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -24, z: 32, r: 6 },
        { x: -19, z: 26, r: 4 },
        { x: -28, z: 12, r: 5 },
        { x: -38, z: 48, r: 6 },
        { x: -12, z: 54, r: 6 },
        { x: -46, z: 34, r: 5 },
      ],
      [0x7f1d1d, 0x134e4a, 0x1e3a8a, 0x854d0e, 0x581c87, 0x065f46],
      [0x1e293b, 0x292524, 0x334155],
      true,
    );
    weather = createWeatherParticles(group, 'snow', 420, 0xffffff);
  } else if (biome === 'ladakh') {
    // 1. Thiksey-style Monastery at (-10, -34)
    const my = getHeight(-10, -34);
    const mon = new THREE.Group();
    mon.position.set(-10, my - 0.5, -34);
    const whiteWall = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
    const maroon = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.8 });
    const tiers = [
      { w: 18, h: 4.5, d: 14, y: 2.25 },
      { w: 13.5, h: 4.2, d: 10.5, y: 6.4 },
      { w: 8.8, h: 3.8, d: 7.4, y: 10.2 },
    ];
    for (const t of tiers) {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), whiteWall);
      blk.position.y = t.y;
      blk.castShadow = true;
      mon.add(blk);
      const band = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.5, 0.75, t.d + 0.5), maroon);
      band.position.y = t.y + t.h / 2 - 0.2;
      mon.add(band);
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 8), gold);
    spire.position.y = 13.6;
    mon.add(spire);
    group.add(mon);
    colliders.push({ minX: -19.5, maxX: -0.5, minZ: -41.5, maxZ: -26.5, label: 'Himalayan Monastery' });

    // 2. Shanti Stupa at (-28, 16)
    const sy = getHeight(-28, 16);
    const stupa = new THREE.Group();
    stupa.position.set(-28, sy, 16);
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(10, 2.4, 10), whiteWall);
    base1.position.y = 1.2;
    stupa.add(base1);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.8, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), whiteWall);
    dome.position.y = 2.4;
    stupa.add(dome);
    const harmika = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1.8), gold);
    harmika.position.y = 6.5;
    stupa.add(harmika);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.8, 8), gold);
    fin.position.y = 8.4;
    stupa.add(fin);
    group.add(stupa);
    colliders.push({ minX: -33, maxX: -23, minZ: 11, maxZ: 21, label: 'Shanti Stupa' });

    // 3. Fluttering 5-color Tibetan Prayer Flags
    const flagCols = [0x2563eb, 0xf8fafc, 0xdc2626, 0x16a34a, 0xfacc15];
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const spans: Array<[number, number, number, number]> = [
      [-46, 26, -34, 22],
      [-22, 22, -6, 18],
      [-46, 56, -24, 58],
      [-2, -12, 18, -14],
    ];
    for (const [x1, z1, x2, z2] of spans) {
      const y1 = getHeight(x1, z1) + 5.2;
      const y2 = getHeight(x2, z2) + 5.2;
      for (const [px, py, pz] of [
        [x1, y1, z1],
        [x2, y2, z2],
      ]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 6), poleMat);
        p.position.set(px, py - 2.7, pz);
        group.add(p);
        colliders.push({ minX: px - 0.25, maxX: px + 0.25, minZ: pz - 0.25, maxZ: pz + 0.25, label: 'Prayer Flag Pole' });
      }
      _vA.set(x1, y1, z1);
      _vB.set(x2, y2, z2);
      addAlignedCable(group, _vA, _vB, 0.03, poleMat);
      for (let f = 1; f < 10; f++) {
        const t = f / 10;
        const fx = lerp(x1, x2, t);
        const fz = lerp(z1, z2, t);
        const fy = lerp(y1, y2, t) - Math.sin(t * Math.PI) * 0.9 - 0.35;
        const flag = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 0.72, 0.04),
          new THREE.MeshStandardMaterial({ color: flagCols[f % 5], roughness: 0.8 }),
        );
        flag.position.set(fx, fy, fz);
        flag.rotation.y = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2;
        group.add(flag);
        prayerFlags.push(flag);
      }
    }

    // 4. Instanced Alpine Boulders
    const rockGeo = new THREE.DodecahedronGeometry(1.6, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x785a3c, roughness: 0.92 });
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 110);
    let rCnt = 0;
    for (let k = 0; k < 320 && rCnt < 110; k++) {
      const rx = (rng() - 0.5) * 290;
      const rz = (rng() - 0.5) * 290;
      if (airportFlattenMask(rx, rz) > 0.05 || isWater(rx, rz)) continue;
      if (Math.hypot(rx + 28, rz - 36) < 22) continue;
      const ry = rawHeight(rx, rz);
      const sc = 0.6 + rng() * 2.1;
      _dummy.position.set(rx, ry + sc * 0.45, rz);
      _dummy.scale.set(sc * 1.2, sc * 0.8, sc);
      _dummy.rotation.set(rng() * 3, rng() * 3, rng() * 3);
      _dummy.updateMatrix();
      rocks.setMatrixAt(rCnt++, _dummy.matrix);
      if (sc > 0.95 && Math.abs(rx) <= 148 && Math.abs(rz) <= 148) {
        const rr = sc * 0.92;
        colliders.push({ minX: rx - rr, maxX: rx + rr, minZ: rz - rr, maxZ: rz + rr, label: 'Alpine Boulder' });
      }
    }
    rocks.count = rCnt;
    group.add(rocks);

    addLocalStall(group, ownedTextures, spots, -16, getHeight(-16, 40), 40, 'BUTTER TEA CAFE', 'Thukpa & Himalayan Tea', 0x7f1d1d, '#facc15', 'Drink Butter Tea', colliders);
    addMissionPodium(group, spots, -40, getHeight(-40, 36), 36, missionDef, 0x60a5fa);

    vehicles.push(
      createBiomeVehicle('lad_bullet', 'bullet_350', -82, 0, 58, Math.PI / 2, textures, 0x18181b),
      createBiomeVehicle('lad_thar', 'thar_4x4', -74, 0, 64, Math.PI / 2, textures, 0xd6b078),
      createBiomeVehicle('lad_quad', 'quad_bike', -66, 0, 58, Math.PI / 2, textures, 0xf97316),
      createBiomeVehicle('lad_boat', 'boat', 2, waterLevel + 0.15, 22, 0, textures, 0xfacc15),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -24, z: 30, r: 5 },
        { x: -34, z: 24, r: 5 },
        { x: -16, z: 48, r: 6 },
        { x: -42, z: 44, r: 5 },
        { x: -8, z: 24, r: 5 },
      ],
      [0x7f1d1d, 0x991b1b, 0xd97706, 0x1e3a8a, 0x7f1d1d],
      [0x450a0a, 0x1e293b],
      true,
    );
    weather = createWeatherParticles(group, 'snow', 150, 0xe0f2fe);
  } else if (biome === 'rajasthan') {
    // 1. Hawa Mahal at (-16, -12)
    const hy = getHeight(-16, -12);
    const hm = new THREE.Group();
    hm.position.set(-16, hy, -12);
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xd96b6b, roughness: 0.72 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
    const winDark = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 });
    const widths = [24, 20, 15.5, 11, 6.4];
    for (let lv = 0; lv < widths.length; lv++) {
      const w = widths[lv];
      const y = 1.6 + lv * 3.1;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 3.0, 4.8), pinkMat);
      tier.position.y = y;
      tier.castShadow = true;
      hm.add(tier);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.35, 5.4), cream);
      cornice.position.y = y + 1.55;
      hm.add(cornice);
      const bays = Math.max(2, Math.floor(w / 2.6));
      for (let b = 0; b < bays; b++) {
        const bx = -w / 2 + ((b + 0.5) / bays) * w;
        const bay = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 1.85, 6), pinkMat);
        bay.position.set(bx, y - 0.1, 2.55);
        hm.add(bay);
        const jali = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.12), winDark);
        jali.position.set(bx, y - 0.1, 3.22);
        hm.add(jali);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), cream);
        cap.position.set(bx, y + 0.85, 2.55);
        hm.add(cap);
      }
    }
    const topDome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cream);
    topDome.position.y = 17.2;
    hm.add(topDome);
    group.add(hm);
    colliders.push({ minX: -28.5, maxX: -3.5, minZ: -15, maxZ: -8.5, label: 'Hawa Mahal' });

    // 2. Sandstone Hill Fort at (78, -68)
    const fy = getHeight(78, -68);
    const fort = new THREE.Group();
    fort.position.set(78, fy - 0.5, -68);
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.82 });
    const keep = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 22), sandMat);
    keep.position.y = 5;
    keep.castShadow = true;
    fort.add(keep);
    for (const [bx, bz] of [
      [-14, -11],
      [14, -11],
      [-14, 11],
      [14, 11],
    ]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 13.5, 10), sandMat);
      tower.position.set(bx, 6.75, bz);
      fort.add(tower);
      const td = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), cream);
      td.position.set(bx, 13.5, bz);
      fort.add(td);
    }
    group.add(fort);
    colliders.push({ minX: 62, maxX: 94, minZ: -81, maxZ: -55, label: 'Hill Fort' });

    // 3. 6 Sculpted 3D Composite Camels
    const camelMat = new THREE.MeshStandardMaterial({ color: 0xb67b3e, roughness: 0.86 });
    const saddleCols = [0xe11d48, 0x2563eb, 0xfacc15, 0x16a34a];
    const camelCoords = [
      [18, 22, 0.8],
      [22, 16, 1.3],
      [34, 48, -0.5],
      [68, 46, 2.2],
      [10, 56, 0.2],
      [42, 6, -1.1],
    ];
    for (let i = 0; i < camelCoords.length; i++) {
      const [cx, cz, ry] = camelCoords[i];
      const cm = new THREE.Group();
      cm.position.set(cx, getHeight(cx, cz), cz);
      cm.rotation.y = ry;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 2.0), camelMat);
      body.position.y = 1.65;
      cm.add(body);
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.58, 10, 8), camelMat);
      hump.scale.set(0.8, 1.05, 1.15);
      hump.position.y = 2.25;
      cm.add(hump);
      const saddle = new THREE.Mesh(
        new THREE.BoxGeometry(1.04, 0.35, 0.9),
        new THREE.MeshStandardMaterial({ color: saddleCols[i % 4], roughness: 0.8 }),
      );
      saddle.position.y = 2.38;
      cm.add(saddle);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.35, 8), camelMat);
      neck.position.set(0, 2.3, 1.15);
      neck.rotation.x = 0.42;
      cm.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.72), camelMat);
      head.position.set(0, 2.95, 1.55);
      cm.add(head);
      for (const lx of [-0.3, 0.3]) {
        for (const lz of [-0.72, 0.72]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 1.4, 6), camelMat);
          leg.position.set(lx, 0.7, lz);
          cm.add(leg);
        }
      }
      group.add(cm);
      colliders.push({ minX: cx - 0.95, maxX: cx + 0.95, minZ: cz - 0.95, maxZ: cz + 0.95, label: 'Desert Camel' });
    }

    // 4. Date Palms around Oasis & Plaza
    addInstancedPalms(group, 72, rawHeight, isWater, rng, (px, pz) => {
      const oD = ellipseMask(px, pz, 54, 28, 36, 30);
      return (oD > 0.78 && oD < 1.18) || (px > -42 && px < 2 && pz > 0 && pz < 12);
    }, colliders);

    addLocalStall(group, ownedTextures, spots, -22, getHeight(-22, 34), 34, 'JAIPUR BAZAAR', 'Dal Baati & Lassi', 0xe11d48, '#facc15', 'Enjoy Royal Dal Baati', colliders);
    addMissionPodium(group, spots, -40, getHeight(-40, 36), 36, missionDef, 0xf97316);

    vehicles.push(
      createBiomeVehicle('raj_thar', 'thar_4x4', -82, 0, 58, Math.PI / 2, textures, 0xf97316),
      createBiomeVehicle('raj_quad', 'quad_bike', -74, 0, 64, Math.PI / 2, textures, 0xfacc15),
      createBiomeVehicle('raj_bullet', 'bullet_350', -66, 0, 58, Math.PI / 2, textures, 0xb91c1c),
      createBiomeVehicle('raj_cabrio', 'convertible', -62, 0, 66, Math.PI / 2, textures, 0xf43f5e),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -16, z: 10, r: 6 },
        { x: -24, z: 22, r: 5 },
        { x: -10, z: 32, r: 6 },
        { x: -34, z: 16, r: 5 },
        { x: 24, z: 30, r: 5 },
      ],
      [0xe11d48, 0xf97316, 0xeab308, 0xdb2777, 0x7c3aed],
      [0xfef3c7, 0x1e293b],
      true,
    );
    weather = createWeatherParticles(group, 'dust', 320, 0xfde68a);
  } else if (biome === 'goa') {
    // 1. Red-White Striped Lighthouse on Aguada headland (28, -60)
    const ly = getHeight(28, -60);
    const lh = new THREE.Group();
    lh.position.set(28, ly - 0.5, -60);
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    const wMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    for (let s = 0; s < 6; s++) {
      const rBot = 3.2 - s * 0.28;
      const rTop = 3.2 - (s + 1) * 0.28;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 3.4, 14), s % 2 === 0 ? wMat : redMat);
      seg.position.y = 1.7 + s * 3.4;
      seg.castShadow = true;
      lh.add(seg);
    }
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 2.2, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.4 }),
    );
    lantern.position.y = 21.5;
    lh.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.8, 12), redMat);
    cap.position.y = 23.4;
    lh.add(cap);
    beaconGroup = new THREE.Group();
    beaconGroup.position.y = 21.5;
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (const dir of [-1, 1]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(5.5, 42, 10, 1, true), beamMat);
      cone.rotation.z = dir * (Math.PI / 2);
      cone.position.x = dir * 21;
      beaconGroup.add(cone);
    }
    lh.add(beaconGroup);
    group.add(lh);
    colliders.push({ minX: 24.5, maxX: 31.5, minZ: -63.5, maxZ: -56.5, label: 'Lighthouse' });

    // 2. Wooden Pier x = 18..48, z = 27.5..32.5
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(30, 0.35, 5), woodMat);
    pier.position.set(33, 0.32, 30);
    group.add(pier);

    // 3. 5 Thatched Beach Shacks & Colorful Umbrellas
    const thatchMat = new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.92 });
    const umbCols = [0xf43f5e, 0x06b6d4, 0xfacc15, 0x10b981, 0xf97316];
    for (let i = 0; i < 5; i++) {
      const sz = -10 + i * 19;
      const sx = 10 + Math.sin(sz * 0.022) * 10;
      const sy = getHeight(sx, sz);
      if (sy < 0.1) continue;
      const shack = new THREE.Group();
      shack.position.set(sx, sy, sz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 6.2), woodMat);
      base.position.y = 0.2;
      shack.add(base);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 4), thatchMat);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(0.95, 1, 1.25);
      roof.position.y = 3.5;
      shack.add(roof);
      for (const px of [-2, 2]) {
        for (const pz of [-2.5, 2.5]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.5, 6), woodMat);
          post.position.set(px, 1.4, pz);
          shack.add(post);
        }
      }
      group.add(shack);
      // Umbrella on sand facing water
      const ux = sx + 6.5;
      const uy = getHeight(ux, sz);
      const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), wMat);
      uPole.position.set(ux, uy + 1.3, sz);
      group.add(uPole);
      const uTop = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: umbCols[i], roughness: 0.65 }),
      );
      uTop.position.set(ux, uy + 2.6, sz);
      group.add(uTop);
      colliders.push(
        { minX: sx - 2.35, maxX: sx + 2.35, minZ: sz - 3.05, maxZ: sz + 3.05, label: 'Beach Shack' },
        { minX: ux - 0.25, maxX: ux + 0.25, minZ: sz - 0.25, maxZ: sz + 0.25, label: 'Beach Umbrella' },
      );
    }

    // 4. Pastel Goan Villas
    const villaCols = [0xfef08a, 0xfda4af, 0xbae6fd, 0xfed7aa];
    const terraMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
    for (let i = 0; i < 4; i++) {
      const vx = -26;
      const vz = -2 + i * 20;
      if (Math.abs(vz - 44) < 10) continue;
      const vy = getHeight(vx, vz);
      const vg = new THREE.Group();
      vg.position.set(vx, vy, vz);
      const b = new THREE.Mesh(new THREE.BoxGeometry(8, 4.4, 6.8), new THREE.MeshStandardMaterial({ color: villaCols[i], roughness: 0.72 }));
      b.position.y = 2.2;
      vg.add(b);
      const r = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.8, 4), terraMat);
      r.rotation.y = Math.PI / 4;
      r.scale.set(1.1, 1, 0.95);
      r.position.y = 5.8;
      vg.add(r);
      group.add(vg);
      colliders.push({ minX: vx - 4.2, maxX: vx + 4.2, minZ: vz - 3.6, maxZ: vz + 3.6 });
    }

    // 5. Leaning Coconut Palms
    addInstancedPalms(group, 130, rawHeight, isWater, rng, (px, pz) => {
      return px > -50 && px < 126 && rawHeight(px, pz) > 0.35 && !(px > -54 && px < -8 && pz > 36 && pz < 52);
    }, colliders);

    // 6. Gliding Seagulls
    const wingGeo = new THREE.BoxGeometry(1.15, 0.08, 0.34);
    wingGeo.translate(0.55, 0, 0);
    for (let i = 0; i < 6; i++) {
      const sg = new THREE.Group();
      const wingL = new THREE.Mesh(wingGeo, wMat);
      wingL.scale.x = -1;
      const wingR = new THREE.Mesh(wingGeo, wMat);
      sg.add(wingL, wingR);
      group.add(sg);
      seagulls.push({
        group: sg,
        wingL,
        wingR,
        cx: 48 + i * 8,
        cz: -10 + (i % 3) * 28,
        r: 18 + (i % 2) * 14,
        y: 16 + i * 2.4,
        speed: 0.45 + (i % 3) * 0.14,
        phase: i * 1.1,
      });
    }

    addLocalStall(group, ownedTextures, spots, -10, getHeight(-10, 38), 38, 'SUNSET SHACK', 'Kokum Cooler & Seafood', 0x06b6d4, '#fde047', 'Grab Coastal Drink', colliders);
    addMissionPodium(group, spots, -40, getHeight(-40, 36), 36, missionDef, 0x06b6d4);

    vehicles.push(
      createBiomeVehicle('goa_cabrio', 'convertible', -82, 0, 58, Math.PI / 2, textures, 0xfb7185),
      createBiomeVehicle('goa_quad', 'quad_bike', -74, 0, 64, Math.PI / 2, textures, 0x22d3ee),
      createBiomeVehicle('goa_bullet', 'bullet_350', -66, 0, 58, Math.PI / 2, textures, 0xfacc15),
      createBiomeVehicle('goa_jetski', 'jetski', 52, waterLevel + 0.15, 26, Math.PI / 2, textures, 0xf43f5e),
      createBiomeVehicle('goa_boat', 'boat', 52, waterLevel + 0.15, 34, Math.PI / 2, textures, 0xf8fafc),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: 12, z: 22, r: 6 },
        { x: 8, z: 42, r: 6 },
        { x: -12, z: 28, r: 5 },
        { x: -34, z: 48, r: 5 },
        { x: 14, z: 4, r: 6 },
      ],
      [0xf43f5e, 0x06b6d4, 0xfacc15, 0x22c55e, 0xf97316],
      [0xfef3c7, 0x0f172a],
      false,
    );
  } else if (biome === 'kerala') {
    // 1. Curved Wooden Footbridge across canal (x = 10..44, z = 41..47)
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const bx = lerp(10, 44, t);
      const by = 0.55 + Math.sin(t * Math.PI) * 2.4;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 6.0), woodMat);
      plank.position.set(bx, by, 44);
      const slope = Math.cos(t * Math.PI) * 2.4 * (Math.PI / 34);
      plank.rotation.z = slope;
      group.add(plank);
      for (const rz of [41.2, 46.8]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.18), woodMat);
        rail.position.set(bx, by + 0.55, rz);
        group.add(rail);
      }
    }
    colliders.push(
      { minX: 10.0, maxX: 44.0, minZ: 40.95, maxZ: 41.38, minY: 0.2, label: 'Footbridge Rail' },
      { minX: 10.0, maxX: 44.0, minZ: 46.62, maxZ: 47.05, minY: 0.2, label: 'Footbridge Rail' },
    );

    // 2. 4 Authentic Kettuvallam Arched-Thatch Houseboats
    const teakMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78 });
    const thatchMat = new THREE.MeshStandardMaterial({ color: 0xb48a4e, roughness: 0.92, side: THREE.DoubleSide });
    const kCoords = [
      { x: 52, z: 12, ry: 0.4 },
      { x: 70, z: 24, ry: -0.6 },
      { x: 24, z: -12, ry: 0.1 },
      { x: 58, z: -4, ry: 1.1 },
    ];
    for (let i = 0; i < kCoords.length; i++) {
      const k = kCoords[i];
      const hb = new THREE.Group();
      hb.position.set(k.x, waterLevel + 0.2, k.z);
      hb.rotation.y = k.ry;
      const hull = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 14.5), teakMat);
      hull.position.y = 0.25;
      hb.add(hull);
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.35, 9.8, 14, 1, true, 0, Math.PI),
        thatchMat,
      );
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = Math.PI / 2;
      arch.position.set(0, 0.85, -0.4);
      hb.add(arch);
      group.add(hb);
      bobbingBoats.push({ obj: hb, baseY: waterLevel + 0.2, phase: i * 1.5 });
      const ca = Math.abs(Math.cos(k.ry));
      const sa = Math.abs(Math.sin(k.ry));
      const hx = 2.2 * ca + 7.2 * sa;
      const hz = 2.2 * sa + 7.2 * ca;
      colliders.push({ minX: k.x - hx, maxX: k.x + hx, minZ: k.z - hz, maxZ: k.z + hz, label: 'Kettuvallam Houseboat' });
    }

    // 3. Terracotta-Tiled Nalukettu Houses
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
    const terraMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 });
    for (const [nx, nz] of [
      [-28, 28],
      [-24, 62],
      [-4, 66],
      [62, -26],
      [68, 60],
    ]) {
      const ny = getHeight(nx, nz);
      if (ny < 0.2) continue;
      const ng = new THREE.Group();
      ng.position.set(nx, ny, nz);
      const b = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.8, 7.2), creamMat);
      b.position.y = 1.9;
      ng.add(b);
      const r = new THREE.Mesh(new THREE.ConeGeometry(6.9, 3.2, 4), terraMat);
      r.rotation.y = Math.PI / 4;
      r.scale.set(1.15, 1, 1.0);
      r.position.y = 5.4;
      ng.add(r);
      group.add(ng);
      colliders.push({ minX: nx - 4.4, maxX: nx + 4.4, minZ: nz - 3.8, maxZ: nz + 3.8 });
    }

    // 4. Dense Coconut Palm Groves
    addInstancedPalms(group, 175, rawHeight, isWater, rng, (px, pz) => {
      return rawHeight(px, pz) > 0.3 && !(px > -54 && px < 10 && pz > 36 && pz < 52);
    }, colliders);

    addLocalStall(group, ownedTextures, spots, -16, getHeight(-16, 36), 36, 'MALABAR SADYA', 'Filter Coffee & Banana Leaf', 0x15803d, '#fde047', 'Eat Kerala Sadya', colliders);
    addMissionPodium(group, spots, -40, getHeight(-40, 36), 36, missionDef, 0x10b981);

    vehicles.push(
      createBiomeVehicle('ker_auto', 'rickshaw', -82, 0, 58, Math.PI / 2, textures, 0xfacc15),
      createBiomeVehicle('ker_bullet', 'bullet_350', -74, 0, 64, Math.PI / 2, textures, 0x166534),
      createBiomeVehicle('ker_kettu', 'boat', 26, waterLevel + 0.15, 34, 0.2, textures, 0x451a03, 'kettuvallam'),
      createBiomeVehicle('ker_jetski', 'jetski', 22, waterLevel + 0.15, 56, 0, textures, 0x10b981),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -20, z: 32, r: 5 },
        { x: -10, z: 50, r: 5 },
        { x: -34, z: 48, r: 5 },
        { x: 2, z: 42, r: 4 },
        { x: -24, z: 18, r: 5 },
      ],
      [0xfef9c3, 0xf8fafc, 0x16a34a, 0xeab308, 0xf43f5e],
      [0xfef9c3, 0xf8fafc],
      true,
    );
    weather = createWeatherParticles(group, 'rain', 240, 0xd1fae5);
  } else if (biome === 'varanasi') {
    // 1. Iconic White-Marble Taj Mahal at (-16, -42) facing South (+Z)
    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xfdf8f0,
      emissive: 0x451a03,
      emissiveIntensity: 0.08,
      roughness: 0.34,
      metalness: 0.05,
    });
    const archMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.58 });
    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.82 });
    const ghatStoneMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.84 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.82,
    });
    const taj = new THREE.Group();
    taj.position.set(-16, getHeight(-16, -42), -42);
    // Raised marble plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 2.2, 28), marbleMat);
    plinth.position.y = 1.1;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    taj.add(plinth);
    // Main mausoleum block
    const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(15.5, 11.2, 15.5), marbleMat);
    mainBlock.position.y = 7.8;
    mainBlock.castShadow = true;
    taj.add(mainBlock);
    // 4 Grand Pishtaq Recessed Arches
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const archFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 12.8, 1.1), marbleMat);
      archFrame.position.set(Math.sin(ang) * 7.6, 8.6, Math.cos(ang) * 7.6);
      archFrame.rotation.y = ang;
      const recess = new THREE.Mesh(new THREE.BoxGeometry(4.4, 8.2, 0.35), archMat);
      recess.position.set(Math.sin(ang) * 8.12, 6.4, Math.cos(ang) * 8.12);
      recess.rotation.y = ang;
      taj.add(archFrame, recess);
    }
    // Central bulbous onion dome + drum + golden finial
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.7, 3.2, 20), marbleMat);
    drum.position.y = 15.0;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5.2, 22, 16), marbleMat);
    dome.scale.set(1.0, 1.18, 1.0);
    dome.position.y = 19.6;
    dome.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4.2, 10), goldMat);
    spire.position.y = 27.1;
    taj.add(drum, dome, spire);
    // 4 Side Chhatri Domes
    for (const [cx, cz] of [[-5.4, -5.4], [5.4, -5.4], [-5.4, 5.4], [5.4, 5.4]]) {
      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 2.2, 12), marbleMat);
      cBase.position.set(cx, 14.4, cz);
      const cDome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 10), marbleMat);
      cDome.position.set(cx, 16.2, cz);
      const cTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.4, 8), goldMat);
      cTip.position.set(cx, 18.4, cz);
      taj.add(cBase, cDome, cTip);
    }
    // 4 Slender Tapered Corner Minarets
    for (const [mx, mz] of [[-12.2, -12.2], [12.2, -12.2], [-12.2, 12.2], [12.2, 12.2]]) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 19.5, 12), marbleMat);
      shaft.position.set(mx, 11.8, mz);
      shaft.castShadow = true;
      for (const by of [8.2, 13.8, 19.4]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.35, 12), marbleMat);
        ring.position.set(mx, by, mz);
        taj.add(ring);
      }
      const mDome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 8), marbleMat);
      mDome.position.set(mx, 22.1, mz);
      const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.1, 6), goldMat);
      mTip.position.set(mx, 23.4, mz);
      taj.add(shaft, mDome, mTip);
    }
    group.add(taj);
    colliders.push({ minX: -30.5, maxX: -1.5, minZ: -56.5, maxZ: -27.5, maxY: 28, label: 'Taj Mahal' });

    // 2. Charbagh Reflecting Pool & Cypress Avenue (-16, -24..12)
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 36), marbleMat);
    poolRim.position.set(-16, 0.24, -6);
    const poolWater = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.14, 34.8),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.42,
        roughness: 0.08,
        metalness: 0.45,
      }),
    );
    poolWater.position.set(-16, 0.34, -6);
    group.add(poolRim, poolWater);
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 38), sandstoneMat);
    walkway.position.set(-16, 0.18, -6);
    group.add(walkway);
    const cypMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 });
    const cypGeo = new THREE.ConeGeometry(0.75, 4.6, 8);
    for (let cz = -22; cz <= 10; cz += 4.5) {
      for (const cx of [-21.5, -10.5]) {
        const tree = new THREE.Mesh(cypGeo, cypMat);
        tree.position.set(cx, 2.5, cz);
        tree.castShadow = true;
        group.add(tree);
        colliders.push({ minX: cx - 0.55, maxX: cx + 0.55, minZ: cz - 0.55, maxZ: cz + 0.55, maxY: 4.8, label: 'Cypress Tree' });
      }
    }

    // 3. Darwaza-i-Rauza Red Sandstone Great Gate at (-16, 18) with walkable center arch
    const gateLeft = new THREE.Mesh(new THREE.BoxGeometry(5.2, 8.6, 3.8), sandstoneMat);
    gateLeft.position.set(-22.2, 4.3, 18);
    const gateRight = new THREE.Mesh(new THREE.BoxGeometry(5.2, 8.6, 3.8), sandstoneMat);
    gateRight.position.set(-9.8, 4.3, 18);
    const gateTop = new THREE.Mesh(new THREE.BoxGeometry(17.8, 2.8, 4.0), sandstoneMat);
    gateTop.position.set(-16, 9.6, 18);
    for (let i = -3; i <= 3; i++) {
      const miniDome = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), marbleMat);
      miniDome.position.set(-16 + i * 2.3, 11.4, 18);
      group.add(miniDome);
    }
    group.add(gateLeft, gateRight, gateTop);
    colliders.push(
      { minX: -24.9, maxX: -19.5, minZ: 16, maxZ: 20, maxY: 9, label: 'Taj Gate Pillar' },
      { minX: -12.5, maxX: -7.1, minZ: 16, maxZ: 20, maxY: 9, label: 'Taj Gate Pillar' },
    );

    // 4. Kashi Vishwanath Golden Temple Spire overlooking the Ghats at (4, -10)
    const temple = new THREE.Group();
    temple.position.set(4, 0.3, -10);
    const tBase = new THREE.Mesh(new THREE.BoxGeometry(10.5, 5.8, 10.5), sandstoneMat);
    tBase.position.y = 2.9;
    const tTower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 4.4, 10.5, 8), goldMat);
    tTower.position.y = 10.8;
    const tKalash = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 8), goldMat);
    tKalash.position.y = 17.4;
    const tSub1 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, 6.2, 8), goldMat);
    tSub1.position.set(-3.4, 8.4, 3.4);
    const tSub2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, 6.2, 8), goldMat);
    tSub2.position.set(3.4, 8.4, -3.4);
    temple.add(tBase, tTower, tKalash, tSub1, tSub2);
    group.add(temple);
    colliders.push({ minX: -1.6, maxX: 9.6, minZ: -15.6, maxZ: -4.4, maxY: 18, label: 'Kashi Temple' });

    // 5. Dashashwamedh Ganga Ghats Terraced Steps (x = 12..23.5, z = -46..60)
    const stepSpecs: Array<[number, number, number]> = [
      [14.5, 0.95, 5.0],
      [18.4, 0.55, 2.8],
      [20.9, 0.2, 2.2],
      [22.75, -0.05, 1.5],
    ];
    for (const [sx, sy, sw] of stepSpecs) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(sw, Math.max(0.4, sy + 1.2), 106), ghatStoneMat);
      step.position.set(sx, sy - Math.max(0.4, sy + 1.2) * 0.5, 7);
      step.receiveShadow = true;
      group.add(step);
    }
    // Wooden boat jetty
    const jetty = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 0.28, 4.8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }),
    );
    jetty.position.set(26.5, 0.08, 20.5);
    group.add(jetty);

    // 6. Colorful Bamboo Priest Umbrellas (Chatris) & 7 Glowing Ganga Aarti Stands
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.86 });
    const umbColors = [0xf97316, 0xef4444, 0xeab308, 0xf59e0b, 0xec4899, 0xf97316];
    for (let i = 0; i < 6; i++) {
      const uz = -28 + i * 14;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.6, 6), poleMat);
      pole.position.set(15.2, 2.75, uz);
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(2.5, 1.05, 10),
        new THREE.MeshStandardMaterial({ color: umbColors[i], roughness: 0.72 }),
      );
      canopy.position.set(15.2, 4.8, uz);
      group.add(pole, canopy);
      colliders.push({ minX: 14.8, maxX: 15.6, minZ: uz - 0.4, maxZ: uz + 0.4, maxY: 3.6, label: 'Ghat Umbrella' });
    }

    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.34, depthWrite: false });
    const aartiPlatformMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
    for (let i = 0; i < 7; i++) {
      const az = -18 + i * 6;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 2.0), aartiPlatformMat);
      plat.position.set(18.6, 0.78, az);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.24, 2.0, 8), goldMat);
      stand.position.set(18.6, 2.0, az);
      const lampTier = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.65, 8), goldMat);
      lampTier.position.set(18.6, 3.1, az);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), flameMat);
      flame.position.set(18.6, 3.65, az);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), glowMat);
      halo.position.set(18.6, 3.6, az);
      group.add(plat, stand, lampTier, flame, halo);
      aartiFlames.push({ obj: flame, baseY: 3.65, phase: i * 0.9 });
      colliders.push({ minX: 17.5, maxX: 19.7, minZ: az - 1.1, maxZ: az + 1.1, maxY: 3.5, label: 'Ganga Aarti Stand' });
    }

    // 7. 72 Glowing Floating River Diyas drifting down the Ganga (InstancedMesh)
    const diyaCount = 72;
    const diyaMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.24, 0.16, 0.16, 7),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
      diyaCount,
    );
    diyaMesh.frustumCulled = false;
    const dXs = new Float32Array(diyaCount);
    const dZs = new Float32Array(diyaCount);
    const dSpds = new Float32Array(diyaCount);
    const dPh = new Float32Array(diyaCount);
    for (let i = 0; i < diyaCount; i++) {
      dXs[i] = 27 + rng() * 56;
      dZs[i] = -72 + rng() * 144;
      dSpds[i] = 0.65 + rng() * 0.9;
      dPh[i] = rng() * Math.PI * 2;
      _dummy.position.set(dXs[i], waterLevel + 0.12, dZs[i]);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      diyaMesh.setMatrixAt(i, _dummy.matrix);
    }
    diyaMesh.instanceMatrix.needsUpdate = true;
    group.add(diyaMesh);
    floatingDiyas = { mesh: diyaMesh, count: diyaCount, xs: dXs, zs: dZs, speeds: dSpds, phases: dPh, baseY: waterLevel + 0.12 };

    // 8. Bobbing Wooden Ganga Rowboats
    const boatWood = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.82 });
    const boatTrim = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 });
    for (const [bx, bz, ry] of [[31, -10, 0.1], [34, 4, -0.18], [38, -24, 0.25], [32, 34, -0.12]]) {
      const bg = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 5.8), boatWood);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.2, 5.85), boatTrim);
      stripe.position.y = 0.16;
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), flameMat);
      lantern.position.set(0, 0.95, 2.4);
      bg.add(hull, stripe, lantern);
      bg.position.set(bx, waterLevel + 0.2, bz);
      bg.rotation.y = ry;
      group.add(bg);
      bobbingBoats.push({ obj: bg, baseY: waterLevel + 0.2, phase: bx * 0.3 });
    }

    addLocalStall(group, ownedTextures, spots, -28, getHeight(-28, 34), 34, 'AGRA PETHA & PAAN', 'Sweet Royal Treats', 0x9a3412, '#fde047', 'Eat Petha & Paan', colliders);
    addLocalStall(group, ownedTextures, spots, 4, getHeight(4, 34), 34, 'KASHI KULHAD LASSI', 'Thick Malai & Saffron', 0xb45309, '#fb923c', 'Drink Kulhad Lassi', colliders);
    addMissionPodium(group, spots, -42, getHeight(-42, 38), 38, missionDef, 0xfbbf24);

    vehicles.push(
      createBiomeVehicle('vns_auto', 'rickshaw', -62, 0, 44, Math.PI / 2, textures, 0x16a34a),
      createBiomeVehicle('vns_bullet', 'bullet_350', -56, 0, 52, Math.PI / 2, textures, 0x18181b),
      createBiomeVehicle('vns_taxi', 'kaali_peeli', -52, 0, 38, Math.PI / 2, textures, 0xeab308),
      createBiomeVehicle('vns_boat', 'boat', 31, waterLevel + 0.18, 22, 0.4, textures, 0xf97316),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -16, z: 28, r: 5 },
        { x: -12, z: 6, r: 4 },
        { x: 14, z: -4, r: 4 },
        { x: 14, z: 14, r: 4 },
        { x: -4, z: 32, r: 5 },
        { x: 14, z: -22, r: 4 },
      ],
      [0xf97316, 0xfacc15, 0xe11d48, 0xfef3c7, 0xf59e0b],
      [0xfef3c7, 0x7c2d12, 0xfde68a],
      false,
    );
    weather = createWeatherParticles(group, 'snow', 150, 0xfde68a);
  } else {
    // northeast
    // 1. Tall Cascading Waterfall on sheer cliff at (32, -38)
    waterfallTex = createWaterfallTexture();
    ownedTextures.push(waterfallTex);
    const wfMat = new THREE.MeshBasicMaterial({
      map: waterfallTex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    // Layered curved 3D cascading water chutes (no flat paper planes)
    const wfFoamMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const addCurvedChute = (x: number, y: number, z: number, radiusTop: number, radiusBot: number, height: number, arc: number) => {
      const cg = new THREE.Group();
      cg.position.set(x, y, z);
      cg.rotation.x = 0.07;
      // Outer curved streaming water curtain
      const outer = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusTop, radiusBot, height, 18, 1, true, -arc * 0.5, arc),
        wfMat,
      );
      // Inner recessed sparkling volume core
      const inner = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusTop * 0.86, radiusBot * 0.86, height * 0.98, 14, 1, true, -arc * 0.46, arc * 0.92),
        wfFoamMat,
      );
      inner.position.z = -0.35;
      // Curved cresting lip rolling over the top edge of the cliff
      const crest = new THREE.Mesh(
        new THREE.TorusGeometry(radiusTop, 1.35, 8, 18, arc),
        wfFoamMat,
      );
      crest.rotation.x = Math.PI / 2;
      crest.rotation.z = Math.PI / 2 - arc * 0.5;
      crest.position.y = height * 0.5 - 0.3;
      cg.add(outer, inner, crest);
      group.add(cg);
    };
    addCurvedChute(32, 18.2, -46.8, 7.8, 9.6, 38, Math.PI * 0.48);
    addCurvedChute(42.5, 16.5, -43.5, 4.2, 5.4, 35, Math.PI * 0.44);

    // 3D stepped mossy basalt cliff-lip boulders framing the chutes
    const cliffRockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const cliffRocks: Array<[number, number, number, number]> = [
      [23.5, 36.2, -40.2, 3.4], [38.2, 35.8, -39.4, 2.8], [47.2, 33.6, -39.2, 3.1],
      [28.5, 12.0, -37.2, 2.4], [40.2, 8.5, -37.4, 2.6],
    ];
    for (const [rx, ry, rz, rr] of cliffRocks) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 1), cliffRockMat);
      rock.position.set(rx, ry, rz);
      rock.scale.set(1.25, 0.72, 1.0);
      group.add(rock);
    }

    // Plunge pool 3D boiling foam crest domes & mist puffs
    const mistMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, depthWrite: false });
    const foamCapMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.62, depthWrite: false });
    for (let i = 0; i < 8; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(3.8 + (i % 3) * 1.9, 10, 8), i % 2 === 0 ? mistMat : foamCapMat);
      puff.position.set(23 + i * 3.4, waterLevel + 1.1 + (i % 2) * 0.7, -36.5 + (i % 3) * 2.1);
      puff.scale.set(1.15, 0.52, 0.95);
      group.add(puff);
    }

    // 2. Woven Living Root Bridge (x = 38..68, z = 20.5..27.5)
    const rootMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.95 });
    for (let i = 0; i < 15; i++) {
      const t = (i + 0.5) / 15;
      const bx = lerp(38, 68, t);
      const by = 0.6 + Math.sin(t * Math.PI) * 2.6;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.32, 5.4), i % 3 === 0 ? mossMat : rootMat);
      plank.position.set(bx, by, 24);
      group.add(plank);
    }
    for (const rz of [21.3, 26.7]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(38, 2.2, rz),
        new THREE.Vector3(46, 3.8, rz),
        new THREE.Vector3(53, 4.4, rz),
        new THREE.Vector3(60, 3.8, rz),
        new THREE.Vector3(68, 2.2, rz),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.24, 6, false), rootMat);
      group.add(tube);
    }

    // 3. Bamboo Stilt Houses & Hornbill Totem Gate
    const bamMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 });
    const thatchMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.92 });
    for (const [bx, bz] of [
      [-28, 10],
      [-16, -2],
      [-28, 62],
      [-8, 62],
    ]) {
      const by = getHeight(bx, bz);
      const bg = new THREE.Group();
      bg.position.set(bx, by, bz);
      for (const sx of [-2.4, 2.4]) {
        for (const sz of [-1.9, 1.9]) {
          const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.8, 6), bamMat);
          stilt.position.set(sx, 0.9, sz);
          bg.add(stilt);
        }
      }
      const hut = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.0, 4.8), bamMat);
      hut.position.y = 3.1;
      bg.add(hut);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.8, 4), thatchMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 6.0;
      bg.add(roof);
      group.add(bg);
      colliders.push({ minX: bx - 3, maxX: bx + 3, minZ: bz - 2.6, maxZ: bz + 2.6 });
    }
    // Hornbill Gate at (-22, 34)
    const gy = getHeight(-22, 34);
    const gateRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 });
    for (const gx of [-25.5, -18.5]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 6.2, 8), gateRed);
      p.position.set(gx, gy + 3.1, 34);
      group.add(p);
      colliders.push({ minX: gx - 0.48, maxX: gx + 0.48, minZ: 33.52, maxZ: 34.48, label: 'Hornbill Gate Pillar' });
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.9, 0.7), gateRed);
    lintel.position.set(-22, gy + 6.2, 34);
    group.add(lintel);

    // 4. Lush Rainforest Canopy Trees
    const trGeo = new THREE.CylinderGeometry(0.26, 0.44, 4.8, 6);
    const trMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const crGeo = new THREE.DodecahedronGeometry(2.9, 1);
    const crMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
    const trunks = new THREE.InstancedMesh(trGeo, trMat, 165);
    const crowns = new THREE.InstancedMesh(crGeo, crMat, 165);
    let tCnt = 0;
    for (let k = 0; k < 480 && tCnt < 165; k++) {
      const tx = (rng() - 0.5) * 290;
      const tz = (rng() - 0.5) * 290;
      if (airportFlattenMask(tx, tz) > 0.05 || isWater(tx, tz)) continue;
      if (ellipseMask(tx, tz, 16, 86, 46, 32) < 1.0) continue; // keep tea terraces crisp
      if (tx > 14 && tx < 50 && tz < -10 && tz > -55) continue; // clear view of waterfall
      if (tx > -54 && tx < 0 && tz > 30 && tz < 54) continue;
      const ty = rawHeight(tx, tz);
      if (ty < 0.25 || ty > 24) continue;
      const sc = 0.75 + rng() * 0.95;
      _dummy.position.set(tx, ty + 2.3 * sc, tz);
      _dummy.scale.set(sc, sc, sc);
      _dummy.rotation.set(0, rng() * Math.PI, 0);
      _dummy.updateMatrix();
      trunks.setMatrixAt(tCnt, _dummy.matrix);
      _dummy.position.set(tx, ty + 5.8 * sc, tz);
      _dummy.updateMatrix();
      crowns.setMatrixAt(tCnt, _dummy.matrix);
      if (Math.abs(tx) <= 148 && Math.abs(tz) <= 148) {
        const r = 0.42 * sc;
        colliders.push({ minX: tx - r, maxX: tx + r, minZ: tz - r, maxZ: tz + r, label: 'Rainforest Tree' });
      }
      tCnt++;
    }
    trunks.count = crowns.count = tCnt;
    group.add(trunks, crowns);

    addLocalStall(group, ownedTextures, spots, -12, getHeight(-12, 38), 38, 'ASSAM CHAI & MOMOS', 'Steaming Highland Snacks', 0x991b1b, '#4ade80', 'Eat Momos & Chai', colliders);
    addMissionPodium(group, spots, -40, getHeight(-40, 36), 36, missionDef, 0x34d399);

    vehicles.push(
      createBiomeVehicle('ne_thar', 'thar_4x4', -82, 0, 58, Math.PI / 2, textures, 0x166534),
      createBiomeVehicle('ne_bullet', 'bullet_350', -74, 0, 64, Math.PI / 2, textures, 0x18181b),
      createBiomeVehicle('ne_quad', 'quad_bike', -66, 0, 58, Math.PI / 2, textures, 0xef4444),
      createBiomeVehicle('ne_boat', 'boat', 30, waterLevel + 0.15, -14, Math.PI, textures, 0x38bdf8),
    );
    npcs = spawnBiomeNpcs(
      group,
      textures,
      getHeight,
      [
        { x: -22, z: 24, r: 5 },
        { x: -12, z: 48, r: 5 },
        { x: -34, z: 46, r: 5 },
        { x: 4, z: 18, r: 5 },
        { x: 16, z: 4, r: 5 },
      ],
      [0xb91c1c, 0x18181b, 0x0f766e, 0xeab308, 0xdc2626],
      [0x18181b, 0x27272a],
      true,
    );
    weather = createWeatherParticles(group, 'rain', 360, 0xe0f2fe);
  }

  const extras = buildStateWorldExtras({
    group,
    biome,
    stateInfo,
    waterLevel,
    getHeight,
    isWater,
    colliders,
    spots,
    vehicles,
    ownedTextures,
    prayerFlags,
    textures,
    spawnVehicle: (kind, id, x, y, z, heading, color) =>
      createBiomeVehicle(id, kind, x, y, z, heading, textures, color),
  });
  extrasDeckFn = extras.getDeckHeight;

  const signature = buildStateSignatureProps({
    group,
    biome,
    stateInfo,
    getHeight,
    ownedTextures,
  });

  const multiCityMaterials: THREE.Material[] = [];
  const multiCityGeometries: THREE.BufferGeometry[] = [];
  const multiCity = buildMultiCityStateWorld({
    group,
    stateInfo,
    getHeight,
    isWater,
    colliders,
    spots,
    landmarks: extras.landmarks,
    ownedTextures,
    ownedMaterials: multiCityMaterials,
    ownedGeometries: multiCityGeometries,
  });

  for (const v of vehicles) {
    group.add(v.rig.group);
  }

  // Upgrade every state map with horizon hills, wind grass tufts, sculpted boulders, mist, stone weathering & 3D building trims
  const vehicleRoots = vehicles.map((v) => v.rig.group);
  const npcRoots = npcs.map((n) => n.rig.group);
  const skipRoots: THREE.Object3D[] = [...vehicleRoots, ...npcRoots];
  const visualRealism = buildStateVisualRealism({
    group,
    biome,
    waterLevel,
    getHeight,
    isWater,
    isDirtOrSand: isDirtOrSandFn,
    waterUniforms,
    ownedTextures,
    skipRoots,
    vehicleRoots,
    npcRoots,
  });

  // Collect owned GPU resources for clean disposal on world swap
  const ownedGeometries = new Set<THREE.BufferGeometry>(multiCityGeometries);
  const ownedMaterials = new Set<THREE.Material>(multiCityMaterials);
  group.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.InstancedMesh ||
      obj instanceof THREE.Points
    ) {
      if (obj.geometry) ownedGeometries.add(obj.geometry);
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) ownedMaterials.add(m);
      } else if (obj.material) {
        ownedMaterials.add(obj.material);
      }
    }
  });

  return {
    biome,
    stateInfo,
    meta,
    group,
    anchor: BIOME_AIRPORT_ANCHOR,
    atmosphere,
    isCold,
    gripMultiplier,
    waterLevel,
    colliders,
    spots,
    vehicles,
    npcs,
    gondola,
    movingTram,
    missionDef,
    getHeight,
    isWater,
    isDirtOrSand: isDirtOrSandFn,
    stallMessage,
    radarDish,
    beaconGroup,
    bobbingBoats,
    prayerFlags,
    waterfallTex,
    seagulls,
    aartiFlames,
    floatingDiyas,
    weather,
    extras,
    signature,
    multiCity,
    visualRealism,
    ownedTextures,
    ownedMaterials,
    ownedGeometries,
  };
}

const _tmpCol = new THREE.Color();

function addInstancedPalms(
  parent: THREE.Group,
  maxCount: number,
  rawHeight: (x: number, z: number) => number,
  isWater: (x: number, z: number) => boolean,
  rng: () => number,
  predicate: (x: number, z: number) => boolean,
  colliders?: ColliderBox[],
): void {
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 7.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.88 });
  const frondGeo = new THREE.ConeGeometry(2.8, 1.8, 6);
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, maxCount);
  const fronds = new THREE.InstancedMesh(frondGeo, frondMat, maxCount);
  let cnt = 0;
  for (let k = 0; k < maxCount * 9 && cnt < maxCount; k++) {
    const px = (rng() - 0.5) * 290;
    const pz = (rng() - 0.5) * 290;
    if (airportFlattenMask(px, pz) > 0.05 || isWater(px, pz)) continue;
    if (!predicate(px, pz)) continue;
    const py = rawHeight(px, pz);
    if (py < 0.1 || py > 18) continue;
    const sc = 0.75 + rng() * 0.65;
    const leanX = (rng() - 0.5) * 0.24;
    const leanZ = (rng() - 0.5) * 0.24;
    _dummy.position.set(px, py + 3.4 * sc, pz);
    _dummy.rotation.set(leanX, rng() * Math.PI * 2, leanZ);
    _dummy.scale.set(sc, sc, sc);
    _dummy.updateMatrix();
    trunks.setMatrixAt(cnt, _dummy.matrix);
    _dummy.position.set(px - Math.sin(leanZ) * 6.4 * sc, py + 7.1 * sc, pz + Math.sin(leanX) * 6.4 * sc);
    _dummy.rotation.set(leanX * 0.5, rng() * Math.PI, leanZ * 0.5);
    _dummy.scale.set(sc * 1.15, sc * 0.85, sc * 1.15);
    _dummy.updateMatrix();
    fronds.setMatrixAt(cnt, _dummy.matrix);
    if (colliders && Math.abs(px) <= 148 && Math.abs(pz) <= 148) {
      const r = 0.36 * sc;
      colliders.push({ minX: px - r, maxX: px + r, minZ: pz - r, maxZ: pz + r, label: 'Palm Trunk' });
    }
    cnt++;
  }
  trunks.count = fronds.count = cnt;
  parent.add(trunks, fronds);
}

export class StateWorldManager {
  public active: ActiveBiomeWorld | null = null;
  public activeStateId = 'delhi';
  public missionState: BiomeMissionHudState | null = null;

  private readonly scene: THREE.Scene;
  private readonly textures: ProceduralTextureSet;
  private checkpointGroup: THREE.Group;
  private checkpointRing: THREE.Mesh;
  private activeMissionDef: MissionDef | null = null;
  private elapsed = 0;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet) {
    this.scene = scene;
    this.textures = textures;
    this.checkpointGroup = new THREE.Group();
    this.checkpointRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.28, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    this.checkpointRing.rotation.x = Math.PI / 2;
    this.checkpointGroup.add(this.checkpointRing);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 2.9, 18, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beam.position.y = 9;
    this.checkpointGroup.add(beam);
    this.checkpointGroup.visible = false;
    this.scene.add(this.checkpointGroup);
  }

  public getAnchor(): AirportAnchor {
    return this.active ? this.active.anchor : MAIN_AIRPORT_ANCHOR;
  }

  public getRailwayAnchor(): RailwayAnchor {
    return this.active ? BIOME_RAILWAY_ANCHOR : MAIN_RAILWAY_ANCHOR;
  }

  public activateState(stateId: string): ActiveBiomeWorld | null {
    this.activeStateId = stateId;
    this.cancelMission();
    const meta = getStateTravelMeta(stateId);
    const info = getStateInfo(stateId);
    this.disposeActiveBiome();
    if (meta.biome === 'main') {
      return null;
    }
    const built = buildBiomeWorld(meta.biome, info, meta, this.textures);
    this.active = built;
    this.scene.add(built.group);
    return built;
  }

  public startMission(slot: 0 | 1 = 0): boolean {
    if (!this.active) return false;
    const def = slot === 1 ? this.active.extras.secondaryMission : this.active.missionDef;
    const first = def.points[0];
    this.activeMissionDef = def;
    this.missionState = {
      title: def.title,
      checkpoint: 1,
      totalCheckpoints: def.points.length,
      timeLeft: def.timeLimit,
      rewardCash: def.rewardCash,
      targetX: first.x,
      targetZ: first.z,
    };
    this.checkpointGroup.position.set(first.x, Math.max(0.2, this.active.getHeight(first.x, first.z) + 0.6), first.z);
    this.checkpointGroup.visible = true;
    return true;
  }

  public cancelMission(): void {
    this.missionState = null;
    this.activeMissionDef = null;
    this.checkpointGroup.visible = false;
  }

  public getGondolaPassengerPos(out: THREE.Vector3): boolean {
    if (!this.active?.gondola) return false;
    out.copy(this.active.gondola.cabin.position);
    out.y -= 2.4;
    return true;
  }

  public update(
    dt: number,
    px: number,
    pz: number,
    onMissionCheckpoint?: (idx: number, total: number) => void,
    onMissionComplete?: (rewardCash: number, title: string) => void,
    onMissionFail?: (title: string) => void,
    isNight = false,
    wantedStars = 0,
    onPoliceCaught?: () => void,
  ): void {
    const world = this.active;
    if (!world) return;
    this.elapsed += dt;

    if (world.radarDish) {
      world.radarDish.rotation.y += dt * 1.4;
    }
    if (world.beaconGroup) {
      world.beaconGroup.rotation.y += dt * 0.9;
    }
    if (world.waterfallTex) {
      world.waterfallTex.offset.y += dt * 1.15;
    }
    const biomeWeather = world.weather?.kind === 'rain' ? 'rain' : 'clear';
    const biomeWind = sampleWorldWind(
      px,
      pz,
      this.elapsed,
      biomeWeather,
      world.biome,
      Boolean(world.isCold),
      _biomeStateWind,
    );

    for (let i = 0; i < world.bobbingBoats.length; i++) {
      const b = world.bobbingBoats[i];
      b.obj.position.y = b.baseY + Math.sin(this.elapsed * 1.4 + b.phase) * 0.09;
      b.obj.rotation.z = Math.sin(this.elapsed * 1.05 + b.phase) * 0.025;
    }
    for (let i = 0; i < world.prayerFlags.length; i++) {
      const f = world.prayerFlags[i];
      f.rotation.z = Math.sin(this.elapsed * (4.4 + biomeWind.gust * 2.4) + i * 0.7) * (0.14 + biomeWind.gust * 0.12);
    }
    for (let i = 0; i < world.seagulls.length; i++) {
      const sg = world.seagulls[i];
      const a = this.elapsed * sg.speed + sg.phase;
      sg.group.position.set(sg.cx + Math.cos(a) * sg.r, sg.y + Math.sin(a * 2) * 0.8, sg.cz + Math.sin(a) * sg.r);
      sg.group.rotation.y = -a;
      const flap = Math.sin(this.elapsed * 6.5 + sg.phase) * 0.42;
      sg.wingL.rotation.z = -flap;
      sg.wingR.rotation.z = flap;
    }
    if (world.aartiFlames) {
      for (let i = 0; i < world.aartiFlames.length; i++) {
        const af = world.aartiFlames[i];
        const flicker = 0.86 + Math.sin(this.elapsed * 11 + af.phase) * 0.18 + Math.sin(this.elapsed * 19 + af.phase * 2) * 0.08;
        af.obj.scale.set(flicker, 1.0 + (flicker - 0.86) * 1.4, flicker);
        af.obj.position.y = af.baseY + Math.sin(this.elapsed * 7 + af.phase) * 0.05;
        af.obj.rotation.y += dt * 2.2;
      }
    }
    if (world.floatingDiyas) {
      const fd = world.floatingDiyas;
      for (let i = 0; i < fd.count; i++) {
        fd.zs[i] += fd.speeds[i] * dt;
        if (fd.zs[i] > 76) fd.zs[i] = -74;
        const bob = Math.sin(this.elapsed * 2.1 + fd.phases[i]) * 0.04;
        const pulse = 0.9 + Math.sin(this.elapsed * 5.2 + fd.phases[i]) * 0.16;
        _dummy.position.set(fd.xs[i], fd.baseY + bob, fd.zs[i]);
        _dummy.rotation.set(0, this.elapsed * 0.6 + fd.phases[i], 0);
        _dummy.scale.set(pulse, pulse, pulse);
        _dummy.updateMatrix();
        fd.mesh.setMatrixAt(i, _dummy.matrix);
      }
      fd.mesh.instanceMatrix.needsUpdate = true;
    }

    const extraOut = world.extras.update(dt, this.elapsed, px, pz, isNight, wantedStars);
    world.signature?.update(dt, this.elapsed);
    world.multiCity?.update(this.elapsed);
    const isRainingNow = world.weather?.kind === 'rain';
    world.visualRealism?.update(dt, this.elapsed, isNight, isRainingNow);
    if (extraOut.policeCaught) {
      onPoliceCaught?.();
    }

    // Gulmarg Gondola gliding smoothly
    if (world.gondola) {
      const g = world.gondola;
      g.t += g.dir * dt * 0.055;
      if (g.t >= 1) {
        g.t = 1;
        g.dir = -1;
      } else if (g.t <= 0) {
        g.t = 0;
        g.dir = 1;
      }
      const sag = Math.sin(g.t * Math.PI) * 1.4;
      g.cabin.position.lerpVectors(g.start, g.end, g.t);
      g.cabin.position.y -= sag;
      g.cabin.rotation.z = Math.sin(this.elapsed * 1.2) * 0.03;
    }

    // Vintage Kolkata Tram gliding smoothly along Park Street rails
    if (world.movingTram) {
      const tr = world.movingTram;
      tr.group.position.z += tr.dir * tr.speed * dt;
      if (tr.group.position.z >= tr.maxZ) {
        tr.group.position.z = tr.maxZ;
        tr.dir = -1;
        tr.group.rotation.y = Math.PI;
      } else if (tr.group.position.z <= tr.minZ) {
        tr.group.position.z = tr.minZ;
        tr.dir = 1;
        tr.group.rotation.y = 0;
      }
    }

    // Local NPCs strolling with solid collider, vehicle, player, and rain-umbrella awareness
    const isRaining = world.weather?.kind === 'rain';
    const npcRad = 0.52;
    for (let i = 0; i < world.npcs.length; i++) {
      const n = world.npcs[i];
      const dx = n.targetX - n.x;
      const dz = n.targetZ - n.z;
      const dist = Math.hypot(dx, dz);
      let moved = false;
      if (dist < 0.8) {
        const ang = (this.elapsed * 1.7 + i * 2.399) % (Math.PI * 2);
        const rad = n.radius * (0.45 + 0.5 * Math.abs(Math.sin(this.elapsed + i)));
        const candX = n.homeX + Math.cos(ang) * rad;
        const candZ = n.homeZ + Math.sin(ang) * rad;
        if (!world.isWater(candX, candZ)) {
          n.targetX = candX;
          n.targetZ = candZ;
        }
      } else {
        const step = Math.min(dist, n.speed * (isRaining ? 1.25 : 1) * dt);
        const candX = n.x + (dx / dist) * step;
        const candZ = n.z + (dz / dist) * step;
        if (!world.isWater(candX, candZ) && world.getHeight(candX, candZ) - world.getHeight(n.x, n.z) < 0.9) {
          n.x = candX;
          n.z = candZ;
          n.heading = Math.atan2(dx, dz);
          n.phase += dt * n.speed * (isRaining ? 5.2 : 4.2);
          moved = true;
        } else {
          n.targetX = n.homeX;
          n.targetZ = n.homeZ;
        }
      }
      // Push biome NPC out of static colliders
      for (let ci = 0; ci < world.colliders.length; ci++) {
        const c = world.colliders[ci];
        if (n.x < c.minX - npcRad || n.x > c.maxX + npcRad || n.z < c.minZ - npcRad || n.z > c.maxZ + npcRad) continue;
        const cx = clamp(n.x, c.minX, c.maxX);
        const cz = clamp(n.z, c.minZ, c.maxZ);
        const ox = n.x - cx;
        const oz = n.z - cz;
        const d2 = ox * ox + oz * oz;
        if (d2 < npcRad * npcRad && d2 > 0.00001) {
          const d = Math.sqrt(d2);
          n.x += (ox / d) * (npcRad - d);
          n.z += (oz / d) * (npcRad - d);
          n.targetX = n.homeX;
          n.targetZ = n.homeZ;
        }
      }
      // Push biome NPC clear of vehicles
      for (let vi = 0; vi < world.vehicles.length; vi++) {
        const v = world.vehicles[vi];
        const vr = Math.max(v.spec.width, v.spec.length) * 0.46 + npcRad;
        const vx = n.x - v.x;
        const vz = n.z - v.z;
        const d2 = vx * vx + vz * vz;
        if (d2 < vr * vr && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          n.x += (vx / d) * (vr - d);
          n.z += (vz / d) * (vr - d);
        }
      }
      // Push biome NPC clear of player
      const pdx = n.x - px;
      const pdz = n.z - pz;
      const pd2 = pdx * pdx + pdz * pdz;
      const minP = 1.05;
      if (pd2 < minP * minP && pd2 > 0.0001) {
        const d = Math.sqrt(pd2);
        n.x += (pdx / d) * (minP - d) * 0.65;
        n.z += (pdz / d) * (minP - d) * 0.65;
      }
      // Separate NPC from sibling NPCs
      for (let j = i + 1; j < world.npcs.length; j++) {
        const o = world.npcs[j];
        const sx = n.x - o.x;
        const sz = n.z - o.z;
        const sd2 = sx * sx + sz * sz;
        if (sd2 < 0.92 * 0.92 && sd2 > 0.0001) {
          const d = Math.sqrt(sd2);
          const half = (0.92 - d) * 0.5;
          n.x += (sx / d) * half;
          n.z += (sz / d) * half;
          o.x -= (sx / d) * half;
          o.z -= (sz / d) * half;
        }
      }
      const ny = Math.max(world.waterLevel + 0.1, world.getHeight(n.x, n.z));
      n.rig.group.position.set(n.x, ny, n.z);
      n.rig.group.rotation.y = n.heading;
      const sw = moved ? Math.sin(n.phase) * 0.48 : 0;
      n.rig.leftThigh.rotation.x = sw;
      n.rig.rightThigh.rotation.x = -sw;
      n.rig.leftShoulder.rotation.x = -sw * 0.65;
      if (n.rig.umbrellaGroup) n.rig.umbrellaGroup.visible = isRaining;
      if (isRaining) {
        n.rig.rightShoulder.rotation.set(-0.78, 0, -0.08);
        n.rig.rightForearm.rotation.x = -0.75;
      } else {
        n.rig.rightShoulder.rotation.set(sw * 0.65, 0, 0);
        n.rig.rightForearm.rotation.x = -0.2;
      }
      if (pd2 < 46 * 46) {
        const npcSpd = moved ? n.speed : 0;
        stepNpcClothPivots(
          n.rig,
          n.heading,
          Math.sin(n.heading) * npcSpd,
          Math.cos(n.heading) * npcSpd,
          biomeWind.wx,
          biomeWind.wz,
          biomeWind.gust,
          this.elapsed,
          dt,
          i * 1.27,
        );
      }
    }

    // Weather particles centered near player
    if (world.weather) {
      const wp = world.weather;
      const half = 60;
      for (let i = 0; i < wp.count; i++) {
        wp.xs[i] += (wp.vx[i] + (wp.kind === 'snow' ? Math.sin(this.elapsed * 1.6 + wp.phase[i]) * 0.9 : 0)) * dt;
        wp.ys[i] += wp.vy[i] * dt;
        if (wp.ys[i] < -1) wp.ys[i] += 44;
        if (wp.xs[i] - px > half) wp.xs[i] -= half * 2;
        else if (wp.xs[i] - px < -half) wp.xs[i] += half * 2;
        if (wp.zs[i] - pz > half) wp.zs[i] -= half * 2;
        else if (wp.zs[i] - pz < -half) wp.zs[i] += half * 2;

        _dummy.position.set(wp.xs[i], wp.ys[i], wp.zs[i]);
        if (wp.kind === 'rain') {
          _dummy.rotation.set(0, 0, -0.09);
        } else {
          _dummy.rotation.set(this.elapsed + wp.phase[i], this.elapsed * 0.7, 0);
        }
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        wp.mesh.setMatrixAt(i, _dummy.matrix);
      }
      wp.mesh.instanceMatrix.needsUpdate = true;
    }

    // Active biome checkpoint mission
    if (this.missionState) {
      this.checkpointRing.rotation.z += dt * 1.8;
      this.missionState.timeLeft -= dt;
      if (this.missionState.timeLeft <= 0) {
        const t = this.missionState.title;
        this.cancelMission();
        onMissionFail?.(t);
      } else {
        const d = Math.hypot(px - this.missionState.targetX, pz - this.missionState.targetZ);
        if (d < 5.8) {
          if (this.missionState.checkpoint >= this.missionState.totalCheckpoints) {
            const reward = this.missionState.rewardCash;
            const t = this.missionState.title;
            this.cancelMission();
            onMissionComplete?.(reward, t);
          } else {
            this.missionState.checkpoint += 1;
            const defRef = this.activeMissionDef ?? world.missionDef;
            const next = defRef.points[this.missionState.checkpoint - 1];
            this.missionState.targetX = next.x;
            this.missionState.targetZ = next.z;
            this.checkpointGroup.position.set(next.x, Math.max(0.2, world.getHeight(next.x, next.z) + 0.6), next.z);
            onMissionCheckpoint?.(this.missionState.checkpoint - 1, this.missionState.totalCheckpoints);
          }
        }
      }
    }
  }

  public getCityAt(x: number, z: number): MultiCityCityZone | null {
    const zones = this.active?.multiCity?.cityZones;
    if (!zones) return null;
    for (let i = 0; i < zones.length; i++) {
      const c = zones[i];
      if (Math.hypot(x - c.x, z - c.z) <= c.radius) {
        return c;
      }
    }
    return null;
  }

  public disposeActiveBiome(): void {
    const w = this.active;
    if (!w) return;
    this.scene.remove(w.group);
    for (const tex of w.ownedTextures) tex.dispose();
    for (const geo of w.ownedGeometries) geo.dispose();
    for (const mat of w.ownedMaterials) mat.dispose();
    this.active = null;
  }

  public dispose(): void {
    this.disposeActiveBiome();
    this.scene.remove(this.checkpointGroup);
  }
}
