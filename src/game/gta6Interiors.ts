import * as THREE from 'three';
import { CharacterRig, createNpcCharacter, createUltra3dMerchandiseCluster, createVehicleMesh } from './models';
import { ProceduralTextureSet } from './textures';
import { Gta6InteriorId, ShowroomCarState, VehicleKind, VehicleSpec } from './types';
import type { ColliderBox } from './world';

// Three isolated walkable 3D GTA 6 interiors elevated at Y = 340 so they never collide with
// the main city, existing underground interiors (-40), airport, or railway/transit corridors:
//  1. Bharat Luxury Motors (Car Showroom) — 4 rotating turntables with real hero vehicles
//  2. DesiMart 24x7 (Supermart) — 3 stocked aisles, cold fridge, cashier NPC, buy or rob register
//  3. Sea-View Penthouse — oak floor, panoramic glass balcony overlooking glowing skyline & sea

export const GTA6_INTERIOR_Y = 340;

export const SHOWROOM_DOOR = { x: 18, z: -20 };
export const SUPERMART_DOOR = { x: -20, z: 18 };
export const PENTHOUSE_DOOR = { x: 56, z: -20 };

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

export class Gta6Interiors {
  private root = new THREE.Group();
  private rooms: Record<Exclude<Gta6InteriorId, null>, RoomSpec>;
  private roomGroups: Record<Exclude<Gta6InteriorId, null>, THREE.Group>;
  private turntables: Array<{ group: THREE.Group; car: ShowroomCarState; wx: number; wz: number }> = [];
  private cashierRig: CharacterRig | null = null;
  private cashierHandsUp = false;
  private tvScreenMat: THREE.MeshBasicMaterial | null = null;
  private skylineMat: THREE.MeshBasicMaterial | null = null;
  private activeId: Gta6InteriorId = null;

  constructor(
    scene: THREE.Scene,
    textures: ProceduralTextureSet,
    getVehicleSpec: (kind: VehicleKind) => VehicleSpec
  ) {
    this.root.name = 'gta6_interiors_root';
    this.root.visible = false;

    const sr = this.buildShowroom(textures, getVehicleSpec);
    const sm = this.buildSupermart(textures);
    const ph = this.buildPenthouse();

    this.rooms = {
      showroom: sr.spec,
      supermart: sm.spec,
      penthouse: ph.spec,
    };
    this.roomGroups = {
      showroom: sr.group,
      supermart: sm.group,
      penthouse: ph.group,
    };

    this.root.add(sr.group, sm.group, ph.group);
    scene.add(this.root);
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
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 4.1, -halfD + 0.26);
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
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.2), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 3.25, -halfD + 0.25);
    g.add(sign);

    // Cold beverage fridges along back right
    for (let i = 0; i < 4; i++) {
      const fr = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 2.2, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 })
      );
      fr.position.set(1.5 + i * 2.0, 1.1, -halfD + 0.65);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.7), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
      glow.position.set(1.5 + i * 2.0, 1.15, -halfD + 1.07);
      g.add(fr, glow);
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
      new THREE.PlaneGeometry(340, 220),
      new THREE.MeshBasicMaterial({ color: 0x0c4a6e })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -18, -130);
    g.add(sea);

    this.skylineMat = new THREE.MeshBasicMaterial({ color: 0x1e1b4b });
    for (let i = -8; i <= 8; i++) {
      const h = 16 + ((Math.abs(i * 19) + 7) % 28);
      const w = 6 + (Math.abs(i) % 3) * 3;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), this.skylineMat);
      b.position.set(i * 11, -18 + h / 2, -92 - (Math.abs(i) % 3) * 14);
      g.add(b);
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.72, h * 0.72),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfbbf24 : 0x38bdf8 })
      );
      win.position.set(i * 11, -18 + h / 2, b.position.z + 4.1);
      g.add(win);
    }

    // L-Sofa (zone: sofa, x = -2.5, z = 1.5)
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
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

    // Wall-mounted glowing TV on left wall (zone: tv, x = -9.5, z = 1.0)
    const tvFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 2.2, 4.0),
      new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.3 })
    );
    tvFrame.position.set(-halfW + 0.32, 2.4, 1.0);
    this.tvScreenMat = new THREE.MeshBasicMaterial({ color: 0xec4899 });
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.85), this.tvScreenMat);
    tvScreen.rotation.y = Math.PI / 2;
    tvScreen.position.set(-halfW + 0.45, 2.4, 1.0);
    g.add(tvFrame, tvScreen);

    // King bed (zone: bed, x = 7.4, z = 4.5)
    const bedBase = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.65, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    bedBase.position.set(7.6, 0.32, 4.5);
    const duvet = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.35, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.78 })
    );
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

  public enter(id: Exclude<Gta6InteriorId, null>): { x: number; y: number; z: number; label: string } {
    this.activeId = id;
    this.root.visible = true;
    this.roomGroups.showroom.visible = id === 'showroom';
    this.roomGroups.supermart.visible = id === 'supermart';
    this.roomGroups.penthouse.visible = id === 'penthouse';
    this.cashierHandsUp = false;
    const r = this.rooms[id];
    return { x: r.spawnX, y: GTA6_INTERIOR_Y, z: r.spawnZ, label: r.label };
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

  public update(dt: number, elapsed: number): void {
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
    }
  }

  public getContext(px: number, pz: number): {
    nearbyShowroomCar: ShowroomCarState | null;
    supermartNearCounter: boolean;
    penthouseZone: 'sofa' | 'tv' | 'wardrobe' | 'bed' | 'bar' | 'balcony' | null;
  } {
    let nearbyShowroomCar: ShowroomCarState | null = null;
    let supermartNearCounter = false;
    let penthouseZone: 'sofa' | 'tv' | 'wardrobe' | 'bed' | 'bar' | 'balcony' | null = null;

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
      if (lz < -6.2) penthouseZone = 'balcony';
      else if (Math.hypot(lx - 7.6, lz - 4.5) < 4.4) penthouseZone = 'bed';
      else if (Math.hypot(lx - 9.4, lz + 1.8) < 3.4) penthouseZone = 'wardrobe';
      else if (Math.hypot(lx + 6.5, lz - 6.6) < 3.4) penthouseZone = 'bar';
      else if (Math.hypot(lx + 9.2, lz - 1.0) < 3.8) penthouseZone = 'tv';
      else if (Math.hypot(lx + 2.2, lz - 1.0) < 3.8) penthouseZone = 'sofa';
    }
    return { nearbyShowroomCar, supermartNearCounter, penthouseZone };
  }

  public dispose(): void {
    this.root.removeFromParent();
  }
}
