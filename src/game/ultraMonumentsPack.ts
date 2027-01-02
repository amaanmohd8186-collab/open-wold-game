import * as THREE from 'three';
import { getIndianMonumentMaterials } from './indianMonumentsPBR';
import { MONUMENT_ANCHORS } from './indiaGeographyRegistry';
import { buildTop12RegionalClusters } from './regionalBuildingsPack';
import { buildRemainingStatesLandmarks } from './remainingStatesPack';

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
    new THREE.Vector2(baseR * 0.97, height * 0.2),
    new THREE.Vector2(baseR * 0.86, height * 0.44),
    new THREE.Vector2(baseR * 0.64, height * 0.68),
    new THREE.Vector2(baseR * 0.36, height * 0.88),
    new THREE.Vector2(baseR * 0.14, height),
  ];
  return new THREE.LatheGeometry(pts, segs);
}

/** Concave parabolic silhouette used on authentic Dravidian temple gopurams (Meenakshi). */
function makeParabolicGopuramCore(baseW: number, topW: number, height: number, depth: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-baseW * 0.5, 0);
  s.lineTo(baseW * 0.5, 0);
  s.quadraticCurveTo(baseW * 0.32, height * 0.58, topW * 0.5, height);
  s.lineTo(-topW * 0.5, height);
  s.quadraticCurveTo(-baseW * 0.32, height * 0.58, -baseW * 0.5, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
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

function buildKonarkHorse(stoneMat: THREE.Material): THREE.Group {
  const h = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.9), stoneMat);
  base.position.y = 0.21;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 10), stoneMat);
  torso.rotation.x = Math.PI * 0.42;
  torso.position.set(0, 1.08, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.28, 0.78, 8), stoneMat);
  neck.rotation.x = -0.55;
  neck.position.set(0, 1.65, 0.52);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.56, 8), stoneMat);
  head.rotation.x = Math.PI * 0.58;
  head.position.set(0, 1.92, 0.85);
  for (const [lx, lz, rx] of [[-0.22, 0.52, -0.45], [0.22, 0.52, -0.35], [-0.22, -0.48, 0.15], [0.22, -0.48, 0.15]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 6), stoneMat);
    leg.position.set(lx, 0.72, lz);
    leg.rotation.x = rx;
    h.add(leg);
  }
  h.add(base, torso, neck, head);
  return h;
}

export interface UltraMonumentsResult {
  indiaGateFlame: THREE.Mesh;
}

