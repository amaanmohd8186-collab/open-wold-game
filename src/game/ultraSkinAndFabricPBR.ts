import * as THREE from 'three';

export type SkinFinishId = 'natural' | 'matte' | 'studio_glow';

export interface UltraCharacterPBRSet {
  skinNormalMap: THREE.CanvasTexture;
  skinRoughnessMap: THREE.CanvasTexture;
  fabricNormalMap: THREE.CanvasTexture;
  hairNormalMap: THREE.CanvasTexture;
}

let cachedSet: UltraCharacterPBRSet | null = null;

function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function buildNormalFromHeight(
  height: Float32Array,
  size: number,
  strength: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hD = sample(x, y - 1);
      const hU = sample(x, y + 1);
      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates cached Ultra-HD procedural PBR normal & roughness maps for:
 * - Human skin (layered micro-pores + fine dermal creases + mottled T-zone roughness)
 * - Woven clothing fabric (diagonal denim/cotton twill threads)
 * - Hair & beard (directional glossy silk strands)
 */
export function getUltraCharacterPBRSet(): UltraCharacterPBRSet {
  if (cachedSet) return cachedSet;

  // 1. 256px Organic Skin Micro-Pore Height + Normal + Roughness (tiled 4x on UV)
  const skinSize = 256;
  const skinH = new Float32Array(skinSize * skinSize);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = skinSize;
  roughCanvas.height = skinSize;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(skinSize, skinSize);
  const rd = rImg.data;

  for (let y = 0; y < skinSize; y++) {
    for (let x = 0; x < skinSize; x++) {
      // Multi-scale pore grain + subtle cellular skin ridges (seamless via periodic sin/cos)
      const u = (x / skinSize) * Math.PI * 2;
      const v = (y / skinSize) * Math.PI * 2;
      const coarse =
        Math.sin(u * 6 + Math.cos(v * 5)) * 0.22 +
        Math.cos(v * 7 + Math.sin(u * 4)) * 0.18;
      const pores = Math.pow(hash2D(x, y, 11), 3.0) * 0.65;
      const micro = hash2D(x * 0.5, y * 0.5, 29) * 0.28;
      const crease = Math.abs(Math.sin(u * 22 + v * 14 + coarse * 2.1)) * 0.14;
      const val = 0.55 + coarse * 0.18 + micro - pores * 0.42 - crease;
      skinH[y * skinSize + x] = val;

      // Realistic mottled roughness (prevents flat plastic shine)
      const rVal = Math.max(
        95,
        Math.min(235, Math.round(148 + coarse * 28 + (hash2D(x, y, 47) - 0.5) * 44 + pores * 34)),
      );
      const idx = (y * skinSize + x) * 4;
      rd[idx] = rVal;
      rd[idx + 1] = rVal;
      rd[idx + 2] = rVal;
      rd[idx + 3] = 255;
    }
  }
  rCtx.putImageData(rImg, 0, 0);

  const skinNormalMap = buildNormalFromHeight(skinH, skinSize, 3.2);
  skinNormalMap.repeat.set(4, 4);

  const skinRoughnessMap = new THREE.CanvasTexture(roughCanvas);
  skinRoughnessMap.wrapS = THREE.RepeatWrapping;
  skinRoughnessMap.wrapT = THREE.RepeatWrapping;
  skinRoughnessMap.repeat.set(4, 4);
  skinRoughnessMap.anisotropy = 4;

  // 2. 256px Woven Denim / Cotton Twill Fabric Normal Map
  const fabSize = 256;
  const fabH = new Float32Array(fabSize * fabSize);
  for (let y = 0; y < fabSize; y++) {
    for (let x = 0; x < fabSize; x++) {
      const warp = Math.sin((x / fabSize) * Math.PI * 64) * 0.35;
      const weft = Math.sin((y / fabSize) * Math.PI * 64) * 0.35;
      const twill = Math.sin(((x + y) / fabSize) * Math.PI * 32) * 0.42;
      const fuzz = (hash2D(x, y, 71) - 0.5) * 0.16;
      fabH[y * fabSize + x] = 0.5 + twill * 0.3 + warp * weft * 0.4 + fuzz;
    }
  }
  const fabricNormalMap = buildNormalFromHeight(fabH, fabSize, 2.8);
  fabricNormalMap.repeat.set(4, 4);

  // 3. 256px Directional Hair Strand Normal Map
  const hairSize = 256;
  const hairH = new Float32Array(hairSize * hairSize);
  for (let y = 0; y < hairSize; y++) {
    for (let x = 0; x < hairSize; x++) {
      const wave = Math.sin((y / hairSize) * Math.PI * 4) * 1.4;
      const strand = Math.sin(((x + wave) / hairSize) * Math.PI * 84);
      const fiber = hash2D(x, Math.floor(y / 6), 93) * 0.35;
      hairH[y * hairSize + x] = 0.5 + strand * 0.38 + fiber * 0.25;
    }
  }
  const hairNormalMap = buildNormalFromHeight(hairH, hairSize, 3.6);
  hairNormalMap.repeat.set(2, 2);

  cachedSet = {
    skinNormalMap,
    skinRoughnessMap,
    fabricNormalMap,
    hairNormalMap,
  };
  return cachedSet;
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
