import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import type { ColliderBox } from './world';

/**
 * Ultra-3D Modern Contemporary Indian Architecture (2025–2026):
 * Inspired by Gurugram Cyber City, Mumbai BKC/Worli, Noida Expressway,
 * Bengaluru Whitefield, and Delhi NCR luxury builder-floor & plaza complexes.
 *
 * Uses pooled geometries/materials and frozen child matrices for smooth
 * framerate on Android mobile devices.
 */

interface SharedArchPool {
  unitBox: THREE.BoxGeometry;
  unitCyl: THREE.CylinderGeometry;
  unitCone: THREE.ConeGeometry;
  graniteMat: THREE.MeshStandardMaterial;
  slateMat: THREE.MeshStandardMaterial;
  charcoalMat: THREE.MeshStandardMaterial;
  ivoryMat: THREE.MeshStandardMaterial;
  warmSandMat: THREE.MeshStandardMaterial;
  teakMat: THREE.MeshStandardMaterial;
  jaaliMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  aluMat: THREE.MeshStandardMaterial;
  balconyGlassMat: THREE.MeshStandardMaterial;
  lobbyClearGlassMat: THREE.MeshStandardMaterial;
  lobbyWarmGlowMat: THREE.MeshBasicMaterial;
  windowDarkMat: THREE.MeshStandardMaterial;
  foliageMat: THREE.MeshStandardMaterial;
  foliageLightMat: THREE.MeshStandardMaterial;
  solarMat: THREE.MeshStandardMaterial;
  tankMat: THREE.MeshStandardMaterial;
  warmLedMat: THREE.MeshBasicMaterial;
  saffronLedMat: THREE.MeshBasicMaterial;
  greenLedMat: THREE.MeshBasicMaterial;
  beaconRedMat: THREE.MeshBasicMaterial;
}

let _pool: SharedArchPool | null = null;

function getPool(textures: ProceduralTextureSet): SharedArchPool {
  if (_pool) return _pool;
  _pool = {
    unitBox: new THREE.BoxGeometry(1, 1, 1),
    unitCyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
    unitCone: new THREE.ConeGeometry(0.5, 1, 4),
    graniteMat: new THREE.MeshStandardMaterial({
      color: 0x1b2028,
      normalMap: textures.concreteWallNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.34,
      metalness: 0.42,
    }),
    slateMat: new THREE.MeshStandardMaterial({
      color: 0x2b3442,
      roughness: 0.46,
      metalness: 0.32,
    }),
    charcoalMat: new THREE.MeshStandardMaterial({
      color: 0x141922,
      roughness: 0.38,
      metalness: 0.65,
    }),
    ivoryMat: new THREE.MeshStandardMaterial({
      color: 0xf4efe6,
      normalMap: textures.facadeNormal,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughness: 0.62,
      metalness: 0.05,
    }),
    warmSandMat: new THREE.MeshStandardMaterial({
      color: 0xe6d8c3,
      roughness: 0.66,
      metalness: 0.05,
    }),
    teakMat: new THREE.MeshStandardMaterial({
      color: 0x8b4c24,
      normalMap: textures.woodDeckNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.54,
      metalness: 0.12,
    }),
    jaaliMat: new THREE.MeshStandardMaterial({
      color: 0xd6b588,
      roughness: 0.48,
      metalness: 0.24,
    }),
    goldMat: new THREE.MeshStandardMaterial({
      color: 0xd9a74a,
      roughness: 0.24,
      metalness: 0.88,
    }),
    aluMat: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.26,
      metalness: 0.82,
    }),
    balconyGlassMat: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.32,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    lobbyClearGlassMat: new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.06,
      metalness: 0.28,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    lobbyWarmGlowMat: new THREE.MeshBasicMaterial({ color: 0xfde68a }),
    windowDarkMat: new THREE.MeshStandardMaterial({
      map: textures.glassTower,
      emissiveMap: textures.glassTowerEmissive,
      emissive: 0xffe4a8,
      emissiveIntensity: 0.52,
      roughness: 0.12,
      metalness: 0.72,
    }),
    foliageMat: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.84 }),
    foliageLightMat: new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.82 }),
    solarMat: new THREE.MeshStandardMaterial({
      color: 0x0f2d5e,
      roughness: 0.18,
      metalness: 0.76,
    }),
    tankMat: new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.42,
      metalness: 0.14,
    }),
    warmLedMat: new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
    saffronLedMat: new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    greenLedMat: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    beaconRedMat: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  };
  return _pool;
}

function addBox(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  sx: number,
  sy: number,
  sz: number,
  x: number,
  y: number,
  z: number,
  castShadow = false,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  parent.add(m);
  return m;
}

function freezeChildren(root: THREE.Group): void {
  root.traverse((obj) => {
    if (obj !== root) {
      obj.updateMatrix();
      obj.matrixAutoUpdate = false;
    }
  });
}