/**
 * Builds 23 real-life-textured Indian state monuments positioned strictly using
 * TRUE INDIA GPS anchors (`MONUMENT_ANCHORS`), combining photoreal stone scans,
 * 1024px multi-channel PBR maps, and sculpted non-boxy architecture + Top 12
 * regional building clusters around every iconic state landmark.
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
  // 1. INDIA GATE — Delhi NCR
  // ═══════════════════════════════════════════════════════════════════════════
  const igPos = MONUMENT_ANCHORS.indiaGate;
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
  ig.position.set(igPos.x, 0, igPos.z);
  scene.add(ig);
  colliders.push(
    { minX: igPos.x - 4.4, maxX: igPos.x - 2.0, minZ: igPos.z - 1.4, maxZ: igPos.z + 1.4, label: 'India Gate Pillar' },
    { minX: igPos.x + 2.0, maxX: igPos.x + 4.4, minZ: igPos.z - 1.4, maxZ: igPos.z + 1.4, label: 'India Gate Pillar' },
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. TAJ MAHAL & DARWAZA-E-RAUZA — Agra / Uttar Pradesh
  // ═══════════════════════════════════════════════════════════════════════════
  const tajPos = MONUMENT_ANCHORS.tajMahal;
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

  // Chamfered octagonal Hasht-Bihisht marble mausoleum body
  const tajBody = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 5.2, 8), marbleMat);
  tajBody.rotation.y = Math.PI / 8;
  tajBody.position.y = 4.45;
  tajBody.castShadow = true;
  tajBody.receiveShadow = true;
  taj.add(tajBody);

  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    const pishtaq = new THREE.Mesh(new THREE.BoxGeometry(3.85, 6.05, 0.54), marbleMat);
    pishtaq.position.set(0, 4.85, 3.88);
    pishtaq.castShadow = true;
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.32, 0.58), chevronMat);
    frameTop.position.set(0, 7.75, 3.9);
    const iwanVoid = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.75, 0.22), archVoidMat);
    iwanVoid.position.set(0, 3.9, 4.06);
    const iwanArch = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.17, 0.22, 18, 1, false, 0, Math.PI), archVoidMat);
    iwanArch.rotation.z = Math.PI / 2;
    iwanArch.rotation.y = Math.PI / 2;
    iwanArch.position.set(0, 5.75, 4.06);
    for (const nx of [-2.45, 2.45]) {
      for (const ny of [3.2, 5.2]) {
        const niche = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.16), archVoidMat);
        niche.position.set(nx, ny, 3.8);
        face.add(niche);
      }
    }
    for (const gx of [-1.92, 1.92]) {
      const gul = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7.45, 8), marbleMat);
      gul.position.set(gx, 5.6, 4.1);
      const gCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), goldMat);
      gCap.position.set(gx, 9.45, 4.1);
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

  for (const [fx, fz] of [[-4.0, 5.2], [0, 5.2], [4.0, 5.2], [-5.2, 0], [5.2, 0], [-4.0, -5.2], [4.0, -5.2]]) {
    addGroundUplight(taj, fx, 1.8, fz, darkSteelMat, floodGlowMat);
  }

  taj.position.set(tajPos.x, 0, tajPos.z);
  scene.add(taj);
  colliders.push({ minX: tajPos.x - 5.8, maxX: tajPos.x + 5.8, minZ: tajPos.z - 5.8, maxZ: tajPos.z + 5.8, label: 'Taj Mahal Plinth' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. HAWA MAHAL — Jaipur / Rajasthan
  // ═══════════════════════════════════════════════════════════════════════════
  const hawaPos = MONUMENT_ANCHORS.hawaMahal;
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
  hawa.position.set(hawaPos.x, 0, hawaPos.z);
  scene.add(hawa);
  colliders.push({ minX: hawaPos.x - 1.2, maxX: hawaPos.x + 1.2, minZ: hawaPos.z - 4.8, maxZ: hawaPos.z + 4.8, label: 'Hawa Mahal' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CHARMINAR — Hyderabad / Telangana
  // ═══════════════════════════════════════════════════════════════════════════
  const cmPos = MONUMENT_ANCHORS.charminar;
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
      new THREE.ExtrudeGeometry(makeArchWallShape(5.5, 4.4, 2.7, 3.6), {
        depth: 0.72,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.05,
        bevelSegments: 2,
      }),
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
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 10.6, 12), charminarMat);
    shaft.position.y = 5.5;
    shaft.castShadow = true;
    minar.add(shaft);
    for (const [by, br] of [[4.2, 0.74], [6.8, 0.68], [9.3, 0.64]]) {
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 0.85, 0.34, 12), marbleMat);
      balc.position.y = by;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(br * 0.96, 0.06, 6, 12), darkTrimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = by + 0.18;
      minar.add(balc, ring);
    }
    const dome = new THREE.Mesh(makeOnionDomeGeo(0.58, 1.35, 16), marbleMat);
    dome.position.y = 10.75;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.65, 8), goldMat);
    tip.position.y = 12.3;
    minar.add(dome, tip);
    minar.position.set(cx, 0.45, cz);
    cm.add(minar);
  }
  cm.position.set(cmPos.x, 0, cmPos.z);
  scene.add(cm);
  colliders.push({ minX: cmPos.x - 2.9, maxX: cmPos.x + 2.9, minZ: cmPos.z - 2.9, maxZ: cmPos.z + 2.9, label: 'Charminar Monument' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. STATUE OF UNITY — Gujarat Waterfront (Sculpted Walking Bronze)
  // ═══════════════════════════════════════════════════════════════════════════
  const souPos = MONUMENT_ANCHORS.statueOfUnity;
  const sou = new THREE.Group();
  const souStep1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.6, 0.8, 16), rockMat);
  souStep1.position.y = 0.4;
  const souPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.6, 3.6, 12), darkSteelMat);
  souPedestal.position.y = 2.6;
  const souRim = new THREE.Mesh(new THREE.TorusGeometry(2.88, 0.14, 8, 16), floodGlowMat);
  souRim.rotation.x = Math.PI / 2;
  souRim.position.y = 4.4;
  sou.add(souStep1, souPedestal, souRim);

  // Walking split-stride sculpted bronze dhoti legs
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 5.2, 12), bronzeMat);
  leftLeg.position.set(-0.62, 7.0, 0.25);
  leftLeg.rotation.x = 0.08;
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 5.2, 12), bronzeMat);
  rightLeg.position.set(0.62, 7.0, -0.25);
  rightLeg.rotation.x = -0.08;
  sou.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(1.48, 0),
      new THREE.Vector2(1.32, 1.8),
      new THREE.Vector2(1.52, 4.2),
      new THREE.Vector2(1.92, 6.2),
      new THREE.Vector2(1.52, 7.1),
      new THREE.Vector2(0.58, 7.6),
    ], 18),
    bronzeMat,
  );
  torso.position.y = 9.0;
  torso.castShadow = true;

  // Viewing gallery chest recess glow
  const gallery = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 0.2), floodGlowMat);
  gallery.position.set(0, 13.0, 1.56);

  const shawl = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.36, 10, 18), bronzeMat);
  shawl.rotation.set(0.62, 0.25, 0.32);
  shawl.position.set(0, 13.7, 0.16);
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 5.4, 12), bronzeMat);
    arm.position.set(sx * 1.76, 12.1, 0);
    arm.rotation.z = sx * 0.09;
    sou.add(arm);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.9, 10), bronzeMat);
  neck.position.y = 16.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 14), bronzeMat);
  head.scale.set(0.88, 1.14, 0.94);
  head.position.y = 17.75;
  sou.add(torso, gallery, shawl, neck, head);
  sou.position.set(souPos.x, 0, souPos.z);
  scene.add(sou);
  colliders.push({ minX: souPos.x - 3.4, maxX: souPos.x + 3.4, minZ: souPos.z - 3.4, maxZ: souPos.z + 3.4, label: 'Statue of Unity' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. HIMALAYAN SNOW PEAKS (J&K / Ladakh / Himachal / Uttarakhand ridge)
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
  // 7. GOLDEN TEMPLE (HARMANDIR SAHIB) — Amritsar / Punjab
  // ═══════════════════════════════════════════════════════════════════════════
  const gtPos = MONUMENT_ANCHORS.goldenTemple;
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
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 4.4, 2.5, 3.0), { depth: 1.4, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05 }),
    marbleMat,
  );
  deorhi.position.set(0, 0.36, 9.2);
  const deorhiDome = new THREE.Mesh(makeOnionDomeGeo(1.05, 1.65, 14), goldMat);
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
  gt.position.set(gtPos.x, 0, gtPos.z);
  scene.add(gt);
  colliders.push({ minX: gtPos.x - 3.2, maxX: gtPos.x + 3.2, minZ: gtPos.z - 3.2, maxZ: gtPos.z + 3.2, label: 'Golden Temple Sanctum' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. GATEWAY OF INDIA — Mumbai Waterfront / Maharashtra
  // ═══════════════════════════════════════════════════════════════════════════
  const gwPos = MONUMENT_ANCHORS.gatewayOfIndia;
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
  gw.position.set(gwPos.x, 0, gwPos.z);
  scene.add(gw);
  colliders.push(
    { minX: gwPos.x - 1.9, maxX: gwPos.x + 1.9, minZ: gwPos.z - 4.9, maxZ: gwPos.z - 2.3, label: 'Gateway of India Pier' },
    { minX: gwPos.x - 1.9, maxX: gwPos.x + 1.9, minZ: gwPos.z + 2.3, maxZ: gwPos.z + 4.9, label: 'Gateway of India Pier' },
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. HOWRAH BRIDGE — Kolkata / West Bengal (Curved Parabolic Cantilever Truss)
  // ═══════════════════════════════════════════════════════════════════════════
  const hbPos = MONUMENT_ANCHORS.howrahBridge;
  const hb = new THREE.Group();
  for (const tx of [-16, 16]) {
    for (const tz of [-6.4, 6.4]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 16.5, 1.15), steelMat);
      pylon.position.set(tx, 8.7, tz);
      pylon.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 1.9), darkSteelMat);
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
  // True parabolic top chords + curved cantilevered wing chords via TubeGeometry
  for (const tz of [-6.4, 6.4]) {
    const mainCurvePts = [
      new THREE.Vector3(-25, 4.8, tz),
      new THREE.Vector3(-16, 16.6, tz),
      new THREE.Vector3(-8, 12.2, tz),
      new THREE.Vector3(0, 11.2, tz),
      new THREE.Vector3(8, 12.2, tz),
      new THREE.Vector3(16, 16.6, tz),
      new THREE.Vector3(25, 4.8, tz),
    ];
    const mainCurve = new THREE.CatmullRomCurve3(mainCurvePts);
    const chordMesh = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 36, 0.34, 8, false), steelMat);
    chordMesh.castShadow = true;
    hb.add(chordMesh);

    const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(50, 0.6, 0.65), darkSteelMat);
    lowerDeck.position.set(0, 1.4, tz);
    hb.add(lowerDeck);

    // Vertical suspension hanger cables + K-brace diagonals sampled along curve
    const segs = 14;
    for (let i = 1; i < segs; i++) {
      const p = mainCurve.getPoint(i / segs);
      const rodH = Math.max(0.5, p.y - 1.4);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, rodH, 6), darkSteelMat);
      rod.position.set(p.x, 1.4 + rodH * 0.5, tz);
      hb.add(rod);
      if (i % 2 === 0 && i < segs - 1) {
        const pNext = mainCurve.getPoint((i + 1) / segs);
        const midX = (p.x + pNext.x) * 0.5;
        const midY = 1.4 + Math.min(p.y, pNext.y) * 0.45;
        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.22, rodH * 0.72, 0.22), steelMat);
        diag.position.set(midX, midY, tz);
        diag.rotation.z = (i / 2) % 2 === 0 ? 0.44 : -0.44;
        hb.add(diag);
      }
    }
  }
  hb.position.set(hbPos.x, 0, hbPos.z);
  scene.add(hb);

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. VARANASI GANGA GHAT & KASHI VISHWANATH — Uttar Pradesh
  // ═══════════════════════════════════════════════════════════════════════════
  const ghatPos = MONUMENT_ANCHORS.varanasiGhat;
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
  ghat.position.set(ghatPos.x, 0, ghatPos.z);
  scene.add(ghat);

  // ═══════════════════════════════════════════════════════════════════════════
  // 11. MEGHALAYA WATERFALL & TEA TERRACES — North-East
  // ═══════════════════════════════════════════════════════════════════════════
  const mgPos = MONUMENT_ANCHORS.meghalayaFalls;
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
  megha.position.set(mgPos.x, 0, mgPos.z);
  scene.add(megha);

  // ═══════════════════════════════════════════════════════════════════════════
  // 12. RED FORT (LAL QILA) — Delhi NCR (Photo-Scanned Agra Red Sandstone)
  // ═══════════════════════════════════════════════════════════════════════════
  const rfPos = MONUMENT_ANCHORS.redFort;
  const rf = new THREE.Group();
  const rfWall = new THREE.Mesh(new THREE.BoxGeometry(13.5, 5.2, 4.2), redSandstoneMat);
  rfWall.position.y = 2.6;
  rfWall.castShadow = true;
  rfWall.receiveShadow = true;
  rf.add(rfWall);
  for (let mx = -6.2; mx <= 6.2; mx += 1.05) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.55), redSandstoneMat);
    merlon.position.set(mx, 5.55, 1.85);
    rf.add(merlon);
  }
  const lahori = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 7.6, 2.3, 4.4), {
      depth: 4.9,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    }),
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
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 6), steelMat);
  pole.position.set(0, 10.6, 2.1);
  const fSaf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xff9933, roughness: 0.65 }));
  const fWhi = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }));
  const fGrn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0x138808, roughness: 0.65 }));
  fSaf.position.set(0.9, 12.5, 2.1);
  fWhi.position.set(0.9, 12.16, 2.1);
  fGrn.position.set(0.9, 11.82, 2.1);
  rf.add(pole, fSaf, fWhi, fGrn);
  rf.position.set(rfPos.x, 0, rfPos.z);
  scene.add(rf);
  colliders.push({ minX: rfPos.x - 6.7, maxX: rfPos.x + 6.7, minZ: rfPos.z - 2.2, maxZ: rfPos.z + 2.2, label: 'Red Fort (Lal Qila)' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 13. VICTORIA MEMORIAL — Kolkata / West Bengal
  // ═══════════════════════════════════════════════════════════════════════════
  const vmPos = MONUMENT_ANCHORS.victoriaMemorial;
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
  vm.position.set(vmPos.x, 0, vmPos.z);
  scene.add(vm);
  colliders.push({ minX: vmPos.x - 5.8, maxX: vmPos.x + 5.8, minZ: vmPos.z - 4.1, maxZ: vmPos.z + 4.1, label: 'Victoria Memorial' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 14. MYSORE PALACE — Karnataka
  // ═══════════════════════════════════════════════════════════════════════════
  const mpPos = MONUMENT_ANCHORS.mysorePalace;
  const mp = new THREE.Group();
  const mpBase = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.7, 7.6), M.ivoryGranite);
  mpBase.position.y = 0.35;
  const mpHall = new THREE.Mesh(new THREE.BoxGeometry(12.2, 4.2, 6.0), M.ivoryGranite);
  mpHall.position.y = 2.8;
  mpHall.castShadow = true;
  const mpCenter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.2, 6.3), M.ivoryGranite);
  mpCenter.position.y = 3.8;
  mp.add(mpBase, mpHall, mpCenter);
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
  for (const ly of [1.8, 3.6, 4.85]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.1, 0.14), lanternGlowMat);
    strip.position.set(0, ly, 3.08);
    mp.add(strip);
  }
  mp.position.set(mpPos.x, 0, mpPos.z);
  scene.add(mp);
  colliders.push({ minX: mpPos.x - 6.8, maxX: mpPos.x + 6.8, minZ: mpPos.z - 3.6, maxZ: mpPos.z + 3.6, label: 'Mysore Palace' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 15. MEENAKSHI TEMPLE GOPURAM — Madurai / Tamil Nadu (Concave Parabolic)
  // ═══════════════════════════════════════════════════════════════════════════
  const mnPos = MONUMENT_ANCHORS.meenakshiTemple;
  const mn = new THREE.Group();
  const mnPlinth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.45, 5.8), sandstoneMat);
  mnPlinth.position.y = 0.72;
  mn.add(mnPlinth);
  // Sculpted sweeping concave parabolic gopuram body (NO stacked rectangular boxes!)
  const gopCore = new THREE.Mesh(makeParabolicGopuramCore(8.4, 3.1, 11.6, 4.1), M.gopuramPainted);
  gopCore.position.y = 1.45;
  gopCore.castShadow = true;
  mn.add(gopCore);
  // Horizontal carved cornice ledges & projecting mini-shrine pilasters along the curve
  for (let t = 0; t < 7; t++) {
    const frac = (t + 1) / 7;
    const inv = 1 - frac;
    const y = 1.45 + frac * 11.2;
    const curW = 3.1 + (8.4 - 3.1) * (inv * inv * 0.72 + inv * 0.28);
    const curD = 2.4 + (4.3 - 2.4) * inv;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(curW + 0.55, 0.22, curD + 0.55), goldMat);
    ledge.position.y = y;
    mn.add(ledge);
    const shrines = Math.max(3, 7 - t);
    for (let s = 0; s < shrines; s++) {
      const sx = -curW * 0.42 + (s / Math.max(1, shrines - 1)) * curW * 0.84;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.78, 8), M.gopuramPainted);
      pil.position.set(sx, y - 0.55, curD * 0.5 + 0.14);
      const pilB = pil.clone();
      pilB.position.z = -curD * 0.5 - 0.14;
      mn.add(pil, pilB);
    }
  }
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 3.2, 16, 1, false, 0, Math.PI), M.gopuramPainted);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.y = 13.05;
  mn.add(barrel);
  for (let kx = -1.3; kx <= 1.3; kx += 0.65) {
    const kal = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.92, 8), goldMat);
    kal.position.set(kx, 14.48, 0);
    mn.add(kal);
  }
  mn.position.set(mnPos.x, 0, mnPos.z);
  scene.add(mn);
  colliders.push({ minX: mnPos.x - 4.8, maxX: mnPos.x + 4.8, minZ: mnPos.z - 2.9, maxZ: mnPos.z + 2.9, label: 'Meenakshi Gopuram' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 16. KONARK SUN TEMPLE — Odisha (Pidha Roof + 4 Carved Wheels + Horses)
  // ═══════════════════════════════════════════════════════════════════════════
  const knPos = MONUMENT_ANCHORS.konarkSunTemple;
  const kn = new THREE.Group();
  const knBase = new THREE.Mesh(new THREE.BoxGeometry(9.8, 2.5, 6.8), M.khondalite);
  knBase.position.y = 1.25;
  knBase.castShadow = true;
  kn.add(knBase);
  // Authentic stepped pyramidal Jagamohana pidha roof tiers
  for (let p = 0; p < 6; p++) {
    const pw = 8.4 - p * 1.05;
    const pd = 6.0 - p * 0.72;
    const tier = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.56, pd), M.khondalite);
    tier.position.y = 2.75 + p * 0.62;
    tier.castShadow = true;
    kn.add(tier);
  }
  const knAmalaka = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.55, 0.55, 16), M.khondalite);
  knAmalaka.position.y = 6.65;
  const knKalash = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 10), goldMat);
  knKalash.position.y = 7.6;
  kn.add(knAmalaka, knKalash);

  // 4 sculpted spoked Konark chariot wheels (2 on south flank, 2 on north flank)
  const rimGeo = new THREE.TorusGeometry(1.38, 0.17, 10, 24);
  const innerRimGeo = new THREE.TorusGeometry(0.75, 0.08, 8, 18);
  const spokeGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.68, 6);
  for (const wz of [-3.54, 3.54]) {
    for (const wx of [-2.8, 2.8]) {
      const wheel = new THREE.Group();
      wheel.add(new THREE.Mesh(rimGeo, M.khondalite), new THREE.Mesh(innerRimGeo, M.khondalite));
      for (let s = 0; s < 8; s++) {
        const sp = new THREE.Mesh(spokeGeo, M.khondalite);
        sp.rotation.z = (s / 8) * Math.PI;
        wheel.add(sp);
      }
      wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.34, 12).rotateX(Math.PI / 2), goldMat));
      wheel.position.set(wx, 1.42, wz);
      kn.add(wheel);
    }
  }
  // Rearing stone horse chariot team on east stair side
  const horseL = buildKonarkHorse(M.khondalite);
  horseL.position.set(6.2, 0, -1.6);
  horseL.rotation.y = Math.PI / 2;
  const horseR = buildKonarkHorse(M.khondalite);
  horseR.position.set(6.2, 0, 1.6);
  horseR.rotation.y = Math.PI / 2;
  kn.add(horseL, horseR);

  kn.position.set(knPos.x, 0, knPos.z);
  scene.add(kn);
  colliders.push({ minX: knPos.x - 4.9, maxX: knPos.x + 4.9, minZ: knPos.z - 3.4, maxZ: knPos.z + 3.4, label: 'Konark Sun Temple' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 17. SANCHI STUPA — Madhya Pradesh
  // ═══════════════════════════════════════════════════════════════════════════
  const scPos = MONUMENT_ANCHORS.sanchiStupa;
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
  sc.position.set(scPos.x, 0, scPos.z);
  scene.add(sc);
  colliders.push({ minX: scPos.x - 5.6, maxX: scPos.x + 5.6, minZ: scPos.z - 5.6, maxZ: scPos.z + 5.6, label: 'Sanchi Stupa' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 18. MAHABODHI TEMPLE — Bihar
  // ═══════════════════════════════════════════════════════════════════════════
  const mbPos = MONUMENT_ANCHORS.mahabodhi;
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
  mb.position.set(mbPos.x, 0, mbPos.z);
  scene.add(mb);
  colliders.push({ minX: mbPos.x - 3.4, maxX: mbPos.x + 3.4, minZ: mbPos.z - 3.4, maxZ: mbPos.z + 3.4, label: 'Mahabodhi Temple' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 19. TAWANG MONASTERY — Arunachal Pradesh
  // ═══════════════════════════════════════════════════════════════════════════
  const twPos = MONUMENT_ANCHORS.tawangMonastery;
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
  tw.position.set(twPos.x, 0, twPos.z);
  scene.add(tw);
  colliders.push({ minX: twPos.x - 4.6, maxX: twPos.x + 4.6, minZ: twPos.z - 3.4, maxZ: twPos.z + 3.4, label: 'Tawang Monastery' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 20. MATRIMANDIR & WHITE TOWN ARCH — Puducherry
  // ═══════════════════════════════════════════════════════════════════════════
  const pyPos = MONUMENT_ANCHORS.matrimandir;
  const py = new THREE.Group();
  const matDome = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), goldMat);
  matDome.scale.set(1.15, 0.92, 1.15);
  matDome.position.y = 3.2;
  matDome.castShadow = true;
  const matBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 0.55, 16), marbleMat);
  matBase.position.y = 0.27;
  const wtArch = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 4.2, 2.2, 2.9), { depth: 0.75, bevelEnabled: false }),
    M.mustardColonial,
  );
  wtArch.position.set(-6.4, 0, 2.0);
  py.add(matBase, matDome, wtArch);
  py.position.set(pyPos.x, 0, pyPos.z);
  scene.add(py);
  colliders.push({ minX: pyPos.x - 3.4, maxX: pyPos.x + 3.4, minZ: pyPos.z - 3.4, maxZ: pyPos.z + 3.4, label: 'Matrimandir Dome' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 21. KERALA BACKWATER PAVILION & HOUSEBOAT JETTY
  // ═══════════════════════════════════════════════════════════════════════════
  const klPos = MONUMENT_ANCHORS.keralaPavilion;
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
  kl.position.set(klPos.x, 0, klPos.z);
  scene.add(kl);
  colliders.push({ minX: klPos.x - 4.2, maxX: klPos.x + 4.2, minZ: klPos.z - 2.6, maxZ: klPos.z + 2.6, label: 'Kerala Backwater Pavilion' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 22. VIDHANA SOUDHA — Bengaluru / Karnataka (NEW Top 12 Neo-Dravidian Icon)
  // ═══════════════════════════════════════════════════════════════════════════
  const vsPos = MONUMENT_ANCHORS.vidhanaSoudha;
  const vs = new THREE.Group();
  // Ceremonial grand front staircase (tiered plinth steps)
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 3.6 - s * 0.45), M.ivoryGranite);
    step.position.set(0, 0.12 + s * 0.24, 4.4 - s * 0.22);
    step.receiveShadow = true;
    vs.add(step);
  }
  const vsBase = new THREE.Mesh(new THREE.BoxGeometry(16.4, 1.35, 7.6), M.bangalorePorphyry);
  vsBase.position.y = 0.67;
  const vsHall = new THREE.Mesh(new THREE.BoxGeometry(14.8, 4.2, 6.2), M.bangalorePorphyry);
  vsHall.position.y = 3.45;
  vsHall.castShadow = true;
  vsHall.receiveShadow = true;
  const vsCornice = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.42, 6.9), M.ivoryGranite);
  vsCornice.position.y = 5.68;
  vs.add(vsBase, vsHall, vsCornice);
  // 12 fluted monumental front portico columns
  for (let c = 0; c < 12; c++) {
    const cx = -6.0 + (c / 11) * 12.0;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.1, 10), M.ivoryGranite);
    col.position.set(cx, 3.4, 3.38);
    col.castShadow = true;
    vs.add(col);
  }
  // Towering central stepped Neo-Dravidian dome + 4 corner vimana domes
  const vsDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 1.85, 16), M.bangalorePorphyry);
  vsDrum.position.y = 6.75;
  const vsMainDome = new THREE.Mesh(makeOnionDomeGeo(2.45, 3.35, 22), M.bangalorePorphyry);
  vsMainDome.position.y = 7.62;
  const vsMainPin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.25, 8), goldMat);
  vsMainPin.position.y = 11.45;
  vs.add(vsDrum, vsMainDome, vsMainPin);
  for (const [vx, vz] of [[-5.8, -2.0], [5.8, -2.0], [-5.8, 2.0], [5.8, 2.0]]) {
    const vCh = buildChhatri(0.95, 1.2, M.bangalorePorphyry, M.ivoryGranite, goldMat);
    vCh.position.set(vx, 5.85, vz);
    vs.add(vCh);
  }
  vs.position.set(vsPos.x, 0, vsPos.z);
  scene.add(vs);
  colliders.push({ minX: vsPos.x - 8.2, maxX: vsPos.x + 8.2, minZ: vsPos.z - 3.8, maxZ: vsPos.z + 3.8, label: 'Vidhana Soudha' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 23. KEDARNATH TEMPLE — Uttarakhand (NEW Top 12 Himalayan Ashlar Icon)
  // ═══════════════════════════════════════════════════════════════════════════
  const kdPos = MONUMENT_ANCHORS.kedarnath;
  const kd = new THREE.Group();
  // Stepped Mandakini stone plinth
  const kdStep1 = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.85, 12.6), M.himalayanGranite);
  kdStep1.position.y = 0.42;
  kdStep1.receiveShadow = true;
  const kdStep2 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.8, 10.2), M.himalayanGranite);
  kdStep2.position.y = 1.25;
  kd.add(kdStep1, kdStep2);
  // Pillared Mandapa front hall with pitched Himalayan dark slate roof
  const kdMandapa = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.0, 4.4), M.himalayanGranite);
  kdMandapa.position.set(0, 3.15, 2.0);
  kdMandapa.castShadow = true;
  const kdRoofShape = new THREE.Shape();
  kdRoofShape.moveTo(-3.2, 0);
  kdRoofShape.lineTo(3.2, 0);
  kdRoofShape.lineTo(0, 1.85);
  kdRoofShape.closePath();
  const kdRoofGeo = new THREE.ExtrudeGeometry(kdRoofShape, { depth: 5.0, bevelEnabled: false });
  kdRoofGeo.translate(0, 0, -2.5);
  const kdRoof = new THREE.Mesh(kdRoofGeo, M.slateRoof);
  kdRoof.position.set(0, 4.65, 2.0);
  kdRoof.castShadow = true;
  kd.add(kdMandapa, kdRoof);
  // Sanctum garbhagriha + concave curved Nagara granite Shikhara tower
  const kdSanctum = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.6, 4.8), M.himalayanGranite);
  kdSanctum.position.set(0, 3.45, -2.1);
  kdSanctum.castShadow = true;
  const kdShikhara = new THREE.Mesh(makeShikharaGeo(2.55, 6.2, 8), M.himalayanGranite);
  kdShikhara.position.set(0, 5.15, -2.1);
  kdShikhara.castShadow = true;
  const kdAmalaka = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.42, 14), M.himalayanGranite);
  kdAmalaka.position.set(0, 11.45, -2.1);
  const kdKalash = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.35, 8), goldMat);
  kdKalash.position.set(0, 12.35, -2.1);
  kd.add(kdSanctum, kdShikhara, kdAmalaka, kdKalash);
  // Warm ghee-lamp diyas flanking temple entrance
  addLanternPost(kd, -1.8, 1.65, 4.35, M.patinatedBronze, flameMat);
  addLanternPost(kd, 1.8, 1.65, 4.35, M.patinatedBronze, flameMat);
  kd.position.set(kdPos.x, 0, kdPos.z);
  scene.add(kd);
  colliders.push({ minX: kdPos.x - 5.2, maxX: kdPos.x + 5.2, minZ: kdPos.z - 6.3, maxZ: kdPos.z + 6.3, label: 'Kedarnath Temple' });

  // Build authentic non-boxy regional building clusters around every Top 12 state
  buildTop12RegionalClusters(scene, colliders);
  // Build sculpted non-boxy landmarks & regional buildings for all 25 remaining states & UTs
  buildRemainingStatesLandmarks(scene, colliders);

  return { indiaGateFlame: igFlame };
}
