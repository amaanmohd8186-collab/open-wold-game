import * as THREE from 'three';
import { getIndianMonumentMaterials, type IndianMaterialLibrary } from './indianMonumentsPBR';
import { TRUE_INDIA_GEO, MONUMENT_ANCHORS } from './indiaGeographyRegistry';
import { buildRegionalBuilding } from './regionalBuildingsPack';

type Collider = { minX: number; maxX: number; minZ: number; maxZ: number; label?: string };

function makeArchShape(w: number, h: number, aw: number, ah: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, 0);
  s.lineTo(-aw * 0.5, 0);
  s.lineTo(-aw * 0.5, ah * 0.55);
  s.quadraticCurveTo(-aw * 0.5, ah * 0.94, 0, ah);
  s.quadraticCurveTo(aw * 0.5, ah * 0.94, aw * 0.5, ah * 0.55);
  s.lineTo(aw * 0.5, 0);
  s.lineTo(w * 0.5, 0);
  s.lineTo(w * 0.5, h);
  s.lineTo(-w * 0.5, h);
  s.closePath();
  return s;
}

function makeGableGeo(w: number, h: number, d: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, 0);
  s.lineTo(w * 0.5, 0);
  s.lineTo(0, h);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d * 0.5);
  return geo;
}

function makeDomeGeo(r: number, h: number, segs = 16): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    [
      new THREE.Vector2(r * 0.88, 0),
      new THREE.Vector2(r * 1.04, h * 0.28),
      new THREE.Vector2(r * 0.86, h * 0.65),
      new THREE.Vector2(r * 0.36, h * 0.9),
      new THREE.Vector2(0.01, h),
    ],
    segs,
  );
}

function makeBeehiveGeo(r: number, h: number, segs = 14): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    [
      new THREE.Vector2(r, 0),
      new THREE.Vector2(r * 0.98, h * 0.28),
      new THREE.Vector2(r * 0.82, h * 0.56),
      new THREE.Vector2(r * 0.52, h * 0.82),
      new THREE.Vector2(r * 0.2, h),
    ],
    segs,
  );
}

function buildLighthouse(
  height: number,
  radiusBase: number,
  wallMat: THREE.Material,
  stripeMat: THREE.Material,
  glowMat: THREE.Material,
  darkMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radiusBase * 1.25, radiusBase * 1.45, 0.7, 14), darkMat);
  base.position.y = 0.35;
  g.add(base);
  const bands = 5;
  const bh = height / bands;
  for (let i = 0; i < bands; i++) {
    const r0 = radiusBase * (1 - (i / bands) * 0.36);
    const r1 = radiusBase * (1 - ((i + 1) / bands) * 0.36);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, bh, 14), i % 2 === 0 ? wallMat : stripeMat);
    seg.position.y = 0.7 + i * bh + bh * 0.5;
    seg.castShadow = true;
    g.add(seg);
  }
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(radiusBase * 0.9, radiusBase * 0.78, 0.28, 14), darkMat);
  deck.position.y = 0.7 + height + 0.14;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(radiusBase * 0.55, radiusBase * 0.55, 1.05, 12), glowMat);
  lantern.position.y = 0.7 + height + 0.78;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(radiusBase * 0.72, 0.85, 12), stripeMat);
  cap.position.y = 0.7 + height + 1.65;
  g.add(deck, lantern, cap);
  return g;
}

