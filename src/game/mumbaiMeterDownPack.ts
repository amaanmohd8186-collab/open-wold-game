import * as THREE from 'three';
import {
  buildSculptedHumanFigure,
  buildSculptedTrafficAuto,
  buildSculptedTrafficTruck,
  getBeveledBoxGeometry,
} from './sculpted3DHelpers';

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
  lastTipRs: number;
  streakCount: number;
  nightTariff: boolean;
  passengerQuote: string;
  rating: number;
  nearChaiTapri: boolean;
  reelMode: boolean;
  reelShotLabel: string;
  splashAlpha: number;
  trainPassing: boolean;
}

export interface MeterDownCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onSpendCash?: (amount: number, reason: string) => boolean;
  onBoostPlayer?: (hpDelta: number, staminaDelta: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'alert' | 'neon' | 'sunset') => void;
  onSpeakHindi: (text: string) => void;
  onPigeonScatter?: () => void;
  onCowMoo?: () => void;
  onSpeedBreaker?: () => void;
  onMeterDing?: () => void;
  onWaterSplash?: () => void;
  onTrainHorn?: () => void;
  onChaiSip?: () => void;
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

const PASSENGER_QUOTES: string[] = [
  'Jaldi Thane Station — double tip dunga!',
  'Meter se chalo bhaiya, no shortcut.',
  'Aaram se chalana, cutting chai haath mein hai.',
  'Office late ho raha hai, heavy driver mode ON!',
];

