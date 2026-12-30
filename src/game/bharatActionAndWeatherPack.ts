import * as THREE from 'three';
import type { WeatherType } from './types';
import type { WorldNpc, WorldVehicle } from './world';

export type VisionMode = 'normal' | 'night_vision' | 'thermal';
export type GhostTrackId = 'ghat' | 'ocean';

export interface GhostKeyframe {
  t: number;
  x: number;
  y: number;
  z: number;
  h: number;
}

export interface ActionWeatherUiState {
  visionMode: VisionMode;
  ghostTrialActive: boolean;
  ghostTrackId: GhostTrackId;
  ghostCheckpoint: number;
  ghostTotalCheckpoints: number;
  ghostElapsedSec: number;
  ghostBestSec: Record<GhostTrackId, number | null>;
  ghostHasPb: Record<GhostTrackId, boolean>;
  convoyActive: boolean;
  convoyHpPct: number;
  convoyDistM: number;
  convoyCrateReady: boolean;
  convoyX: number;
  convoyZ: number;
  empireLevel: number;
  empireUpgradeCost: number;
  bodyguardActive: boolean;
  lastStuntLabel: string | null;
}

interface ActionPackCallbacks {
  onAddCash: (amount: number, reason: string) => void;
  onSpendCash: (amount: number, reason: string) => boolean;
  onAddRespect: (amount: number) => void;
  onAddWanted: (stars: number) => void;
  onBanner: (title: string, subtitle: string, tone: 'neon' | 'sunset' | 'alert') => void;
  onSetWaypoint: (x: number, z: number, label: string) => void;
  onThunderFlash: () => void;
}

const GHOST_STORAGE_KEY = 'bharat_vi_ghost_trial_v1';
const EMPIRE_STORAGE_KEY = 'bharat_vi_empire_tier_v1';

const GHAT_WAYPOINTS: Array<{ x: number; z: number }> = [
  { x: -174, z: -68 },
  { x: -208, z: -58 },
  { x: -248, z: -74 },
  { x: -278, z: -108 },
  { x: -284, z: -148 },
  { x: -264, z: -188 },
  { x: -226, z: -138 },
  { x: -184, z: -124 },
];

const OCEAN_WAYPOINTS: Array<{ x: number; z: number }> = [
  { x: 76, z: -64 },
  { x: 82, z: 8 },
  { x: 80, z: 74 },
  { x: 18, z: 82 },
  { x: -42, z: 72 },
  { x: -42, z: -18 },
  { x: 24, z: -64 },
  { x: 76, z: -64 },
];

const CONVOY_LOOP: Array<{ x: number; z: number }> = [
  { x: 76, z: -66 },
  { x: 76, z: 66 },
  { x: -66, z: 66 },
  { x: -66, z: -66 },
];

const BIOME_CONVOY_LOOP: Array<{ x: number; z: number }> = [
  { x: 46, z: -48 },
  { x: 46, z: 42 },
  { x: -24, z: 42 },
  { x: -24, z: -48 },
];

const BIOME_SPRINT_WAYPOINTS: Array<{ x: number; z: number }> = [
  { x: 18, z: -38 },
  { x: 52, z: -18 },
  { x: 54, z: 36 },
  { x: 8, z: 54 },
  { x: -32, z: 22 },
  { x: -32, z: -32 },
];