function addSolarArray(parent: THREE.Object3D, p: SharedArchPool, cx: number, y: number, cz: number, cols: number): void {
  for (let i = 0; i < cols; i++) {
    const px = cx + (i - (cols - 1) * 0.5) * 1.48;
    const panel = addBox(parent, p.unitBox, p.solarMat, 1.32, 0.08, 1.95, px, y + 0.52, cz);
    panel.rotation.x = 0.34;
    addBox(parent, p.unitBox, p.aluMat, 0.12, 0.58, 0.12, px, y + 0.25, cz - 0.55);
  }
}

function addOverheadTank(parent: THREE.Object3D, p: SharedArchPool, x: number, y: number, z: number): void {
  addBox(parent, p.unitBox, p.slateMat, 1.75, 0.52, 1.75, x, y + 0.26, z);
  const tank = new THREE.Mesh(p.unitCyl, p.tankMat);
  tank.scale.set(1.55, 1.65, 1.55);
  tank.position.set(x, y + 1.34, z);
  parent.add(tank);
  for (const ry of [0.92, 1.34, 1.76]) {
    const rib = new THREE.Mesh(p.unitCyl, p.slateMat);
    rib.scale.set(1.62, 0.09, 1.62);
    rib.position.set(x, y + ry, z);
    parent.add(rib);
  }
  const lid = new THREE.Mesh(p.unitCyl, p.goldMat);
  lid.scale.set(0.86, 0.16, 0.86);
  lid.position.set(x, y + 2.22, z);
  parent.add(lid);
}

// ============================================================================
// 1. MODERN INDIAN GLASS CORPORATE TOWER (Cyber City / BKC / Noida / Bengaluru)
// ============================================================================
const TOWER_NAMES: Array<[string, string]> = [
  ['CYBER CITY ONE', 'GURUGRAM · TECH HQ'],
  ['BKC GRAND TOWER', 'MUMBAI · FINANCIAL HUB'],
  ['BHARAT ICON', 'BENGALURU · IT PARK'],
  ['NOIDA SKYLINE', 'EXPRESSWAY · SUITES'],
];

