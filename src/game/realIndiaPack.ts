import * as THREE from 'three';
import type { WeatherType } from './types';
import type { WorldVehicle } from './world';

export const INDIA_SPOTS = {
  chaiTapri: { x: -24, z: 8, name: 'Nukkad Chai Tapri & Sabzi Mandi' },
  petrolPump: { x: 24, z: -8, name: 'Bharat Fuel & Wash Station' },
  nakabandi: { x: -22, z: -18, name: 'Traffic Police Nakabandi' },
  tollPlaza: { x: 0, z: -60, name: 'NHAI FASTag Toll Plaza' },
  riverGhat: { x: -64, z: 4, name: 'Ganga Ghat & Evening Aarti' },
  railPhatak: { x: 0, z: -84, name: 'Railway Phatak Express Crossing' },
  baraat: { x: 14, z: 22, name: 'Desi Shaadi Baraat DJ' },
} as const;

export type IndiaSpotKey = keyof typeof INDIA_SPOTS;

interface NpcVehicleAgent {
  id: string;
  label: string;
  kind: 'auto' | 'taxi' | 'truck' | 'sedan';
  group: THREE.Group;
  wheels: THREE.Object3D[];
  driverHead: THREE.Object3D;
  driverArmL: THREE.Object3D;
  driverArmR: THREE.Object3D;
  waypoints: Array<[number, number]>;
  wpIdx: number;
  x: number;
  z: number;
  heading: number;
  speed: number;
  maxSpeed: number;
  honkCooldown: number;
  respawnTimer?: number;
}

interface FloatingDiya {
  group: THREE.Group;
  baseX: number;
  baseZ: number;
  phase: number;
}

interface SteamPuff {
  x: number;
  y: number;
  z: number;
  vy: number;
  life: number;
}

interface PigeonActor {
  group: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
  homeX: number;
  homeZ: number;
  yOffset: number;
  flightTimer: number;
  orbitAngle: number;
  phase: number;
}

interface BaraatDancer {
  group: THREE.Group;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  phase: number;
  localX: number;
  localZ: number;
}

interface CowActor {
  group: THREE.Group;
  head: THREE.Object3D;
  baseX: number;
  baseZ: number;
  phase: number;
}

export interface RealIndiaUiState {
  chauffeurActive: boolean;
  chauffeurMode: 'cruise' | 'waypoint';
  ridingNpcTaxiLabel: string | null;
  baraatActive: boolean;
  trainApproaching: boolean;
  tollOpen: boolean;
  totalChallanPaid: number;
  chaiCount: number;
  nearbyHint: string | null;
  npcDriverCount: number;
}

export interface RealIndiaCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onHealPlayer: (hp: number, stamina: number) => void;
  onSpeakHindi: (text: string) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onRefuelActive?: (amount: number) => void;
}

export class RealIndiaAndNpcPack {
  private readonly root = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly callbacks: RealIndiaCallbacks;

  private elapsed = 0;
  private disposed = false;

  // NPC autonomous vehicles with visible 3D seated drivers
  private readonly npcVehicles: NpcVehicleAgent[] = [];
  private ridingNpcIdx: number | null = null;

  // Personal AI Chauffeur for player's own vehicle
  private chauffeurActive = false;
  private chauffeurMode: 'cruise' | 'waypoint' = 'cruise';
  private chauffeurCruiseAngle = 0;
  private chauffeurSeatFigure: THREE.Group | null = null;
  private chauffeurAttachedVeh: THREE.Group | null = null;

  // Realistic Indian Landmarks & Animated Props
  private tollBarL!: THREE.Group;
  private tollBarR!: THREE.Group;
  private tollLightMat!: THREE.MeshBasicMaterial;
  private tollOpenAmount = 0;
  private tollOpen = false;
  private tollChargeCooldown = 0;

  private phatakGateL!: THREE.Group;
  private phatakGateR!: THREE.Group;
  private phatakLampMat!: THREE.MeshBasicMaterial;
  private trainGroup!: THREE.Group;
  private trainX = -150;
  private trainTimer = 6;
  private trainActive = false;

  private policeLightRed!: THREE.MeshBasicMaterial;
  private policeLightBlue!: THREE.MeshBasicMaterial;
  private policeArm!: THREE.Object3D;
  private nakabandiCooldown = 0;
  private totalChallanPaid = 0;

  private steamDrops: SteamPuff[] = [];
  private steamPosAttr!: THREE.BufferAttribute;
  private chaiCount = 0;
  private chaiCooldown = 0;
  private fuelCooldown = 0;

  private readonly diyas: FloatingDiya[] = [];
  private readonly cows: CowActor[] = [];
  private dogGroup!: THREE.Group;
  private dogTail!: THREE.Object3D;
  private readonly pigeons: PigeonActor[] = [];
  private baraatGroup!: THREE.Group;
  private readonly baraatDancers: BaraatDancer[] = [];
  private baraatActive = true;
  private baraatZ = 22;

  private readonly puddles: THREE.Mesh[] = [];
  private puddleMat!: THREE.MeshStandardMaterial;

  private readonly speedBreakers: Array<{ x: number; z: number; halfW: number; halfL: number }> = [
    { x: 0, z: -12, halfW: 5.5, halfL: 0.9 },
    { x: 24, z: 16, halfW: 5.2, halfL: 0.9 },
  ];
  private breakerCooldown = 0;
  private nearbyHint: string | null = null;

  // Reusable math
  private readonly _worldPos = new THREE.Vector3();
  private readonly _lookPos = new THREE.Vector3();
  private readonly ownedTextures: THREE.Texture[] = [];

  constructor(
    worldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: RealIndiaCallbacks,
  ) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.callbacks = callbacks;
    this.root.name = 'real_india_and_npc_pack';
    this.worldGroup.add(this.root);

