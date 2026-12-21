import * as THREE from 'three';

export const MELA_PARK_ANCHOR = { x: 46, z: -48, yaw: 0 };

export type MelaRideId =
  | 'ferris'
  | 'pirate'
  | 'breakdance'
  | 'coaster'
  | 'carousel'
  | 'droptower';

export type MelaSpeedMode = 'slow' | 'normal' | 'turbo';

export interface MelaParkUiState {
  activeRide: MelaRideId | null;
  activeRideLabel: string | null;
  speedMode: MelaSpeedMode;
  balloonsPopped: number;
  bounceActive: boolean;
}

const RIDE_LABELS: Record<MelaRideId, string> = {
  ferris: 'Giant Ferris Wheel',
  pirate: 'Pirate Ship (Naav)',
  breakdance: 'Break Dance Ride',
  coaster: 'Neon Roller Coaster',
  carousel: 'Golden Carousel',
  droptower: 'Sky Drop Tower',
};

interface CarouselHorse {
  group: THREE.Group;
  phase: number;
}

interface BalloonTarget {
  mesh: THREE.Mesh;
  baseY: number;
  phase: number;
  alive: boolean;
  respawnTimer: number;
}

interface SplashDrop {
  x: number;
  y: number;
  z: number;
  vy: number;
  life: number;
}

export class MelaJhulaPark {
  private readonly root = new THREE.Group();
  private readonly parkGroup = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;

  private elapsed = 0;
  private disposed = false;
  private speedMode: MelaSpeedMode = 'normal';
  private activeRide: MelaRideId | null = null;
  private balloonsPopped = 0;
  private bounceTimer = 0;

  // Ride animated pivots
  private ferrisWheel!: THREE.Group;
  private ferrisGondolas: THREE.Group[] = [];
  private piratePivot!: THREE.Group;
  private breakDanceMain!: THREE.Group;
  private breakDanceArms: THREE.Group[] = [];
  private coasterCurve!: THREE.CatmullRomCurve3;
  private coasterCars: THREE.Group[] = [];
  private coasterProgress = 0;
  private carouselSpin!: THREE.Group;
  private carouselHorses: CarouselHorse[] = [];
  private dropCarriage!: THREE.Group;
  private dropPhase: 'climb' | 'hold' | 'fall' | 'rest' = 'climb';
  private dropTimer = 0;
  private dropY = 1.6;
  private discoBeamA!: THREE.Mesh;
  private discoBeamB!: THREE.Mesh;
  private waterSlideMat!: THREE.MeshStandardMaterial;
  private trampolinePad!: THREE.Mesh;

  // Balloon stall mini-game
  private readonly balloons: BalloonTarget[] = [];
  private readonly splashDrops: SplashDrop[] = [];
  private splashPosAttr!: THREE.BufferAttribute;

  // Camera tracking helpers
  private readonly _worldPos = new THREE.Vector3();
  private readonly _lookPos = new THREE.Vector3();
  private readonly ownedTextures: THREE.Texture[] = [];

  constructor(
    worldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
  ) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.root.name = 'mela_jhula_park_system';
    this.root.add(this.parkGroup);
    this.worldGroup.add(this.root);

