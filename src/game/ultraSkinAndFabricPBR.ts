import * as THREE from 'three';

export type SkinFinishId = 'natural' | 'matte' | 'studio_glow';

export interface UltraCharacterPBRSet {
  skinDetailMap: THREE.CanvasTexture;
  skinNormalMap: THREE.CanvasTexture;
  skinRoughnessMap: THREE.CanvasTexture;
  fabricDetailMap: THREE.CanvasTexture;
  fabricNormalMap: THREE.CanvasTexture;
  fabricRoughnessMap: THREE.CanvasTexture;
  hairDetailMap: THREE.CanvasTexture;
  hairNormalMap: THREE.CanvasTexture;
  irisMap: THREE.CanvasTexture;
  resolution: number;
}

let cachedNpcSet: UltraCharacterPBRSet | null = null;
const cachedHeroSets = new Map<number, UltraCharacterPBRSet>();

function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function fastTileNormalCanvas(
  tileSize: number,
  height: Float32Array,
  strength: number,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = tileSize;
  c.height = tileSize;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(tileSize, tileSize);
  const d = img.data;

  for (let y = 0; y < tileSize; y++) {
    const ym = (y - 1 + tileSize) % tileSize;
    const yp = (y + 1) % tileSize;
    for (let x = 0; x < tileSize; x++) {
      const xm = (x - 1 + tileSize) % tileSize;
      const xp = (x + 1) % tileSize;
      const hL = height[y * tileSize + xm];
      const hR = height[y * tileSize + xp];
      const hD = height[ym * tileSize + x];
      const hU = height[yp * tileSize + x];
      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * tileSize + x) * 4;
      d[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Composites a base seamless tile cleanly across a target high-resolution (up to 4K) canvas
 * in native C++ browser code (sub-10ms even at 4096x4096), then allows crisp vector overlays.
 */
function createTiledCanvas(
  targetSize: number,
  tileCanvas: HTMLCanvasElement,
  tilesAcross: number,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = targetSize;
  c.height = targetSize;
  const ctx = c.getContext('2d')!;
  const step = Math.max(64, Math.round(targetSize / tilesAcross));
  for (let ty = 0; ty < targetSize; ty += step) {
    for (let tx = 0; tx < targetSize; tx += step) {
      ctx.drawImage(tileCanvas, tx, ty, step, step);
    }
  }
  return c;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeat: number,
  isColor: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildCharacterPBRSuite(targetSize: number, anisotropy: number): UltraCharacterPBRSet {
  const tileSize = Math.min(512, targetSize);
  const tilesAcross = Math.max(1, Math.round(targetSize / tileSize));

  // 1. Skin Micro-Pore + Vascular Variation + Creases
  const skinH = new Float32Array(tileSize * tileSize);
  const skinAlbTile = document.createElement('canvas');
  skinAlbTile.width = tileSize;
  skinAlbTile.height = tileSize;
  const saCtx = skinAlbTile.getContext('2d')!;
  const saImg = saCtx.createImageData(tileSize, tileSize);

  const skinRghTile = document.createElement('canvas');
  skinRghTile.width = tileSize;
  skinRghTile.height = tileSize;
  const srCtx = skinRghTile.getContext('2d')!;
  const srImg = srCtx.createImageData(tileSize, tileSize);

  for (let y = 0; y < tileSize; y++) {
    const v = (y / tileSize) * Math.PI * 2;
    for (let x = 0; x < tileSize; x++) {
      const u = (x / tileSize) * Math.PI * 2;
      const coarse =
        Math.sin(u * 5 + Math.cos(v * 4)) * 0.22 +
        Math.cos(v * 6 + Math.sin(u * 3)) * 0.18;
      const poreN = hash2D(x, y, 11);
      const pores = Math.pow(poreN, 3.2) * 0.68;
      const micro = hash2D(x * 0.5, y * 0.5, 29) * 0.24;
      const crease = Math.abs(Math.sin(u * 18 + v * 12 + coarse * 2.1)) * 0.14;
      skinH[y * tileSize + x] = 0.55 + coarse * 0.18 + micro - pores * 0.44 - crease;

      // Subtle warm/cool dermal undertone (multiplied against skinMat.color)
      const warmth = Math.sin(u * 3 - v * 2) * 6;
      const poreShade = pores * 18 + crease * 14;
      const idx = (y * tileSize + x) * 4;
      saImg.data[idx] = Math.max(210, Math.min(255, Math.round(248 + warmth - poreShade * 0.6)));
      saImg.data[idx + 1] = Math.max(198, Math.min(252, Math.round(240 - warmth * 0.4 - poreShade)));
      saImg.data[idx + 2] = Math.max(194, Math.min(248, Math.round(236 - warmth * 0.7 - poreShade * 1.1)));
      saImg.data[idx + 3] = 255;

      // Mottled roughness (prevents plastic shine)
      const rVal = Math.max(
        92,
        Math.min(232, Math.round(145 + coarse * 26 + (hash2D(x, y, 47) - 0.5) * 42 + pores * 34)),
      );
      srImg.data[idx] = rVal;
      srImg.data[idx + 1] = rVal;
      srImg.data[idx + 2] = rVal;
      srImg.data[idx + 3] = 255;
    }
  }
  saCtx.putImageData(saImg, 0, 0);
  srCtx.putImageData(srImg, 0, 0);

  const skinNormTile = fastTileNormalCanvas(tileSize, skinH, 3.35);

  const skinDetailCanvas = createTiledCanvas(targetSize, skinAlbTile, tilesAcross);
  const skinNormCanvas = createTiledCanvas(targetSize, skinNormTile, tilesAcross);
  const skinRoughCanvas = createTiledCanvas(targetSize, skinRghTile, tilesAcross);

  // Add crisp 4K-tier micro-freckles, fine skin wrinkles & dermal lines when hero resolution >= 1024
  if (targetSize >= 1024) {
    const sCtx = skinDetailCanvas.getContext('2d')!;
    const snCtx = skinNormCanvas.getContext('2d')!;
    const scale = targetSize / 1024;

    const spotCount = Math.round(220 * scale);
    for (let i = 0; i < spotCount; i++) {
      const fx = hash2D(i, 1, 313) * targetSize;
      const fy = hash2D(i, 2, 313) * targetSize;
      const rad = (1.2 + hash2D(i, 3, 313) * 2.4) * scale;
      sCtx.fillStyle = i % 3 === 0 ? 'rgba(180, 118, 86, 0.08)' : 'rgba(255, 224, 206, 0.07)';
      sCtx.beginPath();
      sCtx.arc(fx, fy, rad, 0, Math.PI * 2);
      sCtx.fill();
    }

    // Fine organic skin micro-creases
    snCtx.strokeStyle = 'rgba(118, 122, 255, 0.22)';
    snCtx.lineWidth = Math.max(1, 1.3 * scale);
    for (let w = 0; w < 56; w++) {
      const wy = (w / 56) * targetSize;
      snCtx.beginPath();
      snCtx.moveTo(0, wy);
      snCtx.bezierCurveTo(
        targetSize * 0.33,
        wy + Math.sin(w * 1.4) * 14 * scale,
        targetSize * 0.66,
        wy - Math.cos(w * 1.7) * 14 * scale,
        targetSize,
        wy,
      );
      snCtx.stroke();
    }
  }

  // 2. Woven Denim / Cotton Twill + Stitched Seam Fabric Maps
  const fabH = new Float32Array(tileSize * tileSize);
  const fabAlbTile = document.createElement('canvas');
  fabAlbTile.width = tileSize;
  fabAlbTile.height = tileSize;
  const faCtx = fabAlbTile.getContext('2d')!;
  const faImg = faCtx.createImageData(tileSize, tileSize);

  const fabRghTile = document.createElement('canvas');
  fabRghTile.width = tileSize;
  fabRghTile.height = tileSize;
  const frCtx = fabRghTile.getContext('2d')!;
  const frImg = frCtx.createImageData(tileSize, tileSize);

  for (let y = 0; y < tileSize; y++) {
    for (let x = 0; x < tileSize; x++) {
      const warp = Math.sin((x / tileSize) * Math.PI * 72) * 0.35;
      const weft = Math.sin((y / tileSize) * Math.PI * 72) * 0.35;
      const twill = Math.sin(((x + y) / tileSize) * Math.PI * 36) * 0.44;
      const fuzz = (hash2D(x, y, 71) - 0.5) * 0.16;
      const slub = Math.sin((y / tileSize) * Math.PI * 8 + hash2D(0, y >> 2, 19) * 1.2) * 0.08;
      const hVal = 0.5 + twill * 0.32 + warp * weft * 0.38 + fuzz + slub;
      fabH[y * tileSize + x] = hVal;

      const shade = Math.round(236 + twill * 14 + slub * 36 + fuzz * 18);
      const cVal = Math.max(198, Math.min(255, shade));
      const idx = (y * tileSize + x) * 4;
      faImg.data[idx] = cVal;
      faImg.data[idx + 1] = cVal;
      faImg.data[idx + 2] = Math.min(255, cVal + 2);
      faImg.data[idx + 3] = 255;

      const rVal = Math.max(150, Math.min(242, Math.round(200 - twill * 22 + fuzz * 30)));
      frImg.data[idx] = rVal;
      frImg.data[idx + 1] = rVal;
      frImg.data[idx + 2] = rVal;
      frImg.data[idx + 3] = 255;
    }
  }
  faCtx.putImageData(faImg, 0, 0);
  frCtx.putImageData(frImg, 0, 0);

  const fabNormTile = fastTileNormalCanvas(tileSize, fabH, 3.0);
  const fabricDetailCanvas = createTiledCanvas(targetSize, fabAlbTile, tilesAcross);
  const fabricNormCanvas = createTiledCanvas(targetSize, fabNormTile, tilesAcross);
  const fabricRoughCanvas = createTiledCanvas(targetSize, fabRghTile, tilesAcross);

  if (targetSize >= 1024) {
    const fCtx = fabricDetailCanvas.getContext('2d')!;
    const fnCtx = fabricNormCanvas.getContext('2d')!;
    const scale = targetSize / 1024;
    // Crisp topstitched seam tracks & subtle drape crease shadows
    fCtx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    fCtx.lineWidth = 2.0 * scale;
    fCtx.setLineDash([10 * scale, 6 * scale]);
    for (const sx of [0.06, 0.5, 0.94]) {
      fCtx.beginPath();
      fCtx.moveTo(targetSize * sx, 0);
      fCtx.lineTo(targetSize * sx, targetSize);
      fCtx.stroke();
    }
    fCtx.setLineDash([]);

    fnCtx.strokeStyle = 'rgba(148, 128, 255, 0.28)';
    fnCtx.lineWidth = 3.5 * scale;
    for (let f = 0; f < 10; f++) {
      const fy = (f + 0.5) * (targetSize / 10);
      fnCtx.beginPath();
      fnCtx.moveTo(0, fy);
      fnCtx.quadraticCurveTo(targetSize * 0.5, fy + (f % 2 === 0 ? 18 : -18) * scale, targetSize, fy);
      fnCtx.stroke();
    }
  }

  // 3. Directional Hair Strand Maps
  const hairSize = Math.min(1024, targetSize);
  const hairTile = Math.min(512, hairSize);
  const hairH = new Float32Array(hairTile * hairTile);
  const hairAlbTile = document.createElement('canvas');
  hairAlbTile.width = hairTile;
  hairAlbTile.height = hairTile;
  const haCtx = hairAlbTile.getContext('2d')!;
  const haImg = haCtx.createImageData(hairTile, hairTile);

  for (let y = 0; y < hairTile; y++) {
    for (let x = 0; x < hairTile; x++) {
      const wave = Math.sin((y / hairTile) * Math.PI * 4) * 1.4;
      const strand = Math.sin(((x + wave) / hairTile) * Math.PI * 96);
      const fiber = hash2D(x, Math.floor(y / 6), 93) * 0.35;
      hairH[y * hairTile + x] = 0.5 + strand * 0.4 + fiber * 0.24;

      const lum = Math.max(175, Math.min(255, Math.round(224 + strand * 22 + fiber * 24)));
      const idx = (y * hairTile + x) * 4;
      haImg.data[idx] = lum;
      haImg.data[idx + 1] = lum;
      haImg.data[idx + 2] = lum;
      haImg.data[idx + 3] = 255;
    }
  }
  haCtx.putImageData(haImg, 0, 0);
  const hairNormTile = fastTileNormalCanvas(hairTile, hairH, 3.6);
  const hairTilesAcross = Math.max(1, Math.round(hairSize / hairTile));
  const hairDetailCanvas = createTiledCanvas(hairSize, hairAlbTile, hairTilesAcross);
  const hairNormCanvas = createTiledCanvas(hairSize, hairNormTile, hairTilesAcross);

  // 4. Photorealistic Multi-Ring Iris Texture (512x512)
  const irisSize = Math.min(512, targetSize);
  const irisC = document.createElement('canvas');
  irisC.width = irisSize;
  irisC.height = irisSize;
  const iCtx = irisC.getContext('2d')!;
  const half = irisSize * 0.5;
  iCtx.fillStyle = '#0f172a';
  iCtx.fillRect(0, 0, irisSize, irisSize);

  const irisGrad = iCtx.createRadialGradient(half, half, half * 0.18, half, half, half * 0.92);
  irisGrad.addColorStop(0, '#090d16');
  irisGrad.addColorStop(0.28, '#284b6e');
  irisGrad.addColorStop(0.62, '#3c77a3');
  irisGrad.addColorStop(0.86, '#15273b');
  irisGrad.addColorStop(1, '#060a12');
  iCtx.fillStyle = irisGrad;
  iCtx.beginPath();
  iCtx.arc(half, half, half * 0.94, 0, Math.PI * 2);
  iCtx.fill();

  for (let a = 0; a < 140; a++) {
    const ang = (a / 140) * Math.PI * 2;
    iCtx.strokeStyle = a % 3 === 0 ? 'rgba(186,230,253,0.34)' : 'rgba(251,191,36,0.22)';
    iCtx.lineWidth = Math.max(1, irisSize / 210);
    iCtx.beginPath();
    iCtx.moveTo(half + Math.cos(ang) * half * 0.28, half + Math.sin(ang) * half * 0.28);
    iCtx.lineTo(
      half + Math.cos(ang) * half * (0.74 + (a % 7) * 0.02),
      half + Math.sin(ang) * half * (0.74 + (a % 7) * 0.02),
    );
    iCtx.stroke();
  }

  iCtx.fillStyle = '#04060a';
  iCtx.beginPath();
  iCtx.arc(half, half, half * 0.3, 0, Math.PI * 2);
  iCtx.fill();

  iCtx.fillStyle = 'rgba(255,255,255,0.92)';
  iCtx.beginPath();
  iCtx.arc(half - half * 0.2, half - half * 0.2, half * 0.095, 0, Math.PI * 2);
  iCtx.fill();

  const repeat = targetSize >= 2048 ? 2 : 3;
  return {
    skinDetailMap: finalizeTexture(skinDetailCanvas, repeat, true, anisotropy),
    skinNormalMap: finalizeTexture(skinNormCanvas, repeat, false, anisotropy),
    skinRoughnessMap: finalizeTexture(skinRoughCanvas, repeat, false, anisotropy),
    fabricDetailMap: finalizeTexture(fabricDetailCanvas, repeat, true, anisotropy),
    fabricNormalMap: finalizeTexture(fabricNormCanvas, repeat, false, anisotropy),
    fabricRoughnessMap: finalizeTexture(fabricRoughCanvas, repeat, false, anisotropy),
    hairDetailMap: finalizeTexture(hairDetailCanvas, 2, true, anisotropy),
    hairNormalMap: finalizeTexture(hairNormCanvas, 2, false, anisotropy),
    irisMap: finalizeTexture(irisC, 1, true, anisotropy),
    resolution: targetSize,
  };
}

/**
 * Hero 4K Procedural PBR Set:
 * Automatically picks up to 4096x4096 (4K) when supported by GPU, or safely scales down
 * to 2048 / 512 on software WebGL / constrained devices to avoid startup freezes or VRAM spikes.
 */
export function getHeroCharacterPBRSet(
  maxTextureSize = 4096,
  isSoftwareGl = false,
): UltraCharacterPBRSet {
  const safeRes = isSoftwareGl
    ? 512
    : maxTextureSize >= 4096
      ? 4096
      : maxTextureSize >= 2048
        ? 2048
        : 1024;
  const cached = cachedHeroSets.get(safeRes);
  if (cached) return cached;
  const built = buildCharacterPBRSuite(safeRes, isSoftwareGl ? 2 : 8);
  cachedHeroSets.set(safeRes, built);
  return built;
}

/**
 * Lightweight 60-FPS-Safe Shared PBR Set for Street NPCs & Police Officers (512x512 cached once).
 */
export function getUltraCharacterPBRSet(): UltraCharacterPBRSet {
  if (cachedNpcSet) return cachedNpcSet;
  cachedNpcSet = buildCharacterPBRSuite(512, 4);
  return cachedNpcSet;
}

/**
 * Applies warm subsurface skin scatter glow (ears/nose/cheeks rim warmth) with shared shader cache key.
 */
export function applyCharacterSkinSSS(
  mat: THREE.MeshStandardMaterial | undefined,
  intensity = 0.52,
): void {
  if (!mat) return;
  const key = `gta-skin-sss-${intensity > 0.45 ? 'hero' : 'npc'}`;
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #include <opaque_fragment>
      vec3 sssN = normalize( normal );
      vec3 sssV = normalize( vViewPosition );
      float sssRim = pow( 1.0 - clamp( abs( dot( sssN, sssV ) ), 0.0, 1.0 ), 2.2 );
      gl_FragColor.rgb += diffuseColor.rgb * vec3( 0.48, 0.13, 0.05 ) * sssRim * ${intensity.toFixed(2)};
      gl_FragColor.rgb += vec3( 0.22, 0.16, 0.12 ) * pow( sssRim, 3.6 ) * ${(intensity * 0.45).toFixed(2)};
      `,
    );
  };
  mat.needsUpdate = true;
}

export function applySkinFinishToMaterial(
  mat: THREE.MeshStandardMaterial | undefined,
  finish: SkinFinishId,
): void {
  if (!mat) return;
  const phys = mat as THREE.MeshPhysicalMaterial;
  if (finish === 'matte') {
    mat.roughness = 0.82;
    if ('clearcoat' in phys) {
      phys.clearcoat = 0.02;
      phys.sheen = 0.22;
    }
  } else if (finish === 'studio_glow') {
    mat.roughness = 0.46;
    if ('clearcoat' in phys) {
      phys.clearcoat = 0.22;
      phys.clearcoatRoughness = 0.34;
      phys.sheen = 0.52;
    }
  } else {
    mat.roughness = 0.62;
    if ('clearcoat' in phys) {
      phys.clearcoat = 0.09;
      phys.clearcoatRoughness = 0.52;
      phys.sheen = 0.38;
    }
  }
  mat.needsUpdate = true;
}
