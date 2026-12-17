import * as THREE from 'three';
import { CharacterRig, VehicleRig, createNpcCharacter, createVehicleMesh } from './models';
import { ProceduralTextureSet } from './textures';
import { Gta6InteriorId, MegaGarageSlotHud, VehicleKind, VehicleSpec } from './types';
import type { ColliderBox } from './world';

export const SALON_CX = 1585;
export const SALON_CZ = 0;
export const SALON_HALF_W = 11.5;
export const SALON_HALF_D = 9.0;
export const SALON_DOOR = { x: -48.0, z: 0 };

export const FIGHT_CX = 1650;
export const FIGHT_CZ = 0;
export const FIGHT_HALF_W = 14.0;
export const FIGHT_HALF_D = 12.0;
export const FIGHT_CLUB_DOOR = { x: 24.5, z: 54.0 };
export const FIGHT_RING_Y = 0.86;

export const GARAGE_CX = 1725;
export const GARAGE_CZ = 0;
export const GARAGE_HALF_W = 18.0;
export const GARAGE_HALF_D = 14.0;
export const MEGA_GARAGE_DOOR = { x: 19.0, z: -32.2 };

export const STADIUM_CX = 1840;
export const STADIUM_CZ = 0;
export const STADIUM_HALF_W = 34.0;
export const STADIUM_HALF_D = 26.0;
export const STADIUM_DOOR = { x: -102.0, z: 22.0 };

export interface ExtraRoomSpec {
  id: Exclude<Gta6InteriorId, null>;
  label: string;
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  spawnX: number;
  spawnZ: number;
  colliders: ColliderBox[];
}

export interface FightOpponentSpec {
  name: string;
  maxHp: number;
  prize: number;
  shirt: number;
  pants: number;
  skin: number;
  scale: number;
  atkInterval: number;
  dmg: number;
}

export const FIGHT_OPPONENTS: FightOpponentSpec[] = [
  {
    name: 'Rocky Bouncer',
    maxHp: 90,
    prize: 500,
    shirt: 0xdc2626,
    pants: 0x0f172a,
    skin: 0xc68642,
    scale: 1.05,
    atkInterval: 2.05,
    dmg: 12,
  },
  {
    name: 'Sultan Pehelwan',
    maxHp: 120,
    prize: 900,
    shirt: 0xd97706,
    pants: 0x7c2d12,
    skin: 0x8d5524,
    scale: 1.15,
    atkInterval: 1.7,
    dmg: 16,
  },
  {
    name: 'Tiger Kalia',
    maxHp: 155,
    prize: 1800,
    shirt: 0x18181b,
    pants: 0xfacc15,
    skin: 0xa1663c,
    scale: 1.24,
    atkInterval: 1.4,
    dmg: 20,
  },
];

export const GARAGE_VEHICLE_POOL: VehicleKind[] = [
  'pegassi',
  'thar_4x4',
  'superbike',
  'cheetah',
  'bullet_350',
  'mafia_suv',
  'convertible',
  'monster_truck',
  'bmx',
];

export const GARAGE_PAINTS: Array<{ hex: string; num: number; label: string }> = [
  { hex: '#ef4444', num: 0xef4444, label: 'Crimson' },
  { hex: '#f8fafc', num: 0xf8fafc, label: 'Pearl' },
  { hex: '#f59e0b', num: 0xf59e0b, label: 'Royal Gold' },
  { hex: '#06b6d4', num: 0x06b6d4, label: 'Vice Cyan' },
  { hex: '#10b981', num: 0x10b981, label: 'Emerald' },
  { hex: '#111827', num: 0x111827, label: 'Stealth' },
  { hex: '#a855f7', num: 0xa855f7, label: 'Violet' },
];

export interface BuiltExtraVenues {
  salon: {
    group: THREE.Group;
    spec: ExtraRoomSpec;
    findNearbyChair: (wx: number, wz: number) => 'barber' | 'tattoo' | null;
    applySeatedPose: (rig: CharacterRig, chair: 'barber' | 'tattoo', elapsed: number) => {
      ax: number;
      az: number;
      camX: number;
      camY: number;
      camZ: number;
      lookY: number;
    };
    update: (dt: number, elapsed: number) => void;
  };
  fightClub: {
    group: THREE.Group;
    spec: ExtraRoomSpec;
    setSurface: (surface: 'boxing' | 'akhaada') => void;
    setOpponent: (roundIdx: number) => void;
    applyBoutPoses: (
      playerRig: CharacterRig,
      opts: {
        active: boolean;
        elapsed: number;
        playerAnim: 'idle' | 'jab' | 'heavy' | 'block' | 'dodge' | 'hurt' | 'ko' | 'win';
        playerAnimT: number;
        dodgeDir: number;
        enemyAnim: 'idle' | 'windup' | 'strike' | 'hurt' | 'ko' | 'win';
        enemyAnimT: number;
      },
    ) => void;
    updateAmbient: (dt: number, elapsed: number, excited: boolean) => void;
  };
  megaGarage: {
    group: THREE.Group;
    spec: ExtraRoomSpec;
    getSlotsHud: () => MegaGarageSlotHud[];
    findNearbySlot: (wx: number, wz: number) => MegaGarageSlotHud | null;
    cycleSlotVehicle: (slotIdx: number) => MegaGarageSlotHud | null;
    cycleSlotPaint: (slotIdx: number) => MegaGarageSlotHud | null;
    update: (dt: number, elapsed: number) => void;
  };
  stadium: {
    group: THREE.Group;
    spec: ExtraRoomSpec;
    ball: THREE.Mesh;
    resetFootballScene: () => void;
    setFootballState: (opts: {
      active: boolean;
      ballLocalX: number;
      ballLocalY: number;
      ballLocalZ: number;
      ballSpin: number;
      keeperDive: -1 | 0 | 1;
      keeperT: number;
      kickT: number;
      celebrating: boolean;
      elapsed: number;
      playerRig?: CharacterRig;
    }) => void;
    updateAmbient: (dt: number, elapsed: number, celebrating: boolean) => void;
  };
  dispose: () => void;
}