function buildCoastalVilla(M: IndianMaterialLibrary, mode: 'goa' | 'island' | 'bamboo', scale = 1): THREE.Group {
  const g = new THREE.Group();
  if (mode === 'goa') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 4.4), M.lateriteStone);
    plinth.position.y = 0.21;
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.9, 3.8), M.mustardColonial);
    body.position.y = 1.87;
    body.castShadow = true;
    const porch = new THREE.Mesh(
      new THREE.ExtrudeGeometry(makeArchShape(4.8, 2.0, 1.8, 1.45), { depth: 0.24, bevelEnabled: false }),
      M.goaLime,
    );
    porch.position.set(0, 0.42, 1.9);
    const roof = new THREE.Mesh(makeGableGeo(5.8, 1.55, 4.6), M.mangaloreTile);
    roof.position.y = 3.32;
    roof.castShadow = true;
    g.add(plinth, body, porch, roof);
  } else if (mode === 'island') {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.45, 10), M.coralSand);
    plinth.position.y = 0.22;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, 2.3, 10), M.whitewashWall);
    wall.position.y = 1.6;
    wall.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.8, 10), M.coirRoof);
    roof.position.y = 3.65;
    roof.castShadow = true;
    g.add(plinth, wall, roof);
  } else {
    // Stilted North-East bamboo & cane pavilion with steep thatched gable
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.24, 3.8), M.teakWood);
    deck.position.y = 0.9;
    for (const [sx, sz] of [[-2.1, -1.5], [2.1, -1.5], [-2.1, 1.5], [2.1, 1.5]]) {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.95, 6), M.teakWood);
      stilt.position.set(sx, 0.47, sz);
      g.add(stilt);
    }
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 3.0), M.bambooThatch);
    wall.position.y = 2.07;
    wall.castShadow = true;
    const roof = new THREE.Mesh(makeGableGeo(5.2, 1.8, 4.3), M.coirRoof);
    roof.position.y = 3.1;
    roof.castShadow = true;
    g.add(deck, wall, roof);
  }
  g.scale.setScalar(scale);
  return g;
}

function addPrayerFlags(parent: THREE.Group, x1: number, z1: number, x2: number, z2: number, y: number): void {
  const colors = [0x2563eb, 0xf8fafc, 0xdc2626, 0x16a34a, 0xfacc15];
  const count = 8;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const fx = x1 + (x2 - x1) * t;
    const fz = z1 + (z2 - z1) * t;
    const sag = Math.sin(t * Math.PI) * 0.65;
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.3, 0.04),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.72 }),
    );
    flag.position.set(fx, y - sag, fz);
    parent.add(flag);
  }
}

/**
 * Builds sculpted, non-boxy 3D landmarks and matching regional building clusters
 * for ALL remaining 25 Indian states & union territories outside the Top 12,
 * strictly anchored at true India GPS coordinates (`TRUE_INDIA_GEO`).
 */