export function createModernIndianGlassTower(
  width: number,
  depth: number,
  height: number,
  accentHex: number,
  styleIndex: number,
  textures: ProceduralTextureSet,
  glassMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const p = getPool(textures);
  const idx = Math.abs(styleIndex) % 3;
  const finMat = idx === 2 ? p.goldMat : idx === 1 ? p.aluMat : p.slateMat;
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const ub = p.unitBox;

  // Double-height see-through glass lobby podium with warm illuminated interior core
  const podiumH = 5.8;
  addBox(group, ub, p.graniteMat, width + 1.0, 0.52, depth + 1.0, 0, 0.26, 0);
  // Lit interior lobby core visible right through clear glass curtain wall
  addBox(group, ub, p.lobbyWarmGlowMat, width * 0.72, podiumH - 1.1, depth * 0.72, 0, podiumH * 0.46, 0);
  // Dark interior marble elevator core for depth
  addBox(group, ub, p.graniteMat, width * 0.36, podiumH - 0.8, depth * 0.36, 0, podiumH * 0.46, 0);
  // Clear glass wraparound podium enclosure
  const lobbyGlass = addBox(group, ub, p.lobbyClearGlassMat, width * 0.94, podiumH - 0.7, depth * 0.94, 0, podiumH * 0.5, 0);
  lobbyGlass.renderOrder = 2;
  // Heavy podium transfer slab + glowing LED soffit
  addBox(group, ub, p.graniteMat, width + 1.2, 0.78, depth + 1.2, 0, podiumH, 0, true);
  addBox(group, ub, p.warmLedMat, width + 1.28, 0.14, depth + 1.28, 0, podiumH - 0.42, 0);

  // V-columns flanking front & back arrival porticos + sleek cantilevered ACP canopy
  for (const side of [-1, 1]) {
    const pz = side * (depth * 0.5 + 1.5);
    addBox(group, ub, p.charcoalMat, width * 0.68, 0.36, 3.0, 0, 4.15, pz, true);
    addBox(group, ub, p.teakMat, width * 0.64, 0.08, 2.8, 0, 3.94, pz);
    addBox(group, ub, accentMat, width * 0.70, 0.12, 3.06, 0, 4.36, pz);
    for (const vx of [-width * 0.24, width * 0.24]) {
      const colA = addBox(group, ub, p.aluMat, 0.36, 4.1, 0.36, vx - 0.42, 2.05, side * (depth * 0.5 + 2.4));
      colA.rotation.z = -0.22;
      const colB = addBox(group, ub, p.aluMat, 0.36, 4.1, 0.36, vx + 0.42, 2.05, side * (depth * 0.5 + 2.4));
      colB.rotation.z = 0.22;
    }
  }

  // Lower Curtain-Wall Shaft + 3D Floor-Slab Spandrels + Vertical Aluminum/Gold Mullion Fins
  const lowerH = height * 0.50;
  const lowerW = width * 0.90;
  const lowerD = depth * 0.90;
  const lowerY = podiumH + 0.35;
  addBox(group, ub, glassMat, lowerW, lowerH, lowerD, 0, lowerY + lowerH * 0.5, 0, true);

  // Horizontal 3D floor spandrel bands (breaks up flat cube facade)
  const spandrelStep = 4.0;
  for (let sy = lowerY + spandrelStep; sy < lowerY + lowerH - 0.6; sy += spandrelStep) {
    addBox(group, ub, finMat, lowerW + 0.55, 0.34, lowerD + 0.55, 0, sy, 0);
  }
  // Vertical full-height architectural blade fins
  const finCount = 3;
  for (let i = 0; i <= finCount; i++) {
    const t = -0.5 + i / finCount;
    addBox(group, ub, finMat, 0.28, lowerH + 0.4, lowerD + 0.72, t * (lowerW - 0.2), lowerY + lowerH * 0.5, 0);
    addBox(group, ub, finMat, lowerW + 0.72, lowerH + 0.4, 0.28, 0, lowerY + lowerH * 0.5, t * (lowerD - 0.2));
  }

  // Recessed Sky-Garden Terrace Cut-In (modern Bengaluru/Gurugram biophilic signature!)
  const gardenY = lowerY + lowerH;
  const gardenH = 3.2;
  addBox(group, ub, p.graniteMat, lowerW + 0.9, 0.55, lowerD + 0.9, 0, gardenY + 0.25, 0);
  addBox(group, ub, p.charcoalMat, lowerW * 0.64, gardenH, lowerD * 0.64, 0, gardenY + gardenH * 0.5 + 0.3, 0);
  addBox(group, ub, p.warmLedMat, lowerW * 0.88, 0.14, lowerD * 0.88, 0, gardenY + gardenH + 0.22, 0);
  // Transparent glass balustrade + lush green terrace planters around all 4 edges
  for (const side of [-1, 1]) {
    const railZ = addBox(group, ub, p.balconyGlassMat, lowerW + 0.6, 1.05, 0.08, 0, gardenY + 1.02, side * (lowerD * 0.5 + 0.32));
    railZ.renderOrder = 2;
    const railX = addBox(group, ub, p.balconyGlassMat, 0.08, 1.05, lowerD + 0.6, side * (lowerW * 0.5 + 0.32), gardenY + 1.02, 0);
    railX.renderOrder = 2;
    addBox(group, ub, p.foliageMat, lowerW * 0.86, 0.95, 0.85, 0, gardenY + 0.98, side * (lowerD * 0.5 - 0.25));
    addBox(group, ub, p.foliageLightMat, 0.85, 0.95, lowerD * 0.86, side * (lowerW * 0.5 - 0.25), gardenY + 0.98, 0);
  }

  // Upper Setback Tower Shaft + Vertical Accent LED Blade
  const upperY = gardenY + gardenH + 0.3;
  const upperH = Math.max(9, height - upperY);
  const upperScale = idx === 1 ? 0.72 : 0.78;
  const upperW = width * upperScale;
  const upperD = depth * upperScale;
  addBox(group, ub, p.graniteMat, upperW + 0.8, 0.55, upperD + 0.8, 0, upperY + 0.25, 0);
  addBox(group, ub, glassMat, upperW, upperH, upperD, 0, upperY + upperH * 0.5, 0, true);
  for (let sy = upperY + spandrelStep; sy < upperY + upperH - 0.5; sy += spandrelStep) {
    addBox(group, ub, finMat, upperW + 0.45, 0.3, upperD + 0.45, 0, sy, 0);
  }
  for (const sx of [-upperW * 0.5, upperW * 0.5]) {
    addBox(group, ub, accentMat, 0.22, upperH + 1.2, 0.22, sx, upperY + upperH * 0.5, upperD * 0.5 + 0.18);
    addBox(group, ub, accentMat, 0.22, upperH + 1.2, 0.22, sx, upperY + upperH * 0.5, -upperD * 0.5 - 0.18);
  }

  // Sculptural Crown + Illuminated Indian Corporate Name Sign + Solar/Beacons
  const crownY = upperY + upperH;
  addBox(group, ub, p.charcoalMat, upperW + 0.65, 1.35, upperD + 0.65, 0, crownY + 0.65, 0);
  addBox(group, ub, accentMat, upperW + 0.78, 0.24, upperD + 0.78, 0, crownY + 1.38, 0);

  const [tTitle, tSub] = TOWER_NAMES[Math.abs(styleIndex) % TOWER_NAMES.length];
  const signTex = textures.createShopSignTexture(tTitle, tSub, '#090d16', `#${accentHex.toString(16).padStart(6, '0')}`);
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  for (const side of [-1, 1]) {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(upperW * 0.86, 1.55, 0.14),
      [p.charcoalMat, p.charcoalMat, p.charcoalMat, p.charcoalMat, signMat, p.charcoalMat],
    );
    board.position.set(0, crownY + 0.65, side * (upperD * 0.5 + 0.42));
    if (side < 0) board.rotation.y = Math.PI;
    group.add(board);
  }

  if (idx === 0) {
    // Sleek angled crown canopy + helipad ring + twin red beacons
    const heli = new THREE.Mesh(p.unitCyl, p.slateMat);
    heli.scale.set(upperW * 0.72, 0.45, upperD * 0.72);
    heli.position.set(0, crownY + 1.62, 0);
    group.add(heli);
    const blade = addBox(group, ub, p.aluMat, upperW * 0.9, 3.8, 0.45, 0, crownY + 3.2, -upperD * 0.22);
    blade.rotation.x = 0.22;
    const spire = new THREE.Mesh(p.unitCyl, p.aluMat);
    spire.scale.set(0.28, 9.5, 0.28);
    spire.position.set(0, crownY + 6.4, -upperD * 0.22);
    group.add(spire);
    addBox(group, ub, p.beaconRedMat, 0.42, 0.42, 0.42, 0, crownY + 11.3, -upperD * 0.22);
  } else if (idx === 1) {
    // Twin soaring sculpted blade fins + central glowing glass lantern + solar panels
    for (const sx of [-upperW * 0.36, upperW * 0.36]) {
      addBox(group, ub, p.aluMat, 0.65, 5.2, upperD * 0.72, sx, crownY + 3.8, 0);
      addBox(group, ub, p.beaconRedMat, 0.36, 0.36, 0.36, sx, crownY + 6.55, 0);
    }
    addBox(group, ub, p.lobbyWarmGlowMat, upperW * 0.44, 3.1, upperD * 0.44, 0, crownY + 2.8, 0);
    addSolarArray(group, p, 0, crownY + 1.4, upperD * 0.32, 3);
  } else {
    // Stepped glass atrium pyramid + gold finial + solar array
    const pyr = new THREE.Mesh(p.unitCone, glassMat);
    pyr.scale.set(upperW * 0.85, 4.8, upperD * 0.85);
    pyr.rotation.y = Math.PI / 4;
    pyr.position.set(0, crownY + 3.7, 0);
    group.add(pyr);
    addBox(group, ub, p.goldMat, 0.26, 4.2, 0.26, 0, crownY + 7.2, 0);
    addBox(group, ub, p.beaconRedMat, 0.42, 0.42, 0.42, 0, crownY + 9.4, 0);
    addSolarArray(group, p, 0, crownY + 1.4, -upperD * 0.32, 3);
  }

  freezeChildren(group);
  return group;
}

