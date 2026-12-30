import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { CharacterRig } from './models';
import type { WorldNpc, WorldVehicle } from './world';
import type { WeatherType } from './types';
import { getSoftCumulusCloudTexture } from './cloudTexture';

export interface PhotocinematicWorldUiState {
  volumetricRays: boolean;
  wetReflections: boolean;
  cinematicDof: boolean;
  vehiclePbrPlus: boolean;
  clothAndFaces: boolean;
  wetnessPct: number;
}

function hash2D(x: number, y: number, seed = 421): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeNormalTex(
  size: number,
  strength: number,
  repeat: number,
  maxAniso: number,
  hFn: (x: number, y: number) => number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      h[y * size + x] = hFn(x, y);
    }
  }
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (h[y * size + xp] - h[y * size + xm]) * strength;
      const dy = (h[yp * size + x] - h[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      img.data[i] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvasOr(c));
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function canvasOr(c: HTMLCanvasElement): HTMLCanvasElement {
  return c;
}

/**
 * Master Photocinematic World, Vehicles, Volumetric Sky/Rays, Wet Mirrors & Living NPC/Cloth System:
 * 1. Volumetric 3D Cloud Deck + Golden-Hour God Rays + Headlight Fog Beams
 * 2. Real-Time Planar Wet-Road Mirror Reflector + Dynamic Skin/Cloth/Paint Wetness
 * 3. Photocinematic Vehicle PBR+ (metallic clearcoat, mud grime, cracked glass damage & cockpit rain drops)
 * 4. Whole-City Street NPC PBR+ Upgrade (pores, cloth weave, SSS rim scatter)
 * 5. Dynamic Facial Expressions (aim furrow, speech lip-sync, blink) & Speed-Reactive Cloth Physics
 */
export class PhotocinematicMasterPack {
  private readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly isSoftwareGl: boolean;
  private readonly isTouchDevice: boolean;
  private readonly maxAniso: number;

  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly patchedNpcs = new WeakSet<THREE.Material>();
  private readonly patchedVehicles = new WeakSet<THREE.Material>();
  private readonly enhancedNpcRigs = new WeakSet<CharacterRig>();

  // Shared micro-normal maps
  private npcSkinNormalTex!: THREE.CanvasTexture;
  private npcClothNormalTex!: THREE.CanvasTexture;
  private metalMicroNormalTex!: THREE.CanvasTexture;
  private rainDropTex!: THREE.CanvasTexture;
  private crackedGlassTex!: THREE.CanvasTexture;

  // Volumetric 3D Clouds & Sun God Rays
  private cloudDeckGroup = new THREE.Group();
  private cloudClusters: Array<{ group: THREE.Group; baseX: number; baseZ: number; speed: number; phase: number }> = [];
  private cloudTopMat!: THREE.MeshLambertMaterial;
  private cloudBottomMat!: THREE.MeshLambertMaterial;
  private godRaysGroup = new THREE.Group();
  private godRayMats: THREE.MeshBasicMaterial[] = [];

  // Headlight Volumetric Fog Cones (follows active vehicle)
  private headlightConesGroup = new THREE.Group();
  private headlightConeMat!: THREE.MeshBasicMaterial;

  // Real-time Wet Road Mirror Reflector & Puddle Sheen
  private wetReflector: Reflector | null = null;
  private wetOverlayMesh: THREE.Mesh | null = null;
  private wetOverlayMat!: THREE.MeshPhysicalMaterial;

  // Cockpit Windshield Rain Droplets Overlay (follows camera in cockpit)
  private cockpitRainGroup = new THREE.Group();
  private cockpitRainMat!: THREE.MeshBasicMaterial;

  // State toggles
  private volumetricRays = true;
  private wetReflections = true;
  private forceWetDemo = false;
  private cinematicDof = true;
  private vehiclePbrPlus = true;
  private clothAndFaces = true;

  private smoothWetness = 0.14;
  private elapsed = 0;
  private blinkTimer = 1.6;
  private blinkAmt = 0;
  private disposed = false;

  constructor(
    scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    isSoftwareGl: boolean,
    maxAnisotropy = 8,
    isTouchDevice = false,
  ) {
    this.getSurfaceHeight = getSurfaceHeight;
    this.isSoftwareGl = isSoftwareGl;
    this.isTouchDevice = isTouchDevice;
    this.maxAniso = Math.max(4, Math.min(maxAnisotropy || 8, 16));
    this.root.name = 'PhotocinematicMasterPack';

    this.buildTextures();
    this.buildVolumetricCloudsAndGodRays();
    this.buildHeadlightCones();
    this.buildWetRoadReflector();
    this.buildCockpitRainDroplets();

    scene.add(this.root);
  }

  private trackTex<T extends THREE.Texture>(t: T): T {
    this.ownedTextures.push(t);
    return t;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMaterials.push(m);
    return m;
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private buildTextures(): void {
    this.npcSkinNormalTex = this.trackTex(
      makeNormalTex(128, 1.9, 5, this.maxAniso, (x, y) => {
        return hash2D(x >> 1, y >> 1, 77) * 0.45 + Math.sin(x * 0.4 + y * 0.35) * 0.2;
      }),
    );

    this.npcClothNormalTex = this.trackTex(
      makeNormalTex(128, 2.2, 6, this.maxAniso, (x, y) => {
        return Math.sin((x + y) * 0.85) * 0.4 + Math.sin((x - y) * 0.85) * 0.4;
      }),
    );

    this.metalMicroNormalTex = this.trackTex(
      makeNormalTex(128, 1.35, 3, this.maxAniso, (x, y) => {
        return Math.sin(x * 0.9) * 0.22 + hash2D(x, y >> 2, 41) * 0.35;
      }),
    );

    // Rain droplet streak alpha texture for cockpit windshield
    {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, 256, 256);
      for (let i = 0; i < 95; i++) {
        const rx = hash2D(i, 1, 31) * 256;
        const ry = hash2D(i, 2, 31) * 256;
        const len = 8 + hash2D(i, 3, 31) * 24;
        const grad = ctx.createLinearGradient(rx, ry, rx, ry + len);
        grad.addColorStop(0, 'rgba(224,242,254,0.0)');
        grad.addColorStop(0.7, 'rgba(224,242,254,0.45)');
        grad.addColorStop(1, 'rgba(255,255,255,0.85)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4 + hash2D(i, 4, 31) * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 1.5, ry + len);
        ctx.stroke();
      }
      this.rainDropTex = this.trackTex(new THREE.CanvasTexture(c));
      this.rainDropTex.wrapS = THREE.RepeatWrapping;
      this.rainDropTex.wrapT = THREE.RepeatWrapping;
      this.rainDropTex.colorSpace = THREE.SRGBColorSpace;
    }

    // Cracked Windshield Glass Texture
    {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, 256, 256);
      const cx = 86;
      const cy = 112;
      ctx.strokeStyle = 'rgba(241,245,249,0.78)';
      ctx.lineWidth = 1.6;
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2 + hash2D(a, 5, 19) * 0.2;
        const len = 32 + hash2D(a, 6, 19) * 95;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const mx = cx + Math.cos(ang) * len * 0.55;
        const my = cy + Math.sin(ang) * len * 0.55;
        ctx.lineTo(mx + (hash2D(a, 7, 19) - 0.5) * 12, my);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      for (const r of [16, 34, 58]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      this.crackedGlassTex = this.trackTex(new THREE.CanvasTexture(c));
      this.crackedGlassTex.colorSpace = THREE.SRGBColorSpace;
    }
  }

  private buildVolumetricCloudsAndGodRays(): void {
    // 1. Soft Feathered Volumetric Cumulus Cloud Deck (zero bumpy sphere clusters!)
    const cloudTex = getSoftCumulusCloudTexture();
    this.cloudTopMat = this.trackMat(
      new THREE.MeshLambertMaterial({
        color: 0xffffff,
        map: cloudTex,
        emissive: 0xffd5a6,
        emissiveIntensity: 0.16,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.cloudBottomMat = this.trackMat(
      new THREE.MeshLambertMaterial({
        color: 0xe2e8f0,
        map: cloudTex,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );

    const puffGeo = this.trackGeo(new THREE.PlaneGeometry(2.5, 1.35));
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group();
      const bx = (hash2D(i, 1, 505) - 0.5) * 380;
      const bz = (hash2D(i, 2, 505) - 0.5) * 380;
      const by = 96 + hash2D(i, 3, 505) * 28;
      const puffCount = 3;
      for (let p = 0; p < puffCount; p++) {
        const puff = new THREE.Mesh(puffGeo, p === 0 ? this.cloudBottomMat : this.cloudTopMat);
        const s = 9.0 + hash2D(i, p + 10, 505) * 8.0;
        puff.scale.set(s * 1.35, s * 0.62, 1);
        puff.position.set(
          (p - 1) * 7.5,
          p === 0 ? -1.4 : hash2D(i, p + 20, 505) * 2.4,
          (hash2D(i, p + 30, 505) - 0.5) * 3.5,
        );
        g.add(puff);
      }
      g.position.set(bx, by, bz);
      this.cloudDeckGroup.add(g);
      this.cloudClusters.push({
        group: g,
        baseX: bx,
        baseZ: bz,
        speed: 1.1 + hash2D(i, 8, 505) * 1.4,
        phase: i * 0.7,
      });
    }
    this.root.add(this.cloudDeckGroup);

    // 2. Volumetric Sun God Rays (additive translucent sky shafts)
    const rayGeo = this.trackGeo(new THREE.ConeGeometry(16, 130, 14, 1, true));
    rayGeo.translate(0, -65, 0);
    for (let r = 0; r < 7; r++) {
      const mat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffd18c,
          transparent: true,
          opacity: 0.045,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      const ray = new THREE.Mesh(rayGeo, mat);
      const angleSpread = (r - 3) * 0.14;
      ray.position.set((r - 3) * 18, 72, (r % 2 === 0 ? 1 : -1) * 12);
      ray.rotation.z = angleSpread;
      ray.rotation.x = 0.25;
      this.godRayMats.push(mat);
      this.godRaysGroup.add(ray);
    }
    this.root.add(this.godRaysGroup);
  }

  private buildHeadlightCones(): void {
    const coneGeo = this.trackGeo(new THREE.ConeGeometry(2.15, 16, 16, 1, true));
    coneGeo.rotateX(Math.PI / 2);
    coneGeo.translate(0, 0, 8.0);
    this.headlightConeMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    for (const sx of [-0.68, 0.68]) {
      const cone = new THREE.Mesh(coneGeo, this.headlightConeMat);
      cone.position.set(sx, 0.68, 1.55);
      this.headlightConesGroup.add(cone);
    }
    this.headlightConesGroup.visible = false;
    this.root.add(this.headlightConesGroup);
  }

  private buildWetRoadReflector(): void {
    // Ground-hugging dynamic wet asphalt mirror sheet following player neighborhood
    const size = 44;
    const planeGeo = this.trackGeo(new THREE.PlaneGeometry(size, size));

    if (!this.isSoftwareGl && !this.isTouchDevice) {
      try {
        const wetReflectorShader = {
          name: 'TransparentWetReflectorShader',
          uniforms: {
            color: { value: null },
            tDiffuse: { value: null },
            textureMatrix: { value: null },
            opacity: { value: 0.28 },
          },
          vertexShader: /* glsl */ `
            uniform mat4 textureMatrix;
            varying vec4 vUv;

            #include <common>
            #include <logdepthbuf_pars_vertex>

            void main() {
              vUv = textureMatrix * vec4( position, 1.0 );
              gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
              #include <logdepthbuf_vertex>
            }`,
          fragmentShader: /* glsl */ `
            uniform vec3 color;
            uniform float opacity;
            uniform sampler2D tDiffuse;
            varying vec4 vUv;

            #include <logdepthbuf_pars_fragment>

            float blendOverlay( float base, float blend ) {
              return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );
            }

            vec3 blendOverlay( vec3 base, vec3 blend ) {
              return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );
            }

            void main() {
              #include <logdepthbuf_fragment>
              vec4 base = texture2DProj( tDiffuse, vUv );
              gl_FragColor = vec4( blendOverlay( base.rgb, color ), opacity );
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`,
        };

        this.wetReflector = new Reflector(planeGeo, {
          clipBias: 0.004,
          textureWidth: 512,
          textureHeight: 512,
          color: 0x3b4859,
          shader: wetReflectorShader,
        });
        this.wetReflector.rotation.x = -Math.PI / 2;
        this.wetReflector.position.y = 0.032;
        const rMat = this.wetReflector.material as THREE.ShaderMaterial;
        rMat.transparent = true;
        rMat.depthWrite = false;
        if (rMat.uniforms?.opacity) {
          rMat.uniforms.opacity.value = 0.28;
        }
        this.wetReflector.visible = false;
        this.root.add(this.wetReflector);
      } catch {
        this.wetReflector = null;
      }
    }

    // Wet specular puddle film overlay (stacks over Reflector or stands alone on SoftwareGL)
    this.wetOverlayMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x162230,
        normalMap: this.metalMicroNormalTex,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.06,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        envMapIntensity: 2.3,
      }),
    );
    this.wetOverlayMesh = new THREE.Mesh(planeGeo, this.wetOverlayMat);
    this.wetOverlayMesh.rotation.x = -Math.PI / 2;
    this.wetOverlayMesh.position.y = 0.036;
    this.wetOverlayMesh.visible = false;
    this.root.add(this.wetOverlayMesh);
  }

  private buildCockpitRainDroplets(): void {
    this.cockpitRainMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.rainDropTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        depthTest: false,
      }),
    );
    const pane = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(1.15, 0.68)), this.cockpitRainMat);
    pane.position.set(0, 0.05, -0.68);
    pane.renderOrder = 998;
    this.cockpitRainGroup.add(pane);
    this.cockpitRainGroup.visible = false;
    this.root.add(this.cockpitRainGroup);
  }

  public enhanceWorldVehicles(vehicles: WorldVehicle[]): void {
    if (!this.vehiclePbrPlus) return;
    for (const v of vehicles) {
      const pMat = v.rig.paintMat;
      if (pMat && !this.patchedVehicles.has(pMat)) {
        this.patchedVehicles.add(pMat);
        pMat.normalMap = pMat.normalMap ?? this.metalMicroNormalTex;
        pMat.normalScale = new THREE.Vector2(0.16, 0.16);
        pMat.metalness = Math.max(pMat.metalness, v.spec.kind === 'rickshaw' ? 0.34 : 0.72);
        pMat.roughness = Math.min(pMat.roughness, v.spec.kind === 'rickshaw' ? 0.28 : 0.19);
        pMat.envMapIntensity = Math.max(pMat.envMapIntensity ?? 1, 1.75);
        pMat.needsUpdate = true;
      }
      const rMat = v.rig.rimMat;
      if (rMat && !this.patchedVehicles.has(rMat)) {
        this.patchedVehicles.add(rMat);
        rMat.metalness = Math.max(rMat.metalness, 0.92);
        rMat.roughness = Math.min(rMat.roughness, 0.16);
        rMat.envMapIntensity = Math.max(rMat.envMapIntensity ?? 1, 1.95);
        rMat.needsUpdate = true;
      }
      const gMat = v.rig.glassMat;
      if (gMat && !this.patchedVehicles.has(gMat)) {
        this.patchedVehicles.add(gMat);
        gMat.roughness = 0.05;
        gMat.metalness = 0.18;
        gMat.envMapIntensity = 2.2;
        gMat.needsUpdate = true;
      }
    }
  }

  public enhanceWorldNpcs(npcs: WorldNpc[]): void {
    // Batch-upgrade up to 12 new NPCs per call to avoid any frame hitch on spawn
    let upgraded = 0;
    for (const npc of npcs) {
      if (this.enhancedNpcRigs.has(npc.rig)) continue;
      this.enhancedNpcRigs.add(npc.rig);

      if (npc.rig.skinMat && !this.patchedNpcs.has(npc.rig.skinMat)) {
        this.patchedNpcs.add(npc.rig.skinMat);
        npc.rig.skinMat.normalMap = this.npcSkinNormalTex;
        npc.rig.skinMat.normalScale = new THREE.Vector2(0.55, 0.55);
        npc.rig.skinMat.roughness = 0.52;
        npc.rig.skinMat.envMapIntensity = 1.2;
        npc.rig.skinMat.needsUpdate = true;
      }
      if (npc.rig.topMat && !this.patchedNpcs.has(npc.rig.topMat)) {
        this.patchedNpcs.add(npc.rig.topMat);
        npc.rig.topMat.normalMap = this.npcClothNormalTex;
        npc.rig.topMat.normalScale = new THREE.Vector2(0.65, 0.65);
        npc.rig.topMat.needsUpdate = true;
      }
      if (npc.rig.pantsMat && !this.patchedNpcs.has(npc.rig.pantsMat)) {
        this.patchedNpcs.add(npc.rig.pantsMat);
        npc.rig.pantsMat.normalMap = this.npcClothNormalTex;
        npc.rig.pantsMat.normalScale = new THREE.Vector2(0.7, 0.7);
        npc.rig.pantsMat.needsUpdate = true;
      }

      upgraded++;
      if (upgraded >= 12) break;
    }
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    playerHeading: number;
    playerSpeed: number;
    activeRig: CharacterRig | null;
    activeVehicle: WorldVehicle | null;
    weather: WeatherType;
    gameTimeHours: number;
    keyLightPos: THREE.Vector3;
    isAiming: boolean;
    isShooting: boolean;
    isSpeaking: boolean;
    camera: THREE.Camera;
    cockpitVisible: boolean;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const {
      dt,
      playerX,
      playerZ,
      playerHeading,
      playerSpeed,
      activeRig,
      activeVehicle,
      weather,
      gameTimeHours,
      keyLightPos,
      isAiming,
      isShooting,
      isSpeaking,
      camera,
      cockpitVisible,
      isMainOutdoor,
    } = params;

    this.elapsed += dt;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) {
      this.cockpitRainGroup.visible = false;
      return;
    }

    const isRain = weather === 'rain' || weather === 'storm';
    const targetWet = this.forceWetDemo ? 0.95 : isRain ? 0.92 : 0.08;
    this.smoothWetness += (targetWet - this.smoothWetness) * (1 - Math.exp(-1.5 * dt));

    // 1. Volumetric Clouds & Golden-Hour God Rays
    this.cloudDeckGroup.visible = this.volumetricRays;
    this.godRaysGroup.visible = this.volumetricRays && !isRain;
    if (this.volumetricRays) {
      const h = ((gameTimeHours % 24) + 24) % 24;
      const goldenFactor = Math.max(
        0,
        1 - Math.min(Math.abs(h - 17.5), Math.abs(h - 6.5)) / 2.6,
      );
      const isNight = h >= 19.5 || h < 5.2;

      this.cloudTopMat.color.setHex(isNight ? 0x334155 : goldenFactor > 0.35 ? 0xffdfc2 : 0xffffff);
      this.cloudTopMat.emissive.setHex(isNight ? 0x0f172a : 0xffb36b);
      this.cloudTopMat.emissiveIntensity = isNight ? 0.04 : 0.1 + goldenFactor * 0.32;
      this.cloudTopMat.opacity = isNight ? 0.28 : isRain ? 0.62 : 0.62;
      this.cloudBottomMat.color.setHex(isNight ? 0x1e293b : isRain ? 0x64748b : 0xdbeafe);
      this.cloudBottomMat.opacity = isNight ? 0.2 : isRain ? 0.48 : 0.36;

      for (const cl of this.cloudClusters) {
        let nx = cl.baseX + this.elapsed * cl.speed;
        nx = ((nx + 210) % 420) - 210;
        cl.group.position.x = nx + playerX * 0.25;
        cl.group.position.z = cl.baseZ + playerZ * 0.25;
        cl.group.quaternion.copy(camera.quaternion);
      }

      this.godRaysGroup.position.set(
        playerX + keyLightPos.x * 0.65,
        0,
        playerZ + keyLightPos.z * 0.65,
      );
      this.godRaysGroup.lookAt(playerX, 0, playerZ);
      const rayAlpha = isNight ? 0.0 : 0.02 + goldenFactor * 0.055;
      for (let i = 0; i < this.godRayMats.length; i++) {
        this.godRayMats[i].opacity = rayAlpha * (0.75 + 0.25 * Math.sin(this.elapsed * 0.7 + i));
      }
    }

    // 2. Volumetric Headlight Fog Cones on Active Vehicle
    const h = ((gameTimeHours % 24) + 24) % 24;
    const headlightsNeeded = h >= 17.2 || h < 6.8 || isRain;
    if (activeVehicle && !activeVehicle.headlightBroken && headlightsNeeded && this.volumetricRays && !cockpitVisible) {
      this.headlightConesGroup.visible = true;
      this.headlightConesGroup.position.set(activeVehicle.x, activeVehicle.y, activeVehicle.z);
      this.headlightConesGroup.rotation.y = activeVehicle.heading;
      this.headlightConeMat.opacity = isRain ? 0.13 : 0.075;
    } else {
      this.headlightConesGroup.visible = false;
    }

    // 3. Real-Time Wet-Road Mirror Reflector & Surface Wetness
    const showWet = this.wetReflections && this.smoothWetness > 0.25;
    const groundY = this.getSurfaceHeight(playerX, playerZ);
    if (this.wetReflector) {
      this.wetReflector.visible = showWet && groundY < 1.2;
      if (this.wetReflector.visible) {
        this.wetReflector.position.set(playerX, groundY + 0.028, playerZ);
        const rMat = this.wetReflector.material as THREE.ShaderMaterial;
        if (rMat.uniforms?.opacity) {
          rMat.uniforms.opacity.value = THREE.MathUtils.clamp((this.smoothWetness - 0.22) * 0.42, 0, 0.3);
        }
      }
    }
    if (this.wetOverlayMesh) {
      this.wetOverlayMesh.visible = showWet && groundY < 1.2;
      if (this.wetOverlayMesh.visible) {
        this.wetOverlayMesh.position.set(playerX, groundY + 0.034, playerZ);
        this.wetOverlayMat.opacity = THREE.MathUtils.clamp((this.smoothWetness - 0.22) * 0.48, 0, 0.36);
        this.wetOverlayMat.normalMap!.offset.set(this.elapsed * 0.04, this.elapsed * 0.06);
      }
    }

    // Dynamic Wetness Sheen on Protagonist Skin & Clothes during Rain / Wet-Road Demo
    if (activeRig) {
      if (activeRig.skinMat) {
        activeRig.skinMat.roughness = THREE.MathUtils.lerp(0.5, 0.24, this.smoothWetness);
        activeRig.skinMat.envMapIntensity = THREE.MathUtils.lerp(1.3, 2.05, this.smoothWetness);
      }
      if (activeRig.topMat) {
        activeRig.topMat.roughness = THREE.MathUtils.lerp(0.56, 0.28, this.smoothWetness);
        activeRig.topMat.envMapIntensity = THREE.MathUtils.lerp(1.25, 1.85, this.smoothWetness);
      }
    }

    // Dynamic Mud/Wetness & Cracked Windshield Glass on Active Vehicle
    if (activeVehicle && this.vehiclePbrPlus) {
      const dirt = THREE.MathUtils.clamp(activeVehicle.dirtLevel ?? 0, 0, 1);
      activeVehicle.rig.paintMat.roughness = THREE.MathUtils.clamp(
        0.19 + dirt * 0.55 - this.smoothWetness * 0.14,
        0.06,
        0.82,
      );
      activeVehicle.rig.paintMat.envMapIntensity = THREE.MathUtils.lerp(
        1.75,
        2.35,
        this.smoothWetness * (1 - dirt * 0.7),
      );
      if (activeVehicle.rig.glassMat) {
        const damaged = activeVehicle.hp / Math.max(1, activeVehicle.maxHp) < 0.45;
        if (damaged && activeVehicle.rig.glassMat.map !== this.crackedGlassTex) {
          activeVehicle.rig.glassMat.map = this.crackedGlassTex;
          activeVehicle.rig.glassMat.needsUpdate = true;
        } else if (!damaged && activeVehicle.rig.glassMat.map === this.crackedGlassTex) {
          activeVehicle.rig.glassMat.map = null;
          activeVehicle.rig.glassMat.needsUpdate = true;
        }
      }
    }

    // 4. Cockpit Windshield Rain Droplets
    if (cockpitVisible && (isRain || this.forceWetDemo) && this.wetReflections) {
      this.cockpitRainGroup.visible = true;
      this.cockpitRainGroup.position.copy(camera.position);
      this.cockpitRainGroup.quaternion.copy(camera.quaternion);
      this.rainDropTex.offset.y = -(this.elapsed * (0.45 + Math.min(1.5, Math.abs(playerSpeed) * 0.04))) % 1;
    } else {
      this.cockpitRainGroup.visible = false;
    }

    // 5. Living Facial Expressions & Speed-Reactive Cloth/Hair Physics
    if (activeRig && this.clothAndFaces && !activeVehicle) {
      // Natural involuntary blinking
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkTimer = 2.4 + Math.random() * 2.8;
        this.blinkAmt = 1.0;
      }
      this.blinkAmt = Math.max(0, this.blinkAmt - dt * 8.5);
      const squint = isAiming || isShooting ? 0.32 : 0;
      const lidRot = -1.05 + this.blinkAmt * 1.15 + squint;
      if (activeRig.leftEyelid) activeRig.leftEyelid.rotation.x = lidRot;
      if (activeRig.rightEyelid) activeRig.rightEyelid.rotation.x = lidRot;

      // Focused warrior brow furrow when aiming / shooting / sprinting
      const browTilt = isAiming || isShooting ? 0.24 : playerSpeed > 6 ? 0.12 : 0.08;
      if (activeRig.leftBrow) activeRig.leftBrow.rotation.z = browTilt;
      if (activeRig.rightBrow) activeRig.rightBrow.rotation.z = -browTilt;

      // Lip speech / exertion animation
      if (activeRig.lipsMesh) {
        if (isSpeaking) {
          activeRig.lipsMesh.scale.y = 1.0 + Math.abs(Math.sin(this.elapsed * 18)) * 1.15;
        } else if (isShooting) {
          activeRig.lipsMesh.scale.y = 0.72;
        } else {
          activeRig.lipsMesh.scale.y = 1.0;
        }
      }

      // Aerodynamic Cloth Hem & Ponytail Flutter
      const spd = Math.min(18, Math.abs(playerSpeed));
      const flutter = Math.sin(this.elapsed * (4.2 + spd * 1.45)) * (0.04 + spd * 0.014);
      const sweep = spd * 0.032;
      if (activeRig.clothHemPivot) {
        activeRig.clothHemPivot.rotation.x = 0.08 + sweep + flutter;
        activeRig.clothHemPivot.rotation.z = Math.cos(this.elapsed * 3.1 + playerHeading) * (0.02 + spd * 0.005);
      }
      if (activeRig.ponytail) {
        activeRig.ponytail.rotation.x = 0.18 + sweep * 1.35 + flutter * 0.9;
      }
      if (activeRig.ponytailTip) {
        activeRig.ponytailTip.rotation.x = sweep * 0.9 + Math.sin(this.elapsed * 11 - 0.8) * (0.05 + spd * 0.015);
      }
    }
  }

  public toggleVolumetricRays(): boolean {
    this.volumetricRays = !this.volumetricRays;
    return this.volumetricRays;
  }

  public toggleWetReflections(): boolean {
    this.wetReflections = !this.wetReflections;
    this.forceWetDemo = this.wetReflections && !this.forceWetDemo ? true : false;
    return this.wetReflections;
  }

  public setForceWetDemo(v: boolean): void {
    this.forceWetDemo = v;
  }

  public isWetDemoForced(): boolean {
    return this.forceWetDemo;
  }

  public toggleCinematicDof(): boolean {
    this.cinematicDof = !this.cinematicDof;
    return this.cinematicDof;
  }

  public isCinematicDofEnabled(): boolean {
    return this.cinematicDof;
  }

  public toggleClothAndFaces(): boolean {
    this.clothAndFaces = !this.clothAndFaces;
    return this.clothAndFaces;
  }

  public getUiState(): PhotocinematicWorldUiState {
    return {
      volumetricRays: this.volumetricRays,
      wetReflections: this.wetReflections,
      cinematicDof: this.cinematicDof,
      vehiclePbrPlus: this.vehiclePbrPlus,
      clothAndFaces: this.clothAndFaces,
      wetnessPct: Math.round(this.smoothWetness * 100),
    };
  }

  public dispose(): void {
    this.disposed = true;
    this.root.removeFromParent();
    this.wetReflector?.dispose();
    this.wetReflector = null;
    for (const t of this.ownedTextures) t.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    for (const g of this.ownedGeos) g.dispose();
    this.ownedTextures.length = 0;
    this.ownedMaterials.length = 0;
    this.ownedGeos.length = 0;
  }
}
