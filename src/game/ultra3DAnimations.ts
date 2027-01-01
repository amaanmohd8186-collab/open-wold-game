import * as THREE from 'three';
import type { CharacterRig, VehicleRig } from './models';
import type { WorldVehicle } from './world';
import type { WeatherType } from './types';

export type DesiEmoteId = 'namaste' | 'bhangra' | 'salute' | 'selfie';

export interface Ultra3DUiState {
  oceanWavesEnabled: boolean;
  birdsEnabled: boolean;
  lanternsActive: boolean;
  fireworksActive: boolean;
  snowActive: boolean;
  activeEmote: DesiEmoteId | null;
  speedLinesIntensity: number; // 0..1
  wipersRunning: boolean;
  patakaCount: number;
}

interface BirdAgent {
  angle: number;
  radius: number;
  speed: number;
  baseY: number;
  centerX: number;
  centerZ: number;
  phase: number;
  scale: number;
}

interface LanternAgent {
  x: number;
  y: number;
  z: number;
  speedY: number;
  swayPhase: number;
  swayAmp: number;
  scale: number;
}

interface SnowAgent {
  x: number;
  y: number;
  z: number;
  fallSpeed: number;
  driftPhase: number;
}

interface FireworkRocket {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vy: number;
  targetY: number;
  color: number;
}

interface FireworkSpark {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  maxScale: number;
}

interface VehicleFxAttachment {
  vehicle: WorldVehicle;
  wiperPivotL: THREE.Group;
  wiperPivotR: THREE.Group;
  wiperGroup: THREE.Group;
  discMats: THREE.MeshBasicMaterial[];
  discGroup: THREE.Group;
  patakaMeshL: THREE.Mesh;
  patakaMeshR: THREE.Mesh;
  patakaMat: THREE.MeshBasicMaterial;
  coneGroup: THREE.Group;
}

const BIRD_COUNT = 64;
const LANTERN_COUNT = 44;
const SNOW_COUNT = 96;

function createTricolorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ff9933';
    ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = '#138808';
    ctx.fillRect(0, 213, 512, 107);

    // Ashoka Chakra
    const cx = 256;
    const cy = 160;
    const r = 40;
    ctx.strokeStyle = '#000080';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = '#000080';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export class Ultra3DAnimationsSystem {
  private readonly root = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private elapsed = 0;
  private disposed = false;

  // 1. Custom GLSL Ocean Wave Shader
  private oceanMat: THREE.ShaderMaterial | null = null;
  private oceanMesh: THREE.Mesh | null = null;
  private oceanWavesEnabled = true;

  // 2. InstancedMesh Living Sky (Flapping Birds, Sky Lanterns, 3D Snowflakes)
  private birdsMesh: THREE.InstancedMesh | null = null;
  private birdAgents: BirdAgent[] = [];
  private birdsEnabled = true;

  private lanternsMesh: THREE.InstancedMesh | null = null;
  private lanternAgents: LanternAgent[] = [];
  private lanternsManual = false;
  private lanternsActive = false;

  private snowMesh: THREE.InstancedMesh | null = null;
  private snowAgents: SnowAgent[] = [];
  private snowManual = false;
  private snowActive = false;

  // 3. Vertex-Wave Cloth Flags & Banners
  private flagUniforms: Array<{ uTime: { value: number }; uWind: { value: number } }> = [];
  private flagTex: THREE.CanvasTexture | null = null;

  // 4. Vehicle Ultra-FX (Wipers, Glowing Brake Discs, Pataka Backfire, Headlight Cones)
  private vehicleFx: VehicleFxAttachment | null = null;
  private patakaTimer = 0;
  private patakaCooldown = 0;
  private patakaCount = 0;
  private prevSpeedAbs = 0;
  private brakeHeat = 0;
  private blinkPhase = 0;
  private wipersRunning = false;

  // 5. Diwali Fireworks & Volumetric Streetlamp Cones
  private fireworksManual = false;
  private fireworksActive = false;
  private fireworkSpawnTimer = 0;
  private fireworkRockets: FireworkRocket[] = [];
  private fireworkSparks: FireworkSpark[] = [];
  private godRayCones: THREE.Mesh[] = [];
  private godRayMat: THREE.MeshBasicMaterial | null = null;

  // 6. Procedural Hero Desi Emotes & Expanding Shockwave Rings
  private activeEmote: DesiEmoteId | null = null;
  private emoteTimer = 0;
  private emoteDuration = 3.2;
  private shockwaves: ShockwaveRing[] = [];
  private speedLinesIntensity = 0;

  private readonly dummy = new THREE.Object3D();

  constructor(worldGroup: THREE.Group, getSurfaceHeight: (x: number, z: number) => number) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.root.name = 'ultra_3d_animations_root';
    this.worldGroup.add(this.root);

    this.buildGLSLOceanWaves();
    this.buildFlappingBirds();
    this.buildSkyLanterns();
    this.buildSnowflakes();
    this.buildWavingFlags();
    this.buildVolumetricStreetlampCones();
    this.buildShockwavePool();
  }

  private buildGLSLOceanWaves(): void {
    const geo = new THREE.PlaneGeometry(160, 260, 40, 60);
    geo.rotateX(-Math.PI / 2);

    this.oceanMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSunColor: { value: new THREE.Color(0xffb454) },
        uWaterDeep: { value: new THREE.Color(0x063858) },
        uWaterShallow: { value: new THREE.Color(0x1493b8) },
      },
      vertexShader: `
        uniform float uTime;
        varying float vWave;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float w1 = sin(p.x * 0.14 + uTime * 1.9) * 0.32;
          float w2 = cos(p.z * 0.11 - uTime * 1.45) * 0.28;
          float w3 = sin((p.x + p.z) * 0.22 + uTime * 2.6) * 0.14;
          p.y += w1 + w2 + w3;
          vWave = (w1 + w2 + w3);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunColor;
        uniform vec3 uWaterDeep;
        uniform vec3 uWaterShallow;
        varying float vWave;
        varying vec2 vUv;
        void main() {
          float shore = smoothstep(0.0, 0.28, vUv.x);
          vec3 baseCol = mix(uWaterShallow, uWaterDeep, shore);
          float foam = smoothstep(0.42, 0.68, vWave) * (0.45 + 0.35 * (1.0 - shore));
          float glint = pow(max(0.0, sin(vUv.y * 42.0 + uTime * 3.1) * cos(vUv.x * 28.0 - uTime * 2.0)), 6.0);
          vec3 col = baseCol + vec3(0.85, 0.96, 1.0) * foam * 0.55 + uSunColor * glint * 0.42;
          gl_FragColor = vec4(col, 0.62);
        }
      `,
    });

    this.oceanMesh = new THREE.Mesh(geo, this.oceanMat);
    // Align along Marine Drive coastline east side
    this.oceanMesh.position.set(148, -0.05, 0);
    this.root.add(this.oceanMesh);
  }

  private buildFlappingBirds(): void {
    // Low-poly winged bird silhouette
    const shape = new THREE.ConeGeometry(0.18, 0.72, 3);
    shape.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    this.birdsMesh = new THREE.InstancedMesh(shape, mat, BIRD_COUNT);
    this.birdsMesh.frustumCulled = false;

    for (let i = 0; i < BIRD_COUNT; i++) {
      this.birdAgents.push({
        angle: Math.random() * Math.PI * 2,
        radius: 18 + Math.random() * 68,
        speed: 0.22 + Math.random() * 0.36,
        baseY: 22 + Math.random() * 32,
        centerX: (Math.random() - 0.5) * 45,
        centerZ: -20 + (Math.random() - 0.5) * 65,
        phase: Math.random() * Math.PI * 2,
        scale: 0.75 + Math.random() * 0.85,
      });
    }
    this.root.add(this.birdsMesh);
  }

  private buildSkyLanterns(): void {
    const geo = new THREE.CylinderGeometry(0.28, 0.18, 0.48, 8);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9 });
    this.lanternsMesh = new THREE.InstancedMesh(geo, mat, LANTERN_COUNT);
    this.lanternsMesh.frustumCulled = false;
    this.lanternsMesh.visible = false;

    for (let i = 0; i < LANTERN_COUNT; i++) {
      this.lanternAgents.push({
        x: (Math.random() - 0.5) * 140,
        y: 6 + Math.random() * 58,
        z: -20 + (Math.random() - 0.5) * 140,
        speedY: 1.4 + Math.random() * 1.9,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.6 + Math.random() * 1.1,
        scale: 0.8 + Math.random() * 0.9,
      });
    }
    this.root.add(this.lanternsMesh);
  }

  private buildSnowflakes(): void {
    const geo = new THREE.OctahedronGeometry(0.14, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 });
    this.snowMesh = new THREE.InstancedMesh(geo, mat, SNOW_COUNT);
    this.snowMesh.frustumCulled = false;
    this.snowMesh.visible = false;

    for (let i = 0; i < SNOW_COUNT; i++) {
      this.snowAgents.push({
        x: (Math.random() - 0.5) * 65,
        y: Math.random() * 34,
        z: (Math.random() - 0.5) * 65,
        fallSpeed: 2.2 + Math.random() * 2.5,
        driftPhase: Math.random() * Math.PI * 2,
      });
    }
    this.root.add(this.snowMesh);
  }

  private createWavingFlag(
    width: number,
    height: number,
    matParams: { map?: THREE.CanvasTexture; color?: number },
    wind: number,
  ): THREE.Mesh {
    const geo = new THREE.BoxGeometry(width, height, 0.045, 18, 8, 1);
    // Anchor left edge at x=0
    geo.translate(width * 0.5, 0, 0);
    const uniforms = {
      uTime: { value: 0 },
      uWind: { value: wind },
      uHasTex: { value: matParams.map ? 1.0 : 0.0 },
      uTex: { value: matParams.map ?? null },
      uColor: { value: new THREE.Color(matParams.color ?? 0xffffff) },
    };
    this.flagUniforms.push(uniforms);
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        uniform float uTime;
        uniform float uWind;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float pin = uv.x;
          float wave1 = sin(p.x * 2.1 - uTime * 4.4) * 0.36 * pin * uWind;
          float wave2 = cos(p.y * 2.8 - uTime * 3.1) * 0.14 * pin * uWind;
          p.z += wave1 + wave2;
          p.y += sin(p.x * 1.4 - uTime * 2.8) * 0.08 * pin * uWind;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uHasTex;
        uniform sampler2D uTex;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          vec3 col = uHasTex > 0.5 ? texture2D(uTex, vUv).rgb : uColor;
          // Subtle cloth sheen ripple
          float shade = 0.88 + 0.14 * vUv.y;
          gl_FragColor = vec4(col * shade, 1.0);
        }
      `,
    });
    return new THREE.Mesh(geo, mat);
  }

  private buildWavingFlags(): void {
    this.flagTex = createTricolorTexture();

    // Monumental Indian Tricolor Flag Pole near central plaza
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.22 });
    const poleGroup = new THREE.Group();
    const px = 14;
    const pz = -36;
    poleGroup.position.set(px, this.getSurfaceHeight(px, pz), pz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 0.8, 12), poleMat);
    base.position.y = 0.4;
    poleGroup.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 24, 10), poleMat);
    pole.position.y = 12;
    poleGroup.add(pole);

    const flag = this.createWavingFlag(7.4, 4.6, { map: this.flagTex }, 1.15);
    flag.position.set(0.12, 21.6, 0);
    poleGroup.add(flag);
    this.root.add(poleGroup);

    // Colorful fluttering bazaar banners along main avenue
    const bannerColors = [0xf97316, 0x22d3ee, 0xec4899, 0x10b981, 0xfbbf24, 0xf43f5e];
    for (let i = 0; i < bannerColors.length; i++) {
      const side = i % 2 === 0 ? -12 : 12;
      const bz = -18 + i * 16;
      const bg = new THREE.Group();
      bg.position.set(side, this.getSurfaceHeight(side, bz), bz);
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.2, 6), poleMat);
      staff.position.y = 3.1;
      bg.add(staff);
      const pennant = this.createWavingFlag(2.6, 1.25, { color: bannerColors[i] }, 0.95);
      pennant.position.set(0.06, 5.4, 0);
      bg.add(pennant);
      this.root.add(bg);
    }
  }

  private buildVolumetricStreetlampCones(): void {
    const geo = new THREE.ConeGeometry(4.2, 9.5, 14, 1, true);
    this.godRayMat = new THREE.MeshBasicMaterial({
      color: 0xffd580,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = -3; i <= 3; i++) {
      const lz = i * 24;
      const cone = new THREE.Mesh(geo, this.godRayMat);
      cone.position.set(10.5, this.getSurfaceHeight(10.5, lz) + 4.75, lz);
      this.root.add(cone);
      this.godRayCones.push(cone);
    }
  }

  private buildShockwavePool(): void {
    const geo = new THREE.TorusGeometry(0.85, 0.18, 8, 24);
    geo.rotateX(Math.PI / 2);
    geo.scale(1, 0.18, 1);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.shockwaves.push({ mesh, mat, age: 10, maxAge: 0.75, maxScale: 12 });
    }
  }

  public spawnShockwave(x: number, y: number, z: number, colorHex = 0x22d3ee, maxScale = 12): void {
    const sw = this.shockwaves.find((s) => s.age >= s.maxAge);
    if (!sw) return;
    sw.mesh.position.set(x, y + 0.18, z);
    sw.mat.color.setHex(colorHex);
    sw.mat.opacity = 0.9;
    sw.maxScale = maxScale;
    sw.age = 0;
    sw.mesh.visible = true;
  }

  private attachVehicleFx(v: WorldVehicle): void {
    if (this.vehicleFx?.vehicle === v) return;
    if (this.vehicleFx) {
      const old = this.vehicleFx;
      old.wiperGroup.parent?.remove(old.wiperGroup);
      old.discGroup.parent?.remove(old.discGroup);
      old.patakaMeshL.parent?.remove(old.patakaMeshL);
      old.patakaMeshR.parent?.remove(old.patakaMeshR);
      old.coneGroup.parent?.remove(old.coneGroup);
    }

    const rig: VehicleRig = v.rig;
    const w = v.spec.width;
    const len = v.spec.length;

    // 1. Windshield Wipers (animate during rain/storm)
    const wiperGroup = new THREE.Group();
    const wiperMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const makeWiper = (xOff: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(xOff, 1.32, len * 0.16);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.04), wiperMat);
      arm.position.y = 0.28;
      arm.rotation.x = -0.35;
      pivot.add(arm);
      wiperGroup.add(pivot);
      return pivot;
    };
    const wiperPivotL = makeWiper(-w * 0.24);
    const wiperPivotR = makeWiper(w * 0.14);
    rig.bodyTilt.add(wiperGroup);

    // 2. Glowing Hot Brake Discs inside wheel hubs
    const discGroup = new THREE.Group();
    const discMats: THREE.MeshBasicMaterial[] = [];
    const discGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12);
    discGeo.rotateZ(Math.PI / 2);
    for (const [dx, dz] of [
      [-w * 0.44, len * 0.3],
      [w * 0.44, len * 0.3],
      [-w * 0.44, -len * 0.3],
      [w * 0.44, -len * 0.3],
    ]) {
      const dm = new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending });
      const d = new THREE.Mesh(discGeo, dm);
      d.position.set(dx, 0.42, dz);
      discGroup.add(d);
      discMats.push(dm);
    }
    rig.group.add(discGroup);

    // 3. Exhaust Backfire Flame Pops ("Pataka")
    const patakaGeo = new THREE.ConeGeometry(0.22, 1.05, 8);
    patakaGeo.rotateX(-Math.PI / 2);
    const patakaMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    const patakaMeshL = new THREE.Mesh(patakaGeo, patakaMat);
    patakaMeshL.position.set(-w * 0.28, 0.36, -len * 0.56);
    patakaMeshL.visible = false;
    rig.group.add(patakaMeshL);

    const patakaMeshR = new THREE.Mesh(patakaGeo, patakaMat);
    patakaMeshR.position.set(w * 0.28, 0.36, -len * 0.56);
    patakaMeshR.visible = false;
    rig.group.add(patakaMeshR);

    // 4. Volumetric Headlight God-Ray Cones
    const coneGroup = new THREE.Group();
    const cGeo = new THREE.ConeGeometry(1.4, 8.5, 12, 1, true);
    cGeo.rotateX(Math.PI / 2);
    const cMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (const sx of [-w * 0.32, w * 0.32]) {
      const cone = new THREE.Mesh(cGeo, cMat);
      cone.position.set(sx, 0.72, len * 0.5 + 4.25);
      coneGroup.add(cone);
    }
    rig.group.add(coneGroup);

    this.vehicleFx = {
      vehicle: v,
      wiperPivotL,
      wiperPivotR,
      wiperGroup,
      discMats,
      discGroup,
      patakaMeshL,
      patakaMeshR,
      patakaMat,
      coneGroup,
    };
  }

  public triggerPatakaBurst(v: WorldVehicle | null): void {
    this.patakaTimer = 0.22;
    this.patakaCount += 1;
    if (v) {
      this.spawnShockwave(v.x, v.y, v.z, 0xf97316, 7.5);
      v.suspVy += 1.6;
    }
  }

  public triggerDesiEmote(emote: DesiEmoteId): void {
    this.activeEmote = emote;
    this.emoteTimer = this.emoteDuration;
  }

  public toggleLanterns(): void {
    this.lanternsManual = !this.lanternsManual;
  }

  public toggleFireworks(): void {
    this.fireworksManual = !this.fireworksManual;
  }

  public toggleSnow(): void {
    this.snowManual = !this.snowManual;
  }

  public toggleBirds(): void {
    this.birdsEnabled = !this.birdsEnabled;
    if (this.birdsMesh) this.birdsMesh.visible = this.birdsEnabled;
  }

  public toggleOceanWaves(): void {
    this.oceanWavesEnabled = !this.oceanWavesEnabled;
    if (this.oceanMesh) this.oceanMesh.visible = this.oceanWavesEnabled;
  }

  private launchFirework(playerX: number, playerZ: number): void {
    const colors = [0xff9933, 0xffffff, 0x138808, 0x22d3ee, 0xfbbf24, 0xec4899];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 6, 6),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    const rx = playerX + (Math.random() - 0.5) * 90;
    const rz = playerZ - 35 + (Math.random() - 0.5) * 65;
    mesh.position.set(rx, 4, rz);
    this.root.add(mesh);
    this.fireworkRockets.push({
      mesh,
      x: rx,
      y: 4,
      z: rz,
      vy: 30 + Math.random() * 14,
      targetY: 38 + Math.random() * 24,
      color: col,
    });
  }

  private explodeFirework(x: number, y: number, z: number, color: number): void {
    const geo = new THREE.SphereGeometry(0.22, 5, 5);
    const count = 26;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      this.root.add(mesh);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = 8 + Math.random() * 14;
      this.fireworkSparks.push({
        mesh,
        mat,
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd,
        vz: Math.sin(phi) * Math.sin(theta) * spd,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.6,
      });
    }
    this.spawnShockwave(x, y - 3, z, color, 9);
  }

  private applyHeroEmote(rig: CharacterRig | null, dt: number): void {
    if (!rig || !this.activeEmote) return;
    this.emoteTimer -= dt;
    if (this.emoteTimer <= 0) {
      this.activeEmote = null;
      return;
    }
    const t = this.elapsed;
    if (this.activeEmote === 'namaste') {
      rig.leftShoulder.rotation.set(-0.95, -0.35, -0.55);
      rig.rightShoulder.rotation.set(-0.95, 0.35, 0.55);
      rig.leftForearm.rotation.set(-0.85, 0.45, 0);
      rig.rightForearm.rotation.set(-0.85, -0.45, 0);
      rig.headGroup.rotation.x = 0.25 + Math.sin(t * 2.5) * 0.08;
    } else if (this.activeEmote === 'bhangra') {
      const beat = Math.sin(t * 11.0);
      rig.leftShoulder.rotation.set(-2.3 + beat * 0.25, 0, -0.55);
      rig.rightShoulder.rotation.set(-2.3 - beat * 0.25, 0, 0.55);
      rig.leftForearm.rotation.set(-0.55, 0, 0);
      rig.rightForearm.rotation.set(-0.55, 0, 0);
      rig.bodyPivot.position.y = Math.abs(beat) * 0.16;
      rig.hipGroup.rotation.z = beat * 0.14;
      rig.headGroup.rotation.z = -beat * 0.18;
    } else if (this.activeEmote === 'salute') {
      rig.rightShoulder.rotation.set(-1.75, 0.25, 0.45);
      rig.rightForearm.rotation.set(-1.25, -0.35, 0);
      rig.leftShoulder.rotation.set(0.05, 0, -0.1);
      rig.headGroup.rotation.set(-0.08, 0, 0);
    } else if (this.activeEmote === 'selfie') {
      rig.rightShoulder.rotation.set(-1.35, -0.25, 0.15);
      rig.rightForearm.rotation.set(-0.4, 0, 0);
      rig.leftShoulder.rotation.set(-0.2, 0.2, -0.55);
      rig.headGroup.rotation.set(-0.1, 0.25 + Math.sin(t * 3) * 0.1, 0.12);
    }
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerY: number;
    playerZ: number;
    gameTimeHours: number;
    weather: WeatherType;
    isSnowRegion: boolean;
    activeVehicle: WorldVehicle | null;
    isBraking: boolean;
    nitroActive: boolean;
    playerRig: CharacterRig | null;
    windGust?: number;
  }): void {
    if (this.disposed) return;
    const {
      dt,
      playerX,
      playerZ,
      gameTimeHours,
      weather,
      isSnowRegion,
      activeVehicle,
      isBraking,
      nitroActive,
      playerRig,
      windGust = 0.4,
    } = params;
    this.elapsed += dt;

    const isNight = gameTimeHours < 6.0 || gameTimeHours >= 18.6;
    const isWet = weather === 'rain' || weather === 'storm';

    // 1. GLSL Ocean Waves uniform
    if (this.oceanMat) {
      this.oceanMat.uniforms.uTime.value = this.elapsed;
      this.oceanMat.uniforms.uSunColor.value.setHex(isNight ? 0x93c5fd : 0xffb454);
    }

    // 2. Vertex-Wave Cloth Flags
    const flagWindScale = (isWet ? 1.85 : 1.05) * (0.75 + windGust * 0.55);
    for (const u of this.flagUniforms) {
      u.uTime.value = this.elapsed;
      u.uWind.value = flagWindScale;
    }

    // 3. Flapping Birds (single InstancedMesh draw call)
    if (this.birdsMesh && this.birdsEnabled) {
      for (let i = 0; i < BIRD_COUNT; i++) {
        const b = this.birdAgents[i];
        b.angle += b.speed * dt;
        const bx = b.centerX + Math.cos(b.angle) * b.radius;
        const bz = b.centerZ + Math.sin(b.angle) * b.radius;
        const by = b.baseY + Math.sin(this.elapsed * 2.2 + b.phase) * 2.4;
        const flap = 0.45 + Math.abs(Math.sin(this.elapsed * 12.0 + b.phase)) * 1.15;
        this.dummy.position.set(bx, by, bz);
        this.dummy.rotation.set(0, -b.angle, Math.sin(this.elapsed * 12.0 + b.phase) * 0.25);
        this.dummy.scale.set(b.scale * 1.65 * flap, b.scale * 0.35, b.scale);
        this.dummy.updateMatrix();
        this.birdsMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.birdsMesh.instanceMatrix.needsUpdate = true;
    }

    // 4. Diwali Sky Lanterns (auto at night or manual toggle)
    this.lanternsActive = this.lanternsManual || isNight;
    if (this.lanternsMesh) {
      this.lanternsMesh.visible = this.lanternsActive;
      if (this.lanternsActive) {
        for (let i = 0; i < LANTERN_COUNT; i++) {
          const l = this.lanternAgents[i];
          l.y += l.speedY * dt;
          if (l.y > 74) {
            l.y = 6;
            l.x = playerX + (Math.random() - 0.5) * 120;
            l.z = playerZ + (Math.random() - 0.5) * 120;
          }
          const lx = l.x + Math.sin(this.elapsed * 1.1 + l.swayPhase) * l.swayAmp;
          this.dummy.position.set(lx, l.y, l.z);
          this.dummy.rotation.set(0, this.elapsed * 0.5 + l.swayPhase, 0);
          this.dummy.scale.setScalar(l.scale);
          this.dummy.updateMatrix();
          this.lanternsMesh.setMatrixAt(i, this.dummy.matrix);
        }
        this.lanternsMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // 5. 3D Drifting Snowflakes (auto in Himalayan states or manual toggle)
    this.snowActive = this.snowManual || isSnowRegion;
    if (this.snowMesh) {
      this.snowMesh.visible = this.snowActive;
      if (this.snowActive) {
        for (let i = 0; i < SNOW_COUNT; i++) {
          const s = this.snowAgents[i];
          s.y -= s.fallSpeed * dt;
          if (s.y < 0) s.y = 32;
          const sx = playerX + s.x + Math.sin(this.elapsed * 1.4 + s.driftPhase) * 2.2;
          const sz = playerZ + s.z + Math.cos(this.elapsed * 1.2 + s.driftPhase) * 2.2;
          this.dummy.position.set(sx, s.y, sz);
          this.dummy.rotation.set(this.elapsed * 1.5, this.elapsed, 0);
          this.dummy.scale.setScalar(1.0);
          this.dummy.updateMatrix();
          this.snowMesh.setMatrixAt(i, this.dummy.matrix);
        }
        this.snowMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // 6. Volumetric Streetlamp God-Ray Cones
    if (this.godRayMat) {
      const targetOp = isNight || isWet ? 0.14 : 0.0;
      this.godRayMat.opacity += (targetOp - this.godRayMat.opacity) * Math.min(1, dt * 3);
    }

    // 7. Vehicle Ultra-FX (Wipers, Turn Blinkers, Glowing Brake Discs, Pataka Flames, Headlight Cones)
    this.wipersRunning = Boolean(activeVehicle && isWet);
    if (activeVehicle) {
      this.attachVehicleFx(activeVehicle);
      const fx = this.vehicleFx!;

      // Wipers sweep during monsoon rain/storm
      fx.wiperGroup.visible = isWet;
      if (isWet) {
        const sweep = Math.sin(this.elapsed * (weather === 'storm' ? 9.5 : 5.8)) * 0.72;
        fx.wiperPivotL.rotation.z = -0.35 + sweep;
        fx.wiperPivotR.rotation.z = -0.35 + sweep;
      }

      // Hot red glowing brake discs on hard brake/drift
      const spdAbs = Math.abs(activeVehicle.speed);
      if (isBraking && spdAbs > 6) {
        this.brakeHeat = Math.min(1, this.brakeHeat + dt * 2.6);
      } else {
        this.brakeHeat = Math.max(0, this.brakeHeat - dt * 0.9);
      }
      for (const dm of fx.discMats) {
        dm.opacity = this.brakeHeat * 0.92;
      }

      // Amber turn indicator blinkers based on steering
      this.blinkPhase += dt * 7.5;
      const blinkOn = Math.sin(this.blinkPhase) > 0;
      if (activeVehicle.rig.indicatorLeftMat) {
        activeVehicle.rig.indicatorLeftMat.emissiveIntensity =
          activeVehicle.steerAngle > 0.18 && blinkOn ? 3.8 : 0.1;
      }
      if (activeVehicle.rig.indicatorRightMat) {
        activeVehicle.rig.indicatorRightMat.emissiveIntensity =
          activeVehicle.steerAngle < -0.18 && blinkOn ? 3.8 : 0.1;
      }

      // Automatic Pataka exhaust backfire flame on hard deceleration from high speed or nitro burst
      if (this.patakaCooldown > 0) this.patakaCooldown -= dt;
      if (this.patakaCooldown <= 0 && ((nitroActive && spdAbs > 18) || (this.prevSpeedAbs > 24 && isBraking))) {
        this.patakaCooldown = nitroActive ? 0.45 : 1.1;
        this.triggerPatakaBurst(activeVehicle);
      }
      this.prevSpeedAbs = spdAbs;

      if (this.patakaTimer > 0) {
        this.patakaTimer -= dt;
        const fl = 0.8 + Math.random() * 0.7;
        fx.patakaMat.color.setHex(Math.random() > 0.45 ? 0xf97316 : 0x38bdf8);
        fx.patakaMeshL.visible = true;
        fx.patakaMeshR.visible = true;
        fx.patakaMeshL.scale.set(1, 1, fl);
        fx.patakaMeshR.scale.set(1, 1, fl);
      } else {
        fx.patakaMeshL.visible = false;
        fx.patakaMeshR.visible = false;
      }

      // Volumetric headlight god-ray cones at night/storm
      const coneTarget = isNight || isWet ? 0.16 : 0.0;
      for (const ch of fx.coneGroup.children) {
        const mat = (ch as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity += (coneTarget - mat.opacity) * Math.min(1, dt * 4);
      }

      // Nitro screen-edge speed lines intensity
      const targetLines = nitroActive ? Math.min(1, spdAbs / 28) : spdAbs > 36 ? 0.42 : 0;
      this.speedLinesIntensity += (targetLines - this.speedLinesIntensity) * Math.min(1, dt * 5);
    } else {
      this.speedLinesIntensity = Math.max(0, this.speedLinesIntensity - dt * 4);
    }

    // 8. Diwali Fireworks (auto at night or manual toggle)
    this.fireworksActive = this.fireworksManual || isNight;
    if (this.fireworksActive) {
      this.fireworkSpawnTimer -= dt;
      if (this.fireworkSpawnTimer <= 0) {
        this.fireworkSpawnTimer = this.fireworksManual ? 0.95 : 2.8;
        this.launchFirework(playerX, playerZ);
      }
    }
    for (let i = this.fireworkRockets.length - 1; i >= 0; i--) {
      const r = this.fireworkRockets[i];
      r.y += r.vy * dt;
      r.mesh.position.set(r.x, r.y, r.z);
      if (r.y >= r.targetY) {
        this.explodeFirework(r.x, r.y, r.z, r.color);
        this.root.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.fireworkRockets.splice(i, 1);
      }
    }
    for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
      const sp = this.fireworkSparks[i];
      sp.life += dt;
      sp.vy -= 9.5 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.mat.opacity = Math.max(0, 1 - sp.life / sp.maxLife);
      if (sp.life >= sp.maxLife) {
        this.root.remove(sp.mesh);
        sp.mat.dispose();
        this.fireworkSparks.splice(i, 1);
      }
    }

    // 9. Shockwave rings expand & fade
    for (const sw of this.shockwaves) {
      if (sw.age < sw.maxAge) {
        sw.age += dt;
        const p = sw.age / sw.maxAge;
        sw.mesh.scale.setScalar(0.8 + p * sw.maxScale);
        sw.mat.opacity = (1 - p) * 0.85;
        if (sw.age >= sw.maxAge) sw.mesh.visible = false;
      }
    }

    // 10. Procedural Desi Hero Emotes
    this.applyHeroEmote(playerRig, dt);
  }

  public getUiState(): Ultra3DUiState {
    return {
      oceanWavesEnabled: this.oceanWavesEnabled,
      birdsEnabled: this.birdsEnabled,
      lanternsActive: this.lanternsActive,
      fireworksActive: this.fireworksActive,
      snowActive: this.snowActive,
      activeEmote: this.activeEmote,
      speedLinesIntensity: this.speedLinesIntensity,
      wipersRunning: this.wipersRunning,
      patakaCount: this.patakaCount,
    };
  }

  public dispose(): void {
    this.disposed = true;
    this.flagTex?.dispose();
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
