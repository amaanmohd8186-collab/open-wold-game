import * as THREE from 'three';
import { getSoftCumulusCloudTexture } from './cloudTexture';
import { CharacterRig, createNpcCharacter } from './models';
import { ProceduralTextureSet } from './textures';
import type { WeatherType } from './types';

const _dummy = new THREE.Object3D();
const _cloudCol = new THREE.Color();

interface CloudCluster {
  group: THREE.Group;
  x: number;
  y: number;
  z: number;
  speed: number;
}

interface TrackDecal {
  active: boolean;
  x: number;
  y: number;
  z: number;
  heading: number;
  life: number;
  maxLife: number;
  isTire: boolean;
}

interface MistPuff {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  baseScale: number;
}

interface CityAnimal {
  kind: 'cow' | 'dog' | 'dolphin';
  group: THREE.Group;
  legs: THREE.Object3D[];
  head?: THREE.Object3D;
  tail?: THREE.Object3D;
  cx: number;
  cz: number;
  radius: number;
  angle: number;
  speed: number;
  phase: number;
}

export interface WorldMotionUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isIndoors: boolean;
  isColdBiome: boolean;
  isSnowyOrSandySurface: boolean;
  timeOfDayHours: number;
  weather: WeatherType;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  playerSpeed: number;
  isDriving: boolean;
  isGrounded: boolean;
  isSwimming: boolean;
  getSurfaceHeight: (x: number, z: number) => number;
  coldNpcAnchors?: Array<{ x: number; y: number; z: number }>;
  waterfallMistOrigins?: Array<{ x: number; y: number; z: number }>;
}

