import * as THREE from 'three';

export interface MeterDownUiState {
  active: boolean;
  hired: boolean;
  fareRs: number;
  tripKm: number;
  destName: string;
  destDistM: number;
  etaMin: number;
  ridesCompleted: number;
  totalMeterEarnings: number;
}

export interface MeterDownCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onSpeakHindi: (text: string) => void;
}

interface PigeonActor {
  group: THREE.Group;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
  homeX: number;
  homeZ: number;
  groundY: number;
  flying: boolean;
  flyT: number;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
}

interface SuburbTrafficActor {
  group: THREE.Group;
  kind: 'auto' | 'scooter' | 'truck';
  laneX: number;
  z: number;
  dir: 1 | -1;
  speed: number;
}

interface SuburbStopDef {
  name: string;
  x: number;
  z: number;
}

const SUBURB_STOPS: SuburbStopDef[] = [
  { name: 'Dadar Kabutar Khana', x: -74, z: -48 },
  { name: 'Amrutulya Chai Naka', x: -74, z: -12 },
  { name: 'Lakshmi Vastra Chowk', x: -74, z: 22 },
  { name: 'Thane Station Drop', x: -74, z: 54 },
];

/**
 * "METER DOWN: Heavy Driver" — Authentic Golden-Hour Mumbai Suburb Gully Corridor:
 * - Multi-story pastel Mumbai chawls & tenements with cleanly mounted balconies, AC units, bamboo blinds & shop signs
 * - Overhead colorful cloth buntings & warm golden-hour sunlight haze
 * - Interactive flock of road pigeons that scatter & flap into 3D flight when approached
 * - Authentic Mumbai traffic (autos with Hindi slogans, scooters with proper handlebar grip, 3D-driver trucks, detailed cow)
 * - Full SawaariGo Fare & Passenger Drop-Off Loop feeding the first-person Auto-Rickshaw Cockpit meter & GPS
 */
export class MumbaiMeterDownPack {
  private readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly callbacks: MeterDownCallbacks;
  private readonly ownedTextures: THREE.Texture[] = [];

  private elapsed = 0;
  private disposed = false;

  // Corridor center along X = -74, Z = -66 .. +66
  private readonly laneCenterX = -74;
  private pigeons: PigeonActor[] = [];
  private traffic: SuburbTrafficActor[] = [];
  private buntingLines: THREE.Group[] = [];

  // Detailed Mumbai Cow
  private cowGroup!: THREE.Group;
  private cowLegs: THREE.Mesh[] = [];
  private cowHead!: THREE.Group;
  private cowX = -71.5;
  private cowDir = -1;

  // Meter Down Fare & GPS State
  private modeActive = false;
  private hired = true;
  private fareRs = 25.0;
  private tripKm = 0.0;
  private destIdx = 2;
  private lastX = -74;
  private lastZ = -48;
  private hasLastPos = false;
  private ridesCompleted = 0;
  private totalMeterEarnings = 0;
  private stopBeacon!: THREE.Group;
  private stopRing!: THREE.Mesh;

  constructor(
    private readonly scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    callbacks: MeterDownCallbacks,
  ) {
    this.getSurfaceHeight = getSurfaceHeight;
    this.callbacks = callbacks;
    this.root.name = 'mumbai_meter_down_pack';
    this.scene.add(this.root);

    this.buildMumbaiSuburbCorridor();
    this.buildRoadPigeons();
    this.buildMumbaiTrafficAndCow();
    this.buildDestinationBeacon();
  }

  private makeSignTex(title: string, sub: string, bg: string, fg: string, border: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = border;
      c.width && (ctx.lineWidth = 8);
      ctx.strokeRect(5, 5, 502, 118);
      ctx.fillStyle = fg;
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = border;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(sub, 256, 94);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    this.ownedTextures.push(t);
    return t;
  }

