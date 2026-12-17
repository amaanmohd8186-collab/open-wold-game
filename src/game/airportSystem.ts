import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import {
  AirportAnchor,
  BIOME_LABELS,
  createSignTexture,
  getStateInfo,
  getStateTravelMeta,
  MAIN_AIRPORT_ANCHOR,
} from './stateWorlds';
import { ProceduralTextureSet } from './textures';
import { AirportFlightHudState, AirportFlightPhase, PlaneViewMode } from './types';
import type { ColliderBox } from './world';

interface AirlinerRig {
  group: THREE.Group;
  body: THREE.Group;
  fans: THREE.Object3D[];
  gearGroup: THREE.Group;
  doorPivot: THREE.Group;
  strobeMat: THREE.MeshBasicMaterial;
  navRedMat: THREE.MeshBasicMaterial;
  navGreenMat: THREE.MeshBasicMaterial;
}

interface PassengerAgent {
  rig: CharacterRig;
  suitcase: THREE.Group;
  orderIndex: number;
  scanned: boolean;
  boarded: boolean;
  deboarded: boolean;
}

interface FlightTicket {
  flightNumber: string;
  fromStateId: string;
  toStateId: string;
  gate: string;
  seat: string;
}

export interface AirportCallbacks {
  onSwapWorld: (destStateId: string) => void;
  onArriveComplete: (destStateId: string, spawnX: number, spawnZ: number, heading: number) => void;
  onSmokePuff: (x: number, y: number, z: number) => void;
  onAnnouncement: (speaker: string, title: string, subtitle: string) => void;
  onChime: () => void;
  onSecurityBeep: () => void;
  onJetRoar: (durationSec: number) => void;
  onPlayerWalk?: (moving: boolean, dt: number) => void;
}

const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _pOut = new THREE.Vector3();

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOut(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function easeIn(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c;
}

function easeOut(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c);
}

function createSuitcase(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const caseMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.18 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.36), caseMat);
  box.position.y = 0.28;
  g.add(box);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.04), metalMat);
  handle.position.set(0, 0.68, 0.08);
  g.add(handle);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.07), metalMat);
  grip.position.set(0, 0.87, 0.08);
  g.add(grip);
  const wheelGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 6);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.1, 0.1]) {
    for (const wz of [-0.12, 0.12]) {
      const w = new THREE.Mesh(wheelGeo, metalMat);
      w.position.set(wx, 0.045, wz);
      g.add(w);
    }
  }
  return g;
}

