import * as THREE from 'three';
import { getIndianMonumentMaterials } from './indianMonumentsPBR';

function makeArchWallShape(width: number, height: number, archW: number, archH: number): THREE.Shape {
  const hw = width * 0.5;
  const ahw = archW * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(-ahw, 0);
  s.lineTo(-ahw, archH * 0.56);
  // Pointed Indo-Saracenic four-centered arch vault
  s.quadraticCurveTo(-ahw, archH * 0.92, 0, archH);
  s.quadraticCurveTo(ahw, archH * 0.92, ahw, archH * 0.56);
  s.lineTo(ahw, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, height);
  s.lineTo(-hw, height);
  s.closePath();
  return s;
}

function makeOnionDomeGeo(radius: number, height: number, segs = 24): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(radius * 0.86, 0),
    new THREE.Vector2(radius * 0.96, height * 0.14),
    new THREE.Vector2(radius * 1.1, height * 0.34),
    new THREE.Vector2(radius * 1.02, height * 0.54),
    new THREE.Vector2(radius * 0.78, height * 0.74),
    new THREE.Vector2(radius * 0.42, height * 0.88),
    new THREE.Vector2(radius * 0.14, height * 0.96),
    new THREE.Vector2(0.01, height),
  ];
  return new THREE.LatheGeometry(pts, segs);
}

function makeShikharaGeo(baseR: number, height: number, segs = 8): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(baseR, 0),
    new THREE.Vector2(baseR * 0.96, height * 0.22),
    new THREE.Vector2(baseR * 0.84, height * 0.48),
    new THREE.Vector2(baseR * 0.62, height * 0.72),
    new THREE.Vector2(baseR * 0.34, height * 0.9),
    new THREE.Vector2(baseR * 0.12, height),
  ];
  return new THREE.LatheGeometry(pts, segs);
}

function buildChhatri(
  radius: number,
  colH: number,
  stoneMat: THREE.Material,
  domeMat: THREE.Material,
  goldMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.06, radius * 1.12, 0.22, 8), stoneMat);
  base.position.y = 0.11;
  g.add(base);
  const count = 8;
  const colGeo = new THREE.CylinderGeometry(radius * 0.075, radius * 0.095, colH, 6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, stoneMat);
    col.position.set(Math.cos(a) * radius * 0.76, 0.22 + colH * 0.5, Math.sin(a) * radius * 0.76);
    g.add(col);
  }
  const eave = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.98, radius * 1.28, 0.24, 8), stoneMat);
  eave.position.y = 0.22 + colH + 0.1;
  const dome = new THREE.Mesh(makeOnionDomeGeo(radius * 0.84, radius * 1.28, 16), domeMat);
  dome.position.y = 0.22 + colH + 0.18;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.1, radius * 0.65, 8), goldMat);
  finial.position.y = 0.22 + colH + 0.18 + radius * 1.28 + radius * 0.28;
  g.add(eave, dome, finial);
  return g;
}

function addLanternPost(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  darkMat: THREE.Material,
  glowMat: THREE.Material,
): void {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.55, 8), darkMat);
  base.position.set(x, y + 0.275, z);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), glowMat);
  bulb.position.set(x, y + 0.62, z);
  parent.add(base, bulb);
}

function addGroundUplight(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  darkMat: THREE.Material,
  glowMat: THREE.Material,
): void {
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.12, 8), darkMat);
  housing.position.set(x, y + 0.06, z);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 8), glowMat);
  lens.position.set(x, y + 0.13, z);
  parent.add(housing, lens);
}

export interface UltraMonumentsResult {
  indiaGateFlame: THREE.Mesh;
}

/**
 * Builds 21 real-life-textured Indian state monuments using shared 1024px multi-channel
 * PBR materials (Makrana marble + pietra dura, Agra red sandstone, Dholpur buff,
 * Jaipur pink jharokhas, Kharodi basalt, Deccan stucco, 24K fluted gold leaf,
 * painted Dravidian gopurams, khondalite, riveted steel & terracotta brick).
 * Preserves all exact original coordinates & colliders.
 */
