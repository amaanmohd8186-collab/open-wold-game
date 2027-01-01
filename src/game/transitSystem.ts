import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import { BIOME_LABELS, getStateInfo, getStateTravelMeta } from './stateWorlds';
import { ProceduralTextureSet } from './textures';
import {
  TransitControlAction,
  TransitJourneyHudState,
  TransitJourneyPhase,
  TransitMode,
  TransitViewMode,
} from './types';
import type { ColliderBox } from './world';
import { COASTAL_STATE_IDS, isCoastalState } from './uiMeta';
export { COASTAL_STATE_IDS, isCoastalState };

// Unified real-time Bharat Volvo AC Sleeper Bus (ISBT Stand) and Sagarika Luxury Cruise Ship
// (Sea Port Jetty) travel system with cinematic multi-camera views & live controls.

export const MAIN_BUS_ANCHOR = { x: -58, z: 18, heading: 0 };
export const MAIN_CRUISE_ANCHOR = { x: 108, z: 122, heading: 0 };
export const BIOME_BUS_ANCHOR = { x: -96, z: 36, heading: 0 };
export const BIOME_CRUISE_ANCHOR = { x: -96, z: 58, heading: 0 };

const CRUISE_Y_BUS = 272;
const CRUISE_Y_CRUISE = 304;
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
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

function animateWalker(rig: CharacterRig, phase: number, moving: boolean): void {
  const amp = moving ? 0.56 : 0;
  const s = Math.sin(phase);
  rig.leftThigh.rotation.x = s * amp;
  rig.rightThigh.rotation.x = -s * amp;
  rig.leftShin.rotation.x = moving ? Math.max(0, -Math.cos(phase)) * 0.42 : 0;
  rig.rightShin.rotation.x = moving ? Math.max(0, Math.cos(phase)) * 0.42 : 0;
  rig.leftShoulder.rotation.x = -s * amp * 0.68;
  rig.rightShoulder.rotation.x = s * amp * 0.68;
}

function makeSign(title: string, sub: string, bg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 66);
    ctx.fillStyle = accent;
    ctx.font = '600 22px sans-serif';
    ctx.fillText(sub, 256, 102);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function drawBusDash(
  ctx: CanvasRenderingContext2D | null,
  dest: string,
  speedKmh: number,
  doorsOpen: boolean,
  kneelOn: boolean,
  hazardOn: boolean,
  elapsed: number,
): void {
  if (!ctx) return;
  ctx.fillStyle = '#06111c';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#059669';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillStyle = '#ecfdf5';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`VOLVO 9600 · ${dest.slice(0, 14).toUpperCase()}`, 8, 13);

  ctx.fillStyle = '#34d399';
  ctx.font = '900 34px monospace';
  ctx.fillText(`${Math.round(speedKmh)}`, 12, 62);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('KM/H · AC 22C', 12, 78);

  const blink = Math.floor(elapsed * 3) % 2 === 0;
  ctx.fillStyle = doorsOpen ? '#fbbf24' : '#334155';
  ctx.fillRect(118, 28, 58, 18);
  ctx.fillStyle = doorsOpen ? '#06111c' : '#94a3b8';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText(doorsOpen ? 'DOOR OPEN' : 'LOCKED', 122, 41);

  ctx.fillStyle = kneelOn ? '#38bdf8' : '#334155';
  ctx.fillRect(184, 28, 60, 18);
  ctx.fillStyle = kneelOn ? '#06111c' : '#94a3b8';
  ctx.fillText(kneelOn ? 'KNEEL ON' : 'AIR STD', 190, 41);

  ctx.fillStyle = hazardOn && blink ? '#f59e0b' : '#1e293b';
  ctx.fillRect(118, 54, 126, 18);
  ctx.fillStyle = hazardOn && blink ? '#06111c' : '#64748b';
  ctx.fillText(hazardOn ? 'HAZARD FLASHERS' : 'INDICATORS READY', 126, 67);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(12, 84, 232, 6);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(12, 84, 232 * clamp(speedKmh / 140, 0, 1), 6);
}

function drawCruiseHelm(
  ctx: CanvasRenderingContext2D | null,
  dest: string,
  knots: number,
  gangwayOpen: boolean,
  deckLights: boolean,
  elapsed: number,
): void {
  if (!ctx) return;
  ctx.fillStyle = '#041424';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillStyle = '#f0f9ff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SAGARIKA BRIDGE · ${dest.slice(0, 12).toUpperCase()}`, 8, 13);

  // Mini rotating radar circle on right
  const rcx = 212;
  const rcy = 56;
  const rr = 28;
  ctx.strokeStyle = 'rgba(56,189,248,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rcx, rcy, rr * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  const ang = elapsed * 2.4;
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rcx, rcy);
  ctx.lineTo(rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr);
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 32px monospace';
  ctx.fillText(`${knots.toFixed(1)}`, 12, 60);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('KNOTS · HDG 000° · 42M', 12, 76);

  ctx.fillStyle = gangwayOpen ? '#fbbf24' : '#0f2942';
  ctx.fillRect(108, 30, 66, 18);
  ctx.fillStyle = gangwayOpen ? '#041424' : '#7dd3fc';
  ctx.fillText(gangwayOpen ? 'GANGWAY' : 'STOWED', 114, 43);

  ctx.fillStyle = deckLights ? '#34d399' : '#0f2942';
  ctx.fillRect(108, 54, 66, 18);
  ctx.fillStyle = deckLights ? '#041424' : '#7dd3fc';
  ctx.fillText(deckLights ? 'DECK LIT' : 'DECK DIM', 114, 67);
}

interface VolvoBusRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  doorPivot: THREE.Group;
  luggagePivot: THREE.Group;
  doorLedMat: THREE.MeshBasicMaterial;
  hazardMat: THREE.MeshBasicMaterial;
  headlightCones: THREE.Mesh[];
  wipers: THREE.Group[];
  steeringWheel: THREE.Group;
  cabinLedMat: THREE.MeshBasicMaterial;
  paxHeads: THREE.Mesh[];
  dashCanvas: HTMLCanvasElement;
  dashCtx: CanvasRenderingContext2D | null;
  dashTex: THREE.CanvasTexture;
}

interface CruiseShipRig {
  root: THREE.Group;
  hullGroup: THREE.Group;
  radars: THREE.Group[];
  helmWheel: THREE.Group;
  gangwayPivot: THREE.Group;
  deckLedMat: THREE.MeshBasicMaterial;
  searchCones: THREE.Mesh[];
  smokePuffs: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; vx: number; vy: number; vz: number }>;
  wakePuffs: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; side: number; xOff: number }>;
  helmCanvas: HTMLCanvasElement;
  helmCtx: CanvasRenderingContext2D | null;
  helmTex: THREE.CanvasTexture;
}