// ============================================================================
// 2. MODERN INDIAN LUXURY RESIDENCY (Staggered Glass Balconies + Teakwood Louvers)
// ============================================================================
const RESIDENCY_NAMES: Array<[string, string]> = [
  ['SKYLINE RESIDENCY', 'LUXURY APARTMENTS'],
  ['LOTUS HEIGHTS', 'OCEAN VIEW SUITES'],
  ['MARINE CREST', 'PREMIUM RESIDENCES'],
  ['SHANTI HEIGHTS', 'SAFEHOUSE · BUILDER FLOOR'],
];

export function createModernIndianLuxuryResidency(
  width: number,
  depth: number,
  height: number,
  accentHex: number,
  styleIndex: number,
  textures: ProceduralTextureSet,
  _emissiveMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const p = getPool(textures);
  const ub = p.unitBox;
  const idx = Math.abs(styleIndex) % 4;
  const stuccoMat = idx % 2 === 0 ? p.ivoryMat : p.warmSandMat;
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const hw = width * 0.5;
  const hd = depth * 0.5;

  // Raised Granite Plinth + Main Ivory/Charcoal Contemporary Massing
  addBox(group, ub, p.graniteMat, width + 1.0, 0.48, depth + 1.0, 0, 0.24, 0);
  addBox(group, ub, stuccoMat, width, height, depth, 0, height * 0.5, 0, true);
  // Crisp dark charcoal structural frame edges & central vertical teakwood louver bay
  for (const cx of [-hw, hw]) {
    for (const cz of [-hd, hd]) {
      addBox(group, ub, p.charcoalMat, 0.68, height + 0.5, 0.68, cx, height * 0.5 + 0.2, cz);
    }
  }
  for (const side of [-1, 1]) {
    addBox(group, ub, p.slateMat, 2.3, height + 1.1, 0.42, 0, height * 0.5 + 0.5, side * (hd + 0.08));
    // Vertical teakwood HPL louvers on the center spine
    for (let lx = -0.85; lx <= 0.85; lx += 0.42) {
      addBox(group, ub, p.teakMat, 0.14, height - 2.4, 0.26, lx, height * 0.5 + 1.4, side * (hd + 0.28));
    }
    addBox(group, ub, accentMat, 0.18, height + 0.6, 0.18, 0, height * 0.5 + 0.6, side * (hd + 0.42));
  }

  // Ground-Floor Recessed See-Through Glass Lobby + Sleek Portico Canopy
  for (const side of [-1, 1]) {
    addBox(group, ub, p.lobbyWarmGlowMat, width * 0.48, 2.6, 0.25, 0, 1.55, side * (hd - 0.02));
    const lg = addBox(group, ub, p.lobbyClearGlassMat, width * 0.52, 2.8, 0.14, 0, 1.65, side * (hd + 0.10));
    lg.renderOrder = 2;
    addBox(group, ub, p.charcoalMat, width * 0.60, 0.30, 2.0, 0, 3.18, side * (hd + 0.88));
    addBox(group, ub, p.teakMat, width * 0.56, 0.08, 1.82, 0, 3.00, side * (hd + 0.88));
    addBox(group, ub, p.warmLedMat, width * 0.62, 0.10, 2.06, 0, 3.36, side * (hd + 0.88));
  }

  // Staggered Cantilevered 3D Balconies with Transparent Glass Railings & Planters (front, back & sides)
  const floorH = 3.5;
  const floors = Math.max(1, Math.floor((height - 1.0) / floorH));
  for (let f = 1; f <= floors; f++) {
    const fy = f * floorH;
    if (fy >= height - 0.6) break;
    const shift = f % 2 === 0 ? 0.35 : -0.35;
    // Wrap-around dark horizontal slab band
    addBox(group, ub, p.slateMat, width + 0.55, 0.24, depth + 0.55, 0, fy, 0);

    for (const side of [-1, 1]) {
      for (const bxSign of [-1, 1]) {
        const bx = bxSign * width * 0.28 + shift * 0.45;
        const bw = width * 0.30;
        const bz = side * (hd + 0.68);
        addBox(group, ub, p.charcoalMat, bw, 0.22, 1.38, bx, fy, bz);
        addBox(group, ub, p.teakMat, bw - 0.12, 0.06, 1.24, bx, fy - 0.12, bz);
        // Transparent glass balcony railing + slim black aluminum handrail
        const glassR = addBox(group, ub, p.balconyGlassMat, bw - 0.1, 0.86, 0.06, bx, fy + 0.52, side * (hd + 1.32));
        glassR.renderOrder = 2;
        addBox(group, ub, p.charcoalMat, bw, 0.08, 0.09, bx, fy + 0.96, side * (hd + 1.32));
        // Sliding glass balcony door + green planter strip
        addBox(group, ub, p.windowDarkMat, bw * 0.72, 2.25, 0.14, bx, fy + 1.28, side * (hd + 0.04));
        addBox(group, ub, p.foliageLightMat, bw * 0.44, 0.42, 0.34, bx - bxSign * bw * 0.22, fy + 0.32, side * (hd + 1.08));
      }
      // Side elevation sleek glass window & mini planter balcony
      const sx = side * (hw + 0.48);
      addBox(group, ub, p.charcoalMat, 0.95, 0.2, depth * 0.42, sx, fy, shift * 0.9);
      const sGlass = addBox(group, ub, p.balconyGlassMat, 0.06, 0.82, depth * 0.40, side * (hw + 0.92), fy + 0.50, shift * 0.9);
      sGlass.renderOrder = 2;
      addBox(group, ub, p.charcoalMat, 0.09, 0.07, depth * 0.42, side * (hw + 0.92), fy + 0.92, shift * 0.9);
      addBox(group, ub, p.windowDarkMat, 0.14, 2.1, depth * 0.34, side * (hw + 0.04), fy + 1.22, shift * 0.9);
    }
  }

  // Modern Rooftop: LED Parapet, Illuminated Nameboard, Pergola Lounge, Overhead Tank & Solar Panels
  addBox(group, ub, p.charcoalMat, width + 0.5, 0.65, depth + 0.5, 0, height + 0.32, 0);
  addBox(group, ub, accentMat, width + 0.6, 0.18, depth + 0.6, 0, height + 0.70, 0);
  // Sleek pergola beams on roof
  addBox(group, ub, p.charcoalMat, 0.26, 2.4, 0.26, -width * 0.22, height + 1.5, depth * 0.18);
  addBox(group, ub, p.charcoalMat, 0.26, 2.4, 0.26, width * 0.22, height + 1.5, depth * 0.18);
  addBox(group, ub, p.charcoalMat, 0.26, 2.4, 0.26, -width * 0.22, height + 1.5, depth * 0.36);
  addBox(group, ub, p.charcoalMat, 0.26, 2.4, 0.26, width * 0.22, height + 1.5, depth * 0.36);
  for (let px = -width * 0.24; px <= width * 0.24; px += 0.95) {
    addBox(group, ub, p.teakMat, 0.16, 0.14, depth * 0.24, px, height + 2.72, depth * 0.27);
  }
  addOverheadTank(group, p, -width * 0.28, height + 0.45, -depth * 0.26);
  addSolarArray(group, p, width * 0.18, height + 0.45, -depth * 0.22, 2);

  const [rTitle, rSub] = RESIDENCY_NAMES[idx];
  const rTex = textures.createShopSignTexture(rTitle, rSub, '#0f172a', `#${accentHex.toString(16).padStart(6, '0')}`);
  const rSignMat = new THREE.MeshBasicMaterial({ map: rTex });
  for (const side of [-1, 1]) {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.68, 1.15, 0.14),
      [p.charcoalMat, p.charcoalMat, p.charcoalMat, p.charcoalMat, rSignMat, p.charcoalMat],
    );
    b.position.set(0, height + 0.32, side * (hd + 0.35));
    if (side < 0) b.rotation.y = Math.PI;
    group.add(b);
  }

  freezeChildren(group);
  return group;
}

