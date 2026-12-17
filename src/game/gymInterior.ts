import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import { ProceduralTextureSet } from './textures';
import { GymExerciseId, GymMachineHudInfo } from './types';
import type { ColliderBox } from './world';

export const GYM_ROOM_CX = 1520;
export const GYM_ROOM_CZ = 0;
export const GYM_HALF_W = 16.0;
export const GYM_HALF_D = 12.5;
export const GYM_DOOR = { x: -21.8, z: 48.7 };

export interface GymStationDef extends GymMachineHudInfo {
  localX: number;
  localZ: number;
  anchorX: number;
  anchorY: number;
  anchorZ: number;
  anchorHeading: number;
  exitX: number;
  exitZ: number;
  durationSec: number;
  strengthGain: number;
  staminaSkillGain: number;
  respectGain: number;
  usesDumbbells: boolean;
  cameraDist: number;
  cameraYaw: number;
  cameraHeight: number;
  lookY: number;
}

export const GYM_STATIONS: GymStationDef[] = [
  {
    id: 'bench_press',
    name: 'Bench Press',
    muscleGroup: 'Chest',
    posture: 'Lying',
    repsTarget: 6,
    muscleGain: 14,
    fatBurn: 6,
    strengthGain: 4.5,
    staminaSkillGain: 1.0,
    respectGain: 40,
    usesDumbbells: false,
    localX: -4.4,
    localZ: -8.6,
    anchorX: -4.4,
    anchorY: 0,
    anchorZ: -8.35,
    anchorHeading: 0,
    exitX: -4.4,
    exitZ: -6.1,
    durationSec: 5.8,
    cameraDist: 3.7,
    cameraYaw: 0.78,
    cameraHeight: 1.95,
    lookY: 0.85,
  },
  {
    id: 'incline_press',
    name: 'Incline DB Press',
    muscleGroup: 'Upper Chest',
    posture: 'Seated',
    repsTarget: 6,
    muscleGain: 12,
    fatBurn: 5,
    strengthGain: 3.8,
    staminaSkillGain: 1.0,
    respectGain: 35,
    usesDumbbells: true,
    localX: 0.4,
    localZ: -8.6,
    anchorX: 0.4,
    anchorY: 0,
    anchorZ: -8.45,
    anchorHeading: 0,
    exitX: 0.4,
    exitZ: -6.3,
    durationSec: 5.6,
    cameraDist: 3.4,
    cameraYaw: 0.65,
    cameraHeight: 1.85,
    lookY: 1.0,
  },
  {
    id: 'squat_rack',
    name: 'Barbell Squat',
    muscleGroup: 'Legs',
    posture: 'Standing',
    repsTarget: 6,
    muscleGain: 16,
    fatBurn: 9,
    strengthGain: 5.0,
    staminaSkillGain: 2.2,
    respectGain: 48,
    usesDumbbells: false,
    localX: 5.4,
    localZ: -8.6,
    anchorX: 5.4,
    anchorY: 0,
    anchorZ: -8.45,
    anchorHeading: 0,
    exitX: 5.4,
    exitZ: -6.0,
    durationSec: 6.2,
    cameraDist: 4.1,
    cameraYaw: 0.68,
    cameraHeight: 2.05,
    lookY: 1.15,
  },
  {
    id: 'bicep_curl',
    name: 'Bicep Curls',
    muscleGroup: 'Arms',
    posture: 'Standing',
    repsTarget: 8,
    muscleGain: 11,
    fatBurn: 5,
    strengthGain: 3.2,
    staminaSkillGain: 1.0,
    respectGain: 32,
    usesDumbbells: true,
    localX: -4.4,
    localZ: -1.4,
    anchorX: -4.4,
    anchorY: 0,
    anchorZ: -0.45,
    anchorHeading: Math.PI,
    exitX: -4.4,
    exitZ: 1.2,
    durationSec: 5.4,
    cameraDist: 3.2,
    cameraYaw: Math.PI + 0.62,
    cameraHeight: 1.85,
    lookY: 1.15,
  },
  {
    id: 'shoulder_press',
    name: 'Shoulder Press',
    muscleGroup: 'Shoulders',
    posture: 'Seated',
    repsTarget: 6,
    muscleGain: 12,
    fatBurn: 5,
    strengthGain: 3.6,
    staminaSkillGain: 1.1,
    respectGain: 35,
    usesDumbbells: true,
    localX: 0.4,
    localZ: -1.4,
    anchorX: 0.4,
    anchorY: 0,
    anchorZ: -1.18,
    anchorHeading: 0,
    exitX: 0.4,
    exitZ: 0.9,
    durationSec: 5.6,
    cameraDist: 3.4,
    cameraYaw: 0.58,
    cameraHeight: 1.9,
    lookY: 1.1,
  },
  {
    id: 'deadlift',
    name: 'Barbell Deadlift',
    muscleGroup: 'Full Body',
    posture: 'Standing',
    repsTarget: 5,
    muscleGain: 17,
    fatBurn: 10,
    strengthGain: 5.5,
    staminaSkillGain: 2.0,
    respectGain: 52,
    usesDumbbells: false,
    localX: 5.4,
    localZ: -1.4,
    anchorX: 5.4,
    anchorY: 0.08,
    anchorZ: -1.55,
    anchorHeading: 0,
    exitX: 5.4,
    exitZ: 1.1,
    durationSec: 6.0,
    cameraDist: 3.9,
    cameraYaw: 0.72,
    cameraHeight: 1.8,
    lookY: 0.95,
  },
  {
    id: 'lat_pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    posture: 'Seated',
    repsTarget: 6,
    muscleGain: 13,
    fatBurn: 6,
    strengthGain: 4.0,
    staminaSkillGain: 1.2,
    respectGain: 38,
    usesDumbbells: false,
    localX: 11.8,
    localZ: -8.0,
    anchorX: 11.2,
    anchorY: 0,
    anchorZ: -8.0,
    anchorHeading: Math.PI / 2,
    exitX: 9.0,
    exitZ: -8.0,
    durationSec: 5.8,
    cameraDist: 3.8,
    cameraYaw: -0.95,
    cameraHeight: 2.05,
    lookY: 1.25,
  },
  {
    id: 'pec_deck',
    name: 'Pec Deck Fly',
    muscleGroup: 'Chest',
    posture: 'Seated',
    repsTarget: 7,
    muscleGain: 12,
    fatBurn: 5,
    strengthGain: 3.6,
    staminaSkillGain: 1.0,
    respectGain: 35,
    usesDumbbells: false,
    localX: 11.8,
    localZ: -3.2,
    anchorX: 11.55,
    anchorY: 0,
    anchorZ: -3.2,
    anchorHeading: -Math.PI / 2,
    exitX: 9.0,
    exitZ: -3.2,
    durationSec: 5.8,
    cameraDist: 3.6,
    cameraYaw: -Math.PI / 2 + 0.65,
    cameraHeight: 1.9,
    lookY: 1.12,
  },
  {
    id: 'leg_press',
    name: '45° Leg Press',
    muscleGroup: 'Legs',
    posture: 'Seated',
    repsTarget: 6,
    muscleGain: 15,
    fatBurn: 8,
    strengthGain: 4.8,
    staminaSkillGain: 1.8,
    respectGain: 44,
    usesDumbbells: false,
    localX: 11.4,
    localZ: 1.8,
    anchorX: 10.75,
    anchorY: 0,
    anchorZ: 1.8,
    anchorHeading: Math.PI / 2,
    exitX: 8.4,
    exitZ: 1.8,
    durationSec: 6.0,
    cameraDist: 4.1,
    cameraYaw: 0.18,
    cameraHeight: 1.95,
    lookY: 0.98,
  },
  {
    id: 'pullup_bar',
    name: 'Pull-Up Tower',
    muscleGroup: 'Back & Arms',
    posture: 'Hanging',
    repsTarget: 6,
    muscleGain: 14,
    fatBurn: 7,
    strengthGain: 4.4,
    staminaSkillGain: 1.8,
    respectGain: 42,
    usesDumbbells: false,
    localX: 5.4,
    localZ: 5.0,
    anchorX: 5.4,
    anchorY: 0,
    anchorZ: 5.38,
    anchorHeading: 0,
    exitX: 5.4,
    exitZ: 7.4,
    durationSec: 6.0,
    cameraDist: 3.9,
    cameraYaw: 0.52,
    cameraHeight: 2.15,
    lookY: 1.45,
  },
  {
    id: 'treadmill',
    name: 'Treadmill Run',
    muscleGroup: 'Cardio',
    posture: 'Running',
    repsTarget: 8,
    muscleGain: 4,
    fatBurn: 16,
    strengthGain: 1.0,
    staminaSkillGain: 5.5,
    respectGain: 34,
    usesDumbbells: false,
    localX: -12.0,
    localZ: -5.0,
    anchorX: -11.9,
    anchorY: 0.2,
    anchorZ: -5.0,
    anchorHeading: -Math.PI / 2,
    exitX: -9.0,
    exitZ: -5.0,
    durationSec: 6.4,
    cameraDist: 3.8,
    cameraYaw: 0.95,
    cameraHeight: 1.95,
    lookY: 1.2,
  },
  {
    id: 'spin_bike',
    name: 'Spin Cycle',
    muscleGroup: 'Cardio',
    posture: 'Seated',
    repsTarget: 8,
    muscleGain: 5,
    fatBurn: 14,
    strengthGain: 1.2,
    staminaSkillGain: 5.0,
    respectGain: 32,
    usesDumbbells: false,
    localX: -12.0,
    localZ: 2.0,
    anchorX: -12.15,
    anchorY: 0,
    anchorZ: 2.0,
    anchorHeading: -Math.PI / 2,
    exitX: -9.2,
    exitZ: 2.0,
    durationSec: 6.0,
    cameraDist: 3.5,
    cameraYaw: 0.65,
    cameraHeight: 1.8,
    lookY: 1.08,
  },
  {
    id: 'abs_crunch',
    name: 'Abs Bench',
    muscleGroup: 'Core',
    posture: 'Lying',
    repsTarget: 8,
    muscleGain: 8,
    fatBurn: 12,
    strengthGain: 2.2,
    staminaSkillGain: 2.4,
    respectGain: 34,
    usesDumbbells: false,
    localX: -11.4,
    localZ: 8.2,
    anchorX: -11.55,
    anchorY: 0,
    anchorZ: 8.2,
    anchorHeading: Math.PI / 2,
    exitX: -8.6,
    exitZ: 8.2,
    durationSec: 5.6,
    cameraDist: 3.5,
    cameraYaw: -0.25,
    cameraHeight: 1.75,
    lookY: 0.78,
  },
  {
    id: 'punching_bag',
    name: 'Punching Bag',
    muscleGroup: 'Boxing',
    posture: 'Standing',
    repsTarget: 8,
    muscleGain: 9,
    fatBurn: 13,
    strengthGain: 3.5,
    staminaSkillGain: 3.8,
    respectGain: 40,
    usesDumbbells: false,
    localX: -4.4,
    localZ: 5.0,
    anchorX: -4.4,
    anchorY: 0,
    anchorZ: 5.95,
    anchorHeading: Math.PI,
    exitX: -4.4,
    exitZ: 7.9,
    durationSec: 5.6,
    cameraDist: 3.6,
    cameraYaw: Math.PI - 0.85,
    cameraHeight: 1.9,
    lookY: 1.25,
  },
  {
    id: 'hiit_treadmill',
    name: 'HIIT Sprint Treadmill',
    muscleGroup: 'HIIT Cardio',
    posture: 'Running',
    miniGame: 'hiit',
    repsTarget: 8,
    muscleGain: 7,
    fatBurn: 24,
    strengthGain: 2.2,
    staminaSkillGain: 7.5,
    respectGain: 56,
    usesDumbbells: false,
    localX: -12.0,
    localZ: -1.8,
    anchorX: -11.9,
    anchorY: 0.24,
    anchorZ: -1.8,
    anchorHeading: -Math.PI / 2,
    exitX: -9.6,
    exitZ: -1.8,
    durationSec: 11.5,
    cameraDist: 3.6,
    cameraYaw: 1.05,
    cameraHeight: 1.85,
    lookY: 1.15,
  },
  {
    id: 'yoga_mat',
    name: 'Yoga & Breath Mat',
    muscleGroup: 'Yoga & Core',
    posture: 'Yoga',
    miniGame: 'yoga',
    repsTarget: 6,
    muscleGain: 8,
    fatBurn: 14,
    strengthGain: 2.0,
    staminaSkillGain: 6.5,
    respectGain: 48,
    usesDumbbells: false,
    localX: 0.4,
    localZ: 4.8,
    anchorX: 0.4,
    anchorY: 0.04,
    anchorZ: 4.8,
    anchorHeading: 0,
    exitX: 0.4,
    exitZ: 7.1,
    durationSec: 12.0,
    cameraDist: 3.7,
    cameraYaw: 0.45,
    cameraHeight: 1.75,
    lookY: 0.78,
  },
];

