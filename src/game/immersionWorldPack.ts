import * as THREE from 'three';

export interface ImmersionCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onAddRespect: (amount: number) => void;
  onTeleportTo: (x: number, y: number, z: number, heading: number) => void;
  onActivateWingsuit: (x: number, y: number, z: number, heading: number, launchVy: number) => void;
  onVoiceNews: (line: string) => void;
  onBurst: (x: number, y: number, z: number, count: number, colorHex: number, speed: number) => void;
  onPopup: (text: string, tone: 'gold' | 'cyan' | 'alert' | 'cash') => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onPlaySfx: (kind: 'ring' | 'news' | 'smash' | 'boost' | 'chime') => void;
  onSaveCareer: () => void;
}

export interface ImmersionSaveData {
  stallsSmashed: number;
  bestCourseTimes: Record<string, number>;
}

interface StreetStall {
  id: number;
  kind: 'chai' | 'fruit' | 'flower' | 'crates';
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
  broken: boolean;
  respawnTimer: number;
}

interface DebrisPiece {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  life: number;
  maxLife: number;
  color: number;
}

interface LaunchPad {
  id: string;
  label: string;
  courseId: string;
  liftX: number;
  liftZ: number;
  roofX: number;
  roofY: number;
  roofZ: number;
  heading: number;
}

interface AerialCourse {
  id: string;
  name: string;
  rings: Array<{ x: number; y: number; z: number }>;
  rewardCash: number;
}

interface DynamicBillboard {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  tex: THREE.CanvasTexture;
}

const LAUNCH_PADS: LaunchPad[] = [
  {
    id: 'skyline_spire',
    label: 'Antilia Skydeck Jump',
    courseId: 'skyline_canyon',
    liftX: 6,
    liftZ: -16,
    roofX: 6,
    roofY: 32,
    roofZ: -20,
    heading: 0.35,
  },
  {
    id: 'ocean_tower',
    label: 'Marine Drive Skyway',
    courseId: 'ghats_slalom',
    liftX: 72,
    liftZ: -32,
    roofX: 76,
    roofY: 26,
    roofZ: -34,
    heading: Math.PI * 0.45,
  },
];

const AERIAL_COURSES: AerialCourse[] = [
  {
    id: 'skyline_canyon',
    name: 'Skyline Tower Canyon',
    rewardCash: 4200,
    rings: [
      { x: 14, y: 27, z: -2 },
      { x: 24, y: 23, z: 16 },
      { x: 38, y: 19, z: 32 },
      { x: 54, y: 15, z: 42 },
      { x: 68, y: 11, z: 28 },
      { x: 76, y: 7, z: 8 },
    ],
  },
  {
    id: 'ghats_slalom',
    name: 'Coastal Sea-Breeze Slalom',
    rewardCash: 4800,
    rings: [
      { x: 92, y: 22, z: -28 },
      { x: 112, y: 18, z: -14 },
      { x: 128, y: 14, z: 4 },
      { x: 132, y: 11, z: 24 },
      { x: 118, y: 8, z: 44 },
      { x: 96, y: 5, z: 54 },
    ],
  },
];

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const _zero = new THREE.Matrix4().makeScale(0, 0, 0);

export class ImmersionWorldPack {
  public readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly cb: ImmersionCallbacks;
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  // Breaking News Radio & Dynamic Billboards
  private newsActive: {
    tag: string;
    headline: string;
    sub: string;
    urgency: 'breaking' | 'empire' | 'sport' | 'stunt';
  } | null = null;
  private newsTimer = 0;
  private newsCooldown = 0;
  private readonly billboards: DynamicBillboard[] = [];
  private lastBoardKey = '';

  // Wingsuit Launchers & Aerial Ring Courses
  private readonly ringMeshes: THREE.Mesh[] = [];
  private readonly ringGroup = new THREE.Group();
  private activeCourse: AerialCourse | null = null;
  private courseRingIdx = 0;
  private courseElapsed = 0;
  private speedBoostTimer = 0;
  private bestCourseTimes: Record<string, number> = {};
  private nearLaunchPad: LaunchPad | null = null;
  private readonly padBeaconMats: THREE.MeshBasicMaterial[] = [];

