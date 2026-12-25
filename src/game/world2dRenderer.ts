// Pure HTML5 2D Canvas 2.5D top-down renderer & static city data for Bharat Grand Open-World VI.
// Zero WebGL / zero Three.js dependencies.
import { GYM_STATIONS } from './uiMeta';
import type {
  GymExerciseId,
  HairStyleId,
  InteractiveSpot,
  LandmarkInfo,
  OutfitId,
  ProtagonistId,
  StateBiomeId,
  VehicleKind,
  WeatherType,
} from './types';

export interface Building2D {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  roof: string;
  wall: string;
  wallDark: string;
  accent?: string;
  label?: string;
  style?:
    | 'box'
    | 'glass'
    | 'dome'
    | 'india_gate'
    | 'taj'
    | 'golden_temple'
    | 'hawa_mahal'
    | 'charminar'
    | 'gateway'
    | 'statue_of_unity'
    | 'howrah_bridge'
    | 'ganga_ghat'
    | 'victoria_memorial'
    | 'gopuram'
    | 'isro_hq'
    | 'mandir'
    | 'helipad'
    | 'hut';
  solid?: boolean;
}

export interface Tree2D {
  x: number;
  z: number;
  r: number;
  kind: 'palm' | 'neem' | 'pine' | 'snow_pine';
}

export interface Vehicle2D {
  id: number;
  kind: VehicleKind;
  name: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  speed: number;
  heading: number;
  steer: number;
  hp: number;
  maxHp: number;
  fuel: number;
  color: string;
  accent: string;
  colorIndex: number;
  turbo: boolean;
  neon: boolean;
  spoiler: boolean;
  truckArt: boolean;
  length: number;
  width: number;
  isTraffic: boolean;
  isPolice: boolean;
  laneAxis?: 'x' | 'z';
  laneDir?: 1 | -1;
  laneCoord?: number;
  sirenOn?: boolean;
  occupant: 'none' | 'player' | 'traffic' | 'police';
}

export interface Ped2D {
  id: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  heading: number;
  hp: number;
  maxHp: number;
  role: 'civ' | 'enemy' | 'police' | 'ally';
  shirt: string;
  pants: string;
  hair: string;
  skin: string;
  stride: number;
  fireCd: number;
  wanderAngle: number;
  wanderTimer: number;
  stunTimer: number;
  fleeTimer: number;
  source?: 'mission' | 'turf' | 'wanted' | 'ambient';
}

