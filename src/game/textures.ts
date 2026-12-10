import * as THREE from 'three';

export interface ProceduralTextureSet {
  asphalt: THREE.CanvasTexture;
  asphaltIntersection: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  crosswalk: THREE.CanvasTexture;
  artDecoFacade: THREE.CanvasTexture;
  artDecoEmissive: THREE.CanvasTexture;
  facadeNormal: THREE.CanvasTexture;
  glassTower: THREE.CanvasTexture;
  glassTowerEmissive: THREE.CanvasTexture;
  sidewalkTile: THREE.CanvasTexture;
  sidewalkNormal: THREE.CanvasTexture;
  parkGrass: THREE.CanvasTexture;
  beachSand: THREE.CanvasTexture;
  oceanWater: THREE.CanvasTexture;
  oceanNormal: THREE.CanvasTexture;
  concreteWall: THREE.CanvasTexture;
  woodDeck: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  createShopSignTexture: (title: string, subtitle: string, bgHex: string, accentHex: string) => THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(sizeW: number, sizeH = sizeW): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = sizeW;
  canvas.height = sizeH;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a tileable tangent-space normal map canvas from a scalar height callback.
 */
function buildNormalMapCanvas(
  size: number,
  strength: number,
  heightFn: (x: number, y: number) => number,
): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(size);
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      heights[y * size + x] = heightFn(x, y);
    }
  }
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1.0 / Math.hypot(nx, ny, nz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.max(4, Math.min(maxAnisotropy || 8, 16));
  const dynamicTextures: THREE.CanvasTexture[] = [];

  // Deterministic micro-hash for crisp 1024px stone/asphalt grain
  const hash2 = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  // 1. Ultra-Crisp 1024px Boulevard Asphalt + Tire Polishing + Normal/Roughness Maps
  const [roadCanvas, rCtx] = makeCanvas(1024);
  rCtx.fillStyle = '#1b1f27';
  rCtx.fillRect(0, 0, 1024, 1024);

  // Subtle dark rubber tire-wear grooves in both lanes
  const drawTireTrack = (cx: number) => {
    const g = rCtx.createLinearGradient(cx - 48, 0, cx + 48, 0);
    g.addColorStop(0, 'rgba(8, 10, 14, 0)');
    g.addColorStop(0.5, 'rgba(8, 10, 14, 0.34)');
    g.addColorStop(1, 'rgba(8, 10, 14, 0)');
    rCtx.fillStyle = g;
    rCtx.fillRect(cx - 48, 0, 96, 1024);
  };
  drawTireTrack(190);
  drawTireTrack(320);
  drawTireTrack(704);
  drawTireTrack(834);

  // High-frequency crushed granite asphalt aggregate grain
  for (let i = 0; i < 38000; i++) {
    const x = (i * 131 + (i % 13) * 19) % 1024;
    const y = (i * 271 + (i % 17) * 23) % 1024;
    const v = 20 + (i % 28);
    rCtx.fillStyle = i % 11 === 0 ? `rgb(${v + 18},${v + 20},${v + 24})` : `rgb(${v},${v + 2},${v + 5})`;
    rCtx.fillRect(x, y, 2, 2);
  }

  // Subtle hairline tar seams for realism
  rCtx.strokeStyle = 'rgba(8, 10, 13, 0.55)';
  rCtx.lineWidth = 2;
  for (let s = 0; s < 5; s++) {
    const sy = 110 + s * 195;
    rCtx.beginPath();
    rCtx.moveTo(64 + s * 40, sy);
    rCtx.lineTo(220 + s * 55, sy + 24);
    rCtx.lineTo(360 + s * 40, sy + 12);
    rCtx.stroke();
  }

  // Concrete road edge gutters & crisp white shoulder stripes
  rCtx.fillStyle = '#7c8491';
  rCtx.fillRect(0, 0, 26, 1024);
  rCtx.fillRect(998, 0, 26, 1024);
  rCtx.fillStyle = '#475569';
  rCtx.fillRect(26, 0, 8, 1024);
  rCtx.fillRect(990, 0, 8, 1024);
  rCtx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  rCtx.fillRect(46, 0, 10, 1024);
  rCtx.fillRect(968, 0, 10, 1024);

  // Double-amber raised center divider with dark shadow gap
  rCtx.fillStyle = '#111827';
  rCtx.fillRect(492, 0, 40, 1024);
  rCtx.fillStyle = '#f59e0b';
  rCtx.fillRect(496, 0, 11, 1024);
  rCtx.fillRect(517, 0, 11, 1024);

  // Crisp white dashed lane dividers
  rCtx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  for (let y = 24; y < 1024; y += 128) {
    rCtx.fillRect(256, y, 8, 68);
    rCtx.fillRect(760, y, 8, 68);
  }
  const asphalt = finalizeColorTexture(roadCanvas, anisotropy, 1, 1);

  // 1A-bis. Clean Asphalt Intersection Patch (no yellow crossing lines!)
  const [interCanvas, iCtx] = makeCanvas(512);
  iCtx.fillStyle = '#1b1f27';
  iCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = (i * 89 + (i % 7) * 13) % 512;
    const y = (i * 197 + (i % 11) * 17) % 512;
    const v = 20 + (i % 26);
    iCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    iCtx.fillRect(x, y, 2, 2);
  }
  // Crisp white stop bars near intersection approaches
  iCtx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  iCtx.fillRect(24, 6, 210, 10);
  iCtx.fillRect(278, 496, 210, 10);
  iCtx.fillRect(6, 278, 10, 210);
  iCtx.fillRect(496, 24, 10, 210);
  const asphaltIntersection = finalizeColorTexture(interCanvas, anisotropy, 1, 1);
  asphaltIntersection.wrapS = THREE.ClampToEdgeWrapping;
  asphaltIntersection.wrapT = THREE.ClampToEdgeWrapping;

  // Asphalt Normal & Roughness Maps (512px)
  const asphaltNormalCanvas = buildNormalMapCanvas(512, 2.2, (x, y) => {
    const grain = hash2(Math.floor(x / 2), Math.floor(y / 2)) * 0.65 + hash2(x, y) * 0.35;
    const curb = x < 14 || x > 498 ? 0.35 : 0;
    return grain + curb;
  });
  const asphaltNormal = finalizeDataTexture(asphaltNormalCanvas, anisotropy, 1, 1);

  const [asphRoughCanvas, arCtx] = makeCanvas(512);
  arCtx.fillStyle = '#d4d4d4'; // ~0.83 rough aggregate
  arCtx.fillRect(0, 0, 512, 512);
  // Polished tire tracks (lower roughness = smoother reflections)
  arCtx.fillStyle = '#929292';
  arCtx.fillRect(78, 0, 34, 512);
  arCtx.fillRect(148, 0, 34, 512);
  arCtx.fillRect(330, 0, 34, 512);
  arCtx.fillRect(400, 0, 34, 512);
  // Glossy painted lane lines
  arCtx.fillStyle = '#707070';
  arCtx.fillRect(246, 0, 20, 512);
  for (let i = 0; i < 6500; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const v = 165 + (i % 75);
    arCtx.fillStyle = `rgb(${v},${v},${v})`;
    arCtx.fillRect(x, y, 2, 2);
  }
  const asphaltRoughness = finalizeDataTexture(asphRoughCanvas, anisotropy, 1, 1);

  // 1B. Crisp Pedestrian Zebra Crosswalk Strip (1024x256)
  const [cwCanvas, cwCtx] = makeCanvas(1024, 256);
  cwCtx.clearRect(0, 0, 1024, 256);
  cwCtx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  for (let x = 44; x < 980; x += 92) {
    cwCtx.fillRect(x, 26, 52, 204);
  }
  const crosswalk = finalizeColorTexture(cwCanvas, anisotropy, 1, 1);
  crosswalk.wrapS = THREE.ClampToEdgeWrapping;
  crosswalk.wrapT = THREE.ClampToEdgeWrapping;

  // 2. Urban Pastel & Indian Commercial Facade (1024px) + Warm Interior Windows + Normal Map
  const [decoCanvas, dCtx] = makeCanvas(1024);
  const [decoEmCanvas, deCtx] = makeCanvas(1024);
  dCtx.fillStyle = '#f2dfd3';
  dCtx.fillRect(0, 0, 1024, 1024);
  deCtx.fillStyle = '#030408';
  deCtx.fillRect(0, 0, 1024, 1024);

  // Plaster texture grain
  for (let i = 0; i < 14000; i++) {
    const x = (i * 173) % 1024;
    const y = (i * 257) % 1024;
    dCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(120,90,75,0.08)';
    dCtx.fillRect(x, y, 3, 2);
  }

  // Architectural trim bands
  dCtx.fillStyle = '#5eead4';
  dCtx.fillRect(0, 48, 1024, 24);
  dCtx.fillStyle = '#fb7185';
  dCtx.fillRect(0, 84, 1024, 16);
  deCtx.fillStyle = '#22d3ee';
  deCtx.fillRect(0, 52, 1024, 16);
  deCtx.fillStyle = '#f43f5e';
  deCtx.fillRect(0, 86, 1024, 12);

  for (let row = 1; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const px = col * 128 + 20;
      const py = row * 128 + 20;
      const lit = ((row * 5 + col * 9) % 4) !== 0;
      dCtx.fillStyle = lit ? '#2b4865' : '#162436';
      dCtx.fillRect(px, py, 88, 88);
      // Window mullions & blinds detail
      dCtx.strokeStyle = '#ffffff';
      dCtx.lineWidth = 4;
      dCtx.strokeRect(px, py, 88, 88);
      dCtx.fillStyle = 'rgba(255,255,255,0.22)';
      dCtx.fillRect(px + 42, py, 4, 88);
      dCtx.fillRect(px, py + 42, 88, 4);
      // Window sill shadow
      dCtx.fillStyle = 'rgba(0,0,0,0.22)';
      dCtx.fillRect(px - 4, py + 88, 96, 10);
      if (lit) {
        deCtx.fillStyle = (row + col) % 2 === 0 ? '#fde68a' : '#67e8f9';
        deCtx.fillRect(px + 8, py + 8, 72, 72);
      }
    }
  }
  const artDecoFacade = finalizeColorTexture(decoCanvas, anisotropy, 2, 2);
  const artDecoEmissive = finalizeColorTexture(decoEmCanvas, anisotropy, 2, 2);

  const facadeNormalCanvas = buildNormalMapCanvas(512, 2.4, (x, y) => {
    const gx = x % 64;
    const gy = y % 64;
    const inWin = y >= 64 && gx >= 10 && gx <= 54 && gy >= 10 && gy <= 54;
    return (inWin ? 0.2 : 0.8) + hash2(x, y) * 0.08;
  });
  const facadeNormal = finalizeDataTexture(facadeNormalCanvas, anisotropy, 2, 2);

  // 3. Pegassi Tower & Downtown Glass Skyscraper (1024px)
  const [glassCanvas, gCtx] = makeCanvas(1024);
  const [glassEmCanvas, geCtx] = makeCanvas(1024);
  gCtx.fillStyle = '#0f172a';
  gCtx.fillRect(0, 0, 1024, 1024);
  geCtx.fillStyle = '#03050a';
  geCtx.fillRect(0, 0, 1024, 1024);

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 8; x++) {
      const px = x * 128;
      const py = y * 64;
      const lit = ((x * 7 + y * 11) % 3) !== 0;
      const wg = gCtx.createLinearGradient(px, py, px + 128, py + 64);
      wg.addColorStop(0, lit ? '#33608f' : '#182b44');
      wg.addColorStop(1, lit ? '#1e3a5f' : '#0f1c2e');
      gCtx.fillStyle = wg;
      gCtx.fillRect(px + 6, py + 6, 116, 52);
      gCtx.fillStyle = 'rgba(186, 230, 253, 0.16)';
      gCtx.fillRect(px + 10, py + 10, 44, 14);
      if (lit) {
        geCtx.fillStyle = (x + y) % 5 === 0 ? '#fb7185' : '#fef08a';
        geCtx.fillRect(px + 10, py + 10, 108, 44);
      }
    }
  }
  const glassTower = finalizeColorTexture(glassCanvas, anisotropy, 2, 4);
  const glassTowerEmissive = finalizeColorTexture(glassEmCanvas, anisotropy, 2, 4);

  // 4. Terrazzo & Concrete Paving Sidewalk (1024px + Normal Map)
  const [tileCanvas, tCtx] = makeCanvas(1024);
  tCtx.fillStyle = '#bfb9ae';
  tCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      tCtx.fillStyle = (x + y) % 2 === 0 ? '#d8d2c7' : '#ccc6bb';
      tCtx.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
      tCtx.strokeStyle = 'rgba(255,255,255,0.28)';
      tCtx.lineWidth = 2;
      tCtx.strokeRect(x * 128 + 5, y * 128 + 5, 118, 118);
    }
  }
  for (let i = 0; i < 12000; i++) {
    const sx = (i * 113) % 1024;
    const sy = (i * 179) % 1024;
    tCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(60,60,70,0.14)';
    tCtx.fillRect(sx, sy, 2, 2);
  }
  const sidewalkTile = finalizeColorTexture(tileCanvas, anisotropy, 14, 14);

  const sidewalkNormalCanvas = buildNormalMapCanvas(512, 1.8, (x, y) => {
    const gx = x % 64;
    const gy = y % 64;
    const joint = gx < 3 || gy < 3 ? 0.1 : 0.75;
    return joint + hash2(x, y) * 0.12;
  });
  const sidewalkNormal = finalizeDataTexture(sidewalkNormalCanvas, anisotropy, 14, 14);

  // 4B. Lush Mowed Park Lawn Texture (1024px)
  const [grassCanvas, grCtx] = makeCanvas(1024);
  grCtx.fillStyle = '#2d6a4f';
  grCtx.fillRect(0, 0, 1024, 1024);
  for (let stripe = 0; stripe < 8; stripe++) {
    grCtx.fillStyle = stripe % 2 === 0 ? '#327557' : '#286147';
    grCtx.fillRect(stripe * 128, 0, 128, 1024);
  }
  for (let i = 0; i < 22000; i++) {
    const gx = (i * 73) % 1024;
    const gy = (i * 179) % 1024;
    grCtx.fillStyle = i % 3 === 0 ? 'rgba(134, 239, 172, 0.14)' : 'rgba(20, 48, 34, 0.2)';
    grCtx.fillRect(gx, gy, 2, 4);
  }
  const parkGrass = finalizeColorTexture(grassCanvas, anisotropy, 4, 4);

  // 5. Golden Coastal Sand with Wind Ripples (1024px)
  const [sandCanvas, sCtx] = makeCanvas(1024);
  sCtx.fillStyle = '#e7cd9e';
  sCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 24) {
    sCtx.fillStyle = 'rgba(205, 168, 114, 0.14)';
    sCtx.fillRect(0, y, 1024, 7);
  }
  for (let i = 0; i < 16000; i++) {
    const x = (i * 113) % 1024;
    const y = (i * 227) % 1024;
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,250,235,0.28)' : 'rgba(165,130,82,0.18)';
    sCtx.fillRect(x, y, 3, 2);
  }
  const beachSand = finalizeColorTexture(sandCanvas, anisotropy, 16, 16);

  // 5B. Atlantic Turquoise Water Surface Texture (1024px) + Crisp Ocean Ripple Normal Map
  const [oceanCanvas, oCtx] = makeCanvas(1024);
  const oGrad = oCtx.createLinearGradient(0, 0, 1024, 0);
  oGrad.addColorStop(0, '#0ea5e9');
  oGrad.addColorStop(0.25, '#0891b2');
  oGrad.addColorStop(1, '#0369a1');
  oCtx.fillStyle = oGrad;
  oCtx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1600; i++) {
    const wx = (i * 137) % 1024;
    const wy = (i * 211) % 1024;
    oCtx.fillStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.16)' : 'rgba(12, 74, 110, 0.18)';
    oCtx.fillRect(wx, wy, 26 + (i % 38), 4);
  }
  const oceanWater = finalizeColorTexture(oceanCanvas, anisotropy, 6, 10);

  const oceanNormalCanvas = buildNormalMapCanvas(512, 1.9, (x, y) => {
    const u = (x / 512) * Math.PI * 2;
    const v = (y / 512) * Math.PI * 2;
    return (
      Math.sin(u * 4 + v * 2) * 0.35 +
      Math.cos(u * 3 - v * 5) * 0.3 +
      Math.sin(u * 9 + v * 7) * 0.18
    );
  });
  const oceanNormal = finalizeDataTexture(oceanNormalCanvas, anisotropy, 10, 16);

  // 6. Concrete Wall (1024px)
  const [concCanvas, cCtx] = makeCanvas(1024);
  cCtx.fillStyle = '#8b9098';
  cCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) {
    cCtx.strokeStyle = 'rgba(40,44,52,0.28)';
    cCtx.lineWidth = 4;
    cCtx.strokeRect(0, y * 128, 1024, 128);
  }
  for (let i = 0; i < 8000; i++) {
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(20,24,30,0.08)';
    cCtx.fillRect((i * 149) % 1024, (i * 263) % 1024, 3, 2);
  }
  const concreteWall = finalizeColorTexture(concCanvas, anisotropy, 3, 2);

  // 7. Marina Timber Deck (1024px)
  const [woodCanvas, wCtx] = makeCanvas(1024);
  wCtx.fillStyle = '#7c5338';
  wCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) {
    wCtx.fillStyle = y % 128 === 0 ? '#8c5e3f' : '#6f482f';
    wCtx.fillRect(0, y + 3, 1024, 58);
    wCtx.fillStyle = 'rgba(30, 18, 10, 0.25)';
    wCtx.fillRect(0, y + 60, 1024, 4);
  }
  const woodDeck = finalizeColorTexture(woodCanvas, anisotropy, 4, 4);

  // 8. Contact Shadow
  const [shadCanvas, shCtx] = makeCanvas(128);
  const grad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(6, 10, 18, 0.72)');
  grad.addColorStop(0.55, 'rgba(6, 10, 18, 0.34)');
  grad.addColorStop(1, 'rgba(6, 10, 18, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  // 9. Procedural Store & Gym Signboard Generator
  const createShopSignTexture = (
    title: string,
    subtitle: string,
    bgHex: string,
    accentHex: string,
  ): THREE.CanvasTexture => {
    const [canvas, ctx] = makeCanvas(512, 160);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 144);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 42px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 62);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 22px Plus Jakarta Sans, sans-serif';
    ctx.fillText(subtitle, 256, 114);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
    dynamicTextures.push(tex);
    return tex;
  };

  return {
    asphalt,
    asphaltIntersection,
    asphaltNormal,
    asphaltRoughness,
    crosswalk,
    artDecoFacade,
    artDecoEmissive,
    facadeNormal,
    glassTower,
    glassTowerEmissive,
    sidewalkTile,
    sidewalkNormal,
    parkGrass,
    beachSand,
    oceanWater,
    oceanNormal,
    concreteWall,
    woodDeck,
    contactShadow,
    createShopSignTexture,
    dispose: () => {
      asphalt.dispose();
      asphaltIntersection.dispose();
      asphaltNormal.dispose();
      asphaltRoughness.dispose();
      crosswalk.dispose();
      artDecoFacade.dispose();
      artDecoEmissive.dispose();
      facadeNormal.dispose();
      glassTower.dispose();
      glassTowerEmissive.dispose();
      sidewalkTile.dispose();
      sidewalkNormal.dispose();
      parkGrass.dispose();
      beachSand.dispose();
      oceanWater.dispose();
      oceanNormal.dispose();
      concreteWall.dispose();
      woodDeck.dispose();
      contactShadow.dispose();
      dynamicTextures.forEach((t) => t.dispose());
    },
  };
}