    this.buildMelaGroundAndLights();
    this.buildFerrisWheel();
    this.buildPirateShip();
    this.buildBreakDanceRide();
    this.buildRollerCoaster();
    this.buildCarousel();
    this.buildDropTower();
    this.buildMelaStallsAndExtras();
  }

  private createBannerTex(title: string, sub: string, bg: string, fg: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = fg;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(sub, 256, 92);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.ownedTextures.push(tex);
    return tex;
  }

  private buildMelaGroundAndLights(): void {
    const gy = this.getSurfaceHeight(MELA_PARK_ANCHOR.x, MELA_PARK_ANCHOR.z);
    this.parkGroup.position.set(MELA_PARK_ANCHOR.x, gy, MELA_PARK_ANCHOR.z);
    this.parkGroup.name = 'bharat_mela_jhula_park';

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x262b3d,
      roughness: 0.85,
      metalness: 0.08,
    });
    const borderMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.36,
      metalness: 0.65,
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(56, 0.24, 48), groundMat);
    deck.position.y = 0.12;
    deck.receiveShadow = true;
    this.parkGroup.add(deck);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(56.6, 0.18, 48.6), borderMat);
    trim.position.y = 0.09;
    this.parkGroup.add(trim);

    // Entrance Arch Sign
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 });
    for (const sx of [-6.4, 6.4]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 7.6, 8), poleMat);
      p.position.set(sx, 3.8, 22.8);
      this.parkGroup.add(p);
    }
    const signTex = this.createBannerTex(
      'BHARAT MELA • JHULA PARK',
      'FERRIS • PIRATE • COASTER • BREAK DANCE • DROP',
      '#1e1033',
      '#fde047',
    );
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(13.6, 2.2, 0.36),
      [
        poleMat,
        poleMat,
        poleMat,
        poleMat,
        new THREE.MeshBasicMaterial({ map: signTex }),
        new THREE.MeshBasicMaterial({ map: signTex }),
      ],
    );
    sign.position.set(0, 7.6, 22.8);
    this.parkGroup.add(sign);

    // Festive Overhead String Bulb Garlands
    const bulbGeo = new THREE.SphereGeometry(0.18, 8, 6);
    const bulbColors = [0xfef08a, 0xf43f5e, 0x22d3ee, 0x34d399, 0xfb923c];
    for (let row = 0; row < 3; row++) {
      const z = -12 + row * 12;
      for (let i = -10; i <= 10; i++) {
        const bx = i * 2.3;
        const by = 7.4 - Math.cos((i / 10) * Math.PI * 0.5) * 0.65;
        const bulb = new THREE.Mesh(
          bulbGeo,
          new THREE.MeshBasicMaterial({ color: bulbColors[(Math.abs(i) + row) % bulbColors.length] }),
        );
        bulb.position.set(bx, by, z);
        this.parkGroup.add(bulb);
      }
    }

    // Bright festival park ambient point lights
    const l1 = new THREE.PointLight(0xfde047, 2.4, 48, 1.2);
    l1.position.set(-12, 10, 4);
    const l2 = new THREE.PointLight(0xf472b6, 2.4, 48, 1.2);
    l2.position.set(14, 10, -4);
    this.parkGroup.add(l1, l2);
  }

  private buildFerrisWheel(): void {
    const g = new THREE.Group();
    g.position.set(-14, 0.24, -10);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.28 });
    const neonRimMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const gondolaCols = [0xf43f5e, 0xfbbf24, 0x10b981, 0x3b82f6, 0xa855f7, 0xf97316];

    // Twin A-frame support legs
    for (const sz of [-1.8, 1.8]) {
      for (const tilt of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 13.8, 8), frameMat);
        leg.position.set(Math.sin(tilt) * 4.2, 6.6, sz);
        leg.rotation.z = -tilt;
        g.add(leg);
      }
    }

    this.ferrisWheel = new THREE.Group();
    this.ferrisWheel.position.set(0, 12.6, 0);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.26, 10, 40), neonRimMat);
    this.ferrisWheel.add(rim);
    const rimBack = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.2, 8, 40), frameMat);
    rimBack.position.z = -1.6;
    this.ferrisWheel.add(rimBack);
    const rimFront = rimBack.clone();
    rimFront.position.z = 1.6;
    this.ferrisWheel.add(rimFront);

    const count = 12;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 19.2, 6), frameMat);
      spoke.rotation.z = ang;
      this.ferrisWheel.add(spoke);

      const podPivot = new THREE.Group();
      podPivot.position.set(Math.cos(ang) * 9.6, Math.sin(ang) * 9.6, 0);

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.35, 1.85),
        new THREE.MeshStandardMaterial({
          color: gondolaCols[i % gondolaCols.length],
          roughness: 0.35,
          metalness: 0.25,
        }),
      );
      cabin.position.y = -0.8;
      podPivot.add(cabin);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.48, 4), frameMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 0.08;
      podPivot.add(roof);

      this.ferrisWheel.add(podPivot);
      this.ferrisGondolas.push(podPivot);
    }

    g.add(this.ferrisWheel);
    this.parkGroup.add(g);
  }

  private buildPirateShip(): void {
    const g = new THREE.Group();
    g.position.set(14, 0.24, 6);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.32 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72, metalness: 0.08 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.2 });

    // A-frame towers
    for (const sx of [-3.4, 3.4]) {
      for (const tilt of [-0.34, 0.34]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 10.6, 8), steelMat);
        leg.position.set(sx, 5.0, Math.sin(tilt) * 3.0);
        leg.rotation.x = tilt;
        g.add(leg);
      }
    }

    this.piratePivot = new THREE.Group();
    this.piratePivot.position.set(0, 9.6, 0);

    for (const sx of [-2.4, 2.4]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.6, 6), steelMat);
      arm.position.set(sx, -3.8, 0);
      this.piratePivot.add(arm);
    }

    // Curved Pirate Hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.8, 2.6), woodMat);
    hull.position.y = -7.6;
    this.piratePivot.add(hull);

    for (const endX of [-4.0, 4.0]) {
      const prow = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 6), goldMat);
      prow.rotation.z = endX > 0 ? -Math.PI * 0.42 : Math.PI * 0.42;
      prow.position.set(endX, -6.7, 0);
      this.piratePivot.add(prow);
    }

    const trim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.22, 2.75), goldMat);
    trim.position.y = -6.75;
    this.piratePivot.add(trim);

    g.add(this.piratePivot);
    this.parkGroup.add(g);
  }

  private buildBreakDanceRide(): void {
    const g = new THREE.Group();
    g.position.set(-14, 0.24, 11);

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x312e81,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.35,
      roughness: 0.32,
      metalness: 0.45,
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.14 });
    const podCols = [0xf43f5e, 0x22d3ee, 0xfacc15, 0x10b981];

    const platform = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.6, 0.65, 24), floorMat);
    platform.position.y = 0.32;
    g.add(platform);

    this.breakDanceMain = new THREE.Group();
    this.breakDanceMain.position.y = 0.72;

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.8, 12), chromeMat);
    hub.position.y = 0.9;
    this.breakDanceMain.add(hub);

    const discoTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xf472b6 }),
    );
    discoTop.position.y = 2.25;
    this.breakDanceMain.add(discoTop);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const armPivot = new THREE.Group();
      armPivot.position.set(Math.cos(ang) * 3.8, 0.35, Math.sin(ang) * 3.8);

      const spoke = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 0.35), chromeMat);
      spoke.position.set(-Math.cos(ang) * 1.9, 0.2, -Math.sin(ang) * 1.9);
      spoke.rotation.y = -ang;
      this.breakDanceMain.add(spoke);

      for (let j = 0; j < 2; j++) {
        const subAng = j * Math.PI;
        const pod = new THREE.Mesh(
          new THREE.BoxGeometry(1.25, 0.95, 1.25),
          new THREE.MeshStandardMaterial({
            color: podCols[(i + j) % podCols.length],
            roughness: 0.3,
            metalness: 0.35,
          }),
        );
        pod.position.set(Math.cos(subAng) * 1.1, 0.55, Math.sin(subAng) * 1.1);
        armPivot.add(pod);
      }

      this.breakDanceMain.add(armPivot);
      this.breakDanceArms.push(armPivot);
    }

    g.add(this.breakDanceMain);
    this.parkGroup.add(g);
  }

  private buildRollerCoaster(): void {
    const g = new THREE.Group();
    g.position.set(0, 0.24, -14);

    // Closed twisting elevated neon loop
    const pts = [
      new THREE.Vector3(-12, 2.5, 4),
      new THREE.Vector3(-6, 7.8, 0),
      new THREE.Vector3(0, 10.2, -4.5),
      new THREE.Vector3(8, 6.4, -2),
      new THREE.Vector3(14, 3.2, 3.5),
      new THREE.Vector3(6, 5.2, 7.2),
      new THREE.Vector3(-4, 2.8, 7.6),
    ];
    this.coasterCurve = new THREE.CatmullRomCurve3(pts, true);

    const trackGeo = new THREE.TubeGeometry(this.coasterCurve, 96, 0.28, 8, true);
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.28,
    });
    g.add(new THREE.Mesh(trackGeo, trackMat));

    // Support pillars grounded at y = 0
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
    for (const p of pts) {
      const h = p.y;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, h, 8), pillarMat);
      col.position.set(p.x, h * 0.5, p.z);
      g.add(col);
    }

    // 3-Car Glowing Roller Coaster Train
    const carCols = [0xfbbf24, 0x22d3ee, 0xf97316];
    for (let i = 0; i < 3; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.9, 2.15),
        new THREE.MeshStandardMaterial({ color: carCols[i], roughness: 0.25, metalness: 0.45 }),
      );
      body.position.y = 0.62;
      car.add(body);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.16), pillarMat);
      bar.position.set(0, 1.15, 0.4);
      car.add(bar);
      g.add(car);
      this.coasterCars.push(car);
    }

    this.parkGroup.add(g);
  }

  private buildCarousel(): void {
    const g = new THREE.Group();
    g.position.set(0, 0.24, 9);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b851, metalness: 0.88, roughness: 0.2 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.2, 0.45, 24), creamMat);
    base.position.y = 0.22;
    g.add(base);

    this.carouselSpin = new THREE.Group();
    this.carouselSpin.position.y = 0.45;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 4.6, 12), goldMat);
    pole.position.y = 2.3;
    this.carouselSpin.add(pole);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.4, 16), redMat);
    roof.position.y = 5.4;
    this.carouselSpin.add(roof);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.14, 8, 28), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 4.25;
    this.carouselSpin.add(rim);

    // 8 Bobbing 3D Horses
    const horseCols = [0xf8fafc, 0xd97706, 0xfbbf24, 0x92400e];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const hx = Math.cos(ang) * 3.5;
      const hz = Math.sin(ang) * 3.5;

      const brassRod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.1, 6), goldMat);
      brassRod.position.set(hx, 2.1, hz);
      this.carouselSpin.add(brassRod);

      const hGroup = new THREE.Group();
      hGroup.position.set(hx, 1.4, hz);
      hGroup.rotation.y = -ang;

      const hMat = new THREE.MeshStandardMaterial({ color: horseCols[i % horseCols.length], roughness: 0.4 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 1.05), hMat);
      hGroup.add(body);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.3), hMat);
      neck.position.set(0, 0.36, 0.42);
      neck.rotation.x = 0.4;
      hGroup.add(neck);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.42), hMat);
      head.position.set(0, 0.58, 0.62);
      hGroup.add(head);

      this.carouselSpin.add(hGroup);
      this.carouselHorses.push({ group: hGroup, phase: i * 0.85 });
    }

    g.add(this.carouselSpin);
    this.parkGroup.add(g);
  }

  private buildDropTower(): void {
    const g = new THREE.Group();
    g.position.set(17, 0.24, -10);

    const towerMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.28 });
    const neonMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    const spine = new THREE.Mesh(new THREE.BoxGeometry(1.5, 22, 1.5), towerMat);
    spine.position.y = 11;
    g.add(spine);

    for (const sx of [-0.78, 0.78]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 21, 0.14), neonMat);
      strip.position.set(sx, 11, 0.78);
      g.add(strip);
    }

    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.2, 8), neonMat);
    crown.position.y = 23.1;
    g.add(crown);

    this.dropCarriage = new THREE.Group();
    this.dropCarriage.position.y = this.dropY;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.42, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.5 }),
    );
    ring.rotation.x = Math.PI / 2;
    this.dropCarriage.add(ring);
    g.add(this.dropCarriage);

    this.parkGroup.add(g);
  }

  private buildMelaStallsAndExtras(): void {
    // 1. Balloon Shooting Stall + Poppable Targets
    const stall = new THREE.Group();
    stall.position.set(-2, 0.24, 18.8);
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.25, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 }),
    );
    counter.position.y = 0.62;
    stall.add(counter);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.3, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 }),
    );
    roof.position.y = 3.2;
    stall.add(roof);

    const balloonCols = [0xef4444, 0x3b82f6, 0x22c55e, 0xeab308, 0xa855f7, 0xf97316];
    for (let i = 0; i < 6; i++) {
      const bm = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 10),
        new THREE.MeshStandardMaterial({ color: balloonCols[i], roughness: 0.25 }),
      );
      bm.position.set(-2.0 + i * 0.8, 2.05, -0.4);
      stall.add(bm);
      this.balloons.push({ mesh: bm, baseY: 2.05, phase: i * 1.1, alive: true, respawnTimer: 0 });
    }
    this.parkGroup.add(stall);

    // 2. Golgappa / Chaat Cart
    const cart = new THREE.Group();
    cart.position.set(7.6, 0.24, 18.2);
    const cartBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.2, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 }),
    );
    cartBody.position.y = 0.85;
    cart.add(cartBody);
    const umbrella = new THREE.Mesh(
      new THREE.ConeGeometry(1.9, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 }),
    );
    umbrella.position.y = 2.65;
    cart.add(umbrella);
    this.parkGroup.add(cart);

    // 3. Trampoline Bounce Pad
    this.trampolinePad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.55, 0.36, 20),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.3, roughness: 0.55 }),
    );
    this.trampolinePad.position.set(-10.5, 0.42, 19.5);
    this.parkGroup.add(this.trampolinePad);

    // 4. Mini Water Slide & Splash Pool
    const poolGroup = new THREE.Group();
    poolGroup.position.set(22, 0.24, 16);
    const poolWater = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 3.8, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.82 }),
    );
    poolWater.position.y = 0.16;
    poolGroup.add(poolWater);

    const slideCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, 5.2, -3.2),
      new THREE.Vector3(-1.2, 3.4, -1.2),
      new THREE.Vector3(0.9, 1.8, 0.2),
      new THREE.Vector3(0, 0.4, 1.2),
    ]);
    this.waterSlideMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.18,
    });
    const slideMesh = new THREE.Mesh(new THREE.TubeGeometry(slideCurve, 28, 0.65, 10, false), this.waterSlideMat);
    poolGroup.add(slideMesh);

    // Splash particles above pool
    const sCount = 24;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      this.splashDrops.push({
        x: (Math.random() - 0.5) * 1.4,
        y: 0.4 + Math.random() * 1.2,
        z: 1.0 + (Math.random() - 0.5) * 1.2,
        vy: 1.2 + Math.random() * 1.8,
        life: Math.random(),
      });
      sPos[i * 3] = this.splashDrops[i].x;
      sPos[i * 3 + 1] = this.splashDrops[i].y;
      sPos[i * 3 + 2] = this.splashDrops[i].z;
    }
    const sGeo = new THREE.BufferGeometry();
    this.splashPosAttr = new THREE.BufferAttribute(sPos, 3);
    sGeo.setAttribute('position', this.splashPosAttr);
    poolGroup.add(
      new THREE.Points(
        sGeo,
        new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.34, transparent: true, opacity: 0.85 }),
      ),
    );
    this.parkGroup.add(poolGroup);

    // 5. Rotating Disco Stage Beams
    const beamGeo = new THREE.ConeGeometry(2.6, 11, 14, 1, true);
    this.discoBeamA = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.18, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    this.discoBeamA.position.set(-14, 5.8, 11);
    this.discoBeamB = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.18, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    this.discoBeamB.position.set(-14, 5.8, 11);
    this.parkGroup.add(this.discoBeamA, this.discoBeamB);
  }

  public setRide(ride: MelaRideId | null): void {
    this.activeRide = ride;
  }

  public cycleSpeedMode(): MelaSpeedMode {
    this.speedMode = this.speedMode === 'slow' ? 'normal' : this.speedMode === 'normal' ? 'turbo' : 'slow';
    return this.speedMode;
  }

  public popNextBalloon(): number {
    const alive = this.balloons.find((b) => b.alive);
    if (alive) {
      alive.alive = false;
      alive.mesh.visible = false;
      alive.respawnTimer = 4.0;
      this.balloonsPopped += 1;
    }
    return this.balloonsPopped;
  }

  public triggerTrampolineBounce(): void {
    this.bounceTimer = 1.25;
  }

  public getRideCameraPose(): { pos: THREE.Vector3; lookAt: THREE.Vector3 } | null {
    if (!this.activeRide) return null;

    if (this.activeRide === 'ferris' && this.ferrisGondolas[0]) {
      this.ferrisGondolas[0].getWorldPosition(this._worldPos);
      this._worldPos.y -= 0.4;
      this._worldPos.z += 2.6;
      this.ferrisWheel.getWorldPosition(this._lookPos);
      this._lookPos.y -= 1.0;
      this._lookPos.z -= 8;
      return { pos: this._worldPos, lookAt: this._lookPos };
    }

    if (this.activeRide === 'pirate') {
      this.piratePivot.getWorldPosition(this._worldPos);
      const ang = this.piratePivot.rotation.x;
      this._worldPos.y -= Math.cos(ang) * 6.4;
      this._worldPos.z += Math.sin(ang) * 6.4 + 3.2;
      this._lookPos.set(MELA_PARK_ANCHOR.x + 14, this.parkGroup.position.y + 4, MELA_PARK_ANCHOR.z - 8);
      return { pos: this._worldPos, lookAt: this._lookPos };
    }

    if (this.activeRide === 'coaster' && this.coasterCars[0]) {
      this.coasterCars[0].getWorldPosition(this._worldPos);
      this._worldPos.y += 1.65;
      const ahead = (this.coasterProgress + 0.06) % 1;
      const nextPt = this.coasterCurve.getPointAt(ahead);
      this._lookPos.set(
        this.parkGroup.position.x + nextPt.x,
        this.parkGroup.position.y + 0.24 + nextPt.y + 0.5,
        this.parkGroup.position.z - 14 + nextPt.z,
      );
      return { pos: this._worldPos, lookAt: this._lookPos };
    }

    if (this.activeRide === 'breakdance' && this.breakDanceArms[0]) {
      this.breakDanceArms[0].getWorldPosition(this._worldPos);
      this._worldPos.y += 2.1;
      this._lookPos.set(this.parkGroup.position.x - 14, this.parkGroup.position.y + 2.5, this.parkGroup.position.z + 11);
      return { pos: this._worldPos, lookAt: this._lookPos };
    }

    if (this.activeRide === 'carousel' && this.carouselHorses[0]) {
      this.carouselHorses[0].group.getWorldPosition(this._worldPos);
      this._worldPos.y += 1.8;
      this._lookPos.set(this.parkGroup.position.x, this.parkGroup.position.y + 2.5, this.parkGroup.position.z + 9);
      return { pos: this._worldPos, lookAt: this._lookPos };
    }

    if (this.activeRide === 'droptower') {
      this.dropCarriage.getWorldPosition(this._worldPos);
      this._worldPos.y += 1.2;
      this._worldPos.z += 5.2;
      this._lookPos.set(this.parkGroup.position.x, this.parkGroup.position.y + 5.0, this.parkGroup.position.z + 4);
      return { pos: this._worldPos, lookAt: this._lookPos };
    }

    return null;
  }

  public getUiState(): MelaParkUiState {
    return {
      activeRide: this.activeRide,
      activeRideLabel: this.activeRide ? RIDE_LABELS[this.activeRide] : null,
      speedMode: this.speedMode,
      balloonsPopped: this.balloonsPopped,
      bounceActive: this.bounceTimer > 0,
    };
  }

  public update(params: { dt: number; isMainOutdoor: boolean }): void {
    if (this.disposed) return;
    const { dt, isMainOutdoor } = params;
    this.elapsed += dt;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    const mult = this.speedMode === 'slow' ? 0.5 : this.speedMode === 'turbo' ? 1.95 : 1.0;

    // 1. Giant Ferris Wheel + upright counter-rotating gondolas
    this.ferrisWheel.rotation.z += dt * 0.24 * mult;
    for (const g of this.ferrisGondolas) {
      g.rotation.z = -this.ferrisWheel.rotation.z;
    }

    // 2. Pirate Ship pendulum swing
    this.piratePivot.rotation.x = Math.sin(this.elapsed * 1.15 * mult) * 0.92;

    // 3. Break Dance dual-axis spin
    this.breakDanceMain.rotation.y += dt * 1.35 * mult;
    for (let i = 0; i < this.breakDanceArms.length; i++) {
      this.breakDanceArms[i].rotation.y -= dt * (2.6 + (i % 2) * 0.8) * mult;
    }

    // 4. Roller Coaster train racing along spline curve
    this.coasterProgress = (this.coasterProgress + dt * 0.085 * mult) % 1;
    for (let i = 0; i < this.coasterCars.length; i++) {
      const t = (this.coasterProgress - i * 0.035 + 1) % 1;
      const p = this.coasterCurve.getPointAt(t);
      const tangent = this.coasterCurve.getTangentAt(t);
      const car = this.coasterCars[i];
      car.position.copy(p);
      car.lookAt(p.x + tangent.x, p.y + tangent.y, p.z + tangent.z);
    }

    // 5. Carousel rotation & bobbing horses
    this.carouselSpin.rotation.y += dt * 0.72 * mult;
    for (const h of this.carouselHorses) {
      h.group.position.y = 1.4 + Math.sin(this.elapsed * 2.8 * mult + h.phase) * 0.42;
    }

    // 6. Drop Tower state machine (climb -> hold -> thrilling free fall -> bounce)
    this.dropTimer += dt * mult;
    if (this.dropPhase === 'climb') {
      this.dropY = Math.min(19.2, this.dropY + dt * 4.2 * mult);
      if (this.dropY >= 19.2) {
        this.dropPhase = 'hold';
        this.dropTimer = 0;
      }
    } else if (this.dropPhase === 'hold') {
      if (this.dropTimer >= 1.6) {
        this.dropPhase = 'fall';
        this.dropTimer = 0;
      }
    } else if (this.dropPhase === 'fall') {
      this.dropY = Math.max(1.6, this.dropY - dt * 21.0 * mult);
      if (this.dropY <= 1.6) {
        this.dropPhase = 'rest';
        this.dropTimer = 0;
      }
    } else {
      if (this.dropTimer >= 1.8) {
        this.dropPhase = 'climb';
        this.dropTimer = 0;
      }
    }
    this.dropCarriage.position.y = this.dropY;

    // 7. Disco sweeping beams
    this.discoBeamA.rotation.z = Math.sin(this.elapsed * 1.4) * 0.45;
    this.discoBeamA.rotation.x = Math.cos(this.elapsed * 1.1) * 0.35;
    this.discoBeamB.rotation.z = -Math.sin(this.elapsed * 1.2) * 0.45;
    this.discoBeamB.rotation.x = Math.sin(this.elapsed * 0.9) * 0.35;

    // 8. Balloon stall targets float & respawn
    for (const b of this.balloons) {
      if (b.alive) {
        b.mesh.position.y = b.baseY + Math.sin(this.elapsed * 2.4 + b.phase) * 0.14;
      } else {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) {
          b.alive = true;
          b.mesh.visible = true;
        }
      }
    }

    // 9. Trampoline bounce animation
    if (this.bounceTimer > 0) {
      this.bounceTimer -= dt;
      this.trampolinePad.scale.set(1, 0.7 + Math.abs(Math.sin(this.elapsed * 16)) * 0.5, 1);
    } else {
      this.trampolinePad.scale.set(1, 1, 1);
    }

    // 10. Water slide splash particles
    const arr = this.splashPosAttr.array as Float32Array;
    for (let i = 0; i < this.splashDrops.length; i++) {
      const s = this.splashDrops[i];
      s.life += dt;
      s.y += s.vy * dt;
      s.vy -= 4.2 * dt;
      if (s.y <= 0.25 || s.life > 1.0) {
        s.life = 0;
        s.y = 0.35;
        s.vy = 1.6 + Math.random() * 1.6;
      }
      arr[i * 3] = s.x;
      arr[i * 3 + 1] = s.y;
      arr[i * 3 + 2] = s.z;
    }
    this.splashPosAttr.needsUpdate = true;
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