// ============================================================================
// 3. MODERN INDIAN G+2 COMMERCIAL PLAZA / BUILDER FLOOR (Exact 13.4 × 11.4 footprint!)
//    Leaves front counter at z = 7.15 & merchandise clusters completely unobstructed.
// ============================================================================
export function buildModernIndianPlazaShell(
  group: THREE.Group,
  title: string,
  subtitle: string,
  wallHex: number,
  signBgHex: string,
  signAccentHex: string,
  awningHex: number,
  textures: ProceduralTextureSet,
  bulbMat: THREE.MeshStandardMaterial,
): void {
  const p = getPool(textures);
  const ub = p.unitBox;

  const tintWallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(wallHex).lerp(new THREE.Color(0xf4efe6), 0.52),
    normalMap: textures.facadeNormal,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.64,
    metalness: 0.05,
  });
  const acpAccentMat = new THREE.MeshStandardMaterial({
    color: awningHex,
    roughness: 0.34,
    metalness: 0.52,
  });

  // Ground granite plinth + sleek G+2 modern structural block (13.4 × 10.6 × 11.4)
  addBox(group, ub, p.graniteMat, 14.2, 0.48, 12.2, 0, 0.24, 0);
  addBox(group, ub, tintWallMat, 13.4, 10.6, 11.4, 0, 5.3, 0, true);

  // Dark granite ground-floor showroom piers + crisp vertical charcoal edge frames
  for (const px of [-6.5, -5.0, 5.0, 6.5]) {
    addBox(group, ub, p.graniteMat, 0.72, 3.6, 0.72, px, 1.8, 5.55);
  }
  for (const px of [-6.68, 6.68]) {
    for (const pz of [-5.68, 5.68]) {
      addBox(group, ub, p.charcoalMat, 0.56, 10.9, 0.56, px, 5.45, pz);
    }
  }

  // Recessed glowing frameless showroom shopfront (z = 5.45)
  addBox(group, ub, p.lobbyWarmGlowMat, 9.2, 2.85, 0.22, 0, 1.72, 5.54);
  const shopGlass = addBox(group, ub, p.lobbyClearGlassMat, 9.6, 3.05, 0.14, 0, 1.80, 5.72);
  shopGlass.renderOrder = 2;
  addBox(group, ub, p.charcoalMat, 10.2, 0.42, 0.46, 0, 3.42, 5.76);

  // Sleek cantilevered ACP showroom canopy + teakwood soffit + recessed LED line (keeps counter at z=7.15 open!)
  addBox(group, ub, p.charcoalMat, 12.8, 0.28, 2.85, 0, 3.45, 7.05, true);
  addBox(group, ub, p.teakMat, 12.4, 0.08, 2.6, 0, 3.28, 7.05);
  addBox(group, ub, acpAccentMat, 12.9, 0.16, 2.92, 0, 3.64, 7.05);
  addBox(group, ub, bulbMat, 12.6, 0.09, 0.10, 0, 3.36, 8.46);

  // 2 Modern Upper Builder Floors (y = 3.9..10.6): staggered glass-railing balconies + teakwood HPL louvers + CNC jaali
  for (const [fy, shift] of [
    [4.15, -0.55],
    [7.45, 0.55],
  ] as const) {
    addBox(group, ub, p.slateMat, 13.9, 0.24, 11.9, 0, fy, 0);
    // Projecting contemporary front balcony with transparent glass railing & planters
    const bx = shift;
    addBox(group, ub, p.charcoalMat, 7.6, 0.22, 1.55, bx, fy + 0.05, 6.38);
    addBox(group, ub, p.teakMat, 7.4, 0.06, 1.40, bx, fy - 0.08, 6.38);
    const bGlass = addBox(group, ub, p.balconyGlassMat, 7.45, 0.88, 0.06, bx, fy + 0.56, 7.10);
    bGlass.renderOrder = 2;
    addBox(group, ub, p.charcoalMat, 7.62, 0.08, 0.09, bx, fy + 1.00, 7.10);
    addBox(group, ub, p.foliageLightMat, 1.45, 0.42, 0.36, bx - 2.8, fy + 0.34, 6.84);
    addBox(group, ub, p.foliageMat, 1.45, 0.42, 0.36, bx + 2.8, fy + 0.34, 6.84);
    // Sliding glass balcony windows behind railing
    for (const wx of [bx - 2.1, bx + 2.1]) {
      addBox(group, ub, p.windowDarkMat, 2.45, 2.25, 0.16, wx, fy + 1.32, 5.68);
    }
    // Side vertical teakwood louver bay & glowing CNC jaali strip
    const lxBase = -shift * 8.2;
    addBox(group, ub, p.jaaliMat, 2.1, 2.75, 0.22, lxBase, fy + 1.55, 5.74);
    for (let k = -0.8; k <= 0.8; k += 0.32) {
      addBox(group, ub, p.teakMat, 0.10, 2.75, 0.32, lxBase + k, fy + 1.55, 5.80);
    }
    // Side elevation windows & compact split-AC outdoor condenser units
    for (const sx of [-6.74, 6.74]) {
      addBox(group, ub, p.windowDarkMat, 0.16, 1.95, 2.6, sx, fy + 1.42, 1.6);
      addBox(group, ub, p.windowDarkMat, 0.16, 1.95, 2.6, sx, fy + 1.42, -2.4);
      addBox(group, ub, p.aluMat, 0.38, 0.62, 0.92, sx + (sx > 0 ? 0.22 : -0.22), fy + 0.65, -4.1);
      addBox(group, ub, p.charcoalMat, 0.08, 0.42, 0.42, sx + (sx > 0 ? 0.42 : -0.42), fy + 0.65, -4.1);
    }
  }

  // Modern Rooftop: LED Parapet, Glass-Fronted Lift Mumty/Barsati, Ribbed Water Tank, Solar Panels & DTH Dish
  addBox(group, ub, p.charcoalMat, 14.0, 0.32, 12.0, 0, 10.68, 0);
  addBox(group, ub, p.warmLedMat, 14.1, 0.12, 12.1, 0, 10.90, 0);
  for (const [px, pz, sx, sz] of [
    [0, -5.7, 13.6, 0.32],
    [0, 5.7, 13.6, 0.32],
    [-6.72, 0, 0.32, 11.6],
    [6.72, 0, 0.32, 11.6],
  ]) {
    addBox(group, ub, p.slateMat, sx, 0.68, sz, px, 11.18, pz);
  }
  // Contemporary glass-fronted stairhead mumty
  addBox(group, ub, p.ivoryMat, 3.6, 2.35, 3.4, 3.4, 11.88, -2.5);
  addBox(group, ub, p.windowDarkMat, 2.4, 1.75, 0.16, 3.4, 11.95, -0.76);
  addBox(group, ub, p.charcoalMat, 4.1, 0.24, 3.9, 3.4, 13.12, -2.5);
  // Overhead water tank + angled solar panels + compact DTH dish
  addOverheadTank(group, p, -3.9, 10.8, -2.8);
  addSolarArray(group, p, -0.4, 10.8, 1.8, 3);
  const mast = new THREE.Mesh(p.unitCyl, p.charcoalMat);
  mast.scale.set(0.09, 1.15, 0.09);
  mast.position.set(4.5, 13.65, -2.6);
  const dish = new THREE.Mesh(p.unitCone, p.aluMat);
  dish.scale.set(1.05, 0.24, 1.05);
  dish.position.set(4.5, 14.2, -2.6);
  dish.rotation.x = Math.PI * 0.72;
  group.add(mast, dish);

  // Crisp Backlit 3D ACP Fascia Signboard above rooftop parapet (readable from across the street)
  const signTex = textures.createShopSignTexture(title, subtitle, signBgHex, signAccentHex);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.72,
    roughness: 0.28,
  });
  addBox(group, ub, p.charcoalMat, 11.8, 2.35, 0.36, 0, 11.65, 6.08);
  addBox(group, ub, signMat, 11.4, 2.02, 0.42, 0, 11.65, 6.12);
  // Slim secondary glowing fascia strip right on the ground-floor canopy edge
  const miniSign = addBox(group, ub, signMat, 8.8, 0.72, 0.14, 0, 3.92, 8.46);
  miniSign.receiveShadow = false;
}

