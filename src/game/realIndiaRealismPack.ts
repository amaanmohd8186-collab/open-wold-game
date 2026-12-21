import * as THREE from 'three';
import type { WeatherType } from './types';
import type { WorldVehicle } from './world';

export const REALISM_SPOTS = {
  carWash: { x: -42, z: 2, name: 'Desi Mechanic & Foam Car Wash' },
  atmBooth: { x: 16, z: -20, name: 'Bharat ATM Booth' },
  clinic: { x: -18, z: -38, name: 'Mohalla City Clinic' },
  temple: { x: -54, z: -8, name: 'Morning Temple & Dhoop Bell' },
  metroWest: { x: -34, z: 36, name: 'West Market Metro Station' },
  metroEast: { x: 34, z: -32, name: 'East Plaza Metro Station' },
} as const;

export type RealismSpotKey = keyof typeof REALISM_SPOTS;

interface DeliveryTargetDef {
  customerName: string;
  spotLabel: string;
  x: number;
  z: number;
  rewardCash: number;
}

const DELIVERY_TARGETS: DeliveryTargetDef[] = [
  { customerName: 'Ramesh', spotLabel: 'West Market Metro Station', x: -34, z: 36, rewardCash: 350 },
  { customerName: 'Priya', spotLabel: 'ISRO Office Plaza', x: -44, z: -15, rewardCash: 420 },
  { customerName: 'Kabir', spotLabel: 'Nukkad Chai Tapri', x: -24, z: 12, rewardCash: 300 },
  { customerName: 'Neha', spotLabel: 'Bharat Mela Jhula Park', x: 46, z: -22, rewardCash: 450 },
  { customerName: 'Vikram', spotLabel: 'Bharat Gym Arena', x: 42, z: 30, rewardCash: 380 },
];

export interface ActiveTiffinDelivery {
  customerName: string;
  spotLabel: string;
  timeLeftSec: number;
  distanceM: number;
  rewardCash: number;
}

export interface RealismUpgradeUiState {
  isRidingMetro: boolean;
  currentMetroStation: string;
  atmCooldownSec: number;
  templeCooldownSec: number;
  clinicCooldownSec: number;
  washesCompleted: number;
  deliveriesCompleted: number;
  vehicleDirtPct: number;
  activeDelivery: ActiveTiffinDelivery | null;
}

export interface RealismUpgradeCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onHealPlayer: (hp: number, stamina: number) => void;
  onSpeakHindi: (text: string) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onRepairAndWashActive?: () => void;
}

interface IncensePuff {
  x: number;
  y: number;
  z: number;
  vy: number;
  life: number;
}

interface MudDrop {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

export class RealIndiaRealismPack {
  private readonly root = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly callbacks: RealismUpgradeCallbacks;

  private elapsed = 0;
  private disposed = false;

  // 1. Mechanic & Foam Car Wash Bay
  private washBrushL!: THREE.Mesh;
  private washBrushR!: THREE.Mesh;
  private washBrushTop!: THREE.Mesh;
  private washActiveTimer = 0;
  private washCooldown = 0;
  private washesCompleted = 0;

  // 2. Elevated Metro Viaduct & 3-Car Train
  private metroCurve!: THREE.CatmullRomCurve3;
  private metroCars: THREE.Group[] = [];
  private metroProgress = 0;
  private isRidingMetro = false;

  // 3. ATM, Clinic & Morning Temple
  private atmCooldown = 0;
  private clinicCooldown = 0;
  private templeCooldown = 0;
  private bellPivot!: THREE.Group;
  private bellVel = 0;
  private bellAngle = 0;
  private incenseDrops: IncensePuff[] = [];
  private incensePosAttr!: THREE.BufferAttribute;

  // 4. Tiffin Delivery Beacon & State
  private deliveryIdx = 0;
  private activeDeliveryDef: DeliveryTargetDef | null = null;
  private deliveryTimeLeft = 0;
  private deliveryLastDist = 0;
  private deliveriesCompleted = 0;
  private deliveryBeacon!: THREE.Group;
  private deliveryRing!: THREE.Mesh;

