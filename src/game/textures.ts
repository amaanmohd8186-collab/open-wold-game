import * as THREE from 'three';

export interface ProceduralTextureSet {
  asphalt: THREE.CanvasTexture;
  crosswalk: THREE.CanvasTexture;
  artDecoFacade: THREE.CanvasTexture;
  artDecoEmissive: THREE.CanvasTexture;
  glassTower: THREE.CanvasTexture;
  glassTowerEmissive: THREE.CanvasTexture;
  sidewalkTile: THREE.CanvasTexture;
  parkGrass: THREE.CanvasTexture;
  beachSand: THREE.CanvasTexture;
  oceanWater: THREE.CanvasTexture;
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

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const anisotropy = Math.min(maxAnisotropy || 4, 8);
  const dynamicTextures: THREE.CanvasTexture[] = [];

  // 1. Realistic Boulevard Asphalt with Aggregate Grain, Tire Wear & Lane Markings
  const [roadCanvas, rCtx] = makeCanvas(512);
  rCtx.fillStyle = '#1e222a';
  rCtx.fillRect(0, 0, 512, 512);

  // Subtle darker rubber tire-wear strips in both lanes
  rCtx.fillStyle = 'rgba(10, 12, 16, 0.28)';
  rCtx.fillRect(88, 0, 36, 512);
  rCtx.fillRect(156, 0, 36, 512);
  rCtx.fillRect(320, 0, 36, 512);
  rCtx.fillRect(388, 0, 36, 512);

  for (let i = 0; i < 7500; i++) {
    const x = (i * 89 + (i % 7) * 13) % 512;
    const y = (i * 197 + (i % 11) * 17) % 512;
    const v = 22 + (i % 22);
    rCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    rCtx.fillRect(x, y, 2, 2);
  }
  // Concrete road edge gutters
  rCtx.fillStyle = '#7b828e';
  rCtx.fillRect(0, 0, 16, 512);
  rCtx.fillRect(496, 0, 16, 512);
  rCtx.fillStyle = '#4b5563';
  rCtx.fillRect(16, 0, 4, 512);
  rCtx.fillRect(492, 0, 4, 512);
  // Crisp double-amber center line
  rCtx.fillStyle = '#f59e0b';
  rCtx.fillRect(249, 0, 5, 512);
  rCtx.fillRect(258, 0, 5, 512);
  // White dashed lane dividers
  rCtx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  for (let y = 16; y < 512; y += 64) {
    rCtx.fillRect(130, y, 4, 34);
    rCtx.fillRect(378, y, 4, 34);
  }
  const asphalt = finalizeColorTexture(roadCanvas, anisotropy, 1, 1);

  // 1B. Crisp Pedestrian Zebra Crosswalk Strip
  const [cwCanvas, cwCtx] = makeCanvas(512, 128);
  cwCtx.clearRect(0, 0, 512, 128);
  cwCtx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  for (let x = 28; x < 484; x += 48) {
    cwCtx.fillRect(x, 14, 26, 100);
  }
  const crosswalk = finalizeColorTexture(cwCanvas, anisotropy, 1, 1);
  crosswalk.wrapS = THREE.ClampToEdgeWrapping;
  crosswalk.wrapT = THREE.ClampToEdgeWrapping;

  // 2. Urban Pastel & Indian Commercial Facade + Warm Interior Windows
  const [decoCanvas, dCtx] = makeCanvas(512);
  const [decoEmCanvas, deCtx] = makeCanvas(512);
  dCtx.fillStyle = '#f2dfd3';
  dCtx.fillRect(0, 0, 512, 512);
  deCtx.fillStyle = '#030408';
  deCtx.fillRect(0, 0, 512, 512);

  // Architectural trim bands
  dCtx.fillStyle = '#5eead4';
  dCtx.fillRect(0, 24, 512, 12);
  dCtx.fillStyle = '#fb7185';
  dCtx.fillRect(0, 42, 512, 8);
  deCtx.fillStyle = '#22d3ee';
  deCtx.fillRect(0, 26, 512, 8);
  deCtx.fillStyle = '#f43f5e';
  deCtx.fillRect(0, 43, 512, 6);

