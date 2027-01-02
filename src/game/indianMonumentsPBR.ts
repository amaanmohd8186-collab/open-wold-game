import * as THREE from 'three';
import redSandstonePhotoUrl from '../assets/images/red_sandstone_tex_1798886012748.jpg';
import khondalitePhotoUrl from '../assets/images/khondalite_relief_tex_1798886014118.jpg';

export interface IndianPbrSet {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
}

export interface IndianMaterialLibrary {
  marble: THREE.MeshStandardMaterial;
  marbleChevron: THREE.MeshStandardMaterial;
  redSandstone: THREE.MeshStandardMaterial;
  buffSandstone: THREE.MeshStandardMaterial;
  pinkJaipur: THREE.MeshStandardMaterial;
  jaipurWhiteTrim: THREE.MeshStandardMaterial;
  kharodiBasalt: THREE.MeshStandardMaterial;
  deccanStucco: THREE.MeshStandardMaterial;
  goldLeaf: THREE.MeshStandardMaterial;
  patinatedBronze: THREE.MeshStandardMaterial;
  rivetedSteel: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  khondalite: THREE.MeshStandardMaterial;
  terracottaBrick: THREE.MeshStandardMaterial;
  gopuramPainted: THREE.MeshStandardMaterial;
  himalayanGranite: THREE.MeshStandardMaterial;
  bangalorePorphyry: THREE.MeshStandardMaterial;
  mangaloreTile: THREE.MeshStandardMaterial;
  slateRoof: THREE.MeshStandardMaterial;
  lateriteStone: THREE.MeshStandardMaterial;
  goaLime: THREE.MeshStandardMaterial;
  bambooThatch: THREE.MeshStandardMaterial;
  coralSand: THREE.MeshStandardMaterial;
  glassModern: THREE.MeshPhysicalMaterial;
  ivoryGranite: THREE.MeshStandardMaterial;
  crimsonBand: THREE.MeshStandardMaterial;
  whitewashWall: THREE.MeshStandardMaterial;
  mustardColonial: THREE.MeshStandardMaterial;
  teakWood: THREE.MeshStandardMaterial;
  coirRoof: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  darkTrim: THREE.MeshStandardMaterial;
  archVoid: THREE.MeshStandardMaterial;
  reflectingWater: THREE.MeshPhysicalMaterial;
  floodlightGlow: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  flameMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/** Deterministic fast PRNG for reproducible stone grain & mortar noise. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')];
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  rx: number,
  ry: number,
  maxAniso: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = Math.max(1, Math.min(8, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

function addFineGrain(
  ctx: CanvasRenderingContext2D,
  size: number,
  rng: () => number,
  alphaLight: number,
  alphaDark: number,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const s = 1 + rng() * 2.8;
    const light = rng() > 0.5;
    ctx.fillStyle = light
      ? `rgba(255,252,245,${alphaLight * (0.4 + rng() * 0.6)})`
      : `rgba(38,28,20,${alphaDark * (0.4 + rng() * 0.6)})`;
    ctx.fillRect(x, y, s, s);
  }
}

function buildAshlarSet(
  size: number,
  seed: number,
  rx: number,
  ry: number,
  maxAniso: number,
  opts: {
    baseHex: string;
    altHexes: string[];
    mortarHex: string;
    rows: number;
    cols: number;
    roughMin: number;
    roughMax: number;
    weatherStreaks?: boolean;
    pietraDura?: boolean;
    chevronBand?: boolean;
  },
): IndianPbrSet {
  const rng = mulberry32(seed);
  const auxSize = Math.min(512, size);
  const auxScale = auxSize / size;
  const [ac, actx] = makeCanvas(size);
  const [bc, bctx] = makeCanvas(auxSize);
  const [rc, rctx] = makeCanvas(auxSize);

  if (actx && bctx && rctx) {
    if (auxScale !== 1) {
      bctx.scale(auxScale, auxScale);
      rctx.scale(auxScale, auxScale);
    }
    actx.fillStyle = opts.baseHex;
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, size, size);
    const rMid = Math.round(((opts.roughMin + opts.roughMax) * 0.5) * 255);
    rctx.fillStyle = `rgb(${rMid},${rMid},${rMid})`;
    rctx.fillRect(0, 0, size, size);

    const bh = size / opts.rows;
    const bw = size / opts.cols;
    for (let row = 0; row < opts.rows; row++) {
      const y = row * bh;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= opts.cols; col++) {
        const x = col * bw + off;
        const alt = opts.altHexes[Math.floor(rng() * opts.altHexes.length)];
        actx.fillStyle = alt;
        actx.globalAlpha = 0.25 + rng() * 0.32;
        actx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        actx.globalAlpha = 1;

        // Subtle directional bevel highlight along top edge of each cut block
        actx.fillStyle = 'rgba(255,250,240,0.12)';
        actx.fillRect(x + 2, y + 2, bw - 4, Math.max(2, bh * 0.08));
        actx.fillStyle = 'rgba(28,20,14,0.14)';
        actx.fillRect(x + 2, y + bh - Math.max(3, bh * 0.09), bw - 4, Math.max(3, bh * 0.09));

        // Mortar joint seams on albedo + bump + roughness
        actx.strokeStyle = opts.mortarHex;
        actx.lineWidth = Math.max(2, size / 340);
        actx.strokeRect(x, y, bw, bh);

        const bShade = Math.round(135 + (rng() - 0.5) * 34);
        bctx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
        bctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
        bctx.strokeStyle = '#383838';
        bctx.lineWidth = Math.max(3, size / 240);
        bctx.strokeRect(x, y, bw, bh);

        const rVal = Math.round((opts.roughMin + rng() * (opts.roughMax - opts.roughMin)) * 255);
        rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
        rctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        rctx.strokeStyle = 'rgb(235,235,235)';
        rctx.lineWidth = Math.max(2, size / 280);
        rctx.strokeRect(x, y, bw, bh);
      }
    }

    // Subtle monsoon vertical weathering patina streaks (authentic real-life Indian masonry)
    if (opts.weatherStreaks) {
      for (let i = 0; i < 48; i++) {
        const sx = rng() * size;
        const sw = 4 + rng() * 18;
        const sh = size * (0.18 + rng() * 0.5);
        const grad = actx.createLinearGradient(sx, 0, sx, sh);
        grad.addColorStop(0, `rgba(58,48,38,${0.06 + rng() * 0.08})`);
        grad.addColorStop(1, 'rgba(58,48,38,0)');
        actx.fillStyle = grad;
        actx.fillRect(sx, rng() * size * 0.35, sw, sh);
      }
    }

    // Subtle organic mineral veins on Makrana marble
    if (opts.pietraDura) {
      actx.strokeStyle = 'rgba(176,166,150,0.28)';
      for (let i = 0; i < 34; i++) {
        actx.lineWidth = 1.2 + rng() * 3.2;
        actx.beginPath();
        const y0 = rng() * size;
        actx.moveTo(0, y0);
        actx.bezierCurveTo(
          size * 0.33, y0 + (rng() - 0.5) * 90,
          size * 0.66, y0 + (rng() - 0.5) * 90,
          size, y0 + (rng() - 0.5) * 40,
        );
        actx.stroke();
      }
      // Authentic Agra pietra dura floral semi-precious inlay band
      const bandYs = [size * 0.07, size * 0.93];
      for (const by of bandYs) {
        actx.fillStyle = 'rgba(32,32,34,0.78)';
        actx.fillRect(0, by - 16, size, 3);
        actx.fillRect(0, by + 13, size, 3);
        actx.fillStyle = 'rgba(205,158,86,0.22)';
        actx.fillRect(0, by - 13, size, 26);
        for (let fx = 28; fx < size; fx += 64) {
          // Carnelian crimson floral petal + malachite jade stem
          actx.strokeStyle = '#2d5a45';
          actx.lineWidth = 2.4;
          actx.beginPath();
          actx.moveTo(fx - 20, by + 5);
          actx.quadraticCurveTo(fx, by - 6, fx + 20, by + 5);
          actx.stroke();
          actx.fillStyle = '#9f3626';
          actx.beginPath();
          actx.arc(fx, by - 1, 5.5, 0, Math.PI * 2);
          actx.fill();
          actx.fillStyle = '#c89b3c';
          actx.beginPath();
          actx.arc(fx, by - 1, 2.2, 0, Math.PI * 2);
          actx.fill();
        }
      }
    }

    if (opts.chevronBand) {
      // Iconic black-and-white marble inlay zigzag chevron trim around Taj iwans
      const seg = 32;
      for (let x = 0; x < size; x += seg) {
        actx.fillStyle = '#1d1b18';
        actx.beginPath();
        actx.moveTo(x, 0);
        actx.lineTo(x + seg * 0.5, 42);
        actx.lineTo(x + seg, 0);
        actx.closePath();
        actx.fill();
        actx.fillStyle = '#1d1b18';
        actx.beginPath();
        actx.moveTo(x, size);
        actx.lineTo(x + seg * 0.5, size - 42);
        actx.lineTo(x + seg, size);
        actx.closePath();
        actx.fill();
      }
    }

    addFineGrain(actx, size, rng, 0.08, 0.09, Math.floor(size * 6));
    addFineGrain(bctx, size, rng, 0.14, 0.14, Math.floor(size * 5));
  }

  return {
    albedo: finalizeTex(ac, true, rx, ry, maxAniso),
    bump: finalizeTex(bc, false, rx, ry, maxAniso),
    roughness: finalizeTex(rc, false, rx, ry, maxAniso),
  };
}

function buildJaipurJharokhaSet(size: number, maxAniso: number): IndianPbrSet {
  const rng = mulberry32(7719);
  const auxSize = Math.min(512, size);
  const auxScale = auxSize / size;
  const [ac, actx] = makeCanvas(size);
  const [bc, bctx] = makeCanvas(auxSize);
  const [rc, rctx] = makeCanvas(auxSize);
  if (actx && bctx && rctx) {
    if (auxScale !== 1) {
      bctx.scale(auxScale, auxScale);
      rctx.scale(auxScale, auxScale);
    }
    // Authentic terracotta-rose Jaipur Pink sandstone
    actx.fillStyle = '#ca5d62';
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#a8a8a8';
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = 'rgb(168,168,168)';
    rctx.fillRect(0, 0, size, size);

    const rows = 4;
    const cols = 6;
    const rh = size / rows;
    const cw = size / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      // Crisp white lime horizontal cornices & string courses
      actx.fillStyle = '#f8ece4';
      actx.fillRect(0, y, size, 12);
      actx.fillRect(0, y + rh - 10, size, 7);
      actx.fillStyle = '#e7d2c7';
      actx.fillRect(0, y + 12, size, 4);
      bctx.fillStyle = '#e6e6e6';
      bctx.fillRect(0, y, size, 12);
      bctx.fillRect(0, y + rh - 10, size, 7);

      for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.14;
        const ww = cw * 0.72;
        const wh = rh * 0.62;
        const wy = y + rh * 0.22;

        // Ornate white scalloped arch border
        actx.fillStyle = '#fff3ea';
        actx.beginPath();
        actx.moveTo(x, wy + wh);
        actx.lineTo(x, wy + wh * 0.42);
        actx.quadraticCurveTo(x + ww * 0.5, wy - wh * 0.14, x + ww, wy + wh * 0.42);
        actx.lineTo(x + ww, wy + wh);
        actx.closePath();
        actx.fill();
        bctx.fillStyle = '#efefef';
        bctx.fill();

        // Deeply recessed dark lattice opening
        const pad = ww * 0.13;
        actx.fillStyle = '#3b151a';
        actx.beginPath();
        actx.moveTo(x + pad, wy + wh - 4);
        actx.lineTo(x + pad, wy + wh * 0.45);
        actx.quadraticCurveTo(x + ww * 0.5, wy + pad * 0.35, x + ww - pad, wy + wh * 0.45);
        actx.lineTo(x + ww - pad, wy + wh - 4);
        actx.closePath();
        actx.fill();

        bctx.fillStyle = '#242424';
        bctx.fill();
        rctx.fillStyle = 'rgb(215,215,215)';
        rctx.fill();

        // Delicate stained-glass amber/emerald accents & jali diamond lattice
        actx.fillStyle = 'rgba(245,158,11,0.22)';
        actx.fillRect(x + pad + 4, wy + wh * 0.38, ww - pad * 2 - 8, wh * 0.18);
        actx.fillStyle = 'rgba(16,185,129,0.18)';
        actx.fillRect(x + pad + 4, wy + wh * 0.58, ww - pad * 2 - 8, wh * 0.14);

        actx.strokeStyle = '#efd8ca';
        actx.lineWidth = 2.6;
        const step = 12;
        for (let lx = x + pad; lx <= x + ww - pad; lx += step) {
          actx.beginPath();
          actx.moveTo(lx, wy + wh * 0.32);
          actx.lineTo(lx, wy + wh - 4);
          actx.stroke();
        }
        for (let ly = wy + wh * 0.38; ly <= wy + wh - 6; ly += step) {
          actx.beginPath();
          actx.moveTo(x + pad, ly);
          actx.lineTo(x + ww - pad, ly);
          actx.stroke();
        }
      }
    }
    addFineGrain(actx, size, rng, 0.08, 0.12, Math.floor(size * 6));
  }
  return {
    albedo: finalizeTex(ac, true, 2, 1, maxAniso),
    bump: finalizeTex(bc, false, 2, 1, maxAniso),
    roughness: finalizeTex(rc, false, 2, 1, maxAniso),
  };
}

function buildGopuramSet(size: number, maxAniso: number): IndianPbrSet {
  const rng = mulberry32(9241);
  const auxSize = Math.min(512, size);
  const auxScale = auxSize / size;
  const [ac, actx] = makeCanvas(size);
  const [bc, bctx] = makeCanvas(auxSize);
  const [rc, rctx] = makeCanvas(auxSize);
  const palette = ['#dc2626', '#0d9488', '#f59e0b', '#2563eb', '#fde68a', '#ec4899', '#16a34a', '#9333ea'];
  if (actx && bctx && rctx) {
    if (auxScale !== 1) {
      bctx.scale(auxScale, auxScale);
      rctx.scale(auxScale, auxScale);
    }
    const bands = 10;
    const bh = size / bands;
    for (let b = 0; b < bands; b++) {
      const y = b * bh;
      const col = palette[b % palette.length];
      actx.fillStyle = col;
      actx.fillRect(0, y, size, bh);
      // Crisp horizontal carved plinth cornice separating sculptural tiers
      actx.fillStyle = '#fff8dc';
      actx.fillRect(0, y, size, 8);
      actx.fillStyle = '#3b1d0a';
      actx.fillRect(0, y + 8, size, 5);
      bctx.fillStyle = '#efefef';
      bctx.fillRect(0, y, size, 10);
      bctx.fillStyle = '#6c6c6c';
      bctx.fillRect(0, y + 10, size, bh - 10);
      rctx.fillStyle = 'rgb(148,148,148)';
      rctx.fillRect(0, y, size, bh);

      // Dense repeating Dravidian shrine niches (kudu arches) & deity relief silhouettes
      const niches = 12;
      const nw = size / niches;
      for (let n = 0; n < niches; n++) {
        const nx = n * nw + 6;
        const accent = palette[(b + n + 3) % palette.length];
        actx.fillStyle = '#fde68a';
        actx.fillRect(nx, y + 18, nw - 12, bh - 24);
        actx.fillStyle = accent;
        actx.fillRect(nx + 5, y + 26, nw - 22, bh - 34);
        actx.fillStyle = '#fff7ed';
        actx.beginPath();
        actx.arc(nx + (nw - 12) * 0.5, y + 36, nw * 0.16, 0, Math.PI * 2);
        actx.fill();
        actx.fillStyle = '#451a03';
        actx.fillRect(nx + (nw - 12) * 0.42, y + 48, nw * 0.16, bh - 60);
        bctx.fillStyle = '#dedede';
        bctx.fillRect(nx, y + 18, nw - 12, bh - 24);
        bctx.fillStyle = '#383838';
        bctx.fillRect(nx + 6, y + 26, nw - 24, bh - 34);
      }
    }
    addFineGrain(actx, size, rng, 0.08, 0.1, Math.floor(size * 5));
  }
  return {
    albedo: finalizeTex(ac, true, 1, 1, maxAniso),
    bump: finalizeTex(bc, false, 1, 1, maxAniso),
    roughness: finalizeTex(rc, false, 1, 1, maxAniso),
  };
}

function buildGoldLeafSet(size: number, maxAniso: number): IndianPbrSet {
  const rng = mulberry32(4207);
  const auxSize = Math.min(512, size);
  const auxScale = auxSize / size;
  const [ac, actx] = makeCanvas(size);
  const [bc, bctx] = makeCanvas(auxSize);
  const [rc, rctx] = makeCanvas(auxSize);
  if (actx && bctx && rctx) {
    if (auxScale !== 1) {
      bctx.scale(auxScale, auxScale);
      rctx.scale(auxScale, auxScale);
    }
    actx.fillStyle = '#eab308';
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = 'rgb(44,44,44)';
    rctx.fillRect(0, 0, size, size);
    const step = size / 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const shade = rng();
        actx.fillStyle = shade > 0.55 ? '#facc15' : shade > 0.25 ? '#eab308' : '#ca8a04';
        actx.fillRect(x + 1, y + 1, step - 2, step - 2);
        actx.strokeStyle = 'rgba(120,72,8,0.45)';
        actx.lineWidth = 2;
        actx.strokeRect(x, y, step, step);
        // Subtle embossed vertical fluting sheen inside gold sheets
        bctx.fillStyle = '#c8c8c8';
        bctx.fillRect(x + 4, y + 4, step * 0.28, step - 8);
        bctx.strokeStyle = '#383838';
        bctx.strokeRect(x, y, step, step);
        const rv = Math.round(32 + rng() * 28);
        rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  }
  return {
    albedo: finalizeTex(ac, true, 2, 2, maxAniso),
    bump: finalizeTex(bc, false, 2, 2, maxAniso),
    roughness: finalizeTex(rc, false, 2, 2, maxAniso),
  };
}

function buildRivetedSteelSet(size: number, maxAniso: number): IndianPbrSet {
  const rng = mulberry32(3197);
  const auxSize = Math.min(512, size);
  const auxScale = auxSize / size;
  const [ac, actx] = makeCanvas(size);
  const [bc, bctx] = makeCanvas(auxSize);
  const [rc, rctx] = makeCanvas(auxSize);
  if (actx && bctx && rctx) {
    if (auxScale !== 1) {
      bctx.scale(auxScale, auxScale);
      rctx.scale(auxScale, auxScale);
    }
    actx.fillStyle = '#5f6f76';
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = 'rgb(112,112,112)';
    rctx.fillRect(0, 0, size, size);
    const pw = size / 4;
    const ph = size / 8;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 4; c++) {
        const x = c * pw;
        const y = r * ph;
        actx.fillStyle = rng() > 0.5 ? 'rgba(130,148,154,0.18)' : 'rgba(54,66,70,0.22)';
        actx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
        actx.strokeStyle = 'rgba(30,38,42,0.7)';
        actx.lineWidth = 3;
        actx.strokeRect(x, y, pw, ph);
        bctx.strokeStyle = '#303030';
        bctx.lineWidth = 4;
        bctx.strokeRect(x, y, pw, ph);
        // Rivet rows along girder seams
        for (let rx = x + 14; rx < x + pw - 10; rx += 22) {
          for (const ry of [y + 10, y + ph - 10]) {
            actx.fillStyle = '#3e4a4e';
            actx.beginPath();
            actx.arc(rx, ry, 3.2, 0, Math.PI * 2);
            actx.fill();
            bctx.fillStyle = '#ededed';
            bctx.beginPath();
            bctx.arc(rx, ry, 3.6, 0, Math.PI * 2);
            bctx.fill();
          }
        }
      }
    }
    addFineGrain(actx, size, rng, 0.08, 0.14, Math.floor(size * 4));
  }
  return {
    albedo: finalizeTex(ac, true, 2, 2, maxAniso),
    bump: finalizeTex(bc, false, 2, 2, maxAniso),
    roughness: finalizeTex(rc, false, 2, 2, maxAniso),
  };
}

let cachedLib: IndianMaterialLibrary | null = null;

/**
 * Shared cached 1024px multi-channel PBR material library (Albedo + Bump + Roughness)
 * matching exact real-life Indian heritage stones, metals, plaster & woodwork.
 * Safe at 60 FPS across 16+ state monuments with zero external 404 assets.
 */
export function getIndianMonumentMaterials(maxAniso = 4): IndianMaterialLibrary {
  if (cachedLib) return cachedLib;

  const isLowMem = typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);
  const res = isLowMem ? 512 : 1024;
  const sets: IndianPbrSet[] = [];
  const mats: THREE.Material[] = [];
  const photoTextures: THREE.Texture[] = [];
  let disposed = false;

