import * as THREE from 'three';
import type { CharacterRig } from './models';
import {
  applyCharacterSkinSSS,
  getHeroCharacterPBRSet,
  type UltraCharacterPBRSet,
} from './ultraSkinAndFabricPBR';
import {
  getContouredArmorPlateGeometry,
  getSculptedHairLockGeometry,
} from './characterSculptedGeo';
import { getBeveledBoxGeometry } from './sculpted3DHelpers';

export interface PhotocinematicUiState {
  realismEnabled: boolean;
  armorEquipped: boolean;
  studioRimLight: boolean;
  faceCloseUpActive: boolean;
}

interface RigEnhancementHandles {
  rig: CharacterRig;
  armorGroupParts: THREE.Object3D[];
  strandHairGroup: THREE.Group;
  photoEyeGroup: THREE.Group;
  scarPatch: THREE.Mesh;
}

function hash2D(x: number, y: number, seed = 1337): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number, seed = 1337): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi, seed);
  const b = hash2D(xi + 1, yi, seed);
  const c = hash2D(xi, yi + 1, seed);
  const d = hash2D(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, octaves = 4, seed = 1337): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 71);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

function buildNormalTexture(
  size: number,
  strength: number,
  maxAniso: number,
  repeat: number,
  heightFn: (x: number, y: number) => number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      h[y * size + x] = heightFn(x, y);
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
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      img.data[i] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Photocinematic 3D Character Realism Upgrade:
 * - Custom GLSL Subsurface Scattering (SSS) + Studio Rim Scatter injected onto PBR skin materials
 * - High-frequency Skin Pore Normal Map + Specular/Oiliness Roughness Map
 * - Wet Realistic Iris + Cornea Eyes, Eyelash Rims & Cheek Scar Decal
 * - Anisotropic Strand-Layered Hair Cards (crown, sweep bangs & temples)
 * - 4K-Detail Weathered Scratched Titanium Tactical Armor Plates, Pauldrons & Bracers
 */
export class PhotocinematicCharacterPack {
  private readonly maxAniso: number;
  private readonly maxTexSize: number;
  private readonly isSoftwareGl: boolean;
  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly handles: RigEnhancementHandles[] = [];

  // Shared high-res procedural PBR maps
  private heroPbr!: UltraCharacterPBRSet;
  private skinNormalTex!: THREE.CanvasTexture;
  private skinRoughTex!: THREE.CanvasTexture;
  private hairStrandTex!: THREE.CanvasTexture;
  private hairStrandAlphaTex!: THREE.CanvasTexture;
  private hairStrandNormalTex!: THREE.CanvasTexture;
  private irisTex!: THREE.CanvasTexture;
  private scarTex!: THREE.CanvasTexture;
  private armorAlbedoTex!: THREE.CanvasTexture;
  private armorNormalTex!: THREE.CanvasTexture;
  private armorRoughTex!: THREE.CanvasTexture;
  private clothNormalTex!: THREE.CanvasTexture;

  // Shared upgraded materials for hero attachments
  private armorMetalMat!: THREE.MeshPhysicalMaterial;
  private armorDarkAlloyMat!: THREE.MeshPhysicalMaterial;
  private armorLeatherMat!: THREE.MeshPhysicalMaterial;
  private eyeCorneaMat!: THREE.MeshPhysicalMaterial;
  private strandHairMat!: THREE.MeshPhysicalMaterial;

  // Dynamic character studio key-bounce + rim lights (zero shadow cost, big visual pop)
  private readonly studioKeyFill = new THREE.PointLight(0xffdfb8, 0, 6.5, 1.8);
  private readonly studioRimLight = new THREE.PointLight(0x7dd3fc, 0, 7.0, 1.7);

  private realismEnabled = true;
  private armorEquipped = false;
  private studioRimEnabled = true;
  private faceCloseUpActive = false;

  constructor(
    scene: THREE.Scene,
    maxAnisotropy = 8,
    maxTextureSize = 4096,
    isSoftwareGl = false,
  ) {
    this.maxAniso = Math.max(4, Math.min(maxAnisotropy || 8, 16));
    this.maxTexSize = maxTextureSize;
    this.isSoftwareGl = isSoftwareGl;
    this.heroPbr = getHeroCharacterPBRSet(this.maxTexSize, this.isSoftwareGl);
    this.buildProceduralTextures();
    this.buildMaterials();
    scene.add(this.studioKeyFill, this.studioRimLight);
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
    this.ownedGeometries.push(g);
    return g;
  }

  private buildProceduralTextures(): void {
    // 1 & 2. Reuse Hero 4K Skin Pore Normal + Specular Roughness Maps
    this.skinNormalTex = this.heroPbr.skinNormalMap;
    this.skinRoughTex = this.heroPbr.skinRoughnessMap;

    // 3. Strand-Based Hair Albedo, Alpha Cutout & Normal Map (256x256)
    {
      const colC = document.createElement('canvas');
      colC.width = 256;
      colC.height = 256;
      const colCtx = colC.getContext('2d')!;

      const alpC = document.createElement('canvas');
      alpC.width = 256;
      alpC.height = 256;
      const alpCtx = alpC.getContext('2d')!;

      colCtx.fillStyle = '#241710';
      colCtx.fillRect(0, 0, 256, 256);
      alpCtx.fillStyle = '#000000';
      alpCtx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 420; i++) {
        const x = (hash2D(i, 1, 73) * 256) | 0;
        const w = 1 + (hash2D(i, 2, 73) * 2.4);
        const shade = hash2D(i, 3, 73);
        const r = Math.round(28 + shade * 42);
        const g = Math.round(18 + shade * 28);
        const b = Math.round(12 + shade * 20);
        colCtx.fillStyle = `rgb(${r},${g},${b})`;
        const tipLen = 175 + hash2D(i, 4, 73) * 80;
        colCtx.fillRect(x, 0, w, tipLen);

        const grad = alpCtx.createLinearGradient(0, 0, 0, tipLen);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.7, '#e2e8f0');
        grad.addColorStop(1, '#000000');
        alpCtx.fillStyle = grad;
        alpCtx.fillRect(x, 0, w, tipLen);
      }

      this.hairStrandTex = this.trackTex(new THREE.CanvasTexture(colC));
      this.hairStrandTex.colorSpace = THREE.SRGBColorSpace;
      this.hairStrandTex.anisotropy = this.maxAniso;

      this.hairStrandAlphaTex = this.trackTex(new THREE.CanvasTexture(alpC));
      this.hairStrandAlphaTex.anisotropy = this.maxAniso;

      this.hairStrandNormalTex = this.heroPbr.hairNormalMap;
    }

    // 4. Photorealistic 512px Multi-Ring Iris Texture from 4K Hero PBR Suite
    this.irisTex = this.heroPbr.irisMap;

    // 5. Cheek / Eye Battle Scar Decal Texture (transparent RGBA)
    {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, 128, 128);
      ctx.strokeStyle = 'rgba(136, 44, 40, 0.72)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(34, 22);
      ctx.quadraticCurveTo(56, 62, 86, 102);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 200, 185, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(38, 20);
      ctx.quadraticCurveTo(60, 60, 90, 100);
      ctx.stroke();
      this.scarTex = this.trackTex(new THREE.CanvasTexture(c));
      this.scarTex.colorSpace = THREE.SRGBColorSpace;
    }

    // 6. High-Frequency Weathered Gunmetal Armor Albedo, Normal & Roughness Maps (256x256)
    {
      const armorSize = 256;
      const albC = document.createElement('canvas');
      albC.width = armorSize;
      albC.height = armorSize;
      const albCtx = albC.getContext('2d')!;

      const rghC = document.createElement('canvas');
      rghC.width = armorSize;
      rghC.height = armorSize;
      const rghCtx = rghC.getContext('2d')!;

      const albImg = albCtx.createImageData(armorSize, armorSize);
      const rghImg = rghCtx.createImageData(armorSize, armorSize);
      const scratchH = new Float32Array(armorSize * armorSize);

      for (let y = 0; y < armorSize; y++) {
        for (let x = 0; x < armorSize; x++) {
          const base = fbm(x * 0.07, y * 0.07, 3, 307);
          const brush = fbm(x * 0.5, y * 0.05, 2, 617) * 0.3;
          const borderEdge =
            Math.min(x, armorSize - 1 - x, y, armorSize - 1 - y) < 11
              ? (11 - Math.min(x, armorSize - 1 - x, y, armorSize - 1 - y)) / 11
              : 0;
          const metalTone = 76 + base * 56 + brush * 34 + borderEdge * 64;
          const rTone = 135 - brush * 45 - borderEdge * 60 + base * 35;

          const i = (y * armorSize + x) * 4;
          albImg.data[i] = Math.min(235, Math.round(metalTone * 0.96));
          albImg.data[i + 1] = Math.min(238, Math.round(metalTone * 1.0));
          albImg.data[i + 2] = Math.min(244, Math.round(metalTone * 1.06));
          albImg.data[i + 3] = 255;

          const rv = THREE.MathUtils.clamp(Math.round(rTone), 48, 220);
          rghImg.data[i] = rv;
          rghImg.data[i + 1] = rv;
          rghImg.data[i + 2] = rv;
          rghImg.data[i + 3] = 255;

          scratchH[y * armorSize + x] = base * 0.7 + brush * 0.4 - borderEdge * 0.35;
        }
      }
      albCtx.putImageData(albImg, 0, 0);
      rghCtx.putImageData(rghImg, 0, 0);

      // Paint crisp metallic battle scratches & bevel seam lines onto albedo + roughness
      for (let s = 0; s < 90; s++) {
        const sx = hash2D(s, 1, 901) * armorSize;
        const sy = hash2D(s, 2, 901) * armorSize;
        const len = 8 + hash2D(s, 3, 901) * 38;
        const ang = (hash2D(s, 4, 901) - 0.5) * 2.2;
        const ex = sx + Math.cos(ang) * len;
        const ey = sy + Math.sin(ang) * len;

        albCtx.strokeStyle = s % 3 === 0 ? 'rgba(226,232,240,0.68)' : 'rgba(30,41,59,0.55)';
        albCtx.lineWidth = 0.7 + hash2D(s, 5, 901) * 1.2;
        albCtx.beginPath();
        albCtx.moveTo(sx, sy);
        albCtx.lineTo(ex, ey);
        albCtx.stroke();

        rghCtx.strokeStyle = 'rgb(52,52,52)';
        rghCtx.lineWidth = 1.1;
        rghCtx.beginPath();
        rghCtx.moveTo(sx, sy);
        rghCtx.lineTo(ex, ey);
        rghCtx.stroke();
      }

      // Panel bolts in corners
      for (const [bx, by] of [
        [12, 12],
        [244, 12],
        [12, 244],
        [244, 244],
      ]) {
        albCtx.fillStyle = '#cbd5e1';
        albCtx.beginPath();
        albCtx.arc(bx, by, 4, 0, Math.PI * 2);
        albCtx.fill();
      }

      this.armorAlbedoTex = this.trackTex(new THREE.CanvasTexture(albC));
      this.armorAlbedoTex.colorSpace = THREE.SRGBColorSpace;
      this.armorAlbedoTex.wrapS = THREE.RepeatWrapping;
      this.armorAlbedoTex.wrapT = THREE.RepeatWrapping;
      this.armorAlbedoTex.anisotropy = this.maxAniso;

      this.armorRoughTex = this.trackTex(new THREE.CanvasTexture(rghC));
      this.armorRoughTex.wrapS = THREE.RepeatWrapping;
      this.armorRoughTex.wrapT = THREE.RepeatWrapping;
      this.armorRoughTex.anisotropy = this.maxAniso;

      this.armorNormalTex = this.trackTex(
        buildNormalTexture(armorSize, 3.2, this.maxAniso, 1, (x, y) => {
          return scratchH[y * armorSize + x];
        }),
      );
    }

    // 7. Reuse Hero 4K Micro-Twill Cloth Normal Map
    this.clothNormalTex = this.heroPbr.fabricNormalMap;
  }

  private buildMaterials(): void {
    this.armorMetalMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        map: this.armorAlbedoTex,
        normalMap: this.armorNormalTex,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: this.armorRoughTex,
        roughness: 0.36,
        metalness: 0.88,
        anisotropy: 0.72,
        clearcoat: 0.34,
        clearcoatRoughness: 0.28,
        envMapIntensity: 2.15,
      }),
    );

    this.armorDarkAlloyMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1e2530,
        normalMap: this.clothNormalTex,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.54,
        metalness: 0.38,
        sheen: 0.35,
        sheenColor: new THREE.Color(0x64748b),
        envMapIntensity: 1.45,
      }),
    );

    this.armorLeatherMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x452719,
        normalMap: this.skinNormalTex,
        normalScale: new THREE.Vector2(0.95, 0.95),
        roughness: 0.58,
        metalness: 0.08,
        sheen: 0.25,
        sheenColor: new THREE.Color(0x9a6b4e),
        envMapIntensity: 1.25,
      }),
    );

    this.eyeCorneaMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        map: this.irisTex,
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        ior: 1.42,
        envMapIntensity: 2.4,
      }),
    );

    this.strandHairMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        map: this.hairStrandTex,
        alphaMap: this.hairStrandAlphaTex,
        normalMap: this.hairStrandNormalTex,
        normalScale: new THREE.Vector2(1.1, 1.1),
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        roughness: 0.42,
        metalness: 0.14,
        anisotropy: 0.85,
        sheen: 0.65,
        sheenRoughness: 0.38,
        sheenColor: new THREE.Color(0x8d6e63),
        envMapIntensity: 1.45,
      }),
    );
  }

  private patchSkinSSS(mat: THREE.MeshStandardMaterial): void {
    mat.map = this.heroPbr.skinDetailMap;
    mat.normalMap = this.heroPbr.skinNormalMap;
    mat.normalScale = new THREE.Vector2(0.75, 0.75);
    mat.roughnessMap = this.heroPbr.skinRoughnessMap;
    mat.roughness = 0.54;
    mat.metalness = 0.02;
    mat.envMapIntensity = 1.28;
    applyCharacterSkinSSS(mat, 0.56);
  }

  private patchHairAniso(mat: THREE.MeshStandardMaterial): void {
    mat.map = this.heroPbr.hairDetailMap;
    mat.normalMap = this.heroPbr.hairNormalMap;
    mat.normalScale = new THREE.Vector2(1.25, 1.25);
    mat.roughness = 0.42;
    mat.metalness = 0.16;
    mat.envMapIntensity = 1.45;
    mat.customProgramCacheKey = () => 'photocinematic-hair-aniso-v2';
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        #include <opaque_fragment>
        vec3 hN = normalize( normal );
        vec3 hV = normalize( vViewPosition );
        float kajiyaRim = pow( 1.0 - clamp( abs( dot( hN, hV ) ), 0.0, 1.0 ), 2.5 );
        gl_FragColor.rgb += vec3( 0.36, 0.27, 0.20 ) * kajiyaRim * 0.52;
        `,
      );
    };
    mat.needsUpdate = true;
  }

  private patchClothWeave(mat: THREE.MeshStandardMaterial): void {
    mat.map = this.heroPbr.fabricDetailMap;
    mat.normalMap = this.heroPbr.fabricNormalMap;
    mat.normalScale = new THREE.Vector2(0.78, 0.78);
    mat.roughnessMap = this.heroPbr.fabricRoughnessMap;
    mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, 1.25);
    mat.needsUpdate = true;
  }

  public enhanceRig(rig: CharacterRig, isMaleHero: boolean): void {
    // Prevent duplicate enhancement on same rig
    if (this.handles.some((h) => h.rig === rig)) return;

    if (rig.skinMat) this.patchSkinSSS(rig.skinMat);
    if (rig.hairMat) this.patchHairAniso(rig.hairMat);
    if (rig.topMat) this.patchClothWeave(rig.topMat);
    if (rig.pantsMat) this.patchClothWeave(rig.pantsMat);

    // 1. Photorealistic Iris/Cornea Eyes + Curved Eyelashes mounted cleanly inside orbital eye sockets
    const photoEyeGroup = new THREE.Group();
    const eyelashMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.72 }),
    );
    const corneaGeo = this.trackGeo(new THREE.SphereGeometry(0.0145, 18, 16));
    const lashGeo = this.trackGeo(new THREE.CapsuleGeometry(0.0026, 0.024, 4, 8));
    for (const sx of [-0.036, 0.036]) {
      const cornea = new THREE.Mesh(corneaGeo, this.eyeCorneaMat);
      cornea.position.set(sx, 0.208, 0.104);
      cornea.rotation.y = Math.PI * 0.5;
      photoEyeGroup.add(cornea);

      const lash = new THREE.Mesh(lashGeo, eyelashMat);
      lash.position.set(sx, 0.221, 0.112);
      lash.rotation.z = Math.PI / 2 + (sx < 0 ? 0.1 : -0.1);
      photoEyeGroup.add(lash);
    }
    rig.headGroup.add(photoEyeGroup);

    // Subtle contoured cheek battle scar strip
    const scarMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.scarTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    const scarGeo = getContouredArmorPlateGeometry('hero_scar_patch', 0.032, 0.036, 0.002, 4.5);
    const scarPatch = new THREE.Mesh(scarGeo, scarMat);
    scarPatch.position.set(-0.044, 0.174, 0.098);
    scarPatch.rotation.y = -0.35;
    rig.headGroup.add(scarPatch);

    // 2. Sculpted Strand-Layered 3D Hair Locks (curved tapered 3D locks, zero flat cards!)
    const strandHairGroup = new THREE.Group();
    const lockGeo = getSculptedHairLockGeometry('photo_crown_lock', 0.105, 0.034, -0.024);
    const lockMat = rig.hairMat ?? this.strandHairMat;
    const strandCount = isMaleHero ? 14 : 18;
    for (let i = 0; i < strandCount; i++) {
      const frac = i / (strandCount - 1);
      const ang = (frac - 0.5) * Math.PI * 1.45;
      const lock = new THREE.Mesh(lockGeo, lockMat);
      const rad = 0.104;
      lock.position.set(
        Math.sin(ang) * rad * 0.88,
        0.305 + Math.cos(ang * 1.5) * 0.018,
        Math.cos(ang) * rad * 0.88 - 0.015,
      );
      lock.rotation.y = ang;
      lock.rotation.x = -0.22 + (i % 3) * 0.08;
      lock.rotation.z = (hash2D(i, 7, 44) - 0.5) * 0.18;
      strandHairGroup.add(lock);
    }
    const bangLockGeo = getSculptedHairLockGeometry('photo_bang_lock', 0.082, 0.026, 0.022);
    for (let j = -2; j <= 2; j++) {
      const lock = new THREE.Mesh(bangLockGeo, lockMat);
      lock.position.set(j * 0.024, 0.312 - Math.abs(j) * 0.006, 0.056);
      lock.rotation.set(-0.55, j * 0.16, j * -0.14);
      strandHairGroup.add(lock);
    }
    rig.headGroup.add(strandHairGroup);

    // 3. 4K-Detail Contoured Titanium Tactical Soldier Armor Kit (sculpted curved carapace plates!)
    const armorGroupParts: THREE.Object3D[] = [];

    const chestArmor = new THREE.Group();
    const chestBase = new THREE.Mesh(
      getContouredArmorPlateGeometry('tac_chest_base', 0.34, 0.33, 0.21, 1.2),
      this.armorDarkAlloyMat,
    );
    chestBase.position.set(0, 0.42, 0.005);
    chestBase.castShadow = true;
    chestArmor.add(chestBase);

    // Contoured beveled left/right titanium pectoral armor plates
    const pecPlateGeo = getContouredArmorPlateGeometry('tac_pec_plate', 0.15, 0.14, 0.036, 2.4);
    for (const sx of [-1, 1] as const) {
      const plate = new THREE.Mesh(pecPlateGeo, this.armorMetalMat);
      plate.position.set(sx * 0.088, 0.475, 0.132);
      plate.rotation.set(-0.08, sx * -0.22, sx * 0.08);
      plate.castShadow = true;
      chestArmor.add(plate);
    }
    const sternum = new THREE.Mesh(
      getContouredArmorPlateGeometry('tac_sternum', 0.066, 0.21, 0.032, 1.5),
      this.armorMetalMat,
    );
    sternum.position.set(0, 0.44, 0.138);
    chestArmor.add(sternum);

    const backPlate = new THREE.Mesh(
      getContouredArmorPlateGeometry('tac_back_plate', 0.27, 0.33, 0.042, -1.6),
      this.armorMetalMat,
    );
    backPlate.position.set(0, 0.43, -0.128);
    backPlate.castShadow = true;
    chestArmor.add(backPlate);

    const gorget = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.118, 0.145, 0.072, 16, 1, true)),
      this.armorMetalMat,
    );
    gorget.position.set(0, 0.61, 0.005);
    chestArmor.add(gorget);

    const abPlateGeo = getContouredArmorPlateGeometry('tac_ab_plate', 0.23, 0.044, 0.028, 1.8);
    for (let r = 0; r < 3; r++) {
      const abPlate = new THREE.Mesh(abPlateGeo, this.armorDarkAlloyMat);
      abPlate.position.set(0, 0.31 - r * 0.056, 0.124 - r * 0.004);
      chestArmor.add(abPlate);
    }

    const tacBelt = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.185, 0.19, 0.058, 18)), this.armorLeatherMat);
    tacBelt.position.set(0, 0.105, 0);
    tacBelt.scale.set(1.16, 1, 0.84);
    chestArmor.add(tacBelt);
    const pouchGeo = getBeveledBoxGeometry(0.054, 0.072, 0.046, 0.014, 0.007);
    const claspGeo = getBeveledBoxGeometry(0.022, 0.016, 0.012, 0.004, 0.002);
    for (const px of [-0.14, -0.07, 0.07, 0.14]) {
      const pouch = new THREE.Mesh(pouchGeo, this.armorLeatherMat);
      pouch.position.set(px, 0.105, 0.148 - Math.abs(px) * 0.18);
      pouch.rotation.y = px * 1.4;
      const clasp = new THREE.Mesh(claspGeo, this.armorMetalMat);
      clasp.position.set(px, 0.118, 0.172 - Math.abs(px) * 0.18);
      chestArmor.add(pouch, clasp);
    }
    chestArmor.visible = false;
    rig.hipGroup.add(chestArmor);
    armorGroupParts.push(chestArmor);

    const buildPauldron = (side: -1 | 1, parent: THREE.Group) => {
      const g = new THREE.Group();
      const dome = new THREE.Mesh(
        this.trackGeo(new THREE.SphereGeometry(0.098, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        this.armorMetalMat,
      );
      dome.position.set(side * 0.018, 0.018, 0);
      dome.rotation.z = side * -0.45;
      dome.scale.set(1.08, 0.92, 1.15);
      dome.castShadow = true;

      const lowerRim = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.088, 0.094, 0.052, 14)),
        this.armorDarkAlloyMat,
      );
      lowerRim.position.set(side * 0.024, -0.055, 0);
      lowerRim.rotation.z = side * -0.18;
      g.add(dome, lowerRim);
      g.visible = false;
      parent.add(g);
      armorGroupParts.push(g);
    };
    buildPauldron(-1, rig.leftShoulder);
    buildPauldron(1, rig.rightShoulder);

    const buildGauntlet = (side: -1 | 1, parent: THREE.Group) => {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.058, 0.045, 0.21, 14)),
        this.armorMetalMat,
      );
      shell.position.set(side * 0.004, -0.13, 0.004);
      shell.castShadow = true;
      const fin = new THREE.Mesh(
        getContouredArmorPlateGeometry('tac_bracer_fin', 0.022, 0.15, 0.032, 1.4),
        this.armorDarkAlloyMat,
      );
      fin.position.set(side * 0.052, -0.125, -0.008);
      g.add(shell, fin);
      g.visible = false;
      parent.add(g);
      armorGroupParts.push(g);
    };
    buildGauntlet(-1, rig.leftForearm);
    buildGauntlet(1, rig.rightForearm);

    const buildThighArmor = (side: -1 | 1, parent: THREE.Group) => {
      const g = new THREE.Group();
      const plate = new THREE.Mesh(
        getContouredArmorPlateGeometry('tac_thigh_plate', 0.14, 0.23, 0.032, 2.2),
        this.armorMetalMat,
      );
      plate.position.set(side * 0.012, -0.19, 0.095);
      plate.rotation.y = side * 0.25;
      const knee = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), this.armorDarkAlloyMat);
      knee.position.set(0, -0.43, 0.038);
      knee.scale.set(1.05, 0.95, 0.72);
      g.add(plate, knee);
      g.visible = false;
      parent.add(g);
      armorGroupParts.push(g);
    };
    buildThighArmor(-1, rig.leftThigh);
    buildThighArmor(1, rig.rightThigh);

    this.handles.push({
      rig,
      armorGroupParts,
      strandHairGroup,
      photoEyeGroup,
      scarPatch,
    });
    this.syncVisibility();
  }

  private syncVisibility(): void {
    for (const h of this.handles) {
      h.strandHairGroup.visible = this.realismEnabled && !(h.rig.helmetGroup?.visible ?? false);
      h.scarPatch.visible = this.realismEnabled;
      const hideEyes = (h.rig.sunglassesGroup?.visible ?? false) || (h.rig.helmetGroup?.visible ?? false);
      h.photoEyeGroup.visible = this.realismEnabled && !hideEyes;
      for (const p of h.armorGroupParts) {
        p.visible = this.armorEquipped;
      }
      if (this.armorEquipped && h.rig.sunglassesGroup) {
        h.rig.sunglassesGroup.visible = false;
        h.photoEyeGroup.visible = this.realismEnabled && !(h.rig.helmetGroup?.visible ?? false);
      }
    }
  }

  public setArmorEquipped(equipped: boolean): void {
    this.armorEquipped = equipped;
    this.syncVisibility();
  }

  public toggleArmorEquipped(): boolean {
    this.setArmorEquipped(!this.armorEquipped);
    return this.armorEquipped;
  }

  public setRealismEnabled(enabled: boolean): void {
    this.realismEnabled = enabled;
    this.syncVisibility();
  }

  public toggleRealismEnabled(): boolean {
    this.setRealismEnabled(!this.realismEnabled);
    return this.realismEnabled;
  }

  public toggleStudioRim(): boolean {
    this.studioRimEnabled = !this.studioRimEnabled;
    return this.studioRimEnabled;
  }

  public setFaceCloseUp(active: boolean): void {
    this.faceCloseUpActive = active;
  }

  public toggleFaceCloseUp(): boolean {
    this.faceCloseUpActive = !this.faceCloseUpActive;
    return this.faceCloseUpActive;
  }

  public isFaceCloseUpActive(): boolean {
    return this.faceCloseUpActive;
  }

  public getUiState(): PhotocinematicUiState {
    return {
      realismEnabled: this.realismEnabled,
      armorEquipped: this.armorEquipped,
      studioRimLight: this.studioRimEnabled,
      faceCloseUpActive: this.faceCloseUpActive,
    };
  }

  public update(params: {
    activeRig: CharacterRig | null;
    inVehicle: boolean;
    playerHeading: number;
    camX: number;
    camZ: number;
  }): void {
    const { activeRig, inVehicle, playerHeading } = params;
    this.syncVisibility();

    if (!activeRig || inVehicle || !this.realismEnabled || !this.studioRimEnabled) {
      this.studioKeyFill.intensity = 0;
      this.studioRimLight.intensity = 0;
      return;
    }

    const px = activeRig.group.position.x;
    const py = activeRig.group.position.y;
    const pz = activeRig.group.position.z;

    // Warm golden key-fill in front-left of character face & armor
    const fx = Math.sin(playerHeading + 0.55);
    const fz = Math.cos(playerHeading + 0.55);
    this.studioKeyFill.position.set(px + fx * 1.45, py + 1.85, pz + fz * 1.45);
    this.studioKeyFill.intensity = this.faceCloseUpActive ? 2.4 : 1.15;

    // Cool studio cyan-white backlight rim behind character shoulders/hair strands
    const rx = -Math.sin(playerHeading - 0.35);
    const rz = -Math.cos(playerHeading - 0.35);
    this.studioRimLight.position.set(px + rx * 1.55, py + 2.05, pz + rz * 1.55);
    this.studioRimLight.intensity = this.faceCloseUpActive ? 3.2 : 1.65;
  }

  public dispose(): void {
    this.studioKeyFill.removeFromParent();
    this.studioRimLight.removeFromParent();
    for (const h of this.handles) {
      h.photoEyeGroup.removeFromParent();
      h.strandHairGroup.removeFromParent();
      h.scarPatch.removeFromParent();
      for (const p of h.armorGroupParts) {
        p.removeFromParent();
      }
    }
    this.handles.length = 0;
    for (const t of this.ownedTextures) t.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    for (const g of this.ownedGeometries) g.dispose();
    this.ownedTextures.length = 0;
    this.ownedMaterials.length = 0;
    this.ownedGeometries.length = 0;
  }
}