export interface Tracer2D {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

export interface Particle2D {
  x: number;
  z: number;
  vx: number;
  vz: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'spark' | 'smoke' | 'ring' | 'fire' | 'confetti';
}

export interface Skid2D {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  alpha: number;
}

export interface FloatingText2D {
  x: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface World2DRenderState {
  elapsed: number;
  camX: number;
  camZ: number;
  zoom: number;
  shakeX: number;
  shakeY: number;
  gameTimeHours: number;
  weather: WeatherType;
  lightningAlpha: number;
  biome: StateBiomeId;
  lowQuality: boolean;
  trainX: number;
  player: {
    x: number;
    z: number;
    heading: number;
    protagonist: ProtagonistId;
    outfit: OutfitId;
    hair: HairStyleId;
    sunglasses: boolean;
    mask: boolean;
    stride: number;
    muscle: number;
    inVehicle: boolean;
    muzzleFlash: number;
    auraTimer: number;
    meleeSwing: number;
    isSwimming: boolean;
  };
  partner: {
    x: number;
    z: number;
    heading: number;
    protagonist: ProtagonistId;
    outfit: OutfitId;
    hair: HairStyleId;
    stride: number;
    visible: boolean;
  };
  k9: { x: number; z: number; heading: number; visible: boolean };
  vehicles: Vehicle2D[];
  peds: Ped2D[];
  spots: InteractiveSpot[];
  paintedTags: Set<string>;
  tracers: Tracer2D[];
  particles: Particle2D[];
  skids: Skid2D[];
  c4s: Array<{ x: number; z: number }>;
  pickups: Array<{ x: number; z: number; kind: 'cash' | 'medkit' | 'ammo'; value: number }>;
  floats: FloatingText2D[];
  targetMarker: { x: number; z: number; label: string; color: string; radius?: number } | null;
  secondaryMarker: { x: number; z: number; color: string } | null;
  aimScreen: { x: number; y: number; hostile: boolean } | null;
  gymInterior: {
    active: boolean;
    localX: number;
    localZ: number;
    heading: number;
    stride: number;
    activeMachineId: GymExerciseId | null;
    nearbyMachineId: GymExerciseId | null;
    workingOut: boolean;
  };
}

export const WORLD_BOUNDS = { minX: -245, maxX: 280, minZ: -215, maxZ: 220 } as const;
export const ROAD_XS = [-100, -56, -16, 26, 76, 200, 228] as const;
export const ROAD_ZS = [-104, -54, -14, 36, 74, 108] as const;
export const ROAD_W = 11;

export const AIR_KINDS = new Set<VehicleKind>(['helicopter', 'fighter_jet', 'seaplane', 'jetpack']);
export const WATER_KINDS = new Set<VehicleKind>(['boat', 'jetski', 'airboat', 'submarine']);
export const BIKE_KINDS = new Set<VehicleKind>(['bike', 'bullet_350', 'superbike', 'bmx', 'pizza_boy', 'quad_bike']);
export const POLICE_KINDS = new Set<VehicleKind>(['patrol', 'scorpio_police', 'swat_van']);

export const LANDMARKS_2D: LandmarkInfo[] = [
  { name: 'India Gate', x: 0, z: 10 },
  { name: 'Taj Mahal', x: 214, z: -20 },
  { name: 'Golden Temple', x: 112, z: -130 },
  { name: 'Hawa Mahal', x: -76, z: 20 },
  { name: 'Charminar', x: 192, z: 168 },
  { name: 'Gateway of India', x: 96, z: 0 },
  { name: 'Statue of Unity', x: 82, z: 152 },
  { name: 'Howrah Bridge', x: 136, z: -54 },
  { name: 'Varanasi Ganga Ghat', x: 181, z: -22 },
  { name: 'Victoria Memorial', x: 136, z: -112 },
  { name: 'Meenakshi Gopuram', x: 96, z: 58 },
  { name: 'ISRO HQ', x: -118, z: 12 },
  { name: 'Morning Mandir', x: -68, z: -10 },
  { name: 'Pegassi Tower', x: 52, z: -34 },
  { name: 'RBI Central Bank', x: 6, z: -34 },
  { name: 'Iron Gym', x: -34, z: 54 },
  { name: 'Bharat Airport', x: -134, z: 24 },
  { name: 'New Delhi Jn', x: -132, z: -68 },
  { name: 'Swades Kisan Gaon', x: -136, z: -116 },
  { name: 'Ocean Drive Beach', x: 92, z: 8 },
  { name: 'Vercetti Mansion', x: 248, z: -14 },
  { name: 'Malibu Club', x: 214, z: 54 },
  { name: 'Kerala Backwaters', x: -46, z: 158 },
];

export const BUILDINGS_2D: Building2D[] = [
  // Iconic Indian & Vice landmarks (matching Ultra 3D Architecture)
  { x: 0, z: 10, w: 12, d: 6, h: 16, roof: '#e6c28b', wall: '#d4a36a', wallDark: '#a67640', accent: '#f59e0b', label: 'INDIA GATE', style: 'india_gate', solid: false },
  { x: 214, z: -20, w: 22, d: 22, h: 24, roof: '#f8fafc', wall: '#e2e8f0', wallDark: '#cbd5e1', accent: '#fbbf24', label: 'TAJ MAHAL', style: 'taj', solid: true },
  { x: 112, z: -130, w: 20, d: 20, h: 16, roof: '#f59e0b', wall: '#fbbf24', wallDark: '#b45309', accent: '#fde68a', label: 'GOLDEN TEMPLE', style: 'golden_temple', solid: true },
  { x: -76, z: 20, w: 20, d: 14, h: 15, roof: '#f472b6', wall: '#db2777', wallDark: '#9d174d', accent: '#fef3c7', label: 'HAWA MAHAL', style: 'hawa_mahal', solid: true },
  { x: 192, z: 168, w: 16, d: 16, h: 18, roof: '#f5e6c8', wall: '#d6c19c', wallDark: '#a38d68', accent: '#fbbf24', label: 'CHARMINAR', style: 'charminar', solid: true },
  { x: 96, z: 0, w: 10, d: 16, h: 15, roof: '#d4b06a', wall: '#b8904a', wallDark: '#7c5c26', accent: '#fbbf24', label: 'GATEWAY', style: 'gateway', solid: false },
  { x: 82, z: 152, w: 12, d: 12, h: 26, roof: '#9b643c', wall: '#7c4c2a', wallDark: '#472a16', accent: '#fde047', label: 'STATUE OF UNITY', style: 'statue_of_unity', solid: true },
  { x: 136, z: -54, w: 32, d: 14, h: 17, roof: '#64748b', wall: '#475569', wallDark: '#1e293b', accent: '#fbbf24', label: 'HOWRAH BRIDGE', style: 'howrah_bridge', solid: false },
  { x: 181, z: -22, w: 12, d: 20, h: 13, roof: '#d9a46d', wall: '#b45309', wallDark: '#78350f', accent: '#fbbf24', label: 'GANGA GHAT', style: 'ganga_ghat', solid: true },
  { x: 136, z: -112, w: 18, d: 16, h: 17, roof: '#f8fafc', wall: '#e2e8f0', wallDark: '#cbd5e1', accent: '#fbbf24', label: 'VICTORIA', style: 'victoria_memorial', solid: true },
  { x: 96, z: 58, w: 14, d: 12, h: 19, roof: '#f97316', wall: '#ec4899', wallDark: '#831843', accent: '#22d3ee', label: 'GOPURAM', style: 'gopuram', solid: true },
  { x: -118, z: 12, w: 18, d: 16, h: 15, roof: '#e0f2fe', wall: '#0284c7', wallDark: '#0c4a6e', accent: '#38bdf8', label: 'ISRO HQ', style: 'isro_hq', solid: true },
  { x: -68, z: -10, w: 10, d: 10, h: 14, roof: '#fb923c', wall: '#ea580c', wallDark: '#9a3412', accent: '#fde047', label: 'MANDIR', style: 'mandir', solid: true },

  // Downtown Delhi / Mumbai core towers
  { x: 52, z: -34, w: 20, d: 18, h: 36, roof: '#334155', wall: '#0284c7', wallDark: '#0c4a6e', accent: '#22d3ee', label: 'PEGASSI TOWER', style: 'helipad', solid: true },
  { x: 52, z: 6, w: 20, d: 20, h: 32, roof: '#1e293b', wall: '#38bdf8', wallDark: '#0369a1', accent: '#f59e0b', label: 'MUMBAI HEIGHTS', style: 'glass', solid: true },
  { x: 6, z: -34, w: 22, d: 18, h: 20, roof: '#e2e8f0', wall: '#94a3b8', wallDark: '#475569', accent: '#fbbf24', label: 'RBI BANK', style: 'dome', solid: true },
  { x: -36, z: -34, w: 22, d: 18, h: 24, roof: '#1e293b', wall: '#0ea5e9', wallDark: '#0f172a', accent: '#fb923c', label: 'CYBERHUB', style: 'glass', solid: true },
  { x: -36, z: 6, w: 20, d: 18, h: 15, roof: '#f8fafc', wall: '#e2e8f0', wallDark: '#94a3b8', accent: '#ef4444', label: 'CITY HOSPITAL', style: 'box', solid: true },
  { x: 52, z: -72, w: 20, d: 14, h: 16, roof: '#cbd5e1', wall: '#1d4ed8', wallDark: '#1e3a8a', accent: '#60a5fa', label: 'POLICE HQ', style: 'box', solid: true },
  { x: 6, z: -72, w: 22, d: 14, h: 18, roof: '#fde68a', wall: '#f59e0b', wallDark: '#b45309', accent: '#f43f5e', label: 'GRAND CASINO', style: 'box', solid: true },
  { x: -36, z: -72, w: 20, d: 14, h: 14, roof: '#d6d3d1', wall: '#78716c', wallDark: '#44403c', accent: '#22d3ee', label: 'METRO MALL', style: 'box', solid: true },

  // Mid-city shops, gym, studios & apartments
  { x: -34, z: 54, w: 18, d: 16, h: 12, roof: '#1f2937', wall: '#374151', wallDark: '#111827', accent: '#f97316', label: 'IRON GYM', style: 'box', solid: true },
  { x: 6, z: 54, w: 20, d: 16, h: 14, roof: '#312e81', wall: '#4f46e5', wallDark: '#1e1b4b', accent: '#f472b6', label: 'BOLLYWOOD', style: 'box', solid: true },
  { x: 50, z: 54, w: 20, d: 16, h: 11, roof: '#fef08a', wall: '#eab308', wallDark: '#a16207', accent: '#0f172a', label: 'SUNSHINE AUTOS', style: 'box', solid: true },
  { x: 50, z: 90, w: 20, d: 14, h: 12, roof: '#475569', wall: '#64748b', wallDark: '#334155', accent: '#f43f5e', label: 'MOD GARAGE', style: 'box', solid: true },
  { x: 6, z: 90, w: 20, d: 14, h: 13, roof: '#fed7aa', wall: '#ea580c', wallDark: '#9a3412', accent: '#fef3c7', label: 'ARMS NATION', style: 'box', solid: true },
  { x: -36, z: 90, w: 20, d: 14, h: 14, roof: '#fecdd3', wall: '#fb7185', wallDark: '#be123c', accent: '#fff1f2', label: 'SAFEHOUSE', style: 'box', solid: true },
  { x: -76, z: -34, w: 18, d: 16, h: 17, roof: '#cbd5e1', wall: '#e2e8f0', wallDark: '#64748b', accent: '#10b981', label: 'RESIDENCY', style: 'box', solid: true },
  { x: -76, z: -70, w: 18, d: 14, h: 12, roof: '#fde68a', wall: '#d97706', wallDark: '#92400e', accent: '#ffffff', label: 'DHABA PLAZA', style: 'box', solid: true },
  { x: -76, z: 54, w: 18, d: 16, h: 15, roof: '#bae6fd', wall: '#0284c7', wallDark: '#075985', accent: '#fde047', label: 'SUPERMART', style: 'box', solid: true },
  { x: -76, z: 90, w: 18, d: 14, h: 12, roof: '#a7f3d0', wall: '#059669', wallDark: '#065f46', accent: '#f8fafc', label: 'BARBER & INK', style: 'box', solid: true },
  { x: -120, z: -34, w: 18, d: 16, h: 19, roof: '#334155', wall: '#475569', wallDark: '#1e293b', accent: '#38bdf8', label: 'TECH PARK', style: 'glass', solid: true },
  { x: -120, z: 90, w: 18, d: 14, h: 11, roof: '#dcfce7', wall: '#16a34a', wallDark: '#14532d', accent: '#fde047', label: 'GROVE HOMES', style: 'box', solid: true },
  { x: -152, z: 108, w: 16, d: 14, h: 10, roof: '#bbf7d0', wall: '#22c55e', wallDark: '#166534', style: 'box', solid: true },

  // Modern Indian apartment blocks (North belt & East strip)
  { x: -36, z: -120, w: 20, d: 14, h: 18, roof: '#e2e8f0', wall: '#f97316', wallDark: '#c2410c', style: 'box', solid: true },
  { x: 6, z: -120, w: 22, d: 14, h: 22, roof: '#cbd5e1', wall: '#38bdf8', wallDark: '#0369a1', style: 'glass', solid: true },
  { x: 52, z: -120, w: 20, d: 14, h: 20, roof: '#fef3c7', wall: '#eab308', wallDark: '#854d0e', style: 'box', solid: true },

  // Starfish Island (Goa / Taj / Luxury)
  { x: 214, z: 54, w: 18, d: 16, h: 14, roof: '#fbcfe8', wall: '#ec4899', wallDark: '#9d174d', accent: '#22d3ee', label: 'MALIBU CLUB', style: 'box', solid: true },
  { x: 248, z: -14, w: 20, d: 22, h: 20, roof: '#fef3c7', wall: '#f59e0b', wallDark: '#b45309', accent: '#f8fafc', label: 'MANSION', style: 'helipad', solid: true },
  { x: 248, z: 18, w: 16, d: 14, h: 14, roof: '#fed7aa', wall: '#fb923c', wallDark: '#c2410c', label: 'GOA RESORT', style: 'box', solid: true },
  { x: 248, z: -70, w: 18, d: 14, h: 16, roof: '#e0f2fe', wall: '#0ea5e9', wallDark: '#0369a1', style: 'glass', solid: true },
  { x: 214, z: -70, w: 18, d: 14, h: 13, roof: '#fef9c3', wall: '#facc15', wallDark: '#a16207', style: 'box', solid: true },

  // South Keys (Hyderabad / Andaman)
  { x: 220, z: 148, w: 18, d: 16, h: 22, roof: '#1e293b', wall: '#a855f7', wallDark: '#581c87', accent: '#22d3ee', label: 'HITEC CITY', style: 'glass', solid: true },
  { x: 176, z: 140, w: 14, d: 12, h: 13, roof: '#fef3c7', wall: '#d97706', wallDark: '#92400e', style: 'box', solid: true },
  { x: 220, z: 180, w: 14, d: 14, h: 11, roof: '#f8fafc', wall: '#ef4444', wallDark: '#991b1b', label: 'LIGHTHOUSE', style: 'dome', solid: true },

  // Airport Terminal & Railway Station
  { x: -158, z: 24, w: 14, d: 34, h: 14, roof: '#e2e8f0', wall: '#38bdf8', wallDark: '#0284c7', accent: '#0f172a', label: 'TERMINAL T3', style: 'glass', solid: true },
  { x: -132, z: -68, w: 28, d: 12, h: 12, roof: '#fca5a5', wall: '#b91c1c', wallDark: '#7f1d1d', accent: '#fef08a', label: 'NEW DELHI JN', style: 'dome', solid: true },

  // Swades Kisan Gaon mitti huts
  { x: -122, z: -112, w: 10, d: 8, h: 6, roof: '#d97706', wall: '#d6a46c', wallDark: '#9a6b39', label: 'CHAUPAL', style: 'hut', solid: true },
  { x: -148, z: -102, w: 8, d: 7, h: 5, roof: '#b45309', wall: '#d6a46c', wallDark: '#9a6b39', style: 'hut', solid: true },
  { x: -162, z: -118, w: 8, d: 7, h: 5, roof: '#ca8a04', wall: '#d6a46c', wallDark: '#9a6b39', style: 'hut', solid: true },
];

// Deterministic scenic tree list
export const TREES_2D: Tree2D[] = (() => {
  const list: Tree2D[] = [];
  // Ocean Drive palms
  for (let z = -88; z <= 96; z += 14) {
    if (Math.abs(z + 54) < 9 || Math.abs(z - 36) < 9) continue;
    list.push({ x: 87 + ((z * 7) & 3), z, r: 3.2, kind: 'palm' });
  }
  // Starfish & South Keys palms
  for (let i = 0; i < 18; i++) {
    list.push({ x: 184 + ((i * 29) % 74), z: -78 + ((i * 37) % 156), r: 3.0, kind: 'palm' });
  }
  for (let i = 0; i < 10; i++) {
    list.push({ x: 168 + ((i * 23) % 68), z: 124 + ((i * 31) % 72), r: 2.9, kind: 'palm' });
  }
  // Kerala backwaters palms
  for (let i = 0; i < 20; i++) {
    const x = -114 + ((i * 31) % 140);
    const z = 124 + ((i * 19) % 70);
    if (x > -92 && x < 10 && z > 134 && z < 182) continue;
    list.push({ x, z, r: 3.3, kind: 'palm' });
  }
  // India Gate & Central city neem trees
  const spots: Array<[number, number]> = [
    [-8, 0], [8, 0], [-8, 20], [8, 20], [-2, 26], [14, 10], [-14, 10],
    [-26, 20], [36, -6], [36, 22], [66, -18], [66, 20], [-66, -6], [-66, 36],
    [-112, -102], [-142, -124], [-174, -96], [-108, -138], [-156, 86], [-170, 128],
  ];
  for (const [x, z] of spots) list.push({ x, z, r: 2.8, kind: 'neem' });
  // Himalayan / northern snow pines
  for (let i = 0; i < 28; i++) {
    const x = -225 + ((i * 47) % 450);
    const z = -198 + ((i * 23) % 58);
    if (Math.abs(x - 112) < 18 && Math.abs(z + 130) < 16) continue;
    list.push({ x, z, r: 3.4, kind: z < -158 ? 'snow_pine' : 'pine' });
  }
  return list;
})();

export function isOnBridge2D(x: number, z: number): boolean {
  if (x >= 76 && x <= 204 && (Math.abs(z + 54) <= 6.2 || Math.abs(z - 36) <= 6.2)) return true;
  if (z >= 74 && z <= 126 && Math.abs(x - 200) <= 6.2) return true;
  if (x >= 80 && x <= 190 && Math.abs(z + 84) <= 4.2) return true; // rail bridge
  return false;
}

export function isWater2D(x: number, z: number): boolean {
  if (isOnBridge2D(x, z)) return false;
  // Golden Temple Sarovar pool
  if (Math.abs(x - 112) < 16 && Math.abs(z + 130) < 16 && !(Math.abs(x - 112) < 9 && Math.abs(z + 130) < 9)) {
    return true;
  }
  // Kerala Alleppey Backwaters lagoon
  if (x > -96 && x < 12 && z > 134 && z < 184) return true;
  // Main East Arabian Sea / Vice Bay channel & southern ocean
  const inMainland = x >= -240 && x <= 101 && z >= -205 && z <= 205;
  const inNorthBridgeLand = x >= 95 && x <= 185 && z >= -205 && z <= -96;
  const inStarfish = x >= 178 && x <= 268 && z >= -90 && z <= 90;
  const inSouthKeys = x >= 160 && x <= 246 && z >= 118 && z <= 206;
  if (inMainland || inNorthBridgeLand || inStarfish || inSouthKeys) return false;
  return true;
}

const BIOME_GROUND: Record<StateBiomeId, { grass: string; alt: string; sea: string; shallow: string; sand: string }> = {
  main: { grass: '#5d8f49', alt: '#538240', sea: '#0b5e86', shallow: '#1aa3b8', sand: '#e9cf8f' },
  kashmir: { grass: '#dce8f2', alt: '#c7d9e8', sea: '#1e5b88', shallow: '#4da3c4', sand: '#cbd5e1' },
  ladakh: { grass: '#a68c69', alt: '#8f7758', sea: '#0e6ca8', shallow: '#38bdf8', sand: '#c4ab87' },
  rajasthan: { grass: '#d9ad6c', alt: '#c99855', sea: '#147a94', shallow: '#2eb5c4', sand: '#ecc686' },
  goa: { grass: '#4d9148', alt: '#42803e', sea: '#0284c7', shallow: '#22d3ee', sand: '#f3dc9b' },
  kerala: { grass: '#357a44', alt: '#2c693a', sea: '#0f766e', shallow: '#14b8a6', sand: '#dfd099' },
  northeast: { grass: '#3d7c4c', alt: '#326b40', sea: '#0e7490', shallow: '#22b8cf', sand: '#d6c79c' },
  varanasi: { grass: '#7c8b4e', alt: '#6d7b42', sea: '#1e6478', shallow: '#3a90a3', sand: '#e5c589' },
  mumbai: { grass: '#61874f', alt: '#567846', sea: '#0c5c82', shallow: '#189ab4', sand: '#e8cd8b' },
  punjab: { grass: '#6f9c3e', alt: '#628c34', sea: '#0e6d8c', shallow: '#25a7bd', sand: '#e7cf8e' },
  kolkata: { grass: '#52854b', alt: '#477541', sea: '#15607a', shallow: '#2d93a8', sand: '#dfc68c' },
  hyderabad: { grass: '#818f4b', alt: '#727f41', sea: '#0e6385', shallow: '#249db8', sand: '#e2c588' },
};

const OUTFIT_COLORS: Record<ProtagonistId, Record<OutfitId, { top: string; pants: string; accent: string }>> = {
  jason: {
    vice: { top: '#181c23', pants: '#2c4362', accent: '#f1f5f9' },
    warrior: { top: '#d29c76', pants: '#171b22', accent: '#f59e0b' },
    kurta: { top: '#fef3c7', pants: '#f8fafc', accent: '#d97706' },
    tactical: { top: '#18181b', pants: '#0f172a', accent: '#334155' },
    neon: { top: '#0284c7', pants: '#1e293b', accent: '#fde047' },
  },
  lucia: {
    vice: { top: '#2f3730', pants: '#485139', accent: '#18181b' },
    warrior: { top: '#161920', pants: '#29302e', accent: '#a855f7' },
    kurta: { top: '#f59e0b', pants: '#f8fafc', accent: '#7c2d12' },
    tactical: { top: '#18181b', pants: '#0f172a', accent: '#475569' },
    neon: { top: '#9333ea', pants: '#1e1b4b', accent: '#22d3ee' },
  },
};

const HAIR_COLORS: Record<ProtagonistId, Record<HairStyleId, string>> = {
  jason: { default: '#3c281b', blonde: '#d4a34a', crimson: '#7f1d1d', fade: '#141519' },
  lucia: { default: '#231612', blonde: '#c29248', crimson: '#881337', fade: '#0d0e12' },
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawRoundedLand(ctx: CanvasRenderingContext2D, x: number, z: number, w: number, d: number, r: number, color: string): void {
  ctx.fillStyle = color;
  roundRect(ctx, x, z, w, d, r);
  ctx.fill();
}

function getNightFactor(hours: number): number {
  const h = ((hours % 24) + 24) % 24;
  if (h >= 21 || h < 4.5) return 1;
  if (h >= 18 && h < 21) return (h - 18) / 3;
  if (h >= 4.5 && h < 7) return 1 - (h - 4.5) / 2.5;
  return 0;
}

function drawVehicle2D(ctx: CanvasRenderingContext2D, v: Vehicle2D, elapsed: number, night: number, isPlayer: boolean): void {
  const isAir = AIR_KINDS.has(v.kind);
  const isWater = WATER_KINDS.has(v.kind);
  const isBike = BIKE_KINDS.has(v.kind);
  const isTank = v.kind === 'rhino';
  const isAuto = v.kind === 'rickshaw';
  const isEmergency = POLICE_KINDS.has(v.kind) || v.kind === 'ambulance' || v.kind === 'firetruck';
  const flying = isAir && (Math.abs(v.speed) > 1.5 || isPlayer);
  const scale = flying ? 1.18 : 1;
  const hw = (v.width * 0.5) * scale;
  const hl = (v.length * 0.5) * scale;

  ctx.save();
  ctx.translate(v.x, v.z);

  // Soft shadow (offset when flying)
  ctx.save();
  ctx.translate(flying ? 1.9 : 0.45, flying ? 2.2 : 0.55);
  ctx.rotate(-v.heading);
  ctx.fillStyle = flying ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.34)';
  roundRect(ctx, -hw, -hl, hw * 2, hl * 2, isBike ? hw : 0.45);
  ctx.fill();
  ctx.restore();

  // Boat water wake
  if (isWater && Math.abs(v.speed) > 2) {
    ctx.save();
    ctx.rotate(-v.heading);
    ctx.strokeStyle = 'rgba(224,242,254,0.48)';
    ctx.lineWidth = 0.25;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.7, -hl);
    ctx.lineTo(-hw * 2.1, -hl - 3.6);
    ctx.moveTo(hw * 0.7, -hl);
    ctx.lineTo(hw * 2.1, -hl - 3.6);
    ctx.stroke();
    ctx.restore();
  }