function makeSignTex(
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
    ctx.fillRect(0, 0, w, 10);
    ctx.fillRect(0, h - 10, w, 10);
    ctx.fillStyle = fg;
    ctx.font = `bold ${Math.round(h * 0.34)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, h * 0.52);
    ctx.fillStyle = accent;
    ctx.font = `bold ${Math.round(h * 0.17)}px sans-serif`;
    ctx.fillText(sub, w / 2, h * 0.78);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckerTex(c1: string, c2: string, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBarberPoleTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 128, 256);
    for (let i = -256; i < 512; i += 64) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i + 96);
      ctx.lineTo(128, i + 116);
      ctx.lineTo(0, i + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(0, i + 32);
      ctx.lineTo(128, i + 128);
      ctx.lineTo(128, i + 148);
      ctx.lineTo(0, i + 52);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePitchTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Mowed alternating grass stripes
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#16a34a';
      ctx.fillRect(0, i * 48, 1024, 48);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 6;
    // Outer pitch rectangle
    ctx.strokeRect(56, 48, 912, 672);
    // Halfway line & center circle
    ctx.beginPath();
    ctx.moveTo(56, 384);
    ctx.lineTo(968, 384);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(512, 384, 96, 0, Math.PI * 2);
    ctx.stroke();
    // North & south penalty boxes
    ctx.strokeRect(272, 48, 480, 178);
    ctx.strokeRect(388, 48, 248, 68);
    ctx.strokeRect(272, 542, 480, 178);
    ctx.strokeRect(388, 652, 248, 68);
    // Penalty spots
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(512, 178, 7, 0, Math.PI * 2);
    ctx.arc(512, 590, 7, 0, Math.PI * 2);
    ctx.fill();
    // Subtle cricket strip in center-east side of stadium lawn
    ctx.fillStyle = 'rgba(214, 185, 134, 0.92)';
    ctx.fillRect(720, 290, 44, 188);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(712, 314);
    ctx.lineTo(772, 314);
    ctx.moveTo(712, 454);
    ctx.lineTo(772, 454);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoccerBallTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#0f172a';
    for (let x = 24; x < 256; x += 64) {
      for (let y = 24; y < 128; y += 64) {
        ctx.beginPath();
        ctx.arc(x + ((y / 64) % 2) * 32, y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildExtraVenues(
  textures: ProceduralTextureSet,
  baseY: number,
  getVehicleSpec: (kind: VehicleKind) => VehicleSpec,
): BuiltExtraVenues {
  const ownedTextures: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    ownedTextures.push(t);
    return t;
  };

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 12);
  const addBox = (
    p: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
  ) => {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };
  const addCyl = (
    p: THREE.Object3D,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
  ) => {
    const m = new THREE.Mesh(unitCyl, mat);
    m.scale.set(r, h, r);
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.55 });
  const charcoalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.25 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55, metalness: 0.08 });
  const leatherDark = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.52 });
  const leatherRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.48 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.06, metalness: 0.95 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    depthWrite: false,
  });
  const ledWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const ledWarm = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const ledGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const ledRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const ledCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const ledGreen = new THREE.MeshBasicMaterial({ color: 0x10b981 });

  const makeBoxRoom = (
    g: THREE.Group,
    halfW: number,
    halfD: number,
    wallH: number,
    floorMat: THREE.Material,
    wallMat: THREE.Material,
    ceilMat: THREE.Material,
  ) => {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, halfD * 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    g.add(floor);
    addBox(g, halfW * 2, 0.24, halfD * 2, 0, wallH + 0.12, 0, ceilMat);
    addBox(g, halfW * 2, wallH, 0.35, 0, wallH / 2, -halfD, wallMat);
    addBox(g, 0.35, wallH, halfD * 2, -halfW, wallH / 2, 0, wallMat);
    addBox(g, 0.35, wallH, halfD * 2, halfW, wallH / 2, 0, wallMat);
    // Front panoramic glass wall with exit door
    addBox(g, halfW - 2.0, wallH, 0.25, -(halfW + 2.0) / 2, wallH / 2, halfD, glassMat);
    addBox(g, halfW - 2.0, wallH, 0.25, (halfW + 2.0) / 2, wallH / 2, halfD, glassMat);
    addBox(g, halfW * 2, 0.7, 0.32, 0, wallH - 0.35, halfD, darkMat);
    addBox(g, 3.0, 0.05, 0.72, 0, 0.03, halfD - 0.7, ledGreen);
  };

  // ===========================================================================
  // 1. ROYAL CUT BARBER & INK SALON (cx = 1585)
  // ===========================================================================
  const salonGroup = new THREE.Group();
  salonGroup.name = 'salon_interior';
  salonGroup.position.set(SALON_CX, baseY, SALON_CZ);
  const salonFloorTex = track(makeCheckerTex('#f1f5f9', '#1e293b', 8, 6));
  const salonWallMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.62 });
  makeBoxRoom(
    salonGroup,
    SALON_HALF_W,
    SALON_HALF_D,
    4.6,
    new THREE.MeshStandardMaterial({ map: salonFloorTex, roughness: 0.32, metalness: 0.1 }),
    salonWallMat,
    darkMat,
  );
  // Warm wood accent slats on back wall + ceiling LED strips
  for (let x = -10.2; x <= 10.2; x += 0.68) {
    addBox(salonGroup, 0.16, 4.1, 0.08, x, 2.15, -SALON_HALF_D + 0.22, woodMat);
  }
  for (const lz of [-4.2, 0.6, 4.8]) {
    addBox(salonGroup, 16.5, 0.08, 0.22, 0, 4.5, lz, ledWarm);
  }
  // Neon Salon & Ink Sign
  const salonSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.35),
    new THREE.MeshBasicMaterial({
      map: track(makeSignTex('ROYAL CUT & INK', 'BARBER · BEARD · TATTOO STUDIO', '#0c0a09', '#f8fafc', '#f59e0b')),
    }),
  );
  salonSign.position.set(0, 3.65, -SALON_HALF_D + 0.32);
  salonGroup.add(salonSign);

  // Spinning barber pole inside front-left
  const poleTex = track(makeBarberPoleTex());
  const barberPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 1.45, 16),
    new THREE.MeshBasicMaterial({ map: poleTex }),
  );
  barberPole.position.set(-9.8, 2.2, 6.8);
  salonGroup.add(barberPole);
  addCyl(salonGroup, 0.22, 0.14, -9.8, 3.0, 6.8, chromeMat);
  addCyl(salonGroup, 0.22, 0.14, -9.8, 1.4, 6.8, chromeMat);

  // 2 Illuminated Barber Vanity Mirrors + Counters + Chairs (left/center)
  const buildBarberStation = (bx: number, activeRing: boolean) => {
    addBox(salonGroup, 2.4, 0.88, 0.68, bx, 0.44, -7.8, darkMat);
    addBox(salonGroup, 2.48, 0.06, 0.76, bx, 0.9, -7.8, goldMat);
    addBox(salonGroup, 1.85, 1.95, 0.08, bx, 2.02, -8.35, goldMat);
    addBox(salonGroup, 1.68, 1.78, 0.1, bx, 2.02, -8.33, mirrorMat);
    // Side vanity glow strips
    addBox(salonGroup, 0.06, 1.76, 0.06, bx - 0.88, 2.02, -8.28, ledWarm);
    addBox(salonGroup, 0.06, 1.76, 0.06, bx + 0.88, 2.02, -8.28, ledWarm);
    // Product bottles on counter
    for (let i = 0; i < 4; i++) {
      addCyl(salonGroup, 0.055, 0.22, bx - 0.65 + i * 0.42, 1.04, -7.75, i % 2 === 0 ? chromeMat : goldMat);
    }
    // Hydraulic barber chair at z = -5.6
    const cz = -5.6;
    addCyl(salonGroup, 0.42, 0.08, bx, 0.04, cz, chromeMat);
    addCyl(salonGroup, 0.09, 0.44, bx, 0.26, cz, chromeMat);
    addBox(salonGroup, 0.76, 0.14, 0.68, bx, 0.52, cz, leatherRed);
    addBox(salonGroup, 0.74, 0.82, 0.14, bx, 0.94, cz + 0.28, leatherRed);
    addBox(salonGroup, 0.34, 0.22, 0.12, bx, 1.48, cz + 0.28, leatherDark);
    for (const sx of [-0.42, 0.42]) {
      addBox(salonGroup, 0.08, 0.28, 0.64, bx + sx, 0.7, cz, chromeMat);
    }
    if (activeRing) {
      addCyl(salonGroup, 0.95, 0.02, bx, 0.015, cz, ledGold);
    }
  };
  buildBarberStation(-6.2, false);
  buildBarberStation(-1.8, true);

  // Glass partition separating Tattoo Ink Studio on right side
  addBox(salonGroup, 0.12, 3.2, 7.6, 2.2, 1.6, -4.6, glassMat);
  const inkSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.9),
    new THREE.MeshBasicMaterial({
      map: track(makeSignTex('GROVE INK', 'CUSTOM 3D TATTOOS', '#09090b', '#f8fafc', '#22d3ee', 384, 96)),
    }),
  );
  inkSign.position.set(6.4, 2.9, -SALON_HALF_D + 0.32);
  salonGroup.add(inkSign);
  // Reclining Tattoo Chair at (6.2, -5.0)
  addCyl(salonGroup, 0.46, 0.08, 6.2, 0.04, -5.0, darkMat);
  addCyl(salonGroup, 0.1, 0.42, 6.2, 0.25, -5.0, chromeMat);
  addBox(salonGroup, 0.86, 0.14, 1.12, 6.2, 0.5, -5.0, leatherDark);
  const tatBack = addBox(salonGroup, 0.84, 0.9, 0.14, 6.2, 0.88, -4.46, leatherDark);
  tatBack.rotation.x = 0.28;
  addCyl(salonGroup, 0.98, 0.02, 6.2, 0.015, -5.0, ledCyan);
  // Ink rolling cart
  addBox(salonGroup, 0.85, 0.82, 0.52, 8.2, 0.41, -5.4, darkMat);
  addBox(salonGroup, 0.88, 0.05, 0.55, 8.2, 0.84, -5.4, ledCyan);

  // Waiting lounge sofa on front-left wall
  addBox(salonGroup, 1.1, 0.82, 4.2, -9.8, 0.41, 1.8, leatherDark);
  addBox(salonGroup, 0.9, 0.42, 1.6, -7.8, 0.21, 1.8, woodMat);

  // Barber & Tattoo Artist NPCs
  const barberNpc = createNpcCharacter(0x18181b, 0x0f172a, 0xc68642, false, textures);
  barberNpc.group.position.set(-0.6, 0, -6.2);
  barberNpc.group.rotation.y = -Math.PI * 0.42;
  salonGroup.add(barberNpc.group);

  const artistNpc = createNpcCharacter(0x0f172a, 0x1e293b, 0x8d5524, true, textures);
  artistNpc.group.position.set(7.4, 0, -4.2);
  artistNpc.group.rotation.y = -Math.PI * 0.6;
  salonGroup.add(artistNpc.group);

  const salonColliders: ColliderBox[] = [
    { minX: SALON_CX - 10.6, maxX: SALON_CX - 9.0, minZ: SALON_CZ - 0.5, maxZ: SALON_CZ + 4.1, minY: baseY - 1, maxY: baseY + 2 },
    { minX: SALON_CX - 7.8, maxX: SALON_CX - 0.4, minZ: SALON_CZ - 8.4, maxZ: SALON_CZ - 7.1, minY: baseY - 1, maxY: baseY + 2 },
    { minX: SALON_CX + 7.6, maxX: SALON_CX + 8.8, minZ: SALON_CZ - 5.9, maxZ: SALON_CZ - 4.9, minY: baseY - 1, maxY: baseY + 2 },
  ];

  // ===========================================================================
  // 2. AKHAADA DANGAL · UNDERGROUND FIGHT CLUB (cx = 1650)
  // ===========================================================================
  const fightGroup = new THREE.Group();
  fightGroup.name = 'fight_club_interior';
  fightGroup.position.set(FIGHT_CX, baseY, FIGHT_CZ);
  const fcWallMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const fcFloorMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  makeBoxRoom(fightGroup, FIGHT_HALF_W, FIGHT_HALF_D, 6.2, fcFloorMat, fcWallMat, fcWallMat);

  // Overhead illuminated fight truss rig
  for (const s of [-3.9, 3.9]) {
    addBox(fightGroup, 8.2, 0.22, 0.22, 0, 5.1, s, darkMat);
    addBox(fightGroup, 0.22, 0.22, 8.2, s, 5.1, 0, darkMat);
    addBox(fightGroup, 7.6, 0.09, 0.14, 0, 4.95, s, ledWarm);
    addBox(fightGroup, 0.14, 0.09, 7.6, s, 4.95, 0, ledRed);
  }
  const fcSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 1.7),
    new THREE.MeshBasicMaterial({
      map: track(makeSignTex('AKHAADA DANGAL', '1v1 UNDERGROUND FIGHT CLUB · $1,800 PRIZE', '#09090b', '#f8fafc', '#ef4444')),
    }),
  );
  fcSign.position.set(0, 4.4, -FIGHT_HALF_D + 0.35);
  fightGroup.add(fcSign);

  // Elevated central ring (7.6 x 7.6, top at FIGHT_RING_Y = 0.86)
  addBox(fightGroup, 7.8, FIGHT_RING_Y, 7.8, 0, FIGHT_RING_Y / 2, 0, darkMat);
  const ringMatBoxTex = track(makeSignTex('DANGAL', 'LEONIDA VI', '#1d4ed8', '#f8fafc', '#facc15', 512, 512));
  const ringMatClayTex = track(makeSignTex('AKHAADA', 'MITTI DANGAL', '#b45309', '#fef3c7', '#78350f', 512, 512));
  const ringSurfaceMat = new THREE.MeshStandardMaterial({ map: ringMatBoxTex, roughness: 0.72 });
  const ringTop = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), ringSurfaceMat);
  ringTop.rotation.x = -Math.PI / 2;
  ringTop.position.y = FIGHT_RING_Y + 0.01;
  fightGroup.add(ringTop);
  // Corner posts & 3 rope tiers
  const postColors = [
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
  ];
  let pi = 0;
  for (const sx of [-3.6, 3.6]) {
    for (const sz of [-3.6, 3.6]) {
      addCyl(fightGroup, 0.14, 1.85, sx, FIGHT_RING_Y + 0.92, sz, postColors[pi++ % 4]);
    }
  }
  const ropeMats = [ledRed, ledWhite, ledGold];
  for (let ri = 0; ri < 3; ri++) {
    const ry = FIGHT_RING_Y + 0.55 + ri * 0.44;
    for (const s of [-3.55, 3.55]) {
      addBox(fightGroup, 7.1, 0.045, 0.045, 0, ry, s, ropeMats[ri]);
      addBox(fightGroup, 0.045, 0.045, 7.1, s, ry, 0, ropeMats[ri]);
    }
  }

  // Stepped bleachers & animated cheering spectators (2 batched groups)
  const fcCrowdA = new THREE.Group();
  const fcCrowdB = new THREE.Group();
  const specColors = [0xef4444, 0xf59e0b, 0x22c55e, 0x38bdf8, 0xa855f7, 0xf8fafc];
  const specMats = specColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
  for (let t = 0; t < 3; t++) {
    const bh = 0.55 + t * 0.55;
    addBox(fightGroup, 20, 0.45, 1.35, 0, bh, -7.2 - t * 1.4, charcoalMat);
    addBox(fightGroup, 1.35, 0.45, 14, -8.2 - t * 1.4, bh, -0.5, charcoalMat);
    addBox(fightGroup, 1.35, 0.45, 14, 8.2 + t * 1.4, bh, -0.5, charcoalMat);
    for (let i = -3; i <= 3; i++) {
      const grp = (i + t) % 2 === 0 ? fcCrowdA : fcCrowdB;
      const mat = specMats[Math.abs(i * 3 + t) % specMats.length];
      addBox(grp, 0.44, 0.72, 0.34, i * 2.1, bh + 0.62, -7.2 - t * 1.4, mat);
      addBox(grp, 0.28, 0.28, 0.28, i * 2.1, bh + 1.12, -7.2 - t * 1.4, goldMat);
      if (Math.abs(i) <= 2) {
        addBox(grp, 0.34, 0.72, 0.44, -8.2 - t * 1.4, bh + 0.62, i * 2.2, mat);
        addBox(grp, 0.34, 0.72, 0.44, 8.2 + t * 1.4, bh + 0.62, i * 2.2, mat);
      }
    }
  }
  fightGroup.add(fcCrowdA, fcCrowdB);

  // Referee NPC
  const refNpc = createNpcCharacter(0xf8fafc, 0x0f172a, 0xa1663c, false, textures);
  refNpc.group.position.set(0, FIGHT_RING_Y, -2.5);
  refNpc.group.rotation.y = 0;
  fightGroup.add(refNpc.group);

  // 3 Opponent Fighter Rigs (swapped by round visibility)
  const opponentRigs: CharacterRig[] = FIGHT_OPPONENTS.map((opp, idx) => {
    const rig = createNpcCharacter(opp.shirt, opp.pants, opp.skin, false, textures);
    rig.group.scale.setScalar(opp.scale);
    rig.group.position.set(1.5, FIGHT_RING_Y, 0);
    rig.group.rotation.y = -Math.PI / 2;
    rig.group.visible = idx === 0;
    fightGroup.add(rig.group);
    return rig;
  });
  let activeOppIdx = 0;

  const fightColliders: ColliderBox[] = [
    { minX: FIGHT_CX - 3.9, maxX: FIGHT_CX + 3.9, minZ: FIGHT_CZ - 3.9, maxZ: FIGHT_CZ + 3.9, minY: baseY - 1, maxY: baseY + 3 },
  ];

  // ===========================================================================
  // 3. DREAM MEGA GARAGE — 6-CAR SHOWCASE VAULT (cx = 1725)
  // ===========================================================================
  const garageGroup = new THREE.Group();
  garageGroup.name = 'mega_garage_interior';
  garageGroup.position.set(GARAGE_CX, baseY, GARAGE_CZ);
  const epoxyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.18 });
  const gWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.2 });
  makeBoxRoom(garageGroup, GARAGE_HALF_W, GARAGE_HALF_D, 5.4, epoxyMat, gWallMat, darkMat);

  // Sleek central runway strip & overhead LED panels
  addBox(garageGroup, 4.2, 0.02, GARAGE_HALF_D * 1.85, 0, 0.015, 0, charcoalMat);
  addBox(garageGroup, 0.14, 0.025, GARAGE_HALF_D * 1.85, -2.15, 0.018, 0, ledGold);
  addBox(garageGroup, 0.14, 0.025, GARAGE_HALF_D * 1.85, 2.15, 0.018, 0, ledGold);
  for (const lz of [-8.0, 0, 8.0]) {
    addBox(garageGroup, 26, 0.08, 0.35, 0, 5.28, lz, ledWhite);
    addBox(garageGroup, 10, 0.09, 0.14, -9.2, 5.26, lz + 1.4, ledCyan);
    addBox(garageGroup, 10, 0.09, 0.14, 9.2, 5.26, lz + 1.4, ledCyan);
  }
  const garSign = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 1.8),
    new THREE.MeshBasicMaterial({
      map: track(makeSignTex('DREAM MEGA GARAGE', '6-CAR PRIVATE VAULT · WALK UP TO DRIVE OR PAINT', '#020617', '#f8fafc', '#facc15')),
    }),
  );
  garSign.position.set(0, 3.6, -GARAGE_HALF_D + 0.35);
  garageGroup.add(garSign);

  // Tool cabinets along back wall
  for (const tx of [-12.5, 12.5]) {
    addBox(garageGroup, 4.2, 1.35, 0.9, tx, 0.68, -GARAGE_HALF_D + 0.7, new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.5 }));
    addBox(garageGroup, 4.3, 0.08, 0.96, tx, 1.38, -GARAGE_HALF_D + 0.7, chromeMat);
  }

  interface GarageSlotEntry {
    slot: number;
    lx: number;
    lz: number;
    rotY: number;
    kind: VehicleKind;
    paintIdx: number;
    mount: THREE.Group;
    rig: VehicleRig;
  }
  const initialKinds: VehicleKind[] = ['pegassi', 'thar_4x4', 'superbike', 'cheetah', 'bullet_350', 'mafia_suv'];
  const initialPaints = [0, 5, 2, 3, 1, 6];
  const garageSlots: GarageSlotEntry[] = [];
  const garageColliders: ColliderBox[] = [];
  const bayCoords: Array<[number, number, number]> = [
    [-9.4, -7.2, Math.PI * 0.36],
    [-9.4, 0.2, Math.PI * 0.36],
    [-9.4, 7.6, Math.PI * 0.36],
    [9.4, -7.2, -Math.PI * 0.36],
    [9.4, 0.2, -Math.PI * 0.36],
    [9.4, 7.6, -Math.PI * 0.36],
  ];

  const spawnSlotRig = (kind: VehicleKind, paintIdx: number): VehicleRig => {
    const spec = getVehicleSpec(kind);
    const rig = createVehicleMesh(spec, textures, false);
    const paint = GARAGE_PAINTS[paintIdx % GARAGE_PAINTS.length];
    if (rig.paintMat) rig.paintMat.color.setHex(paint.num);
    return rig;
  };

  for (let i = 0; i < 6; i++) {
    const [lx, lz, rotY] = bayCoords[i];
    // Illuminated display pad
    addBox(garageGroup, 6.2, 0.08, 3.8, lx, 0.04, lz, darkMat).rotation.y = rotY;
    addBox(garageGroup, 6.4, 0.03, 0.14, lx, 0.085, lz, ledGold).rotation.y = rotY;
    const mount = new THREE.Group();
    mount.position.set(lx, 0.1, lz);
    mount.rotation.y = rotY;
    const kind = initialKinds[i];
    const paintIdx = initialPaints[i];
    const rig = spawnSlotRig(kind, paintIdx);
    mount.add(rig.group);
    garageGroup.add(mount);
    garageSlots.push({ slot: i, lx, lz, rotY, kind, paintIdx, mount, rig });
    garageColliders.push({
      minX: GARAGE_CX + lx - 2.3,
      maxX: GARAGE_CX + lx + 2.3,
      minZ: GARAGE_CZ + lz - 1.6,
      maxZ: GARAGE_CZ + lz + 1.6,
      minY: baseY - 1,
      maxY: baseY + 2.5,
    });
  }

  const slotToHud = (e: GarageSlotEntry): MegaGarageSlotHud => ({
    slot: e.slot,
    kind: e.kind,
    name: getVehicleSpec(e.kind).name,
    colorHex: GARAGE_PAINTS[e.paintIdx % GARAGE_PAINTS.length].hex,
  });

  // ===========================================================================
  // 4. BHARAT GRAND STADIUM — CRICKET & FOOTBALL (cx = 1840, open-air)
  // ===========================================================================
  const stadiumGroup = new THREE.Group();
  stadiumGroup.name = 'stadium_interior';
  stadiumGroup.position.set(STADIUM_CX, baseY, STADIUM_CZ);

  const pitchTex = track(makePitchTex());
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(STADIUM_HALF_W * 2, STADIUM_HALF_D * 2),
    new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.86 }),
  );
  pitch.rotation.x = -Math.PI / 2;
  stadiumGroup.add(pitch);

  // Outer running track apron
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.85 });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(STADIUM_HALF_W * 2 + 28, STADIUM_HALF_D * 2 + 24), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.05;
  stadiumGroup.add(apron);

  // 4-sided multi-tier stadium stands + batched animated crowd
  const standConcrete = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
  const adBoardMat = new THREE.MeshBasicMaterial({
    map: track(makeSignTex('BHARAT GRAND STADIUM', 'FOOTBALL SHOOTOUT · CRICKET ARENA', '#0f172a', '#f8fafc', '#22c55e', 1024, 128)),
  });
  addBox(stadiumGroup, 58, 2.2, 0.2, 0, 1.1, -STADIUM_HALF_D - 1.2, adBoardMat);
  const stCrowdA = new THREE.Group();
  const stCrowdB = new THREE.Group();
  for (let t = 0; t < 5; t++) {
    const ty = 1.2 + t * 1.4;
    const off = 2.6 + t * 1.9;
    addBox(stadiumGroup, STADIUM_HALF_W * 2 + off * 2, 1.1, 1.9, 0, ty, -STADIUM_HALF_D - off, standConcrete);
    addBox(stadiumGroup, STADIUM_HALF_W * 2 + off * 2, 1.1, 1.9, 0, ty, STADIUM_HALF_D + off, standConcrete);
    addBox(stadiumGroup, 1.9, 1.1, STADIUM_HALF_D * 2 + off * 2, -STADIUM_HALF_W - off, ty, 0, standConcrete);
    addBox(stadiumGroup, 1.9, 1.1, STADIUM_HALF_D * 2 + off * 2, STADIUM_HALF_W + off, ty, 0, standConcrete);
    // Colorful crowd blocks on north/east/west tiers
    for (let x = -28; x <= 28; x += 4) {
      const grp = (Math.abs(x) + t) % 2 === 0 ? stCrowdA : stCrowdB;
      const mat = specMats[Math.abs(x + t * 5) % specMats.length];
      addBox(grp, 1.8, 0.95, 0.7, x, ty + 1.0, -STADIUM_HALF_D - off, mat);
      if (Math.abs(x) <= 20) {
        addBox(grp, 0.7, 0.95, 1.8, -STADIUM_HALF_W - off, ty + 1.0, x, mat);
        addBox(grp, 0.7, 0.95, 1.8, STADIUM_HALF_W + off, ty + 1.0, x, mat);
      }
    }
  }
  stadiumGroup.add(stCrowdA, stCrowdB);

  // Digital scoreboard above north stand
  const scoreBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 4.2),
    new THREE.MeshBasicMaterial({
      map: track(makeSignTex('BHARAT ARENA', 'LIVE MATCH · CROWD 45,000', '#020617', '#facc15', '#38bdf8', 512, 128)),
    }),
  );
  scoreBoard.position.set(0, 11.8, -STADIUM_HALF_D - 11.2);
  stadiumGroup.add(scoreBoard);

  // 4 towering floodlight masts
  for (const sx of [-STADIUM_HALF_W - 8, STADIUM_HALF_W + 8]) {
    for (const sz of [-STADIUM_HALF_D - 8, STADIUM_HALF_D + 8]) {
      addCyl(stadiumGroup, 0.65, 24, sx, 12, sz, charcoalMat);
      const bank = addBox(stadiumGroup, 5.6, 2.2, 0.5, sx, 23.8, sz, ledWhite);
      bank.lookAt(0, 0, 0);
    }
  }

  // Twin 3D Football Goals (north & south)
  const netMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const buildGoal = (gz: number, dir: 1 | -1) => {
    const gg = new THREE.Group();
    gg.position.set(0, 0, gz);
    const gw = 7.4;
    const gh = 2.6;
    const gd = 2.0;
    addCyl(gg, 0.08, gh, -gw / 2, gh / 2, 0, ledWhite);
    addCyl(gg, 0.08, gh, gw / 2, gh / 2, 0, ledWhite);
    addBox(gg, gw + 0.16, 0.15, 0.15, 0, gh, 0, ledWhite);
    // Back net planes
    const back = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), netMat);
    back.position.set(0, gh / 2, dir * gd);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), netMat);
    top.rotation.x = Math.PI / 2;
    top.position.set(0, gh, dir * (gd / 2));
    gg.add(back, top);
    stadiumGroup.add(gg);
  };
  buildGoal(-22.2, -1);
  buildGoal(22.2, 1);

  // Cricket wooden stumps on east side pitch strip (matching texture)
  for (const sz of [-4.6, 4.6]) {
    for (const sx of [-0.14, 0, 0.14]) {
      addCyl(stadiumGroup, 0.025, 0.72, 15.2 + sx, 0.36, sz, woodMat);
    }
  }

  // 3D Soccer Ball & Goalkeeper NPC (north goal)
  const ballTex = track(makeSoccerBallTex());
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 12),
    new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.4 }),
  );
  ball.position.set(0, 0.24, -12.8);
  stadiumGroup.add(ball);

  const keeperNpc = createNpcCharacter(0xfacc15, 0x0f172a, 0xa1663c, false, textures);
  keeperNpc.group.position.set(0, 0, -21.2);
  keeperNpc.group.rotation.y = 0;
  stadiumGroup.add(keeperNpc.group);

  // Exit pad near south touchline
  addBox(stadiumGroup, 3.6, 0.05, 0.8, 0, 0.03, STADIUM_HALF_D - 1.2, ledGreen);

  return {
    salon: {
      group: salonGroup,
      spec: {
        id: 'salon',
        label: 'Royal Cut & Ink Salon',
        cx: SALON_CX,
        cz: SALON_CZ,
        halfW: SALON_HALF_W - 0.8,
        halfD: SALON_HALF_D - 0.8,
        spawnX: SALON_CX,
        spawnZ: SALON_CZ + SALON_HALF_D - 2.0,
        colliders: salonColliders,
      },
      findNearbyChair: (wx, wz) => {
        const lx = wx - SALON_CX;
        const lz = wz - SALON_CZ;
        const dBarber = Math.hypot(lx - -1.8, lz - -5.6);
        const dTat = Math.hypot(lx - 6.2, lz - -5.0);
        if (dBarber < 3.0 && dBarber <= dTat) return 'barber';
        if (dTat < 3.2) return 'tattoo';
        return null;
      },
      applySeatedPose: (rig, chair, elapsed) => {
        const lx = chair === 'barber' ? -1.8 : 6.2;
        const lz = chair === 'barber' ? -5.6 : -5.0;
        const ax = SALON_CX + lx;
        const az = SALON_CZ + lz;
        rig.group.position.set(ax, baseY, az);
        rig.group.rotation.y = Math.PI; // Facing mirror (-Z)
        rig.hipGroup.position.set(0, 0.58 + Math.sin(elapsed * 2.0) * 0.008, 0);
        rig.hipGroup.rotation.set(chair === 'tattoo' ? -0.22 : -0.04, 0, 0);
        rig.leftThigh.rotation.set(-1.45, 0, -0.08);
        rig.rightThigh.rotation.set(-1.45, 0, 0.08);
        rig.leftShin.rotation.set(1.42, 0, 0);
        rig.rightShin.rotation.set(1.42, 0, 0);
        rig.leftShoulder.rotation.set(-0.55, 0, -0.22);
        rig.rightShoulder.rotation.set(-0.55, 0, 0.22);
        rig.leftForearm.rotation.set(-0.95, 0, 0);
        rig.rightForearm.rotation.set(-0.95, 0, 0);
        return { ax, az, camX: ax, camY: baseY + 1.55, camZ: az - 2.15, lookY: 1.25 };
      },
      update: (dt, elapsed) => {
        barberPole.rotation.y += dt * 1.9;
        barberNpc.hipGroup.position.y = 0.9 + Math.sin(elapsed * 2.1) * 0.015;
        barberNpc.rightShoulder.rotation.x = -0.8 + Math.sin(elapsed * 5.2) * 0.14;
        artistNpc.hipGroup.position.y = 0.9 + Math.sin(elapsed * 2.4 + 1) * 0.015;
      },
    },

    fightClub: {
      group: fightGroup,
      spec: {
        id: 'fight_club',
        label: 'Akhaada Dangal · Fight Club',
        cx: FIGHT_CX,
        cz: FIGHT_CZ,
        halfW: FIGHT_HALF_W - 0.9,
        halfD: FIGHT_HALF_D - 0.9,
        spawnX: FIGHT_CX,
        spawnZ: FIGHT_CZ + FIGHT_HALF_D - 2.4,
        colliders: fightColliders,
      },
      setSurface: (surface) => {
        ringSurfaceMat.map = surface === 'akhaada' ? ringMatClayTex : ringMatBoxTex;
        ringSurfaceMat.needsUpdate = true;
      },
      setOpponent: (roundIdx) => {
        activeOppIdx = Math.max(0, Math.min(opponentRigs.length - 1, roundIdx));
        for (let i = 0; i < opponentRigs.length; i++) {
          opponentRigs[i].group.visible = i === activeOppIdx;
        }
      },
      applyBoutPoses: (playerRig, opts) => {
        if (!opts.active) return;
        const bounce = Math.abs(Math.sin(opts.elapsed * 7.2)) * 0.035;
        const opp = opponentRigs[activeOppIdx];

        // Player on left (-1.15, 0), facing +X (PI/2)
        let px = -1.15;
        let pz = 0;
        let pHipX = 0.08;
        let pHipY = 0;
        let pLS = -0.95;
        let pRS = -0.95;
        let pLF = -1.45;
        let pRF = -1.45;
        if (opts.playerAnim === 'jab') {
          const t = Math.sin(opts.playerAnimT * Math.PI);
          px += t * 0.42;
          pHipY = t * 0.35;
          pLS = -0.95 - t * 0.6;
          pLF = -1.45 + t * 1.3;
        } else if (opts.playerAnim === 'heavy') {
          const t = Math.sin(opts.playerAnimT * Math.PI);
          px += t * 0.65;
          pHipY = -t * 0.55;
          pHipX = 0.22;
          pRS = -1.1 - t * 0.65;
          pRF = -1.4 + t * 1.25;
        } else if (opts.playerAnim === 'block') {
          pLS = -1.45;
          pRS = -1.45;
          pLF = -1.95;
          pRF = -1.95;
        } else if (opts.playerAnim === 'dodge') {
          const t = Math.sin(opts.playerAnimT * Math.PI);
          pz = opts.dodgeDir * t * 0.85;
          px -= t * 0.25;
        } else if (opts.playerAnim === 'hurt') {
          const t = Math.sin(opts.playerAnimT * Math.PI);
          px -= t * 0.32;
          pHipX = -0.35 * t;
        } else if (opts.playerAnim === 'ko') {
          pHipX = -1.5;
        } else if (opts.playerAnim === 'win') {
          pLS = -2.85;
          pRS = -2.85;
          pLF = -0.2;
          pRF = -0.2;
        }
        playerRig.group.position.set(FIGHT_CX + px, baseY + FIGHT_RING_Y, FIGHT_CZ + pz);
        playerRig.group.rotation.y = Math.PI / 2;
        playerRig.hipGroup.position.set(0, opts.playerAnim === 'ko' ? 0.24 : 0.88 + bounce, 0);
        playerRig.hipGroup.rotation.set(pHipX, pHipY, 0);
        playerRig.leftThigh.rotation.set(-0.22, 0, 0);
        playerRig.rightThigh.rotation.set(0.18, 0, 0);
        playerRig.leftShin.rotation.set(0.28, 0, 0);
        playerRig.rightShin.rotation.set(0.22, 0, 0);
        playerRig.leftShoulder.rotation.set(pLS, 0, -0.24);
        playerRig.rightShoulder.rotation.set(pRS, 0, 0.24);
        playerRig.leftForearm.rotation.set(pLF, 0, 0);
        playerRig.rightForearm.rotation.set(pRF, 0, 0);

        // Opponent on right (+1.15, 0), facing -X (-PI/2)
        let ex = 1.15;
        let eHipX = 0.08;
        let eHipY = 0;
        let eLS = -0.95;
        let eRS = -0.95;
        let eLF = -1.45;
        let eRF = -1.45;
        if (opts.enemyAnim === 'windup') {
          eHipY = 0.48;
          eRS = -1.85;
          eRF = -1.1;
          ex += 0.22;
        } else if (opts.enemyAnim === 'strike') {
          const t = Math.sin(opts.enemyAnimT * Math.PI);
          ex -= t * 0.72;
          eHipY = -t * 0.45;
          eRS = -1.2 - t * 0.55;
          eRF = -1.35 + t * 1.25;
        } else if (opts.enemyAnim === 'hurt') {
          const t = Math.sin(opts.enemyAnimT * Math.PI);
          ex += t * 0.38;
          eHipX = -0.38 * t;
        } else if (opts.enemyAnim === 'ko') {
          eHipX = -1.5;
        } else if (opts.enemyAnim === 'win') {
          eLS = -2.85;
          eRS = -2.85;
          eLF = -0.2;
          eRF = -0.2;
        }
        opp.group.position.set(ex, FIGHT_RING_Y, 0);
        opp.group.rotation.y = -Math.PI / 2;
        opp.hipGroup.position.set(0, opts.enemyAnim === 'ko' ? 0.24 : 0.88 + bounce, 0);
        opp.hipGroup.rotation.set(eHipX, eHipY, 0);
        opp.leftShoulder.rotation.set(eLS, 0, -0.24);
        opp.rightShoulder.rotation.set(eRS, 0, 0.24);
        opp.leftForearm.rotation.set(eLF, 0, 0);
        opp.rightForearm.rotation.set(eRF, 0, 0);
      },
      updateAmbient: (_dt, elapsed, excited) => {
        const spd = excited ? 9.5 : 3.2;
        const amp = excited ? 0.16 : 0.05;
        fcCrowdA.position.y = Math.max(0, Math.sin(elapsed * spd)) * amp;
        fcCrowdB.position.y = Math.max(0, Math.sin(elapsed * spd + Math.PI)) * amp;
        refNpc.headGroup.rotation.y = Math.sin(elapsed * 1.6) * 0.35;
        if (!excited) {
          const opp = opponentRigs[activeOppIdx];
          opp.group.position.set(1.5, FIGHT_RING_Y, 0);
          opp.hipGroup.position.y = 0.88 + Math.abs(Math.sin(elapsed * 4.5)) * 0.04;
          opp.hipGroup.rotation.set(0, 0, 0);
          opp.leftShoulder.rotation.set(-0.9, 0, -0.22);
          opp.rightShoulder.rotation.set(-0.9, 0, 0.22);
          opp.leftForearm.rotation.set(-1.35, 0, 0);
          opp.rightForearm.rotation.set(-1.35, 0, 0);
        }
      },
    },

    megaGarage: {
      group: garageGroup,
      spec: {
        id: 'mega_garage',
        label: 'Dream Mega Garage',
        cx: GARAGE_CX,
        cz: GARAGE_CZ,
        halfW: GARAGE_HALF_W - 0.9,
        halfD: GARAGE_HALF_D - 0.9,
        spawnX: GARAGE_CX,
        spawnZ: GARAGE_CZ + GARAGE_HALF_D - 2.4,
        colliders: garageColliders,
      },
      getSlotsHud: () => garageSlots.map(slotToHud),
      findNearbySlot: (wx, wz) => {
        const lx = wx - GARAGE_CX;
        const lz = wz - GARAGE_CZ;
        let best: GarageSlotEntry | null = null;
        let bestD = 5.4;
        for (const s of garageSlots) {
          const d = Math.hypot(lx - s.lx, lz - s.lz);
          if (d < bestD) {
            bestD = d;
            best = s;
          }
        }
        return best ? slotToHud(best) : null;
      },
      cycleSlotVehicle: (slotIdx) => {
        const entry = garageSlots[slotIdx];
        if (!entry) return null;
        const cur = GARAGE_VEHICLE_POOL.indexOf(entry.kind);
        entry.kind = GARAGE_VEHICLE_POOL[(cur + 1) % GARAGE_VEHICLE_POOL.length];
        entry.mount.remove(entry.rig.group);
        entry.rig = spawnSlotRig(entry.kind, entry.paintIdx);
        entry.mount.add(entry.rig.group);
        return slotToHud(entry);
      },
      cycleSlotPaint: (slotIdx) => {
        const entry = garageSlots[slotIdx];
        if (!entry) return null;
        entry.paintIdx = (entry.paintIdx + 1) % GARAGE_PAINTS.length;
        const paint = GARAGE_PAINTS[entry.paintIdx];
        if (entry.rig.paintMat) entry.rig.paintMat.color.setHex(paint.num);
        return slotToHud(entry);
      },
      update: (_dt, elapsed) => {
        for (let i = 0; i < garageSlots.length; i++) {
          const s = garageSlots[i];
          s.mount.rotation.y = s.rotY + Math.sin(elapsed * 0.45 + i * 0.9) * 0.08;
        }
      },
    },

    stadium: {
      group: stadiumGroup,
      spec: {
        id: 'stadium',
        label: 'Bharat Grand Stadium',
        cx: STADIUM_CX,
        cz: STADIUM_CZ,
        halfW: STADIUM_HALF_W - 1.2,
        halfD: STADIUM_HALF_D - 1.2,
        spawnX: STADIUM_CX,
        spawnZ: STADIUM_CZ + 12.0,
        colliders: [],
      },
      ball,
      resetFootballScene: () => {
        ball.position.set(0, 0.24, -12.8);
        keeperNpc.group.position.set(0, 0, -21.2);
        keeperNpc.group.rotation.set(0, 0, 0);
        keeperNpc.hipGroup.position.set(0, 0.9, 0);
        keeperNpc.hipGroup.rotation.set(0, 0, 0);
      },
      setFootballState: (opts) => {
        ball.position.set(opts.ballLocalX, opts.ballLocalY, opts.ballLocalZ);
        ball.rotation.x -= opts.ballSpin;
        if (opts.keeperDive !== 0 && opts.keeperT > 0) {
          const t = Math.min(1, opts.keeperT);
          const diveX = opts.keeperDive * Math.sin(t * Math.PI * 0.72) * 2.55;
          const diveY = Math.sin(t * Math.PI) * 0.55;
          keeperNpc.group.position.set(diveX, diveY, -21.2);
          keeperNpc.hipGroup.rotation.z = -opts.keeperDive * Math.sin(t * Math.PI * 0.7) * 1.18;
          keeperNpc.leftShoulder.rotation.x = -2.4;
          keeperNpc.rightShoulder.rotation.x = -2.4;
        } else {
          keeperNpc.group.position.set(Math.sin(opts.elapsed * 2.8) * 0.35, 0, -21.2);
          keeperNpc.hipGroup.position.y = 0.86 + Math.abs(Math.sin(opts.elapsed * 5.6)) * 0.04;
          keeperNpc.hipGroup.rotation.set(0.18, 0, 0);
          keeperNpc.leftShoulder.rotation.set(-0.6, 0, -0.55);
          keeperNpc.rightShoulder.rotation.set(-0.6, 0, 0.55);
        }
        if (opts.active && opts.playerRig) {
          const pr = opts.playerRig;
          pr.group.position.set(STADIUM_CX, baseY, STADIUM_CZ - 11.4);
          pr.group.rotation.y = Math.PI;
          const kt = Math.sin(Math.min(1, opts.kickT) * Math.PI);
          pr.hipGroup.position.set(0, 0.9, -kt * 0.65);
          pr.hipGroup.rotation.set(kt * 0.22, 0, 0);
          pr.rightThigh.rotation.set(0.45 - kt * 1.55, 0, 0);
          pr.rightShin.rotation.set(0.55 - kt * 0.45, 0, 0);
          pr.leftThigh.rotation.set(-0.1, 0, 0);
          pr.leftShin.rotation.set(0.1, 0, 0);
          if (opts.celebrating) {
            pr.leftShoulder.rotation.set(-2.7, 0, -0.35);
            pr.rightShoulder.rotation.set(-2.7, 0, 0.35);
            pr.hipGroup.position.y = 0.92 + Math.abs(Math.sin(opts.elapsed * 9)) * 0.14;
          } else {
            pr.leftShoulder.rotation.set(-0.35, 0, -0.38);
            pr.rightShoulder.rotation.set(0.35, 0, 0.38);
          }
        }
      },
      updateAmbient: (_dt, elapsed, celebrating) => {
        const spd = celebrating ? 11.0 : 2.6;
        const amp = celebrating ? 0.38 : 0.08;
        stCrowdA.position.y = Math.max(0, Math.sin(elapsed * spd)) * amp;
        stCrowdB.position.y = Math.max(0, Math.sin(elapsed * spd + Math.PI)) * amp;
        if (!celebrating) {
          keeperNpc.group.position.x = Math.sin(elapsed * 1.8) * 0.45;
        }
      },
    },

    dispose: () => {
      for (const t of ownedTextures) t.dispose();
      unitBox.dispose();
      unitCyl.dispose();
      salonGroup.removeFromParent();
      fightGroup.removeFromParent();
      garageGroup.removeFromParent();
      stadiumGroup.removeFromParent();
    },
  };
}
