import * as THREE from 'three';

let cachedCloudTex: THREE.CanvasTexture | null = null;
let cachedSunCoronaTex: THREE.CanvasTexture | null = null;

/**
 * Generates a soft painterly cumulus cloud texture (SRGBColorSpace) with overlapping
 * cotton-like radial puffs, sunlit crown, airy silver-blue underside, and feathered edges.
 */
export function getSoftCumulusCloudTexture(): THREE.CanvasTexture {
  if (cachedCloudTex) return cachedCloudTex;

  const w = 256;
  const h = 144;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Ultra-soft airy silver-white under-shadow (never dark saucer-grey when overlapping)
  const underPuffs: Array<[number, number, number, number]> = [
    [68, 94, 40, 0.16],
    [112, 98, 46, 0.2],
    [154, 96, 44, 0.18],
    [192, 92, 36, 0.14],
  ];
  for (const [px, py, r, alpha] of underPuffs) {
    const g = ctx.createRadialGradient(px, py, r * 0.08, px, py, r);
    g.addColorStop(0, `rgba(226, 236, 248, ${alpha})`);
    g.addColorStop(0.55, `rgba(241, 245, 249, ${alpha * 0.42})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fluffy sunlit white cotton puffs layered cleanly for cumulus silhouettes
  const puffs: Array<[number, number, number, number]> = [
    [48, 84, 34, 0.42],
    [78, 70, 42, 0.62],
    [116, 52, 48, 0.84],
    [152, 58, 44, 0.78],
    [186, 72, 38, 0.6],
    [210, 84, 28, 0.36],
    [96, 78, 44, 0.7],
    [134, 76, 48, 0.78],
    [170, 78, 40, 0.64],
    [126, 42, 36, 0.78],
    [92, 50, 32, 0.6],
    [164, 48, 32, 0.58],
  ];
  for (const [px, py, r, alpha] of puffs) {
    const g = ctx.createRadialGradient(px, py - r * 0.16, r * 0.06, px, py, r);
    g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    g.addColorStop(0.45, `rgba(252, 254, 255, ${alpha * 0.55})`);
    g.addColorStop(0.78, `rgba(241, 247, 255, ${alpha * 0.14})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedCloudTex = tex;
  return tex;
}

/**
 * Generates an atmospheric radial Sun/Moon Corona texture with an intense warm-white core
 * fading exponentially into golden atmospheric scatter — zero sharp paper cutout edges.
 */
export function getSoftSunCoronaTexture(): THREE.CanvasTexture {
  if (cachedSunCoronaTex) return cachedSunCoronaTex;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  // Wide exponential atmospheric scatter halo
  const halo = ctx.createRadialGradient(half, half, 2, half, half, half);
  halo.addColorStop(0, 'rgba(255, 255, 248, 1.0)');
  halo.addColorStop(0.11, 'rgba(255, 250, 224, 0.96)');
  halo.addColorStop(0.22, 'rgba(255, 234, 178, 0.68)');
  halo.addColorStop(0.42, 'rgba(253, 212, 130, 0.28)');
  halo.addColorStop(0.7, 'rgba(253, 186, 116, 0.08)');
  halo.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedSunCoronaTex = tex;
  return tex;
}
