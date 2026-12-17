import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import {
  BIOME_LABELS,
  createSignTexture,
  getStateInfo,
  getStateTravelMeta,
  MAIN_RAILWAY_ANCHOR,
  RailwayAnchor,
} from './stateWorlds';
import { ProceduralTextureSet } from './textures';
import { RailwayJourneyHudState, RailwayJourneyPhase, TrainViewMode } from './types';
import type { ColliderBox } from './world';

const STATION_CODE_MAP: Record<string, { code: string; name: string }> = {
  delhi: { code: 'NDLS', name: 'New Delhi Jn' },
  haryana: { code: 'GGN', name: 'Gurugram Jn' },
  punjab: { code: 'ASR', name: 'Amritsar Jn' },
  chandigarh: { code: 'CDG', name: 'Chandigarh Jn' },
  jk: { code: 'SXR', name: 'Srinagar Stn' },
  ladakh: { code: 'LEH', name: 'Leh Highland' },
  hp: { code: 'SML', name: 'Shimla Heritage' },
  uttarakhand: { code: 'DDN', name: 'Dehradun Jn' },
  rajasthan: { code: 'JP', name: 'Jaipur Jn' },
  up: { code: 'BSB', name: 'Varanasi Jn' },
  bihar: { code: 'PNBE', name: 'Patna Jn' },
  maharashtra: { code: 'CSMT', name: 'Mumbai CSMT' },
  gujarat: { code: 'ADI', name: 'Ahmedabad Jn' },
  goa: { code: 'MAO', name: 'Madgaon Jn' },
  kerala: { code: 'ERS', name: 'Ernakulam Jn' },
  karnataka: { code: 'SBC', name: 'Bengaluru City' },
  tamil_nadu: { code: 'MAS', name: 'Chennai Central' },
  telangana: { code: 'SC', name: 'Secunderabad Jn' },
  andhra_pradesh: { code: 'VSKP', name: 'Visakhapatnam' },
  west_bengal: { code: 'HWH', name: 'Howrah Jn' },
  odisha: { code: 'PURI', name: 'Puri Terminus' },
  madhya_pradesh: { code: 'BPL', name: 'Bhopal Jn' },
  chhattisgarh: { code: 'R', name: 'Raipur Jn' },
  jharkhand: { code: 'RNC', name: 'Ranchi Jn' },
  assam: { code: 'GHY', name: 'Guwahati Jn' },
  meghalaya: { code: 'SHLG', name: 'Shillong Stn' },
  sikkim: { code: 'NJP', name: 'New Jalpaiguri' },
  arunachal: { code: 'NHLN', name: 'Naharlagun' },
  nagaland: { code: 'DMV', name: 'Dimapur' },
  manipur: { code: 'IMPL', name: 'Imphal Stn' },
  mizoram: { code: 'BAIR', name: 'Bairabi' },
  tripura: { code: 'AGTL', name: 'Agartala' },
  village: { code: 'KSGN', name: 'Kisan Gaon Halt' },
  puducherry: { code: 'PDY', name: 'Puducherry' },
  dnh_dd: { code: 'VAPI', name: 'Vapi Coastal' },
  lakshadweep: { code: 'KWRT', name: 'Kavaratti Jetty' },
  andaman: { code: 'PRTB', name: 'Port Blair' },
};

export function getStationMeta(stateId: string): { code: string; name: string } {
  const hit = STATION_CODE_MAP[stateId];
  if (hit) return hit;
  const meta = getStateTravelMeta(stateId);
  return { code: meta.iata, name: `${meta.cityLabel} Jn` };
}

interface TrainRig {
  group: THREE.Group;
  doors: Array<{ left: THREE.Object3D; right: THREE.Object3D; baseZ: number }>;
  headlightMat: THREE.MeshBasicMaterial;
  tailMat: THREE.MeshBasicMaterial;
}

interface RailPassenger {
  rig: CharacterRig;
  suitcase: THREE.Group;
  checked: boolean;
  boarded: boolean;
  deboarded: boolean;
}

interface TrainTicket {
  trainNumber: string;
  trainName: string;
  fromStateId: string;
  toStateId: string;
  platform: string;
  coachSeat: string;
}

export interface RailwayCallbacks {
  onSwapWorld: (destStateId: string) => void;
  onArriveComplete: (destStateId: string, spawnX: number, spawnZ: number, heading: number) => void;
  onSteamPuff: (x: number, y: number, z: number) => void;
  onAnnouncement: (speaker: string, title: string, subtitle: string) => void;
  onChime: () => void;
  onTicketBeep: () => void;
  onTrainHorn: () => void;
  onTrainWhistle: () => void;
  onTrainChug: (vol: number) => void;
  onPlayerWalk?: (moving: boolean, dt: number) => void;
}

const CRUISE_Y = 238;
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _localA = new THREE.Vector3();
const _localB = new THREE.Vector3();
const _worldOut = new THREE.Vector3();

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeIn(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c;
}

function easeOut(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c);
}

function animateRailWalker(rig: CharacterRig, phase: number, moving: boolean): void {
  const amp = moving ? 0.58 : 0;
  const s = Math.sin(phase);
  rig.leftThigh.rotation.x = s * amp;
  rig.rightThigh.rotation.x = -s * amp;
  rig.leftShin.rotation.x = moving ? Math.max(0, -Math.cos(phase)) * 0.45 : 0;
  rig.rightShin.rotation.x = moving ? Math.max(0, Math.cos(phase)) * 0.45 : 0;
  rig.leftShoulder.rotation.x = -s * amp * 0.72;
  rig.rightShoulder.rotation.x = s * amp * 0.72;
  rig.hipGroup.position.y = moving ? 0.96 + Math.abs(s) * 0.035 : 0.96;
}

function createLuggage(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45, metalness: 0.16 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.36), mat);
  body.position.y = 0.27;
  g.add(body);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.04), metal);
  handle.position.set(0, 0.66, 0.08);
  g.add(handle);
  return g;
}