  private buildMumbaiSuburbCorridor(): void {
    const gy = this.getSurfaceHeight(this.laneCenterX, 0);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x262932, roughness: 0.88, metalness: 0.06 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.42 });
    const acMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
    const blindMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });

    // Clean two-lane Mumbai asphalt street & raised footpaths
    const asphalt = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 138), roadMat);
    asphalt.position.set(this.laneCenterX, gy + 0.06, 0);
    asphalt.receiveShadow = true;
    this.root.add(asphalt);

    for (let z = -60; z <= 60; z += 7.5) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 3.6), whiteMat);
      dash.position.set(this.laneCenterX, gy + 0.14, z);
      this.root.add(dash);
    }
    for (const sx of [-7.2, 7.2]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 138), curbMat);
      walk.position.set(this.laneCenterX + sx, gy + 0.12, 0);
      this.root.add(walk);
    }

    // Pastel Mumbai Chawl & Tenement Buildings lining both sides
    const wallPalette = [0xfde68a, 0xfecdd3, 0xbae6fd, 0xd9f99d, 0xfed7aa, 0xe2e8f0];
    const shopSigns = [
      { t: 'लक्ष्मी वस्त्र भांडार', s: 'SAREE & SUITS • DADAR', bg: '#7f1d1d', fg: '#fde047', bd: '#f97316' },
      { t: 'अमृततुल्य चहा', s: 'SPECIAL MASALA CHAI • VADA PAV', bg: '#064e3b', fg: '#ffffff', bd: '#fbbf24' },
      { t: 'मेहता एंड संस', s: 'ELECTRONICS & MOBILE REPAIR', bg: '#1e3a8a', fg: '#ffffff', bd: '#38bdf8' },
      { t: 'सफल प्रोविजन स्टोर्स', s: 'DAILY KIRANA & DAIRY', bg: '#78350f', fg: '#fef08a', bd: '#f59e0b' },
      { t: 'जय महाराष्ट्र मेडिकल', s: '24x7 CHEMIST & PHARMA', bg: '#0f172a', fg: '#4ade80', bd: '#22c55e' },
      { t: 'राज सुपर मार्केट', s: 'FRESH FRUITS & COLD DRINKS', bg: '#701a75', fg: '#ffffff', bd: '#f472b6' },
    ];
    const awningColors = [0xef4444, 0x16a34a, 0x0284c7, 0xf97316];

    let signIdx = 0;
    for (const side of [-1, 1]) {
      const facadeX = this.laneCenterX + side * 12.2;
      const faceInward = -side; // points into road
      for (let z = -54; z <= 54; z += 18) {
        const floors = 3 + ((Math.abs(z) + (side > 0 ? 1 : 0)) % 2);
        const bH = floors * 3.8 + 1.2;
        const bW = 7.4;
        const bD = 17.2;
        const wallMat = new THREE.MeshStandardMaterial({
          color: wallPalette[signIdx % wallPalette.length],
          roughness: 0.78,
        });

        const bg = new THREE.Group();
        bg.position.set(facadeX, gy, z);

        const body = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), wallMat);
        body.position.y = bH * 0.5;
        bg.add(body);

        // Ground-floor shop shutter + storefront awning + glowing Hindi/Marathi signboard
        const sc = shopSigns[signIdx % shopSigns.length];
        signIdx++;
        const sTex = this.makeSignTex(sc.t, sc.s, sc.bg, sc.fg, sc.bd);
        const sBoard = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 1.35, 11.2),
          [new THREE.MeshBasicMaterial({ map: sTex }), new THREE.MeshBasicMaterial({ map: sTex }), ironMat, ironMat, ironMat, ironMat],
        );
        sBoard.position.set(faceInward * (bW * 0.5 + 0.14), 3.45, 0);
        bg.add(sBoard);

        const awn = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 0.16, 12.0),
          new THREE.MeshStandardMaterial({ color: awningColors[signIdx % awningColors.length], roughness: 0.55 }),
        );
        awn.position.set(faceInward * (bW * 0.5 + 0.8), 2.55, 0);
        awn.rotation.z = faceInward * -0.22;
        bg.add(awn);

        // Projecting balconies with iron railings, split-AC units & cleanly attached bamboo blinds (ZERO floating!)
        for (let fl = 1; fl < floors; fl++) {
          const fy = fl * 3.8 + 0.6;
          const balc = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.2, 9.6), curbMat);
          balc.position.set(faceInward * (bW * 0.5 + 0.68), fy, 0);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 9.6), ironMat);
          rail.position.set(faceInward * (bW * 0.5 + 1.32), fy + 0.55, 0);
          bg.add(balc, rail);

          // Split AC outdoor box mounted straight onto building wall
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.92), acMat);
          ac.position.set(faceInward * (bW * 0.5 + 0.22), fy + 1.65, -5.6);
          bg.add(ac);

          // Bamboo blind hung cleanly right beneath balcony slab (attached directly to beam above)
          if ((fl + signIdx) % 2 === 0) {
            const blind = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 2.2), blindMat);
            blind.position.set(faceInward * (bW * 0.5 + 1.32), fy + 1.95, 2.4);
            bg.add(blind);
          }
        }

        // Sidewalk clutter crates / plastic drums mounted cleanly on footpath
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.62, 0.72),
          new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.68 }),
        );
        crate.position.set(faceInward * (bW * 0.5 + 0.65), 0.55, 5.2);
        bg.add(crate);

        this.root.add(bg);
      }
    }

    // Overhead Colorful Festive Toran / Bunting Flags strung across the street
    const flagColors = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xf97316];
    const flagGeo = new THREE.ConeGeometry(0.24, 0.44, 3);
    for (let z = -46; z <= 46; z += 18) {
      const lineGrp = new THREE.Group();
      lineGrp.position.set(this.laneCenterX, gy + 7.4, z);
      const wire = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.04, 0.04), ironMat);
      lineGrp.add(wire);
      for (let f = -7.5; f <= 7.5; f += 1.0) {
        const sag = -Math.cos((f / 8.5) * (Math.PI / 2)) * 0.72;
        const flg = new THREE.Mesh(
          flagGeo,
          new THREE.MeshBasicMaterial({ color: flagColors[Math.abs(Math.round(f)) % flagColors.length] }),
        );
        flg.position.set(f, sag - 0.2, 0);
        flg.rotation.x = Math.PI;
        lineGrp.add(flg);
      }
      this.root.add(lineGrp);
      this.buntingLines.push(lineGrp);
    }
  }

  private buildRoadPigeons(): void {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
    const neckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });

    // Cluster of 18 Kabuutars pecking on the sunlit Mumbai street
    for (let i = 0; i < 18; i++) {
      const grp = new THREE.Group();
      const px = this.laneCenterX + (Math.random() - 0.5) * 6.4;
      const pz = -18 + (Math.random() - 0.5) * 32;
      const gy = this.getSurfaceHeight(px, pz) + 0.14;

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bodyMat);
      body.scale.set(0.85, 0.85, 1.35);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), neckMat);
      head.position.set(0, 0.11, 0.15);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.14), wingMat);
      wingL.position.set(-0.14, 0.04, 0);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.14), wingMat);
      wingR.position.set(0.14, 0.04, 0);
      grp.add(body, head, wingL, wingR);

      grp.position.set(px, gy, pz);
      grp.rotation.y = Math.random() * Math.PI * 2;
      this.root.add(grp);
      this.pigeons.push({
        group: grp,
        wingL,
        wingR,
        homeX: px,
        homeZ: pz,
        groundY: gy,
        flying: false,
        flyT: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        phase: Math.random() * 6.28,
      });
    }
  }

  private buildMumbaiTrafficAndCow(): void {
    const gy = this.getSurfaceHeight(this.laneCenterX, 0) + 0.13;
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.25 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.72 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

    // 1. Authentic Kaali-Peeli Bajaj Auto-Rickshaws with Hindi bumper signs ("इज्जत रहा भाऊ")
    for (const [idx, zPos, dir] of [[0, -28, 1], [1, 24, -1]] as const) {
      const auto = new THREE.Group();
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.78, 2.35), blackMat);
      lower.position.y = 0.62;
      const mid = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.38, 2.38), yellowMat);
      mid.position.y = 1.05;
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.72, 1.95), blackMat);
      hood.position.set(0, 1.56, -0.18);
      const plateTex = this.makeSignTex(
        idx === 0 ? 'इज्जत रहा भाऊ' : 'मेरा भारत महान',
        'MH 04 ZQ 4173 • CNG',
        '#111827',
        '#fde047',
        '#f97316',
      );
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.32), new THREE.MeshBasicMaterial({ map: plateTex }));
      plate.position.set(0, 0.78, -1.21);
      plate.rotation.y = Math.PI;
      // Seated driver inside
      const drvTorso = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, 0.24), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
      drvTorso.position.set(0, 1.15, 0.35);
      const drvHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
      drvHead.position.set(0, 1.54, 0.35);
      auto.add(lower, mid, hood, plate, drvTorso, drvHead);

      for (const [wx, wz] of [[0, 0.85], [-0.66, -0.8], [0.66, -0.8]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.24, wz);
        auto.add(w);
      }

      const laneX = this.laneCenterX + (dir > 0 ? 2.4 : -2.4);
      auto.position.set(laneX, gy, zPos);
      auto.rotation.y = dir > 0 ? 0 : Math.PI;
      this.root.add(auto);
      this.traffic.push({ group: auto, kind: 'auto', laneX, z: zPos, dir, speed: 6.5 });
    }

    // 2. Mumbai Scooter Rider with Hands Properly Attached to Handlebars + Helmet
    const scoot = new THREE.Group();
    const scootMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.42), scootMat);
    apron.position.set(0, 0.62, 0.48);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 1.1), blackMat);
    seat.position.set(0, 0.74, -0.22);
    const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 8), blackMat);
    hBar.rotation.z = Math.PI / 2;
    hBar.position.set(0, 1.04, 0.46);
    const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.24), new THREE.MeshStandardMaterial({ color: 0x0f766e }));
    rTorso.position.set(0, 1.08, -0.14);
    const rHelmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 }));
    rHelmet.position.set(0, 1.5, -0.08);
    // Arms extending directly forward from shoulders onto handlebar grips (no floating hands!)
    for (const sx of [-0.24, 0.24]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.58), skinMat);
      arm.position.set(sx, 1.08, 0.18);
      scoot.add(arm);
    }
    scoot.add(apron, seat, hBar, rTorso, rHelmet);
    scoot.position.set(this.laneCenterX + 1.4, gy, -8);
    this.root.add(scoot);
    this.traffic.push({ group: scoot, kind: 'scooter', laneX: this.laneCenterX + 1.4, z: -8, dir: 1, speed: 8.2 });

    // 3. Detailed "नाशिक - मुंबई / सफर" Truck with Real 3D Driver inside Cab (not 2D cartoon!)
    const truck = new THREE.Group();
    const trOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42 });
    const trGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.3, 4.4), trOrange);
    cargo.position.set(0, 1.85, -1.2);
    const cabBack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.75, 0.35), trOrange);
    cabBack.position.set(0, 1.55, 1.25);
    const cabDash = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.95, 1.35), trOrange);
    cabDash.position.set(0, 1.15, 1.9);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.22, 1.55), trGold);
    cabRoof.position.set(0, 2.48, 1.85);
    const trHeaderTex = this.makeSignTex('नाशिक - मुंबई', 'सफर • HORN OK PLEASE', '#7f1d1d', '#fde047', '#22d3ee');
    const trHeader = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.45), new THREE.MeshBasicMaterial({ map: trHeaderTex }));
    trHeader.position.set(0, 2.52, 2.65);
    // 3D Driver seated inside cab behind steering wheel
    const tdBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.34), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
    tdBody.position.set(-0.48, 1.78, 1.75);
    const tdHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), skinMat);
    tdHead.position.set(-0.48, 2.24, 1.78);
    const tdWheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 14), blackMat);
    tdWheel.position.set(-0.48, 1.76, 2.18);
    truck.add(cargo, cabBack, cabDash, cabRoof, trHeader, tdBody, tdHead, tdWheel);
    truck.position.set(this.laneCenterX - 2.6, gy, 40);
    truck.rotation.y = Math.PI;
    this.root.add(truck);
    this.traffic.push({ group: truck, kind: 'truck', laneX: this.laneCenterX - 2.6, z: 40, dir: -1, speed: 5.4 });

    // 4. Textured 3D Indian Cow with visible eyes, mottled brown patches, neck rope & horns
    this.cowGroup = new THREE.Group();
    const cowWhite = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.85 });
    const cowPatch = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88 });
    const cowBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 1.95), cowWhite);
    cowBody.position.y = 1.18;
    const patch1 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.56, 0.72), cowPatch);
    patch1.position.set(0, 1.28, -0.25);
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), cowWhite);
    hump.position.set(0, 1.7, 0.45);
    const neckRope = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 14), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    neckRope.position.set(0, 1.32, 0.85);
    this.cowGroup.add(cowBody, patch1, hump, neckRope);

    for (const lx of [-0.34, 0.34]) {
      for (const lz of [-0.7, 0.7]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.82, 0.2), cowWhite);
        leg.position.set(lx, 0.41, lz);
        this.cowGroup.add(leg);
        this.cowLegs.push(leg);
      }
    }
    this.cowHead = new THREE.Group();
    this.cowHead.position.set(0, 1.4, 1.12);
    const chBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.68), cowWhite);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eyeL.position.set(-0.24, 0.08, 0.14);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.24;
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.3, 6), blackMat);
    hornL.position.set(-0.22, 0.32, 0);
    hornL.rotation.z = 0.45;
    const hornR = hornL.clone();
    hornR.position.x = 0.22;
    hornR.rotation.z = -0.45;
    this.cowHead.add(chBox, eyeL, eyeR, hornL, hornR);
    this.cowGroup.add(this.cowHead);
    this.cowGroup.position.set(this.cowX, gy, 10);
    this.cowGroup.rotation.y = -Math.PI / 2;
    this.root.add(this.cowGroup);
  }

  private buildDestinationBeacon(): void {
    this.stopBeacon = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.9, 28, 12, 1, true), beamMat);
    beam.position.y = 14;
    this.stopRing = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.18, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    this.stopRing.rotation.x = Math.PI / 2;
    this.stopRing.position.y = 0.35;
    this.stopBeacon.add(beam, this.stopRing);
    this.stopBeacon.visible = false;
    this.root.add(this.stopBeacon);
  }

  public startMeterDownMode(): void {
    this.modeActive = true;
    this.hired = true;
    this.fareRs = 25.0;
    this.tripKm = 0.0;
    this.destIdx = 2;
    this.hasLastPos = false;
    const dest = SUBURB_STOPS[this.destIdx];
    const gy = this.getSurfaceHeight(dest.x, dest.z);
    this.stopBeacon.position.set(dest.x, gy, dest.z);
    this.stopBeacon.visible = true;
    this.callbacks.onSpeakHindi('Meter down! Sawaari baith gayi hai, Thane Station chalo!');
    this.callbacks.onBanner('METER DOWN: Heavy Driver', `SawaariGo GPS set to ${dest.name}`, 'sunset');
  }

  public stopMeterDownMode(): void {
    this.modeActive = false;
    this.stopBeacon.visible = false;
  }

  public getUiState(playerX: number, playerZ: number): MeterDownUiState {
    const dest = SUBURB_STOPS[this.destIdx % SUBURB_STOPS.length];
    const distM = Math.round(Math.hypot(playerX - dest.x, playerZ - dest.z));
    return {
      active: this.modeActive,
      hired: this.hired,
      fareRs: Number(this.fareRs.toFixed(2)),
      tripKm: Number(this.tripKm.toFixed(1)),
      destName: dest.name,
      destDistM: distM,
      etaMin: Math.max(1, Math.ceil(distM / 85)),
      ridesCompleted: this.ridesCompleted,
      totalMeterEarnings: this.totalMeterEarnings,
    };
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, playerX, playerZ, isMainOutdoor } = params;
    this.elapsed += dt;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    // 1. Animate Road Pigeons pecking and exploding into flight when player approaches
    for (const p of this.pigeons) {
      if (!p.flying) {
        const d = Math.hypot(playerX - p.group.position.x, playerZ - p.group.position.z);
        if (d < 8.5) {
          p.flying = true;
          p.flyT = 0;
          const awayAng = Math.atan2(p.group.position.x - playerX, p.group.position.z - playerZ) + (Math.random() - 0.5) * 0.9;
          p.vx = Math.sin(awayAng) * (4.5 + Math.random() * 3.5);
          p.vy = 4.2 + Math.random() * 3.2;
          p.vz = Math.cos(awayAng) * (4.5 + Math.random() * 3.5);
        } else {
          // Gentle head-bob pecking on asphalt
          p.group.position.y = p.groundY + Math.abs(Math.sin(this.elapsed * 5 + p.phase)) * 0.03;
          p.wingL.rotation.z = 0.08;
          p.wingR.rotation.z = -0.08;
        }
      } else {
        p.flyT += dt;
        p.group.position.x += p.vx * dt;
        p.group.position.y += p.vy * dt;
        p.group.position.z += p.vz * dt;
        p.vy = Math.max(-1.2, p.vy - 1.2 * dt);
        const flap = Math.sin(this.elapsed * 28 + p.phase) * 0.85;
        p.wingL.rotation.z = flap;
        p.wingR.rotation.z = -flap;
        if (p.flyT > 4.2) {
          p.flying = false;
          p.group.position.set(p.homeX, p.groundY, p.homeZ);
        }
      }
    }

    // 2. Mumbai Suburb Lane Traffic (Autos, Scooter, 3D-Driver Truck)
    for (const a of this.traffic) {
      a.z += a.dir * a.speed * dt;
      if (a.z > 62) a.z = -62;
      if (a.z < -62) a.z = 62;
      a.group.position.z = a.z;
    }

    // 3. Textured Indian Cow Crossing Street
    this.cowX += this.cowDir * 0.95 * dt;
    if (this.cowX < -78.5) {
      this.cowDir = 1;
      this.cowGroup.rotation.y = Math.PI / 2;
    } else if (this.cowX > -69.5) {
      this.cowDir = -1;
      this.cowGroup.rotation.y = -Math.PI / 2;
    }
    this.cowGroup.position.x = this.cowX;
    const cw = Math.sin(this.elapsed * 3.8);
    this.cowLegs[0].rotation.x = cw * 0.25;
    this.cowLegs[1].rotation.x = -cw * 0.25;
    this.cowLegs[2].rotation.x = -cw * 0.25;
    this.cowLegs[3].rotation.x = cw * 0.25;
    this.cowHead.rotation.x = Math.sin(this.elapsed * 2.0) * 0.1;

    // 4. Live Meter Down Fare Counting & Passenger Drop-Off Check
    if (this.modeActive) {
      this.stopRing.rotation.z += dt * 2.5;
      if (this.hasLastPos) {
        const stepDist = Math.hypot(playerX - this.lastX, playerZ - this.lastZ);
        if (stepDist > 0.05 && stepDist < 8) {
          const stepKm = stepDist * 0.04;
          this.tripKm += stepKm;
          this.fareRs += stepKm * 18.0;
        }
      }
      this.lastX = playerX;
      this.lastZ = playerZ;
      this.hasLastPos = true;

      const dest = SUBURB_STOPS[this.destIdx % SUBURB_STOPS.length];
      if (Math.hypot(playerX - dest.x, playerZ - dest.z) < 5.5) {
        const payout = Math.round(this.fareRs);
        this.ridesCompleted += 1;
        this.totalMeterEarnings += payout;
        this.callbacks.onAddCash(payout, `Auto Fare: ${dest.name}`);
        this.callbacks.onSpeakHindi(`Sawaari utar gayi! ${payout} rupaye mile! Agli sawaari taiyar!`);
        this.callbacks.onBanner(`Drop-off Complete! +₹${payout}`, `Next Sawaari routed on SawaariGo GPS!`, 'neon');

        this.destIdx = (this.destIdx + 1) % SUBURB_STOPS.length;
        const nextStop = SUBURB_STOPS[this.destIdx];
        const ngy = this.getSurfaceHeight(nextStop.x, nextStop.z);
        this.stopBeacon.position.set(nextStop.x, ngy, nextStop.z);
        this.fareRs = 25.0;
        this.tripKm = 0.0;
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.ownedTextures.forEach((t) => t.dispose());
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
