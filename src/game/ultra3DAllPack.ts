import * as THREE from 'three';
import type { WeatherType } from './types';
import type { WorldNpc, WorldVehicle } from './world';
import { MONUMENT_ANCHORS } from './indiaGeographyRegistry';

const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

interface CloudCluster {
  group: THREE.Group;
  speed: number;
  baseY: number;
  minX: number;
  maxX: number;
}

interface TrafficLightUnit {
  redMat: THREE.MeshBasicMaterial;
  yellowMat: THREE.MeshBasicMaterial;
  greenMat: THREE.MeshBasicMaterial;
  glowMat: THREE.MeshBasicMaterial;
  phaseOffset: number;
}

interface BreakableProp {
  mesh: THREE.Group;
  homeX: number;
  homeY: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  rz: number;
  vrx: number;
  vrz: number;
  hit: boolean;
  respawnTimer: number;
  radius: number;
}

interface CrashSpark {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
}

const UMBRELLA_COLORS = [0xe11d48, 0x2563eb, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899];

/**
 * Enhances any WorldVehicle rig with Ultra 3D automotive polish:
 * glossy clearcoat paint, chrome side mirrors, LED DRL headlights, rear taillight bars,
 * shark-fin roof antenna, twin chrome exhaust tips, and grounded contact shadow.
 * Safe to call repeatedly (idempotent via userData flag).
 */
export function enhanceVehicleUltra3D(v: WorldVehicle): void {
  const g = v.rig?.group;
  if (!g || g.userData._ultra3DCar) return;
  g.userData._ultra3DCar = true;

  const kind = v.spec.kind;
  const isAirOrWater =
    kind === 'helicopter' ||
    kind === 'fighter_jet' ||
    kind === 'seaplane' ||
    kind === 'jetpack' ||
    kind === 'boat' ||
    kind === 'jetski' ||
    kind === 'airboat' ||
    kind === 'submarine';
  if (isAirOrWater) return;

  const isBike = kind === 'bike' || kind === 'bullet_350' || kind === 'superbike' || kind === 'bmx' || kind === 'pizza_boy';
  const w = v.spec.width;
  const l = v.spec.length;

  // Glossy automotive clearcoat & reflection boost on existing body paint meshes
  v.rig.bodyTilt.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const m = child.material;
      if (m instanceof THREE.MeshStandardMaterial && !m.transparent && m.roughness < 0.65 && m.roughness > 0.12) {
        m.roughness = Math.min(m.roughness, 0.24);
        m.metalness = Math.max(m.metalness, 0.38);
        m.envMapIntensity = 1.45;
      }
    }
  });

  // Grounded soft contact shadow under chassis
  const shadowGeo = new THREE.BoxGeometry(w * 1.18, 0.02, l * 1.12);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x05080f,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.03;
  g.add(shadow);

  if (isBike) return;

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.14,
  });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const bodyAccent = new THREE.Group();

  // 1. 3D Chrome Side Mirrors
  for (const sx of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.06), chromeMat);
    stalk.position.set(sx * (w * 0.5 + 0.04), 0.96, l * 0.15);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.18), chromeMat);
    cap.position.set(sx * (w * 0.5 + 0.14), 0.98, l * 0.14);
    bodyAccent.add(stalk, cap);
  }

  // 2. Crisp Front LED DRL Headlight Bars
  for (const sx of [-1, 1]) {
    const drl = new THREE.Mesh(new THREE.BoxGeometry(Math.min(0.46, w * 0.22), 0.075, 0.06), drlMat);
    drl.position.set(sx * (w * 0.31), 0.62, l * 0.49);
    bodyAccent.add(drl);
  }

  // 3. Sleek Twin Rear LED Taillight Strips
  for (const sx of [-1, 1]) {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(Math.min(0.52, w * 0.26), 0.085, 0.06), tailMat);
    tail.position.set(sx * (w * 0.31), 0.66, -l * 0.49);
    bodyAccent.add(tail);
  }

  // 4. Twin Chrome Exhaust Tips
  for (const sx of [-0.26, 0.26]) {
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8), chromeMat);
    ex.rotation.x = Math.PI / 2;
    ex.position.set(sx * w * 0.65, 0.28, -l * 0.5);
    bodyAccent.add(ex);
  }

  // 5. Roof Shark-Fin Antenna
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 4), chromeMat);
  fin.scale.set(0.55, 1, 1.8);
  fin.position.set(0, kind === 'desi_truck' || kind === 'double_decker' || kind === 'truck' ? 2.45 : 1.48, -l * 0.18);
  bodyAccent.add(fin);

  v.rig.bodyTilt.add(bodyAccent);
}

