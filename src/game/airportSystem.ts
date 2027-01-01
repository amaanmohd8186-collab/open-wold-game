import * as THREE from 'three';
import { getSoftCumulusCloudTexture } from './cloudTexture';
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
import {
  AirportFlightHudState,
  AirportFlightPhase,
  PlaneControlAction,
  PlaneViewMode,
} from './types';
import type { ColliderBox } from './world';

interface AirlinerRig {
  group: THREE.Group;
  body: THREE.Group;
  fans: THREE.Object3D[];
  wingPivots: Array<{ side: number; pivot: THREE.Group }>;
  flapPivots: THREE.Group[];
  spoilerPivots: THREE.Group[];
  noseGearPivot: THREE.Group;
  mainGearPivots: Array<{ side: number; pivot: THREE.Group }>;
  gearDoorPivots: Array<{ side: number; pivot: THREE.Group }>;
  gearWheels: THREE.Object3D[];
  doorPivot: THREE.Group;
  yokePivots: THREE.Group[];
  throttlePivot: THREE.Group;
  paxHeads: THREE.Object3D[];
  strobeMat: THREE.MeshBasicMaterial;
  wingStrobeMat: THREE.MeshBasicMaterial;
  beaconMat: THREE.MeshBasicMaterial;
  navRedMat: THREE.MeshBasicMaterial;
  navGreenMat: THREE.MeshBasicMaterial;
  cabinLedMat: THREE.MeshBasicMaterial;
  seatbeltMat: THREE.MeshBasicMaterial;
  landingLightCones: THREE.Mesh[];
  reversePlumes: THREE.Mesh[];
  contrailStreaks: THREE.Mesh[];
  avionicsCanvas: HTMLCanvasElement;
  avionicsCtx: CanvasRenderingContext2D | null;
  avionicsTex: THREE.CanvasTexture;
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
  onSeatbeltChime?: (fasten: boolean) => void;
  onGearClunk?: () => void;
  onTouchdown?: () => void;
  onVoiceAnnouncement?: (text: string, priority?: 'normal' | 'high') => void;
}

const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _pOut = new THREE.Vector3();
const _shakeVec = new THREE.Vector3();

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

