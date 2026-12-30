import * as THREE from 'three';

let cachedCloudTex: THREE.CanvasTexture | null = null;

/**
 * Generates a soft painterly cumulus cloud texture (SRGBColorSpace) with overlapping
 * cotton-like radial puffs, warm sunlit crown, cool shaded underside, and 100% feathered edges.
 * Shared across sky, state maps, and flight cloud layers — zero sharp polygon/box edges!
 */
export function getSoftCumulusCloudTexture(): THREE.CanvasTexture {
  if (cachedCloudTex) return cachedCloudTex;

  const w = 256;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Soft shaded underbelly first for real 3D cumulus volume
  const underPuffs: Array<[number, number, number, number]> = [
    [68, 84, 42, 0.32],
    [112, 88, 48, 0.36],
    [154, 86, 46, 0.34],
    [192, 82, 36, 0.28],
  ];
  for (const [px, py, r, alpha] of underPuffs) {
    const g = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
    g.addColorStop(0, `rgba(203, 213, 225, ${alpha})`);
    g.addColorStop(0.6, `rgba(226, 232, 240, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fluffy sunlit white cotton puffs layered on top
  const puffs: Array<[number, number, number, number]> = [
    [52, 74, 34, 0.65],
    [82, 62, 42, 0.78],
    [118, 48, 46, 0.92],
    [152, 54, 42, 0.86],
    [184, 66, 38, 0.74],
    [206, 76, 28, 0.56],
    [98, 70, 44, 0.82],
    [134, 68, 48, 0.9],
    [168, 70, 40, 0.78],
    [126, 40, 34, 0.84],
    [92, 48, 30, 0.72],
    [162, 46, 30, 0.72],
  ];
  for (const [px, py, r, alpha] of puffs) {
    const g = ctx.createRadialGradient(px, py - r * 0.16, r * 0.08, px, py, r);
    g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    g.addColorStop(0.48, `rgba(252, 253, 255, ${alpha * 0.62})`);
    g.addColorStop(0.82, `rgba(241, 245, 249, ${alpha * 0.16})`);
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
