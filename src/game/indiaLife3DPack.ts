import * as THREE from 'three';

export interface IndiaLifeUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isIndoors: boolean;
  isNight: boolean;
  weather: string;
  playerX: number;
  playerY: number;
  playerZ: number;
  vehicleSpeed: number;
  inVehicle: boolean;
  isPunctured: boolean;
  getSurfaceHeight: (x: number, z: number) => number;
  onWaterSplash: (x: number, y: number, z: number, speedAbs: number) => void;
  onNakabandiFine: (fineAmount: number) => void;
  onNakabandiSmash: (x: number, y: number, z: number) => void;
  onPunctureRepair: (cost: number) => void;
  onChaiBreak: (cost: number) => void;
  onEnterLaunchpad: () => void;
}

interface NakabandiNode {
  x: number;
  z: number;
  barPivot: THREE.Group;
  redLightMat: THREE.MeshBasicMaterial;
  blueLightMat: THREE.MeshBasicMaterial;
  openAmt: number;
  cooldown: number;
}

interface WaterPoolNode {
  x: number;
  z: number;
  rx: number;
  rz: number;
  waterMesh: THREE.Mesh;
}

const _tmpPos = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _tmpMat = new THREE.Matrix4();

const HEADLINES = [
  'BHARAT VI BREAKING: ISRO Vikram-VI Launchpad Ready — Rocket se Chaand Par Jayein!   •   ',
  'DESI ALERT: Monsoon baarish mein low roads par paani bhara — dheere drive karein!   •   ',
  'CITY NEWS: Police Nakabandi active — ruko ya BharatUPI E-Challan clear karo!   •   ',
  'FOOD INDEX: Old Delhi Chaat & Mumbai Vada Pav sales record high par!   •   ',
  'HIGHWAY TIP: Tyre puncture hone par Roadside Mechanic jack repair ready hai!   •   ',
];