export class BharatActionAndWeatherPack {
  private readonly root = new THREE.Group();
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];

  // 1. Western Ghats Flowing Waterfall
  private waterfallGroup = new THREE.Group();
  private waterfallUniforms = { uTime: { value: 0 } };
  private splashRing!: THREE.Mesh;
  private mistPoints!: THREE.Points;
  private mistPos!: Float32Array;
  private mistPhase!: Float32Array;

  // 2. 3D Storm Sky Lightning Bolts (pre-allocated LineSegments, 0 GC)
  private lightningLines!: THREE.LineSegments;
  private lightningMat!: THREE.LineBasicMaterial;
  private lightningPosAttr!: THREE.BufferAttribute;
  private lightningPosArr = new Float32Array(22 * 6);
  private lightningFlashAlpha = 0;
  private lightningCooldown = 3.5;

  // 3. Police Chopper Ground Searchlight Cone (3+ Stars)
  private searchlightGroup = new THREE.Group();
  private searchlightCone!: THREE.Mesh;
  private searchlightConeMat!: THREE.MeshBasicMaterial;
  private searchlightDisc!: THREE.Mesh;
  private searchlightDiscMat!: THREE.MeshBasicMaterial;

  // 4. Thermal / Night-Vision Heat Signature Markers (1 InstancedMesh draw call)
  private visionMode: VisionMode = 'normal';
  private heatInst!: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();

  // 5. Ghat & Ocean Ghost Replay Time-Trial
  private ghostMesh = new THREE.Group();
  private ghostActive = false;
  private ghostTrackId: GhostTrackId = 'ghat';
  private ghostCp = 0;
  private ghostElapsed = 0;
  private ghostRecordAccum = 0;
  private currentRecording: GhostKeyframe[] = [];
  private bestGhostByTrack: Record<GhostTrackId, GhostKeyframe[]> = { ghat: [], ocean: [] };
  private bestTimeByTrack: Record<GhostTrackId, number | null> = { ghat: null, ocean: null };
  private ghostTargetRing!: THREE.Mesh;

  // 6. Armored Cash-Van Convoy Hijack
  private convoyGroup = new THREE.Group();
  private convoyBeaconMat!: THREE.MeshBasicMaterial;
  private convoyCrateMesh!: THREE.Mesh;
  private convoyS = 0;
  private convoyHp = 100;
  private convoyMaxHp = 100;
  private convoyX = 76;
  private convoyZ = 0;
  private convoyYaw = 0;
  private convoyRespawnTimer = 0;
  private convoyCrateActive = false;
  private convoyCrateX = 0;
  private convoyCrateZ = 0;
  private convoyHitFlash = 0;

  // 7. Empire Upgrade Tier & Loyal Desi Bodyguard
  private empireLevel = 1;
  private empireIncomeTimer = 0;
  private bodyguardEnabled = false;
  private bodyguardGroup = new THREE.Group();
  private bodyguardArmR!: THREE.Mesh;
  private bodyguardLegL!: THREE.Mesh;
  private bodyguardLegR!: THREE.Mesh;
  private bodyguardX = 4;
  private bodyguardZ = 24;
  private bodyguardYaw = 0;
  private bodyguardFireCd = 0;

  private lastStuntLabel: string | null = null;
  private stuntLabelTimer = 0;
  private elapsed = 0;
  private disposed = false;

  constructor(
    scene: THREE.Scene,
    private readonly getSurfaceHeight: (x: number, z: number) => number,
    private readonly isTouchDevice: boolean,
    private readonly cb: ActionPackCallbacks,
  ) {
    this.root.name = 'BharatActionAndWeatherPack';

    this.loadSavedState();
    this.seedDefaultGhosts();
    this.buildGhatsWaterfall();
    this.buildSkyLightningBolts();
    this.buildChopperSearchlight();
    this.buildThermalMarkers();
    this.buildGhostHologram();
    this.buildArmoredCashConvoy();
    this.buildBodyguardRig();

    scene.add(this.root);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  private loadSavedState(): void {
    try {
      const rawGhost = localStorage.getItem(GHOST_STORAGE_KEY);
      if (rawGhost) {
        const parsed = JSON.parse(rawGhost) as Partial<{
          bestTimeByTrack: Record<GhostTrackId, number | null>;
          bestGhostByTrack: Record<GhostTrackId, GhostKeyframe[]>;
        }>;
        if (parsed.bestTimeByTrack) this.bestTimeByTrack = parsed.bestTimeByTrack;
        if (parsed.bestGhostByTrack) this.bestGhostByTrack = parsed.bestGhostByTrack;
      }
      const rawEmp = localStorage.getItem(EMPIRE_STORAGE_KEY);
      if (rawEmp) {
        const parsed = JSON.parse(rawEmp) as { level?: number; bodyguard?: boolean };
        if (typeof parsed.level === 'number') this.empireLevel = Math.max(1, Math.min(5, parsed.level));
        if (typeof parsed.bodyguard === 'boolean') this.bodyguardEnabled = parsed.bodyguard;
      }
    } catch {
      // ignore storage errors
    }
  }

  private saveGhostState(): void {
    try {
      localStorage.setItem(
        GHOST_STORAGE_KEY,
        JSON.stringify({
          bestTimeByTrack: this.bestTimeByTrack,
          bestGhostByTrack: this.bestGhostByTrack,
        }),
      );
    } catch {
      // ignore storage errors
    }
  }

  private saveEmpireState(): void {
    try {
      localStorage.setItem(
        EMPIRE_STORAGE_KEY,
        JSON.stringify({ level: this.empireLevel, bodyguard: this.bodyguardEnabled }),
      );
    } catch {
      // ignore storage errors
    }
  }

  private seedDefaultGhosts(): void {
    const buildSeed = (wps: Array<{ x: number; z: number }>, speedMps: number): GhostKeyframe[] => {
      const out: GhostKeyframe[] = [];
      let t = 0;
      for (let i = 0; i < wps.length - 1; i++) {
        const a = wps[i];
        const b = wps[i + 1];
        const dist = Math.hypot(b.x - a.x, b.z - a.z);
        const segDur = Math.max(0.8, dist / speedMps);
        const h = Math.atan2(b.x - a.x, b.z - a.z);
        const steps = 10;
        for (let s = 0; s < steps; s++) {
          const k = s / steps;
          const x = a.x + (b.x - a.x) * k;
          const z = a.z + (b.z - a.z) * k;
          out.push({
            t: t + segDur * k,
            x,
            y: this.getSurfaceHeight(x, z) + 0.15,
            z,
            h,
          });
        }
        t += segDur;
      }
      const last = wps[wps.length - 1];
      out.push({ t, x: last.x, y: this.getSurfaceHeight(last.x, last.z) + 0.15, z: last.z, h: 0 });
      return out;
    };

    if (this.bestGhostByTrack.ghat.length < 4) {
      this.bestGhostByTrack.ghat = buildSeed(GHAT_WAYPOINTS, 22);
    }
    if (this.bestGhostByTrack.ocean.length < 4) {
      this.bestGhostByTrack.ocean = buildSeed(OCEAN_WAYPOINTS, 28);
    }
  }

  private buildGhatsWaterfall(): void {
    // Dramatic cascading waterfall flowing down the Western Ghats gorge cliff beside the mountain road
    const wx = -260;
    const wz = -114;
    this.waterfallGroup.position.set(wx, 0, wz);
    this.waterfallGroup.rotation.y = 0.72;

    const fallGeo = this.trackGeo(new THREE.PlaneGeometry(5.6, 17.5, 4, 12));
    const fallMat = this.trackMat(
      new THREE.ShaderMaterial({
        uniforms: this.waterfallUniforms,
        vertexShader: `
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.z += sin(uv.y * 12.0 + uTime * 7.5) * 0.18 * (1.0 - uv.y);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            float flow = fract(vUv.y * 3.5 + uTime * 1.85);
            float streakA = sin(vUv.x * 26.0 + sin(vUv.y * 9.0 + uTime * 4.0)) * 0.5 + 0.5;
            float streakB = sin(vUv.x * 48.0 - uTime * 2.5 + vUv.y * 16.0) * 0.5 + 0.5;
            float foam = smoothstep(0.55, 0.96, streakA * 0.65 + streakB * 0.35 + (1.0 - vUv.y) * 0.32 + flow * 0.14);
            float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
            vec3 deepWater = vec3(0.07, 0.52, 0.76);
            vec3 brightFoam = vec3(0.86, 0.97, 1.0);
            vec3 col = mix(deepWater, brightFoam, foam);
            float alpha = (0.62 + foam * 0.34) * edgeFade;
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );

    const curtain = new THREE.Mesh(fallGeo, fallMat);
    curtain.position.set(0, 12.8, 0);
    curtain.rotation.x = -0.16;
    this.waterfallGroup.add(curtain);

    // Rock cliff backing & pool below waterfall
    const poolGeo = this.trackGeo(new THREE.CircleGeometry(6.2, 20));
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        emissiveIntensity: 0.35,
        roughness: 0.15,
        metalness: 0.25,
        transparent: true,
        opacity: 0.86,
      }),
    );
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.position.set(0, 4.35, 2.2);
    this.waterfallGroup.add(pool);

    const ringGeo = this.trackGeo(new THREE.RingGeometry(1.4, 3.6, 20));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.splashRing = new THREE.Mesh(ringGeo, ringMat);
    this.splashRing.position.set(0, 4.42, 2.1);
    this.waterfallGroup.add(this.splashRing);

    // Lightweight rising waterfall spray mist
    const mCount = this.isTouchDevice ? 20 : 36;
    this.mistPos = new Float32Array(mCount * 3);
    this.mistPhase = new Float32Array(mCount);
    for (let i = 0; i < mCount; i++) {
      this.mistPhase[i] = i / mCount;
      this.mistPos[i * 3] = ((i % 7) - 3) * 0.72;
      this.mistPos[i * 3 + 1] = 4.6 + (i % 5) * 0.4;
      this.mistPos[i * 3 + 2] = 1.6 + ((i * 3) % 4) * 0.45;
    }
    const mGeo = this.trackGeo(new THREE.BufferGeometry());
    mGeo.setAttribute('position', new THREE.BufferAttribute(this.mistPos, 3));
    const mMat = this.trackMat(
      new THREE.PointsMaterial({
        color: 0xe0f2fe,
        size: 0.55,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.mistPoints = new THREE.Points(mGeo, mMat);
    this.waterfallGroup.add(this.mistPoints);

    this.root.add(this.waterfallGroup);
  }

  private buildSkyLightningBolts(): void {
    const geo = this.trackGeo(new THREE.BufferGeometry());
    this.lightningPosAttr = new THREE.BufferAttribute(this.lightningPosArr, 3);
    geo.setAttribute('position', this.lightningPosAttr);
    this.lightningMat = this.trackMat(
      new THREE.LineBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.lightningLines = new THREE.LineSegments(geo, this.lightningMat);
    this.lightningLines.frustumCulled = false;
    this.lightningLines.visible = false;
    this.root.add(this.lightningLines);
  }

  private triggerLightningBolt(px: number, pz: number): void {
    const ang = Math.random() * Math.PI * 2;
    const dist = 48 + Math.random() * 55;
    const sx = px + Math.cos(ang) * dist;
    const sz = pz + Math.sin(ang) * dist;
    const topY = 58 + Math.random() * 14;
    const botY = Math.max(2, this.getSurfaceHeight(sx, sz));

    let seg = 0;
    let cx = sx;
    let cy = topY;
    let cz = sz;
    const mainSteps = 12;
    for (let i = 0; i < mainSteps; i++) {
      const nextY = THREE.MathUtils.lerp(topY, botY, (i + 1) / mainSteps);
      const nx = cx + (Math.random() - 0.5) * 8.5;
      const nz = cz + (Math.random() - 0.5) * 8.5;
      const p = seg * 6;
      this.lightningPosArr[p] = cx;
      this.lightningPosArr[p + 1] = cy;
      this.lightningPosArr[p + 2] = cz;
      this.lightningPosArr[p + 3] = nx;
      this.lightningPosArr[p + 4] = nextY;
      this.lightningPosArr[p + 5] = nz;
      seg++;

      // Branch off at selected vertices
      if (i % 2 === 1 && seg + 1 < 22) {
        const bx = nx + (Math.random() - 0.5) * 12;
        const bz = nz + (Math.random() - 0.5) * 12;
        const by = nextY - 5 - Math.random() * 4;
        const bp = seg * 6;
        this.lightningPosArr[bp] = nx;
        this.lightningPosArr[bp + 1] = nextY;
        this.lightningPosArr[bp + 2] = nz;
        this.lightningPosArr[bp + 3] = bx;
        this.lightningPosArr[bp + 4] = by;
        this.lightningPosArr[bp + 5] = bz;
        seg++;
      }
      cx = nx;
      cy = nextY;
      cz = nz;
    }
    this.lightningPosAttr.needsUpdate = true;
    this.lightningLines.geometry.setDrawRange(0, seg * 2);
    this.lightningLines.visible = true;
    this.lightningFlashAlpha = 1.0;
    this.cb.onThunderFlash();
  }

  private buildChopperSearchlight(): void {
    const coneGeo = this.trackGeo(new THREE.CylinderGeometry(0.4, 5.2, 26, 16, 1, true));
    coneGeo.translate(0, -13, 0);
    this.searchlightConeMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xbaf3ff,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.searchlightCone = new THREE.Mesh(coneGeo, this.searchlightConeMat);

    const discGeo = this.trackGeo(new THREE.CircleGeometry(5.2, 20));
    discGeo.rotateX(-Math.PI / 2);
    this.searchlightDiscMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.searchlightDisc = new THREE.Mesh(discGeo, this.searchlightDiscMat);

    this.searchlightGroup.add(this.searchlightCone, this.searchlightDisc);
    this.searchlightGroup.visible = false;
    this.root.add(this.searchlightGroup);
  }

  private buildThermalMarkers(): void {
    const geo = this.trackGeo(new THREE.OctahedronGeometry(0.55, 0));
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    );
    this.heatInst = new THREE.InstancedMesh(geo, mat, 32);
    this.heatInst.frustumCulled = false;
    this.heatInst.visible = false;
    this.root.add(this.heatInst);
  }

  private buildGhostHologram(): void {
    const holoMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.56,
        wireframe: false,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const wireMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.85,
        wireframe: true,
      }),
    );
    const chassis = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.75, 0.72, 3.85)), holoMat);
    chassis.position.y = 0.58;
    const cabin = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.38, 0.52, 1.85)), wireMat);
    cabin.position.set(0, 1.12, -0.15);
    const halo = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(1.65, 0.06, 6, 20)), wireMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.14;
    this.ghostMesh.add(chassis, cabin, halo);
    this.ghostMesh.visible = false;
    this.root.add(this.ghostMesh);

    const ringGeo = this.trackGeo(new THREE.RingGeometry(2.8, 3.7, 24));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.ghostTargetRing = new THREE.Mesh(ringGeo, ringMat);
    this.ghostTargetRing.visible = false;
    this.root.add(this.ghostTargetRing);
  }

  private buildArmoredCashConvoy(): void {
    const armorMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 }),
    );
    const stripeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.65 }),
    );
    const hull = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.4, 2.05, 5.4)), armorMat);
    hull.position.y = 1.45;
    hull.castShadow = true;
    const stripe = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.46, 0.32, 5.44)), stripeMat);
    stripe.position.y = 1.5;

    const cab = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.26, 1.35, 1.7)), armorMat);
    cab.position.set(0, 1.15, 2.35);

    const wheelGeo = this.trackGeo(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 10));
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 }));
    for (const [wx, wz] of [
      [-1.16, 1.9],
      [1.16, 1.9],
      [-1.16, -1.7],
      [1.16, -1.7],
    ]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.48, wz);
      this.convoyGroup.add(w);
    }

    this.convoyBeaconMat = this.trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
    );
    const beacon = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.95, 0.2, 0.35)),
      this.convoyBeaconMat,
    );
    beacon.position.set(0, 2.58, 1.9);

    this.convoyGroup.add(hull, stripe, cab, beacon);
    this.root.add(this.convoyGroup);

    // Cash Crate dropped upon breaking convoy armor
    const crateMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.9,
        roughness: 0.28,
      }),
    );
    this.convoyCrateMesh = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.15, 0.82, 0.82)), crateMat);
    this.convoyCrateMesh.visible = false;
    this.root.add(this.convoyCrateMesh);
  }

  private buildBodyguardRig(): void {
    const suitMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 }));
    const skinMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xb87b56, roughness: 0.6 }));
    const accentMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));

    const torso = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.46, 0.62, 0.26)), suitMat);
    torso.position.y = 1.05;
    const tie = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.08, 0.38, 0.28)), accentMat);
    tie.position.y = 1.08;
    const head = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.16, 10, 8)), skinMat);
    head.position.y = 1.54;
    const shades = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.26, 0.06, 0.14)), suitMat);
    shades.position.set(0, 1.56, 0.11);

    const legGeo = this.trackGeo(new THREE.BoxGeometry(0.17, 0.62, 0.18));
    this.bodyguardLegL = new THREE.Mesh(legGeo, suitMat);
    this.bodyguardLegL.position.set(-0.12, 0.42, 0);
    this.bodyguardLegR = new THREE.Mesh(legGeo, suitMat);
    this.bodyguardLegR.position.set(0.12, 0.42, 0);

    this.bodyguardArmR = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.14, 0.52, 0.14)), suitMat);
    this.bodyguardArmR.position.set(0.31, 1.05, 0.08);

    this.bodyguardGroup.add(torso, tie, head, shades, this.bodyguardLegL, this.bodyguardLegR, this.bodyguardArmR);
    this.bodyguardGroup.visible = false;
    this.root.add(this.bodyguardGroup);
  }

  // ---- Public Controls ----

  public cycleVisionMode(): VisionMode {
    const order: VisionMode[] = ['normal', 'night_vision', 'thermal'];
    this.visionMode = order[(order.indexOf(this.visionMode) + 1) % order.length];
    const labels: Record<VisionMode, string> = {
      normal: 'Normal Camera',
      night_vision: 'Night-Vision Phosphor Mode',
      thermal: 'FLIR Thermal Heat Signature Mode',
    };
    this.cb.onBanner('Vision Optics', labels[this.visionMode], 'neon');
    return this.visionMode;
  }

  public getVisionMode(): VisionMode {
    return this.visionMode;
  }

  public startGhostTrial(trackId: GhostTrackId): void {
    this.ghostTrackId = trackId;
    this.ghostActive = true;
    this.ghostCp = 1;
    this.ghostElapsed = 0;
    this.ghostRecordAccum = 0;
    this.currentRecording = [];
    const wps = trackId === 'ghat' ? GHAT_WAYPOINTS : OCEAN_WAYPOINTS;
    this.cb.onSetWaypoint(wps[1].x, wps[1].z, trackId === 'ghat' ? 'Ghat Time-Trial' : 'Ocean Ghost Sprint');
    this.cb.onBanner(
      trackId === 'ghat' ? 'WESTERN GHATS TIME-TRIAL' : 'OCEAN DRIVE GHOST SPRINT',
      'Beat the neon Cyan Ghost hologram! Follow GPS ring.',
      'neon',
    );
  }

  public stopGhostTrial(): void {
    this.ghostActive = false;
    this.ghostMesh.visible = false;
    this.ghostTargetRing.visible = false;
  }

  public getTrackStartPos(trackId: GhostTrackId): { x: number; z: number } {
    return trackId === 'ghat' ? GHAT_WAYPOINTS[0] : OCEAN_WAYPOINTS[0];
  }

  public trackCashConvoy(): void {
    if (this.convoyCrateActive) {
      this.cb.onSetWaypoint(this.convoyCrateX, this.convoyCrateZ, 'Cash Convoy Loot Crate');
      this.cb.onBanner('Cash Loot Dropped!', 'Follow GPS to grab armored cash crate!', 'sunset');
      return;
    }
    this.cb.onSetWaypoint(this.convoyX, this.convoyZ, 'Armored Cash Convoy');
    this.cb.onBanner('Armored Cash Convoy', 'Intercept, shoot, or ram the Cash Van to crack its vault!', 'alert');
  }

  public damageConvoyAt(x: number, y: number, z: number, radius: number, damage: number): boolean {
    if (this.convoyRespawnTimer > 0 || this.convoyHp <= 0) return false;
    const d = Math.hypot(x - this.convoyX, z - this.convoyZ);
    if (d > radius + 3.2 || Math.abs(y - this.getSurfaceHeight(this.convoyX, this.convoyZ)) > 4.2) return false;
    this.convoyHp = Math.max(0, this.convoyHp - damage);
    this.convoyHitFlash = 0.2;
    if (this.convoyHp <= 0) {
      this.crackConvoyVault();
    }
    return true;
  }

  private crackConvoyVault(): void {
    this.convoyCrateActive = true;
    this.convoyCrateX = this.convoyX;
    this.convoyCrateZ = this.convoyZ;
    this.convoyCrateMesh.visible = true;
    this.convoyCrateMesh.position.set(
      this.convoyCrateX,
      this.getSurfaceHeight(this.convoyCrateX, this.convoyCrateZ) + 0.5,
      this.convoyCrateZ,
    );
    this.convoyGroup.visible = false;
    this.convoyRespawnTimer = 42;
    this.cb.onAddWanted(2);
    this.cb.onBanner('ARMORED CONVOY CRACKED!', 'Grab the glowing green Cash Loot Crate (+$2,400)!', 'sunset');
  }

  public upgradeEmpireTier(): void {
    if (this.empireLevel >= 5) {
      this.cb.onBanner('Empire Maxed (Lv 5)', 'Chai Tapri & Vice Garage already at Kingpin Level 5!', 'neon');
      return;
    }
    const cost = this.empireLevel * 1800;
    if (!this.cb.onSpendCash(cost, `Empire Upgrade Lv ${this.empireLevel + 1}`)) {
      this.cb.onBanner('Need More Cash', `Upgrade needs $${cost.toLocaleString()}!`, 'alert');
      return;
    }
    this.empireLevel += 1;
    if (this.empireLevel >= 2) this.bodyguardEnabled = true;
    this.saveEmpireState();
    this.cb.onAddRespect(150);
    this.cb.onBanner(
      `EMPIRE UPGRADED TO LV ${this.empireLevel}!`,
      this.empireLevel >= 2
        ? `+₹${this.empireLevel * 250}/10s passive cash & Loyal Bodyguard active!`
        : `+₹${this.empireLevel * 250}/10s passive cash!`,
      'sunset',
    );
  }

  public toggleBodyguard(): void {
    if (this.empireLevel < 2) {
      this.cb.onBanner('Unlock at Empire Lv 2', 'Upgrade Empire to Lv 2 first to deploy Loyal Bodyguard!', 'alert');
      return;
    }
    this.bodyguardEnabled = !this.bodyguardEnabled;
    this.saveEmpireState();
    this.cb.onBanner(
      this.bodyguardEnabled ? 'Loyal Bodyguard Deployed' : 'Bodyguard Dismissed',
      this.bodyguardEnabled ? 'Your armed Desi guard now covers you on foot!' : 'Bodyguard resting at Tapri.',
      'neon',
    );
  }

  public notifyStuntLanding(flips: number, airSec: number, bonusCash: number): void {
    this.lastStuntLabel =
      flips > 0
        ? `${flips}x FLIP COMBO · ${airSec.toFixed(1)}s (+$${bonusCash})`
        : `AIR STUNT · ${airSec.toFixed(1)}s (+$${bonusCash})`;
    this.stuntLabelTimer = 3.6;
  }

  public getUiState(px: number, pz: number): ActionWeatherUiState {
    const wps = this.ghostTrackId === 'ghat' ? GHAT_WAYPOINTS : OCEAN_WAYPOINTS;
    return {
      visionMode: this.visionMode,
      ghostTrialActive: this.ghostActive,
      ghostTrackId: this.ghostTrackId,
      ghostCheckpoint: this.ghostCp,
      ghostTotalCheckpoints: wps.length,
      ghostElapsedSec: Number(this.ghostElapsed.toFixed(1)),
      ghostBestSec: { ...this.bestTimeByTrack },
      ghostHasPb: {
        ghat: this.bestTimeByTrack.ghat !== null,
        ocean: this.bestTimeByTrack.ocean !== null,
      },
      convoyActive: this.convoyRespawnTimer <= 0 && this.convoyHp > 0,
      convoyHpPct: Math.round((this.convoyHp / this.convoyMaxHp) * 100),
      convoyDistM: Math.round(Math.hypot(this.convoyX - px, this.convoyZ - pz)),
      convoyCrateReady: this.convoyCrateActive,
      convoyX: this.convoyX,
      convoyZ: this.convoyZ,
      empireLevel: this.empireLevel,
      empireUpgradeCost: this.empireLevel * 1800,
      bodyguardActive: this.bodyguardEnabled && this.empireLevel >= 2,
      lastStuntLabel: this.stuntLabelTimer > 0 ? this.lastStuntLabel : null,
    };
  }

  private sampleGhostAt(frames: GhostKeyframe[], t: number): GhostKeyframe | null {
    if (frames.length === 0) return null;
    if (t <= frames[0].t) return frames[0];
    const last = frames[frames.length - 1];
    if (t >= last.t) return last;
    for (let i = 0; i < frames.length - 1; i++) {
      const a = frames[i];
      const b = frames[i + 1];
      if (t >= a.t && t <= b.t) {
        const span = Math.max(0.001, b.t - a.t);
        const k = (t - a.t) / span;
        let dh = b.h - a.h;
        while (dh > Math.PI) dh -= Math.PI * 2;
        while (dh < -Math.PI) dh += Math.PI * 2;
        return {
          t,
          x: a.x + (b.x - a.x) * k,
          y: a.y + (b.y - a.y) * k,
          z: a.z + (b.z - a.z) * k,
          h: a.h + dh * k,
        };
      }
    }
    return last;
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerY: number;
    playerZ: number;
    playerHeading: number;
    wantedStars: number;
    weather: WeatherType;
    isMainOutdoor: boolean;
    isInBiome?: boolean;
    phase: string;
    currentVehicle: WorldVehicle | null;
    vehicles: WorldVehicle[];
    npcs: WorldNpc[];
    chopperActive: boolean;
    chopperX: number;
    chopperY: number;
    chopperZ: number;
    damageNpc: (npc: WorldNpc, dmg: number) => void;
  }): void {
    if (this.disposed) return;
    const {
      dt,
      playerX,
      playerY,
      playerZ,
      playerHeading,
      wantedStars,
      weather,
      isMainOutdoor,
      isInBiome = false,
      phase,
      currentVehicle,
      vehicles,
      npcs,
      chopperActive,
      chopperX,
      chopperY,
      chopperZ,
      damageNpc,
    } = params;

    this.elapsed += dt;
    const showAction = isMainOutdoor || isInBiome;
    this.root.visible = showAction;
    if (!showAction) return;

    if (this.stuntLabelTimer > 0) this.stuntLabelTimer = Math.max(0, this.stuntLabelTimer - dt);

    // 1. Waterfall animation & chunk culling (Main City Western Ghats only)
    const wfDx = playerX + 260;
    const wfDz = playerZ + 114;
    const nearWaterfall = isMainOutdoor && wfDx * wfDx + wfDz * wfDz < 185 * 185;
    this.waterfallGroup.visible = nearWaterfall;
    if (nearWaterfall) {
      this.waterfallUniforms.uTime.value += dt;
      const pulse = 1 + Math.sin(this.elapsed * 4.2) * 0.16;
      this.splashRing.scale.set(pulse, 1, pulse);
      const attr = this.mistPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.mistPhase.length; i++) {
        this.mistPhase[i] = (this.mistPhase[i] + dt * 0.45) % 1;
        this.mistPos[i * 3 + 1] = 4.45 + this.mistPhase[i] * 3.4;
      }
      attr.needsUpdate = true;
    }

    // 2. Storm 3D Sky Lightning Bolts
    if (weather === 'storm' && phase === 'playing') {
      this.lightningCooldown -= dt;
      if (this.lightningCooldown <= 0) {
        this.lightningCooldown = 3.2 + Math.random() * 4.5;
        this.triggerLightningBolt(playerX, playerZ);
      }
    }
    if (this.lightningFlashAlpha > 0) {
      this.lightningFlashAlpha = Math.max(0, this.lightningFlashAlpha - dt * 3.2);
      this.lightningMat.opacity = this.lightningFlashAlpha;
      if (this.lightningFlashAlpha <= 0.01) this.lightningLines.visible = false;
    }

    // 3. Police Chopper Ground Searchlight Cone at 3+ Stars
    const showSearchlight = wantedStars >= 3 && phase === 'playing';
    this.searchlightGroup.visible = showSearchlight;
    if (showSearchlight) {
      const originX = chopperActive ? chopperX : playerX + Math.cos(this.elapsed * 0.65) * 16;
      const originZ = chopperActive ? chopperZ : playerZ + Math.sin(this.elapsed * 0.65) * 16;
      const originY = chopperActive ? chopperY - 1.2 : playerY + 25;
      const sweepX = playerX + Math.sin(this.elapsed * 2.2) * 3.6;
      const sweepZ = playerZ + Math.cos(this.elapsed * 1.8) * 3.6;
      const groundY = this.getSurfaceHeight(sweepX, sweepZ);
      this.searchlightDisc.position.set(sweepX, groundY + 0.06, sweepZ);
      this.searchlightCone.position.set(originX, originY, originZ);
      this.searchlightCone.lookAt(sweepX, groundY, sweepZ);
      this.searchlightCone.rotateX(-Math.PI / 2);
      this.searchlightDiscMat.opacity = 0.24 + Math.sin(this.elapsed * 6) * 0.05;
    }

    // 4. Thermal / Night-Vision Heat Signatures (1 InstancedMesh)
    const showHeat = this.visionMode !== 'normal' && phase === 'playing';
    this.heatInst.visible = showHeat;
    if (showHeat) {
      let hi = 0;
      const colorTint = new THREE.Color();
      for (let i = 0; i < npcs.length && hi < 24; i++) {
        const n = npcs[i];
        if (n.state === 'downed' || n.hp <= 0) continue;
        if (Math.hypot(n.x - playerX, n.z - playerZ) > 68) continue;
        const isHostile = (n.state === 'fighting' || n.role === 'gang' || Boolean(n.missionEnemy)) && !n.isAlly;
        const gy = this.getSurfaceHeight(n.x, n.z);
        this.dummy.position.set(n.x, gy + 1.55, n.z);
        this.dummy.rotation.y = this.elapsed * 2.4;
        this.dummy.scale.setScalar(isHostile ? 0.85 : 0.55);
        this.dummy.updateMatrix();
        this.heatInst.setMatrixAt(hi, this.dummy.matrix);
        colorTint.setHex(
          this.visionMode === 'thermal' ? (isHostile ? 0xff2a00 : 0xfacc15) : 0x4ade80,
        );
        this.heatInst.setColorAt(hi, colorTint);
        hi++;
      }
      if ((isMainOutdoor || isInBiome) && this.convoyRespawnTimer <= 0 && hi < 31) {
        const cy = this.getSurfaceHeight(this.convoyX, this.convoyZ);
        this.dummy.position.set(this.convoyX, cy + 2.8, this.convoyZ);
        this.dummy.scale.setScalar(1.35);
        this.dummy.updateMatrix();
        this.heatInst.setMatrixAt(hi, this.dummy.matrix);
        colorTint.setHex(0x22d3ee);
        this.heatInst.setColorAt(hi, colorTint);
        hi++;
      }
      this.heatInst.count = hi;
      this.heatInst.instanceMatrix.needsUpdate = true;
      if (this.heatInst.instanceColor) this.heatInst.instanceColor.needsUpdate = true;
    }

    // 5. Ghost Replay Time-Trial (Main City + ALL Indian State Maps!)
    if (!isMainOutdoor && !isInBiome) {
      this.ghostMesh.visible = false;
      this.ghostTargetRing.visible = false;
    } else if (this.ghostActive && phase === 'playing') {
      const wps = isInBiome
        ? BIOME_SPRINT_WAYPOINTS
        : this.ghostTrackId === 'ghat'
          ? GHAT_WAYPOINTS
          : OCEAN_WAYPOINTS;
      this.ghostElapsed += dt;
      this.ghostRecordAccum += dt;
      if (this.ghostRecordAccum >= 0.1) {
        this.ghostRecordAccum = 0;
        this.currentRecording.push({
          t: Number(this.ghostElapsed.toFixed(2)),
          x: Number(playerX.toFixed(2)),
          y: Number(playerY.toFixed(2)),
          z: Number(playerZ.toFixed(2)),
          h: Number(playerHeading.toFixed(3)),
        });
      }

      const ghostPose = this.sampleGhostAt(this.bestGhostByTrack[this.ghostTrackId], this.ghostElapsed);
      if (ghostPose) {
        this.ghostMesh.visible = true;
        this.ghostMesh.position.set(ghostPose.x, ghostPose.y, ghostPose.z);
        this.ghostMesh.rotation.y = ghostPose.h;
      }

      const tgt = wps[this.ghostCp];
      const gy = this.getSurfaceHeight(tgt.x, tgt.z);
      this.ghostTargetRing.visible = true;
      this.ghostTargetRing.position.set(tgt.x, gy + 0.18, tgt.z);
      this.ghostTargetRing.rotation.z = this.elapsed * 2.2;

      if (Math.hypot(playerX - tgt.x, playerZ - tgt.z) < 7.8) {
        this.ghostCp += 1;
        if (this.ghostCp >= wps.length) {
          const prevPb = this.bestTimeByTrack[this.ghostTrackId];
          const isPb = prevPb === null || this.ghostElapsed < prevPb;
          if (isPb) {
            this.bestTimeByTrack[this.ghostTrackId] = Number(this.ghostElapsed.toFixed(2));
            if (this.currentRecording.length >= 6) {
              this.bestGhostByTrack[this.ghostTrackId] = [...this.currentRecording];
            }
            this.saveGhostState();
          }
          const reward = isPb ? 2500 : 1200;
          this.cb.onAddCash(reward, isPb ? 'New Ghost PB Record!' : 'Ghost Sprint Complete');
          this.cb.onAddRespect(isPb ? 220 : 110);
          this.cb.onBanner(
            isPb ? `NEW GHOST RECORD: ${this.ghostElapsed.toFixed(1)}s!` : `TIME-TRIAL FINISHED: ${this.ghostElapsed.toFixed(1)}s`,
            `Ghost saved for next run · +$${reward.toLocaleString()}`,
            'neon',
          );
          this.stopGhostTrial();
        } else {
          const next = wps[this.ghostCp];
          this.cb.onSetWaypoint(next.x, next.z, `Gate ${this.ghostCp + 1}/${wps.length}`);
        }
      }
    }

    // 6. Dynamic Armored Cash-Van Convoy Hijack (Main City + ALL Indian State Maps!)
    if (!isMainOutdoor && !isInBiome) {
      this.convoyGroup.visible = false;
      this.convoyCrateMesh.visible = false;
    } else if (this.convoyRespawnTimer > 0) {
      this.convoyRespawnTimer = Math.max(0, this.convoyRespawnTimer - dt);
      if (this.convoyRespawnTimer <= 0) {
        this.convoyHp = this.convoyMaxHp;
        this.convoyGroup.visible = true;
      }
    } else if (phase === 'playing') {
      this.convoyGroup.visible = true;
      this.convoyS = (this.convoyS + dt * 0.048) % 1;
      const activeLoop = isInBiome ? BIOME_CONVOY_LOOP : CONVOY_LOOP;
      const n = activeLoop.length;
      const scaled = this.convoyS * n;
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      const a = activeLoop[idx % n];
      const b = activeLoop[(idx + 1) % n];
      this.convoyX = a.x + (b.x - a.x) * frac;
      this.convoyZ = a.z + (b.z - a.z) * frac;
      this.convoyYaw = Math.atan2(b.x - a.x, b.z - a.z);
      const cy = this.getSurfaceHeight(this.convoyX, this.convoyZ);
      this.convoyGroup.position.set(this.convoyX, cy, this.convoyZ);
      this.convoyGroup.rotation.y = this.convoyYaw;

      if (this.convoyHitFlash > 0) this.convoyHitFlash = Math.max(0, this.convoyHitFlash - dt);
      this.convoyBeaconMat.color.setHex(
        this.convoyHitFlash > 0 ? 0xf43f5e : Math.sin(this.elapsed * 12) > 0 ? 0xfbbf24 : 0x78350f,
      );

      // Ram convoy with player vehicle to damage & crack vault!
      if (currentVehicle && Math.abs(currentVehicle.speed) > 11) {
        const dRam = Math.hypot(currentVehicle.x - this.convoyX, currentVehicle.z - this.convoyZ);
        if (dRam < 4.2) {
          this.convoyHp = Math.max(0, this.convoyHp - Math.abs(currentVehicle.speed) * 2.2);
          this.convoyHitFlash = 0.25;
          currentVehicle.speed *= -0.25;
          if (this.convoyHp <= 0) {
            this.crackConvoyVault();
          } else {
            this.cb.onBanner('Convoy Hit!', `Armored Van Hull: ${Math.round(this.convoyHp)}%`, 'alert');
          }
        }
      }
      // Subtle push against world vehicles
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        if (v === currentVehicle || v.wrecked) continue;
        if (Math.hypot(v.x - this.convoyX, v.z - this.convoyZ) < 4.0) {
          v.speed *= 0.65;
        }
      }
    }

    if ((isMainOutdoor || isInBiome) && this.convoyCrateActive && phase === 'playing') {
      this.convoyCrateMesh.rotation.y += dt * 2.4;
      if (Math.hypot(playerX - this.convoyCrateX, playerZ - this.convoyCrateZ) < 3.4) {
        this.convoyCrateActive = false;
        this.convoyCrateMesh.visible = false;
        this.cb.onAddCash(2400, 'Cash Convoy Hijack');
        this.cb.onAddRespect(180);
        this.cb.onBanner('CASH CONVOY LOOTED!', '+$2,400 · +180 Respect!', 'sunset');
      }
    }

    // 7. Empire Passive Bonus & Loyal Desi Bodyguard Ally
    if (phase === 'playing') {
      this.empireIncomeTimer += dt;
      if (this.empireIncomeTimer >= 12) {
        this.empireIncomeTimer = 0;
        const payout = this.empireLevel * 250;
        this.cb.onAddCash(payout, `Empire Lv.${this.empireLevel} Income`);
      }
    }

    const showGuard = this.bodyguardEnabled && this.empireLevel >= 2 && !currentVehicle && phase === 'playing';
    this.bodyguardGroup.visible = showGuard;
    if (showGuard) {
      const followX = playerX - Math.cos(playerHeading) * 1.9 - Math.sin(playerHeading) * 1.4;
      const followZ = playerZ + Math.sin(playerHeading) * 1.9 - Math.cos(playerHeading) * 1.4;
      const dx = followX - this.bodyguardX;
      const dz = followZ - this.bodyguardZ;
      const dist = Math.hypot(dx, dz);
      if (dist > 22) {
        this.bodyguardX = followX;
        this.bodyguardZ = followZ;
      } else if (dist > 0.6) {
        const spd = Math.min(8.5, dist * 3.2);
        this.bodyguardX += (dx / dist) * spd * dt;
        this.bodyguardZ += (dz / dist) * spd * dt;
        this.bodyguardYaw = Math.atan2(dx, dz);
        const walk = Math.sin(this.elapsed * 9) * 0.45;
        this.bodyguardLegL.rotation.x = walk;
        this.bodyguardLegR.rotation.x = -walk;
      } else {
        this.bodyguardLegL.rotation.x = 0;
        this.bodyguardLegR.rotation.x = 0;
      }
      const gy = this.getSurfaceHeight(this.bodyguardX, this.bodyguardZ);
      this.bodyguardGroup.position.set(this.bodyguardX, gy, this.bodyguardZ);
      this.bodyguardGroup.rotation.y = this.bodyguardYaw;

      // Auto-defend player against nearby hostile NPCs!
      this.bodyguardFireCd = Math.max(0, this.bodyguardFireCd - dt);
      if (this.bodyguardFireCd <= 0) {
        for (let i = 0; i < npcs.length; i++) {
          const n = npcs[i];
          const isHostile = (n.state === 'fighting' || n.role === 'gang' || Boolean(n.missionEnemy)) && !n.isAlly;
          if (n.state === 'downed' || n.hp <= 0 || !isHostile) continue;
          const nd = Math.hypot(n.x - this.bodyguardX, n.z - this.bodyguardZ);
          if (nd < 24) {
            this.bodyguardFireCd = 0.85;
            this.bodyguardYaw = Math.atan2(n.x - this.bodyguardX, n.z - this.bodyguardZ);
            this.bodyguardGroup.rotation.y = this.bodyguardYaw;
            this.bodyguardArmR.rotation.x = -1.35;
            damageNpc(n, 38);
            break;
          }
        }
      } else {
        this.bodyguardArmR.rotation.x *= Math.exp(-6 * dt);
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.root.removeFromParent();
    for (const g of this.ownedGeos) g.dispose();
    for (const m of this.ownedMats) m.dispose();
    this.ownedGeos.length = 0;
    this.ownedMats.length = 0;
  }
}
