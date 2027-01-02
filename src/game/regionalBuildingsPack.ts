import * as THREE from 'three';
import { getIndianMonumentMaterials, type IndianMaterialLibrary } from './indianMonumentsPBR';
import { MONUMENT_ANCHORS } from './indiaGeographyRegistry';

type RegionalStyle =
  | 'mughal_north'
  | 'rajput_pink'
  | 'himalayan'
  | 'sikh_marble_gold'
  | 'gujarat_modern'
  | 'mumbai_saracenic'
  | 'deccan_stucco'
  | 'karnataka_dravidian'
  | 'tamil_gopuram'
  | 'kalinga_stone'
  | 'bengal_colonial';

function makePointedArchPanel(w: number, h: number, archW: number, archH: number): THREE.Shape {
  const hw = w * 0.5;
  const ahw = archW * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(-ahw, 0);
  s.lineTo(-ahw, archH * 0.55);
  s.quadraticCurveTo(-ahw, archH * 0.92, 0, archH);
  s.quadraticCurveTo(ahw, archH * 0.92, ahw, archH * 0.55);
  s.lineTo(ahw, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, h);
  s.lineTo(-hw, h);
  s.closePath();
  return s;
}

function makeGableRoofGeo(w: number, h: number, d: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, 0);
  s.lineTo(w * 0.5, 0);
  s.lineTo(0, h);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d * 0.5);
  return geo;
}

function makeMiniDomeGeo(r: number, h: number): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    [
      new THREE.Vector2(r * 0.9, 0),
      new THREE.Vector2(r * 1.04, h * 0.28),
      new THREE.Vector2(r * 0.88, h * 0.62),
      new THREE.Vector2(r * 0.34, h * 0.9),
      new THREE.Vector2(0.01, h),
    ],
    14,
  );
}

function addFacadeArches(
  group: THREE.Group,
  wallMat: THREE.Material,
  voidMat: THREE.Material,
  width: number,
  height: number,
  zFace: number,
  count: number,
  yBase: number,
): void {
  const segW = width / count;
  const shape = makePointedArchPanel(segW, height, segW * 0.56, height * 0.72);
  const archGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
  for (let i = 0; i < count; i++) {
    const cx = -width * 0.5 + segW * (i + 0.5);
    const panel = new THREE.Mesh(archGeo, wallMat);
    panel.position.set(cx, yBase, zFace - 0.12);
    panel.castShadow = true;
    group.add(panel);
    const recess = new THREE.Mesh(new THREE.BoxGeometry(segW * 0.54, height * 0.68, 0.08), voidMat);
    recess.position.set(cx, yBase + height * 0.34, zFace - 0.14);
    group.add(recess);
  }
}

function addMiniChhatri(
  group: THREE.Group,
  x: number,
  y: number,
  z: number,
  stoneMat: THREE.Material,
  domeMat: THREE.Material,
  goldMat: THREE.Material,
  scale = 1,
): void {
  const cg = new THREE.Group();
  const colGeo = new THREE.CylinderGeometry(0.06 * scale, 0.075 * scale, 0.9 * scale, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const c = new THREE.Mesh(colGeo, stoneMat);
    c.position.set(Math.cos(a) * 0.42 * scale, 0.45 * scale, Math.sin(a) * 0.42 * scale);
    cg.add(c);
  }
  const eave = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * scale, 0.72 * scale, 0.14 * scale, 6),
    stoneMat,
  );
  eave.position.y = 0.92 * scale;
  const dome = new THREE.Mesh(makeMiniDomeGeo(0.45 * scale, 0.68 * scale), domeMat);
  dome.position.y = 0.98 * scale;
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.32 * scale, 6), goldMat);
  pin.position.y = 1.78 * scale;
  cg.add(eave, dome, pin);
  cg.position.set(x, y, z);
  group.add(cg);
}

/**
 * Constructs a rich non-boxy multi-part regional Indian heritage building with
 * plinth, arched/pillared facade, projecting cornices/eaves, regional balconies,
 * and sculpted roofs/domes/chhatris. Pivot sits strictly flush at bottom-center (y = 0).
 */