function makeBoxSignTexture(
  line1: string,
  line2: string,
  bg: string,
  fg: string,
  border: string,
  owned: THREE.Texture[],
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 40px system-ui, -apple-system, sans-serif';
    ctx.fillText(line1, c.width / 2, 58, c.width - 44);
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(line2, c.width / 2, 114, c.width - 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  owned.push(tex);
  return tex;
}

/**
 * 100% 3D India Open-World Life Pack:
 * - Monsoon Waterlogging basins + expanding 3D torus ripples
 * - Police Nakabandi checkpoints with blinking LEDs & liftable barriers
 * - Roadside Tyre-Puncture Dukaan with animated hydraulic floor jack
 * - Chai-Tapri wooden bench seating + kettle + volumetric 3D steam puffs
 * - Overhead 3D Breaking News LED Ticker gantries
 * - Physical 3D ISRO-Style Vikram-VI Space Launchpad landmark
 */
export class IndiaLife3DPack {
  private readonly group = new THREE.Group();
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTexs: THREE.Texture[] = [];

  private readonly waterPools: WaterPoolNode[] = [];
  private waterLevel = 0;
  private readonly rippleMesh: THREE.InstancedMesh;
  private readonly ripples: Array<{ active: boolean; x: number; y: number; z: number; age: number; maxAge: number }> = [];
  private rippleCursor = 0;

  private readonly nakabandis: NakabandiNode[] = [];
  private readonly puncturePos = { x: 14, z: -20 };
  private jackArmPivot: THREE.Group | null = null;
  private punctureAnim = 0;
  private punctureCooldown = 0;

  private readonly chaiPos = { x: -14, z: -14 };
  private readonly chaiSteamMesh: THREE.InstancedMesh;
  private chaiCooldown = 0;

  private readonly launchpadPos = { x: 66, z: -42 };
  private launchpadRing: THREE.Mesh | null = null;
  private launchpadCooldown = 0;

  private readonly tickerCanvas: HTMLCanvasElement;
  private readonly tickerCtx: CanvasRenderingContext2D | null;
  private readonly tickerTex: THREE.CanvasTexture;
  private tickerScroll = 0;
  private tickerAccum = 0;
  private splashAccum = 0;
  private lastDragFactor = 1.0;

  private readonly trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    this.ownedGeos.push(g);
    return g;
  };
  private readonly trackMat = <T extends THREE.Material>(m: T): T => {
    this.ownedMats.push(m);
    return m;
  };

  constructor(opts: {
    worldGroup: THREE.Group;
    getSurfaceHeight: (x: number, z: number) => number;
  }) {
    this.group.name = 'india_life_3d_pack';
    const { getSurfaceHeight } = opts;

    // 1. Monsoon Waterlogging Pools (rising 3D water slabs on main avenues)
    const waterMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        emissive: 0x0369a1,
        emissiveIntensity: 0.14,
        transparent: true,
        opacity: 0.56,
        roughness: 0.12,
        metalness: 0.42,
        depthWrite: false,
      }),
    );
    const curbMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }));
    const poolCoords: Array<[number, number, number, number]> = [
      [0, -18, 6.2, 4.6],
      [32, 0, 5.8, 5.2],
      [-28, 12, 6.0, 4.4],
      [8, 42, 6.6, 4.6],
    ];
    for (const [px, pz, rx, rz] of poolCoords) {
      const py = getSurfaceHeight(px, pz);
      const waterMesh = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(rx * 2, 0.14, rz * 2)), waterMat);
      waterMesh.position.set(px, py - 0.18, pz);
      const frame = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(rx * 2 + 0.45, 0.08, rz * 2 + 0.45)), curbMat);
      frame.position.set(px, py - 0.01, pz);
      this.group.add(waterMesh, frame);
      this.waterPools.push({ x: px, z: pz, rx, rz, waterMesh });
    }

    // 16 expanding 3D torus wake ripples (zero flat planes)
    const ripGeo = this.trackGeo(new THREE.TorusGeometry(0.45, 0.035, 6, 16));
    ripGeo.rotateX(Math.PI / 2);
    const ripMat = this.trackMat(
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, depthWrite: false }),
    );
    this.rippleMesh = new THREE.InstancedMesh(ripGeo, ripMat, 16);
    this.rippleMesh.frustumCulled = false;
    this.group.add(this.rippleMesh);
    for (let i = 0; i < 16; i++) {
      this.ripples.push({ active: false, x: 0, y: -50, z: 0, age: 0, maxAge: 0.9 });
    }

    // 2. Police Nakabandi & Checking Barricades (2 working 3D checkpoints)
    const stripeTex = makeBoxSignTexture(
      'POLICE NAKABANDI',
      'SLOW DOWN · CHECKING',
      '#0f172a',
      '#fef08a',
      '#ef4444',
      this.ownedTexs,
    );
    const barrierMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }));
    const orangeMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48 }));
    const blueMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 }));
    const poleMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 }));
    const signBoardMat = this.trackMat(new THREE.MeshBasicMaterial({ map: stripeTex }));

    const nakaCoords: Array<[number, number, number]> = [
      [20, -26, 0],
      [-36, 0, Math.PI / 2],
    ];
    for (const [nx, nz, rot] of nakaCoords) {
      const ny = getSurfaceHeight(nx, nz);
      const naka = new THREE.Group();
      naka.position.set(nx, ny, nz);
      naka.rotation.y = rot;

      // Side jersey barriers
      for (const sx of [-4.2, 4.2]) {
        const jersey = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.0, 0.95, 0.72)), barrierMat);
        jersey.position.set(sx, 0.48, 0);
        jersey.castShadow = true;
        naka.add(jersey);
      }

      // Traffic cones
      for (const [cx, cz] of [[-2.6, 2.0], [2.6, 2.0], [-2.6, -2.0], [2.6, -2.0]]) {
        const cone = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.24, 0.72, 8)), orangeMat);
        cone.position.set(cx, 0.36, cz);
        const coneBase = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.52, 0.08, 0.52)), poleMat);
        coneBase.position.set(cx, 0.04, cz);
        naka.add(cone, coneBase);
      }

      // Police booth
      const booth = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.7, 2.4, 1.7)), blueMat);
      booth.position.set(-5.6, 1.2, 0);
      booth.castShadow = true;
      const boothRoof = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.2, 0.25, 2.2)), barrierMat);
      boothRoof.position.set(-5.6, 2.52, 0);

      // Blinking LED beacons
      const redLightMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      const blueLightMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      const redBulb = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.38, 0.24, 0.38)), redLightMat);
      redBulb.position.set(-5.95, 2.76, 0);
      const blueBulb = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.38, 0.24, 0.38)), blueLightMat);
      blueBulb.position.set(-5.25, 2.76, 0);

      // Overhead 3D signboard
      const signBox = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(4.4, 1.1, 0.22)),
        [poleMat, poleMat, poleMat, poleMat, signBoardMat, signBoardMat],
      );
      signBox.position.set(0, 3.85, 0);
      for (const sx of [-3.4, 3.4]) {
        const leg = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 4.1, 7)), poleMat);
        leg.position.set(sx, 2.05, 0);
        naka.add(leg);
      }

      // Liftable striped boom barrier
      const barPivot = new THREE.Group();
      barPivot.position.set(-3.2, 1.08, 0);
      const barCore = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(6.3, 0.16, 0.14)), barrierMat);
      barCore.position.set(3.15, 0, 0);
      barPivot.add(barCore);
      for (let s = 0; s < 5; s++) {
        const stripe = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.56, 0.18, 0.16)), orangeMat);
        stripe.position.set(0.65 + s * 1.25, 0, 0);
        barPivot.add(stripe);
      }

      naka.add(booth, boothRoof, redBulb, blueBulb, signBox, barPivot);
      this.group.add(naka);
      this.nakabandis.push({ x: nx, z: nz, barPivot, redLightMat, blueLightMat, openAmt: 0, cooldown: 0 });
    }

    // 3. Roadside Tyre-Puncture Dukaan + Hydraulic Floor Jack
    const py = getSurfaceHeight(this.puncturePos.x, this.puncturePos.z);
    const tyreShop = new THREE.Group();
    tyreShop.position.set(this.puncturePos.x, py, this.puncturePos.z);
    const roofMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65, metalness: 0.3 }));
    const tyreMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.92 }));
    const redMetal = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.35 }));
    const shopSignTex = makeBoxSignTexture(
      'TYRE PUNCTURE',
      'JACK REPAIR · ₹120 UPI',
      '#134e4a',
      '#fef08a',
      '#14b8a6',
      this.ownedTexs,
    );
    const shopSignMat = this.trackMat(new THREE.MeshBasicMaterial({ map: shopSignTex }));
    const shedBack = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(4.8, 2.7, 0.28)), curbMat);
    shedBack.position.set(0, 1.35, -1.6);
    const shedRoof = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(5.6, 0.22, 3.6)), roofMat);
    shedRoof.position.set(0, 2.85, 0);
    shedRoof.rotation.x = 0.1;
    const shopBoard = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(4.4, 1.05, 0.2)),
      [poleMat, poleMat, poleMat, poleMat, shopSignMat, shopSignMat],
    );
    shopBoard.position.set(0, 3.55, 1.2);
    // Stacked 3D torus tyres
    const tyreGeo = this.trackGeo(new THREE.TorusGeometry(0.42, 0.18, 8, 16));
    tyreGeo.rotateX(Math.PI / 2);
    for (let t = 0; t < 4; t++) {
      const tyre = new THREE.Mesh(tyreGeo, tyreMat);
      tyre.position.set(-1.65, 0.22 + t * 0.33, -0.5);
      tyreShop.add(tyre);
    }
    // Hydraulic air compressor tank
    const tank = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 1.2, 10)), redMetal);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(1.4, 0.42, -0.7);
    // Animated red hydraulic floor jack
    const jackBase = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.9, 0.14, 0.46)), redMetal);
    jackBase.position.set(0.1, 0.08, 1.35);
    this.jackArmPivot = new THREE.Group();
    this.jackArmPivot.position.set(-0.2, 0.14, 1.35);
    const jackArm = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.95, 0.1, 0.18)), redMetal);
    jackArm.position.set(0.46, 0, 0);
    const jackPad = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10)), poleMat);
    jackPad.position.set(0.9, 0.08, 0);
    this.jackArmPivot.add(jackArm, jackPad);
    tyreShop.add(shedBack, shedRoof, shopBoard, tank, jackBase, this.jackArmPivot);
    this.group.add(tyreShop);

    // 4. Chai-Tapri Wooden Bench Seating + Kettle + Volumetric 3D Steam
    const cy = getSurfaceHeight(this.chaiPos.x, this.chaiPos.z);
    const chai = new THREE.Group();
    chai.position.set(this.chaiPos.x, cy, this.chaiPos.z);
    const woodMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.84 }));
    const steelMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.86, roughness: 0.22 }));
    const bulbMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    const chaiTex = makeBoxSignTexture(
      'SHARMA CHAI TAPRI',
      'CUTTING CHAI · ₹20 UPI',
      '#451a03',
      '#fde68a',
      '#f59e0b',
      this.ownedTexs,
    );
    const chaiSignMat = this.trackMat(new THREE.MeshBasicMaterial({ map: chaiTex }));
    const counter = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(3.4, 1.05, 1.2)), woodMat);
    counter.position.set(0, 0.52, -0.4);
    const kettle = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.42, 10)), steelMat);
    kettle.position.set(-0.7, 1.26, -0.35);
    const stallRoof = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(4.2, 0.18, 2.5)), orangeMat);
    stallRoof.position.set(0, 2.7, -0.2);
    const chaiBoard = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(3.4, 0.9, 0.18)),
      [poleMat, poleMat, poleMat, poleMat, chaiSignMat, chaiSignMat],
    );
    chaiBoard.position.set(0, 3.25, 0.55);
    const bulb = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.16, 8, 8)), bulbMat);
    bulb.position.set(0, 2.5, 0.4);
    // Wooden bench in front for sitting & sipping chai
    const seat = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.6, 0.12, 0.58)), woodMat);
    seat.position.set(0, 0.5, 1.6);
    const backRest = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.6, 0.55, 0.1)), woodMat);
    backRest.position.set(0, 0.88, 1.85);
    for (const lx of [-1.08, 1.08]) {
      const leg = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.12, 0.5, 0.5)), poleMat);
      leg.position.set(lx, 0.25, 1.6);
      chai.add(leg);
    }
    chai.add(counter, kettle, stallRoof, chaiBoard, bulb, seat, backRest);
    this.group.add(chai);

    const steamGeo = this.trackGeo(new THREE.IcosahedronGeometry(0.24, 0));
    const steamMat = this.trackMat(
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.34, depthWrite: false }),
    );
    this.chaiSteamMesh = new THREE.InstancedMesh(steamGeo, steamMat, 6);
    this.chaiSteamMesh.frustumCulled = false;
    this.group.add(this.chaiSteamMesh);

    // 5. Overhead 3D Breaking News LED Ticker Gantries (2 city avenues)
    this.tickerCanvas = document.createElement('canvas');
    this.tickerCanvas.width = 1024;
    this.tickerCanvas.height = 128;
    this.tickerCtx = this.tickerCanvas.getContext('2d');
    this.tickerTex = new THREE.CanvasTexture(this.tickerCanvas);
    this.tickerTex.colorSpace = THREE.SRGBColorSpace;
    this.ownedTexs.push(this.tickerTex);
    this.redrawTicker();

    const ledFaceMat = this.trackMat(new THREE.MeshBasicMaterial({ map: this.tickerTex }));
    const gantryCoords: Array<[number, number, number]> = [
      [0, 14, 0],
      [22, -46, Math.PI / 4],
    ];
    for (const [gx, gz, rot] of gantryCoords) {
      const gy = getSurfaceHeight(gx, gz);
      const gantry = new THREE.Group();
      gantry.position.set(gx, gy, gz);
      gantry.rotation.y = rot;
      for (const sx of [-6.8, 6.8]) {
        const tower = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.55, 7.6, 0.55)), poleMat);
        tower.position.set(sx, 3.8, 0);
        gantry.add(tower);
      }
      const ledBox = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(13.2, 1.55, 0.55)),
        [poleMat, poleMat, poleMat, poleMat, ledFaceMat, ledFaceMat],
      );
      ledBox.position.set(0, 7.1, 0);
      gantry.add(ledBox);
      this.group.add(gantry);
    }

    // 6. Physical 3D ISRO-Style Bharat Space Launchpad (Vikram-VI Rocket)
    const ly = getSurfaceHeight(this.launchpadPos.x, this.launchpadPos.z);
    const pad = new THREE.Group();
    pad.position.set(this.launchpadPos.x, ly, this.launchpadPos.z);
    const concreteMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
    const whiteMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.32 }));
    const saffronMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 }));
    const greenMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.42 }));
    const launchBase = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(8.5, 9.6, 0.9, 16)), concreteMat);
    launchBase.position.y = 0.45;
    launchBase.receiveShadow = true;
    const rocketBody = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.45, 1.65, 14.5, 14)), whiteMat);
    rocketBody.position.y = 8.4;
    rocketBody.castShadow = true;
    const bandSaffron = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.52, 1.54, 1.2, 14)), saffronMat);
    bandSaffron.position.y = 11.4;
    const bandGreen = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.58, 1.6, 1.2, 14)), greenMat);
    bandGreen.position.y = 9.0;
    const nose = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(1.45, 4.6, 14)), whiteMat);
    nose.position.y = 17.9;
    // 4 strap-on boosters
    const boosterGeo = this.trackGeo(new THREE.CylinderGeometry(0.55, 0.62, 7.6, 10));
    const bNoseGeo = this.trackGeo(new THREE.ConeGeometry(0.55, 1.7, 10));
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const bx = Math.cos(ang) * 1.95;
      const bz = Math.sin(ang) * 1.95;
      const b = new THREE.Mesh(boosterGeo, whiteMat);
      b.position.set(bx, 4.9, bz);
      const bn = new THREE.Mesh(bNoseGeo, saffronMat);
      bn.position.set(bx, 9.55, bz);
      pad.add(b, bn);
    }
    // Red steel service gantry tower
    const tower = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.8, 18.5, 1.8)), redMetal);
    tower.position.set(-4.2, 9.4, -0.5);
    const arm = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(3.4, 0.35, 0.5)), redMetal);
    arm.position.set(-2.3, 12.6, -0.5);
    // Glowing blue launch entry ring
    const ringMat = this.trackMat(
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 }),
    );
    this.launchpadRing = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(6.8, 0.22, 8, 28)), ringMat);
    this.launchpadRing.rotation.x = Math.PI / 2;
    this.launchpadRing.position.y = 1.05;
    const isroTex = makeBoxSignTexture(
      'VIKRAM-VI SPACEPAD',
      'LAUNCH TO MOON & SOLAR SYSTEM',
      '#0f172a',
      '#38bdf8',
      '#f97316',
      this.ownedTexs,
    );
    const isroBoard = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(6.6, 1.5, 0.32)),
      [poleMat, poleMat, poleMat, poleMat, new THREE.MeshBasicMaterial({ map: isroTex }), new THREE.MeshBasicMaterial({ map: isroTex })],
    );
    isroBoard.position.set(0, 4.2, 7.6);
    this.ownedMats.push(...(isroBoard.material as THREE.Material[]).slice(4));

    pad.add(launchBase, rocketBody, bandSaffron, bandGreen, nose, tower, arm, this.launchpadRing, isroBoard);
    this.group.add(pad);

    opts.worldGroup.add(this.group);
  }

  private redrawTicker(): void {
    const ctx = this.tickerCtx;
    if (!ctx) return;
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, this.tickerCanvas.width, this.tickerCanvas.height);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, this.tickerCanvas.width - 8, this.tickerCanvas.height - 8);
    // Live red badge box
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(14, 18, 178, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LIVE TV', 103, 64);

    ctx.save();
    ctx.beginPath();
    ctx.rect(206, 10, 804, 108);
    ctx.clip();
    const full = HEADLINES.join('');
    ctx.fillStyle = '#fde047';
    ctx.font = '800 44px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    const x = 212 - this.tickerScroll;
    ctx.fillText(full + full, x, 64);
    ctx.restore();
    this.tickerTex.needsUpdate = true;
  }

  public getWaterDragFactor(): number {
    return this.lastDragFactor;
  }

  public getLaunchpadCoords(): { x: number; z: number } {
    return this.launchpadPos;
  }

  private spawnRipple(x: number, y: number, z: number): void {
    const r = this.ripples[this.rippleCursor % this.ripples.length];
    this.rippleCursor++;
    r.active = true;
    r.x = x;
    r.y = y;
    r.z = z;
    r.age = 0;
  }

  public update(inp: IndiaLifeUpdateInput): void {
    const visible = inp.isMainOutdoor && !inp.isIndoors;
    this.group.visible = visible;
    if (!visible) {
      this.lastDragFactor = 1.0;
      return;
    }

    const { dt, elapsed, weather, playerX, playerZ, vehicleSpeed, inVehicle, getSurfaceHeight } = inp;

    // 1. Monsoon Waterlogging rise/drain + vehicle splash/drag
    const isWet = weather === 'rain' || weather === 'storm';
    const targetLevel = weather === 'storm' ? 0.16 : weather === 'rain' ? 0.11 : 0.0;
    this.waterLevel = THREE.MathUtils.damp(this.waterLevel, targetLevel, isWet ? 0.55 : 0.25, dt);
    let inDeepPool = false;
    for (let i = 0; i < this.waterPools.length; i++) {
      const p = this.waterPools[i];
      const baseH = getSurfaceHeight(p.x, p.z);
      p.waterMesh.position.y = baseH - 0.16 + this.waterLevel;
      p.waterMesh.visible = this.waterLevel > 0.015;
      if (this.waterLevel > 0.05) {
        if (Math.abs(playerX - p.x) < p.rx && Math.abs(playerZ - p.z) < p.rz) {
          inDeepPool = true;
        }
      }
    }
    this.lastDragFactor = inDeepPool && inVehicle ? 0.84 : 1.0;
    this.splashAccum += dt;
    if (inDeepPool && Math.abs(vehicleSpeed) > 3.5 && this.splashAccum > 0.14) {
      this.splashAccum = 0;
      const py = getSurfaceHeight(playerX, playerZ) + 0.12;
      this.spawnRipple(playerX, py, playerZ);
      inp.onWaterSplash(playerX, py, playerZ, Math.abs(vehicleSpeed));
    }

    // Update 3D torus wake ripples
    for (let i = 0; i < this.ripples.length; i++) {
      const r = this.ripples[i];
      if (!r.active) {
        _tmpPos.set(0, -100, 0);
        _tmpScale.set(0.001, 0.001, 0.001);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        this.rippleMesh.setMatrixAt(i, _tmpMat);
        continue;
      }
      r.age += dt;
      if (r.age >= r.maxAge) {
        r.active = false;
        continue;
      }
      const t = r.age / r.maxAge;
      const sc = 0.65 + t * 3.1;
      _tmpPos.set(r.x, r.y + 0.02, r.z);
      _tmpEuler.set(0, 0, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      _tmpScale.set(sc, 1 - t * 0.6, sc);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      this.rippleMesh.setMatrixAt(i, _tmpMat);
    }
    this.rippleMesh.instanceMatrix.needsUpdate = true;

    // 2. Police Nakabandi blinking LEDs, fine check & smash chase
    const blink = Math.floor(elapsed * 6.5) % 2 === 0;
    for (let i = 0; i < this.nakabandis.length; i++) {
      const n = this.nakabandis[i];
      n.redLightMat.color.setHex(blink ? 0xef4444 : 0x450a0a);
      n.blueLightMat.color.setHex(blink ? 0x172554 : 0x3b82f6);
      n.cooldown = Math.max(0, n.cooldown - dt);
      const dist = Math.hypot(playerX - n.x, playerZ - n.z);
      if (dist < 6.4 && n.cooldown <= 0 && inVehicle) {
        n.cooldown = 16;
        if (Math.abs(vehicleSpeed) > 19) {
          n.openAmt = 1;
          inp.onNakabandiSmash(n.x, getSurfaceHeight(n.x, n.z) + 1.1, n.z);
        } else {
          n.openAmt = 1;
          inp.onNakabandiFine(150);
        }
      }
      const targetOpen = dist < 11 ? 1 : 0;
      n.openAmt = THREE.MathUtils.damp(n.openAmt, targetOpen, 4.5, dt);
      n.barPivot.rotation.z = n.openAmt * (Math.PI * 0.44);
    }

    // 3. Roadside Tyre-Puncture Dukaan jack repair
    this.punctureCooldown = Math.max(0, this.punctureCooldown - dt);
    if (this.punctureAnim > 0) {
      this.punctureAnim = Math.max(0, this.punctureAnim - dt);
    }
    const pDist = Math.hypot(playerX - this.puncturePos.x, playerZ - this.puncturePos.z);
    if (pDist < 5.2 && this.punctureCooldown <= 0 && (inVehicle || inp.isPunctured)) {
      this.punctureCooldown = 14;
      this.punctureAnim = 2.4;
      inp.onPunctureRepair(120);
    }
    if (this.jackArmPivot) {
      const lift = this.punctureAnim > 0 ? Math.sin(Math.min(1, this.punctureAnim / 2.4) * Math.PI) * 0.42 : 0.04;
      this.jackArmPivot.rotation.z = lift;
    }

    // 4. Chai-Tapri wooden bench break + steam
    this.chaiCooldown = Math.max(0, this.chaiCooldown - dt);
    const cDist = Math.hypot(playerX - this.chaiPos.x, playerZ - this.chaiPos.z);
    if (cDist < 3.6 && this.chaiCooldown <= 0 && !inVehicle) {
      this.chaiCooldown = 15;
      inp.onChaiBreak(20);
    }
    const chaiY = getSurfaceHeight(this.chaiPos.x, this.chaiPos.z);
    for (let i = 0; i < 6; i++) {
      const t = (elapsed * 0.55 + i * 0.166) % 1;
      const sx = this.chaiPos.x - 0.7 + Math.sin(elapsed * 2.2 + i) * 0.16;
      const sy = chaiY + 1.52 + t * 1.45;
      const sz = this.chaiPos.z - 0.35 + Math.cos(elapsed * 1.8 + i) * 0.14;
      const sc = 0.45 + t * 0.9;
      _tmpPos.set(sx, sy, sz);
      _tmpEuler.set(0, elapsed * 0.4 + i, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      _tmpScale.set(sc, sc, sc);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      this.chaiSteamMesh.setMatrixAt(i, _tmpMat);
    }
    this.chaiSteamMesh.instanceMatrix.needsUpdate = true;

    // 5. Scrolling 3D LED Breaking News Ticker
    this.tickerAccum += dt;
    if (this.tickerAccum >= 0.09) {
      this.tickerAccum = 0;
      this.tickerScroll = (this.tickerScroll + 9) % 3600;
      this.redrawTicker();
    }

    // 6. Launchpad ring animation + enter trigger
    this.launchpadCooldown = Math.max(0, this.launchpadCooldown - dt);
    if (this.launchpadRing) {
      this.launchpadRing.rotation.z = elapsed * 0.65;
    }
    const lDist = Math.hypot(playerX - this.launchpadPos.x, playerZ - this.launchpadPos.z);
    if (lDist < 6.4 && this.launchpadCooldown <= 0 && !inVehicle) {
      this.launchpadCooldown = 8;
      inp.onEnterLaunchpad();
    }
  }

  public dispose(): void {
    this.group.parent?.remove(this.group);
    for (const g of this.ownedGeos) g.dispose();
    for (const m of this.ownedMats) m.dispose();
    for (const t of this.ownedTexs) t.dispose();
  }
}
