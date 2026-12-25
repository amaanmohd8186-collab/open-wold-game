import * as THREE from 'three';
import type { WorldVehicle } from './world';

export type FestivalMode = 'off' | 'diwali' | 'holi' | 'baraat';
export type WardrobeOutfitId = 'default' | 'kurta' | 'jacket' | 'police' | 'racing' | 'neon_helmet';

export interface UltraMegaUiState {
  festival: FestivalMode;
  wardrobe: WardrobeOutfitId;
  roadblockActive: boolean;
  phatakClosed: boolean;
  trainSpeedKmh: number;
  propsSmashed: number;
  totalProps: number;
  stuntsLanded: number;
  autoRideActive: boolean;
  chaiBuffSec: number;
  atcClearedCount: number;
}

export interface UltraMegaCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onHealPlayer: (hp: number, stamina: number) => void;
  onClearWanted: () => void;
  onPunctureVehicle: () => void;
  onTriggerSlowMo: (sec: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onSpeakHindi: (text: string) => void;
}

interface DestructibleProp {
  group: THREE.Group;
  origin: THREE.Vector3;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  rz: number;
  smashed: boolean;
  kind: 'lamp' | 'glass';
}

interface AnimalActor {
  group: THREE.Group;
  legs: THREE.Mesh[];
  head: THREE.Group;
  tail: THREE.Mesh;
  baseZ: number;
  dir: number;
  speed: number;
  phase: number;
  isCow: boolean;
}

interface LanternItem {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speed: number;
  phase: number;
}

interface FireworkShell {
  points: THREE.Points;
  posAttr: THREE.BufferAttribute;
  vel: Float32Array;
  age: number;
  maxAge: number;
  origin: THREE.Vector3;
}

export class UltraMegaWorldPack {
  private readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly callbacks: UltraMegaCallbacks;

  private elapsed = 0;
  private disposed = false;

  // 1. Pro Airport, Runway Lights, ATC Radar Tower & Jet Contrails
  private runwayLights: THREE.MeshBasicMaterial[] = [];
  private atcRadarPivot!: THREE.Group;
  private atcBeaconMat!: THREE.MeshBasicMaterial;
  private atcClearedCount = 0;
  private contrailPosAttr!: THREE.BufferAttribute;
  private contrailDrops: Array<{ x: number; y: number; z: number; life: number }> = [];
  private contrailIdx = 0;

  // 2. Vande Bharat Ground Express & Automatic Working Phatak
  private trainGroup!: THREE.Group;
  private trainX = -75;
  private trainDir = 1;
  private phatakArmL!: THREE.Group;
  private phatakArmR!: THREE.Group;
  private phatakBulbL!: THREE.MeshBasicMaterial;
  private phatakBulbR!: THREE.MeshBasicMaterial;
  private phatakAngle = 0; // 0 open (vertical), PI/2 closed
  private phatakClosed = false;
  private phatakBellCooldown = 0;

  // 3. Smart Police Roadblock, Spike Strip & Hide-Out Garage
  private roadblockGroup!: THREE.Group;
  private roadblockActive = false;
  private roadblockLightR!: THREE.MeshBasicMaterial;
  private roadblockLightB!: THREE.MeshBasicMaterial;
  private spikeCooldown = 0;
  private hideGarageCooldown = 0;

  // 4. Live Indian Festivals Mode (Diwali / Holi / Baraat)
  private festival: FestivalMode = 'off';
  private diwaliGroup = new THREE.Group();
  private holiGroup = new THREE.Group();
  private baraatGroup = new THREE.Group();
  private lanterns: LanternItem[] = [];
  private fireworks: FireworkShell[] = [];
  private holiPosAttr!: THREE.BufferAttribute;
  private holiDrops: Array<{ x: number; y: number; z: number; vy: number; phase: number }> = [];
  private holiDancers: THREE.Group[] = [];
  private baraatMarchX = -46;
  private baraatDancers: THREE.Group[] = [];

  // 5. Mega Stunt Ramps, Vertical Loop & Sky Highway Helipad
  private stuntRingMesh!: THREE.Mesh;
  private stuntsLanded = 0;
  private stuntCooldown = 0;
  private readonly rampPos = { x: 0, z: 14 };

  // 6. Desi Street Life (Cows, Dogs, Chai Stall & Passenger Auto Ride)
  private animals: AnimalActor[] = [];
  private steamPosAttr!: THREE.BufferAttribute;
  private steamDrops: Array<{ x: number; y: number; z: number; vy: number; life: number }> = [];
  private chaiBuffSec = 0;
  private autoRideActive = false;
  private autoRideGroup!: THREE.Group;
  private autoRideAngle = 0;

  // 7. Wardrobe Attachment on Active Player Rig
  private wardrobe: WardrobeOutfitId = 'default';
  private attachedRig: THREE.Object3D | null = null;
  private wardrobeGroup: THREE.Group | null = null;

  // 8. Destructible Streetlamps & Glass Kiosks
  private props: DestructibleProp[] = [];
  private sparkPosAttr!: THREE.BufferAttribute;
  private sparkDrops: Array<{ x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number }> = [];

  private readonly _worldPos = new THREE.Vector3();
  private readonly _lookPos = new THREE.Vector3();

  constructor(
    private readonly scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: UltraMegaCallbacks,
  ) {
    this.getSurfaceHeight = getSurfaceHeight;
    this.callbacks = callbacks;
    this.root.name = 'ultra_mega_world_pack';
    this.scene.add(this.root);

    this.buildProAirportAndContrails();
    this.buildVandeBharatAndPhatak();
    this.buildPoliceRoadblockAndHideGarage();
    this.buildFestivalSystems();
    this.buildMegaStuntHighwayAndHelipad();
    this.buildWildlifeChaiAndAutoRide();
    this.buildDestructibleProps();
  }