function createVandeBharatRig(ownedTextures: THREE.Texture[]): TrainRig {
  const group = new THREE.Group();
  const doors: TrainRig['doors'] = [];

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.25 });
  const saffronMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.2 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35, metalness: 0.35 });
  const greySkirtMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.45 });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.06,
    metalness: 0.26,
    transparent: true,
    opacity: 0.20,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const darkMullionMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.45 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const innerWallMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x334155,
    emissiveIntensity: 0.28,
    roughness: 0.65,
  });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.68, metalness: 0.08 });
  const headrestMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.58 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42 });
  const rackMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.68 });
  const ledTubeMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const aisleMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6, metalness: 0.7 });

  const infoTex = createSignTexture('VANDE BHARAT · 160 KM/H', 'EXECUTIVE CHAIR CAR · AC', '#090d16', '#f97316', '#38bdf8');
  ownedTextures.push(infoTex);
  const infoBoardMat = new THREE.MeshBasicMaterial({ map: infoTex });

  // Helper to place a side wall/stripe/glass segment split around an optional sliding doorway
  const addWallSpan = (
    z0: number,
    z1: number,
    gapZ: number | null,
    gapHalf: number,
    xPos: number,
    yPos: number,
    height: number,
    thick: number,
    mat: THREE.Material,
    renderOrder = 0,
  ) => {
    const pieces: Array<[number, number]> =
      gapZ !== null
        ? [
            [z0, gapZ - gapHalf],
            [gapZ + gapHalf, z1],
          ]
        : [[z0, z1]];
    for (const [a, b] of pieces) {
      const len = b - a;
      if (len <= 0.04) continue;
      const m = new THREE.Mesh(new THREE.BoxGeometry(thick, height, len), mat);
      m.position.set(xPos, yPos, (a + b) * 0.5);
      if (renderOrder > 0) m.renderOrder = renderOrder;
      group.add(m);
    }
  };

  // Shared seat & interior geometries for crisp mobile performance
  const seatPairCushGeo = new THREE.BoxGeometry(0.96, 0.14, 0.48);
  const seatPairBackGeo = new THREE.BoxGeometry(0.96, 0.68, 0.11);
  const seatHeadGeo = new THREE.BoxGeometry(0.34, 0.18, 0.13);
  const trayGeo = new THREE.BoxGeometry(0.34, 0.22, 0.025);
  const bagColors = [0xe11d48, 0x0284c7, 0xf59e0b, 0x16a34a, 0x7c3aed];
  const bagGeo = new THREE.BoxGeometry(0.38, 0.24, 0.52);
  const paxTorsoGeo = new THREE.BoxGeometry(0.34, 0.42, 0.22);
  const paxHeadGeo = new THREE.SphereGeometry(0.13, 8, 8);
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.72 });

  // Half-glass sliding door builder
  const makeSlidingDoor = (xPos: number, zPos: number): THREE.Group => {
    const dg = new THREE.Group();
    dg.position.set(xPos, 1.92, zPos);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.88, 0.66), doorMat);
    lower.position.y = -0.52;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.66), saffronMat);
    stripe.position.y = -0.34;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.66), doorMat);
    upper.position.y = 0.86;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.82, 0.52), clearGlassMat);
    glass.position.y = 0.33;
    glass.renderOrder = 3;
    for (const sz of [-0.29, 0.29]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.82, 0.08), darkMullionMat);
      stile.position.set(0, 0.33, sz);
      dg.add(stile);
    }
    dg.add(lower, stripe, upper, glass);
    return dg;
  };

  // 4 sleek hollow coaches along Z (total ~35m, width 3.0m, centered at z = 0)
  const coachCenters = [-13.2, -4.4, 4.4, 13.2];
  const coachLen = 8.3;
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 2.75, 10);
  wheelGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < coachCenters.length; i++) {
    const cz = coachCenters[i];
    const z0 = cz - coachLen * 0.5;
    const z1 = cz + coachLen * 0.5;
    const isFront = i === coachCenters.length - 1;
    const isRear = i === 0;
    const hasDoor = i === 1 || i === 2;
    const doorZ = hasDoor ? cz + (i === 1 ? 1.8 : -1.8) : null;

    // Lower chassis & bogie wheels
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.52, coachLen), greySkirtMat);
    chassis.position.set(0, 0.58, cz);
    chassis.castShadow = true;
    group.add(chassis);

    for (const wz of [-2.8, -1.6, 1.6, 2.8]) {
      const axle = new THREE.Mesh(wheelGeo, wheelMat);
      axle.position.set(0, 0.36, cz + wz);
      group.add(axle);
    }

    // Hollow floor deck + glowing cyan aisle runner
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.12, coachLen), floorMat);
    floor.position.set(0, 0.88, cz);
    group.add(floor);
    const aisle = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, coachLen - 0.15), aisleMat);
    aisle.position.set(0, 0.95, cz);
    group.add(aisle);

    // Side walls (both -X and +X): lower wall, panoramic clear glass, upper header, mullions & iconic stripes
    for (const side of [-1, 1]) {
      const gap = side === 1 ? doorZ : null;
      const sx = side * 1.44;
      // Lower solid wall (y = 0.94..1.68)
      addWallSpan(z0, z1, gap, 0.68, sx, 1.31, 0.74, 0.10, whiteMat);
      // Inner light lining
      addWallSpan(z0 + 0.05, z1 - 0.05, gap, 0.70, side * 1.38, 1.31, 0.72, 0.03, innerWallMat);
      // Upper header wall (y = 2.84..3.26)
      addWallSpan(z0, z1, gap, 0.68, sx, 3.05, 0.42, 0.10, whiteMat);
      // Clear panoramic glass band (y = 1.68..2.84)
      addWallSpan(z0 + 0.32, z1 - 0.32, gap, 0.70, side * 1.45, 2.26, 1.16, 0.04, clearGlassMat, 2);
      // Corner end piers of each coach
      for (const pz of [z0 + 0.16, z1 - 0.16]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.32, 0.32), whiteMat);
        pier.position.set(sx, 2.10, pz);
        group.add(pier);
      }
      // Slim dark vertical mullions for window rhythm
      for (let mz = z0 + 1.1; mz <= z1 - 1.1; mz += 1.45) {
        if (gap !== null && Math.abs(mz - gap) < 0.85) continue;
        const mul = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.08), darkMullionMat);
        mul.position.set(side * 1.44, 2.26, mz);
        group.add(mul);
      }
      // Iconic Vande Bharat saffron & navy exterior stripes (below windows, split around door!)
      addWallSpan(z0, z1, gap, 0.69, side * 1.50, 1.54, 0.22, 0.04, saffronMat);
      addWallSpan(z0, z1, gap, 0.69, side * 1.50, 1.28, 0.15, 0.04, navyMat);

      // Overhead translucent luggage rack + occasional suitcases
      const rackLen = isFront ? coachLen - 2.6 : coachLen - 0.8;
      const rackZc = isFront ? cz - 1.0 : cz;
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, rackLen), rackMat);
      rack.position.set(side * 1.06, 2.74, rackZc);
      group.add(rack);
      if ((i + (side > 0 ? 1 : 0)) % 2 === 0) {
        const bag = new THREE.Mesh(
          bagGeo,
          new THREE.MeshStandardMaterial({ color: bagColors[(i * 2 + (side > 0 ? 1 : 0)) % bagColors.length], roughness: 0.45 }),
        );
        bag.position.set(side * 1.08, 2.89, rackZc - 1.2);
        group.add(bag);
      }
    }

    // Sliding half-glass boarding doors on platform (+X) side of coaches 1 & 2 (no opaque black recess!)
    if (doorZ !== null) {
      const left = makeSlidingDoor(1.52, doorZ - 0.34);
      const right = makeSlidingDoor(1.52, doorZ + 0.34);
      group.add(left, right);
      doors.push({ left, right, baseZ: doorZ });
      // Slim doorway top threshold
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 1.42), darkMullionMat);
      dTop.position.set(1.44, 2.94, doorZ);
      group.add(dTop);
    }

    // Executive Chair Car 2+2 seating rows (leave doorway & front driver cab clear)
    for (let r = 0; r < 5; r++) {
      const rz = z0 + 1.05 + r * 1.48;
      if (isFront && rz > cz + 1.0) continue;
      for (const side of [-1, 1]) {
        if (side === 1 && doorZ !== null && Math.abs(rz - doorZ) < 1.15) continue;
        const sx = side * 0.88;
        const cush = new THREE.Mesh(seatPairCushGeo, seatMat);
        cush.position.set(sx, 1.30, rz);
        const back = new THREE.Mesh(seatPairBackGeo, seatMat);
        back.position.set(sx, 1.66, rz - 0.21);
        group.add(cush, back);
        for (const ox of [-0.24, 0.24]) {
          const head = new THREE.Mesh(seatHeadGeo, headrestMat);
          head.position.set(sx + ox, 2.08, rz - 0.21);
          const tray = new THREE.Mesh(trayGeo, trayMat);
          tray.position.set(sx + ox, 1.66, rz - 0.28);
          group.add(head, tray);
        }
        // Seated mini-passengers scattered for realism (keep player seat in Coach 2 side=+1 clear!)
        if ((i * 5 + r + (side > 0 ? 1 : 0)) % 3 === 0 && !(i === 2 && side === 1 && r >= 1 && r <= 3)) {
          const pCol = bagColors[(r + i) % bagColors.length];
          const torso = new THREE.Mesh(paxTorsoGeo, new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.72 }));
          torso.position.set(sx + side * 0.18, 1.62, rz - 0.02);
          const pHead = new THREE.Mesh(paxHeadGeo, skinMat);
          pHead.position.set(sx + side * 0.18, 1.98, rz - 0.02);
          group.add(torso, pHead);
        }
      }
    }

    // Ceiling liner + twin bright warm LED light strips + digital coach display board
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.10, coachLen), innerWallMat);
    ceiling.position.set(0, 3.24, cz);
    group.add(ceiling);
    for (const lx of [-0.52, 0.52]) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, coachLen - 0.4), ledTubeMat);
      tube.position.set(lx, 3.17, cz);
      group.add(tube);
    }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.28), infoBoardMat);
    board.position.set(0, 2.94, z1 - 0.18);
    board.rotation.y = Math.PI;
    group.add(board);

    // Rounded roof fairing + AC pods
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.26, coachLen - 0.2), roofMat);
    roof.position.set(0, 3.40, cz);
    roof.castShadow = true;
    group.add(roof);

    const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 2.6), whiteMat);
    acPod.position.set(0, 3.64, cz);
    group.add(acPod);

    // Pantograph on coach 1
    if (i === 1) {
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.9), greySkirtMat);
      pBase.position.set(0, 3.6, cz - 2.4);
      group.add(pBase);
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), greySkirtMat);
      arm1.position.set(0, 4.05, cz - 2.6);
      arm1.rotation.x = 0.45;
      group.add(arm1);
      const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), greySkirtMat);
      arm2.position.set(0, 4.82, cz - 2.55);
      arm2.rotation.x = -0.42;
      group.add(arm2);
      const pan = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.24), greySkirtMat);
      pan.position.set(0, 5.28, cz - 2.4);
      group.add(pan);
    }

    // Hollow gangway bellows archway between coaches so you can see down the entire train
    if (i < coachCenters.length - 1) {
      const gz = cz + 4.4;
      for (const gx of [-1.18, 1.18]) {
        const gw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.18, 0.62), greySkirtMat);
        gw.position.set(gx, 2.02, gz);
        group.add(gw);
      }
      const gt = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 0.62), greySkirtMat);
      gt.position.set(0, 3.04, gz);
      const gb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.62), floorMat);
      gb.position.set(0, 0.90, gz);
      group.add(gt, gb);
    }

    // Front hollow bullet driver cab (+Z) with see-through windshield & console; rear tapered tail (-Z)
    if (isFront) {
      const nz = cz + coachLen * 0.5;
      // Sloped lower aerodynamic nose skirt
      const noseBase = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.95, 2.55), whiteMat);
      noseBase.position.set(0, 1.24, nz + 1.18);
      noseBase.castShadow = true;
      group.add(noseBase);
      const noseTip = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.72, 1.05), whiteMat);
      noseTip.position.set(0, 1.12, nz + 2.65);
      group.add(noseTip);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.28, 2.1), saffronMat);
      stripe.position.set(0, 1.50, nz + 1.05);
      group.add(stripe);
      // Clear sloped bullet windshield
      const shield = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.38, 0.06), clearGlassMat);
      shield.position.set(0, 2.42, nz + 1.02);
      shield.rotation.x = -0.58;
      shield.renderOrder = 3;
      group.add(shield);
      // Slim dark windshield pillars + side cab windows
      for (const px of [-1.22, 0, 1.22]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.46, 0.12), darkMullionMat);
        post.position.set(px, 2.42, nz + 1.04);
        post.rotation.x = -0.58;
        group.add(post);
      }
      for (const side of [-1, 1]) {
        const sWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.12, 1.25), clearGlassMat);
        sWin.position.set(side * 1.34, 2.28, nz + 0.52);
        sWin.renderOrder = 3;
        group.add(sWin);
      }
      const brow = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.34, 0.85), whiteMat);
      brow.position.set(0, 3.12, nz + 0.35);
      group.add(brow);
      // Loco pilot interior control desk, glowing speedometer, throttle & pilot seat
      const cabDesk = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.42, 0.78), darkMullionMat);
      cabDesk.position.set(0, 1.82, nz + 0.25);
      group.add(cabDesk);
      const cabScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.26), infoBoardMat);
      cabScreen.position.set(0, 1.98, nz - 0.12);
      cabScreen.rotation.y = Math.PI;
      cabScreen.rotation.x = 0.38;
      group.add(cabScreen);
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), saffronMat);
      lever.position.set(-0.62, 2.12, nz + 0.18);
      lever.rotation.x = 0.28;
      const pilotCush = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.52), seatMat);
      pilotCush.position.set(0, 1.42, nz - 0.92);
      const pilotBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.12), seatMat);
      pilotBack.position.set(0, 1.82, nz - 1.18);
      group.add(lever, pilotCush, pilotBack);
      // Front LED headlights
      for (const lx of [-0.72, 0.72]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.14), headlightMat);
        lamp.position.set(lx, 1.16, nz + 3.16);
        group.add(lamp);
      }
      const centerLamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.14), headlightMat);
      centerLamp.position.set(0, 3.12, nz + 0.78);
      group.add(centerLamp);
    } else if (isRear) {
      const dir = -1;
      const rearEnd = new THREE.Mesh(new THREE.BoxGeometry(2.82, 2.28, 0.14), innerWallMat);
      rearEnd.position.set(0, 2.08, z0 + 0.08);
      group.add(rearEnd);
      const nose = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.52, 2.9, 12), whiteMat);
      nose.rotation.x = dir * (Math.PI / 2);
      nose.scale.set(0.98, 1, 0.85);
      nose.position.set(0, 1.92, cz + dir * (coachLen * 0.5 + 1.35));
      nose.castShadow = true;
      group.add(nose);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, 1.8), saffronMat);
      stripe.position.set(0, 1.48, cz + dir * (coachLen * 0.5 + 1.1));
      group.add(stripe);
      for (const lx of [-0.68, 0.68]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.14), tailMat);
        lamp.position.set(lx, 1.15, cz + dir * (coachLen * 0.5 + 2.65));
        group.add(lamp);
      }
    }
  }

  return { group, doors, headlightMat, tailMat };
}