function createVolvoBusRig(): VolvoBusRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.28 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.34, metalness: 0.18 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.1,
    metalness: 0.55,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  });
  const cabinLedMat = new THREE.MeshBasicMaterial({ color: 0xa7f3d0 });
  const doorLedMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const hazardMat = new THREE.MeshBasicMaterial({ color: 0x78350f });

  // Lower hollow hull walls (y = 0.55..1.85), floor, roof so interior is visible!
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.24, 12.6), darkMat);
  floor.position.y = 0.96;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.26, 12.7), whiteMat);
  roof.position.y = 3.36;
  const leftSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 12.6), whiteMat);
  leftSkirt.position.set(-1.34, 1.24, 0);
  const rightSkirt = leftSkirt.clone();
  rightSkirt.position.x = 1.34;
  const leftStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 12.62), greenMat);
  leftStripe.position.set(-1.34, 1.26, 0);
  const rightStripe = leftStripe.clone();
  rightStripe.position.x = 1.34;
  const leftAccent = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 12.64), amberMat);
  leftAccent.position.set(-1.34, 1.62, 0);
  const rightAccent = leftAccent.clone();
  rightAccent.position.x = 1.34;

  // Front fascia & rear bulkhead
  const frontLower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.25, 0.22), whiteMat);
  frontLower.position.set(0, 1.28, 6.26);
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.08), darkMat);
  frontGrille.position.set(0, 0.96, 6.38);
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.75, 0.22), whiteMat);
  rearWall.position.set(0, 2.02, -6.26);
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.34, 4.6), chromeMat);
  acUnit.position.set(0, 3.62, -0.4);
  bodyGroup.add(
    floor,
    roof,
    leftSkirt,
    rightSkirt,
    leftStripe,
    rightStripe,
    leftAccent,
    rightAccent,
    frontLower,
    frontGrille,
    rearWall,
    acUnit,
  );

  // Side window pillars & panoramic transparent glass
  for (const sx of [-1.34, 1.34]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.3, 0.05), glassMat);
    win.position.set(sx, 2.58, -0.35);
    win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    bodyGroup.add(win);
    for (let pz = -5.8; pz <= 5.2; pz += 1.85) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.38, 0.14), darkMat);
      pil.position.set(sx, 2.58, pz);
      bodyGroup.add(pil);
    }
  }
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.48, 0.06), glassMat);
  frontGlass.position.set(0, 2.6, 6.26);
  frontGlass.rotation.x = -0.1;
  bodyGroup.add(frontGlass);

  // Pneumatic sliding boarding door on -X front + LED strip
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.38, 2.0, 5.15);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.42, 1.05), greenMat);
  const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.78), glassMat);
  doorWin.position.y = 0.42;
  const doorLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.55), doorLedMat);
  doorLed.position.set(-0.04, 1.28, 0);
  doorPivot.add(doorPanel, doorWin, doorLed);
  bodyGroup.add(doorPivot);

  // Side under-floor luggage bay hatch (flips upward when parked)
  const luggagePivot = new THREE.Group();
  luggagePivot.position.set(-1.42, 1.22, 0.6);
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 2.6), whiteMat);
  hatch.position.y = -0.36;
  luggagePivot.add(hatch);
  bodyGroup.add(luggagePivot);

  // Interior LED strips, seats & passenger heads
  for (const lx of [-0.62, 0.62]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 10.6), cabinLedMat);
    strip.position.set(lx, 3.21, -0.3);
    bodyGroup.add(strip);
  }
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const paxHeads: THREE.Mesh[] = [];
  for (let row = 0; row < 5; row++) {
    const rz = -4.6 + row * 1.85;
    for (const sx of [-0.78, 0.78]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.92, 0.48), seatMat);
      seat.position.set(sx, 1.56, rz);
      bodyGroup.add(seat);
      if ((row + (sx > 0 ? 1 : 0)) % 2 === 0 && !(row === 2 && sx < 0)) {
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), skinMat);
        head.position.set(sx, 2.22, rz + 0.08);
        const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
        hair.position.y = 0.02;
        head.add(hair);
        bodyGroup.add(head);
        paxHeads.push(head);
      }
    }
  }

  // Driver cab dashboard, live CanvasTexture & steering wheel
  const dashBox = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.65, 0.75), darkMat);
  dashBox.position.set(0, 1.48, 5.72);
  bodyGroup.add(dashBox);
  const dashCanvas = document.createElement('canvas');
  dashCanvas.width = 256;
  dashCanvas.height = 96;
  const dashCtx = dashCanvas.getContext('2d');
  const dashTex = new THREE.CanvasTexture(dashCanvas);
  dashTex.colorSpace = THREE.SRGBColorSpace;
  const dashScrMat = new THREE.MeshBasicMaterial({ map: dashTex });
  const dashScr = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.27, 0.03), [
    darkMat,
    darkMat,
    darkMat,
    darkMat,
    dashScrMat,
    darkMat,
  ]);
  dashScr.position.set(0.55, 1.72, 5.33);
  dashScr.rotation.y = Math.PI;
  dashScr.rotation.x = 0.18;
  bodyGroup.add(dashScr);

  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0.62, 1.78, 5.12);
  steeringWheel.rotation.x = -0.58;
  steeringWheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 18), darkMat));
  steeringWheel.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.02), chromeMat));
  bodyGroup.add(steeringWheel);

  // Twin sweeping windshield wipers
  const wipers: THREE.Group[] = [];
  const wiperGeo = new THREE.BoxGeometry(0.95, 0.035, 0.03);
  wiperGeo.translate(0.475, 0, 0);
  for (const wx of [-0.95, 0.08]) {
    const wp = new THREE.Group();
    wp.position.set(wx, 1.94, 6.38);
    wp.add(new THREE.Mesh(wiperGeo, darkMat));
    bodyGroup.add(wp);
    wipers.push(wp);
  }

  // Headlights, volumetric cones & hazard blinkers
  const headlightCones: THREE.Mesh[] = [];
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sx of [-0.95, 0.95]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    hl.position.set(sx, 0.96, 6.39);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 16, 12, 1, true), coneMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(sx, 0.92, 14.3);
    const indF = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.1), hazardMat);
    indF.position.set(sx * 1.24, 1.22, 6.39);
    const indR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.1), hazardMat);
    indR.position.set(sx * 1.2, 1.25, -6.39);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    tail.position.set(sx * 0.92, 1.0, -6.39);
    bodyGroup.add(hl, cone, indF, indR, tail);
    headlightCones.push(cone);
  }

  // 6 spoke-marked rotating wheels attached to unsprung root (so bodyGroup can kneel!)
  const wheels: THREE.Object3D[] = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.38, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.4, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.42, 0.48, 0.08);
  for (const wz of [-4.1, -2.55, 4.15]) {
    for (const wx of [-1.4, 1.4]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.55, wz);
      wg.add(new THREE.Mesh(wheelGeo, tireMat), new THREE.Mesh(rimGeo, chromeMat), new THREE.Mesh(spokeGeo, darkMat));
      root.add(wg);
      wheels.push(wg);
    }
  }

  return {
    root,
    bodyGroup,
    wheels,
    doorPivot,
    luggagePivot,
    doorLedMat,
    hazardMat,
    headlightCones,
    wipers,
    steeringWheel,
    cabinLedMat,
    paxHeads,
    dashCanvas,
    dashCtx,
    dashTex,
  };
}

