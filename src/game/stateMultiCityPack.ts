import * as THREE from 'three';
import { getStateRegionalProfile } from './indiaRegionalCatalog';
import {
  IndiaStateInfo,
  InteractiveSpot,
  LandmarkInfo,
  RegionalArchStyle,
  RegionalCityDef,
  RegionalItemDef,
} from './types';
import type { ColliderBox } from './world';

export interface MultiCityBuildContext {
  group: THREE.Group;
  stateInfo: IndiaStateInfo;
  getHeight: (x: number, z: number) => number;
  isWater: (x: number, z: number) => boolean;
  colliders: ColliderBox[];
  spots: InteractiveSpot[];
  landmarks: LandmarkInfo[];
  ownedTextures: THREE.Texture[];
  ownedMaterials: THREE.Material[];
  ownedGeometries: THREE.BufferGeometry[];
}

export interface MultiCityCityZone {
  id: string;
  name: string;
  tagline: string;
  specialty: string;
  x: number;
  z: number;
  radius: number;
}

export interface MultiCityHandle {
  cityZones: MultiCityCityZone[];
  update: (elapsed: number) => void;
}

function make3DSignTexture(
  lines: string[],
  bg: string,
  fg: string,
  border: string,
  ownedTextures: THREE.Texture[],
  w = 512,
  h = 192,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(6, Math.round(h * 0.05));
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const count = Math.max(1, lines.length);
    for (let i = 0; i < count; i++) {
      const fontSize = i === 0 ? Math.round(h / (count + 0.75)) : Math.round(h / (count + 1.45));
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const y = ((i + 0.5) / count) * (h - 24) + 12;
      ctx.fillText(lines[i], w / 2, y, w - 34);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(tex);
  return tex;
}

function isInAirportOrRailExclusion(x: number, z: number): boolean {
  // Regional airport runway + apron + link road (`x: -116..-30, z: -60..92`)
  if (x >= -118 && x <= -28 && z >= -62 && z <= 94) return true;
  // Regional railway track + station (`x: -152..-108, z: -48..84`)
  if (x >= -154 && x <= -106 && z >= -48 && z <= 84) return true;
  return false;
}

function resolveDryCityAnchor(
  baseX: number,
  baseZ: number,
  getHeight: (x: number, z: number) => number,
  isWater: (x: number, z: number) => boolean,
): { x: number; z: number } {
  const safe = (x: number, z: number) =>
    Math.abs(x) <= 255 &&
    Math.abs(z) <= 255 &&
    !isInAirportOrRailExclusion(x, z) &&
    !isWater(x, z) &&
    !isWater(x + 8, z) &&
    !isWater(x - 8, z) &&
    !isWater(x, z + 8) &&
    !isWater(x, z - 8) &&
    getHeight(x, z) >= -0.4;

  if (safe(baseX, baseZ)) return { x: baseX, z: baseZ };

  for (let r = 14; r <= 96; r += 14) {
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      const cx = Math.round(baseX + Math.cos(ang) * r);
      const cz = Math.round(baseZ + Math.sin(ang) * r);
      if (safe(cx, cz)) return { x: cx, z: cz };
    }
  }
  return { x: baseX, z: baseZ };
}