// ============================================================================
// 4. ENHANCE PEGASSI TOWER INTO FLAGSHIP MODERN INDIAN LANDMARK
// ============================================================================
export function enhancePegassiTowerIndian(towerGroup: THREE.Group, textures: ProceduralTextureSet): void {
  const p = getPool(textures);
  const ub = p.unitBox;
  // Lush sky-garden planter greenery wrapping the mid-tower setback terrace (y = 43.3)
  for (const side of [-1, 1]) {
    addBox(towerGroup, ub, p.foliageMat, 18.6, 1.15, 1.1, 0, 43.9, side * 9.1);
    addBox(towerGroup, ub, p.foliageLightMat, 1.1, 1.15, 18.6, side * 9.1, 43.9, 0);
  }
  // Vertical subtle Indian tricolor architectural light fins on penthouse shaft
  for (const side of [-1, 1]) {
    const z = side * 7.55;
    addBox(towerGroup, ub, p.saffronLedMat, 0.24, 15.2, 0.24, -2.4, 51.0, z);
    addBox(towerGroup, ub, p.warmLedMat, 0.24, 15.2, 0.24, 0, 51.0, z);
    addBox(towerGroup, ub, p.greenLedMat, 0.24, 15.2, 0.24, 2.4, 51.0, z);
  }
  // Flagship illuminated upper crown badge
  const tex = textures.createShopSignTexture('BHARAT ICON · PEGASSI', 'NEW INDIA SKYLINE HQ', '#090d16', '#f97316');
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  for (const side of [-1, 1]) {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 2.1, 0.18),
      [p.charcoalMat, p.charcoalMat, p.charcoalMat, p.charcoalMat, mat, p.charcoalMat],
    );
    b.position.set(0, 58.9, side * 7.88);
    if (side < 0) b.rotation.y = Math.PI;
    towerGroup.add(b);
  }
}