function drawAvionicsCanvas(
  ctx: CanvasRenderingContext2D | null,
  speedKts: number,
  altFt: number,
  gearDown: boolean,
  flapsDeg: number,
  spoilersUp: boolean,
  pitchRad: number,
  destCode: string,
): void {
  if (!ctx) return;
  const w = 256;
  const h = 128;
  ctx.fillStyle = '#03101f';
  ctx.fillRect(0, 0, w, h);

  // Left half: Artificial Horizon (PFD)
  ctx.save();
  ctx.beginPath();
  ctx.rect(8, 8, 114, 92);
  ctx.clip();
  const midY = 54 + clamp(pitchRad * 110, -28, 28);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(8, 8, 114, Math.max(0, midY - 8));
  ctx.fillStyle = '#713f12';
  ctx.fillRect(8, midY, 114, Math.max(0, 100 - midY));
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, midY);
  ctx.lineTo(122, midY);
  ctx.stroke();
  // Aircraft yellow chevron
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 54);
  ctx.lineTo(60, 54);
  ctx.lineTo(65, 60);
  ctx.lineTo(70, 54);
  ctx.lineTo(84, 54);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 114, 92);

  // Speed & Altitude tapes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(10, 42, 34, 24);
  ctx.fillRect(86, 42, 34, 24);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(speedKts)}`, 27, 59);
  ctx.fillStyle = '#4ade80';
  const altStr = altFt >= 10000 ? `FL${Math.round(altFt / 100)}` : `${Math.round(altFt)}`;
  ctx.fillText(altStr, 103, 59);

  // Right half: Navigation Display + EICAS
  ctx.strokeStyle = '#1e3a5f';
  ctx.strokeRect(132, 8, 116, 92);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(190, 62, 30, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#4ade80';
  ctx.beginPath();
  ctx.moveTo(190, 84);
  ctx.lineTo(190, 30);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`HDG 360 · ${destCode}`, 190, 24);

  // Bottom status bar
  ctx.fillStyle = '#0b192c';
  ctx.fillRect(8, 104, 240, 18);
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = gearDown ? '#4ade80' : '#f59e0b';
  ctx.fillText(gearDown ? 'GEAR DN' : 'GEAR UP', 14, 117);
  ctx.fillStyle = flapsDeg > 0 ? '#38bdf8' : '#94a3b8';
  ctx.fillText(`FLP ${flapsDeg}`, 84, 117);
  ctx.fillStyle = spoilersUp ? '#fb923c' : '#64748b';
  ctx.fillText(spoilersUp ? 'SPD BRK' : 'BRK ARM', 144, 117);
  ctx.fillStyle = '#a7f3d0';
  ctx.fillText('A/T', 216, 117);
}

function createPushbackTug(): THREE.Group {
  const g = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.4 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 3.6), yellowMat);
  chassis.position.set(0, 0.58, 0);
  chassis.castShadow = true;
  g.add(chassis);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.34, 0.45), darkMat);
  bumper.position.set(0, 0.48, 1.85);
  g.add(bumper);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.78, 1.45), glassMat);
  cab.position.set(0, 1.24, -0.35);
  g.add(cab);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.52), yellowMat);
  roof.position.set(0, 1.66, -0.35);
  g.add(roof);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.18, 8), beaconMat);
  beacon.position.set(0, 1.8, -0.35);
  g.add(beacon);
  // Towbar extending toward +Z (plane nose gear)
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), yellowMat);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0, 0.36, 3.45);
  g.add(bar);
  const wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10);
  wGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.95, 0.95]) {
    for (const wz of [-1.15, 1.15]) {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, 0.38, wz);
      g.add(w);
    }
  }
  return g;
}

function createServiceTruck(): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.25 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.3 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 3.8, 12), whiteMat);
  tank.rotation.x = Math.PI / 2;
  tank.position.set(0, 1.48, -0.95);
  tank.castShadow = true;
  g.add(tank);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.28, 3.4), blueMat);
  stripe.position.set(0, 1.48, -0.95);
  g.add(stripe);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 1.65), orangeMat);
  cab.position.set(0, 1.25, 1.78);
  g.add(cab);
  const flat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.32, 5.4), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
  flat.position.set(0, 0.62, -0.2);
  g.add(flat);
  const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.26, 8);
  wGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.95, 0.95]) {
    for (const wz of [-1.85, 0.1, 1.85]) {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, 0.4, wz);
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
  const avionicsCanvas = document.createElement('canvas');
  avionicsCanvas.width = 256;
  avionicsCanvas.height = 128;
  const avionicsCtx = avionicsCanvas.getContext('2d');
  drawAvionicsCanvas(avionicsCtx, 0, 0, true, 0, false, 0, 'DEL');
  const avionicsTex = new THREE.CanvasTexture(avionicsCanvas);
  avionicsTex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(avionicsTex);
  const avMat = new THREE.MeshBasicMaterial({ map: avionicsTex });
  const avHousingMat = navyMat;
  for (const ax of [-0.55, 0.55]) {
    const scr = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.34, 0.045),
      [avHousingMat, avHousingMat, avHousingMat, avHousingMat, avMat, avHousingMat],
    );
    scr.position.set(ax, 3.16, 8.26);
    scr.rotation.y = Math.PI;
    scr.rotation.x = 0.22;
    body.add(scr);
  }
  // Dual animated pilot yokes
  const yokePivots: THREE.Group[] = [];
  for (const yx of [-0.46, 0.46]) {
    const yPivot = new THREE.Group();
    yPivot.position.set(yx, 2.62, 7.98);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.56, 8), navyMat);
    col.position.y = 0.28;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.055), navyMat);
    bar.position.y = 0.56;
    const gripL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.2, 0.055), navyMat);
    gripL.position.set(-0.17, 0.64, 0);
    const gripR = gripL.clone();
    gripR.position.x = 0.17;
    yPivot.add(col, bar, gripL, gripR);
    body.add(yPivot);
    yokePivots.push(yPivot);
  }
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.85), navyMat);
  pedestal.position.set(0, 2.86, 8.25);
  body.add(pedestal);
  const throttlePivot = new THREE.Group();
  throttlePivot.position.set(0, 3.06, 8.22);
  for (const tx of [-0.075, 0.075]) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.035), metalMat);
    stalk.position.set(tx, 0.11, 0);
    throttlePivot.add(stalk);
  }
  const throttleGrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.075), whiteMat);
  throttleGrip.position.set(0, 0.22, 0);
  throttlePivot.add(throttleGrip);
  body.add(throttlePivot);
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
  const exitMat = new THREE.MeshBasicMaterial({ map: exitTex });
  const exitBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.28, 0.055),
    [binMat, binMat, binMat, binMat, exitMat, binMat],
  );
  exitBoard.position.set(0, 4.28, -7.48);
  body.add(exitBoard);
  for (const side of [-1, 1]) {
    const archPost = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.14), binMat);
    archPost.position.set(side * 1.18, 3.65, 6.72);
    body.add(archPost);
  }
  const seatbeltMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const frontBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.24, 0.055),
    [binMat, binMat, binMat, binMat, exitMat, binMat],
  );
  frontBoard.position.set(0, 4.45, 6.64);
  frontBoard.rotation.y = Math.PI;
  body.add(frontBoard);
  const beltSignF = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.04), seatbeltMat);
  beltSignF.position.set(0, 4.24, 6.64);
  const beltSignR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.04), seatbeltMat);
  beltSignR.position.set(0, 4.06, -7.48);
  body.add(beltSignF, beltSignR);

  // 10 rows of 2+2 royal-blue passenger seats with saffron headrests & slim 3D seatback screens
  const seatPairCushGeo = new THREE.BoxGeometry(1.02, 0.14, 0.48);
  const seatPairBackGeo = new THREE.BoxGeometry(1.02, 0.68, 0.11);
  const seatHeadGeo = new THREE.BoxGeometry(0.36, 0.19, 0.13);
  const ifeGeo = new THREE.BoxGeometry(0.25, 0.16, 0.028);
  const ifeMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
  const ifeBoxMats = [navyMat, navyMat, navyMat, navyMat, ifeMat, navyMat];
  const paxShirtColors = [0xe11d48, 0x059669, 0xf59e0b, 0x7c3aed, 0x0284c7];
  const paxTorsoGeo = new THREE.BoxGeometry(0.36, 0.44, 0.22);
  const paxHeadGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a07a, roughness: 0.72 });
  const paxHeads: THREE.Object3D[] = [];
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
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
        const ife = new THREE.Mesh(ifeGeo, ifeBoxMats);
        ife.position.set(sx + ox, 3.30, rz - 0.27);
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
        const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
        hair.position.y = 0.02;
        pHead.add(hair);
        body.add(torso, pHead);
        paxHeads.push(pHead);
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

    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.62, 0.045),
      [navyMat, navyMat, navyMat, navyMat, liveryMat, navyMat],
    );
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

  // Swept main wings (inside wingPivots for real aerodynamic flex) + flaps + spoilers + sharklets + twin turbofans
  const fans: THREE.Object3D[] = [];
  const wingPivots: Array<{ side: number; pivot: THREE.Group }> = [];
  const flapPivots: THREE.Group[] = [];
  const spoilerPivots: THREE.Group[] = [];
  const landingLightCones: THREE.Mesh[] = [];
  const reversePlumes: THREE.Mesh[] = [];
  const contrailStreaks: THREE.Mesh[] = [];

  const navRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const navGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const wingStrobeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const flapMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.36, metalness: 0.55 });
  const spoilerMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.6 });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef9c3,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const reverseMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const contrailMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const hubStripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

  for (const side of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 1.45, 2.28, -0.35);
    body.add(wingPivot);
    wingPivots.push({ side, pivot: wingPivot });

    const wingFrame = new THREE.Group();
    wingFrame.rotation.y = side * 0.36;
    wingFrame.rotation.z = side * 0.06;
    wingPivot.add(wingFrame);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.36, 3.0), bellyMat);
    wing.position.set(side * 4.6, 0, 0);
    wing.castShadow = true;
    wingFrame.add(wing);

    // Leading-edge bright aluminum slat strip
    const slat = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 0.24), whiteMat);
    slat.position.set(side * 4.6, -0.02, 1.56);
    wingFrame.add(slat);

    // Articulated trailing-edge Fowler flaps (2 panels per wing)
    for (const fx of [2.35, 5.75]) {
      const fPivot = new THREE.Group();
      fPivot.position.set(side * fx, -0.06, -1.46);
      const fSlab = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 0.78), flapMat);
      fSlab.position.set(0, 0, -0.36);
      fPivot.add(fSlab);
      wingFrame.add(fPivot);
      flapPivots.push(fPivot);
    }

    // Flap track fairing canoes under wing
    for (const cx of [1.8, 3.9, 6.1]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 1.65, 6), whiteMat);
      canoe.rotation.x = Math.PI / 2;
      canoe.position.set(side * cx, -0.26, -1.1);
      wingFrame.add(canoe);
    }

    // Upper-wing speedbrake / spoiler panels (3 per wing)
    for (const sx of [2.3, 4.4, 6.5]) {
      const sPivot = new THREE.Group();
      sPivot.position.set(side * sx, 0.19, -0.38);
      const sPanel = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.055, 0.76), spoilerMat);
      sPanel.position.set(0, 0, -0.38);
      sPivot.add(sPanel);
      wingFrame.add(sPivot);
      spoilerPivots.push(sPivot);
    }

    // Upturned saffron sharklet winglet
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.52, 1.18), saffronMat);
    winglet.position.set(side * 9.38, 0.78, -0.22);
    winglet.rotation.z = -side * 0.24;
    winglet.rotation.x = -0.28;
    wingFrame.add(winglet);

    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      side === 1 ? navRedMat : navGreenMat, // +X is port (left) -> red
    );
    nav.position.set(side * 9.56, 1.38, -0.28);
    wingFrame.add(nav);

    const wStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), wingStrobeMat);
    wStrobe.position.set(side * 9.5, 0.12, -1.25);
    wingFrame.add(wStrobe);

    // Wing-root forward landing light beam cone
    const lCone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 14.5, 12, 1, true), beamMat);
    lCone.rotation.x = -Math.PI / 2;
    lCone.position.set(side * 1.1, -0.1, 8.2);
    wingPivot.add(lCone);
    landingLightCones.push(lCone);

    // Turbofan engine pod + pylon
    const eng = new THREE.Group();
    eng.position.set(side * 2.95, -0.83, 1.40);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 2.2), bellyMat);
    pylon.position.set(0, 0.85, -0.55);
    eng.add(pylon);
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
    for (let b = 0; b < 10; b++) {
      const ang = (b / 10) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.82, 0.04), metalMat);
      blade.rotation.z = ang;
      blade.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0);
      fan.add(blade);
    }
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 8), navyMat);
    spinner.rotation.x = Math.PI / 2;
    fan.add(spinner);
    const spinMark = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.28), whiteMat);
    spinMark.position.set(0.08, 0.06, 0.14);
    fan.add(spinMark);
    eng.add(fan);
    fans.push(fan);

    // Reverse-thrust translucent plume sleeve (visible on landing rollout)
    const rPlume = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.82, 2.4, 12, 1, true), reverseMat);
    rPlume.rotation.x = Math.PI / 2;
    rPlume.position.set(0, 0, -0.35);
    rPlume.visible = false;
    eng.add(rPlume);
    reversePlumes.push(rPlume);

    // High-altitude 3D volumetric engine condensation contrail cones
    const engTrail = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.92, 42, 8), contrailMat);
    engTrail.rotation.x = Math.PI / 2;
    engTrail.position.set(0, 0, -23.2);
    engTrail.visible = false;
    eng.add(engTrail);
    contrailStreaks.push(engTrail);

    wingPivot.add(eng);
  }

  // Dual red anti-collision beacons (dorsal + belly) & tail white strobe
  const dorsalBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), beaconMat);
  dorsalBeacon.position.set(0, 5.05, 1.2);
  const bellyBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), beaconMat);
  bellyBeacon.position.set(0, 1.32, 0.4);
  const tailStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), strobeMat);
  tailStrobe.position.set(0, 3.68, -13.85);
  body.add(dorsalBeacon, bellyBeacon, tailStrobe);

  // Articulated retractable tricycle landing gear with hinged bay doors & rotating marked wheels
  const gearWheels: THREE.Object3D[] = [];
  const gearDoorPivots: Array<{ side: number; pivot: THREE.Group }> = [];
  const makeMarkedWheel = (radius: number, width: number): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 12), tireMat);
    tire.rotation.z = Math.PI / 2;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, width + 0.02, 8), metalMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, radius * 1.15, 0.06), hubStripeMat);
    wg.add(stripe);
    gearWheels.push(wg);
    return wg;
  };

  // Nose gear (pivots forward into radome bay)
  const noseGearPivot = new THREE.Group();
  noseGearPivot.position.set(0, 2.04, 7.6);
  const nStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.66, 8), metalMat);
  nStrut.position.y = -0.83;
  noseGearPivot.add(nStrut);
  for (const ox of [-0.24, 0.24]) {
    const nw = makeMarkedWheel(0.38, 0.22);
    nw.position.set(ox, -1.66, 0);
    noseGearPivot.add(nw);
  }
  // Taxi/nose gear landing light
  const nCone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 11.5, 10, 1, true), beamMat);
  nCone.rotation.x = -Math.PI / 2;
  nCone.position.set(0, -1.1, 5.9);
  noseGearPivot.add(nCone);
  landingLightCones.push(nCone);
  body.add(noseGearPivot);

  for (const side of [-1, 1]) {
    const nd = new THREE.Group();
    nd.position.set(side * 0.44, 1.56, 8.25);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 1.95), bellyMat);
    leaf.position.set(-side * 0.21, 0, 0);
    nd.add(leaf);
    body.add(nd);
    gearDoorPivots.push({ side, pivot: nd });
  }

  // Main landing gear (fold inward into belly fairing)
  const mainGearPivots: Array<{ side: number; pivot: THREE.Group }> = [];
  for (const side of [-1, 1]) {
    const mPivot = new THREE.Group();
    mPivot.position.set(side * 2.35, 2.04, -0.4);
    const mStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.56, 8), metalMat);
    mStrut.position.y = -0.78;
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.45, 6), metalMat);
    brace.position.set(-side * 0.42, -0.52, 0);
    brace.rotation.z = side * 0.62;
    mPivot.add(mStrut, brace);
    for (const ox of [-0.28, 0.28]) {
      const mw = makeMarkedWheel(0.48, 0.24);
      mw.position.set(ox, -1.56, 0);
      mPivot.add(mw);
    }
    body.add(mPivot);
    mainGearPivots.push({ side, pivot: mPivot });

    const md = new THREE.Group();
    md.position.set(side * 2.55, 1.48, -0.4);
    const mLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 1.55), bellyMat);
    mLeaf.position.set(-side * 0.72, 0, 0);
    md.add(mLeaf);
    body.add(md);
    gearDoorPivots.push({ side, pivot: md });
  }

  return {
    group,
    body,
    fans,
    wingPivots,
    flapPivots,
    spoilerPivots,
    noseGearPivot,
    mainGearPivots,
    gearDoorPivots,
    gearWheels,
    doorPivot,
    yokePivots,
    throttlePivot,
    paxHeads,
    strobeMat,
    wingStrobeMat,
    beaconMat,
    navRedMat,
    navGreenMat,
    cabinLedMat,
    seatbeltMat,
    landingLightCones,
    reversePlumes,
    contrailStreaks,
    avionicsCanvas,
    avionicsCtx,
    avionicsTex,
  };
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
  private readonly pushbackTug: THREE.Group;
  private readonly serviceTruck: THREE.Group;
  private readonly radarDish: THREE.Group;
  private readonly approachMats: THREE.MeshBasicMaterial[] = [];
  private readonly papiMats: THREE.MeshBasicMaterial[] = [];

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

  // Live animation & interactive control state
  private gearDown = true;
  private gearAnim = 1;
  private gearDoorAnim = 0;
  private gearManualOverride = false;
  private flapsDeg: 0 | 15 | 30 = 0;
  private flapsAnim = 0;
  private flapsManualOverride = false;
  private spoilersUp = false;
  private spoilersAnim = 0;
  private seatbeltOn = true;
  private lightsOn = true;
  private doorOpen = true;
  private doorAnim = 1;
  private throttleLevel: 0 | 1 | 2 = 1;
  private speedKts = 0;
  private altitudeFt = 0;
  private prevPlaneZ = 0;
  private avionicsTimer = 0;
  private shakeImpulse = 0;
  private cloudScroll = 0;
  private paIndex = 0;
  private rolloutSmokeTimer = 0;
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
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.9, 0.05),
      [deskMat, deskMat, deskMat, deskMat, this.gateSignMat, deskMat],
    );
    signBoard.rotation.y = Math.PI / 2;
    signBoard.position.set(-16.57, 2.55, -9.8);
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

    // Glowing 3D torus waypoint ring at check-in desk when ticket is booked
    this.gateBeacon = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.02, 0.16, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 }),
    );
    ring.rotation.x = Math.PI / 2;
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

    // 5. High-Altitude Volumetric 3D Fluffy Cumulus Cloud Bank for cruising_clouds
    const cloudGeo = new THREE.IcosahedronGeometry(0.92, 1);
    const cloudPos = cloudGeo.attributes.position as THREE.BufferAttribute;
    for (let vi = 0; vi < cloudPos.count; vi++) {
      const vx = cloudPos.getX(vi);
      const vy = cloudPos.getY(vi);
      const vz = cloudPos.getZ(vi);
      const billow = 0.88 + Math.sin(vx * 3.1 + vz * 2.4) * 0.18 + Math.cos(vy * 3.5) * 0.12;
      cloudPos.setXYZ(vi, vx * billow, vy * (vy > 0 ? 0.62 : 0.34) * billow, vz * billow);
    }
    cloudGeo.computeVertexNormals();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.34,
      roughness: 0.94,
      metalness: 0.0,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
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

    // 6. Animated Airport Ground Life: Pushback Tug, Fuel/Service Truck, Spinning ATC Radar & Runway Lights
    this.pushbackTug = createPushbackTug();
    this.pushbackTug.position.set(0, 0, -12.8);
    this.gateGroup.add(this.pushbackTug);

    this.serviceTruck = createServiceTruck();
    this.serviceTruck.position.set(16, 0, -4);
    this.gateGroup.add(this.serviceTruck);

    const towerGroup = new THREE.Group();
    towerGroup.position.set(-22, 0, -24);
    const tWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const tOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
    for (let s = 0; s < 4; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1 - s * 0.14, 1.24 - s * 0.14, 2.8, 10),
        s % 2 === 0 ? tWhite : tOrange,
      );
      seg.position.y = 1.4 + s * 2.8;
      towerGroup.add(seg);
    }
    const rDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.9, 0.45, 10), deskMat);
    rDeck.position.y = 11.4;
    towerGroup.add(rDeck);
    this.radarDish = new THREE.Group();
    this.radarDish.position.y = 12.6;
    const dish = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.24), tWhite);
    dish.rotation.x = -0.18;
    const feed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.1), trimMat);
    feed.position.z = 0.6;
    const obsTip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    obsTip.position.y = 0.95;
    this.radarDish.add(dish, feed, obsTip);
    towerGroup.add(this.radarDish);
    this.gateGroup.add(towerGroup);

    // Runway edge lights flanking the strip (instanced for speed)
    const edgeCoords: Array<[number, number]> = [];
    for (let rz = 160; rz >= -190; rz -= 22) {
      if (rz > -22 && rz < 12) continue; // keep boarding apron open
      edgeCoords.push([-13.5, rz], [13.5, rz]);
    }
    const edgeGeo = new THREE.SphereGeometry(0.22, 6, 6);
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const edgeLights = new THREE.InstancedMesh(edgeGeo, edgeMat, edgeCoords.length);
    for (let i = 0; i < edgeCoords.length; i++) {
      _dummy.position.set(edgeCoords[i][0], 0.34, edgeCoords[i][1]);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      edgeLights.setMatrixAt(i, _dummy.matrix);
    }
    edgeLights.instanceMatrix.needsUpdate = true;
    this.gateGroup.add(edgeLights);

    // Sequenced flashing approach "rabbit" light bars leading to touchdown (+Z -> -Z)
    for (let i = 0; i < 7; i++) {
      const m = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      this.approachMats.push(m);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.42), m);
      bar.position.set(0, 0.26, 36 + i * 22);
      this.gateGroup.add(bar);
    }

    // 4-lamp 3D PAPI glide-slope indicator beside touchdown zone with convex lenses & sun hoods
    const papiLensGeo = new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const papiHoodGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.28, 10, 1, true, -Math.PI * 0.5, Math.PI);
    for (let i = 0; i < 4; i++) {
      const pm = new THREE.MeshBasicMaterial({ color: i < 2 ? 0xffffff : 0xef4444 });
      this.papiMats.push(pm);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.45), deskMat);
      box.position.set(-14.6 - i * 1.15, 0.38, 22);
      const lens = new THREE.Mesh(papiLensGeo, pm);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 0, 0.22);
      const hood = new THREE.Mesh(papiHoodGeo, deskMat);
      hood.rotation.x = Math.PI / 2;
      hood.position.set(0, 0.04, 0.34);
      box.add(lens, hood);
      this.gateGroup.add(box);
    }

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
      this.prevPlaneZ = anchor.planeZ;
      this.gearDown = true;
      this.gearAnim = 1;
      this.gearDoorAnim = 0;
      this.gearManualOverride = false;
      this.flapsDeg = 0;
      this.flapsAnim = 0;
      this.flapsManualOverride = false;
      this.spoilersUp = false;
      this.spoilersAnim = 0;
      this.doorOpen = true;
      this.doorAnim = 1;
      this.airliner.doorPivot.rotation.y = -1.65;
      this.applyGearPose();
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
    this.doorOpen = true;
    this.doorAnim = 1;
    this.airliner.doorPivot.rotation.y = -1.65;
    this.cb.onChime();
    return true;
  }

  public exitParkedPlane(): { x: number; z: number; heading: number } {
    this.inspectingParked = false;
    this.doorOpen = true;
    this.doorAnim = 1;
    this.airliner.doorPivot.rotation.y = -1.65;
    return {
      x: this.anchor.planeX - 8.4,
      z: this.anchor.planeZ - 5.4,
      heading: -Math.PI / 2,
    };
  }

  public cycleViewMode(): PlaneViewMode {
    const order: PlaneViewMode[] = ['cabin', 'wing', 'cockpit', 'outside'];
    const idx = order.indexOf(this.viewMode);
    this.viewMode = order[(idx + 1) % order.length];
    return this.viewMode;
  }

  public triggerControl(action: PlaneControlAction): string | null {
    if (!this.isCinematicActive()) return null;
    if (action === 'gear') {
      const airborne = this.phase === 'cruising_clouds' || (this.phase === 'taxi_takeoff' && this.altitudeFt > 120);
      if (!airborne && !this.inspectingParked) {
        return 'Gear locked down on ground';
      }
      if (this.inspectingParked) {
        this.cb.onGearClunk?.();
        return 'Landing gear safety pins in';
      }
      this.gearDown = !this.gearDown;
      this.gearManualOverride = true;
      this.cb.onGearClunk?.();
      this.shakeImpulse = Math.max(this.shakeImpulse, 0.22);
      return this.gearDown ? 'Landing Gear: Extending' : 'Landing Gear: Retracting';
    }
    if (action === 'flaps') {
      const next: 0 | 15 | 30 = this.flapsDeg === 0 ? 15 : this.flapsDeg === 15 ? 30 : 0;
      this.flapsDeg = next;
      this.flapsManualOverride = true;
      this.cb.onGearClunk?.();
      return `Wing Flaps: ${next}°`;
    }
    if (action === 'lights') {
      this.lightsOn = !this.lightsOn;
      return this.lightsOn ? 'Landing Lights: ON' : 'Landing Lights: OFF';
    }
    if (action === 'seatbelt') {
      this.seatbeltOn = !this.seatbeltOn;
      this.cb.onSeatbeltChime?.(this.seatbeltOn);
      if (this.seatbeltOn) {
        this.lastAnnouncement = 'Captain switched ON the Fasten Seatbelt sign.';
        this.cb.onVoiceAnnouncement?.('Ladies and gentlemen, please fasten your seatbelts.', 'normal');
      } else {
        this.lastAnnouncement = 'Fasten Seatbelt sign OFF. You may move around the cabin.';
      }
      return this.seatbeltOn ? 'Seatbelt Sign: ON' : 'Seatbelt Sign: OFF';
    }
    if (action === 'door') {
      if (!this.inspectingParked) return 'Cabin door locked in flight';
      this.doorOpen = !this.doorOpen;
      this.cb.onGearClunk?.();
      return this.doorOpen ? 'Cabin Door L1: Open' : 'Cabin Door L1: Closed';
    }
    if (action === 'throttle') {
      this.throttleLevel = ((this.throttleLevel + 1) % 3) as 0 | 1 | 2;
      const labels = ['Eco Thrust (0.7x)', 'Normal Thrust (1.0x)', 'Max TO/GA (1.45x)'];
      if (this.throttleLevel === 2) {
        this.cb.onJetRoar(1.8);
        this.shakeImpulse = Math.max(this.shakeImpulse, 0.25);
      }
      return labels[this.throttleLevel];
    }
    if (action === 'announce') {
      const dest = this.ticket ? getStateTravelMeta(this.ticket.toStateId) : getStateTravelMeta(this.currentStateId);
      const lines = this.inspectingParked
        ? [
            `Namaste! Welcome aboard Air Bharat A320 at ${dest.cityLabel} Gate 1. Enjoy exploring the cabin and cockpit.`,
            'Ladies and gentlemen, this is your Captain speaking. All flight systems and radar are green.',
          ]
        : [
            `Namaste! Captain speaking from the flight deck. Cruising smoothly towards ${dest.cityLabel} at ${Math.round(this.speedKts)} knots.`,
            `Cabin crew, please prepare refreshment service. Weather in ${dest.cityLabel} is ${dest.tempC} degrees and ${dest.weatherLabel}.`,
            `Kripya apni seat belt bandhe rakhein. Hum jald hi ${dest.cityLabel} pahunchne wale hain.`,
          ];
      const line = lines[this.paIndex % lines.length];
      this.paIndex += 1;
      this.lastAnnouncement = line;
      this.cb.onChime();
      this.cb.onVoiceAnnouncement?.(line, 'high');
      return 'Captain PA Announcement';
    }
    return null;
  }

  private applyGearPose(): void {
    const retractT = 1 - this.gearAnim;
    this.airliner.noseGearPivot.rotation.x = -retractT * 1.52;
    this.airliner.noseGearPivot.visible = retractT < 0.96;
    for (const mg of this.airliner.mainGearPivots) {
      mg.pivot.rotation.z = -mg.side * retractT * 1.48;
      mg.pivot.visible = retractT < 0.96;
    }
    for (const gd of this.airliner.gearDoorPivots) {
      gd.pivot.rotation.z = gd.side * this.gearDoorAnim * 1.45;
    }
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
    this.gearDown = true;
    this.gearAnim = 1;
    this.gearDoorAnim = 0;
    this.gearManualOverride = false;
    this.flapsDeg = 0;
    this.flapsManualOverride = false;
    this.spoilersUp = false;
    this.seatbeltOn = true;
    this.lightsOn = true;
    this.doorOpen = true;
    this.throttleLevel = 1;
    this.prevPlaneZ = this.anchor.planeZ;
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
    this.gearDown = true;
    this.gearAnim = 1;
    this.gearManualOverride = false;
    this.flapsDeg = 30;
    this.flapsManualOverride = false;
    this.spoilersUp = false;
    this.prevPlaneZ = this.anchor.planeZ + 185;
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

  private updateArticulatedRig(dt: number, throttleMult: number): void {
    // 1. Lights: wingtip double-strobe, tail strobe, dual red beacons, seatbelt, cabin mood dim, landing beams
    const strobeCycle = this.elapsed % 1.25;
    const doubleFlash = strobeCycle < 0.08 || (strobeCycle > 0.18 && strobeCycle < 0.26);
    this.airliner.wingStrobeMat.color.setHex(doubleFlash ? 0xffffff : 0x334155);
    this.airliner.strobeMat.color.setHex(doubleFlash ? 0xffffff : 0x334155);
    const beaconFlash = Math.sin(this.elapsed * 5.2) > 0.65;
    this.airliner.beaconMat.color.setHex(beaconFlash ? 0xff2222 : 0x450a0a);
    this.airliner.seatbeltMat.color.setHex(this.seatbeltOn ? 0xf59e0b : 0x1e293b);
    const dimCabin = this.phase === 'taxi_takeoff' || this.phase === 'landing';
    this.airliner.cabinLedMat.color.setHex(dimCabin ? 0xfde68a : 0xfef9c3);
    const showBeams = this.lightsOn && this.altitudeFt < 12000;
    for (const c of this.airliner.landingLightCones) {
      c.visible = showBeams;
    }

    // 2. Smooth landing gear retraction + bay doors opening while transitioning
    const targetGear = this.gearDown ? 1 : 0;
    const gearMoving = Math.abs(this.gearAnim - targetGear) > 0.015;
    if (gearMoving) {
      this.gearDoorAnim = Math.min(1, this.gearDoorAnim + dt * 4.2);
      if (this.gearDoorAnim > 0.65) {
        const dir = targetGear > this.gearAnim ? 1 : -1;
        this.gearAnim = clamp(this.gearAnim + dir * dt * 0.72, 0, 1);
      }
    } else {
      this.gearAnim = targetGear;
      this.gearDoorAnim = Math.max(0, this.gearDoorAnim - dt * 3.0);
    }
    this.applyGearPose();

    // 3. Flaps & spoilers articulation
    const targetFlapRad = (this.flapsDeg / 30) * 0.56;
    this.flapsAnim = lerp(this.flapsAnim, targetFlapRad, 1 - Math.exp(-dt * 4.0));
    for (const fp of this.airliner.flapPivots) {
      fp.rotation.x = -this.flapsAnim;
      fp.position.z = -1.46 - this.flapsAnim * 0.42;
    }
    const targetSpoilerRad = this.spoilersUp ? 0.78 : 0;
    this.spoilersAnim = lerp(this.spoilersAnim, targetSpoilerRad, 1 - Math.exp(-dt * 9.5));
    for (const sp of this.airliner.spoilerPivots) {
      sp.rotation.x = this.spoilersAnim;
    }

    // 4. Aerodynamic wing flex (lift + subtle turbulence)
    const airborneFactor = clamp(this.altitudeFt / 2500, 0, 1);
    const turb = Math.sin(this.elapsed * 4.8) * 0.009 + Math.sin(this.elapsed * 11.3) * 0.004;
    const flexRad = airborneFactor * (0.048 + turb) + (this.spoilersUp ? -0.012 : 0) + this.shakeImpulse * 0.025;
    for (const wp of this.airliner.wingPivots) {
      wp.pivot.rotation.z = wp.side * flexRad;
    }

    // 5. Cockpit yokes, throttle lever, & seated passenger head sway
    const pPitch = this.airliner.group.rotation.x;
    const pBank = this.airliner.group.rotation.z;
    for (const yp of this.airliner.yokePivots) {
      yp.rotation.x = clamp(pPitch * 0.9, -0.32, 0.32);
      yp.rotation.z = clamp(pBank * 2.2, -0.42, 0.42);
    }
    const thrustNorm =
      this.phase === 'taxi_takeoff'
        ? 0.92
        : this.phase === 'cruising_clouds'
          ? 0.62 * throttleMult
          : this.phase === 'landing'
            ? this.touchdownSmoked
              ? -0.25
              : 0.32
            : 0.04;
    this.airliner.throttlePivot.rotation.x = lerp(-0.18, 0.62, clamp(thrustNorm, -0.2, 1.15));
    for (let i = 0; i < this.airliner.paxHeads.length; i++) {
      this.airliner.paxHeads[i].rotation.y = Math.sin(this.elapsed * 0.95 + i * 1.7) * 0.28;
      this.airliner.paxHeads[i].rotation.z = Math.sin(this.elapsed * 0.6 + i * 2.3) * 0.07;
    }

    // 6. Reverse-thrust plumes & high-altitude contrails
    const showRev = this.phase === 'landing' && this.touchdownSmoked && this.speedKts > 22;
    for (const rp of this.airliner.reversePlumes) {
      rp.visible = showRev;
      if (showRev) {
        const s = 0.88 + Math.sin(this.elapsed * 38) * 0.14;
        rp.scale.set(s, 1, s);
      }
    }
    const showContrail = this.phase === 'cruising_clouds';
    for (const ct of this.airliner.contrailStreaks) {
      ct.visible = showContrail;
    }

    // 7. Smooth cabin door L1 (when not driven directly by takeoff/deboarding)
    if (this.inspectingParked) {
      this.doorAnim = lerp(this.doorAnim, this.doorOpen ? 1 : 0, 1 - Math.exp(-dt * 4.5));
      this.airliner.doorPivot.rotation.y = -1.65 * this.doorAnim;
    }

    // 8. Refresh live cockpit avionics CanvasTexture (~5 Hz)
    this.avionicsTimer += dt;
    if (this.avionicsTimer >= 0.2 && this.isCinematicActive()) {
      this.avionicsTimer = 0;
      const destCode = this.ticket
        ? getStateTravelMeta(this.ticket.toStateId).iata
        : getStateTravelMeta(this.currentStateId).iata;
      drawAvionicsCanvas(
        this.airliner.avionicsCtx,
        this.speedKts,
        this.altitudeFt,
        this.gearDown,
        this.flapsDeg,
        this.spoilersUp,
        -this.airliner.group.rotation.x,
        destCode,
      );
      this.airliner.avionicsTex.needsUpdate = true;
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
    this.shakeImpulse = Math.max(0, this.shakeImpulse - dt * 2.2);
    const throttleMult = this.throttleLevel === 0 ? 0.7 : this.throttleLevel === 2 ? 1.45 : 1.0;

    // Spin ATC radar dish, patrol ground service truck, ripple runway approach rabbit lights & PAPI
    this.radarDish.rotation.y += dt * 1.45;
    const truckAngle = this.elapsed * 0.16;
    const tx = 19 + Math.cos(truckAngle) * 4.5;
    const tz = -12 + Math.sin(truckAngle) * 28;
    const tdx = -Math.sin(truckAngle) * 4.5 * 0.16;
    const tdz = Math.cos(truckAngle) * 28 * 0.16;
    this.serviceTruck.position.set(tx, 0, tz);
    this.serviceTruck.rotation.y = Math.atan2(tdx, tdz);

    const rabbitIdx = 6 - (Math.floor(this.elapsed * 9.5) % 7);
    for (let i = 0; i < this.approachMats.length; i++) {
      this.approachMats[i].color.setHex(i === rabbitIdx ? 0xffffff : 0x0c4a6e);
    }
    // PAPI shows 2 white / 2 red on optimal glide; shifts to 3 white if high or 3 red if low
    const whiteCount =
      this.phase === 'landing' && this.phaseTimer < 1.2
        ? 3
        : this.phase === 'landing' && this.touchdownSmoked
          ? 0
          : 2;
    for (let i = 0; i < this.papiMats.length; i++) {
      this.papiMats[i].color.setHex(i < whiteCount ? 0xffffff : 0xef4444);
    }

    // Idle / flight spin on turbines
    const fanSpeed =
      this.phase === 'taxi_takeoff' || this.phase === 'cruising_clouds' || this.phase === 'landing'
        ? 36 * throttleMult
        : 2.8;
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
      this.speedKts = 0;
      this.altitudeFt = 0;
      this.pushbackTug.position.set(0, 0, -12.8);
      this.pushbackTug.rotation.y = 0;
      if (playerRig) playerRig.group.visible = false;
      this.updateArticulatedRig(dt, throttleMult);
      return;
    }

    if (!this.phase || !this.ticket) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.0);
      this.speedKts = 0;
      this.altitudeFt = 0;
      this.pushbackTug.position.set(0, 0, -12.8);
      this.pushbackTug.rotation.y = 0;
      this.updateArticulatedRig(dt, throttleMult);
      return;
    }

    if (this.phase === 'going_to_airport') {
      this.gateBeacon.rotation.y += dt * 1.4;
      const dist = Math.hypot(playerX - this.anchor.checkInX, playerZ - this.anchor.checkInZ);
      if (dist < 4.8) {
        this.enterCheckInQueue();
      }
      this.updateArticulatedRig(dt, throttleMult);
      return;
    }

    const phaseStep =
      this.phase === 'cruising_clouds' || this.phase === 'taxi_takeoff' ? dt * (0.82 + throttleMult * 0.25) : dt;
    this.phaseTimer += phaseStep;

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
        this.prevPlaneZ = this.anchor.planeZ;
        this.flapsManualOverride = false;
        this.gearManualOverride = false;
        this.flapsDeg = 15;
        this.seatbeltOn = true;
        this.spoilersUp = false;
        this.doorOpen = false;
        const dest = getStateTravelMeta(this.ticket.toStateId);
        this.lastAnnouncement = 'Doors armed and cross-checked. Clearing for takeoff!';
        this.cb.onSeatbeltChime?.(true);
        this.cb.onVoiceAnnouncement?.(
          `Cabin crew, doors armed and cross-checked. Prepare for takeoff to ${dest.cityLabel}.`,
          'normal',
        );
      }
      this.updateArticulatedRig(dt, throttleMult);
      return;
    }

    if (this.phase === 'taxi_takeoff') {
      const dur = 7.4;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      // 0..0.22: door closes, airstairs pull back & pushback tug detaches to starboard apron
      const retractT = easeInOut(t / 0.22);
      this.airliner.doorPivot.rotation.y = lerp(-1.65, 0, retractT);
      this.doorOpen = retractT < 0.5;
      this.airstairs.position.set(this.anchor.planeX - 2.05 - retractT * 6.2, 0, this.anchor.planeZ - 5.4);
      this.pushbackTug.position.set(retractT * 9.5, 0, -12.8 - retractT * 4.5);
      this.pushbackTug.rotation.y = -retractT * 1.15;

      if (t >= 0.18 && !this.takeoffRoared) {
        this.takeoffRoared = true;
        this.cb.onJetRoar(4.8);
      }

      // 0.22..1.0: accelerate along -Z runway, lift off at t = 0.62, climb & retract gear
      const rollT = clamp((t - 0.22) / 0.78, 0, 1);
      const dist = easeIn(rollT) * 195;
      const zNow = this.anchor.planeZ - dist;
      const liftT = clamp((rollT - 0.45) / 0.55, 0, 1);
      const alt = easeIn(liftT) * 58;
      const pitch = Math.sin(clamp(liftT * 1.15, 0, 1) * Math.PI * 0.5) * -0.26; // nose up when facing -Z
      this.airliner.group.position.set(this.anchor.planeX, alt, zNow);
      this.airliner.group.rotation.set(pitch, Math.PI, 0);

      // Rotate landing gear wheels while rolling on tarmac
      const dz = Math.abs(zNow - this.prevPlaneZ);
      this.prevPlaneZ = zNow;
      if (alt < 0.25 && dz > 0.001) {
        for (const w of this.airliner.gearWheels) {
          w.rotation.x += dz / 0.44;
        }
      }

      // Retract gear once cleanly airborne
      if (!this.gearManualOverride && liftT > 0.16 && this.gearDown) {
        this.gearDown = false;
        this.cb.onGearClunk?.();
        this.shakeImpulse = Math.max(this.shakeImpulse, 0.18);
      }

      this.speedKts = Math.round(rollT * 172 * throttleMult);
      this.altitudeFt = Math.round(alt * 110);

      if (t > 0.88) {
        this.fadeAlpha = clamp((t - 0.88) / 0.12, 0, 0.72);
      }

      if (this.phaseTimer >= dur) {
        this.phase = 'cruising_clouds';
        this.phaseTimer = 0;
        this.cloudScroll = 0;
        this.cloudMesh.visible = true;
        if (!this.flapsManualOverride) this.flapsDeg = 0;
        this.seatbeltOn = false;
        this.cb.onSeatbeltChime?.(false);
        const dest = getStateTravelMeta(this.ticket.toStateId);
        this.lastAnnouncement = `Cruising at 34,000 ft · Approaching ${dest.cityLabel} (${dest.tempC}°C ${dest.weatherLabel})`;
        this.cb.onVoiceAnnouncement?.(
          `We have reached our cruising altitude of thirty four thousand feet towards ${dest.cityLabel}. Sit back and enjoy the view.`,
          'normal',
        );
      }
      this.updateArticulatedRig(dt, throttleMult);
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
      this.airliner.doorPivot.rotation.y = 0;
      this.speedKts = Math.round(445 * throttleMult);
      this.altitudeFt = Math.round(34000 + bob * 180);

      // Scroll clouds rapidly past the jetliner toward +Z (since plane flies toward -Z)
      this.cloudScroll = (this.cloudScroll + dt * 78 * throttleMult) % 420;
      for (let i = 0; i < this.cloudOffsets.length; i++) {
        const co = this.cloudOffsets[i];
        let cz = co.z + this.cloudScroll;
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
        this.seatbeltOn = true;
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
        this.gearDown = true;
        this.gearManualOverride = false;
        this.flapsDeg = 30;
        this.flapsManualOverride = false;
        this.spoilersUp = false;
        this.seatbeltOn = true;
        this.prevPlaneZ = this.anchor.planeZ + 185;
        this.cb.onGearClunk?.();
        const airportName = getStateTravelMeta(this.ticket.toStateId).airportName;
        this.lastAnnouncement = `Cabin crew, prepare for landing at ${airportName}.`;
        this.cb.onVoiceAnnouncement?.(`Cabin crew, prepare for landing at ${airportName}.`, 'normal');
      }
      this.updateArticulatedRig(dt, throttleMult);
      return;
    }

    if (this.phase === 'landing') {
      const dur = 5.4;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      this.fadeAlpha = t < 0.16 ? lerp(0.72, 0, t / 0.16) : 0;

      // Descend from south (+Z = anchor.planeZ + 185) straight onto anchor.planeZ facing -Z
      const zPos = lerp(this.anchor.planeZ + 185, this.anchor.planeZ, easeOut(t));
      const descT = clamp(t / 0.56, 0, 1);
      const alt = (1 - easeOut(descT)) * 46;
      const pitch = descT < 0.85 ? -0.09 : lerp(-0.09, 0, (descT - 0.85) / 0.15); // nose flare on touchdown
      this.airliner.group.position.set(this.anchor.planeX, alt, zPos);
      this.airliner.group.rotation.set(pitch, Math.PI, 0);
      this.airliner.doorPivot.rotation.y = 0;
      this.gearDown = true;
      // Keep airstairs & tug parked clear until stop
      this.airstairs.position.set(this.anchor.planeX - 8.25, 0, this.anchor.planeZ - 5.4);
      this.pushbackTug.position.set(9.5, 0, -17.3);
      this.pushbackTug.rotation.y = -1.15;

      const dz = Math.abs(zPos - this.prevPlaneZ);
      this.prevPlaneZ = zPos;
      if (alt < 0.3 && dz > 0.001) {
        for (const w of this.airliner.gearWheels) {
          w.rotation.x += dz / 0.44;
        }
      }

      this.speedKts = Math.round(lerp(152, 0, easeOut(t)));
      this.altitudeFt = Math.round(alt * 95);

      if (!this.touchdownSmoked && descT >= 0.96) {
        this.touchdownSmoked = true;
        this.spoilersUp = true;
        this.shakeImpulse = 0.65;
        this.cb.onTouchdown?.();
        this.cb.onJetRoar(2.2);
        for (const mx of [-2.35, 2.35]) {
          this.cb.onSmokePuff(this.anchor.planeX + mx, 0.35, zPos + 0.5);
          this.cb.onSmokePuff(this.anchor.planeX + mx, 0.55, zPos + 1.8);
        }
      }

      if (this.touchdownSmoked && t < 0.84) {
        this.rolloutSmokeTimer -= dt;
        if (this.rolloutSmokeTimer <= 0) {
          this.rolloutSmokeTimer = 0.16;
          this.cb.onSmokePuff(this.anchor.planeX - 2.35, 0.3, zPos + 0.8);
          this.cb.onSmokePuff(this.anchor.planeX + 2.35, 0.3, zPos + 0.8);
        }
      }

      if (this.phaseTimer >= dur) {
        this.phase = 'deboarding';
        this.phaseTimer = 0;
        this.spoilersUp = false;
        this.flapsDeg = 0;
        this.seatbeltOn = false;
        this.doorOpen = true;
        this.lastAnnouncement = `Welcome to ${getStateTravelMeta(this.ticket.toStateId).cityLabel}! Please deboard via front stairs.`;
        this.cb.onSeatbeltChime?.(false);
        this.cb.onChime();
      }
      this.updateArticulatedRig(dt, throttleMult);
      return;
    }

    if (this.phase === 'deboarding') {
      const dur = 3.8;
      const t = clamp(this.phaseTimer / dur, 0, 1);
      // 0..0.22: dock airstairs & swing open door
      const dockT = easeInOut(t / 0.22);
      this.airstairs.position.set(this.anchor.planeX - 8.25 + dockT * 6.2, 0, this.anchor.planeZ - 5.4);
      this.airliner.doorPivot.rotation.y = lerp(0, -1.65, dockT);
      this.pushbackTug.position.set(lerp(9.5, 0, dockT), 0, lerp(-17.3, -12.8, dockT));
      this.pushbackTug.rotation.y = lerp(-1.15, 0, dockT);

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
    this.updateArticulatedRig(dt, throttleMult);
  }

  public applyCamera(camera: THREE.PerspectiveCamera, dt: number, lookYaw = 0, lookPitch = 0): boolean {
    if (!this.isCinematicActive()) return false;
    const px = this.anchor.planeX;
    const pz = this.anchor.planeZ;
    const lerpAlpha = 1 - Math.exp(-dt * 4.5);

    // Compute subtle realistic camera shake (runway rumble, gentle turbulence, touchdown impulse)
    let shakeAmp = this.shakeImpulse * 0.14;
    if (this.phase === 'taxi_takeoff') {
      const groundRumble = this.altitudeFt < 80 ? clamp(this.speedKts / 140, 0, 1) * 0.032 : 0.014;
      shakeAmp += groundRumble;
    } else if (this.phase === 'cruising_clouds') {
      shakeAmp += 0.012;
    } else if (this.phase === 'landing') {
      shakeAmp += this.touchdownSmoked ? clamp(this.speedKts / 140, 0, 1) * 0.038 : 0.015;
    }
    _shakeVec.set(
      (Math.sin(this.elapsed * 29.3) + Math.sin(this.elapsed * 47.1) * 0.5) * shakeAmp * 0.55,
      (Math.cos(this.elapsed * 33.7) + Math.sin(this.elapsed * 53.9) * 0.5) * shakeAmp,
      0,
    );

    const interiorAllowed = this.canUseInteriorView();
    if (interiorAllowed && (this.viewMode === 'cabin' || this.viewMode === 'wing' || this.viewMode === 'cockpit')) {
      this.airliner.group.updateMatrixWorld();
      const isWing = this.viewMode === 'wing';
      const isCabin = this.viewMode === 'cabin';
      const yaw = isWing
        ? Math.PI * 0.68 + clamp(lookYaw, -1.8, 1.8)
        : isCabin
          ? Math.PI * 0.30 + clamp(lookYaw, -2.9, 2.9)
          : clamp(lookYaw, -2.5, 2.5);
      const pitch = (isWing ? -0.1 : 0) + clamp(lookPitch, -0.55, 0.55);
      const ex = isWing ? 1.98 : isCabin ? 1.18 : -0.42;
      const ey = isWing ? 3.74 : isCabin ? 3.58 : 3.68;
      const ez = isWing ? 2.15 : isCabin ? 0.85 : 7.52;
      const cosP = Math.cos(pitch);
      _camGoal.set(ex + _shakeVec.x, ey + _shakeVec.y, ez);
      this.airliner.group.localToWorld(_camGoal);
      _lookGoal.set(
        ex + Math.sin(yaw) * cosP * 14 + _shakeVec.x * 2,
        ey + Math.sin(pitch) * 14 + _shakeVec.y * 2,
        ez + Math.cos(yaw) * cosP * 14,
      );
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
    camera.position.add(_shakeVec);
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
        seat: this.viewMode === 'cockpit' ? 'CPT' : this.viewMode === 'wing' ? '11A' : '14A',
        phase: 'boarding_tarmac',
        statusText:
          this.viewMode === 'cockpit'
            ? 'Inside A320 Cockpit (Parked)'
            : this.viewMode === 'wing'
              ? 'Over-Wing View · Engine & Flaps'
              : this.viewMode === 'outside'
                ? 'Air Bharat A320 (Exterior)'
                : 'Inside A320 Cabin · Seat 14A',
        announcement:
          this.lastAnnouncement || 'Drag screen to look inside or out the windows. Test flaps, lights & seatbelt!',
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
        speedKts: 0,
        altitudeFt: 0,
        gearDown: this.gearDown,
        flapsDeg: this.flapsDeg,
        spoilersUp: this.spoilersUp,
        seatbeltOn: this.seatbeltOn,
        lightsOn: this.lightsOn,
        doorOpen: this.doorOpen,
        throttleLevel: this.throttleLevel,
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
      speedKts: this.speedKts,
      altitudeFt: this.altitudeFt,
      gearDown: this.gearDown,
      flapsDeg: this.flapsDeg,
      spoilersUp: this.spoilersUp,
      seatbeltOn: this.seatbeltOn,
      lightsOn: this.lightsOn,
      doorOpen: this.doorOpen,
      throttleLevel: this.throttleLevel,
    };
  }

  public dispose(): void {
    const mats = new Set<THREE.Material>();
    const geos = new Set<THREE.BufferGeometry>();
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        geos.add(obj.geometry);
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of list) mats.add(m);
      }
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    this.scene.remove(this.root);
    this.activeGateSignTex?.dispose();
    for (const t of this.ownedTextures) t.dispose();
  }
}
