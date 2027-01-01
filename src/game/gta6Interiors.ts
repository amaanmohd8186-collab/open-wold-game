import * as THREE from 'three';
import { CharacterRig, createNpcCharacter, createUltra3dMerchandiseCluster, createVehicleMesh, createWeaponMesh } from './models';
import { ProceduralTextureSet } from './textures';
import { Gta6InteriorId, ShowroomCarState, VehicleKind, VehicleSpec } from './types';
import type { ColliderBox } from './world';
import {
  buildIronGymInterior,
  BuiltGymInterior,
  GYM_DOOR,
  GYM_HALF_D,
  GYM_HALF_W,
  GYM_ROOM_CX,
  GYM_ROOM_CZ,
} from './gymInterior';
import {
  buildExtraVenues,
  BuiltExtraVenues,
  FIGHT_CLUB_DOOR,
  MEGA_GARAGE_DOOR,
  SALON_DOOR,
  STADIUM_DOOR,
} from './extraVenues';

export { FIGHT_CLUB_DOOR, GYM_DOOR, MEGA_GARAGE_DOOR, SALON_DOOR, STADIUM_DOOR };

// Three isolated walkable 3D GTA 6 interiors elevated at Y = 340 so they never collide with
// the main city, existing underground interiors (-40), airport, or railway/transit corridors:
//  1. Bharat Luxury Motors (Car Showroom) — 4 rotating turntables with real hero vehicles
//  2. DesiMart 24x7 (Supermart) — 3 stocked aisles, cold fridge, cashier NPC, buy or rob register
//  3. Sea-View Penthouse — oak floor, panoramic glass balcony overlooking glowing skyline & sea

export const GTA6_INTERIOR_Y = 340;

export const SHOWROOM_DOOR = { x: 18, z: -20 };
export const SUPERMART_DOOR = { x: -20, z: 18 };
export const PENTHOUSE_DOOR = { x: 56, z: -20 };
export const HOSPITAL_DOOR = { x: -30.5, z: -18 };
export const POLICE_HQ_DOOR = { x: 30.5, z: 18 };

export const SHOWROOM_CARS: ShowroomCarState[] = [
  { kind: 'pegassi', name: 'Pegassi Infernus', price: 18500, tagline: 'V12 Hypercar · 340 km/h' },
  { kind: 'thar_4x4', name: 'Mahindra Thar 4x4', price: 9500, tagline: 'Off-Road King · Desi Legend' },
  { kind: 'superbike', name: 'Hayabusa GT', price: 7200, tagline: 'Apex Track Superbike' },
  { kind: 'cheetah', name: 'Grotti Cheetah', price: 14800, tagline: 'Twin-Turbo Vice Coupe' },
];

interface RoomSpec {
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

function makeBoardTex(title: string, sub: string, bg: string, fg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillRect(0, 118, 512, 10);
    ctx.fillStyle = fg;
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 62);
    ctx.fillStyle = accent;
    ctx.font = '600 22px sans-serif';
    ctx.fillText(sub, 256, 98);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function make3dSignBox(
  w: number,
  h: number,
  depth: number,
  tex: THREE.CanvasTexture,
  frameHex: number,
  accentHex: number,
): THREE.Group {
  const sg = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.3, metalness: 0.72 });
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  // Recessed metallic lightbox cabinet
  sg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.22, depth), frameMat));
  // 4 raised beveled border trim rails
  const railT = Math.max(0.055, Math.min(0.11, h * 0.05));
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, railT, depth + 0.08), frameMat);
  topRail.position.set(0, h * 0.5 + 0.1, 0.02);
  const botRail = topRail.clone();
  botRail.position.y = -h * 0.5 - 0.1;
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(railT, h + 0.2, depth + 0.08), frameMat);
  leftRail.position.set(-w * 0.5 - 0.1, 0, 0.02);
  const rightRail = leftRail.clone();
  rightRail.position.x = w * 0.5 + 0.1;
  // Top & bottom glowing edge accent strips
  const topGlow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, railT * 0.45, 0.03), accentMat);
  topGlow.position.set(0, h * 0.5 + 0.04, depth * 0.5 + 0.045);
  const botGlow = topGlow.clone();
  botGlow.position.y = -h * 0.5 - 0.04;
  // Recessed glowing front face
  const face = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.z = depth * 0.5 + 0.015;
  sg.add(topRail, botRail, leftRail, rightRail, topGlow, botGlow, face);
  return sg;
}

function make3dDeskMonitor(w: number, h: number, screenHex: number): THREE.Group {
  const mg = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.65 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, 0.03, 0.22), bodyMat);
  base.position.set(0, 0.015, 0);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.055), bodyMat);
  neck.position.set(0, 0.12, -0.04);
  neck.rotation.x = -0.14;
  const panelY = 0.2 + h * 0.5;
  const casing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.055), bodyMat);
  casing.position.set(0, panelY, 0);
  // 4 raised thin bezel edges
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, 0.028, 0.072), bodyMat);
  bTop.position.set(0, panelY + h * 0.5 + 0.018, 0.008);
  const bBot = bTop.clone();
  bBot.position.y = panelY - h * 0.5 - 0.018;
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.028, h + 0.04, 0.072), bodyMat);
  bLeft.position.set(-w * 0.5 - 0.018, panelY, 0.008);
  const bRight = bLeft.clone();
  bRight.position.x = w * 0.5 + 0.018;
  const scr = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), new THREE.MeshBasicMaterial({ color: screenHex }));
  scr.position.set(0, panelY, 0.034);
  // Slim 3D angled keyboard in front of monitor
  const kb = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58, 0.022, 0.16), bodyMat);
  kb.position.set(0, 0.014, 0.26);
  kb.rotation.x = 0.08;
  mg.add(base, neck, casing, bTop, bBot, bLeft, bRight, scr, kb);
  return mg;
}

export class Gta6Interiors {
  public readonly exteriorPortals = new THREE.Group();
  private root = new THREE.Group();
  private rooms: Record<Exclude<Gta6InteriorId, null>, RoomSpec>;
  private roomGroups: Record<Exclude<Gta6InteriorId, null>, THREE.Group>;
  private turntables: Array<{ group: THREE.Group; car: ShowroomCarState; wx: number; wz: number }> = [];
  private cashierRig: CharacterRig | null = null;
  private cashierHandsUp = false;
  private tvScreenMat: THREE.MeshBasicMaterial | null = null;
  private skylineMat: THREE.MeshBasicMaterial | null = null;
  private penthouseSofaMat: THREE.MeshStandardMaterial | null = null;
  private penthouseDuvetMat: THREE.MeshStandardMaterial | null = null;
  private penthouseHoloGroup: THREE.Group | null = null;
  private penthouseTrophyMeshes: THREE.Mesh[] = [];
  private penthouseThemeIdx = 0;
  private readonly penthouseThemes = [
    { label: 'Royal Sunset', sofa: 0xf8fafc, duvet: 0xe11d48, sky: 0x1e1b4b },
    { label: 'Vice Neon', sofa: 0xe0f2fe, duvet: 0x9333ea, sky: 0x3b0764 },
    { label: 'Emerald Gold', sofa: 0xfef3c7, duvet: 0x059669, sky: 0x064e3b },
  ];
  private ecgCanvas: HTMLCanvasElement | null = null;
  private ecgCtx: CanvasRenderingContext2D | null = null;
  private ecgTex: THREE.CanvasTexture | null = null;
  private lastEcgAt = -1;
  private policeBlueMats: THREE.MeshBasicMaterial[] = [];
  private policeRedMats: THREE.MeshBasicMaterial[] = [];
  private prisonerRigs: Array<{ rig: CharacterRig; baseX: number; baseZ: number; phase: number }> = [];
  public readonly gym: BuiltGymInterior;
  public readonly venues: BuiltExtraVenues;
  private activeId: Gta6InteriorId = null;