// ============================================================================
// 5. OUTER MODERN INDIAN SKYLINE RING (strict collider & road keep-out check!)
// ============================================================================
export function addModernIndianSkylineRing(
  scene: THREE.Object3D,
  textures: ProceduralTextureSet,
  glassMat: THREE.MeshStandardMaterial,
  emissiveMat: THREE.MeshStandardMaterial,
  colliders: ColliderBox[],
): void {
  const candidates: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    kind: 'tower' | 'residency';
    accent: number;
    style: number;
  }> = [
    { x: -19, z: -116, w: 14, d: 14, h: 40, kind: 'tower', accent: 0xf97316, style: 0 },
    { x: 19, z: -116, w: 14, d: 14, h: 46, kind: 'tower', accent: 0x38bdf8, style: 1 },
    { x: 57, z: -116, w: 14, d: 14, h: 34, kind: 'residency', accent: 0xfbbf24, style: 0 },
    { x: -57, z: -116, w: 14, d: 14, h: 28, kind: 'residency', accent: 0x10b981, style: 1 },
    { x: -19, z: 122, w: 14, d: 14, h: 22, kind: 'residency', accent: 0x38bdf8, style: 2 },
    { x: 19, z: 122, w: 14, d: 14, h: 26, kind: 'tower', accent: 0x22c55e, style: 2 },
  ];

  const roadLines = [-76, -38, 0, 38, 76];
  const isClear = (x: number, z: number, hw: number, hd: number): boolean => {
    const pad = 2.8;
    // Keep clear of main avenues
    for (const r of roadLines) {
      if (Math.abs(x - r) < hw + 7.2 || Math.abs(z - r) < hd + 7.2) return false;
    }
    // Keep clear of existing airport/railway/village/ocean corridors
    if (x < -88 || x > 92) return false;
    for (const c of colliders) {
      if (x + hw + pad > c.minX && x - hw - pad < c.maxX && z + hd + pad > c.minZ && z - hd - pad < c.maxZ) {
        return false;
      }
    }
    return true;
  };

  for (const item of candidates) {
    const hw = item.w * 0.52;
    const hd = item.d * 0.52;
    if (!isClear(item.x, item.z, hw, hd)) continue;
    const grp =
      item.kind === 'tower'
        ? createModernIndianGlassTower(item.w, item.d, item.h, item.accent, item.style, textures, glassMat)
        : createModernIndianLuxuryResidency(item.w, item.d, item.h, item.accent, item.style, textures, emissiveMat);
    grp.position.set(item.x, 0, item.z);
    scene.add(grp);
    colliders.push({
      minX: item.x - hw,
      maxX: item.x + hw,
      minZ: item.z - hd,
      maxZ: item.z + hd,
      label: item.kind === 'tower' ? 'Modern Indian Tower' : 'Modern Residency',
    });
  }
}
