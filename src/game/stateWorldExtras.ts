import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import {
  buildSculptedHumanFigure,
  buildSculptedTrafficCar,
  buildSculptedTrafficTruck,
  getBeveledBoxGeometry,
} from './sculpted3DHelpers';
import { ProceduralTextureSet } from './textures';
import { IndiaStateInfo, InteractiveSpot, StateBiomeId, VehicleKind } from './types';
import type { ColliderBox, WorldVehicle } from './world';

export const BIOME_PLAYABLE_HALF = 310;
export const BIOME_TERRAIN_SIZE = 880;

const _dummy = new THREE.Object3D();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

type BiomeKey = Exclude<StateBiomeId, 'main'>;

function seededRng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function makeCanvasSign(
  lines: string[],
  bg: string,
  fg: string,
  border: string,
  w = 512,
  h = 192,
  owned?: THREE.Texture[],
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(6, Math.round(h * 0.055));
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const count = Math.max(1, lines.length);
    for (let i = 0; i < count; i++) {
      const size = i === 0 ? Math.round(h / (count + 0.9)) : Math.round(h / (count + 1.55));
      ctx.font = `900 ${size}px system-ui, -apple-system, sans-serif`;
      const y = ((i + 0.5) / count) * (h - 24) + 12;
      ctx.fillText(lines[i], w / 2, y, w - 38);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  owned?.push(tex);
  return tex;
}

/**
 * Tileable neutral-tinted procedural micro-detail texture multiplied with biome vertexColors
 * so state terrain shows crisp rock grain, snow sparkle, sand ripples, grass tufts, or stone.
 */
export function createStateGroundTexture(biome: BiomeKey, owned: THREE.Texture[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seededRng(hashStr(`ground_${biome}`));
  if (ctx) {
    ctx.fillStyle = '#e5e5e5';
    ctx.fillRect(0, 0, 256, 256);

    if (biome === 'rajasthan' || biome === 'goa') {
      // Wind-swept sand ripples
      for (let y = 0; y < 256; y += 6) {
        const alpha = 0.07 + rng() * 0.09;
        ctx.strokeStyle = y % 12 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(80,60,40,${alpha})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let x = 0; x <= 256; x += 16) {
          const wy = y + Math.sin((x / 256) * Math.PI * 2 + y * 0.08) * 2.4;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 650; i++) {
        const v = rng() > 0.5 ? 255 : 155;
        ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
        ctx.fillRect(rng() * 256, rng() * 256, 2, 2);
      }
    } else if (biome === 'kashmir') {
      // Crisp snow crystal sparkle & soft drifts
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = rng() > 0.45 ? 'rgba(255,255,255,0.28)' : 'rgba(180,205,235,0.14)';
        ctx.beginPath();
        ctx.ellipse(rng() * 256, rng() * 256, 6 + rng() * 14, 3 + rng() * 6, rng() * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(rng() * 256, rng() * 256, 1.5, 1.5);
      }
    } else if (biome === 'ladakh') {
      // Rocky alpine gravel, strata cracks & scree pebbles
      for (let i = 0; i < 520; i++) {
        const shade = Math.floor(145 + rng() * 105);
        ctx.fillStyle = `rgba(${shade},${shade - 6},${shade - 12},0.28)`;
        const r = 1 + rng() * 3.8;
        ctx.beginPath();
        ctx.arc(rng() * 256, rng() * 256, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(70,58,48,0.18)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 28; i++) {
        const sx = rng() * 256;
        const sy = rng() * 256;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (rng() - 0.5) * 44, sy + (rng() - 0.5) * 32);
        ctx.lineTo(sx + (rng() - 0.5) * 68, sy + (rng() - 0.5) * 48);
        ctx.stroke();
      }
    } else if (biome === 'hyderabad') {
      // Natural Deccan earth, dry savanna grass mottling & weathered granite grit (zero grid lines!)
      for (let i = 0; i < 420; i++) {
        const px = rng() * 256;
        const py = rng() * 256;
        const rad = 4 + rng() * 14;
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(132, 168, 72, 0.14)'
            : i % 3 === 1
              ? 'rgba(180, 125, 64, 0.12)'
              : 'rgba(120, 113, 108, 0.11)';
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 720; i++) {
        const v = Math.floor(135 + rng() * 95);
        ctx.fillStyle = i % 2 === 0 ? `rgba(${v},${v - 8},${v - 16},0.22)` : 'rgba(92,126,56,0.2)';
        ctx.fillRect(rng() * 256, rng() * 256, 1.8, 2 + rng() * 3.5);
      }
    } else if (biome === 'varanasi' || biome === 'mumbai' || biome === 'kolkata') {
      // Flagstone / weathered earth / plaza grit
      ctx.strokeStyle = 'rgba(90,85,78,0.16)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
        const off = (y / 32) % 2 === 0 ? 0 : 16;
        for (let x = off; x < 256; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 32);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 480; i++) {
        const v = Math.floor(170 + rng() * 85);
        ctx.fillStyle = `rgba(${v},${v},${v},0.2)`;
        ctx.fillRect(rng() * 256, rng() * 256, 2, 2);
      }
    } else {
      // Lush grass / meadow / soil grain (kerala, punjab, northeast)
      for (let i = 0; i < 900; i++) {
        const x = rng() * 256;
        const y = rng() * 256;
        const v = Math.floor(145 + rng() * 105);
        ctx.fillStyle = `rgba(${v - 8},${v},${v - 14},0.24)`;
        ctx.fillRect(x, y, 2, 4 + rng() * 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  owned.push(tex);
  return tex;
}

function createRoadRibbonTexture(owned: THREE.Texture[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2d333b';
    ctx.fillRect(0, 0, 128, 128);
    // Subtle asphalt grit
    for (let i = 0; i < 240; i++) {
      const v = 35 + ((i * 37) % 28);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect((i * 53) % 128, (i * 29) % 128, 2, 2);
    }
    // White edge shoulders
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(6, 0, 4, 128);
    ctx.fillRect(118, 0, 4, 128);
    // Dashed yellow center line
    ctx.fillStyle = '#facc15';
    ctx.fillRect(61, 14, 6, 44);
    ctx.fillRect(61, 78, 6, 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  owned.push(tex);
  return tex;
}

interface PrayerWheelCluster {
  id: string;
  label: string;
  x: number;
  z: number;
  wheels: THREE.Object3D[];
  spinVel: number;
  isBell?: boolean;
}

interface CampfireRig {
  x: number;
  y: number;
  z: number;
  flames: THREE.Mesh[];
  phase: number;
}

interface BridgeDeck {
  cx: number;
  cz: number;
  halfW: number;
  halfL: number;
  cosH: number;
  sinH: number;
  yA: number;
  yB: number;
}

interface TrafficUnit {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  t: number; // 0..1 along loop
  speed: number; // m/s
  laneOffset: number;
  x: number;
  z: number;
  heading: number;
  radius: number;
  yieldTimer: number;
  yieldOffset: number;
  slowTimer: number;
  isBike: boolean;
  riderPivot?: THREE.Object3D;
}

interface StatePoliceUnit {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  redBar: THREE.MeshBasicMaterial;
  blueBar: THREE.MeshBasicMaterial;
  x: number;
  z: number;
  heading: number;
  speed: number;
  patrolT: number;
  pinTimer: number;
}

interface StrollingExtraNpc {
  rig: CharacterRig;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  heading: number;
  radius: number;
  speed: number;
  phase: number;
  pauseTimer: number;
  fleeTimer: number;
}

interface MovingBoat {
  group: THREE.Group;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  angle: number;
  speed: number;
  baseY: number;
  phase: number;
}

interface WildlifeActor {
  kind: 'yak' | 'goat' | 'camel' | 'cow' | 'dog' | 'deer' | 'elephant' | 'dolphin' | 'eagle';
  group: THREE.Group;
  legs: THREE.Object3D[];
  head?: THREE.Object3D;
  tail?: THREE.Object3D;
  wingL?: THREE.Object3D;
  wingR?: THREE.Object3D;
  trunk?: THREE.Object3D;
  cx: number;
  cz: number;
  radius: number;
  angle: number;
  speed: number;
  phase: number;
  baseY: number;
}

interface SparkPuff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface StateLandmarkBlip {
  name: string;
  x: number;
  z: number;
}

export interface SecondaryStateMissionDef {
  title: string;
  rewardCash: number;
  timeLimit: number;
  points: Array<{ x: number; z: number }>;
}

export interface StateWorldExtrasRig {
  landmarks: StateLandmarkBlip[];
  coldNpcAnchors: Array<{ x: number; y: number; z: number }>;
  waterfallMistOrigins: Array<{ x: number; y: number; z: number }>;
  swayingTrees: THREE.Object3D[];
  secondaryMission: SecondaryStateMissionDef;
  getDeckHeight: (x: number, z: number) => number | null;
  notifyHorn: (px: number, pz: number) => void;
  resolveTrafficPush: (x: number, z: number, radius: number) => { x: number; z: number; hit: boolean; hitPolice: boolean };
  update: (dt: number, elapsed: number, px: number, pz: number, isNight: boolean, wantedStars?: number) => { policeCaught: boolean };
  findNearbyInteractive: (px: number, pz: number) => { label: string } | null;
  triggerNearbyInteractive: (px: number, pz: number) => { message: string; isBell: boolean } | null;
  getBorderWarning: (px: number, pz: number) => string | null;
}

export interface BuildStateExtrasInput {
  group: THREE.Group;
  biome: BiomeKey;
  stateInfo: IndiaStateInfo;
  waterLevel: number;
  getHeight: (x: number, z: number) => number;
  isWater: (x: number, z: number) => boolean;
  colliders: ColliderBox[];
  spots: InteractiveSpot[];
  vehicles: WorldVehicle[];
  ownedTextures: THREE.Texture[];
  prayerFlags: THREE.Object3D[];
  textures: ProceduralTextureSet;
  spawnVehicle: (kind: VehicleKind, id: string, x: number, y: number, z: number, heading: number, color?: number) => WorldVehicle;
}

/** Build sculpted 3D road vehicles, bikes & riders for state AI traffic/convoys (cached geometries). */
function makeTrafficMesh(
  kind: 'bullet' | 'army_truck' | 'thar' | 'taxi' | 'suv' | 'truck',
): { group: THREE.Group; wheels: THREE.Object3D[]; riderPivot?: THREE.Object3D } {
  if (kind === 'bullet') {
    const g = new THREE.Group();
    const wheels: THREE.Object3D[] = [];
    const riderPivot = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.6 });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.28, metalness: 0.6 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const chassis = new THREE.Mesh(getBeveledBoxGeometry(0.32, 0.36, 1.48, 0.08, 0.03), frameMat);
    chassis.position.set(0, 0.56, 0);
    const engineFin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.32, 10), chrome);
    engineFin.position.set(0, 0.54, 0.08);
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), tankMat);
    tank.scale.set(0.84, 0.68, 1.42);
    tank.position.set(0, 0.88, 0.26);
    const seat = new THREE.Mesh(getBeveledBoxGeometry(0.3, 0.13, 0.72, 0.05, 0.02), frameMat);
    seat.position.set(0, 0.78, -0.25);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.76, 8), chrome);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.04, 0.62);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), hlMat);
    hl.position.set(0, 0.92, 0.86);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.05, 8), chrome);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.2, 0.34, -0.32);

    const rider = buildSculptedHumanFigure({
      shirtColor: 0x0f172a,
      headgear: 'helmet',
      headgearColor: 0xf97316,
      pose: 'seated_moto',
    });
    rider.group.position.set(0, 0.82, -0.14);
    rider.group.rotation.x = 0.2;

    const pack = new THREE.Mesh(
      getBeveledBoxGeometry(0.42, 0.4, 0.32, 0.05, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.75 }),
    );
    pack.position.set(0, 1.06, -0.62);
    riderPivot.add(chassis, engineFin, tank, seat, bar, hl, exhaust, rider.group, pack);

    for (const wz of [-0.66, 0.68]) {
      const wPivot = new THREE.Group();
      wPivot.position.set(0, 0.32, wz);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.09, 8, 16), tireMat);
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), chrome);
      rim.rotation.z = Math.PI / 2;
      wPivot.add(tire, rim);
      riderPivot.add(wPivot);
      wheels.push(wPivot);
    }
    g.add(riderPivot);
    return { group: g, wheels, riderPivot };
  }

  if (kind === 'army_truck' || kind === 'truck') {
    return buildSculptedTrafficTruck(kind === 'army_truck');
  }

  const built = buildSculptedTrafficCar({
    style: kind === 'thar' ? 'thar' : kind === 'suv' ? 'suv' : 'sedan',
    colorHex: kind === 'taxi' ? 0xfacc15 : kind === 'thar' ? 0xb91c1c : 0xe2e8f0,
    roofColorHex: kind === 'thar' ? 0x18181b : undefined,
    length: 3.95,
    width: 1.88,
    hasTaxiSign: kind === 'taxi',
  });
  return { group: built.group, wheels: built.wheels };
}