export class Ultra3DAllPack {
  private readonly root = new THREE.Group();
  private readonly scene: THREE.Scene;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private elapsed = 0;

  // 1. Real-Time GLSL Animated Water Shader Meshes
  private readonly waterUniforms = {
    uTime: { value: 0 },
    uSunColor: { value: new THREE.Color(0xfff4d6) },
    uDeepColor: { value: new THREE.Color(0x0369a1) },
    uShallowColor: { value: new THREE.Color(0x38bdf8) },
  };
  private waterMats: THREE.ShaderMaterial[] = [];

  // 2. Volumetric 3D Clouds, God Rays & Lightning Bolt
  private readonly clouds: CloudCluster[] = [];
  private cloudMat!: THREE.MeshStandardMaterial;
  private godRaysGroup!: THREE.Group;
  private godRayMat!: THREE.MeshBasicMaterial;
  private lightningGroup!: THREE.Group;
  private lightningMat!: THREE.MeshBasicMaterial;
  private lightningTimer = 4;
  private lightningFlash = 0;

  // 3. Working 3D Traffic Signals
  private readonly signals: TrafficLightUnit[] = [];
  private signalTimer = 0;

  // 4. Breakable 3D Street Props & Crash Sparks
  private readonly props: BreakableProp[] = [];
  private sparkMesh!: THREE.InstancedMesh;
  private readonly sparks: CrashSpark[] = [];
  private sparkCursor = 0;

  // 5. Active Vehicle Volumetric Dual Headlight Cones
  private headlightGroup!: THREE.Group;
  private headlightMat!: THREE.MeshBasicMaterial;

  // 6. Tracked NPC Rain Umbrellas
  private umbrellasVisible = false;

  constructor(
    scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    initialVehicles: WorldVehicle[],
  ) {
    this.scene = scene;
    this.getSurfaceHeight = getSurfaceHeight;

    this.buildAnimatedWater();
    this.buildVolumetricCloudsAndSkyFX();
    this.buildTrafficSignals();
    this.buildBreakablePropsAndSparks();
    this.buildActiveHeadlightCones();

    for (const v of initialVehicles) {
      enhanceVehicleUltra3D(v);
    }

    this.scene.add(this.root);
  }