function createAirlinerRig(ownedTextures: THREE.Texture[]): AirlinerRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.28 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.42 });
  const saffronMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.2 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.2 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 });
  const creamLinerMat = new THREE.MeshStandardMaterial({
    color: 0xf8f3e8,
    emissive: 0x3b2f1e,
    emissiveIntensity: 0.35,
    roughness: 0.82,
    side: THREE.BackSide,
  });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });
  const seatBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72, metalness: 0.08 });
  const headrestMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.62 });
  const binMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x1e293b,
    emissiveIntensity: 0.18,
    roughness: 0.45,
  });
  const cabinLedMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const aisleLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.78 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });

  // Helper: cylindrical fuselage arc band (after rotation.x = PI/2: x = R*sin(t), y = 3.15 - R*cos(t))
  const fuseY = 3.15;
  const fuseR = 1.85;
  const addArcBand = (
    radius: number,
    tStart: number,
    tEnd: number,
    z0: number,
    z1: number,
    mat: THREE.Material,
    segs = 14,
    castShadow = false,
  ) => {
    const len = z1 - z0;
    if (len <= 0.01) return;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, len, segs, 1, true, tStart, tEnd - tStart),
      mat,
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, fuseY, (z0 + z1) * 0.5);
    mesh.castShadow = castShadow;
    body.add(mesh);
  };

  // True hollow fuselage shell (z = -7.9..+7.9): open panoramic windows (t=1.52..2.09) + real open L1 door (+X, z=4.8..6.0)
  // 1. Lower hull from -X window sill (-1.52) around belly to +X door sill (+1.24)
  addArcBand(fuseR, -1.52, 1.24, -7.9, 7.9, whiteMat, 22, true);
  addArcBand(fuseR - 0.06, -1.52, 1.24, -7.8, 7.8, creamLinerMat, 18);
  // 2. +X lower skirt between door sill (1.24) and window sill (1.52), split around L1 door z=4.8..6.0
  addArcBand(fuseR, 1.24, 1.52, -7.9, 4.8, whiteMat, 6, true);
  addArcBand(fuseR - 0.06, 1.24, 1.52, -7.8, 4.8, creamLinerMat, 6);
  addArcBand(fuseR, 1.24, 1.52, 6.0, 7.9, whiteMat, 4, true);
  addArcBand(fuseR - 0.06, 1.24, 1.52, 6.0, 7.8, creamLinerMat, 4);
  // 3. Upper crown arc above both window bands & door header
  addArcBand(fuseR, 2.25, Math.PI * 2 - 2.25, -7.9, 7.9, whiteMat, 16, true);
  addArcBand(fuseR - 0.06, 2.25, Math.PI * 2 - 2.25, -7.8, 7.8, creamLinerMat, 14);
  // 4. -X upper brow (window top 2.09 to 2.25)
  addArcBand(fuseR, Math.PI * 2 - 2.25, Math.PI * 2 - 2.09, -7.9, 7.9, whiteMat, 4);
  addArcBand(fuseR - 0.06, Math.PI * 2 - 2.25, Math.PI * 2 - 2.09, -7.8, 7.8, creamLinerMat, 4);
  // 5. +X upper brow split around L1 door z=4.8..6.0
  addArcBand(fuseR, 2.09, 2.25, -7.9, 4.8, whiteMat, 4);
  addArcBand(fuseR - 0.06, 2.09, 2.25, -7.8, 4.8, creamLinerMat, 4);
  addArcBand(fuseR, 2.09, 2.25, 6.0, 7.9, whiteMat, 4);
  addArcBand(fuseR - 0.06, 2.09, 2.25, 6.0, 7.8, creamLinerMat, 4);
  // 6. Crystal-clear curved panoramic cabin windows
  addArcBand(fuseR - 0.02, 1.52, 2.09, -7.6, 4.8, clearGlassMat, 8);
  addArcBand(fuseR - 0.02, 1.52, 2.09, 6.0, 7.3, clearGlassMat, 6);
  addArcBand(fuseR - 0.02, Math.PI * 2 - 2.09, Math.PI * 2 - 1.52, -7.6, 7.3, clearGlassMat, 8);
  // Slim window mullions for authentic A320 airliner rhythm without blocking visibility
  const mullionGeo = new THREE.BoxGeometry(0.08, 1.06, 0.14);
  for (const side of [-1, 1]) {
    for (let mz = -7.2; mz <= 7.0; mz += 1.05) {
      if (side === 1 && mz > 4.6 && mz < 6.2) continue;
      const m = new THREE.Mesh(mullionGeo, whiteMat);
      m.position.set(side * 1.72, 3.56, mz);
      m.rotation.z = side * 0.24;
      body.add(m);
    }
  }

  // Belly fairing
  const belly = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 6.2), bellyMat);
  belly.position.set(0, 1.85, -0.4);
  body.add(belly);

  // Hollow tapered cockpit nose (+Z: z = 7.9..10.4) with see-through wrap-around windshield
  // Lower tapered nose chin
  const noseChin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.85, 2.1, 18, 1, false, -1.62, 3.24),
    whiteMat,
  );
  noseChin.rotation.x = Math.PI / 2;
  noseChin.position.set(0, 3.12, 8.92);
  noseChin.castShadow = true;
  body.add(noseChin);
  // Upper cockpit crown roof sloping into brow
  const noseRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.85, 1.45, 16, 1, true, 2.18, Math.PI * 2 - 4.36),
    whiteMat,
  );
  noseRoof.rotation.x = Math.PI / 2;
  noseRoof.position.set(0, 3.16, 8.58);
  body.add(noseRoof);
  // Solid aerodynamic radome tip beyond cockpit windshield
  const radome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 16, 12), whiteMat);
  radome.scale.set(0.98, 0.86, 1.38);
  radome.position.set(0, 2.95, 9.95);
  radome.castShadow = true;
  body.add(radome);
  // Clear wrap-around cockpit windshield
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.68, 1.25, 16, 1, true, -1.38, 2.76),
    clearGlassMat,
  );
  visor.position.set(0, 3.68, 8.95);
  visor.rotation.x = 0.56;
  visor.renderOrder = 3;
  body.add(visor);
  // Slim dark cockpit windshield pillars
  const pillarGeo = new THREE.BoxGeometry(0.08, 1.24, 0.08);
  for (const ang of [0, -0.62, 0.62, -1.24, 1.24]) {
    const p = new THREE.Mesh(pillarGeo, navyMat);
    p.position.set(Math.sin(ang) * 1.38, 3.68, 8.95 + Math.cos(ang) * 0.62);
    p.rotation.x = 0.56 * Math.cos(ang);
    p.rotation.z = -0.34 * Math.sin(ang);
    body.add(p);
  }
  // Cockpit flight deck interior (dual avionics screens, glare shield, pedestal, yokes, 2 pilot seats)
  const cockpitDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.1), carpetMat);
  cockpitDeck.position.set(0, 2.52, 8.15);
  body.add(cockpitDeck);
  const glareShield = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.36, 0.72), navyMat);
  glareShield.position.set(0, 3.16, 8.65);
  glareShield.rotation.x = 0.18;
  body.add(glareShield);
  const avTex = createSignTexture('PFD 340KT · FL340', 'ND HDG 360 · AIR BHARAT', '#031326', '#22d3ee', '#38bdf8');
  ownedTextures.push(avTex);
  const avMat = new THREE.MeshBasicMaterial({ map: avTex });
  for (const ax of [-0.55, 0.55]) {
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.28), avMat);
    scr.position.set(ax, 3.18, 8.27);
    scr.rotation.y = Math.PI;
    scr.rotation.x = 0.22;
    body.add(scr);
  }
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.85), navyMat);
  pedestal.position.set(0, 2.86, 8.25);
  body.add(pedestal);
  const throttleL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), metalMat);
  throttleL.position.set(0, 3.18, 8.22);
  body.add(throttleL);
  for (const px of [-0.46, 0.46]) {
    const pCush = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), seatBlueMat);
    pCush.position.set(px, 2.86, 7.55);
    const pBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.12), seatBlueMat);
    pBack.position.set(px, 3.24, 7.28);
    const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.14), headrestMat);
    pHead.position.set(px, 3.68, 7.28);
    body.add(pCush, pBack, pHead);
  }

  // Full Lit 3D Passenger Cabin Interior (z = -7.4..+6.8)
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.14, 14.9), carpetMat);
  cabinFloor.position.set(0, 2.52, -0.35);
  body.add(cabinFloor);
  const aisleStrip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 14.4), aisleLedMat);
  aisleStrip.position.set(0, 2.60, -0.35);
  body.add(aisleStrip);
  // Overhead luggage bins + warm-amber LED mood strips on both sides
  const binGeo = new THREE.BoxGeometry(0.86, 0.42, 13.6);
  const ledGeo = new THREE.BoxGeometry(0.06, 0.05, 13.6);
  for (const side of [-1, 1]) {
    const bin = new THREE.Mesh(binGeo, binMat);
    bin.position.set(side * 1.05, 4.42, -0.45);
    bin.rotation.z = side * 0.28;
    body.add(bin);
    const led = new THREE.Mesh(ledGeo, cabinLedMat);
    led.position.set(side * 0.62, 4.24, -0.45);
    body.add(led);
  }
  // Center ceiling warm glow strip
  const ceilLed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 13.8), cabinLedMat);
  ceilLed.position.set(0, 4.86, -0.45);
  body.add(ceilLed);
  // Rear bulkhead + cockpit divider archway
  const rearWall = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 0.16, 18), binMat);
  rearWall.rotation.x = Math.PI / 2;
  rearWall.position.set(0, fuseY, -7.58);
  body.add(rearWall);
  const exitTex = createSignTexture('EXIT · AIR BHARAT', 'FASTEN SEATBELT', '#064e3b', '#34d399', '#ecfdf5');
  ownedTextures.push(exitTex);
  const exitBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.28), new THREE.MeshBasicMaterial({ map: exitTex }));
  exitBoard.position.set(0, 4.28, -7.48);
  body.add(exitBoard);
  for (const side of [-1, 1]) {
    const archPost = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.14), binMat);
    archPost.position.set(side * 1.18, 3.65, 6.72);
    body.add(archPost);
  }
  const frontBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.24), new THREE.MeshBasicMaterial({ map: exitTex }));
  frontBoard.position.set(0, 4.45, 6.64);
  frontBoard.rotation.y = Math.PI;
  body.add(frontBoard);

  // 10 rows of 2+2 royal-blue passenger seats with saffron headrests & tiny seatback screens
  const seatPairCushGeo = new THREE.BoxGeometry(1.02, 0.14, 0.48);
  const seatPairBackGeo = new THREE.BoxGeometry(1.02, 0.68, 0.11);
  const seatHeadGeo = new THREE.BoxGeometry(0.36, 0.19, 0.13);
  const ifeGeo = new THREE.PlaneGeometry(0.24, 0.15);
  const ifeMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
  const paxShirtColors = [0xe11d48, 0x059669, 0xf59e0b, 0x7c3aed, 0x0284c7];
  const paxTorsoGeo = new THREE.BoxGeometry(0.36, 0.44, 0.22);
  const paxHeadGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a07a, roughness: 0.72 });
  for (let r = 0; r < 10; r++) {
    const rz = -6.4 + r * 1.18;
    for (const side of [-1, 1]) {
      // Leave doorway area clear on +X (front row)
      if (side === 1 && rz > 4.0) continue;
      const sx = side * 1.06;
      const cush = new THREE.Mesh(seatPairCushGeo, seatBlueMat);
      cush.position.set(sx, 2.86, rz);
      const back = new THREE.Mesh(seatPairBackGeo, seatBlueMat);
      back.position.set(sx, 3.22, rz - 0.2);
      body.add(cush, back);
      for (const ox of [-0.24, 0.24]) {
        const head = new THREE.Mesh(seatHeadGeo, headrestMat);
        head.position.set(sx + ox, 3.64, rz - 0.2);
        const ife = new THREE.Mesh(ifeGeo, ifeMat);
        ife.position.set(sx + ox, 3.30, rz - 0.265);
        ife.rotation.y = Math.PI;
        body.add(head, ife);
      }
      // Scatter a few seated mini-passengers so the cabin feels alive (keep player Seat 14A at side=1, r=6 clear)
      if ((r + (side > 0 ? 1 : 0)) % 3 === 0 && !(side === 1 && (r === 5 || r === 6 || r === 7))) {
        const pCol = paxShirtColors[r % paxShirtColors.length];
        const torso = new THREE.Mesh(paxTorsoGeo, new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.75 }));
        torso.position.set(sx + side * 0.2, 3.16, rz - 0.02);
        const pHead = new THREE.Mesh(paxHeadGeo, skinMat);
        pHead.position.set(sx + side * 0.2, 3.54, rz - 0.02);
        body.add(torso, pHead);
      }
    }
  }

  // Upswept tapered tail cone (-Z)
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.85, 6.2, 18), whiteMat);
  tailCone.rotation.x = -Math.PI / 2 + 0.08;
  tailCone.position.set(0, 3.4, -10.8);
  tailCone.castShadow = true;
  body.add(tailCone);

  // Tricolor livery cheatline stripes positioned cleanly below the panoramic window band & AIR BHARAT badge above
  const liveryTex = createSignTexture('AIR BHARAT', 'A320 NEO · EXPRESS', '#ffffff', '#f97316', '#0f172a');
  ownedTextures.push(liveryTex);
  const liveryMat = new THREE.MeshBasicMaterial({ map: liveryTex });
  for (const side of [-1, 1]) {
    const segs: Array<[number, number]> = side === 1 ? [[-7.6, 4.75], [6.05, 7.7]] : [[-7.6, 7.7]];
    for (const [z0, z1] of segs) {
      const len = z1 - z0;
      const zc = (z0 + z1) * 0.5;
      const safStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, len), saffronMat);
      safStripe.position.set(side * 1.84, 2.94, zc);
      body.add(safStripe);
      const grnStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, len), greenMat);
      grnStripe.position.set(side * 1.81, 2.76, zc);
      body.add(grnStripe);
    }

    const badge = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.62), liveryMat);
    badge.position.set(side * 1.48, 4.40, 1.4);
    badge.rotation.y = side * (Math.PI / 2);
    badge.rotation.z = side * 0.44;
    body.add(badge);
  }

  // Openable port boarding door L1 (local +X faces -X terminal when heading = Math.PI) — slim open perimeter frame!
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 1.24), navyMat);
  frameTop.position.set(1.68, 4.30, 5.4);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 1.24), navyMat);
  frameBot.position.set(1.74, 2.56, 5.4);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.78, 0.10), navyMat);
  frameL.position.set(1.74, 3.43, 4.82);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.78, 0.10), navyMat);
  frameR.position.set(1.74, 3.43, 5.98);
  body.add(frameTop, frameBot, frameL, frameR);
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.86, 3.42, 5.98);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.72, 1.08), whiteMat);
  doorLeaf.position.set(0.02, 0, -0.54);
  doorPivot.add(doorLeaf);
  const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.34), clearGlassMat);
  doorWin.position.set(0.03, 0.38, -0.54);
  doorPivot.add(doorWin);
  body.add(doorPivot);

  // Swept vertical stabilizer fin with Indian tricolor
  const finGroup = new THREE.Group();
  finGroup.position.set(0, 6.2, -9.8);
  const finBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.6, 4.4), greenMat);
  finBase.position.y = -1.1;
  finBase.rotation.x = -0.35;
  finGroup.add(finBase);
  const finMid = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, 3.4), whiteMat);
  finMid.position.set(0, 0.15, -0.55);
  finMid.rotation.x = -0.35;
  finGroup.add(finMid);
  const finTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.5, 2.4), saffronMat);
  finTop.position.set(0, 1.35, -1.08);
  finTop.rotation.x = -0.35;
  finGroup.add(finTop);
  body.add(finGroup);

  // Horizontal tail stabilizers
  for (const side of [-1, 1]) {
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 1.8), bellyMat);
    hStab.position.set(side * 2.5, 4.0, -10.8);
    hStab.rotation.y = side * 0.34;
    body.add(hStab);
  }

  // Swept main wings + upturned saffron winglets + twin turbofans
  const fans: THREE.Object3D[] = [];
  const navRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const navGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.38, 3.1), bellyMat);
    wing.position.set(side * 5.8, 2.35, -0.9);
    wing.rotation.y = side * 0.36;
    wing.rotation.z = side * 0.06;
    wing.castShadow = true;
    body.add(wing);

    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.45, 1.15), saffronMat);
    winglet.position.set(side * 10.35, 3.25, -2.65);
    winglet.rotation.z = -side * 0.24;
    winglet.rotation.x = -0.3;
    body.add(winglet);

    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      side === 1 ? navRedMat : navGreenMat, // +X is port (left) -> red
    );
    nav.position.set(side * 10.55, 3.7, -2.7);
    body.add(nav);

    // Turbofan engine pod
    const eng = new THREE.Group();
    eng.position.set(side * 4.4, 1.45, 1.05);
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.86, 3.1, 16, 1, true), whiteMat);
    nacelle.rotation.x = Math.PI / 2;
    eng.add(nacelle);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 16), metalMat);
    lip.position.z = 1.52;
    eng.add(lip);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.55, 2.6, 12), navyMat);
    core.rotation.x = Math.PI / 2;
    eng.add(core);
    const fan = new THREE.Group();
    fan.position.z = 1.25;
    for (let b = 0; b < 8; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 0.04), metalMat);
      blade.rotation.z = (b / 8) * Math.PI * 2;
      blade.position.set(Math.cos((b / 8) * Math.PI * 2) * 0.36, Math.sin((b / 8) * Math.PI * 2) * 0.36, 0);
      fan.add(blade);
    }
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 8), whiteMat);
    spinner.rotation.x = Math.PI / 2;
    fan.add(spinner);
    eng.add(fan);
    fans.push(fan);
    body.add(eng);
  }

  // Roof anti-collision strobe
  const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), strobeMat);
  strobe.position.set(0, 5.05, 1.2);
  body.add(strobe);

  // Retractable tricycle landing gear
  const gearGroup = new THREE.Group();
  const makeBogie = (gx: number, gz: number, radius: number, twin: boolean) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.75, 8), metalMat);
    strut.position.set(gx, 1.15, gz);
    gearGroup.add(strut);
    const offsets = twin ? [-0.26, 0.26] : [0];
    for (const ox of offsets) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.24, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx + ox, radius, gz);
      gearGroup.add(wheel);
    }
  };
  makeBogie(0, 7.6, 0.38, true);
  makeBogie(-2.2, -0.4, 0.48, true);
  makeBogie(2.2, -0.4, 0.48, true);
  body.add(gearGroup);

  return { group, body, fans, gearGroup, doorPivot, strobeMat, navRedMat, navGreenMat };
}