export class RailwayTrainSystem {
  private scene: THREE.Scene;
  private cb: RailwayCallbacks;
  private anchor: RailwayAnchor = MAIN_RAILWAY_ANCHOR;

  private stationRoot = new THREE.Group();
  private train: TrainRig;
  private passengers: RailPassenger[] = [];
  private coolie: CharacterRig;
  private tte: CharacterRig;
  private guard: CharacterRig;
  private guardFlag: THREE.Mesh;
  private gateBeacon = new THREE.Group();
  private gateLampMat: THREE.MeshStandardMaterial;
  private gateFlashTimer = 0;
  private boardMesh: THREE.Mesh;
  private boardTex: THREE.CanvasTexture | null = null;
  private ownedTextures: THREE.Texture[] = [];

  // Isolated high-altitude scenic countryside corridor for cruising_tracks
  private cruiseRoot = new THREE.Group();
  private cruiseTreesTrunk: THREE.InstancedMesh;
  private cruiseTreesCrown: THREE.InstancedMesh;
  private cruiseSleepers: THREE.InstancedMesh;
  private cruiseMasts: THREE.InstancedMesh;
  private cruiseTreeOffsets: Array<{ x: number; z: number; s: number }> = [];
  private cruiseScrollZ = 0;

  private currentStateId = 'delhi';
  private ticket: TrainTicket | null = null;
  private phase: RailwayJourneyPhase | null = null;
  private viewMode: TrainViewMode = 'cabin';
  private inspectingParked = false;
  private phaseTimer = 0;
  private elapsed = 0;
  private worldSwapped = false;
  private playerBoarded = false;
  private fadeAlpha = 0;
  private lastAnnouncement = '';
  private departHorned = false;
  private arriveHorned = false;
  private chugTimer = 0;
  private playerWalking = false;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, cb: RailwayCallbacks) {
    this.scene = scene;
    this.cb = cb;

    this.scene.add(this.stationRoot);

    // 1. Track ballast, rails, sleepers & OHE masts
    const ballastMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.96 });
    const ballast = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 150), ballastMat);
    ballast.position.set(0, 0.08, 0);
    ballast.receiveShadow = true;
    this.stationRoot.add(ballast);

    const sleeperGeo = new THREE.BoxGeometry(3.2, 0.12, 0.28);
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.92 });
    const sleeperCount = 110;
    const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
    for (let i = 0; i < sleeperCount; i++) {
      _dummy.position.set(0, 0.2, -72 + i * 1.32);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      sleepers.setMatrixAt(i, _dummy.matrix);
    }
    this.stationRoot.add(sleepers);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });
    for (const rx of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 150), railMat);
      rail.position.set(rx, 0.29, 0);
      this.stationRoot.add(rail);
    }

    const mastMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.72 });
    for (let mz = -60; mz <= 60; mz += 20) {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.24), mastMat);
      pole.position.set(-2.55, 3.1, mz);
      this.stationRoot.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.12, 0.12), mastMat);
      arm.position.set(-1.1, 5.55, mz);
      this.stationRoot.add(arm);
    }
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 140), mastMat);
    wire.position.set(0, 5.38, 0);
    this.stationRoot.add(wire);

    // 2. Concrete Station Platform on +X side (facing train) + solid foundation apron
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(19, 0.16, 48), apronMat);
    apron.position.set(7.2, 0.02, 0);
    apron.receiveShadow = true;
    this.stationRoot.add(apron);

    const platMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 });
    const platform = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.92, 42), platMat);
    platform.position.set(5.3, 0.46, 0);
    platform.receiveShadow = true;
    platform.castShadow = true;
    this.stationRoot.add(platform);

    // Gentle ramp from ground plaza (+X) onto platform
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 7.2), platMat);
    ramp.position.set(10.0, 0.44, 0);
    ramp.rotation.z = -0.27;
    ramp.receiveShadow = true;
    this.stationRoot.add(ramp);

    // Yellow safety tactile edge strip
    const safetyStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 42),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 }),
    );
    safetyStrip.position.set(2.12, 0.93, 0);
    this.stationRoot.add(safetyStrip);

    // Overhead Blue-White Steel Canopy Roof
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.55 });
    const roofSheetMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.52, metalness: 0.38 });
    const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    for (const pz of [-15, -5, 5, 15]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.5, 8), pillarMat);
      pillar.position.set(5.6, 3.15, pz);
      pillar.castShadow = true;
      this.stationRoot.add(pillar);
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 36), roofSheetMat);
    canopy.position.set(5.3, 5.42, 0);
    canopy.castShadow = true;
    this.stationRoot.add(canopy);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(7.36, 0.34, 36.2), fasciaMat);
    fascia.position.set(5.3, 5.26, 0);
    this.stationRoot.add(fascia);

    // Warm platform LED lights
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    for (const lz of [-12, -4, 4, 12]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.28), ledMat);
      led.position.set(4.5, 5.18, lz);
      this.stationRoot.add(led);
    }

    // Iconic Yellow & Black Indian Railways Station Nameboard (framed 3D lightbox)
    const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.65 });
    const addFramedBoard = (
      w: number,
      h: number,
      depth: number,
      tex: THREE.CanvasTexture,
      x: number,
      y: number,
      z: number,
      ry: number,
      doubleSided = false,
      accentHex = 0xfacc15,
    ): THREE.Group => {
      const bg = new THREE.Group();
      bg.position.set(x, y, z);
      bg.rotation.y = ry;
      bg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, depth), signFrameMat));
      const trimMat = new THREE.MeshBasicMaterial({ color: accentHex });
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.06, depth + 0.06), trimMat);
      topRail.position.y = h * 0.5 + 0.08;
      const botRail = topRail.clone();
      botRail.position.y = -h * 0.5 - 0.08;
      bg.add(topRail, botRail);
      const faceMat = new THREE.MeshBasicMaterial({ map: tex });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
      front.position.z = depth * 0.5 + 0.015;
      bg.add(front);
      if (doubleSided) {
        const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
        back.rotation.y = Math.PI;
        back.position.z = -depth * 0.5 - 0.015;
        bg.add(back);
      }
      return bg;
    };

    const boardMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    this.boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.15), boardMat);
    this.boardMesh.position.set(9.1, 5.28, 0);
    this.boardMesh.rotation.y = Math.PI / 2;
    this.stationRoot.add(this.boardMesh);

    const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.38, 8.92), signFrameMat);
    boardBack.position.set(8.96, 5.28, 0);
    this.stationRoot.add(boardBack);
    const boardAccentMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (const by of [6.48, 4.08]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 9.0), boardAccentMat);
      rail.position.set(8.98, by, 0);
      this.stationRoot.add(rail);
    }

    // Yellow mini station sign suspended on twin steel rods facing track
    const pfSignTex = createSignTexture('PLATFORM 1 · VANDE BHARAT', 'C1  ·  C2  ·  C3  ·  C4', '#facc15', '#18181b', '#090d16');
    this.ownedTextures.push(pfSignTex);
    const pfBox = addFramedBoard(4.4, 1.05, 0.16, pfSignTex, 3.2, 4.35, 0, -Math.PI / 2, true, 0xfacc15);
    for (const rz of [-1.75, 1.75]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6), signFrameMat);
      rod.position.set(3.2, 5.15, rz);
      this.stationRoot.add(rod);
    }
    this.stationRoot.add(pfBox);

    // Ticket Counter & Security Check Arch on plaza side (+X)
    const boothMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 });
    const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 5.4), boothMat);
    booth.position.set(12.8, 1.5, -5.2);
    booth.castShadow = true;
    this.stationRoot.add(booth);
    const boothWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.15, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    boothWin.position.set(11.18, 1.65, -5.2);
    this.stationRoot.add(boothWin);
    const tickTex = createSignTexture('IRCTC TICKET COUNTER', 'EXPRESS & VANDE BHARAT', '#0f172a', '#f97316', '#f8fafc');
    this.ownedTextures.push(tickTex);
    this.stationRoot.add(addFramedBoard(4.6, 1.0, 0.18, tickTex, 11.2, 3.42, -5.2, -Math.PI / 2, true, 0xf97316));

    // Chai Garam Stall on south end of platform
    const chaiCounter = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.1, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 }),
    );
    chaiCounter.position.set(7.4, 1.48, 11.5);
    this.stationRoot.add(chaiCounter);
    const chaiTex = createSignTexture('RAILWAY CHAI GARAM', 'SAMOSA · MASALA CHAI', '#7c2d12', '#facc15', '#fef3c7');
    this.ownedTextures.push(chaiTex);
    this.stationRoot.add(addFramedBoard(2.8, 0.72, 0.14, chaiTex, 6.62, 2.75, 11.5, -Math.PI / 2, true, 0xfacc15));
    const strutMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
    for (const sz of [10.3, 12.7]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.35, 6), strutMat);
      strut.position.set(6.62, 2.02, sz);
      this.stationRoot.add(strut);
    }

    // Ticket Gate Arch at ramp entrance
    const archMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 });
    for (const az of [-1.25, 1.25]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 0.24), archMat);
      post.position.set(11.6, 1.2, az);
      this.stationRoot.add(post);
    }
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 2.74), archMat);
    archTop.position.set(11.6, 2.42, 0);
    this.stationRoot.add(archTop);
    this.gateLampMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.2,
    });
    const gateLamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 1.6), this.gateLampMat);
    gateLamp.position.set(11.6, 2.62, 0);
    this.stationRoot.add(gateLamp);

    // Glowing Ticket Beacon (visible while going_to_station)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.1, 28),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 1.1, 14, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beam.position.y = 7.0;
    this.gateBeacon.add(ring, beam);
    this.gateBeacon.position.set(13.2, 0, 0);
    this.gateBeacon.visible = false;
    this.stationRoot.add(this.gateBeacon);

    // 3 Platform Benches
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.6 });
    for (const bz of [-11, -3, 7]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 2.4), benchMat);
      seat.position.set(7.4, 1.38, bz);
      this.stationRoot.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 2.4), benchMat);
      back.position.set(7.72, 1.66, bz);
      this.stationRoot.add(back);
    }

    // 3. Station Staff NPCs (TTE, Red-shirt Coolie with head trunk, Guard with green flag)
    this.tte = createNpcCharacter(0x111827, 0x0f172a, 0xd49a6a, false, textures);
    this.tte.group.position.set(10.6, 0.08, -2.0);
    this.tte.group.rotation.y = Math.PI * 0.25;
    this.stationRoot.add(this.tte.group);

    this.coolie = createNpcCharacter(0xdc2626, 0x334155, 0xb97a52, false, textures);
    const trunk = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.34, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 }),
    );
    trunk.position.set(0, 1.98, 0);
    this.coolie.group.add(trunk);
    const turban = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }),
    );
    turban.position.set(0, 1.78, 0);
    this.coolie.group.add(turban);
    this.coolie.group.position.set(7.8, 0.92, -6.4);
    this.coolie.group.rotation.y = -Math.PI / 2;
    this.stationRoot.add(this.coolie.group);

    this.guard = createNpcCharacter(0xf8fafc, 0xf1f5f9, 0xc68642, false, textures);
    this.guardFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.38),
      new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide }),
    );
    this.guardFlag.position.set(0, -0.45, 0.28);
    this.guard.rightForearm.add(this.guardFlag);
    this.guard.group.position.set(3.4, 0.92, -13.5);
    this.guard.group.rotation.y = -Math.PI / 2;
    this.stationRoot.add(this.guard.group);

    // 4. Vande Bharat Express Train
    this.train = createVandeBharatRig(this.ownedTextures);
    this.train.group.position.set(0, 0.2, 0);
    this.stationRoot.add(this.train.group);

    // 5. 8 Real-Time NPC Passengers
    const outfits = [
      { s: 0x0ea5e9, p: 0x1e293b, k: 0xd49a6a, d: false, l: 0xef4444 },
      { s: 0xec4899, p: 0x701a75, k: 0xc68642, d: true, l: 0xf59e0b },
      { s: 0xf59e0b, p: 0x334155, k: 0xb97a52, d: false, l: 0x3b82f6 },
      { s: 0x10b981, p: 0x064e3b, k: 0xe0ac69, d: true, l: 0x8b5cf6 },
      { s: 0x6366f1, p: 0x0f172a, k: 0xc68642, d: false, l: 0x14b8a6 },
      { s: 0xf97316, p: 0x451a03, k: 0xd49a6a, d: true, l: 0xe11d48 },
      { s: 0x14b8a6, p: 0x1f2937, k: 0x8d5524, d: false, l: 0xfacc15 },
      { s: 0x8b5cf6, p: 0x312e81, k: 0xe0ac69, d: true, l: 0x0ea5e9 },
    ];
    for (let i = 0; i < outfits.length; i++) {
      const o = outfits[i];
      const rig = createNpcCharacter(o.s, o.p, o.k, o.d, textures);
      const suitcase = createLuggage(o.l);
      rig.group.visible = false;
      suitcase.visible = false;
      this.stationRoot.add(rig.group, suitcase);
      this.passengers.push({ rig, suitcase, checked: false, boarded: false, deboarded: false });
    }

    // 6. Isolated high-altitude scenic countryside corridor (y = CRUISE_Y)
    this.cruiseRoot.position.set(0, CRUISE_Y, 0);
    const groundStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 360),
      new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.94 }),
    );
    groundStrip.rotation.x = -Math.PI / 2;
    this.cruiseRoot.add(groundStrip);

    // Golden mustard/wheat bands flanking the track
    const fieldMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.92 });
    for (const fx of [-52, 52]) {
      const field = new THREE.Mesh(new THREE.PlaneGeometry(68, 360), fieldMat);
      field.rotation.x = -Math.PI / 2;
      field.position.set(fx, 0.04, 0);
      this.cruiseRoot.add(field);
    }

    const cBallast = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.24, 340), ballastMat);
    cBallast.position.y = 0.1;
    this.cruiseRoot.add(cBallast);
    for (const rx of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 340), railMat);
      rail.position.set(rx, 0.3, 0);
      this.cruiseRoot.add(rail);
    }

    this.cruiseSleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, 96);
    this.cruiseRoot.add(this.cruiseSleepers);

    this.cruiseMasts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 6.2, 0.24), mastMat, 18);
    this.cruiseRoot.add(this.cruiseMasts);

    const treeCount = 100;
    this.cruiseTreesTrunk = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.26, 0.4, 3.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 }),
      treeCount,
    );
    this.cruiseTreesCrown = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(2.4, 0),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }),
      treeCount,
    );
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 10 + ((i * 19) % 44);
      const z = -150 + (i / treeCount) * 300;
      const s = 0.75 + ((i * 7) % 10) * 0.08;
      this.cruiseTreeOffsets.push({ x: side * dist, z, s });
    }
    this.cruiseRoot.add(this.cruiseTreesTrunk, this.cruiseTreesCrown);
    this.cruiseRoot.visible = false;
    this.scene.add(this.cruiseRoot);

    this.setAnchor(MAIN_RAILWAY_ANCHOR, 'delhi');
  }

  private refreshStationBoard(fromStateId: string, toStateId: string | null): void {
    const st = getStationMeta(fromStateId);
    const sub = toStateId
      ? `22436 VANDE BHARAT -> ${getStationMeta(toStateId).code}`
      : `INDIAN RAILWAYS · ${st.code}`;
    const tex = createSignTexture(`${st.name.toUpperCase()} · ${st.code}`, sub, '#facc15', '#18181b', '#090d16');
    const mat = this.boardMesh.material as THREE.MeshBasicMaterial;
    mat.map = tex;
    mat.color.setHex(0xffffff);
    mat.needsUpdate = true;
    if (this.boardTex) this.boardTex.dispose();
    this.boardTex = tex;
  }

  private localToWorld(lx: number, ly: number, lz: number, out: THREE.Vector3): THREE.Vector3 {
    const c = Math.cos(this.anchor.heading);
    const s = Math.sin(this.anchor.heading);
    out.set(
      this.anchor.trackX + lx * c + lz * s,
      ly,
      this.anchor.trackZ - lx * s + lz * c,
    );
    return out;
  }

  public setAnchor(anchor: RailwayAnchor, stateId: string): void {
    this.anchor = anchor;
    this.currentStateId = stateId;
    this.stationRoot.position.set(anchor.trackX, 0, anchor.trackZ);
    this.stationRoot.rotation.y = anchor.heading;
    this.refreshStationBoard(stateId, this.ticket && this.phase === 'going_to_station' ? this.ticket.toStateId : null);
  }

  public getTicketCounterPos(): { x: number; z: number } {
    return { x: this.anchor.ticketX, z: this.anchor.ticketZ };
  }

  public getPhase(): RailwayJourneyPhase | null {
    return this.phase;
  }

  public isCinematicActive(): boolean {
    return this.inspectingParked || (this.phase !== null && this.phase !== 'going_to_station');
  }

  public isInspectingParked(): boolean {
    return this.inspectingParked;
  }

  public isInsideCamera(): boolean {
    return this.canUseInteriorView() && this.viewMode !== 'outside';
  }

  private canUseInteriorView(): boolean {
    if (this.inspectingParked) return true;
    if (!this.phase) return false;
    if (this.phase === 'departing' || this.phase === 'cruising_tracks' || this.phase === 'arriving') return true;
    return this.phase === 'boarding_platform' && this.playerBoarded;
  }

  public isNearParkedTrain(playerX: number, playerZ: number): boolean {
    if (this.phase !== null || this.inspectingParked) return false;
    for (const lz of [-2.6, 0, 2.6]) {
      this.localToWorld(3.0, 0, lz, _worldOut);
      if (Math.hypot(playerX - _worldOut.x, playerZ - _worldOut.z) < 5.6) return true;
    }
    return false;
  }

  public enterParkedTrain(): boolean {
    if (this.phase !== null || this.inspectingParked) return false;
    this.inspectingParked = true;
    this.viewMode = 'cabin';
    this.setDoorsOpen(0.95);
    this.cb.onChime();
    return true;
  }

  public exitParkedTrain(): { x: number; z: number; heading: number } {
    this.inspectingParked = false;
    this.localToWorld(4.4, 0, 0, _worldOut);
    return {
      x: _worldOut.x,
      z: _worldOut.z,
      heading: this.anchor.heading + Math.PI / 2,
    };
  }

  public cycleViewMode(): TrainViewMode {
    const order: TrainViewMode[] = ['cabin', 'cab', 'outside'];
    const idx = order.indexOf(this.viewMode);
    this.viewMode = order[(idx + 1) % order.length];
    return this.viewMode;
  }

  public bookTicket(fromStateId: string, toStateId: string, startAtStation = false): void {
    const numSeed = (fromStateId.charCodeAt(0) * 17 + toStateId.charCodeAt(0) * 31) % 890;
    this.ticket = {
      trainNumber: `${22100 + numSeed}`,
      trainName: 'Vande Bharat Express',
      fromStateId,
      toStateId,
      platform: 'PF 1',
      coachSeat: 'C4-22',
    };
    this.worldSwapped = false;
    this.playerBoarded = false;
    this.inspectingParked = false;
    this.viewMode = 'cabin';
    this.departHorned = false;
    this.arriveHorned = false;
    this.fadeAlpha = 0;
    this.refreshStationBoard(fromStateId, toStateId);

    const dest = getStateTravelMeta(toStateId);
    const destSt = getStationMeta(toStateId);
    if (startAtStation) {
      this.enterTicketQueue();
    } else {
      this.phase = 'going_to_station';
      this.phaseTimer = 0;
      this.gateBeacon.visible = true;
      this.lastAnnouncement = `Head to ${getStationMeta(fromStateId).name} Platform 1 for ${dest.cityLabel} (${destSt.code}).`;
      this.cb.onChime();
    }
  }

  public beginBoardingIfReady(): void {
    if (this.phase === 'going_to_station') {
      this.enterTicketQueue();
    }
  }

  private enterTicketQueue(): void {
    if (!this.ticket) return;
    this.phase = 'ticket_queue';
    this.phaseTimer = 0;
    this.gateBeacon.visible = false;
    this.playerBoarded = false;
    for (const p of this.passengers) {
      p.checked = false;
      p.boarded = false;
      p.deboarded = false;
    }
    this.train.group.position.set(0, 0.2, 0);
    this.train.group.rotation.set(0, 0, 0);
    if (this.train.group.parent !== this.stationRoot) {
      this.stationRoot.add(this.train.group);
    }
    const destSt = getStationMeta(this.ticket.toStateId);
    this.lastAnnouncement = `Yatri kripya dhyan dein! ${this.ticket.trainNumber} Vande Bharat to ${destSt.name} boarding at PF 1.`;
    this.cb.onChime();
    this.cb.onAnnouncement(
      'STATION PA',
      `BOARDING PF 1 · ${this.ticket.trainNumber}`,
      `Vande Bharat Express to ${destSt.name} (${destSt.code})`,
    );
  }

  public skipToArrival(): void {
    if (!this.ticket || !this.isCinematicActive()) return;
    if (this.phase === 'arriving' || this.phase === 'deboarding') return;
    if (!this.worldSwapped) {
      this.worldSwapped = true;
      this.cb.onSwapWorld(this.ticket.toStateId);
    }
    this.cruiseRoot.visible = false;
    if (this.train.group.parent !== this.stationRoot) {
      this.stationRoot.add(this.train.group);
    }
    for (const p of this.passengers) {
      p.rig.group.visible = false;
      p.suitcase.visible = false;
      p.boarded = true;
    }
    this.phase = 'arriving';
    this.phaseTimer = 0;
    this.arriveHorned = false;
    this.fadeAlpha = 0.65;
  }

  public cancelTicket(): void {
    if (this.phase !== 'going_to_station') return;
    const fromId = this.ticket?.fromStateId ?? 'delhi';
    this.ticket = null;
    this.phase = null;
    this.gateBeacon.visible = false;
    this.refreshStationBoard(fromId, null);
  }

  private setDoorsOpen(openT: number): void {
    const shift = clamp(openT, 0, 1) * 0.56;
    for (const d of this.train.doors) {
      d.left.position.z = d.baseZ - 0.34 - shift;
      d.right.position.z = d.baseZ + 0.34 + shift;
    }
  }

  private sampleBoardingLocal(s: number, doorIndex: number, out: THREE.Vector3): void {
    // Queue in plaza -> ticket gate (11.6, 0) -> ramp (10.0..8.6) -> platform walk -> sliding door (+1.65, 0.92, doorZ)
    const doorZ = doorIndex % 2 === 0 ? -2.6 : 2.6;
    const c = clamp(s, 0, 1);
    if (c < 0.25) {
      const t = c / 0.25;
      out.set(lerp(15.2, 11.6, t), 0.08, lerp(3.4, 0, t));
    } else if (c < 0.5) {
      const t = (c - 0.25) / 0.25;
      out.set(lerp(11.6, 8.2, t), lerp(0.08, 0.92, t), 0);
    } else if (c < 0.8) {
      const t = (c - 0.5) / 0.3;
      out.set(lerp(8.2, 3.0, t), 0.92, lerp(0, doorZ, t));
    } else {
      const t = (c - 0.8) / 0.2;
      out.set(lerp(3.0, 1.35, t), 0.96, doorZ);
    }
  }

  public getParkedColliders(): ColliderBox[] {
    if (this.phase === 'cruising_tracks' || this.phase === 'departing') return [];
    const cols: ColliderBox[] = [];
    // Compute conservative world-space AABB for parked train & ticket booth
    const corners: Array<[number, number]> = [
      [-1.7, -18.5],
      [1.7, -18.5],
      [-1.7, 18.5],
      [1.7, 18.5],
    ];
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [lx, lz] of corners) {
      this.localToWorld(lx, 0, lz, _worldOut);
      if (_worldOut.x < minX) minX = _worldOut.x;
      if (_worldOut.x > maxX) maxX = _worldOut.x;
      if (_worldOut.z < minZ) minZ = _worldOut.z;
      if (_worldOut.z > maxZ) maxZ = _worldOut.z;
    }
    cols.push({ minX, maxX, minZ, maxZ, label: 'Vande Bharat Express' });

    const bCorners: Array<[number, number]> = [
      [11.1, -8.0],
      [14.5, -8.0],
      [11.1, -2.4],
      [14.5, -2.4],
    ];
    let bx0 = Infinity, bx1 = -Infinity, bz0 = Infinity, bz1 = -Infinity;
    for (const [lx, lz] of bCorners) {
      this.localToWorld(lx, 0, lz, _worldOut);
      if (_worldOut.x < bx0) bx0 = _worldOut.x;
      if (_worldOut.x > bx1) bx1 = _worldOut.x;
      if (_worldOut.z < bz0) bz0 = _worldOut.z;
      if (_worldOut.z > bz1) bz1 = _worldOut.z;
    }
    cols.push({ minX: bx0, maxX: bx1, minZ: bz0, maxZ: bz1, label: 'Ticket Counter' });
    return cols;
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    playerRig: CharacterRig | null,
    playerPosOut?: THREE.Vector3,
  ): void {
    this.elapsed += dt;
    this.playerWalking = false;

    if (this.gateFlashTimer > 0) {
      this.gateFlashTimer -= dt;
      this.gateLampMat.color.setHex(0x22c55e);
      this.gateLampMat.emissive.setHex(0x22c55e);
    } else {
      this.gateLampMat.color.setHex(0x38bdf8);
      this.gateLampMat.emissive.setHex(0x38bdf8);
    }

    // Idle TTE & guard animations
    this.tte.headGroup.rotation.y = Math.sin(this.elapsed * 1.4) * 0.25;
    if (this.phase === 'departing') {
      this.guard.rightShoulder.rotation.z = -2.4 + Math.sin(this.elapsed * 8.5) * 0.45;
      this.guardFlag.visible = true;
    } else {
      this.guard.rightShoulder.rotation.z = -0.2;
      this.guardFlag.visible = this.phase === 'boarding_platform';
    }

    if (this.inspectingParked) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.0);
      this.setDoorsOpen(0.95);
      if (playerRig) playerRig.group.visible = false;
      return;
    }

    if (!this.phase || !this.ticket) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.0);
      this.setDoorsOpen(0.95);
      return;
    }

    if (this.phase === 'going_to_station') {
      this.gateBeacon.rotation.y += dt * 1.5;
      this.setDoorsOpen(0.85);
      const dist = Math.hypot(playerX - this.anchor.ticketX, playerZ - this.anchor.ticketZ);
      if (dist < 5.2) {
        this.enterTicketQueue();
      }
      return;
    }

    this.phaseTimer += dt;

    if (this.phase === 'ticket_queue' || this.phase === 'boarding_platform') {
      this.setDoorsOpen(1);
      const totalElapsed = this.phase === 'ticket_queue' ? this.phaseTimer : 3.8 + this.phaseTimer;
      const globalProgress = totalElapsed / 9.2;
      const totalPeople = this.passengers.length + 1;
      const playerSlot = 5;

      const placeLocal = (slot: number, rig: CharacterRig, suitcase?: THREE.Group, isNpc?: RailPassenger) => {
        const s = globalProgress * 1.58 - slot * 0.088 + 0.14;
        if (s >= 1.0) {
          rig.group.visible = false;
          if (suitcase) suitcase.visible = false;
          if (isNpc) isNpc.boarded = true;
          else this.playerBoarded = true;
          return;
        }
        rig.group.visible = true;
        if (suitcase) suitcase.visible = true;
        const cs = clamp(s, 0, 0.999);
        this.sampleBoardingLocal(cs, slot, _localA);
        this.sampleBoardingLocal(clamp(cs + 0.02, 0, 1), slot, _localB);
        const localHeading = Math.atan2(_localB.x - _localA.x, _localB.z - _localA.z);
        const moving = s > 0;

        if (isNpc) {
          rig.group.position.copy(_localA);
          rig.group.rotation.y = localHeading;
          if (suitcase) {
            suitcase.position.set(
              _localA.x - Math.sin(localHeading) * 0.5 + Math.cos(localHeading) * 0.25,
              _localA.y,
              _localA.z - Math.cos(localHeading) * 0.5 - Math.sin(localHeading) * 0.25,
            );
            suitcase.rotation.y = localHeading;
          }
          if (!isNpc.checked && cs >= 0.24) {
            isNpc.checked = true;
            this.gateFlashTimer = 0.24;
            this.cb.onTicketBeep();
          }
        } else {
          this.localToWorld(_localA.x, _localA.y, _localA.z, _worldOut);
          rig.group.position.copy(_worldOut);
          rig.group.rotation.y = this.anchor.heading + localHeading;
          if (playerPosOut) playerPosOut.copy(_worldOut);
          this.playerWalking = moving;
          if (cs >= 0.24 && cs < 0.26) {
            this.gateFlashTimer = 0.28;
          }
        }
        animateRailWalker(rig, this.elapsed * 7.4 + slot * 0.9, moving);
      };

      let npcIdx = 0;
      for (let slot = 0; slot < totalPeople; slot++) {
        if (slot === playerSlot) {
          if (playerRig) placeLocal(slot, playerRig);
        } else {
          const p = this.passengers[npcIdx++];
          placeLocal(slot, p.rig, p.suitcase, p);
        }
      }

      if (this.cb.onPlayerWalk) {
        this.cb.onPlayerWalk(this.playerWalking, dt);
      }

      if (this.phase === 'ticket_queue' && this.phaseTimer >= 3.8) {
        this.phase = 'boarding_platform';
        this.phaseTimer = 0;
        const destSt = getStationMeta(this.ticket.toStateId);
        this.lastAnnouncement = `Final call! Passengers boarding Coach C4 for ${destSt.name}.`;
        this.cb.onChime();
      } else if (this.phase === 'boarding_platform' && this.phaseTimer >= 6.0) {
        for (const p of this.passengers) {
          p.rig.group.visible = false;
          p.suitcase.visible = false;
          p.boarded = true;
        }
        if (playerRig) playerRig.group.visible = false;
        this.playerBoarded = true;
        this.phase = 'departing';
        this.phaseTimer = 0;
        this.departHorned = false;
        this.lastAnnouncement = 'Automatic doors closing. Guard cleared departure — green signal!';
        this.cb.onTrainWhistle();
      }
      return;
    }

    if (this.phase === 'departing') {
      const dur = 5.0;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      this.setDoorsOpen(1 - clamp(t * 4.0, 0, 1));
      if (t > 0.22 && !this.departHorned) {
        this.departHorned = true;
        this.cb.onTrainHorn();
      }
      const moveT = easeIn(clamp((t - 0.18) / 0.82, 0, 1));
      this.train.group.position.set(0, 0.2, moveT * 62);
      if (t > 0.25 && Math.random() < dt * 8) {
        this.localToWorld(0, 0.45, this.train.group.position.z - 12, _worldOut);
        this.cb.onSteamPuff(_worldOut.x, _worldOut.y, _worldOut.z);
      }
      this.fadeAlpha = t > 0.78 ? ((t - 0.78) / 0.22) * 0.75 : 0;

      if (this.phaseTimer >= dur) {
        this.phase = 'cruising_tracks';
        this.phaseTimer = 0;
        this.cruiseScrollZ = 0;
        this.cruiseRoot.visible = true;
        this.cruiseRoot.add(this.train.group);
        this.train.group.position.set(0, 0.22, 0);
        this.train.group.rotation.set(0, 0, 0);
        this.lastAnnouncement = `Cruising at 160 km/h toward ${getStateTravelMeta(this.ticket.toStateId).cityLabel}!`;
      }
      return;
    }

    if (this.phase === 'cruising_tracks') {
      const dur = 8.2;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      this.setDoorsOpen(0);
      this.cruiseScrollZ = (this.cruiseScrollZ + dt * 52) % 300;
      this.train.group.position.y = 0.22 + Math.sin(this.elapsed * 22) * 0.015;
      this.train.group.rotation.z = Math.sin(this.elapsed * 2.8) * 0.008;

      // Update scrolling sleepers
      const sOff = this.cruiseScrollZ % 1.4;
      for (let i = 0; i < 96; i++) {
        _dummy.position.set(0, 0.22, -66 + i * 1.4 - sOff);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        this.cruiseSleepers.setMatrixAt(i, _dummy.matrix);
      }
      this.cruiseSleepers.instanceMatrix.needsUpdate = true;

      // Update scrolling OHE masts
      const mOff = this.cruiseScrollZ % 18;
      for (let i = 0; i < 18; i++) {
        _dummy.position.set(-2.6, 3.1, -150 + i * 18 - mOff);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        this.cruiseMasts.setMatrixAt(i, _dummy.matrix);
      }
      this.cruiseMasts.instanceMatrix.needsUpdate = true;

      // Update scrolling countryside trees
      for (let i = 0; i < this.cruiseTreeOffsets.length; i++) {
        const to = this.cruiseTreeOffsets[i];
        let z = to.z - this.cruiseScrollZ;
        while (z < -150) z += 300;
        _dummy.position.set(to.x, 1.5 * to.s, z);
        _dummy.scale.set(to.s, to.s, to.s);
        _dummy.rotation.set(0, i * 0.6, 0);
        _dummy.updateMatrix();
        this.cruiseTreesTrunk.setMatrixAt(i, _dummy.matrix);
        _dummy.position.set(to.x, 4.1 * to.s, z);
        _dummy.updateMatrix();
        this.cruiseTreesCrown.setMatrixAt(i, _dummy.matrix);
      }
      this.cruiseTreesTrunk.instanceMatrix.needsUpdate = true;
      this.cruiseTreesCrown.instanceMatrix.needsUpdate = true;

      this.chugTimer -= dt;
      if (this.chugTimer <= 0) {
        this.chugTimer = 0.28;
        this.cb.onTrainChug(0.45);
      }

      if (t < 0.14) this.fadeAlpha = lerp(0.75, 0, t / 0.14);
      else if (t > 0.38 && t < 0.62) this.fadeAlpha = Math.sin(((t - 0.38) / 0.24) * Math.PI) * 0.88;
      else if (t > 0.86) this.fadeAlpha = ((t - 0.86) / 0.14) * 0.75;
      else this.fadeAlpha = 0;

      if (!this.worldSwapped && t >= 0.5) {
        this.worldSwapped = true;
        this.cb.onSwapWorld(this.ticket.toStateId);
        const destSt = getStationMeta(this.ticket.toStateId);
        const info = getStateInfo(this.ticket.toStateId);
        const dest = getStateTravelMeta(this.ticket.toStateId);
        this.cb.onChime();
        this.cb.onAnnouncement(
          'TRAIN PA',
          `ARRIVING AT ${destSt.name.toUpperCase()} (${destSt.code})`,
          `${info.landmark} · ${dest.tempC}°C ${dest.weatherLabel}`,
        );
      }

      if (this.phaseTimer >= dur) {
        this.cruiseRoot.visible = false;
        this.stationRoot.add(this.train.group);
        this.phase = 'arriving';
        this.phaseTimer = 0;
        this.arriveHorned = false;
        this.lastAnnouncement = `Approaching Platform 1, ${getStationMeta(this.ticket.toStateId).name}. Mind the gap.`;
      }
      return;
    }

    if (this.phase === 'arriving') {
      const dur = 4.6;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      this.setDoorsOpen(0);
      this.fadeAlpha = t < 0.2 ? lerp(0.75, 0, t / 0.2) : 0;
      const brakeT = easeOut(t);
      this.train.group.position.set(0, 0.2, lerp(-56, 0, brakeT));
      this.train.group.rotation.set(0, 0, 0);
      if (t > 0.3 && !this.arriveHorned) {
        this.arriveHorned = true;
        this.cb.onTrainHorn();
      }
      if (this.phaseTimer >= dur) {
        this.train.group.position.set(0, 0.2, 0);
        this.phase = 'deboarding';
        this.phaseTimer = 0;
        for (const p of this.passengers) p.deboarded = false;
        this.lastAnnouncement = `Welcome to ${getStationMeta(this.ticket.toStateId).name}! Doors opening.`;
        this.cb.onChime();
      }
      return;
    }

    if (this.phase === 'deboarding') {
      const dur = 4.4;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      this.setDoorsOpen(clamp(t * 4.5, 0, 1));
      const totalPeople = this.passengers.length + 1;
      const playerSlot = 4;

      const placeOut = (slot: number, rig: CharacterRig, suitcase?: THREE.Group, isNpc?: RailPassenger) => {
        const localT = clamp(t * 1.45 - slot * 0.065, 0, 1);
        if (localT <= 0.02) {
          rig.group.visible = false;
          if (suitcase) suitcase.visible = false;
          return;
        }
        rig.group.visible = true;
        if (suitcase) suitcase.visible = true;
        const s = lerp(0.95, 0.14, localT);
        this.sampleBoardingLocal(s, slot, _localA);
        this.sampleBoardingLocal(clamp(s - 0.02, 0, 1), slot, _localB);
        const h = Math.atan2(_localB.x - _localA.x, _localB.z - _localA.z);
        const moving = localT < 0.96;

        if (isNpc) {
          rig.group.position.set(_localA.x, _localA.y, _localA.z + (slot - 4) * 0.45);
          rig.group.rotation.y = h;
          if (suitcase) {
            suitcase.position.set(_localA.x - 0.4, _localA.y, rig.group.position.z - 0.35);
            suitcase.rotation.y = h;
          }
          if (!moving) isNpc.deboarded = true;
        } else {
          this.localToWorld(_localA.x, _localA.y, _localA.z, _worldOut);
          rig.group.position.copy(_worldOut);
          rig.group.rotation.y = this.anchor.heading + h;
          if (playerPosOut) playerPosOut.copy(_worldOut);
          this.playerWalking = moving;
        }
        animateRailWalker(rig, this.elapsed * 7.2 + slot * 0.8, moving);
      };

      let npcIdx = 0;
      for (let slot = 0; slot < totalPeople; slot++) {
        if (slot === playerSlot) {
          if (playerRig) placeOut(slot, playerRig);
        } else {
          const p = this.passengers[npcIdx++];
          placeOut(slot, p.rig, p.suitcase, p);
        }
      }

      if (this.cb.onPlayerWalk) {
        this.cb.onPlayerWalk(this.playerWalking, dt);
      }

      if (this.phaseTimer >= dur) {
        for (const p of this.passengers) {
          p.rig.group.visible = false;
          p.suitcase.visible = false;
        }
        const destId = this.ticket.toStateId;
        this.ticket = null;
        this.phase = null;
        this.fadeAlpha = 0;
        this.setDoorsOpen(0.95);
        this.cb.onArriveComplete(destId, this.anchor.arrivalSpawnX, this.anchor.arrivalSpawnZ, this.anchor.arrivalHeading);
      }
    }
  }

  public applyCamera(camera: THREE.PerspectiveCamera, dt: number, lookYaw = 0, lookPitch = 0): boolean {
    if (!this.isCinematicActive()) return false;
    const alpha = 1 - Math.exp(-5.8 * dt);

    const interiorAllowed = this.canUseInteriorView();
    if (interiorAllowed && (this.viewMode === 'cabin' || this.viewMode === 'cab')) {
      this.stationRoot.updateMatrixWorld();
      this.cruiseRoot.updateMatrixWorld();
      this.train.group.updateMatrixWorld();
      const yaw =
        this.viewMode === 'cabin'
          ? Math.PI * 0.34 + clamp(lookYaw, -2.9, 2.9)
          : clamp(lookYaw, -2.5, 2.5);
      const pitch = clamp(lookPitch, -0.55, 0.55);
      const ex = this.viewMode === 'cabin' ? 0.86 : 0.0;
      const ey = this.viewMode === 'cabin' ? 2.18 : 2.26;
      const ez = this.viewMode === 'cabin' ? 5.15 : 16.05;
      const cosP = Math.cos(pitch);
      _camGoal.set(ex, ey, ez);
      this.train.group.localToWorld(_camGoal);
      _lookGoal.set(ex + Math.sin(yaw) * cosP * 14, ey + Math.sin(pitch) * 14, ez + Math.cos(yaw) * cosP * 14);
      this.train.group.localToWorld(_lookGoal);
      if (Math.abs(camera.near - 0.08) > 0.005) {
        camera.near = 0.08;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(_camGoal);
      camera.lookAt(_lookGoal);
      return true;
    }

    if (Math.abs(camera.near - 0.5) > 0.01) {
      camera.near = 0.5;
      camera.updateProjectionMatrix();
    }

    if (this.inspectingParked) {
      const sway = Math.sin(this.elapsed * 0.38) * 2.0;
      this.localToWorld(7.8, 3.0, sway, _camGoal);
      this.localToWorld(0.6, 2.1, 1.5, _lookGoal);
    } else if (this.phase === 'ticket_queue') {
      this.localToWorld(19.5, 4.4, 8.5, _camGoal);
      this.localToWorld(10.5, 1.6, -0.5, _lookGoal);
    } else if (this.phase === 'boarding_platform') {
      this.localToWorld(11.0, 3.8, 12.2, _camGoal);
      this.localToWorld(2.8, 1.9, 0.5, _lookGoal);
    } else if (this.phase === 'departing') {
      const tz = this.train.group.position.z;
      this.localToWorld(14.5, 5.2, tz * 0.4 + 14.0, _camGoal);
      this.localToWorld(0, 2.2, tz + 6.0, _lookGoal);
    } else if (this.phase === 'cruising_tracks') {
      const sway = Math.sin(this.elapsed * 0.7) * 2.5;
      _camGoal.set(16.5, CRUISE_Y + 5.8 + Math.sin(this.elapsed * 0.5) * 0.8, 18.0 + sway);
      _lookGoal.set(0, CRUISE_Y + 2.1, -2.0);
    } else if (this.phase === 'arriving') {
      const tz = this.train.group.position.z;
      this.localToWorld(15.0, 5.0, 14.0, _camGoal);
      this.localToWorld(0, 2.2, tz + 8.0, _lookGoal);
    } else {
      // deboarding
      this.localToWorld(18.5, 4.2, 9.5, _camGoal);
      this.localToWorld(6.5, 1.6, 0.0, _lookGoal);
    }

    if (camera.position.distanceToSquared(_camGoal) > 3600) {
      camera.position.copy(_camGoal);
    } else {
      camera.position.lerp(_camGoal, alpha);
    }
    camera.lookAt(_lookGoal);
    return true;
  }

  public getHudState(playerX: number, playerZ: number): RailwayJourneyHudState | null {
    if (this.inspectingParked) {
      const meta = getStateTravelMeta(this.currentStateId);
      const info = getStateInfo(this.currentStateId);
      const st = getStationMeta(this.currentStateId);
      return {
        trainNumber: '22436',
        trainName: 'Vande Bharat Express',
        fromStateId: this.currentStateId,
        fromCode: st.code,
        fromCity: meta.cityLabel,
        toStateId: this.currentStateId,
        toCode: 'PF 1',
        toCity: 'Parked Coach Tour',
        toLandmark: info.landmark,
        toBiomeLabel: BIOME_LABELS[meta.biome],
        platform: 'PF 1',
        coachSeat: this.viewMode === 'cab' ? 'CAB' : 'C4-22',
        phase: 'boarding_platform',
        statusText:
          this.viewMode === 'cab'
            ? 'Inside Loco Pilot Cab (Parked)'
            : this.viewMode === 'outside'
              ? 'Vande Bharat Express (Exterior)'
              : 'Inside Coach C4 · Window Seat',
        announcement: 'Drag screen to look inside the coach or out the window. Tap View to switch!',
        distanceToStationM: 0,
        boardedCount: 1,
        totalPassengers: 1,
        progressPct: 100,
        canSkip: false,
        canAutoToStation: false,
        canCancel: false,
        fadeAlpha: 0,
        viewMode: this.viewMode,
        isInsideView: this.viewMode !== 'outside',
        isInspectingParked: true,
        canToggleView: true,
      };
    }
    if (!this.phase || !this.ticket) return null;
    const fromMeta = getStateTravelMeta(this.ticket.fromStateId);
    const toMeta = getStateTravelMeta(this.ticket.toStateId);
    const toInfo = getStateInfo(this.ticket.toStateId);
    const fromSt = getStationMeta(this.ticket.fromStateId);
    const toSt = getStationMeta(this.ticket.toStateId);
    const dist = Math.round(Math.hypot(playerX - this.anchor.ticketX, playerZ - this.anchor.ticketZ));
    const boardedCount =
      this.passengers.reduce((acc, p) => acc + (p.boarded ? 1 : 0), 0) + (this.playerBoarded ? 1 : 0);
    const canToggleView = this.canUseInteriorView();

    const map: Record<RailwayJourneyPhase, { label: string; pct: number }> = {
      going_to_station: { label: 'Head to Railway Station PF 1', pct: 8 },
      ticket_queue: { label: 'Ticket Check & Platform Queue', pct: 24 },
      boarding_platform: { label: 'Boarding Vande Bharat Express', pct: 44 },
      departing: { label: 'Departing Station', pct: 60 },
      cruising_tracks: { label: 'High-Speed Rail Cruise', pct: 78 },
      arriving: { label: `Arriving at ${toSt.code}`, pct: 90 },
      deboarding: { label: `Stepping out in ${toMeta.cityLabel}`, pct: 98 },
    };
    const info = map[this.phase];

    return {
      trainNumber: this.ticket.trainNumber,
      trainName: this.ticket.trainName,
      fromStateId: this.ticket.fromStateId,
      fromCode: fromSt.code,
      fromCity: fromMeta.cityLabel,
      toStateId: this.ticket.toStateId,
      toCode: toSt.code,
      toCity: toMeta.cityLabel,
      toLandmark: toInfo.landmark,
      toBiomeLabel: BIOME_LABELS[toMeta.biome],
      platform: this.ticket.platform,
      coachSeat: this.ticket.coachSeat,
      phase: this.phase,
      statusText: info.label,
      announcement: this.lastAnnouncement,
      distanceToStationM: dist,
      boardedCount,
      totalPassengers: this.passengers.length + 1,
      progressPct: info.pct,
      canSkip: this.phase !== 'going_to_station' && this.phase !== 'arriving' && this.phase !== 'deboarding',
      canAutoToStation: this.phase === 'going_to_station',
      canCancel: this.phase === 'going_to_station',
      fadeAlpha: this.fadeAlpha,
      viewMode: this.viewMode,
      isInsideView: canToggleView && this.viewMode !== 'outside',
      isInspectingParked: false,
      canToggleView,
    };
  }

  public dispose(): void {
    const mats = new Set<THREE.Material>();
    const geos = new Set<THREE.BufferGeometry>();
    const collect = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          geos.add(obj.geometry);
          const list = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of list) mats.add(m);
        }
      });
    };
    collect(this.stationRoot);
    collect(this.cruiseRoot);
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    if (this.boardTex) this.boardTex.dispose();
    this.ownedTextures.forEach((t) => t.dispose());
    this.scene.remove(this.stationRoot, this.cruiseRoot);
  }
}