export function buildRemainingStatesLandmarks(scene: THREE.Object3D, colliders: Collider[]): void {
  const M = getIndianMonumentMaterials(8);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
  const cascadeMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.16,
  });

  const place = (obj: THREE.Group, x: number, z: number, hw: number, hd: number, label: string) => {
    obj.position.set(x, 0, z);
    scene.add(obj);
    colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, label });
  };

  // ── 1. JAMMU & KASHMIR (Dal Lake Cedar Houseboat & Shikara Pavilion) ──
  {
    const p = TRUE_INDIA_GEO.jk;
    const g = new THREE.Group();
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.2, 0.16, 20), M.reflectingWater);
    lake.position.y = 0.08;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.85, 3.2), M.teakWood);
    hull.position.y = 0.55;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 4), M.teakWood);
    bow.rotation.z = -Math.PI / 2;
    bow.rotation.x = Math.PI / 4;
    bow.position.set(5.1, 0.72, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 2.7), M.bambooThatch);
    cabin.position.y = 2.05;
    cabin.castShadow = true;
    const roof = new THREE.Mesh(makeGableGeo(3.5, 1.35, 7.1), M.slateRoof);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 3.15;
    g.add(lake, hull, bow, cabin, roof);
    place(g, p.worldX, p.worldZ, 4.4, 2.0, 'Dal Lake Houseboat');
    const b1 = buildRegionalBuilding('himalayan', M, 0.78);
    b1.position.set(p.worldX - 11, 0, p.worldZ - 6);
    scene.add(b1);
  }

  // ── 2. LADAKH (Shanti Stupa & Pangong Reflection Basin) ──
  {
    const p = TRUE_INDIA_GEO.ladakh;
    const g = new THREE.Group();
    const pangong = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.14, 5.2), M.reflectingWater);
    pangong.position.set(0, 0.07, 6.2);
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 1.1, 20), M.whitewashWall);
    t1.position.y = 0.55;
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.4, 1.2, 20), M.whitewashWall);
    t2.position.y = 1.7;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.15, 0.35, 20), M.crimsonBand);
    band.position.y = 2.35;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), M.marble);
    dome.position.y = 2.4;
    dome.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 10), M.goldLeaf);
    spire.position.y = 6.5;
    g.add(pangong, t1, t2, band, dome, spire);
    addPrayerFlags(g, -4.6, 3.2, 4.6, 3.2, 3.8);
    place(g, p.worldX, p.worldZ, 5.4, 5.4, 'Shanti Stupa Ladakh');
    const b1 = buildRegionalBuilding('himalayan', M, 0.72);
    b1.position.set(p.worldX + 10, 0, p.worldZ - 4);
    scene.add(b1);
  }

  // ── 3. HIMACHAL PRADESH (Shimla Ridge Christ Church) ──
  {
    const p = TRUE_INDIA_GEO.hp;
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.65, 9.2), M.himalayanGranite);
    plinth.position.y = 0.32;
    const nave = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 7.6), M.mustardColonial);
    nave.position.y = 2.85;
    nave.castShadow = true;
    const roof = new THREE.Mesh(makeGableGeo(6.4, 2.2, 8.2), M.slateRoof);
    roof.position.y = 5.05;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.8, 2.6), M.mustardColonial);
    tower.position.set(0, 4.55, 3.2);
    const belfry = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.8, 4), M.slateRoof);
    belfry.rotation.y = Math.PI / 4;
    belfry.position.set(0, 9.85, 3.2);
    const lancet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 0.16), M.archVoid);
    lancet.position.set(0, 3.2, 4.52);
    g.add(plinth, nave, roof, tower, belfry, lancet);
    place(g, p.worldX, p.worldZ, 3.5, 4.6, 'Shimla Christ Church');
    const b1 = buildRegionalBuilding('himalayan', M, 0.8);
    b1.position.set(p.worldX - 9, 0, p.worldZ + 3);
    scene.add(b1);
  }

  // ── 4. CHANDIGARH (Open Hand Monument & Rock Garden Terraces) ──
  {
    const p = TRUE_INDIA_GEO.chandigarh;
    const g = new THREE.Group();
    const court = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.8, 0.45, 20), M.limestone);
    court.position.y = 0.22;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.8, 1.1), M.limestone);
    pillar.position.y = 2.8;
    const handShape = new THREE.Shape();
    handShape.moveTo(-1.1, 0);
    handShape.quadraticCurveTo(-2.8, 1.4, -2.4, 3.1);
    handShape.lineTo(-1.2, 2.4);
    handShape.lineTo(-0.7, 3.8);
    handShape.lineTo(0.2, 2.5);
    handShape.lineTo(1.2, 3.6);
    handShape.lineTo(2.4, 2.8);
    handShape.quadraticCurveTo(2.1, 1.1, 1.1, 0);
    handShape.closePath();
    const handGeo = new THREE.ExtrudeGeometry(handShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08 });
    handGeo.translate(0, 0, -0.21);
    const hand = new THREE.Mesh(handGeo, M.rivetedSteel);
    hand.position.y = 5.1;
    hand.castShadow = true;
    const rockArch = new THREE.Mesh(
      new THREE.ExtrudeGeometry(makeArchShape(5.2, 2.8, 2.4, 2.0), { depth: 0.9, bevelEnabled: false }),
      M.kharodiBasalt,
    );
    rockArch.position.set(-4.2, 0.45, 2.5);
    g.add(court, pillar, hand, rockArch);
    place(g, p.worldX, p.worldZ, 3.2, 3.2, 'Open Hand Chandigarh');
    const b1 = buildRegionalBuilding('gujarat_modern', M, 0.72);
    b1.position.set(p.worldX + 9, 0, p.worldZ);
    scene.add(b1);
  }

  // ── 5. HARYANA (Gurugram CyberHub Curved Glass Sky-Arch) ──
  {
    const p = TRUE_INDIA_GEO.haryana;
    const g = new THREE.Group();
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.4, 0.36, 18), M.darkSteel);
    plaza.position.y = 0.18;
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 0.36, 0),
      new THREE.Vector3(-2.6, 5.2, 0),
      new THREE.Vector3(0, 7.2, 0),
      new THREE.Vector3(2.6, 5.2, 0),
      new THREE.Vector3(4.2, 0.36, 0),
    ]);
    const skyArch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, 0.95, 10, false), M.glassModern);
    skyArch.castShadow = true;
    const finRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.14, 8, 28, Math.PI), M.goldLeaf);
    finRing.position.y = 0.4;
    g.add(plaza, skyArch, finRing);
    place(g, p.worldX, p.worldZ, 4.6, 2.4, 'Gurugram CyberHub Arch');
  }

  // ── 6. SWADES KISAN GAON (Octagonal Stepped Village Baoli & Chaupal) ──
  {
    const p = TRUE_INDIA_GEO.village;
    const g = new THREE.Group();
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.55, 8), M.buffSandstone);
    platform.position.y = 0.27;
    const wellRim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.38, 8, 12), M.terracottaBrick);
    wellRim.rotation.x = Math.PI / 2;
    wellRim.position.y = 0.92;
    const water = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.18, 12), M.reflectingWater);
    water.position.y = 0.65;
    for (const sx of [-1.85, 1.85]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.0, 8), M.teakWood);
      post.position.set(sx, 2.0, 0);
      g.add(post);
    }
    const canopy = new THREE.Mesh(makeGableGeo(4.8, 1.35, 3.2), M.coirRoof);
    canopy.position.y = 3.4;
    g.add(platform, wellRim, water, canopy);
    place(g, p.worldX, p.worldZ, 4.8, 4.8, 'Gaon Panchayat Chaupal');
  }

  // ── 7. BIHAR (Nalanda Carved Brick Arched Cloister beside Mahabodhi) ──
  {
    const p = TRUE_INDIA_GEO.bihar;
    const b1 = buildRegionalBuilding('kalinga_stone', M, 0.78);
    b1.position.set(p.worldX + 10, 0, p.worldZ + 3);
    scene.add(b1);
    const cloister = new THREE.Group();
    const wall = new THREE.Mesh(
      new THREE.ExtrudeGeometry(makeArchShape(6.8, 3.4, 2.2, 2.3), { depth: 1.2, bevelEnabled: false }),
      M.terracottaBrick,
    );
    cloister.add(wall);
    place(cloister, p.worldX - 8.5, p.worldZ + 2, 3.4, 1.2, 'Nalanda Brick Arch');
  }

  // ── 8. SIKKIM (Rumtek Monastery Pagoda & Kanchenjunga Gate) ──
  {
    const p = TRUE_INDIA_GEO.sikkim;
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 5.4), M.whitewashWall);
    base.position.y = 1.4;
    base.castShadow = true;
    const crimson = new THREE.Mesh(new THREE.BoxGeometry(7.45, 0.65, 5.65), M.crimsonBand);
    crimson.position.y = 2.7;
    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 1.5, 4), M.slateRoof);
    tier1.rotation.y = Math.PI / 4;
    tier1.position.y = 3.7;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 3.2), M.crimsonBand);
    upper.position.y = 4.65;
    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.4, 4), M.goldLeaf);
    tier2.rotation.y = Math.PI / 4;
    tier2.position.y = 6.1;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.3, 8), M.goldLeaf);
    finial.position.y = 7.4;
    g.add(base, crimson, tier1, upper, tier2, finial);
    addPrayerFlags(g, -4.4, 3.4, 4.4, 3.4, 3.1);
    place(g, p.worldX, p.worldZ, 3.6, 2.8, 'Rumtek Monastery');
  }

  // ── 9. ARUNACHAL PRADESH (Tawang Prayer-Flag Chorten beside Monastery) ──
  {
    const p = MONUMENT_ANCHORS.tawangMonastery;
    const g = new THREE.Group();
    const chorten = new THREE.Mesh(makeDomeGeo(1.4, 2.2, 12), M.whitewashWall);
    chorten.position.y = 0.6;
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.6, 3.0), M.crimsonBand);
    base.position.y = 0.3;
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.2, 8), M.goldLeaf);
    pin.position.y = 3.4;
    g.add(base, chorten, pin);
    addPrayerFlags(g, -4.2, 0, 4.2, 0, 2.9);
    place(g, p.x + 8.5, p.z + 2, 1.8, 1.8, 'Tawang Chorten');
  }

  // ── 10. ASSAM (Kamakhya Temple Nilachal Beehive Shikhara) ──
  {
    const p = TRUE_INDIA_GEO.assam;
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 1.1, 14), M.terracottaBrick);
    plinth.position.y = 0.55;
    const garbh = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 2.6, 12), M.whitewashWall);
    garbh.position.y = 2.4;
    garbh.castShadow = true;
    const beehive = new THREE.Mesh(makeBeehiveGeo(3.2, 4.2, 14), M.goaLime);
    beehive.position.y = 3.65;
    beehive.castShadow = true;
    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 8), M.goldLeaf);
    kalash.position.y = 8.45;
    const mandapa = new THREE.Mesh(makeDomeGeo(1.85, 2.0, 12), M.terracottaBrick);
    mandapa.position.set(0, 1.1, 4.0);
    g.add(plinth, garbh, beehive, kalash, mandapa);
    place(g, p.worldX, p.worldZ, 4.4, 4.4, 'Kamakhya Temple');
    const b1 = buildCoastalVilla(M, 'bamboo', 0.85);
    b1.position.set(p.worldX - 9, 0, p.worldZ + 3);
    scene.add(b1);
  }

  // ── 11. NAGALAND (Hornbill Kisama Morung Heritage Longhouse) ──
  {
    const p = TRUE_INDIA_GEO.nagaland;
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.7, 4.4), M.teakWood);
    base.position.y = 0.35;
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.4, 3.6), M.bambooThatch);
    body.position.y = 1.9;
    const roof = new THREE.Mesh(makeGableGeo(4.8, 3.6, 7.6), M.coirRoof);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 3.0;
    roof.castShadow = true;
    // Iconic crossed Naga mithun-horn ridge finials
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.4, 6), M.teakWood);
      horn.position.set(3.85, 6.9, sx * 0.52);
      horn.rotation.x = sx * 0.55;
      g.add(horn);
    }
    g.add(base, body, roof);
    place(g, p.worldX, p.worldZ, 3.6, 2.4, 'Kisama Morung Hall');
  }

  // ── 12. MANIPUR (Kangla Sha Dragon Gate & Loktak Phumdi Pavilion) ──
  {
    const p = TRUE_INDIA_GEO.manipur;
    const g = new THREE.Group();
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.1, 0.16, 18), M.reflectingWater);
    pool.position.y = 0.08;
    const gate = new THREE.Mesh(
      new THREE.ExtrudeGeometry(makeArchShape(6.2, 4.4, 2.6, 3.2), { depth: 1.0, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05 }),
      M.whitewashWall,
    );
    gate.position.set(0, 0.16, -0.5);
    gate.castShadow = true;
    // Twin Kangla Sha guardian spires
    for (const sx of [-2.4, 2.4]) {
      const sha = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.6, 8), M.crimsonBand);
      sha.position.set(sx, 5.2, 0);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), M.goldLeaf);
      crown.position.set(sx, 6.6, 0);
      g.add(sha, crown);
    }
    g.add(pool, gate);
    place(g, p.worldX, p.worldZ, 3.4, 1.4, 'Kangla Gate Manipur');
  }

  // ── 13. MIZORAM (Aizawl Solomon Temple Porch & Blue Hill Falls) ──
  {
    const p = TRUE_INDIA_GEO.mizoram;
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.75, 5.8), M.marble);
    plinth.position.y = 0.37;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.6, 4.6), M.whitewashWall);
    hall.position.y = 2.55;
    hall.castShadow = true;
    const dome = new THREE.Mesh(makeDomeGeo(2.0, 2.4, 16), M.coralSand);
    dome.position.y = 4.35;
    for (const [cx, cz] of [[-2.4, 2.4], [0, 2.4], [2.4, 2.4]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.5, 8), M.marble);
      col.position.set(cx, 2.5, cz);
      g.add(col);
    }
    g.add(plinth, hall, dome);
    place(g, p.worldX, p.worldZ, 3.6, 2.9, 'Solomon Temple Aizawl');
  }

  // ── 14. TRIPURA (Neermahal Floating Water Palace) ──
  {
    const p = TRUE_INDIA_GEO.tripura;
    const g = new THREE.Group();
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.6, 0.16, 20), M.reflectingWater);
    lake.position.y = 0.08;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.65, 5.4), M.marble);
    deck.position.y = 0.45;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.0, 4.2), M.whitewashWall);
    hall.position.y = 2.25;
    hall.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.35, 4.5), M.redSandstone);
    band.position.y = 3.85;
    const mainDome = new THREE.Mesh(makeDomeGeo(1.5, 2.2, 16), M.marble);
    mainDome.position.y = 4.0;
    for (const [cx, cz] of [[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.6], [2.6, 1.6]]) {
      const mini = new THREE.Mesh(makeDomeGeo(0.68, 1.1, 10), M.redSandstone);
      mini.position.set(cx, 4.0, cz);
      g.add(mini);
    }
    g.add(lake, deck, hall, band, mainDome);
    place(g, p.worldX, p.worldZ, 3.8, 2.7, 'Neermahal Water Palace');
  }

  // ── 15. MEGHALAYA (Living Root Arch Bridge beside Nohkalikai Falls) ──
  {
    const p = MONUMENT_ANCHORS.meghalayaFalls;
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 0.2, 0),
      new THREE.Vector3(-2.0, 2.2, 0),
      new THREE.Vector3(0, 2.65, 0),
      new THREE.Vector3(2.0, 2.2, 0),
      new THREE.Vector3(4.2, 0.2, 0),
    ]);
    const arch1 = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.32, 8, false), M.teakWood);
    arch1.position.z = -0.7;
    const arch2 = arch1.clone();
    arch2.position.z = 0.7;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 1.6), M.bambooThatch);
    deck.position.y = 2.55;
    g.add(arch1, arch2, deck);
    place(g, p.x - 10, p.z + 6, 3.6, 1.2, 'Living Root Bridge');
  }

  // ── 16. JHARKHAND (Baidyanath Curved Nagara Temple & Hundru Cascade) ──
  {
    const p = TRUE_INDIA_GEO.jharkhand;
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 6.2), M.buffSandstone);
    plinth.position.y = 0.45;
    const spire = new THREE.Mesh(makeBeehiveGeo(2.35, 6.4, 12), M.buffSandstone);
    spire.position.y = 0.9;
    spire.castShadow = true;
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 8), M.goldLeaf);
    pin.position.y = 7.9;
    const cliff = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5.4, 8), rockMat);
    cliff.position.set(5.2, 2.7, -1.2);
    const fall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.8, 0.55), cascadeMat);
    fall.position.set(5.2, 2.4, 1.1);
    g.add(plinth, spire, pin, cliff, fall);
    place(g, p.worldX, p.worldZ, 3.4, 3.2, 'Baidyanath & Hundru');
  }

  // ── 17. CHHATTISGARH (Chitrakote Wide Horseshoe Waterfall) ──
  {
    const p = TRUE_INDIA_GEO.chhattisgarh;
    const g = new THREE.Group();
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.16, 20), M.reflectingWater);
    pool.position.set(0, 0.08, 2.4);
    const cliffArc = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 6.2, 6.4, 18, 1, true, Math.PI * 0.15, Math.PI * 0.7),
      rockMat,
    );
    cliffArc.position.y = 3.2;
    const waterArc = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.2, 6.2, 18, 1, true, Math.PI * 0.2, Math.PI * 0.6),
      cascadeMat,
    );
    waterArc.position.y = 3.1;
    g.add(pool, cliffArc, waterArc);
    place(g, p.worldX, p.worldZ, 5.2, 3.8, 'Chitrakote Falls');
    const b1 = buildRegionalBuilding('kalinga_stone', M, 0.76);
    b1.position.set(p.worldX - 10, 0, p.worldZ + 3);
    scene.add(b1);
  }

  // ── 18. MADHYA PRADESH (Khajuraho Sculpted Sandstone Spire beside Sanchi) ──
  {
    const p = MONUMENT_ANCHORS.sanchiStupa;
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.3, 4.8), M.buffSandstone);
    plinth.position.y = 0.65;
    const main = new THREE.Mesh(makeBeehiveGeo(2.0, 6.8, 12), M.buffSandstone);
    main.position.y = 1.3;
    main.castShadow = true;
    const sub1 = new THREE.Mesh(makeBeehiveGeo(0.95, 3.6, 10), M.buffSandstone);
    sub1.position.set(-1.3, 1.3, 0);
    const sub2 = sub1.clone();
    sub2.position.set(1.3, 1.3, 0);
    const kal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 8), M.goldLeaf);
    kal.position.y = 8.6;
    g.add(plinth, main, sub1, sub2, kal);
    place(g, p.x + 11.5, p.z + 2, 2.8, 2.4, 'Khajuraho Shrine');
  }

  // ── 19. DAMAN & DIU (Diu Sea Fort Circular Laterite Bastion) ──
  {
    const p = TRUE_INDIA_GEO.dnh_dd;
    const g = new THREE.Group();
    const bastion = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 4.0, 16), M.lateriteStone);
    bastion.position.y = 2.0;
    bastion.castShadow = true;
    const parapet = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.35, 8, 18), M.goaLime);
    parapet.rotation.x = Math.PI / 2;
    parapet.position.y = 4.0;
    const beacon = buildLighthouse(5.6, 0.85, M.whitewashWall, M.lateriteStone, M.lanternGlow, M.darkSteel);
    beacon.position.y = 4.0;
    g.add(bastion, parapet, beacon);
    place(g, p.worldX, p.worldZ, 4.5, 4.5, 'Diu Sea Fort');
  }

  // ── 20. GOA (Basilica of Bom Jesus & Aguada Lighthouse) ──
  {
    const p = TRUE_INDIA_GEO.goa;
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.65, 9.6), M.lateriteStone);
    plinth.position.y = 0.32;
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.8, 8.2), M.lateriteStone);
    body.position.y = 3.05;
    body.castShadow = true;
    const facade = new THREE.Mesh(new THREE.BoxGeometry(6.5, 5.6, 0.8), M.goaLime);
    facade.position.set(0, 3.45, 4.15);
    const ped = new THREE.Mesh(makeGableGeo(6.2, 2.2, 0.85), M.goaLime);
    ped.position.set(0, 6.25, 4.15);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.6, 0.25), M.archVoid);
    door.position.set(0, 1.95, 4.55);
    const lh = buildLighthouse(8.2, 0.95, M.whitewashWall, M.redSandstone, M.lanternGlow, M.darkSteel);
    lh.position.set(6.4, 0, -1.8);
    g.add(plinth, body, facade, ped, door, lh);
    place(g, p.worldX, p.worldZ, 3.6, 4.8, 'Basilica of Bom Jesus');
    const v1 = buildCoastalVilla(M, 'goa', 0.88);
    v1.position.set(p.worldX - 8.5, 0, p.worldZ + 2);
    scene.add(v1);
  }

  // ── 21. ANDHRA PRADESH (Tirupati Golden Ananda Nilayam Vimana) ──
  {
    const p = TRUE_INDIA_GEO.andhra_pradesh;
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.4, 6.2), M.ivoryGranite);
    base.position.y = 1.2;
    base.castShadow = true;
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 4.8), M.gopuramPainted);
    t1.position.y = 3.1;
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.3, 3.6), M.gopuramPainted);
    t2.position.y = 4.45;
    const vimana = new THREE.Mesh(makeDomeGeo(1.75, 2.6, 16), M.goldLeaf);
    vimana.position.y = 5.1;
    const kal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.2, 8), M.goldLeaf);
    kal.position.y = 8.15;
    g.add(base, t1, t2, vimana, kal);
    place(g, p.worldX, p.worldZ, 3.6, 3.1, 'Tirupati Balaji Vimana');
  }

  // ── 22. PUDUCHERRY (French Colonial White Town Corner Villa) ──
  {
    const p = MONUMENT_ANCHORS.matrimandir;
    const v = buildCoastalVilla(M, 'goa', 0.84);
    v.position.set(p.x + 9.2, 0, p.z + 2);
    scene.add(v);
  }

  // ── 23. KERALA (Nalukettu Mangalore-Tile Heritage House) ──
  {
    const p = MONUMENT_ANCHORS.keralaPavilion;
    const k = buildRegionalBuilding('karnataka_dravidian', M, 0.82);
    k.position.set(p.x - 10.5, 0, p.z - 2);
    scene.add(k);
  }

  // ── 24. LAKSHADWEEP (Kavaratti Coral Atoll Lagoon & Lighthouse) ──
  {
    const p = TRUE_INDIA_GEO.lakshadweep;
    const g = new THREE.Group();
    const lagoon = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.0, 0.14, 20), M.reflectingWater);
    lagoon.position.y = 0.07;
    const atoll = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.55, 16), M.coralSand);
    atoll.position.y = 0.35;
    const lh = buildLighthouse(8.6, 0.95, M.whitewashWall, M.crimsonBand, M.lanternGlow, M.darkSteel);
    lh.position.y = 0.6;
    g.add(lagoon, atoll, lh);
    place(g, p.worldX, p.worldZ, 4.4, 4.4, 'Lakshadweep Lighthouse');
    const hut = buildCoastalVilla(M, 'island', 0.8);
    hut.position.set(p.worldX + 7.5, 0, p.worldZ - 3);
    scene.add(hut);
  }

  // ── 25. ANDAMAN & NICOBAR (Cellular Jail Rotunda & Port Blair Beacon) ──
  {
    const p = TRUE_INDIA_GEO.andaman;
    const g = new THREE.Group();
    const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 4.8, 12), M.terracottaBrick);
    rotunda.position.y = 2.4;
    rotunda.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.4, 12), M.slateRoof);
    cap.position.y = 5.5;
    g.add(rotunda, cap);
    // 3 radiating colonial brick wings echoing the historic star-shaped plan
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.4, 5.8), M.terracottaBrick);
      wing.position.set(Math.sin(a) * 4.4, 1.7, Math.cos(a) * 4.4);
      wing.rotation.y = a;
      wing.castShadow = true;
      g.add(wing);
    }
    const lh = buildLighthouse(7.4, 0.82, M.whitewashWall, M.redSandstone, M.lanternGlow, M.darkSteel);
    lh.position.set(8.2, 0, 2.0);
    g.add(lh);
    place(g, p.worldX, p.worldZ, 5.2, 5.2, 'Cellular Jail Port Blair');
    const hut = buildCoastalVilla(M, 'island', 0.82);
    hut.position.set(p.worldX - 9.5, 0, p.worldZ - 4);
    scene.add(hut);
  }
}