function createAirstairRig(): THREE.Group {
  // Built in world orientation docked to port side (-X) of plane:
  // Local x = 0 is top platform against door (y = 2.55); local x = -5.4 is ground foot (y = 0)
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.45 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });

  // Ground support chassis truck
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, 1.85), yellowMat);
  chassis.position.set(-2.9, 0.46, 0);
  g.add(chassis);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.65), steelMat);
  cab.position.set(-1.3, 1.12, 0);
  g.add(cab);
  for (const wx of [-4.4, -1.2]) {
    for (const wz of [-0.95, 0.95]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10), tireMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.32, wz);
      g.add(w);
    }
  }
  // Top boarding platform
  const plat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.6), stepMat);
  plat.position.set(-0.55, 2.55, 0);
  g.add(plat);

  // 10 ascending steps
  const numSteps = 10;
  for (let i = 0; i < numSteps; i++) {
    const t = i / (numSteps - 1);
    const sx = lerp(-5.4, -1.1, t);
    const sy = lerp(0.18, 2.45, t);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.45), stepMat);
    st.position.set(sx, sy, 0);
    g.add(st);
  }
  // Side diagonal stringers & safety rails
  for (const sz of [-0.78, 0.78]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.1, 0.08), yellowMat);
    rail.position.set(-3.2, 2.15, sz);
    rail.rotation.z = 0.48;
    g.add(rail);
    const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.72, 0.06), steelMat);
    sidePanel.position.set(-3.2, 1.65, sz);
    sidePanel.rotation.z = 0.48;
    g.add(sidePanel);
  }
  return g;
}

function animateWalker(rig: CharacterRig, walkPhase: number, moving: boolean): void {
  const amp = moving ? 0.56 : 0;
  const sw = Math.sin(walkPhase) * amp;
  rig.leftThigh.rotation.x = sw;
  rig.rightThigh.rotation.x = -sw;
  rig.leftShin.rotation.x = moving ? Math.max(0, -sw * 0.65) : 0;
  rig.rightShin.rotation.x = moving ? Math.max(0, sw * 0.65) : 0;
  rig.leftShoulder.rotation.x = -sw * 0.65;
  rig.rightShoulder.rotation.x = moving ? 0.35 + sw * 0.25 : 0; // trailing suitcase hand
}