export function buildUltraIndianMonuments(
  scene: THREE.Object3D,
  colliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number; label?: string }>,
): UltraMonumentsResult {
  const M = getIndianMonumentMaterials(8);
  const marbleMat = M.marble;
  const chevronMat = M.marbleChevron;
  const sandstoneMat = M.buffSandstone;
  const redSandstoneMat = M.redSandstone;
  const darkTrimMat = M.darkTrim;
  const basaltMat = M.kharodiBasalt;
  const charminarMat = M.deccanStucco;
  const hawaMat = M.pinkJaipur;
  const hawaTrimMat = M.jaipurWhiteTrim;
  const goldMat = M.goldLeaf;
  const bronzeMat = M.patinatedBronze;
  const steelMat = M.rivetedSteel;
  const darkSteelMat = M.darkSteel;
  const waterMat = M.reflectingWater;
  const archVoidMat = M.archVoid;
  const lanternGlowMat = M.lanternGlow;
  const floodGlowMat = M.floodlightGlow;
  const flameMat = M.flameMat;

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62 });
  const teaMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.86 });
  const cascadeMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.48,
    roughness: 0.16,
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. INDIA GATE — Delhi NCR Central Plaza (0, 0, -22)
  // ═══════════════════════════════════════════════════════════════════════════
  const ig = new THREE.Group();
  const igPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.45, 4.6), redSandstoneMat);
  igPlinth.position.y = 0.22;
  igPlinth.receiveShadow = true;
  ig.add(igPlinth);

  const igShape = makeArchWallShape(9.0, 12.2, 4.2, 9.2);
  const igBodyGeo = new THREE.ExtrudeGeometry(igShape, {
    depth: 2.8,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  igBodyGeo.translate(0, 0.42, -1.4);
  const igBody = new THREE.Mesh(igBodyGeo, sandstoneMat);
  igBody.castShadow = true;
  igBody.receiveShadow = true;
  ig.add(igBody);

  for (const sx of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 11.4, 3.35), darkTrimMat);
    pil.position.set(sx * 4.35, 6.1, 0);
    const sideArch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.8, 1.35), archVoidMat);
    sideArch.position.set(sx * 4.55, 3.4, 0);
    const sideCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.65), darkTrimMat);
    sideCap.position.set(sx * 4.55, 5.45, 0);
    ig.add(pil, sideArch, sideCap);
  }

  const igBelt = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.55, 3.35), darkTrimMat);
  igBelt.position.y = 10.6;
  const igFrieze = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.9, 3.5), redSandstoneMat);
  igFrieze.position.y = 12.15;
  const igCrown = new THREE.Mesh(new THREE.BoxGeometry(10.35, 0.65, 3.8), sandstoneMat);
  igCrown.position.y = 13.0;
  const igAttic = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.85, 2.75), darkTrimMat);
  igAttic.position.y = 13.7;
  ig.add(igBelt, igFrieze, igCrown, igAttic);

  const igBowl = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.65, 0.12),
      new THREE.Vector2(1.05, 0.58),
      new THREE.Vector2(0.92, 0.78),
    ], 16),
    bronzeMat,
  );
  igBowl.position.y = 14.12;
  const igFlame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 10), flameMat);
  igFlame.position.y = 15.35;
  ig.add(igBowl, igFlame);

  // Amar Jawan Jyoti marble memorial pedestal + inverted rifle monument
  const ajBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.36, 2.4), marbleMat);
  ajBase.position.set(0, 0.6, 0);
  const ajBlock = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.15), darkSteelMat);
  ajBlock.position.set(0, 1.12, 0);
  const ajRifle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.82, 8), bronzeMat);
  ajRifle.position.set(0, 1.85, 0);
  const ajHelmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), bronzeMat);
  ajHelmet.position.set(0, 2.22, 0);
  const ajFlame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 8), flameMat);
  ajFlame.position.set(0, 1.72, 0.42);
  ig.add(ajBase, ajBlock, ajRifle, ajHelmet, ajFlame);

  for (const [lx, lz] of [[-5.1, -1.7], [5.1, -1.7], [-5.1, 1.7], [5.1, 1.7]]) {
    addLanternPost(ig, lx, 0.45, lz, darkTrimMat, lanternGlowMat);
  }
  for (const ux of [-3.1, 0, 3.1]) {
    addGroundUplight(ig, ux, 0.45, 2.05, darkSteelMat, floodGlowMat);
    addGroundUplight(ig, ux, 0.45, -2.05, darkSteelMat, floodGlowMat);
  }
  ig.position.set(0, 0, -22);
  scene.add(ig);
  colliders.push(
    { minX: -4.4, maxX: -2.0, minZ: -23.4, maxZ: -20.6, label: 'India Gate Pillar' },
    { minX: 2.0, maxX: 4.4, minZ: -23.4, maxZ: -20.6, label: 'India Gate Pillar' },
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. TAJ MAHAL & DARWAZA-E-RAUZA — Agra / UP Sector (244, 0, -30)
  // ═══════════════════════════════════════════════════════════════════════════
  const taj = new THREE.Group();
  const tajTerrace = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.45, 15.4), redSandstoneMat);
  tajTerrace.position.y = 0.22;
  tajTerrace.receiveShadow = true;
  const tajPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.35, 11.6), marbleMat);
  tajPlinth.position.y = 1.12;
  tajPlinth.receiveShadow = true;
  const tajPlinthTrim = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.24, 12.0), chevronMat);
  tajPlinthTrim.position.y = 1.82;
  taj.add(tajTerrace, tajPlinth, tajPlinthTrim);

  // Charbagh marble reflecting pool + central raised lotus platform
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 8.6), marbleMat);
  poolRim.position.set(0, 0.08, 12.1);
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.13, 7.8), waterMat);
  poolWater.position.set(0, 0.15, 12.1);
  const poolIsland = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 1.9), marbleMat);
  poolIsland.position.set(0, 0.17, 12.1);
  taj.add(poolRim, poolWater, poolIsland);

  // Darwaza-e-Rauza (Great Red Sandstone Entrance Gateway facing Taj)
  const darwaza = new THREE.Group();
  const dwGeo = new THREE.ExtrudeGeometry(makeArchWallShape(9.4, 5.4, 3.6, 4.0), {
    depth: 1.9,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  dwGeo.translate(0, 0, -0.95);
  const dwBody = new THREE.Mesh(dwGeo, redSandstoneMat);
  dwBody.castShadow = true;
  dwBody.receiveShadow = true;
  const dwTrim = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.3, 2.2), marbleMat);
  dwTrim.position.y = 5.45;
  darwaza.add(dwBody, dwTrim);
  for (let cx = -3.2; cx <= 3.2; cx += 1.6) {
    const miniDome = new THREE.Mesh(makeOnionDomeGeo(0.42, 0.65, 10), marbleMat);
    miniDome.position.set(cx, 5.65, 0);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), goldMat);
    fin.position.set(cx, 6.42, 0);
    darwaza.add(miniDome, fin);
  }
  darwaza.position.set(0, 0, 17.8);
  taj.add(darwaza);

  // Main marble mausoleum cube with beveled chamfer corners
  const tajBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 7.2), marbleMat);
  tajBody.position.y = 4.45;
  tajBody.castShadow = true;
  tajBody.receiveShadow = true;
  taj.add(tajBody);

  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    const pishtaq = new THREE.Mesh(new THREE.BoxGeometry(3.85, 6.05, 0.54), marbleMat);
    pishtaq.position.set(0, 4.85, 3.68);
    pishtaq.castShadow = true;
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.32, 0.58), chevronMat);
    frameTop.position.set(0, 7.75, 3.7);
    const iwanVoid = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.75, 0.22), archVoidMat);
    iwanVoid.position.set(0, 3.9, 3.86);
    const iwanArch = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.17, 0.22, 18, 1, false, 0, Math.PI), archVoidMat);
    iwanArch.rotation.z = Math.PI / 2;
    iwanArch.rotation.y = Math.PI / 2;
    iwanArch.position.set(0, 5.75, 3.86);
    for (const nx of [-2.45, 2.45]) {
      for (const ny of [3.2, 5.2]) {
        const niche = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.16), archVoidMat);
        niche.position.set(nx, ny, 3.6);
        face.add(niche);
      }
    }
    for (const gx of [-1.92, 1.92]) {
      const gul = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7.45, 8), marbleMat);
      gul.position.set(gx, 5.6, 3.9);
      const gCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), goldMat);
      gCap.position.set(gx, 9.45, 3.9);
      face.add(gul, gCap);
    }
    face.add(pishtaq, frameTop, iwanVoid, iwanArch);
    face.rotation.y = (i * Math.PI) / 2;
    taj.add(face);
  }

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.68, 1.95, 28), marbleMat);
  drum.position.y = 7.92;
  drum.castShadow = true;
  const drumCollar = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 8, 28), chevronMat);
  drumCollar.rotation.x = Math.PI / 2;
  drumCollar.position.y = 8.88;
  const mainDome = new THREE.Mesh(makeOnionDomeGeo(2.7, 4.18, 28), marbleMat);
  mainDome.position.y = 8.75;
  mainDome.castShadow = true;
  const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.65, 14), marbleMat);
  lotus.rotation.x = Math.PI;
  lotus.position.y = 12.75;
  const kalash = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.05, 10), goldMat);
  kalash.position.y = 13.85;
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 14, Math.PI * 1.4), goldMat);
  crescent.position.y = 14.95;
  taj.add(drum, drumCollar, mainDome, lotus, kalash, crescent);

  for (const [cx, cz] of [[-2.35, -2.35], [2.35, -2.35], [-2.35, 2.35], [2.35, 2.35]]) {
    const ch = buildChhatri(0.92, 1.25, marbleMat, marbleMat, goldMat);
    ch.position.set(cx, 7.05, cz);
    taj.add(ch);
  }

  for (const [mx, mz] of [[-5.05, -5.05], [5.05, -5.05], [-5.05, 5.05], [5.05, 5.05]]) {
    const minar = new THREE.Group();
    const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.65, 8), marbleMat);
    mBase.position.y = 0.32;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 8.6, 16), marbleMat);
    shaft.position.y = 4.65;
    shaft.castShadow = true;
    minar.add(mBase, shaft);
    for (const [by, br] of [[3.2, 0.66], [5.9, 0.56], [8.5, 0.48]]) {
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 0.85, 0.24, 12), marbleMat);
      balc.position.y = by;
      const band = new THREE.Mesh(new THREE.TorusGeometry(br * 0.94, 0.04, 6, 12), chevronMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = by + 0.14;
      minar.add(balc, band);
    }
    const mTop = buildChhatri(0.42, 0.85, marbleMat, marbleMat, goldMat);
    mTop.position.y = 8.65;
    minar.add(mTop);
    minar.position.set(mx, 1.8, mz);
    taj.add(minar);
  }

  // Plinth dusk floodlights
  for (const [fx, fz] of [[-4.0, 5.2], [0, 5.2], [4.0, 5.2], [-5.2, 0], [5.2, 0], [-4.0, -5.2], [4.0, -5.2]]) {
    addGroundUplight(taj, fx, 1.8, fz, darkSteelMat, floodGlowMat);
  }

  taj.position.set(244, 0, -30);
  scene.add(taj);
  colliders.push({ minX: 238.2, maxX: 249.8, minZ: -35.8, maxZ: -24.2, label: 'Taj Mahal Plinth' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. HAWA MAHAL — Jaipur / Rajasthan (-63, 0, 20)
  // ═══════════════════════════════════════════════════════════════════════════
  const hawa = new THREE.Group();
  const hwBase = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.5, 10.4), hawaTrimMat);
  hwBase.position.y = 0.25;
  hawa.add(hwBase);

  const tiers: Array<[number, number, number, number]> = [
    [0.5, 2.35, 3.0, 9.6],
    [3.5, 2.12, 2.8, 8.6],
    [6.3, 1.9, 2.6, 7.2],
    [8.9, 1.65, 2.3, 5.2],
    [11.2, 1.4, 2.0, 3.2],
  ];
  tiers.forEach(([y, w, h, d], idx) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hawaMat);
    body.position.y = y + h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    const chhajja = new THREE.Mesh(new THREE.BoxGeometry(w + 0.48, 0.16, d + 0.36), hawaTrimMat);
    chhajja.position.y = y + h;
    hawa.add(body, chhajja);

    const bays = Math.max(1, 5 - idx);
    for (let b = 0; b < bays; b++) {
      const bz = bays === 1 ? 0 : -d * 0.34 + (b / (bays - 1)) * d * 0.68;
      const bay = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, h * 0.72, 6), hawaMat);
      bay.position.set(w * 0.52, y + h * 0.45, bz);
      const bayRoof = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
        hawaTrimMat,
      );
      bayRoof.scale.set(0.85, 0.62, 1.05);
      bayRoof.position.set(w * 0.52, y + h * 0.82, bz);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), goldMat);
      finial.position.set(w * 0.52, y + h * 0.82 + 0.42, bz);
      hawa.add(bay, bayRoof, finial);
    }
  });
  const hwCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    hawaTrimMat,
  );
  hwCrown.scale.set(0.75, 0.9, 1.35);
  hwCrown.position.y = 13.2;
  const hwSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 8), goldMat);
  hwSpire.position.y = 14.3;
  hawa.add(hwCrown, hwSpire);
  for (const uz of [-3.6, 0, 3.6]) {
    addGroundUplight(hawa, 2.0, 0, uz, darkTrimMat, floodGlowMat);
  }
  hawa.position.set(-63, 0, 20);
  scene.add(hawa);
  colliders.push({ minX: -64.2, maxX: -61.8, minZ: 15.2, maxZ: 24.8, label: 'Hawa Mahal' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CHARMINAR — Hyderabad / Telangana (172, 0, 188)
  // ═══════════════════════════════════════════════════════════════════════════
  const cm = new THREE.Group();
  const cmPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 6.8), darkTrimMat);
  cmPlinth.position.y = 0.22;
  cm.add(cmPlinth);

  const cmRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.65, 5.6), charminarMat);
  cmRoof.position.y = 5.45;
  cmRoof.castShadow = true;
  const cmParapet = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.55, 5.95), marbleMat);
  cmParapet.position.y = 6.5;
  cm.add(cmRoof, cmParapet);

  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    const archWall = new THREE.Mesh(
      new THREE.ExtrudeGeometry(makeArchWallShape(5.5, 4.4, 2.7, 3.6), { depth: 0.72, bevelEnabled: false }),
      charminarMat,
    );
    archWall.position.set(0, 0.45, 2.08);
    archWall.castShadow = true;
    for (let a = -1; a <= 1; a++) {
      const miniArch = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.16), archVoidMat);
      miniArch.position.set(a * 1.45, 5.45, 2.82);
      face.add(miniArch);
    }
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14), marbleMat);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(0, 4.35, 2.82);
    face.add(archWall, clock);
    face.rotation.y = (i * Math.PI) / 2;
    cm.add(face);
  }

  for (const [cx, cz] of [[-2.55, -2.55], [2.55, -2.55], [-2.55, 2.55], [2.55, 2.55]]) {
    const minar = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 10.6, 8), charminarMat);
    shaft.position.y = 5.5;
    shaft.castShadow = true;
    minar.add(shaft);
    for (const [by, br] of [[4.2, 0.74], [6.8, 0.68], [9.3, 0.64]]) {
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 0.85, 0.34, 8), marbleMat);
      balc.position.y = by;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(br * 0.96, 0.06, 6, 8), darkTrimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = by + 0.18;
      minar.add(balc, ring);
    }
    const dome = new THREE.Mesh(makeOnionDomeGeo(0.58, 1.35, 12), marbleMat);
    dome.position.y = 10.75;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.65, 8), goldMat);
    tip.position.y = 12.3;
    minar.add(dome, tip);
    minar.position.set(cx, 0.45, cz);
    cm.add(minar);
  }
  cm.position.set(172, 0, 188);
  scene.add(cm);
  colliders.push({ minX: 169.1, maxX: 174.9, minZ: 185.1, maxZ: 190.9, label: 'Charminar Monument' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. STATUE OF UNITY — Gujarat Waterfront (82, 0, 152)
  // ═══════════════════════════════════════════════════════════════════════════
  const sou = new THREE.Group();
  const souStep1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.8, 16), redSandstoneMat);
  souStep1.position.y = 0.4;
  const souPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.6, 3.6, 12), darkSteelMat);
  souPedestal.position.y = 2.6;
  const souRim = new THREE.Mesh(new THREE.TorusGeometry(2.88, 0.14, 8, 16), floodGlowMat);
  souRim.rotation.x = Math.PI / 2;
  souRim.position.y = 4.4;
  sou.add(souStep1, souPedestal, souRim);

  const robe = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(1.85, 0),
      new THREE.Vector2(1.55, 2.2),
      new THREE.Vector2(1.25, 4.6),
      new THREE.Vector2(1.42, 6.2),
      new THREE.Vector2(1.52, 8.8),
      new THREE.Vector2(1.85, 10.6),
      new THREE.Vector2(1.48, 11.4),
      new THREE.Vector2(0.55, 11.8),
    ], 18),
    bronzeMat,
  );
  robe.position.y = 4.45;
  robe.castShadow = true;

  // Viewing gallery chest recess glow
  const gallery = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.18), floodGlowMat);
  gallery.position.set(0, 13.0, 1.55);

  const shawl = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.34, 10, 16), bronzeMat);
  shawl.rotation.set(0.62, 0.25, 0.3);
  shawl.position.set(0, 13.7, 0.15);
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 5.2, 10), bronzeMat);
    arm.position.set(sx * 1.72, 12.1, 0);
    arm.rotation.z = sx * 0.08;
    sou.add(arm);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.9, 10), bronzeMat);
  neck.position.y = 16.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 14), bronzeMat);
  head.scale.set(0.88, 1.12, 0.94);
  head.position.y = 17.75;
  sou.add(robe, gallery, shawl, neck, head);
  sou.position.set(82, 0, 152);
  scene.add(sou);
  colliders.push({ minX: 78.6, maxX: 85.4, minZ: 148.6, maxZ: 155.4, label: 'Statue of Unity' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. HIMALAYAN SNOW PEAKS (J&K / Ladakh / Himachal ridge)
  // ═══════════════════════════════════════════════════════════════════════════
  for (const [px, pz, rad, h] of [
    [-58, -135, 16, 26],
    [-18, -137, 19, 34],
    [28, -136, 21, 38],
    [70, -134, 15, 25],
  ]) {
    const peak = new THREE.Group();
    const baseRock = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), rockMat);
    baseRock.position.y = h * 0.5;
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.46, h * 0.48, 8), snowMat);
    snowCap.position.y = h * 0.77;
    peak.add(baseRock, snowCap);
    peak.position.set(px, 0, pz);
    scene.add(peak);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. GOLDEN TEMPLE (HARMANDIR SAHIB) — Amritsar / Punjab (112, 0, -138)
  // ═══════════════════════════════════════════════════════════════════════════
  const gt = new THREE.Group();
  const gtParikrama = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.36, 22.5), marbleMat);
  gtParikrama.position.y = 0.18;
  gtParikrama.receiveShadow = true;
  const gtSarovar = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.14, 16.6), waterMat);
  gtSarovar.position.y = 0.34;
  const gtBridge = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.32, 7.8), marbleMat);
  gtBridge.position.set(0, 0.46, 5.4);
  for (const lx of [-1.25, 1.25]) {
    for (const lz of [3.2, 5.6, 8.0]) {
      addLanternPost(gt, lx, 0.62, lz, goldMat, lanternGlowMat);
    }
  }
  const deorhi = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 4.4, 2.5, 3.0), { depth: 1.4, bevelEnabled: false }),
    marbleMat,
  );
  deorhi.position.set(0, 0.36, 9.2);
  const deorhiDome = new THREE.Mesh(makeOnionDomeGeo(1.05, 1.65, 12), goldMat);
  deorhiDome.position.set(0, 4.75, 9.9);
  gt.add(gtParikrama, gtSarovar, gtBridge, deorhi, deorhiDome);

  const gtPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.72, 6.6), marbleMat);
  gtPlinth.position.y = 0.68;
  const gtLower = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.85, 4.8), marbleMat);
  gtLower.position.y = 1.95;
  gtLower.castShadow = true;
  const gtUpper = new THREE.Mesh(new THREE.BoxGeometry(4.65, 2.0, 4.65), goldMat);
  gtUpper.position.y = 3.88;
  gtUpper.castShadow = true;
  const gtEave = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.24, 5.35), goldMat);
  gtEave.position.y = 4.92;
  const gtDome = new THREE.Mesh(makeOnionDomeGeo(1.92, 2.95, 24), goldMat);
  gtDome.position.y = 5.02;
  gtDome.castShadow = true;
  const gtKalash = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.55, 10), goldMat);
  gtKalash.position.y = 8.45;
  gt.add(gtPlinth, gtLower, gtUpper, gtEave, gtDome, gtKalash);

  for (const [cx, cz] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) {
    const ch = buildChhatri(0.55, 0.75, goldMat, goldMat, goldMat);
    ch.position.set(cx, 5.0, cz);
    gt.add(ch);
  }
  gt.position.set(112, 0, -138);
  scene.add(gt);
  colliders.push({ minX: 108.8, maxX: 115.2, minZ: -141.2, maxZ: -134.8, label: 'Golden Temple Sanctum' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. GATEWAY OF INDIA — Mumbai Waterfront (96, 0, 0)
  // ═══════════════════════════════════════════════════════════════════════════
  const gw = new THREE.Group();
  const gwDeck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.36, 12.8), basaltMat);
  gwDeck.position.y = 0.18;
  gwDeck.receiveShadow = true;
  gw.add(gwDeck);

  const gwArchGeo = new THREE.ExtrudeGeometry(makeArchWallShape(9.8, 10.2, 4.6, 7.6), {
    depth: 3.6,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  gwArchGeo.translate(0, 0.34, -1.8);
  const gwBody = new THREE.Mesh(gwArchGeo, basaltMat);
  gwBody.rotation.y = Math.PI / 2;
  gwBody.castShadow = true;
  gwBody.receiveShadow = true;
  gw.add(gwBody);

  const gwBand = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 10.6), darkTrimMat);
  gwBand.position.y = 8.4;
  const gwCornice = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 10.9), basaltMat);
  gwCornice.position.y = 10.3;
  const gwDome = new THREE.Mesh(makeOnionDomeGeo(1.85, 2.75, 20), basaltMat);
  gwDome.position.y = 10.6;
  const gwFinial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 8), goldMat);
  gwFinial.position.y = 13.75;
  gw.add(gwBand, gwCornice, gwDome, gwFinial);

  for (const [tx, tz] of [[-1.75, -4.65], [1.75, -4.65], [-1.75, 4.65], [1.75, 4.65]]) {
    const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 11.4, 8), basaltMat);
    tShaft.position.set(tx, 6.0, tz);
    const tDome = new THREE.Mesh(makeOnionDomeGeo(0.56, 1.05, 10), darkTrimMat);
    tDome.position.set(tx, 11.65, tz);
    const tPin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 6), goldMat);
    tPin.position.set(tx, 12.9, tz);
    gw.add(tShaft, tDome, tPin);
  }
  for (const uz of [-3.5, 0, 3.5]) {
    addGroundUplight(gw, -2.5, 0.36, uz, darkSteelMat, floodGlowMat);
  }
  gw.position.set(96, 0, 0);
  scene.add(gw);
  colliders.push(
    { minX: 94.1, maxX: 97.9, minZ: -4.9, maxZ: -2.3, label: 'Gateway of India Pier' },
    { minX: 94.1, maxX: 97.9, minZ: 2.3, maxZ: 4.9, label: 'Gateway of India Pier' },
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. HOWRAH BRIDGE — Kolkata / West Bengal (136, 0, -54)
  // ═══════════════════════════════════════════════════════════════════════════
  const hb = new THREE.Group();
  for (const tx of [-16, 16]) {
    for (const tz of [-6.4, 6.4]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 16.5, 1.15), steelMat);
      pylon.position.set(tx, 8.7, tz);
      pylon.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), darkSteelMat);
      foot.position.set(tx, 0.7, tz);
      hb.add(pylon, foot);
    }
    for (const cy of [11.2, 14.0, 16.4]) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 13.8), steelMat);
      cross.position.set(tx, cy, 0);
      hb.add(cross);
    }
    const xb1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), darkSteelMat);
    xb1.position.set(tx, 12.6, 0);
    xb1.rotation.x = 0.88;
    const xb2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), darkSteelMat);
    xb2.position.set(tx, 12.6, 0);
    xb2.rotation.x = -0.88;
    hb.add(xb1, xb2);
    addLanternPost(hb, tx, 16.95, 6.4, darkSteelMat, lanternGlowMat);
    addLanternPost(hb, tx, 16.95, -6.4, darkSteelMat, lanternGlowMat);
  }
  for (const tz of [-6.4, 6.4]) {
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const x0 = -16 + (i / segs) * 32;
      const x1 = -16 + ((i + 1) / segs) * 32;
      const mx = (x0 + x1) * 0.5;
      const y0 = 16.2 - Math.abs(x0) * 0.16;
      const y1 = 16.2 - Math.abs(x1) * 0.16;
      const my = (y0 + y1) * 0.5;
      const len = Math.hypot(x1 - x0, y1 - y0);
      const chord = new THREE.Mesh(new THREE.BoxGeometry(len + 0.15, 0.65, 0.62), steelMat);
      chord.position.set(mx, my, tz);
      chord.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, my, 6), darkSteelMat);
      rod.position.set(mx, my * 0.5, tz);
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.28, my * 0.72, 0.28), steelMat);
      diag.position.set(mx, my * 0.64, tz);
      diag.rotation.z = i % 2 === 0 ? 0.42 : -0.42;
      hb.add(chord, rod, diag);
    }
  }
  hb.position.set(136, 0, -54);
  scene.add(hb);

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. VARANASI GANGA GHAT & KASHI VISHWANATH (181, 0, -22)
  // ═══════════════════════════════════════════════════════════════════════════
  const ghat = new THREE.Group();
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48 + s * 0.42, 18), sandstoneMat);
    step.position.set(-2.8 + s * 1.4, (0.48 + s * 0.42) * 0.5, 0);
    step.receiveShadow = true;
    ghat.add(step);
  }
  for (const sz of [-5.2, 5.2]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.4, 3.3), redSandstoneMat);
    base.position.set(2.8, 2.75, sz);
    base.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 3.6), goldMat);
    band.position.set(2.8, 4.45, sz);
    const shikhara = new THREE.Mesh(makeShikharaGeo(1.52, 5.2, 8), goldMat);
    shikhara.position.set(2.8, 4.55, sz);
    const amalaka = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 10), goldMat);
    amalaka.position.set(2.8, 9.85, sz);
    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 8), goldMat);
    kalash.position.set(2.8, 10.4, sz);
    ghat.add(base, band, shikhara, amalaka, kalash);
  }
  const chhatriColors = [0xf97316, 0xec4899, 0xfacc15];
  [-6.8, 0, 6.8].forEach((cz, idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 6), darkTrimMat);
    pole.position.set(-0.2, 1.9, cz);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: chhatriColors[idx], roughness: 0.72 }),
    );
    canopy.position.set(-0.2, 3.35, cz);
    addLanternPost(ghat, -1.6, 0.55, cz + 1.0, goldMat, lanternGlowMat);
    ghat.add(pole, canopy);
  });
  ghat.position.set(181, 0, -22);
  scene.add(ghat);

  // ═══════════════════════════════════════════════════════════════════════════
  // 11. MEGHALAYA WATERFALL & TEA TERRACES (194, 0, -138)
  // ═══════════════════════════════════════════════════════════════════════════
  const megha = new THREE.Group();
  const cliff = new THREE.Mesh(new THREE.ConeGeometry(7.4, 14.0, 8), rockMat);
  cliff.position.y = 7.0;
  const cascade = new THREE.Mesh(new THREE.BoxGeometry(2.3, 12.0, 1.15), cascadeMat);
  cascade.position.set(0, 5.9, 3.2);
  cascade.rotation.x = 0.18;
  const splashPool = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.16, 18), waterMat);
  splashPool.position.set(0, 0.1, 4.6);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.1, 4.2), teaMat);
  t1.position.set(-7.5, 0.55, 1.5);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.8, 3.6), teaMat);
  t2.position.set(-7.5, 1.2, -1.8);
  megha.add(cliff, cascade, splashPool, t1, t2);
  megha.position.set(194, 0, -138);
  scene.add(megha);

  // ═══════════════════════════════════════════════════════════════════════════
  // 12. RED FORT (LAL QILA) — Delhi NCR (-26, 0, -24)
  // ═══════════════════════════════════════════════════════════════════════════
  const rf = new THREE.Group();
  const rfWall = new THREE.Mesh(new THREE.BoxGeometry(13.5, 5.2, 4.2), redSandstoneMat);
  rfWall.position.y = 2.6;
  rfWall.castShadow = true;
  rfWall.receiveShadow = true;
  rf.add(rfWall);
  // Battlement merlons
  for (let mx = -6.2; mx <= 6.2; mx += 1.05) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.55), redSandstoneMat);
    merlon.position.set(mx, 5.55, 1.85);
    rf.add(merlon);
  }
  // Towering Lahori Gate center block & octagonal flanking bastions
  const lahori = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 7.6, 2.3, 4.4), { depth: 4.9, bevelEnabled: false }),
    redSandstoneMat,
  );
  lahori.position.set(0, 0, -2.45);
  lahori.castShadow = true;
  rf.add(lahori);
  for (const bx of [-3.4, 3.4]) {
    const bast = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.62, 8.2, 8), redSandstoneMat);
    bast.position.set(bx, 4.1, 1.65);
    bast.castShadow = true;
    const ch = buildChhatri(1.15, 1.3, redSandstoneMat, marbleMat, goldMat);
    ch.position.set(bx, 8.2, 1.65);
    rf.add(bast, ch);
  }
  for (const bx of [-1.2, 0, 1.2]) {
    const cup = buildChhatri(0.55, 0.75, marbleMat, marbleMat, goldMat);
    cup.position.set(bx, 7.6, 0);
    rf.add(cup);
  }
  // Ceremonial Indian National Tricolour mast
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 6), steelMat);
  pole.position.set(0, 10.6, 2.1);
  const fSaf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xff9933, roughness: 0.65 }));
  const fWhi = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }));
  const fGrn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0x138808, roughness: 0.65 }));
  fSaf.position.set(0.9, 12.5, 2.1);
  fWhi.position.set(0.9, 12.16, 2.1);
  fGrn.position.set(0.9, 11.82, 2.1);
  rf.add(pole, fSaf, fWhi, fGrn);
  rf.position.set(-26, 0, -24);
  scene.add(rf);
  colliders.push({ minX: -32.7, maxX: -19.3, minZ: -26.2, maxZ: -21.8, label: 'Red Fort (Lal Qila)' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 13. VICTORIA MEMORIAL — Kolkata / West Bengal (116, 0, -34)
  // ═══════════════════════════════════════════════════════════════════════════
  const vm = new THREE.Group();
  const vmBase = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.85, 8.6), marbleMat);
  vmBase.position.y = 0.42;
  const vmHall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 6.4), marbleMat);
  vmHall.position.y = 2.65;
  vmHall.castShadow = true;
  const vmDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 1.5, 18), marbleMat);
  vmDrum.position.y = 5.1;
  const vmDome = new THREE.Mesh(makeOnionDomeGeo(2.25, 3.1, 20), marbleMat);
  vmDome.position.y = 5.85;
  const vmAngel = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.15, 8), bronzeMat);
  vmAngel.position.y = 9.35;
  vm.add(vmBase, vmHall, vmDrum, vmDome, vmAngel);
  for (const [cx, cz] of [[-4.1, -2.5], [4.1, -2.5], [-4.1, 2.5], [4.1, 2.5]]) {
    const ch = buildChhatri(0.75, 0.95, marbleMat, marbleMat, goldMat);
    ch.position.set(cx, 4.45, cz);
    vm.add(ch);
  }
  const vmPool = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 3.6), waterMat);
  vmPool.position.set(0, 0.08, 6.4);
  vm.add(vmPool);
  vm.position.set(116, 0, -34);
  scene.add(vm);
  colliders.push({ minX: 110.2, maxX: 121.8, minZ: -38.1, maxZ: -29.9, label: 'Victoria Memorial' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 14. MYSORE PALACE — Karnataka (-124, 0, 2)
  // ═══════════════════════════════════════════════════════════════════════════
  const mp = new THREE.Group();
  const mpBase = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.7, 7.6), M.ivoryGranite);
  mpBase.position.y = 0.35;
  const mpHall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 4.2, 6.0), M.ivoryGranite);
  mpHall.position.y = 2.8;
  mpHall.castShadow = true;
  const mpCenter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.2, 6.3), M.ivoryGranite);
  mpCenter.position.y = 3.8;
  mp.add(mpBase, mpHall, mpCenter);
  // Iconic terracotta-red Indo-Saracenic domes with golden finials
  const mpMainDome = new THREE.Mesh(makeOnionDomeGeo(1.75, 2.8, 18), M.redSandstone);
  mpMainDome.position.y = 6.9;
  const mpMainPin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.0, 8), goldMat);
  mpMainPin.position.y = 10.1;
  mp.add(mpMainDome, mpMainPin);
  for (const [dx, dz] of [[-5.0, -2.1], [5.0, -2.1], [-5.0, 2.1], [5.0, 2.1]]) {
    const ch = buildChhatri(0.85, 1.1, M.ivoryGranite, M.redSandstone, goldMat);
    ch.position.set(dx, 4.9, dz);
    mp.add(ch);
  }
  // Golden dusk architectural outline glow strips (Myore Palace illumination aesthetic)
  for (const ly of [1.8, 3.6, 4.85]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.1, 0.14), lanternGlowMat);
    strip.position.set(0, ly, 3.08);
    mp.add(strip);
  }
  mp.position.set(-124, 0, 2);
  scene.add(mp);
  colliders.push({ minX: -130.8, maxX: -117.2, minZ: -1.6, maxZ: 5.6, label: 'Mysore Palace' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 15. MEENAKSHI TEMPLE GOPURAM — Tamil Nadu (96, 0, 74)
  // ═══════════════════════════════════════════════════════════════════════════
  const mn = new THREE.Group();
  const mnPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.4, 5.2), sandstoneMat);
  mnPlinth.position.y = 0.7;
  mn.add(mnPlinth);
  for (let t = 0; t < 7; t++) {
    const w = 7.4 - t * 0.76;
    const d = 4.2 - t * 0.36;
    const h = 1.65;
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.gopuramPainted);
    tier.position.y = 1.4 + t * h + h * 0.5;
    tier.castShadow = true;
    const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.18, d + 0.28), goldMat);
    eave.position.y = 1.4 + (t + 1) * h;
    mn.add(tier, eave);
  }
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.8, 14, 1, false, 0, Math.PI), M.gopuramPainted);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.y = 13.0;
  mn.add(barrel);
  for (let kx = -1.1; kx <= 1.1; kx += 0.55) {
    const kal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 8), goldMat);
    kal.position.set(kx, 14.3, 0);
    mn.add(kal);
  }
  mn.position.set(96, 0, 74);
  scene.add(mn);
  colliders.push({ minX: 91.6, maxX: 100.4, minZ: 71.4, maxZ: 76.6, label: 'Meenakshi Gopuram' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 16. KONARK SUN TEMPLE WHEEL PAVILION — Odisha (126, 0, -8)
  // ═══════════════════════════════════════════════════════════════════════════
  const kn = new THREE.Group();
  const knBase = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.4, 6.2), M.khondalite);
  knBase.position.y = 1.2;
  knBase.castShadow = true;
  const knTop = new THREE.Mesh(makeShikharaGeo(2.8, 5.8, 8), M.khondalite);
  knTop.position.y = 2.4;
  knTop.castShadow = true;
  kn.add(knBase, knTop);
  // Iconic sculpted spoked Konark chariot wheels flanking plinth
  const rimGeo = new THREE.TorusGeometry(1.35, 0.16, 8, 24);
  const spokeGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6);
  for (const wx of [-2.4, 2.4]) {
    const wheel = new THREE.Group();
    wheel.add(new THREE.Mesh(rimGeo, M.khondalite));
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(spokeGeo, M.khondalite);
      sp.rotation.z = (s / 6) * Math.PI;
      wheel.add(sp);
    }
    wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 12).rotateX(Math.PI / 2), goldMat));
    wheel.position.set(wx, 1.38, 3.22);
    kn.add(wheel);
  }
  kn.position.set(126, 0, -8);
  scene.add(kn);
  colliders.push({ minX: 121.6, maxX: 130.4, minZ: -11.1, maxZ: -4.9, label: 'Konark Sun Temple' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 17. SANCHI STUPA — Madhya Pradesh (-18, 0, 26)
  // ═══════════════════════════════════════════════════════════════════════════
  const sc = new THREE.Group();
  const scBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 1.1, 24), M.limestone);
  scBase.position.y = 0.55;
  const scDome = new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), M.limestone);
  scDome.position.y = 1.0;
  scDome.castShadow = true;
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.4), sandstoneMat);
  harmika.position.y = 5.45;
  const chhatriMast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.65, 8), darkTrimMat);
  chhatriMast.position.y = 6.35;
  for (const [cy, cr] of [[6.2, 0.72], [6.65, 0.56], [7.08, 0.4]]) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.12, 16), sandstoneMat);
    disc.position.y = cy;
    sc.add(disc);
  }
  // Carved Torana entrance gateway
  for (const tx of [-1.25, 1.25]) {
    const tp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 0.32), sandstoneMat);
    tp.position.set(tx, 1.8, 6.2);
    sc.add(tp);
  }
  for (const ty of [2.55, 3.1, 3.65]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 0.36), sandstoneMat);
    bar.position.set(0, ty, 6.2);
    sc.add(bar);
  }
  sc.add(scBase, scDome, harmika, chhatriMast);
  sc.position.set(-18, 0, 26);
  scene.add(sc);
  colliders.push({ minX: -23.6, maxX: -12.4, minZ: 20.4, maxZ: 31.6, label: 'Sanchi Stupa' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 18. MAHABODHI TEMPLE — Bihar (-48, 0, 72)
  // ═══════════════════════════════════════════════════════════════════════════
  const mb = new THREE.Group();
  const mbBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 6.8), M.terracottaBrick);
  mbBase.position.y = 1.1;
  mbBase.castShadow = true;
  const mbSpire = new THREE.Mesh(makeShikharaGeo(2.45, 8.2, 4), M.terracottaBrick);
  mbSpire.rotation.y = Math.PI * 0.25;
  mbSpire.position.y = 2.2;
  mbSpire.castShadow = true;
  const mbPin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.45, 8), goldMat);
  mbPin.position.y = 10.95;
  mb.add(mbBase, mbSpire, mbPin);
  for (const [cx, cz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
    const sub = new THREE.Mesh(makeShikharaGeo(0.7, 2.6, 4), M.terracottaBrick);
    sub.rotation.y = Math.PI * 0.25;
    sub.position.set(cx, 2.2, cz);
    mb.add(sub);
  }
  mb.position.set(-48, 0, 72);
  scene.add(mb);
  colliders.push({ minX: -51.4, maxX: -44.6, minZ: 68.6, maxZ: 75.4, label: 'Mahabodhi Temple' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 19. TAWANG MONASTERY — Arunachal Pradesh (82, 0, -102)
  // ═══════════════════════════════════════════════════════════════════════════
  const tw = new THREE.Group();
  const twBase = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.8, 6.8), M.whitewashWall);
  twBase.position.y = 1.9;
  twBase.castShadow = true;
  const twBand = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.85, 6.95), M.crimsonBand);
  twBand.position.y = 3.55;
  const twRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 1.9, 4), goldMat);
  twRoof.rotation.y = Math.PI * 0.25;
  twRoof.position.y = 4.9;
  const twCrown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 8), goldMat);
  twCrown.position.y = 6.35;
  tw.add(twBase, twBand, twRoof, twCrown);
  tw.position.set(82, 0, -102);
  scene.add(tw);
  colliders.push({ minX: 77.4, maxX: 86.6, minZ: -105.4, maxZ: -98.6, label: 'Tawang Monastery' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 20. MATRIMANDIR & WHITE TOWN ARCH — Puducherry (148, 0, 48)
  // ═══════════════════════════════════════════════════════════════════════════
  const py = new THREE.Group();
  const matDome = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), goldMat);
  matDome.scale.set(1.15, 0.92, 1.15);
  matDome.position.y = 3.2;
  matDome.castShadow = true;
  const matBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 0.55, 16), marbleMat);
  matBase.position.y = 0.27;
  // Adjacent French-colonial mustard arch wall
  const wtArch = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 4.2, 2.2, 2.9), { depth: 0.75, bevelEnabled: false }),
    M.mustardColonial,
  );
  wtArch.position.set(-6.4, 0, 2.0);
  py.add(matBase, matDome, wtArch);
  py.position.set(148, 0, 48);
  scene.add(py);
  colliders.push({ minX: 144.6, maxX: 151.4, minZ: 44.6, maxZ: 51.4, label: 'Matrimandir Dome' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 21. KERALA BACKWATER PAVILION & HOUSEBOAT JETTY (-44, 0, 134)
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = new THREE.Group();
  const klDeck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.5, 5.4), M.teakWood);
  klDeck.position.y = 0.25;
  for (const [px, pz] of [[-3.6, -2.0], [3.6, -2.0], [-3.6, 2.0], [3.6, 2.0]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.0, 8), M.teakWood);
    post.position.set(px, 1.85, pz);
    kl.add(post);
  }
  const klRoof = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 9.2, 12, 1, false, 0, Math.PI), M.coirRoof);
  klRoof.rotation.z = Math.PI / 2;
  klRoof.scale.set(0.65, 1, 1);
  klRoof.position.y = 3.2;
  klRoof.castShadow = true;
  addLanternPost(kl, -3.9, 0.5, 2.3, M.teakWood, lanternGlowMat);
  addLanternPost(kl, 3.9, 0.5, 2.3, M.teakWood, lanternGlowMat);
  kl.add(klDeck, klRoof);
  kl.position.set(-44, 0, 134);
  scene.add(kl);
  colliders.push({ minX: -48.2, maxX: -39.8, minZ: 131.4, maxZ: 136.6, label: 'Kerala Backwater Pavilion' });

  return { indiaGateFlame: igFlame };
}