function buildCompositeCityLandmark(
  style: RegionalArchStyle,
  accentHex: number,
  matStone: THREE.Material,
  matDark: THREE.Material,
  matGold: THREE.Material,
  matAccent: THREE.Material,
  matGlass: THREE.Material,
  geometries: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();
  const track = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };

  if (style === 'rajput') {
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(10.4, 1.3, 10.4)), matStone);
    plinth.position.y = 0.65;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 5.2, 8.2)), matAccent);
    body.position.y = 3.9;
    body.castShadow = true;
    g.add(body);
    for (const [ox, oz] of [
      [-3.1, -3.1],
      [3.1, -3.1],
      [-3.1, 3.1],
      [3.1, 3.1],
    ]) {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 3.4, 8)), matStone);
      col.position.set(ox, 8.2, oz);
      g.add(col);
      const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.85, 10, 8)), matGold);
      cap.position.set(ox, 10.1, oz);
      g.add(cap);
    }
    const chhatri = new THREE.Mesh(track(new THREE.SphereGeometry(2.6, 14, 10)), matStone);
    chhatri.scale.set(1, 0.78, 1);
    chhatri.position.y = 8.4;
    g.add(chhatri);
    const kalash = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 1.6, 8)), matGold);
    kalash.position.y = 11.1;
    g.add(kalash);
  } else if (style === 'mughal') {
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 1.4, 10.8)), matStone);
    plinth.position.y = 0.7;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);
    const hall = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 4.8, 7.8)), matStone);
    hall.position.y = 3.8;
    hall.castShadow = true;
    g.add(hall);
    const archTrim = new THREE.Mesh(track(new THREE.TorusGeometry(1.75, 0.28, 8, 16, Math.PI)), matAccent);
    archTrim.position.set(0, 3.0, 3.95);
    g.add(archTrim);
    const dome = new THREE.Mesh(track(new THREE.SphereGeometry(2.85, 16, 12)), matStone);
    dome.scale.set(1, 1.15, 1);
    dome.position.y = 8.2;
    g.add(dome);
    const finial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.24, 1.9, 8)), matGold);
    finial.position.y = 12.1;
    g.add(finial);
    for (const [mx, mz] of [
      [-4.2, -4.2],
      [4.2, -4.2],
      [-4.2, 4.2],
      [4.2, 4.2],
    ]) {
      const minar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.56, 8.6, 8)), matStone);
      minar.position.set(mx, 5.0, mz);
      g.add(minar);
      const minarCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 8, 6)), matGold);
      minarCap.position.set(mx, 9.6, mz);
      g.add(minarCap);
    }
  } else if (style === 'temple') {
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 1.5, 10.2)), matDark);
    base.position.y = 0.75;
    base.castShadow = true;
    g.add(base);
    for (let tier = 0; tier < 5; tier++) {
      const w = 7.4 - tier * 1.15;
      const h = 1.6;
      const box = new THREE.Mesh(
        track(new THREE.BoxGeometry(w, h, w)),
        tier % 2 === 0 ? matAccent : matStone,
      );
      box.position.y = 1.5 + tier * h + h * 0.5;
      box.castShadow = true;
      g.add(box);
    }
    const amalaka = new THREE.Mesh(track(new THREE.TorusGeometry(1.15, 0.35, 8, 16)), matGold);
    amalaka.rotation.x = Math.PI / 2;
    amalaka.position.y = 9.9;
    g.add(amalaka);
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(0.48, 2.0, 8)), matGold);
    spire.position.y = 11.2;
    g.add(spire);
  } else if (style === 'himalayan') {
    const chortenBase = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 2.1, 9.0)), matStone);
    chortenBase.position.y = 1.05;
    chortenBase.castShadow = true;
    g.add(chortenBase);
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.8, 3.0, 14)), matStone);
    drum.position.y = 3.6;
    g.add(drum);
    const redBand = new THREE.Mesh(track(new THREE.CylinderGeometry(3.52, 3.52, 0.75, 14)), matAccent);
    redBand.position.y = 4.6;
    g.add(redBand);
    const harmika = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.3, 2.2)), matGold);
    harmika.position.y = 5.75;
    g.add(harmika);
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(1.25, 4.4, 10)), matGold);
    spire.position.y = 8.6;
    g.add(spire);
  } else if (style === 'bamboo') {
    const deck = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 0.85, 8.8)), matDark);
    deck.position.y = 1.2;
    g.add(deck);
    for (const [sx, sz] of [
      [-4.2, -3.8],
      [4.2, -3.8],
      [-4.2, 3.8],
      [4.2, 3.8],
    ]) {
      const stilt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 5.4, 7)), matDark);
      stilt.position.set(sx, 2.7, sz);
      g.add(stilt);
    }
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 3.4, 6.8)), matStone);
    wall.position.y = 3.3;
    wall.castShadow = true;
    g.add(wall);
    const gable = new THREE.Mesh(track(new THREE.ConeGeometry(6.8, 3.8, 4)), matAccent);
    gable.rotation.y = Math.PI / 4;
    gable.position.y = 6.9;
    g.add(gable);
  } else if (style === 'coastal') {
    const jettyBase = new THREE.Mesh(track(new THREE.CylinderGeometry(4.4, 5.2, 1.8, 12)), matDark);
    jettyBase.position.y = 0.9;
    g.add(jettyBase);
    for (let s = 0; s < 4; s++) {
      const tower = new THREE.Mesh(
        track(new THREE.CylinderGeometry(2.3 - s * 0.22, 2.55 - s * 0.22, 2.2, 12)),
        s % 2 === 0 ? matStone : matAccent,
      );
      tower.position.y = 2.9 + s * 2.1;
      tower.castShadow = true;
      g.add(tower);
    }
    const gallery = new THREE.Mesh(track(new THREE.CylinderGeometry(2.2, 2.0, 0.7, 12)), matDark);
    gallery.position.y = 10.6;
    g.add(gallery);
    const lantern = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 12)), matGlass);
    lantern.position.y = 11.75;
    g.add(lantern);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(1.5, 1.4, 12)), matGold);
    roof.position.y = 13.25;
    g.add(roof);
  } else if (style === 'colonial') {
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 1.2, 9.6)), matStone);
    base.position.y = 0.6;
    g.add(base);
    const shaft = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 8.2, 4.8)), matAccent);
    shaft.position.y = 5.3;
    shaft.castShadow = true;
    g.add(shaft);
    const clockBand = new THREE.Mesh(track(new THREE.BoxGeometry(5.1, 2.0, 5.1)), matStone);
    clockBand.position.y = 8.8;
    g.add(clockBand);
    const dial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.82, 0.82, 0.18, 16)), matGold);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, 8.8, 2.58);
    g.add(dial);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(3.4, 3.2, 4)), matDark);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 11.4;
    g.add(roof);
  } else {
    // 'modern' Cyber / Civic Landmark Tower
    const podium = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 1.8, 10.2)), matDark);
    podium.position.y = 0.9;
    g.add(podium);
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 8.8, 6.4)), matGlass);
    tower.position.y = 6.2;
    tower.castShadow = true;
    g.add(tower);
    for (let f = 0; f < 3; f++) {
      const band = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.35, 6.8)), matAccent);
      band.position.y = 3.6 + f * 2.6;
      g.add(band);
    }
    const crownRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.28, 8, 20)), matGold);
    crownRing.rotation.x = Math.PI / 2;
    crownRing.position.y = 11.2;
    g.add(crownRing);
    const antenna = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.22, 3.4, 8)), matStone);
    antenna.position.y = 12.6;
    g.add(antenna);
  }

  // Accent pedestal beacon ring at bottom
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const baseRing = new THREE.Mesh(track(new THREE.TorusGeometry(6.1, 0.16, 6, 28)), glowMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.2;
  g.add(baseRing);

  return g;
}