  ctx.rotate(-v.heading);

  // Headlight cones at dusk/night
  if ((night > 0.2 || isPlayer) && (v.occupant !== 'none' || v.sirenOn)) {
    const coneAlpha = Math.max(0.08, night * 0.34);
    const grad = ctx.createLinearGradient(0, hl, 0, hl + (isAir ? 18 : 12));
    grad.addColorStop(0, `rgba(255,248,204,${coneAlpha})`);
    grad.addColorStop(1, 'rgba(255,248,204,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.85, hl - 0.1);
    ctx.lineTo(hw * 0.85, hl - 0.1);
    ctx.lineTo(hw * 3.2, hl + 12);
    ctx.lineTo(-hw * 3.2, hl + 12);
    ctx.closePath();
    ctx.fill();
  }

  // Neon underglow
  if (v.neon) {
    ctx.strokeStyle = v.colorIndex % 2 === 0 ? 'rgba(34,211,238,0.85)' : 'rgba(244,63,94,0.85)';
    ctx.lineWidth = 0.38;
    roundRect(ctx, -hw - 0.18, -hl - 0.18, (hw + 0.18) * 2, (hl + 0.18) * 2, 0.55);
    ctx.stroke();
  }

  if (v.kind === 'fighter_jet' || v.kind === 'seaplane') {
    // Swept wings
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(0, hl * 0.55);
    ctx.lineTo(hw * 3.2, -hl * 0.25);
    ctx.lineTo(hw * 3.0, -hl * 0.65);
    ctx.lineTo(0, -hl * 0.2);
    ctx.lineTo(-hw * 3.0, -hl * 0.65);
    ctx.lineTo(-hw * 3.2, -hl * 0.25);
    ctx.closePath();
    ctx.fill();
    // Tail stabilizers
    ctx.fillStyle = v.accent;
    ctx.fillRect(-hw * 1.4, -hl * 0.95, hw * 2.8, hl * 0.28);
    // Fuselage
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(0, hl * 1.25);
    ctx.lineTo(hw * 0.72, -hl * 0.95);
    ctx.lineTo(-hw * 0.72, -hl * 0.95);
    ctx.closePath();
    ctx.fill();
    // Cockpit canopy
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.ellipse(0, hl * 0.25, hw * 0.34, hl * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    // Afterburner
    if (v.speed > 12) {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.36, -hl);
      ctx.lineTo(hw * 0.36, -hl);
      ctx.lineTo(0, -hl - 1.6 - Math.sin(elapsed * 40) * 0.4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (v.kind === 'helicopter') {
    // Tail boom
    ctx.fillStyle = v.color;
    ctx.fillRect(-0.28, -hl * 1.35, 0.56, hl * 1.1);
    ctx.fillRect(-0.9, -hl * 1.32, 1.8, 0.26);
    // Body pod
    roundRect(ctx, -hw, -hl * 0.65, hw * 2, hl * 1.5, hw * 0.75);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, -hw * 0.78, hl * 0.12, hw * 1.56, hl * 0.62, hw * 0.55);
    ctx.fill();
    // Spinning rotor blades
    ctx.save();
    ctx.rotate(elapsed * (flying ? 26 : 4));
    ctx.strokeStyle = 'rgba(15,23,42,0.88)';
    ctx.lineWidth = 0.26;
    ctx.beginPath();
    ctx.moveTo(-hl * 1.55, 0);
    ctx.lineTo(hl * 1.55, 0);
    ctx.moveTo(0, -hl * 1.55);
    ctx.lineTo(0, hl * 1.55);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, 0, 0.26, 0, Math.PI * 2);
    ctx.fill();
  } else if (isTank) {
    // Tracks
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-hw - 0.18, -hl, 0.55, hl * 2);
    ctx.fillRect(hw - 0.37, -hl, 0.55, hl * 2);
    // Hull
    ctx.fillStyle = v.color;
    roundRect(ctx, -hw + 0.15, -hl + 0.1, (hw - 0.15) * 2, (hl - 0.1) * 2, 0.25);
    ctx.fill();
    // Turret & barrel
    ctx.fillStyle = '#365314';
    roundRect(ctx, -hw * 0.62, -hl * 0.35, hw * 1.24, hl * 0.8, 0.25);
    ctx.fill();
    ctx.fillStyle = '#1a2e05';
    ctx.fillRect(-0.18, hl * 0.25, 0.36, hl * 1.05);
  } else if (isWater) {
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.moveTo(0, hl * 1.15);
    ctx.quadraticCurveTo(hw * 1.1, hl * 0.25, hw * 0.9, -hl);
    ctx.lineTo(-hw * 0.9, -hl);
    ctx.quadraticCurveTo(-hw * 1.1, hl * 0.25, 0, hl * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, -hw * 0.6, -hl * 0.55, hw * 1.2, hl * 0.9, 0.3);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-hw * 0.52, hl * 0.15, hw * 1.04, hl * 0.28);
  } else if (isBike) {
    // Tires
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-hw * 0.38, -hl, hw * 0.76, hl * 0.62);
    ctx.fillRect(-hw * 0.38, hl * 0.38, hw * 0.76, hl * 0.62);
    // Body / fuel tank
    ctx.fillStyle = v.color;
    roundRect(ctx, -hw * 0.6, -hl * 0.55, hw * 1.2, hl * 1.15, hw * 0.5);
    ctx.fill();
    // Handlebars
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.moveTo(-hw * 1.15, hl * 0.45);
    ctx.lineTo(hw * 1.15, hl * 0.45);
    ctx.stroke();
    // Rider helmet if occupied
    if (v.occupant !== 'none') {
      ctx.fillStyle = isPlayer ? '#f59e0b' : '#334155';
      ctx.beginPath();
      ctx.arc(0, -hl * 0.05, 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isAuto) {
    // Iconic Indian green/yellow auto rickshaw
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, hl * 1.08);
    ctx.lineTo(hw, hl * 0.35);
    ctx.lineTo(hw, -hl);
    ctx.lineTo(-hw, -hl);
    ctx.lineTo(-hw, hl * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    roundRect(ctx, -hw * 0.88, -hl * 0.9, hw * 1.76, hl * 1.35, 0.3);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-hw * 0.65, hl * 0.42, hw * 1.3, hl * 0.28);
  } else {
    // Wheels (4 corners)
    ctx.fillStyle = '#0f172a';
    const wy = hl * 0.58;
    ctx.fillRect(-hw - 0.12, wy - 0.38, 0.22, 0.76);
    ctx.fillRect(hw - 0.1, wy - 0.38, 0.22, 0.76);
    ctx.fillRect(-hw - 0.12, -wy - 0.38, 0.22, 0.76);
    ctx.fillRect(hw - 0.1, -wy - 0.38, 0.22, 0.76);

    // Main chassis
    ctx.fillStyle = v.color;
    roundRect(ctx, -hw, -hl, hw * 2, hl * 2, 0.42);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 0.12;
    ctx.stroke();

    // Hood highlight & stripe for sport cars
    if (v.kind === 'pegassi' || v.kind === 'cheetah' || v.kind === 'lowrider') {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(-hw * 0.24, hl * 0.25, hw * 0.48, hl * 0.65);
      // Rear engine vents
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, -hw * 0.62, -hl * 0.82, hw * 1.24, hl * 0.44, 0.16);
      ctx.fill();
    }