  constructor(
    scene: THREE.Scene,
    textures: ProceduralTextureSet,
    getVehicleSpec: (kind: VehicleKind) => VehicleSpec
  ) {
    this.root.name = 'gta6_interiors_root';
    this.root.visible = false;
    this.exteriorPortals.name = 'gta6_exterior_portals';

    const sr = this.buildShowroom(textures, getVehicleSpec);
    const sm = this.buildSupermart(textures);
    const ph = this.buildPenthouse();
    const ho = this.buildHospital(textures);
    const pq = this.buildPoliceHq(textures);
    this.gym = buildIronGymInterior(textures, GTA6_INTERIOR_Y);
    this.venues = buildExtraVenues(textures, GTA6_INTERIOR_Y, getVehicleSpec);
    const gymSpec: RoomSpec = {
      id: 'iron_gym',
      label: 'Iron Gym · Akhaada',
      cx: GYM_ROOM_CX,
      cz: GYM_ROOM_CZ,
      halfW: GYM_HALF_W - 0.85,
      halfD: GYM_HALF_D - 0.85,
      spawnX: GYM_ROOM_CX,
      spawnZ: GYM_ROOM_CZ + GYM_HALF_D - 2.3,
      colliders: this.gym.colliders,
    };

    this.rooms = {
      showroom: sr.spec,
      supermart: sm.spec,
      penthouse: ph.spec,
      hospital: ho.spec,
      police_hq: pq.spec,
      iron_gym: gymSpec,
      salon: this.venues.salon.spec,
      fight_club: this.venues.fightClub.spec,
      mega_garage: this.venues.megaGarage.spec,
      stadium: this.venues.stadium.spec,
    };
    this.roomGroups = {
      showroom: sr.group,
      supermart: sm.group,
      penthouse: ph.group,
      hospital: ho.group,
      police_hq: pq.group,
      iron_gym: this.gym.group,
      salon: this.venues.salon.group,
      fight_club: this.venues.fightClub.group,
      mega_garage: this.venues.megaGarage.group,
      stadium: this.venues.stadium.group,
    };

    this.root.add(
      sr.group,
      sm.group,
      ph.group,
      ho.group,
      pq.group,
      this.gym.group,
      this.venues.salon.group,
      this.venues.fightClub.group,
      this.venues.megaGarage.group,
      this.venues.stadium.group,
    );
    this.buildExteriorPortals();
    scene.add(this.root);
  }