function makeWildlifeMesh(kind: WildlifeActor['kind']): Omit<WildlifeActor, 'cx' | 'cz' | 'radius' | 'angle' | 'speed' | 'phase' | 'baseY'> {
  const g = new THREE.Group();
  const legs: THREE.Object3D[] = [];

  if (kind === 'dolphin') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.2 });
    const belly = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.25, 6, 10), mat);
    body.rotation.x = Math.PI / 2;
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 8), mat);
    snout.rotation.x = Math.PI / 2;
    snout.position.z = 0.98;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.34), mat);
    fin.position.set(0, 0.32, 0);
    fin.rotation.x = -0.35;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.34), belly);
    tail.position.set(0, 0, -0.95);
    g.add(body, snout, fin, tail);
    return { kind, group: g, legs, tail };
  }

  if (kind === 'eagle') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 6), mat);
    body.rotation.x = Math.PI / 2;
    const wingGeo = new THREE.BoxGeometry(1.55, 0.06, 0.42);
    const wingL = new THREE.Group();
    const wl = new THREE.Mesh(wingGeo, mat);
    wl.position.x = -0.78;
    wingL.add(wl);
    const wingR = new THREE.Group();
    const wr = new THREE.Mesh(wingGeo, mat);
    wr.position.x = 0.78;
    wingR.add(wr);
    g.add(body, wingL, wingR);
    return { kind, group: g, legs, wingL, wingR };
  }

  if (kind === 'elephant') {
    const mat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.88 });
    const ivory = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 2.35), mat);
    body.position.set(0, 1.65, 0);
    const head = new THREE.Group();
    head.position.set(0, 2.05, 1.35);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.95), mat);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.78), mat);
    earL.position.set(-0.68, 0, -0.08);
    earL.rotation.y = 0.45;
    const earR = earL.clone();
    earR.position.x = 0.68;
    earR.rotation.y = -0.45;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 1.35, 8), mat);
    trunk.position.set(0, -0.68, 0.48);
    trunk.rotation.x = 0.25;
    for (const sx of [-0.28, 0.28]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.62, 6), ivory);
      tusk.position.set(sx, -0.25, 0.6);
      tusk.rotation.x = 0.95;
      head.add(tusk);
    }
    head.add(skull, earL, earR, trunk);
    const legGeo = new THREE.CylinderGeometry(0.24, 0.22, 1.15, 8);
    for (const [lx, lz] of [
      [-0.48, 0.78],
      [0.48, 0.78],
      [-0.48, -0.78],
      [0.48, -0.78],
    ]) {
      const p = new THREE.Group();
      p.position.set(lx, 1.1, lz);
      const lm = new THREE.Mesh(legGeo, mat);
      lm.position.y = -0.55;
      p.add(lm);
      g.add(p);
      legs.push(p);
    }
    g.add(body, head);
    return { kind, group: g, legs, head, trunk, wingL: earL, wingR: earR };
  }

  const palette: Record<string, number> = {
    yak: 0x292524,
    goat: 0xe7e5e4,
    camel: 0xd6a66a,
    cow: 0xf5f5f4,
    dog: 0xb45309,
    deer: 0x92400e,
  };
  const scale = kind === 'camel' ? 1.18 : kind === 'yak' ? 1.05 : kind === 'cow' ? 0.92 : kind === 'deer' ? 0.78 : kind === 'goat' ? 0.56 : 0.42;
  const bodyMat = new THREE.MeshStandardMaterial({ color: palette[kind] ?? 0x78716c, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.86, kind === 'yak' ? 0.92 : 0.68, 1.48), bodyMat);
  body.position.set(0, 1.02, 0);
  g.add(body);
  if (kind === 'camel') {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), bodyMat);
    hump.position.set(0, 1.5, -0.05);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.72), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.8 }));
    saddle.position.set(0, 1.42, -0.05);
    g.add(hump, saddle);
  }
  const head = new THREE.Group();
  head.position.set(0, kind === 'camel' ? 1.55 : kind === 'deer' ? 1.45 : 1.18, 0.76);
  if (kind === 'camel' || kind === 'deer') {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.65, 6), bodyMat);
    neck.position.set(0, 0.25, 0.15);
    neck.rotation.x = 0.35;
    head.add(neck);
  }
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.52), bodyMat);
  skull.position.set(0, kind === 'camel' || kind === 'deer' ? 0.58 : 0, 0.26);
  head.add(skull);
  if (kind === 'yak' || kind === 'cow' || kind === 'goat' || kind === 'deer') {
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 });
    for (const sx of [-0.22, 0.22]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04, kind === 'deer' ? 0.45 : 0.34, 5), hornMat);
      horn.position.set(sx, (kind === 'deer' ? 0.82 : 0.28), 0.18);
      horn.rotation.z = -sx * 2.1;
      head.add(horn);
    }
  }
  g.add(head);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.52, 5), bodyMat);
  tail.position.set(0, 1.0, -0.82);
  tail.rotation.x = kind === 'dog' ? -0.9 : 0.45;
  g.add(tail);

  const legH = kind === 'camel' ? 0.92 : 0.72;
  const legGeo = new THREE.BoxGeometry(0.16, legH, 0.16);
  for (const [lx, lz] of [
    [-0.28, 0.52],
    [0.28, 0.52],
    [-0.28, -0.52],
    [0.28, -0.52],
  ]) {
    const p = new THREE.Group();
    p.position.set(lx, legH, lz);
    const lm = new THREE.Mesh(legGeo, bodyMat);
    lm.position.y = -legH / 2;
    p.add(lm);
    g.add(p);
    legs.push(p);
  }
  g.scale.setScalar(scale);
  return { kind, group: g, legs, head, tail };
}

function addRoadRibbon(
  parent: THREE.Group,
  points: Array<{ x: number; z: number }>,
  width: number,
  closed: boolean,
  waterLevel: number,
  getHeight: (x: number, z: number) => number,
  roadMat: THREE.MeshStandardMaterial,
  bridgeMat: THREE.MeshStandardMaterial,
  railMat: THREE.MeshStandardMaterial,
  addMilestones: boolean,
  milestoneGeo: THREE.BoxGeometry,
  milestoneMat: THREE.MeshStandardMaterial,
  bridgeDecks?: BridgeDeck[],
): Array<{ x: number; y: number; z: number; dist: number; heading: number }> {
  const curvePts = points.map((p) => new THREE.Vector3(p.x, 0, p.z));
  const curve = new THREE.CatmullRomCurve3(curvePts, closed, 'catmullrom', 0.4);
  const approxLen = curve.getLength();
  const segCount = Math.max(18, Math.min(180, Math.round(approxLen / 7.5)));
  const sampled: Array<{ x: number; y: number; z: number; dist: number; heading: number }> = [];
  let accumDist = 0;
  let nextMile = 42;

  for (let i = 0; i <= segCount; i++) {
    const t = i / segCount;
    const p = curve.getPoint(t);
    const rawY = getHeight(p.x, p.z);
    const isBridge = rawY < waterLevel + 0.08;
    const y = isBridge ? waterLevel + 1.15 : rawY + 0.16;
    if (i > 0) {
      const prev = sampled[i - 1];
      accumDist += Math.hypot(p.x - prev.x, p.z - prev.z);
    }
    sampled.push({ x: p.x, y, z: p.z, dist: accumDist, heading: 0 });
  }

  for (let i = 0; i < sampled.length - 1; i++) {
    const a = sampled[i];
    const b = sampled[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) continue;
    const heading = Math.atan2(dx, dz);
    a.heading = heading;
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const overWater = getHeight(mx, mz) < waterLevel + 0.05;
    const segGeo = new THREE.BoxGeometry(width, 0.26, len + 0.85);
    const mesh = new THREE.Mesh(segGeo, overWater ? bridgeMat : roadMat);
    mesh.position.set(mx, my - 0.13, mz);
    _vA.set(a.x, a.y, a.z);
    _vB.set(b.x, b.y, b.z);
    _vDir.subVectors(_vB, _vA).normalize();
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = heading;
    const pitch = Math.asin(clamp(-(b.y - a.y) / Math.max(0.2, Math.hypot(len, b.y - a.y)), -0.45, 0.45));
    mesh.rotation.x = pitch;
    mesh.receiveShadow = true;
    parent.add(mesh);

    const isElevated = overWater || a.y > getHeight(a.x, a.z) + 0.35 || b.y > getHeight(b.x, b.z) + 0.35;
    if (isElevated && bridgeDecks) {
      bridgeDecks.push({
        cx: mx,
        cz: mz,
        halfW: width * 0.56,
        halfL: len * 0.5 + 1.15,
        cosH: Math.cos(heading),
        sinH: Math.sin(heading),
        yA: a.y,
        yB: b.y,
      });
    }

    if (overWater) {
      const rx = Math.cos(heading);
      const rz = -Math.sin(heading);
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, len + 0.4), railMat);
        rail.position.set(mx + rx * side * (width * 0.48), my + 0.55, mz + rz * side * (width * 0.48));
        rail.rotation.y = heading;
        parent.add(rail);
      }
      if (i % 3 === 0) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 5.2, 0.75), railMat);
        pier.position.set(mx, my - 2.6, mz);
        pier.rotation.y = heading;
        parent.add(pier);
      }
    } else if (addMilestones && a.dist >= nextMile) {
      nextMile += 48;
      const rx = Math.cos(heading);
      const rz = -Math.sin(heading);
      const post = new THREE.Mesh(milestoneGeo, milestoneMat);
      post.position.set(mx + rx * (width * 0.58 + 0.7), my + 0.42, mz + rz * (width * 0.58 + 0.7));
      post.rotation.y = heading;
      parent.add(post);
    }
  }
  if (sampled.length > 1) {
    sampled[sampled.length - 1].heading = sampled[sampled.length - 2].heading;
  }
  return sampled;
}

function sampleLoopAt(
  loop: Array<{ x: number; y: number; z: number; dist: number; heading: number }>,
  distFrac: number,
  outPos: THREE.Vector3,
): number {
  const total = loop[loop.length - 1].dist || 1;
  const target = (((distFrac % 1) + 1) % 1) * total;
  let lo = 0;
  let hi = loop.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (loop[mid].dist <= target) lo = mid;
    else hi = mid;
  }
  const a = loop[lo];
  const b = loop[hi];
  const span = Math.max(0.0001, b.dist - a.dist);
  const f = (target - a.dist) / span;
  outPos.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f));
  return a.heading;
}

function addArchGate(
  parent: THREE.Group,
  x: number,
  z: number,
  heading: number,
  width: number,
  height: number,
  title: string,
  subtitle: string,
  pillarHex: number,
  bg: string,
  fg: string,
  border: string,
  getHeight: (x: number, z: number) => number,
  ownedTextures: THREE.Texture[],
  colliders?: ColliderBox[],
): void {
  const y = getHeight(x, z);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = heading;
  const pMat = new THREE.MeshStandardMaterial({ color: pillarHex, roughness: 0.65 });
  const half = width * 0.5;
  for (const sx of [-half, half]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.95, height, 0.95), pMat);
    pil.position.set(sx, height * 0.5, 0);
    g.add(pil);
    if (colliders) {
      const wx = x + Math.cos(heading) * sx;
      const wz = z - Math.sin(heading) * sx;
      colliders.push({ minX: wx - 0.6, maxX: wx + 0.6, minZ: wz - 0.6, maxZ: wz + 0.6, label: title });
    }
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(width + 1.4, 2.05, 0.55), pMat);
  beam.position.set(0, height - 0.35, 0);
  g.add(beam);
  const tex = makeCanvasSign(subtitle ? [title, subtitle] : [title], bg, fg, border, 640, 160, ownedTextures);
  const sMat = new THREE.MeshBasicMaterial({ map: tex });
  const signGeo = new THREE.BoxGeometry(width + 0.9, 1.75, 0.08);
  const front = new THREE.Mesh(signGeo, sMat);
  front.position.set(0, height - 0.35, 0.29);
  const back = new THREE.Mesh(signGeo, sMat);
  back.rotation.y = Math.PI;
  back.position.set(0, height - 0.35, -0.29);
  g.add(front, back);
  parent.add(g);
}

function addCampfire(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  list: CampfireRig[],
  phase: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 });
  const logMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
    st.position.set(Math.cos(a) * 0.52, 0.1, Math.sin(a) * 0.52);
    g.add(st);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 5), logMat);
    log.rotation.z = Math.PI / 2 - 0.25;
    log.rotation.y = a;
    log.position.y = 0.18;
    g.add(log);
  }
  const flames: THREE.Mesh[] = [];
  const fCols = [0xf97316, 0xfacc15, 0xef4444];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.28 - i * 0.06, 0.72 + i * 0.14, 6),
      new THREE.MeshBasicMaterial({ color: fCols[i], transparent: true, opacity: 0.88 }),
    );
    f.position.set((i - 1) * 0.08, 0.42 + i * 0.08, 0);
    g.add(f);
    flames.push(f);
  }
  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.75, 0.06, 14),
    new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  glow.position.y = 0.03;
  g.add(glow);
  parent.add(g);
  list.push({ x, y: y + 0.5, z, flames, phase });
}