function build3DRoadSegment(
  parent: THREE.Group,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  getHeight: (x: number, z: number) => number,
  isWater: (x: number, z: number) => boolean,
  roadMat: THREE.Material,
  stripeMat: THREE.Material,
  geometries: THREE.BufferGeometry[],
): void {
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.max(4, Math.floor(dist / 12));
  const dx = (x1 - x0) / steps;
  const dz = (z1 - z0) / steps;
  const yaw = Math.atan2(x1 - x0, z1 - z0);
  const segLen = dist / steps + 0.5;
  const slabGeo = new THREE.BoxGeometry(7.2, 0.18, segLen);
  const stripeGeo = new THREE.BoxGeometry(0.26, 0.22, segLen * 0.55);
  geometries.push(slabGeo, stripeGeo);

  for (let i = 0; i < steps; i++) {
    const mx = x0 + dx * (i + 0.5);
    const mz = z0 + dz * (i + 0.5);
    if (isWater(mx, mz)) continue;
    const my = getHeight(mx, mz);
    const slab = new THREE.Mesh(slabGeo, roadMat);
    slab.position.set(mx, my + 0.05, mz);
    slab.rotation.y = yaw;
    slab.receiveShadow = true;
    parent.add(slab);

    if (i % 2 === 0) {
      const dash = new THREE.Mesh(stripeGeo, stripeMat);
      dash.position.set(mx, my + 0.08, mz);
      dash.rotation.y = yaw;
      parent.add(dash);
    }
  }
}