  // Destructible Street Stalls & Debris Pool
  private readonly stalls: StreetStall[] = [];
  private stallsSmashed = 0;
  private readonly debrisInstanced: THREE.InstancedMesh;
  private readonly debris: DebrisPiece[] = [];
  private debrisCursor = 0;

  private disposed = false;

  constructor(
    getSurfaceHeight: (x: number, z: number) => number,
    isTouchDevice: boolean,
    cb: ImmersionCallbacks,
  ) {
    this.root.name = 'ImmersionWorldPack';
    this.getSurfaceHeight = getSurfaceHeight;
    this.cb = cb;

    // ---------------------------------------------------------
    // 1. Dynamic Skyline Digital Billboards (4 major junctions)
    // ---------------------------------------------------------
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
    const postGeo = new THREE.CylinderGeometry(0.28, 0.34, 9.5, 8);
    const panelGeo = new THREE.BoxGeometry(10.5, 4.4, 0.45);
    const screenGeo = new THREE.PlaneGeometry(9.9, 3.8);
    this.geos.push(postGeo, panelGeo, screenGeo);
    this.mats.push(frameMat);

    const boardSpots: Array<[number, number, number]> = [
      [-6, -42, 0],
      [44, 14, Math.PI * 0.5],
      [-44, -14, -Math.PI * 0.5],
      [12, 42, Math.PI],
    ];
    for (const [bx, bz, ry] of boardSpots) {
      const y = getSurfaceHeight(bx, bz);
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 192;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const scrMat = new THREE.MeshBasicMaterial({ map: tex });
      this.mats.push(scrMat);
      this.billboards.push({ canvas, ctx, tex });

      const g = new THREE.Group();
      g.position.set(bx, y, bz);
      g.rotation.y = ry;
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.y = 4.75;
      const back = new THREE.Mesh(panelGeo, frameMat);
      back.position.y = 10.6;
      const scr = new THREE.Mesh(screenGeo, scrMat);
      scr.position.set(0, 10.6, 0.24);
      g.add(post, back, scr);
      this.root.add(g);
    }
    this.redrawBillboards('BHARAT 24x7 LIVE', 'DESI UNDERWORLD HEAT RISING · STAY TUNED', '#020617', '#facc15', '#22d3ee');

    // ---------------------------------------------------------
    // 2. Skyscraper Wingsuit Launchers & Ring Course Visuals
    // ---------------------------------------------------------
    const padGeo = new THREE.CylinderGeometry(1.75, 2.0, 0.22, 16);
    const beaconGeo = new THREE.CylinderGeometry(1.35, 1.35, 3.2, 12, 1, true);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 });
    this.geos.push(padGeo, beaconGeo);
    this.mats.push(padMat);

    for (const pad of LAUNCH_PADS) {
      const ly = getSurfaceHeight(pad.liftX, pad.liftZ);
      const bMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      this.mats.push(bMat);
      this.padBeaconMats.push(bMat);

      const liftG = new THREE.Group();
      liftG.position.set(pad.liftX, ly, pad.liftZ);
      const base = new THREE.Mesh(padGeo, padMat);
      base.position.y = 0.11;
      const beam = new THREE.Mesh(beaconGeo, bMat);
      beam.position.y = 1.65;
      liftG.add(base, beam);
      this.root.add(liftG);
    }

    const ringGeo = new THREE.TorusGeometry(2.6, 0.22, 8, 24);
    this.geos.push(ringGeo);
    for (let i = 0; i < 8; i++) {
      const rMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 });
      this.mats.push(rMat);
      const rm = new THREE.Mesh(ringGeo, rMat);
      rm.visible = false;
      this.ringGroup.add(rm);
      this.ringMeshes.push(rm);
    }
    this.root.add(this.ringGroup);

    // ---------------------------------------------------------
    // 3. Destructible Street Stalls, Chai Carts & Crate Stacks
    // ---------------------------------------------------------
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.65 });
    const fruitMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.78 });
    this.mats.push(woodMat, canopyMat, fruitMat, flowerMat, steelMat);

    const cartBaseGeo = new THREE.BoxGeometry(1.75, 0.92, 1.05);
    const poleGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6);
    const awningGeo = new THREE.BoxGeometry(1.95, 0.14, 1.25);
    const kettleGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.34, 8);
    const crateGeo = new THREE.BoxGeometry(0.75, 0.75, 0.75);
    this.geos.push(cartBaseGeo, poleGeo, awningGeo, kettleGeo, crateGeo);

    const stallSpots: Array<{ x: number; z: number; kind: StreetStall['kind'] }> = [
      { x: 64, z: -42, kind: 'chai' },
      { x: 64, z: 8, kind: 'fruit' },
      { x: -32, z: -24, kind: 'chai' },
      { x: -32, z: 22, kind: 'flower' },
      { x: 28, z: -24, kind: 'fruit' },
      { x: 28, z: 22, kind: 'chai' },
      { x: -64, z: -12, kind: 'crates' },
      { x: -64, z: 32, kind: 'flower' },
      { x: 14, z: -32, kind: 'crates' },
      { x: -16, z: 32, kind: 'chai' },
      { x: 84, z: -22, kind: 'fruit' },
      { x: 84, z: 26, kind: 'flower' },
      { x: -46, z: -46, kind: 'crates' },
      { x: 46, z: 46, kind: 'chai' },
    ];

    stallSpots.forEach((sp, id) => {
      const y = getSurfaceHeight(sp.x, sp.z);
      const g = new THREE.Group();
      g.position.set(sp.x, y, sp.z);

      if (sp.kind === 'crates') {
        const c1 = new THREE.Mesh(crateGeo, woodMat);
        c1.position.set(-0.32, 0.38, 0);
        const c2 = new THREE.Mesh(crateGeo, woodMat);
        c2.position.set(0.42, 0.38, 0.12);
        const c3 = new THREE.Mesh(crateGeo, woodMat);
        c3.position.set(0.05, 1.12, 0);
        g.add(c1, c2, c3);
      } else {
        const base = new THREE.Mesh(cartBaseGeo, woodMat);
        base.position.y = 0.56;
        g.add(base);
        for (const px of [-0.78, 0.78]) {
          for (const pz of [-0.42, 0.42]) {
            const p = new THREE.Mesh(poleGeo, woodMat);
            p.position.set(px, 1.68, pz);
            g.add(p);
          }
        }
        const awn = new THREE.Mesh(awningGeo, sp.kind === 'flower' ? flowerMat : canopyMat);
        awn.position.y = 2.42;
        g.add(awn);

        const topProp = new THREE.Mesh(
          sp.kind === 'chai' ? kettleGeo : crateGeo,
          sp.kind === 'chai' ? steelMat : sp.kind === 'fruit' ? fruitMat : flowerMat,
        );
        topProp.position.set(0, 1.18, 0);
        if (sp.kind !== 'chai') topProp.scale.set(1.2, 0.35, 0.85);
        g.add(topProp);
      }
      this.root.add(g);
      this.stalls.push({
        id,
        kind: sp.kind,
        x: sp.x,
        y,
        z: sp.z,
        group: g,
        broken: false,
        respawnTimer: 0,
      });
    });

    const debrisCap = isTouchDevice ? 90 : 180;
    const debrisGeo = new THREE.BoxGeometry(0.26, 0.2, 0.32);
    const debrisMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
    this.geos.push(debrisGeo);
    this.mats.push(debrisMat);
    this.debrisInstanced = new THREE.InstancedMesh(debrisGeo, debrisMat, debrisCap);
    this.debrisInstanced.frustumCulled = false;
    for (let i = 0; i < debrisCap; i++) {
      this.debris.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        life: 0,
        maxLife: 1.5,
        color: 0x92400e,
      });
      this.debrisInstanced.setMatrixAt(i, _zero);
    }
    this.debrisInstanced.instanceMatrix.needsUpdate = true;
    this.root.add(this.debrisInstanced);
  }

  public loadSave(data: ImmersionSaveData | undefined): void {
    if (!data) return;
    this.stallsSmashed = Math.max(0, data.stallsSmashed ?? 0);
    if (data.bestCourseTimes) this.bestCourseTimes = { ...data.bestCourseTimes };
  }

  public getSaveData(): ImmersionSaveData {
    return {
      stallsSmashed: this.stallsSmashed,
      bestCourseTimes: { ...this.bestCourseTimes },
    };
  }

  public pushNews(
    tag: string,
    headline: string,
    sub: string,
    urgency: 'breaking' | 'empire' | 'sport' | 'stunt',
    voiceLine?: string,
  ): void {
    if (this.newsCooldown > 0 && urgency !== 'breaking') return;
    this.newsActive = { tag, headline, sub, urgency };
    this.newsTimer = 9.0;
    this.newsCooldown = 4.5;
    this.cb.onPlaySfx('news');
    if (voiceLine) this.cb.onVoiceNews(voiceLine);

    const accent =
      urgency === 'breaking' ? '#f43f5e' : urgency === 'empire' ? '#22d3ee' : urgency === 'sport' ? '#facc15' : '#f97316';
    const boardKey = `${tag}:${headline}`;
    if (boardKey !== this.lastBoardKey) {
      this.lastBoardKey = boardKey;
      this.redrawBillboards(`LIVE · ${tag}`, headline.slice(0, 44), '#090d16', '#f8fafc', accent);
    }
  }

  private redrawBillboards(top: string, bottom: string, bg: string, fg: string, accent: string): void {
    for (const bb of this.billboards) {
      const ctx = bb.ctx;
      if (!ctx) continue;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 192);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 512, 14);
      ctx.fillRect(0, 178, 512, 14);
      ctx.fillStyle = accent;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(top, 256, 68);
      ctx.fillStyle = fg;
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(bottom, 256, 128);
      bb.tex.needsUpdate = true;
    }
  }

  public syncWantedBillboard(wantedStars: number, akhadaChamp: boolean): void {
    if (this.newsActive) return;
    const key = `idle_${wantedStars}_${akhadaChamp ? 1 : 0}`;
    if (key === this.lastBoardKey) return;
    this.lastBoardKey = key;
    if (wantedStars >= 4) {
      this.redrawBillboards('CITYWIDE HIGH ALERT', `${wantedStars}-STAR MANHUNT IN PROGRESS`, '#2a0610', '#ffe4e6', '#f43f5e');
    } else if (akhadaChamp) {
      this.redrawBillboards('BHARAT KESARI CHAMPION', 'AKHAADA ARENA UNDEFEATED LEGEND', '#1a1204', '#fef3c7', '#facc15');
    } else {
      this.redrawBillboards('BHARAT GRAND VI', 'NEON NIGHTCLUB VIP NIGHT · LIVE DJ', '#070b14', '#e2e8f0', '#22d3ee');
    }
  }

  public triggerLaunchPad(padId?: string): boolean {
    const pad = padId ? LAUNCH_PADS.find((p) => p.id === padId) : this.nearLaunchPad;
    if (!pad) return false;
    const course = AERIAL_COURSES.find((c) => c.id === pad.courseId) ?? AERIAL_COURSES[0];
    this.activeCourse = course;
    this.courseRingIdx = 0;
    this.courseElapsed = 0;
    this.speedBoostTimer = 1.6;
    this.cb.onTeleportTo(pad.roofX, pad.roofY, pad.roofZ, pad.heading);
    this.cb.onActivateWingsuit(pad.roofX, pad.roofY, pad.roofZ, pad.heading, 4.5);
    this.cb.onPlaySfx('boost');
    this.cb.onBanner(
      `${course.name} — BASE JUMP!`,
      `Glide through ${course.rings.length} aerial rings for $${course.rewardCash}!`,
      'neon',
    );
    this.syncCourseRings();
    return true;
  }

  private syncCourseRings(): void {
    if (!this.activeCourse) {
      for (const r of this.ringMeshes) r.visible = false;
      return;
    }
    const rings = this.activeCourse.rings;
    for (let i = 0; i < this.ringMeshes.length; i++) {
      const m = this.ringMeshes[i];
      if (i < this.courseRingIdx || i >= rings.length) {
        m.visible = false;
        continue;
      }
      const pt = rings[i];
      m.visible = true;
      m.position.set(pt.x, pt.y, pt.z);
      const next = rings[Math.min(rings.length - 1, i + 1)];
      if (next !== pt) {
        m.lookAt(next.x, next.y, next.z);
      }
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.color.setHex(i === this.courseRingIdx ? 0xfacc15 : 0x22d3ee);
      mat.opacity = i === this.courseRingIdx ? 0.96 : 0.45;
      const sc = i === this.courseRingIdx ? 1.18 : 0.88;
      m.scale.set(sc, sc, sc);
    }
  }

  public damageStallAt(x: number, y: number, z: number, radius: number, ix: number, iz: number): boolean {
    let hit = false;
    for (const s of this.stalls) {
      if (s.broken) continue;
      if (Math.hypot(s.x - x, s.z - z) < radius && Math.abs(y - s.y) < 3.5) {
        s.broken = true;
        s.respawnTimer = 42;
        s.group.visible = false;
        this.stallsSmashed += 1;
        this.spawnStallDebris(s.x, s.y + 0.9, s.z, ix, iz, s.kind);
        this.cb.onBurst(s.x, s.y + 0.9, s.z, 10, s.kind === 'flower' ? 0xfacc15 : 0xf97316, 4.5);
        this.cb.onPlaySfx('smash');
        this.cb.onAddRespect(15);
        hit = true;
      }
    }
    return hit;
  }

  private spawnStallDebris(x: number, y: number, z: number, ix: number, iz: number, kind: StreetStall['kind']): void {
    const palette =
      kind === 'chai'
        ? [0x92400e, 0xe11d48, 0x94a3b8]
        : kind === 'fruit'
          ? [0xf97316, 0x22c55e, 0x92400e]
          : kind === 'flower'
            ? [0xfacc15, 0xec4899, 0x92400e]
            : [0x78350f, 0xb45309, 0x92400e];

    for (let i = 0; i < 14; i++) {
      const d = this.debris[this.debrisCursor];
      this.debrisCursor = (this.debrisCursor + 1) % this.debris.length;
      const a = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 5.2;
      d.active = true;
      d.x = x + (Math.random() - 0.5) * 0.8;
      d.y = y + Math.random() * 0.8;
      d.z = z + (Math.random() - 0.5) * 0.8;
      d.vx = Math.cos(a) * spd + ix * 0.12;
      d.vy = 3.2 + Math.random() * 4.5;
      d.vz = Math.sin(a) * spd + iz * 0.12;
      d.rx = Math.random() * 6;
      d.ry = Math.random() * 6;
      d.rz = Math.random() * 6;
      d.life = 0;
      d.maxLife = 1.6 + Math.random() * 0.8;
      d.color = palette[i % palette.length];
    }
  }

  public update(
    dt: number,
    elapsed: number,
    isOutdoor: boolean,
    px: number,
    py: number,
    pz: number,
    wingsuitActive: boolean,
    wantedStars: number,
    akhadaChamp: boolean,
  ): { boostMultiplier: number } {
    if (this.disposed) return { boostMultiplier: 1 };
    this.root.visible = isOutdoor;

    if (this.newsCooldown > 0) this.newsCooldown = Math.max(0, this.newsCooldown - dt);
    if (this.newsTimer > 0) {
      this.newsTimer -= dt;
      if (this.newsTimer <= 0) this.newsActive = null;
    }
    this.syncWantedBillboard(wantedStars, akhadaChamp);

    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);

    // Check launch pad proximity
    let nearPad: LaunchPad | null = null;
    if (isOutdoor) {
      for (const pad of LAUNCH_PADS) {
        if (Math.hypot(px - pad.liftX, pz - pad.liftZ) < 3.6) {
          nearPad = pad;
          break;
        }
      }
      const pulse = 0.28 + Math.sin(elapsed * 4.2) * 0.12;
      for (const bm of this.padBeaconMats) bm.opacity = pulse;
    }
    this.nearLaunchPad = nearPad;

    // Update Aerial Wingsuit Course
    if (this.activeCourse) {
      this.courseElapsed += dt;
      const targetRing = this.activeCourse.rings[this.courseRingIdx];
      if (targetRing) {
        const dRing = Math.hypot(px - targetRing.x, py + 1.0 - targetRing.y, pz - targetRing.z);
        if (dRing < 4.4) {
          this.courseRingIdx += 1;
          this.speedBoostTimer = 1.65;
          this.cb.onPlaySfx('ring');
          this.cb.onBurst(targetRing.x, targetRing.y, targetRing.z, 12, 0xfacc15, 5.4);
          if (this.courseRingIdx >= this.activeCourse.rings.length) {
            const finished = this.activeCourse;
            const timeRounded = Number(this.courseElapsed.toFixed(1));
            const prevBest = this.bestCourseTimes[finished.id];
            if (prevBest === undefined || timeRounded < prevBest) {
              this.bestCourseTimes[finished.id] = timeRounded;
            }
            this.cb.onAddCash(finished.rewardCash, `${finished.name} Clear`);
            this.cb.onAddRespect(220);
            this.cb.onBanner(
              'AERIAL COURSE CLEARED!',
              `${finished.name} in ${timeRounded}s · +$${finished.rewardCash}!`,
              'sunset',
            );
            this.pushNews(
              'STUNT',
              `WINGSUIT DAREDEVIL CLEARS ${finished.name.toUpperCase()} IN ${timeRounded}S`,
              'Crowds cheered as stunt flyer threaded downtown skyscraper rings.',
              'stunt',
              `Breaking stunt news! ${finished.name} record ${timeRounded} seconds mein tod diya gaya!`,
            );
            this.activeCourse = null;
            this.syncCourseRings();
            this.cb.onSaveCareer();
          } else {
            this.cb.onPopup(`Ring ${this.courseRingIdx}/${this.activeCourse.rings.length} · BOOST!`, 'gold');
            this.syncCourseRings();
          }
        }
      }
      if (this.activeCourse && !wingsuitActive && this.courseElapsed > 2.2) {
        this.activeCourse = null;
        this.syncCourseRings();
      }
    }

    // Respawn broken stalls & update debris pool
    for (const s of this.stalls) {
      if (s.broken) {
        s.respawnTimer -= dt;
        if (s.respawnTimer <= 0) {
          s.broken = false;
          s.group.visible = true;
        }
      }
    }

    let dirty = false;
    for (let i = 0; i < this.debris.length; i++) {
      const d = this.debris[i];
      if (!d.active) continue;
      dirty = true;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        this.debrisInstanced.setMatrixAt(i, _zero);
        continue;
      }
      d.vy -= 15 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      const gy = this.getSurfaceHeight(d.x, d.z) + 0.12;
      if (d.y < gy) {
        d.y = gy;
        d.vy = Math.abs(d.vy) * 0.32;
        d.vx *= 0.65;
        d.vz *= 0.65;
      }
      d.rx += dt * 7;
      d.ry += dt * 5;
      const fade = d.life > d.maxLife * 0.7 ? (1 - d.life / d.maxLife) / 0.3 : 1;
      _p.set(d.x, d.y, d.z);
      _e.set(d.rx, d.ry, d.rz);
      _q.setFromEuler(_e);
      _s.set(fade, fade, fade);
      _m.compose(_p, _q, _s);
      this.debrisInstanced.setMatrixAt(i, _m);
      _c.setHex(d.color);
      this.debrisInstanced.setColorAt(i, _c);
    }
    if (dirty) {
      this.debrisInstanced.instanceMatrix.needsUpdate = true;
      if (this.debrisInstanced.instanceColor) this.debrisInstanced.instanceColor.needsUpdate = true;
    }

    return { boostMultiplier: this.speedBoostTimer > 0 ? 1.48 : 1 };
  }

  public getHudState(hoodSlideReady: boolean, hoodSliding: boolean) {
    return {
      breakingNews: this.newsActive ? { ...this.newsActive } : null,
      wingsuitCourse: {
        active: Boolean(this.activeCourse),
        courseId: this.activeCourse?.id ?? '',
        courseName: this.activeCourse?.name ?? '',
        ringIndex: this.courseRingIdx,
        totalRings: this.activeCourse?.rings.length ?? 0,
        elapsedSec: Number(this.courseElapsed.toFixed(1)),
        bestTimeSec: this.activeCourse ? this.bestCourseTimes[this.activeCourse.id] ?? null : null,
        speedBoostSec: Number(this.speedBoostTimer.toFixed(1)),
        nearLaunchPad: this.nearLaunchPad?.label ?? null,
      },
      parkour: {
        hoodSlideReady,
        hoodSliding,
        stallsSmashed: this.stallsSmashed,
      },
    };
  }

  public dispose(): void {
    this.disposed = true;
    for (const bb of this.billboards) bb.tex.dispose();
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