function addPrayerWheelRow(
  parent: THREE.Group,
  id: string,
  label: string,
  x: number,
  y: number,
  z: number,
  heading: number,
  count: number,
  clusters: PrayerWheelCluster[],
  spots: InteractiveSpot[],
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = heading;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.85 });
  const span = count * 0.68 + 0.6;
  const top = new THREE.Mesh(new THREE.BoxGeometry(span, 0.16, 0.48), frameMat);
  top.position.y = 1.62;
  const base = new THREE.Mesh(new THREE.BoxGeometry(span, 0.55, 0.52), frameMat);
  base.position.y = 0.28;
  g.add(top, base);
  for (const sx of [-span / 2 + 0.12, span / 2 - 0.12]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 0.16), frameMat);
    p.position.set(sx, 0.82, 0);
    g.add(p);
  }
  const wheels: THREE.Object3D[] = [];
  const wGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.66, 10);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 });
  for (let i = 0; i < count; i++) {
    const wg = new THREE.Group();
    wg.position.set((i - (count - 1) / 2) * 0.68, 1.08, 0);
    const cyl = new THREE.Mesh(wGeo, goldMat);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.14, 10), stripeMat);
    const knob = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.54), stripeMat);
    wg.add(cyl, band, knob);
    g.add(wg);
    wheels.push(wg);
  }
  parent.add(g);
  clusters.push({ id, label, x, z, wheels, spinVel: 0.4 });
  spots.push({
    id,
    kind: 'biome_stall',
    name: label,
    actionLabel: label,
    x: x + Math.sin(heading) * 1.9,
    z: z + Math.cos(heading) * 1.9,
    cost: 0,
    rewardRespect: 15,
    staminaBoost: 30,
  });
}

function addTempleBell(
  parent: THREE.Group,
  id: string,
  label: string,
  x: number,
  y: number,
  z: number,
  clusters: PrayerWheelCluster[],
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
  for (const sx of [-0.9, 0.9]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 0.22), frameMat);
    p.position.set(sx, 1.6, 0);
    g.add(p);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.24), frameMat);
  bar.position.y = 3.15;
  const pivot = new THREE.Group();
  pivot.position.y = 3.05;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), brass);
  rope.position.y = -0.35;
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.62, 12, 1, true), brass);
  bell.material.side = THREE.DoubleSide;
  bell.position.y = -0.95;
  pivot.add(rope, bell);
  g.add(bar, pivot);
  parent.add(g);
  clusters.push({ id, label, x, z, wheels: [pivot], spinVel: 0, isBell: true });
}

function addSeatedNpc(
  parent: THREE.Group,
  textures: ProceduralTextureSet,
  x: number,
  y: number,
  z: number,
  heading: number,
  topHex: number,
  isCold: boolean,
  seatedList: Array<{ rig: CharacterRig; phase: number }>,
  coldAnchors: Array<{ x: number; y: number; z: number }>,
  phase: number,
): void {
  const rig = createNpcCharacter(topHex, 0x1e293b, 0xc68642, phase % 2 === 0, textures);
  rig.group.position.set(x, y - 0.16, z);
  rig.group.rotation.y = heading;
  rig.hipGroup.position.y = 0.56;
  rig.leftThigh.rotation.x = -1.42;
  rig.rightThigh.rotation.x = -1.42;
  rig.leftShin.rotation.x = 1.38;
  rig.rightShin.rotation.x = 1.38;
  if (rig.winterCoatGroup) rig.winterCoatGroup.visible = isCold;
  parent.add(rig.group);
  seatedList.push({ rig, phase });
  if (isCold) coldAnchors.push({ x, y: y + 1.28, z });
}