export function buildRegionalBuilding(
  style: RegionalStyle,
  M: IndianMaterialLibrary,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();

  const addPlinth = (w: number, d: number, h: number, mat: THREE.Material) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    p.position.y = h * 0.5;
    p.receiveShadow = true;
    g.add(p);
  };

  switch (style) {
    case 'mughal_north': {
      addPlinth(6.4, 4.8, 0.45, M.redSandstone);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 3.9), M.buffSandstone);
      body.position.y = 2.25;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      addFacadeArches(g, M.redSandstone, M.archVoid, 5.4, 2.5, 2.02, 3, 0.45);
      const chhajja = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.22, 4.6), M.redSandstone);
      chhajja.position.y = 4.1;
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.55, 4.1), M.buffSandstone);
      parapet.position.y = 4.48;
      g.add(chhajja, parapet);
      addMiniChhatri(g, -2.0, 4.75, 0, M.redSandstone, M.marble, M.goldLeaf, 0.9);
      addMiniChhatri(g, 2.0, 4.75, 0, M.redSandstone, M.marble, M.goldLeaf, 0.9);
      break;
    }
    case 'rajput_pink': {
      addPlinth(5.8, 4.4, 0.42, M.jaipurWhiteTrim);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.6, 3.8), M.pinkJaipur);
      body.position.y = 2.72;
      body.castShadow = true;
      g.add(body);
      for (const fy of [2.1, 3.95]) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.18, 4.25), M.jaipurWhiteTrim);
        band.position.y = fy;
        g.add(band);
      }
      // Sculpted projecting octagonal jharokha bays on front facade
      for (const jx of [-1.55, 0, 1.55]) {
        const bay = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.46, 1.7, 6), M.pinkJaipur);
        bay.position.set(jx, 3.05, 2.05);
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.62, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
          M.jaipurWhiteTrim,
        );
        cap.scale.set(1.0, 0.65, 0.85);
        cap.position.set(jx, 3.92, 2.05);
        g.add(bay, cap);
      }
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), M.pinkJaipur);
      crown.scale.set(1.5, 0.65, 0.8);
      crown.position.y = 5.0;
      g.add(crown);
      addMiniChhatri(g, -2.0, 5.0, 0.2, M.jaipurWhiteTrim, M.pinkJaipur, M.goldLeaf, 0.75);
      addMiniChhatri(g, 2.0, 5.0, 0.2, M.jaipurWhiteTrim, M.pinkJaipur, M.goldLeaf, 0.75);
      break;
    }
    case 'himalayan': {
      addPlinth(5.6, 4.6, 0.85, M.himalayanGranite);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.1, 3.8), M.himalayanGranite);
      lower.position.y = 1.9;
      lower.castShadow = true;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.9, 4.1), M.teakWood);
      upper.position.y = 3.85;
      upper.castShadow = true;
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.22, 4.5), M.teakWood);
      balcony.position.y = 2.95;
      const roof = new THREE.Mesh(makeGableRoofGeo(6.2, 2.15, 5.2), M.slateRoof);
      roof.position.y = 4.78;
      roof.castShadow = true;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 5.3), M.goldLeaf);
      ridge.position.y = 6.9;
      g.add(lower, upper, balcony, roof, ridge);
      break;
    }
    case 'sikh_marble_gold': {
      addPlinth(6.2, 4.6, 0.45, M.marble);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.4, 3.8), M.marble);
      body.position.y = 2.15;
      body.castShadow = true;
      g.add(body);
      addFacadeArches(g, M.marble, M.archVoid, 5.2, 2.35, 1.98, 3, 0.45);
      const eave = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.22, 4.3), M.goldLeaf);
      eave.position.y = 3.92;
      const centralDome = new THREE.Mesh(makeMiniDomeGeo(1.15, 1.65), M.goldLeaf);
      centralDome.position.y = 4.02;
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 8), M.goldLeaf);
      pin.position.y = 5.9;
      g.add(eave, centralDome, pin);
      addMiniChhatri(g, -2.0, 4.0, 0, M.marble, M.goldLeaf, M.goldLeaf, 0.72);
      addMiniChhatri(g, 2.0, 4.0, 0, M.marble, M.goldLeaf, M.goldLeaf, 0.72);
      break;
    }
    case 'gujarat_modern': {
      addPlinth(6.0, 4.6, 0.4, M.darkSteel);
      // Curved contemporary glass pavilion with bronze sun-shading vertical fins
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.85, 1.8, 18), M.limestone);
      podium.scale.set(1.15, 1, 0.85);
      podium.position.y = 1.3;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.15, 4.6, 18), M.glassModern);
      tower.scale.set(1.2, 1, 0.82);
      tower.position.y = 4.4;
      tower.castShadow = true;
      g.add(podium, tower);
      for (let i = -3; i <= 3; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.7, 0.45), M.patinatedBronze);
        fin.position.set(i * 0.62, 4.45, 1.65 - Math.abs(i) * 0.14);
        g.add(fin);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.14, 8, 20), M.patinatedBronze);
      ring.scale.set(1.16, 0.82, 1);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 6.72;
      g.add(ring);
      break;
    }
    case 'mumbai_saracenic': {
      addPlinth(6.4, 4.8, 0.48, M.kharodiBasalt);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.2, 4.0), M.kharodiBasalt);
      body.position.y = 2.58;
      body.castShadow = true;
      g.add(body);
      addFacadeArches(g, M.kharodiBasalt, M.archVoid, 5.4, 2.4, 2.08, 3, 0.48);
      // Curved art-deco / Indo-Saracenic corner turret
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 5.5, 12), M.kharodiBasalt);
      turret.position.set(2.55, 2.95, 1.75);
      const tDome = new THREE.Mesh(makeMiniDomeGeo(0.92, 1.35), M.darkTrim);
      tDome.position.set(2.55, 5.7, 1.75);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.34, 4.4), M.buffSandstone);
      cornice.position.y = 4.78;
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.52, 8), M.goldLeaf);
      finial.position.set(2.55, 7.25, 1.75);
      g.add(turret, tDome, cornice, finial);
      break;
    }
    case 'deccan_stucco': {
      addPlinth(5.8, 4.4, 0.42, M.darkTrim);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 3.8), M.deccanStucco);
      body.position.y = 2.22;
      body.castShadow = true;
      g.add(body);
      addFacadeArches(g, M.deccanStucco, M.archVoid, 5.0, 2.5, 1.98, 2, 0.42);
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.48, 4.15), M.marble);
      parapet.position.y = 4.25;
      g.add(parapet);
      for (const [cx, cz] of [[-2.4, -1.7], [2.4, -1.7], [-2.4, 1.7], [2.4, 1.7]]) {
        const min = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 5.0, 8), M.deccanStucco);
        min.position.set(cx, 2.9, cz);
        const cap = new THREE.Mesh(makeMiniDomeGeo(0.28, 0.52), M.marble);
        cap.position.set(cx, 5.4, cz);
        g.add(min, cap);
      }
      break;
    }
    case 'karnataka_dravidian': {
      addPlinth(6.4, 4.8, 0.55, M.bangalorePorphyry);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.0), M.bangalorePorphyry);
      body.position.y = 2.15;
      body.castShadow = true;
      g.add(body);
      // Fluted granite colonnade porch + Mangalore terracotta sloped side canopy
      for (let i = -2; i <= 2; i++) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 2.8, 10), M.ivoryGranite);
        col.position.set(i * 1.15, 1.95, 2.28);
        g.add(col);
      }
      const canopy = new THREE.Mesh(makeGableRoofGeo(6.2, 1.1, 4.9), M.mangaloreTile);
      canopy.position.y = 3.72;
      canopy.castShadow = true;
      const vimana = new THREE.Mesh(makeMiniDomeGeo(0.95, 1.45), M.bangalorePorphyry);
      vimana.position.y = 4.6;
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 8), M.goldLeaf);
      pin.position.y = 6.22;
      g.add(canopy, vimana, pin);
      break;
    }
    case 'tamil_gopuram': {
      addPlinth(5.8, 4.6, 0.5, M.buffSandstone);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.4, 3.8), M.ivoryGranite);
      lower.position.y = 1.7;
      lower.castShadow = true;
      g.add(lower);
      for (let t = 0; t < 3; t++) {
        const w = 4.6 - t * 0.72;
        const d = 3.4 - t * 0.45;
        const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, d), M.gopuramPainted);
        tier.position.y = 2.9 + t * 0.85 + 0.42;
        tier.castShadow = true;
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.14, d + 0.25), M.goldLeaf);
        band.position.y = 2.9 + (t + 1) * 0.85;
        g.add(tier, band);
      }
      const sala = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, 2.4, 12, 1, false, 0, Math.PI),
        M.gopuramPainted,
      );
      sala.rotation.z = Math.PI / 2;
      sala.position.y = 5.45;
      g.add(sala);
      break;
    }
    case 'kalinga_stone': {
      addPlinth(5.6, 4.6, 0.75, M.khondalite);
      const sanctum = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 3.8), M.khondalite);
      sanctum.position.y = 1.95;
      sanctum.castShadow = true;
      g.add(sanctum);
      // Stepped pyramidal pidha roof tiers typical of Odishan Kalinga architecture
      for (let t = 0; t < 4; t++) {
        const w = 5.0 - t * 0.75;
        const d = 4.2 - t * 0.62;
        const pidha = new THREE.Mesh(new THREE.BoxGeometry(w, 0.48, d), M.khondalite);
        pidha.position.y = 3.35 + t * 0.56;
        pidha.castShadow = true;
        g.add(pidha);
      }
      const amalaka = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.28, 12), M.khondalite);
      amalaka.position.y = 5.55;
      const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 8), M.goldLeaf);
      kalash.position.y = 6.08;
      g.add(amalaka, kalash);
      break;
    }
    case 'bengal_colonial': {
      addPlinth(6.2, 4.6, 0.45, M.whitewashWall);
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.0, 3.9), M.mustardColonial);
      body.position.y = 2.45;
      body.castShadow = true;
      g.add(body);
      addFacadeArches(g, M.whitewashWall, M.archVoid, 5.2, 2.2, 2.02, 3, 0.45);
      // Wrought-iron upper veranda railing & classical pediment
      const balc = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.16, 0.9), M.whitewashWall);
      balc.position.set(0, 2.75, 2.3);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 0.08), M.darkSteel);
      rail.position.set(0, 3.04, 2.7);
      const ped = new THREE.Mesh(makeGableRoofGeo(5.9, 1.05, 4.3), M.mangaloreTile);
      ped.position.y = 4.46;
      ped.castShadow = true;
      g.add(balc, rail, ped);
      break;
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Places non-boxy regional building clusters around each of the Top 12 iconic
 * state monuments using true India anchor coordinates, forming believable
 * real-life architectural neighborhoods around every landmark.
 */