    this.buildTollPlazaAndBreakers();
    this.buildNakabandiCheckpost();
    this.buildChaiTapriAndSabziMandi();
    this.buildPetrolStation();
    this.buildRiverGhatAndDiyas();
    this.buildRailwayPhatakAndTrain();
    this.buildBaraatProcession();
    this.buildStreetAnimalsAndPigeons();
    this.buildMonsoonPuddles();
    this.buildAutonomousNpcDrivers();
  }

  private createSignTexture(title: string, sub: string, bg: string, border: string): THREE.CanvasTexture {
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

  private createSeatedDriverFigure(shirtColor: number): {
    group: THREE.Group;
    head: THREE.Object3D;
    armL: THREE.Object3D;
    armR: THREE.Object3D;
  } {
    const g = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.72 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68b59, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), shirtMat);
    torso.position.y = 0.28;
    g.add(torso);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.68, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), skinMat);
    headGroup.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.1, 10), hairMat);
    cap.position.y = 0.12;
    headGroup.add(cap);
    g.add(headGroup);

    const armL = new THREE.Group();
    armL.position.set(-0.26, 0.46, 0.08);
    const mL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.42), shirtMat);
    mL.position.z = 0.2;
    armL.add(mL);
    g.add(armL);

    const armR = new THREE.Group();
    armR.position.set(0.26, 0.46, 0.08);
    const mR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.42), shirtMat);
    mR.position.z = 0.2;
    armR.add(mR);
    g.add(armR);

    return { group: g, head: headGroup, armL, armR };
  }

  private buildTollPlazaAndBreakers(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.tollPlaza.x, INDIA_SPOTS.tollPlaza.z);
    const g = new THREE.Group();
    g.position.set(INDIA_SPOTS.tollPlaza.x, gy, INDIA_SPOTS.tollPlaza.z);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.3 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });

    // Overhead NHAI FASTag Gantry
    for (const sx of [-7.5, 7.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.7, 6.2, 0.7), steelMat);
      col.position.set(sx, 3.1, 0);
      g.add(col);
    }
    const booth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.2, 3.2), whiteMat);
    booth.position.set(-7.5, 1.6, 0);
    g.add(booth);

    const tex = this.createSignTexture('NHAI FASTAG TOLL PLAZA', 'AUTO GATE OPENS FOR VEHICLES', '#0f172a', '#22d3ee');
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(15.6, 1.7, 0.45),
      [steelMat, steelMat, steelMat, steelMat, new THREE.MeshBasicMaterial({ map: tex }), new THREE.MeshBasicMaterial({ map: tex })],
    );
    banner.position.set(0, 6.0, 0);
    g.add(banner);

    this.tollLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const sig = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), this.tollLightMat);
    sig.position.set(0, 4.9, 0.4);
    g.add(sig);

    // Twin Boom Barriers
    const makeBar = (x: number, dir: number): THREE.Group => {
      const p = new THREE.Group();
      p.position.set(x, 1.15, 0.4);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 0.14), yellowMat);
      arm.position.x = dir * 2.9;
      p.add(arm);
      return p;
    };
    this.tollBarL = makeBar(-5.8, 1);
    this.tollBarR = makeBar(5.8, -1);
    g.add(this.tollBarL, this.tollBarR);
    this.root.add(g);

    // Yellow-Black Striped Speed Breakers
    for (const sb of this.speedBreakers) {
      const sby = this.getSurfaceHeight(sb.x, sb.z);
      const bGroup = new THREE.Group();
      bGroup.position.set(sb.x, sby, sb.z);
      for (let i = -4; i <= 4; i++) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.18, 1.25),
          Math.abs(i) % 2 === 0 ? yellowMat : blackMat,
        );
        stripe.position.set(i * 1.12, 0.08, 0);
        bGroup.add(stripe);
      }
      this.root.add(bGroup);
    }
  }

  private buildNakabandiCheckpost(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.nakabandi.x, INDIA_SPOTS.nakabandi.z);
    const g = new THREE.Group();
    g.position.set(INDIA_SPOTS.nakabandi.x, gy, INDIA_SPOTS.nakabandi.z);

    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const khakiMat = new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.75 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68b59, roughness: 0.7 });

    // Barricades
    for (const bx of [-3.2, 3.2]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.25), orangeMat);
      frame.position.set(bx, 0.55, 0);
      g.add(frame);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.24, 0.27), whiteMat);
      stripe.position.set(bx, 0.65, 0);
      g.add(stripe);
    }

    // Police Tent & Strobe Beacon
    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.2), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }));
    booth.position.set(-5.8, 1.2, -1.2);
    g.add(booth);

    this.policeLightRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.policeLightBlue = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.32), this.policeLightRed);
    beaconR.position.set(-6.1, 2.55, -1.2);
    const beaconB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.32), this.policeLightBlue);
    beaconB.position.set(-5.5, 2.55, -1.2);
    g.add(beaconR, beaconB);

    // 3D Traffic Constable NPC
    const cop = new THREE.Group();
    cop.position.set(-3.8, 0, 1.2);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.32), khakiMat);
    body.position.y = 0.72;
    cop.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), skinMat);
    head.position.y = 1.62;
    cop.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0x1e3a8a }));
    cap.position.y = 1.8;
    cop.add(cap);
    this.policeArm = new THREE.Group();
    this.policeArm.position.set(0.35, 1.35, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), khakiMat);
    arm.position.y = 0.22;
    this.policeArm.add(arm);
    cop.add(this.policeArm);
    g.add(cop);

    this.root.add(g);
  }

  private buildChaiTapriAndSabziMandi(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.chaiTapri.x, INDIA_SPOTS.chaiTapri.z);
    const g = new THREE.Group();
    g.position.set(INDIA_SPOTS.chaiTapri.x, gy, INDIA_SPOTS.chaiTapri.z);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const tarpMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });

    // Chai Tapri Cart + Kettle + Benches
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 1.3), woodMat);
    counter.position.set(0, 0.52, 0);
    g.add(counter);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.2), tarpMat);
    canopy.position.set(0, 2.65, 0);
    g.add(canopy);
    for (const sx of [-1.6, 1.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), woodMat);
      pole.position.set(sx, 1.3, 0.6);
      g.add(pole);
    }

    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.34, 10), steelMat);
    kettle.position.set(-0.6, 1.22, 0.1);
    g.add(kettle);
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 10), brassMat);
    jar.position.set(0.3, 1.22, 0.1);
    g.add(jar);

    // Rising Steam Particles above Kettle
    const sCount = 16;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      this.steamDrops.push({
        x: -0.6 + (Math.random() - 0.5) * 0.18,
        y: 1.45 + Math.random() * 1.1,
        z: 0.1 + (Math.random() - 0.5) * 0.18,
        vy: 0.55 + Math.random() * 0.35,
        life: Math.random(),
      });
      sPos[i * 3] = this.steamDrops[i].x;
      sPos[i * 3 + 1] = this.steamDrops[i].y;
      sPos[i * 3 + 2] = this.steamDrops[i].z;
    }
    const steamGeo = new THREE.BufferGeometry();
    this.steamPosAttr = new THREE.BufferAttribute(sPos, 3);
    steamGeo.setAttribute('position', this.steamPosAttr);
    g.add(
      new THREE.Points(
        steamGeo,
        new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.32, transparent: true, opacity: 0.55, depthWrite: false }),
      ),
    );

    // Sabzi Mandi Crates next door
    const crateColors = [0xef4444, 0x22c55e, 0xf97316, 0xeab308];
    for (let i = 0; i < 4; i++) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.55, 0.9),
        new THREE.MeshStandardMaterial({ color: crateColors[i], roughness: 0.75 }),
      );
      crate.position.set(3.2 + i * 1.35, 0.28, 0.2);
      g.add(crate);
    }

    const signTex = this.createSignTexture('NUKKAD CHAI & SABZI MANDI', 'GARAM CUTTING CHAI • ₹20', '#451a03', '#fbbf24');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.9, 0.14),
      [woodMat, woodMat, woodMat, woodMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
    );
    sign.position.set(0, 3.25, 0.6);
    g.add(sign);

    this.root.add(g);
  }

  private buildPetrolStation(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.petrolPump.x, INDIA_SPOTS.petrolPump.z);
    const g = new THREE.Group();
    g.position.set(INDIA_SPOTS.petrolPump.x, gy, INDIA_SPOTS.petrolPump.z);

    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.25 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 });
    const pumpMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 });

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(12, 0.16, 9),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }),
    );
    pad.position.y = 0.08;
    g.add(pad);

    for (const sx of [-4.2, 4.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.8, 10), pumpMat);
      col.position.set(sx, 2.4, 0);
      g.add(col);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.65, 8.6), canopyMat);
    roof.position.y = 5.0;
    g.add(roof);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.28, 8.8), trimMat);
    fascia.position.y = 4.68;
    g.add(fascia);

    // Fuel Dispensers
    for (const dx of [-1.8, 1.8]) {
      const disp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.75, 0.65), trimMat);
      disp.position.set(dx, 0.95, 0);
      g.add(disp);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.68), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      screen.position.set(dx, 1.35, 0);
      g.add(screen);
    }

    const tex = this.createSignTexture('BHARAT PETROL PUMP', 'DRIVE IN FOR AUTO REFUEL', '#082f49', '#fb923c');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 1.25, 0.25),
      [canopyMat, canopyMat, canopyMat, canopyMat, new THREE.MeshBasicMaterial({ map: tex }), new THREE.MeshBasicMaterial({ map: tex })],
    );
    sign.position.set(0, 5.75, 4.2);
    g.add(sign);

    this.root.add(g);
  }

  private buildRiverGhatAndDiyas(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.riverGhat.x, INDIA_SPOTS.riverGhat.z);
    const g = new THREE.Group();
    g.position.set(INDIA_SPOTS.riverGhat.x, gy, INDIA_SPOTS.riverGhat.z);

    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd6b07c, roughness: 0.85 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.16, metalness: 0.32, transparent: true, opacity: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.2 });

    // Stepped Stone Ghat Stairs
    for (let step = 0; step < 5; step++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(12, 0.38, 1.6), sandstoneMat);
      s.position.set(0, 0.2 + (4 - step) * 0.28, -4 + step * 1.4);
      g.add(s);
    }

    // Ghat Water Basin
    const pool = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 12), waterMat);
    pool.position.set(0, 0.08, 7.5);
    g.add(pool);

    // Temple Archway Pillars + Bell
    for (const sx of [-3.2, 3.2]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 10), sandstoneMat);
      p.position.set(sx, 2.5, -4.4);
      g.add(p);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.55, 0.7), sandstoneMat);
    lintel.position.set(0, 4.85, -4.4);
    g.add(lintel);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.52, 10), goldMat);
    bell.position.set(0, 4.25, -4.4);
    g.add(bell);

    // Glowing Floating Diyas on the Water
    const clayMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < 12; i++) {
      const d = new THREE.Group();
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.14, 8), clayMat);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 6), flameMat);
      flame.position.y = 0.2;
      d.add(bowl, flame);
      const bx = -5.5 + (i % 6) * 2.1;
      const bz = 4.2 + Math.floor(i / 6) * 4.5;
      d.position.set(bx, 0.22, bz);
      g.add(d);
      this.diyas.push({ group: d, baseX: bx, baseZ: bz, phase: i * 0.9 });
    }

    const ghatLight = new THREE.PointLight(0xfbbf24, 2.2, 26, 1.3);
    ghatLight.position.set(0, 4.0, 2.0);
    g.add(ghatLight);

    this.root.add(g);
  }

  private buildRailwayPhatakAndTrain(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.railPhatak.x, INDIA_SPOTS.railPhatak.z);
    const g = new THREE.Group();
    g.position.set(INDIA_SPOTS.railPhatak.x, gy, INDIA_SPOTS.railPhatak.z);

    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.25 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

    // Railway Track Bed across X-axis
    for (const rz of [-1.05, 1.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(280, 0.16, 0.16), railMat);
      rail.position.set(0, 0.12, rz);
      g.add(rail);
    }
    for (let x = -110; x <= 110; x += 2.2) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 2.8), woodMat);
      tie.position.set(x, 0.05, 0);
      g.add(tie);
    }

    // Crossing Gate Arms
    const makeGate = (zPos: number, dir: number): THREE.Group => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 8), railMat);
      post.position.set(-5.8 * dir, 1.1, zPos);
      g.add(post);
      const pivot = new THREE.Group();
      pivot.position.set(-5.8 * dir, 1.35, zPos);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 0.14), redMat);
      arm.position.x = 5.7 * dir;
      pivot.add(arm);
      for (let k = 1; k <= 5; k++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.16), whiteMat);
        st.position.x = k * 1.9 * dir;
        pivot.add(st);
      }
      g.add(pivot);
      return pivot;
    };
    this.phatakGateL = makeGate(3.2, 1);
    this.phatakGateR = makeGate(-3.2, -1);

    this.phatakLampMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), this.phatakLampMat);
    lamp.position.set(-5.8, 2.45, 3.2);
    g.add(lamp);

    // Indian Express Multi-Coach Locomotive
    this.trainGroup = new THREE.Group();
    const locoMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.35 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 });

    const engineBody = new THREE.Mesh(new THREE.BoxGeometry(14, 3.6, 3.0), locoMat);
    engineBody.position.set(0, 2.15, 0);
    this.trainGroup.add(engineBody);
    const engineStripe = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.65, 3.06), orangeMat);
    engineStripe.position.set(0, 1.85, 0);
    this.trainGroup.add(engineStripe);
    const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    headlight.position.set(7.1, 2.2, 0);
    this.trainGroup.add(headlight);

    for (let c = 1; c <= 3; c++) {
      const coach = new THREE.Mesh(new THREE.BoxGeometry(15, 3.5, 2.95), locoMat);
      coach.position.set(-c * 16.5, 2.1, 0);
      this.trainGroup.add(coach);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(15.1, 0.45, 3.0), whiteMat);
      stripe.position.set(-c * 16.5, 2.4, 0);
      this.trainGroup.add(stripe);
    }

    this.trainGroup.position.set(this.trainX, 0, 0);
    g.add(this.trainGroup);
    this.root.add(g);
  }

  private buildBaraatProcession(): void {
    const gy = this.getSurfaceHeight(INDIA_SPOTS.baraat.x, INDIA_SPOTS.baraat.z);
    this.baraatGroup = new THREE.Group();
    this.baraatGroup.position.set(INDIA_SPOTS.baraat.x, gy, INDIA_SPOTS.baraat.z);

    const truckMat = new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.35, metalness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });
    const speakerMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });

    // DJ Rath Truck
    const rath = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 5.2), truckMat);
    rath.position.set(0, 1.5, 0);
    this.baraatGroup.add(rath);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 5.4), goldMat);
    roofTrim.position.set(0, 2.8, 0);
    this.baraatGroup.add(roofTrim);

    for (const sx of [-1.1, 1.1]) {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12), speakerMat);
      spk.rotation.x = Math.PI / 2;
      spk.position.set(sx, 2.1, -2.65);
      this.baraatGroup.add(spk);
    }

    const djLight = new THREE.PointLight(0xf472b6, 2.6, 24, 1.2);
    djLight.position.set(0, 4.2, -2);
    this.baraatGroup.add(djLight);

    // 6 Dancing Baraati NPCs behind the DJ Truck
    const kurtaColors = [0xf97316, 0xfacc15, 0x22d3ee, 0x10b981, 0xe879f9, 0xef4444];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd49a6a, roughness: 0.72 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

    for (let i = 0; i < 6; i++) {
      const dGroup = new THREE.Group();
      const lx = (i % 3 - 1) * 1.45;
      const lz = -4.2 - Math.floor(i / 3) * 1.65;
      dGroup.position.set(lx, 0, lz);

      const kMat = new THREE.MeshStandardMaterial({ color: kurtaColors[i], roughness: 0.65 });
      const legs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.72, 0.25), pantMat);
      legs.position.y = 0.36;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.28), kMat);
      torso.position.y = 1.05;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), skinMat);
      head.position.y = 1.6;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), kMat);
      armL.position.set(-0.34, 1.45, 0);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), kMat);
      armR.position.set(0.34, 1.45, 0);
      dGroup.add(legs, torso, head, armL, armR);
      this.baraatGroup.add(dGroup);

      this.baraatDancers.push({
        group: dGroup,
        armL,
        armR,
        phase: i * 1.1,
        localX: lx,
        localZ: lz,
      });
    }

    this.root.add(this.baraatGroup);
  }

  private buildStreetAnimalsAndPigeons(): void {
    // 1. Friendly Roadside Cows
    const cowSpots: Array<[number, number]> = [
      [-16, 14],
      [18, 12],
    ];
    const cowWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const cowBrown = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    for (let i = 0; i < cowSpots.length; i++) {
      const [cx, cz] = cowSpots[i];
      const gy = this.getSurfaceHeight(cx, cz);
      const cg = new THREE.Group();
      cg.position.set(cx, gy, cz);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 1.75), i === 0 ? cowWhite : cowBrown);
      body.position.y = 0.92;
      cg.add(body);
      for (const lx of [-0.32, 0.32]) {
        for (const lz of [-0.62, 0.62]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.16), cowWhite);
          leg.position.set(lx, 0.31, lz);
          cg.add(leg);
        }
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.56), cowWhite);
      head.position.set(0, 1.05, 1.05);
      cg.add(head);
      this.root.add(cg);
      this.cows.push({ group: cg, head, baseX: cx, baseZ: cz, phase: i * 1.8 });
    }

    // 2. Street Dog near Chai Tapri
    const dy = this.getSurfaceHeight(-21, 10);
    this.dogGroup = new THREE.Group();
    this.dogGroup.position.set(-21, dy, 10);
    const dogMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.85), dogMat);
    dBody.position.y = 0.44;
    const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.32), dogMat);
    dHead.position.set(0, 0.64, 0.48);
    this.dogTail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), dogMat);
    this.dogTail.position.set(0, 0.64, -0.45);
    this.dogGroup.add(dBody, dHead, this.dogTail);
    this.root.add(this.dogGroup);

    // 3. Flock of Kabootar (Pigeons) on central road (fly up when disturbed!)
    const birdMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
    for (let i = 0; i < 10; i++) {
      const hx = -3 + (i % 5) * 1.35;
      const hz = 16 + Math.floor(i / 5) * 1.4;
      const by = this.getSurfaceHeight(hx, hz);
      const pg = new THREE.Group();
      pg.position.set(hx, by + 0.14, hz);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.28), birdMat);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.18), birdMat);
      wingL.position.set(-0.18, 0.05, 0);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.18), birdMat);
      wingR.position.set(0.18, 0.05, 0);
      pg.add(b, wingL, wingR);
      this.root.add(pg);
      this.pigeons.push({
        group: pg,
        wingL,
        wingR,
        homeX: hx,
        homeZ: hz,
        yOffset: 0,
        flightTimer: 0,
        orbitAngle: i * 0.62,
        phase: i * 0.7,
      });
    }
  }

  private buildMonsoonPuddles(): void {
    this.puddleMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.05,
      metalness: 0.88,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const locs: Array<[number, number, number]> = [
      [0, 6, 3.4],
      [-12, -8, 2.8],
      [14, -18, 3.2],
      [4, 24, 3.0],
      [-18, 20, 2.6],
    ];
    for (const [px, pz, r] of locs) {
      const gy = this.getSurfaceHeight(px, pz);
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), this.puddleMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(px, gy + 0.04, pz);
      this.root.add(m);
      this.puddles.push(m);
    }
  }

  private buildAutonomousNpcDrivers(): void {
    const specs: Array<{
      id: string;
      label: string;
      kind: 'auto' | 'taxi' | 'truck' | 'sedan';
      bodyColor: number;
      roofColor: number;
      shirtColor: number;
      maxSpeed: number;
      waypoints: Array<[number, number]>;
    }> = [
      {
        id: 'npc_auto_1',
        label: 'CNG Auto-Rickshaw (Raju)',
        kind: 'auto',
        bodyColor: 0x16a34a,
        roofColor: 0xfacc15,
        shirtColor: 0xf97316,
        maxSpeed: 10.5,
        waypoints: [
          [8, 28],
          [8, -42],
          [-24, -42],
          [-24, 28],
        ],
      },
      {
        id: 'npc_taxi_1',
        label: 'Kaali-Peeli Taxi (Vikram)',
        kind: 'taxi',
        bodyColor: 0x111827,
        roofColor: 0xfacc15,
        shirtColor: 0x38bdf8,
        maxSpeed: 12.2,
        waypoints: [
          [-10, -28],
          [32, -28],
          [32, 26],
          [-10, 26],
        ],
      },
      {
        id: 'npc_truck_1',
        label: 'Bharat Highway Truck',
        kind: 'truck',
        bodyColor: 0xd97706,
        roofColor: 0xef4444,
        shirtColor: 0x10b981,
        maxSpeed: 8.8,
        waypoints: [
          [-3.2, 40],
          [-3.2, -74],
          [3.2, -74],
          [3.2, 40],
        ],
      },
      {
        id: 'npc_sedan_1',
        label: 'White City Sedan (Aarav)',
        kind: 'sedan',
        bodyColor: 0xf8fafc,
        roofColor: 0xf8fafc,
        shirtColor: 0xe11d48,
        maxSpeed: 13.0,
        waypoints: [
          [24, 34],
          [-30, 34],
          [-30, -14],
          [24, -14],
        ],
      },
    ];

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, roughness: 0.1 });

    for (const sp of specs) {
      const vg = new THREE.Group();
      const wheels: THREE.Object3D[] = [];
      const bodyMat = new THREE.MeshStandardMaterial({ color: sp.bodyColor, roughness: 0.35, metalness: 0.32 });
      const roofMat = new THREE.MeshStandardMaterial({ color: sp.roofColor, roughness: 0.45 });

      if (sp.kind === 'auto') {
        const lower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 2.5), bodyMat);
        lower.position.y = 0.65;
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.72, 2.1), roofMat);
        canopy.position.set(0, 1.48, -0.1);
        const shield = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.6, 0.08), glassMat);
        shield.position.set(0, 1.25, 1.15);
        vg.add(lower, canopy, shield);
      } else if (sp.kind === 'truck') {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 2.1), bodyMat);
        cab.position.set(0, 1.35, 1.6);
        const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 4.2), roofMat);
        cargo.position.set(0, 1.65, -1.6);
        vg.add(cab, cargo);
      } else {
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.1), bodyMat);
        chassis.position.y = 0.65;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.66, 2.1), roofMat);
        cabin.position.set(0, 1.3, -0.15);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.56, 1.95), glassMat);
        glass.position.set(0, 1.28, -0.15);
        vg.add(chassis, cabin, glass);
      }

      // Wheels
      const wGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12);
      wGeo.rotateZ(Math.PI / 2);
      const wheelOffsets: Array<[number, number]> =
        sp.kind === 'auto'
          ? [
              [0, 1.0],
              [-0.72, -0.85],
              [0.72, -0.85],
            ]
          : [
              [-0.95, 1.35],
              [0.95, 1.35],
              [-0.95, -1.35],
              [0.95, -1.35],
            ];
      for (const [wx, wz] of wheelOffsets) {
        const wm = new THREE.Mesh(wGeo, tireMat);
        wm.position.set(wx, 0.34, wz);
        vg.add(wm);
        wheels.push(wm);
      }

      // Visible 3D Seated NPC Driver inside the vehicle!
      const driver = this.createSeatedDriverFigure(sp.shirtColor);
      driver.group.position.set(
        sp.kind === 'auto' ? 0 : 0.35,
        sp.kind === 'truck' ? 1.15 : 0.72,
        sp.kind === 'truck' ? 1.65 : sp.kind === 'auto' ? 0.35 : 0.15,
      );
      vg.add(driver.group);

      const [sx, sz] = sp.waypoints[0];
      const sy = this.getSurfaceHeight(sx, sz);
      vg.position.set(sx, sy, sz);
      this.root.add(vg);

      this.npcVehicles.push({
        id: sp.id,
        label: sp.label,
        kind: sp.kind,
        group: vg,
        wheels,
        driverHead: driver.head,
        driverArmL: driver.armL,
        driverArmR: driver.armR,
        waypoints: sp.waypoints,
        wpIdx: 1,
        x: sx,
        z: sz,
        heading: 0,
        speed: sp.maxSpeed * 0.7,
        maxSpeed: sp.maxSpeed,
        honkCooldown: 0,
      });
    }
  }

  public toggleChauffeur(playerVehicle: WorldVehicle | null): boolean {
    if (!playerVehicle && !this.chauffeurActive) {
      this.callbacks.onBanner('Enter a Vehicle First', 'Sit in any Car, Auto or Bike to assign an NPC Driver!', 'alert');
      return false;
    }
    this.chauffeurActive = !this.chauffeurActive;
    if (this.chauffeurActive && playerVehicle) {
      this.ridingNpcIdx = null;
      this.ensureChauffeurFigure(playerVehicle.rig.group);
      this.callbacks.onSpeakHindi('Driver saheb gaadi chala rahe hain!');
      this.callbacks.onBanner('NPC Chauffeur Driving', 'AI Driver is steering your vehicle — sit back!', 'neon');
    } else {
      if (this.chauffeurSeatFigure) this.chauffeurSeatFigure.visible = false;
      this.callbacks.onBanner('Manual Driving', 'You have full control of the steering!', 'sunset');
    }
    return this.chauffeurActive;
  }

  public cycleChauffeurMode(): 'cruise' | 'waypoint' {
    this.chauffeurMode = this.chauffeurMode === 'cruise' ? 'waypoint' : 'cruise';
    return this.chauffeurMode;
  }

  private ensureChauffeurFigure(vehGroup: THREE.Group): void {
    if (!this.chauffeurSeatFigure) {
      const fig = this.createSeatedDriverFigure(0xf97316);
      this.chauffeurSeatFigure = fig.group;
      this.chauffeurSeatFigure.position.set(0.32, 0.72, 0.25);
    }
    if (this.chauffeurAttachedVeh !== vehGroup) {
      this.chauffeurAttachedVeh?.remove(this.chauffeurSeatFigure);
      vehGroup.add(this.chauffeurSeatFigure);
      this.chauffeurAttachedVeh = vehGroup;
    }
    this.chauffeurSeatFigure.visible = true;
  }

  /**
   * Computes synthetic driving inputs for LeonidaEngine when NPC Chauffeur is active
   */
  public computeChauffeurInputs(
    veh: WorldVehicle,
    waypoint: { x: number; z: number } | null,
    dt: number,
  ): { accelInput: number; steerInput: number; handbrake: boolean } | null {
    if (!this.chauffeurActive) return null;
    this.ensureChauffeurFigure(veh.rig.group);

    let tx: number;
    let tz: number;
    if (this.chauffeurMode === 'waypoint' && waypoint) {
      tx = waypoint.x;
      tz = waypoint.z;
    } else {
      this.chauffeurCruiseAngle += dt * 0.14;
      tx = Math.cos(this.chauffeurCruiseAngle) * 34;
      tz = Math.sin(this.chauffeurCruiseAngle) * 34;
    }

    const dx = tx - veh.x;
    const dz = tz - veh.z;
    const dist = Math.hypot(dx, dz);
    if (this.chauffeurMode === 'waypoint' && waypoint && dist < 6.5) {
      return { accelInput: -0.4, steerInput: 0, handbrake: true };
    }

    const targetHeading = Math.atan2(dx, dz);
    let diff = targetHeading - veh.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    const steerInput = THREE.MathUtils.clamp(diff * 1.8, -1, 1);
    const desiredSpeed = Math.abs(diff) > 0.7 ? 7.5 : 13.5;
    const accelInput = veh.speed < desiredSpeed ? 0.65 : -0.15;
    return { accelInput, steerInput, handbrake: false };
  }

  public boardNearestNpcVehicle(playerX: number, playerZ: number): string | null {
    if (this.ridingNpcIdx !== null) {
      const label = this.npcVehicles[this.ridingNpcIdx]?.label ?? 'NPC Ride';
      this.ridingNpcIdx = null;
      this.callbacks.onBanner('Stepped Out', `Left ${label}`, 'sunset');
      return null;
    }
    this.chauffeurActive = false;
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.npcVehicles.length; i++) {
      if ((this.npcVehicles[i].respawnTimer ?? 0) > 0) continue;
      const d = Math.hypot(this.npcVehicles[i].x - playerX, this.npcVehicles[i].z - playerZ);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return null;
    this.ridingNpcIdx = bestIdx;
    const chosen = this.npcVehicles[bestIdx];
    this.callbacks.onSpeakHindi('Chalo bhai, ghoomne chalte hain!');
    this.callbacks.onBanner(`Riding with ${chosen.label}`, 'NPC Driver is taking you across the city!', 'neon');
    return chosen.label;
  }

  public hijackNearestNpcVehicle(
    playerX: number,
    playerZ: number,
  ): { kind: 'auto' | 'taxi' | 'truck' | 'sedan'; label: string; x: number; z: number; heading: number; speed: number } | null {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.npcVehicles.length; i++) {
      if ((this.npcVehicles[i].respawnTimer ?? 0) > 0) continue;
      const d = Math.hypot(this.npcVehicles[i].x - playerX, this.npcVehicles[i].z - playerZ);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return null;
    const nv = this.npcVehicles[bestIdx];
    if (this.ridingNpcIdx === bestIdx) this.ridingNpcIdx = null;
    this.chauffeurActive = false;
    const snap = {
      kind: nv.kind,
      label: nv.label,
      x: nv.x,
      z: nv.z,
      heading: nv.heading,
      speed: nv.speed,
    };
    nv.respawnTimer = 22;
    nv.group.visible = false;
    this.callbacks.onSpeakHindi('Are bhai! Meri chalti gaadi chheen li!');
    this.callbacks.onBanner(`Car Hijacked: ${nv.label}!`, 'NPC driver bahar nikal gaya — ab gaadi aapke control me hai!', 'alert');
    return snap;
  }

  public getRidingNpcCameraPose(): { pos: THREE.Vector3; lookAt: THREE.Vector3 } | null {
    if (this.ridingNpcIdx === null) return null;
    const agent = this.npcVehicles[this.ridingNpcIdx];
    if (!agent) return null;
    const gy = this.getSurfaceHeight(agent.x, agent.z);
    const sinH = Math.sin(agent.heading);
    const cosH = Math.cos(agent.heading);
    this._worldPos.set(agent.x - sinH * 5.6, gy + 2.7, agent.z - cosH * 5.6);
    this._lookPos.set(agent.x + sinH * 6.0, gy + 1.25, agent.z + cosH * 6.0);
    return { pos: this._worldPos, lookAt: this._lookPos };
  }

  public drinkCuttingChai(): void {
    if (this.chaiCooldown > 0) return;
    this.chaiCooldown = 2.5;
    this.chaiCount += 1;
    this.callbacks.onAddCash(-20, 'Cutting Chai');
    this.callbacks.onHealPlayer(22, 40);
    this.callbacks.onSpeakHindi('Wah! Garma garam cutting chai!');
    this.callbacks.onBanner('Cutting Chai Served!', '+22 HP • +40 Stamina (₹20)', 'sunset');
  }

  public toggleBaraat(): boolean {
    this.baraatActive = !this.baraatActive;
    this.baraatGroup.visible = this.baraatActive;
    if (this.baraatActive) {
      this.callbacks.onSpeakHindi('Dhol bajao! Baraat aa gayi!');
    }
    return this.baraatActive;
  }

  public triggerPigeonsStartle(): void {
    for (const p of this.pigeons) {
      p.flightTimer = 4.2 + Math.random() * 1.6;
    }
  }

  public getUiState(): RealIndiaUiState {
    return {
      chauffeurActive: this.chauffeurActive,
      chauffeurMode: this.chauffeurMode,
      ridingNpcTaxiLabel: this.ridingNpcIdx !== null ? this.npcVehicles[this.ridingNpcIdx]?.label ?? null : null,
      baraatActive: this.baraatActive,
      trainApproaching: this.trainActive,
      tollOpen: this.tollOpen,
      totalChallanPaid: this.totalChallanPaid,
      chaiCount: this.chaiCount,
      nearbyHint: this.nearbyHint,
      npcDriverCount: this.npcVehicles.length,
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

    this.chaiCooldown = Math.max(0, this.chaiCooldown - dt);
    this.fuelCooldown = Math.max(0, this.fuelCooldown - dt);
    this.breakerCooldown = Math.max(0, this.breakerCooldown - dt);
    this.nakabandiCooldown = Math.max(0, this.nakabandiCooldown - dt);
    this.tollChargeCooldown = Math.max(0, this.tollChargeCooldown - dt);

    if (this.chauffeurSeatFigure && !activeVehicle) {
      this.chauffeurActive = false;
      this.chauffeurSeatFigure.visible = false;
    }

    // 1. Toll Plaza FASTag gate sensor (player + NPC vehicles)
    let nearToll = Math.hypot(playerX - INDIA_SPOTS.tollPlaza.x, playerZ - INDIA_SPOTS.tollPlaza.z) < 12;
    for (const nv of this.npcVehicles) {
      if (Math.hypot(nv.x - INDIA_SPOTS.tollPlaza.x, nv.z - INDIA_SPOTS.tollPlaza.z) < 12) nearToll = true;
    }
    this.tollOpen = nearToll;
    const targetOpen = nearToll ? 1.28 : 0;
    this.tollOpenAmount += (targetOpen - this.tollOpenAmount) * (1 - Math.exp(-7 * dt));
    this.tollBarL.rotation.z = this.tollOpenAmount;
    this.tollBarR.rotation.z = -this.tollOpenAmount;
    this.tollLightMat.color.setHex(nearToll ? 0x22c55e : 0xef4444);

    if (activeVehicle && nearToll && this.tollChargeCooldown <= 0) {
      this.tollChargeCooldown = 8.0;
      this.callbacks.onAddCash(-40, 'FASTag Toll');
      this.callbacks.onBanner('FASTag Scanned!', 'Boom gate opened (-₹40 NHAI Toll)', 'neon');
    }

    // 2. Yellow-Black Speed Breakers bump
    if (activeVehicle && Math.abs(activeVehicle.speed) > 4.5 && this.breakerCooldown <= 0) {
      for (const sb of this.speedBreakers) {
        if (Math.abs(activeVehicle.x - sb.x) < sb.halfW && Math.abs(activeVehicle.z - sb.z) < sb.halfL) {
          this.breakerCooldown = 0.6;
          activeVehicle.suspVy = Math.max(activeVehicle.suspVy, Math.min(4.8, Math.abs(activeVehicle.speed) * 0.25));
          break;
        }
      }
    }

    // 3. Police Nakabandi speed trap & lights
    const strobe = Math.floor(this.elapsed * 7) % 2 === 0;
    this.policeLightRed.color.setHex(strobe ? 0xff2222 : 0x450a0a);
    this.policeLightBlue.color.setHex(!strobe ? 0x38bdf8 : 0x172554);
    this.policeArm.rotation.z = Math.sin(this.elapsed * 3.5) * 0.35;

    const nearNaka = Math.hypot(playerX - INDIA_SPOTS.nakabandi.x, playerZ - INDIA_SPOTS.nakabandi.z) < 9.5;
    if (nearNaka && activeVehicle && Math.abs(activeVehicle.speed) * 4.4 > 68 && this.nakabandiCooldown <= 0) {
      this.nakabandiCooldown = 9.0;
      this.totalChallanPaid += 200;
      this.callbacks.onAddCash(-200, 'Overspeed Challan');
      this.callbacks.onSpeakHindi('Oye! Speed kam karo, challan kat gaya!');
      this.callbacks.onBanner('Nakabandi Speed Challan!', 'Overspeeding past Traffic Police (-₹200)', 'alert');
    }

    // 4. Bharat Fuel Station Auto-Refuel
    const nearFuel = Math.hypot(playerX - INDIA_SPOTS.petrolPump.x, playerZ - INDIA_SPOTS.petrolPump.z) < 7.5;
    if (nearFuel && activeVehicle && activeVehicle.fuel < activeVehicle.maxFuel - 2 && this.fuelCooldown <= 0) {
      this.fuelCooldown = 4.0;
      this.callbacks.onRefuelActive?.(activeVehicle.maxFuel);
      this.callbacks.onAddCash(-80, 'Petrol Pump Refuel');
      this.callbacks.onSpeakHindi('Tank full ho gaya bhai!');
      this.callbacks.onBanner('Tank Full!', 'Bharat Fuel Station refueled (-₹80)', 'neon');
    }

    // 5. Chai Tapri Steam & Nearby Hints
    const nearChai = Math.hypot(playerX - INDIA_SPOTS.chaiTapri.x, playerZ - INDIA_SPOTS.chaiTapri.z) < 6.5;
    this.nearbyHint = nearChai
      ? 'At Nukkad Chai Tapri — Order Cutting Chai!'
      : nearFuel
        ? 'At Bharat Petrol Pump'
        : nearNaka
          ? 'Police Nakabandi Ahead (Slow Down!)'
          : null;

    if (this.steamPosAttr) {
      const arr = this.steamPosAttr.array as Float32Array;
      for (let i = 0; i < this.steamDrops.length; i++) {
        const s = this.steamDrops[i];
        s.life += dt;
        s.y += s.vy * dt;
        if (s.life > 1.3) {
          s.life = 0;
          s.y = 1.4;
        }
        arr[i * 3] = s.x + Math.sin(this.elapsed * 3 + i) * 0.08;
        arr[i * 3 + 1] = s.y;
        arr[i * 3 + 2] = s.z;
      }
      this.steamPosAttr.needsUpdate = true;
    }

    // 6. Floating Ghat Diyas
    for (const d of this.diyas) {
      d.group.position.x = d.baseX + Math.sin(this.elapsed * 0.7 + d.phase) * 0.45;
      d.group.position.y = 0.22 + Math.sin(this.elapsed * 2.4 + d.phase) * 0.04;
    }

    // 7. Railway Phatak & Indian Express Train
    this.trainTimer -= dt;
    if (!this.trainActive && this.trainTimer <= 0) {
      this.trainActive = true;
      this.trainX = -135;
      this.trainTimer = 20;
    }
    const gateClosed = this.trainActive && this.trainX < 95;
    const gateAngle = gateClosed ? 0 : 1.15;
    this.phatakGateL.rotation.z += (gateAngle - this.phatakGateL.rotation.z) * (1 - Math.exp(-5 * dt));
    this.phatakGateR.rotation.z += (-gateAngle - this.phatakGateR.rotation.z) * (1 - Math.exp(-5 * dt));
    this.phatakLampMat.color.setHex(gateClosed && Math.floor(this.elapsed * 6) % 2 === 0 ? 0xef4444 : 0x334155);

    if (this.trainActive) {
      this.trainX += dt * 36;
      this.trainGroup.position.x = this.trainX;
      if (this.trainX > 155) {
        this.trainActive = false;
      }
    }

    // 8. Desi Shaadi Baraat Procession
    const isNight = gameTimeHours >= 18.5 || gameTimeHours <= 5.5;
    this.baraatGroup.visible = this.baraatActive;
    if (this.baraatActive) {
      this.baraatZ += dt * (isNight ? 1.8 : 1.1);
      if (this.baraatZ > 48) this.baraatZ = -24;
      const gy = this.getSurfaceHeight(INDIA_SPOTS.baraat.x, this.baraatZ);
      this.baraatGroup.position.set(INDIA_SPOTS.baraat.x, gy, this.baraatZ);
      for (const d of this.baraatDancers) {
        const bounce = Math.abs(Math.sin(this.elapsed * 7.5 + d.phase)) * 0.24;
        d.group.position.y = bounce;
        d.armL.rotation.z = 0.6 + Math.sin(this.elapsed * 9 + d.phase) * 0.65;
        d.armR.rotation.z = -0.6 - Math.cos(this.elapsed * 9 + d.phase) * 0.65;
      }
    }

    // 9. Cows, Dog & Startled Kabootar Pigeons
    for (const c of this.cows) {
      c.head.rotation.x = Math.sin(this.elapsed * 1.6 + c.phase) * 0.16;
      c.group.position.x = c.baseX + Math.sin(this.elapsed * 0.22 + c.phase) * 1.1;
    }
    this.dogTail.rotation.z = Math.sin(this.elapsed * 12) * 0.45;

    for (const p of this.pigeons) {
      const dist = Math.hypot(playerX - p.group.position.x, playerZ - p.group.position.z);
      if (dist < 5.5 && p.flightTimer <= 0) {
        p.flightTimer = 3.8 + Math.random() * 1.4;
      }
      if (p.flightTimer > 0) {
        p.flightTimer -= dt;
        p.orbitAngle += dt * 1.9;
        p.yOffset = Math.min(4.8, p.yOffset + dt * 3.8);
        p.group.position.x = p.homeX + Math.cos(p.orbitAngle) * 3.5;
        p.group.position.z = p.homeZ + Math.sin(p.orbitAngle) * 3.5;
        p.group.position.y = this.getSurfaceHeight(p.homeX, p.homeZ) + 0.14 + p.yOffset;
        p.wingL.rotation.z = Math.sin(this.elapsed * 26 + p.phase) * 0.75;
        p.wingR.rotation.z = -Math.sin(this.elapsed * 26 + p.phase) * 0.75;
      } else {
        p.yOffset = Math.max(0, p.yOffset - dt * 2.5);
        p.group.position.x += (p.homeX - p.group.position.x) * dt * 2;
        p.group.position.z += (p.homeZ - p.group.position.z) * dt * 2;
        p.group.position.y = this.getSurfaceHeight(p.homeX, p.homeZ) + 0.14 + p.yOffset;
        p.wingL.rotation.z = 0;
        p.wingR.rotation.z = 0;
      }
    }

    // 10. Monsoon Reflective Road Puddles
    const wantOpacity = weather === 'storm' ? 0.65 : weather === 'rain' ? 0.45 : 0.0;
    this.puddleMat.opacity += (wantOpacity - this.puddleMat.opacity) * (1 - Math.exp(-2 * dt));
    for (const pm of this.puddles) pm.visible = this.puddleMat.opacity > 0.02;

    // 11. Autonomous Roaming NPC Drivers (Steering, Stopping at Phatak/Player, Riding Support!)
    for (let i = 0; i < this.npcVehicles.length; i++) {
      const nv = this.npcVehicles[i];
      if ((nv.respawnTimer ?? 0) > 0) {
        nv.respawnTimer = Math.max(0, (nv.respawnTimer ?? 0) - dt);
        if (nv.respawnTimer <= 0) {
          nv.group.visible = true;
        }
        continue;
      }
      const target = nv.waypoints[nv.wpIdx];
      const dx = target[0] - nv.x;
      const dz = target[1] - nv.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 2.8) {
        nv.wpIdx = (nv.wpIdx + 1) % nv.waypoints.length;
      }

      const desiredHeading = Math.atan2(dx, dz);
      let hDiff = desiredHeading - nv.heading;
      while (hDiff > Math.PI) hDiff -= Math.PI * 2;
      while (hDiff < -Math.PI) hDiff += Math.PI * 2;
      nv.heading += THREE.MathUtils.clamp(hDiff * 3.5 * dt, -2.5 * dt, 2.5 * dt);

      // Pause cleanly if Railway Phatak is closed or if player is right ahead
      const nearPhatakBlocked = gateClosed && Math.abs(nv.z - INDIA_SPOTS.railPhatak.z) < 9.5;
      const playerAhead = this.ridingNpcIdx !== i && Math.hypot(playerX - nv.x, playerZ - nv.z) < 4.5;
      const targetSpd = nearPhatakBlocked || playerAhead ? 0 : nv.maxSpeed;
      nv.speed += (targetSpd - nv.speed) * (1 - Math.exp(-4.0 * dt));

      nv.x += Math.sin(nv.heading) * nv.speed * dt;
      nv.z += Math.cos(nv.heading) * nv.speed * dt;

      const gy = this.getSurfaceHeight(nv.x, nv.z);
      let bump = 0;
      for (const sb of this.speedBreakers) {
        if (Math.abs(nv.x - sb.x) < sb.halfW && Math.abs(nv.z - sb.z) < sb.halfL) bump = 0.16;
      }
      nv.group.position.set(nv.x, gy + bump, nv.z);
      nv.group.rotation.y = nv.heading;

      for (const w of nv.wheels) {
        w.rotation.x += nv.speed * dt * 2.6;
      }
      // Subtle NPC driver head look + steering wheel arm motion
      nv.driverHead.rotation.y = THREE.MathUtils.clamp(hDiff * 0.6, -0.45, 0.45);
      nv.driverArmL.rotation.y = THREE.MathUtils.clamp(hDiff * 0.4, -0.3, 0.3);
      nv.driverArmR.rotation.y = THREE.MathUtils.clamp(hDiff * 0.4, -0.3, 0.3);
    }
  }

  public dispose(): void {
    this.disposed = true;
    if (this.chauffeurSeatFigure && this.chauffeurAttachedVeh) {
      this.chauffeurAttachedVeh.remove(this.chauffeurSeatFigure);
    }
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