  const trackSet = (s: IndianPbrSet): IndianPbrSet => {
    sets.push(s);
    return s;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const upgradeMapFromPhoto = (
    mat: THREE.MeshStandardMaterial,
    url: string,
    rx: number,
    ry: number,
  ): void => {
    if (typeof window === 'undefined') return;
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rx, ry);
        tex.anisotropy = Math.max(1, Math.min(8, maxAniso));
        tex.needsUpdate = true;
        mat.map = tex;
        mat.needsUpdate = true;
        photoTextures.push(tex);
      },
      undefined,
      () => {
        // Keep procedural 1024px PBR texture active if photo scan fails to decode
      },
    );
  };

  // 1. Makrana White Marble (Taj Mahal, Victoria Memorial, Golden Temple base)
  const marbleSet = trackSet(
    buildAshlarSet(res, 1001, 2, 2, maxAniso, {
      baseHex: '#f6f3ed',
      altHexes: ['#fbf9f5', '#eee9df', '#f2ede4'],
      mortarHex: 'rgba(136,128,116,0.34)',
      rows: 8,
      cols: 6,
      roughMin: 0.16,
      roughMax: 0.28,
      pietraDura: true,
    }),
  );
  const marbleChevronSet = trackSet(
    buildAshlarSet(res, 1002, 2, 1, maxAniso, {
      baseHex: '#f6f3ed',
      altHexes: ['#f0ebe2'],
      mortarHex: 'rgba(128,120,110,0.3)',
      rows: 6,
      cols: 4,
      roughMin: 0.16,
      roughMax: 0.26,
      chevronBand: true,
    }),
  );
  // 2. Agra / Delhi Red Sandstone (Red Fort, Darwaza-e-Rauza, Taj terrace)
  const redSet = trackSet(
    buildAshlarSet(res, 2001, 2, 2, maxAniso, {
      baseHex: '#a54132',
      altHexes: ['#8e3528', '#b84b3a', '#963b2d'],
      mortarHex: 'rgba(56,22,16,0.52)',
      rows: 10,
      cols: 6,
      roughMin: 0.68,
      roughMax: 0.84,
      weatherStreaks: true,
    }),
  );
  // 3. Dholpur / Bharatpur Buff Sandstone (India Gate)
  const buffSet = trackSet(
    buildAshlarSet(res, 3001, 2, 2, maxAniso, {
      baseHex: '#cfa66f',
      altHexes: ['#be915a', '#dab47f', '#c29860'],
      mortarHex: 'rgba(92,62,28,0.44)',
      rows: 10,
      cols: 6,
      roughMin: 0.66,
      roughMax: 0.82,
      weatherStreaks: true,
    }),
  );
  // 4. Jaipur Pink Terracotta Sandstone + Honeycomb Jharokha (Hawa Mahal)
  const pinkSet = trackSet(buildJaipurJharokhaSet(res, maxAniso));
  // 5. Kharodi Honey-Yellow Basalt (Gateway of India)
  const basaltSet = trackSet(
    buildAshlarSet(res, 4001, 2, 2, maxAniso, {
      baseHex: '#c29b59',
      altHexes: ['#a67e41', '#cea765', '#9d773c'],
      mortarHex: 'rgba(66,46,18,0.5)',
      rows: 10,
      cols: 5,
      roughMin: 0.62,
      roughMax: 0.78,
      weatherStreaks: true,
    }),
  );
  // 6. Deccan Lime Stucco & Granite (Charminar)
  const stuccoSet = trackSet(
    buildAshlarSet(res, 5001, 2, 2, maxAniso, {
      baseHex: '#dfd4bb',
      altHexes: ['#d0c3a6', '#e7dec9', '#c9bc9e'],
      mortarHex: 'rgba(98,84,60,0.38)',
      rows: 8,
      cols: 6,
      roughMin: 0.56,
      roughMax: 0.74,
      weatherStreaks: true,
    }),
  );
  // 7. 24K Fluted Gold Leaf (Golden Temple, Kashi Vishwanath, Matrimandir)
  const goldSet = trackSet(buildGoldLeafSet(res, maxAniso));
  // 8. Painted Dravidian Gopuram (Meenakshi Temple)
  const gopuramSet = trackSet(buildGopuramSet(res, maxAniso));
  // 9. Riveted Weathered Steel (Howrah Bridge)
  const steelSet = trackSet(buildRivetedSteelSet(res, maxAniso));
  // 10. Deep Khondalite Stone (Konark Sun Temple)
  const khondSet = trackSet(
    buildAshlarSet(res, 6001, 2, 2, maxAniso, {
      baseHex: '#7d4a30',
      altHexes: ['#663922', '#8f593b', '#5d341f'],
      mortarHex: 'rgba(34,18,10,0.62)',
      rows: 12,
      cols: 8,
      roughMin: 0.76,
      roughMax: 0.92,
      weatherStreaks: true,
    }),
  );
  // 11. Carved Terracotta Brick (Mahabodhi & Nalanda)
  const brickSet = trackSet(
    buildAshlarSet(res, 7001, 2, 2, maxAniso, {
      baseHex: '#c07e3c',
      altHexes: ['#a8682e', '#cc8d4a', '#9c5d26'],
      mortarHex: 'rgba(66,38,16,0.5)',
      rows: 14,
      cols: 8,
      roughMin: 0.74,
      roughMax: 0.9,
      weatherStreaks: true,
    }),
  );

  // 12. Himalayan Dressed Grey Granite (Kedarnath Temple & Uttarakhand shrines)
  const himalayanSet = trackSet(
    buildAshlarSet(res, 8001, 2, 2, maxAniso, {
      baseHex: '#7d8287',
      altHexes: ['#6c7278', '#8c9298', '#62686e'],
      mortarHex: 'rgba(34,38,42,0.58)',
      rows: 9,
      cols: 5,
      roughMin: 0.72,
      roughMax: 0.9,
      weatherStreaks: true,
    }),
  );
  // 13. Bangalore Grey Granite + Pink Magadi / Dark Turuvekere bands (Vidhana Soudha)
  const bangaloreSet = trackSet(
    buildAshlarSet(res, 8501, 2, 2, maxAniso, {
      baseHex: '#c6bfb2',
      altHexes: ['#b7afa2', '#cfc6b8', '#b59f96'],
      mortarHex: 'rgba(72,64,58,0.42)',
      rows: 10,
      cols: 6,
      roughMin: 0.48,
      roughMax: 0.66,
      weatherStreaks: true,
    }),
  );
  // 14. Mangalore Terracotta Roof Tiles (Karnataka, Kerala & coastal wings)
  const mangaloreSet = trackSet(
    buildAshlarSet(res, 9001, 3, 3, maxAniso, {
      baseHex: '#a7492d',
      altHexes: ['#933d24', '#ba5537', '#86351f'],
      mortarHex: 'rgba(46,16,10,0.58)',
      rows: 16,
      cols: 12,
      roughMin: 0.66,
      roughMax: 0.84,
      weatherStreaks: true,
    }),
  );
  // 15. Himalayan Dark Slate Shingles (Kedarnath / Himachal pitched roofs)
  const slateSet = trackSet(
    buildAshlarSet(res, 9501, 3, 3, maxAniso, {
      baseHex: '#3f4750',
      altHexes: ['#343b43', '#4c5661', '#2d333a'],
      mortarHex: 'rgba(18,22,26,0.65)',
      rows: 14,
      cols: 10,
      roughMin: 0.56,
      roughMax: 0.78,
      weatherStreaks: true,
    }),
  );
  // 16. Coastal Laterite Masonry (Goa, Daman & Diu, Kerala forts)
  const lateriteSet = trackSet(
    buildAshlarSet(res, 9601, 2, 2, maxAniso, {
      baseHex: '#8d3b2c',
      altHexes: ['#793124', '#a14635', '#6e2c20'],
      mortarHex: 'rgba(42,18,12,0.58)',
      rows: 10,
      cols: 6,
      roughMin: 0.78,
      roughMax: 0.94,
      weatherStreaks: true,
    }),
  );
  // 17. Bamboo & Cane Weave (Nagaland, Manipur, Meghalaya, Mizoram)
  const bambooSet = trackSet(
    buildAshlarSet(res, 9701, 3, 2, maxAniso, {
      baseHex: '#b4884c',
      altHexes: ['#a17740', '#c4985a', '#8f6835'],
      mortarHex: 'rgba(62,40,18,0.48)',
      rows: 14,
      cols: 10,
      roughMin: 0.72,
      roughMax: 0.88,
    }),
  );
  // 18. Coral Limestone (Lakshadweep & Andaman islands)
  const coralSet = trackSet(
    buildAshlarSet(res, 9801, 2, 2, maxAniso, {
      baseHex: '#e6e0d0',
      altHexes: ['#f0ebde', '#d8d0be', '#ece6d8'],
      mortarHex: 'rgba(130,122,106,0.34)',
      rows: 8,
      cols: 5,
      roughMin: 0.62,
      roughMax: 0.82,
      weatherStreaks: true,
    }),
  );

  const mkStd = (s: IndianPbrSet, bumpScale: number, metalness = 0.05): THREE.MeshStandardMaterial =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: s.albedo,
        bumpMap: s.bump,
        bumpScale,
        roughnessMap: s.roughness,
        roughness: 1.0,
        metalness,
      }),
    );

  const redSandstoneMat = mkStd(redSet, 0.085, 0.04);
  const khondaliteMat = mkStd(khondSet, 0.11, 0.05);
  upgradeMapFromPhoto(redSandstoneMat, redSandstonePhotoUrl, 2, 2);
  upgradeMapFromPhoto(khondaliteMat, khondalitePhotoUrl, 2, 2);

  cachedLib = {
    marble: mkStd(marbleSet, 0.035, 0.08),
    marbleChevron: mkStd(marbleChevronSet, 0.03, 0.08),
    redSandstone: redSandstoneMat,
    buffSandstone: mkStd(buffSet, 0.07, 0.04),
    pinkJaipur: mkStd(pinkSet, 0.09, 0.04),
    jaipurWhiteTrim: trackMat(new THREE.MeshStandardMaterial({ color: 0xfbf0e9, roughness: 0.52, metalness: 0.04 })),
    kharodiBasalt: mkStd(basaltSet, 0.08, 0.07),
    deccanStucco: mkStd(stuccoSet, 0.06, 0.05),
    goldLeaf: mkStd(goldSet, 0.045, 0.94),
    patinatedBronze: trackMat(new THREE.MeshStandardMaterial({ color: 0x6f553b, roughness: 0.36, metalness: 0.78 })),
    rivetedSteel: mkStd(steelSet, 0.06, 0.84),
    darkSteel: trackMat(new THREE.MeshStandardMaterial({ color: 0x2c363e, roughness: 0.44, metalness: 0.82 })),
    khondalite: khondaliteMat,
    terracottaBrick: mkStd(brickSet, 0.085, 0.04),
    gopuramPainted: mkStd(gopuramSet, 0.1, 0.06),
    himalayanGranite: mkStd(himalayanSet, 0.11, 0.05),
    bangalorePorphyry: mkStd(bangaloreSet, 0.065, 0.08),
    mangaloreTile: mkStd(mangaloreSet, 0.095, 0.04),
    slateRoof: mkStd(slateSet, 0.08, 0.08),
    lateriteStone: mkStd(lateriteSet, 0.105, 0.04),
    goaLime: trackMat(new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.68, metalness: 0.03 })),
    bambooThatch: mkStd(bambooSet, 0.09, 0.03),
    coralSand: mkStd(coralSet, 0.06, 0.04),
    glassModern: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1e4e68,
        roughness: 0.12,
        metalness: 0.38,
        reflectivity: 0.95,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    ),
    ivoryGranite: trackMat(new THREE.MeshStandardMaterial({ color: 0xede3cf, roughness: 0.48, metalness: 0.06 })),
    crimsonBand: trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65, metalness: 0.05 })),
    whitewashWall: trackMat(new THREE.MeshStandardMaterial({ color: 0xf3f0e8, roughness: 0.78, metalness: 0.02 })),
    mustardColonial: trackMat(new THREE.MeshStandardMaterial({ color: 0xdca83b, roughness: 0.68, metalness: 0.03 })),
    teakWood: trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2e1d, roughness: 0.78, metalness: 0.04 })),
    coirRoof: trackMat(new THREE.MeshStandardMaterial({ color: 0x9b7945, roughness: 0.92, metalness: 0.02 })),
    limestone: trackMat(new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.74, metalness: 0.04 })),
    darkTrim: trackMat(new THREE.MeshStandardMaterial({ color: 0x5d3d26, roughness: 0.68, metalness: 0.1 })),
    archVoid: trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.94, metalness: 0.0 })),
    reflectingWater: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0e7490,
        roughness: 0.08,
        metalness: 0.18,
        reflectivity: 0.92,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    ),
    floodlightGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff3c4,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.25,
        roughness: 0.25,
      }),
    ),
    lanternGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.2,
        roughness: 0.28,
      }),
    ),
    flameMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffa62b,
        emissive: 0xff6200,
        emissiveIntensity: 2.2,
        roughness: 0.18,
      }),
    ),
    dispose: () => {
      disposed = true;
      for (const s of sets) {
        s.albedo.dispose();
        s.bump.dispose();
        s.roughness.dispose();
      }
      for (const t of photoTextures) t.dispose();
      for (const m of mats) m.dispose();
      cachedLib = null;
    },
  };

  return cachedLib;
}