export function buildTop12RegionalClusters(
  scene: THREE.Object3D,
  colliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number; label?: string }>,
): void {
  const M = getIndianMonumentMaterials(8);

  const clusters: Array<{
    cx: number;
    cz: number;
    style: RegionalStyle;
    label: string;
    offsets: Array<[number, number, number, number]>; // [dx, dz, rotY, scale]
  }> = [
    {
      cx: MONUMENT_ANCHORS.indiaGate.x,
      cz: MONUMENT_ANCHORS.indiaGate.z,
      style: 'mughal_north',
      label: 'Lutyens Heritage Wing',
      offsets: [[-14, -9, 0.2, 0.95], [14, -9, -0.2, 0.95], [16, 6, -1.5, 0.85]],
    },
    {
      cx: MONUMENT_ANCHORS.redFort.x,
      cz: MONUMENT_ANCHORS.redFort.z,
      style: 'mughal_north',
      label: 'Shahjahanabad Haveli',
      offsets: [[-13, 4, 1.4, 0.9], [13, 4, -1.4, 0.88]],
    },
    {
      cx: MONUMENT_ANCHORS.tajMahal.x,
      cz: MONUMENT_ANCHORS.tajMahal.z,
      style: 'mughal_north',
      label: 'Agra Tajganj Pavilion',
      offsets: [[-15, -4, 1.57, 0.9], [15, -4, -1.57, 0.9], [-14, 14, 0.3, 0.82], [14, 14, -0.3, 0.82]],
    },
    {
      cx: MONUMENT_ANCHORS.hawaMahal.x,
      cz: MONUMENT_ANCHORS.hawaMahal.z,
      style: 'rajput_pink',
      label: 'Pink City Haveli',
      offsets: [[-10, -10, 0.3, 0.96], [-10, 10, -0.2, 0.92], [11, -9, -1.3, 0.88]],
    },
    {
      cx: MONUMENT_ANCHORS.goldenTemple.x,
      cz: MONUMENT_ANCHORS.goldenTemple.z,
      style: 'sikh_marble_gold',
      label: 'Amritsar Heritage Sarai',
      offsets: [[-18, -6, 1.57, 0.95], [18, -6, -1.57, 0.95], [-16, 12, 0.4, 0.9], [16, 12, -0.4, 0.9]],
    },
    {
      cx: MONUMENT_ANCHORS.kedarnath.x,
      cz: MONUMENT_ANCHORS.kedarnath.z,
      style: 'himalayan',
      label: 'Garhwal Dharamshala',
      offsets: [[-11, 4, 0.4, 0.92], [11, 4, -0.4, 0.9], [-12, -7, 1.2, 0.82]],
    },
    {
      cx: MONUMENT_ANCHORS.statueOfUnity.x,
      cz: MONUMENT_ANCHORS.statueOfUnity.z,
      style: 'gujarat_modern',
      label: 'Ekta Nagar Pavilion',
      offsets: [[-14, 8, 0.4, 0.92], [14, 8, -0.4, 0.95], [15, -9, -1.2, 0.88]],
    },
    {
      cx: MONUMENT_ANCHORS.gatewayOfIndia.x,
      cz: MONUMENT_ANCHORS.gatewayOfIndia.z,
      style: 'mumbai_saracenic',
      label: 'Colaba Heritage Arcade',
      offsets: [[14, -10, -1.57, 1.0], [14, 10, -1.57, 0.94], [-10, -15, 0.1, 0.9]],
    },
    {
      cx: MONUMENT_ANCHORS.charminar.x,
      cz: MONUMENT_ANCHORS.charminar.z,
      style: 'deccan_stucco',
      label: 'Laad Bazaar Mansion',
      offsets: [[-11, -10, 0.25, 0.92], [11, -10, -0.25, 0.92], [-11, 10, 2.8, 0.88], [11, 10, -2.8, 0.88]],
    },
    {
      cx: MONUMENT_ANCHORS.vidhanaSoudha.x,
      cz: MONUMENT_ANCHORS.vidhanaSoudha.z,
      style: 'karnataka_dravidian',
      label: 'Bengaluru Heritage Wing',
      offsets: [[-15, 4, 1.5, 0.9], [15, 4, -1.5, 0.9], [14, -10, -0.3, 0.86]],
    },
    {
      cx: MONUMENT_ANCHORS.meenakshiTemple.x,
      cz: MONUMENT_ANCHORS.meenakshiTemple.z,
      style: 'tamil_gopuram',
      label: 'Madurai Mandapa Hall',
      offsets: [[-12, -5, 1.4, 0.86], [12, -5, -1.4, 0.86], [0, 14, Math.PI, 0.9]],
    },
    {
      cx: MONUMENT_ANCHORS.konarkSunTemple.x,
      cz: MONUMENT_ANCHORS.konarkSunTemple.z,
      style: 'kalinga_stone',
      label: 'Kalinga Shrine Pavilion',
      offsets: [[-12, -7, 0.35, 0.86], [12, -7, -0.35, 0.86], [12, 8, -1.2, 0.82]],
    },
    {
      cx: MONUMENT_ANCHORS.howrahBridge.x,
      cz: MONUMENT_ANCHORS.howrahBridge.z,
      style: 'bengal_colonial',
      label: 'Kolkata Heritage Building',
      offsets: [[-20, -12, 0.2, 0.96], [20, -12, -0.2, 0.96], [-20, 12, 2.9, 0.92]],
    },
  ];

  for (const cluster of clusters) {
    for (const [dx, dz, rotY, sc] of cluster.offsets) {
      const bld = buildRegionalBuilding(cluster.style, M, sc);
      const wx = cluster.cx + dx;
      const wz = cluster.cz + dz;
      bld.position.set(wx, 0, wz);
      bld.rotation.y = rotY;
      scene.add(bld);
      const hw = 2.6 * sc;
      const hd = 2.1 * sc;
      colliders.push({
        minX: wx - hw,
        maxX: wx + hw,
        minZ: wz - hd,
        maxZ: wz + hd,
        label: cluster.label,
      });
    }
  }
}