  for (let row = 1; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const px = col * 64 + 10;
      const py = row * 64 + 10;
      const lit = ((row * 5 + col * 9) % 4) !== 0;
      dCtx.fillStyle = lit ? '#2b4865' : '#162436';
      dCtx.fillRect(px, py, 44, 44);
      dCtx.strokeStyle = '#ffffff';
      dCtx.lineWidth = 2;
      dCtx.strokeRect(px, py, 44, 44);
      // Window sill shadow
      dCtx.fillStyle = 'rgba(0,0,0,0.18)';
      dCtx.fillRect(px - 2, py + 44, 48, 5);
      if (lit) {
        deCtx.fillStyle = (row + col) % 2 === 0 ? '#fde68a' : '#67e8f9';
        deCtx.fillRect(px + 4, py + 4, 36, 36);
      }
    }
  }
  const artDecoFacade = finalizeColorTexture(decoCanvas, anisotropy, 2, 2);
  const artDecoEmissive = finalizeColorTexture(decoEmCanvas, anisotropy, 2, 2);

  // 3. Pegassi Tower & Downtown Glass Skyscraper
  const [glassCanvas, gCtx] = makeCanvas(512);
  const [glassEmCanvas, geCtx] = makeCanvas(512);
  gCtx.fillStyle = '#111b2b';
  gCtx.fillRect(0, 0, 512, 512);
  geCtx.fillStyle = '#03050a';
  geCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 8; x++) {
      const px = x * 64;
      const py = y * 32;
      const lit = ((x * 7 + y * 11) % 3) !== 0;
      gCtx.fillStyle = lit ? '#27496d' : '#132438';
      gCtx.fillRect(px + 3, py + 3, 58, 26);
      if (lit) {
        geCtx.fillStyle = (x + y) % 5 === 0 ? '#fb7185' : '#fef08a';
        geCtx.fillRect(px + 5, py + 5, 54, 22);
      }
    }
  }
  const glassTower = finalizeColorTexture(glassCanvas, anisotropy, 2, 4);
  const glassTowerEmissive = finalizeColorTexture(glassEmCanvas, anisotropy, 2, 4);

  // 4. Terrazzo & Concrete Paving Sidewalk
  const [tileCanvas, tCtx] = makeCanvas(512);
  tCtx.fillStyle = '#c8c2b7';
  tCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      tCtx.fillStyle = (x + y) % 2 === 0 ? '#dbd5ca' : '#cfcac0';
      tCtx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    }
  }
  for (let i = 0; i < 1800; i++) {
    const sx = (i * 97) % 512;
    const sy = (i * 151) % 512;
    tCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(60,60,70,0.12)';
    tCtx.fillRect(sx, sy, 2, 2);
  }
  const sidewalkTile = finalizeColorTexture(tileCanvas, anisotropy, 14, 14);

  // 4B. Lush Mowed Park Lawn Texture
  const [grassCanvas, grCtx] = makeCanvas(512);
  grCtx.fillStyle = '#2d6a4f';
  grCtx.fillRect(0, 0, 512, 512);
  for (let stripe = 0; stripe < 8; stripe++) {
    grCtx.fillStyle = stripe % 2 === 0 ? '#327557' : '#286147';
    grCtx.fillRect(stripe * 64, 0, 64, 512);
  }
  for (let i = 0; i < 4200; i++) {
    const gx = (i * 73) % 512;
    const gy = (i * 179) % 512;
    grCtx.fillStyle = i % 3 === 0 ? 'rgba(134, 239, 172, 0.12)' : 'rgba(20, 48, 34, 0.18)';
    grCtx.fillRect(gx, gy, 2, 3);
  }
  const parkGrass = finalizeColorTexture(grassCanvas, anisotropy, 4, 4);

  // 5. Golden Coastal Sand with Wind Ripples
  const [sandCanvas, sCtx] = makeCanvas(512);
  sCtx.fillStyle = '#e7cd9e';
  sCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) {
    sCtx.fillStyle = 'rgba(205, 168, 114, 0.14)';
    sCtx.fillRect(0, y, 512, 5);
  }
  for (let i = 0; i < 3600; i++) {
    const x = (i * 113) % 512;
    const y = (i * 227) % 512;
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,250,235,0.25)' : 'rgba(165,130,82,0.18)';
    sCtx.fillRect(x, y, 3, 2);
  }
  const beachSand = finalizeColorTexture(sandCanvas, anisotropy, 16, 16);

  // 5B. Atlantic Turquoise Water Surface Texture
  const [oceanCanvas, oCtx] = makeCanvas(512);
  const oGrad = oCtx.createLinearGradient(0, 0, 512, 0);
  oGrad.addColorStop(0, '#0ea5e9');
  oGrad.addColorStop(0.25, '#0891b2');
  oGrad.addColorStop(1, '#0369a1');
  oCtx.fillStyle = oGrad;
  oCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const wx = (i * 61) % 512;
    const wy = (i * 107) % 512;
    oCtx.fillStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.14)' : 'rgba(12, 74, 110, 0.16)';
    oCtx.fillRect(wx, wy, 18 + (i % 24), 3);
  }
  const oceanWater = finalizeColorTexture(oceanCanvas, anisotropy, 6, 10);

  // 6. Concrete Wall
  const [concCanvas, cCtx] = makeCanvas(512);
  cCtx.fillStyle = '#8b9098';
  cCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) {
    cCtx.strokeStyle = 'rgba(40,44,52,0.25)';
    cCtx.lineWidth = 3;
    cCtx.strokeRect(0, y * 64, 512, 64);
  }
  const concreteWall = finalizeColorTexture(concCanvas, anisotropy, 3, 2);

  // 7. Marina Timber Deck
  const [woodCanvas, wCtx] = makeCanvas(512);
  wCtx.fillStyle = '#7c5338';
  wCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    wCtx.fillStyle = y % 64 === 0 ? '#8c5e3f' : '#6f482f';
    wCtx.fillRect(0, y + 2, 512, 28);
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
    crosswalk,
    artDecoFacade,
    artDecoEmissive,
    glassTower,
    glassTowerEmissive,
    sidewalkTile,
    parkGrass,
    beachSand,
    oceanWater,
    concreteWall,
    woodDeck,
    contactShadow,
    createShopSignTexture,
    dispose: () => {
      asphalt.dispose();
      crosswalk.dispose();
      artDecoFacade.dispose();
      artDecoEmissive.dispose();
      glassTower.dispose();
      glassTowerEmissive.dispose();
      sidewalkTile.dispose();
      parkGrass.dispose();
      beachSand.dispose();
      oceanWater.dispose();
      concreteWall.dispose();
      woodDeck.dispose();
      contactShadow.dispose();
      dynamicTextures.forEach((t) => t.dispose());
    },
  };
}