function createCruiseShipRig(): CruiseShipRig {
  const root = new THREE.Group();
  const hullGroup = new THREE.Group();
  root.add(hullGroup);

  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f294a, roughness: 0.28, metalness: 0.42 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.38 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    metalness: 0.55,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  });
  const deckLedMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 24.0), navyMat);
  hull.position.y = 1.2;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(4.8, 6.8, 4), navyMat);
  bow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  bow.scale.set(1.0, 1.0, 0.48);
  bow.position.set(0, 1.25, 15.1);
  const redLine = new THREE.Mesh(new THREE.BoxGeometry(6.94, 0.42, 24.1), redMat);
  redLine.position.y = 0.25;
  const foreDeck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 6.8), teakMat);
  foreDeck.position.set(0, 2.86, 11.4);

  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 19.5), whiteMat);
  deck1.position.set(0, 3.85, -0.5);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.9, 14.5), creamMat);
  deck2.position.set(0, 5.85, -1.0);
  const sunDeckFloor = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.18, 14.2), teakMat);
  sunDeckFloor.position.set(0, 6.88, -1.0);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 3.8), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
  pool.position.set(0, 6.96, -3.4);

  // Open glass Bridge on deck 3 (z = +1.8..+5.4) so helm camera sees ocean!
  const bridgeFloor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 3.8), darkMat);
  bridgeFloor.position.set(0, 6.92, 3.8);
  const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 3.6), whiteMat);
  bridgeRoof.position.set(0, 8.95, 3.6);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.85, 0.06), glassMat);
  bridgeGlass.position.set(0, 7.95, 5.58);
  bridgeGlass.rotation.x = -0.14;
  const aftDeck3 = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.65, 6.4), creamMat);
  aftDeck3.position.set(0, 7.75, -1.8);
  hullGroup.add(hull, bow, redLine, foreDeck, deck1, deck2, sunDeckFloor, pool, bridgeFloor, bridgeRoof, bridgeGlass, aftDeck3);

  // Glowing deck cabin bands & promenade railings
  const winBand1 = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.62, 17.6), deckLedMat);
  winBand1.position.set(0, 3.9, -0.5);
  const winBand2 = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.52, 13.0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  winBand2.position.set(0, 5.9, -1.0);
  hullGroup.add(winBand1, winBand2);

  // Orange lifeboats hung on both flanks
  for (const sx of [-3.32, 3.32]) {
    for (const lz of [-5.5, -1.2, 3.1]) {
      const boat = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.5, 4, 8), orangeMat);
      boat.rotation.x = Math.PI / 2;
      boat.position.set(sx, 3.15, lz);
      hullGroup.add(boat);
    }
    // Port (red) / Starboard (green) navigation lights on bridge wings
    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ color: sx > 0 ? 0xef4444 : 0x22c55e }),
    );
    nav.position.set(sx * 0.92, 8.95, 4.8);
    hullGroup.add(nav);
  }

  // Bridge live radar/helm CanvasTexture & rotating brass ship wheel
  const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.72), darkMat);
  helmConsole.position.set(0, 7.42, 4.95);
  hullGroup.add(helmConsole);
  const helmCanvas = document.createElement('canvas');
  helmCanvas.width = 256;
  helmCanvas.height = 96;
  const helmCtx = helmCanvas.getContext('2d');
  const helmTex = new THREE.CanvasTexture(helmCanvas);
  helmTex.colorSpace = THREE.SRGBColorSpace;
  const helmScrMat = new THREE.MeshBasicMaterial({ map: helmTex });
  const helmScr = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.035), [
    darkMat,
    darkMat,
    darkMat,
    darkMat,
    helmScrMat,
    darkMat,
  ]);
  helmScr.position.set(0, 7.82, 4.56);
  helmScr.rotation.y = Math.PI;
  helmScr.rotation.x = 0.25;
  hullGroup.add(helmScr);

  const helmWheel = new THREE.Group();
  helmWheel.position.set(0, 7.92, 4.32);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.82, roughness: 0.24 });
  helmWheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 18), brassMat));
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.03, 0.03), brassMat);
    sp.rotation.z = (i * Math.PI) / 4;
    helmWheel.add(sp);
  }
  hullGroup.add(helmWheel);

  // Funnel + twin spinning radar mast scanners
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.48, 3.2, 14), orangeMat);
  funnel.position.set(0, 9.6, -2.6);
  const funnelTop = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.12, 0.55, 14), darkMat);
  funnelTop.position.set(0, 11.2, -2.6);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 3.4, 8), whiteMat);
  mast.position.set(0, 10.6, 3.2);
  hullGroup.add(funnel, funnelTop, mast);

  const radars: THREE.Group[] = [];
  for (const [ry, len] of [
    [11.4, 2.2],
    [12.3, 1.45],
  ]) {
    const rg = new THREE.Group();
    rg.position.set(0, ry, 3.2);
    rg.add(new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.22), whiteMat));
    hullGroup.add(rg);
    radars.push(rg);
  }

  // Forward searchlight cones
  const searchCones: THREE.Mesh[] = [];
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sx of [-1.8, 1.8]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 28, 12, 1, true), coneMat);
    cone.rotation.x = -Math.PI / 2 + 0.1;
    cone.position.set(sx, 7.6, 18.8);
    hullGroup.add(cone);
    searchCones.push(cone);
  }

  // Hinged boarding gangway ramp on port side (-X facing jetty)
  const gangwayPivot = new THREE.Group();
  gangwayPivot.position.set(-3.45, 2.2, 1.2);
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.6), whiteMat);
  ramp.position.x = -2.3;
  gangwayPivot.add(ramp);
  hullGroup.add(gangwayPivot);

  // Pooled billowing funnel smoke puffs
  const smokePuffs: CruiseShipRig['smokePuffs'] = [];
  const smokeGeo = new THREE.SphereGeometry(0.75, 7, 6);
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.34, depthWrite: false });
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(smokeGeo, smokeMat);
    m.visible = false;
    root.add(m);
    smokePuffs.push({ mesh: m, life: i * 0.18, maxLife: 3.2, vx: 0, vy: 2.2, vz: -4.2 });
  }

  // Pooled V-shaped trailing white ocean wake foam puffs
  const wakePuffs: CruiseShipRig['wakePuffs'] = [];
  const wakeGeo = new THREE.BoxGeometry(1.9, 0.12, 3.6);
  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.42, depthWrite: false });
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(wakeGeo, wakeMat);
    m.visible = false;
    root.add(m);
    wakePuffs.push({ mesh: m, life: (i / 24) * 2.4, maxLife: 2.4, side: i % 2 === 0 ? -1 : 1, xOff: 2.2 + (i % 3) * 0.6 });
  }

  return {
    root,
    hullGroup,
    radars,
    helmWheel,
    gangwayPivot,
    deckLedMat,
    searchCones,
    smokePuffs,
    wakePuffs,
    helmCanvas,
    helmCtx,
    helmTex,
  };
}

export interface TransitCallbacks {
  onSwapWorld: (destStateId: string) => void;
  onArriveComplete: (destStateId: string, spawnX: number, spawnZ: number, heading: number) => void;
  onAnnouncement: (speaker: string, title: string, subtitle: string) => void;
  onVoice: (mode: TransitMode, destLabel: string, phase: 'ticket' | 'boarding' | 'departing' | 'arrived') => void;
  onTicketBeep: () => void;
  onHorn: (mode: TransitMode) => void;
  onPlayerWalk?: (moving: boolean, dt: number) => void;
  onBrakeHiss?: () => void;
  onDoorBeep?: () => void;
  onVoiceAnnouncement?: (text: string, priority?: 'normal' | 'high') => void;
}

interface TransitTicket {
  mode: TransitMode;
  serviceCode: string;
  serviceName: string;
  fromStateId: string;
  toStateId: string;
  bayLabel: string;
  seatLabel: string;
}

export class TransitTravelSystem {
  private root = new THREE.Group();
  private hubGroup = new THREE.Group();
  private corridorGroup = new THREE.Group();
  private busShelter: THREE.Group;
  private cruiseJetty: THREE.Group;
  private bus: VolvoBusRig;
  private cruise: CruiseShipRig;
  private busCorridor: THREE.Group;
  private busOncoming: THREE.Group;
  private oceanCorridor: THREE.Group;
  private oceanCrests: THREE.Mesh[] = [];
  private passengers: CharacterRig[] = [];

  private phase: TransitJourneyPhase | null = null;
  private ticket: TransitTicket | null = null;
  private phaseTimer = 0;
  private elapsed = 0;
  private worldSwapped = false;
  private fadeAlpha = 0;
  private boardedCount = 0;
  private announcement = '';
  private hubAnchor = { ...MAIN_BUS_ANCHOR };
  private isMainCity = true;
  private distToHub = 0;
  private cb: TransitCallbacks;