  // 5. Night Streetlamp Pools, Afternoon Heat Haze & Vehicle Tire Mud Spray
  private lampGlowMats: THREE.MeshBasicMaterial[] = [];
  private heatHazePlanes: THREE.Mesh[] = [];
  private heatHazeMat!: THREE.MeshBasicMaterial;
  private mudDrops: MudDrop[] = [];
  private mudPosAttr!: THREE.BufferAttribute;
  private lastVehicleDirtPct = 0;

  // Reusable math & owned textures
  private readonly _worldPos = new THREE.Vector3();
  private readonly _lookPos = new THREE.Vector3();
  private readonly _tan = new THREE.Vector3();
  private readonly ownedTextures: THREE.Texture[] = [];

  constructor(
    worldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: RealismUpgradeCallbacks,
  ) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.callbacks = callbacks;
    this.root.name = 'real_india_realism_upgrade_pack';
    this.worldGroup.add(this.root);

    this.buildMechanicAndCarWashBay();
    this.buildElevatedMetroSystem();
    this.buildAtmAndClinicHubs();
    this.buildMorningTempleAndDhoop();
    this.buildDeliveryBeacon();
    this.buildStreetlampsHeatAndMud();
  }

  private createSignTex(title: string, sub: string, bg: string, border: string): THREE.CanvasTexture {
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
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 46);
      ctx.fillStyle = border;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(sub, 256, 92);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.ownedTextures.push(tex);
    return tex;
  }

  private buildMechanicAndCarWashBay(): void {
    const gy = this.getSurfaceHeight(REALISM_SPOTS.carWash.x, REALISM_SPOTS.carWash.z);
    const g = new THREE.Group();
    g.position.set(REALISM_SPOTS.carWash.x, gy, REALISM_SPOTS.carWash.z);

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.18 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.65 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const brushMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.85, metalness: 0.05 });

    const pad = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 12.2), floorMat);
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    g.add(pad);

    // Wash Gantry Columns & Overhead Sign
    for (const sx of [-3.6, 3.6]) {
      for (const sz of [-3.4, 3.4]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.8, 0.45), steelMat);
        col.position.set(sx, 2.4, sz);
        g.add(col);
      }
    }
    const topArch = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.65, 7.6), steelMat);
    topArch.position.set(0, 4.85, 0);
    g.add(topArch);

    // Spinning Vertical & Overhead Foam Brushes
    const vBrushGeo = new THREE.CylinderGeometry(0.75, 0.75, 2.8, 12);
    this.washBrushL = new THREE.Mesh(vBrushGeo, brushMat);
    this.washBrushL.position.set(-2.1, 1.8, 0);
    this.washBrushR = new THREE.Mesh(vBrushGeo, brushMat);
    this.washBrushR.position.set(2.1, 1.8, 0);

    const tBrushGeo = new THREE.CylinderGeometry(0.55, 0.55, 4.2, 12);
    tBrushGeo.rotateZ(Math.PI / 2);
    this.washBrushTop = new THREE.Mesh(tBrushGeo, orangeMat);
    this.washBrushTop.position.set(0, 3.55, 0);
    g.add(this.washBrushL, this.washBrushR, this.washBrushTop);

    const signTex = this.createSignTex('DESI MECHANIC & CAR WASH', 'DRIVE IN: FULL REPAIR + FOAM WASH', '#082f49', '#38bdf8');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 1.25, 0.24),
      [steelMat, steelMat, steelMat, steelMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
    );
    sign.position.set(0, 5.45, 3.85);
    g.add(sign);

    this.root.add(g);
  }

  private buildElevatedMetroSystem(): void {
    const metroGroup = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75, metalness: 0.1 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.28 });
    const cyanLed = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

    // Elevated closed spline loop over city districts (y = 8.4m viaduct height)
    const pts = [
      new THREE.Vector3(-42, 8.4, 38),
      new THREE.Vector3(0, 8.4, 46),
      new THREE.Vector3(44, 8.4, 24),
      new THREE.Vector3(44, 8.4, -34),
      new THREE.Vector3(0, 8.4, -50),
      new THREE.Vector3(-46, 8.4, -30),
    ];
    this.metroCurve = new THREE.CatmullRomCurve3(pts, true);

    const deckGeo = new THREE.TubeGeometry(this.metroCurve, 120, 1.45, 8, true);
    const deck = new THREE.Mesh(deckGeo, concreteMat);
    metroGroup.add(deck);

    // Concrete Support Piers along loop
    for (let i = 0; i < 16; i++) {
      const p = this.metroCurve.getPointAt(i / 16);
      const gy = this.getSurfaceHeight(p.x, p.z);
      const h = Math.max(2, p.y - gy);
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, h, 10), concreteMat);
      pier.position.set(p.x, gy + h * 0.5, p.z);
      metroGroup.add(pier);
    }

    // Two Boarding Stations (West Market & East Plaza)
    for (const st of [REALISM_SPOTS.metroWest, REALISM_SPOTS.metroEast]) {
      const gy = this.getSurfaceHeight(st.x, st.z);
      const sg = new THREE.Group();
      sg.position.set(st.x, gy, st.z);

      const stair = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.4, 7.2), concreteMat);
      stair.position.y = 0.2;
      sg.add(stair);
      for (const sx of [-2.4, 2.4]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 8.2, 8), railMat);
        col.position.set(sx, 4.1, 0);
        sg.add(col);
      }
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.4, 8.5), railMat);
      canopy.position.y = 8.4;
      sg.add(canopy);
      const tex = this.createSignTex(st.name.toUpperCase(), 'ELEVATED BHARAT METRO', '#091529', '#22d3ee');
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 1.15, 0.22),
        [railMat, railMat, railMat, railMat, new THREE.MeshBasicMaterial({ map: tex }), new THREE.MeshBasicMaterial({ map: tex })],
      );
      board.position.set(0, 4.8, 3.6);
      sg.add(board);
      metroGroup.add(sg);
    }

    // 3-Car Silver & Cyan Elevated Metro Train
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.22 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.4 });
    for (let i = 0; i < 3; i++) {
      const car = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.4, 7.4), bodyMat);
      shell.position.y = 2.0;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.35, 7.45), cyanLed);
      stripe.position.y = 1.45;
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.75, 6.2), glassMat);
      win.position.y = 2.35;
      car.add(shell, stripe, win);
      metroGroup.add(car);
      this.metroCars.push(car);
    }

    this.root.add(metroGroup);
  }

  private buildAtmAndClinicHubs(): void {
    // 1. Bharat ATM Kiosk
    const atmY = this.getSurfaceHeight(REALISM_SPOTS.atmBooth.x, REALISM_SPOTS.atmBooth.z);
    const atm = new THREE.Group();
    atm.position.set(REALISM_SPOTS.atmBooth.x, atmY, REALISM_SPOTS.atmBooth.z);

    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 });
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.0, 2.0), blueMat);
    kiosk.position.y = 1.5;
    atm.add(kiosk);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.15), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    screen.position.set(0, 1.55, 1.0);
    atm.add(screen);
    const atmTex = this.createSignTex('BHARAT ATM 24x7', 'INSTANT ₹500 CASH WITHDRAW', '#1e3a8a', '#38bdf8');
    const atmSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.75, 0.2),
      [blueMat, blueMat, blueMat, blueMat, new THREE.MeshBasicMaterial({ map: atmTex }), new THREE.MeshBasicMaterial({ map: atmTex })],
    );
    atmSign.position.set(0, 3.15, 0.98);
    atm.add(atmSign);
    this.root.add(atm);

    // 2. Mohalla City Clinic / Hospital Booth
    const clY = this.getSurfaceHeight(REALISM_SPOTS.clinic.x, REALISM_SPOTS.clinic.z);
    const clinic = new THREE.Group();
    clinic.position.set(REALISM_SPOTS.clinic.x, clY, REALISM_SPOTS.clinic.z);
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.38 });

    const bldg = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 5.2), whiteMat);
    bldg.position.y = 1.8;
    clinic.add(bldg);
    const cBarV = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.45, 0.2), redMat);
    cBarV.position.set(0, 2.4, 2.68);
    const cBarH = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 0.2), redMat);
    cBarH.position.set(0, 2.4, 2.68);
    clinic.add(cBarV, cBarH);
    const clTex = this.createSignTex('MOHALLA CITY CLINIC', 'FIRST AID • FULL HP HEAL', '#7f1d1d', '#fca5a5');
    const clSign = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.0, 0.22),
      [whiteMat, whiteMat, whiteMat, whiteMat, new THREE.MeshBasicMaterial({ map: clTex }), new THREE.MeshBasicMaterial({ map: clTex })],
    );
    clSign.position.set(0, 4.1, 2.55);
    clinic.add(clSign);
    this.root.add(clinic);
  }

  private buildMorningTempleAndDhoop(): void {
    const gy = this.getSurfaceHeight(REALISM_SPOTS.temple.x, REALISM_SPOTS.temple.z);
    const g = new THREE.Group();
    g.position.set(REALISM_SPOTS.temple.x, gy, REALISM_SPOTS.temple.z);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.78 });
    const saffronMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.18 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 7.2), stoneMat);
    base.position.y = 0.28;
    g.add(base);

    for (const sx of [-2.4, 2.4]) {
      for (const sz of [-2.4, 2.4]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 4.2, 10), stoneMat);
        p.position.set(sx, 2.45, sz);
        g.add(p);
      }
    }

    const shikhara = new THREE.Mesh(new THREE.ConeGeometry(4.4, 4.2, 4), saffronMat);
    shikhara.rotation.y = Math.PI / 4;
    shikhara.position.y = 6.6;
    g.add(shikhara);

    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 8), brassMat);
    kalash.position.y = 9.0;
    g.add(kalash);

    // Swinging Brass Temple Bell (Ghanti)
    this.bellPivot = new THREE.Group();
    this.bellPivot.position.set(0, 4.35, 1.4);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), brassMat);
    chain.position.y = -0.45;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.68, 12), brassMat);
    bell.position.y = -1.1;
    this.bellPivot.add(chain, bell);
    g.add(this.bellPivot);

    // Rising Incense (Dhoop) Smoke Particles
    const iCount = 24;
    const iPos = new Float32Array(iCount * 3);
    for (let i = 0; i < iCount; i++) {
      this.incenseDrops.push({
        x: (Math.random() - 0.5) * 0.28,
        y: 0.9 + Math.random() * 2.2,
        z: -0.4 + (Math.random() - 0.5) * 0.28,
        vy: 0.65 + Math.random() * 0.4,
        life: Math.random(),
      });
      iPos[i * 3] = this.incenseDrops[i].x;
      iPos[i * 3 + 1] = this.incenseDrops[i].y;
      iPos[i * 3 + 2] = this.incenseDrops[i].z;
    }
    const iGeo = new THREE.BufferGeometry();
    this.incensePosAttr = new THREE.BufferAttribute(iPos, 3);
    iGeo.setAttribute('position', this.incensePosAttr);
    g.add(
      new THREE.Points(
        iGeo,
        new THREE.PointsMaterial({ color: 0xfef3c7, size: 0.38, transparent: true, opacity: 0.48, depthWrite: false }),
      ),
    );

    const tLight = new THREE.PointLight(0xfbbf24, 2.0, 22, 1.3);
    tLight.position.set(0, 3.6, 0.5);
    g.add(tLight);
    this.root.add(g);
  }

  private buildDeliveryBeacon(): void {
    this.deliveryBeacon = new THREE.Group();
    this.deliveryBeacon.visible = false;

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 2.2, 42, 12, 1, true), beamMat);
    beam.position.y = 21;
    this.deliveryBeacon.add(beam);

    this.deliveryRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.22, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xfde047 }),
    );
    this.deliveryRing.rotation.x = Math.PI / 2;
    this.deliveryRing.position.y = 0.8;
    this.deliveryBeacon.add(this.deliveryRing);
    this.root.add(this.deliveryBeacon);
  }

  private buildStreetlampsHeatAndMud(): void {
    // 1. Night Streetlamps with Soft Ground Light Pools along Main Roads
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.32 });
    const glowGeo = new THREE.CircleGeometry(4.2, 16);
    glowGeo.rotateX(-Math.PI / 2);

    const lampCoords: Array<[number, number]> = [
      [-9, -32],
      [9, -32],
      [-9, -4],
      [9, -4],
      [-9, 24],
      [9, 24],
      [-28, 12],
      [28, 12],
    ];
    for (const [lx, lz] of lampCoords) {
      const gy = this.getSurfaceHeight(lx, lz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 8), poleMat);
      pole.position.set(lx, gy + 3.1, lz);
      this.root.add(pole);

      const gMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pool = new THREE.Mesh(glowGeo, gMat);
      pool.position.set(lx, gy + 0.05, lz);
      this.root.add(pool);
      this.lampGlowMats.push(gMat);
    }

    // 2. Afternoon Highway Heat Haze Shimmer Layers
    this.heatHazeMat = new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (const hz of [-42, -16, 12]) {
      const hy = this.getSurfaceHeight(0, hz);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), this.heatHazeMat);
      plane.position.set(0, hy + 1.15, hz);
      this.root.add(plane);
      this.heatHazePlanes.push(plane);
    }

    // 3. Dynamic Vehicle Mud / Rain Tire Spray Particles
    const mCount = 40;
    const mPos = new Float32Array(mCount * 3);
    for (let i = 0; i < mCount; i++) {
      mPos[i * 3 + 1] = -999;
      this.mudDrops.push({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0 });
    }
    const mGeo = new THREE.BufferGeometry();
    this.mudPosAttr = new THREE.BufferAttribute(mPos, 3);
    mGeo.setAttribute('position', this.mudPosAttr);
    const mudPts = new THREE.Points(
      mGeo,
      new THREE.PointsMaterial({ color: 0x92400e, size: 0.28, transparent: true, opacity: 0.78, depthWrite: false }),
    );
    mudPts.frustumCulled = false;
    this.root.add(mudPts);
  }

  public useAtmCash(): void {
    if (this.atmCooldown > 0) {
      this.callbacks.onBanner('ATM Cooling Down', `Wait ${Math.ceil(this.atmCooldown)}s before next withdraw`, 'alert');
      return;
    }
    this.atmCooldown = 25;
    this.callbacks.onAddCash(500, 'Bharat ATM Withdraw');
    this.callbacks.onSpeakHindi('ATM se paanch sau rupaye nikal liye!');
    this.callbacks.onBanner('ATM Cash Withdrawn!', '+₹500 Added to Wallet', 'neon');
  }

  public healAtClinic(): void {
    if (this.clinicCooldown > 0) {
      this.callbacks.onBanner('Clinic Recovery', `Next free checkup in ${Math.ceil(this.clinicCooldown)}s`, 'alert');
      return;
    }
    this.clinicCooldown = 15;
    this.callbacks.onHealPlayer(100, 100);
    this.callbacks.onSpeakHindi('Doctor ne bilkul fit kar diya!');
    this.callbacks.onBanner('Mohalla Clinic Checkup', 'Health & Stamina Restored 100%', 'neon');
  }

  public ringTempleBell(): void {
    if (this.templeCooldown > 0) {
      this.bellVel += 4.5;
      return;
    }
    this.templeCooldown = 12;
    this.bellVel += 6.2;
    this.callbacks.onHealPlayer(15, 35);
    this.callbacks.onSpeakHindi('Mandir ki ghanti baji! Shubh din!');
    this.callbacks.onBanner('Temple Blessing', '+15 HP • +35 Stamina & Peace', 'sunset');
  }

  public toggleMetroRide(): boolean {
    this.isRidingMetro = !this.isRidingMetro;
    if (this.isRidingMetro) {
      this.callbacks.onSpeakHindi('Bharat Metro mein aapka swagat hai!');
      this.callbacks.onBanner('Riding Elevated Metro', 'Click Exit Metro anytime to step down!', 'neon');
    }
    return this.isRidingMetro;
  }

  public startTiffinDelivery(): void {
    const def = DELIVERY_TARGETS[this.deliveryIdx % DELIVERY_TARGETS.length];
    this.deliveryIdx += 1;
    this.activeDeliveryDef = def;
    this.deliveryTimeLeft = 45;
    const gy = this.getSurfaceHeight(def.x, def.z);
    this.deliveryBeacon.position.set(def.x, gy, def.z);
    this.deliveryBeacon.visible = true;
    this.callbacks.onSpeakHindi(`${def.customerName} ke liye garam tiffin deliver karo!`);
    this.callbacks.onBanner('Tiffin Delivery Started!', `Deliver to ${def.customerName} at ${def.spotLabel} (45s)`, 'sunset');
  }

  public cancelTiffinDelivery(): void {
    this.activeDeliveryDef = null;
    this.deliveryBeacon.visible = false;
  }

  public getMetroCameraPose(): { pos: THREE.Vector3; lookAt: THREE.Vector3 } | null {
    if (!this.isRidingMetro || !this.metroCars[0]) return null;
    this.metroCars[0].getWorldPosition(this._worldPos);
    const ahead = (this.metroProgress + 0.04) % 1;
    this.metroCurve.getPointAt(ahead, this._lookPos);
    this._worldPos.y += 3.2;
    this._lookPos.y += 1.4;
    return { pos: this._worldPos, lookAt: this._lookPos };
  }

  public getUiState(): RealismUpgradeUiState {
    const currentStation = this.metroProgress < 0.5 ? 'West Market Station' : 'East Plaza Station';
    return {
      isRidingMetro: this.isRidingMetro,
      currentMetroStation: currentStation,
      atmCooldownSec: Math.ceil(this.atmCooldown),
      templeCooldownSec: Math.ceil(this.templeCooldown),
      clinicCooldownSec: Math.ceil(this.clinicCooldown),
      washesCompleted: this.washesCompleted,
      deliveriesCompleted: this.deliveriesCompleted,
      vehicleDirtPct: this.lastVehicleDirtPct,
      activeDelivery: this.activeDeliveryDef
        ? {
            customerName: this.activeDeliveryDef.customerName,
            spotLabel: this.activeDeliveryDef.spotLabel,
            timeLeftSec: this.deliveryTimeLeft,
            distanceM: this.deliveryLastDist,
            rewardCash: this.activeDeliveryDef.rewardCash,
          }
        : null,
    };
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    activeVehicle: WorldVehicle | null;
    weather: WeatherType;
    gameTimeHours: number;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, playerX, playerZ, activeVehicle, weather, gameTimeHours, isMainOutdoor } = params;
    this.elapsed += dt;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    this.atmCooldown = Math.max(0, this.atmCooldown - dt);
    this.clinicCooldown = Math.max(0, this.clinicCooldown - dt);
    this.templeCooldown = Math.max(0, this.templeCooldown - dt);
    this.washCooldown = Math.max(0, this.washCooldown - dt);

    // 1. Elevated 3-Car Metro Train glide along viaduct curve
    this.metroProgress = (this.metroProgress + dt * 0.036) % 1;
    for (let i = 0; i < this.metroCars.length; i++) {
      const t = (this.metroProgress - i * 0.038 + 1) % 1;
      const p = this.metroCurve.getPointAt(t);
      this.metroCurve.getTangentAt(t, this._tan);
      const car = this.metroCars[i];
      car.position.copy(p);
      car.lookAt(p.x + this._tan.x, p.y + this._tan.y, p.z + this._tan.z);
    }

    // 2. Dynamic Vehicle Mud/Dirt Accumulation & Desi Car Wash Bay
    if (activeVehicle) {
      const spd = Math.abs(activeVehicle.speed);
      const inWashBay = Math.hypot(activeVehicle.x - REALISM_SPOTS.carWash.x, activeVehicle.z - REALISM_SPOTS.carWash.z) < 5.5;
      if (inWashBay && this.washCooldown <= 0) {
        this.washCooldown = 5.5;
        this.washActiveTimer = 3.2;
        this.washesCompleted += 1;
        activeVehicle.dirtLevel = 0;
        this.callbacks.onRepairAndWashActive?.();
        this.callbacks.onAddCash(-50, 'Foam Car Wash & Repair');
        this.callbacks.onSpeakHindi('Gaadi chamak gayi aur engine set ho gaya!');
        this.callbacks.onBanner('Foam Wash & Repair Done!', '100% HP & Zero Dirt (-₹50)', 'neon');
      } else if (spd > 4.5) {
        const rainMul = weather === 'storm' ? 0.055 : weather === 'rain' ? 0.032 : 0.012;
        activeVehicle.dirtLevel = Math.min(1, (activeVehicle.dirtLevel ?? 0) + rainMul * dt);
      }
      this.lastVehicleDirtPct = Math.round((activeVehicle.dirtLevel ?? 0) * 100);

      // Tire Mud / Spray Burst Particles
      if (spd > 8.5 && (weather !== 'clear' || (activeVehicle.dirtLevel ?? 0) > 0.25)) {
        for (const d of this.mudDrops) {
          if (d.life <= 0) {
            d.life = 0.45 + Math.random() * 0.25;
            d.x = activeVehicle.x + (Math.random() - 0.5) * 1.6;
            d.y = activeVehicle.y + 0.22;
            d.z = activeVehicle.z + (Math.random() - 0.5) * 1.6;
            d.vx = (Math.random() - 0.5) * 1.8;
            d.vy = 1.6 + Math.random() * 1.4;
            d.vz = (Math.random() - 0.5) * 1.8;
            break;
          }
        }
      }
    }

    if (this.washActiveTimer > 0) {
      this.washActiveTimer -= dt;
      this.washBrushL.rotation.y += dt * 11;
      this.washBrushR.rotation.y -= dt * 11;
      this.washBrushTop.rotation.x += dt * 9;
    } else {
      this.washBrushL.rotation.y += dt * 1.2;
      this.washBrushR.rotation.y -= dt * 1.2;
    }

    // 3. Temple Bell Pendulum & Rising Dhoop Incense Smoke
    this.bellVel += -this.bellAngle * 18 * dt;
    this.bellVel *= Math.exp(-2.4 * dt);
    this.bellAngle += this.bellVel * dt;
    this.bellPivot.rotation.z = this.bellAngle;

    const iArr = this.incensePosAttr.array as Float32Array;
    for (let i = 0; i < this.incenseDrops.length; i++) {
      const p = this.incenseDrops[i];
      p.life += dt;
      p.y += p.vy * dt;
      if (p.life > 1.8) {
        p.life = 0;
        p.y = 0.9;
      }
      iArr[i * 3] = p.x + Math.sin(this.elapsed * 2.2 + i) * 0.14;
      iArr[i * 3 + 1] = p.y;
      iArr[i * 3 + 2] = p.z + Math.cos(this.elapsed * 1.9 + i) * 0.12;
    }
    this.incensePosAttr.needsUpdate = true;

    // 4. Tiffin Food Delivery Timer & Arrival Check
    if (this.activeDeliveryDef) {
      this.deliveryTimeLeft = Math.max(0, this.deliveryTimeLeft - dt);
      const dist = Math.hypot(playerX - this.activeDeliveryDef.x, playerZ - this.activeDeliveryDef.z);
      this.deliveryLastDist = Math.round(dist);
      this.deliveryRing.rotation.z += dt * 2.4;

      if (dist < 6.0) {
        const won = this.activeDeliveryDef;
        this.activeDeliveryDef = null;
        this.deliveryBeacon.visible = false;
        this.deliveriesCompleted += 1;
        this.callbacks.onAddCash(won.rewardCash, `Tiffin for ${won.customerName}`);
        this.callbacks.onSpeakHindi(`Shukriya! ${won.customerName} ko tiffin mil gaya!`);
        this.callbacks.onBanner('Tiffin Delivered!', `+₹${won.rewardCash} Tip from ${won.customerName}`, 'sunset');
      } else if (this.deliveryTimeLeft <= 0) {
        this.activeDeliveryDef = null;
        this.deliveryBeacon.visible = false;
        this.callbacks.onBanner('Delivery Timed Out', 'Tiffin got cold — try another order!', 'alert');
      }
    }

    // 5. Night Streetlamp Light Pools & Afternoon Heat Haze
    const isNight = gameTimeHours >= 18.2 || gameTimeHours <= 6.2;
    const wantLampOp = isNight ? 0.34 : 0.0;
    for (const mat of this.lampGlowMats) {
      mat.opacity += (wantLampOp - mat.opacity) * (1 - Math.exp(-3 * dt));
    }

    const isHotNoon = weather === 'clear' && gameTimeHours >= 11.5 && gameTimeHours <= 16.0;
    const wantHaze = isHotNoon ? 0.07 + Math.sin(this.elapsed * 6) * 0.02 : 0.0;
    this.heatHazeMat.opacity += (wantHaze - this.heatHazeMat.opacity) * (1 - Math.exp(-3 * dt));

    // 6. Mud Drops Particle Integration
    const mArr = this.mudPosAttr.array as Float32Array;
    for (let i = 0; i < this.mudDrops.length; i++) {
      const d = this.mudDrops[i];
      if (d.life <= 0) {
        mArr[i * 3 + 1] = -999;
        continue;
      }
      d.life -= dt;
      d.vy -= 9.5 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      mArr[i * 3] = d.x;
      mArr[i * 3 + 1] = d.y;
      mArr[i * 3 + 2] = d.z;
    }
    this.mudPosAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.disposed = true;
    this.ownedTextures.forEach((t) => t.dispose());
    this.worldGroup.remove(this.root);
    this.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
  }
}
