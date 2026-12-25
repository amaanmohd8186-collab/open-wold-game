import * as THREE from 'three';
import type { WorldNpc, WorldVehicle } from './world';

export const MOD_SHOWROOM_ANCHOR = { x: 34, z: 6, name: 'Bharat Auto Mods Showroom' };

const PAINT_PALETTE = [
  0xef4444, // Racing Red
  0x0ea5e9, // Electric Cyan
  0xf59e0b, // Sunset Gold
  0x10b981, // Emerald Metallic
  0xa855f7, // Royal Violet
  0x111827, // Stealth Obsidian
  0xf8fafc, // Pearl White
];

const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();

interface CraneUnit {
  jibPivot: THREE.Group;
  beaconMat: THREE.MeshBasicMaterial;
  speed: number;
  phase: number;
}

interface BirdActor {
  group: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  y: number;
  angle: number;
  speed: number;
  phase: number;
}

interface DustPuff {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vy: number;
  age: number;
  maxAge: number;
}

interface BillboardScreen {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  headline: string;
  sub: string;
  bg: string;
  accent: string;
  offset: number;
}

export interface GtaRealismUiState {
  chopperActive: boolean;
  slowMoActive: boolean;
  ambulanceDispatched: boolean;
  firetruckDispatched: boolean;
  paintIndex: number;
  underglowOn: boolean;
  spoilerOn: boolean;
}

export class GtaRealismPack {
  private readonly root = new THREE.Group();
  private readonly scene: THREE.Scene;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private elapsed = 0;

  // 1. Police Chase Helicopter & Tracking Searchlight
  private chopperGroup!: THREE.Group;
  private chopperMainRotor!: THREE.Group;
  private chopperTailRotor!: THREE.Group;
  private chopperRedMat!: THREE.MeshBasicMaterial;
  private chopperBlueMat!: THREE.MeshBasicMaterial;
  private searchlightCone!: THREE.Mesh;
  private searchlightPool!: THREE.Mesh;
  private chopperOrbitAngle = 0;
  private chopperForced = false;
  private chopperActive = false;

  // 2. Slow-Mo Action Cam pulse & NPC Panic
  private slowMoTimer = 0;
  private slowMoManual = false;
  private panicTimer = 0;

  // 3. Rotating Car Showroom & Mod Garage
  private turntableGroup!: THREE.Group;
  private paintIndex = 0;
  private underglowOn = false;
  private spoilerOn = false;

  // 4. Emergency Response: 108 Ambulance & Firetruck
  private ambulanceGroup!: THREE.Group;
  private ambRedMat!: THREE.MeshBasicMaterial;
  private ambBlueMat!: THREE.MeshBasicMaterial;
  private ambActive = false;
  private ambX = -70;
  private ambZ = -18;
  private ambTargetX = 0;
  private ambTargetZ = 0;
  private ambHealed = false;
  private ambTimer = 0;

  private fireGroup!: THREE.Group;
  private fireRedMat!: THREE.MeshBasicMaterial;
  private fireAmberMat!: THREE.MeshBasicMaterial;
  private fireActive = false;
  private fireX = 72;
  private fireZ = 28;
  private fireTargetX = 0;
  private fireTargetZ = 0;
  private fireTimer = 0;

  // 5. Cranes, Scrolling LED Billboards & Flying Bird Flocks
  private readonly cranes: CraneUnit[] = [];
  private readonly billboards: BillboardScreen[] = [];
  private readonly birds: BirdActor[] = [];

  // 6. Foot Sprint Dust Puff Pool
  private dustMesh!: THREE.InstancedMesh;
  private readonly dusts: DustPuff[] = [];
  private dustCursor = 0;
  private dustEmitTimer = 0;

  // Car door swing pulse timer
  private doorPulseTimer = 0;

  private readonly onHealPlayer: (hp: number, stamina: number) => void;
  private readonly onBanner: (title: string, sub: string, tone: 'alert' | 'neon' | 'sunset') => void;
  private readonly onSpeakHindi: (text: string) => void;