function build3DRegionalStall(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  yaw: number,
  city: RegionalCityDef,
  item: RegionalItemDef,
  stateId: string,
  colliders: ColliderBox[],
  spots: InteractiveSpot[],
  ownedTextures: THREE.Texture[],
  ownedMaterials: THREE.Material[],
  ownedGeometries: THREE.BufferGeometry[],
  floatingOrbs: THREE.Object3D[],
): void {
  const stall = new THREE.Group();
  stall.position.set(x, y, z);
  stall.rotation.y = yaw;
  parent.add(stall);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };

  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 }));
  const canopyMat = trackMat(new THREE.MeshStandardMaterial({ color: city.accentHex, roughness: 0.62 }));
  const itemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: item.colorHex,
      emissive: item.colorHex,
      emissiveIntensity: 0.25,
      roughness: 0.36,
      metalness: 0.18,
    }),
  );

  // Raised counter plinth
  const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 0.35, 3.4)), stoneMat);
  plinth.position.y = 0.175;
  plinth.receiveShadow = true;
  stall.add(plinth);

  const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 1.05, 1.4)), woodMat);
  counter.position.set(0, 0.7, 0.7);
  counter.castShadow = true;
  stall.add(counter);

  // 4 Timber Canopy Posts + 3D Sloped Roof
  for (const [px, pz] of [
    [-2.2, -1.2],
    [2.2, -1.2],
    [-2.2, 1.3],
    [2.2, 1.3],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 3.3, 8)), woodMat);
    post.position.set(px, 1.8, pz);
    post.castShadow = true;
    stall.add(post);
  }
  const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.3, 0.28, 3.7)), canopyMat);
  roof.position.set(0, 3.45, 0.05);
  roof.rotation.x = 0.12;
  roof.castShadow = true;
  stall.add(roof);

  // 3D Goods Stacked On Counter (Category-matched composite silhouettes)
  if (item.category === 'food') {
    for (let i = -1; i <= 1; i++) {
      const thali = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.38, 0.12, 12)), stoneMat);
      thali.position.set(i * 1.15, 1.28, 0.7);
      stall.add(thali);
      const sweet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), itemMat);
      sweet.position.set(i * 1.15, 1.46, 0.7);
      stall.add(sweet);
    }
  } else if (item.category === 'apparel') {
    for (let i = 0; i < 3; i++) {
      const bolt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 10)), itemMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(-0.9 + i * 0.9, 1.4 + (i % 2) * 0.22, 0.7);
      stall.add(bolt);
    }
  } else {
    // Craft / Souvenir: Lathe-like vase / sculpture crates
    const vaseBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 10)), itemMat);
    vaseBase.position.set(-0.9, 1.45, 0.7);
    const vaseBulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 12, 10)), itemMat);
    vaseBulb.position.set(-0.9, 1.72, 0.7);
    const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.55, 0.7)), woodMat);
    crate.position.set(0.8, 1.5, 0.7);
    const gem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.28, 0)), itemMat);
    gem.position.set(0.8, 2.0, 0.7);
    stall.add(vaseBase, vaseBulb, crate, gem);
  }

  // Rotating 3D Showcase Emblem over counter
  const emblem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.38, 0)), itemMat);
  emblem.position.set(0, 2.55, 0.7);
  stall.add(emblem);
  floatingOrbs.push(emblem);

  // Crisp Solid 3D Fascia Signboard above canopy (zero 2D planes!)
  const tex = make3DSignTexture(
    [city.name.toUpperCase() + ' HAAT', item.name, `₹${item.price} BharatUPI · ${item.category.toUpperCase()}`],
    '#0f172a',
    '#f8fafc',
    '#facc15',
    ownedTextures,
  );
  const signMat = trackMat(new THREE.MeshBasicMaterial({ map: tex }));
  const boardBackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
  const signBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.7, 1.15, 0.18)), [
    boardBackMat,
    boardBackMat,
    boardBackMat,
    boardBackMat,
    signMat,
    signMat,
  ]);
  signBoard.position.set(0, 4.18, 1.6);
  stall.add(signBoard);

  colliders.push({ minX: x - 2.4, maxX: x + 2.4, minZ: z - 1.5, maxZ: z + 1.5, label: `${city.name} Haat` });

  // Interactive spot positioned cleanly in front of counter
  const spotX = x + Math.sin(yaw) * 2.7;
  const spotZ = z + Math.cos(yaw) * 2.7;
  spots.push({
    id: `regshop_${stateId}_${item.id}`,
    kind: 'regional_shop',
    name: `${city.name}: ${item.name}`,
    actionLabel: `UPI Buy ${item.name} (₹${item.price})`,
    x: spotX,
    z: spotZ,
    cost: item.price,
    rewardRespect: 85,
    staminaBoost: item.category === 'food' ? 40 : 0,
    cityName: city.name,
    regionalItemId: item.id,
    stateId,
  });
}