export function buildStateWorldExtras(input: BuildStateExtrasInput): StateWorldExtrasRig {
  const {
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
    spawnVehicle,
  } = input;

  const rng = seededRng(hashStr(`extras_${stateInfo.id}_${biome}`));
  const isCold = biome === 'ladakh' || biome === 'kashmir';
  const landmarks: StateLandmarkBlip[] = [];
  const coldNpcAnchors: Array<{ x: number; y: number; z: number }> = [];
  const waterfallMistOrigins: Array<{ x: number; y: number; z: number }> = [];
  const swayingTrees: THREE.Object3D[] = [];
  const flappingAwnings: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const prayerClusters: PrayerWheelCluster[] = [];
  const campfires: CampfireRig[] = [];
  const seatedNpcs: Array<{ rig: CharacterRig; phase: number }> = [];
  const glowingChevrons: THREE.Mesh[] = [];
  const borderBeacons: THREE.MeshBasicMaterial[] = [];
  const rotatingRadars: THREE.Object3D[] = [];
  const waterBuoys: Array<{ mesh: THREE.Group; baseY: number; phase: number }> = [];
  const wildlife: WildlifeActor[] = [];
  const movingBoats: MovingBoat[] = [];
  const traffic: TrafficUnit[] = [];
  const bridgeDecks: BridgeDeck[] = [];
  const policeUnits: StatePoliceUnit[] = [];
  const extraWalkers: StrollingExtraNpc[] = [];

  // Shared materials
  const roadTex = createRoadRibbonTexture(ownedTextures);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -1 });
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x785a3c, roughness: 0.85 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.65 });
  const mileGeo = new THREE.BoxGeometry(0.48, 0.88, 0.22);
  const mileMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.6,
    emissive: 0x422006,
    emissiveIntensity: 0.25,
  });

  // 1. Scenic Outer Highway Ring + Station Bypass (cleanly skips airport x:-102..-58, z:-60..92)
  const ringPoints = [
    { x: -116, z: 18 },
    { x: -118, z: 108 },
    { x: -45, z: 122 },
    { x: 45, z: 128 },
    { x: 145, z: 112 },
    { x: 185, z: 22 },
    { x: 165, z: -92 },
    { x: 75, z: -156 },
    { x: -18, z: -156 },
    { x: -112, z: -118 },
    { x: -124, z: -48 },
  ];
  const outerLoop = addRoadRibbon(
    group,
    ringPoints,
    7.4,
    true,
    waterLevel,
    getHeight,
    roadMat,
    bridgeMat,
    railMat,
    true,
    mileGeo,
    mileMat,
    bridgeDecks,
  );
  // 4 Border highway spurs connecting ring out to the 4 visible checkposts
  const spurs = [
    [
      { x: -18, z: -156 },
      { x: -12, z: -225 },
      { x: 0, z: -302 },
    ],
    [
      { x: 45, z: 128 },
      { x: 24, z: 215 },
      { x: 0, z: 302 },
    ],
    [
      { x: 185, z: 22 },
      { x: 248, z: 10 },
      { x: 302, z: 0 },
    ],
    [
      { x: -124, z: -48 },
      { x: -215, z: -22 },
      { x: -302, z: 0 },
    ],
  ];
  for (const sp of spurs) {
    addRoadRibbon(group, sp, 6.2, false, waterLevel, getHeight, roadMat, bridgeMat, railMat, true, mileGeo, mileMat, bridgeDecks);
  }
  // Inner branch from south bypass into central plaza (-28, 36) & monastery/north landmark (-10, -20)
  addRoadRibbon(
    group,
    [
      { x: -45, z: 122 },
      { x: -36, z: 72 },
      { x: -28, z: 36 },
      { x: -18, z: 2 },
      { x: -10, z: -22 },
    ],
    5.4,
    false,
    waterLevel,
    getHeight,
    roadMat,
    bridgeMat,
    railMat,
    false,
    mileGeo,
    mileMat,
    bridgeDecks,
  );

  // 2. Station-Exit Welcome Gantry, Bright Direction Signboard, Glowing Chevrons & Instant Rides
  addArchGate(
    group,
    -116,
    30,
    0,
    10.4,
    6.4,
    `WELCOME TO ${stateInfo.name.toUpperCase()}`,
    `${stateInfo.landmark.toUpperCase()} · SCENIC HIGHWAY`,
    0x1d4ed8,
    '#0f172a',
    '#facc15',
    '#38bdf8',
    getHeight,
    ownedTextures,
  );
  // Direction sign right beside railway station arrival (-114, 18)
  const dirLines =
    biome === 'ladakh'
      ? ['BRO ROUTE GUIDE · LEH', '↓ LEH BAZAAR & PANGONG CAMP', '↑ KHARDUNG LA 18,380 FT', '→ SHANTI STUPA & MONASTERY']
      : [
          `${stateInfo.name.toUpperCase()} GUIDE`,
          '↓ SOUTH BYPASS TO PLAZA',
          `↑ SCENIC LOOP · ${stateInfo.capital.toUpperCase()}`,
          `→ ${stateInfo.landmark.toUpperCase()}`,
        ];
  const dirTex = makeCanvasSign(dirLines, '#facc15', '#0f172a', '#0f172a', 512, 224, ownedTextures);
  const dirGroup = new THREE.Group();
  dirGroup.position.set(-106.5, getHeight(-106.5, 22), 22);
  dirGroup.rotation.y = -Math.PI / 2.2;
  const dirBoard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 0.18), new THREE.MeshBasicMaterial({ map: dirTex }));
  dirBoard.position.y = 2.65;
  for (const sx of [-1.8, 1.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.7, 6), railMat);
    post.position.set(sx, 1.35, 0);
    dirGroup.add(post);
  }
  dirGroup.add(dirBoard);
  group.add(dirGroup);

  // Glowing animated chevron arrows leading south along bypass out of station
  const chevGeo = new THREE.ConeGeometry(0.85, 1.5, 3);
  for (let i = 0; i < 8; i++) {
    const cz = 36 + i * 9.5;
    const cx = -116.5;
    const cy = getHeight(cx, cz) + 0.24;
    const cm = new THREE.Mesh(
      chevGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, depthWrite: false }),
    );
    cm.position.set(cx, cy, cz);
    cm.rotation.x = Math.PI / 2;
    group.add(cm);
    glowingChevrons.push(cm);
  }

  // Spawn ready-to-ride bike & SUV right outside the train station so player can cruise immediately
  const stBikeY = getHeight(-108.5, 12);
  const stSuvY = getHeight(-108.5, 27);
  vehicles.push(
    spawnVehicle(
      biome === 'ladakh' || biome === 'kashmir' ? 'bullet_350' : 'superbike',
      `${stateInfo.id}_stn_bike`,
      -108.5,
      stBikeY,
      12,
      Math.PI,
      biome === 'ladakh' ? 0x18181b : 0xf97316,
    ),
    spawnVehicle(
      'thar_4x4',
      `${stateInfo.id}_stn_suv`,
      -108.5,
      stSuvY,
      27,
      Math.PI,
      biome === 'ladakh' ? 0xd97706 : 0x0284c7,
    ),
  );

  // 3. Visible Border Checkposts (Land) & Floating Hazard Buoys (Water) at ±308
  const borderEdges: Array<{ x: number; z: number; heading: number; label: string }> = [
    { x: 0, z: -306, heading: 0, label: 'NORTH' },
    { x: 0, z: 306, heading: Math.PI, label: 'SOUTH' },
    { x: 306, z: 0, heading: -Math.PI / 2, label: 'EAST' },
    { x: -306, z: 0, heading: Math.PI / 2, label: 'WEST' },
  ];
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 });
  const barrierDark = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  for (const edge of borderEdges) {
    if (isWater(edge.x, edge.z)) {
      // Maritime warning buoys across ocean boundary
      for (let off = -180; off <= 180; off += 30) {
        const bx = edge.x === 0 ? off : edge.x;
        const bz = edge.z === 0 ? off : edge.z;
        if (!isWater(bx, bz)) continue;
        const bg = new THREE.Group();
        const float = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.9, 10), redMat);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.35, 10), whiteMat);
        stripe.position.y = 0.65;
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), beaconMat);
        beacon.position.y = 1.25;
        bg.add(float, stripe, beacon);
        bg.position.set(bx, waterLevel, bz);
        group.add(bg);
        waterBuoys.push({ mesh: bg, baseY: waterLevel, phase: off * 0.1 });
        borderBeacons.push(beaconMat);
      }
    } else {
      addArchGate(
        group,
        edge.x,
        edge.z,
        edge.heading,
        12.5,
        6.2,
        isCold ? 'BRO ARMY CHECKPOST · STOP' : `${stateInfo.name.toUpperCase()} BORDER`,
        `${edge.label} SECTOR · RESTRICTED AHEAD — TURN BACK`,
        isCold ? 0x3f4f2f : 0xb91c1c,
        '#facc15',
        '#0f172a',
        '#dc2626',
        getHeight,
        ownedTextures,
      );
      // Striped boom pole & flashing beacon
      const ey = getHeight(edge.x, edge.z);
      const booth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 2.2), isCold ? new THREE.MeshStandardMaterial({ color: 0x3f4f2f, roughness: 0.8 }) : whiteMat);
      const rx = Math.cos(edge.heading);
      const rz = -Math.sin(edge.heading);
      booth.position.set(edge.x + rx * 7.8, ey + 1.4, edge.z + rz * 7.8);
      booth.rotation.y = edge.heading;
      const bMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const bLamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bMat);
      bLamp.position.set(edge.x + rx * 7.8, ey + 3.1, edge.z + rz * 7.8);
      borderBeacons.push(bMat);
      group.add(booth, bLamp);
      // Concrete jersey barriers stretching along the edge
      for (let off = -260; off <= 260; off += 18) {
        if (Math.abs(off) < 9) continue;
        const bx = edge.x === 0 ? off : edge.x;
        const bz = edge.z === 0 ? off : edge.z;
        if (isWater(bx, bz)) continue;
        const by = getHeight(bx, bz);
        const jb = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 0.75), Math.abs(off) % 36 === 0 ? barrierMat : barrierDark);
        jb.position.set(bx, by + 0.56, bz);
        jb.rotation.y = edge.heading;
        group.add(jb);
      }
    }
  }

  // Helper to build a row of traditional 3D Indian market shops & upper chawl facades
  const addBazaarRow = (cx: number, cz: number, heading: number, count: number, wallHex: number, trimHex: number, title: string) => {
    const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.78 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.62 });
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x5c3415, roughness: 0.78 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.35,
    });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const acMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
    const awningCols = [0xdc2626, 0x0284c7, 0xeab308, 0x16a34a, 0xea580c, 0x9333ea];
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 8.2;
      const sx = cx + rx * off;
      const sz = cz + rz * off;
      const sy = getHeight(sx, sz);
      const sg = new THREE.Group();
      sg.position.set(sx, sy, sz);
      sg.rotation.y = heading;
      const h = 4.6 + (i % 2) * 1.8;

      // Stepped stone foundation plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.38, 5.75), plinthMat);
      plinth.position.y = 0.19;
      plinth.castShadow = true;

      // Beveled main building shell
      const bld = new THREE.Mesh(getBeveledBoxGeometry(7.2, h - 0.34, 5.4, 0.12), wallMat);
      bld.position.y = 0.34 + (h - 0.34) * 0.5;
      bld.castShadow = true;
      bld.receiveShadow = true;

      // 4 corner structural pilasters + cornice parapet band
      for (const px of [-3.48, 3.48]) {
        for (const pz of [-2.58, 2.58]) {
          const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.42), trimMat);
          pilaster.position.set(px, h * 0.5, pz);
          sg.add(pilaster);
        }
      }
      const band = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.48, 5.8), trimMat);
      band.position.y = h - 0.18;
      // Rooftop parapet rim
      const parapetF = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.42, 0.24), trimMat);
      parapetF.position.set(0, h + 0.21, 2.62);
      const parapetB = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.42, 0.24), trimMat);
      parapetB.position.set(0, h + 0.21, -2.62);
      sg.add(plinth, bld, band, parapetF, parapetB);

      // Ground floor recessed glowing shop entrance + wooden frame + fascia signboard
      const shopFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.65, 0.28), frameMat);
      shopFrame.position.set(0, 1.52, 2.66);
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.38, 0.16), glassMat);
      door.position.set(0, 1.48, 2.75);
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.62, 0.22),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: awningCols[(i + 1) % awningCols.length],
          emissiveIntensity: 0.45,
          roughness: 0.4,
        }),
      );
      signBoard.position.set(0, 3.18, 2.82);
      sg.add(shopFrame, door, signBoard);

      // Striped sloped market awning + twin front iron support posts
      const awnColor = awningCols[i % awningCols.length];
      const awnMat = new THREE.MeshStandardMaterial({ color: awnColor, roughness: 0.72 });
      const awn = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.12, 2.15), awnMat);
      awn.position.set(0, 2.78, 3.72);
      awn.rotation.x = 0.26;
      awn.castShadow = true;
      flappingAwnings.push({ mesh: awn, phase: i * 1.1 });
      const awnTrim = new THREE.Mesh(new THREE.BoxGeometry(6.94, 0.18, 0.16), trimMat);
      awnTrim.position.set(0, 2.48, 4.74);
      sg.add(awn, awnTrim);
      for (const px of [-3.15, 3.15]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.55, 6), metalMat);
        post.position.set(px, 1.28, 4.65);
        sg.add(post);
      }

      // Side & back recessed window bays + stone chajja sunshades (360-degree depth)
      for (const sx of [-3.64, 3.64]) {
        for (const wz of [-1.2, 1.2]) {
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.28, 1.24), frameMat);
          wFrame.position.set(sx, 2.35, wz);
          const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 1.02), glassMat);
          wGlass.position.set(sx + Math.sign(sx) * 0.05, 2.35, wz);
          const chajja = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 1.48), trimMat);
          chajja.position.set(sx + Math.sign(sx) * 0.14, 3.04, wz);
          sg.add(wFrame, wGlass, chajja);
        }
      }
      for (const bx of [-1.9, 1.9]) {
        const bFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.32, 0.16), frameMat);
        bFrame.position.set(bx, 2.45, -2.72);
        const bGlass = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.08, 0.08), glassMat);
        bGlass.position.set(bx, 2.45, -2.77);
        const bChajja = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.42), trimMat);
        bChajja.position.set(bx, 3.16, -2.86);
        sg.add(bFrame, bGlass, bChajja);
      }

      // Upper balcony with vertical iron railings + twin 2nd-floor windows on taller buildings
      if (h > 5.0) {
        const balcSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 1.25), trimMat);
        balcSlab.position.set(0, 3.72, 3.32);
        const railBar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 0.08), metalMat);
        railBar.position.set(0, 4.48, 3.88);
        sg.add(balcSlab, railBar);
        for (let rxPos = -2.6; rxPos <= 2.61; rxPos += 0.65) {
          const picket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), metalMat);
          picket.position.set(rxPos, 4.12, 3.88);
          sg.add(picket);
        }
        for (const ux of [-1.65, 1.65]) {
          const uFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.32, 0.18), frameMat);
          uFrame.position.set(ux, 4.8, 2.71);
          const uGlass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.08, 0.1), glassMat);
          uGlass.position.set(ux, 4.8, 2.77);
          const uChajja = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.11, 0.46), trimMat);
          uChajja.position.set(ux, 5.52, 2.88);
          sg.add(uFrame, uGlass, uChajja);
        }
      }

      // Rooftop black water tank + split-AC outdoor condenser unit
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 1.05, 10), tankMat);
      tank.position.set(-2.1 + (i % 3) * 1.4, h + 0.52, -1.2);
      const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 0.44), acMat);
      acBox.position.set(2.55, 3.55, 2.88);
      sg.add(tank, acBox);

      group.add(sg);
      colliders.push({ minX: sx - 3.7, maxX: sx + 3.7, minZ: sz - 2.9, maxZ: sz + 2.9, maxY: sy + h, label: title });
      if (i % 2 === 0) {
        addSeatedNpc(group, textures, sx + fx * 4.4, getHeight(sx + fx * 4.4, sz + fz * 4.4), sz + fz * 4.4, heading, awningCols[(i + 2) % awningCols.length], isCold, seatedNpcs, coldNpcAnchors, i);
      }
    }
    landmarks.push({ name: title, x: cx, z: cz });
  };

  // Helper: Drive-through Mountain Rock Tunnel
  const addDriveTunnel = (x: number, z: number, heading: number, length = 22) => {
    const y = getHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = heading;
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
    const concMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    // Two tall walls + curved rock roof (wide 9.5m clearance)
    for (const sx of [-5.2, 5.2]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.4, length), concMat);
      wall.position.set(sx, 2.7, 0);
      const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(length * 0.42, 0), rockMat);
      mound.scale.set(0.85, 0.75, 1.15);
      mound.position.set(sx * 1.45, 3.8, 0);
      g.add(wall, mound);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.6, length), concMat);
    roof.position.set(0, 5.85, 0);
    const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(length * 0.48, 1), rockMat);
    cap.scale.set(1.05, 0.42, 1.08);
    cap.position.set(0, 7.6, 0);
    g.add(roof, cap);
    // Warm overhead sodium lamps
    for (let lz = -length * 0.36; lz <= length * 0.36; lz += 5.5) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.45), lampMat);
      l.position.set(0, 4.98, lz);
      g.add(l);
    }
    // 3D Portal header arches
    const pTex = makeCanvasSign(['BRO TUNNEL · HEADLIGHTS ON'], '#facc15', '#0f172a', '#0f172a', 512, 96, ownedTextures);
    const pMat = new THREE.MeshBasicMaterial({ map: pTex });
    const pSignGeo = new THREE.BoxGeometry(8.6, 1.15, 0.12);
    for (const dir of [-1, 1]) {
      const sign = new THREE.Mesh(pSignGeo, pMat);
      sign.position.set(0, 5.9, dir * (length * 0.5 + 0.09));
      if (dir < 0) sign.rotation.y = Math.PI;
      g.add(sign);
    }
    group.add(g);
    landmarks.push({ name: 'Mountain Tunnel', x, z });
  };

  // 4. LADAKH FULL OVERHAUL
  if (biome === 'ladakh') {
    landmarks.push(
      { name: 'Thiksey Monastery', x: -10, z: -26 },
      { name: 'Shanti Stupa', x: -28, z: 16 },
      { name: 'Pangong Tso Lake', x: 52, z: 22 },
    );

    // 4a. Leh Main Market / Bazaar (south along bypass road z=112)
    addArchGate(group, -12, 134, Math.PI, 11.2, 5.8, 'LEH MAIN BAZAAR', 'HANDICRAFTS · MAGGI · MOMOS', 0x7f1d1d, '#7f1d1d', '#facc15', '#f8fafc', getHeight, ownedTextures);
    addBazaarRow(-12, 146, Math.PI, 6, 0xf8fafc, 0x7f1d1d, 'Leh Main Bazaar');
    spots.push({
      id: 'ladakh_maggi_stall',
      kind: 'biome_stall',
      name: 'Leh Maggi & Momos Point',
      actionLabel: 'Eat Hot Maggi & Kahwa',
      x: -4,
      z: 141,
      cost: 0,
      rewardRespect: 25,
      staminaBoost: 100,
    });

    // 4b. Khardung La Pass Arch Gate (north scenic peak)
    addArchGate(
      group,
      -18,
      -156,
      Math.PI / 2,
      11.5,
      6.8,
      'KHARDUNG LA TOP',
      '18,380 FT · HIGHEST MOTORABLE PASS · BRO',
      0x1d4ed8,
      '#facc15',
      '#0f172a',
      '#1d4ed8',
      getHeight,
      ownedTextures,
    );
    landmarks.push({ name: 'Khardung La Top', x: -18, z: -156 });
    // White stone chorten stupa cairns flanking Khardung La
    for (const [cx, cz] of [
      [-28, -166],
      [-6, -166],
    ]) {
      const cy = getHeight(cx, cz);
      const ch = new THREE.Group();
      ch.position.set(cx, cy, cz);
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 2.6), whiteMat);
      b.position.y = 0.9;
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 1.8, 10), whiteMat);
      d.position.y = 2.6;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 }));
      sp.position.y = 4.2;
      ch.add(b, d, sp);
      group.add(ch);
    }
    spots.push({
      id: 'khardungla_cafe',
      kind: 'biome_stall',
      name: 'Rinchen Cafe (Khardung La)',
      actionLabel: 'Sip Hot Masala Tea',
      x: -18,
      z: -164,
      cost: 0,
      rewardRespect: 40,
      staminaBoost: 100,
    });

    // 4c. Mountain Rock Tunnel on NE highway
    addDriveTunnel(138, -118, -Math.PI / 4, 24);

    // 4d. Pangong Lake Camp, Wooden Pier, 2 Yellow Scooters, Tents & Campfires (x=122, z=22)
    const campX = 124;
    const campZ = 22;
    landmarks.push({ name: 'Pangong Lake Camp', x: campX, z: campZ });
    addArchGate(group, campX - 4, campZ - 14, 0, 7.6, 4.4, 'PANGONG TSO CAMP', '14,270 FT · GLAMPING & PIER', 0x0284c7, '#0f172a', '#38bdf8', '#facc15', getHeight, ownedTextures);
    // Wooden pier jutting west into Pangong Lake
    const pier = new THREE.Mesh(new THREE.BoxGeometry(14, 0.28, 3.2), bridgeMat);
    pier.position.set(campX - 16, waterLevel + 0.35, campZ);
    group.add(pier);
    bridgeDecks.push({
      cx: campX - 16,
      cz: campZ,
      halfW: 7.4,
      halfL: 1.9,
      cosH: 1,
      sinH: 0,
      yA: waterLevel + 0.5,
      yB: waterLevel + 0.5,
    });
    for (const px of [-22, -16, -10]) {
      for (const pz of [-1.25, 1.25]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 6), bridgeMat);
        leg.position.set(campX + px, waterLevel - 0.7, campZ + pz);
        group.add(leg);
      }
    }
    // 2 iconic yellow scooters on the shore
    const scootMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.3 });
    for (const sz of [campZ - 2.6, campZ + 2.6]) {
      const sx = campX - 7.5;
      const sy = getHeight(sx, sz);
      const sc = new THREE.Group();
      sc.position.set(sx, sy, sz);
      sc.rotation.y = Math.PI / 2;
      const fb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 1.45), scootMat);
      fb.position.set(0, 0.48, 0);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.18), scootMat);
      shield.position.set(0, 0.85, 0.62);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.68), barrierDark);
      seat.position.set(0, 0.82, -0.18);
      sc.add(fb, shield, seat);
      group.add(sc);
    }
    // 5 colourful glamping tents + 2 crackling campfires + seated chatting campers
    const tentCols = [0xf97316, 0x06b6d4, 0xfacc15, 0xef4444, 0x10b981];
    for (let i = 0; i < 5; i++) {
      const tx = campX + 5 + (i % 2) * 8.5;
      const tz = campZ - 14 + i * 7.2;
      const ty = getHeight(tx, tz);
      const tent = new THREE.Mesh(
        new THREE.ConeGeometry(2.6, 2.9, 6),
        new THREE.MeshStandardMaterial({ color: tentCols[i], roughness: 0.82 }),
      );
      tent.position.set(tx, ty + 1.45, tz);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 0.15), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
      flap.position.set(tx - 2.1, ty + 0.82, tz);
      flap.rotation.y = Math.PI / 2;
      group.add(tent, flap);
    }
    addCampfire(group, campX + 1.2, getHeight(campX + 1.2, campZ), campZ, campfires, 0.4);
    addCampfire(group, campX + 2.4, getHeight(campX + 2.4, campZ + 12), campZ + 12, campfires, 2.1);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const nx = campX + 1.2 + Math.cos(a) * 2.1;
      const nz = campZ + Math.sin(a) * 2.1;
      const ny = getHeight(nx, nz);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 0.45), bridgeMat);
      bench.position.set(nx, ny + 0.18, nz);
      bench.rotation.y = Math.atan2(campX + 1.2 - nx, campZ - nz);
      group.add(bench);
      addSeatedNpc(group, textures, nx, ny, nz, bench.rotation.y, tentCols[i], true, seatedNpcs, coldNpcAnchors, i + 1);
    }

    // 4e. Indian Army High-Altitude Base / Checkpost (east at x=196, z=-22)
    const ax = 196;
    const az = -22;
    const ay = getHeight(ax, az);
    landmarks.push({ name: 'Indian Army Base', x: ax, z: az });
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3f4f2f, roughness: 0.85 });
    const camoMat = new THREE.MeshStandardMaterial({ color: 0x4d5d3b, roughness: 0.9 });
    addArchGate(group, ax - 10, az, Math.PI / 2, 10, 5.2, 'INDIAN ARMY BASE', 'LADAKH SCOUTS · HIMALAYAN SECTOR', 0x3f4f2f, '#3f4f2f', '#fef08a', '#facc15', getHeight, ownedTextures);
    for (const bz of [-8, 0, 8]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.2, 4.8), camoMat);
      bar.position.set(ax + 6, ay + 1.6, az + bz);
      group.add(bar);
      colliders.push({ minX: ax + 1.2, maxX: ax + 10.8, minZ: az + bz - 2.4, maxZ: az + bz + 2.4, maxY: ay + 3.2, label: 'Army Barracks' });
    }
    // Watchtower + rotating radar + Tiranga waving flag
    const wt = new THREE.Mesh(new THREE.BoxGeometry(3.2, 9.5, 3.2), oliveMat);
    wt.position.set(ax - 2, ay + 4.75, az - 10);
    const radar = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.25, 0.45, 10), whiteMat);
    radar.rotation.x = Math.PI / 3;
    radar.position.set(ax - 2, ay + 10.6, az - 10);
    group.add(wt, radar);
    rotatingRadars.push(radar);
    const fpole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 10.5, 6), whiteMat);
    fpole.position.set(ax - 2, ay + 5.25, az + 9);
    const flagCols = [0xf97316, 0xffffff, 0x16a34a];
    const tFlag = new THREE.Group();
    tFlag.position.set(ax - 2, ay + 9.4, az + 9);
    const flagSegGeo = new THREE.BoxGeometry(1.08, 0.62, 0.05);
    for (let fi = 0; fi < 3; fi++) {
      const bandMat = new THREE.MeshStandardMaterial({ color: flagCols[fi], roughness: 0.72 });
      for (let ws = 0; ws < 3; ws++) {
        const st = new THREE.Mesh(flagSegGeo, bandMat);
        st.position.set(0.55 + ws * 1.05, 0.62 - fi * 0.62, ws === 1 ? 0.06 : -0.02);
        st.rotation.y = ws === 1 ? -0.14 : 0.14;
        tFlag.add(st);
      }
    }
    const chakra = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.032, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }),
    );
    chakra.position.set(1.6, 0, 0.06);
    tFlag.add(chakra);
    group.add(fpole, tFlag);
    prayerFlags.push(tFlag);

    // 4f. Walk-In Monastery Prayer Hall (open courtyard in front of Thiksey Monastery at -10, -20)
    const hx = -10;
    const hz = -19;
    const hy = getHeight(hx, hz);
    const hall = new THREE.Group();
    hall.position.set(hx, hy, hz);
    const hMaroon = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 });
    const hGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.26, metalness: 0.85 });
    const hFloor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.25, 7.2), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 }));
    hFloor.position.y = 0.12;
    const hRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 8.0), hMaroon);
    hRoof.position.y = 4.4;
    const hBack = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 0.35), hMaroon);
    hBack.position.set(0, 2.2, -3.45);
    hall.add(hFloor, hRoof, hBack);
    for (const sx of [-4.05, 4.05]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 7.0), whiteMat);
      sw.position.set(sx, 2.2, 0);
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.2, 8), hMaroon);
      pil.position.set(sx * 0.65, 2.2, 3.2);
      hall.add(sw, pil);
    }
    // Golden altar & flickering butter lamps inside!
    const altar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.15, 1.25), hGold);
    altar.position.set(0, 0.82, -2.5);
    const statue = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.85, 8), hGold);
    statue.position.set(0, 2.25, -2.55);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 6, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    halo.position.set(0, 2.65, -2.75);
    hall.add(altar, statue, halo);
    for (let li = -2; li <= 2; li++) {
      addCampfire(hall, li * 0.62, 1.38, -1.95, campfires, li * 0.9);
    }
    // Scale down the inner butter-lamp flames neatly
    for (let k = campfires.length - 5; k < campfires.length; k++) {
      if (campfires[k]) {
        for (const fm of campfires[k].flames) fm.scale.setScalar(0.32);
        campfires[k].x = hx + campfires[k].x;
        campfires[k].y = hy + 1.55;
        campfires[k].z = hz - 1.95;
      }
    }
    group.add(hall);
    // Only side/back colliders so the player can walk straight inside!
    colliders.push(
      { minX: hx - 4.3, maxX: hx + 4.3, minZ: hz - 3.7, maxZ: hz - 3.1, label: 'Prayer Hall Wall' },
      { minX: hx - 4.3, maxX: hx - 3.8, minZ: hz - 3.6, maxZ: hz + 3.5, label: 'Prayer Hall Wall' },
      { minX: hx + 3.8, maxX: hx + 4.3, minZ: hz - 3.6, maxZ: hz + 3.5, label: 'Prayer Hall Wall' },
    );

    // 4g. Interactive Spinning Golden Prayer Wheels (Shanti Stupa & Monastery)
    addPrayerWheelRow(group, 'pw_stupa', 'Spin Prayer Wheels (Stupa)', -28, getHeight(-28, 23), 23, 0, 6, prayerClusters, spots);
    addPrayerWheelRow(group, 'pw_monastery', 'Spin Prayer Wheels (Gompa)', -10, getHeight(-10, -14.2), -14.2, 0, 6, prayerClusters, spots);
  } else {
    // 5. UNIQUE PER-STATE SIGNATURE LANDMARKS (so shared biomes feel distinct!)
    const sid = stateInfo.id;
    const hubX = 18;
    const hubZ = 142;
    const northX = -18;
    const northZ = -156;
    if (biome === 'kashmir') {
      addBazaarRow(hubX, hubZ, Math.PI, 5, 0xf5f5f4, 0x7c2d12, sid === 'hp' ? 'Shimla Mall Road' : sid === 'uttarakhand' ? 'Rishikesh Bazaar' : 'Lal Chowk Bazaar');
      addArchGate(group, northX, northZ, Math.PI / 2, 11.4, 6.4, sid === 'hp' ? 'ROHTANG & CHRIST RIDGE' : sid === 'uttarakhand' ? 'KEDARNATH & RISHIKESH' : 'GULMARG SNOW PASS', 'HIMALAYAN SCENIC OUTPOST', 0x0f766e, '#0f172a', '#fde047', '#38bdf8', getHeight, ownedTextures);
      addTempleBell(group, 'bell_north', 'Ring Mountain Temple Bell', northX, getHeight(northX, northZ - 8), northZ - 8, prayerClusters);
      addCampfire(group, hubX - 18, getHeight(hubX - 18, hubZ - 10), hubZ - 10, campfires, 0.7);
      addDriveTunnel(138, -118, -Math.PI / 4, 22);
      waterfallMistOrigins.push({ x: 32, y: Math.max(0.5, getHeight(32, -72)), z: -72 });
      landmarks.push({ name: sid === 'hp' ? 'Rohtang Ridge' : sid === 'uttarakhand' ? 'Kedarnath Arch' : 'Gulmarg Pass', x: northX, z: northZ });
    } else if (biome === 'rajasthan') {
      addBazaarRow(hubX, hubZ, Math.PI, 5, 0xfda4af, 0xfef3c7, sid === 'gujarat' ? 'Rann Utsav Craft Bazaar' : 'Johari & Amber Bazaar');
      addArchGate(group, northX, northZ, Math.PI / 2, 11.8, 6.6, sid === 'gujarat' ? 'WHITE RANN OF KUTCH' : 'THAR DESERT CAMEL CAMP', 'ROYAL HERITAGE ROUTE', 0xbe185d, '#881337', '#fef08a', '#facc15', getHeight, ownedTextures);
      addCampfire(group, northX + 8, getHeight(northX + 8, northZ + 8), northZ + 8, campfires, 1.2);
      landmarks.push({ name: sid === 'gujarat' ? 'White Rann Arch' : 'Thar Camel Camp', x: northX, z: northZ });
    } else if (biome === 'goa' || biome === 'kerala' || biome === 'mumbai') {
      addBazaarRow(-12, hubZ, Math.PI, 5, 0xfef3c7, 0x0284c7, biome === 'goa' ? 'Anjuna Beach Shacks' : biome === 'kerala' ? 'Kochi Spice Market' : 'Kala Ghoda Promenade');
      addCampfire(group, 14, getHeight(14, hubZ - 8), hubZ - 8, campfires, 0.9);
      addArchGate(group, -12, hubZ - 12, Math.PI, 10.6, 5.4, `${stateInfo.capital.toUpperCase()} SEAFRONT`, 'COASTAL BOULEVARD', 0x0284c7, '#0c4a6e', '#7dd3fc', '#facc15', getHeight, ownedTextures);
    } else if (biome === 'northeast') {
      addBazaarRow(hubX, hubZ, Math.PI, 4, 0xd6d3d1, 0x166534, `${stateInfo.capital} Highland Market`);
      addPrayerWheelRow(group, 'pw_ne', 'Spin Monastery Wheels', northX, getHeight(northX, northZ + 8), northZ + 8, 0, 5, prayerClusters, spots);
      waterfallMistOrigins.push({ x: 32, y: Math.max(0.5, getHeight(32, -62)), z: -62 });
      landmarks.push({ name: 'Misty Waterfall', x: 32, z: -62 });
    } else {
      addBazaarRow(hubX, hubZ, Math.PI, 5, 0xfef3c7, 0xb45309, `${stateInfo.capital} Heritage Bazaar`);
      addTempleBell(group, 'bell_hub', 'Ring Heritage Temple Bell', hubX - 18, getHeight(hubX - 18, hubZ - 10), hubZ - 10, prayerClusters);
      addArchGate(group, northX, northZ, Math.PI / 2, 11.4, 6.2, `${stateInfo.name.toUpperCase()} HIGHWAY`, stateInfo.landmark.toUpperCase(), 0xb45309, '#451a03', '#fde047', '#f59e0b', getHeight, ownedTextures);
      landmarks.push({ name: `${stateInfo.name} Gate`, x: northX, z: northZ });
    }
  }

  // Additional per-state sub-landmarks for shared Ladakh biome (Sikkim & Arunachal)
  if (stateInfo.id === 'sikkim') {
    addArchGate(group, 148, 92, -Math.PI / 3, 10.2, 5.8, 'MG MARG · GANGTOK', 'SIKKIM CABLE CAR & RIDGE', 0x0f766e, '#134e4a', '#fde047', '#5eead4', getHeight, ownedTextures);
    landmarks.push({ name: 'Gangtok MG Marg', x: 148, z: 92 });
  } else if (stateInfo.id === 'arunachal') {
    addArchGate(group, 148, 92, -Math.PI / 3, 10.2, 5.8, 'SELA PASS · TAWANG', '13,700 FT · ARUNACHAL PRADESH', 0x991b1b, '#7f1d1d', '#facc15', '#38bdf8', getHeight, ownedTextures);
    landmarks.push({ name: 'Sela Pass Gate', x: 148, z: 92 });
  }

  // 6. Outer-Ring Scenic Clusters (trees, village huts, boulders & swaying foliage across r = 135..285)
  const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const leafHex =
    biome === 'ladakh'
      ? 0x4d7c0f
      : biome === 'kashmir'
        ? 0x14532d
        : biome === 'rajasthan'
          ? 0x65a30d
          : 0x15803d;
  const leafMat = new THREE.MeshStandardMaterial({ color: leafHex, roughness: 0.85 });
  const hutWallMat = new THREE.MeshStandardMaterial({ color: biome === 'rajasthan' ? 0xfed7aa : 0xf1f5f9, roughness: 0.85 });
  const hutRoofMat = new THREE.MeshStandardMaterial({ color: biome === 'ladakh' ? 0x7f1d1d : 0x9a3412, roughness: 0.82 });
  const treeTrunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 3.6, 6);
  const buildThreeTierPineGeo = (): THREE.BufferGeometry => {
    const pos: number[] = [];
    const norm: number[] = [];
    const tiers = [
      { r: 2.15, h: 2.7, y: -1.1 },
      { r: 1.65, h: 2.4, y: 0.45 },
      { r: 1.12, h: 2.1, y: 1.85 },
    ];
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
  const treeCrownGeo = isCold ? buildThreeTierPineGeo() : new THREE.DodecahedronGeometry(2.1, 0);
  let placedTrees = 0;
  let placedHuts = 0;
  for (let i = 0; i < 240 && (placedTrees < 75 || placedHuts < 18); i++) {
    const ang = rng() * Math.PI * 2;
    const rad = 148 + rng() * 140;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (Math.abs(tx) > 292 || Math.abs(tz) > 292 || isWater(tx, tz)) continue;
    // Stay clear of key landmarks & roads
    if (Math.hypot(tx + 18, tz + 156) < 22 || Math.hypot(tx + 12, tz - 146) < 28 || Math.hypot(tx - 196, tz + 22) < 24) continue;
    const ty = getHeight(tx, tz);
    if (ty > 42) continue;
    if (placedHuts < 18 && i % 11 === 0) {
      const hg = new THREE.Group();
      hg.position.set(tx, ty, tz);
      hg.rotation.y = rng() * Math.PI * 2;
      const hb = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.0, 4.0), hutWallMat);
      hb.position.y = 1.5;
      const hr = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 4), hutRoofMat);
      hr.rotation.y = Math.PI / 4;
      hr.position.y = 3.85;
      hg.add(hb, hr);
      group.add(hg);
      placedHuts++;
    } else if (placedTrees < 75) {
      const tg = new THREE.Group();
      const sc = 0.8 + rng() * 0.7;
      tg.position.set(tx, ty, tz);
      tg.scale.setScalar(sc);
      const tr = new THREE.Mesh(treeTrunkGeo, treeTrunkMat);
      tr.position.y = 1.8;
      const cr = new THREE.Mesh(treeCrownGeo, leafMat);
      cr.position.y = isCold ? 4.8 : 4.2;
      tg.add(tr, cr);
      group.add(tg);
      if (swayingTrees.length < 38) swayingTrees.push(tg);
      placedTrees++;
    }
  }

  // 7. Moving AI State Traffic & Convoys on the Outer Scenic Highway Ring
  const trafficKinds: Array<'bullet' | 'army_truck' | 'thar' | 'taxi' | 'suv' | 'truck'> =
    biome === 'ladakh'
      ? ['bullet', 'bullet', 'bullet', 'army_truck', 'army_truck', 'thar', 'suv', 'bullet']
      : biome === 'kashmir'
        ? ['thar', 'army_truck', 'bullet', 'suv', 'taxi', 'truck']
        : ['taxi', 'suv', 'truck', 'thar', 'taxi', 'suv'];
  for (let i = 0; i < trafficKinds.length; i++) {
    const k = trafficKinds[i];
    const built = makeTrafficMesh(k);
    // Keep the 3 Ladakh Bullets in a tight biker-squad formation!
    const baseT =
      biome === 'ladakh' && i < 3
        ? 0.08 + i * 0.011
        : biome === 'ladakh' && (i === 3 || i === 4)
          ? 0.52 + (i - 3) * 0.018
          : (i / trafficKinds.length + 0.14) % 1;
    const laneOffset = i % 2 === 0 ? 1.85 : -1.85;
    const speed = k === 'bullet' ? 14.5 : k === 'army_truck' || k === 'truck' ? 9.2 : 12.2;
    const initH = sampleLoopAt(outerLoop, baseT, _vA);
    const ix = _vA.x + Math.cos(initH) * laneOffset;
    const iz = _vA.z - Math.sin(initH) * laneOffset;
    built.group.position.set(ix, _vA.y, iz);
    built.group.rotation.y = initH;
    group.add(built.group);
    traffic.push({
      group: built.group,
      wheels: built.wheels,
      t: baseT,
      speed,
      laneOffset,
      x: ix,
      z: iz,
      heading: initH,
      radius: k === 'bullet' ? 1.15 : k === 'army_truck' || k === 'truck' ? 2.4 : 1.85,
      yieldTimer: 0,
      yieldOffset: 0,
      slowTimer: 0,
      isBike: k === 'bullet',
      riderPivot: built.riderPivot,
    });
  }

  // 7b. Two Patrolling State Police SUVs (sculpted 3D SUVs; cruise calmly; chase when wantedStars > 0)
  const polStripeMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38 });
  for (let i = 0; i < 2; i++) {
    const builtPol = buildSculptedTrafficCar({
      style: 'suv',
      colorHex: 0xf8fafc,
      roofColorHex: 0xf8fafc,
      length: 4.35,
      width: 2.02,
    });
    const pg = builtPol.group;
    const stripe = new THREE.Mesh(getBeveledBoxGeometry(1.94, 0.14, 3.3, 0.04, 0.015), polStripeMat);
    stripe.position.set(0, 0.68, -0.05);
    const redBar = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const blueBar = new THREE.MeshBasicMaterial({ color: 0x1e3a8a });
    const rLamp = new THREE.Mesh(getBeveledBoxGeometry(0.55, 0.14, 0.22, 0.04, 0.018), redBar);
    rLamp.position.set(-0.34, 1.56, 0.05);
    const bLamp = new THREE.Mesh(getBeveledBoxGeometry(0.55, 0.14, 0.22, 0.04, 0.018), blueBar);
    bLamp.position.set(0.34, 1.56, 0.05);
    pg.add(stripe, rLamp, bLamp);
    const pT = i === 0 ? 0.26 : 0.72;
    const ph = sampleLoopAt(outerLoop, pT, _vA);
    pg.position.set(_vA.x, _vA.y, _vA.z);
    pg.rotation.y = ph;
    group.add(pg);
    policeUnits.push({
      group: pg,
      wheels: builtPol.wheels,
      redBar,
      blueBar,
      x: _vA.x,
      z: _vA.z,
      heading: ph,
      speed: 10.5,
      patrolT: pT,
      pinTimer: 0,
    });
  }

  // 7c. Extra Strolling Locals & Tourists across the expanded bazaars, station plaza & landmarks
  const walkerPalette =
    biome === 'ladakh' || biome === 'kashmir'
      ? [0x7f1d1d, 0xd97706, 0x0f766e, 0x1e3a8a, 0x991b1b, 0x334155]
      : biome === 'goa' || biome === 'mumbai'
        ? [0x0ea5e9, 0xf43f5e, 0xfacc15, 0x10b981, 0xf97316, 0xffffff]
        : biome === 'rajasthan'
          ? [0xe11d48, 0xf59e0b, 0xd946ef, 0x0284c7, 0x16a34a, 0xea580c]
          : [0xf59e0b, 0x0f766e, 0xf8fafc, 0xdc2626, 0x2563eb, 0x15803d];
  const walkerHubs: Array<{ x: number; z: number; r: number }> = [
    { x: -112, z: 28, r: 9 },
    { x: -112, z: 8, r: 8 },
    { x: -46, z: 24, r: 10 },
    { x: -46, z: 38, r: 10 },
    { x: -24, z: 40, r: 11 },
    { x: 120, z: 24, r: 11 },
    { x: -16, z: -152, r: 8 },
  ];
  for (let i = 0; i < 14; i++) {
    const lm = landmarks[i % Math.max(1, landmarks.length)];
    const hub = i < walkerHubs.length * 2 ? walkerHubs[i % walkerHubs.length] : lm ? { x: lm.x, z: lm.z, r: 10 } : walkerHubs[0];
    const ang = rng() * Math.PI * 2;
    const sx = hub.x + Math.cos(ang) * (2.5 + rng() * (hub.r * 0.65));
    const sz = hub.z + Math.sin(ang) * (2.5 + rng() * (hub.r * 0.65));
    if (isWater(sx, sz)) continue;
    const topHex = walkerPalette[i % walkerPalette.length];
    const rig = createNpcCharacter(topHex, 0x1e293b, 0xc68642, i % 2 === 0, textures);
    const sy = getHeight(sx, sz);
    rig.group.position.set(sx, sy, sz);
    group.add(rig.group);
    extraWalkers.push({
      rig,
      homeX: hub.x,
      homeZ: hub.z,
      x: sx,
      z: sz,
      targetX: sx,
      targetZ: sz,
      heading: ang,
      radius: hub.r,
      speed: 1.45 + rng() * 0.85,
      phase: rng() * 6.28,
      pauseTimer: rng() * 2.0,
      fleeTimer: 0,
    });
  }

  // 8. Moving Boats on Pangong Lake / Dal Lake / Backwaters / Coast
  const boatHullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const boatTrimMat = new THREE.MeshStandardMaterial({ color: biome === 'ladakh' ? 0xf97316 : 0x0284c7, roughness: 0.55 });
  const boatConfigs =
    biome === 'ladakh'
      ? [
          { cx: 52, cz: 20, rx: 32, rz: 16, speed: 0.14 },
          { cx: 56, cz: 24, rx: 20, rz: 10, speed: -0.18 },
        ]
      : [
          { cx: 48, cz: 10, rx: 26, rz: 18, speed: 0.12 },
          { cx: 64, cz: -14, rx: 18, rz: 24, speed: -0.15 },
        ];
  for (let i = 0; i < boatConfigs.length; i++) {
    const bc = boatConfigs[i];
    if (!isWater(bc.cx + bc.rx, bc.cz) && !isWater(bc.cx, bc.cz)) continue;
    const bg = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 4.4), boatHullMat);
    hull.position.y = 0.22;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 2.2), boatTrimMat);
    canopy.position.set(0, 1.35, -0.2);
    bg.add(hull, canopy);
    group.add(bg);
    movingBoats.push({
      group: bg,
      cx: bc.cx,
      cz: bc.cz,
      rx: bc.rx,
      rz: bc.rz,
      angle: i * Math.PI,
      speed: bc.speed,
      baseY: waterLevel + 0.06,
      phase: i * 1.7,
    });
  }

  // 9. Animated Indian Wildlife (biome-specific!)
  const spawnAnimal = (kind: WildlifeActor['kind'], cx: number, cz: number, radius: number, speed: number, baseY = 0) => {
    const built = makeWildlifeMesh(kind);
    group.add(built.group);
    wildlife.push({
      ...built,
      cx,
      cz,
      radius,
      angle: rng() * Math.PI * 2,
      speed,
      phase: rng() * 6.28,
      baseY,
    });
  };
  if (biome === 'ladakh') {
    for (let i = 0; i < 6; i++) spawnAnimal('yak', 30 + (i - 2.5) * 26, 76 + (i % 2) * 18, 8 + rng() * 6, 0.22 + rng() * 0.12);
    for (let i = 0; i < 5; i++) spawnAnimal('goat', -52 + i * 28, -82 - (i % 2) * 22, 7 + rng() * 5, 0.34 + rng() * 0.14);
    for (let i = 0; i < 4; i++) spawnAnimal('eagle', (i - 1.5) * 75, (i % 2 === 0 ? -40 : 60), 42 + rng() * 24, 0.28 + rng() * 0.1, 46 + rng() * 18);
  } else if (biome === 'kashmir') {
    for (let i = 0; i < 4; i++) spawnAnimal('yak', 24 + i * 24, 72, 9, 0.22);
    for (let i = 0; i < 4; i++) spawnAnimal('deer', -48 + i * 32, -88, 12, 0.32);
    for (let i = 0; i < 3; i++) spawnAnimal('eagle', 0, -20, 58, 0.26, 52 + i * 8);
  } else if (biome === 'rajasthan') {
    for (let i = 0; i < 6; i++) spawnAnimal('camel', -40 + i * 34, 82 + (i % 2) * 32, 16 + rng() * 8, 0.18 + rng() * 0.08);
    for (let i = 0; i < 3; i++) spawnAnimal('eagle', 40, -30, 54, 0.25, 48);
  } else if (biome === 'goa' || biome === 'kerala' || biome === 'mumbai') {
    for (let i = 0; i < 4; i++) {
      const dx = biome === 'kerala' ? 18 : 118 + i * 18;
      const dz = -40 + i * 34;
      if (isWater(dx, dz)) spawnAnimal('dolphin', dx, dz, 14, 0.45 + rng() * 0.2, waterLevel);
    }
    if (biome === 'kerala') {
      spawnAnimal('elephant', -46, 98, 10, 0.16);
      spawnAnimal('elephant', 72, 108, 11, 0.14);
    }
  } else if (biome === 'northeast') {
    spawnAnimal('elephant', -44, 92, 12, 0.15);
    spawnAnimal('elephant', 68, 96, 12, 0.14);
    for (let i = 0; i < 4; i++) spawnAnimal('deer', -24 + i * 28, -96, 11, 0.3);
  } else {
    for (let i = 0; i < 5; i++) spawnAnimal('cow', -42 + i * 28, 92 + (i % 2) * 18, 9, 0.16);
    for (let i = 0; i < 4; i++) spawnAnimal('dog', -18 + i * 18, 118, 7, 0.42);
  }

  // 10. Pooled Campfire Sparks & Rising Smoke Puffs (zero per-frame alloc)
  const sparkCount = Math.min(42, campfires.length * 6);
  const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const sparkMesh = sparkCount > 0 ? new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount) : null;
  if (sparkMesh) {
    sparkMesh.frustumCulled = false;
    group.add(sparkMesh);
  }
  const sparks: SparkPuff[] = [];
  for (let i = 0; i < sparkCount; i++) {
    sparks.push({ x: 0, y: -99, z: 0, vx: 0, vy: 1, vz: 0, life: rng(), maxLife: 1.2 + rng() * 0.9, scale: 1 });
  }

  const loopTotalLen = outerLoop[outerLoop.length - 1].dist || 1;

  // 11. Secondary Expanded-Map State Dispatch Mission (beacon right outside the station exit plaza)
  const secondaryByBiome: Record<BiomeKey, SecondaryStateMissionDef> = {
    ladakh: {
      title: 'Khardung La Army Supply Run',
      rewardCash: 7500,
      timeLimit: 195,
      points: [
        { x: -46, z: 32 },
        { x: 45, z: 126 },
        { x: 128, z: 22 },
        { x: 138, z: -118 },
        { x: -18, z: -156 },
      ],
    },
    kashmir: {
      title: 'Gulmarg Valley Medevac Express',
      rewardCash: 7000,
      timeLimit: 185,
      points: [
        { x: -118, z: 108 },
        { x: 45, z: 126 },
        { x: 182, z: 22 },
        { x: 75, z: -154 },
        { x: -18, z: -156 },
      ],
    },
    rajasthan: {
      title: 'Thar Heritage Caravan Run',
      rewardCash: 7000,
      timeLimit: 185,
      points: [
        { x: -118, z: 106 },
        { x: 145, z: 110 },
        { x: 184, z: 22 },
        { x: 162, z: -90 },
        { x: -18, z: -154 },
      ],
    },
    goa: {
      title: 'Goa Coastal Rescue Sprint',
      rewardCash: 6800,
      timeLimit: 180,
      points: [
        { x: -45, z: 120 },
        { x: 45, z: 126 },
        { x: 145, z: 110 },
        { x: 75, z: -154 },
        { x: -112, z: -116 },
      ],
    },
    kerala: {
      title: 'Backwater Spice Express',
      rewardCash: 6800,
      timeLimit: 180,
      points: [
        { x: -118, z: 106 },
        { x: 45, z: 126 },
        { x: 182, z: 22 },
        { x: 75, z: -154 },
        { x: -112, z: -116 },
      ],
    },
    varanasi: {
      title: 'Ganga Aarti Relic Delivery',
      rewardCash: 6500,
      timeLimit: 175,
      points: [
        { x: -45, z: 120 },
        { x: 45, z: 126 },
        { x: 162, z: -90 },
        { x: -18, z: -154 },
        { x: -24, z: 28 },
      ],
    },
    mumbai: {
      title: 'Marine Drive Stunt Dash',
      rewardCash: 7200,
      timeLimit: 175,
      points: [
        { x: -118, z: 106 },
        { x: 45, z: 126 },
        { x: 145, z: 110 },
        { x: 162, z: -90 },
        { x: -112, z: -116 },
      ],
    },
    northeast: {
      title: 'Highland Tea Convoy Run',
      rewardCash: 7200,
      timeLimit: 190,
      points: [
        { x: -45, z: 120 },
        { x: 145, z: 110 },
        { x: 182, z: 22 },
        { x: 75, z: -154 },
        { x: -18, z: -154 },
      ],
    },
    punjab: {
      title: 'GT Road Golden Corridor Relay',
      rewardCash: 6800,
      timeLimit: 180,
      points: [
        { x: -118, z: 106 },
        { x: 45, z: 126 },
        { x: 145, z: 110 },
        { x: 75, z: -154 },
        { x: -18, z: -154 },
      ],
    },
    kolkata: {
      title: 'Howrah Heritage Express Run',
      rewardCash: 6800,
      timeLimit: 180,
      points: [
        { x: -45, z: 120 },
        { x: 45, z: 126 },
        { x: 182, z: 22 },
        { x: 162, z: -90 },
        { x: -112, z: -116 },
      ],
    },
    hyderabad: {
      title: 'Charminar Deccan Dispatch',
      rewardCash: 6800,
      timeLimit: 180,
      points: [
        { x: -118, z: 106 },
        { x: 145, z: 110 },
        { x: 182, z: 22 },
        { x: 75, z: -154 },
        { x: -18, z: -154 },
      ],
    },
  };
  const secondaryMission = secondaryByBiome[biome] ?? {
    title: `${stateInfo.shortName} Grand Highway Dispatch`,
    rewardCash: 6800,
    timeLimit: 185,
    points: [
      { x: -118, z: 106 },
      { x: 45, z: 126 },
      { x: 182, z: 22 },
      { x: -18, z: -154 },
    ],
  };
  const m2x = -106;
  const m2z = 38;
  const m2y = Math.max(waterLevel + 0.15, getHeight(m2x, m2z));
  const m2Group = new THREE.Group();
  m2Group.position.set(m2x, m2y + 0.08, m2z);
  const m2Ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.17, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9 }),
  );
  m2Ring.rotation.x = Math.PI / 2;
  const m2Beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.72, 6.2, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
  );
  m2Beam.position.y = 3.1;
  m2Group.add(m2Ring, m2Beam);
  group.add(m2Group);
  spots.push({
    id: 'biome_mission_2',
    kind: 'biome_mission',
    name: secondaryMission.title,
    actionLabel: `Start Dispatch ($${secondaryMission.rewardCash.toLocaleString()})`,
    x: m2x,
    z: m2z,
    cost: 0,
    rewardRespect: 140,
    staminaBoost: 0,
  });

  const getDeckHeight = (x: number, z: number): number | null => {
    let best: number | null = null;
    for (let i = 0; i < bridgeDecks.length; i++) {
      const d = bridgeDecks[i];
      const dx = x - d.cx;
      const dz = z - d.cz;
      if (Math.abs(dx) > d.halfW + d.halfL || Math.abs(dz) > d.halfW + d.halfL) continue;
      // Rotate world delta into segment local frame (localX = right, localZ = forward)
      const lx = dx * d.cosH - dz * d.sinH;
      const lz = dx * d.sinH + dz * d.cosH;
      if (Math.abs(lx) <= d.halfW && Math.abs(lz) <= d.halfL) {
        const u = clamp(lz / (d.halfL * 2) + 0.5, 0, 1);
        const y = d.yA + (d.yB - d.yA) * u;
        if (best === null || y > best) best = y;
      }
    }
    return best;
  };

  return {
    landmarks,
    coldNpcAnchors,
    waterfallMistOrigins,
    swayingTrees,
    secondaryMission,
    getDeckHeight,
    notifyHorn: (hx, hz) => {
      for (let i = 0; i < traffic.length; i++) {
        const tu = traffic[i];
        if (Math.hypot(tu.x - hx, tu.z - hz) < 24) {
          tu.yieldTimer = 3.2;
          tu.slowTimer = Math.max(tu.slowTimer, 1.4);
        }
      }
      for (let i = 0; i < extraWalkers.length; i++) {
        const w = extraWalkers[i];
        const dx = w.x - hx;
        const dz = w.z - hz;
        const dist = Math.hypot(dx, dz);
        if (dist < 14 && dist > 0.05) {
          w.fleeTimer = 2.0;
          w.pauseTimer = 0;
          w.targetX = w.x + (dx / dist) * 6.5;
          w.targetZ = w.z + (dz / dist) * 6.5;
        }
      }
    },
    resolveTrafficPush: (x, z, radius) => {
      let nx = x;
      let nz = z;
      let hit = false;
      let hitPolice = false;
      for (let i = 0; i < traffic.length; i++) {
        const tu = traffic[i];
        const minD = radius + tu.radius;
        const dx = nx - tu.x;
        const dz = nz - tu.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          nx += (dx / d) * (minD - d);
          nz += (dz / d) * (minD - d);
          tu.slowTimer = 1.6;
          hit = true;
        }
      }
      for (let i = 0; i < policeUnits.length; i++) {
        const pu = policeUnits[i];
        const minD = radius + 1.95;
        const dx = nx - pu.x;
        const dz = nz - pu.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          nx += (dx / d) * (minD - d);
          nz += (dz / d) * (minD - d);
          hit = true;
          hitPolice = true;
        }
      }
      return { x: nx, z: nz, hit, hitPolice };
    },
    update: (dt, elapsed, px, pz, _isNight, wantedStars = 0) => {
      m2Group.rotation.y += dt * 1.1;
      // Animate pulsing chevron arrows near station
      for (let i = 0; i < glowingChevrons.length; i++) {
        const wave = 0.25 + 0.7 * Math.max(0, Math.sin(elapsed * 4.2 - i * 0.75));
        (glowingChevrons[i].material as THREE.MeshBasicMaterial).opacity = wave;
      }

      // Blinking border beacons & rotating radars
      const blinkOn = Math.floor(elapsed * 3.2) % 2 === 0;
      for (let i = 0; i < borderBeacons.length; i++) {
        borderBeacons[i].color.setHex(blinkOn ? 0xef4444 : 0x450a0a);
      }
      for (let i = 0; i < rotatingRadars.length; i++) {
        rotatingRadars[i].rotation.y += dt * 1.65;
      }
      for (let i = 0; i < waterBuoys.length; i++) {
        const wb = waterBuoys[i];
        wb.mesh.position.y = wb.baseY + Math.sin(elapsed * 2.1 + wb.phase) * 0.18;
        wb.mesh.rotation.z = Math.sin(elapsed * 1.6 + wb.phase) * 0.12;
      }

      // Flapping market cloth awnings
      for (let i = 0; i < flappingAwnings.length; i++) {
        const fa = flappingAwnings[i];
        fa.mesh.rotation.x = 0.28 + Math.sin(elapsed * 3.8 + fa.phase) * 0.06;
      }

      // Gentle wind sway on outer-ring trees
      for (let i = 0; i < swayingTrees.length; i++) {
        swayingTrees[i].rotation.z = Math.sin(elapsed * 1.55 + i * 0.9) * 0.032;
      }

      // Seated chatting NPC subtle head nods & gestures
      for (let i = 0; i < seatedNpcs.length; i++) {
        const sn = seatedNpcs[i];
        sn.rig.headGroup.rotation.y = Math.sin(elapsed * 1.3 + sn.phase) * 0.22;
        sn.rig.headGroup.rotation.x = Math.sin(elapsed * 2.8 + sn.phase) * 0.08;
        sn.rig.rightShoulder.rotation.x = -0.35 + Math.sin(elapsed * 2.2 + sn.phase) * 0.14;
      }

      // Spinning prayer wheels & swinging temple bells
      for (let i = 0; i < prayerClusters.length; i++) {
        const pc = prayerClusters[i];
        if (pc.isBell) {
          pc.spinVel *= Math.exp(-1.1 * dt);
          pc.wheels[0].rotation.z = Math.sin(elapsed * 7.2) * pc.spinVel;
        } else {
          pc.spinVel += (0.35 - pc.spinVel) * (1 - Math.exp(-0.9 * dt));
          for (let j = 0; j < pc.wheels.length; j++) {
            pc.wheels[j].rotation.y += (pc.spinVel + (j % 2) * 0.08) * dt;
          }
        }
      }

      // Campfire flames & pooled sparks
      for (let i = 0; i < campfires.length; i++) {
        const cf = campfires[i];
        for (let j = 0; j < cf.flames.length; j++) {
          const fm = cf.flames[j];
          const base = fm.scale.x;
          const sy = base * (0.85 + Math.sin(elapsed * 12 + cf.phase + j * 1.7) * 0.25);
          fm.scale.y = sy;
          fm.rotation.y += dt * (2.2 + j);
        }
      }
      if (sparkMesh && campfires.length > 0) {
        for (let i = 0; i < sparks.length; i++) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            const cf = campfires[i % campfires.length];
            sp.life = 0;
            sp.x = cf.x + (Math.sin(elapsed * 17 + i) * 0.22);
            sp.y = cf.y;
            sp.z = cf.z + (Math.cos(elapsed * 13 + i) * 0.22);
            sp.vx = Math.sin(i * 3.1 + elapsed) * 0.35;
            sp.vy = 1.25 + (i % 4) * 0.32;
            sp.vz = Math.cos(i * 2.7 + elapsed) * 0.35;
          } else {
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            sp.z += sp.vz * dt;
          }
          const frac = 1 - sp.life / sp.maxLife;
          _dummy.position.set(sp.x, sp.y, sp.z);
          _dummy.rotation.set(elapsed * 2, elapsed * 3, 0);
          _dummy.scale.setScalar(Math.max(0.01, frac * 0.95));
          _dummy.updateMatrix();
          sparkMesh.setMatrixAt(i, _dummy.matrix);
        }
        sparkMesh.instanceMatrix.needsUpdate = true;
      }

      // Moving AI highway traffic & Ladakh convoys (with horn-yield & collision braking)
      for (let i = 0; i < traffic.length; i++) {
        const tu = traffic[i];
        const prevHeading = tu.group.rotation.y;
        if (tu.yieldTimer > 0) tu.yieldTimer = Math.max(0, tu.yieldTimer - dt);
        if (tu.slowTimer > 0) tu.slowTimer = Math.max(0, tu.slowTimer - dt);
        const wantYield = tu.yieldTimer > 0 ? Math.sign(tu.laneOffset || 1) * 1.65 : 0;
        tu.yieldOffset += (wantYield - tu.yieldOffset) * (1 - Math.exp(-3.8 * dt));
        const speedMul = tu.slowTimer > 0 ? 0.25 : tu.yieldTimer > 0 ? 0.62 : 1.0;
        tu.t = (tu.t + ((tu.speed * speedMul) / loopTotalLen) * dt) % 1;
        const h = sampleLoopAt(outerLoop, tu.t, _vA);
        const rx = Math.cos(h);
        const rz = -Math.sin(h);
        const vx = _vA.x + rx * (tu.laneOffset + tu.yieldOffset);
        const vz = _vA.z + rz * (tu.laneOffset + tu.yieldOffset);
        const dPlayer = Math.hypot(vx - px, vz - pz);
        if (dPlayer < 6.2) {
          tu.t = (tu.t - ((tu.speed * speedMul) / loopTotalLen) * dt * 0.85 + 1) % 1;
        }
        tu.x = vx;
        tu.z = vz;
        tu.heading = h;
        const deckY = getDeckHeight(vx, vz);
        tu.group.position.set(vx, deckY !== null ? Math.max(deckY, _vA.y) : _vA.y, vz);
        tu.group.rotation.y = h;
        for (let w = 0; w < tu.wheels.length; w++) {
          tu.wheels[w].rotation.x += tu.speed * speedMul * dt * 2.2;
        }
        if (tu.isBike && tu.riderPivot) {
          let dh = h - prevHeading;
          while (dh > Math.PI) dh -= Math.PI * 2;
          while (dh < -Math.PI) dh += Math.PI * 2;
          tu.riderPivot.rotation.z += (clamp(-dh * 14, -0.36, 0.36) - tu.riderPivot.rotation.z) * (1 - Math.exp(-8 * dt));
        }
      }

      // State Police SUVs (patrol when wantedStars === 0; actively intercept when wantedStars > 0)
      let policeCaught = false;
      const chasing = wantedStars > 0;
      const sirenPhase = Math.floor(elapsed * 7.5) % 2 === 0;
      for (let i = 0; i < policeUnits.length; i++) {
        const pu = policeUnits[i];
        pu.redBar.color.setHex(chasing ? (sirenPhase ? 0xef4444 : 0x450a0a) : _isNight ? 0x7f1d1d : 0x450a0a);
        pu.blueBar.color.setHex(chasing ? (sirenPhase ? 0x1e3a8a : 0x3b82f6) : _isNight ? 0x1e3a8a : 0x172554);
        if (chasing) {
          const dx = px - pu.x;
          const dz = pz - pu.z;
          const dist = Math.hypot(dx, dz);
          const targetSpd = Math.min(20.5, 13.5 + wantedStars * 1.4);
          if (dist > 3.6) {
            pu.heading = Math.atan2(dx, dz);
            const nx = clamp(pu.x + (dx / dist) * targetSpd * dt, -BIOME_PLAYABLE_HALF + 6, BIOME_PLAYABLE_HALF - 6);
            const nz = clamp(pu.z + (dz / dist) * targetSpd * dt, -BIOME_PLAYABLE_HALF + 6, BIOME_PLAYABLE_HALF - 6);
            const nd = getDeckHeight(nx, nz);
            if (!isWater(nx, nz) || nd !== null) {
              pu.x = nx;
              pu.z = nz;
              pu.speed = targetSpd;
            } else {
              pu.speed = 0;
            }
            pu.pinTimer = Math.max(0, pu.pinTimer - dt * 1.5);
          } else {
            pu.speed = 0;
            pu.pinTimer += dt;
            if (pu.pinTimer > 2.5) policeCaught = true;
          }
        } else {
          pu.pinTimer = 0;
          pu.speed = 10.2;
          pu.patrolT = (pu.patrolT + (pu.speed / loopTotalLen) * dt) % 1;
          const h = sampleLoopAt(outerLoop, pu.patrolT, _vA);
          pu.x = _vA.x - Math.cos(h) * 2.1;
          pu.z = _vA.z + Math.sin(h) * 2.1;
          pu.heading = h;
        }
        const pDeck = getDeckHeight(pu.x, pu.z);
        const py = pDeck !== null ? Math.max(pDeck, getHeight(pu.x, pu.z)) : Math.max(waterLevel + 0.08, getHeight(pu.x, pu.z));
        pu.group.position.set(pu.x, py, pu.z);
        pu.group.rotation.y = pu.heading;
        for (let w = 0; w < pu.wheels.length; w++) {
          pu.wheels[w].rotation.x += pu.speed * dt * 2.1;
        }
      }

      // Extra strolling locals & tourists around bazaars and station exit
      for (let i = 0; i < extraWalkers.length; i++) {
        const w = extraWalkers[i];
        if (w.fleeTimer > 0) w.fleeTimer = Math.max(0, w.fleeTimer - dt);
        const dpX = w.x - px;
        const dpZ = w.z - pz;
        const dp = Math.hypot(dpX, dpZ);
        if (dp < 3.4 && dp > 0.05 && w.fleeTimer <= 0) {
          w.fleeTimer = 1.4;
          w.pauseTimer = 0;
          w.targetX = w.x + (dpX / dp) * 4.5;
          w.targetZ = w.z + (dpZ / dp) * 4.5;
        }
        let moved = false;
        if (w.pauseTimer > 0) {
          w.pauseTimer -= dt;
          w.rig.headGroup.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.25;
        } else {
          const dx = w.targetX - w.x;
          const dz = w.targetZ - w.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.65) {
            w.pauseTimer = 1.2 + ((i * 1.37 + elapsed) % 2.4);
            const ang = (elapsed * 1.3 + i * 2.41) % (Math.PI * 2);
            const r = w.radius * (0.35 + 0.55 * Math.abs(Math.sin(elapsed * 0.7 + i)));
            const cx = w.homeX + Math.cos(ang) * r;
            const cz = w.homeZ + Math.sin(ang) * r;
            if (!isWater(cx, cz)) {
              w.targetX = cx;
              w.targetZ = cz;
            }
          } else {
            const spd = w.speed * (w.fleeTimer > 0 ? 1.85 : 1.0);
            const step = Math.min(dist, spd * dt);
            const cx = w.x + (dx / dist) * step;
            const cz = w.z + (dz / dist) * step;
            if (!isWater(cx, cz)) {
              w.x = cx;
              w.z = cz;
              w.heading = Math.atan2(dx, dz);
              w.phase += dt * spd * 4.4;
              moved = true;
            } else {
              w.targetX = w.homeX;
              w.targetZ = w.homeZ;
            }
          }
        }
        const wy = Math.max(waterLevel + 0.1, getDeckHeight(w.x, w.z) ?? getHeight(w.x, w.z));
        w.rig.group.position.set(w.x, wy, w.z);
        w.rig.group.rotation.y = w.heading;
        const sw = moved ? Math.sin(w.phase) * 0.48 : 0;
        w.rig.leftThigh.rotation.x = sw;
        w.rig.rightThigh.rotation.x = -sw;
        w.rig.leftShoulder.rotation.x = -sw * 0.65;
        w.rig.rightShoulder.rotation.x = sw * 0.65;
      }

      // Moving boats on lake/sea
      for (let i = 0; i < movingBoats.length; i++) {
        const mb = movingBoats[i];
        mb.angle += mb.speed * dt;
        const bx = mb.cx + Math.cos(mb.angle) * mb.rx;
        const bz = mb.cz + Math.sin(mb.angle) * mb.rz;
        const tx = -Math.sin(mb.angle) * mb.rx * Math.sign(mb.speed);
        const tz = Math.cos(mb.angle) * mb.rz * Math.sign(mb.speed);
        mb.group.position.set(bx, mb.baseY + Math.sin(elapsed * 2.2 + mb.phase) * 0.08, bz);
        mb.group.rotation.y = Math.atan2(tx, tz);
        mb.group.rotation.z = Math.sin(elapsed * 1.5 + mb.phase) * 0.04;
      }

      // Animated wildlife
      for (let i = 0; i < wildlife.length; i++) {
        const wa = wildlife[i];
        wa.angle += wa.speed * dt;
        const wx = wa.cx + Math.cos(wa.angle) * wa.radius;
        const wz = wa.cz + Math.sin(wa.angle) * wa.radius;
        const heading = Math.atan2(-Math.sin(wa.angle), Math.cos(wa.angle));
        if (wa.kind === 'eagle') {
          wa.group.position.set(wx, wa.baseY + Math.sin(elapsed * 1.1 + wa.phase) * 3.2, wz);
          wa.group.rotation.y = heading;
          const flap = Math.sin(elapsed * 4.5 + wa.phase) * 0.32;
          if (wa.wingL) wa.wingL.rotation.z = -flap;
          if (wa.wingR) wa.wingR.rotation.z = flap;
          continue;
        }
        if (wa.kind === 'dolphin') {
          const arcPhase = (elapsed * 1.6 + wa.phase) % (Math.PI * 2);
          const jump = Math.sin(arcPhase);
          wa.group.position.set(wx, wa.baseY + jump * 2.1 - 0.55, wz);
          wa.group.rotation.y = heading;
          wa.group.rotation.x = -Math.cos(arcPhase) * 0.65;
          wa.group.visible = jump > -0.35;
          continue;
        }
        if (isWater(wx, wz)) continue;
        const wy = getHeight(wx, wz);
        wa.group.position.set(wx, wy, wz);
        wa.group.rotation.y = heading;
        const stride = Math.sin(elapsed * (wa.kind === 'dog' ? 7.5 : 3.8) + wa.phase) * 0.42;
        if (wa.legs.length === 4) {
          wa.legs[0].rotation.x = stride;
          wa.legs[3].rotation.x = stride;
          wa.legs[1].rotation.x = -stride;
          wa.legs[2].rotation.x = -stride;
        }
        if (wa.head) wa.head.rotation.x = Math.sin(elapsed * 1.8 + wa.phase) * 0.14;
        if (wa.tail) wa.tail.rotation.z = Math.sin(elapsed * (wa.kind === 'dog' ? 11 : 4) + wa.phase) * 0.35;
        if (wa.trunk) wa.trunk.rotation.x = 0.25 + Math.sin(elapsed * 2.1 + wa.phase) * 0.28;
        if (wa.kind === 'elephant' && wa.wingL && wa.wingR) {
          const ef = Math.sin(elapsed * 2.4 + wa.phase) * 0.18;
          wa.wingL.rotation.y = 0.45 + ef;
          wa.wingR.rotation.y = -0.45 - ef;
        }
      }
      void _up;
      return { policeCaught };
    },
    findNearbyInteractive: (px, pz) => {
      for (let i = 0; i < prayerClusters.length; i++) {
        const pc = prayerClusters[i];
        if (Math.hypot(px - pc.x, pz - pc.z) < 4.6) {
          return { label: pc.label };
        }
      }
      return null;
    },
    triggerNearbyInteractive: (px, pz) => {
      for (let i = 0; i < prayerClusters.length; i++) {
        const pc = prayerClusters[i];
        if (Math.hypot(px - pc.x, pz - pc.z) < 4.6) {
          pc.spinVel = pc.isBell ? 0.55 : 14.5;
          return {
            message: pc.isBell ? `${pc.label} · +15 Respect & Calm` : `Prayer Wheels Spinning · Om Mani Padme Hum (+15 Rep)`,
            isBell: Boolean(pc.isBell),
          };
        }
      }
      return null;
    },
    getBorderWarning: (px, pz) => {
      const edge = BIOME_PLAYABLE_HALF - 18;
      if (Math.abs(px) < edge && Math.abs(pz) < edge) return null;
      if (isWater(px, pz)) return 'Deep Ocean Boundary — Turn Back Toward Shore';
      if (isCold) return 'BRO Army Checkpost Ahead — High-Altitude Border Zone (Turn Back)';
      return `${stateInfo.name} Border Checkpost — Restricted Highway Ahead (Turn Back)`;
    },
  };
}