  private buildProAirportAndContrails(): void {
    const g = new THREE.Group();
    const gy = this.getSurfaceHeight(0, -84);
    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.08 });
    const whiteStripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.5,
      transparent: true,
      opacity: 0.58,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });

    // Glowing International Runway Strip (120m x 14m)
    const runway = new THREE.Mesh(new THREE.BoxGeometry(124, 0.18, 14), asphaltMat);
    runway.position.set(0, gy + 0.09, -84);
    g.add(runway);

    // Centerline dashed stripes
    for (let x = -54; x <= 54; x += 9) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 0.55), whiteStripeMat);
      dash.position.set(x, gy + 0.2, -84);
      g.add(dash);
    }

    // Sequential Animated Runway Approach Lights
    const bulbGeo = new THREE.SphereGeometry(0.32, 8, 8);
    for (let i = 0; i < 16; i++) {
      const lx = -56 + i * 7.45;
      const mat = new THREE.MeshBasicMaterial({ color: i === 0 || i === 15 ? 0x22c55e : 0xfbbf24 });
      this.runwayLights.push(mat);
      const bL = new THREE.Mesh(bulbGeo, mat);
      bL.position.set(lx, gy + 0.34, -90.6);
      const bR = new THREE.Mesh(bulbGeo, mat);
      bR.position.set(lx, gy + 0.34, -77.4);
      g.add(bL, bR);
    }

    // Ultra 3D ATC Control Tower
    const towerX = 48;
    const towerZ = -98;
    const ty = this.getSurfaceHeight(towerX, towerZ);
    const tower = new THREE.Group();
    tower.position.set(towerX, ty, towerZ);

    const base = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.2, 9.5), concreteMat);
    base.position.y = 1.6;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.2, 16, 10), concreteMat);
    stem.position.y = 10.2;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 3.1, 2.2, 12), concreteMat);
    deck.position.y = 18.6;
    const glassCab = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.1, 3.0, 12), glassMat);
    glassCab.position.y = 21.1;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 4.7, 0.75, 12), steelMat);
    roof.position.y = 22.9;

    // Rotating 3D Radar Dish
    this.atcRadarPivot = new THREE.Group();
    this.atcRadarPivot.position.set(0, 24.4, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.4, 8), steelMat);
    const dish = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.85, 0.28), whiteStripeMat);
    dish.position.y = 1.1;
    this.atcRadarPivot.add(mast, dish);

    this.atcBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), this.atcBeaconMat);
    beacon.position.y = 26.2;

    tower.add(base, stem, deck, glassCab, roof, this.atcRadarPivot, beacon);
    g.add(tower);

    // Pooled Wingtip Jet Contrails / Afterburner Vapor (70 points)
    const cCount = 70;
    const cPos = new Float32Array(cCount * 3);
    for (let i = 0; i < cCount; i++) {
      cPos[i * 3 + 1] = -999;
      this.contrailDrops.push({ x: 0, y: -999, z: 0, life: 0 });
    }
    const cGeo = new THREE.BufferGeometry();
    this.contrailPosAttr = new THREE.BufferAttribute(cPos, 3);
    cGeo.setAttribute('position', this.contrailPosAttr);
    const contrailPts = new THREE.Points(
      cGeo,
      new THREE.PointsMaterial({ color: 0xf8fafc, size: 1.05, transparent: true, opacity: 0.62, depthWrite: false }),
    );
    contrailPts.frustumCulled = false;
    g.add(contrailPts);

    this.root.add(g);
  }

  private buildVandeBharatAndPhatak(): void {
    const g = new THREE.Group();
    const zTrack = 68;
    const gy = this.getSurfaceHeight(0, zTrack);

    const ballastMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.24 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.45, roughness: 0.22 });
    const blueStripeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.6 });
    const stripeRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const stripeWhtMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    // Ground Ballast, Dual Steel Rails & Sleepers
    const ballast = new THREE.Mesh(new THREE.BoxGeometry(176, 0.24, 5.4), ballastMat);
    ballast.position.set(0, gy + 0.1, zTrack);
    g.add(ballast);
    for (const rz of [-0.85, 0.85]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(176, 0.18, 0.14), steelMat);
      rail.position.set(0, gy + 0.32, zTrack + rz);
      g.add(rail);
    }
    const sleeperGeo = new THREE.BoxGeometry(0.28, 0.12, 2.7);
    for (let sx = -84; sx <= 84; sx += 2.8) {
      const sl = new THREE.Mesh(sleeperGeo, steelMat);
      sl.position.set(sx, gy + 0.24, zTrack);
      g.add(sl);
    }

    // Overhead Electric Catenary Masts & Tension Wire
    for (let mx = -72; mx <= 72; mx += 24) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 7.6, 8), steelMat);
      pole.position.set(mx, gy + 3.8, zTrack - 3.2);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.8), steelMat);
      arm.position.set(mx, gy + 6.9, zTrack - 1.3);
      g.add(pole, arm);
    }
    const catWire = new THREE.Mesh(new THREE.BoxGeometry(172, 0.05, 0.05), steelMat);
    catWire.position.set(0, gy + 6.75, zTrack);
    g.add(catWire);

    // Sleek 4-Coach Vande Bharat Express Train
    this.trainGroup = new THREE.Group();
    this.trainGroup.position.set(this.trainX, gy + 0.38, zTrack);
    const coachLen = 11.2;
    for (let i = 0; i < 4; i++) {
      const ox = (i - 1.5) * (coachLen + 0.65);
      const coach = new THREE.Group();
      coach.position.x = ox;

      const shell = new THREE.Mesh(new THREE.BoxGeometry(coachLen, 2.85, 2.75), whiteMat);
      shell.position.y = 1.95;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(coachLen + 0.04, 0.42, 2.8), blueStripeMat);
      stripe.position.y = 1.4;
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(coachLen - 1.1, 0.85, 2.82), glassMat);
      winBand.position.y = 2.38;
      const bogieL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.48, 2.2), steelMat);
      bogieL.position.set(-3.2, 0.35, 0);
      const bogieR = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.48, 2.2), steelMat);
      bogieR.position.set(3.2, 0.35, 0);
      coach.add(shell, stripe, winBand, bogieL, bogieR);

      if (i === 0 || i === 3) {
        const dir = i === 3 ? 1 : -1;
        const nose = new THREE.Mesh(new THREE.ConeGeometry(1.45, 3.1, 10), whiteMat);
        nose.rotation.z = -dir * (Math.PI / 2);
        nose.position.set(dir * (coachLen * 0.5 + 1.45), 1.55, 0);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 1.3), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        hl.position.set(dir * (coachLen * 0.5 + 2.8), 1.55, 0);
        const panto = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.45, 0.24), steelMat);
        panto.position.set(0, 4.05, 0);
        coach.add(nose, hl, panto);
      }
      this.trainGroup.add(coach);
    }
    g.add(this.trainGroup);

    // Working Automatic Railway Crossing Gates (Phatak) at x = 0, z = 68
    const makeGatePost = (sideZ: number): THREE.Group => {
      const post = new THREE.Group();
      post.position.set(0, gy, zTrack + sideZ);
      const baseP = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.4, 0.65), steelMat);
      baseP.position.set(-5.8, 1.2, 0);
      post.add(baseP);

      const armPivot = new THREE.Group();
      armPivot.position.set(-5.8, 1.9, 0);
      for (let s = 0; s < 10; s++) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.2, 0.2), s % 2 === 0 ? stripeRedMat : stripeWhtMat);
        seg.position.set(0.6 + s * 1.18, 0, 0);
        armPivot.add(seg);
      }
      post.add(armPivot);
      g.add(post);
      return armPivot;
    };
    this.phatakArmL = makeGatePost(-4.4);
    this.phatakArmR = makeGatePost(4.4);

    this.phatakBulbL = new THREE.MeshBasicMaterial({ color: 0x331111 });
    this.phatakBulbR = new THREE.MeshBasicMaterial({ color: 0x331111 });
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 8), steelMat);
    lPost.position.set(6.2, gy + 2.1, zTrack - 4.4);
    const bulb1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), this.phatakBulbL);
    bulb1.position.set(5.85, gy + 3.6, zTrack - 4.4);
    const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), this.phatakBulbR);
    bulb2.position.set(6.55, gy + 3.6, zTrack - 4.4);
    g.add(lPost, bulb1, bulb2);

    this.root.add(g);
  }

  private buildPoliceRoadblockAndHideGarage(): void {
    // 1. Dynamic Police Barricade & Metal Spike Strip at main boulevard (x = 0, z = 34)
    const gy = this.getSurfaceHeight(0, 34);
    this.roadblockGroup = new THREE.Group();
    this.roadblockGroup.position.set(0, gy, 34);
    this.roadblockGroup.visible = false;

    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });

    for (const bx of [-5.2, 5.2]) {
      const barr = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 0.55), yellowMat);
      barr.position.set(bx, 0.68, 0);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.35, 0.58), darkMat);
      stripe.position.set(bx, 0.9, 0);
      this.roadblockGroup.add(barr, stripe);
    }

    // Center Metal Tire-Puncturing Spike Strip
    const stripBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.1, 0.68), darkMat);
    stripBase.position.y = 0.05;
    this.roadblockGroup.add(stripBase);
    for (let sx = -2.8; sx <= 2.8; sx += 0.56) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 4), spikeMat);
      spike.position.set(sx, 0.24, 0);
      this.roadblockGroup.add(spike);
    }

    this.roadblockLightR = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.roadblockLightB = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const lr = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.42), this.roadblockLightR);
    lr.position.set(-5.2, 1.55, 0);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.42), this.roadblockLightB);
    lb.position.set(5.2, 1.55, 0);
    this.roadblockGroup.add(lr, lb);
    this.root.add(this.roadblockGroup);

    // 2. Secret Hide-Out Wanted-Clear Garage (x = 56, z = 20)
    const hy = this.getSurfaceHeight(56, 20);
    const hg = new THREE.Group();
    hg.position.set(56, hy, 20);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
    const neonGreen = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.6, 8.2), wallMat);
    body.position.y = 2.3;
    const arch = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 0.4), neonGreen);
    arch.position.set(0, 3.85, 4.18);
    hg.add(body, arch);
    this.root.add(hg);
  }

  private buildFestivalSystems(): void {
    const gy = this.getSurfaceHeight(0, 0);

    // ── Diwali: Sky Lanterns, Diyas & Bursting Firework Shells ──
    this.diwaliGroup.visible = false;
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.95, 8), lanternMat);
      const bx = (Math.random() - 0.5) * 90;
      const bz = (Math.random() - 0.5) * 90;
      m.position.set(bx, gy + 5 + Math.random() * 28, bz);
      this.diwaliGroup.add(m);
      this.lanterns.push({ mesh: m, baseX: bx, baseZ: bz, speed: 1.4 + Math.random() * 1.4, phase: Math.random() * 6.28 });
    }
    const diyaMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const diya = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 8), diyaMat);
      diya.position.set(Math.cos(a) * 16, gy + 0.18, Math.sin(a) * 16);
      this.diwaliGroup.add(diya);
    }
    const fwColors = [0xf43f5e, 0xfde047, 0x22d3ee, 0xa855f7];
    for (let f = 0; f < 4; f++) {
      const count = 42;
      const pos = new Float32Array(count * 3);
      const vel = new Float32Array(count * 3);
      const origin = new THREE.Vector3((f - 1.5) * 26, gy + 24 + (f % 2) * 8, -22 + (f % 2) * 18);
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 8 + Math.random() * 9;
        vel[i * 3] = Math.sin(phi) * Math.cos(theta) * spd;
        vel[i * 3 + 1] = Math.cos(phi) * spd;
        vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
        pos[i * 3] = origin.x;
        pos[i * 3 + 1] = origin.y;
        pos[i * 3 + 2] = origin.z;
      }
      const geo = new THREE.BufferGeometry();
      const attr = new THREE.BufferAttribute(pos, 3);
      geo.setAttribute('position', attr);
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color: fwColors[f], size: 0.72, transparent: true, opacity: 0.92, depthWrite: false }),
      );
      this.diwaliGroup.add(pts);
      this.fireworks.push({ points: pts, posAttr: attr, vel, age: f * 0.45, maxAge: 1.85, origin });
    }
    this.root.add(this.diwaliGroup);

    // ── Holi: Vibrant Gulal Color Powder Clouds & Jumping Crowd ──
    this.holiGroup.visible = false;
    const hCount = 140;
    const hPos = new Float32Array(hCount * 3);
    const hCol = new Float32Array(hCount * 3);
    const pal = [new THREE.Color(0xec4899), new THREE.Color(0xfacc15), new THREE.Color(0x22d3ee), new THREE.Color(0x4ade80), new THREE.Color(0xf97316)];
    for (let i = 0; i < hCount; i++) {
      const px = (Math.random() - 0.5) * 44;
      const pz = (Math.random() - 0.5) * 44;
      const py = gy + 0.6 + Math.random() * 10;
      hPos[i * 3] = px;
      hPos[i * 3 + 1] = py;
      hPos[i * 3 + 2] = pz;
      const c = pal[i % pal.length];
      hCol[i * 3] = c.r;
      hCol[i * 3 + 1] = c.g;
      hCol[i * 3 + 2] = c.b;
      this.holiDrops.push({ x: px, y: py, z: pz, vy: 2.2 + Math.random() * 2.5, phase: Math.random() * 6.28 });
    }
    const hGeo = new THREE.BufferGeometry();
    this.holiPosAttr = new THREE.BufferAttribute(hPos, 3);
    hGeo.setAttribute('position', this.holiPosAttr);
    hGeo.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
    this.holiGroup.add(new THREE.Points(hGeo, new THREE.PointsMaterial({ size: 1.65, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false })));
    for (let d = 0; d < 8; d++) {
      const actor = this.createMiniPersonMesh(pal[d % pal.length].getHex());
      const a = (d / 8) * Math.PI * 2;
      actor.position.set(Math.cos(a) * 11, gy, Math.sin(a) * 11);
      this.holiGroup.add(actor);
      this.holiDancers.push(actor);
    }
    this.root.add(this.holiGroup);

    // ── Baraat / Dhol Procession Marching on Boulevard ──
    this.baraatGroup.visible = false;
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });
    const marigoldMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const chariot = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 5.4), goldMat);
    chariot.position.y = 1.0;
    const archTop = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.28, 8, 20, Math.PI), marigoldMat);
    archTop.position.set(0, 2.2, 0);
    this.baraatGroup.add(chariot, archTop);
    for (let b = 0; b < 8; b++) {
      const m = this.createMiniPersonMesh(b % 2 === 0 ? 0xf43f5e : 0xfacc15);
      m.position.set((b % 2 === 0 ? -1.8 : 1.8) + (Math.random() - 0.5) * 0.6, 0, 4.5 + Math.floor(b / 2) * 2.2);
      this.baraatGroup.add(m);
      this.baraatDancers.push(m);
    }
    this.baraatGroup.position.set(this.baraatMarchX, gy, 18);
    this.baraatGroup.rotation.y = Math.PI / 2;
    this.root.add(this.baraatGroup);
  }

  private createMiniPersonMesh(hex: number): THREE.Group {
    const p = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.22), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    leg.position.y = 0.36;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.26), new THREE.MeshStandardMaterial({ color: hex }));
    body.position.y = 1.02;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), new THREE.MeshStandardMaterial({ color: 0xd69e72 }));
    head.position.y = 1.5;
    p.add(leg, body, head);
    return p;
  }

  private buildMegaStuntHighwayAndHelipad(): void {
    const gy = this.getSurfaceHeight(this.rampPos.x, this.rampPos.z);
    const g = new THREE.Group();
    const rampMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.45 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const goldGlow = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    // Glowing Neon Launch Ramp facing -Z
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 13.5), rampMat);
    ramp.position.set(this.rampPos.x, gy + 2.15, this.rampPos.z);
    ramp.rotation.x = 0.32;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 13.6), cyanGlow);
    railL.position.set(-3.55, 0.35, 0);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 13.6), cyanGlow);
    railR.position.set(3.55, 0.35, 0);
    ramp.add(railL, railR);
    g.add(ramp);

    // Floating Vertical Glowing Stunt Loop Ring ahead of ramp
    this.stuntRingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.42, 12, 36),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    this.stuntRingMesh.position.set(0, gy + 14.2, -16);
    g.add(this.stuntRingMesh);

    // Floating Sky Highway Deck & Rooftop Helipad (H)
    const skyDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.65, 38), rampMat);
    skyDeck.position.set(22, gy + 18.5, -24);
    const edgeA = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.45, 38), goldGlow);
    edgeA.position.set(-5.1, 0.35, 0);
    const edgeB = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.45, 38), goldGlow);
    edgeB.position.set(5.1, 0.35, 0);
    skyDeck.add(edgeA, edgeB);
    const heliPad = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.4, 24), rampMat);
    heliPad.position.set(22, gy + 18.9, -46);
    const heliRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.2, 6, 28), goldGlow);
    heliRing.rotation.x = Math.PI / 2;
    heliRing.position.set(22, gy + 19.15, -46);
    g.add(skyDeck, heliPad, heliRing);

    this.root.add(g);
  }

  private buildWildlifeChaiAndAutoRide(): void {
    // 1. Articulated Indian Cows (Desi Gai) & Street Dogs crossing side roads
    const makeAnimal = (isCow: boolean, startX: number, baseZ: number, dir: number): AnimalActor => {
      const grp = new THREE.Group();
      const gy = this.getSurfaceHeight(startX, baseZ);
      grp.position.set(startX, gy, baseZ);
      const bodyMat = new THREE.MeshStandardMaterial({ color: isCow ? 0xf5f5f4 : 0x92400e, roughness: 0.85 });
      const spotMat = new THREE.MeshStandardMaterial({ color: isCow ? 0x78350f : 0xfde68a, roughness: 0.85 });

      const bodyW = isCow ? 0.92 : 0.36;
      const bodyH = isCow ? 0.88 : 0.34;
      const bodyL = isCow ? 1.85 : 0.78;
      const legH = isCow ? 0.78 : 0.32;
      const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyL), bodyMat);
      body.position.y = legH + bodyH * 0.45;
      grp.add(body);
      const patch = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, bodyH * 0.5, bodyL * 0.4), spotMat);
      patch.position.set(0, legH + bodyH * 0.55, -0.2);
      grp.add(patch);

      const legs: THREE.Mesh[] = [];
      const legGeo = new THREE.BoxGeometry(isCow ? 0.18 : 0.09, legH, isCow ? 0.18 : 0.09);
      for (const lx of [-bodyW * 0.34, bodyW * 0.34]) {
        for (const lz of [-bodyL * 0.36, bodyL * 0.36]) {
          const leg = new THREE.Mesh(legGeo, bodyMat);
          leg.position.set(lx, legH * 0.5, lz);
          grp.add(leg);
          legs.push(leg);
        }
      }

      const head = new THREE.Group();
      head.position.set(0, legH + bodyH * 0.65, bodyL * 0.55);
      const hBox = new THREE.Mesh(new THREE.BoxGeometry(isCow ? 0.48 : 0.24, isCow ? 0.48 : 0.24, isCow ? 0.62 : 0.34), bodyMat);
      head.add(hBox);
      if (isCow) {
        const hornMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
        const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), hornMat);
        h1.position.set(-0.2, 0.3, 0.05);
        h1.rotation.z = 0.4;
        const h2 = h1.clone();
        h2.position.x = 0.2;
        h2.rotation.z = -0.4;
        head.add(h1, h2);
      }
      grp.add(head);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, isCow ? 0.65 : 0.28, 0.07), spotMat);
      tail.position.set(0, legH + bodyH * 0.35, -bodyL * 0.55);
      grp.add(tail);

      grp.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.root.add(grp);
      return { group: grp, legs, head, tail, baseZ, dir, speed: isCow ? 1.45 : 3.2, phase: Math.random() * 6.28, isCow };
    };
    this.animals.push(
      makeAnimal(true, -14, -4, 1),
      makeAnimal(true, 18, 28, -1),
      makeAnimal(false, -8, 12, 1),
      makeAnimal(false, 12, -26, -1),
    );

    // 2. Interactive Chai / Samosa / Panipuri Food Stall (x = -24, z = 22)
    const cy = this.getSurfaceHeight(-24, 22);
    const stall = new THREE.Group();
    stall.position.set(-24, cy, 22);
    const cart = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 1.8), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 }));
    cart.position.y = 0.85;
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 2.3), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
    awning.position.y = 2.75;
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 }));
    kettle.position.set(-0.6, 1.72, 0);
    stall.add(cart, awning, kettle);

    const sCount = 16;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      this.steamDrops.push({ x: -0.6, y: 1.9 + Math.random() * 1.1, z: 0, vy: 0.8 + Math.random() * 0.5, life: Math.random() });
      sPos[i * 3] = -0.6;
      sPos[i * 3 + 1] = this.steamDrops[i].y;
    }
    const sGeo = new THREE.BufferGeometry();
    this.steamPosAttr = new THREE.BufferAttribute(sPos, 3);
    sGeo.setAttribute('position', this.steamPosAttr);
    stall.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.32, transparent: true, opacity: 0.55, depthWrite: false })));
    this.root.add(stall);

    // 3. Passenger Auto-Rickshaw Loop Group
    this.autoRideGroup = new THREE.Group();
    const autoBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 2.5), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 }));
    autoBody.position.y = 0.85;
    const autoTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.55, 2.1), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }));
    autoTop.position.set(0, 1.65, -0.15);
    this.autoRideGroup.add(autoBody, autoTop);
    this.autoRideGroup.visible = false;
    this.root.add(this.autoRideGroup);
  }

  private buildDestructibleProps(): void {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.32 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.58,
      roughness: 0.1,
      metalness: 0.4,
    });

    const lampCoords: Array<[number, number]> = [
      [-10, -24], [10, -24], [-10, -6], [10, -6],
      [-10, 10], [10, 10], [-10, 26], [10, 26],
    ];
    for (const [x, z] of lampCoords) {
      const gy = this.getSurfaceHeight(x, z);
      const grp = new THREE.Group();
      grp.position.set(x, gy, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 5.2, 8), poleMat);
      pole.position.y = 2.6;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), bulbMat);
      orb.position.y = 5.35;
      grp.add(pole, orb);
      this.root.add(grp);
      this.props.push({ group: grp, origin: new THREE.Vector3(x, gy, z), vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, smashed: false, kind: 'lamp' });
    }

    const glassCoords: Array<[number, number]> = [
      [-14, 18], [14, 18], [-14, -14], [14, -14], [-14, 38], [14, 38],
    ];
    for (const [x, z] of glassCoords) {
      const gy = this.getSurfaceHeight(x, z);
      const grp = new THREE.Group();
      grp.position.set(x, gy, z);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 0.24), glassMat);
      panel.position.y = 1.4;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 0.36), poleMat);
      frame.position.y = 2.85;
      grp.add(panel, frame);
      this.root.add(grp);
      this.props.push({ group: grp, origin: new THREE.Vector3(x, gy, z), vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, smashed: false, kind: 'glass' });
    }

    // Impact spark pool (48 sparks)
    const spCount = 48;
    const spPos = new Float32Array(spCount * 3);
    for (let i = 0; i < spCount; i++) {
      spPos[i * 3 + 1] = -999;
      this.sparkDrops.push({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0 });
    }
    const spGeo = new THREE.BufferGeometry();
    this.sparkPosAttr = new THREE.BufferAttribute(spPos, 3);
    spGeo.setAttribute('position', this.sparkPosAttr);
    const spPts = new THREE.Points(spGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.45, transparent: true, opacity: 0.92, depthWrite: false }));
    spPts.frustumCulled = false;
    this.root.add(spPts);
  }

  private emitSparks(x: number, y: number, z: number): void {
    let emitted = 0;
    for (const s of this.sparkDrops) {
      if (s.life > 0) continue;
      s.life = 0.45 + Math.random() * 0.25;
      s.x = x;
      s.y = y;
      s.z = z;
      s.vx = (Math.random() - 0.5) * 11;
      s.vy = 3.5 + Math.random() * 5.5;
      s.vz = (Math.random() - 0.5) * 11;
      emitted++;
      if (emitted >= 12) break;
    }
  }

  public setFestivalMode(mode: FestivalMode): void {
    this.festival = mode;
    this.diwaliGroup.visible = mode === 'diwali';
    this.holiGroup.visible = mode === 'holi';
    this.baraatGroup.visible = mode === 'baraat';
    if (mode === 'diwali') {
      this.callbacks.onSpeakHindi('Shubh Diwali! Aasman mein lanterns aur patakhe!');
      this.callbacks.onBanner('Diwali Festival Live!', 'Sky lanterns, fireworks & glowing diyas active!', 'sunset');
    } else if (mode === 'holi') {
      this.callbacks.onSpeakHindi('Holi hai! Rang barse!');
      this.callbacks.onBanner('Holi Festival Live!', 'Swirling gulal clouds & street dancers active!', 'neon');
    } else if (mode === 'baraat') {
      this.callbacks.onSpeakHindi('Dhol bajaao! Baraat aa gayi!');
      this.callbacks.onBanner('Royal Baraat Live!', 'Illuminated chariot & dancing procession on road!', 'sunset');
    }
  }

  public setWardrobeOutfit(outfit: WardrobeOutfitId, playerRig: THREE.Object3D | null): void {
    this.wardrobe = outfit;
    this.syncWardrobeToRig(playerRig);
    const labelMap: Record<WardrobeOutfitId, string> = {
      default: 'Classic Look',
      kurta: 'Desi Kurta & Pagri',
      jacket: 'Biker Shades & Collar',
      police: 'Bharat Police Uniform',
      racing: 'Pro Racing Helmet',
      neon_helmet: 'Cyber Neon Visor',
    };
    this.callbacks.onBanner('Wardrobe Updated!', `Equipped: ${labelMap[outfit]}`, 'neon');
  }

  private syncWardrobeToRig(playerRig: THREE.Object3D | null): void {
    if (!playerRig) return;
    if (this.attachedRig !== playerRig) {
      if (this.wardrobeGroup && this.wardrobeGroup.parent) {
        this.wardrobeGroup.parent.remove(this.wardrobeGroup);
      }
      this.wardrobeGroup = new THREE.Group();
      this.wardrobeGroup.name = 'ultra_wardrobe_acc';
      playerRig.add(this.wardrobeGroup);
      this.attachedRig = playerRig;
    }
    const wg = this.wardrobeGroup!;
    while (wg.children.length > 0) wg.remove(wg.children[0]);
    if (this.wardrobe === 'default') return;

    const palette: Record<Exclude<WardrobeOutfitId, 'default'>, { head: number; body: number; visor: number }> = {
      kurta: { head: 0xf97316, body: 0xfef3c7, visor: 0xfacc15 },
      jacket: { head: 0x0f172a, body: 0x1e293b, visor: 0x38bdf8 },
      police: { head: 0x1d4ed8, body: 0x1e3a8a, visor: 0xfacc15 },
      racing: { head: 0xef4444, body: 0xf8fafc, visor: 0x0f172a },
      neon_helmet: { head: 0x06b6d4, body: 0x111827, visor: 0xec4899 },
    };
    const p = palette[this.wardrobe];
    // 3D Headgear (Helmet / Pagri / Police Cap) + Visor/Shades + Chest Badge/Collar
    const headgear = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 12, 10),
      new THREE.MeshStandardMaterial({ color: p.head, roughness: 0.25, metalness: this.wardrobe === 'neon_helmet' ? 0.85 : 0.2 }),
    );
    headgear.position.set(0, 1.66, 0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.11, 0.16),
      new THREE.MeshBasicMaterial({ color: p.visor }),
    );
    visor.position.set(0, 1.62, 0.21);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.18, 0.34),
      new THREE.MeshStandardMaterial({ color: p.body, roughness: 0.38 }),
    );
    trim.position.set(0, 1.24, 0);
    wg.add(headgear, visor, trim);
  }

  public triggerAtcCallout(): void {
    this.atcClearedCount += 1;
    this.callbacks.onSpeakHindi('Bharat ATC Tower: Runway clear hai, takeoff ki anumati hai!');
    this.callbacks.onBanner('ATC Tower Clearance', 'Runway 09 Clear — Approach Lights Active!', 'neon');
  }

  public toggleRoadblock(): boolean {
    this.roadblockActive = !this.roadblockActive;
    this.roadblockGroup.visible = this.roadblockActive;
    if (this.roadblockActive) {
      this.callbacks.onBanner('Police Spike Roadblock!', 'Spike strips armed on main avenue!', 'alert');
    } else {
      this.callbacks.onBanner('Roadblock Cleared', 'Avenue barricades & spike strips removed', 'neon');
    }
    return this.roadblockActive;
  }

  public hideInSecretGarage(): void {
    if (this.hideGarageCooldown > 0) return;
    this.hideGarageCooldown = 5;
    this.callbacks.onClearWanted();
    this.callbacks.onSpeakHindi('Secret garage mein chhup gaye! Police chali gayi.');
    this.callbacks.onBanner('Hidden in Garage!', 'Wanted Level Cleared — You are safe!', 'neon');
  }

  public buyChaiSnack(): void {
    this.chaiBuffSec = 25;
    this.callbacks.onHealPlayer(40, 100);
    this.callbacks.onAddCash(-20, 'Masala Chai & Samosa');
    this.callbacks.onSpeakHindi('Garam masala chai aur samosa! Energy full!');
    this.callbacks.onBanner('Chai & Samosa Buff!', '+40 HP • Full Stamina • 25s Pep Boost (-₹20)', 'sunset');
  }

  public toggleAutoRide(): boolean {
    this.autoRideActive = !this.autoRideActive;
    this.autoRideGroup.visible = this.autoRideActive;
    if (this.autoRideActive) {
      this.callbacks.onSpeakHindi('Auto-rickshaw ride shuru! Aaram se city ghoomiye.');
      this.callbacks.onBanner('Auto-Rickshaw Drop-Off', 'Sitting passenger POV — click Exit anytime!', 'sunset');
    }
    return this.autoRideActive;
  }

  public resetProps(): void {
    for (const p of this.props) {
      p.smashed = false;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.rx = 0;
      p.rz = 0;
      p.group.position.copy(p.origin);
      p.group.rotation.set(0, 0, 0);
    }
    this.callbacks.onBanner('City Props Restored', 'All streetlamps & glass kiosks reset!', 'neon');
  }

  public getAutoRideCameraPose(): { pos: THREE.Vector3; lookAt: THREE.Vector3 } | null {
    if (!this.autoRideActive) return null;
    this.autoRideGroup.getWorldPosition(this._worldPos);
    const ahead = this.autoRideAngle + 0.14;
    this._lookPos.set(Math.cos(ahead) * 28, this._worldPos.y + 1.5, Math.sin(ahead) * 28);
    this._worldPos.y += 1.65;
    return { pos: this._worldPos, lookAt: this._lookPos };
  }

  public getUiState(): UltraMegaUiState {
    return {
      festival: this.festival,
      wardrobe: this.wardrobe,
      roadblockActive: this.roadblockActive,
      phatakClosed: this.phatakClosed,
      trainSpeedKmh: Math.round(28 * 4.4),
      propsSmashed: this.props.filter((p) => p.smashed).length,
      totalProps: this.props.length,
      stuntsLanded: this.stuntsLanded,
      autoRideActive: this.autoRideActive,
      chaiBuffSec: Math.ceil(this.chaiBuffSec),
      atcClearedCount: this.atcClearedCount,
    };
  }

  public update(params: {
    dt: number;
    activeVehicle: WorldVehicle | null;
    playerRig: THREE.Object3D | null;
    wantedStars: number;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, activeVehicle, playerRig, wantedStars, isMainOutdoor } = params;
    this.elapsed += dt;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    this.stuntCooldown = Math.max(0, this.stuntCooldown - dt);
    this.spikeCooldown = Math.max(0, this.spikeCooldown - dt);
    this.hideGarageCooldown = Math.max(0, this.hideGarageCooldown - dt);
    this.phatakBellCooldown = Math.max(0, this.phatakBellCooldown - dt);
    this.chaiBuffSec = Math.max(0, this.chaiBuffSec - dt);

    if (playerRig && this.attachedRig !== playerRig) {
      this.syncWardrobeToRig(playerRig);
    }

    // 1. Airport Sequential Runway Lights, ATC Radar Spin & Jet Contrails
    const seqIdx = Math.floor(this.elapsed * 8) % this.runwayLights.length;
    for (let i = 0; i < this.runwayLights.length; i++) {
      const m = this.runwayLights[i];
      if (i === 0 || i === this.runwayLights.length - 1) m.color.setHex(0x22c55e);
      else m.color.setHex(i === seqIdx ? 0xffffff : 0xfbbf24);
    }
    this.atcRadarPivot.rotation.y += dt * 1.45;
    this.atcBeaconMat.color.setHex(Math.sin(this.elapsed * 6) > 0 ? 0xff1111 : 0x440000);

    if (
      activeVehicle &&
      (activeVehicle.spec.kind === 'fighter_jet' || activeVehicle.spec.kind === 'seaplane' || activeVehicle.spec.kind === 'helicopter') &&
      Math.abs(activeVehicle.speed) > 10
    ) {
      const d = this.contrailDrops[this.contrailIdx % this.contrailDrops.length];
      this.contrailIdx += 1;
      d.x = activeVehicle.x - Math.sin(activeVehicle.heading) * 2.5;
      d.y = activeVehicle.y + 0.8;
      d.z = activeVehicle.z - Math.cos(activeVehicle.heading) * 2.5;
      d.life = 1.6;
    }
    const cArr = this.contrailPosAttr.array as Float32Array;
    for (let i = 0; i < this.contrailDrops.length; i++) {
      const d = this.contrailDrops[i];
      if (d.life <= 0) {
        cArr[i * 3 + 1] = -999;
        continue;
      }
      d.life -= dt;
      cArr[i * 3] = d.x;
      cArr[i * 3 + 1] = d.y;
      cArr[i * 3 + 2] = d.z;
    }
    this.contrailPosAttr.needsUpdate = true;

    // 2. Vande Bharat Ground Express & Automatic Working Phatak
    this.trainX += this.trainDir * 24 * dt;
    if (this.trainX > 96) this.trainDir = -1;
    if (this.trainX < -96) this.trainDir = 1;
    this.trainGroup.position.x = this.trainX;

    this.phatakClosed = Math.abs(this.trainX) < 38;
    const targetGateAngle = this.phatakClosed ? 0 : Math.PI / 2 - 0.1;
    this.phatakAngle += (targetGateAngle - this.phatakAngle) * (1 - Math.exp(-5.5 * dt));
    this.phatakArmL.rotation.z = this.phatakAngle;
    this.phatakArmR.rotation.z = this.phatakAngle;
    if (this.phatakClosed) {
      const flash = Math.sin(this.elapsed * 14) > 0;
      this.phatakBulbL.color.setHex(flash ? 0xff2222 : 0x330808);
      this.phatakBulbR.color.setHex(flash ? 0x330808 : 0xff2222);
    } else {
      this.phatakBulbL.color.setHex(0x220808);
      this.phatakBulbR.color.setHex(0x220808);
    }

    // 3. Auto-Escalating Police Roadblock & Spike Strip Check
    const wantBlock = this.roadblockActive || wantedStars >= 3;
    this.roadblockGroup.visible = wantBlock;
    if (wantBlock) {
      const fl = Math.sin(this.elapsed * 16) > 0;
      this.roadblockLightR.color.setHex(fl ? 0xff1e42 : 0x330000);
      this.roadblockLightB.color.setHex(fl ? 0x001133 : 0x3b82f6);
      if (activeVehicle && this.spikeCooldown <= 0) {
        if (Math.abs(activeVehicle.x) < 3.4 && Math.abs(activeVehicle.z - 34) < 1.3 && Math.abs(activeVehicle.speed) > 4) {
          this.spikeCooldown = 5.0;
          this.callbacks.onPunctureVehicle();
          this.emitSparks(activeVehicle.x, activeVehicle.y + 0.3, activeVehicle.z);
          this.callbacks.onBanner('Tire Punctured by Spike Strip!', 'Drive to Desi Car Wash to repair!', 'alert');
        }
      }
    }

    // 4. Live Festivals Animation
    if (this.festival === 'diwali') {
      for (const l of this.lanterns) {
        l.mesh.position.y += l.speed * dt;
        l.mesh.position.x = l.baseX + Math.sin(this.elapsed * 0.8 + l.phase) * 2.5;
        if (l.mesh.position.y > 54) l.mesh.position.y = 4;
      }
      for (const fw of this.fireworks) {
        fw.age += dt;
        if (fw.age >= fw.maxAge) fw.age = 0;
        const arr = fw.posAttr.array as Float32Array;
        for (let i = 0; i < 42; i++) {
          arr[i * 3] = fw.origin.x + fw.vel[i * 3] * fw.age;
          arr[i * 3 + 1] = fw.origin.y + fw.vel[i * 3 + 1] * fw.age - 4.2 * fw.age * fw.age;
          arr[i * 3 + 2] = fw.origin.z + fw.vel[i * 3 + 2] * fw.age;
        }
        fw.posAttr.needsUpdate = true;
      }
    } else if (this.festival === 'holi') {
      const hArr = this.holiPosAttr.array as Float32Array;
      for (let i = 0; i < this.holiDrops.length; i++) {
        const d = this.holiDrops[i];
        d.y += d.vy * dt;
        if (d.y > 14) d.y = 0.8;
        hArr[i * 3] = d.x + Math.sin(this.elapsed * 1.4 + d.phase) * 1.2;
        hArr[i * 3 + 1] = d.y;
        hArr[i * 3 + 2] = d.z;
      }
      this.holiPosAttr.needsUpdate = true;
      for (let i = 0; i < this.holiDancers.length; i++) {
        this.holiDancers[i].position.y = Math.abs(Math.sin(this.elapsed * 6.5 + i)) * 0.65;
      }
    } else if (this.festival === 'baraat') {
      this.baraatMarchX += dt * 3.8;
      if (this.baraatMarchX > 46) this.baraatMarchX = -46;
      this.baraatGroup.position.x = this.baraatMarchX;
      for (let i = 0; i < this.baraatDancers.length; i++) {
        this.baraatDancers[i].position.y = Math.abs(Math.sin(this.elapsed * 9.5 + i * 0.9)) * 0.45;
        this.baraatDancers[i].rotation.y = Math.sin(this.elapsed * 5 + i) * 0.6;
      }
    }

    // 5. Mega Stunt Ramp Launch Physics & Ring Pulse
    this.stuntRingMesh.rotation.z += dt * 0.85;
    if (activeVehicle && this.stuntCooldown <= 0) {
      const distRamp = Math.hypot(activeVehicle.x - this.rampPos.x, activeVehicle.z - this.rampPos.z);
      if (distRamp < 4.8 && Math.abs(activeVehicle.speed) > 12) {
        this.stuntCooldown = 3.2;
        this.stuntsLanded += 1;
        activeVehicle.y += 4.2;
        activeVehicle.speed = Math.max(activeVehicle.speed, 32);
        this.callbacks.onTriggerSlowMo(0.85);
        this.callbacks.onAddCash(250, 'Mega Stunt Jump!');
        this.callbacks.onBanner('MEGA STUNT JUMP!', '+₹250 Bonus • Slow-Mo Air Time!', 'sunset');
      }
    }

    // 6. Desi Cows & Street Dogs Strolling + Chai Steam + Auto Ride
    for (const a of this.animals) {
      a.group.position.x += a.dir * a.speed * dt;
      if (a.group.position.x > 36) {
        a.dir = -1;
        a.group.rotation.y = -Math.PI / 2;
      } else if (a.group.position.x < -36) {
        a.dir = 1;
        a.group.rotation.y = Math.PI / 2;
      }
      const walk = Math.sin(this.elapsed * (a.isCow ? 4.2 : 9.8) + a.phase);
      a.legs[0].rotation.x = walk * 0.35;
      a.legs[1].rotation.x = -walk * 0.35;
      a.legs[2].rotation.x = -walk * 0.35;
      a.legs[3].rotation.x = walk * 0.35;
      a.head.rotation.x = Math.sin(this.elapsed * 2.2 + a.phase) * 0.14;
      a.tail.rotation.z = Math.sin(this.elapsed * 6.5 + a.phase) * 0.35;
    }

    const sArr = this.steamPosAttr.array as Float32Array;
    for (let i = 0; i < this.steamDrops.length; i++) {
      const s = this.steamDrops[i];
      s.y += s.vy * dt;
      if (s.y > 3.2) s.y = 1.9;
      sArr[i * 3] = s.x + Math.sin(this.elapsed * 2.8 + i) * 0.16;
      sArr[i * 3 + 1] = s.y;
      sArr[i * 3 + 2] = s.z;
    }
    this.steamPosAttr.needsUpdate = true;

    if (this.autoRideActive) {
      this.autoRideAngle += dt * 0.24;
      const ax = Math.cos(this.autoRideAngle) * 28;
      const az = Math.sin(this.autoRideAngle) * 28;
      const ay = this.getSurfaceHeight(ax, az);
      this.autoRideGroup.position.set(ax, ay, az);
      this.autoRideGroup.rotation.y = -this.autoRideAngle;
    }

    // 7. Destructible Streetlamps & Glass Kiosks Physics
    for (const p of this.props) {
      if (!p.smashed && activeVehicle && Math.abs(activeVehicle.speed) > 6.5) {
        const dist = Math.hypot(activeVehicle.x - p.group.position.x, activeVehicle.z - p.group.position.z);
        if (dist < 2.65) {
          p.smashed = true;
          p.vx = Math.sin(activeVehicle.heading) * Math.min(18, Math.abs(activeVehicle.speed) * 0.8) + (Math.random() - 0.5) * 4;
          p.vy = p.kind === 'glass' ? 6.5 : 4.2;
          p.vz = Math.cos(activeVehicle.heading) * Math.min(18, Math.abs(activeVehicle.speed) * 0.8) + (Math.random() - 0.5) * 4;
          p.rx = (Math.random() - 0.5) * 7.5;
          p.rz = (Math.random() - 0.5) * 7.5;
          this.emitSparks(p.group.position.x, p.group.position.y + 1.4, p.group.position.z);
        }
      } else if (p.smashed) {
        p.vy -= 14 * dt;
        p.group.position.x += p.vx * dt;
        p.group.position.y += p.vy * dt;
        p.group.position.z += p.vz * dt;
        if (p.group.position.y < p.origin.y + 0.25) {
          p.group.position.y = p.origin.y + 0.25;
          p.vy = 0;
          p.vx *= 0.72;
          p.vz *= 0.72;
          p.rx *= 0.7;
          p.rz *= 0.7;
        }
        p.group.rotation.x += p.rx * dt;
        p.group.rotation.z += p.rz * dt;
      }
    }

    const spArr = this.sparkPosAttr.array as Float32Array;
    for (let i = 0; i < this.sparkDrops.length; i++) {
      const s = this.sparkDrops[i];
      if (s.life <= 0) {
        spArr[i * 3 + 1] = -999;
        continue;
      }
      s.life -= dt;
      s.vy -= 12 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      spArr[i * 3] = s.x;
      spArr[i * 3 + 1] = s.y;
      spArr[i * 3 + 2] = s.z;
    }
    this.sparkPosAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.disposed = true;
    if (this.wardrobeGroup && this.wardrobeGroup.parent) {
      this.wardrobeGroup.parent.remove(this.wardrobeGroup);
    }
    this.scene.remove(this.root);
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
