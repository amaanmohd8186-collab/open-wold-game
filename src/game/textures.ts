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
  glassTowerNormal: THREE.CanvasTexture;
  glassTowerRoughness: THREE.CanvasTexture;
  sidewalkTile: THREE.CanvasTexture;
  sidewalkNormal: THREE.CanvasTexture;
  parkGrass: THREE.CanvasTexture;
  grassNormal: THREE.CanvasTexture;
  barkNormal: THREE.CanvasTexture;
  corrugatedNormal: THREE.CanvasTexture;
  woodDeckNormal: THREE.CanvasTexture;
  basketball: THREE.CanvasTexture;
  basketballBump: THREE.CanvasTexture;
  beachSand: THREE.CanvasTexture;
  oceanWater: THREE.CanvasTexture;
  oceanNormal: THREE.CanvasTexture;
  concreteWall: THREE.CanvasTexture;
  concreteWallNormal: THREE.CanvasTexture;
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

  // 1. Crisp 512px Boulevard Asphalt + Tire Polishing + Normal/Roughness Maps
  const [roadCanvas, rCtx] = makeCanvas(512);
  rCtx.scale(0.5, 0.5);
  rCtx.fillStyle = '#222731';
  rCtx.fillRect(0, 0, 1024, 1024);

  // Subtle dark rubber tire-wear grooves in both lanes
  const drawTireTrack = (cx: number) => {
    const g = rCtx.createLinearGradient(cx - 52, 0, cx + 52, 0);
    g.addColorStop(0, 'rgba(10, 12, 16, 0)');
    g.addColorStop(0.5, 'rgba(10, 12, 16, 0.44)');
    g.addColorStop(1, 'rgba(10, 12, 16, 0)');
    rCtx.fillStyle = g;
    rCtx.fillRect(cx - 52, 0, 104, 1024);
  };
  drawTireTrack(190);
  drawTireTrack(320);
  drawTireTrack(704);
  drawTireTrack(834);

  // High-frequency crushed granite asphalt aggregate grain
  for (let i = 0; i < 16000; i++) {
    const x = (i * 131 + (i % 13) * 19) % 1024;
    const y = (i * 271 + (i % 17) * 23) % 1024;
    const v = 26 + (i % 34);
    rCtx.fillStyle = i % 9 === 0 ? `rgb(${v + 24},${v + 26},${v + 30})` : `rgb(${v},${v + 2},${v + 6})`;
    rCtx.fillRect(x, y, 2, 2);
  }

  // Subtle hairline tar seams for realism
  rCtx.strokeStyle = 'rgba(8, 10, 13, 0.6)';
  rCtx.lineWidth = 2;
  for (let s = 0; s < 5; s++) {
    const sy = 110 + s * 195;
    rCtx.beginPath();
    rCtx.moveTo(64 + s * 40, sy);
    rCtx.lineTo(220 + s * 55, sy + 24);
    rCtx.lineTo(360 + s * 40, sy + 12);
    rCtx.stroke();
  }

  // Concrete road edge gutters & curb ambient occlusion band + crisp white shoulder stripes
  rCtx.fillStyle = '#858d99';
  rCtx.fillRect(0, 0, 26, 1024);
  rCtx.fillRect(998, 0, 26, 1024);
  rCtx.fillStyle = '#334155';
  rCtx.fillRect(26, 0, 10, 1024);
  rCtx.fillRect(988, 0, 10, 1024);
  const aoL = rCtx.createLinearGradient(26, 0, 72, 0);
  aoL.addColorStop(0, 'rgba(6, 8, 12, 0.45)');
  aoL.addColorStop(1, 'rgba(6, 8, 12, 0)');
  rCtx.fillStyle = aoL;
  rCtx.fillRect(26, 0, 46, 1024);
  const aoR = rCtx.createLinearGradient(998, 0, 952, 0);
  aoR.addColorStop(0, 'rgba(6, 8, 12, 0.45)');
  aoR.addColorStop(1, 'rgba(6, 8, 12, 0)');
  rCtx.fillStyle = aoR;
  rCtx.fillRect(952, 0, 46, 1024);
  rCtx.fillStyle = 'rgba(248, 250, 252, 0.9)';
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
  const [interCanvas, iCtx] = makeCanvas(256);
  iCtx.scale(0.5, 0.5);
  iCtx.fillStyle = '#1b1f27';
  iCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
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

  // Asphalt Normal & Roughness Maps (256px)
  const asphaltNormalCanvas = buildNormalMapCanvas(256, 2.2, (x, y) => {
    const sx = x * 2;
    const sy = y * 2;
    const grain = hash2(Math.floor(sx / 2), Math.floor(sy / 2)) * 0.65 + hash2(sx, sy) * 0.35;
    const curb = sx < 14 || sx > 498 ? 0.35 : 0;
    return grain + curb;
  });
  const asphaltNormal = finalizeDataTexture(asphaltNormalCanvas, anisotropy, 1, 1);

  const [asphRoughCanvas, arCtx] = makeCanvas(256);
  arCtx.scale(0.5, 0.5);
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
  for (let i = 0; i < 3200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const v = 165 + (i % 75);
    arCtx.fillStyle = `rgb(${v},${v},${v})`;
    arCtx.fillRect(x, y, 2, 2);
  }
  const asphaltRoughness = finalizeDataTexture(asphRoughCanvas, anisotropy, 1, 1);

  // 1B. Crisp Pedestrian Zebra Crosswalk Strip (512x128)
  const [cwCanvas, cwCtx] = makeCanvas(512, 128);
  cwCtx.scale(0.5, 0.5);
  cwCtx.clearRect(0, 0, 1024, 256);
  cwCtx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  for (let x = 44; x < 980; x += 92) {
    cwCtx.fillRect(x, 26, 52, 204);
  }
  const crosswalk = finalizeColorTexture(cwCanvas, anisotropy, 1, 1);
  crosswalk.wrapS = THREE.ClampToEdgeWrapping;
  crosswalk.wrapT = THREE.ClampToEdgeWrapping;

  // 2. Crisp 1024px Urban Pastel & Indian Commercial Facade + Architectural Cornices & Normal Map
  const [decoCanvas, dCtx] = makeCanvas(1024);
  const [decoEmCanvas, deCtx] = makeCanvas(1024);
  dCtx.scale(0.5, 0.5);
  deCtx.scale(0.5, 0.5);
  dCtx.fillStyle = '#efe0d4';
  dCtx.fillRect(0, 0, 2048, 2048);
  deCtx.fillStyle = '#030408';
  deCtx.fillRect(0, 0, 2048, 2048);

  // Subtle horizontal stucco & masonry block courses
  for (let row = 0; row < 12; row++) {
    const ry = row * 170;
    const tone = row % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(130,102,86,0.06)';
    dCtx.fillStyle = tone;
    dCtx.fillRect(0, ry, 2048, 170);
    // Floor slab concrete stringcourse ledge + shadow underneath
    dCtx.fillStyle = '#d6c6b8';
    dCtx.fillRect(0, ry, 2048, 14);
    dCtx.fillStyle = 'rgba(20,16,14,0.22)';
    dCtx.fillRect(0, ry + 14, 2048, 8);
  }

  // Fine weathered plaster & travertine grain
  for (let i = 0; i < 36000; i++) {
    const x = (i * 173 + (i % 7) * 29) % 2048;
    const y = (i * 257 + (i % 11) * 31) % 2048;
    dCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(110,84,70,0.09)';
    dCtx.fillRect(x, y, 3, 2);
  }

  // Art Deco frieze & turquoise/coral glazed tile trim band at upper floor
  dCtx.fillStyle = '#2dd4bf';
  dCtx.fillRect(0, 68, 2048, 44);
  dCtx.fillStyle = '#f43f5e';
  dCtx.fillRect(0, 122, 2048, 26);
  deCtx.fillStyle = '#14b8a6';
  deCtx.fillRect(0, 74, 2048, 32);
  deCtx.fillStyle = '#fb7185';
  deCtx.fillRect(0, 126, 2048, 18);

  // Granite ground-level plinth band at bottom of texture
  dCtx.fillStyle = '#475569';
  dCtx.fillRect(0, 1930, 2048, 118);
  dCtx.fillStyle = '#334155';
  for (let gx = 0; gx < 2048; gx += 128) {
    dCtx.fillRect(gx, 1930, 4, 118);
  }

  for (let row = 1; row < 11; row++) {
    for (let col = 0; col < 12; col++) {
      const px = col * 170 + 26;
      const py = row * 170 + 28;
      const lit = ((row * 5 + col * 9) % 4) !== 0;
      const warmTint = (row + col) % 2 === 0;

      // Outer stone reveal / recessed shadow box
      dCtx.fillStyle = '#cab7a6';
      dCtx.fillRect(px - 8, py - 8, 134, 134);
      dCtx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      dCtx.fillRect(px - 4, py - 4, 126, 126);

      // Glass interior gradient + venetian blinds / curtains
      const wg = dCtx.createLinearGradient(px, py, px, py + 118);
      if (lit) {
        wg.addColorStop(0, warmTint ? '#3c5a78' : '#2c536e');
        wg.addColorStop(0.55, '#1e354d');
        wg.addColorStop(1, '#102033');
      } else {
        wg.addColorStop(0, '#182638');
        wg.addColorStop(1, '#0c1522');
      }
      dCtx.fillStyle = wg;
      dCtx.fillRect(px, py, 118, 118);

      // Venetian blinds slats inside upper 40% of windows
      dCtx.fillStyle = lit ? 'rgba(254, 243, 199, 0.22)' : 'rgba(148, 163, 184, 0.14)';
      for (let b = 8; b < 46; b += 9) {
        dCtx.fillRect(px + 6, py + b, 106, 4);
      }

      // Diagonal sky reflection highlight on glass
      dCtx.fillStyle = 'rgba(186, 230, 253, 0.18)';
      dCtx.beginPath();
      dCtx.moveTo(px + 8, py + 8);
      dCtx.lineTo(px + 68, py + 8);
      dCtx.lineTo(px + 22, py + 95);
      dCtx.lineTo(px + 8, py + 95);
      dCtx.closePath();
      dCtx.fill();

      // Crisp dark-bronze & cream window frame + cross mullions
      dCtx.strokeStyle = '#f8fafc';
      dCtx.lineWidth = 6;
      dCtx.strokeRect(px, py, 118, 118);
      dCtx.fillStyle = '#e2e8f0';
      dCtx.fillRect(px + 56, py, 6, 118);
      dCtx.fillRect(px, py + 56, 118, 6);

      // Protruding stone window sill + drop shadow
      dCtx.fillStyle = '#e7dcd2';
      dCtx.fillRect(px - 10, py + 118, 138, 12);
      dCtx.fillStyle = 'rgba(0,0,0,0.28)';
      dCtx.fillRect(px - 10, py + 130, 138, 10);

      // Occasional outdoor AC compressor grille beneath window
      if ((row * 7 + col * 3) % 7 === 0) {
        dCtx.fillStyle = '#cbd5e1';
        dCtx.fillRect(px + 18, py + 130, 62, 30);
        dCtx.fillStyle = '#334155';
        dCtx.beginPath();
        dCtx.arc(px + 38, py + 145, 10, 0, Math.PI * 2);
        dCtx.fill();
        dCtx.fillStyle = '#475569';
        dCtx.fillRect(px + 54, py + 135, 20, 20);
      }

      if (lit) {
        deCtx.fillStyle = warmTint ? '#fde68a' : '#67e8f9';
        deCtx.fillRect(px + 10, py + 44, 42, 62);
        deCtx.fillRect(px + 66, py + 44, 42, 62);
        deCtx.fillStyle = warmTint ? 'rgba(253, 224, 71, 0.45)' : 'rgba(103, 232, 249, 0.4)';
        deCtx.fillRect(px + 10, py + 10, 98, 34);
      }
    }
  }
  const artDecoFacade = finalizeColorTexture(decoCanvas, anisotropy, 2, 2);
  const artDecoEmissive = finalizeColorTexture(decoEmCanvas, anisotropy, 2, 2);

  // True 1024px Architectural Facade Normal Map (deep recessed windows + sills + cornice bands)
  const facadeNormalCanvas = buildNormalMapCanvas(1024, 3.1, (x, y) => {
    const sx = x * 2;
    const sy = y * 2;
    const row = Math.floor(sy / 170);
    const gx = sx % 170;
    const gy = sy % 170;
    // Concrete floor cornice band protruding out
    if (gy < 15) return 0.98;
    if (row >= 1 && row < 11) {
      // Protruding sill below window
      if (gx >= 16 && gx <= 154 && gy >= 146 && gy <= 160) return 1.05;
      // Window frame & mullions
      const inOuter = gx >= 26 && gx <= 144 && gy >= 28 && gy <= 146;
      if (inOuter) {
        const onMullion = Math.abs(gx - 85) < 4 || Math.abs(gy - 87) < 4 || gx < 32 || gx > 138 || gy < 34 || gy > 140;
        return onMullion ? 0.62 : 0.14;
      }
    }
    return 0.78 + hash2(sx >> 1, sy >> 1) * 0.06;
  });
  const facadeNormal = finalizeDataTexture(facadeNormalCanvas, anisotropy, 2, 2);

  // 3. Crisp 1024px Curtain-Wall Glass Skyscraper + Normal + Roughness Maps
  const [glassCanvas, gCtx] = makeCanvas(1024);
  const [glassEmCanvas, geCtx] = makeCanvas(1024);
  const [glassRoughCanvas, grgCtx] = makeCanvas(512);
  gCtx.scale(0.5, 0.5);
  geCtx.scale(0.5, 0.5);
  grgCtx.scale(0.5, 0.5);

  // Metallic dark titanium structural spandrel frame background
  gCtx.fillStyle = '#141e2e';
  gCtx.fillRect(0, 0, 2048, 2048);
  geCtx.fillStyle = '#03050a';
  geCtx.fillRect(0, 0, 2048, 2048);
  grgCtx.fillStyle = '#787878'; // 0.47 roughness on anodized metal frames
  grgCtx.fillRect(0, 0, 1024, 1024);

  for (let y = 0; y < 24; y++) {
    const py = y * 85;
    // Brushed aluminum horizontal floor spandrel beam between stories
    const spandrelGrad = gCtx.createLinearGradient(0, py, 0, py + 16);
    spandrelGrad.addColorStop(0, '#334155');
    spandrelGrad.addColorStop(0.5, '#1e293b');
    spandrelGrad.addColorStop(1, '#0f172a');
    gCtx.fillStyle = spandrelGrad;
    gCtx.fillRect(0, py, 2048, 16);

    for (let x = 0; x < 12; x++) {
      const px = x * 170;
      const lit = ((x * 7 + y * 11) % 3) !== 0;
      const paneX = px + 8;
      const paneY = py + 16;
      const paneW = 154;
      const paneH = 64;

      // Sky & ocean reflection tint varied slightly per glass panel for real facade wave look
      const panelShift = ((x * 13 + y * 5) % 5) * 6;
      const wg = gCtx.createLinearGradient(paneX, paneY, paneX + paneW, paneY + paneH);
      wg.addColorStop(0, lit ? `rgb(${54 + panelShift},${106 + panelShift},${158 + panelShift})` : `rgb(${24 + panelShift},${48 + panelShift},${76 + panelShift})`);
      wg.addColorStop(0.6, lit ? '#1e4268' : '#102136');
      wg.addColorStop(1, lit ? '#132a45' : '#0a1626');
      gCtx.fillStyle = wg;
      gCtx.fillRect(paneX, paneY, paneW, paneH);

      // Subtle interior floor ceiling glow & blinds inside glass
      gCtx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      gCtx.beginPath();
      gCtx.moveTo(paneX + 4, paneY + 4);
      gCtx.lineTo(paneX + 78, paneY + 4);
      gCtx.lineTo(paneX + 34, paneY + paneH - 4);
      gCtx.lineTo(paneX + 4, paneY + paneH - 4);
      gCtx.closePath();
      gCtx.fill();

      // Center double-pane divider fin
      gCtx.fillStyle = '#0f172a';
      gCtx.fillRect(paneX + 75, paneY, 4, paneH);

      // Mirror-smooth roughness on glass panes (~0.08) vs brushed frames
      grgCtx.fillStyle = '#161616';
      grgCtx.fillRect(Math.floor(paneX * 0.5), Math.floor(paneY * 0.5), Math.floor(paneW * 0.5), Math.floor(paneH * 0.5));

      if (lit) {
        const officeHue = (x + y) % 5 === 0 ? '#fb7185' : (x * 3 + y) % 4 === 0 ? '#67e8f9' : '#fef08a';
        geCtx.fillStyle = officeHue;
        // Interior fluorescent ceiling strips + desk glow
        geCtx.fillRect(paneX + 10, paneY + 8, 60, 14);
        geCtx.fillRect(paneX + 84, paneY + 8, 60, 14);
        geCtx.fillStyle = 'rgba(254, 240, 138, 0.48)';
        geCtx.fillRect(paneX + 10, paneY + 24, 134, 34);
      }
    }
  }
  const glassTower = finalizeColorTexture(glassCanvas, anisotropy, 2, 4);
  const glassTowerEmissive = finalizeColorTexture(glassEmCanvas, anisotropy, 2, 4);
  const glassTowerRoughness = finalizeDataTexture(glassRoughCanvas, anisotropy, 2, 4);

  const glassNormalCanvas = buildNormalMapCanvas(512, 2.8, (x, y) => {
    const sx = x * 2;
    const sy = y * 2;
    const gx = sx % 85;
    const gy = sy % 42;
    const inGlass = gx >= 4 && gx <= 81 && gy >= 8 && gy <= 39 && Math.abs(gx - 42) > 2;
    return inGlass ? 0.16 : 0.92;
  });
  const glassTowerNormal = finalizeDataTexture(glassNormalCanvas, anisotropy, 2, 4);

  // 4. Terrazzo & Concrete Paving Sidewalk (512px + Normal Map)
  const [tileCanvas, tCtx] = makeCanvas(512);
  tCtx.scale(0.5, 0.5);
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
  for (let i = 0; i < 5000; i++) {
    const sx = (i * 113) % 1024;
    const sy = (i * 179) % 1024;
    tCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(60,60,70,0.14)';
    tCtx.fillRect(sx, sy, 2, 2);
  }
  const sidewalkTile = finalizeColorTexture(tileCanvas, anisotropy, 14, 14);

  const sidewalkNormalCanvas = buildNormalMapCanvas(256, 1.8, (x, y) => {
    const sx = x * 2;
    const sy = y * 2;
    const gx = sx % 64;
    const gy = sy % 64;
    const joint = gx < 3 || gy < 3 ? 0.1 : 0.75;
    return joint + hash2(sx, sy) * 0.12;
  });
  const sidewalkNormal = finalizeDataTexture(sidewalkNormalCanvas, anisotropy, 14, 14);

  // 4B. Lush Organic Park Lawn Texture (512px) — soft natural patches, clover & fine blades
  const [grassCanvas, grCtx] = makeCanvas(512);
  grCtx.scale(0.5, 0.5);
  grCtx.fillStyle = '#2d6846';
  grCtx.fillRect(0, 0, 1024, 1024);
  // Very subtle soft-feathered natural lawn variation (no harsh rectangular stripes)
  for (let p = 0; p < 85; p++) {
    const px = hash2(p * 1.7, 3.1) * 1024;
    const py = hash2(p * 2.9, 7.3) * 1024;
    const pr = 55 + hash2(p, 11.4) * 140;
    const warm = p % 5 === 0;
    const dark = p % 3 === 0;
    const rg = grCtx.createRadialGradient(px, py, 8, px, py, pr);
    rg.addColorStop(
      0,
      warm
        ? 'rgba(84, 128, 62, 0.22)'
        : dark
          ? 'rgba(26, 68, 42, 0.24)'
          : 'rgba(68, 146, 88, 0.2)',
    );
    rg.addColorStop(1, 'rgba(45, 104, 70, 0)');
    grCtx.fillStyle = rg;
    for (const ox of [-1024, 0, 1024]) {
      for (const oy of [-1024, 0, 1024]) {
        if (px + ox + pr >= 0 && px + ox - pr <= 1024 && py + oy + pr >= 0 && py + oy - pr <= 1024) {
          grCtx.beginPath();
          grCtx.arc(px + ox, py + oy, pr, 0, Math.PI * 2);
          grCtx.fill();
        }
      }
    }
  }
  // Organic micro grass blades & occasional pale clover/sunlit tips
  for (let i = 0; i < 16000; i++) {
    const gx = (i * 73 + (i % 19) * 13) % 1024;
    const gy = (i * 179 + (i % 23) * 11) % 1024;
    const pick = i % 7;
    if (pick === 0) grCtx.fillStyle = 'rgba(134, 239, 172, 0.2)';
    else if (pick === 1) grCtx.fillStyle = 'rgba(163, 230, 53, 0.14)';
    else if (pick === 2 || pick === 3) grCtx.fillStyle = 'rgba(18, 52, 32, 0.28)';
    else if (pick === 4) grCtx.fillStyle = 'rgba(72, 58, 36, 0.12)';
    else grCtx.fillStyle = 'rgba(52, 128, 76, 0.22)';
    const lean = (i % 3) - 1;
    grCtx.fillRect(gx, gy, 2, 5 + (i % 4));
    if (lean !== 0) grCtx.fillRect(gx + lean, gy - 2, 2, 3);
  }
  // Tiny scattered meadow clover/daisy flecks
  for (let f = 0; f < 160; f++) {
    const fx = hash2(f * 5.3, 19.1) * 1024;
    const fy = hash2(f * 8.7, 2.7) * 1024;
    grCtx.fillStyle = f % 4 === 0 ? 'rgba(254, 249, 195, 0.34)' : 'rgba(187, 247, 208, 0.28)';
    grCtx.beginPath();
    grCtx.arc(fx, fy, 1.5 + (f % 2), 0, Math.PI * 2);
    grCtx.fill();
  }
  const parkGrass = finalizeColorTexture(grassCanvas, anisotropy, 5, 5);

  const grassNormalCanvas = buildNormalMapCanvas(256, 2.4, (x, y) => {
    const u = (x / 256) * Math.PI * 2;
    const v = (y / 256) * Math.PI * 2;
    const tuft = Math.sin(u * 12 + Math.cos(v * 9) * 1.4) * 0.22 + Math.cos(v * 14 - u * 7) * 0.18;
    const grain = hash2(x, y) * 0.45 + hash2(x >> 1, y >> 1) * 0.3;
    return tuft + grain;
  });
  const grassNormal = finalizeDataTexture(grassNormalCanvas, anisotropy, 5, 5);

  // 4C. Tree Bark, Corrugated Steel, Wood Deck & Pebbled Basketball PBR Maps
  const barkNormalCanvas = buildNormalMapCanvas(256, 2.8, (x, y) => {
    const u = (x / 256) * Math.PI * 2;
    const v = (y / 256) * Math.PI * 2;
    const ridges = Math.sin(u * 18 + Math.sin(v * 4) * 1.2) * 0.42;
    const rings = Math.sin(v * 22) * 0.24;
    return ridges + rings + hash2(x, y >> 1) * 0.28;
  });
  const barkNormal = finalizeDataTexture(barkNormalCanvas, anisotropy, 2, 4);

  const corrugatedNormalCanvas = buildNormalMapCanvas(256, 4.2, (x, y) => {
    const u = (x / 256) * Math.PI * 2;
    const wave = Math.sin(u * 26);
    const flatTop = Math.max(-0.7, Math.min(0.7, wave * 1.35));
    const seam = y < 4 || y > 251 ? -0.35 : 0;
    return flatTop + seam + hash2(x, y) * 0.04;
  });
  const corrugatedNormal = finalizeDataTexture(corrugatedNormalCanvas, anisotropy, 2, 1);

  const woodDeckNormalCanvas = buildNormalMapCanvas(256, 2.4, (x, y) => {
    const gy = y % 32;
    const groove = gy < 2 ? 0.08 : 0.78;
    const grain = Math.sin((y + Math.sin(x * 0.08) * 1.8) * 1.9) * 0.1 + hash2(x >> 1, y) * 0.12;
    return groove + grain;
  });
  const woodDeckNormal = finalizeDataTexture(woodDeckNormalCanvas, anisotropy, 4, 4);

  const [bballCanvas, bbCtx] = makeCanvas(256, 128);
  const [bballBumpCanvas, bbbCtx] = makeCanvas(256, 128);
  bbCtx.fillStyle = '#ea580c';
  bbCtx.fillRect(0, 0, 256, 128);
  bbbCtx.fillStyle = '#c8c8c8';
  bbbCtx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 4200; i++) {
    const bx = (i * 53) % 256;
    const by = (i * 97) % 128;
    bbCtx.fillStyle = i % 2 === 0 ? 'rgba(251,146,60,0.35)' : 'rgba(154,52,18,0.28)';
    bbCtx.fillRect(bx, by, 1.5, 1.5);
    bbbCtx.fillStyle = i % 2 === 0 ? '#e6e6e6' : '#a0a0a0';
    bbbCtx.fillRect(bx, by, 1.5, 1.5);
  }
  const drawBballSeams = (ctx: CanvasRenderingContext2D, color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(256, 64);
    ctx.moveTo(64, 0);
    ctx.lineTo(64, 128);
    ctx.moveTo(192, 0);
    ctx.lineTo(192, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 64, 42, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 64, 42, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 64, 42, Math.PI * 0.58, Math.PI * 1.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 64, 42, Math.PI * 0.58, Math.PI * 1.42);
    ctx.stroke();
  };
  drawBballSeams(bbCtx, '#1c1917', 3.5);
  drawBballSeams(bbbCtx, '#202020', 4);
  const basketball = finalizeColorTexture(bballCanvas, anisotropy, 1, 1);
  const basketballBump = finalizeDataTexture(bballBumpCanvas, anisotropy, 1, 1);

  // 5. Golden Coastal Sand with Wind Ripples (512px)
  const [sandCanvas, sCtx] = makeCanvas(512);
  sCtx.scale(0.5, 0.5);
  sCtx.fillStyle = '#e7cd9e';
  sCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 24) {
    sCtx.fillStyle = 'rgba(205, 168, 114, 0.14)';
    sCtx.fillRect(0, y, 1024, 7);
  }
  for (let i = 0; i < 6500; i++) {
    const x = (i * 113) % 1024;
    const y = (i * 227) % 1024;
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,250,235,0.28)' : 'rgba(165,130,82,0.18)';
    sCtx.fillRect(x, y, 3, 2);
  }
  const beachSand = finalizeColorTexture(sandCanvas, anisotropy, 16, 16);

  // 5B. Atlantic Turquoise Water Surface Texture (512px) + Crisp Ocean Ripple Normal Map
  const [oceanCanvas, oCtx] = makeCanvas(512);
  oCtx.scale(0.5, 0.5);
  const oGrad = oCtx.createLinearGradient(0, 0, 1024, 0);
  oGrad.addColorStop(0, '#0ea5e9');
  oGrad.addColorStop(0.25, '#0891b2');
  oGrad.addColorStop(1, '#0369a1');
  oCtx.fillStyle = oGrad;
  oCtx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 800; i++) {
    const wx = (i * 137) % 1024;
    const wy = (i * 211) % 1024;
    oCtx.fillStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.16)' : 'rgba(12, 74, 110, 0.18)';
    oCtx.fillRect(wx, wy, 26 + (i % 38), 4);
  }
  const oceanWater = finalizeColorTexture(oceanCanvas, anisotropy, 6, 10);

  const oceanNormalCanvas = buildNormalMapCanvas(256, 1.9, (x, y) => {
    const u = (x / 256) * Math.PI * 2;
    const v = (y / 256) * Math.PI * 2;
    return (
      Math.sin(u * 4 + v * 2) * 0.35 +
      Math.cos(u * 3 - v * 5) * 0.3 +
      Math.sin(u * 9 + v * 7) * 0.18
    );
  });
  const oceanNormal = finalizeDataTexture(oceanNormalCanvas, anisotropy, 10, 16);

  // 6. Concrete Wall (512px) + Formwork Normal Map
  const [concCanvas, cCtx] = makeCanvas(512);
  cCtx.scale(0.5, 0.5);
  cCtx.fillStyle = '#8b9098';
  cCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) {
    cCtx.strokeStyle = 'rgba(40,44,52,0.28)';
    cCtx.lineWidth = 4;
    cCtx.strokeRect(0, y * 128, 1024, 128);
    for (let x = 64; x < 1024; x += 256) {
      cCtx.fillStyle = 'rgba(30,34,40,0.45)';
      cCtx.beginPath();
      cCtx.arc(x, y * 128 + 64, 5, 0, Math.PI * 2);
      cCtx.fill();
    }
  }
  for (let i = 0; i < 3600; i++) {
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(20,24,30,0.08)';
    cCtx.fillRect((i * 149) % 1024, (i * 263) % 1024, 3, 2);
  }
  const concreteWall = finalizeColorTexture(concCanvas, anisotropy, 3, 2);
  const concreteNormalCanvas = buildNormalMapCanvas(256, 2.0, (x, y) => {
    const sx = x * 2;
    const sy = y * 2;
    const seam = sy % 64 < 3 ? 0.25 : 0.78;
    return seam + hash2(sx, sy) * 0.14;
  });
  const concreteWallNormal = finalizeDataTexture(concreteNormalCanvas, anisotropy, 3, 2);

  // 7. Marina Timber Deck (512px)
  const [woodCanvas, wCtx] = makeCanvas(512);
  wCtx.scale(0.5, 0.5);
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
    glassTowerNormal,
    glassTowerRoughness,
    sidewalkTile,
    sidewalkNormal,
    parkGrass,
    grassNormal,
    barkNormal,
    corrugatedNormal,
    woodDeckNormal,
    basketball,
    basketballBump,
    beachSand,
    oceanWater,
    oceanNormal,
    concreteWall,
    concreteWallNormal,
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
      glassTowerNormal.dispose();
      glassTowerRoughness.dispose();
      sidewalkTile.dispose();
      sidewalkNormal.dispose();
      parkGrass.dispose();
      grassNormal.dispose();
      barkNormal.dispose();
      corrugatedNormal.dispose();
      woodDeckNormal.dispose();
      basketball.dispose();
      basketballBump.dispose();
      beachSand.dispose();
      oceanWater.dispose();
      oceanNormal.dispose();
      concreteWall.dispose();
      concreteWallNormal.dispose();
      woodDeck.dispose();
      contactShadow.dispose();
      dynamicTextures.forEach((t) => t.dispose());
    },
  };
}