export const YOGA_POSE_NAMES = ['Lotus Breath', 'Sun Reach', 'Warrior II', 'Cobra Stretch'] as const;

export const GYM_STATION_MAP: Record<GymExerciseId, GymStationDef> = GYM_STATIONS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<GymExerciseId, GymStationDef>,
);

export function toGymMachineHud(s: GymStationDef): GymMachineHudInfo {
  return {
    id: s.id,
    name: s.name,
    muscleGroup: s.muscleGroup,
    posture: s.posture,
    repsTarget: s.repsTarget,
    muscleGain: s.muscleGain,
    fatBurn: s.fatBurn,
    miniGame: s.miniGame,
  };
}

interface GymMovingRig {
  benchBar: THREE.Group;
  squatBar: THREE.Group;
  deadliftBar: THREE.Group;
  latBar: THREE.Group;
  latStack: THREE.Mesh;
  latCable: THREE.Mesh;
  pecLeftArm: THREE.Group;
  pecRightArm: THREE.Group;
  pecStack: THREE.Mesh;
  legPressSled: THREE.Group;
  spinFlywheel: THREE.Group;
  spinCrank: THREE.Group;
  treadmillBeltTex: THREE.CanvasTexture;
  hiitBeltTex: THREE.CanvasTexture;
  hiitDeckPivot: THREE.Group;
  hiitRailMat: THREE.MeshBasicMaterial;
  yogaRingMat: THREE.MeshBasicMaterial;
  punchBagPivot: THREE.Group;
  coachRig: CharacterRig;
  memberCurlRig: CharacterRig;
  memberJogRig: CharacterRig;
  ownedTextures: THREE.Texture[];
}

export interface BuiltGymInterior {
  group: THREE.Group;
  colliders: ColliderBox[];
  updateAmbient: (dt: number, elapsed: number) => void;
  applyWorkoutPose: (
    rig: CharacterRig,
    stationId: GymExerciseId,
    phase01: number,
    isWorkingOut: boolean,
    elapsed: number,
    intensity?: number,
  ) => void;
  resetMachineParts: (stationId?: GymExerciseId) => void;
  findNearbyStation: (worldX: number, worldZ: number, radius?: number) => GymStationDef | null;
  dispose: () => void;
}

