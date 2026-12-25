import * as THREE from 'three';
import type { WeatherType } from './types';
import type { WorldVehicle } from './world';

export type BharatMetroViewMode = 'window_left' | 'window_right' | 'cab_fp' | 'aisle_fp';

export interface MetroStationDef {
  id: number;
  name: string;
  shortName: string;
  t: number;
  x: number;
  z: number;
}

export const METRO_STATIONS: MetroStationDef[] = [
  { id: 0, name: 'West Market Station', shortName: 'West Mkt', t: 0.0, x: -42, z: 38 },
  { id: 1, name: 'Central Connaught Station', shortName: 'Central', t: 0.25, x: 4, z: 48 },
  { id: 2, name: 'East Plaza Station', shortName: 'East Plaza', t: 0.5, x: 44, z: -8 },
  { id: 3, name: 'North Skyline Station', shortName: 'North Sky', t: 0.75, x: -10, z: -48 },
];

export const REALISM_SPOTS = {
  carWash: { x: -42, z: 2, name: 'Desi Mechanic & Foam Car Wash' },
  atmBooth: { x: 16, z: -20, name: 'Bharat ATM Booth' },
  clinic: { x: -18, z: -38, name: 'Mohalla City Clinic' },
  temple: { x: -54, z: -8, name: 'Morning Temple & Dhoop Bell' },
  metroWest: { x: -42, z: 38, name: 'West Market Metro Station' },
  metroEast: { x: 44, z: -8, name: 'East Plaza Metro Station' },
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
  nextMetroStation: string;
  metroCoachIdx: number;
  metroViewMode: BharatMetroViewMode;
  metroSpeedKmh: number;
  metroStatus: 'Cruising' | 'Stopping' | 'Doors Open' | 'Departing';
  metroOnboardCount: number;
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

  // 2. Elevated Skyline Metro Viaduct, 4 Stations, 4-Car Train & Boarding Passengers
  private metroCurve!: THREE.CatmullRomCurve3;
  private metroCars: THREE.Group[] = [];
  private metroDoorPairs: Array<{ leftFront: THREE.Mesh; leftBack: THREE.Mesh; rightFront: THREE.Mesh; rightBack: THREE.Mesh }> = [];
  private metroStraps: THREE.Mesh[] = [];
  private metroProgress = 0.0;
  private metroSpeed = 0.032;
  private metroState: 'cruising' | 'decelerating' | 'doors_open' | 'accelerating' = 'cruising';
  private metroDwellTimer = 0;
  private metroDoorAnim = 0; // 0 closed, 1 open
  private metroLastStopIdx = -1;
  private metroCoachIdx = 1; // default Window Lounge (Coach 2)
  private metroViewMode: BharatMetroViewMode = 'window_left';
  private metroOnboardCount = 12;
  private isRidingMetro = false;
  private stationBoardCtxs: Array<{ ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; stIdx: number }> = [];
  private stationBoardUpdateTimer = 0;
  private metroStationPassengers: Array<{
    mesh: THREE.Group;
    stationIdx: number;
    waitLocalPos: THREE.Vector3;
    phase: number;
    role: 'waiting' | 'boarding' | 'alighting' | 'done';
    animT: number;
    startPos: THREE.Vector3;
    targetPos: THREE.Vector3;
  }> = [];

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
  private readonly _side = new THREE.Vector3();
  private readonly _up = new THREE.Vector3(0, 1, 0);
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
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72, metalness: 0.12 });
    const darkConcreteMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8, metalness: 0.1 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.25 });
    const glassCanopyMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.3,
    });
    const cyanLed = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const warmLed = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    // Elevated closed spline loop crossing the city skyline (y = 10.6m viaduct height)
    const pts = [
      new THREE.Vector3(-42, 10.6, 38),
      new THREE.Vector3(-18, 10.6, 48),
      new THREE.Vector3(4, 10.6, 48),
      new THREE.Vector3(34, 10.6, 34),
      new THREE.Vector3(44, 10.6, -8),
      new THREE.Vector3(36, 10.6, -38),
      new THREE.Vector3(-10, 10.6, -48),
      new THREE.Vector3(-46, 10.6, -24),
    ];
    this.metroCurve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.42);

    // Sculpted elevated deck + dual steel rails + glowing cyan skyline guide strip
    const deckGeo = new THREE.TubeGeometry(this.metroCurve, 160, 1.55, 6, true);
    const deck = new THREE.Mesh(deckGeo, darkConcreteMat);
    deck.scale.set(1, 0.36, 1);
    deck.position.y = 6.75; // compensate scaled Y around 10.6
    metroGroup.add(deck);

    // Concrete deck slab segments, parapet curbs, steel sleepers & skyline LEDs
    const segCount = 96;
    const tieGeo = new THREE.BoxGeometry(3.2, 0.16, 0.28);
    const railSegGeo = new THREE.BoxGeometry(0.14, 0.18, 3.6);
    const slabGeo = new THREE.BoxGeometry(3.5, 0.45, 3.8);
    const ledGeo = new THREE.BoxGeometry(0.12, 0.12, 3.6);
    const parapetGeo = new THREE.BoxGeometry(0.24, 0.85, 3.8);
    for (let i = 0; i < segCount; i++) {
      const p = this.metroCurve.getPointAt(i / segCount);
      this.metroCurve.getTangentAt(i / segCount, this._tan);
      const sg = new THREE.Group();
      sg.position.copy(p);
      sg.lookAt(p.x + this._tan.x, p.y + this._tan.y, p.z + this._tan.z);

      const slab = new THREE.Mesh(slabGeo, concreteMat);
      slab.position.y = -0.24;
      sg.add(slab);
      const parL = new THREE.Mesh(parapetGeo, darkConcreteMat);
      parL.position.set(-1.68, 0.32, 0);
      const parR = new THREE.Mesh(parapetGeo, darkConcreteMat);
      parR.position.set(1.68, 0.32, 0);
      sg.add(parL, parR);
      const ledL = new THREE.Mesh(ledGeo, cyanLed);
      ledL.position.set(-1.82, -0.05, 0);
      const ledR = new THREE.Mesh(ledGeo, cyanLed);
      ledR.position.set(1.82, -0.05, 0);
      sg.add(ledL, ledR);
      const railL = new THREE.Mesh(railSegGeo, railMat);
      railL.position.set(-0.72, 0.08, 0);
      const railR = new THREE.Mesh(railSegGeo, railMat);
      railR.position.set(0.72, 0.08, 0);
      sg.add(railL, railR);
      const tie = new THREE.Mesh(tieGeo, darkConcreteMat);
      tie.position.set(0, -0.02, 0);
      sg.add(tie);

      metroGroup.add(sg);
    }

    // Concrete Support Y-Piers along loop
    for (let i = 0; i < 20; i++) {
      const p = this.metroCurve.getPointAt(i / 20);
      const gy = this.getSurfaceHeight(p.x, p.z);
      const h = Math.max(3, p.y - gy - 0.5);
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.96, h, 10), concreteMat);
      pier.position.set(p.x, gy + h * 0.5, p.z);
      metroGroup.add(pier);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 1.4), darkConcreteMat);
      this.metroCurve.getTangentAt(i / 20, this._tan);
      cap.position.set(p.x, p.y - 0.72, p.z);
      cap.rotation.y = Math.atan2(this._tan.x, this._tan.z);
      metroGroup.add(cap);
    }

    // 4 Elevated Skyline Stations with Platforms, Arched Canopies, LED Arrival Boards & Waiting Commuters
    const outfitPalette = [0xef4444, 0xf59e0b, 0x3b82f6, 0x10b981, 0xec4899, 0xa855f7, 0x06b6d4];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd69e72, roughness: 0.75 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

    for (const st of METRO_STATIONS) {
      const pt = this.metroCurve.getPointAt(st.t);
      this.metroCurve.getTangentAt(st.t, this._tan);
      const gy = this.getSurfaceHeight(pt.x, pt.z);

      const sg = new THREE.Group();
      sg.position.set(pt.x, pt.y, pt.z);
      sg.lookAt(pt.x + this._tan.x, pt.y + this._tan.y, pt.z + this._tan.z);

      // Ground elevator tower connecting street to elevated platform
      const shaftH = Math.max(4, pt.y - gy);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(3.4, shaftH, 4.2), darkConcreteMat);
      shaft.position.set(3.8, -shaftH * 0.5, 0);
      sg.add(shaft);

      // Boarding Platform Deck on left/right side (+X local)
      const platDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 22), concreteMat);
      platDeck.position.set(3.4, 0.25, 0);
      sg.add(platDeck);
      const yLine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 21.6), yellowLineMat);
      yLine.position.set(1.75, 0.5, 0);
      sg.add(yLine);

      // Arched Steel & Glass Skyline Canopy
      for (const pz of [-9, -3, 3, 9]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.1, 8), railMat);
        col.position.set(4.9, 2.35, pz);
        sg.add(col);
      }
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 22.8), glassCanopyMat);
      canopy.position.set(3.3, 4.45, 0);
      sg.add(canopy);
      const roofLight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 20), warmLed);
      roofLight.position.set(3.3, 4.28, 0);
      sg.add(roofLight);

      // Ground-visible station sign & live digital LED arrival board
      const signTex = this.createSignTex(st.name.toUpperCase(), 'ELEVATED SKYLINE METRO • LINE 1', '#071426', '#22d3ee');
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 1.3, 8.2),
        [new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex }), railMat, railMat, railMat, railMat],
      );
      board.position.set(5.15, 3.6, 0);
      sg.add(board);

      const ledCanvas = document.createElement('canvas');
      ledCanvas.width = 256;
      ledCanvas.height = 64;
      const lctx = ledCanvas.getContext('2d');
      const ltex = new THREE.CanvasTexture(ledCanvas);
      ltex.colorSpace = THREE.SRGBColorSpace;
      this.ownedTextures.push(ltex);
      if (lctx) {
        this.stationBoardCtxs.push({ ctx: lctx, tex: ltex, stIdx: st.id });
      }
      const ledSign = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.72, 0.14),
        new THREE.MeshBasicMaterial({ map: ltex }),
      );
      ledSign.position.set(3.4, 3.55, 10.6);
      sg.add(ledSign);

      // Waiting 3D Commuters on platform
      for (let pIdx = 0; pIdx < 5; pIdx++) {
        const pm = new THREE.Group();
        const torsoMat = new THREE.MeshStandardMaterial({
          color: outfitPalette[(st.id * 3 + pIdx) % outfitPalette.length],
          roughness: 0.72,
        });
        const legs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.76, 0.22), pantMat);
        legs.position.y = 0.38;
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.24), torsoMat);
        torso.position.y = 1.04;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), skinMat);
        head.position.y = 1.5;
        pm.add(legs, torso, head);

        const waitZ = -7.2 + pIdx * 3.5 + (Math.random() - 0.5) * 0.8;
        const waitX = 2.65 + (pIdx % 2) * 0.65;
        const localWait = new THREE.Vector3(waitX, 0.48, waitZ);
        pm.position.copy(localWait);
        sg.add(pm);

        this.metroStationPassengers.push({
          mesh: pm,
          stationIdx: st.id,
          waitLocalPos: localWait.clone(),
          phase: Math.random() * Math.PI * 2,
          role: 'waiting',
          animT: 0,
          startPos: localWait.clone(),
          targetPos: new THREE.Vector3(1.15, 0.48, waitZ),
        });
      }

      metroGroup.add(sg);
    }

    // 4-Compartment Articulated Silver & Cyan Metro Train with Walk-in Interiors & Sliding Doors
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.18 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.35 });
    const interiorFloorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 });
    const glassPaneMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.26 });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const bellowsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    const carCount = 4;
    for (let i = 0; i < carCount; i++) {
      const car = new THREE.Group();
      const carLen = 7.4;

      // Floor, Roof, Lower Skirt & Front/Back End Bulkheads
      const floor = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.22, carLen), interiorFloorMat);
      floor.position.y = 0.56;
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.38, carLen), bodyMat);
      skirt.position.y = 0.36;
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, carLen + 0.04), cyanLed);
      stripeL.position.set(-1.32, 1.0, 0);
      const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, carLen + 0.04), cyanLed);
      stripeR.position.set(1.32, 1.0, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, carLen), bodyMat);
      roof.position.y = 3.06;
      const ceilingLight = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, carLen - 0.8), warmLed);
      ceilingLight.position.y = 2.91;

      // Side Lower Walls & Panoramic Transparent Window Panes
      const wallLowL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, carLen), bodyMat);
      wallLowL.position.set(-1.24, 1.08, 0);
      const wallLowR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, carLen), bodyMat);
      wallLowR.position.set(1.24, 1.08, 0);
      const winL = new THREE.Mesh(new THREE.PlaneGeometry(carLen - 0.6, 1.38), glassPaneMat);
      winL.rotation.y = Math.PI / 2;
      winL.position.set(-1.24, 2.2, 0);
      const winR = new THREE.Mesh(new THREE.PlaneGeometry(carLen - 0.6, 1.38), glassPaneMat);
      winR.rotation.y = Math.PI / 2;
      winR.position.set(1.24, 2.2, 0);

      // Window Mullions / Pillars
      for (const mz of [-3.4, -1.6, 1.6, 3.4]) {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.48, 0.22), darkTrimMat);
        pL.position.set(-1.24, 2.22, mz);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.48, 0.22), darkTrimMat);
        pR.position.set(1.24, 2.22, mz);
        car.add(pL, pR);
      }

      // Interior Bench Seats along left & right walls
      for (const sz of [-2.35, 2.35]) {
        const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 2.1), seatMat);
        seatL.position.set(-0.92, 0.88, sz);
        const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 2.1), seatMat);
        seatR.position.set(0.92, 0.88, sz);
        car.add(seatL, seatR);
      }

      // Hanging swaying passenger hand-straps inside ceiling rail
      for (const stz of [-2.1, -0.7, 0.7, 2.1]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.08), strapMat);
        strap.position.set(stz % 1.4 === 0 ? -0.35 : 0.35, 2.66, stz);
        car.add(strap);
        this.metroStraps.push(strap);
      }

      // Sliding Double Pocket Doors on both sides (center opening)
      const doorGeo = new THREE.BoxGeometry(0.12, 2.18, 0.82);
      const leftFront = new THREE.Mesh(doorGeo, doorMat);
      leftFront.position.set(-1.28, 1.78, 0.43);
      const leftBack = new THREE.Mesh(doorGeo, doorMat);
      leftBack.position.set(-1.28, 1.78, -0.43);
      const rightFront = new THREE.Mesh(doorGeo, doorMat);
      rightFront.position.set(1.28, 1.78, 0.43);
      const rightBack = new THREE.Mesh(doorGeo, doorMat);
      rightBack.position.set(1.28, 1.78, -0.43);
      car.add(leftFront, leftBack, rightFront, rightBack);
      this.metroDoorPairs.push({ leftFront, leftBack, rightFront, rightBack });

      // Bogie wheel frames
      for (const bz of [-2.2, 2.2]) {
        const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.32, 1.65), darkTrimMat);
        bogie.position.set(0, 0.2, bz);
        car.add(bogie);
      }

      // Lead coach driver windshield & glowing headlights + pantograph; rear coach tail lights
      if (i === 0) {
        const nose = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.0, 0.75), bodyMat);
        nose.position.set(0, 1.15, carLen * 0.5 + 0.35);
        const windshield = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), glassPaneMat);
        windshield.position.set(0, 2.28, carLen * 0.5 + 0.04);
        const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.14), headLightMat);
        hlL.position.set(-0.78, 1.06, carLen * 0.5 + 0.74);
        const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.14), headLightMat);
        hlR.position.set(0.78, 1.06, carLen * 0.5 + 0.74);
        const panto = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 1.1), railMat);
        panto.position.set(0, 3.56, -0.6);
        car.add(nose, windshield, hlL, hlR, panto);
      } else {
        // Articulated accordion bellows connecting to coach ahead
        const bellows = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.15, 0.75), bellowsMat);
        bellows.position.set(0, 1.82, carLen * 0.5 + 0.38);
        car.add(bellows);
      }
      if (i === carCount - 1) {
        const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.12), tailLightMat);
        tlL.position.set(-0.78, 1.08, -carLen * 0.5 - 0.05);
        const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.12), tailLightMat);
        tlR.position.set(0.78, 1.08, -carLen * 0.5 - 0.05);
        car.add(tlL, tlR);
      }

      car.add(floor, skirt, stripeL, stripeR, roof, ceilingLight, wallLowL, wallLowR, winL, winR);
      metroGroup.add(car);
      this.metroCars.push(car);
    }

    this.root.add(metroGroup);
    this.refreshStationBoards();
  }

  private refreshStationBoards(): void {
    const nextIdx = this.getNextStationIndex();
    const stStatus =
      this.metroState === 'doors_open'
        ? 'DOORS OPEN • BOARDING'
        : this.metroState === 'decelerating'
          ? 'ARRIVING NOW'
          : 'ON TIME • ELEVATED';
    for (const b of this.stationBoardCtxs) {
      const ctx = b.ctx;
      ctx.fillStyle = '#071426';
      ctx.fillRect(0, 0, 256, 64);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 252, 60);
      ctx.fillStyle = b.stIdx === nextIdx ? '#fde047' : '#38bdf8';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(b.stIdx === nextIdx ? stStatus : `NEXT: ${METRO_STATIONS[nextIdx].shortName.toUpperCase()}`, 128, 25);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`ONBOARD: ${this.metroOnboardCount} • 4 COACHES`, 128, 48);
      b.tex.needsUpdate = true;
    }
  }

  private getNextStationIndex(): number {
    for (const st of METRO_STATIONS) {
      if (st.t > this.metroProgress + 0.01) return st.id;
    }
    return 0;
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
      this.callbacks.onSpeakHindi('Bharat Skyline Metro mein aapka swagat hai!');
      this.callbacks.onBanner(
        `Boarded Coach ${this.metroCoachIdx + 1}`,
        'Switch Coaches 1–4 or First-Person Window Views anytime!',
        'neon',
      );
    }
    return this.isRidingMetro;
  }

  public setMetroCoach(coachIdx: number): void {
    this.metroCoachIdx = Math.max(0, Math.min(this.metroCars.length - 1, coachIdx));
    if (this.metroCoachIdx === 0) {
      this.metroViewMode = 'cab_fp';
    }
  }

  public setMetroViewMode(mode: BharatMetroViewMode): void {
    this.metroViewMode = mode;
    if (mode === 'cab_fp') this.metroCoachIdx = 0;
  }

  public jumpToMetroStation(stationIdx: number): void {
    const st = METRO_STATIONS[stationIdx % METRO_STATIONS.length];
    if (!st) return;
    this.metroProgress = st.t;
    this.metroSpeed = 0;
    this.metroState = 'doors_open';
    this.metroDwellTimer = 5.2;
    this.metroLastStopIdx = st.id;
    this.triggerStationBoarding(st.id);
    this.isRidingMetro = true;
    this.callbacks.onSpeakHindi(`Agla station ${st.name}`);
    this.callbacks.onBanner(`Arrived: ${st.name}`, 'Doors open — passengers boarding live!', 'neon');
  }

  private triggerStationBoarding(stationIdx: number): void {
    let boarding = 0;
    for (const p of this.metroStationPassengers) {
      if (p.stationIdx !== stationIdx) continue;
      p.role = 'boarding';
      p.animT = 0;
      p.startPos.copy(p.waitLocalPos);
      p.targetPos.set(0.85, 0.48, (Math.random() - 0.5) * 3.0);
      boarding++;
    }
    this.metroOnboardCount = Math.min(48, Math.max(6, this.metroOnboardCount + Math.max(1, boarding - 2)));
    this.refreshStationBoards();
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
    if (!this.isRidingMetro || this.metroCars.length === 0) return null;
    const coach = this.metroCars[Math.min(this.metroCoachIdx, this.metroCars.length - 1)];
    if (!coach) return null;
    coach.getWorldPosition(this._worldPos);

    const coachOffset = this.metroCoachIdx * 0.029;
    const ct = (this.metroProgress - coachOffset + 1) % 1;
    this.metroCurve.getTangentAt(ct, this._tan).normalize();
    this._side.crossVectors(this._tan, this._up).normalize();

    // Subtle organic rail-joint sway while moving
    const sway = this.metroSpeed > 0.002 ? Math.sin(this.elapsed * 9.5) * 0.028 : 0;
    const bob = this.metroSpeed > 0.002 ? Math.sin(this.elapsed * 18.0) * 0.015 : 0;

    if (this.metroViewMode === 'cab_fp') {
      // First-person Driver Windshield View looking straight down the skyline rails
      this._worldPos.addScaledVector(this._tan, 2.75);
      this._worldPos.y += 2.18 + bob;
      this._lookPos.copy(this._worldPos).addScaledVector(this._tan, 28);
      this._lookPos.y -= 1.05;
    } else if (this.metroViewMode === 'window_left') {
      // First-person Left Panoramic Window Seat looking right out over the skyline
      this._worldPos.addScaledVector(this._side, -0.58 + sway);
      this._worldPos.addScaledVector(this._tan, 0.25);
      this._worldPos.y += 2.08 + bob;
      this._lookPos
        .copy(this._worldPos)
        .addScaledVector(this._side, -16)
        .addScaledVector(this._tan, 5.8);
      this._lookPos.y -= 0.45;
    } else if (this.metroViewMode === 'window_right') {
      // First-person Right Panoramic Window Seat looking across city & station platforms
      this._worldPos.addScaledVector(this._side, 0.58 + sway);
      this._worldPos.addScaledVector(this._tan, 0.25);
      this._worldPos.y += 2.08 + bob;
      this._lookPos
        .copy(this._worldPos)
        .addScaledVector(this._side, 16)
        .addScaledVector(this._tan, 5.8);
      this._lookPos.y -= 0.45;
    } else {
      // First-person Standing Interior Aisle view showing hanging straps, seats & both windows
      this._worldPos.addScaledVector(this._tan, -2.55);
      this._worldPos.addScaledVector(this._side, sway);
      this._worldPos.y += 2.02 + bob;
      this._lookPos.copy(this._worldPos).addScaledVector(this._tan, 12);
      this._lookPos.y -= 0.12;
    }
    return { pos: this._worldPos, lookAt: this._lookPos };
  }

  public getUiState(): RealismUpgradeUiState {
    const nextIdx = this.getNextStationIndex();
    const curStation =
      this.metroLastStopIdx >= 0 && this.metroState === 'doors_open'
        ? METRO_STATIONS[this.metroLastStopIdx].name
        : METRO_STATIONS[(nextIdx + METRO_STATIONS.length - 1) % METRO_STATIONS.length].name;
    const statusLabel: RealismUpgradeUiState['metroStatus'] =
      this.metroState === 'doors_open'
        ? 'Doors Open'
        : this.metroState === 'decelerating'
          ? 'Stopping'
          : this.metroState === 'accelerating'
            ? 'Departing'
            : 'Cruising';
    return {
      isRidingMetro: this.isRidingMetro,
      currentMetroStation: curStation,
      nextMetroStation: METRO_STATIONS[nextIdx].shortName,
      metroCoachIdx: this.metroCoachIdx,
      metroViewMode: this.metroViewMode,
      metroSpeedKmh: Math.round(this.metroSpeed * 2250),
      metroStatus: statusLabel,
      metroOnboardCount: this.metroOnboardCount,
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

    // 1. Operational 4-Station Skyline Metro Cycle, Sliding Doors & Dynamic Passenger Boarding
    const cruiseSpeed = 0.032;
    const prevSpeed = this.metroSpeed;
    if (this.metroState === 'doors_open') {
      this.metroSpeed = 0;
      this.metroDwellTimer -= dt;
      const wantOpen = this.metroDwellTimer > 0.75 ? 1 : 0;
      this.metroDoorAnim += (wantOpen - this.metroDoorAnim) * (1 - Math.exp(-7.5 * dt));
      if (this.metroDwellTimer <= 0) {
        this.metroState = 'accelerating';
        const nextSt = METRO_STATIONS[this.getNextStationIndex()];
        if (this.isRidingMetro) {
          this.callbacks.onSpeakHindi(`Darwaze band ho rahe hain. Agla station ${nextSt.shortName}`);
        }
        this.refreshStationBoards();
      }
    } else {
      // Check proximity to nearest upcoming station for smooth deceleration stop
      let stoppingAt: MetroStationDef | null = null;
      for (const st of METRO_STATIONS) {
        if (st.id === this.metroLastStopIdx) continue;
        let diff = st.t - this.metroProgress;
        if (diff < -0.5) diff += 1;
        if (diff > -0.004 && diff < 0.032) {
          stoppingAt = st;
          break;
        }
      }
      if (stoppingAt) {
        this.metroState = 'decelerating';
        const rem = Math.max(0, (stoppingAt.t - this.metroProgress + 1) % 1);
        const targetSpd = rem < 0.004 ? 0 : Math.max(0.007, cruiseSpeed * (rem / 0.032));
        this.metroSpeed += (targetSpd - this.metroSpeed) * (1 - Math.exp(-6 * dt));
        if (rem < 0.003 || this.metroSpeed < 0.004) {
          this.metroProgress = stoppingAt.t;
          this.metroSpeed = 0;
          this.metroState = 'doors_open';
          this.metroDwellTimer = 5.0;
          this.metroLastStopIdx = stoppingAt.id;
          this.triggerStationBoarding(stoppingAt.id);
          if (this.isRidingMetro) {
            this.callbacks.onSpeakHindi(`Agla station ${stoppingAt.name}. Kripya sawdhani se utrein.`);
          }
        }
      } else {
        this.metroSpeed += (cruiseSpeed - this.metroSpeed) * (1 - Math.exp(-2.8 * dt));
        this.metroState = this.metroSpeed < cruiseSpeed * 0.9 ? 'accelerating' : 'cruising';
        // Clear lastStop lock once comfortably past station
        if (this.metroLastStopIdx >= 0) {
          const st = METRO_STATIONS[this.metroLastStopIdx];
          const passed = Math.abs((this.metroProgress - st.t + 1.5) % 1 - 0.5);
          if (passed > 0.06) this.metroLastStopIdx = -1;
        }
      }
      this.metroDoorAnim += (0 - this.metroDoorAnim) * (1 - Math.exp(-8 * dt));
      this.metroProgress = (this.metroProgress + this.metroSpeed * dt) % 1;
    }

    // Position 4 articulated coaches along viaduct curve
    for (let i = 0; i < this.metroCars.length; i++) {
      const t = (this.metroProgress - i * 0.029 + 1) % 1;
      const p = this.metroCurve.getPointAt(t);
      this.metroCurve.getTangentAt(t, this._tan);
      const car = this.metroCars[i];
      car.position.copy(p);
      car.lookAt(p.x + this._tan.x, p.y + this._tan.y, p.z + this._tan.z);
    }

    // Animate double sliding doors
    const slideOffset = this.metroDoorAnim * 0.68;
    for (const dp of this.metroDoorPairs) {
      dp.leftFront.position.z = 0.43 + slideOffset;
      dp.leftBack.position.z = -0.43 - slideOffset;
      dp.rightFront.position.z = 0.43 + slideOffset;
      dp.rightBack.position.z = -0.43 - slideOffset;
    }

    // Sway interior hanging passenger straps based on train acceleration/braking
    const accelForce = (this.metroSpeed - prevSpeed) / Math.max(0.008, dt);
    const strapAngle = THREE.MathUtils.clamp(-accelForce * 6.5, -0.32, 0.32) + Math.sin(this.elapsed * 4.2) * (this.metroSpeed > 0.01 ? 0.07 : 0.01);
    for (const st of this.metroStraps) {
      st.rotation.x = strapAngle;
    }

    // Dynamic Passenger Boarding & Alighting Platform Animations
    for (const p of this.metroStationPassengers) {
      if (p.role === 'waiting') {
        p.mesh.visible = true;
        p.mesh.position.set(
          p.waitLocalPos.x,
          p.waitLocalPos.y + Math.abs(Math.sin(this.elapsed * 2.2 + p.phase)) * 0.04,
          p.waitLocalPos.z,
        );
      } else if (p.role === 'boarding') {
        p.animT += dt * 0.65;
        const k = Math.min(1, p.animT);
        p.mesh.position.lerpVectors(p.startPos, p.targetPos, k);
        p.mesh.position.y = p.waitLocalPos.y + Math.abs(Math.sin(k * Math.PI * 6)) * 0.08;
        if (k >= 1) {
          p.mesh.visible = false;
          p.role = 'done';
        }
      } else if (p.role === 'done' && this.metroLastStopIdx !== p.stationIdx) {
        // Fresh commuters arrive on the platform after the train departs
        p.role = 'waiting';
        p.mesh.visible = true;
        p.mesh.position.copy(p.waitLocalPos);
      }
    }

    // Periodically refresh platform LED digital boards
    this.stationBoardUpdateTimer += dt;
    if (this.stationBoardUpdateTimer > 1.2) {
      this.stationBoardUpdateTimer = 0;
      this.refreshStationBoards();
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