  constructor(
    scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: {
      onHealPlayer: (hp: number, stamina: number) => void;
      onBanner: (title: string, sub: string, tone: 'alert' | 'neon' | 'sunset') => void;
      onSpeakHindi: (text: string) => void;
    },
  ) {
    this.scene = scene;
    this.getSurfaceHeight = getSurfaceHeight;
    this.onHealPlayer = callbacks.onHealPlayer;
    this.onBanner = callbacks.onBanner;
    this.onSpeakHindi = callbacks.onSpeakHindi;

    this.buildPoliceChopper();
    this.buildModShowroom();
    this.buildEmergencyVehicles();
    this.buildSkylineCranes();
    this.buildScrollingBillboards();
    this.buildBirdFlocks();
    this.buildSprintDustPool();

    this.scene.add(this.root);
  }

  private buildPoliceChopper(): void {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.3 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.85, transparent: true, opacity: 0.72 });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 4.6), bodyMat);
    hull.position.y = 0.2;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.35, 3.6), whiteMat);
    stripe.position.y = 0.12;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.02, 12, 10), glassMat);
    nose.scale.set(0.95, 0.75, 1.25);
    nose.position.set(0, 0.28, 2.15);
    const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 5.4, 8), bodyMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 0.45, -4.6);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 0.9), whiteMat);
    fin.position.set(0, 1.0, -7.1);

    // Landing skids
    for (const sx of [-0.95, 0.95]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 6), whiteMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, -1.0, 0.2);
      g.add(skid);
    }

    // Spinning Main 4-blade Rotor
    this.chopperMainRotor = new THREE.Group();
    this.chopperMainRotor.position.set(0, 1.25, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.45, 8), whiteMat);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.08, 0.42), bodyMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 11.6), bodyMat);
    this.chopperMainRotor.add(hub, b1, b2);

    // Tail Rotor
    this.chopperTailRotor = new THREE.Group();
    this.chopperTailRotor.position.set(0.25, 1.15, -7.15);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 0.18), whiteMat);
    this.chopperTailRotor.add(tb);

    // Flashing Red/Blue Beacons
    this.chopperRedMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    this.chopperBlueMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
    const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), this.chopperRedMat);
    lRed.position.set(-0.65, -0.58, 1.4);
    const lBlue = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), this.chopperBlueMat);
    lBlue.position.set(0.65, -0.58, 1.4);

    g.add(hull, stripe, nose, tailBoom, fin, this.chopperMainRotor, this.chopperTailRotor, lRed, lBlue);
    g.visible = false;
    this.chopperGroup = g;
    this.root.add(g);

    // Volumetric tracking searchlight cone & bright asphalt spot pool
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.searchlightCone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 24, 16, 1, true), coneMat);
    this.searchlightCone.visible = false;
    this.root.add(this.searchlightCone);

    const poolMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.searchlightPool = new THREE.Mesh(new THREE.CircleGeometry(4.6, 20), poolMat);
    this.searchlightPool.rotation.x = -Math.PI / 2;
    this.searchlightPool.visible = false;
    this.root.add(this.searchlightPool);
  }

  private buildModShowroom(): void {
    const g = new THREE.Group();
    const gy = this.getSurfaceHeight(MOD_SHOWROOM_ANCHOR.x, MOD_SHOWROOM_ANCHOR.z);

    // Showroom base pad
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 0.25, 11.6),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.45 }),
    );
    floor.position.y = 0.12;
    g.add(floor);

    // Rotating turntable platform
    this.turntableGroup = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.6, 0.3, 28),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.22, metalness: 0.72 }),
    );
    disc.position.y = 0.36;
    const neonRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.48, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    neonRing.rotation.x = Math.PI / 2;
    neonRing.position.y = 0.48;
    // Cross ticks so rotation reads clearly
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.04, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
    );
    tick.position.y = 0.52;
    this.turntableGroup.add(disc, neonRing, tick);
    g.add(this.turntableGroup);

    // Overhead neon arch sign frame
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.28 });
    for (const sx of [-5.2, 5.2]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), pillarMat);
      p.position.set(sx, 2.7, -4.6);
      g.add(p);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.35, 0.4), pillarMat);
    header.position.set(0, 5.2, -4.6);
    g.add(header);

    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 96;
    const sctx = sc.getContext('2d');
    if (sctx) {
      sctx.fillStyle = '#090d16';
      sctx.fillRect(0, 0, 512, 96);
      sctx.strokeStyle = '#22d3ee';
      sctx.lineWidth = 6;
      sctx.strokeRect(4, 4, 504, 88);
      sctx.fillStyle = '#fde047';
      sctx.font = 'bold 40px sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText('BHARAT AUTO MODS', 256, 56);
      sctx.fillStyle = '#7dd3fc';
      sctx.font = 'bold 20px sans-serif';
      sctx.fillText('LIVE PAINT • NEON • SPOILERS', 256, 82);
    }
    const stex = new THREE.CanvasTexture(sc);
    stex.colorSpace = THREE.SRGBColorSpace;
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, 1.2),
      new THREE.MeshBasicMaterial({ map: stex }),
    );
    signFace.position.set(0, 5.2, -4.38);
    g.add(signFace);

    g.position.set(MOD_SHOWROOM_ANCHOR.x, gy, MOD_SHOWROOM_ANCHOR.z);
    this.root.add(g);
  }

  private buildEmergencyVehicles(): void {
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
    const makeWheels = (parent: THREE.Group, w: number, zf: number, zr: number) => {
      for (const sx of [-1, 1]) {
        for (const wz of [zf, zr]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), wheelMat);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(sx * (w * 0.52), 0.42, wz);
          parent.add(wh);
        }
      }
    };

    // 1. 108 Ambulance
    this.ambulanceGroup = new THREE.Group();
    const ambWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.2 });
    const ambRed = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const ambBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 4.9), ambWhite);
    ambBody.position.y = 1.45;
    const ambStripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.28, 4.95), ambRed);
    ambStripe.position.y = 1.15;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 0.72), ambRed);
    crossH.position.set(0, 1.85, -0.4);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 0.22), ambRed);
    crossV.position.set(0, 1.85, -0.4);
    this.ambRedMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    this.ambBlueMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.35), this.ambRedMat);
    barR.position.set(-0.42, 2.55, 1.3);
    const barB = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.35), this.ambBlueMat);
    barB.position.set(0.42, 2.55, 1.3);
    this.ambulanceGroup.add(ambBody, ambStripe, crossH, crossV, barR, barB);
    makeWheels(this.ambulanceGroup, 2.2, 1.55, -1.55);
    this.ambulanceGroup.visible = false;
    this.root.add(this.ambulanceGroup);

    // 2. Firetruck
    this.fireGroup = new THREE.Group();
    const fireCabMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.35 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.15, 6.2), fireCabMat);
    fBody.position.y = 1.52;
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 5.2), metalMat);
    ladder.position.set(0, 2.75, -0.3);
    this.fireRedMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    this.fireAmberMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const fb1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.35), this.fireRedMat);
    fb1.position.set(-0.5, 2.72, 2.1);
    const fb2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.35), this.fireAmberMat);
    fb2.position.set(0.5, 2.72, 2.1);
    this.fireGroup.add(fBody, ladder, fb1, fb2);
    makeWheels(this.fireGroup, 2.4, 2.0, -2.0);
    this.fireGroup.visible = false;
    this.root.add(this.fireGroup);
  }

  private buildSkylineCranes(): void {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.6 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.7 });
    const specs: Array<[number, number, number, number]> = [
      [-36, 18, -34, 0.24],
      [52, 24, 6, -0.18],
    ];
    specs.forEach(([x, baseY, z, speed], idx) => {
      const g = new THREE.Group();
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.4, 16, 1.4), steelMat);
      mast.position.y = 8;
      const jibPivot = new THREE.Group();
      jibPivot.position.y = 16.2;
      const boom = new THREE.Mesh(new THREE.BoxGeometry(18, 0.9, 1.1), steelMat);
      boom.position.set(6, 0, 0);
      const cw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 1.8), darkMat);
      cw.position.set(-4.2, 0.1, 0);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 8.5, 6), darkMat);
      cable.position.set(12.5, -4.5, 0);
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), steelMat);
      hook.position.set(12.5, -8.8, 0);
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), beaconMat);
      beacon.position.set(0, 1.4, 0);
      jibPivot.add(boom, cw, cable, hook, beacon);
      g.add(mast, jibPivot);
      g.position.set(x, baseY, z);
      this.root.add(g);
      this.cranes.push({ jibPivot, beaconMat, speed, phase: idx * 2.1 });
    });
  }

  private buildScrollingBillboards(): void {
    const configs: Array<{ x: number; z: number; rotY: number; headline: string; sub: string; bg: string; accent: string }> = [
      { x: -16, z: -32, rotY: 0.4, headline: 'BHARAT GRAND VI  •  ULTRA 3D', sub: 'METRO • MELA • GYMS', bg: '#0c162c', accent: '#22d3ee' },
      { x: 26, z: -28, rotY: -0.5, headline: 'ISRO GAGANYAAN MISSION CONTROL', sub: '3D ASTRONAUTS LIVE', bg: '#1e1033', accent: '#f59e0b' },
      { x: 16, z: 24, rotY: Math.PI, headline: 'CHAI TAPRI • HOT SAMOSA • DHABA', sub: '24x7 OPEN STREET LIFE', bg: '#2c1208', accent: '#fb7185' },
    ];
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.4 });
    for (const cfg of configs) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d')!;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;

      const g = new THREE.Group();
      const gy = this.getSurfaceHeight(cfg.x, cfg.z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 8.2, 8), frameMat);
      pole.position.y = 4.1;
      const board = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.5, 0.35), frameMat);
      board.position.y = 8.4;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.15), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      screen.position.set(0, 8.4, 0.2);
      g.add(pole, board, screen);
      g.position.set(cfg.x, gy, cfg.z);
      g.rotation.y = cfg.rotY;
      this.root.add(g);

      this.billboards.push({ canvas, ctx, tex, headline: cfg.headline, sub: cfg.sub, bg: cfg.bg, accent: cfg.accent, offset: 0 });
    }
  }

  private buildBirdFlocks(): void {
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const wingGeo = new THREE.BoxGeometry(0.55, 0.04, 0.18);
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.38), bodyMat);
      const wingL = new THREE.Mesh(wingGeo, bodyMat);
      wingL.position.x = -0.32;
      const wingR = new THREE.Mesh(wingGeo, bodyMat);
      wingR.position.x = 0.32;
      g.add(body, wingL, wingR);
      this.root.add(g);
      this.birds.push({
        group: g,
        wingL,
        wingR,
        centerX: i < 8 ? 0 : 86,
        centerZ: i < 8 ? -20 : 12,
        radiusX: 16 + (i % 5) * 4.5,
        radiusZ: 12 + (i % 4) * 3.8,
        y: 22 + (i % 4) * 3.4,
        angle: (i / 16) * Math.PI * 2,
        speed: 0.42 + (i % 3) * 0.14,
        phase: i * 1.1,
      });
    }
  }

  private buildSprintDustPool(): void {
    const geo = new THREE.SphereGeometry(0.18, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xd6cfc2, transparent: true, opacity: 0.42, depthWrite: false });
    this.dustMesh = new THREE.InstancedMesh(geo, mat, 40);
    this.dustMesh.frustumCulled = false;
    this.dustMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _mat.makeScale(0, 0, 0);
    for (let i = 0; i < 40; i++) {
      this.dusts.push({ active: false, x: 0, y: -50, z: 0, vy: 0, age: 0, maxAge: 0.6 });
      this.dustMesh.setMatrixAt(i, _mat);
    }
    this.root.add(this.dustMesh);
  }

  public toggleChopper(): boolean {
    this.chopperForced = !this.chopperForced;
    this.onBanner(
      this.chopperForced ? 'Police Chopper Airborne!' : 'Police Chopper Dismissed',
      this.chopperForced ? 'Searchlight ab aapko track kar rahi hai!' : 'Chopper base par wapas ja raha hai.',
      this.chopperForced ? 'alert' : 'sunset',
    );
    return this.chopperForced;
  }

  public toggleSlowMo(): boolean {
    this.slowMoManual = !this.slowMoManual;
    return this.slowMoManual;
  }

  public triggerActionSlowMo(seconds = 1.6): void {
    this.slowMoTimer = Math.max(this.slowMoTimer, seconds);
    this.panicTimer = Math.max(this.panicTimer, 5.5);
  }

  public triggerDoorPulse(): void {
    this.doorPulseTimer = 0.45;
  }

  public dispatchAmbulance(targetX: number, targetZ: number): void {
    this.ambActive = true;
    this.ambHealed = false;
    this.ambTimer = 18;
    this.ambX = targetX - 38;
    this.ambZ = targetZ - 14;
    this.ambTargetX = targetX + 3.5;
    this.ambTargetZ = targetZ + 2.5;
    this.ambulanceGroup.visible = true;
    this.onSpeakHindi('108 Ambulance raste me hai!');
    this.onBanner('108 Ambulance Dispatched!', 'Siren bajate hue rescue team aa rahi hai.', 'neon');
  }

  public dispatchFiretruck(targetX: number, targetZ: number): void {
    this.fireActive = true;
    this.fireTimer = 18;
    this.fireX = targetX + 42;
    this.fireZ = targetZ + 12;
    this.fireTargetX = targetX - 4.0;
    this.fireTargetZ = targetZ + 3.0;
    this.fireGroup.visible = true;
    this.onSpeakHindi('Fire brigade aa rahi hai, raasta chhodo!');
    this.onBanner('Firetruck Dispatched!', 'Flashing sirens & ladder rescue on the way!', 'alert');
  }

  public cycleCarPaint(veh: WorldVehicle | null): void {
    if (!veh) {
      this.onBanner('Mod Showroom', 'Paint badalne ke liye pehle car me baitho!', 'sunset');
      return;
    }
    this.paintIndex = (this.paintIndex + 1) % PAINT_PALETTE.length;
    const hex = PAINT_PALETTE[this.paintIndex];
    veh.rig.bodyTilt.traverse((ch) => {
      if (ch instanceof THREE.Mesh) {
        const m = ch.material;
        if (m instanceof THREE.MeshStandardMaterial && !m.transparent && m.roughness < 0.5 && m.metalness < 0.88) {
          m.color.setHex(hex);
          m.roughness = 0.2;
          m.metalness = 0.5;
        }
      }
    });
    this.onBanner('New Metallic Paint!', 'Showroom glossy clearcoat applied!', 'neon');
  }

  public toggleUnderglow(veh: WorldVehicle | null): void {
    if (!veh) {
      this.onBanner('Underglow Neon', 'Neon lagane ke liye pehle car me baitho!', 'sunset');
      return;
    }
    this.underglowOn = !this.underglowOn;
    let glow = veh.rig.group.userData._underglowMesh as THREE.Mesh | undefined;
    if (!glow) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      glow = new THREE.Mesh(new THREE.PlaneGeometry(veh.spec.width * 1.45, veh.spec.length * 1.25), mat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 0.08;
      veh.rig.group.add(glow);
      veh.rig.group.userData._underglowMesh = glow;
    }
    glow.visible = this.underglowOn;
    this.onBanner(this.underglowOn ? 'Neon Underglow: ON' : 'Neon Underglow: OFF', 'Street glow updated!', 'neon');
  }

  public toggleSpoiler(veh: WorldVehicle | null): void {
    if (!veh) {
      this.onBanner('Car Spoiler', 'Spoiler lagane ke liye pehle car me baitho!', 'sunset');
      return;
    }
    this.spoilerOn = !this.spoilerOn;
    let sp = veh.rig.bodyTilt.userData._gtSpoiler as THREE.Group | undefined;
    if (!sp) {
      sp = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25, metalness: 0.78 });
      const blade = new THREE.Mesh(new THREE.BoxGeometry(veh.spec.width * 0.92, 0.1, 0.36), mat);
      blade.position.set(0, 1.18, -veh.spec.length * 0.44);
      for (const sx of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.18), mat);
        leg.position.set(sx * veh.spec.width, 1.0, -veh.spec.length * 0.44);
        sp.add(leg);
      }
      sp.add(blade);
      veh.rig.bodyTilt.add(sp);
      veh.rig.bodyTilt.userData._gtSpoiler = sp;
    }
    sp.visible = this.spoilerOn;
    this.onBanner(this.spoilerOn ? 'GT Spoiler: ON' : 'GT Spoiler: OFF', 'Aero rear wing toggled!', 'sunset');
  }

  public getTimeScale(): number {
    return this.slowMoManual || this.slowMoTimer > 0 ? 0.45 : 1.0;
  }

  public getUiState(): GtaRealismUiState {
    return {
      chopperActive: this.chopperActive,
      slowMoActive: this.slowMoManual || this.slowMoTimer > 0,
      ambulanceDispatched: this.ambActive,
      firetruckDispatched: this.fireActive,
      paintIndex: this.paintIndex,
      underglowOn: this.underglowOn,
      spoilerOn: this.spoilerOn,
    };
  }

  public update(opts: {
    dt: number;
    playerX: number;
    playerZ: number;
    playerMoving: boolean;
    playerSprinting: boolean;
    wantedStars: number;
    activeVehicle: WorldVehicle | null;
    npcs: WorldNpc[];
    isMainOutdoor: boolean;
  }): void {
    const dt = Math.min(0.05, Math.max(0.001, opts.dt));
    this.elapsed += dt;
    this.root.visible = opts.isMainOutdoor;
    if (!opts.isMainOutdoor) return;

    if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    if (this.panicTimer > 0) this.panicTimer = Math.max(0, this.panicTimer - dt);

    // 1. Rotate Showroom Turntable
    this.turntableGroup.rotation.y += dt * 0.65;

    // Car door swing / enter bounce impulse
    if (this.doorPulseTimer > 0 && opts.activeVehicle) {
      this.doorPulseTimer = Math.max(0, this.doorPulseTimer - dt);
      opts.activeVehicle.rig.bodyTilt.rotation.z += Math.sin(this.doorPulseTimer * 28) * 0.03;
    }

    // 2. Police Chopper Orbit + Tracking Searchlight Cone
    this.chopperActive = this.chopperForced || opts.wantedStars >= 2;
    this.chopperGroup.visible = this.chopperActive;
    this.searchlightCone.visible = this.chopperActive;
    this.searchlightPool.visible = this.chopperActive;
    if (this.chopperActive) {
      this.chopperOrbitAngle += dt * 0.55;
      const cx = opts.playerX + Math.cos(this.chopperOrbitAngle) * 18;
      const cz = opts.playerZ + Math.sin(this.chopperOrbitAngle) * 18;
      const cy = 24 + Math.sin(this.elapsed * 1.8) * 1.4;
      this.chopperGroup.position.set(cx, cy, cz);
      this.chopperGroup.lookAt(opts.playerX, 2, opts.playerZ);
      this.chopperMainRotor.rotation.y += dt * 28;
      this.chopperTailRotor.rotation.x += dt * 36;
      const flash = Math.floor(this.elapsed * 8) % 2 === 0;
      this.chopperRedMat.color.setHex(flash ? 0xff2233 : 0x3b0c12);
      this.chopperBlueMat.color.setHex(!flash ? 0x38bdf8 : 0x0c1b3b);

      const midX = (cx + opts.playerX) * 0.5;
      const midZ = (cz + opts.playerZ) * 0.5;
      this.searchlightCone.position.set(midX, cy * 0.5, midZ);
      this.searchlightCone.lookAt(opts.playerX, 0, opts.playerZ);
      this.searchlightCone.rotateX(Math.PI / 2);
      this.searchlightPool.position.set(opts.playerX, this.getSurfaceHeight(opts.playerX, opts.playerZ) + 0.08, opts.playerZ);
    }

    // 3. Emergency Ambulance & Firetruck Driving
    const flash = Math.floor(this.elapsed * 9) % 2 === 0;
    if (this.ambActive) {
      this.ambTimer -= dt;
      this.ambRedMat.color.setHex(flash ? 0xff2233 : 0x450a0a);
      this.ambBlueMat.color.setHex(!flash ? 0x38bdf8 : 0x0f172a);
      const dx = this.ambTargetX - this.ambX;
      const dz = this.ambTargetZ - this.ambZ;
      const d = Math.hypot(dx, dz);
      if (d > 2.4) {
        const spd = Math.min(12, d * 1.4);
        this.ambX += (dx / d) * spd * dt;
        this.ambZ += (dz / d) * spd * dt;
        this.ambulanceGroup.rotation.y = Math.atan2(dx, dz);
      } else if (!this.ambHealed) {
        this.ambHealed = true;
        this.onHealPlayer(100, 100);
        this.onBanner('108 Medical Team Arrived!', 'HP & Stamina 100% restored!', 'neon');
      }
      this.ambulanceGroup.position.set(this.ambX, this.getSurfaceHeight(this.ambX, this.ambZ), this.ambZ);
      if (this.ambTimer <= 0) {
        this.ambActive = false;
        this.ambulanceGroup.visible = false;
      }
    }

    if (this.fireActive) {
      this.fireTimer -= dt;
      this.fireRedMat.color.setHex(flash ? 0xff2233 : 0x450a0a);
      this.fireAmberMat.color.setHex(!flash ? 0xfacc15 : 0x422006);
      const dx = this.fireTargetX - this.fireX;
      const dz = this.fireTargetZ - this.fireZ;
      const d = Math.hypot(dx, dz);
      if (d > 2.8) {
        const spd = Math.min(11, d * 1.3);
        this.fireX += (dx / d) * spd * dt;
        this.fireZ += (dz / d) * spd * dt;
        this.fireGroup.rotation.y = Math.atan2(dx, dz);
      }
      this.fireGroup.position.set(this.fireX, this.getSurfaceHeight(this.fireX, this.fireZ), this.fireZ);
      if (this.fireTimer <= 0) {
        this.fireActive = false;
        this.fireGroup.visible = false;
      }
    }

    // 4. Cranes, Scrolling LED Billboards & Bird Flocks
    for (const cr of this.cranes) {
      cr.jibPivot.rotation.y += cr.speed * dt;
      cr.beaconMat.color.setHex(Math.sin(this.elapsed * 4 + cr.phase) > 0 ? 0xff2233 : 0x3b0a0a);
    }

    for (const bb of this.billboards) {
      bb.offset = (bb.offset + dt * 78) % 620;
      const { ctx, canvas } = bb;
      ctx.fillStyle = bb.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = bb.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
      ctx.fillStyle = bb.accent;
      ctx.font = 'bold 34px sans-serif';
      const tx = canvas.width - bb.offset;
      ctx.fillText(bb.headline, tx, 58);
      ctx.fillText(bb.headline, tx + 620, 58);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(bb.sub, 24, 102);
      bb.tex.needsUpdate = true;
    }

    for (const b of this.birds) {
      b.angle += b.speed * dt;
      const bx = b.centerX + Math.cos(b.angle) * b.radiusX;
      const bz = b.centerZ + Math.sin(b.angle) * b.radiusZ;
      b.group.position.set(bx, b.y + Math.sin(this.elapsed * 1.4 + b.phase) * 0.8, bz);
      b.group.rotation.y = Math.atan2(-Math.sin(b.angle) * b.radiusX, Math.cos(b.angle) * b.radiusZ);
      const flap = Math.sin(this.elapsed * 11 + b.phase) * 0.65;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    }

    // 5. NPC Panic flee when Wanted or recent Hijack
    if (this.panicTimer > 0 || opts.wantedStars >= 1) {
      for (const npc of opts.npcs) {
        const g = npc?.rig?.group;
        if (!g) continue;
        const dx = npc.x - opts.playerX;
        const dz = npc.z - opts.playerZ;
        const d = Math.hypot(dx, dz);
        if (d > 0.5 && d < 16) {
          npc.x += (dx / d) * 4.2 * dt;
          npc.z += (dz / d) * 4.2 * dt;
          g.position.set(npc.x, this.getSurfaceHeight(npc.x, npc.z), npc.z);
          g.rotation.y = Math.atan2(dx, dz);
        }
      }
    }

    // 6. Foot Sprint Dust Puffs
    if (!opts.activeVehicle && opts.playerMoving && opts.playerSprinting) {
      this.dustEmitTimer -= dt;
      if (this.dustEmitTimer <= 0) {
        this.dustEmitTimer = 0.08;
        const idx = this.dustCursor;
        this.dustCursor = (this.dustCursor + 1) % this.dusts.length;
        const d = this.dusts[idx];
        d.active = true;
        d.x = opts.playerX + (Math.random() - 0.5) * 0.4;
        d.y = this.getSurfaceHeight(opts.playerX, opts.playerZ) + 0.14;
        d.z = opts.playerZ + (Math.random() - 0.5) * 0.4;
        d.vy = 0.75 + Math.random() * 0.5;
        d.age = 0;
        d.maxAge = 0.55;
      }
    }
    let dirty = false;
    for (let i = 0; i < this.dusts.length; i++) {
      const d = this.dusts[i];
      if (!d.active) continue;
      dirty = true;
      d.age += dt;
      if (d.age >= d.maxAge) {
        d.active = false;
        _mat.makeScale(0, 0, 0);
        this.dustMesh.setMatrixAt(i, _mat);
        continue;
      }
      d.y += d.vy * dt;
      const sc = 0.7 + (d.age / d.maxAge) * 1.6;
      _pos.set(d.x, d.y, d.z);
      _quat.identity();
      _scale.set(sc, sc, sc);
      _mat.compose(_pos, _quat, _scale);
      this.dustMesh.setMatrixAt(i, _mat);
    }
    if (dirty) this.dustMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.scene.remove(this.root);
    for (const bb of this.billboards) bb.tex.dispose();
    this.chopperRedMat?.dispose();
    this.chopperBlueMat?.dispose();
    this.ambRedMat?.dispose();
    this.ambBlueMat?.dispose();
    this.fireRedMat?.dispose();
    this.fireAmberMat?.dispose();
  }
}