const REEL_SHOT_LABELS = ['Street Pass', 'Golden Crane', 'Auto Hero', 'Cockpit POV'];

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
  private cowTail!: THREE.Mesh;
  private cowEarL!: THREE.Mesh;
  private cowEarR!: THREE.Mesh;
  private cowX = -71.5;
  private cowDir = -1;
  private cowYieldTimer = 0;

  // Road Speed Breakers & Interactive Waiting Passenger
  private readonly speedBreakerZs = [-30, 2, 34];
  private lastBreakerIdx = -1;
  private lastBreakerAt = -10;
  private passengerGroup!: THREE.Group;
  private passengerArmR!: THREE.Object3D;
  private pigeonSoundCooldown = 0;

  // Monsoon Puddles, Tire Splash Particles & Wind-Swaying Laundry
  private puddles: Array<{ mesh: THREE.Mesh; x: number; z: number; r: number }> = [];
  private splashParticles: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number }> = [];
  private splashCooldown = 0;
  private splashAlpha = 0;
  private laundryMeshes: Array<{ mesh: THREE.Mesh; phase: number }> = [];

  // Mumbai Local Train Overpass Bridge
  private trainGroup!: THREE.Group;
  private trainX = -155;
  private trainHornPlayed = false;
  private trainPassing = false;

  // Golden-Hour Dust Motes & Night Flickering Street Lamps
  private dustPoints!: THREE.Points;
  private nightLampMats: THREE.MeshBasicMaterial[] = [];

  // Meter Down Fare, Rating, Night Tariff, Chai Break & Cinema Reel State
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
  private lastTipRs = 0;
  private streakCount = 0;
  private nightTariff = false;
  private passengerQuote = PASSENGER_QUOTES[0];
  private rating = 5.0;
  private nearChaiTapri = false;
  private reelMode = false;
  private reelShotIdx = 0;
  private reelShotTimer = 0;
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

  private makeCowHideTex(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Warm cream-white Indian cow base coat
      ctx.fillStyle = '#f2ede4';
      ctx.fillRect(0, 0, 256, 256);
      // Organic mottled brown patches
      ctx.fillStyle = '#8b542f';
      const patches = [
        [48, 62, 46, 32, 0.3],
        [152, 92, 58, 40, -0.2],
        [96, 178, 52, 34, 0.5],
        [208, 198, 44, 30, -0.4],
      ];
      for (const [px, py, rx, ry, rot] of patches) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Subtle short-hair fur grain strokes
      for (let i = 0; i < 650; i++) {
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(60,35,20,0.08)' : 'rgba(255,255,255,0.12)';
        ctx.fillRect(x, y, 4, 1);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    this.ownedTextures.push(t);
    return t;
  }

  private makeSpeedBreakerTex(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = '#facc15';
      for (let x = -32; x < 288; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 22, 0);
        ctx.lineTo(x + 6, 64);
        ctx.lineTo(x - 16, 64);
        ctx.closePath();
        ctx.fill();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    this.ownedTextures.push(t);
    return t;
  }

  private makeChawlPlasterTex(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f3f1ec';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle floor slab bands + monsoon plaster stain mottling
      for (let y = 0; y < 256; y += 64) {
        ctx.fillStyle = 'rgba(100,90,78,0.12)';
        ctx.fillRect(0, y, 256, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(0, y + 5, 256, 3);
      }
      for (let i = 0; i < 2400; i++) {
        const x = (i * 113 + (i % 7) * 19) % 256;
        const y = (i * 199 + (i % 11) * 17) % 256;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(60,55,48,0.08)' : 'rgba(255,255,255,0.11)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    this.ownedTextures.push(t);
    return t;
  }

  private makeChawlWindowTex(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 128, 128);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const wx = col * 42 + 6;
          const wy = row * 62 + 8;
          const ww = 30;
          const wh = 44;
          // Recessed stone surround & sunshade top
          ctx.fillStyle = '#334155';
          ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
          // Glass pane gradient
          const lit = (row + col * 2) % 3 === 0;
          const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          if (lit) {
            g.addColorStop(0, '#fde68a');
            g.addColorStop(1, '#b45309');
          } else {
            g.addColorStop(0, '#38bdf8');
            g.addColorStop(0.5, '#1e3a5f');
            g.addColorStop(1, '#0f172a');
          }
          ctx.fillStyle = g;
          ctx.fillRect(wx, wy, ww, wh);
          // Cream window bars & grille
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
          ctx.fillRect(wx, wy + wh * 0.52 - 1, ww, 2);
          // Projecting chajja sunshade shadow above & sill below
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(wx - 3, wy - 5, ww + 6, 3.5);
          ctx.fillStyle = 'rgba(15,23,42,0.34)';
          ctx.fillRect(wx - 3, wy + wh + 2, ww + 6, 3);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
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

    // Pastel Mumbai Chawl & Tenement Buildings lining both sides (textured stucco + 4-side windows + roof tanks)
    const wallPalette = [0xfde68a, 0xfecdd3, 0xbae6fd, 0xd9f99d, 0xfed7aa, 0xe2e8f0];
    const plasterTex = this.makeChawlPlasterTex();
    const winTex = this.makeChawlWindowTex();
    const chawlWinMat = new THREE.MeshStandardMaterial({
      map: winTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.28,
      metalness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 });
    const parapetMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
    const winSidePlaneGeo = new THREE.PlaneGeometry(1, 1);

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
      const faceOutward = side; // points outward toward highway/drone camera
      for (let z = -54; z <= 54; z += 18) {
        const floors = 3 + ((Math.abs(z) + (side > 0 ? 1 : 0)) % 2);
        const bH = floors * 3.8 + 1.2;
        const bW = 7.4;
        const bD = 17.2;
        const wallMat = new THREE.MeshStandardMaterial({
          color: wallPalette[signIdx % wallPalette.length],
          map: plasterTex,
          roughness: 0.86,
        });

        const bg = new THREE.Group();
        bg.position.set(facadeX, gy, z);

        const body = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), wallMat);
        body.position.y = bH * 0.5;
        body.castShadow = true;
        body.receiveShadow = true;
        bg.add(body);

        // Granite base plinth & overhanging terrace parapet wall
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.36, 0.55, bD + 0.36), plinthMat);
        plinth.position.y = 0.275;
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.45, 0.52, bD + 0.45), parapetMat);
        parapet.position.y = bH + 0.24;
        parapet.castShadow = true;
        // Rooftop staircase mumty & Sintex water tank silhouette
        const mumty = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 3.2), wallMat);
        mumty.position.set(faceOutward * 0.9, bH + 0.9, -4.4);
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 1.45, 10), tankMat);
        tank.position.set(faceInward * 1.1, bH + 0.95, 3.8);
        bg.add(plinth, parapet, mumty, tank);

        // Deep recessed architectural window grids on OUTER flyover-facing wall & end walls + corner concrete columns
        const winH = Math.max(3.2, bH - 1.6);
        const winY = 0.9 + winH * 0.5;
        const outerWin = new THREE.Mesh(winSidePlaneGeo, chawlWinMat);
        outerWin.position.set(faceOutward * (bW * 0.5 + 0.06), winY, 0);
        outerWin.rotation.y = faceOutward > 0 ? Math.PI / 2 : -Math.PI / 2;
        outerWin.scale.set(bD * 0.84, winH, 1);
        bg.add(outerWin);
        for (const ez of [-1, 1]) {
          const endWin = new THREE.Mesh(winSidePlaneGeo, chawlWinMat);
          endWin.position.set(0, winY, ez * (bD * 0.5 + 0.06));
          endWin.rotation.y = ez > 0 ? 0 : Math.PI;
          endWin.scale.set(bW * 0.74, winH, 1);
          bg.add(endWin);
        }
        // Structural vertical corner pilasters + rooftop solar panel + pipe vents
        for (const cx of [-bW * 0.5, bW * 0.5]) {
          for (const cz of [-bD * 0.5, bD * 0.5]) {
            const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, bH, 0.45), curbMat);
            pil.position.set(cx, bH * 0.5, cz);
            bg.add(pil);
          }
        }
        const tank2 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.68, 1.32, 10), tankMat);
        tank2.position.set(faceOutward * 1.4, bH + 0.9, 5.2);
        bg.add(tank2);

        // Ground-floor shop shutter + storefront awning + glowing Hindi/Marathi signboard (street + highway sides!)
        const sc = shopSigns[signIdx % shopSigns.length];
        signIdx++;
        const sTex = this.makeSignTex(sc.t, sc.s, sc.bg, sc.fg, sc.bd);
        const sBoardMat = [new THREE.MeshBasicMaterial({ map: sTex }), new THREE.MeshBasicMaterial({ map: sTex }), ironMat, ironMat, ironMat, ironMat];
        const sBoard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 11.2), sBoardMat);
        sBoard.position.set(faceInward * (bW * 0.5 + 0.14), 3.45, 0);
        const sBoardOut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.2, 10.6), sBoardMat);
        sBoardOut.position.set(faceOutward * (bW * 0.5 + 0.14), 3.45, 0);
        bg.add(sBoard, sBoardOut);

        const awnCol = awningColors[signIdx % awningColors.length];
        const awnMat = new THREE.MeshStandardMaterial({ color: awnCol, roughness: 0.55 });
        const awn = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 12.0), awnMat);
        awn.position.set(faceInward * (bW * 0.5 + 0.8), 2.55, 0);
        awn.rotation.z = faceInward * -0.22;
        const awnOut = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 11.4), awnMat);
        awnOut.position.set(faceOutward * (bW * 0.5 + 0.7), 2.55, 0);
        awnOut.rotation.z = faceOutward * -0.22;
        bg.add(awn, awnOut);

        // Projecting balconies with vertical iron railings, split-AC units & sun chajjas on BOTH faces!
        for (let fl = 1; fl < floors; fl++) {
          const fy = fl * 3.8 + 0.6;
          // Street-facing balcony
          const balc = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.2, 9.6), curbMat);
          balc.position.set(faceInward * (bW * 0.5 + 0.68), fy, 0);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 9.6), ironMat);
          rail.position.set(faceInward * (bW * 0.5 + 1.32), fy + 0.55, 0);
          // Flyover-facing full 3D balcony + vertical grille + sunshade chajja (fixes flat box look in aerial/flyover view!)
          const backBalc = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.2, 11.8), curbMat);
          backBalc.position.set(faceOutward * (bW * 0.5 + 0.58), fy, 0);
          const backRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 11.8), ironMat);
          backRailTop.position.set(faceOutward * (bW * 0.5 + 1.15), fy + 0.92, 0);
          const backLedge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 14.0), curbMat);
          backLedge.position.set(faceOutward * (bW * 0.5 + 0.3), fy + 1.68, 0);
          bg.add(balc, rail, backBalc, backRailTop, backLedge);
          for (let bz = -5.4; bz <= 5.4; bz += 1.8) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), ironMat);
            post.position.set(faceOutward * (bW * 0.5 + 1.15), fy + 0.48, bz);
            bg.add(post);
          }

          // Split AC outdoor boxes mounted cleanly onto both walls
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.92), acMat);
          ac.position.set(faceInward * (bW * 0.5 + 0.22), fy + 1.65, -5.6);
          const acOut = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.92), acMat);
          acOut.position.set(faceOutward * (bW * 0.5 + 0.22), fy + 1.45, 5.2);
          bg.add(ac, acOut);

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

    // Properly anchored overhead cross-street electrical cables & balcony laundry lines
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const clothColors = [0xf43f5e, 0x38bdf8, 0xfde047, 0xf8fafc, 0x4ade80];
    for (let z = -38; z <= 38; z += 19) {
      const spanPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const x = this.laneCenterX + (u - 0.5) * 17.6;
        const sag = -Math.sin(u * Math.PI) * 0.65;
        spanPts.push(new THREE.Vector3(x, gy + 8.9 + sag, z));
      }
      const cable = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spanPts), 16, 0.025, 5, false),
        cableMat,
      );
      this.root.add(cable);

      // Hanging laundry sheets anchored neatly along side balconies (zero floating!)
      if (Math.abs(z) % 38 === 0) {
        const laundryX = this.laneCenterX - 8.1;
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 8.2), cableMat);
        line.position.set(laundryX, gy + 5.7, z);
        this.root.add(line);
        for (let cl = -3.0; cl <= 3.0; cl += 1.2) {
          const cloth = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.95, 0.72),
            new THREE.MeshStandardMaterial({
              color: clothColors[Math.abs(Math.round(cl * 3 + z)) % clothColors.length],
              side: THREE.DoubleSide,
              roughness: 0.85,
            }),
          );
          cloth.position.set(laundryX, gy + 5.2, z + cl);
          this.root.add(cloth);
          this.laundryMeshes.push({ mesh: cloth, phase: cl * 1.7 + z * 0.1 });
        }
      }

      // Warm night street/shop lamp bulbs anchored under buildings
      if (Math.abs(z) % 19 === 0) {
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lampMat);
        bulb.position.set(this.laneCenterX + 8.3, gy + 4.15, z);
        this.root.add(bulb);
        this.nightLampMats.push(lampMat);
      }
    }

    // Monsoon reflective road puddles along the corridor
    const puddleMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      roughness: 0.08,
      metalness: 0.35,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    for (const [px, pz, r] of [[-71.8, -36, 2.2], [-76.2, -4, 2.6], [-72.0, 26, 2.3]] as const) {
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 18), puddleMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(px, gy + 0.148, pz);
      this.root.add(mesh);
      this.puddles.push({ mesh, x: px, z: pz, r });
    }

    // Pooled 3D water splash / tire spray droplets
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.8 });
    const dropGeo = new THREE.SphereGeometry(0.11, 6, 6);
    for (let i = 0; i < 20; i++) {
      const dm = new THREE.Mesh(dropGeo, dropMat);
      dm.visible = false;
      this.root.add(dm);
      this.splashParticles.push({ mesh: dm, vx: 0, vy: 0, vz: 0, life: 0 });
    }

    // Elevated Mumbai Local Train Overpass Bridge spanning z = 59
    const bridgeZ = 59;
    const bridgeY = gy + 9.2;
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(46, 0.9, 6.2), concreteMat);
    deck.position.set(this.laneCenterX, bridgeY, bridgeZ);
    this.root.add(deck);
    for (const px of [-14.5, 14.5]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.2, bridgeY - gy, 3.8), concreteMat);
      pillar.position.set(this.laneCenterX + px, gy + (bridgeY - gy) * 0.5, bridgeZ);
      this.root.add(pillar);
    }
    for (const rz of [-2.95, 2.95]) {
      const railWall = new THREE.Mesh(new THREE.BoxGeometry(46, 1.05, 0.3), ironMat);
      railWall.position.set(this.laneCenterX, bridgeY + 0.95, bridgeZ + rz);
      this.root.add(railWall);
    }

    // Classic Maroon & Cream Mumbai Local EMU Train
    this.trainGroup = new THREE.Group();
    const emuMaroon = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.45 });
    const emuCream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 });
    const emuWin = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    for (let c = 0; c < 4; c++) {
      const cx = (c - 1.5) * 11.4;
      const body = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.2, 3.4), emuMaroon);
      body.position.set(cx, 2.1, 0);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.85, 0.95, 3.46), emuCream);
      stripe.position.set(cx, 2.35, 0);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.55, 3.5), emuWin);
      winBand.position.set(cx, 2.42, 0);
      this.trainGroup.add(body, stripe, winBand);
    }
    this.trainGroup.position.set(this.trainX, bridgeY + 0.45, bridgeZ);
    this.root.add(this.trainGroup);

    // Floating Golden-Hour Dust Motes through sunbeams
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = this.laneCenterX + (Math.random() - 0.5) * 14;
      motePos[i * 3 + 1] = gy + 0.8 + Math.random() * 8.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.14,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(moteGeo, moteMat);
    this.root.add(this.dustPoints);

    // Yellow-black striped Mumbai speed breakers across both lanes
    const breakerTex = this.makeSpeedBreakerTex();
    const breakerMat = new THREE.MeshStandardMaterial({ map: breakerTex, roughness: 0.82 });
    for (const bz of this.speedBreakerZs) {
      const hump = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 11.4, 12, 1, false, 0, Math.PI),
        breakerMat,
      );
      hump.rotation.z = Math.PI / 2;
      hump.scale.set(1, 1, 0.34);
      hump.position.set(this.laneCenterX, gy + 0.06, bz);
      this.root.add(hump);
    }

    // Roadside Mumbai Chai Tapri & Wooden Thela Cart flush on footpath
    const tapri = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const tarpMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.82, roughness: 0.25 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.92, 2.8), woodMat);
    counter.position.y = 0.46;
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.28, 12), brassMat);
    kettle.position.set(0.15, 1.06, -0.4);
    const stove = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.42), ironMat);
    stove.position.set(0.15, 0.96, -0.4);
    for (const [px, pz] of [[-0.65, -1.25], [0.65, -1.25], [-0.65, 1.25], [0.65, 1.25]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 6), ironMat);
      pole.position.set(px, 1.18, pz);
      tapri.add(pole);
    }
    const tarp = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 3.2), tarpMat);
    tarp.position.set(0, 2.36, 0);
    tarp.rotation.z = -0.08;
    tapri.add(counter, kettle, stove, tarp);
    tapri.position.set(this.laneCenterX + 7.2, gy + 0.24, -12);
    this.root.add(tapri);

    // Hand-pulled fruit thela cart flush on left curb
    const thela = new THREE.Group();
    const deckWood = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 2.1), woodMat);
    deckWood.position.y = 0.82;
    const mangoPile = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
    mangoPile.scale.set(1.3, 0.65, 1.4);
    mangoPile.position.set(0, 1.02, -0.3);
    const applePile = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 }));
    applePile.scale.set(1.2, 0.6, 1.2);
    applePile.position.set(0, 1.0, 0.45);
    thela.add(deckWood, mangoPile, applePile);
    for (const wx of [-0.62, 0.62]) {
      const wh = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 16), ironMat);
      wh.rotation.y = Math.PI / 2;
      wh.position.set(wx, 0.34, 0);
      thela.add(wh);
    }
    thela.position.set(this.laneCenterX - 7.1, gy + 0.24, 24);
    this.root.add(thela);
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
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.72 });

    // 1. Authentic Kaali-Peeli Bajaj Auto-Rickshaws with sculpted 3D canopy & seated driver
    for (const [idx, zPos, dir] of [[0, -28, 1], [1, 24, -1]] as const) {
      const auto = buildSculptedTrafficAuto(false);
      const plateTex = this.makeSignTex(
        idx === 0 ? 'इज्जत रहा भाऊ' : 'मेरा भारत महान',
        'MH 04 ZQ 4173 • CNG',
        '#111827',
        '#fde047',
        '#f97316',
      );
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.32), new THREE.MeshBasicMaterial({ map: plateTex }));
      plate.position.set(0, 0.78, -1.24);
      plate.rotation.y = Math.PI;
      const drv = buildSculptedHumanFigure({
        shirtColor: 0xcbd5e1,
        headgear: 'none',
        pose: 'seated_drive',
      });
      drv.group.position.set(0, 0.78, 0.25);
      auto.add(plate, drv.group);

      const laneX = this.laneCenterX + (dir > 0 ? 2.4 : -2.4);
      auto.position.set(laneX, gy, zPos);
      auto.rotation.y = dir > 0 ? 0 : Math.PI;
      this.root.add(auto);
      this.traffic.push({ group: auto, kind: 'auto', laneX, z: zPos, dir, speed: 6.5 });
    }

    // 2. Mumbai Scooter Rider with sculpted body, contoured fairing & helmet
    const scoot = new THREE.Group();
    const scootMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const apron = new THREE.Mesh(getBeveledBoxGeometry(0.46, 0.68, 0.38, 0.1, 0.04), scootMat);
    apron.position.set(0, 0.62, 0.46);
    apron.rotation.x = -0.14;
    const seat = new THREE.Mesh(getBeveledBoxGeometry(0.34, 0.22, 1.04, 0.07, 0.03), blackMat);
    seat.position.set(0, 0.72, -0.22);
    const floorDeck = new THREE.Mesh(getBeveledBoxGeometry(0.42, 0.12, 0.85, 0.05, 0.02), scootMat);
    floorDeck.position.set(0, 0.34, 0.12);
    const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 8), blackMat);
    hBar.rotation.z = Math.PI / 2;
    hBar.position.set(0, 1.04, 0.46);
    const hlScoot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    hlScoot.position.set(0, 1.0, 0.64);
    for (const wz of [-0.6, 0.56]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 8, 14), tireMat);
      w.rotation.y = Math.PI / 2;
      w.position.set(0, 0.23, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), chromeMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(0, 0.23, wz);
      scoot.add(w, rim);
    }
    const rider = buildSculptedHumanFigure({
      shirtColor: 0x0f766e,
      headgear: 'helmet',
      headgearColor: 0x1e293b,
      pose: 'seated_moto',
    });
    rider.group.position.set(0, 0.82, -0.14);
    const scootTail = new THREE.Mesh(getBeveledBoxGeometry(0.18, 0.09, 0.05, 0.02, 0.008), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    scootTail.position.set(0, 0.68, -0.78);
    scoot.add(apron, seat, floorDeck, hBar, hlScoot, rider.group, scootTail);
    scoot.position.set(this.laneCenterX + 1.4, gy, -8);
    this.root.add(scoot);
    this.traffic.push({ group: scoot, kind: 'scooter', laneX: this.laneCenterX + 1.4, z: -8, dir: 1, speed: 8.2 });

    // 3. Detailed Sculpted "नाशिक - मुंबई / सफर" Truck with Sculpted 3D Driver inside Cab
    const truckBuilt = buildSculptedTrafficTruck(false, 0xea580c);
    const truck = truckBuilt.group;
    const trHeaderTex = this.makeSignTex('नाशिक - मुंबई', 'सफर • HORN OK PLEASE', '#7f1d1d', '#fde047', '#22d3ee');
    const trHeader = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.45), new THREE.MeshBasicMaterial({ map: trHeaderTex }));
    trHeader.position.set(0, 2.28, 2.86);
    const tdDriver = buildSculptedHumanFigure({
      shirtColor: 0x3b82f6,
      headgear: 'cap',
      headgearColor: 0x1e3a8a,
      pose: 'seated_drive',
    });
    tdDriver.group.position.set(-0.48, 1.42, 2.15);
    truck.add(trHeader, tdDriver.group);
    truck.position.set(this.laneCenterX - 2.6, gy, 40);
    truck.rotation.y = Math.PI;
    this.root.add(truck);
    this.traffic.push({ group: truck, kind: 'truck', laneX: this.laneCenterX - 2.6, z: 40, dir: -1, speed: 5.4 });

    // 4. Textured 3D Indian Cow with procedural mottled fur hide, eyes, ears, horns & swaying tail
    this.cowGroup = new THREE.Group();
    const cowHideTex = this.makeCowHideTex();
    const cowCoat = new THREE.MeshStandardMaterial({ map: cowHideTex, roughness: 0.9 });
    const cowCream = new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.88 });
    const snoutMat = new THREE.MeshStandardMaterial({ color: 0x3f2e2b, roughness: 0.35 });
    const cowBody = new THREE.Mesh(getBeveledBoxGeometry(0.95, 0.92, 1.95, 0.22, 0.1), cowCoat);
    cowBody.position.y = 1.18;
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), cowCoat);
    hump.scale.set(0.9, 1.05, 1.2);
    hump.position.set(0, 1.72, 0.45);
    const neckRope = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 14), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    neckRope.position.set(0, 1.32, 0.85);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.09, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.82, roughness: 0.25 }));
    bell.position.set(0, 0.96, 0.92);
    this.cowTail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.72, 6), cowCream);
    this.cowTail.position.set(0, 1.02, -1.04);
    this.cowTail.rotation.x = 0.22;
    this.cowGroup.add(cowBody, hump, neckRope, bell, this.cowTail);

    for (const lx of [-0.34, 0.34]) {
      for (const lz of [-0.7, 0.7]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.64, 5, 8), cowCream);
        leg.position.set(lx, 0.41, lz);
        this.cowGroup.add(leg);
        this.cowLegs.push(leg);
      }
    }
    this.cowHead = new THREE.Group();
    this.cowHead.position.set(0, 1.4, 1.12);
    const chBox = new THREE.Mesh(getBeveledBoxGeometry(0.52, 0.5, 0.68, 0.14, 0.06), cowCoat);
    const snout = new THREE.Mesh(getBeveledBoxGeometry(0.34, 0.24, 0.22, 0.08, 0.03), snoutMat);
    snout.position.set(0, -0.09, 0.36);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eyeL.position.set(-0.24, 0.08, 0.14);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.24;
    this.cowEarL = new THREE.Mesh(getBeveledBoxGeometry(0.24, 0.11, 0.09, 0.04, 0.02), cowCoat);
    this.cowEarL.position.set(-0.34, 0.12, -0.06);
    this.cowEarR = this.cowEarL.clone();
    this.cowEarR.position.x = 0.34;
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.3, 6), blackMat);
    hornL.position.set(-0.22, 0.32, 0);
    hornL.rotation.z = 0.45;
    const hornR = hornL.clone();
    hornR.position.x = 0.22;
    hornR.rotation.z = -0.45;
    this.cowHead.add(chBox, snout, eyeL, eyeR, this.cowEarL, this.cowEarR, hornL, hornR);
    this.cowGroup.add(this.cowHead);
    this.cowGroup.position.set(this.cowX, gy, 10);
    this.cowGroup.rotation.y = -Math.PI / 2;
    this.root.add(this.cowGroup);

    // 5. Sculpted Waiting Mumbai Passenger at pickup curb waving arm ("Auto! Auto!")
    const passengerBuilt = buildSculptedHumanFigure({
      shirtColor: 0x0284c7,
      pantsColor: 0x1e293b,
      headgear: 'none',
      pose: 'standing_wave',
    });
    this.passengerGroup = passengerBuilt.group;
    this.passengerArmR = passengerBuilt.armR;
    const dest = SUBURB_STOPS[this.destIdx];
    this.passengerGroup.position.set(this.laneCenterX + 6.4, gy + 0.12, dest.z);
    this.passengerGroup.rotation.y = -Math.PI / 2;
    this.root.add(this.passengerGroup);
    void skinMat;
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

  public notifyHorn(x: number, z: number): void {
    if (this.disposed) return;
    // Scatter nearby road pigeons immediately with flap SFX
    let scatteredAny = false;
    for (const p of this.pigeons) {
      if (!p.flying && Math.hypot(x - p.group.position.x, z - p.group.position.z) < 18) {
        p.flying = true;
        p.flyT = 0;
        const awayAng = Math.atan2(p.group.position.x - x, p.group.position.z - z) + (Math.random() - 0.5) * 0.9;
        p.vx = Math.sin(awayAng) * (5.2 + Math.random() * 3.8);
        p.vy = 4.6 + Math.random() * 3.0;
        p.vz = Math.cos(awayAng) * (5.2 + Math.random() * 3.8);
        scatteredAny = true;
      }
    }
    if (scatteredAny && this.pigeonSoundCooldown <= 0) {
      this.pigeonSoundCooldown = 1.4;
      this.callbacks.onPigeonScatter?.();
    }

    // Cow moos and moves briskly toward roadside edge when honked at
    if (Math.hypot(x - this.cowGroup.position.x, z - this.cowGroup.position.z) < 16) {
      this.cowYieldTimer = 2.6;
      this.cowDir = this.cowX >= this.laneCenterX ? 1 : -1;
      this.cowGroup.rotation.y = this.cowDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.callbacks.onCowMoo?.();
    }

    // Nearby Mumbai traffic yields slightly outward in lane
    for (const a of this.traffic) {
      if (Math.hypot(x - a.group.position.x, z - a.group.position.z) < 15) {
        const push = a.laneX >= this.laneCenterX ? 0.55 : -0.55;
        a.group.position.x = THREE.MathUtils.clamp(a.laneX + push, this.laneCenterX - 4.2, this.laneCenterX + 4.2);
      }
    }
  }

  public getSpeedBreakerBump(x: number, z: number, speed: number): number {
    if (this.disposed || Math.abs(x - this.laneCenterX) > 6.5 || speed < 1.2) return 0;
    for (let i = 0; i < this.speedBreakerZs.length; i++) {
      const dz = Math.abs(z - this.speedBreakerZs[i]);
      if (dz < 1.15) {
        if (this.lastBreakerIdx !== i || this.elapsed - this.lastBreakerAt > 1.2) {
          this.lastBreakerIdx = i;
          this.lastBreakerAt = this.elapsed;
          this.callbacks.onSpeedBreaker?.();
          if (speed > 10 && this.modeActive) {
            this.rating = Math.max(2.5, this.rating - 0.25);
          }
        }
        return Math.cos((dz / 1.15) * (Math.PI / 2)) * 0.085 * Math.min(1.4, speed / 8);
      }
    }
    return 0;
  }

  public buyChaiBreak(): void {
    if (this.disposed) return;
    if (this.callbacks.onSpendCash && !this.callbacks.onSpendCash(10, 'Amrutulya Cutting Chai & Vada Pav')) {
      this.callbacks.onBanner('₹10 chahiye!', 'Chutta nahi hai — pehle ek sawaari drop karo!', 'alert');
      return;
    }
    this.callbacks.onChaiSip?.();
    this.callbacks.onBoostPlayer?.(35, 50);
    this.callbacks.onSpeakHindi('Kadak cutting chai! Ab full Josh se gaadi chalao!');
    this.callbacks.onBanner('Cutting Chai Break! (-₹10)', '+35 HP & +50 Stamina Boost at Amrutulya Naka', 'sunset');
  }

  public toggleReelMode(): boolean {
    this.reelMode = !this.reelMode;
    this.reelShotIdx = 0;
    this.reelShotTimer = 0;
    return this.reelMode;
  }

  public isReelModeActive(): boolean {
    return this.reelMode;
  }

  public getReelCameraPose(
    playerX: number,
    playerY: number,
    playerZ: number,
    heading: number,
  ): { pos: THREE.Vector3; lookAt: THREE.Vector3 } | null {
    if (!this.reelMode || this.disposed) return null;
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);
    const shot = this.reelShotIdx % 4;
    if (shot === 0) {
      // Low dramatic street passing shot
      return {
        pos: new THREE.Vector3(playerX + rx * 3.4 - fx * 2.2, playerY + 0.95, playerZ + rz * 3.4 - fz * 2.2),
        lookAt: new THREE.Vector3(playerX + fx * 3.5, playerY + 1.25, playerZ + fz * 3.5),
      };
    }
    if (shot === 1) {
      // Golden-hour sweeping crane overhead
      const sway = Math.sin(this.elapsed * 0.8) * 2.2;
      return {
        pos: new THREE.Vector3(playerX + sway + rx * 5.2, playerY + 6.2, playerZ - fz * 8.5),
        lookAt: new THREE.Vector3(playerX + fx * 6, playerY + 1.4, playerZ + fz * 6),
      };
    }
    if (shot === 2) {
      // Hero front-3/4 auto shot
      return {
        pos: new THREE.Vector3(playerX + fx * 5.6 + rx * 2.1, playerY + 1.45, playerZ + fz * 5.6 + rz * 2.1),
        lookAt: new THREE.Vector3(playerX, playerY + 1.1, playerZ),
      };
    }
    return null; // Shot 3 keeps crisp live cockpit POV!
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
      lastTipRs: this.lastTipRs,
      streakCount: this.streakCount,
      nightTariff: this.nightTariff,
      passengerQuote: this.passengerQuote,
      rating: Number(this.rating.toFixed(1)),
      nearChaiTapri: this.nearChaiTapri,
      reelMode: this.reelMode,
      reelShotLabel: REEL_SHOT_LABELS[this.reelShotIdx % REEL_SHOT_LABELS.length],
      splashAlpha: Number(this.splashAlpha.toFixed(2)),
      trainPassing: this.trainPassing,
    };
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    playerSpeed?: number;
    gameTimeHours?: number;
    weather?: string;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, playerX, playerZ, playerSpeed = 0, gameTimeHours = 17.35, weather = 'clear', isMainOutdoor } = params;
    this.elapsed += dt;
    if (this.pigeonSoundCooldown > 0) this.pigeonSoundCooldown -= dt;
    if (this.splashCooldown > 0) this.splashCooldown -= dt;
    this.splashAlpha = Math.max(0, this.splashAlpha - dt * 1.45);
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    const h = ((gameTimeHours % 24) + 24) % 24;
    this.nightTariff = h >= 21 || h < 5;
    const isNightOrRain = h >= 18 || h < 6 || weather === 'rain' || weather === 'storm';

    // Track Cinema Reel auto-cut timer
    if (this.reelMode) {
      this.reelShotTimer += dt;
      if (this.reelShotTimer > 4.2) {
        this.reelShotTimer = 0;
        this.reelShotIdx = (this.reelShotIdx + 1) % 4;
      }
    }

    // Track Chai Tapri proximity (Amrutulya at x = -66.8, z = -12)
    this.nearChaiTapri = Math.hypot(playerX - (this.laneCenterX + 4.8), playerZ + 12) < 10.5;

    // Monsoon puddle visibility, shimmer & splash bursts
    const puddleTargetOp = weather === 'rain' || weather === 'storm' ? 0.65 : 0.28;
    for (const pud of this.puddles) {
      (pud.mesh.material as THREE.MeshPhysicalMaterial).opacity = puddleTargetOp;
      if (
        this.splashCooldown <= 0 &&
        Math.abs(playerSpeed) > 3.5 &&
        Math.hypot(playerX - pud.x, playerZ - pud.z) < pud.r + 1.0
      ) {
        this.splashCooldown = 0.85;
        this.splashAlpha = Math.min(0.85, 0.42 + Math.abs(playerSpeed) * 0.03);
        this.callbacks.onWaterSplash?.();
        const gy = this.getSurfaceHeight(playerX, playerZ) + 0.25;
        for (const sp of this.splashParticles) {
          sp.life = 0.65 + Math.random() * 0.35;
          sp.mesh.visible = true;
          sp.mesh.position.set(playerX + (Math.random() - 0.5) * 1.4, gy, playerZ + (Math.random() - 0.5) * 1.4);
          const ang = Math.random() * Math.PI * 2;
          sp.vx = Math.cos(ang) * (1.8 + Math.random() * 3.0);
          sp.vy = 2.6 + Math.random() * 3.2;
          sp.vz = Math.sin(ang) * (1.8 + Math.random() * 3.0);
        }
      }
    }
    for (const sp of this.splashParticles) {
      if (sp.life > 0) {
        sp.life -= dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 9.2 * dt;
        if (sp.life <= 0) sp.mesh.visible = false;
      }
    }

    // Animate wind-swaying laundry sheets & buntings
    for (const lm of this.laundryMeshes) {
      lm.mesh.rotation.z = Math.sin(this.elapsed * 2.8 + lm.phase) * 0.14;
    }
    for (let i = 0; i < this.buntingLines.length; i++) {
      this.buntingLines[i].rotation.x = Math.sin(this.elapsed * 2.1 + i) * 0.06;
    }

    // Night streetlamp warm flicker
    for (let i = 0; i < this.nightLampMats.length; i++) {
      const flicker = isNightOrRain ? (Math.sin(this.elapsed * 11 + i * 3) > -0.82 ? 0xfde047 : 0xca8a04) : 0x94a3b8;
      this.nightLampMats[i].color.setHex(flicker);
    }

    // Golden-hour drifting dust motes
    this.dustPoints.position.y = Math.sin(this.elapsed * 0.45) * 0.35;

    // Mumbai Local Train rushing across the overpass bridge
    this.trainX += 14.5 * dt;
    if (this.trainX > 36) {
      this.trainX = -190;
      this.trainHornPlayed = false;
    }
    this.trainGroup.position.x = this.trainX;
    this.trainPassing = this.trainX > -115 && this.trainX < -30;
    if (this.trainPassing && !this.trainHornPlayed && Math.hypot(playerX - this.laneCenterX, playerZ - 59) < 88) {
      this.trainHornPlayed = true;
      this.callbacks.onTrainHorn?.();
    }

    // 1. Animate Road Pigeons pecking and exploding into flight when player approaches
    let scatteredNow = false;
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
          scatteredNow = true;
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
    if (scatteredNow && this.pigeonSoundCooldown <= 0) {
      this.pigeonSoundCooldown = 1.6;
      this.callbacks.onPigeonScatter?.();
    }

    // 2. Mumbai Suburb Lane Traffic (Autos, Scooter, 3D-Driver Truck)
    for (const a of this.traffic) {
      a.z += a.dir * a.speed * dt;
      if (a.z > 62) a.z = -62;
      if (a.z < -62) a.z = 62;
      a.group.position.z = a.z;
      a.group.position.x += (a.laneX - a.group.position.x) * (1 - Math.exp(-1.5 * dt));
    }

    // 3. Textured Indian Cow Crossing Street (yields faster when honked at!)
    const cowSpd = this.cowYieldTimer > 0 ? 2.65 : 0.95;
    if (this.cowYieldTimer > 0) this.cowYieldTimer -= dt;
    this.cowX += this.cowDir * cowSpd * dt;
    if (this.cowX < -78.5) {
      this.cowDir = 1;
      this.cowGroup.rotation.y = Math.PI / 2;
    } else if (this.cowX > -69.5) {
      this.cowDir = -1;
      this.cowGroup.rotation.y = -Math.PI / 2;
    }
    this.cowGroup.position.x = this.cowX;
    const cw = Math.sin(this.elapsed * (3.8 * (cowSpd / 0.95)));
    this.cowLegs[0].rotation.x = cw * 0.25;
    this.cowLegs[1].rotation.x = -cw * 0.25;
    this.cowLegs[2].rotation.x = -cw * 0.25;
    this.cowLegs[3].rotation.x = cw * 0.25;
    this.cowHead.rotation.x = Math.sin(this.elapsed * 2.0) * 0.1;
    this.cowTail.rotation.z = Math.sin(this.elapsed * 4.2) * 0.28;
    this.cowEarL.rotation.z = Math.sin(this.elapsed * 6.0) * 0.14;
    this.cowEarR.rotation.z = -Math.sin(this.elapsed * 6.0) * 0.14;

    // Animate waving Mumbai passenger arm at current destination pickup curb
    this.passengerArmR.rotation.z = -0.35 + Math.sin(this.elapsed * 6.5) * 0.48;

    // 4. Live Meter Down Fare Counting (1.5x Night Tariff!) & Drop-Off + Chutta/Rating Tip
    if (this.modeActive) {
      this.stopRing.rotation.z += dt * 2.5;
      if (this.hasLastPos) {
        const stepDist = Math.hypot(playerX - this.lastX, playerZ - this.lastZ);
        if (stepDist > 0.05 && stepDist < 8) {
          const stepKm = stepDist * 0.04;
          const mult = this.nightTariff ? 1.5 : 1.0;
          this.tripKm += stepKm;
          this.fareRs += stepKm * 18.0 * mult;
        }
      }
      this.lastX = playerX;
      this.lastZ = playerZ;
      this.hasLastPos = true;

      const dest = SUBURB_STOPS[this.destIdx % SUBURB_STOPS.length];
      if (Math.hypot(playerX - dest.x, playerZ - dest.z) < 5.5) {
        this.streakCount += 1;
        const ratingBonus = Math.round((this.rating - 2.5) * 8);
        const chuttaBonus = Math.min(60, 10 + this.streakCount * 5 + Math.max(0, ratingBonus));
        this.lastTipRs = chuttaBonus;
        const payout = Math.round(this.fareRs) + chuttaBonus;
        this.ridesCompleted += 1;
        this.totalMeterEarnings += payout;
        this.callbacks.onMeterDing?.();
        this.callbacks.onAddCash(payout, `Auto Fare (${this.rating.toFixed(1)}★) + ₹${chuttaBonus} Tip`);
        this.callbacks.onSpeakHindi(`Shabaash! ${this.rating.toFixed(1)} star rating! ${payout} rupaye aur ${chuttaBonus} tip mila!`);
        this.callbacks.onBanner(
          `Drop-off Complete! +₹${payout} (${this.rating.toFixed(1)}★)`,
          `Tip ₹${chuttaBonus} • ${this.nightTariff ? 'Night 1.5x' : 'Day'} • Streak ${this.streakCount}x`,
          'neon',
        );

        this.destIdx = (this.destIdx + 1) % SUBURB_STOPS.length;
        const nextStop = SUBURB_STOPS[this.destIdx];
        const ngy = this.getSurfaceHeight(nextStop.x, nextStop.z);
        this.stopBeacon.position.set(nextStop.x, ngy, nextStop.z);
        this.passengerGroup.position.set(this.laneCenterX + 6.4, ngy + 0.12, nextStop.z);
        this.passengerQuote = PASSENGER_QUOTES[this.ridesCompleted % PASSENGER_QUOTES.length];
        this.rating = 5.0;
        this.fareRs = this.nightTariff ? 37.5 : 25.0;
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
      if (m.geometry && !m.geometry.userData?.__sharedCachedGeo) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
  }
}