  // Interactive 3D view & live vehicle controls
  private viewMode: TransitViewMode = 'cabin';
  private throttleLevel: 0 | 1 | 2 = 1;
  private lightsOn = true;
  private wipersOn = false;
  private doorsOpen = false;
  private specialOn = false; // bus: kneeling/hazard | cruise: deck party/flood lights
  private speedKmh = 0;
  private speedKnots = 0;
  private doorAnim = 0;
  private kneelAnim = 0;
  private wiperPhase = 0;
  private lastDashAt = -1;
  private highwayScroll = 0;
  private oncomingZ = 110;
  private arrivalHissed = false;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, callbacks: TransitCallbacks) {
    this.cb = callbacks;
    this.root.name = 'gta6_transit_root';

    // Bus shelter hub prop (visible in main city at ISBT)
    this.busShelter = new THREE.Group();
    const bRoof = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.35, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 }),
    );
    bRoof.position.y = 3.3;
    const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.65 });
    const makeTransitLightbox = (w: number, h: number, depth: number, tex: THREE.CanvasTexture, accent: number) => {
      const lg = new THREE.Group();
      lg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.22, depth), signFrameMat));
      const aMat = new THREE.MeshBasicMaterial({ color: accent });
      for (const sy of [h * 0.5 + 0.1, -h * 0.5 - 0.1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.065, depth + 0.06), aMat);
        rail.position.y = sy;
        lg.add(rail);
      }
      const fMat = new THREE.MeshBasicMaterial({ map: tex });
      const signMats = [signFrameMat, signFrameMat, signFrameMat, signFrameMat, fMat, signFrameMat];
      const front = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), signMats);
      front.position.z = depth * 0.5 + 0.015;
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), signMats);
      back.rotation.y = Math.PI;
      back.position.z = -depth * 0.5 - 0.015;
      lg.add(front, back);
      return lg;
    };
    const bSignTex = makeSign('ISBT VOLVO STAND', 'AC SLEEPER · ALL INDIA', '#064e3b', '#34d399');
    const bSignBox = makeTransitLightbox(7.2, 1.4, 0.28, bSignTex, 0x34d399);
    bSignBox.position.set(0, 4.18, 1.92);
    const bSignBack = makeTransitLightbox(7.2, 1.4, 0.28, bSignTex, 0x34d399);
    bSignBack.position.set(0, 4.18, -1.92);
    for (const px of [-4.0, 0, 4.0]) {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 3.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.3 }),
      );
      p.position.set(px, 1.65, -1.4);
      this.busShelter.add(p);
    }
    this.busShelter.add(bRoof, bSignBox, bSignBack);
    this.busShelter.position.set(MAIN_BUS_ANCHOR.x - 4.2, 0, MAIN_BUS_ANCHOR.z);
    this.busShelter.rotation.y = Math.PI / 2;
    this.hubGroup.add(this.busShelter);

    // Cruise jetty hub prop (visible in main city at Vice Port Docks)
    this.cruiseJetty = new THREE.Group();
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.6, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }),
    );
    dock.position.y = 0.3;
    const archTex = makeSign('BHARAT SEA PORT', 'SAGARIKA LUXURY CRUISE', '#0c4a6e', '#38bdf8');
    const arch = makeTransitLightbox(7.4, 1.5, 0.32, archTex, 0x38bdf8);
    arch.position.set(0, 3.85, 0);
    for (const px of [-3.4, 3.4]) {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 3.4, 8),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }),
      );
      p.position.set(px, 1.7, 0);
      this.cruiseJetty.add(p);
    }
    this.cruiseJetty.add(dock, arch);
    this.cruiseJetty.position.set(MAIN_CRUISE_ANCHOR.x, 0, MAIN_CRUISE_ANCHOR.z);
    this.hubGroup.add(this.cruiseJetty);

    // Active vehicles
    this.bus = createVolvoBusRig();
    this.bus.root.position.set(MAIN_BUS_ANCHOR.x, 0, MAIN_BUS_ANCHOR.z);
    this.cruise = createCruiseShipRig();
    this.cruise.root.position.set(MAIN_CRUISE_ANCHOR.x + 8.5, -0.35, MAIN_CRUISE_ANCHOR.z + 10);
    this.root.add(this.hubGroup, this.bus.root, this.cruise.root);

    // Highway corridor at CRUISE_Y_BUS (scrolling dashes, lamps, trees, gantry & oncoming truck)
    this.busCorridor = new THREE.Group();
    this.busCorridor.position.y = CRUISE_Y_BUS;
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.4, 320),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }),
    );
    road.position.y = -0.2;
    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(180, 1.2, 320),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.95 }),
    );
    grass.position.y = -0.75;
    this.busCorridor.add(road, grass);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    for (let z = -140; z <= 140; z += 14) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 5.5), dashMat);
      dash.position.set(2.8, 0.04, z);
      this.busCorridor.add(dash);
      for (const sx of [-15, 15]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.2, 6), trunkMat);
        trunk.position.set(sx, 1.1, z);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.2, 7), treeMat);
        crown.position.set(sx, 4.6, z);
        this.busCorridor.add(trunk, crown);
      }
      if (Math.abs(z) % 28 === 0) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.8, 6), poleMat);
        pole.position.set(9.4, 3.4, z);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.35), lampMat);
        bulb.position.set(8.6, 6.6, z);
        this.busCorridor.add(pole, bulb);
      }
    }
    // Overhead NH-44 expressway signboard gantry
    const gantry = new THREE.Mesh(
      new THREE.BoxGeometry(20, 1.4, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x065f46 }),
    );
    gantry.position.set(0, 7.6, 48);
    this.busCorridor.add(gantry);

    // Oncoming highway Bharat truck on opposite lane (x = 5.8)
    this.busOncoming = new THREE.Group();
    const tCab = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.6, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 }),
    );
    tCab.position.set(0, 1.6, -2.6);
    const tCargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 3.0, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.48 }),
    );
    tCargo.position.set(0, 1.9, 1.8);
    for (const hx of [-0.75, 0.75]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.1), lampMat);
      hl.position.set(hx, 1.0, -3.85);
      this.busOncoming.add(hl);
    }
    this.busOncoming.add(tCab, tCargo);
    this.busOncoming.position.set(5.8, CRUISE_Y_BUS, 110);
    this.busOncoming.visible = false;
    this.busCorridor.visible = false;

    // Ocean corridor at CRUISE_Y_CRUISE with scrolling wave foam crests
    this.oceanCorridor = new THREE.Group();
    this.oceanCorridor.position.y = CRUISE_Y_CRUISE;
    const sea = new THREE.Mesh(
      new THREE.BoxGeometry(380, 2.0, 380),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.18, metalness: 0.55 }),
    );
    sea.position.y = -1.0;
    this.oceanCorridor.add(sea);
    const crestGeo = new THREE.BoxGeometry(9.5, 0.1, 0.85);
    const crestMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, depthWrite: false });
    for (let i = 0; i < 36; i++) {
      const cm = new THREE.Mesh(crestGeo, crestMat);
      const side = i % 2 === 0 ? -1 : 1;
      cm.position.set(side * (10 + ((i * 19) % 85)), 0.08, -140 + (i / 36) * 280);
      this.oceanCorridor.add(cm);
      this.oceanCrests.push(cm);
    }
    this.oceanCorridor.visible = false;

    this.corridorGroup.add(this.busCorridor, this.busOncoming, this.oceanCorridor);
    this.root.add(this.corridorGroup);

    // 4 pooled boarding NPC passengers
    const shirts = [0x0ea5e9, 0xf97316, 0xec4899, 0x10b981];
    for (let i = 0; i < 4; i++) {
      const rig = createNpcCharacter(shirts[i], 0x1e293b, i % 2 === 0 ? 0xc68642 : 0x8d5524, i % 2 === 1, textures);
      rig.group.visible = false;
      this.root.add(rig.group);
      this.passengers.push(rig);
    }

    scene.add(this.root);
  }

  public isActive(): boolean {
    return this.phase !== null;
  }

  public isCinematicActive(): boolean {
    return this.phase !== null && this.phase !== 'going_to_hub';
  }

  public isCruising(): boolean {
    return this.phase === 'cruising';
  }

  public getPhase(): TransitJourneyPhase | null {
    return this.phase;
  }

  public cycleViewMode(): TransitViewMode {
    const order: TransitViewMode[] = ['cabin', 'window', 'helm', 'outside'];
    const idx = order.indexOf(this.viewMode);
    this.viewMode = order[(idx + 1) % order.length];
    return this.viewMode;
  }

  public triggerControl(action: TransitControlAction): string | null {
    if (!this.ticket) return null;
    const isBus = this.ticket.mode === 'bus';
    const dest = getStateTravelMeta(this.ticket.toStateId).cityLabel;
    const parked = this.phase === 'ticket_queue' || this.phase === 'boarding' || this.phase === 'deboarding';

    if (action === 'horn') {
      this.cb.onHorn(this.ticket.mode);
      return isBus ? 'Volvo Air-Horn' : 'Sagarika Ship Foghorn';
    }
    if (action === 'throttle') {
      this.throttleLevel = ((this.throttleLevel + 1) % 3) as 0 | 1 | 2;
      if (isBus) return `Cruise: ${this.throttleLevel === 0 ? '85' : this.throttleLevel === 1 ? '110' : '135'} KM/H`;
      return `Engine: ${this.throttleLevel === 0 ? 'Half Ahead' : this.throttleLevel === 1 ? 'Full Ahead' : 'Flank 28 KT'}`;
    }
    if (action === 'lights') {
      this.lightsOn = !this.lightsOn;
      return isBus ? `Headlights ${this.lightsOn ? 'ON' : 'OFF'}` : `Searchlights ${this.lightsOn ? 'ON' : 'OFF'}`;
    }
    if (action === 'wipers') {
      this.wipersOn = !this.wipersOn;
      return isBus ? `Wipers ${this.wipersOn ? 'ON' : 'OFF'}` : `Deck Lights ${this.wipersOn ? 'PARTY' : 'STD'}`;
    }
    if (action === 'special') {
      this.specialOn = !this.specialOn;
      if (isBus && this.specialOn && parked) this.cb.onBrakeHiss?.();
      return isBus
        ? parked
          ? `Air-Kneel ${this.specialOn ? 'LOWERED' : 'LEVEL'}`
          : `Hazard Flashers ${this.specialOn ? 'ON' : 'OFF'}`
        : `Radar Sweep ${this.specialOn ? 'FAST' : 'STD'}`;
    }
    if (action === 'doors') {
      if (!parked) return isBus ? 'Doors locked while moving' : 'Gangway stowed at sea';
      this.doorsOpen = !this.doorsOpen;
      this.cb.onDoorBeep?.();
      this.cb.onBrakeHiss?.();
      return isBus ? `Door & Luggage ${this.doorsOpen ? 'OPEN' : 'CLOSED'}` : `Gangway ${this.doorsOpen ? 'DEPLOYED' : 'STOWED'}`;
    }
    if (action === 'announce') {
      const line = isBus
        ? `Yatriyon ka swagat hai. Bharat Volvo AC Sleeper ${Math.round(this.speedKmh)} kilometer prati ghanta ki speed se ${dest} ja rahi hai. Seatbelt bandhe rakhein.`
        : `Attention all guests aboard Sagarika Luxury Cruise. We are sailing smoothly towards ${dest} at ${this.speedKnots.toFixed(1)} knots. Enjoy the ocean breeze on the sun deck.`;
      this.announcement = isBus ? `PA: Cruising to ${dest} · AC 22°C` : `Captain PA: Sailing to ${dest}`;
      this.cb.onVoiceAnnouncement?.(line, 'high');
      return isBus ? 'Driver PA Announcement' : 'Captain PA Announcement';
    }
    return null;
  }

  public setWorldContext(isMainCity: boolean, isIndoors: boolean): void {
    this.isMainCity = isMainCity;
    if (!this.isCinematicActive()) {
      const showMainHubs = isMainCity && !isIndoors;
      this.hubGroup.visible = showMainHubs;
      this.bus.root.visible = showMainHubs;
      this.cruise.root.visible = showMainHubs;
      if (showMainHubs) {
        this.bus.root.position.set(MAIN_BUS_ANCHOR.x, 0, MAIN_BUS_ANCHOR.z);
        this.bus.root.rotation.set(0, MAIN_BUS_ANCHOR.heading, 0);
        this.cruise.root.position.set(MAIN_CRUISE_ANCHOR.x + 8.5, -0.35, MAIN_CRUISE_ANCHOR.z + 10);
        this.cruise.root.rotation.set(0, 0, 0);
      }
    }
  }

  public getParkedColliders(): ColliderBox[] {
    if (!this.isMainCity || this.isCinematicActive()) return [];
    return [
      {
        minX: MAIN_BUS_ANCHOR.x - 1.5,
        maxX: MAIN_BUS_ANCHOR.x + 1.5,
        minZ: MAIN_BUS_ANCHOR.z - 6.4,
        maxZ: MAIN_BUS_ANCHOR.z + 6.4,
        minY: 0,
        maxY: 3.6,
        label: 'volvo_bus',
      },
    ];
  }

  public startJourney(
    mode: TransitMode,
    fromStateId: string,
    toStateId: string,
    isMainCity: boolean,
    startAtHub: boolean,
  ): void {
    this.isMainCity = isMainCity;
    const toMeta = getStateTravelMeta(toStateId);
    const num = 100 + Math.floor(Math.random() * 890);
    this.ticket = {
      mode,
      serviceCode: mode === 'bus' ? `VB-${num}` : `SG-${num}`,
      serviceName: mode === 'bus' ? 'Bharat Volvo AC Sleeper' : 'Sagarika Luxury Cruise',
      fromStateId,
      toStateId,
      bayLabel: mode === 'bus' ? 'Bay 02' : 'Jetty 01',
      seatLabel: mode === 'bus' ? `L-${1 + (num % 24)}` : `Deck 4 · C${1 + (num % 18)}`,
    };
    this.worldSwapped = false;
    this.fadeAlpha = 0;
    this.boardedCount = 0;
    this.viewMode = 'outside';
    this.throttleLevel = 1;
    this.doorsOpen = true;
    this.specialOn = mode === 'bus';
    this.arrivalHissed = false;
    this.hubAnchor =
      mode === 'bus'
        ? isMainCity
          ? { ...MAIN_BUS_ANCHOR }
          : { ...BIOME_BUS_ANCHOR }
        : isMainCity
          ? { ...MAIN_CRUISE_ANCHOR }
          : { ...BIOME_CRUISE_ANCHOR };

    if (startAtHub) {
      this.enterPhase('ticket_queue');
    } else {
      this.phase = 'going_to_hub';
      this.phaseTimer = 0;
      this.announcement =
        mode === 'bus'
          ? `Head to ISBT Volvo Stand for ${toMeta.cityLabel}`
          : `Head to Bharat Sea Port for ${toMeta.cityLabel}`;
      this.cb.onAnnouncement(
        mode === 'bus' ? 'ISBT Desk' : 'Port Authority',
        `${this.ticket.serviceName} Booked`,
        this.announcement,
      );
      this.cb.onVoice(mode, toMeta.cityLabel, 'ticket');
    }
    this.cb.onTicketBeep();
  }

  private enterPhase(next: TransitJourneyPhase): void {
    this.phase = next;
    this.phaseTimer = 0;
    if (!this.ticket) return;
    const toMeta = getStateTravelMeta(this.ticket.toStateId);
    const isBus = this.ticket.mode === 'bus';

    if (next === 'ticket_queue') {
      this.doorsOpen = true;
      this.specialOn = isBus;
      this.announcement = `Checking ticket for ${toMeta.cityLabel} (${this.ticket.serviceCode})...`;
      this.cb.onTicketBeep();
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'ticket');
    } else if (next === 'boarding') {
      this.doorsOpen = true;
      this.announcement = `Boarding at ${this.ticket.bayLabel} · Seat ${this.ticket.seatLabel}`;
      this.cb.onDoorBeep?.();
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'boarding');
    } else if (next === 'departing') {
      this.doorsOpen = false;
      this.specialOn = false;
      this.viewMode = 'cabin';
      this.announcement = isBus ? 'Departing ISBT onto NH-44...' : 'Casting off towards open sea...';
      this.cb.onDoorBeep?.();
      if (isBus) this.cb.onBrakeHiss?.();
      this.cb.onHorn(this.ticket.mode);
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'departing');
    } else if (next === 'cruising') {
      this.announcement = isBus
        ? 'Cruising NH Expressway · AC 22°C'
        : `Sailing to ${toMeta.cityLabel} · Open Waters`;
    } else if (next === 'arriving') {
      this.arrivalHissed = false;
      this.announcement = isBus ? `Pulling into ${toMeta.cityLabel} ISBT...` : `Docking at ${toMeta.cityLabel} Harbour...`;
      this.cb.onHorn(this.ticket.mode);
    } else if (next === 'deboarding') {
      this.doorsOpen = true;
      this.specialOn = isBus;
      this.viewMode = 'outside';
      this.announcement = `Welcome to ${toMeta.cityLabel}!`;
      this.cb.onDoorBeep?.();
      if (isBus) this.cb.onBrakeHiss?.();
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'arrived');
    }
  }

  public autoToHub(): void {
    if (this.phase === 'going_to_hub') this.enterPhase('ticket_queue');
  }

  public skipToArrival(): void {
    if (!this.ticket || !this.phase) return;
    if (!this.worldSwapped) {
      this.worldSwapped = true;
      this.cb.onSwapWorld(this.ticket.toStateId);
      const destMain = this.ticket.toStateId === 'delhi' || getStateTravelMeta(this.ticket.toStateId).biome === 'main';
      this.hubAnchor =
        this.ticket.mode === 'bus'
          ? destMain
            ? { ...MAIN_BUS_ANCHOR }
            : { ...BIOME_BUS_ANCHOR }
          : destMain
            ? { ...MAIN_CRUISE_ANCHOR }
            : { ...BIOME_CRUISE_ANCHOR };
    }
    this.finishArrival();
  }

  public cancel(): void {
    this.phase = null;
    this.ticket = null;
    this.fadeAlpha = 0;
    this.busCorridor.visible = false;
    this.busOncoming.visible = false;
    this.oceanCorridor.visible = false;
    for (const p of this.passengers) p.group.visible = false;
  }

  private finishArrival(): void {
    if (!this.ticket) return;
    const destId = this.ticket.toStateId;
    const spawnX = this.hubAnchor.x - 3.6;
    const spawnZ = this.hubAnchor.z + 2.5;
    this.cancel();
    this.cb.onArriveComplete(destId, spawnX, spawnZ, Math.PI / 2);
  }

  private animateBusRig(dt: number, isRaining: boolean, parked: boolean): void {
    const b = this.bus;
    const speedMs = this.speedKmh / 3.6;
    const wheelDelta = (speedMs / 0.55) * dt;
    for (const w of b.wheels) w.rotation.x += wheelDelta;

    const targetDoor = this.doorsOpen ? 1 : 0;
    this.doorAnim += (targetDoor - this.doorAnim) * (1 - Math.exp(-6.5 * dt));
    b.doorPivot.position.z = 5.15 - this.doorAnim * 0.92;
    b.doorPivot.position.x = -1.38 - Math.sin(this.doorAnim * Math.PI) * 0.14;
    b.luggagePivot.rotation.z = -(parked ? this.doorAnim * 1.15 : 0);

    const doorMoving = Math.abs(targetDoor - this.doorAnim) > 0.04;
    b.doorLedMat.color.setHex(
      doorMoving ? (Math.floor(this.elapsed * 8) % 2 === 0 ? 0xf59e0b : 0x451a03) : this.doorsOpen ? 0x10b981 : 0x064e3b,
    );

    const targetKneel = parked && this.specialOn ? 1 : 0;
    this.kneelAnim += (targetKneel - this.kneelAnim) * (1 - Math.exp(-5 * dt));
    const speedNorm = clamp(this.speedKmh / 120, 0, 1.2);
    b.bodyGroup.position.y = -this.kneelAnim * 0.16 + Math.sin(this.elapsed * (10 + speedNorm * 12)) * 0.024 * speedNorm;
    b.bodyGroup.rotation.z = this.kneelAnim * 0.055 + Math.sin(this.elapsed * 2.1) * 0.008 * speedNorm;

    const hazardFlash = (!parked && this.specialOn) || (parked && this.doorsOpen);
    b.hazardMat.color.setHex(hazardFlash && Math.floor(this.elapsed * 3.2) % 2 === 0 ? 0xf59e0b : 0x451a03);
    for (const c of b.headlightCones) c.visible = this.lightsOn;

    const wipeActive = this.wipersOn || isRaining;
    if (wipeActive) {
      this.wiperPhase += dt * (isRaining ? 4.8 : 3.2);
      const sw = 0.06 + (Math.sin(this.wiperPhase) * 0.5 + 0.5) * 1.18;
      for (const wp of b.wipers) wp.rotation.z = sw;
    } else {
      for (const wp of b.wipers) wp.rotation.z += (0.06 - wp.rotation.z) * (1 - Math.exp(-7 * dt));
    }

    b.steeringWheel.rotation.z = Math.sin(this.elapsed * 1.4) * 0.12 * speedNorm;
    for (let i = 0; i < b.paxHeads.length; i++) {
      b.paxHeads[i].rotation.z = Math.sin(this.elapsed * 2.2 + i * 1.1) * (0.04 + speedNorm * 0.05);
    }

    if (this.elapsed - this.lastDashAt >= 0.2 || this.lastDashAt < 0) {
      this.lastDashAt = this.elapsed;
      const dest = this.ticket ? getStateTravelMeta(this.ticket.toStateId).cityLabel : 'ISBT';
      drawBusDash(b.dashCtx, dest, this.speedKmh, this.doorsOpen, this.specialOn && parked, hazardFlash, this.elapsed);
      b.dashTex.needsUpdate = true;
    }
  }

  private animateCruiseRig(dt: number, docked: boolean): void {
    const c = this.cruise;
    const radarSpeed = this.specialOn ? 5.2 : 2.1;
    c.radars[0].rotation.y += dt * radarSpeed;
    c.radars[1].rotation.y -= dt * radarSpeed * 1.4;
    c.helmWheel.rotation.z = Math.sin(this.elapsed * 0.75) * 0.32;

    const targetGang = docked && this.doorsOpen ? 0.34 : -1.25;
    c.gangwayPivot.rotation.z += (targetGang - c.gangwayPivot.rotation.z) * (1 - Math.exp(-5 * dt));

    c.deckLedMat.color.setHex(
      this.wipersOn ? (Math.floor(this.elapsed * 2.5) % 2 === 0 ? 0xf472b6 : 0x38bdf8) : 0xfde68a,
    );
    for (const sc of c.searchCones) sc.visible = this.lightsOn;

    // Billowing funnel smoke puffs
    const moving = this.speedKnots > 1.5;
    for (const sp of c.smokePuffs) {
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.life = 0;
        sp.mesh.position.set((Math.random() - 0.5) * 0.6, 11.4, -2.6 + (Math.random() - 0.5) * 0.6);
        sp.vx = (Math.random() - 0.5) * 0.7;
        sp.vy = 1.9 + Math.random() * 0.9;
        sp.vz = moving ? -4.8 - this.speedKnots * 0.22 : -0.9;
      }
      const u = sp.life / sp.maxLife;
      sp.mesh.visible = true;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      const sc = 0.7 + u * 2.9;
      sp.mesh.scale.set(sc, sc * 0.78, sc * 1.25);
    }

    // Trailing white V-shaped ocean wake foam puffs
    for (const wp of c.wakePuffs) {
      if (!moving) {
        wp.mesh.visible = false;
        continue;
      }
      wp.life += dt;
      if (wp.life >= wp.maxLife) {
        wp.life = 0;
      }
      const u = wp.life / wp.maxLife;
      wp.mesh.visible = true;
      wp.mesh.position.set(wp.side * (wp.xOff + u * 7.8), 0.35, -12.0 - u * (24 + this.speedKnots * 0.8));
      wp.mesh.rotation.y = wp.side * -0.26;
      const sx = 0.9 + u * 2.6;
      const sz = 1.0 + u * 2.2;
      wp.mesh.scale.set(sx, 1, sz);
    }

    if (this.elapsed - this.lastDashAt >= 0.16 || this.lastDashAt < 0) {
      this.lastDashAt = this.elapsed;
      const dest = this.ticket ? getStateTravelMeta(this.ticket.toStateId).cityLabel : 'HARBOUR';
      drawCruiseHelm(c.helmCtx, dest, this.speedKnots, this.doorsOpen && docked, this.wipersOn, this.elapsed);
      c.helmTex.needsUpdate = true;
    }
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    playerRig: CharacterRig | null,
    playerPosOut: THREE.Vector3,
    isRaining = false,
  ): boolean {
    const step = Math.min(dt, 0.08);
    this.elapsed += step;

    // Gentle docked animations (radar spin & funnel smoke) even when idle in city
    if (!this.phase || !this.ticket) {
      if (this.isMainCity && this.cruise.root.visible) {
        this.speedKnots = 0;
        this.cruise.radars[0].rotation.y += step * 1.6;
        this.cruise.radars[1].rotation.y -= step * 2.2;
        this.cruise.hullGroup.rotation.z = Math.sin(this.elapsed * 0.9) * 0.015;
      }
      return false;
    }

    this.phaseTimer += step;
    const isBus = this.ticket.mode === 'bus';
    const veh = isBus ? this.bus.root : this.cruise.root;
    const other = isBus ? this.cruise.root : this.bus.root;
    const throttleMult = this.throttleLevel === 0 ? 0.78 : this.throttleLevel === 2 ? 1.24 : 1.0;

    if (this.phase === 'going_to_hub') {
      this.distToHub = Math.hypot(playerX - this.hubAnchor.x, playerZ - this.hubAnchor.z);
      if (this.distToHub < 8.0) this.enterPhase('ticket_queue');
      return false;
    }

    this.hubGroup.visible = this.phase !== 'cruising' && this.isMainCity;
    veh.visible = true;
    other.visible = false;
    this.busCorridor.visible = this.phase === 'cruising' && isBus;
    this.busOncoming.visible = this.phase === 'cruising' && isBus;
    this.oceanCorridor.visible = this.phase === 'cruising' && !isBus;

    const ax = this.hubAnchor.x;
    const az = this.hubAnchor.z;
    const parked = this.phase === 'ticket_queue' || this.phase === 'boarding' || this.phase === 'deboarding';

    if (this.phase === 'ticket_queue') {
      this.speedKmh = 0;
      this.speedKnots = 0;
      const t = clamp(this.phaseTimer / 2.2, 0, 1);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az);
      veh.rotation.set(0, 0, 0);
      for (let i = 0; i < this.passengers.length; i++) {
        const p = this.passengers[i];
        p.group.visible = true;
        p.group.position.set(ax - 3.2, 0, az - 4.0 + i * 1.45 + t * 0.8);
        p.group.rotation.y = 0;
        animateWalker(p, this.phaseTimer * 6 + i, true);
      }
      playerPosOut.set(ax - 3.2, 0, az - 4.0 + 4 * 1.45 + t * 0.8);
      if (playerRig) {
        playerRig.group.visible = true;
        playerRig.group.rotation.y = Math.PI / 2;
      }
      this.cb.onPlayerWalk?.(true, step);
      if (t >= 1) this.enterPhase('boarding');
    } else if (this.phase === 'boarding') {
      this.speedKmh = 0;
      this.speedKnots = 0;
      const t = clamp(this.phaseTimer / 2.8, 0, 1);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az);
      let boarded = 0;
      for (let i = 0; i < this.passengers.length; i++) {
        const pt = clamp((t - i * 0.14) / 0.4, 0, 1);
        const p = this.passengers[i];
        if (pt >= 1) {
          p.group.visible = false;
          boarded++;
        } else {
          p.group.visible = true;
          p.group.position.set(lerp(ax - 3.2, ax + (isBus ? -1.1 : 4.2), pt), 0, az - 1 + i * 0.6);
          p.group.rotation.y = Math.PI / 2;
          animateWalker(p, this.phaseTimer * 7 + i, pt > 0);
        }
      }
      this.boardedCount = boarded + (t > 0.86 ? 1 : 0);
      const myT = clamp((t - 0.45) / 0.45, 0, 1);
      playerPosOut.set(lerp(ax - 3.2, ax + (isBus ? -1.1 : 4.2), myT), 0, az + 1.6);
      if (playerRig) {
        playerRig.group.visible = myT < 0.96;
        playerRig.group.rotation.y = Math.PI / 2;
      }
      this.cb.onPlayerWalk?.(myT > 0 && myT < 0.96, step);
      if (t >= 1) this.enterPhase('departing');
    } else if (this.phase === 'departing') {
      const t = clamp(this.phaseTimer / 2.8, 0, 1);
      for (const p of this.passengers) p.group.visible = false;
      if (playerRig) playerRig.group.visible = false;
      this.speedKmh = isBus ? easeInOut(t) * 68 * throttleMult : 0;
      this.speedKnots = isBus ? 0 : easeInOut(t) * 14 * throttleMult;
      const move = easeInOut(t) * (isBus ? 30 : 24);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35 + Math.sin(this.phaseTimer * 2.5) * 0.14, az + move);
      playerPosOut.copy(veh.position);
      this.fadeAlpha = t > 0.7 ? clamp((t - 0.7) / 0.3, 0, 1) : 0;
      if (t >= 1) this.enterPhase('cruising');
    } else if (this.phase === 'cruising') {
      const dur = 6.8 / (0.85 + throttleMult * 0.15);
      const t = clamp(this.phaseTimer / dur, 0, 1);
      if (playerRig) playerRig.group.visible = false;
      this.speedKmh = isBus ? 110 * throttleMult : 0;
      this.speedKnots = isBus ? 0 : 22 * throttleMult;
      const cy = isBus ? CRUISE_Y_BUS : CRUISE_Y_CRUISE;
      if (isBus) {
        this.highwayScroll = (this.highwayScroll + step * (this.speedKmh / 3.6) * 1.15) % 28;
        this.busCorridor.position.z = -this.highwayScroll;
        this.oncomingZ -= step * (48 + this.speedKmh * 0.25);
        if (this.oncomingZ < -120) this.oncomingZ = 140;
        this.busOncoming.position.set(5.8, cy, this.oncomingZ);
        veh.position.set(0, cy, 0);
        veh.rotation.set(0, 0, 0);
      } else {
        for (const cm of this.oceanCrests) {
          cm.position.z -= step * (14 + this.speedKnots * 0.65);
          if (cm.position.z < -140) cm.position.z += 280;
        }
        veh.position.set(0, cy - 0.2 + Math.sin(this.elapsed * 1.9) * 0.26, 0);
        veh.rotation.set(Math.sin(this.elapsed * 1.35) * 0.014, 0, Math.sin(this.elapsed * 1.05) * 0.028);
      }
      playerPosOut.copy(veh.position);

      this.fadeAlpha = t < 0.14 ? 1 - t / 0.14 : t > 0.84 ? (t - 0.84) / 0.16 : 0;

      if (t >= 0.5 && !this.worldSwapped) {
        this.worldSwapped = true;
        this.cb.onSwapWorld(this.ticket.toStateId);
        const destMain =
          this.ticket.toStateId === 'delhi' || getStateTravelMeta(this.ticket.toStateId).biome === 'main';
        this.hubAnchor = isBus
          ? destMain
            ? { ...MAIN_BUS_ANCHOR }
            : { ...BIOME_BUS_ANCHOR }
          : destMain
            ? { ...MAIN_CRUISE_ANCHOR }
            : { ...BIOME_CRUISE_ANCHOR };
      }
      if (t >= 1) this.enterPhase('arriving');
    } else if (this.phase === 'arriving') {
      const t = clamp(this.phaseTimer / 2.4, 0, 1);
      this.fadeAlpha = t < 0.28 ? 1 - t / 0.28 : 0;
      if (playerRig) playerRig.group.visible = false;
      this.speedKmh = isBus ? (1 - easeInOut(t)) * 62 : 0;
      this.speedKnots = isBus ? 0 : (1 - easeInOut(t)) * 12;
      if (isBus && !this.arrivalHissed && t > 0.72) {
        this.arrivalHissed = true;
        this.cb.onBrakeHiss?.();
      }
      const offset = lerp(isBus ? -24 : -18, 0, easeInOut(t));
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az + offset);
      veh.rotation.set(0, 0, 0);
      playerPosOut.copy(veh.position);
      if (t >= 1) this.enterPhase('deboarding');
    } else {
      // deboarding
      this.speedKmh = 0;
      this.speedKnots = 0;
      const t = clamp(this.phaseTimer / 1.8, 0, 1);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az);
      playerPosOut.set(lerp(ax + (isBus ? -1.1 : 4.2), ax - 3.6, t), 0, az + 2.0);
      if (playerRig) {
        playerRig.group.visible = true;
        playerRig.group.rotation.y = -Math.PI / 2;
      }
      this.cb.onPlayerWalk?.(true, step);
      if (t >= 1) this.finishArrival();
    }

    if (isBus) this.animateBusRig(step, isRaining, parked);
    else this.animateCruiseRig(step, parked);

    return true;
  }

  public updateCamera(camera: THREE.PerspectiveCamera, dt: number, yawOffset = 0, pitchOffset = 0): boolean {
    if (!this.isCinematicActive() || !this.ticket) return false;
    const isBus = this.ticket.mode === 'bus';
    const veh = isBus ? this.bus.root : this.cruise.root;
    const vx = veh.position.x;
    const vy = veh.position.y;
    const vz = veh.position.z;
    const allowInside = this.phase === 'departing' || this.phase === 'cruising' || this.phase === 'arriving';
    const mode: TransitViewMode = allowInside ? this.viewMode : 'outside';

    const rumble = isBus
      ? clamp(this.speedKmh / 120, 0, 1.2) * 0.022
      : clamp(this.speedKnots / 24, 0, 1.2) * 0.02;
    _shakeVec.set(
      Math.sin(this.elapsed * (isBus ? 17 : 2.1)) * rumble,
      Math.cos(this.elapsed * (isBus ? 23 : 1.7)) * rumble * 0.85,
      0,
    );

    if (mode !== 'outside') {
      if (camera.near !== 0.08) {
        camera.near = 0.08;
        camera.updateProjectionMatrix();
      }
      let ex = 0;
      let ey = 2.4;
      let ez = 0;
      let baseYaw = 0; // looking toward +Z (forward)
      if (isBus) {
        if (mode === 'cabin') {
          ex = -0.68;
          ey = 2.38;
          ez = -0.8;
          baseYaw = 0.08;
        } else if (mode === 'window') {
          ex = -1.1;
          ey = 2.48;
          ez = 0.2;
          baseYaw = -Math.PI * 0.42;
        } else {
          // driver cab
          ex = 0.62;
          ey = 2.38;
          ez = 4.65;
          baseYaw = 0;
        }
      } else {
        if (mode === 'cabin') {
          // Open sun deck overlooking pool & ocean
          ex = 1.6;
          ey = 8.45;
          ez = -5.4;
          baseYaw = 0.22;
        } else if (mode === 'window') {
          // Starboard rail view looking out at sea & wake
          ex = 3.2;
          ey = 5.2;
          ez = -2.0;
          baseYaw = -Math.PI * 0.56;
        } else {
          // Bridge helm
          ex = 0;
          ey = 8.38;
          ez = 3.65;
          baseYaw = 0;
        }
      }
      const yaw = baseYaw + clamp(yawOffset, -2.4, 2.4);
      const pitch = clamp(pitchOffset, -0.55, 0.55);
      _camGoal.set(vx + ex + _shakeVec.x, vy + ey + _shakeVec.y, vz + ez);
      camera.position.lerp(_camGoal, Math.min(1, dt * 16));
      _lookGoal.set(
        camera.position.x + Math.sin(yaw) * Math.cos(pitch) * 18,
        camera.position.y + Math.sin(pitch) * 18,
        camera.position.z + Math.cos(yaw) * Math.cos(pitch) * 18,
      );
      camera.lookAt(_lookGoal);
      return true;
    }

    if (this.phase === 'ticket_queue' || this.phase === 'boarding' || this.phase === 'deboarding') {
      _camGoal.set(vx - (isBus ? 11 : 19), vy + (isBus ? 5.2 : 8.5), vz + 8.5);
      _lookGoal.set(vx - (isBus ? 1 : 4), vy + 2.0, vz);
    } else if (this.phase === 'cruising') {
      _camGoal.set(vx - (isBus ? 9.5 : 22), vy + (isBus ? 4.4 : 11.2), vz + (isBus ? 8.5 : 14));
      _lookGoal.set(vx, vy + (isBus ? 2.1 : 4.6), vz + 1.5);
    } else {
      _camGoal.set(vx - (isBus ? 13 : 24), vy + (isBus ? 5.5 : 11), vz + 12);
      _lookGoal.set(vx, vy + 2.5, vz);
    }
    camera.position.lerp(_camGoal, Math.min(1, dt * 4.2));
    camera.lookAt(_lookGoal);
    return true;
  }

  public getHudState(): TransitJourneyHudState | null {
    if (!this.phase || !this.ticket) return null;
    const fromMeta = getStateTravelMeta(this.ticket.fromStateId);
    const toMeta = getStateTravelMeta(this.ticket.toStateId);
    const toInfo = getStateInfo(this.ticket.toStateId);
    const phaseMap: Record<TransitJourneyPhase, { label: string; pct: number }> = {
      going_to_hub: { label: 'Go to Stand', pct: 8 },
      ticket_queue: { label: 'Ticket Check', pct: 22 },
      boarding: { label: 'Boarding', pct: 38 },
      departing: { label: 'Departing', pct: 52 },
      cruising: { label: this.ticket.mode === 'bus' ? 'On Highway' : 'At Sea', pct: 74 },
      arriving: { label: 'Arriving', pct: 90 },
      deboarding: { label: 'Deboarding', pct: 98 },
    };
    const meta = phaseMap[this.phase];
    const canToggleView = this.phase === 'departing' || this.phase === 'cruising' || this.phase === 'arriving';
    const isBus = this.ticket.mode === 'bus';
    return {
      mode: this.ticket.mode,
      serviceCode: this.ticket.serviceCode,
      serviceName: this.ticket.serviceName,
      hubLabel: isBus ? 'ISBT Bus Stand' : 'Bharat Sea Port',
      fromStateId: this.ticket.fromStateId,
      fromCode: fromMeta.iata,
      fromCity: fromMeta.cityLabel,
      toStateId: this.ticket.toStateId,
      toCode: toMeta.iata,
      toCity: toMeta.cityLabel,
      toLandmark: toInfo.landmark,
      toBiomeLabel: BIOME_LABELS[toMeta.biome] ?? 'Bharat',
      bayLabel: this.ticket.bayLabel,
      seatLabel: this.ticket.seatLabel,
      phase: this.phase,
      statusText: meta.label,
      announcement: this.announcement,
      distanceToHubM: Math.round(this.distToHub),
      boardedCount: this.boardedCount,
      totalPassengers: 5,
      progressPct: meta.pct,
      canSkip: this.phase !== 'going_to_hub',
      canAutoToHub: this.phase === 'going_to_hub',
      canCancel: this.phase === 'going_to_hub' || this.phase === 'ticket_queue',
      fadeAlpha: this.fadeAlpha,
      viewMode: canToggleView ? this.viewMode : 'outside',
      isInsideView: canToggleView && this.viewMode !== 'outside',
      canToggleView,
      speedKmh: isBus ? Math.round(this.speedKmh) : undefined,
      speedKnots: isBus ? undefined : Number(this.speedKnots.toFixed(1)),
      throttleLevel: this.throttleLevel,
      lightsOn: this.lightsOn,
      wipersOn: this.wipersOn,
      doorsOpen: this.doorsOpen,
      specialOn: this.specialOn,
    };
  }

  public dispose(): void {
    this.cancel();
    this.bus.dashTex.dispose();
    this.cruise.helmTex.dispose();
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
          m.dispose();
        }
      }
    });
    this.root.removeFromParent();
  }
}