  private buildExteriorPortals(): void {
    // Hospital entrance portico facing West Park Ave (x = -38)
    const hg = new THREE.Group();
    hg.position.set(HOSPITAL_DOOR.x, 0, HOSPITAL_DOOR.z);
    hg.rotation.y = -Math.PI / 2;
    const hCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.36, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    hCanopy.position.set(0, 3.35, 0);
    const hTrim = new THREE.Mesh(
      new THREE.BoxGeometry(5.72, 0.14, 2.32),
      new THREE.MeshBasicMaterial({ color: 0x14b8a6 })
    );
    hTrim.position.set(0, 3.16, 0);
    const hPillarGeo = new THREE.CylinderGeometry(0.14, 0.16, 3.25, 10);
    const hPillarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 });
    for (const sx of [-2.45, 2.45]) {
      const p = new THREE.Mesh(hPillarGeo, hPillarMat);
      p.position.set(sx, 1.62, 0.72);
      hg.add(p);
    }
    const crossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.14), crossMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 0.14), crossMat);
    crossV.position.set(0, 4.18, 0.98);
    crossH.position.set(0, 4.18, 0.98);
    const hSignTex = makeBoardTex('CITY HOSPITAL', '24×7 TRAUMA & PHARMACY', '#0f172a', '#ffffff', '#ef4444');
    const hSign = make3dSignBox(4.4, 0.9, 0.22, hSignTex, 0x1e293b, 0xef4444);
    hSign.position.set(0, 3.4, 1.18);
    const hMat = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.05, 0.9),
      new THREE.MeshBasicMaterial({ color: 0x14b8a6 })
    );
    hMat.position.set(0, 0.04, 0.15);
    hg.add(hCanopy, hTrim, crossV, crossH, hSign, hMat);
    this.exteriorPortals.add(hg);

    // Police HQ entrance portico facing East Park Ave (x = +38)
    const pg = new THREE.Group();
    pg.position.set(POLICE_HQ_DOOR.x, 0, POLICE_HQ_DOOR.z);
    pg.rotation.y = Math.PI / 2;
    const pCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.38, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.45 })
    );
    pCanopy.position.set(0, 3.35, 0);
    const pTrim = new THREE.Mesh(
      new THREE.BoxGeometry(5.72, 0.12, 2.32),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    pTrim.position.set(0, 3.16, 0);
    const pPillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.5 });
    for (const sx of [-2.45, 2.45]) {
      const p = new THREE.Mesh(hPillarGeo, pPillarMat);
      p.position.set(sx, 1.62, 0.72);
      pg.add(p);
    }
    const blueGlobeMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const redGlobeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.policeBlueMats.push(blueGlobeMat);
    this.policeRedMats.push(redGlobeMat);
    const globeGeo = new THREE.SphereGeometry(0.24, 12, 10);
    const leftGlobe = new THREE.Mesh(globeGeo, blueGlobeMat);
    leftGlobe.position.set(-2.45, 3.82, 0.78);
    const rightGlobe = new THREE.Mesh(globeGeo, redGlobeMat);
    rightGlobe.position.set(2.45, 3.82, 0.78);
    const pSignTex = makeBoardTex('POLICE HQ', 'PRECINCT · ARMORY · BAIL', '#0b132b', '#f8fafc', '#f59e0b');
    const pSign = make3dSignBox(4.4, 0.9, 0.22, pSignTex, 0x0f172a, 0xf59e0b);
    pSign.position.set(0, 3.4, 1.18);
    const pMat = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.05, 0.9),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    pMat.position.set(0, 0.04, 0.15);
    pg.add(pCanopy, pTrim, leftGlobe, rightGlobe, pSign, pMat);
    this.exteriorPortals.add(pg);
  }

  private buildShowroom(
    textures: ProceduralTextureSet,
    getVehicleSpec: (kind: VehicleKind) => VehicleSpec
  ): { group: THREE.Group; spec: RoomSpec } {
    const cx = 1200;
    const cz = 0;
    const y = GTA6_INTERIOR_Y;
    const halfW = 13.5;
    const halfD = 11.5;
    const g = new THREE.Group();
    g.position.set(cx, y, cz);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.4, halfD * 2),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.14, metalness: 0.65 })
    );
    floor.position.y = -0.2;
    g.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 2),
      new THREE.MeshStandardMaterial({ color: 0x0b101a, roughness: 0.7 })
    );
    ceiling.position.y = 6.2;
    g.add(ceiling);

    // Overhead LED light strips
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    for (const sx of [-7, 0, 7]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, halfD * 1.65), stripMat);
      strip.position.set(sx, 5.95, 0);
      g.add(strip);
    }

    // Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      roughness: 0.1,
      metalness: 0.4,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 6.2, 0.4), wallMat);
    backWall.position.set(0, 3.1, -halfD);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.2, halfD * 2), wallMat);
    leftWall.position.set(-halfW, 3.1, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.2, halfD * 2), wallMat);
    rightWall.position.set(halfW, 3.1, 0);
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 6.2, 0.3), glassMat);
    frontGlass.position.set(0, 3.1, halfD);
    g.add(backWall, leftWall, rightWall, frontGlass);

    // Signboard on back wall
    const signTex = makeBoardTex('BHARAT LUXURY MOTORS', 'TEST DRIVE & BUY · ZERO DOWN', '#090d16', '#f8fafc', '#f59e0b');
    const sign = make3dSignBox(13, 3.2, 0.34, signTex, 0x0f172a, 0xf59e0b);
    sign.position.set(0, 4.1, -halfD + 0.38);
    g.add(sign);

    // 4 rotating turntables with real hero vehicles
    const positions: Array<[number, number]> = [
      [-6.8, -3.6],
      [6.8, -3.6],
      [-6.8, 3.6],
      [6.8, 3.6],
    ];
    const platMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.22, metalness: 0.8 });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const colliders: ColliderBox[] = [];

    for (let i = 0; i < SHOWROOM_CARS.length; i++) {
      const car = SHOWROOM_CARS[i];
      const [px, pz] = positions[i];
      const tg = new THREE.Group();
      tg.position.set(px, 0, pz);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.1, 0.24, 24), platMat);
      disc.position.y = 0.12;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.05, 8, 28), ringMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.24;
      tg.add(disc, trim);

      const rig = createVehicleMesh(getVehicleSpec(car.kind), textures, false);
      rig.group.position.y = 0.24;
      tg.add(rig.group);
      g.add(tg);

      this.turntables.push({ group: tg, car, wx: cx + px, wz: cz + pz });
      colliders.push({
        minX: cx + px - 1.9,
        maxX: cx + px + 1.9,
        minZ: cz + pz - 2.1,
        maxZ: cz + pz + 2.1,
        minY: y - 1,
        maxY: y + 4,
      });
    }

    // Reception desk
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.1, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 })
    );
    desk.position.set(0, 0.55, -8.2);
    g.add(desk);

    // Bright exit strip
    const exitMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const exitPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.7), exitMat);
    exitPad.position.set(0, 0.03, halfD - 0.8);
    g.add(exitPad);

    return {
      group: g,
      spec: {
        id: 'showroom',
        label: 'Bharat Luxury Motors',
        cx,
        cz,
        halfW: halfW - 0.9,
        halfD: halfD - 0.9,
        spawnX: cx,
        spawnZ: cz + halfD - 2.2,
        colliders,
      },
    };
  }

  private buildSupermart(textures: ProceduralTextureSet): { group: THREE.Group; spec: RoomSpec } {
    const cx = 1260;
    const cz = 0;
    const y = GTA6_INTERIOR_Y;
    const halfW = 10.5;
    const halfD = 9.0;
    const g = new THREE.Group();
    g.position.set(cx, y, cz);

    // Checkered bright tile floor
    const fc = document.createElement('canvas');
    fc.width = 128;
    fc.height = 128;
    const fctx = fc.getContext('2d');
    if (fctx) {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          fctx.fillStyle = (r + c) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
          fctx.fillRect(c * 32, r * 32, 32, 32);
        }
      }
    }
    const ftex = new THREE.CanvasTexture(fc);
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping;
    ftex.repeat.set(6, 5);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.4, halfD * 2),
      new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.35 })
    );
    floor.position.y = -0.2;
    g.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 2),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 })
    );
    ceiling.position.y = 4.6;
    g.add(ceiling);

    const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const sx of [-5, 0, 5]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 12), lightMat);
      l.position.set(sx, 4.4, 0);
      g.add(l);
    }

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 4.6, 0.4), wallMat);
    back.position.set(0, 2.3, -halfD);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, halfD * 2), wallMat);
    left.position.set(-halfW, 2.3, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, halfD * 2), wallMat);
    right.position.set(halfW, 2.3, 0);
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 4.6, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25 })
    );
    front.position.set(0, 2.3, halfD);
    g.add(back, left, right, front);

    const signTex = makeBoardTex('DESIMART 24x7', 'CHAI · LASSI · MEDKIT · SNACKS', '#064e3b', '#ffffff', '#34d399');
    const sign = make3dSignBox(11, 2.2, 0.28, signTex, 0x064e3b, 0x34d399);
    sign.position.set(0, 3.35, -halfD + 0.36);
    g.add(sign);

    // 3D Recessed glass-door cold beverage coolers along back right
    const coolerBodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.5 });
    const coolerBackMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const coolerAlumMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.18 });
    const coolerGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.24,
      roughness: 0.06,
      metalness: 0.35,
    });
    const bottleGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.26, 7);
    const bottleColors = [0xef4444, 0x22c55e, 0xf59e0b, 0x3b82f6, 0xa855f7, 0x06b6d4];
    const bottleMats = bottleColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 }));
    for (let i = 0; i < 4; i++) {
      const fg = new THREE.Group();
      fg.position.set(1.5 + i * 2.0, 0, -halfD + 0.65);
      // Outer insulated shell (back, left, right, top, bottom kicker)
      const backP = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.2, 0.14), coolerBodyMat);
      backP.position.set(0, 1.1, -0.33);
      const backLit = new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.72, 0.03), coolerBackMat);
      backLit.position.set(0, 1.18, -0.25);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.8), coolerBodyMat);
      sideL.position.set(-0.78, 1.1, 0);
      const sideR = sideL.clone();
      sideR.position.x = 0.78;
      const topP = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.22, 0.82), coolerBodyMat);
      topP.position.set(0, 2.09, 0);
      const botP = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.34, 0.82), coolerBodyMat);
      botP.position.set(0, 0.17, 0);
      fg.add(backP, backLit, sideL, sideR, topP, botP);
      // 3 interior shelves with tiny 3D bottle rows
      for (let s = 0; s < 3; s++) {
        const sy = 0.66 + s * 0.46;
        const sh = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.035, 0.56), coolerAlumMat);
        sh.position.set(0, sy, 0.02);
        fg.add(sh);
        for (let b = 0; b < 4; b++) {
          const bot = new THREE.Mesh(bottleGeo, bottleMats[(i + s * 2 + b) % bottleMats.length]);
          bot.position.set(-0.46 + b * 0.31, sy + 0.15, 0.14);
          fg.add(bot);
        }
      }
      // 4-rail aluminum glass-door frame + translucent glass + vertical chrome handle
      const doorTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.06), coolerAlumMat);
      doorTop.position.set(0, 1.98, 0.39);
      const doorBot = doorTop.clone();
      doorBot.position.y = 0.36;
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.66, 0.06), coolerAlumMat);
      doorL.position.set(-0.72, 1.17, 0.39);
      const doorR = doorL.clone();
      doorR.position.x = 0.72;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.56, 0.02), coolerGlassMat);
      glass.position.set(0, 1.17, 0.39);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.58, 8), coolerAlumMat);
      handle.position.set(0.58, 1.18, 0.46);
      fg.add(doorTop, doorBot, doorL, doorR, glass, handle);
      g.add(fg);
    }

    // 3 stocked product aisles
    const colliders: ColliderBox[] = [];
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 });
    for (let a = 0; a < 3; a++) {
      const ax = -4.8 + a * 4.8;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 6.4), shelfMat);
      shelf.position.set(ax, 0.92, 1.0);
      g.add(shelf);
      for (let b = 0; b < 6; b++) {
        for (const side of [-1, 1]) {
          const cluster = createUltra3dMerchandiseCluster(a * 7 + b * 3 + (side > 0 ? 1 : 0));
          cluster.scale.setScalar(1.05);
          cluster.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
          cluster.position.set(ax + side * 0.58, 0.52 + (b % 3) * 0.48, -1.55 + b * 0.96);
          g.add(cluster);
        }
      }
      colliders.push({
        minX: cx + ax - 0.75,
        maxX: cx + ax + 0.75,
        minZ: cz + 1.0 - 3.35,
        maxZ: cz + 1.0 + 3.35,
        minY: y - 1,
        maxY: y + 3,
      });
    }

    // Checkout counter + register + cashier NPC at front-left (-5.5, -5.2)
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 1.08, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 })
    );
    counter.position.set(-5.6, 0.54, -5.2);
    const register = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.42, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
    );
    register.position.set(-5.2, 1.28, -5.1);
    g.add(counter, register);
    colliders.push({
      minX: cx - 8.1,
      maxX: cx - 3.1,
      minZ: cz - 6.0,
      maxZ: cz - 4.4,
      minY: y - 1,
      maxY: y + 2,
    });

    const cashier = createNpcCharacter(0x10b981, 0x1e293b, 0xc68642, false, textures);
    cashier.group.position.set(-5.4, 0, -6.5);
    g.add(cashier.group);
    this.cashierRig = cashier;

    const exitPad = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.05, 0.65),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    exitPad.position.set(0, 0.03, halfD - 0.75);
    g.add(exitPad);

    return {
      group: g,
      spec: {
        id: 'supermart',
        label: 'DesiMart 24x7',
        cx,
        cz,
        halfW: halfW - 0.85,
        halfD: halfD - 0.85,
        spawnX: cx,
        spawnZ: cz + halfD - 1.9,
        colliders,
      },
    };
  }

  private buildPenthouse(): { group: THREE.Group; spec: RoomSpec } {
    const cx = 1320;
    const cz = 0;
    const y = GTA6_INTERIOR_Y;
    const halfW = 12.0;
    const halfD = 10.0;
    const g = new THREE.Group();
    g.position.set(cx, y, cz);

    // Warm oak wood floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.4, halfD * 2),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.42 })
    );
    floor.position.y = -0.2;
    g.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 1.6),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 })
    );
    ceiling.position.set(0, 5.2, 2.0);
    g.add(ceiling);

    // Side & back walls (front -Z is panoramic balcony!)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, halfD * 1.6), wallMat);
    left.position.set(-halfW, 2.6, 2.0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, halfD * 1.6), wallMat);
    right.position.set(halfW, 2.6, 2.0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 5.2, 0.4), wallMat);
    back.position.set(0, 2.6, halfD);
    g.add(left, right, back);

    // Panoramic glass balcony railing at z = -halfD
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 1.15, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.38, roughness: 0.08 })
    );
    rail.position.set(0, 0.58, -halfD + 0.1);
    g.add(rail);

    // Distant glowing sea & skyline outside the balcony
    const sea = new THREE.Mesh(
      new THREE.BoxGeometry(340, 1.2, 220),
      new THREE.MeshBasicMaterial({ color: 0x0c4a6e })
    );
    sea.position.set(0, -18.6, -130);
    g.add(sea);

    this.skylineMat = new THREE.MeshBasicMaterial({ color: 0x1e1b4b });
    const skyWinWarm = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const skyWinCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const skyBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    for (let i = -8; i <= 8; i++) {
      const h = 16 + ((Math.abs(i * 19) + 7) % 28);
      const w = 6 + (Math.abs(i) % 3) * 3;
      const bz = -92 - (Math.abs(i) % 3) * 14;
      const bx = i * 11;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), this.skylineMat);
      b.position.set(bx, -18 + h / 2, bz);
      g.add(b);
      // 3D stepped crown & spire with aviation beacon
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, 2.8, 5.6), this.skylineMat);
      crown.position.set(bx, -18 + h + 1.4, bz);
      g.add(crown);
      if (Math.abs(i) % 2 === 1) {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 6.5, 6), this.skylineMat);
        spire.position.set(bx, -18 + h + 5.8, bz);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 6), skyBeaconMat);
        beacon.position.set(bx, -18 + h + 9.2, bz);
        g.add(spire, beacon);
      }
      // 3D protruding horizontal lit window bands
      const wMat = i % 2 === 0 ? skyWinWarm : skyWinCyan;
      const bands = Math.max(3, Math.floor(h / 5.2));
      for (let bi = 0; bi < bands; bi++) {
        const by = -18 + 3.2 + bi * ((h - 5.0) / Math.max(1, bands - 1));
        const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 1.35, 8.28), wMat);
        band.position.set(bx, by, bz);
        g.add(band);
      }
    }

    // L-Sofa (zone: sofa, x = -2.5, z = 1.5)
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
    this.penthouseSofaMat = sofaMat;
    const sofaA = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.85, 1.5), sofaMat);
    sofaA.position.set(-2.2, 0.42, 2.0);
    const sofaB = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 3.6), sofaMat);
    sofaB.position.set(-4.1, 0.42, 0.9);
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.42, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.5 })
    );
    table.position.set(-1.6, 0.21, -0.3);
    g.add(sofaA, sofaB, table);

    // Wall-mounted glowing 3D framed TV + soundbar on left wall (zone: tv, x = -9.5, z = 1.0)
    const tvMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.25, metalness: 0.6 });
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 4.0), tvMat);
    tvFrame.position.set(-halfW + 0.32, 2.4, 1.0);
    const tvTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 4.04), tvMat);
    tvTop.position.set(-halfW + 0.35, 3.46, 1.0);
    const tvBot = tvTop.clone();
    tvBot.position.y = 1.34;
    const tvSoundbar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 2.8), tvMat);
    tvSoundbar.position.set(-halfW + 0.36, 1.06, 1.0);
    this.tvScreenMat = new THREE.MeshBasicMaterial({ color: 0xec4899 });
    const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(3.72, 1.94, 0.04), this.tvScreenMat);
    tvScreen.rotation.y = Math.PI / 2;
    tvScreen.position.set(-halfW + 0.43, 2.4, 1.0);
    g.add(tvFrame, tvTop, tvBot, tvSoundbar, tvScreen);

    // King bed (zone: bed, x = 7.4, z = 4.5)
    const bedBase = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.65, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    bedBase.position.set(7.6, 0.32, 4.5);
    const duvetMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.78 });
    this.penthouseDuvetMat = duvetMat;
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.35, 3.2), duvetMat);
    duvet.position.set(7.6, 0.75, 4.2);
    g.add(bedBase, duvet);

    // Wardrobe (zone: wardrobe, x = 9.5, z = -1.8)
    const ward = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 3.4, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.45 })
    );
    ward.position.set(halfW - 0.85, 1.7, -1.8);
    g.add(ward);

    // Mini Bar (zone: bar, x = -6.5, z = 7.6)
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.15, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.6 })
    );
    bar.position.set(-6.5, 0.58, 7.6);
    g.add(bar);

    // 1. Tactical 3D Hologram Heist War Table (zone: war_table, x = 2.2, z = -4.2)
    const warBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.85, 0.92, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.26, metalness: 0.72 })
    );
    warBase.position.set(2.2, 0.46, -4.2);
    const warRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.05, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    warRim.rotation.x = Math.PI / 2;
    warRim.position.set(2.2, 0.94, -4.2);
    const holoGroup = new THREE.Group();
    holoGroup.position.set(2.2, 1.02, -4.2);
    const holoMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68 });
    const holoTargetMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (let bi = 0; bi < 10; bi++) {
      const a = (bi / 10) * Math.PI * 2;
      const rad = 0.28 + (bi % 3) * 0.34;
      const bh = 0.22 + ((bi * 17) % 5) * 0.14;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.18, bh, 0.18), holoMat);
      blk.position.set(Math.cos(a) * rad, bh * 0.5, Math.sin(a) * rad);
      holoGroup.add(blk);
    }
    const holoCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), holoTargetMat);
    holoCore.position.set(0, 0.88, 0);
    holoGroup.add(holoCore);
    this.penthouseHoloGroup = holoGroup;
    const warSign = makeBoardTex('WAR ROOM · HEIST HOLOGRAM', 'PRESS [E] TO PLAN GRAND HEIST', '#071426', '#22d3ee', '#fbbf24');
    const warSignMesh = make3dSignBox(2.8, 0.55, 0.08, warSign, 0x0f172a, 0x22d3ee);
    warSignMesh.position.set(2.2, 2.35, -4.2);
    g.add(warBase, warRim, holoGroup, warSignMesh);

    // 2. Golden Boss & Nemesis Trophy Display Rack (zone: trophy_rack, x = -11.1, z = -4.6)
    const rackBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 2.75, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x3f1d0b, roughness: 0.38, metalness: 0.25 })
    );
    rackBody.position.set(-halfW + 0.72, 1.38, -4.6);
    g.add(rackBody);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.12,
      metalness: 0.9,
      roughness: 0.18,
    });
    this.penthouseTrophyMeshes = [];
    for (let ti = 0; ti < 7; ti++) {
      const tMat = goldMat.clone();
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.38, 10), tMat);
      cup.position.set(-halfW + 1.02, 1.48 + (ti % 2) * 0.68, -6.2 + ti * 0.52);
      cup.visible = false;
      this.penthouseTrophyMeshes.push(cup);
      g.add(cup);
    }

    // 3. Dalal X Dual-Monitor Trading Desk (zone: stock_desk, x = 8.8, z = -6.2)
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.88, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.7 })
    );
    desk.position.set(8.8, 0.44, -6.2);
    const monL = make3dDeskMonitor(0.88, 0.52, 0x10b981);
    monL.position.set(8.25, 0.9, -6.35);
    monL.rotation.y = 0.22;
    const monR = make3dDeskMonitor(0.88, 0.52, 0x22d3ee);
    monR.position.set(9.35, 0.9, -6.35);
    monR.rotation.y = -0.22;
    g.add(desk, monL, monR);

    const exitPad = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.05, 0.65),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    exitPad.position.set(0, 0.03, halfD - 0.75);
    g.add(exitPad);

    const colliders: ColliderBox[] = [
      { minX: cx - 5.0, maxX: cx + 0.5, minZ: cz + 1.1, maxZ: cz + 2.9, minY: y - 1, maxY: y + 2 },
      { minX: cx + 5.3, maxX: cx + 9.9, minZ: cz + 2.4, maxZ: cz + 6.6, minY: y - 1, maxY: y + 2 },
      { minX: cx + 10.4, maxX: cx + 12.0, minZ: cz - 3.6, maxZ: cz + 0.0, minY: y - 1, maxY: y + 4 },
      { minX: cx - 8.8, maxX: cx - 4.2, minZ: cz + 6.9, maxZ: cz + 8.3, minY: y - 1, maxY: y + 2 },
      { minX: cx + 0.4, maxX: cx + 4.0, minZ: cz - 6.0, maxZ: cz - 2.4, minY: y - 1, maxY: y + 2 },
      { minX: cx - 12.0, maxX: cx - 10.5, minZ: cz - 7.0, maxZ: cz - 2.2, minY: y - 1, maxY: y + 3 },
      { minX: cx + 7.2, maxX: cx + 10.4, minZ: cz - 7.0, maxZ: cz - 5.3, minY: y - 1, maxY: y + 2 },
    ];

    return {
      group: g,
      spec: {
        id: 'penthouse',
        label: 'Sea-View Penthouse',
        cx,
        cz,
        halfW: halfW - 0.85,
        halfD: halfD - 0.85,
        spawnX: cx,
        spawnZ: cz + halfD - 2.0,
        colliders,
      },
    };
  }

  private buildHospital(textures: ProceduralTextureSet): { group: THREE.Group; spec: RoomSpec } {
    const cx = 1380;
    const cz = 0;
    const y = GTA6_INTERIOR_Y;
    const halfW = 13.0;
    const halfD = 11.0;
    const g = new THREE.Group();
    g.position.set(cx, y, cz);

    // Bright terrazzo hospital floor
    const fc = document.createElement('canvas');
    fc.width = 128;
    fc.height = 128;
    const fctx = fc.getContext('2d');
    if (fctx) {
      fctx.fillStyle = '#e8f4f5';
      fctx.fillRect(0, 0, 128, 128);
      fctx.strokeStyle = '#cbd5e1';
      fctx.lineWidth = 2;
      fctx.strokeRect(1, 1, 62, 62);
      fctx.strokeRect(65, 1, 62, 62);
      fctx.strokeRect(1, 65, 62, 62);
      fctx.strokeRect(65, 65, 62, 62);
      fctx.fillStyle = '#94a3b8';
      for (let i = 0; i < 36; i++) {
        fctx.fillRect((i * 37) % 124, (i * 53) % 124, 2, 2);
      }
    }
    const ftex = new THREE.CanvasTexture(fc);
    ftex.colorSpace = THREE.SRGBColorSpace;
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping;
    ftex.repeat.set(8, 7);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.4, halfD * 2),
      new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.24, metalness: 0.12 })
    );
    floor.position.y = -0.2;
    g.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 })
    );
    ceiling.position.y = 5.4;
    g.add(ceiling);

    // Recessed sterile LED ceiling panels
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xf0fdfa });
    for (const sx of [-7.5, -2.5, 2.5, 7.5]) {
      for (const sz of [-5.5, 0.5, 6.2]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 2.6), ledMat);
        panel.position.set(sx, 5.2, sz);
        g.add(panel);
      }
    }

    // Crisp teal-white perimeter walls + front glass
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2f1f2, roughness: 0.52 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.48 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 5.4, 0.4), wallMat);
    back.position.set(0, 2.7, -halfD);
    const backDado = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.5, 1.35, 0.08), dadoMat);
    backDado.position.set(0, 0.68, -halfD + 0.24);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.4, halfD * 2), wallMat);
    left.position.set(-halfW, 2.7, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.4, halfD * 2), wallMat);
    right.position.set(halfW, 2.7, 0);
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 5.4, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.22, roughness: 0.08 })
    );
    front.position.set(0, 2.7, halfD);
    g.add(back, backDado, left, right, front);

    // Backlit red cross emblem & hospital sign
    const redGlow = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const cV = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.85, 0.14), redGlow);
    const cH = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 0.14), redGlow);
    cV.position.set(-7.6, 3.6, -halfD + 0.3);
    cH.position.set(-7.6, 3.6, -halfD + 0.3);
    const signTex = makeBoardTex('CITY GENERAL HOSPITAL', 'EMERGENCY · PHARMACY · ICU WARD', '#0b252b', '#ffffff', '#2dd4bf');
    const sign = make3dSignBox(11.5, 2.3, 0.3, signTex, 0x0f172a, 0x2dd4bf);
    sign.position.set(0.2, 3.7, -halfD + 0.38);
    g.add(cV, cH, sign);

    const colliders: ColliderBox[] = [];

    // Reception desk + 3D monitor + doctor NPC at front-left (-5.8, -5.8)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.35 });
    const deskTopMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 });
    const rDesk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.12, 1.15), deskMat);
    rDesk.position.set(-5.8, 0.56, -5.8);
    const rTop = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.1, 1.32), deskTopMat);
    rTop.position.set(-5.8, 1.16, -5.8);
    const rMon = make3dDeskMonitor(0.68, 0.4, 0x38bdf8);
    rMon.position.set(-5.8, 1.21, -5.92);
    g.add(rDesk, rTop, rMon);
    const doc = createNpcCharacter(0xf8fafc, 0x0f766e, 0xd49b6a, false, textures);
    doc.group.position.set(-5.8, 0, -7.2);
    g.add(doc.group);
    colliders.push({ minX: cx - 8.8, maxX: cx - 2.8, minZ: cz - 6.6, maxZ: cz - 5.0, minY: y - 1, maxY: y + 2 });

    // Waiting lounge benches + potted plants (bottom-left: x = -7.8, z = 2.6..6.0)
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.62 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.32 });
    for (const bz of [2.2, 5.2]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.8), benchMat);
      seat.position.set(-8.0, 0.52, bz);
      const bRest = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 0.14), benchMat);
      bRest.position.set(-8.0, 0.88, bz + 0.34);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.45, 0.5), frameMat);
      leg.position.set(-8.0, 0.24, bz);
      g.add(seat, bRest, leg);
      colliders.push({ minX: cx - 10.3, maxX: cx - 5.7, minZ: cz + bz - 0.5, maxZ: cz + bz + 0.5, minY: y - 1, maxY: y + 1.5 });
    }
    const potMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
    for (const [px, pz] of [[-11.2, 2.2], [-11.2, 7.6], [-2.2, -9.2]]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.58, 10), potMat);
      pot.position.set(px, 0.29, pz);
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 1), leafMat);
      bush.position.set(px, 0.96, pz);
      g.add(pot, bush);
    }

    // Pharmacy counter & stocked 3D shelf at back-right (+6.2, -6.2)
    const pDesk = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.1, 1.1), deskMat);
    pDesk.position.set(6.2, 0.55, -6.2);
    const pTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 1.25), deskTopMat);
    pTop.position.set(6.2, 1.15, -6.2);
    const pShelf = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.2, 0.55), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 }));
    pShelf.position.set(6.2, 1.1, -9.8);
    g.add(pDesk, pTop, pShelf);
    for (let i = 0; i < 5; i++) {
      const cluster = createUltra3dMerchandiseCluster(17 + i * 5);
      cluster.position.set(4.1 + i * 1.05, 0.95 + (i % 2) * 0.55, -9.4);
      g.add(cluster);
    }
    const pharm = createNpcCharacter(0xecfeff, 0x1e293b, 0x8d5524, false, textures);
    pharm.group.position.set(6.2, 0, -7.8);
    g.add(pharm.group);
    colliders.push({ minX: cx + 3.1, maxX: cx + 9.3, minZ: cz - 6.9, maxZ: cz - 5.5, minY: y - 1, maxY: y + 2 });

    // Glass-partitioned ICU / Trauma ward on right side (x = 3.2..12.2, z = -1.2..8.2)
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.24, roughness: 0.08 });
    const partN = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.4, 0.12), glassMat);
    partN.position.set(8.0, 1.7, -1.6);
    g.add(partN);

    const bedFrameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.32 });
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.78 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });

    for (let i = 0; i < 3; i++) {
      const bz = 0.6 + i * 3.1;
      const bed = new THREE.Group();
      bed.position.set(9.4, 0, bz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.52, 1.28), bedFrameMat);
      base.position.y = 0.36;
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 1.18), sheetMat);
      mattress.position.y = 0.72;
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.2), blanketMat);
      blanket.position.set(-0.32, 0.84, 0);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.85), sheetMat);
      pillow.position.set(0.88, 0.88, 0);
      const headBoard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 1.28), bedFrameMat);
      headBoard.position.set(1.32, 0.68, 0);
      // IV drip stand
      const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.95, 6), poleMat);
      ivPole.position.set(0.95, 0.98, -0.82);
      const ivBag = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.26, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd })
      );
      ivBag.position.set(0.82, 1.72, -0.82);
      bed.add(base, mattress, blanket, pillow, headBoard, ivPole, ivBag);
      g.add(bed);
      colliders.push({ minX: cx + 7.9, maxX: cx + 11.0, minZ: cz + bz - 0.78, maxZ: cz + bz + 0.78, minY: y - 1, maxY: y + 1.8 });
    }

    // Red/white crash cart + animated ECG heart-rate monitor
    const cart = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.75), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 }));
    cart.position.set(5.4, 0.52, 3.6);
    const cartTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.82), deskTopMat);
    cartTop.position.set(5.4, 1.08, 3.6);
    g.add(cart, cartTop);
    colliders.push({ minX: cx + 4.8, maxX: cx + 6.0, minZ: cz + 3.1, maxZ: cz + 4.1, minY: y - 1, maxY: y + 1.6 });

    this.ecgCanvas = document.createElement('canvas');
    this.ecgCanvas.width = 256;
    this.ecgCanvas.height = 128;
    this.ecgCtx = this.ecgCanvas.getContext('2d');
    this.ecgTex = new THREE.CanvasTexture(this.ecgCanvas);
    this.ecgTex.colorSpace = THREE.SRGBColorSpace;
    this.drawEcg(0);
    const ecgMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.65 });
    const ecgBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.08, 1.94), ecgMat);
    ecgBox.position.set(halfW - 0.32, 2.25, 3.7);
    const ecgTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 1.98), ecgMat);
    ecgTop.position.set(halfW - 0.35, 2.76, 3.7);
    const ecgBot = ecgTop.clone();
    ecgBot.position.y = 1.74;
    const ecgMount = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), frameMat);
    ecgMount.position.set(halfW - 0.18, 2.25, 3.7);
    const ecgLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
    ecgLed.position.set(halfW - 0.46, 1.74, 2.95);
    const ecgScreen = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.88, 0.04), new THREE.MeshBasicMaterial({ map: this.ecgTex }));
    ecgScreen.rotation.y = -Math.PI / 2;
    ecgScreen.position.set(halfW - 0.42, 2.25, 3.7);
    g.add(ecgBox, ecgTop, ecgBot, ecgMount, ecgLed, ecgScreen);

    // Exit pad
    const exitPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.7), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
    exitPad.position.set(0, 0.03, halfD - 0.8);
    g.add(exitPad);

    return {
      group: g,
      spec: {
        id: 'hospital',
        label: 'City General Hospital',
        cx,
        cz,
        halfW: halfW - 0.85,
        halfD: halfD - 0.85,
        spawnX: cx,
        spawnZ: cz + halfD - 2.0,
        colliders,
      },
    };
  }

  private drawEcg(elapsed: number): void {
    const ctx = this.ecgCtx;
    if (!ctx || !this.ecgTex) return;
    const w = 256;
    const h = 128;
    ctx.fillStyle = '#031214';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.18)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const sweep = (elapsed * 95) % w;
    for (let x = 0; x < w; x += 2) {
      const p = ((x + elapsed * 70) % 64) / 64;
      let y = h * 0.58;
      if (p > 0.18 && p < 0.25) y -= Math.sin(((p - 0.18) / 0.07) * Math.PI) * 8;
      else if (p > 0.34 && p < 0.38) y += 9;
      else if (p >= 0.38 && p < 0.43) y -= 36;
      else if (p >= 0.43 && p < 0.47) y += 15;
      else if (p > 0.62 && p < 0.74) y -= Math.sin(((p - 0.62) / 0.12) * Math.PI) * 11;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // Bright sweep head
    ctx.fillStyle = 'rgba(167, 243, 208, 0.45)';
    ctx.fillRect(sweep, 0, 4, h);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('HR 72 BPM', 12, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('SpO2 99%', 158, 24);
    this.ecgTex.needsUpdate = true;
  }

  private buildPoliceHq(textures: ProceduralTextureSet): { group: THREE.Group; spec: RoomSpec } {
    const cx = 1445;
    const cz = 0;
    const y = GTA6_INTERIOR_Y;
    const halfW = 14.0;
    const halfD = 11.0;
    const g = new THREE.Group();
    g.position.set(cx, y, cz);

    // Dark slate precinct floor
    const fc = document.createElement('canvas');
    fc.width = 128;
    fc.height = 128;
    const fctx = fc.getContext('2d');
    if (fctx) {
      fctx.fillStyle = '#1e293b';
      fctx.fillRect(0, 0, 128, 128);
      fctx.strokeStyle = '#0f172a';
      fctx.lineWidth = 3;
      fctx.strokeRect(1.5, 1.5, 61, 61);
      fctx.strokeRect(65.5, 1.5, 61, 61);
      fctx.strokeRect(1.5, 65.5, 61, 61);
      fctx.strokeRect(65.5, 65.5, 61, 61);
    }
    const ftex = new THREE.CanvasTexture(fc);
    ftex.colorSpace = THREE.SRGBColorSpace;
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping;
    ftex.repeat.set(8, 6);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.4, halfD * 2),
      new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.34, metalness: 0.25 })
    );
    floor.position.y = -0.2;
    g.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 })
    );
    ceiling.position.y = 5.4;
    g.add(ceiling);

    const ledMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    for (const sx of [-8, 0, 8]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 16), ledMat);
      strip.position.set(sx, 5.2, 0);
      g.add(strip);
    }

    // Limestone & navy precinct walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.58 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x0b132b, roughness: 0.42 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 5.4, 0.4), wallMat);
    back.position.set(0, 2.7, -halfD);
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.5, 1.4, 0.1), navyMat);
    backTrim.position.set(0, 0.7, -halfD + 0.24);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.4, halfD * 2), wallMat);
    left.position.set(-halfW, 2.7, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.4, halfD * 2), wallMat);
    right.position.set(halfW, 2.7, 0);
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(halfW * 2, 5.4, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.2, roughness: 0.1 })
    );
    front.position.set(0, 2.7, halfD);
    g.add(back, backTrim, left, right, front);

    // Crest, sign & alternating blue/red wall sconces
    const signTex = makeBoardTex('BHARAT POLICE HQ', 'SATYAMEVA JAYATE · CENTRAL PRECINCT', '#090f24', '#f8fafc', '#f59e0b');
    const sign = make3dSignBox(11.8, 2.3, 0.3, signTex, 0x0b132b, 0xf59e0b);
    sign.position.set(0, 3.65, -halfD + 0.38);
    g.add(sign);
    const blueSconce = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const redSconce = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.policeBlueMats.push(blueSconce);
    this.policeRedMats.push(redSconce);
    const sconceGeo = new THREE.SphereGeometry(0.24, 10, 8);
    for (const [sx, mat] of [[-7.2, blueSconce], [7.2, redSconce]] as const) {
      const s = new THREE.Mesh(sconceGeo, mat);
      s.position.set(sx, 3.65, -halfD + 0.36);
      g.add(s);
    }

    const colliders: ColliderBox[] = [];

    // Booking desk + glass divider + duty officer at center-back (0, -6.0)
    const bDesk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 1.2), navyMat);
    bDesk.position.set(-2.0, 0.58, -6.0);
    const bGlass = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 1.05, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.28, roughness: 0.08 })
    );
    bGlass.position.set(-2.0, 1.68, -5.52);
    g.add(bDesk, bGlass);
    const officer = createNpcCharacter(0x1d4ed8, 0x0f172a, 0xc68642, false, textures);
    officer.group.position.set(-2.0, 0, -7.5);
    g.add(officer.group);
    colliders.push({ minX: cx - 5.6, maxX: cx + 1.6, minZ: cz - 6.8, maxZ: cz - 5.2, minY: y - 1, maxY: y + 2.4 });

    // Detective bullpen on left (2 desks + monitors + cork evidence board)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48 });
    for (const dz of [0.8, 4.6]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.78, 1.35), deskMat);
      d.position.set(-8.6, 0.39, dz);
      const pc = make3dDeskMonitor(0.64, 0.38, 0x22d3ee);
      pc.position.set(-8.6, 0.78, dz - 0.22);
      g.add(d, pc);
      colliders.push({ minX: cx - 10.3, maxX: cx - 6.9, minZ: cz + dz - 0.8, maxZ: cz + dz + 0.8, minY: y - 1, maxY: y + 1.4 });
    }
    const cork = document.createElement('canvas');
    cork.width = 256;
    cork.height = 128;
    const cctx = cork.getContext('2d');
    if (cctx) {
      cctx.fillStyle = '#92400e';
      cctx.fillRect(0, 0, 256, 128);
      cctx.strokeStyle = '#451a03';
      cctx.lineWidth = 8;
      cctx.strokeRect(4, 4, 248, 120);
      const notes = [[28, 22], [96, 30], [166, 20], [56, 72], [142, 74], [202, 66]];
      cctx.strokeStyle = '#ef4444';
      cctx.lineWidth = 2;
      cctx.beginPath();
      cctx.moveTo(42, 32);
      cctx.lineTo(112, 42);
      cctx.lineTo(180, 32);
      cctx.lineTo(158, 84);
      cctx.lineTo(72, 82);
      cctx.closePath();
      cctx.stroke();
      for (const [nx, ny] of notes) {
        cctx.fillStyle = '#fef3c7';
        cctx.fillRect(nx, ny, 34, 28);
        cctx.fillStyle = '#dc2626';
        cctx.beginPath();
        cctx.arc(nx + 17, ny + 5, 3, 0, Math.PI * 2);
        cctx.fill();
      }
    }
    const corkTex = new THREE.CanvasTexture(cork);
    corkTex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Group();
    board.rotation.y = Math.PI / 2;
    board.position.set(-halfW + 0.3, 2.55, 2.6);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 });
    const backCork = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.5, 0.09), woodMat);
    const corkFace = new THREE.Mesh(new THREE.BoxGeometry(4.95, 2.25, 0.03), new THREE.MeshBasicMaterial({ map: corkTex }));
    corkFace.position.z = 0.05;
    // 3D mitered wooden frame rails + bottom marker ledge
    const bfTop = new THREE.Mesh(new THREE.BoxGeometry(5.32, 0.14, 0.16), woodMat);
    bfTop.position.set(0, 1.22, 0.03);
    const bfBot = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.14, 0.24), woodMat);
    bfBot.position.set(0, -1.22, 0.07);
    const bfL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.48, 0.16), woodMat);
    bfL.position.set(-2.59, 0, 0.03);
    const bfR = bfL.clone();
    bfR.position.x = 2.59;
    board.add(backCork, corkFace, bfTop, bfBot, bfL, bfR);
    // 3D raised pinned paper cards & red cylindrical push-pins
    const cardMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.3 });
    const cardCoords: Array<[number, number, number]> = [
      [-1.72, 0.56, 0.04], [-0.34, 0.42, -0.05], [1.05, 0.6, 0.03],
      [-1.12, -0.42, -0.04], [0.56, -0.45, 0.05], [1.72, -0.32, -0.03],
    ];
    for (const [nx, ny, rz] of cardCoords) {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.025), cardMat);
      card.position.set(nx, ny, 0.068);
      card.rotation.z = rz;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.06, 8), pinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(nx, ny + 0.2, 0.095);
      board.add(card, pin);
    }
    g.add(board);

    // Tactical armory rack behind glass at back-left (-9.6, -9.2) with real 3D weapon meshes
    const armRack = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 }));
    armRack.position.set(-9.6, 1.4, -9.8);
    const armGlass = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 3.0, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, roughness: 0.08 })
    );
    armGlass.position.set(-9.6, 1.5, -8.5);
    const rackWeapons = ['rifle', 'shotgun', 'smg', 'rifle'] as const;
    for (let i = 0; i < rackWeapons.length; i++) {
      const wm = createWeaponMesh(rackWeapons[i]);
      wm.scale.setScalar(1.35);
      wm.rotation.set(-Math.PI * 0.5, 0, Math.PI * 0.5);
      wm.position.set(-11.4 + i * 0.9, 1.45, -9.25);
      g.add(wm);
    }
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.7), new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.68 }));
    crate.position.set(-7.8, 0.33, -9.25);
    g.add(armRack, armGlass, crate);
    colliders.push({ minX: cx - 12.6, maxX: cx - 6.6, minZ: cz - 10.6, maxZ: cz - 8.3, minY: y - 1, maxY: y + 3 });

    // 3-cell holding jail block on right side (x = 7.4..13.8, z = -4.5..7.5)
    const barMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.2 });
    const barGeo = new THREE.CylinderGeometry(0.045, 0.045, 4.2, 6);
    for (let bz = -4.4; bz <= 7.6; bz += 0.48) {
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(7.4, 2.1, bz);
      g.add(bar);
    }
    for (const divZ of [-4.4, -0.4, 3.6, 7.6]) {
      const div = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.2, 0.22), wallMat);
      div.position.set(10.6, 2.1, divZ);
      g.add(div);
    }
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 12.4), navyMat);
    topBeam.position.set(7.4, 4.25, 1.6);
    g.add(topBeam);
    const cellBenchMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.4 });
    for (const czOff of [-2.4, 1.6, 5.6]) {
      const cb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 2.4), cellBenchMat);
      cb.position.set(12.6, 0.52, czOff);
      g.add(cb);
    }
    // 2 pacing detained NPC prisoners
    const p1 = createNpcCharacter(0xf97316, 0xea580c, 0xc68642, false, textures);
    p1.group.position.set(9.8, 0, -2.4);
    const p2 = createNpcCharacter(0xf97316, 0xea580c, 0x8d5524, false, textures);
    p2.group.position.set(10.2, 0, 5.6);
    g.add(p1.group, p2.group);
    this.prisonerRigs.push(
      { rig: p1, baseX: 9.8, baseZ: -2.4, phase: 0 },
      { rig: p2, baseX: 10.2, baseZ: 5.6, phase: 2.1 }
    );
    colliders.push({ minX: cx + 7.1, maxX: cx + 14.0, minZ: cz - 4.6, maxZ: cz + 7.8, minY: y - 1, maxY: y + 4.4 });

    // Exit pad
    const exitPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.7), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
    exitPad.position.set(0, 0.03, halfD - 0.8);
    g.add(exitPad);

    return {
      group: g,
      spec: {
        id: 'police_hq',
        label: 'Bharat Police HQ',
        cx,
        cz,
        halfW: halfW - 0.85,
        halfD: halfD - 0.85,
        spawnX: cx,
        spawnZ: cz + halfD - 2.0,
        colliders,
      },
    };
  }

  public enter(id: Exclude<Gta6InteriorId, null>): { x: number; y: number; z: number; label: string } {
    this.activeId = id;
    this.root.visible = true;
    this.roomGroups.showroom.visible = id === 'showroom';
    this.roomGroups.supermart.visible = id === 'supermart';
    this.roomGroups.penthouse.visible = id === 'penthouse';
    this.roomGroups.hospital.visible = id === 'hospital';
    this.roomGroups.police_hq.visible = id === 'police_hq';
    this.roomGroups.iron_gym.visible = id === 'iron_gym';
    this.roomGroups.salon.visible = id === 'salon';
    this.roomGroups.fight_club.visible = id === 'fight_club';
    this.roomGroups.mega_garage.visible = id === 'mega_garage';
    this.roomGroups.stadium.visible = id === 'stadium';
    this.cashierHandsUp = false;
    const r = this.rooms[id];
    return { x: r.spawnX, y: GTA6_INTERIOR_Y, z: r.spawnZ, label: r.label };
  }

  public cyclePenthouseTheme(): string {
    this.penthouseThemeIdx = (this.penthouseThemeIdx + 1) % this.penthouseThemes.length;
    const t = this.penthouseThemes[this.penthouseThemeIdx];
    this.penthouseSofaMat?.color.setHex(t.sofa);
    this.penthouseDuvetMat?.color.setHex(t.duvet);
    this.skylineMat?.color.setHex(t.sky);
    return t.label;
  }

  public getPenthouseThemeLabel(): string {
    return this.penthouseThemes[this.penthouseThemeIdx].label;
  }

  public exit(): void {
    this.activeId = null;
    this.root.visible = false;
    this.cashierHandsUp = false;
  }

  public setCashierHandsUp(up: boolean): void {
    this.cashierHandsUp = up;
  }

  public getRoomSpec(id: Exclude<Gta6InteriorId, null>): RoomSpec {
    return this.rooms[id];
  }

  public updateExterior(elapsed: number): void {
    const flashBlue = Math.floor(elapsed * 3.6) % 2 === 0;
    for (const m of this.policeBlueMats) m.color.setHex(flashBlue ? 0x3b82f6 : 0x1e3a8a);
    for (const m of this.policeRedMats) m.color.setHex(flashBlue ? 0x7f1d1d : 0xef4444);
  }

  public update(dt: number, elapsed: number): void {
    this.updateExterior(elapsed);
    if (!this.activeId) return;
    if (this.activeId === 'showroom') {
      for (let i = 0; i < this.turntables.length; i++) {
        this.turntables[i].group.rotation.y += dt * (0.42 + (i % 2) * 0.08);
      }
    } else if (this.activeId === 'supermart' && this.cashierRig) {
      const target = this.cashierHandsUp ? -2.9 : 0;
      this.cashierRig.leftShoulder.rotation.x += (target - this.cashierRig.leftShoulder.rotation.x) * Math.min(1, dt * 8);
      this.cashierRig.rightShoulder.rotation.x += (target - this.cashierRig.rightShoulder.rotation.x) * Math.min(1, dt * 8);
    } else if (this.activeId === 'penthouse' && this.tvScreenMat) {
      const palette = [0xec4899, 0x38bdf8, 0xf59e0b, 0x10b981, 0x8b5cf6];
      const idx = Math.floor(elapsed * 0.6) % palette.length;
      this.tvScreenMat.color.setHex(palette[idx]);
    } else if (this.activeId === 'hospital') {
      if (elapsed - this.lastEcgAt > 0.08) {
        this.lastEcgAt = elapsed;
        this.drawEcg(elapsed);
      }
    } else if (this.activeId === 'police_hq') {
      for (const p of this.prisonerRigs) {
        const s = Math.sin(elapsed * 0.9 + p.phase);
        p.rig.group.position.set(p.baseX + s * 0.9, 0, p.baseZ);
        p.rig.group.rotation.y = Math.cos(elapsed * 0.9 + p.phase) > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    } else if (this.activeId === 'iron_gym') {
      this.gym.updateAmbient(dt, elapsed);
    } else if (this.activeId === 'salon') {
      this.venues.salon.update(dt, elapsed);
    } else if (this.activeId === 'mega_garage') {
      this.venues.megaGarage.update(dt, elapsed);
    }
  }

  public updatePenthouseWarRoom(dt: number, totalTrophies: number): void {
    if (this.penthouseHoloGroup) {
      this.penthouseHoloGroup.rotation.y += dt * 0.55;
    }
    for (let i = 0; i < this.penthouseTrophyMeshes.length; i++) {
      const m = this.penthouseTrophyMeshes[i];
      const unlocked = i < totalTrophies;
      m.visible = unlocked;
      if (unlocked) {
        (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.52;
        m.rotation.y += dt * 0.8;
      }
    }
  }

  public getContext(px: number, pz: number): {
    nearbyShowroomCar: ShowroomCarState | null;
    supermartNearCounter: boolean;
    penthouseZone:
      | 'sofa'
      | 'tv'
      | 'wardrobe'
      | 'bed'
      | 'bar'
      | 'balcony'
      | 'war_table'
      | 'trophy_rack'
      | 'stock_desk'
      | null;
    hospitalZone: 'reception' | 'pharmacy' | 'bed' | null;
    policeZone: 'booking' | 'armory' | 'cells' | null;
  } {
    let nearbyShowroomCar: ShowroomCarState | null = null;
    let supermartNearCounter = false;
    let penthouseZone:
      | 'sofa'
      | 'tv'
      | 'wardrobe'
      | 'bed'
      | 'bar'
      | 'balcony'
      | 'war_table'
      | 'trophy_rack'
      | 'stock_desk'
      | null = null;
    let hospitalZone: 'reception' | 'pharmacy' | 'bed' | null = null;
    let policeZone: 'booking' | 'armory' | 'cells' | null = null;

    if (this.activeId === 'showroom') {
      let best = 4.6;
      for (const t of this.turntables) {
        const d = Math.hypot(px - t.wx, pz - t.wz);
        if (d < best) {
          best = d;
          nearbyShowroomCar = t.car;
        }
      }
    } else if (this.activeId === 'supermart') {
      const r = this.rooms.supermart;
      if (Math.hypot(px - (r.cx - 5.4), pz - (r.cz - 3.6)) < 4.2) {
        supermartNearCounter = true;
      }
    } else if (this.activeId === 'penthouse') {
      const r = this.rooms.penthouse;
      const lx = px - r.cx;
      const lz = pz - r.cz;
      if (Math.hypot(lx - 2.2, lz + 4.2) < 3.4) penthouseZone = 'war_table';
      else if (Math.hypot(lx + 10.6, lz + 4.6) < 3.4) penthouseZone = 'trophy_rack';
      else if (Math.hypot(lx - 8.8, lz + 6.2) < 3.4) penthouseZone = 'stock_desk';
      else if (lz < -6.2) penthouseZone = 'balcony';
      else if (Math.hypot(lx - 7.6, lz - 4.5) < 4.4) penthouseZone = 'bed';
      else if (Math.hypot(lx - 9.4, lz + 1.8) < 3.4) penthouseZone = 'wardrobe';
      else if (Math.hypot(lx + 6.5, lz - 6.6) < 3.4) penthouseZone = 'bar';
      else if (Math.hypot(lx + 9.2, lz - 1.0) < 3.8) penthouseZone = 'tv';
      else if (Math.hypot(lx + 2.2, lz - 1.0) < 3.8) penthouseZone = 'sofa';
    } else if (this.activeId === 'hospital') {
      const r = this.rooms.hospital;
      const lx = px - r.cx;
      const lz = pz - r.cz;
      if (Math.hypot(lx + 5.8, lz + 4.0) < 4.4) hospitalZone = 'reception';
      else if (Math.hypot(lx - 6.2, lz + 4.4) < 4.4) hospitalZone = 'pharmacy';
      else if (lx > 2.6 && lz > -1.4) hospitalZone = 'bed';
    } else if (this.activeId === 'police_hq') {
      const r = this.rooms.police_hq;
      const lx = px - r.cx;
      const lz = pz - r.cz;
      if (Math.hypot(lx + 2.0, lz + 4.0) < 4.6) policeZone = 'booking';
      else if (Math.hypot(lx + 9.4, lz + 6.6) < 4.2) policeZone = 'armory';
      else if (lx > 4.2 && lz > -5.2 && lz < 8.2) policeZone = 'cells';
    }
    return { nearbyShowroomCar, supermartNearCounter, penthouseZone, hospitalZone, policeZone };
  }

  public dispose(): void {
    this.ecgTex?.dispose();
    this.gym.dispose();
    this.venues.dispose();
    this.root.removeFromParent();
    this.exteriorPortals.removeFromParent();
  }
}