function makeSimpleSign(title: string, sub: string, bg: string, fg: string, border: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 38px system-ui, sans-serif';
    ctx.fillText(title, 256, sub ? 48 : 64, 470);
    if (sub) {
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText(sub, 256, 90, 470);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Adds living Indian street life, new main-city destinations, animated city wildlife,
 * and universal sky/surface realism (drifting 3D clouds, footprints & tire tracks,
 * cold breath mist, waterfall spray, and drifting leaves / snow gusts).
 */
export class WorldMotionRealism {
  private readonly cityGroup = new THREE.Group();
  private readonly fxGroup = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private readonly clouds: CloudCluster[] = [];
  private readonly cloudMat: THREE.MeshLambertMaterial;
  private readonly flappingAwnings: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  private readonly seatedNpcs: Array<{ rig: CharacterRig; phase: number }> = [];
  private readonly cityAnimals: CityAnimal[] = [];
  private readonly fuelCar: THREE.Group;
  private readonly fuelCarWheels: THREE.Object3D[] = [];
  private readonly fuelBlinkMat: THREE.MeshBasicMaterial;
  private readonly fuelAttendant: CharacterRig;
  private fuelCycle = 0;

  private readonly trackMesh: THREE.InstancedMesh;
  private readonly tracks: TrackDecal[] = [];
  private trackCursor = 0;
  private trackDistAccum = 0;
  private stepFootSide = 1;

  private readonly breathMesh: THREE.InstancedMesh;
  private readonly breaths: MistPuff[] = [];
  private breathCursor = 0;
  private breathTimer = 0;
  private npcBreathTimer = 0;

  private readonly mistMesh: THREE.InstancedMesh;
  private readonly mists: MistPuff[] = [];

  private readonly leafMesh: THREE.InstancedMesh;
  private readonly leafMat: THREE.MeshStandardMaterial;
  private readonly leafData: Array<{ x: number; y: number; z: number; phase: number; speed: number }> = [];

  constructor(mainWorldGroup: THREE.Group, scene: THREE.Scene, textures: ProceduralTextureSet) {
    const track = <T extends { dispose: () => void }>(r: T): T => {
      this.disposables.push(r);
      return r;
    };

    // 1. Main City: Sabzi Mandi (Swades Gaon forecourt x=-124, z=-92)
    const mandi = new THREE.Group();
    mandi.position.set(-124, 0, -92);
    const woodMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
    const vegCols = [0xef4444, 0x22c55e, 0xfacc15, 0xf97316, 0xa855f7, 0x84cc16];
    const awnCols = [0xdc2626, 0x0284c7, 0x16a34a, 0xea580c, 0xeab308];
    const mandiTex = track(makeSimpleSign('SWADES SABZI MANDI', 'FRESH MARKET · FRUITS & CHAI', '#14532d', '#fef08a', '#f97316'));
    const archMat = track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 }));
    for (const sx of [-9.5, 9.5]) {
      const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 4.6, 0.65)), archMat);
      p.position.set(sx, 2.3, 4.2);
      mandi.add(p);
    }
    const mandiFaceMat = track(new THREE.MeshBasicMaterial({ map: mandiTex }));
    const signBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(18.5, 1.8, 0.34)),
      [archMat, archMat, archMat, archMat, mandiFaceMat, mandiFaceMat],
    );
    signBoard.position.set(0, 4.4, 4.2);
    mandi.add(signBoard);

    const crateGeo = track(new THREE.BoxGeometry(0.85, 0.45, 0.72));
    for (let i = 0; i < 5; i++) {
      const sx = (i - 2) * 3.8;
      const sg = new THREE.Group();
      sg.position.set(sx, 0, 0);
      const table = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 0.88, 1.65)), woodMat);
      table.position.y = 0.44;
      sg.add(table);
      for (let p of [-1.45, 1.45]) {
        const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 5)), woodMat);
        pole.position.set(p, 1.38, -0.7);
        const poleF = pole.clone();
        poleF.position.z = 0.7;
        sg.add(pole, poleF);
      }
      const awn = new THREE.Mesh(
        track(new THREE.BoxGeometry(3.35, 0.08, 2.25)),
        track(new THREE.MeshStandardMaterial({ color: awnCols[i % awnCols.length], roughness: 0.78 })),
      );
      awn.position.set(0, 2.82, 0.12);
      awn.rotation.x = 0.18;
      sg.add(awn);
      this.flappingAwnings.push({ mesh: awn, phase: i * 1.15 });
      for (let c = 0; c < 3; c++) {
        const crate = new THREE.Mesh(
          crateGeo,
          track(new THREE.MeshStandardMaterial({ color: vegCols[(i + c) % vegCols.length], roughness: 0.82 })),
        );
        crate.position.set((c - 1) * 0.96, 1.1, 0.1);
        sg.add(crate);
      }
      // Warm dangling stall bulb
      const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 6, 6)), track(new THREE.MeshBasicMaterial({ color: 0xfef08a })));
      bulb.position.set(0, 2.52, 0.75);
      sg.add(bulb);
      mandi.add(sg);
    }
    this.cityGroup.add(mandi);

    // 2. Main City: Bharat Riverfront / Bayfront Promenade (x=94.5, z=10..42)
    const prom = new THREE.Group();
    prom.position.set(93.8, 0, 26);
    const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 }));
    const ironMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.75 }));
    const deck = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.24, 34)), stoneMat);
    deck.position.y = 0.12;
    deck.receiveShadow = true;
    prom.add(deck);
    const railTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.18, 34)), stoneMat);
    railTop.position.set(2.1, 1.05, 0);
    prom.add(railTop);
    const postGeo = track(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 6));
    const lampMat = track(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    for (let pz = -15; pz <= 15; pz += 3) {
      const bp = new THREE.Mesh(postGeo, stoneMat);
      bp.position.set(2.1, 0.56, pz);
      prom.add(bp);
      if (Math.abs(pz) % 9 === 0) {
        const lp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.09, 3.8, 6)), ironMat);
        lp.position.set(1.85, 1.9, pz);
        const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 8, 8)), lampMat);
        globe.position.set(1.85, 3.95, pz);
        prom.add(lp, globe);
      }
    }
    const promTex = track(makeSimpleSign('BHARAT RIVERFRONT', 'SUNSET PROMENADE', '#0f172a', '#38bdf8', '#facc15'));
    const pFaceMat = track(new THREE.MeshBasicMaterial({ map: promTex }));
    const pSign = new THREE.Mesh(
      track(new THREE.BoxGeometry(7.2, 1.35, 0.28)),
      [ironMat, ironMat, ironMat, ironMat, pFaceMat, pFaceMat],
    );
    pSign.position.set(0, 4.4, -16.8);
    prom.add(pSign);
    for (const sx of [-2.1, 2.1]) {
      const ap = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.6, 0.32)), ironMat);
      ap.position.set(sx, 2.3, -16.8);
      prom.add(ap);
    }
    // Benches & seated chatting NPCs enjoying the bay view
    const npcTops = [0x0ea5e9, 0xf43f5e, 0xf59e0b, 0x10b981];
    for (let i = 0; i < 4; i++) {
      const bz = -11 + i * 7.5;
      const bench = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.42, 2.1)), woodMat);
      bench.position.set(-0.6, 0.42, bz);
      prom.add(bench);
      const rig = createNpcCharacter(npcTops[i], 0x1e293b, 0xc68642, i % 2 === 0, textures);
      rig.group.position.set(-0.5, 0.08, bz);
      rig.group.rotation.y = Math.PI / 2;
      rig.hipGroup.position.y = 0.56;
      rig.leftThigh.rotation.x = -1.42;
      rig.rightThigh.rotation.x = -1.42;
      rig.leftShin.rotation.x = 1.38;
      rig.rightShin.rotation.x = 1.38;
      prom.add(rig.group);
      this.seatedNpcs.push({ rig, phase: i * 1.4 });
    }
    this.cityGroup.add(prom);

    // 3. Main City: Drive-Through South Expressway Underpass / Tunnel (x=-18, z=76)
    const tun = new THREE.Group();
    tun.position.set(-18, 0, 76);
    const concMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 }));
    const stripMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 }));
    for (const sz of [-6.8, 6.8]) {
      const wall = new THREE.Mesh(track(new THREE.BoxGeometry(20, 5.2, 1.35)), concMat);
      wall.position.set(0, 2.6, sz);
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(20.1, 0.28, 1.42)), stripMat);
      stripe.position.set(0, 1.05, sz);
      tun.add(wall, stripe);
    }
    const tunRoof = new THREE.Mesh(track(new THREE.BoxGeometry(20, 1.4, 15.2)), concMat);
    tunRoof.position.set(0, 5.65, 0);
    const grassTop = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 0.35, 14.6)), track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 })));
    grassTop.position.set(0, 6.45, 0);
    tun.add(tunRoof, grassTop);
    const tunLampMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    for (let lx = -7.2; lx <= 7.2; lx += 3.6) {
      const l = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.14, 2.4)), tunLampMat);
      l.position.set(lx, 4.88, 0);
      tun.add(l);
    }
    const tunTex = track(makeSimpleSign('SOUTH BAY UNDERPASS', 'CLEARANCE 5.0M · DIP HEADLIGHTS', '#0f172a', '#facc15', '#38bdf8'));
    const tunSignMat = track(new THREE.MeshBasicMaterial({ map: tunTex }));
    for (const dir of [-1, 1]) {
      const ts = new THREE.Mesh(
        track(new THREE.BoxGeometry(11.6, 1.35, 0.24)),
        [concMat, concMat, concMat, concMat, tunSignMat, tunSignMat],
      );
      ts.position.set(dir * 10.16, 5.65, 0);
      ts.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      tun.add(ts);
    }
    this.cityGroup.add(tun);

    // 4. Main City: Animated AI Refueling Car at RON Petrol Pump (46, 58)
    this.fuelCar = new THREE.Group();
    const fcBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 0.72, 3.8)), track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.35 })));
    fcBody.position.y = 0.68;
    const fcCab = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.62, 2.1)), track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 })));
    fcCab.position.set(0, 1.32, -0.15);
    this.fuelBlinkMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    for (const sz of [-1.92, 1.92]) {
      const bl = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.16, 0.08)), this.fuelBlinkMat);
      bl.position.set(0.68, 0.74, sz);
      this.fuelCar.add(bl);
    }
    const fwGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10));
    fwGeo.rotateZ(Math.PI / 2);
    const fwMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));
    for (const sx of [-0.9, 0.9]) {
      for (const sz of [-1.2, 1.2]) {
        const w = new THREE.Mesh(fwGeo, fwMat);
        w.position.set(sx, 0.34, sz);
        this.fuelCar.add(w);
        this.fuelCarWheels.push(w);
      }
    }
    this.fuelCar.add(fcBody, fcCab);
    this.fuelCar.rotation.y = Math.PI / 2;
    this.fuelCar.position.set(46, 0, 62.4);
    this.cityGroup.add(this.fuelCar);

    this.fuelAttendant = createNpcCharacter(0x2563eb, 0x0f172a, 0xc68642, false, textures);
    this.fuelAttendant.group.position.set(44.2, 0, 60.5);
    this.fuelAttendant.group.rotation.y = 0;
    this.cityGroup.add(this.fuelAttendant.group);

    // 5. Main City & Gaon Animated Wildlife (Cows, Street Dogs, Offshore Dolphins)
    const addCityAnimal = (kind: CityAnimal['kind'], cx: number, cz: number, radius: number, speed: number, phase: number) => {
      const g = new THREE.Group();
      const legs: THREE.Object3D[] = [];
      let head: THREE.Object3D | undefined;
      let tail: THREE.Object3D | undefined;
      if (kind === 'dolphin') {
        const dm = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.2 }));
        const body = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.28, 1.25, 6, 10)), dm);
        body.rotation.x = Math.PI / 2;
        const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.38, 0.34)), dm);
        fin.position.set(0, 0.32, 0);
        g.add(body, fin);
      } else {
        const sc = kind === 'cow' ? 0.9 : 0.42;
        const col = kind === 'cow' ? (phase % 2 === 0 ? 0xf5f5f4 : 0x78350f) : (phase % 2 === 0 ? 0xb45309 : 0x292524);
        const bm = track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }));
        const body = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.68, 1.44)), bm);
        body.position.y = 0.98;
        head = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.38, 0.5)), bm);
        head.position.set(0, 1.15, 0.88);
        tail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.03, 0.5, 5)), bm);
        tail.position.set(0, 0.95, -0.8);
        tail.rotation.x = kind === 'dog' ? -0.9 : 0.45;
        g.add(body, head, tail);
        const lGeo = track(new THREE.BoxGeometry(0.16, 0.68, 0.16));
        for (const [lx, lz] of [[-0.26, 0.5], [0.26, 0.5], [-0.26, -0.5], [0.26, -0.5]]) {
          const lp = new THREE.Group();
          lp.position.set(lx, 0.68, lz);
          const lm = new THREE.Mesh(lGeo, bm);
          lm.position.y = -0.34;
          lp.add(lm);
          g.add(lp);
          legs.push(lp);
        }
        g.scale.setScalar(sc);
      }
      this.cityGroup.add(g);
      this.cityAnimals.push({ kind, group: g, legs, head, tail, cx, cz, radius, angle: phase, speed, phase });
    };
    // 5 Cows in Swades Gaon
    for (let i = 0; i < 5; i++) addCityAnimal('cow', -146 + i * 10, -122 + (i % 2) * 14, 5.5, 0.18 + (i % 2) * 0.05, i);
    // 5 Friendly Street Dogs
    for (let i = 0; i < 5; i++) addCityAnimal('dog', i < 2 ? -124 + i * 9 : 88, i < 2 ? -86 : 16 + i * 6, 4.5, 0.46, i + 2);
    // 3 Leaping Dolphins in Vice Bay
    for (let i = 0; i < 3; i++) addCityAnimal('dolphin', 136 + i * 8, -4 + i * 14, 10, 0.48, i * 2.1);

    // 6. Universal Drifting Soft Fluffy Cumulus Clouds (no boxy spheres!)
    this.cloudMat = track(
      new THREE.MeshLambertMaterial({
        color: 0xffffff,
        map: getSoftCumulusCloudTexture(),
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const puffGeo = track(new THREE.PlaneGeometry(2.6, 1.35));
    puffGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 18; i++) {
      const cg = new THREE.Group();
      const puffs = 2;
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(puffGeo, this.cloudMat);
        const rx = 20 + ((i * 7 + p * 5) % 16);
        const rz = 16 + ((i * 3 + p * 9) % 14);
        m.scale.set(rx, 1, rz);
        m.position.set((p - 0.5) * 14, p * 2.2, ((p * 11) % 9) - 4);
        m.rotation.y = (i + p) * 0.65;
        cg.add(m);
      }
      const cx = ((i * 97) % 720) - 360;
      const cz = ((i * 173) % 720) - 360;
      const cy = 146 + (i % 6) * 11;
      cg.position.set(cx, cy, cz);
      this.fxGroup.add(cg);
      this.clouds.push({ group: cg, x: cx, y: cy, z: cz, speed: 1.8 + (i % 5) * 0.65 });
    }

    // 7. Pooled 3D Footprints & Tire Tracks (84 instanced thin 3D tread blocks)
    const trackGeo = track(new THREE.BoxGeometry(0.32, 0.036, 0.68));
    const trackMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, transparent: true, opacity: 0.48, depthWrite: false }));
    this.trackMesh = new THREE.InstancedMesh(trackGeo, trackMat, 84);
    this.trackMesh.frustumCulled = false;
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    for (let i = 0; i < 84; i++) {
      this.trackMesh.setMatrixAt(i, _dummy.matrix);
      this.tracks.push({ active: false, x: 0, y: -99, z: 0, heading: 0, life: 0, maxLife: 9, isTire: false });
    }
    this.fxGroup.add(this.trackMesh);

    // 8. Pooled Cold Breath Mist (28) & Waterfall Splash Mist (24)
    const puffMat = track(new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.36, depthWrite: false }));
    const smSphere = track(new THREE.SphereGeometry(0.18, 6, 5));
    this.breathMesh = new THREE.InstancedMesh(smSphere, puffMat, 28);
    this.breathMesh.frustumCulled = false;
    for (let i = 0; i < 28; i++) {
      this.breathMesh.setMatrixAt(i, _dummy.matrix);
      this.breaths.push({ active: false, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.1, baseScale: 0.8 });
    }
    this.fxGroup.add(this.breathMesh);

    const wfMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.32, depthWrite: false }));
    const wfSphere = track(new THREE.SphereGeometry(1.4, 7, 5));
    this.mistMesh = new THREE.InstancedMesh(wfSphere, wfMat, 24);
    this.mistMesh.frustumCulled = false;
    for (let i = 0; i < 24; i++) {
      this.mistMesh.setMatrixAt(i, _dummy.matrix);
      this.mists.push({ active: false, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: i * 0.1, maxLife: 2.2, baseScale: 1 });
    }
    this.fxGroup.add(this.mistMesh);

    // 9. Pooled 3D Drifting Leaves / Horizontal Cold Snow Gusts (42)
    const leafGeo = track(new THREE.BoxGeometry(0.28, 0.035, 0.16));
    this.leafMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78, transparent: true, opacity: 0.85 }));
    this.leafMesh = new THREE.InstancedMesh(leafGeo, this.leafMat, 42);
    this.leafMesh.frustumCulled = false;
    for (let i = 0; i < 42; i++) {
      this.leafData.push({
        x: ((i * 23) % 60) - 30,
        y: 1 + ((i * 7) % 14),
        z: ((i * 31) % 60) - 30,
        phase: i * 0.8,
        speed: 0.8 + (i % 5) * 0.35,
      });
      this.leafMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.fxGroup.add(this.leafMesh);

    mainWorldGroup.add(this.cityGroup);
    scene.add(this.fxGroup);
  }

  private spawnTrack(x: number, y: number, z: number, heading: number, isTire: boolean): void {
    const td = this.tracks[this.trackCursor];
    this.trackCursor = (this.trackCursor + 1) % this.tracks.length;
    td.active = true;
    td.x = x;
    td.y = y + 0.045;
    td.z = z;
    td.heading = heading;
    td.life = 0;
    td.maxLife = isTire ? 10.5 : 8.2;
    td.isTire = isTire;
  }

  private spawnBreath(x: number, y: number, z: number, heading: number): void {
    const bp = this.breaths[this.breathCursor];
    this.breathCursor = (this.breathCursor + 1) % this.breaths.length;
    bp.active = true;
    bp.x = x + Math.sin(heading) * 0.24;
    bp.y = y;
    bp.z = z + Math.cos(heading) * 0.24;
    bp.vx = Math.sin(heading) * 0.45 + (Math.random() - 0.5) * 0.14;
    bp.vy = 0.42;
    bp.vz = Math.cos(heading) * 0.45 + (Math.random() - 0.5) * 0.14;
    bp.life = 0;
    bp.maxLife = 1.05;
    bp.baseScale = 0.65;
  }

  public clearPools(): void {
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    for (let i = 0; i < this.tracks.length; i++) {
      this.tracks[i].active = false;
      this.trackMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.trackMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.breaths.length; i++) {
      this.breaths[i].active = false;
      this.breathMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.breathMesh.instanceMatrix.needsUpdate = true;
  }

  public update(input: WorldMotionUpdateInput): void {
    const {
      dt,
      elapsed,
      isMainOutdoor,
      isIndoors,
      isColdBiome,
      isSnowyOrSandySurface,
      timeOfDayHours,
      weather,
      playerX,
      playerY,
      playerZ,
      playerHeading,
      playerSpeed,
      isDriving,
      isGrounded,
      isSwimming,
      getSurfaceHeight,
      coldNpcAnchors,
      waterfallMistOrigins,
    } = input;

    this.cityGroup.visible = isMainOutdoor;
    this.fxGroup.visible = !isIndoors;
    if (isIndoors) return;

    // 1. Drifting 3D Clouds (tinted by time of day & weather)
    const h = ((timeOfDayHours % 24) + 24) % 24;
    if (weather === 'storm') _cloudCol.setHex(0x475569);
    else if (weather === 'rain') _cloudCol.setHex(0x94a3b8);
    else if (h < 5.5 || h >= 20) _cloudCol.setHex(0x334155);
    else if (h < 7.8 || (h >= 17.0 && h < 20)) _cloudCol.setHex(0xfed7aa);
    else _cloudCol.setHex(0xffffff);
    this.cloudMat.color.lerp(_cloudCol, 1 - Math.exp(-2 * dt));
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed * (weather === 'storm' ? 2.4 : 1) * dt;
      if (c.x - playerX > 420) c.x -= 840;
      else if (c.x - playerX < -420) c.x += 840;
      if (c.z - playerZ > 420) c.z -= 840;
      else if (c.z - playerZ < -420) c.z += 840;
      c.group.position.set(c.x, c.y, c.z);
    }

    // 2. Main City Street Life, Petrol Pump AI Car & Wildlife
    if (isMainOutdoor) {
      for (let i = 0; i < this.flappingAwnings.length; i++) {
        const fa = this.flappingAwnings[i];
        fa.mesh.rotation.x = 0.18 + Math.sin(elapsed * 3.6 + fa.phase) * 0.055;
      }
      for (let i = 0; i < this.seatedNpcs.length; i++) {
        const sn = this.seatedNpcs[i];
        sn.rig.headGroup.rotation.y = Math.sin(elapsed * 1.15 + sn.phase) * 0.25;
        sn.rig.rightShoulder.rotation.x = -0.3 + Math.sin(elapsed * 2.0 + sn.phase) * 0.12;
      }
      // Petrol pump AI car cycle: 0..3.5 pull in, 3.5..8.5 refuel, 8.5..12 drive out
      this.fuelCycle = (this.fuelCycle + dt) % 12;
      let fx = 46;
      let rolling = false;
      if (this.fuelCycle < 3.5) {
        const t = this.fuelCycle / 3.5;
        const ease = 1 - (1 - t) * (1 - t);
        fx = 31 + ease * 15;
        rolling = true;
      } else if (this.fuelCycle > 8.5) {
        const t = (this.fuelCycle - 8.5) / 3.5;
        fx = 46 + t * t * 16;
        rolling = true;
      }
      this.fuelCar.position.x = fx;
      const blink = !rolling && Math.floor(elapsed * 4) % 2 === 0;
      this.fuelBlinkMat.color.setHex(blink ? 0xf59e0b : 0x451a03);
      if (rolling) {
        for (let w = 0; w < this.fuelCarWheels.length; w++) this.fuelCarWheels[w].rotation.x += dt * 7.5;
        this.fuelAttendant.rightShoulder.rotation.x = -0.2;
      } else {
        this.fuelAttendant.rightShoulder.rotation.x = -1.05 + Math.sin(elapsed * 5.2) * 0.18;
      }
      // City wildlife
      for (let i = 0; i < this.cityAnimals.length; i++) {
        const a = this.cityAnimals[i];
        a.angle += a.speed * dt;
        const ax = a.cx + Math.cos(a.angle) * a.radius;
        const az = a.cz + Math.sin(a.angle) * a.radius;
        const hd = Math.atan2(-Math.sin(a.angle), Math.cos(a.angle));
        if (a.kind === 'dolphin') {
          const arc = (elapsed * 1.65 + a.phase) % (Math.PI * 2);
          const j = Math.sin(arc);
          a.group.position.set(ax, j * 2.1 - 1.15, az);
          a.group.rotation.y = hd;
          a.group.rotation.x = -Math.cos(arc) * 0.65;
          a.group.visible = j > -0.3;
        } else {
          a.group.position.set(ax, getSurfaceHeight(ax, az), az);
          a.group.rotation.y = hd;
          const st = Math.sin(elapsed * (a.kind === 'dog' ? 7.5 : 3.6) + a.phase) * 0.4;
          a.legs[0].rotation.x = st;
          a.legs[3].rotation.x = st;
          a.legs[1].rotation.x = -st;
          a.legs[2].rotation.x = -st;
          if (a.head) a.head.rotation.x = Math.sin(elapsed * 1.9 + a.phase) * 0.15;
          if (a.tail) a.tail.rotation.z = Math.sin(elapsed * (a.kind === 'dog' ? 11 : 4) + a.phase) * 0.35;
        }
      }
    }

    // 3. Footprints & Tire Tracks on Snow / Sand / Dirt
    if (isSnowyOrSandySurface && isGrounded && !isSwimming && playerSpeed > 1.2) {
      this.trackDistAccum += playerSpeed * dt;
      const spacing = isDriving ? 1.15 : 0.78;
      if (this.trackDistAccum >= spacing) {
        this.trackDistAccum = 0;
        const rx = Math.cos(playerHeading);
        const rz = -Math.sin(playerHeading);
        const gY = getSurfaceHeight(playerX, playerZ);
        if (isDriving) {
          this.spawnTrack(playerX + rx * 0.72, gY, playerZ + rz * 0.72, playerHeading, true);
          this.spawnTrack(playerX - rx * 0.72, gY, playerZ - rz * 0.72, playerHeading, true);
        } else {
          this.stepFootSide *= -1;
          this.spawnTrack(playerX + rx * 0.18 * this.stepFootSide, gY, playerZ + rz * 0.18 * this.stepFootSide, playerHeading, false);
        }
      }
    }
    let trackDirty = false;
    for (let i = 0; i < this.tracks.length; i++) {
      const td = this.tracks[i];
      if (!td.active) continue;
      td.life += dt;
      trackDirty = true;
      if (td.life >= td.maxLife) {
        td.active = false;
        _dummy.scale.setScalar(0.0001);
      } else {
        const fade = td.life > td.maxLife * 0.65 ? 1 - (td.life - td.maxLife * 0.65) / (td.maxLife * 0.35) : 1;
        _dummy.position.set(td.x, td.y, td.z);
        _dummy.rotation.set(0, td.heading, 0);
        _dummy.scale.set((td.isTire ? 1.05 : 0.72) * fade, 1, (td.isTire ? 1.65 : 0.78) * fade);
      }
      _dummy.updateMatrix();
      this.trackMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (trackDirty) this.trackMesh.instanceMatrix.needsUpdate = true;

    // 4. Cold Breath Mist (Ladakh / Kashmir)
    if (isColdBiome && !isSwimming) {
      this.breathTimer += dt;
      if (!isDriving && this.breathTimer >= 1.55) {
        this.breathTimer = 0;
        this.spawnBreath(playerX, playerY + 1.52, playerZ, playerHeading);
      }
      if (coldNpcAnchors && coldNpcAnchors.length > 0) {
        this.npcBreathTimer += dt;
        if (this.npcBreathTimer >= 1.2) {
          this.npcBreathTimer = 0;
          const pick = coldNpcAnchors[Math.floor(elapsed * 2) % coldNpcAnchors.length];
          if (Math.hypot(pick.x - playerX, pick.z - playerZ) < 38) {
            this.spawnBreath(pick.x, pick.y, pick.z, Math.sin(elapsed) * Math.PI);
          }
        }
      }
    }
    let breathDirty = false;
    for (let i = 0; i < this.breaths.length; i++) {
      const bp = this.breaths[i];
      if (!bp.active) continue;
      bp.life += dt;
      breathDirty = true;
      if (bp.life >= bp.maxLife) {
        bp.active = false;
        _dummy.scale.setScalar(0.0001);
      } else {
        const f = bp.life / bp.maxLife;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.z += bp.vz * dt;
        const sc = bp.baseScale * (0.6 + f * 1.9) * (f > 0.7 ? (1 - f) / 0.3 : 1);
        _dummy.position.set(bp.x, bp.y, bp.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(Math.max(0.01, sc));
      }
      _dummy.updateMatrix();
      this.breathMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (breathDirty) this.breathMesh.instanceMatrix.needsUpdate = true;

    // 5. Waterfall Splash Mist
    const hasWf = Boolean(waterfallMistOrigins && waterfallMistOrigins.length > 0);
    this.mistMesh.visible = hasWf;
    if (hasWf && waterfallMistOrigins) {
      for (let i = 0; i < this.mists.length; i++) {
        const mp = this.mists[i];
        mp.life += dt;
        if (!mp.active || mp.life >= mp.maxLife) {
          const orig = waterfallMistOrigins[i % waterfallMistOrigins.length];
          mp.active = true;
          mp.life = 0;
          mp.x = orig.x + Math.sin(i * 4.1 + elapsed) * 4.2;
          mp.y = orig.y;
          mp.z = orig.z + Math.cos(i * 3.7 + elapsed) * 4.2;
          mp.vx = Math.sin(i * 2.2) * 0.9;
          mp.vy = 1.6 + (i % 4) * 0.45;
          mp.vz = Math.cos(i * 1.9) * 0.9;
        } else {
          mp.x += mp.vx * dt;
          mp.y += mp.vy * dt;
          mp.z += mp.vz * dt;
        }
        const f = mp.life / mp.maxLife;
        const sc = (0.7 + f * 2.2) * Math.sin(f * Math.PI);
        _dummy.position.set(mp.x, mp.y, mp.z);
        _dummy.scale.setScalar(Math.max(0.01, sc));
        _dummy.updateMatrix();
        this.mistMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.mistMesh.instanceMatrix.needsUpdate = true;
    }

    // 6. Drifting Leaves (main city) / Wind-Blown Snow Gusts (cold biomes)
    const showLeaves = isMainOutdoor || isColdBiome;
    this.leafMesh.visible = showLeaves;
    if (showLeaves) {
      this.leafMat.color.setHex(isColdBiome ? 0xf8fafc : 0xd97706);
      for (let i = 0; i < this.leafData.length; i++) {
        const ld = this.leafData[i];
        if (isColdBiome) {
          ld.x += (6.5 + ld.speed * 3.2) * dt;
          ld.y -= (1.1 + ld.speed * 0.4) * dt;
          ld.z += Math.sin(elapsed * 2.5 + ld.phase) * 1.8 * dt;
        } else {
          ld.x += (1.1 + Math.sin(elapsed * 1.2 + ld.phase) * 0.8) * dt;
          ld.y -= (0.65 + ld.speed * 0.25) * dt;
          ld.z += Math.cos(elapsed * 1.4 + ld.phase) * 0.6 * dt;
        }
        if (ld.y < 0.2) ld.y = 14 + (i % 5);
        if (ld.x > 30) ld.x -= 60;
        if (ld.x < -30) ld.x += 60;
        if (ld.z > 30) ld.z -= 60;
        if (ld.z < -30) ld.z += 60;
        _dummy.position.set(playerX + ld.x, playerY + ld.y, playerZ + ld.z);
        _dummy.rotation.set(elapsed * 2 + ld.phase, elapsed * 1.7, elapsed * 2.6);
        _dummy.scale.set(isColdBiome ? 0.55 : 1.0, isColdBiome ? 0.45 : 1.0, 1);
        _dummy.updateMatrix();
        this.leafMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.leafMesh.instanceMatrix.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.cityGroup.removeFromParent();
    this.fxGroup.removeFromParent();
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
  }
}