export class AirportFlightSystem {
  private readonly scene: THREE.Scene;
  private readonly cb: AirportCallbacks;
  private readonly root = new THREE.Group();
  private readonly gateGroup = new THREE.Group();
  private readonly airliner: AirlinerRig;
  private readonly airstairs: THREE.Group;
  private readonly securityLampMat: THREE.MeshStandardMaterial;
  private readonly gateSignMat: THREE.MeshBasicMaterial;
  private readonly gateBeacon: THREE.Group;
  private readonly attendant: CharacterRig;
  private readonly marshaller: CharacterRig;
  private readonly passengers: PassengerAgent[] = [];
  private readonly cloudMesh: THREE.InstancedMesh;
  private readonly cloudOffsets: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number }> = [];
  private readonly ownedTextures: THREE.Texture[] = [];

  private anchor: AirportAnchor = MAIN_AIRPORT_ANCHOR;
  private currentStateId = 'delhi';
  private ticket: FlightTicket | null = null;
  private phase: AirportFlightPhase | null = null;
  private viewMode: PlaneViewMode = 'cabin';
  private inspectingParked = false;
  private phaseTimer = 0;
  private worldSwapped = false;
  private touchdownSmoked = false;
  private takeoffRoared = false;
  private securityFlashTimer = 0;
  private elapsed = 0;
  private fadeAlpha = 0;
  private playerBoarded = false;
  private lastAnnouncement = '';
  private activeGateSignTex: THREE.CanvasTexture | null = null;
  private readonly parkedColliders: ColliderBox[] = [
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'Air Bharat A320 Fuselage' },
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'A320 Port Engine' },
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'A320 Starboard Engine' },
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'Airstair Truck' },
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'Check-In Desk' },
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'Security Arch Post' },
    { minX: 0, maxX: 0, minZ: 0, maxZ: 0, label: 'Security Arch Post' },
  ];
  private readonly emptyColliders: ColliderBox[] = [];

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, callbacks: AirportCallbacks) {
    this.scene = scene;
    this.cb = callbacks;
    this.scene.add(this.root);

    // 1. Air Bharat A320 Jetliner
    this.airliner = createAirlinerRig(this.ownedTextures);
    this.root.add(this.airliner.group);

    // 2. Mobile Airstair Truck
    this.airstairs = createAirstairRig();
    this.root.add(this.airstairs);

    // 3. Gate Check-In Counter, Security Arch & Stanchions
    this.root.add(this.gateGroup);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 3.6), deskMat);
    desk.position.set(-15.5, 0.575, -9.8);
    this.gateGroup.add(desk);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 3.75), trimMat);
    deskTop.position.set(-15.5, 1.2, -9.8);
    this.gateGroup.add(deskTop);
    const deskBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.1, 3.8), deskMat);
    deskBack.position.set(-16.8, 1.55, -9.8);
    this.gateGroup.add(deskBack);

    this.activeGateSignTex = createSignTexture('AIR BHARAT · GATE 1', 'CHECK-IN & BOARDING', '#0f172a', '#f97316');
    this.gateSignMat = new THREE.MeshBasicMaterial({ map: this.activeGateSignTex });
    const signCase = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.06, 3.78),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 }),
    );
    signCase.position.set(-16.66, 2.55, -9.8);
    const signAccent = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    for (const sy of [3.08, 2.02]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 3.84), signAccent);
      bar.position.set(-16.65, sy, -9.8);
      this.gateGroup.add(bar);
    }
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), this.gateSignMat);
    signBoard.rotation.y = Math.PI / 2;
    signBoard.position.set(-16.55, 2.55, -9.8);
    this.gateGroup.add(signCase, signBoard);

    // Security Metal Detector Arch at (-12.2, 0, -6.8) relative to anchor
    const archMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });
    for (const az of [-0.72, 0.72]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.35, 0.18), archMat);
      post.position.set(-12.2, 1.175, -6.8 + az);
      this.gateGroup.add(post);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 1.72), archMat);
    header.position.set(-12.2, 2.48, -6.8);
    this.gateGroup.add(header);
    this.securityLampMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
    });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 1.35), this.securityLampMat);
    lamp.position.set(-12.2, 2.72, -6.8);
    this.gateGroup.add(lamp);

    // Stanchion posts guiding queue
    const stPostMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 });
    for (const [sx, sz] of [
      [-14.2, -11.4],
      [-14.2, -8.2],
      [-13.2, -8.6],
      [-10.2, -7.2],
      [-10.2, -4.4],
    ]) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 6), stPostMat);
      sp.position.set(sx, 0.475, sz);
      this.gateGroup.add(sp);
    }

    // Check-in agent NPC behind desk
    const agent = createNpcCharacter(0x1e3a8a, 0x0f172a, 0xd4a07a, false, textures);
    agent.group.position.set(-16.15, 0, -9.8);
    agent.group.rotation.y = Math.PI / 2;
    this.gateGroup.add(agent.group);

    // Waving Flight Attendant beside airstair foot
    this.attendant = createNpcCharacter(0x9f1239, 0x0f172a, 0xd9a882, true, textures);
    this.gateGroup.add(this.attendant.group);

    // Ground Marshaller in high-vis neon vest near nose
    this.marshaller = createNpcCharacter(0xa3e635, 0x1e293b, 0xc1835b, false, textures);
    const wandMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const wandL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.48, 6), wandMat);
    wandL.position.set(0, -0.34, 0.18);
    wandL.rotation.x = Math.PI / 2;
    this.marshaller.leftForearm.add(wandL);
    const wandR = wandL.clone();
    this.marshaller.rightForearm.add(wandR);
    this.gateGroup.add(this.marshaller.group);

    // Glowing waypoint ring at check-in desk when ticket is booked
    this.gateBeacon = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.35, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    ring.rotation.x = -Math.PI / 2;
    this.gateBeacon.add(ring);
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 1.1, 14, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    );
    col.position.y = 7;
    this.gateBeacon.add(col);
    this.gateBeacon.visible = false;
    this.root.add(this.gateBeacon);

    // 4. 8 Real-Time NPC Passengers with 3D Rolling Suitcases
    const paxDefs = [
      { shirt: 0x2563eb, pants: 0x1e293b, skin: 0xd4a07a, kurta: false, bag: 0xe11d48 },
      { shirt: 0xea580c, pants: 0x292524, skin: 0xc68a62, kurta: true, bag: 0x0284c7 },
      { shirt: 0x059669, pants: 0x0f172a, skin: 0xb6764f, kurta: false, bag: 0xfacc15 },
      { shirt: 0x7c3aed, pants: 0x334155, skin: 0xdfb08e, kurta: true, bag: 0x18181b },
      { shirt: 0xbe123c, pants: 0x1e293b, skin: 0xc1835b, kurta: false, bag: 0x16a34a },
      { shirt: 0x0d9488, pants: 0x1c1917, skin: 0xd4a07a, kurta: true, bag: 0xf97316 },
      { shirt: 0x475569, pants: 0x0f172a, skin: 0xc68a62, kurta: false, bag: 0x38bdf8 },
      { shirt: 0xca8a04, pants: 0x1e293b, skin: 0xb6764f, kurta: false, bag: 0xa855f7 },
    ];
    for (let i = 0; i < paxDefs.length; i++) {
      const d = paxDefs[i];
      const rig = createNpcCharacter(d.shirt, d.pants, d.skin, d.kurta, textures);
      const suitcase = createSuitcase(d.bag);
      this.root.add(rig.group, suitcase);
      this.passengers.push({
        rig,
        suitcase,
        orderIndex: i,
        scanned: false,
        boarded: false,
        deboarded: false,
      });
    }

    // 5. High-Altitude Fluffy 3D Cloud Bank for cruising_clouds
    const cloudGeo = new THREE.DodecahedronGeometry(1, 1);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.92,
    });
    const cloudCount = 56;
    this.cloudMesh = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
    this.cloudMesh.frustumCulled = false;
    this.cloudMesh.visible = false;
    for (let i = 0; i < cloudCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spreadX = side * (16 + ((i * 29) % 130));
      const spreadY = i % 5 === 0 ? -24 - (i % 14) : -16 + ((i * 19) % 34);
      const spreadZ = -240 + ((i * 47) % 420);
      this.cloudOffsets.push({
        x: spreadX,
        y: spreadY,
        z: spreadZ,
        sx: 10 + (i % 6) * 5,
        sy: 4.5 + (i % 4) * 2.5,
        sz: 12 + (i % 5) * 6,
      });
    }
    this.root.add(this.cloudMesh);

    this.setAnchor(MAIN_AIRPORT_ANCHOR, 'delhi');
  }

  public setAnchor(anchor: AirportAnchor, currentStateId: string): void {
    this.anchor = anchor;
    this.currentStateId = currentStateId;
    this.gateGroup.position.set(anchor.planeX, 0, anchor.planeZ);
    this.gateBeacon.position.set(anchor.checkInX, 0.08, anchor.checkInZ);
    this.attendant.group.position.set(-8.6, 0, -4.1);
    this.attendant.group.rotation.y = -Math.PI * 0.65;
    this.marshaller.group.position.set(0.6, 0, -15.5);
    this.marshaller.group.rotation.y = 0;

    if (!this.isCinematicActive()) {
      this.airliner.group.position.set(anchor.planeX, 0, anchor.planeZ);
      this.airliner.group.rotation.set(0, anchor.heading, 0);
      this.airliner.body.position.y = 0;
      this.airliner.gearGroup.position.y = 0;
      this.airliner.doorPivot.rotation.y = -1.65;
      this.airstairs.position.set(anchor.planeX - 2.05, 0, anchor.planeZ - 5.4);
      this.positionIdlePassengers();
    }
    this.refreshGateSign(currentStateId, this.ticket?.toStateId ?? null);
  }

  private refreshGateSign(fromId: string, toId: string | null): void {
    const from = getStateTravelMeta(fromId);
    const top = toId ? `AIR BHARAT · ${from.iata} → ${getStateTravelMeta(toId).iata}` : `AIR BHARAT · ${from.iata} GATE 1`;
    const sub = toId ? `${this.ticket?.flightNumber ?? 'AB-204'} · BOARDING OPEN` : 'BOOK ANY STATE ON MAP';
    const nextTex = createSignTexture(top, sub, '#0f172a', '#f97316');
    this.gateSignMat.map = nextTex;
    this.gateSignMat.needsUpdate = true;
    this.activeGateSignTex?.dispose();
    this.activeGateSignTex = nextTex;
  }

  private positionIdlePassengers(): void {
    // 4 ambient passengers waiting calmly near the gate so airport feels alive
    const slots: Array<[number, number, number]> = [
      [-14.2, -6.5, 1.2],
      [-13.4, -10.8, 0.6],
      [-11.0, -3.5, 1.9],
      [-15.2, -5.2, 0.9],
    ];
    for (let i = 0; i < this.passengers.length; i++) {
      const p = this.passengers[i];
      if (i < slots.length) {
        const [ox, oz, ry] = slots[i];
        p.rig.group.visible = true;
        p.suitcase.visible = true;
        p.rig.group.position.set(this.anchor.planeX + ox, 0, this.anchor.planeZ + oz);
        p.rig.group.rotation.y = ry;
        animateWalker(p.rig, 0, false);
        p.suitcase.position.set(this.anchor.planeX + ox - 0.35, 0, this.anchor.planeZ + oz - 0.3);
        p.suitcase.rotation.y = ry;
      } else {
        p.rig.group.visible = false;
        p.suitcase.visible = false;
      }
    }
  }

  public isActive(): boolean {
    return this.inspectingParked || this.phase !== null;
  }

  public isCinematicActive(): boolean {
    return this.inspectingParked || (this.phase !== null && this.phase !== 'going_to_airport');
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
    if (this.phase === 'taxi_takeoff' || this.phase === 'cruising_clouds' || this.phase === 'landing') return true;
    return this.phase === 'boarding_tarmac' && this.playerBoarded;
  }

  public isNearParkedPlane(playerX: number, playerZ: number): boolean {
    if (this.phase !== null || this.inspectingParked) return false;
    const px = this.anchor.planeX;
    const pz = this.anchor.planeZ;
    const dFoot = Math.hypot(playerX - (px - 7.45), playerZ - (pz - 5.4));
    const dMid = Math.hypot(playerX - (px - 3.6), playerZ - (pz - 5.4));
    return dFoot < 6.0 || dMid < 5.6;
  }

  public enterParkedPlane(): boolean {
    if (this.phase !== null || this.inspectingParked) return false;
    this.inspectingParked = true;
    this.viewMode = 'cabin';
    this.airliner.doorPivot.rotation.y = -1.65;
    this.cb.onChime();
    return true;
  }

  public exitParkedPlane(): { x: number; z: number; heading: number } {
    this.inspectingParked = false;
    this.airliner.doorPivot.rotation.y = -1.65;
    return {
      x: this.anchor.planeX - 8.4,
      z: this.anchor.planeZ - 5.4,
      heading: -Math.PI / 2,
    };
  }

  public cycleViewMode(): PlaneViewMode {
    const order: PlaneViewMode[] = ['cabin', 'cockpit', 'outside'];
    const idx = order.indexOf(this.viewMode);
    this.viewMode = order[(idx + 1) % order.length];
    return this.viewMode;
  }

  public getViewMode(): PlaneViewMode {
    return this.viewMode;
  }

  public getPhase(): AirportFlightPhase | null {
    return this.phase;
  }

  public getParkedColliders(): ColliderBox[] {
    if (this.isCinematicActive()) return this.emptyColliders;
    const px = this.anchor.planeX;
    const pz = this.anchor.planeZ;
    // Heading = Math.PI -> nose at -Z (pz - 11.4), tail at +Z (pz + 13.6)
    const c = this.parkedColliders;
    c[0].minX = px - 2.05; c[0].maxX = px + 2.05; c[0].minZ = pz - 11.2; c[0].maxZ = pz + 13.2;
    c[1].minX = px - 5.45; c[1].maxX = px - 3.35; c[1].minZ = pz - 2.55; c[1].maxZ = pz + 0.55;
    c[2].minX = px + 3.35; c[2].maxX = px + 5.45; c[2].minZ = pz - 2.55; c[2].maxZ = pz + 0.55;
    c[3].minX = px - 7.35; c[3].maxX = px - 2.0;  c[3].minZ = pz - 6.35; c[3].maxZ = pz - 4.45;
    c[4].minX = px - 17.05; c[4].maxX = px - 14.9; c[4].minZ = pz - 11.65; c[4].maxZ = pz - 7.95;
    c[5].minX = px - 12.42; c[5].maxX = px - 11.98; c[5].minZ = pz - 7.68; c[5].maxZ = pz - 7.36;
    c[6].minX = px - 12.42; c[6].maxX = px - 11.98; c[6].minZ = pz - 6.24; c[6].maxZ = pz - 5.92;
    return c;
  }

  public bookFlight(fromStateId: string, toStateId: string, startAtGate = false): void {
    const destMeta = getStateTravelMeta(toStateId);
    const num = 100 + ((toStateId.charCodeAt(0) * 37 + destMeta.iata.charCodeAt(2) * 19) % 880);
    this.ticket = {
      flightNumber: `AB-${num}`,
      fromStateId,
      toStateId,
      gate: 'G1',
      seat: '14A',
    };
    this.worldSwapped = false;
    this.touchdownSmoked = false;
    this.takeoffRoared = false;
    this.playerBoarded = false;
    this.inspectingParked = false;
    this.viewMode = 'cabin';
    this.fadeAlpha = 0;
    this.refreshGateSign(fromStateId, toStateId);
    this.cb.onChime();

    if (startAtGate) {
      this.enterCheckInQueue();
    } else {
      this.phase = 'going_to_airport';
      this.phaseTimer = 0;
      this.gateBeacon.visible = true;
      this.lastAnnouncement = `Flight ${this.ticket.flightNumber} to ${destMeta.cityLabel} (${destMeta.iata}) booked! Reach Gate 1.`;
      this.cb.onAnnouncement(
        'AIR BHARAT',
        `TICKET BOOKED · ${this.ticket.flightNumber}`,
        `Proceed to Airport Gate 1 for ${destMeta.cityLabel} (${destMeta.iata})`,
      );
    }
  }

  public getGateCheckInPos(): { x: number; z: number } {
    return { x: this.anchor.checkInX, z: this.anchor.checkInZ };
  }

  public beginBoardingIfReady(): boolean {
    if (this.phase === 'going_to_airport' && this.ticket) {
      this.enterCheckInQueue();
      return true;
    }
    return false;
  }

  private enterCheckInQueue(): void {
    if (!this.ticket) return;
    this.phase = 'checkin_queue';
    this.phaseTimer = 0;
    this.gateBeacon.visible = false;
    this.playerBoarded = false;
    for (const p of this.passengers) {
      p.scanned = false;
      p.boarded = false;
      p.deboarded = false;
      p.rig.group.visible = true;
      p.suitcase.visible = true;
    }
    const dest = getStateTravelMeta(this.ticket.toStateId);
    this.lastAnnouncement = `Security check open for ${this.ticket.flightNumber} to ${dest.cityLabel}.`;
    this.cb.onChime();
  }

  public skipToLanding(): void {
    if (!this.ticket || !this.isCinematicActive()) return;
    if (this.phase === 'deboarding' || this.phase === 'landing') return;
    if (!this.worldSwapped) {
      this.worldSwapped = true;
      this.cb.onSwapWorld(this.ticket.toStateId);
    }
    this.cloudMesh.visible = false;
    this.phase = 'landing';
    this.phaseTimer = 0;
    this.touchdownSmoked = false;
    this.fadeAlpha = 0.6;
  }

  public cancelTicket(): void {
    if (this.phase !== 'going_to_airport') return;
    const fromId = this.ticket?.fromStateId ?? 'delhi';
    this.ticket = null;
    this.phase = null;
    this.gateBeacon.visible = false;
    this.refreshGateSign(fromId, null);
  }

  private sampleBoardingPath(s: number, out: THREE.Vector3): void {
    // Normalized path s in [0..1] from queue entry -> check-in -> security arch -> stair foot -> stair top -> cabin door
    const px = this.anchor.planeX;
    const pz = this.anchor.planeZ;
    const c = clamp(s, 0, 1);
    if (c < 0.25) {
      const t = c / 0.25;
      out.set(lerp(px - 15.8, px - 14.3, t), 0, lerp(pz - 14.2, pz - 9.2, t));
    } else if (c < 0.5) {
      const t = (c - 0.25) / 0.25;
      out.set(lerp(px - 14.3, px - 12.2, t), 0, lerp(pz - 9.2, pz - 6.8, t)); // security arch at s = 0.5
    } else if (c < 0.72) {
      const t = (c - 0.5) / 0.22;
      out.set(lerp(px - 12.2, px - 7.45, t), 0, lerp(pz - 6.8, pz - 5.4, t)); // tarmac walk to stair foot
    } else if (c < 0.94) {
      const t = (c - 0.72) / 0.22;
      out.set(lerp(px - 7.45, px - 2.6, t), lerp(0, 2.58, t), pz - 5.4); // climbing 10 airstairs!
    } else {
      const t = (c - 0.94) / 0.06;
      out.set(lerp(px - 2.6, px - 1.5, t), 2.62, pz - 5.4); // stepping inside cabin door
    }
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    playerRig: CharacterRig | null,
    playerPosOut?: THREE.Vector3,
  ): void {
    this.elapsed += dt;

    // Blink aircraft strobes
    const blink = Math.floor(this.elapsed * 2.4) % 4 === 0;
    this.airliner.strobeMat.color.setHex(blink ? 0xffffff : 0x334155);

    // Idle spin on turbines
    const fanSpeed =
      this.phase === 'taxi_takeoff' || this.phase === 'cruising_clouds' || this.phase === 'landing' ? 32 : 2.6;
    for (const f of this.airliner.fans) {
      f.rotation.z += dt * fanSpeed;
    }

    // Security lamp cooldown back to cyan
    if (this.securityFlashTimer > 0) {
      this.securityFlashTimer -= dt;
      this.securityLampMat.color.setHex(0x22c55e);
      this.securityLampMat.emissive.setHex(0x22c55e);
    } else {
      this.securityLampMat.color.setHex(0x38bdf8);
      this.securityLampMat.emissive.setHex(0x38bdf8);
    }

    // Marshaller waves glowing wands gently
    const mWave = Math.sin(this.elapsed * 3.8) * 0.45;
    this.marshaller.leftShoulder.rotation.z = 2.4 + mWave;
    this.marshaller.rightShoulder.rotation.z = -2.4 - mWave;

    // Flight attendant waves during boarding
    if (this.phase === 'boarding_tarmac' || this.phase === 'deboarding') {
      this.attendant.rightShoulder.rotation.z = -2.5 + Math.sin(this.elapsed * 6) * 0.35;
    } else {
      this.attendant.rightShoulder.rotation.z = -0.15;
    }

    if (this.inspectingParked) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.0);
      this.airliner.doorPivot.rotation.y = -1.65;
      if (playerRig) playerRig.group.visible = false;
      return;
    }

    if (!this.phase || !this.ticket) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.0);
      return;
    }

    if (this.phase === 'going_to_airport') {
      this.gateBeacon.rotation.y += dt * 1.4;
      const dist = Math.hypot(playerX - this.anchor.checkInX, playerZ - this.anchor.checkInZ);
      if (dist < 4.8) {
        this.enterCheckInQueue();
      }
      return;
    }

    this.phaseTimer += dt;

    if (this.phase === 'checkin_queue' || this.phase === 'boarding_tarmac') {
      // Total boarding timeline = 4.4s (checkin) + 6.8s (tarmac & stairs) = 11.2s
      const totalElapsed = this.phase === 'checkin_queue' ? this.phaseTimer : 4.4 + this.phaseTimer;
      const globalProgress = totalElapsed / 10.6;
      const totalPeople = this.passengers.length + 1; // 8 NPCs + 1 player (player is slot #6 so NPCs are ahead AND behind!)
      const playerSlot = 5;

      const placePerson = (slot: number, rig: CharacterRig, suitcase?: THREE.Group, isNpc?: PassengerAgent) => {
        // Spread slots along the path with 0.085 gap
        const s = globalProgress * 1.62 - slot * 0.088 + 0.12;
        if (s >= 1.0) {
          rig.group.visible = false;
          if (suitcase) suitcase.visible = false;
          if (isNpc) isNpc.boarded = true;
          else this.playerBoarded = true;
          return;
        }
        rig.group.visible = true;
        if (suitcase) suitcase.visible = true;
        const clampedS = clamp(s, 0, 0.999);
        this.sampleBoardingPath(clampedS, _pOut);
        rig.group.position.copy(_pOut);
        if (!isNpc && playerPosOut) playerPosOut.copy(_pOut);
        // Face forward along path
        const nextS = clamp(clampedS + 0.015, 0, 1);
        const nx0 = _pOut.x;
        const nz0 = _pOut.z;
        this.sampleBoardingPath(nextS, _pOut);
        const heading = Math.atan2(_pOut.x - nx0, _pOut.z - nz0);
        rig.group.rotation.y = heading;
        const moving = s > 0;
        animateWalker(rig, this.elapsed * 7.2 + slot * 0.9, moving);
        if (!isNpc) this.cb.onPlayerWalk?.(moving, dt);
        if (suitcase) {
          suitcase.position.set(
            nx0 - Math.sin(heading) * 0.52 + Math.cos(heading) * 0.28,
            rig.group.position.y,
            nz0 - Math.cos(heading) * 0.52 - Math.sin(heading) * 0.28,
          );
          suitcase.rotation.y = heading;
        }
        if (isNpc && !isNpc.scanned && clampedS >= 0.495) {
          isNpc.scanned = true;
          this.securityFlashTimer = 0.28;
          this.cb.onSecurityBeep();
        }
      };

      let npcIdx = 0;
      for (let slot = 0; slot < totalPeople; slot++) {
        if (slot === playerSlot) {
          if (playerRig) placePerson(slot, playerRig);
        } else {
          const pax = this.passengers[npcIdx++];
          placePerson(slot, pax.rig, pax.suitcase, pax);
        }
      }

      this.airliner.doorPivot.rotation.y = -1.65;
      this.airstairs.position.set(this.anchor.planeX - 2.05, 0, this.anchor.planeZ - 5.4);

      if (this.phase === 'checkin_queue' && this.phaseTimer >= 4.4) {
        this.phase = 'boarding_tarmac';
        this.phaseTimer = 0;
        const dest = getStateTravelMeta(this.ticket.toStateId);
        this.lastAnnouncement = `Final call! Passengers boarding Air Bharat ${this.ticket.flightNumber} to ${dest.cityLabel}.`;
        this.cb.onChime();
      } else if (this.phase === 'boarding_tarmac' && this.phaseTimer >= 6.8) {
        for (const p of this.passengers) {
          p.rig.group.visible = false;
          p.suitcase.visible = false;
          p.boarded = true;
        }
        if (playerRig) playerRig.group.visible = false;
        this.playerBoarded = true;
        this.phase = 'taxi_takeoff';
        this.phaseTimer = 0;
        this.takeoffRoared = false;
        this.lastAnnouncement = 'Doors armed and cross-checked. Clearing for takeoff!';
      }
      return;
    }

    if (this.phase === 'taxi_takeoff') {
      const dur = 7.0;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      // 0..0.22: door closes & airstairs pull back
      const retractT = easeInOut(t / 0.22);
      this.airliner.doorPivot.rotation.y = lerp(-1.65, 0, retractT);
      this.airstairs.position.set(this.anchor.planeX - 2.05 - retractT * 6.2, 0, this.anchor.planeZ - 5.4);

      if (t >= 0.18 && !this.takeoffRoared) {
        this.takeoffRoared = true;
        this.cb.onJetRoar(4.8);
      }

      // 0.22..1.0: accelerate along -Z runway, lift off at t = 0.62, climb & retract gear
      const rollT = clamp((t - 0.22) / 0.78, 0, 1);
      const dist = easeIn(rollT) * 195;
      const liftT = clamp((rollT - 0.45) / 0.55, 0, 1);
      const alt = easeIn(liftT) * 58;
      const pitch = Math.sin(clamp(liftT * 1.15, 0, 1) * Math.PI * 0.5) * -0.26; // nose up when facing -Z
      this.airliner.group.position.set(this.anchor.planeX, alt, this.anchor.planeZ - dist);
      this.airliner.group.rotation.set(pitch, Math.PI, 0);
      this.airliner.gearGroup.position.y = easeIn(liftT) * 1.8;

      if (t > 0.88) {
        this.fadeAlpha = clamp((t - 0.88) / 0.12, 0, 0.72);
      }

      if (this.phaseTimer >= dur) {
        this.phase = 'cruising_clouds';
        this.phaseTimer = 0;
        this.cloudMesh.visible = true;
        const dest = getStateTravelMeta(this.ticket.toStateId);
        this.lastAnnouncement = `Cruising at 34,000 ft · Approaching ${dest.cityLabel} (${dest.tempC}°C ${dest.weatherLabel})`;
      }
      return;
    }

    if (this.phase === 'cruising_clouds') {
      const dur = 7.5;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      // Place plane high in the sky streaming through clouds
      const bank = Math.sin(t * Math.PI * 2) * 0.06;
      const bob = Math.sin(t * Math.PI * 3) * 0.65;
      this.airliner.group.position.set(0, 148 + bob, 0);
      this.airliner.group.rotation.set(-0.02, Math.PI, bank);
      this.airliner.gearGroup.position.y = 1.9;
      this.airliner.doorPivot.rotation.y = 0;

      // Scroll clouds rapidly past the jetliner toward +Z (since plane flies toward -Z)
      const speedZ = 78;
      for (let i = 0; i < this.cloudOffsets.length; i++) {
        const co = this.cloudOffsets[i];
        let cz = co.z + this.phaseTimer * speedZ;
        if (cz > 180) cz -= 420;
        _dummy.position.set(co.x, 148 + co.y, cz);
        _dummy.scale.set(co.sx, co.sy, co.sz);
        _dummy.rotation.set(0, i * 0.7, 0);
        _dummy.updateMatrix();
        this.cloudMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.cloudMesh.instanceMatrix.needsUpdate = true;

      // Soft white cloud-wisp veil around the mid-cruise swap point t = 0.5
      if (t < 0.14) {
        this.fadeAlpha = lerp(0.72, 0, t / 0.14);
      } else if (t > 0.38 && t < 0.62) {
        this.fadeAlpha = Math.sin(((t - 0.38) / 0.24) * Math.PI) * 0.88;
      } else if (t > 0.88) {
        this.fadeAlpha = ((t - 0.88) / 0.12) * 0.72;
      } else {
        this.fadeAlpha = 0;
      }

      if (!this.worldSwapped && t >= 0.5) {
        this.worldSwapped = true;
        this.cb.onSwapWorld(this.ticket.toStateId);
        const dest = getStateTravelMeta(this.ticket.toStateId);
        const info = getStateInfo(this.ticket.toStateId);
        this.cb.onChime();
        this.cb.onAnnouncement(
          'CAPTAIN',
          `DESCENDING INTO ${dest.cityLabel.toUpperCase()} (${dest.iata})`,
          `${info.landmark} · ${dest.tempC}°C ${dest.weatherLabel}`,
        );
      }

      if (this.phaseTimer >= dur) {
        this.cloudMesh.visible = false;
        this.phase = 'landing';
        this.phaseTimer = 0;
        this.touchdownSmoked = false;
        this.lastAnnouncement = `Cabin crew, prepare for landing at ${getStateTravelMeta(this.ticket.toStateId).airportName}.`;
      }
      return;
    }

    if (this.phase === 'landing') {
      const dur = 5.0;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      this.fadeAlpha = t < 0.16 ? lerp(0.72, 0, t / 0.16) : 0;

      // Descend from south (+Z = anchor.planeZ + 185) straight onto anchor.planeZ facing -Z
      const zPos = lerp(this.anchor.planeZ + 185, this.anchor.planeZ, easeOut(t));
      const descT = clamp(t / 0.56, 0, 1);
      const alt = (1 - easeOut(descT)) * 46;
      const pitch = descT < 0.85 ? 0.08 : lerp(0.08, 0, (descT - 0.85) / 0.15); // nose flare on touchdown
      this.airliner.group.position.set(this.anchor.planeX, alt, zPos);
      this.airliner.group.rotation.set(pitch, Math.PI, 0);
      this.airliner.gearGroup.position.y = 0;
      this.airliner.doorPivot.rotation.y = 0;
      // Keep airstairs parked back until stop
      this.airstairs.position.set(this.anchor.planeX - 8.25, 0, this.anchor.planeZ - 5.4);

      if (!this.touchdownSmoked && descT >= 0.96) {
        this.touchdownSmoked = true;
        this.cb.onJetRoar(2.0);
        for (let k = -1; k <= 1; k++) {
          this.cb.onSmokePuff(this.anchor.planeX + k * 2.1, 0.35, zPos + 0.5);
        }
      }

      if (this.phaseTimer >= dur) {
        this.phase = 'deboarding';
        this.phaseTimer = 0;
        this.lastAnnouncement = `Welcome to ${getStateTravelMeta(this.ticket.toStateId).cityLabel}! Please deboard via front stairs.`;
        this.cb.onChime();
      }
      return;
    }

    if (this.phase === 'deboarding') {
      const dur = 3.8;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      // 0..0.22: dock airstairs & swing open door
      const dockT = easeInOut(t / 0.22);
      this.airstairs.position.set(this.anchor.planeX - 8.25 + dockT * 6.2, 0, this.anchor.planeZ - 5.4);
      this.airliner.doorPivot.rotation.y = lerp(0, -1.65, dockT);

      // 0.2..1.0: 4 NPCs walk down first, then player steps down onto tarmac!
      const walkT = clamp((t - 0.2) / 0.8, 0, 1);
      for (let i = 0; i < 4; i++) {
        const p = this.passengers[i];
        const u = clamp(walkT * 1.45 - i * 0.16, 0, 1);
        if (u <= 0.01) {
          p.rig.group.visible = false;
          p.suitcase.visible = false;
          continue;
        }
        p.rig.group.visible = true;
        p.suitcase.visible = true;
        const s = lerp(0.99, 0.56 - i * 0.03, u);
        this.sampleBoardingPath(s, _pOut);
        p.rig.group.position.copy(_pOut);
        p.rig.group.position.z += i * 0.65 * u;
        p.rig.group.rotation.y = -Math.PI / 2;
        animateWalker(p.rig, this.elapsed * 7 + i, u < 0.98);
        p.suitcase.position.set(p.rig.group.position.x + 0.45, p.rig.group.position.y, p.rig.group.position.z + 0.28);
        p.suitcase.rotation.y = -Math.PI / 2;
      }

      if (playerRig) {
        const pu = clamp(walkT * 1.25 - 0.34, 0, 1);
        if (pu > 0.01) {
          playerRig.group.visible = true;
          const s = lerp(0.99, 0.72, clamp(pu / 0.7, 0, 1));
          this.sampleBoardingPath(s, _pOut);
          if (pu > 0.7) {
            const tail = (pu - 0.7) / 0.3;
            _pOut.x = lerp(_pOut.x, this.anchor.arrivalSpawnX, tail);
            _pOut.z = lerp(_pOut.z, this.anchor.arrivalSpawnZ, tail);
            _pOut.y = 0;
          }
          playerRig.group.position.copy(_pOut);
          playerRig.group.rotation.y = pu > 0.7 ? this.anchor.arrivalHeading : -Math.PI / 2;
          animateWalker(playerRig, this.elapsed * 7.2, pu < 0.99);
          this.cb.onPlayerWalk?.(pu < 0.99, dt);
          if (playerPosOut) playerPosOut.copy(_pOut);
        }
      }

      if (this.phaseTimer >= dur) {
        const destId = this.ticket.toStateId;
        this.ticket = null;
        this.phase = null;
        this.fadeAlpha = 0;
        this.refreshGateSign(destId, null);
        this.positionIdlePassengers();
        if (playerRig) playerRig.group.visible = true;
        this.cb.onArriveComplete(destId, this.anchor.arrivalSpawnX, this.anchor.arrivalSpawnZ, this.anchor.arrivalHeading);
      }
    }
  }

  public applyCamera(camera: THREE.PerspectiveCamera, dt: number, lookYaw = 0, lookPitch = 0): boolean {
    if (!this.isCinematicActive()) return false;
    const px = this.anchor.planeX;
    const pz = this.anchor.planeZ;
    const lerpAlpha = 1 - Math.exp(-dt * 4.5);

    const interiorAllowed = this.canUseInteriorView();
    if (interiorAllowed && (this.viewMode === 'cabin' || this.viewMode === 'cockpit')) {
      this.airliner.group.updateMatrixWorld();
      const yaw =
        this.viewMode === 'cabin'
          ? Math.PI * 0.30 + clamp(lookYaw, -2.9, 2.9)
          : clamp(lookYaw, -2.5, 2.5);
      const pitch = clamp(lookPitch, -0.55, 0.55);
      const ex = this.viewMode === 'cabin' ? 1.18 : -0.42;
      const ey = this.viewMode === 'cabin' ? 3.58 : 3.68;
      const ez = this.viewMode === 'cabin' ? 0.85 : 7.52;
      const cosP = Math.cos(pitch);
      _camGoal.set(ex, ey, ez);
      this.airliner.group.localToWorld(_camGoal);
      _lookGoal.set(ex + Math.sin(yaw) * cosP * 14, ey + Math.sin(pitch) * 14, ez + Math.cos(yaw) * cosP * 14);
      this.airliner.group.localToWorld(_lookGoal);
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
      const sway = Math.sin(this.elapsed * 0.35) * 2.2;
      _camGoal.set(px - 10.5, 4.8, pz - 1.5 + sway);
      _lookGoal.set(px, 3.3, pz - 2.0);
    } else if (this.phase === 'checkin_queue') {
      _camGoal.set(px - 9.8, 3.4, pz - 15.8);
      _lookGoal.set(px - 13.2, 1.5, pz - 7.8);
    } else if (this.phase === 'boarding_tarmac') {
      const sway = Math.sin(this.phaseTimer * 0.45) * 1.8;
      _camGoal.set(px - 11.8, 4.4, pz + 7.2 + sway);
      _lookGoal.set(px - 3.6, 2.5, pz - 4.8);
    } else if (this.phase === 'taxi_takeoff') {
      const ap = this.airliner.group.position;
      _camGoal.set(ap.x - 16, ap.y + 7.5, ap.z + 20);
      _lookGoal.set(ap.x, ap.y + 3.2, ap.z - 8);
    } else if (this.phase === 'cruising_clouds') {
      const ap = this.airliner.group.position;
      const sway = Math.sin(this.phaseTimer * 0.55) * 3.5;
      _camGoal.set(ap.x - 15.5 + sway, ap.y + 5.2, ap.z + 17.5);
      _lookGoal.set(ap.x, ap.y + 2.8, ap.z - 6);
    } else if (this.phase === 'landing') {
      const ap = this.airliner.group.position;
      _camGoal.set(ap.x - 18, Math.max(4.5, ap.y + 6.5), ap.z - 22);
      _lookGoal.set(ap.x, ap.y + 2.5, ap.z);
    } else {
      // deboarding: show player stepping down into the destination world clear of canopy
      _camGoal.set(px - 11.6, 4.0, pz + 8.6);
      _lookGoal.set(px - 4.0, 2.2, pz - 2.5);
    }

    if (camera.position.distanceToSquared(_camGoal) > 2500) {
      camera.position.copy(_camGoal);
    } else {
      camera.position.lerp(_camGoal, lerpAlpha);
    }
    camera.lookAt(_lookGoal);
    return true;
  }

  public getHudState(playerX: number, playerZ: number): AirportFlightHudState | null {
    if (this.inspectingParked) {
      const meta = getStateTravelMeta(this.currentStateId);
      const info = getStateInfo(this.currentStateId);
      return {
        flightNumber: 'AB-320',
        fromStateId: this.currentStateId,
        fromCode: meta.iata,
        fromCity: meta.cityLabel,
        toStateId: this.currentStateId,
        toCode: 'GATE 1',
        toCity: 'Parked Cabin Tour',
        toLandmark: info.landmark,
        toBiomeLabel: BIOME_LABELS[meta.biome],
        gate: 'G1',
        seat: this.viewMode === 'cockpit' ? 'CPT' : '14A',
        phase: 'boarding_tarmac',
        statusText:
          this.viewMode === 'cockpit'
            ? 'Inside A320 Cockpit (Parked)'
            : this.viewMode === 'outside'
              ? 'Air Bharat A320 (Exterior)'
              : 'Inside A320 Cabin · Seat 14A',
        announcement: 'Drag screen to look inside the cabin or out the windows. Tap View to switch!',
        distanceToAirportM: 0,
        boardedCount: 1,
        totalPassengers: 1,
        progressPct: 100,
        canSkip: false,
        canCabToAirport: false,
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
    const dist = Math.round(Math.hypot(playerX - this.anchor.checkInX, playerZ - this.anchor.checkInZ));
    const boardedNpcCount = this.passengers.reduce((acc, p) => acc + (p.boarded ? 1 : 0), 0);
    const boardedCount = boardedNpcCount + (this.playerBoarded ? 1 : 0);
    const totalPassengers = this.passengers.length + 1;
    const canToggleView = this.canUseInteriorView();

    const phaseMeta: Record<AirportFlightPhase, { label: string; pct: number }> = {
      going_to_airport: { label: 'Head to Airport Gate 1', pct: 8 },
      checkin_queue: { label: 'Security & Check-In Queue', pct: 24 },
      boarding_tarmac: { label: 'Boarding Air Bharat A320', pct: 44 },
      taxi_takeoff: { label: 'Runway Takeoff', pct: 62 },
      cruising_clouds: { label: 'Cruising Above Clouds', pct: 78 },
      landing: { label: `Landing at ${toMeta.iata}`, pct: 90 },
      deboarding: { label: `Arriving in ${toMeta.cityLabel}`, pct: 98 },
    };

    return {
      flightNumber: this.ticket.flightNumber,
      fromStateId: this.ticket.fromStateId,
      fromCode: fromMeta.iata,
      fromCity: fromMeta.cityLabel,
      toStateId: this.ticket.toStateId,
      toCode: toMeta.iata,
      toCity: toMeta.cityLabel,
      toLandmark: toInfo.landmark,
      toBiomeLabel: BIOME_LABELS[toMeta.biome],
      gate: this.ticket.gate,
      seat: this.ticket.seat,
      phase: this.phase,
      statusText: phaseMeta[this.phase].label,
      announcement: this.lastAnnouncement,
      distanceToAirportM: dist,
      boardedCount,
      totalPassengers,
      progressPct: phaseMeta[this.phase].pct,
      canSkip: this.phase === 'cruising_clouds',
      canCabToAirport: this.phase === 'going_to_airport',
      canCancel: this.phase === 'going_to_airport',
      fadeAlpha: this.fadeAlpha,
      viewMode: this.viewMode,
      isInsideView: canToggleView && this.viewMode !== 'outside',
      isInspectingParked: false,
      canToggleView,
    };
  }

  public dispose(): void {
    this.scene.remove(this.root);
    this.activeGateSignTex?.dispose();
    for (const t of this.ownedTextures) t.dispose();
  }
}