function makeBoardTex(
  title: string,
  sub: string,
  bg: string,
  fg: string,
  accent: string,
  w = 512,
  h = 128,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, Math.max(8, h * 0.08));
    ctx.fillRect(0, h - Math.max(8, h * 0.08), w, Math.max(8, h * 0.08));
    ctx.fillStyle = fg;
    ctx.font = `900 ${Math.round(h * 0.34)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, h * 0.42);
    ctx.fillStyle = accent;
    ctx.font = `700 ${Math.round(h * 0.17)}px sans-serif`;
    ctx.fillText(sub, w / 2, h * 0.74);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeRubberFloorTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#11151b';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 125, 125);
    ctx.strokeRect(129.5, 1.5, 125, 125);
    ctx.strokeRect(1.5, 129.5, 125, 125);
    ctx.strokeRect(129.5, 129.5, 125, 125);
    // Speckled rubber granules
    for (let i = 0; i < 420; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 151) % 256;
      ctx.fillStyle = i % 9 === 0 ? '#f97316' : i % 3 === 0 ? '#475569' : '#2d3748';
      ctx.fillRect(rx, ry, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 11);
  tex.needsUpdate = true;
  return tex;
}

function makeTurfTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = '#166534';
    for (let y = 0; y < 256; y += 32) {
      ctx.fillRect(0, y, 128, 16);
    }
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(4, 0, 5, 256);
    ctx.fillRect(119, 0, 5, 256);
    ctx.fillRect(14, 124, 100, 4);
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('5M', 64, 114);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.needsUpdate = true;
  return tex;
}

function makeMirrorTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#64748b');
    grad.addColorStop(0.28, '#cbd5e1');
    grad.addColorStop(0.45, '#94a3b8');
    grad.addColorStop(0.68, '#e2e8f0');
    grad.addColorStop(1, '#475569');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(95, 0);
    ctx.lineTo(0, 150);
    ctx.lineTo(0, 90);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(155, 0);
    ctx.lineTo(188, 0);
    ctx.lineTo(25, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBeltTex(stripe = '#f97316'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = '#1e293b';
    for (let y = 0; y < 128; y += 16) {
      ctx.fillRect(6, y, 52, 6);
    }
    ctx.fillStyle = stripe;
    ctx.fillRect(0, 0, 5, 128);
    ctx.fillRect(59, 0, 5, 128);
    ctx.fillRect(20, 56, 24, 7);
    ctx.fillRect(24, 120, 16, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.needsUpdate = true;
  return tex;
}

function makeConsoleTex(label: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 80;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 128, 80);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 120, 72);
    ctx.fillStyle = accent;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(label, 12, 24);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('12.4 KM/H', 10, 50);
    ctx.fillStyle = '#34d399';
    ctx.font = '12px monospace';
    ctx.fillText('BPM 142 · 280K', 10, 68);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function resetCharacterGymPose(rig: CharacterRig): void {
  rig.bodyPivot.position.set(0, 0, 0);
  rig.bodyPivot.rotation.set(0, 0, 0);
  rig.hipGroup.position.set(0, 0.92, 0);
  rig.hipGroup.rotation.set(0, 0, 0);
  rig.headGroup.rotation.set(0, 0, 0);
  rig.leftThigh.rotation.set(0, 0, 0);
  rig.rightThigh.rotation.set(0, 0, 0);
  rig.leftShin.rotation.set(0, 0, 0);
  rig.rightShin.rotation.set(0, 0, 0);
  rig.leftShoulder.rotation.set(0, 0, 0);
  rig.rightShoulder.rotation.set(0, 0, 0);
  rig.leftForearm.rotation.set(0, 0, 0);
  rig.rightForearm.rotation.set(0, 0, 0);
  if (rig.leftDumbbell) rig.leftDumbbell.visible = false;
  if (rig.rightDumbbell) rig.rightDumbbell.visible = false;
  rig.shadow.position.y = 0.025;
}

export function buildIronGymInterior(textures: ProceduralTextureSet, baseY: number): BuiltGymInterior {
  const cx = GYM_ROOM_CX;
  const cz = GYM_ROOM_CZ;
  const halfW = GYM_HALF_W;
  const halfD = GYM_HALF_D;
  const wallH = 5.8;

  const g = new THREE.Group();
  g.name = 'iron_gym_interior';
  g.position.set(cx, baseY, cz);

  const ownedTextures: THREE.Texture[] = [];
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTextures.push(t);
    return t;
  };

  // Shared geometries & materials for smooth mobile rendering
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 14);
  const unitCylLow = new THREE.CylinderGeometry(1, 1, 1, 10);

  const frameDarkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.34, metalness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.68 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.94 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 });
  const bluePlateMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.42, metalness: 0.3 });
  const yellowPlateMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.3 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.12 });
  const padAccentMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.52, metalness: 0.15 });
  const plateIronMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.48, metalness: 0.62 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.85, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6, metalness: 0.08 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.52, metalness: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.68, metalness: 0.16 });
  const wallLowerMat = new THREE.MeshStandardMaterial({ color: 0x181e29, roughness: 0.62, metalness: 0.2 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x0f141d, roughness: 0.78 });
  const ledWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const ledOrangeMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
  const ledCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.2,
    depthWrite: false,
  });

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const addCyl = (
    parent: THREE.Object3D,
    r: number,
    len: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    low = false,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(low ? unitCylLow : unitCyl, mat);
    m.scale.set(r, len, r);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const buildBarbell = (
    barLen: number,
    plates: Array<{ offset: number; radius: number; thick: number; mat: THREE.Material }>,
  ): THREE.Group => {
    const bg = new THREE.Group();
    const shaft = addCyl(bg, 0.022, barLen, 0, 0, 0, chromeMat, true);
    shaft.rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) {
      const collar = addCyl(bg, 0.042, 0.055, s * (barLen * 0.31), 0, 0, steelMat, true);
      collar.rotation.z = Math.PI / 2;
      for (const p of plates) {
        const pm = addCyl(bg, p.radius, p.thick, s * p.offset, 0, 0, p.mat);
        pm.rotation.z = Math.PI / 2;
      }
      const clip = addCyl(bg, 0.036, 0.04, s * (barLen * 0.46), 0, 0, orangeMat, true);
      clip.rotation.z = Math.PI / 2;
    }
    return bg;
  };

  const buildSignBox = (
    w: number,
    h: number,
    tex: THREE.CanvasTexture,
    accentMat: THREE.Material,
  ): THREE.Group => {
    const sg = new THREE.Group();
    addBox(sg, w + 0.22, h + 0.22, 0.22, 0, 0, 0, frameDarkMat);
    addBox(sg, w + 0.16, 0.07, 0.05, 0, h * 0.5 + 0.06, 0.13, accentMat);
    addBox(sg, w + 0.16, 0.07, 0.05, 0, -h * 0.5 - 0.06, 0.13, accentMat);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.12;
    sg.add(face);
    return sg;
  };

  // --- FLOOR, TURF LANE, CEILING & WALLS ---
  const floorTex = trackTex(makeRubberFloorTex());
  addBox(g, halfW * 2, 0.4, halfD * 2, 0, -0.2, 0, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 }));

  // Central green fitness turf strip along x = -8.0
  const turfTex = trackTex(makeTurfTex());
  const turf = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 19.0),
    new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.9 }),
  );
  turf.rotation.x = -Math.PI / 2;
  turf.position.set(-8.0, 0.015, 0.4);
  g.add(turf);

  // Subtle floor ring pads under each exercise station for clear visual guidance
  const padRingGeo = new THREE.RingGeometry(0.52, 0.64, 24);
  const padRingMat = new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide });
  for (const st of GYM_STATIONS) {
    const ring = new THREE.Mesh(padRingGeo, padRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.exitX, 0.022, st.exitZ);
    g.add(ring);
  }

  // Ceiling & industrial linear LED strips
  addBox(g, halfW * 2, 0.3, halfD * 2, 0, wallH + 0.15, 0, ceilingMat);
  for (const sx of [-11, -4, 4, 11]) {
    addBox(g, 0.34, 0.09, 20.5, sx, wallH - 0.08, 0, ledWhiteMat);
  }
  for (const sz of [-7.5, 0, 7.5]) {
    addBox(g, 24.0, 0.07, 0.22, 0, wallH - 0.12, sz, ledOrangeMat);
  }

  // Walls
  addBox(g, halfW * 2, wallH, 0.4, 0, wallH / 2, -halfD, wallMat);
  addBox(g, halfW * 2 - 0.5, 1.35, 0.1, 0, 0.68, -halfD + 0.22, wallLowerMat);
  addBox(g, 0.4, wallH, halfD * 2, -halfW, wallH / 2, 0, wallMat);
  addBox(g, 0.1, 1.35, halfD * 2 - 0.5, -halfW + 0.22, 0.68, 0, wallLowerMat);
  addBox(g, 0.4, wallH, halfD * 2, halfW, wallH / 2, 0, wallMat);
  addBox(g, 0.1, 1.35, halfD * 2 - 0.5, halfW - 0.22, 0.68, 0, wallLowerMat);

  // Decorative wood louver accent slats + glowing orange vertical strips on back wall
  for (let wx = -14.2; wx <= -10.8; wx += 0.42) {
    addBox(g, 0.14, wallH - 0.4, 0.14, wx, wallH / 2, -halfD + 0.26, woodMat);
  }
  for (let wx = 10.8; wx <= 14.2; wx += 0.42) {
    addBox(g, 0.14, wallH - 0.4, 0.14, wx, wallH / 2, -halfD + 0.26, woodMat);
  }
  for (const ax of [-10.2, -1.8, 2.8, 10.2]) {
    addBox(g, 0.1, wallH - 0.6, 0.08, ax, wallH / 2, -halfD + 0.26, ledOrangeMat);
  }

  // Front glass storefront wall + mullions + double door + exit pad
  addBox(g, halfW * 2, wallH, 0.18, 0, wallH / 2, halfD, glassMat);
  addBox(g, halfW * 2, 0.35, 0.38, 0, wallH - 0.18, halfD, frameDarkMat);
  addBox(g, halfW * 2, 0.22, 0.38, 0, 0.11, halfD, frameDarkMat);
  for (const mx of [-12, -8, -4, -1.7, 1.7, 4, 8, 12]) {
    addBox(g, 0.18, wallH, 0.34, mx, wallH / 2, halfD, frameDarkMat);
  }
  addBox(g, 3.6, 0.18, 0.34, 0, 3.1, halfD, orangeMat);
  // Chrome door handles
  for (const hx of [-0.28, 0.28]) {
    addCyl(g, 0.03, 0.85, hx, 1.35, halfD - 0.22, chromeMat, true);
  }
  addBox(g, 3.6, 0.05, 0.85, 0, 0.03, halfD - 0.9, new THREE.MeshBasicMaterial({ color: 0x10b981 }));

  // Large framed gym wall mirrors (back wall & left cardio wall)
  const mirrorTex = trackTex(makeMirrorTex());
  const mirrorMat = new THREE.MeshStandardMaterial({
    map: mirrorTex,
    roughness: 0.08,
    metalness: 0.88,
  });
  const addMirror = (w: number, h: number, x: number, y: number, z: number, rotY: number) => {
    const mg = new THREE.Group();
    mg.position.set(x, y, z);
    mg.rotation.y = rotY;
    addBox(mg, w + 0.18, h + 0.18, 0.08, 0, 0, 0, frameDarkMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mirrorMat);
    pane.position.z = 0.05;
    mg.add(pane);
    g.add(mg);
  };
  addMirror(17.5, 2.55, 0.2, 2.15, -halfD + 0.28, 0);
  addMirror(15.0, 2.4, -halfW + 0.28, 2.1, -1.8, Math.PI / 2);

  // Main neon sign & motivational boards
  const mainSign = buildSignBox(
    11.8,
    1.65,
    trackTex(makeBoardTex('IRON GYM · AKHAADA', 'PRO STRENGTH · CARDIO · BOXING · 24×7', '#0b101a', '#f8fafc', '#f97316')),
    ledOrangeMat,
  );
  mainSign.position.set(0.2, 4.55, -halfD + 0.34);
  g.add(mainSign);

  const leftSign = buildSignBox(
    8.2,
    1.25,
    trackTex(makeBoardTex('CARDIO & CORE ZONE', 'BURN FAT · BOOST STAMINA', '#0b101a', '#f8fafc', '#38bdf8')),
    ledCyanMat,
  );
  leftSign.rotation.y = Math.PI / 2;
  leftSign.position.set(-halfW + 0.34, 4.45, -1.5);
  g.add(leftSign);

  const rightSign = buildSignBox(
    8.2,
    1.25,
    trackTex(makeBoardTex('NO PAIN · NO GAIN', 'DESI POWER · HEAVY MACHINES', '#0b101a', '#f8fafc', '#f97316')),
    ledOrangeMat,
  );
  rightSign.rotation.y = -Math.PI / 2;
  rightSign.position.set(halfW - 0.34, 4.45, -2.5);
  g.add(rightSign);

  // Structural corner pillars
  for (const px of [-halfW + 0.55, halfW - 0.55]) {
    for (const pz of [-halfD + 0.55, 0, halfD - 0.55]) {
      addBox(g, 0.72, wallH, 0.72, px, wallH / 2, pz, frameDarkMat);
    }
  }

  const colliders: ColliderBox[] = [];
  const pushCol = (lx: number, lz: number, hw: number, hd: number, maxH = 2.4) => {
    colliders.push({
      minX: cx + lx - hw,
      maxX: cx + lx + hw,
      minZ: cz + lz - hd,
      maxZ: cz + lz + hd,
      minY: baseY - 1,
      maxY: baseY + maxH,
    });
  };

  // =========================================================================
  // 1. FLAT BENCH PRESS (-4.4, -8.6)
  // =========================================================================
  const benchGrp = new THREE.Group();
  benchGrp.position.set(-4.4, 0, -8.6);
  // Base H-frame + padded bench
  addBox(benchGrp, 1.35, 0.08, 0.14, 0, 0.04, -0.58, frameDarkMat);
  addBox(benchGrp, 0.65, 0.08, 0.14, 0, 0.04, 0.58, frameDarkMat);
  addBox(benchGrp, 0.12, 0.08, 1.35, 0, 0.04, 0, frameDarkMat);
  addBox(benchGrp, 0.1, 0.42, 0.1, 0, 0.24, -0.45, frameDarkMat);
  addBox(benchGrp, 0.1, 0.42, 0.1, 0, 0.24, 0.48, frameDarkMat);
  addBox(benchGrp, 0.42, 0.09, 1.32, 0, 0.46, 0.02, padMat);
  addBox(benchGrp, 0.44, 0.03, 1.34, 0, 0.43, 0.02, padAccentMat);
  // Twin uprights & J-hooks
  for (const sx of [-0.62, 0.62]) {
    addBox(benchGrp, 0.09, 1.28, 0.09, sx, 0.64, -0.56, frameDarkMat);
    addBox(benchGrp, 0.11, 0.09, 0.18, sx, 1.18, -0.5, orangeMat);
    addBox(benchGrp, 0.07, 0.06, 0.34, sx, 0.45, -0.72, steelMat);
  }
  const benchBar = buildBarbell(2.15, [
    { offset: 0.78, radius: 0.24, thick: 0.055, mat: redMat },
    { offset: 0.85, radius: 0.2, thick: 0.048, mat: bluePlateMat },
  ]);
  benchBar.position.set(0, 1.24, -0.35);
  benchGrp.add(benchBar);
  g.add(benchGrp);
  pushCol(-4.4, -8.6, 1.15, 0.85);

  // =========================================================================
  // 2. INCLINE DUMBBELL PRESS BENCH (0.4, -8.6)
  // =========================================================================
  const incGrp = new THREE.Group();
  incGrp.position.set(0.4, 0, -8.6);
  addBox(incGrp, 0.62, 0.07, 0.12, 0, 0.035, -0.55, frameDarkMat);
  addBox(incGrp, 0.56, 0.07, 0.12, 0, 0.035, 0.52, frameDarkMat);
  addBox(incGrp, 0.1, 0.08, 1.2, 0, 0.04, 0, frameDarkMat);
  addBox(incGrp, 0.09, 0.42, 0.09, 0, 0.24, 0.22, frameDarkMat);
  addBox(incGrp, 0.42, 0.09, 0.46, 0, 0.46, 0.22, padMat);
  const incBack = addBox(incGrp, 0.42, 0.09, 0.88, 0, 0.76, -0.26, padMat);
  incBack.rotation.x = 0.72;
  const incTrim = addBox(incGrp, 0.44, 0.03, 0.9, 0, 0.73, -0.28, padAccentMat);
  incTrim.rotation.x = 0.72;
  const incStrut = addBox(incGrp, 0.07, 0.68, 0.07, 0, 0.42, -0.38, orangeMat);
  incStrut.rotation.x = -0.35;
  g.add(incGrp);
  pushCol(0.4, -8.6, 0.55, 0.82);

  // =========================================================================
  // 3. BARBELL SQUAT RACK / POWER CAGE (5.4, -8.6)
  // =========================================================================
  const sqGrp = new THREE.Group();
  sqGrp.position.set(5.4, 0, -8.6);
  for (const sx of [-0.68, 0.68]) {
    addBox(sqGrp, 0.1, 0.09, 1.55, sx, 0.045, 0, frameDarkMat);
    addBox(sqGrp, 0.1, 0.09, 1.55, sx, 2.38, 0, frameDarkMat);
    addBox(sqGrp, 0.07, 0.07, 1.48, sx, 0.78, 0, orangeMat); // safety bar
    for (const sz of [-0.66, 0.66]) {
      addBox(sqGrp, 0.1, 2.42, 0.1, sx, 1.21, sz, frameDarkMat);
    }
    // Side bumper plate storage horns
    for (let pi = 0; pi < 2; pi++) {
      const horn = addCyl(sqGrp, 0.025, 0.28, sx + (sx > 0 ? 0.18 : -0.18), 0.48 + pi * 0.58, -0.66, chromeMat, true);
      horn.rotation.z = Math.PI / 2;
      const stored = addCyl(
        sqGrp,
        pi === 0 ? 0.24 : 0.19,
        0.055,
        sx + (sx > 0 ? 0.18 : -0.18),
        0.48 + pi * 0.58,
        -0.66,
        pi === 0 ? redMat : yellowPlateMat,
      );
      stored.rotation.z = Math.PI / 2;
    }
  }
  addBox(sqGrp, 1.46, 0.09, 0.1, 0, 0.045, -0.66, frameDarkMat);
  addBox(sqGrp, 1.46, 0.09, 0.1, 0, 2.38, -0.66, frameDarkMat);
  const topPull = addCyl(sqGrp, 0.028, 1.42, 0, 2.38, 0.66, chromeMat, true);
  topPull.rotation.z = Math.PI / 2;
  const squatBar = buildBarbell(2.25, [
    { offset: 0.82, radius: 0.25, thick: 0.06, mat: redMat },
    { offset: 0.9, radius: 0.22, thick: 0.05, mat: bluePlateMat },
    { offset: 0.97, radius: 0.18, thick: 0.045, mat: yellowPlateMat },
  ]);
  squatBar.position.set(0, 1.48, 0.05);
  sqGrp.add(squatBar);
  g.add(sqGrp);
  pushCol(5.4, -8.6, 1.15, 0.92, 2.5);

  // =========================================================================
  // 4. 2-TIER DUMBBELL RACK + BICEP CURL ZONE (-4.4, -1.9)
  // =========================================================================
  const dbGrp = new THREE.Group();
  dbGrp.position.set(-4.4, 0, -1.85);
  addBox(dbGrp, 2.9, 0.08, 0.62, 0, 0.04, 0, frameDarkMat);
  for (const sx of [-1.32, 0, 1.32]) {
    addBox(dbGrp, 0.1, 0.92, 0.1, sx, 0.46, -0.22, frameDarkMat);
    addBox(dbGrp, 0.1, 0.62, 0.1, sx, 0.31, 0.22, frameDarkMat);
  }
  for (const [ry, rz] of [[0.46, 0.12], [0.88, -0.06]] as const) {
    const tray = addBox(dbGrp, 2.86, 0.06, 0.38, 0, ry, rz, steelMat);
    tray.rotation.x = 0.24;
    addBox(dbGrp, 2.86, 0.05, 0.04, 0, ry - 0.02, rz + 0.19, orangeMat);
    for (let i = 0; i < 6; i++) {
      const dx = -1.1 + i * 0.44;
      const r = 0.072 + i * 0.008;
      const dg = new THREE.Group();
      dg.position.set(dx, ry + 0.08, rz);
      const handle = addCyl(dg, 0.018, 0.24, 0, 0, 0, chromeMat, true);
      handle.rotation.x = Math.PI / 2;
      for (const ez of [-0.1, 0.1]) {
        const end = addCyl(dg, r, 0.065, 0, 0, ez, plateIronMat, true);
        end.rotation.x = Math.PI / 2;
      }
      dbGrp.add(dg);
    }
  }
  g.add(dbGrp);
  pushCol(-4.4, -1.85, 1.55, 0.55, 1.1);

  // =========================================================================
  // 5. SEATED SHOULDER PRESS BENCH (0.4, -1.4)
  // =========================================================================
  const shGrp = new THREE.Group();
  shGrp.position.set(0.4, 0, -1.4);
  addBox(shGrp, 0.68, 0.07, 0.92, 0, 0.035, 0, frameDarkMat);
  addBox(shGrp, 0.1, 0.42, 0.1, 0, 0.24, 0.18, frameDarkMat);
  addBox(shGrp, 0.1, 0.98, 0.1, 0, 0.52, -0.26, frameDarkMat);
  addBox(shGrp, 0.46, 0.09, 0.46, 0, 0.46, 0.18, padMat);
  const shBack = addBox(shGrp, 0.46, 0.68, 0.1, 0, 0.84, -0.14, padMat);
  shBack.rotation.x = -0.08;
  addBox(shGrp, 0.48, 0.1, 0.12, 0, 1.18, -0.18, orangeMat);
  g.add(shGrp);
  pushCol(0.4, -1.4, 0.55, 0.65, 1.3);

  // =========================================================================
  // 6. DEADLIFT PLATFORM + LOADED BARBELL (5.4, -1.4)
  // =========================================================================
  const dlGrp = new THREE.Group();
  dlGrp.position.set(5.4, 0, -1.4);
  addBox(dlGrp, 3.0, 0.08, 2.0, 0, 0.04, 0, rubberMat);
  addBox(dlGrp, 1.25, 0.085, 1.92, 0, 0.042, 0, oakMat);
  addBox(dlGrp, 3.06, 0.06, 0.06, 0, 0.04, 1.0, orangeMat);
  addBox(dlGrp, 3.06, 0.06, 0.06, 0, 0.04, -1.0, orangeMat);
  const deadliftBar = buildBarbell(2.3, [
    { offset: 0.82, radius: 0.26, thick: 0.06, mat: redMat },
    { offset: 0.9, radius: 0.24, thick: 0.055, mat: bluePlateMat },
    { offset: 0.98, radius: 0.22, thick: 0.05, mat: yellowPlateMat },
  ]);
  deadliftBar.position.set(0, 0.34, 0.18);
  dlGrp.add(deadliftBar);
  g.add(dlGrp);
  // Only collide with bar front area, not whole flat platform

  // =========================================================================
  // 7. LAT PULLDOWN MACHINE (11.8, -8.0, stack at +X, player faces +X)
  // =========================================================================
  const latGrp = new THREE.Group();
  latGrp.position.set(11.8, 0, -8.0);
  // Weight stack tower
  addBox(latGrp, 0.72, 0.1, 0.88, 0.92, 0.05, 0, frameDarkMat);
  addBox(latGrp, 0.1, 2.38, 0.1, 1.2, 1.19, -0.34, frameDarkMat);
  addBox(latGrp, 0.1, 2.38, 0.1, 1.2, 1.19, 0.34, frameDarkMat);
  addBox(latGrp, 0.1, 2.38, 0.1, 0.65, 1.19, -0.34, steelMat);
  addBox(latGrp, 0.1, 2.38, 0.1, 0.65, 1.19, 0.34, steelMat);
  addCyl(latGrp, 0.018, 2.28, 0.92, 1.16, -0.18, chromeMat, true);
  addCyl(latGrp, 0.018, 2.28, 0.92, 1.16, 0.18, chromeMat, true);
  // Base fixed stack + animated top weight stack
  addBox(latGrp, 0.42, 0.52, 0.56, 0.92, 0.36, 0, plateIronMat);
  const latStack = addBox(latGrp, 0.44, 0.48, 0.58, 0.92, 0.88, 0, frameDarkMat);
  addBox(latGrp, 0.48, 0.05, 0.12, 0.7, 0.72, 0, orangeMat);
  // Overhead beam & pulleys
  addBox(latGrp, 1.85, 0.12, 0.14, 0.3, 2.36, 0, frameDarkMat);
  const pWheel1 = addCyl(latGrp, 0.1, 0.05, 0.92, 2.28, 0, orangeMat, true);
  pWheel1.rotation.x = Math.PI / 2;
  const pWheel2 = addCyl(latGrp, 0.1, 0.05, -0.52, 2.28, 0, orangeMat, true);
  pWheel2.rotation.x = Math.PI / 2;
  const latCable = addCyl(latGrp, 0.012, 0.36, -0.52, 2.1, 0, steelMat, true);
  // Animated curved wide lat bar
  const latBar = new THREE.Group();
  latBar.position.set(-0.52, 1.94, 0);
  const lbMid = addCyl(latBar, 0.02, 0.78, 0, 0, 0, chromeMat, true);
  lbMid.rotation.x = Math.PI / 2;
  for (const sz of [-1, 1]) {
    const grip = addCyl(latBar, 0.026, 0.28, 0, -0.05, sz * 0.48, rubberMat, true);
    grip.rotation.x = Math.PI / 2 + sz * 0.38;
  }
  latGrp.add(latBar);
  // Seat & thigh-lock rollers
  addBox(latGrp, 1.5, 0.08, 0.14, 0.0, 0.04, 0, frameDarkMat);
  addBox(latGrp, 0.1, 0.42, 0.1, -0.6, 0.24, 0, frameDarkMat);
  addBox(latGrp, 0.44, 0.09, 0.42, -0.6, 0.46, 0, padMat);
  addBox(latGrp, 0.09, 0.72, 0.09, -0.18, 0.38, 0, frameDarkMat);
  for (const sz of [-0.18, 0.18]) {
    const roller = addCyl(latGrp, 0.075, 0.24, -0.18, 0.72, sz, padAccentMat, true);
    roller.rotation.x = Math.PI / 2;
  }
  g.add(latGrp);
  pushCol(12.2, -8.0, 1.15, 0.75, 2.4);

  // =========================================================================
  // 8. PEC DECK CHEST FLY (11.8, -3.2, stack at +X, player faces -X)
  // =========================================================================
  const pecGrp = new THREE.Group();
  pecGrp.position.set(11.8, 0, -3.2);
  addBox(pecGrp, 0.72, 0.1, 0.88, 0.92, 0.05, 0, frameDarkMat);
  addBox(pecGrp, 0.1, 2.15, 0.1, 1.18, 1.08, -0.34, frameDarkMat);
  addBox(pecGrp, 0.1, 2.15, 0.1, 1.18, 1.08, 0.34, frameDarkMat);
  addBox(pecGrp, 0.1, 2.15, 0.1, 0.65, 1.08, -0.34, steelMat);
  addBox(pecGrp, 0.1, 2.15, 0.1, 0.65, 1.08, 0.34, steelMat);
  addBox(pecGrp, 0.42, 0.48, 0.56, 0.92, 0.34, 0, plateIronMat);
  const pecStack = addBox(pecGrp, 0.44, 0.44, 0.58, 0.92, 0.82, 0, frameDarkMat);
  addBox(pecGrp, 1.15, 0.12, 0.92, 0.48, 2.08, 0, frameDarkMat);
  addBox(pecGrp, 1.15, 0.05, 0.94, 0.48, 2.02, 0, orangeMat);
  // Seat & backrest (facing -X)
  addBox(pecGrp, 1.25, 0.08, 0.42, 0.25, 0.04, 0, frameDarkMat);
  addBox(pecGrp, 0.1, 0.42, 0.1, -0.25, 0.24, 0, frameDarkMat);
  addBox(pecGrp, 0.42, 0.09, 0.44, -0.25, 0.46, 0, padMat);
  addBox(pecGrp, 0.1, 1.15, 0.38, 0.08, 0.98, 0, padMat);
  // Twin hinged fly arms (pivot from overhead cam at x = -0.1, y = 1.98, z = ±0.42)
  const buildPecArm = (side: -1 | 1): THREE.Group => {
    const ag = new THREE.Group();
    ag.position.set(-0.08, 1.96, side * 0.4);
    addBox(ag, 0.58, 0.07, 0.07, -0.28, 0, 0, chromeMat);
    addCyl(ag, 0.028, 0.92, -0.56, -0.44, 0, steelMat, true);
    addCyl(ag, 0.055, 0.38, -0.56, -0.82, 0, padAccentMat, true);
    addCyl(ag, 0.025, 0.22, -0.56, -0.96, 0, rubberMat, true);
    pecGrp.add(ag);
    return ag;
  };
  const pecLeftArm = buildPecArm(1); // player's left when facing -X is +Z
  const pecRightArm = buildPecArm(-1); // player's right when facing -X is -Z
  g.add(pecGrp);
  pushCol(12.2, -3.2, 1.1, 0.85, 2.2);

  // =========================================================================
  // 9. 45° LEG PRESS (11.4, 1.8, player sits at -X facing +X pushing sled UP)
  // =========================================================================
  const lpGrp = new THREE.Group();
  lpGrp.position.set(11.4, 0, 1.8);
  addBox(lpGrp, 2.35, 0.09, 1.05, 0.1, 0.045, 0, frameDarkMat);
  addBox(lpGrp, 0.1, 1.65, 0.1, 1.15, 0.85, -0.44, frameDarkMat);
  addBox(lpGrp, 0.1, 1.65, 0.1, 1.15, 0.85, 0.44, frameDarkMat);
  addBox(lpGrp, 0.12, 0.12, 0.98, 1.15, 1.65, 0, orangeMat);
  // Dual 45° chrome guide rails
  for (const sz of [-0.36, 0.36]) {
    const rail = addCyl(lpGrp, 0.032, 2.15, 0.28, 0.92, sz, chromeMat, true);
    rail.rotation.z = -Math.PI / 4;
  }
  // Seat & reclined backrest facing +X
  addBox(lpGrp, 0.46, 0.09, 0.56, -0.62, 0.46, 0, padMat);
  const lpBack = addBox(lpGrp, 0.1, 0.84, 0.56, -0.96, 0.78, 0, padMat);
  lpBack.rotation.z = 0.68;
  for (const sz of [-0.36, 0.36]) {
    addCyl(lpGrp, 0.024, 0.38, -0.58, 0.58, sz, rubberMat, true);
  }
  // Animated sled with footplate & side weight plates
  const legPressSled = new THREE.Group();
  legPressSled.position.set(0.18, 0.92, 0);
  const fPlate = addBox(legPressSled, 0.08, 0.68, 0.76, 0, 0, 0, steelMat);
  fPlate.rotation.z = 0.72;
  const fTrim = addBox(legPressSled, 0.09, 0.06, 0.78, -0.18, -0.22, 0, orangeMat);
  fTrim.rotation.z = 0.72;
  for (const sz of [-1, 1]) {
    const horn = addCyl(legPressSled, 0.026, 0.32, 0.08, 0.08, sz * 0.52, chromeMat, true);
    horn.rotation.x = Math.PI / 2;
    const p1 = addCyl(legPressSled, 0.24, 0.06, 0.08, 0.08, sz * 0.5, redMat);
    p1.rotation.x = Math.PI / 2;
    const p2 = addCyl(legPressSled, 0.21, 0.055, 0.08, 0.08, sz * 0.58, bluePlateMat);
    p2.rotation.x = Math.PI / 2;
  }
  lpGrp.add(legPressSled);
  g.add(lpGrp);
  pushCol(11.6, 1.8, 1.3, 0.72, 1.8);

  // =========================================================================
  // 10. PULL-UP & DIP TOWER (5.4, 5.0)
  // =========================================================================
  const puGrp = new THREE.Group();
  puGrp.position.set(5.4, 0, 5.0);
  for (const sx of [-0.52, 0.52]) {
    addBox(puGrp, 0.09, 0.08, 1.25, sx, 0.04, 0, frameDarkMat);
    addBox(puGrp, 0.09, 2.32, 0.09, sx, 1.16, -0.22, frameDarkMat);
    // Dip arm rests & handles
    addBox(puGrp, 0.14, 0.08, 0.56, sx, 1.28, 0.12, padMat);
    addBox(puGrp, 0.07, 0.07, 0.62, sx, 2.28, 0.08, frameDarkMat);
  }
  addBox(puGrp, 1.12, 0.08, 0.09, 0, 0.04, -0.52, frameDarkMat);
  addBox(puGrp, 0.44, 0.58, 0.1, 0, 1.56, -0.14, padAccentMat);
  const puBar = addCyl(puGrp, 0.028, 1.36, 0, 2.28, 0.36, chromeMat, true);
  puBar.rotation.z = Math.PI / 2;
  for (const sx of [-0.54, 0.54]) {
    const grip = addCyl(puGrp, 0.036, 0.22, sx, 2.28, 0.36, orangeMat, true);
    grip.rotation.z = Math.PI / 2;
  }
  g.add(puGrp);
  pushCol(5.4, 5.0, 0.78, 0.72, 2.4);

  // =========================================================================
  // 11. TREADMILLS (left wall x = -12.0, z = -8.2 [NPC], -5.0 [Pro], -1.8 [HIIT Turbo])
  // =========================================================================
  const treadmillBeltTex = trackTex(makeBeltTex('#f97316'));
  const hiitBeltTex = trackTex(makeBeltTex('#ef4444'));
  const treadConsoleTex = trackTex(makeConsoleTex('TREADMILL PRO', '#38bdf8'));
  const hiitConsoleTex = trackTex(makeConsoleTex('HIIT TURBO 22', '#ef4444'));
  const hiitRailMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  let hiitDeckPivot = new THREE.Group();
  const buildTreadmill = (tz: number, mode: 'npc' | 'pro' | 'hiit') => {
    const tg = new THREE.Group();
    tg.position.set(-12.0, 0, tz);
    // Pivoted at rear (+0.98) so HIIT front lifts smoothly uphill toward -X without clipping floor
    const deckPivot = new THREE.Group();
    deckPivot.position.set(0.98, 0.12, 0);
    if (mode === 'hiit') {
      deckPivot.rotation.z = -0.05;
      hiitDeckPivot = deckPivot;
    }
    addBox(deckPivot, 2.1, 0.18, 0.96, -0.98, -0.02, 0, frameDarkMat);
    addBox(deckPivot, 2.12, 0.04, 0.08, -0.98, 0.07, -0.44, mode === 'hiit' ? hiitRailMat : steelMat);
    addBox(deckPivot, 2.12, 0.04, 0.08, -0.98, 0.07, 0.44, mode === 'hiit' ? hiitRailMat : steelMat);
    const beltMat =
      mode === 'pro'
        ? new THREE.MeshStandardMaterial({ map: treadmillBeltTex, roughness: 0.72 })
        : mode === 'hiit'
          ? new THREE.MeshStandardMaterial({ map: hiitBeltTex, roughness: 0.65 })
          : rubberMat;
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.85), beltMat);
    belt.rotation.x = -Math.PI / 2;
    belt.rotation.z = Math.PI / 2;
    belt.position.set(-0.9, 0.08, 0);
    deckPivot.add(belt);
    tg.add(deckPivot);
    // Motor hood
    addBox(tg, 0.42, 0.24, 0.92, -0.88, 0.16, 0, steelMat);
    addBox(tg, 0.44, 0.05, 0.94, -0.88, 0.28, 0, mode === 'hiit' ? redMat : orangeMat);
    // Twin upright masts & side handrails
    for (const sz of [-0.42, 0.42]) {
      const mast = addBox(tg, 0.09, 1.32, 0.09, -0.86, 0.82, sz, mode === 'hiit' ? redMat : frameDarkMat);
      mast.rotation.z = 0.12;
      addCyl(tg, 0.028, 0.68, -0.52, 1.06, sz, rubberMat, true).rotation.z = Math.PI / 2;
    }
    // Angled digital console
    const con = new THREE.Group();
    con.position.set(-0.92, 1.44, 0);
    con.rotation.y = Math.PI / 2;
    con.rotation.x = -0.52;
    addBox(con, 0.92, 0.46, 0.14, 0, 0, 0, frameDarkMat);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.36),
      new THREE.MeshBasicMaterial({ map: mode === 'hiit' ? hiitConsoleTex : treadConsoleTex }),
    );
    scr.position.z = 0.075;
    con.add(scr);
    tg.add(con);
    if (mode === 'hiit') {
      // Glowing HIIT overhead arch strip
      addBox(tg, 0.06, 0.16, 1.02, -0.94, 1.78, 0, hiitRailMat);
    }
    g.add(tg);
    pushCol(-12.0, tz, 1.2, 0.62, 1.6);
  };
  buildTreadmill(-8.2, 'npc');
  buildTreadmill(-5.0, 'pro');
  buildTreadmill(-1.8, 'hiit');

  // =========================================================================
  // 12. SPIN CYCLES (left wall x = -12.0, z = 2.0 [active], 4.8)
  // =========================================================================
  const bikeConsoleTex = trackTex(makeConsoleTex('SPIN PRO', '#f97316'));
  let spinFlywheel = new THREE.Group();
  let spinCrank = new THREE.Group();
  const buildSpinBike = (bz: number, isActive: boolean) => {
    const bg = new THREE.Group();
    bg.position.set(-12.0, 0, bz);
    // Stabilizer feet
    addBox(bg, 0.12, 0.06, 0.62, -0.52, 0.03, 0, frameDarkMat);
    addBox(bg, 0.12, 0.06, 0.62, 0.52, 0.03, 0, frameDarkMat);
    addBox(bg, 1.05, 0.08, 0.1, 0, 0.06, 0, frameDarkMat);
    // Frame struts
    const downTube = addBox(bg, 0.72, 0.1, 0.1, 0.0, 0.42, 0, frameDarkMat);
    downTube.rotation.z = -0.35;
    addBox(bg, 0.72, 0.04, 0.11, 0.0, 0.45, 0, orangeMat).rotation.z = -0.35;
    // Flywheel at front (-X)
    const fw = new THREE.Group();
    fw.position.set(-0.46, 0.46, 0);
    const wheel = addCyl(fw, 0.28, 0.07, 0, 0, 0, chromeMat);
    wheel.rotation.x = Math.PI / 2;
    const hub = addCyl(fw, 0.1, 0.085, 0, 0, 0, orangeMat, true);
    hub.rotation.x = Math.PI / 2;
    addBox(fw, 0.48, 0.04, 0.085, 0, 0, 0, frameDarkMat);
    addBox(fw, 0.04, 0.48, 0.085, 0, 0, 0, frameDarkMat);
    bg.add(fw);
    // Crank & pedals
    const ck = new THREE.Group();
    ck.position.set(0.08, 0.32, 0);
    for (const s of [-1, 1]) {
      addBox(ck, 0.04, 0.18, 0.03, 0, s * 0.08, s * 0.13, steelMat);
      addBox(ck, 0.12, 0.03, 0.09, 0, s * 0.16, s * 0.2, rubberMat);
    }
    bg.add(ck);
    // Seat post & saddle (+X)
    const sPost = addBox(bg, 0.06, 0.56, 0.06, 0.22, 0.62, 0, chromeMat);
    sPost.rotation.z = -0.18;
    addBox(bg, 0.28, 0.08, 0.18, 0.28, 0.88, 0, padMat);
    // Handlebar stem & bullhorn (-X)
    const hPost = addBox(bg, 0.06, 0.62, 0.06, -0.36, 0.82, 0, chromeMat);
    hPost.rotation.z = 0.22;
    const hBar = addCyl(bg, 0.022, 0.52, -0.44, 1.12, 0, rubberMat, true);
    hBar.rotation.x = Math.PI / 2;
    const bScr = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshBasicMaterial({ map: bikeConsoleTex }));
    bScr.position.set(-0.46, 1.19, 0);
    bScr.rotation.y = Math.PI / 2;
    bScr.rotation.x = -0.45;
    bg.add(bScr);
    g.add(bg);
    pushCol(-12.0, bz, 0.72, 0.45, 1.3);
    if (isActive) {
      spinFlywheel = fw;
      spinCrank = ck;
    }
  };
  buildSpinBike(2.0, true);
  buildSpinBike(4.8, false);

  // =========================================================================
  // 13. DECLINE ABS CRUNCH BENCH (-11.4, 8.2, player lies facing +X)
  // =========================================================================
  const absGrp = new THREE.Group();
  absGrp.position.set(-11.4, 0, 8.2);
  addBox(absGrp, 2.2, 0.025, 1.15, 0, 0.012, 0, new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.88 }));
  addBox(absGrp, 0.1, 0.58, 0.1, 0.52, 0.29, 0, frameDarkMat);
  addBox(absGrp, 0.1, 0.28, 0.1, -0.58, 0.14, 0, frameDarkMat);
  const absPad = addBox(absGrp, 1.38, 0.09, 0.44, -0.04, 0.42, 0, padMat);
  absPad.rotation.z = 0.22;
  addBox(absGrp, 1.4, 0.03, 0.46, -0.04, 0.39, 0, padAccentMat).rotation.z = 0.22;
  for (const [rx, ry] of [[0.56, 0.62], [0.76, 0.44]] as const) {
    const roll = addCyl(absGrp, 0.075, 0.48, rx, ry, 0, orangeMat, true);
    roll.rotation.x = Math.PI / 2;
  }
  g.add(absGrp);
  pushCol(-11.4, 8.2, 0.95, 0.55, 0.9);

  // =========================================================================
  // 14. HEAVY PUNCHING BAG (-4.4, 5.0)
  // =========================================================================
  const bagGrp = new THREE.Group();
  bagGrp.position.set(-4.4, 0, 5.0);
  // Steel heavy-duty A-frame stand
  addBox(bagGrp, 1.15, 0.09, 0.12, 0, 0.045, -0.56, frameDarkMat);
  addBox(bagGrp, 0.12, 0.09, 1.35, -0.52, 0.045, 0.05, frameDarkMat);
  addBox(bagGrp, 0.12, 0.09, 1.35, 0.52, 0.045, 0.05, frameDarkMat);
  const bPole = addBox(bagGrp, 0.11, 2.38, 0.11, 0, 1.19, -0.52, frameDarkMat);
  bPole.rotation.x = 0.08;
  addBox(bagGrp, 0.1, 0.1, 0.78, 0, 2.32, -0.22, orangeMat);
  const punchBagPivot = new THREE.Group();
  punchBagPivot.position.set(0, 2.26, 0.12);
  addCyl(punchBagPivot, 0.015, 0.34, 0, -0.17, 0, chromeMat, true);
  addCyl(punchBagPivot, 0.22, 1.12, 0, -0.88, 0, redMat);
  addCyl(punchBagPivot, 0.228, 0.16, 0, -0.42, 0, frameDarkMat);
  addCyl(punchBagPivot, 0.228, 0.16, 0, -1.32, 0, frameDarkMat);
  addCyl(punchBagPivot, 0.226, 0.1, 0, -0.88, 0, orangeMat);
  bagGrp.add(punchBagPivot);
  g.add(bagGrp);
  pushCol(-4.4, 5.0, 0.78, 0.78, 2.4);

  // =========================================================================
  // 15. ZEN YOGA & STRETCH MATS ZONE (center open floor x = 0.4, z = 4.8)
  // =========================================================================
  const yogaGrp = new THREE.Group();
  yogaGrp.position.set(0.4, 0, 4.8);
  // Warm walkable bamboo mat platform (no collider so player walks freely onto mats)
  addBox(yogaGrp, 5.2, 0.04, 2.75, 0, 0.02, 0, oakMat);
  const yogaRingMat = new THREE.MeshBasicMaterial({ color: 0x14b8a6 });
  addBox(yogaGrp, 5.28, 0.02, 0.06, 0, 0.03, 1.38, yogaRingMat);
  addBox(yogaGrp, 5.28, 0.02, 0.06, 0, 0.03, -1.38, yogaRingMat);
  const matColors = [0x8b5cf6, 0x14b8a6, 0xf59e0b];
  const corkMat = new THREE.MeshStandardMaterial({ color: 0xd6a66c, roughness: 0.82 });
  for (let i = 0; i < 3; i++) {
    const mx = (i - 1) * 1.48;
    const mMat = new THREE.MeshStandardMaterial({ color: matColors[i], roughness: 0.78 });
    // Unrolled yoga mat
    addBox(yogaGrp, 0.78, 0.024, 1.92, mx, 0.052, 0, mMat);
    // Subtle rolled bolster cushion at back edge
    const roll = addCyl(yogaGrp, 0.065, 0.78, mx, 0.09, -0.94, mMat, true);
    roll.rotation.z = Math.PI / 2;
    // Cork yoga block beside each mat
    addBox(yogaGrp, 0.14, 0.09, 0.22, mx + 0.52, 0.085, -0.68, corkMat);
  }
  // Low potted bamboo planters flanking rear corners
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
  for (const sx of [-2.35, 2.35]) {
    addCyl(yogaGrp, 0.22, 0.34, sx, 0.2, -1.12, frameDarkMat, true);
    for (const [bx, bh] of [[-0.06, 1.15], [0.05, 1.42], [0, 0.92]] as const) {
      addCyl(yogaGrp, 0.028, bh, sx + bx, 0.34 + bh / 2, -1.12, bambooMat, true);
    }
  }
  // Compact standing ZEN YOGA plaque at back edge
  const yogaPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.48),
    new THREE.MeshBasicMaterial({
      map: trackTex(makeBoardTex('YOGA & ZEN', 'BREATH · STRETCH · BALANCE', '#042f2e', '#f8fafc', '#2dd4bf', 256, 64)),
    }),
  );
  yogaPlaque.position.set(0, 0.38, -1.32);
  addBox(yogaGrp, 1.82, 0.5, 0.06, 0, 0.38, -1.36, frameDarkMat);
  yogaGrp.add(yogaPlaque);
  g.add(yogaGrp);

  // =========================================================================
  // RECEPTION, PROTEIN BAR, WATER COOLER & KETTLEBELLS
  // =========================================================================
  const deskGrp = new THREE.Group();
  deskGrp.position.set(11.6, 0, 8.4);
  addBox(deskGrp, 1.15, 1.08, 4.4, 0, 0.54, 0, frameDarkMat);
  addBox(deskGrp, 1.32, 0.09, 4.56, -0.04, 1.09, 0, oakMat);
  addBox(deskGrp, 0.06, 0.08, 4.3, -0.58, 0.88, 0, ledOrangeMat);
  // Whey protein jars on counter
  const jarMats = [orangeMat, redMat, new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 }), yellowPlateMat];
  for (let i = 0; i < 4; i++) {
    addCyl(deskGrp, 0.12, 0.28, -0.15, 1.28, -1.45 + i * 0.42, jarMats[i], true);
    addCyl(deskGrp, 0.125, 0.05, -0.15, 1.44, -1.45 + i * 0.42, frameDarkMat, true);
  }
  // Reception monitor
  addBox(deskGrp, 0.06, 0.38, 0.62, 0.05, 1.42, 0.95, frameDarkMat);
  const monFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.3),
    new THREE.MeshBasicMaterial({ map: trackTex(makeConsoleTex('MEMBERS: 42', '#34d399')) }),
  );
  monFace.rotation.y = Math.PI / 2;
  monFace.position.set(0.09, 1.42, 0.95);
  deskGrp.add(monFace);
  g.add(deskGrp);
  pushCol(12.2, 8.4, 1.4, 2.35, 1.6);

  // Water cooler dispenser
  addBox(g, 0.48, 0.98, 0.48, 14.3, 0.49, 5.1, chromeMat);
  addCyl(
    g,
    0.19,
    0.46,
    14.3,
    1.22,
    5.1,
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68, roughness: 0.1 }),
  );

  // Live NPCs inside gym (Coach Ustad Vikram + 2 gym members)
  const coachRig = createNpcCharacter(0xf97316, 0x0f172a, 0xb27752, false, textures);
  coachRig.group.position.set(13.5, 0, 8.4);
  coachRig.group.rotation.y = -Math.PI / 2;
  g.add(coachRig.group);

  const memberCurlRig = createNpcCharacter(0x22c55e, 0x1e293b, 0xc68642, false, textures);
  memberCurlRig.group.position.set(-10.2, 0, -10.4);
  memberCurlRig.group.rotation.y = 0.25;
  if (memberCurlRig.leftDumbbell) memberCurlRig.leftDumbbell.visible = true;
  if (memberCurlRig.rightDumbbell) memberCurlRig.rightDumbbell.visible = true;
  g.add(memberCurlRig.group);

  const memberJogRig = createNpcCharacter(0x38bdf8, 0x0f172a, 0x8d5524, true, textures);
  memberJogRig.group.position.set(-11.9, 0.2, -8.2);
  memberJogRig.group.rotation.y = -Math.PI / 2;
  g.add(memberJogRig.group);

  const moving: GymMovingRig = {
    benchBar,
    squatBar,
    deadliftBar,
    latBar,
    latStack,
    latCable,
    pecLeftArm,
    pecRightArm,
    pecStack,
    legPressSled,
    spinFlywheel,
    spinCrank,
    treadmillBeltTex,
    hiitBeltTex,
    hiitDeckPivot,
    hiitRailMat,
    yogaRingMat,
    punchBagPivot,
    coachRig,
    memberCurlRig,
    memberJogRig,
    ownedTextures,
  };

  const resetMachineParts = (stationId?: GymExerciseId) => {
    if (!stationId || stationId === 'bench_press') moving.benchBar.position.set(0, 1.24, -0.35);
    if (!stationId || stationId === 'squat_rack') moving.squatBar.position.set(0, 1.48, 0.05);
    if (!stationId || stationId === 'deadlift') moving.deadliftBar.position.set(0, 0.34, 0.18);
    if (!stationId || stationId === 'lat_pulldown') {
      moving.latBar.position.set(-0.52, 1.94, 0);
      moving.latStack.position.y = 0.88;
      moving.latCable.scale.y = 0.36;
      moving.latCable.position.y = 2.1;
    }
    if (!stationId || stationId === 'pec_deck') {
      moving.pecLeftArm.rotation.y = -0.95;
      moving.pecRightArm.rotation.y = 0.95;
      moving.pecStack.position.y = 0.82;
    }
    if (!stationId || stationId === 'leg_press') moving.legPressSled.position.set(0.18, 0.92, 0);
    if (!stationId || stationId === 'punching_bag') moving.punchBagPivot.rotation.set(0, 0, 0);
    if (!stationId || stationId === 'hiit_treadmill') {
      moving.hiitDeckPivot.rotation.z = -0.06;
      moving.hiitRailMat.color.setHex(0xf59e0b);
    }
    if (!stationId || stationId === 'yoga_mat') {
      moving.yogaRingMat.color.setHex(0x14b8a6);
    }
  };
  resetMachineParts();

  const updateAmbient = (dt: number, elapsed: number) => {
    // Coach subtle breathing/nodding
    moving.coachRig.hipGroup.position.y = 0.9 + Math.sin(elapsed * 2.0) * 0.015;
    moving.coachRig.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.28;

    // NPC doing dumbbell curls in back-left corner
    const cL = (Math.sin(elapsed * 3.8) + 1) * 0.5;
    const cR = (Math.sin(elapsed * 3.8 + Math.PI) + 1) * 0.5;
    moving.memberCurlRig.leftShoulder.rotation.set(-0.2 - cL * 0.25, 0, -0.14);
    moving.memberCurlRig.rightShoulder.rotation.set(-0.2 - cR * 0.25, 0, 0.14);
    moving.memberCurlRig.leftForearm.rotation.x = -0.25 - cL * 1.65;
    moving.memberCurlRig.rightForearm.rotation.x = -0.25 - cR * 1.65;

    // NPC jogging on first treadmill
    const js = Math.sin(elapsed * 7.8);
    moving.memberJogRig.leftThigh.rotation.x = js * 0.52;
    moving.memberJogRig.rightThigh.rotation.x = -js * 0.52;
    moving.memberJogRig.leftShin.rotation.x = Math.max(0.12, -js * 0.62 + 0.25);
    moving.memberJogRig.rightShin.rotation.x = Math.max(0.12, js * 0.62 + 0.25);
    moving.memberJogRig.leftShoulder.rotation.x = -js * 0.58;
    moving.memberJogRig.rightShoulder.rotation.x = js * 0.58;
    moving.memberJogRig.leftForearm.rotation.x = -1.05;
    moving.memberJogRig.rightForearm.rotation.x = -1.05;
    moving.memberJogRig.hipGroup.position.y = 0.9 + Math.abs(Math.cos(elapsed * 7.8)) * 0.05;

    // Smooth decay of punching bag swing when idle
    moving.punchBagPivot.rotation.x *= Math.exp(-3.2 * dt);
    moving.punchBagPivot.rotation.z *= Math.exp(-3.2 * dt);
  };

  const applyWorkoutPose = (
    rig: CharacterRig,
    stationId: GymExerciseId,
    phase01: number,
    isWorkingOut: boolean,
    elapsed: number,
    intensity = 1,
  ) => {
    const st = GYM_STATION_MAP[stationId];
    const breath = Math.sin(elapsed * 2.4) * 0.012;
    rig.group.position.set(cx + st.anchorX, baseY + st.anchorY, cz + st.anchorZ);
    rig.group.rotation.y = st.anchorHeading;
    rig.bodyPivot.position.set(0, 0, 0);
    rig.bodyPivot.rotation.set(0, 0, 0);
    rig.hipGroup.rotation.set(0, 0, 0);
    rig.headGroup.rotation.set(0, 0, 0);
    rig.shadow.position.y = 0.025;

    if (rig.leftDumbbell) rig.leftDumbbell.visible = st.usesDumbbells;
    if (rig.rightDumbbell) rig.rightDumbbell.visible = st.usesDumbbells;

    const repCycle = isWorkingOut ? phase01 * st.repsTarget : 0;
    const rep = isWorkingOut ? (Math.sin(repCycle * Math.PI * 2 - Math.PI / 2) + 1) * 0.5 : 0;

    switch (stationId) {
      case 'bench_press': {
        rig.hipGroup.position.set(0, 0.62, 0);
        rig.hipGroup.rotation.x = -Math.PI / 2;
        rig.leftThigh.rotation.set(-0.18, 0, 0);
        rig.rightThigh.rotation.set(-0.18, 0, 0);
        rig.leftShin.rotation.set(1.48, 0, 0);
        rig.rightShin.rotation.set(1.48, 0, 0);
        if (isWorkingOut) {
          rig.leftShoulder.rotation.set(-0.68 - rep * 0.88, 0, -(0.88 - rep * 0.66));
          rig.rightShoulder.rotation.set(-0.68 - rep * 0.88, 0, 0.88 - rep * 0.66);
          rig.leftForearm.rotation.set(-1.78 + rep * 1.68, 0, 0);
          rig.rightForearm.rotation.set(-1.78 + rep * 1.68, 0, 0);
          moving.benchBar.position.set(0, 0.86 + rep * 0.34, -0.28);
        } else {
          rig.leftShoulder.rotation.set(-1.48, 0, -0.28);
          rig.rightShoulder.rotation.set(-1.48, 0, 0.28);
          rig.leftForearm.rotation.set(-0.18, 0, 0);
          rig.rightForearm.rotation.set(-0.18, 0, 0);
          moving.benchBar.position.set(0, 1.24, -0.35);
        }
        break;
      }

      case 'incline_press': {
        rig.hipGroup.position.set(0, 0.56 + breath, 0);
        rig.hipGroup.rotation.x = -0.66;
        rig.leftThigh.rotation.set(-0.84, 0, 0);
        rig.rightThigh.rotation.set(-0.84, 0, 0);
        rig.leftShin.rotation.set(1.48, 0, 0);
        rig.rightShin.rotation.set(1.48, 0, 0);
        const lift = isWorkingOut ? rep : 0;
        rig.leftShoulder.rotation.set(-0.78 - lift * 0.96, 0, -(0.62 - lift * 0.4));
        rig.rightShoulder.rotation.set(-0.78 - lift * 0.96, 0, 0.62 - lift * 0.4);
        rig.leftForearm.rotation.set(-1.58 + lift * 1.38, 0, 0);
        rig.rightForearm.rotation.set(-1.58 + lift * 1.38, 0, 0);
        break;
      }

      case 'squat_rack': {
        const dip = isWorkingOut ? rep : 0;
        rig.hipGroup.position.set(0, 0.92 - dip * 0.38 + breath, 0);
        rig.hipGroup.rotation.x = dip * 0.26;
        rig.leftThigh.rotation.set(-dip * 1.18, 0, 0);
        rig.rightThigh.rotation.set(-dip * 1.18, 0, 0);
        rig.leftShin.rotation.set(dip * 1.52, 0, 0);
        rig.rightShin.rotation.set(dip * 1.52, 0, 0);
        rig.leftShoulder.rotation.set(-1.78, 0, -0.82);
        rig.rightShoulder.rotation.set(-1.78, 0, 0.82);
        rig.leftForearm.rotation.set(-1.72, 0, 0);
        rig.rightForearm.rotation.set(-1.72, 0, 0);
        moving.squatBar.position.set(0, 1.48 - dip * 0.38, 0.05);
        break;
      }

      case 'deadlift': {
        const pull = isWorkingOut ? rep : 0;
        const bend = 1 - pull;
        rig.hipGroup.position.set(0, 0.62 + pull * 0.3 + breath, 0);
        rig.hipGroup.rotation.x = bend * 0.9;
        rig.leftThigh.rotation.set(-bend * 0.84, 0, 0);
        rig.rightThigh.rotation.set(-bend * 0.84, 0, 0);
        rig.leftShin.rotation.set(bend * 1.02, 0, 0);
        rig.rightShin.rotation.set(bend * 1.02, 0, 0);
        rig.leftShoulder.rotation.set(-bend * 0.9, 0, -0.14);
        rig.rightShoulder.rotation.set(-bend * 0.9, 0, 0.14);
        rig.leftForearm.rotation.set(-0.08, 0, 0);
        rig.rightForearm.rotation.set(-0.08, 0, 0);
        moving.deadliftBar.position.set(0, 0.34 + pull * 0.44, 0.18);
        break;
      }

      case 'bicep_curl': {
        const cL = isWorkingOut ? (Math.sin(repCycle * Math.PI * 2) + 1) * 0.5 : 0;
        const cR = isWorkingOut ? (Math.sin(repCycle * Math.PI * 2 + Math.PI) + 1) * 0.5 : 0;
        rig.hipGroup.position.set(0, 0.92 + breath, 0);
        rig.leftThigh.rotation.set(0, 0, 0);
        rig.rightThigh.rotation.set(0, 0, 0);
        rig.leftShin.rotation.set(0.05, 0, 0);
        rig.rightShin.rotation.set(0.05, 0, 0);
        rig.leftShoulder.rotation.set(-0.18 - cL * 0.36, 0, -0.14);
        rig.rightShoulder.rotation.set(-0.18 - cR * 0.36, 0, 0.14);
        rig.leftForearm.rotation.set(-0.22 - cL * 1.88, 0, 0);
        rig.rightForearm.rotation.set(-0.22 - cR * 1.88, 0, 0);
        break;
      }

      case 'shoulder_press': {
        const press = isWorkingOut ? rep : 0;
        rig.hipGroup.position.set(0, 0.56 + breath, 0);
        rig.hipGroup.rotation.x = -0.06;
        rig.leftThigh.rotation.set(-1.46, 0, 0);
        rig.rightThigh.rotation.set(-1.46, 0, 0);
        rig.leftShin.rotation.set(1.46, 0, 0);
        rig.rightShin.rotation.set(1.46, 0, 0);
        rig.leftShoulder.rotation.set(-1.42 - press * 1.48, 0, -(0.72 - press * 0.44));
        rig.rightShoulder.rotation.set(-1.42 - press * 1.48, 0, 0.72 - press * 0.44);
        rig.leftForearm.rotation.set(-1.62 + press * 1.46, 0, 0);
        rig.rightForearm.rotation.set(-1.62 + press * 1.46, 0, 0);
        break;
      }

      case 'lat_pulldown': {
        const pull = isWorkingOut ? rep : 0;
        rig.hipGroup.position.set(0, 0.56 + breath, 0);
        rig.hipGroup.rotation.x = -0.08 - pull * 0.08;
        rig.leftThigh.rotation.set(-1.42, 0, 0);
        rig.rightThigh.rotation.set(-1.42, 0, 0);
        rig.leftShin.rotation.set(1.44, 0, 0);
        rig.rightShin.rotation.set(1.44, 0, 0);
        rig.leftShoulder.rotation.set(-2.92 + pull * 1.85, 0, -(0.34 + pull * 0.58));
        rig.rightShoulder.rotation.set(-2.92 + pull * 1.85, 0, 0.34 + pull * 0.58);
        rig.leftForearm.rotation.set(-0.12 - pull * 1.62, 0, 0);
        rig.rightForearm.rotation.set(-0.12 - pull * 1.62, 0, 0);
        const drop = pull * 0.58;
        moving.latBar.position.set(-0.52, 1.94 - drop, 0);
        moving.latStack.position.y = 0.88 + pull * 0.46;
        const cLen = 0.36 + drop;
        moving.latCable.scale.y = cLen;
        moving.latCable.position.y = 2.28 - cLen * 0.5;
        break;
      }

      case 'pec_deck': {
        const squeeze = isWorkingOut ? rep : 0;
        rig.hipGroup.position.set(0, 0.56 + breath, 0);
        rig.hipGroup.rotation.x = -0.04;
        rig.leftThigh.rotation.set(-1.48, 0, 0);
        rig.rightThigh.rotation.set(-1.48, 0, 0);
        rig.leftShin.rotation.set(1.48, 0, 0);
        rig.rightShin.rotation.set(1.48, 0, 0);
        const flare = 1.08 - squeeze * 0.88;
        rig.leftShoulder.rotation.set(-1.46, 0, -flare);
        rig.rightShoulder.rotation.set(-1.46, 0, flare);
        rig.leftForearm.rotation.set(-0.48, 0, 0);
        rig.rightForearm.rotation.set(-0.48, 0, 0);
        const armAng = 0.95 - squeeze * 0.78;
        moving.pecLeftArm.rotation.y = -armAng;
        moving.pecRightArm.rotation.y = armAng;
        moving.pecStack.position.y = 0.82 + squeeze * 0.42;
        break;
      }

      case 'leg_press': {
        const push = isWorkingOut ? rep : 0;
        rig.hipGroup.position.set(0, 0.56 + breath, 0);
        rig.hipGroup.rotation.x = -0.72;
        rig.leftThigh.rotation.set(-1.68 + push * 0.62, 0, 0);
        rig.rightThigh.rotation.set(-1.68 + push * 0.62, 0, 0);
        rig.leftShin.rotation.set(1.56 - push * 1.28, 0, 0);
        rig.rightShin.rotation.set(1.56 - push * 1.28, 0, 0);
        rig.leftShoulder.rotation.set(-0.22, 0, -0.38);
        rig.rightShoulder.rotation.set(-0.22, 0, 0.38);
        rig.leftForearm.rotation.set(-0.62, 0, 0);
        rig.rightForearm.rotation.set(-0.62, 0, 0);
        const slide = push * 0.42;
        moving.legPressSled.position.set(0.18 + slide * 0.707, 0.92 + slide * 0.707, 0);
        break;
      }

      case 'pullup_bar': {
        const up = isWorkingOut ? rep : 0;
        rig.hipGroup.position.set(0, 1.02 + up * 0.48 + (isWorkingOut ? 0 : breath), 0);
        rig.leftThigh.rotation.set(-0.22, 0, 0);
        rig.rightThigh.rotation.set(-0.22, 0, 0);
        rig.leftShin.rotation.set(1.32, 0, 0);
        rig.rightShin.rotation.set(1.32, 0, 0);
        rig.leftShoulder.rotation.set(-2.96 + up * 1.82, 0, -(0.32 + up * 0.6));
        rig.rightShoulder.rotation.set(-2.96 + up * 1.82, 0, 0.32 + up * 0.6);
        rig.leftForearm.rotation.set(-0.1 - up * 1.62, 0, 0);
        rig.rightForearm.rotation.set(-0.1 - up * 1.62, 0, 0);
        break;
      }

      case 'treadmill': {
        if (isWorkingOut) {
          const stride = elapsed * 10.5;
          const s = Math.sin(stride);
          rig.hipGroup.position.set(0, 0.92 + Math.abs(Math.cos(stride)) * 0.06, 0);
          rig.hipGroup.rotation.x = 0.1;
          rig.leftThigh.rotation.set(s * 0.68, 0, 0);
          rig.rightThigh.rotation.set(-s * 0.68, 0, 0);
          rig.leftShin.rotation.set(Math.max(0.12, -s * 0.78 + 0.3), 0, 0);
          rig.rightShin.rotation.set(Math.max(0.12, s * 0.78 + 0.3), 0, 0);
          rig.leftShoulder.rotation.set(-s * 0.72, 0, -0.1);
          rig.rightShoulder.rotation.set(s * 0.72, 0, 0.1);
          rig.leftForearm.rotation.set(-1.18, 0, 0);
          rig.rightForearm.rotation.set(-1.18, 0, 0);
          moving.treadmillBeltTex.offset.y = (elapsed * 2.4) % 1;
        } else {
          rig.hipGroup.position.set(0, 0.92 + breath, 0);
          rig.leftThigh.rotation.set(0, 0, 0);
          rig.rightThigh.rotation.set(0, 0, 0);
          rig.leftShin.rotation.set(0.05, 0, 0);
          rig.rightShin.rotation.set(0.05, 0, 0);
          rig.leftShoulder.rotation.set(-0.62, 0, -0.22);
          rig.rightShoulder.rotation.set(-0.62, 0, 0.22);
          rig.leftForearm.rotation.set(-0.45, 0, 0);
          rig.rightForearm.rotation.set(-0.45, 0, 0);
        }
        break;
      }

      case 'spin_bike': {
        rig.hipGroup.position.set(0, 0.88 + breath, 0);
        rig.hipGroup.rotation.x = 0.36;
        rig.leftShoulder.rotation.set(-1.26, 0, -0.16);
        rig.rightShoulder.rotation.set(-1.26, 0, 0.16);
        rig.leftForearm.rotation.set(-0.28, 0, 0);
        rig.rightForearm.rotation.set(-0.28, 0, 0);
        const theta = isWorkingOut ? elapsed * 9.2 : 0.4;
        rig.leftThigh.rotation.set(-1.22 + Math.sin(theta) * 0.44, 0, 0);
        rig.rightThigh.rotation.set(-1.22 - Math.sin(theta) * 0.44, 0, 0);
        rig.leftShin.rotation.set(1.02 - Math.cos(theta) * 0.5, 0, 0);
        rig.rightShin.rotation.set(1.02 + Math.cos(theta) * 0.5, 0, 0);
        if (isWorkingOut) {
          moving.spinFlywheel.rotation.z = theta * 2.1;
          moving.spinCrank.rotation.z = theta;
        }
        break;
      }

      case 'abs_crunch': {
        const cr = isWorkingOut ? rep : 0;
        const hipX = -1.42 + cr * 0.88;
        rig.hipGroup.position.set(0, 0.52, 0);
        rig.hipGroup.rotation.x = hipX;
        rig.leftThigh.rotation.set(-1.95 - hipX, 0, 0);
        rig.rightThigh.rotation.set(-1.95 - hipX, 0, 0);
        rig.leftShin.rotation.set(1.82, 0, 0);
        rig.rightShin.rotation.set(1.82, 0, 0);
        rig.leftShoulder.rotation.set(-2.32, 0, -0.58);
        rig.rightShoulder.rotation.set(-2.32, 0, 0.58);
        rig.leftForearm.rotation.set(-1.72, 0, 0);
        rig.rightForearm.rotation.set(-1.72, 0, 0);
        break;
      }

      case 'punching_bag': {
        const bounce = isWorkingOut ? Math.abs(Math.sin(elapsed * 8.5)) * 0.04 : breath;
        rig.hipGroup.position.set(0, 0.88 + bounce, 0);
        rig.leftThigh.rotation.set(-0.22, 0, 0);
        rig.rightThigh.rotation.set(0.16, 0, 0);
        rig.leftShin.rotation.set(0.28, 0, 0);
        rig.rightShin.rotation.set(0.22, 0, 0);
        if (isWorkingOut) {
          const punchL = Math.max(0, Math.sin(repCycle * Math.PI * 2));
          const punchR = Math.max(0, Math.sin(repCycle * Math.PI * 2 + Math.PI));
          rig.hipGroup.rotation.y = (punchL - punchR) * 0.28;
          rig.leftShoulder.rotation.set(-0.98 - punchL * 0.58, 0, -0.22);
          rig.rightShoulder.rotation.set(-0.98 - punchR * 0.58, 0, 0.22);
          rig.leftForearm.rotation.set(-1.45 + punchL * 1.28, 0, 0);
          rig.rightForearm.rotation.set(-1.45 + punchR * 1.28, 0, 0);
          const impact = Math.max(punchL, punchR);
          moving.punchBagPivot.rotation.x = -impact * 0.34;
          moving.punchBagPivot.rotation.z = (punchL - punchR) * 0.14;
        } else {
          rig.leftShoulder.rotation.set(-0.95, 0, -0.22);
          rig.rightShoulder.rotation.set(-0.95, 0, 0.22);
          rig.leftForearm.rotation.set(-1.38, 0, 0);
          rig.rightForearm.rotation.set(-1.38, 0, 0);
        }
        break;
      }

      case 'hiit_treadmill': {
        const clampedInt = THREE.MathUtils.clamp(intensity, 0.8, 1.9);
        const targetIncline = isWorkingOut ? -(0.06 + (clampedInt - 0.8) * 0.09) : -0.06;
        moving.hiitDeckPivot.rotation.z = targetIncline;
        moving.hiitRailMat.color.setHex(
          clampedInt > 1.45 ? 0xef4444 : clampedInt > 1.15 ? 0xf97316 : 0xf59e0b,
        );
        if (isWorkingOut) {
          const stride = elapsed * (11.5 * clampedInt);
          const s = Math.sin(stride);
          rig.hipGroup.position.set(0, 0.96 + Math.abs(Math.cos(stride)) * (0.075 * clampedInt), 0);
          rig.hipGroup.rotation.x = 0.16 + (clampedInt - 0.8) * 0.14;
          rig.leftThigh.rotation.set(s * 0.86, 0, 0);
          rig.rightThigh.rotation.set(-s * 0.86, 0, 0);
          rig.leftShin.rotation.set(Math.max(0.14, -s * 0.95 + 0.35), 0, 0);
          rig.rightShin.rotation.set(Math.max(0.14, s * 0.95 + 0.35), 0, 0);
          rig.leftShoulder.rotation.set(-s * 0.92, 0, -0.14);
          rig.rightShoulder.rotation.set(s * 0.92, 0, 0.14);
          rig.leftForearm.rotation.set(-1.32, 0, 0);
          rig.rightForearm.rotation.set(-1.32, 0, 0);
          moving.hiitBeltTex.offset.y = (elapsed * (3.1 * clampedInt)) % 1;
        } else {
          rig.hipGroup.position.set(0, 0.94 + breath, 0);
          rig.leftThigh.rotation.set(0, 0, 0);
          rig.rightThigh.rotation.set(0, 0, 0);
          rig.leftShin.rotation.set(0.05, 0, 0);
          rig.rightShin.rotation.set(0.05, 0, 0);
          rig.leftShoulder.rotation.set(-0.62, 0, -0.22);
          rig.rightShoulder.rotation.set(-0.62, 0, 0.22);
          rig.leftForearm.rotation.set(-0.45, 0, 0);
          rig.rightForearm.rotation.set(-0.45, 0, 0);
        }
        break;
      }

      case 'yoga_mat': {
        const inhale = (Math.sin(elapsed * 2.1) + 1) * 0.5;
        moving.yogaRingMat.color.setHex(
          isWorkingOut ? (intensity > 1.25 ? 0x34d399 : 0x14b8a6) : 0x2dd4bf,
        );
        if (!isWorkingOut) {
          // Calm seated cross-legged meditation pose
          rig.hipGroup.position.set(0, 0.24 + inhale * 0.025, 0);
          rig.hipGroup.rotation.set(-0.04, 0, 0);
          rig.leftThigh.rotation.set(-1.42, 0.52, -0.62);
          rig.rightThigh.rotation.set(-1.42, -0.52, 0.62);
          rig.leftShin.rotation.set(2.15, 0, 0.35);
          rig.rightShin.rotation.set(2.15, 0, -0.35);
          rig.leftShoulder.rotation.set(-0.52, 0, -0.36);
          rig.rightShoulder.rotation.set(-0.52, 0, 0.36);
          rig.leftForearm.rotation.set(-0.68, 0, 0.22);
          rig.rightForearm.rotation.set(-0.68, 0, -0.22);
        } else {
          const poseIdx = Math.min(3, Math.floor(phase01 * 4));
          if (poseIdx === 0) {
            // Lotus Breath — rising & lowering meditative arms
            rig.hipGroup.position.set(0, 0.24 + inhale * 0.035, 0);
            rig.hipGroup.rotation.set(-0.02, 0, 0);
            rig.leftThigh.rotation.set(-1.42, 0.52, -0.62);
            rig.rightThigh.rotation.set(-1.42, -0.52, 0.62);
            rig.leftShin.rotation.set(2.15, 0, 0.35);
            rig.rightShin.rotation.set(2.15, 0, -0.35);
            rig.leftShoulder.rotation.set(-0.45 - inhale * 0.55, 0, -0.35 - inhale * 0.65);
            rig.rightShoulder.rotation.set(-0.45 - inhale * 0.55, 0, 0.35 + inhale * 0.65);
            rig.leftForearm.rotation.set(-0.65 + inhale * 0.35, 0, 0);
            rig.rightForearm.rotation.set(-0.65 + inhale * 0.35, 0, 0);
          } else if (poseIdx === 1) {
            // Sun Reach — overhead namaste stretch
            const sway = Math.sin(elapsed * 1.8) * 0.12;
            rig.hipGroup.position.set(0, 0.25 + inhale * 0.03, 0);
            rig.hipGroup.rotation.set(-0.06, 0, sway);
            rig.leftThigh.rotation.set(-1.42, 0.52, -0.62);
            rig.rightThigh.rotation.set(-1.42, -0.52, 0.62);
            rig.leftShin.rotation.set(2.15, 0, 0.35);
            rig.rightShin.rotation.set(2.15, 0, -0.35);
            rig.leftShoulder.rotation.set(-2.95, 0, -0.22 + inhale * 0.1);
            rig.rightShoulder.rotation.set(-2.95, 0, 0.22 - inhale * 0.1);
            rig.leftForearm.rotation.set(-0.22, 0, 0.2);
            rig.rightForearm.rotation.set(-0.22, 0, -0.2);
          } else if (poseIdx === 2) {
            // Warrior II — heroic wide lunge & stretched arms
            rig.hipGroup.position.set(0, 0.72 + inhale * 0.03, 0);
            rig.hipGroup.rotation.set(0.06, Math.PI * 0.35, 0);
            rig.leftThigh.rotation.set(-0.85, 0, -0.35);
            rig.rightThigh.rotation.set(0.58, 0, 0.35);
            rig.leftShin.rotation.set(0.95, 0, 0);
            rig.rightShin.rotation.set(0.12, 0, 0);
            rig.leftShoulder.rotation.set(0, 0, -1.52);
            rig.rightShoulder.rotation.set(0, 0, 1.52);
            rig.leftForearm.rotation.set(-0.08, 0, 0);
            rig.rightForearm.rotation.set(-0.08, 0, 0);
          } else {
            // Cobra Stretch (Bhujangasana) — lifted chest prone stretch
            rig.hipGroup.position.set(0, 0.24 + inhale * 0.1, 0.1);
            rig.hipGroup.rotation.set(1.08 - inhale * 0.24, 0, 0);
            rig.leftThigh.rotation.set(0.45, 0, -0.06);
            rig.rightThigh.rotation.set(0.45, 0, 0.06);
            rig.leftShin.rotation.set(0.12, 0, 0);
            rig.rightShin.rotation.set(0.12, 0, 0);
            rig.leftShoulder.rotation.set(-1.35 + inhale * 0.2, 0, -0.28);
            rig.rightShoulder.rotation.set(-1.35 + inhale * 0.2, 0, 0.28);
            rig.leftForearm.rotation.set(-0.35, 0, 0);
            rig.rightForearm.rotation.set(-0.35, 0, 0);
          }
        }
        break;
      }
    }
  };

  const findNearbyStation = (worldX: number, worldZ: number, radius = 2.6): GymStationDef | null => {
    const lx = worldX - cx;
    const lz = worldZ - cz;
    let best: GymStationDef | null = null;
    let bestD = radius;
    for (const st of GYM_STATIONS) {
      const d = Math.hypot(lx - st.localX, lz - st.localZ);
      const de = Math.hypot(lx - st.exitX, lz - st.exitZ);
      const m = Math.min(d, de);
      if (m < bestD) {
        bestD = m;
        best = st;
      }
    }
    return best;
  };

  const dispose = () => {
    for (const t of moving.ownedTextures) t.dispose();
    unitBox.dispose();
    unitCyl.dispose();
    unitCylLow.dispose();
    padRingGeo.dispose();
    g.removeFromParent();
  };

  return {
    group: g,
    colliders,
    updateAmbient,
    applyWorkoutPose,
    resetMachineParts,
    findNearbyStation,
    dispose,
  };
}