  private buildAnimatedWater(): void {
    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: this.waterUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          vUv = uv;
          vec3 p = position;
          float w = sin(p.x * 0.25 + uTime * 1.9) * 0.08 + cos(p.y * 0.32 + uTime * 1.4) * 0.06;
          p.z += w;
          vWave = w;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunColor;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          float ripple = sin(vUv.x * 46.0 + uTime * 2.6) * cos(vUv.y * 42.0 - uTime * 2.1);
          float spec = pow(max(0.0, ripple * 0.5 + 0.5), 7.0);
          float edgeFoam = smoothstep(0.42, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
          vec3 col = mix(uDeepColor, uShallowColor, 0.35 + vWave * 2.2);
          col = mix(col, uSunColor, spec * 0.55);
          col = mix(col, vec3(0.95, 0.98, 1.0), edgeFoam * 0.42);
          gl_FragColor = vec4(col, 0.62 + spec * 0.22);
        }
      `,
    });
    this.waterMats.push(waterMat);

    const addWaterPatch = (x: number, y: number, z: number, w: number, d: number) => {
      const geo = new THREE.BoxGeometry(w, d, 0.25, 18, 18, 1);
      const mesh = new THREE.Mesh(geo, waterMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y, z);
      mesh.renderOrder = 1;
      this.root.add(mesh);
    };

    // Golden Temple Amrit Sarovar Pool
    addWaterPatch(MONUMENT_ANCHORS.goldenTemple.x, 0.44, MONUMENT_ANCHORS.goldenTemple.z, 18.2, 16.2);
    // Taj Mahal Charbagh Reflecting Pool
    addWaterPatch(MONUMENT_ANCHORS.tajMahal.x, 0.24, MONUMENT_ANCHORS.tajMahal.z + 12.1, 4.7, 7.6);
    // Coastal Arabian Sea Shimmer Band west of Mumbai / Gateway of India
    addWaterPatch(MONUMENT_ANCHORS.gatewayOfIndia.x - 46, 0.14, MONUMENT_ANCHORS.gatewayOfIndia.z, 76, 130);
  }

  private buildVolumetricCloudsAndSkyFX(): void {
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const puffGeo = new THREE.IcosahedronGeometry(1.1, 1);
    for (let i = 0; i < 18; i++) {
      const cg = new THREE.Group();
      const puffs = 2;
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(puffGeo, this.cloudMat);
        const rx = 12 + ((i * 7 + p * 3) % 10);
        const rz = 10 + ((i + p * 5) % 8);
        m.scale.set(rx * 0.9, 3.2, rz * 0.9);
        m.position.set((p - 0.5) * 9, p * 1.4, Math.sin(i + p) * 2.5);
        m.rotation.y = (i + p) * 0.5;
        cg.add(m);
      }
      const x = -190 + (i * 27) % 400;
      const y = 52 + (i % 5) * 5.8;
      const z = -160 + ((i * 41) % 320);
      cg.position.set(x, y, z);
      this.root.add(cg);
      this.clouds.push({ group: cg, speed: 1.4 + (i % 4) * 0.55, baseY: y, minX: -220, maxX: 250 });
    }

    // Golden-Hour God Rays angled down over India Gate Plaza
    this.godRaysGroup = new THREE.Group();
    this.godRayMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i++) {
      const shaft = new THREE.Mesh(new THREE.ConeGeometry(7.5, 42, 10, 1, true), this.godRayMat);
      shaft.position.set(-14 + i * 10, 20, -22 + (i % 2) * 8);
      shaft.rotation.z = 0.42;
      shaft.rotation.x = 0.14;
      this.godRaysGroup.add(shaft);
    }
    this.root.add(this.godRaysGroup);

    // Storm 3D Jagged Lightning Bolt
    this.lightningGroup = new THREE.Group();
    this.lightningMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const boltPts = [
      new THREE.Vector3(0, 56, 0),
      new THREE.Vector3(-2.4, 42, 1.2),
      new THREE.Vector3(2.8, 29, -0.8),
      new THREE.Vector3(-1.8, 16, 1.0),
      new THREE.Vector3(0.6, 0, 0),
    ];
    for (let i = 0; i < boltPts.length - 1; i++) {
      const a = boltPts[i];
      const b = boltPts[i + 1];
      const len = a.distanceTo(b);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, len, 6), this.lightningMat);
      seg.position.copy(a).lerp(b, 0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      this.lightningGroup.add(seg);
    }
    this.lightningGroup.visible = false;
    this.root.add(this.lightningGroup);
  }

  private buildTrafficSignals(): void {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.4 });
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
    const intersections: Array<[number, number, number]> = [
      [-10, -8, 0],
      [20, -8, Math.PI / 2],
      [-10, 30, Math.PI],
      [20, 30, -Math.PI / 2],
    ];

    intersections.forEach(([ix, iz, rotY], idx) => {
      const g = new THREE.Group();
      const gy = this.getSurfaceHeight(ix, iz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.8, 8), poleMat);
      pole.position.y = 2.9;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.14), poleMat);
      arm.position.set(1.4, 5.5, 0);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.55, 0.45), housingMat);
      box.position.set(2.6, 5.1, 0);

      const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const yellowMat = new THREE.MeshBasicMaterial({ color: 0x3b2f0b });
      const greenMat = new THREE.MeshBasicMaterial({ color: 0x0b2d1b });
      const lensGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12);
      lensGeo.rotateX(Math.PI / 2);

      const rLens = new THREE.Mesh(lensGeo, redMat);
      rLens.position.set(2.6, 5.56, 0.24);
      const yLens = new THREE.Mesh(lensGeo, yellowMat);
      yLens.position.set(2.6, 5.1, 0.24);
      const gLens = new THREE.Mesh(lensGeo, greenMat);
      gLens.position.set(2.6, 4.64, 0.24);

      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.04, 16), glowMat);
      pool.position.set(2.6, 0.04, 0.6);

      g.add(pole, arm, box, rLens, yLens, gLens, pool);
      g.position.set(ix, gy, iz);
      g.rotation.y = rotY;
      this.root.add(g);

      this.signals.push({ redMat, yellowMat, greenMat, glowMat, phaseOffset: idx * 3.0 });
    });
  }

  private buildBreakablePropsAndSparks(): void {
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
    const whiteBandMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xb47b44, roughness: 0.82 });
    const barMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.52, metalness: 0.4 });

    const placements: Array<{ x: number; z: number; type: 'cone' | 'crate' | 'barricade' }> = [
      { x: -11, z: -2, type: 'cone' },
      { x: -11, z: 2, type: 'cone' },
      { x: 12, z: -6, type: 'cone' },
      { x: 12, z: 14, type: 'crate' },
      { x: -20, z: 14, type: 'crate' },
      { x: -18, z: -22, type: 'barricade' },
      { x: 18, z: -22, type: 'barricade' },
      { x: 30, z: 6, type: 'cone' },
      { x: -30, z: 10, type: 'crate' },
      { x: 4, z: 22, type: 'cone' },
      { x: -4, z: 22, type: 'cone' },
      { x: 24, z: 24, type: 'barricade' },
      { x: -24, z: -4, type: 'crate' },
      { x: 38, z: -12, type: 'cone' },
      { x: -38, z: 18, type: 'crate' },
      { x: 14, z: -38, type: 'barricade' },
    ];

    for (const p of placements) {
      const g = new THREE.Group();
      const gy = this.getSurfaceHeight(p.x, p.z);
      let radius = 0.7;
      if (p.type === 'cone') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), coneMat);
        base.position.y = 0.04;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 10), coneMat);
        cone.position.y = 0.42;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.15, 10), whiteBandMat);
        band.position.y = 0.44;
        g.add(base, cone, band);
        radius = 0.65;
      } else if (p.type === 'crate') {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), crateMat);
        box.position.y = 0.425;
        const trim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 1.0), barMat);
        trim.position.y = 0.425;
        g.add(box, trim);
        radius = 0.85;
      } else {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.25), barMat);
        bar.position.y = 0.72;
        const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 6), whiteBandMat);
        legL.position.set(-0.82, 0.47, 0);
        const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 6), whiteBandMat);
        legR.position.set(0.82, 0.47, 0);
        g.add(bar, legL, legR);
        radius = 1.25;
      }
      g.position.set(p.x, gy, p.z);
      this.root.add(g);
      this.props.push({
        mesh: g,
        homeX: p.x,
        homeY: gy,
        homeZ: p.z,
        x: p.x,
        y: gy,
        z: p.z,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        rz: 0,
        vrx: 0,
        vrz: 0,
        hit: false,
        respawnTimer: 0,
        radius,
      });
    }

    // Pooled metal crash sparks (90 instances)
    const sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.34);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
    });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, 90);
    this.sparkMesh.frustumCulled = false;
    this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _mat.makeScale(0, 0, 0);
    for (let i = 0; i < 90; i++) {
      this.sparks.push({ active: false, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, age: 0, maxAge: 0.5 });
      this.sparkMesh.setMatrixAt(i, _mat);
    }
    this.root.add(this.sparkMesh);
  }

  private buildActiveHeadlightCones(): void {
    this.headlightGroup = new THREE.Group();
    this.headlightMat = new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beamGeo = new THREE.ConeGeometry(2.1, 11.5, 14, 1, true);
    beamGeo.rotateX(-Math.PI / 2);
    for (const sx of [-0.68, 0.68]) {
      const cone = new THREE.Mesh(beamGeo, this.headlightMat);
      cone.position.set(sx, 0.55, 8.2);
      this.headlightGroup.add(cone);
    }
    this.headlightGroup.visible = false;
    this.root.add(this.headlightGroup);
  }

  private emitSparks(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const idx = this.sparkCursor;
      this.sparkCursor = (this.sparkCursor + 1) % this.sparks.length;
      const s = this.sparks[idx];
      s.active = true;
      s.x = x;
      s.y = y + 0.35;
      s.z = z;
      const a = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 8;
      s.vx = Math.cos(a) * spd;
      s.vy = 2.8 + Math.random() * 5.2;
      s.vz = Math.sin(a) * spd;
      s.age = 0;
      s.maxAge = 0.35 + Math.random() * 0.25;
    }
  }

  private updateNpcUmbrellas(npcs: WorldNpc[], show: boolean): void {
    if (show === this.umbrellasVisible && !show) return;
    this.umbrellasVisible = show;
    for (let i = 0; i < npcs.length; i++) {
      const g = npcs[i]?.rig?.group;
      if (!g) continue;
      let umb = g.userData._rainUmbrella as THREE.Group | undefined;
      if (show && !umb) {
        umb = new THREE.Group();
        const col = UMBRELLA_COLORS[i % UMBRELLA_COLORS.length];
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.05, 6),
          new THREE.MeshBasicMaterial({ color: 0x1e293b }),
        );
        pole.position.y = 0.4;
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.68, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, side: THREE.DoubleSide }),
        );
        dome.scale.set(1, 0.55, 1);
        dome.position.y = 0.85;
        umb.add(pole, dome);
        umb.position.set(0.18, 1.35, 0.1);
        g.add(umb);
        g.userData._rainUmbrella = umb;
      }
      if (umb) umb.visible = show;
    }
  }

  public update(opts: {
    dt: number;
    gameTimeHours: number;
    weather: WeatherType;
    activeVehicle: WorldVehicle | null;
    npcs: WorldNpc[];
    isMainOutdoor: boolean;
  }): void {
    const dt = Math.min(0.05, Math.max(0.001, opts.dt));
    this.elapsed += dt;
    this.root.visible = opts.isMainOutdoor;
    if (!opts.isMainOutdoor) return;

    const h = opts.gameTimeHours;
    const isNight = h >= 18.2 || h <= 6.2;
    const isGolden = (h >= 5.5 && h <= 8.5) || (h >= 16.5 && h <= 19.3);
    const isStorm = opts.weather === 'storm';
    const isWet = opts.weather !== 'clear';

    // 1. Water shader animation + sky tint sync
    this.waterUniforms.uTime.value = this.elapsed;
    if (isNight) {
      this.waterUniforms.uSunColor.value.setHex(0x60a5fa);
      this.waterUniforms.uDeepColor.value.setHex(0x0b1730);
      this.waterUniforms.uShallowColor.value.setHex(0x1e3a5f);
    } else if (isGolden) {
      this.waterUniforms.uSunColor.value.setHex(0xfdba74);
      this.waterUniforms.uDeepColor.value.setHex(0x0c4a6e);
      this.waterUniforms.uShallowColor.value.setHex(0x0ea5e9);
    } else {
      this.waterUniforms.uSunColor.value.setHex(0xfffbeb);
      this.waterUniforms.uDeepColor.value.setHex(0x0369a1);
      this.waterUniforms.uShallowColor.value.setHex(0x38bdf8);
    }

    // 2. Drifting 3D clouds
    this.cloudMat.color.setHex(isStorm ? 0x64748b : isNight ? 0x334155 : isGolden ? 0xfed7aa : 0xffffff);
    this.cloudMat.opacity = isStorm ? 0.92 : isNight ? 0.48 : 0.78;
    for (const c of this.clouds) {
      c.group.position.x += c.speed * (isStorm ? 2.4 : 1.0) * dt;
      if (c.group.position.x > c.maxX) c.group.position.x = c.minX;
      c.group.position.y = c.baseY + Math.sin(this.elapsed * 0.4 + c.group.position.z) * 0.65;
    }

    // Golden-hour God Rays fade
    const rayTarget = isGolden && !isStorm ? 0.085 : 0;
    this.godRayMat.opacity += (rayTarget - this.godRayMat.opacity) * Math.min(1, dt * 2.0);
    this.godRaysGroup.visible = this.godRayMat.opacity > 0.006;

    // Storm Lightning Bolts
    if (isStorm) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 3.5 + Math.random() * 6.0;
        this.lightningFlash = 0.28;
        this.lightningGroup.position.set(-40 + Math.random() * 80, 0, -45 + Math.random() * 60);
        this.lightningGroup.visible = true;
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt);
        this.lightningMat.opacity = this.lightningFlash > 0.04 ? 0.95 : 0;
        if (this.lightningFlash <= 0) this.lightningGroup.visible = false;
      }
    } else if (this.lightningGroup.visible) {
      this.lightningGroup.visible = false;
    }

    // 3. Working 3D Traffic Signals cycle (Red 4.5s -> Green 4.5s -> Yellow 1.5s)
    this.signalTimer += dt;
    for (const sig of this.signals) {
      const cyc = (this.signalTimer + sig.phaseOffset) % 10.5;
      const isGreen = cyc < 4.5;
      const isYellow = cyc >= 4.5 && cyc < 6.0;
      const isRed = cyc >= 6.0;
      sig.redMat.color.setHex(isRed ? 0xff2b2b : 0x3a1010);
      sig.yellowMat.color.setHex(isYellow ? 0xfacc15 : 0x3b2f0b);
      sig.greenMat.color.setHex(isGreen ? 0x22c55e : 0x0b2d1b);
      sig.glowMat.color.setHex(isRed ? 0xef4444 : isYellow ? 0xfacc15 : 0x22c55e);
      sig.glowMat.opacity = isNight || isWet ? 0.2 : 0.07;
    }

    // 4. Breakable 3D street props + crash sparks
    const v = opts.activeVehicle;
    if (v) {
      enhanceVehicleUltra3D(v);
      const speed = Math.abs(v.speed);
      if (speed > 2.2) {
        for (const p of this.props) {
          if (p.hit) continue;
          const dist = Math.hypot(v.x - p.x, v.z - p.z);
          if (dist < p.radius + v.spec.width * 0.55) {
            p.hit = true;
            p.respawnTimer = 18;
            const nx = (p.x - v.x) / Math.max(0.1, dist);
            const nz = (p.z - v.z) / Math.max(0.1, dist);
            const launch = Math.min(18, 5 + speed * 0.72);
            p.vx = nx * launch + v.vx * 0.45;
            p.vz = nz * launch + v.vz * 0.45;
            p.vy = 4.2 + Math.random() * 3.8;
            p.vrx = (Math.random() - 0.5) * 14;
            p.vrz = (Math.random() - 0.5) * 14;
            this.emitSparks(p.x, p.y, p.z, 14);
          }
        }
      }
    }

    for (const p of this.props) {
      if (!p.hit) continue;
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        p.hit = false;
        p.x = p.homeX;
        p.y = p.homeY;
        p.z = p.homeZ;
        p.vx = p.vy = p.vz = p.rx = p.rz = p.vrx = p.vrz = 0;
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.set(0, 0, 0);
        continue;
      }
      p.vy -= 18 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += p.vrx * dt;
      p.rz += p.vrz * dt;
      if (p.y < p.homeY) {
        p.y = p.homeY;
        p.vy = -p.vy * 0.34;
        p.vx *= 0.66;
        p.vz *= 0.66;
        p.vrx *= 0.6;
        p.vrz *= 0.6;
      }
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.set(p.rx, 0, p.rz);
    }

    let sparkDirty = false;
    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      sparkDirty = true;
      s.age += dt;
      if (s.age >= s.maxAge) {
        s.active = false;
        _mat.makeScale(0, 0, 0);
        this.sparkMesh.setMatrixAt(i, _mat);
        continue;
      }
      s.vy -= 16 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      _pos.set(s.x, s.y, s.z);
      _euler.set(0, Math.atan2(s.vx, s.vz), 0);
      _quat.setFromEuler(_euler);
      const sc = 1 - s.age / s.maxAge;
      _scale.set(sc, sc, sc * 1.4);
      _mat.compose(_pos, _quat, _scale);
      this.sparkMesh.setMatrixAt(i, _mat);
    }
    if (sparkDirty) this.sparkMesh.instanceMatrix.needsUpdate = true;

    // 5. Active Vehicle Volumetric Dual Headlight Cones (night / rain / storm)
    const showBeams = Boolean(v) && (isNight || isWet);
    this.headlightGroup.visible = showBeams;
    if (showBeams && v) {
      this.headlightGroup.position.set(v.x, v.y, v.z);
      this.headlightGroup.rotation.y = v.heading;
      this.headlightMat.opacity = isNight ? 0.14 : 0.08;
    }

    // 6. Auto Rain Umbrellas on nearby walking NPCs
    this.updateNpcUmbrellas(opts.npcs, isWet);
  }

  public dispose(): void {
    this.scene.remove(this.root);
    for (const m of this.waterMats) m.dispose();
    this.cloudMat?.dispose();
    this.godRayMat?.dispose();
    this.lightningMat?.dispose();
    this.headlightMat?.dispose();
    for (const sig of this.signals) {
      sig.redMat.dispose();
      sig.yellowMat.dispose();
      sig.greenMat.dispose();
      sig.glowMat.dispose();
    }
  }
}