    // Windshield & rear glass
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, -hw * 0.78, hl * 0.04, hw * 1.56, hl * 0.42, 0.18);
    ctx.fill();
    if (v.kind !== 'convertible') {
      ctx.fillStyle = v.kind === 'kaali_peeli' ? '#facc15' : v.kind === 'desi_truck' ? '#f97316' : 'rgba(255,255,255,0.18)';
      roundRect(ctx, -hw * 0.72, -hl * 0.42, hw * 1.44, hl * 0.56, 0.2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#451a03';
      roundRect(ctx, -hw * 0.68, -hl * 0.36, hw * 1.36, hl * 0.46, 0.14);
      ctx.fill();
    }

    // Kaali Peeli / Desi truck colorful art stripe
    if (v.kind === 'desi_truck' || v.truckArt) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-hw * 0.85, -hl * 0.9, hw * 1.7, 0.28);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(-hw * 0.85, -hl * 0.6, hw * 1.7, 0.22);
    }

    // Thar spare wheel on rear
    if (v.kind === 'thar_4x4' || v.kind === 'mafia_suv') {
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, -hw * 0.34, -hl - 0.22, hw * 0.68, 0.34, 0.12);
      ctx.fill();
    }

    // Spoiler wing
    if (v.spoiler) {
      ctx.fillStyle = '#111827';
      ctx.fillRect(-hw * 1.04, -hl + 0.06, hw * 2.08, 0.28);
    }

    // Emergency roof lightbar
    if (isEmergency) {
      const flash = Math.floor(elapsed * 10) % 2 === 0;
      const activeSiren = Boolean(v.sirenOn || (v.isPolice && v.occupant === 'police'));
      ctx.fillStyle = activeSiren && flash ? '#ff2a4b' : '#991b1b';
      ctx.fillRect(-hw * 0.56, -0.1, hw * 0.54, 0.34);
      ctx.fillStyle = activeSiren && !flash ? '#38bdf8' : '#1e3a8a';
      ctx.fillRect(0.02, -0.1, hw * 0.54, 0.34);
      if (activeSiren) {
        ctx.fillStyle = flash ? 'rgba(255,42,75,0.28)' : 'rgba(56,189,248,0.28)';
        ctx.beginPath();
        ctx.arc(flash ? -hw * 0.4 : hw * 0.4, 0.06, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Headlights & taillights
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-hw * 0.78, hl - 0.14, hw * 0.38, 0.16);
    ctx.fillRect(hw * 0.4, hl - 0.14, hw * 0.38, 0.16);
    ctx.fillStyle = v.speed < 0 ? '#ffffff' : '#ef4444';
    ctx.fillRect(-hw * 0.78, -hl, hw * 0.42, 0.15);
    ctx.fillRect(hw * 0.36, -hl, hw * 0.42, 0.15);
  }

  // Player selection ring highlight
  if (isPlayer) {
    ctx.strokeStyle = 'rgba(251,191,36,0.65)';
    ctx.lineWidth = 0.14;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(hw, hl) + 0.55, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPerson2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  z: number,
  heading: number,
  stride: number,
  shirt: string,
  pants: string,
  hair: string,
  skin: string,
  opts?: {
    scale?: number;
    sunglasses?: boolean;
    mask?: boolean;
    isPlayer?: boolean;
    muzzleFlash?: number;
    meleeSwing?: number;
    hpRatio?: number;
    role?: Ped2D['role'];
  },
): void {
  const sc = opts?.scale ?? 1;
  const swing = Math.sin(stride) * 0.32 * sc;
  ctx.save();
  ctx.translate(x, z);

  // Player indicator halo
  if (opts?.isPlayer) {
    ctx.strokeStyle = 'rgba(251,191,36,0.85)';
    ctx.lineWidth = 0.14;
    ctx.beginPath();
    ctx.arc(0, 0, 0.92 * sc, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0.18, 0.22, 0.56 * sc, 0.42 * sc, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(-heading);

  // Legs
  ctx.fillStyle = pants;
  roundRect(ctx, -0.32 * sc, -0.18 + swing, 0.24 * sc, 0.48 * sc, 0.1);
  ctx.fill();
  roundRect(ctx, 0.08 * sc, -0.18 - swing, 0.24 * sc, 0.48 * sc, 0.1);
  ctx.fill();

  // Arms
  ctx.fillStyle = skin;
  roundRect(ctx, -0.58 * sc, -0.12 - swing * 0.8, 0.22 * sc, 0.46 * sc, 0.1);
  ctx.fill();
  roundRect(ctx, 0.36 * sc, -0.12 + swing * 0.8 + (opts?.isPlayer ? 0.14 : 0), 0.22 * sc, 0.46 * sc, 0.1);
  ctx.fill();

  // Shoulders / torso
  ctx.fillStyle = shirt;
  roundRect(ctx, -0.44 * sc, -0.26 * sc, 0.88 * sc, 0.54 * sc, 0.22 * sc);
  ctx.fill();

  // Head
  ctx.fillStyle = opts?.mask ? '#111827' : skin;
  ctx.beginPath();
  ctx.arc(0, 0.02, 0.31 * sc, 0, Math.PI * 2);
  ctx.fill();
  // Hair cap (back of head in top-down view)
  if (!opts?.mask) {
    ctx.fillStyle = opts?.role === 'police' ? '#1e3a8a' : hair;
    ctx.beginPath();
    ctx.arc(0, -0.04 * sc, 0.3 * sc, Math.PI * 1.05, Math.PI * -0.05, false);
    ctx.fill();
  }
  // Sunglasses
  if (opts?.sunglasses) {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-0.22 * sc, 0.16 * sc, 0.44 * sc, 0.12 * sc);
  }

  // Muzzle flash
  if (opts?.muzzleFlash && opts.muzzleFlash > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0.32 * sc, 0.72 * sc, 0.42 * sc * opts.muzzleFlash, 0, Math.PI * 2);
    ctx.fill();
  }

  // Melee slash arc
  if (opts?.meleeSwing && opts.meleeSwing > 0) {
    ctx.strokeStyle = `rgba(251,191,36,${opts.meleeSwing})`;
    ctx.lineWidth = 0.28;
    ctx.beginPath();
    ctx.arc(0, 0.2, 1.55 * sc, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }

  ctx.restore();

  // Hostile mini HP bar
  if (opts?.hpRatio !== undefined && opts.hpRatio < 1 && opts.hpRatio > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-0.65, -1.05, 1.3, 0.22);
    ctx.fillStyle = opts.role === 'police' ? '#38bdf8' : '#ef4444';
    ctx.fillRect(-0.6, -1.0, 1.2 * opts.hpRatio, 0.12);
  }

  ctx.restore();
}

function drawBuilding2D(ctx: CanvasRenderingContext2D, b: Building2D, camX: number, camZ: number, low: boolean): void {
  const bx = b.x - b.w * 0.5;
  const bz = b.z - b.d * 0.5;

  // Ground drop shadow
  ctx.fillStyle = 'rgba(9,13,22,0.28)';
  ctx.fillRect(bx + b.h * 0.18, bz + b.h * 0.2, b.w, b.d);

  // Camera-relative 2.5D rooftop parallax offset
  const ext = low ? 0 : Math.min(b.h * 0.16, 4.8);
  const dx = ((b.x - camX) / 52) * ext;
  const dz = ((b.z - camZ) / 52) * ext;
  const rx = bx + dx;
  const rz = bz + dz;

  // Extruded walls (4 visible quads)
  if (!low && (Math.abs(dx) > 0.08 || Math.abs(dz) > 0.08)) {
    const drawQuad = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number, col: string) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fill();
    };
    if (dz > 0) drawQuad(bx, bz, bx + b.w, bz, rx + b.w, rz, rx, rz, b.wall);
    if (dz < 0) drawQuad(bx, bz + b.d, bx + b.w, bz + b.d, rx + b.w, rz + b.d, rx, rz + b.d, b.wallDark);
    if (dx > 0) drawQuad(bx, bz, bx, bz + b.d, rx, rz + b.d, rx, rz, b.wallDark);
    if (dx < 0) drawQuad(bx + b.w, bz, bx + b.w, bz + b.d, rx + b.w, rz + b.d, rx + b.w, rz, b.wall);
  }

  // Rooftop base
  ctx.fillStyle = b.roof;
  ctx.fillRect(rx, rz, b.w, b.d);
  ctx.strokeStyle = 'rgba(15,23,42,0.45)';
  ctx.lineWidth = 0.25;
  ctx.strokeRect(rx, rz, b.w, b.d);

  const cx = rx + b.w * 0.5;
  const cz = rz + b.d * 0.5;

  // Specialized landmark rooftops
  if (b.style === 'taj' || b.style === 'charminar') {
    const mOffX = b.w * 0.42;
    const mOffZ = b.d * 0.42;
    ctx.fillStyle = b.style === 'taj' ? '#ffffff' : '#fef3c7';
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.arc(cx + sx * mOffX, cz + sz * mOffZ, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cz, b.style === 'taj' ? 5.6 : 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cz, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'golden_temple') {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(rx + 2, rz + 2, b.w - 4, b.d - 4);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx, cz, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(cx - 1.2, cz - 1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'india_gate') {
    // Triumphal arch opening cutout
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 2.6, cz - 1.6, 5.2, 3.2);
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(cx, cz, 1.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'helipad') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.arc(cx, cz, Math.min(b.w, b.d) * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 4.8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', cx, cz + 0.2);
  } else if (b.style === 'dome') {
    ctx.fillStyle = b.accent ?? '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cz, Math.min(b.w, b.d) * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (b.style === 'glass') {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.2;
    for (let gx = rx + 2.5; gx < rx + b.w - 1; gx += 3.5) {
      ctx.beginPath();
      ctx.moveTo(gx, rz + 1);
      ctx.lineTo(gx, rz + b.d - 1);
      ctx.stroke();
    }
    ctx.strokeRect(rx + 1.4, rz + 1.4, b.w - 2.8, b.d - 2.8);
  } else if (b.style === 'hawa_mahal') {
    ctx.fillStyle = '#fef3c7';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * 3.1, cz, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.style === 'gateway') {
    // Yellow basalt arch opening + 4 octagonal corner turrets + central dome
    ctx.fillStyle = '#5c4119';
    ctx.fillRect(cx - 2.2, cz - 3.6, 4.4, 7.2);
    ctx.fillStyle = '#c9a45f';
    ctx.beginPath();
    ctx.arc(cx, cz, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.arc(cx + sx * 3.6, cz + sz * 6.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.style === 'statue_of_unity') {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, cz, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 0.4;
    ctx.stroke();
    ctx.fillStyle = '#9b643c';
    ctx.beginPath();
    ctx.arc(cx, cz, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d49464';
    ctx.beginPath();
    ctx.arc(cx - 0.6, cz - 0.6, 1.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'howrah_bridge') {
    // Twin steel cantilever pylons + X-braced cross truss
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(rx + 1.2, rz + 1.0, b.w - 2.4, b.d - 2.0);
    ctx.beginPath();
    ctx.moveTo(rx + 4, rz + 1.0);
    ctx.lineTo(rx + b.w - 4, rz + b.d - 1.0);
    ctx.moveTo(rx + b.w - 4, rz + 1.0);
    ctx.lineTo(rx + 4, rz + b.d - 1.0);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    for (const [px, pz] of [[rx + 2, rz + 2], [rx + b.w - 2, rz + 2], [rx + 2, rz + b.d - 2], [rx + b.w - 2, rz + b.d - 2]]) {
      ctx.beginPath();
      ctx.arc(px, pz, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.style === 'ganga_ghat') {
    // Terraced sandstone steps + twin golden Kashi Vishwanath shikharas + priest umbrellas
    ctx.fillStyle = '#c27b43';
    for (let s = 0; s < 4; s++) {
      ctx.fillRect(rx + s * 1.4, rz, 1.1, b.d);
    }
    ctx.fillStyle = '#fbbf24';
    for (const sz of [-5.2, 5.2]) {
      ctx.beginPath();
      ctx.arc(cx + 2.2, cz + sz, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(cx - 1.2, cz, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'victoria_memorial') {
    ctx.fillStyle = '#ffffff';
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.arc(cx + sx * 6.2, cz + sz * 5.2, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cz, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cz, 0.85, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'gopuram') {
    const tiers = ['#ef4444', '#f97316', '#facc15', '#10b981', '#0ea5e9'];
    tiers.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(rx + i * 1.1, rz + i * 0.9, b.w - i * 2.2, b.d - i * 1.8);
    });
  } else if (b.style === 'isro_hq') {
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(rx + 2, rz + 2, b.w - 4, b.d - 4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.arc(cx, cz, 3.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(cx, cz, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'mandir') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cz, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cz, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.style === 'hut') {
    ctx.strokeStyle = 'rgba(120,53,15,0.55)';
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(rx, rz);
    ctx.lineTo(cx, cz);
    ctx.lineTo(rx + b.w, rz);
    ctx.moveTo(rx, rz + b.d);
    ctx.lineTo(cx, cz);
    ctx.lineTo(rx + b.w, rz + b.d);
    ctx.stroke();
  } else {
    // Inner parapet & rooftop AC / water tank detail
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.25;
    ctx.strokeRect(rx + 1.2, rz + 1.2, b.w - 2.4, b.d - 2.4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(rx + 2.2, rz + 2.2, 2.2, 1.6);
    if (b.accent) {
      ctx.fillStyle = b.accent;
      ctx.fillRect(rx + 1.2, rz + b.d - 2.2, b.w - 2.4, 0.9);
    }
  }

  // Crisp landmark rooftop label
  if (b.label) {
    ctx.fillStyle = 'rgba(15,23,42,0.82)';
    ctx.font = 'bold 1.85px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(b.label).width + 1.8;
    const ly = b.style === 'helipad' ? rz + b.d - 2.2 : cz;
    roundRect(ctx, cx - tw * 0.5, ly - 1.35, tw, 2.6, 0.6);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(b.label, cx, ly);
  }
}

function drawTree2D(ctx: CanvasRenderingContext2D, t: Tree2D, elapsed: number): void {
  const sway = Math.sin(elapsed * 1.4 + t.x * 0.2 + t.z * 0.15) * 0.18;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.arc(t.x + 0.65, t.z + 0.75, t.r * 0.95, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(t.x + sway, t.z);
  if (t.kind === 'palm') {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3 + sway * 0.2);
      ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#16a34a';
      ctx.beginPath();
      ctx.ellipse(t.r * 0.55, 0, t.r * 0.62, t.r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(0, 0, t.r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (t.kind === 'snow_pine' || t.kind === 'pine') {
    ctx.fillStyle = t.kind === 'snow_pine' ? '#1e3a34' : '#14532d';
    ctx.beginPath();
    ctx.arc(0, 0, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.kind === 'snow_pine' ? '#f1f5f9' : '#166534';
    ctx.beginPath();
    ctx.arc(-t.r * 0.12, -t.r * 0.12, t.r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(0, 0, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(-t.r * 0.25, -t.r * 0.22, t.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGymInterior2D(ctx: CanvasRenderingContext2D, w: number, h: number, s: World2DRenderState): void {
  const g = s.gymInterior;
  ctx.fillStyle = '#0b101b';
  ctx.fillRect(0, 0, w, h);

  const zoom = Math.min(w / 36, h / 28);
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(zoom, zoom);

  // Rubber gym floor
  ctx.fillStyle = '#1e2430';
  roundRect(ctx, -16, -12.5, 32, 25, 0.8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 0.08;
  for (let x = -14; x <= 14; x += 2) {
    ctx.beginPath();
    ctx.moveTo(x, -12.5);
    ctx.lineTo(x, 12.5);
    ctx.stroke();
  }
  for (let z = -10; z <= 10; z += 2) {
    ctx.beginPath();
    ctx.moveTo(-16, z);
    ctx.lineTo(16, z);
    ctx.stroke();
  }

  // Green yoga & turf zone strip
  ctx.fillStyle = 'rgba(16,185,129,0.22)';
  ctx.fillRect(-1.8, 3.0, 4.4, 3.8);
  // Wall outline
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 0.35;
  ctx.strokeRect(-16, -12.5, 32, 25);

  // Header sign
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 1.3px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IRON GYM · BHARAT FITNESS', 0, -10.8);

  // Exit mat at bottom
  ctx.fillStyle = '#ef4444';
  roundRect(ctx, -2.5, 11.4, 5, 1.0, 0.25);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 0.68px sans-serif';
  ctx.fillText('EXIT', 0, 12.1);

  // Draw all 16 stations
  for (const st of GYM_STATIONS) {
    const isNear = g.nearbyMachineId === st.id;
    const isAct = g.activeMachineId === st.id;
    ctx.save();
    ctx.translate(st.localX, st.localZ);
    ctx.fillStyle = isAct ? '#f59e0b' : isNear ? '#22d3ee' : st.miniGame === 'yoga' ? '#10b981' : st.miniGame === 'hiit' ? '#f43f5e' : '#334155';
    roundRect(ctx, -1.65, -1.05, 3.3, 2.1, 0.35);
    ctx.fill();
    ctx.strokeStyle = isAct || isNear ? '#ffffff' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 0.1;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 0.56px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.name.slice(0, 14), 0, -0.15);
    ctx.fillStyle = 'rgba(226,232,240,0.8)';
    ctx.font = '0.42px sans-serif';
    ctx.fillText(st.posture.toUpperCase(), 0, 0.55);
    ctx.restore();
  }

  // Player inside gym
  const pOut = OUTFIT_COLORS[s.player.protagonist][s.player.outfit];
  const pHair = HAIR_COLORS[s.player.protagonist][s.player.hair];
  const pulse = g.workingOut ? 1 + Math.sin(s.elapsed * 9) * 0.08 : 1;
  drawPerson2D(ctx, g.localX, g.localZ, g.heading, g.stride, pOut.top, pOut.pants, pHair, '#d29c76', {
    scale: (1 + (s.player.muscle / 100) * 0.25) * pulse,
    sunglasses: s.player.sunglasses,
    mask: s.player.mask,
    isPlayer: true,
  });

  ctx.restore();
}

export function drawWorld2D(ctx: CanvasRenderingContext2D, w: number, h: number, s: World2DRenderState): void {
  if (s.gymInterior.active) {
    drawGymInterior2D(ctx, w, h, s);
    return;
  }

  const pal = BIOME_GROUND[s.biome] ?? BIOME_GROUND.main;
  const zoom = s.zoom;
  const halfW = w / (2 * zoom) + 28;
  const halfH = h / (2 * zoom) + 28;
  const minVX = s.camX - halfW;
  const maxVX = s.camX + halfW;
  const minVZ = s.camZ - halfH;
  const maxVZ = s.camZ + halfH;
  const night = getNightFactor(s.gameTimeHours);

  // 1. Ocean fill
  ctx.fillStyle = pal.sea;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5 + s.shakeX, h * 0.5 + s.shakeY);
  ctx.scale(zoom, zoom);
  ctx.translate(-s.camX, -s.camZ);

  // Animated sea ripples
  if (!s.lowQuality) {
    ctx.strokeStyle = 'rgba(224,242,254,0.13)';
    ctx.lineWidth = 0.35;
    const step = 18;
    const sx = Math.floor(minVX / step) * step;
    const sz = Math.floor(minVZ / step) * step;
    const wave = Math.sin(s.elapsed * 1.6) * 2.2;
    for (let z = sz; z <= maxVZ; z += step) {
      for (let x = sx; x <= maxVX; x += step) {
        if (!isWater2D(x, z)) continue;
        ctx.beginPath();
        ctx.moveTo(x - 3 + wave, z);
        ctx.quadraticCurveTo(x + wave, z - 0.9, x + 3 + wave, z);
        ctx.stroke();
      }
    }
  }

  // 2. Shallow turquoise coastlines
  drawRoundedLand(ctx, -245, -210, 353, 422, 16, pal.shallow);
  drawRoundedLand(ctx, 90, -210, 102, 120, 14, pal.shallow);
  drawRoundedLand(ctx, 172, -96, 102, 192, 18, pal.shallow);
  drawRoundedLand(ctx, 154, 112, 98, 100, 16, pal.shallow);

  // 3. Golden sandy beaches
  drawRoundedLand(ctx, -242, -207, 344, 414, 14, pal.sand);
  drawRoundedLand(ctx, 176, -92, 94, 184, 16, pal.sand);
  drawRoundedLand(ctx, 158, 116, 90, 92, 14, pal.sand);

  // 4. Main turf landmasses
  drawRoundedLand(ctx, -240, -205, 326, 408, 12, pal.grass);
  drawRoundedLand(ctx, 82, -205, 106, 109, 10, pal.grass);
  drawRoundedLand(ctx, 186, -84, 76, 168, 12, pal.grass);
  drawRoundedLand(ctx, 166, 124, 74, 76, 10, pal.grass);

  // 5. Distinct regional terrain overlays
  // Himalayan / Kashmir snow ridge (North)
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-240, -205, 428, 66);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-240, -205, 428, 44);
  ctx.fillStyle = '#f8fafc';
  for (let px = -210; px <= 160; px += 48) {
    ctx.beginPath();
    ctx.moveTo(px, -198);
    ctx.lineTo(px + 22, -162);
    ctx.lineTo(px - 22, -162);
    ctx.closePath();
    ctx.fill();
  }

  // Swades Kisan Gaon mustard (sarson) & wheat fields
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-186, -154, 44, 30);
  ctx.fillRect(-138, -154, 34, 24);
  ctx.fillStyle = '#65a30d';
  ctx.fillRect(-186, -120, 40, 32);
  ctx.strokeStyle = 'rgba(133,77,14,0.28)';
  ctx.lineWidth = 0.4;
  for (let fy = -152; fy < -124; fy += 3.5) {
    ctx.beginPath();
    ctx.moveTo(-186, fy);
    ctx.lineTo(-142, fy);
    ctx.stroke();
  }
  // Gaon village well
  ctx.fillStyle = '#78716c';
  ctx.beginPath();
  ctx.arc(-136, -112, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(-136, -112, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Rajasthan warm desert sand patch around Hawa Mahal
  ctx.fillStyle = 'rgba(234,179,102,0.45)';
  ctx.fillRect(-94, -8, 34, 52);

  // Golden Temple sacred Sarovar pool
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(92, -150, 40, 40);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(96, -146, 32, 32);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(109, -118, 6, 8); // causeway into Harmandir Sahib

  // Kerala Alleppey Backwaters lagoon + floating houseboat
  drawRoundedLand(ctx, -98, 132, 112, 54, 16, pal.shallow);
  drawRoundedLand(ctx, -94, 136, 104, 46, 14, pal.sea);
  ctx.fillStyle = '#92400e';
  roundRect(ctx, -46 + Math.sin(s.elapsed * 0.4) * 8, 156, 7.5, 2.8, 1.0);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  roundRect(ctx, -44.2 + Math.sin(s.elapsed * 0.4) * 8, 156.4, 4.0, 2.0, 0.7);
  ctx.fill();

  // Bharat International Airport tarmac & runway
  ctx.fillStyle = '#475569';
  ctx.fillRect(-166, -24, 58, 92);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-144, -20, 22, 84);
  ctx.fillStyle = '#f8fafc';
  for (let rx = -142; rx <= -124; rx += 3) {
    ctx.fillRect(rx, -18, 1.4, 4.2);
    ctx.fillRect(rx, 58, 1.4, 4.2);
  }
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 0.45;
  ctx.setLineDash([3.5, 3]);
  ctx.beginPath();
  ctx.moveTo(-133, -12);
  ctx.lineTo(-133, 56);
  ctx.stroke();
  ctx.setLineDash([]);
  // Parked white passenger jet silhouette on apron
  ctx.save();
  ctx.translate(-146, 40);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-1.3, -7, 2.6, 14);
  ctx.beginPath();
  ctx.moveTo(-9, -1);
  ctx.lineTo(9, -1);
  ctx.lineTo(1.2, 2.5);
  ctx.lineTo(-1.2, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(-3.2, -7.2, 6.4, 1.5);
  ctx.restore();

  // Taj Mahal charbagh reflecting pool
  ctx.fillStyle = '#15803d';
  ctx.fillRect(202, -4, 24, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(212.5, -4, 3, 16);

  // Ocean Drive colorful beach umbrellas
  const umbColors = ['#f43f5e', '#22d3ee', '#facc15', '#a855f7', '#fb923c'];
  for (let i = 0; i < 14; i++) {
    const uz = -76 + i * 12;
    if (Math.abs(uz + 54) < 8 || Math.abs(uz - 36) < 8) continue;
    ctx.fillStyle = umbColors[i % umbColors.length];
    ctx.beginPath();
    ctx.arc(95.5 + (i % 2) * 2.2, uz, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Vande Bharat Railway track (z = -84)
  ctx.fillStyle = '#57534e';
  ctx.fillRect(-240, -87, 505, 6);
  ctx.fillStyle = '#44403c';
  for (let tx = Math.max(-240, Math.floor(minVX / 2.2) * 2.2); tx <= Math.min(265, maxVX); tx += 2.2) {
    ctx.fillRect(tx, -86.2, 0.7, 4.4);
  }
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-240, -85.4, 505, 0.45);
  ctx.fillRect(-240, -83.0, 505, 0.45);

  // 7. Sidewalks & Asphalt Road Network
  ctx.fillStyle = '#b4b9c2';
  for (const rx of ROAD_XS) {
    const zMin = rx >= 200 ? -82 : -112;
    const zMax = rx === 200 ? 190 : rx === 228 ? 80 : 114;
    ctx.fillRect(rx - ROAD_W * 0.5 - 1.6, zMin, ROAD_W + 3.2, zMax - zMin);
  }
  for (const rz of ROAD_ZS) {
    const xMax = rz === -54 || rz === 36 ? 236 : 82;
    ctx.fillRect(-108, rz - ROAD_W * 0.5 - 1.6, xMax + 108, ROAD_W + 3.2);
  }
  ctx.fillStyle = '#2b303a';
  for (const rx of ROAD_XS) {
    const zMin = rx >= 200 ? -82 : -112;
    const zMax = rx === 200 ? 190 : rx === 228 ? 80 : 114;
    ctx.fillRect(rx - ROAD_W * 0.5, zMin, ROAD_W, zMax - zMin);
  }
  for (const rz of ROAD_ZS) {
    const xMax = rz === -54 || rz === 36 ? 236 : 82;
    ctx.fillRect(-108, rz - ROAD_W * 0.5, xMax + 108, ROAD_W);
  }

  // Airport & Gaon connector roads
  ctx.fillStyle = '#2b303a';
  ctx.fillRect(-114, 18, 16, 12);
  ctx.fillRect(-116, -64, 18, 10);
  ctx.fillStyle = '#a68256';
  ctx.fillRect(-142, -108, 42, 6);

  // Dashed road centerlines
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 0.35;
  ctx.setLineDash([2.8, 2.8]);
  for (const rx of ROAD_XS) {
    const zMin = rx >= 200 ? -82 : -112;
    const zMax = rx === 200 ? 190 : rx === 228 ? 80 : 114;
    ctx.beginPath();
    ctx.moveTo(rx, zMin);
    ctx.lineTo(rx, zMax);
    ctx.stroke();
  }
  for (const rz of ROAD_ZS) {
    const xMax = rz === -54 || rz === 36 ? 236 : 82;
    ctx.beginPath();
    ctx.moveTo(-108, rz);
    ctx.lineTo(xMax, rz);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // India Gate circular roundabout plaza
  ctx.fillStyle = '#d6c3a5';
  ctx.beginPath();
  ctx.arc(0, 10, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b303a';
  ctx.beginPath();
  ctx.arc(0, 10, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d7c3f';
  ctx.beginPath();
  ctx.arc(0, 10, 10.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e7d5b8';
  ctx.fillRect(-2.5, -24, 5, 70); // Kartavya Path walkway

  // Sea-Link twin A-frame bridge pylons & stay cables
  for (const bz of [-54, 36]) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(92, bz - 6.8, 92, 1.1);
    ctx.fillRect(92, bz + 5.7, 92, 1.1);
    for (const px of [122, 156]) {
      ctx.strokeStyle = 'rgba(248,250,252,0.45)';
      ctx.lineWidth = 0.25;
      for (const off of [-18, -10, 10, 18]) {
        ctx.beginPath();
        ctx.moveTo(px, bz);
        ctx.lineTo(px + off, bz - 6.2);
        ctx.moveTo(px, bz);
        ctx.lineTo(px + off, bz + 6.2);
        ctx.stroke();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(px, bz, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(px, bz, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 8. Tire skidmarks
  for (const sk of s.skids) {
    ctx.strokeStyle = `rgba(15,15,20,${sk.alpha})`;
    ctx.lineWidth = 0.28;
    ctx.beginPath();
    ctx.moveTo(sk.x1, sk.z1);
    ctx.lineTo(sk.x2, sk.z2);
    ctx.stroke();
  }

  // 9. Interactive glowing spot rings
  for (const sp of s.spots) {
    if (sp.x < minVX || sp.x > maxVX || sp.z < minVZ || sp.z > maxVZ) continue;
    const isPainted = sp.kind === 'spray_tag' && s.paintedTags.has(sp.id);
    if (isPainted) continue;
    const col =
      sp.kind === 'heist' ? '#f43f5e' :
      sp.kind === 'gym' ? '#f97316' :
      sp.kind === 'street_race' || sp.kind === 'boat_race' ? '#facc15' :
      sp.kind === 'medical' ? '#10b981' :
      sp.kind === 'garage' || sp.kind === 'pay_n_spray' ? '#38bdf8' :
      sp.kind === 'spray_tag' ? '#22c55e' : '#a855f7';
    const r = 2.0 + Math.sin(s.elapsed * 3.5 + sp.x) * 0.22;
    ctx.fillStyle = `${col}33`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.z, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 0.24;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 1.15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sp.name.slice(0, 14), sp.x, sp.z - r - 0.6);
  }

  // Mission / race / custom waypoint rings
  if (s.secondaryMarker) {
    ctx.strokeStyle = s.secondaryMarker.color;
    ctx.lineWidth = 0.3;
    ctx.setLineDash([0.8, 0.8]);
    ctx.beginPath();
    ctx.arc(s.secondaryMarker.x, s.secondaryMarker.z, 3.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (s.targetMarker) {
    const tr = (s.targetMarker.radius ?? 3.8) + Math.sin(s.elapsed * 5) * 0.45;
    ctx.fillStyle = `${s.targetMarker.color}30`;
    ctx.beginPath();
    ctx.arc(s.targetMarker.x, s.targetMarker.z, tr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.targetMarker.color;
    ctx.lineWidth = 0.42;
    ctx.stroke();
  }

  // 10. Pickups & planted C4
  for (const pk of s.pickups) {
    ctx.fillStyle = pk.kind === 'cash' ? '#22c55e' : pk.kind === 'medkit' ? '#ef4444' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(pk.x, pk.z, 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 0.8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pk.kind === 'cash' ? '$' : pk.kind === 'medkit' ? '+' : 'A', pk.x, pk.z + 0.05);
  }
  for (const c4 of s.c4s) {
    ctx.fillStyle = Math.floor(s.elapsed * 8) % 2 === 0 ? '#ef4444' : '#111827';
    ctx.beginPath();
    ctx.arc(c4.x, c4.z, 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // 11. Live Vande Bharat Express Train
  const trainX = s.trainX;
  if (trainX + 42 > minVX && trainX - 42 < maxVX && -84 > minVZ && -84 < maxVZ) {
    for (let i = -2; i <= 2; i++) {
      const cx = trainX + i * 11.6;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(cx - 5.2, -85.2, 10.6, 3.6);
      ctx.fillStyle = '#f8fafc';
      roundRect(ctx, cx - 5.4, -85.9, 10.8, 3.4, i === 2 || i === -2 ? 1.4 : 0.4);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(cx - 5.0, -84.6, 10.0, 0.75);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(cx - 5.0, -83.85, 10.0, 0.5);
    }
  }

  // 12. Vehicles (ground & water first)
  for (const v of s.vehicles) {
    if (AIR_KINDS.has(v.kind) && (v.occupant === 'player' || Math.abs(v.speed) > 1.5)) continue;
    if (v.x < minVX || v.x > maxVX || v.z < minVZ || v.z > maxVZ) continue;
    drawVehicle2D(ctx, v, s.elapsed, night, v.occupant === 'player');
  }

  // 13. NPCs, Partner, K9, Player
  for (const p of s.peds) {
    if (p.x < minVX || p.x > maxVX || p.z < minVZ || p.z > maxVZ) continue;
    drawPerson2D(ctx, p.x, p.z, p.heading, p.stride, p.shirt, p.pants, p.hair, p.skin, {
      hpRatio: p.role === 'enemy' || p.role === 'police' ? p.hp / p.maxHp : undefined,
      role: p.role,
    });
  }
  if (s.partner.visible) {
    const o = OUTFIT_COLORS[s.partner.protagonist][s.partner.outfit];
    const hr = HAIR_COLORS[s.partner.protagonist][s.partner.hair];
    drawPerson2D(ctx, s.partner.x, s.partner.z, s.partner.heading, s.partner.stride, o.top, o.pants, hr, '#cf9874', {
      role: 'ally',
    });
  }
  if (s.k9.visible) {
    ctx.save();
    ctx.translate(s.k9.x, s.k9.z);
    ctx.rotate(-s.k9.heading);
    ctx.fillStyle = '#92400e';
    roundRect(ctx, -0.28, -0.45, 0.56, 0.9, 0.2);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(0, 0.32, 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (!s.player.inVehicle) {
    const o = OUTFIT_COLORS[s.player.protagonist][s.player.outfit];
    const hr = HAIR_COLORS[s.player.protagonist][s.player.hair];
    if (s.player.isSwimming) {
      ctx.strokeStyle = 'rgba(224,242,254,0.65)';
      ctx.lineWidth = 0.2;
      ctx.beginPath();
      ctx.arc(s.player.x, s.player.z, 1.0 + Math.sin(s.elapsed * 6) * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (s.player.auraTimer > 0) {
      const aCol = s.player.protagonist === 'lucia' ? '#a855f7' : '#f59e0b';
      const r = 1.2 + (1 - s.player.auraTimer / 1.4) * 14;
      ctx.strokeStyle = aCol;
      ctx.lineWidth = 0.55;
      ctx.globalAlpha = Math.max(0, s.player.auraTimer / 1.4);
      ctx.beginPath();
      ctx.arc(s.player.x, s.player.z, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    drawPerson2D(ctx, s.player.x, s.player.z, s.player.heading, s.player.stride, o.top, o.pants, hr, '#d29c76', {
      scale: 1 + (s.player.muscle / 100) * 0.24,
      sunglasses: s.player.sunglasses,
      mask: s.player.mask,
      isPlayer: true,
      muzzleFlash: s.player.muzzleFlash,
      meleeSwing: s.player.meleeSwing,
    });
  }

  // 14. 2.5D Extruded Buildings (sorted back-to-front by distance from camera)
  const visB: Building2D[] = [];
  for (const b of BUILDINGS_2D) {
    if (b.x + b.w < minVX || b.x - b.w > maxVX || b.z + b.d < minVZ || b.z - b.d > maxVZ) continue;
    visB.push(b);
  }
  visB.sort((a, b) => a.h - b.h);
  for (const b of visB) drawBuilding2D(ctx, b, s.camX, s.camZ, s.lowQuality);

  // 15. Trees
  for (const t of TREES_2D) {
    if (t.x + 5 < minVX || t.x - 5 > maxVX || t.z + 5 < minVZ || t.z - 5 > maxVZ) continue;
    drawTree2D(ctx, t, s.elapsed);
  }

  // 16. Flying aircraft (drawn above buildings!)
  for (const v of s.vehicles) {
    if (!(AIR_KINDS.has(v.kind) && (v.occupant === 'player' || Math.abs(v.speed) > 1.5))) continue;
    drawVehicle2D(ctx, v, s.elapsed, night, v.occupant === 'player');
  }

  // 17. Bullet tracers & particles
  for (const tr of s.tracers) {
    ctx.strokeStyle = tr.color;
    ctx.globalAlpha = Math.max(0, tr.life / tr.maxLife);
    ctx.lineWidth = tr.width;
    ctx.beginPath();
    ctx.moveTo(tr.x1, tr.z1);
    ctx.lineTo(tr.x2, tr.z2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const pt of s.particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = a;
    if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 0.45 * a;
      ctx.beginPath();
      ctx.arc(pt.x, pt.z, pt.r * (1.8 - a), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.z, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Floating combat/reward popups
  for (const fl of s.floats) {
    const a = Math.max(0, fl.life / fl.maxLife);
    ctx.globalAlpha = a;
    ctx.font = 'bold 1.45px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(fl.text, fl.x + 0.12, fl.z + 0.12);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.z);
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  // 18. Screen-space atmosphere tint (dawn / golden / night)
  const hr = ((s.gameTimeHours % 24) + 24) % 24;
  if (night > 0.02) {
    ctx.fillStyle = `rgba(9, 16, 40, ${night * 0.48})`;
    ctx.fillRect(0, 0, w, h);
  } else if (hr >= 16.5 && hr < 19.2) {
    const gAmt = 1 - Math.abs(hr - 17.85) / 1.35;
    ctx.fillStyle = `rgba(249, 115, 22, ${gAmt * 0.14})`;
    ctx.fillRect(0, 0, w, h);
  } else if (hr >= 5.5 && hr < 7.8) {
    const dAmt = 1 - Math.abs(hr - 6.65) / 1.15;
    ctx.fillStyle = `rgba(244, 114, 182, ${dAmt * 0.1})`;
    ctx.fillRect(0, 0, w, h);
  }

  // 19. Rain / storm streaks + lightning flash
  if (s.weather !== 'clear') {
    const count = s.lowQuality ? 45 : s.weather === 'storm' ? 140 : 85;
    ctx.strokeStyle = 'rgba(203,230,255,0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const rx = ((i * 97 + s.elapsed * 260) % (w + 80)) - 40;
      const ry = ((i * 131 + s.elapsed * 680) % (h + 80)) - 40;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
    }
    ctx.stroke();
    if (s.lightningAlpha > 0.01) {
      ctx.fillStyle = `rgba(255,255,255,${s.lightningAlpha * 0.55})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // 20. Offscreen objective compass pointer
  if (s.targetMarker) {
    const sx = w * 0.5 + (s.targetMarker.x - s.camX) * zoom;
    const sy = h * 0.5 + (s.targetMarker.z - s.camZ) * zoom;
    const pad = 54;
    if (sx < pad || sx > w - pad || sy < pad || sy > h - pad) {
      const ang = Math.atan2(sy - h * 0.5, sx - w * 0.5);
      const px = Math.max(pad, Math.min(w - pad, w * 0.5 + Math.cos(ang) * (w * 0.42)));
      const py = Math.max(pad + 20, Math.min(h - pad - 20, h * 0.5 + Math.sin(ang) * (h * 0.38)));
      const dist = Math.round(Math.hypot(s.targetMarker.x - s.player.x, s.targetMarker.z - s.player.z));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = s.targetMarker.color;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-8, -7);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(`${dist}m`, px + 1, py + 21);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`${dist}m`, px, py + 20);
    }
  }

  // 21. Subtle mouse aim reticle on foot
  if (s.aimScreen && !s.player.inVehicle) {
    const { x: ax, y: ay, hostile } = s.aimScreen;
    ctx.strokeStyle = hostile ? '#f43f5e' : 'rgba(248,250,252,0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ax, ay, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hostile ? '#f43f5e' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(ax, ay, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