export function buildMultiCityStateWorld(ctx: MultiCityBuildContext): MultiCityHandle {
  const profile = getStateRegionalProfile(ctx.stateInfo.id);
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ctx.ownedGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ctx.ownedMaterials.push(m);
    return m;
  };

  const roadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.88 }));
  const stripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 }));
  const darkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 }));
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.2,
      roughness: 0.3,
      metalness: 0.75,
    }),
  );
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.3,
      roughness: 0.16,
      metalness: 0.7,
    }),
  );
  const milestoneBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 }));
  const milestoneTopMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));

  const cityZones: MultiCityCityZone[] = [];
  const floatingOrbs: THREE.Object3D[] = [];

  for (let idx = 0; idx < profile.cities.length; idx++) {
    const city = profile.cities[idx];
    const resolved = resolveDryCityAnchor(city.x, city.z, ctx.getHeight, ctx.isWater);
    const cx = resolved.x;
    const cz = resolved.z;
    const cy = Math.max(0.05, ctx.getHeight(cx, cz));
    const faceYaw = Math.atan2(-cx, -cz); // Face inward toward state central plaza

    cityZones.push({
      id: city.id,
      name: city.name,
      tagline: city.tagline,
      specialty: city.specialty,
      x: cx,
      z: cz,
      radius: 44,
    });
    ctx.landmarks.push({ name: `${city.name} (${city.specialty})`, x: cx, z: cz });

    // 1. 3D Paved National Highway Branch linking Central Hub (0,0) toward City Plaza
    const dirLen = Math.max(1, Math.hypot(cx, cz));
    const ux = cx / dirLen;
    const uz = cz / dirLen;
    build3DRoadSegment(
      ctx.group,
      ux * 38,
      uz * 38,
      cx - ux * 16,
      cz - uz * 16,
      ctx.getHeight,
      ctx.isWater,
      roadMat,
      stripeMat,
      ctx.ownedGeometries,
    );

    // 2. 3D NH Milestone + State Area Plaque mid-road
    const mx = ux * (dirLen * 0.56) + -uz * 5.4;
    const mz = uz * (dirLen * 0.56) + ux * 5.4;
    if (!ctx.isWater(mx, mz)) {
      const my = ctx.getHeight(mx, mz);
      const msGroup = new THREE.Group();
      msGroup.position.set(mx, my, mz);
      msGroup.rotation.y = faceYaw;
      const msBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.35, 0.45)), milestoneBodyMat);
      msBase.position.y = 0.675;
      const msCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.75, 0.75, 0.45, 10)), milestoneTopMat);
      msCap.rotation.x = Math.PI / 2;
      msCap.scale.set(1, 1, 0.5);
      msCap.position.y = 1.35;
      const msTex = make3DSignTexture(
        [profile.highwayCode, `${city.name.toUpperCase()}`, `${profile.areaKm2.toLocaleString()} km²`],
        '#facc15',
        '#0f172a',
        '#0f172a',
        ctx.ownedTextures,
        384,
        160,
      );
      const msFace = trackMat(new THREE.MeshBasicMaterial({ map: msTex }));
      const msBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.9, 0.14)), [
        darkMat,
        darkMat,
        darkMat,
        darkMat,
        msFace,
        msFace,
      ]);
      msBoard.position.y = 2.05;
      msGroup.add(msBase, msCap, msBoard);
      ctx.group.add(msGroup);
    }

    // 3. City Plaza Circular Pavement Slab
    const plazaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.86 }));
    const plaza = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(20, 21, 0.28, 24)), plazaMat);
    plaza.position.set(cx, cy + 0.04, cz);
    plaza.receiveShadow = true;
    ctx.group.add(plaza);

    // 4. Composite City Heritage Monument Pavilion
    const accentMat = trackMat(new THREE.MeshStandardMaterial({ color: city.accentHex, roughness: 0.66 }));
    const landmark = buildCompositeCityLandmark(
      city.archStyle,
      city.accentHex,
      stoneMat,
      darkMat,
      goldMat,
      accentMat,
      glassMat,
      ctx.ownedGeometries,
    );
    landmark.position.set(cx - ux * 6.5, cy + 0.14, cz - uz * 6.5);
    landmark.rotation.y = faceYaw;
    ctx.group.add(landmark);
    ctx.colliders.push({
      minX: landmark.position.x - 5.2,
      maxX: landmark.position.x + 5.2,
      minZ: landmark.position.z - 5.2,
      maxZ: landmark.position.z + 5.2,
      label: `${city.name} Monument`,
    });

    // 5. Grand 3D City Entrance Torana Gate on the approach side
    const gateGroup = new THREE.Group();
    const gx = cx - ux * 17.5;
    const gz = cz - uz * 17.5;
    const gy = Math.max(0.05, ctx.getHeight(gx, gz));
    gateGroup.position.set(gx, gy, gz);
    gateGroup.rotation.y = faceYaw;
    const pillarGeo = trackGeo(new THREE.BoxGeometry(1.4, 7.2, 1.4));
    const pL = new THREE.Mesh(pillarGeo, accentMat);
    pL.position.set(-5.8, 3.6, 0);
    pL.castShadow = true;
    const pR = new THREE.Mesh(pillarGeo, accentMat);
    pR.position.set(5.8, 3.6, 0);
    pR.castShadow = true;
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.6, 1.35, 1.6)), stoneMat);
    beam.position.set(0, 7.6, 0);
    beam.castShadow = true;
    const crown = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.1, 1.9, 8)), goldMat);
    crown.position.set(0, 9.2, 0);
    const gateTex = make3DSignTexture(
      [`WELCOME TO ${city.name.toUpperCase()}`, city.tagline, city.specialty],
      '#0b132b',
      '#f8fafc',
      '#f59e0b',
      ctx.ownedTextures,
      640,
      192,
    );
    const gateSignMat = trackMat(new THREE.MeshBasicMaterial({ map: gateTex }));
    const gateBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.4, 2.2, 0.24)), [
      darkMat,
      darkMat,
      darkMat,
      darkMat,
      gateSignMat,
      gateSignMat,
    ]);
    gateBoard.position.set(0, 7.65, 0.92);
    gateGroup.add(pL, pR, beam, crown, gateBoard);
    ctx.group.add(gateGroup);

    // 6. Authentic Regional Craft & Food Stalls in this City (match items belonging to this city, up to 2 per city)
    const cityItems = profile.items.filter((it) => it.city === city.name);
    const fallbackItem = profile.items[idx % profile.items.length];
    const itemsToPlace = (cityItems.length > 0 ? cityItems : [fallbackItem]).slice(0, 2);

    const perpX = -uz;
    const perpZ = ux;
    itemsToPlace.forEach((item, sIdx) => {
      const side = sIdx === 0 ? -1 : 1;
      const sx = cx + perpX * (side * 12.2) + ux * 4.5;
      const sz = cz + perpZ * (side * 12.2) + uz * 4.5;
      const sy = Math.max(0.05, ctx.getHeight(sx, sz));
      const stallYaw = Math.atan2(cx - sx, cz - sz);
      build3DRegionalStall(
        ctx.group,
        sx,
        sy,
        sz,
        stallYaw,
        city,
        item,
        ctx.stateInfo.id,
        ctx.colliders,
        ctx.spots,
        ctx.ownedTextures,
        ctx.ownedMaterials,
        ctx.ownedGeometries,
        floatingOrbs,
      );
    });
  }

  return {
    cityZones,
    update: (elapsed: number) => {
      for (let i = 0; i < floatingOrbs.length; i++) {
        const orb = floatingOrbs[i];
        orb.rotation.y = elapsed * 1.8 + i;
        orb.position.y = 2.55 + Math.sin(elapsed * 2.6 + i) * 0.14;
      }
    },
  };
}
