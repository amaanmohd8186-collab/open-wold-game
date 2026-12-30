import * as THREE from 'three';

/**
 * Shared Cached Geometry & Sculpted 3D Builders for Traffic Vehicles, Bikes,
 * Rickshaws, and Secondary Pack NPCs (mobile 60 FPS safe — caches reusable geometries).
 */

const geoCache = new Map<string, THREE.BufferGeometry>();

function cachedGeo<T extends THREE.BufferGeometry>(key: string, factory: () => T): T {
  let g = geoCache.get(key) as T | undefined;
  if (!g) {
    g = factory();
    g.userData.__sharedCachedGeo = true;
    geoCache.set(key, g);
  }
  return g;
}

export function makeRoundedShape2D(w: number, h: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

export function getBeveledBoxGeometry(
  w: number,
  h: number,
  d: number,
  radius = 0.06,
  bevel = 0.03,
  key?: string,
): THREE.BufferGeometry {
  const cacheKey = key ?? `bev_${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}_${radius.toFixed(2)}_${bevel.toFixed(2)}`;
  return cachedGeo(cacheKey, () => {
    const innerD = Math.max(0.01, d - bevel * 2);
    const geo = new THREE.ExtrudeGeometry(
      makeRoundedShape2D(Math.max(0.02, w - bevel * 2), Math.max(0.02, h - bevel * 2), radius),
      {
        depth: innerD,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
        curveSegments: 6,
      },
    );
    geo.translate(0, 0, -innerD * 0.5);
    return geo;
  });
}

function getSedanProfileGeo(len: number, w: number, style: 'sedan' | 'suv' | 'thar'): THREE.BufferGeometry {
  const key = `carProfile_${style}_${len.toFixed(2)}_${w.toFixed(2)}`;
  return cachedGeo(key, () => {
    const hl = len * 0.5;
    const s = new THREE.Shape();
    if (style === 'thar') {
      s.moveTo(-hl, 0.34);
      s.lineTo(hl - 0.14, 0.34);
      s.quadraticCurveTo(hl + 0.04, 0.58, hl - 0.08, 0.92);
      s.lineTo(hl * 0.42, 0.96);
      s.lineTo(hl * 0.32, 0.86);
      s.lineTo(-hl * 0.45, 0.86);
      s.lineTo(-hl, 0.94);
      s.closePath();
    } else if (style === 'suv') {
      s.moveTo(-hl, 0.34);
      s.lineTo(hl - 0.16, 0.34);
      s.quadraticCurveTo(hl + 0.06, 0.6, hl - 0.14, 0.88);
      s.lineTo(hl * 0.42, 0.95);
      s.lineTo(hl * 0.32, 0.84);
      s.lineTo(-hl * 0.46, 0.84);
      s.lineTo(-hl, 0.94);
      s.closePath();
    } else {
      s.moveTo(-hl, 0.28);
      s.lineTo(hl - 0.18, 0.28);
      s.quadraticCurveTo(hl + 0.08, 0.52, hl - 0.16, 0.78);
      s.lineTo(hl * 0.38, 0.88);
      s.lineTo(hl * 0.28, 0.76);
      s.lineTo(-hl * 0.44, 0.76);
      s.quadraticCurveTo(-hl * 0.72, 0.9, -hl, 0.86);
      s.closePath();
    }
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: w * 0.86,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -w * 0.43);
    geo.rotateY(-Math.PI / 2);
    return geo;
  });
}

function getCabinDomeGeo(len: number, w: number, style: 'sedan' | 'suv' | 'thar'): THREE.BufferGeometry {
  const key = `cabinDome_${style}_${len.toFixed(2)}_${w.toFixed(2)}`;
  return cachedGeo(key, () => {
    const s = new THREE.Shape();
    if (style === 'thar') {
      s.moveTo(-len * 0.28, 0.0);
      s.lineTo(len * 0.2, 0.0);
      s.lineTo(len * 0.14, 0.62);
      s.quadraticCurveTo(0, 0.68, -len * 0.25, 0.63);
      s.closePath();
    } else if (style === 'suv') {
      s.moveTo(-len * 0.34, 0.0);
      s.lineTo(len * 0.24, 0.0);
      s.lineTo(len * 0.12, 0.58);
      s.quadraticCurveTo(-len * 0.06, 0.64, -len * 0.28, 0.58);
      s.closePath();
    } else {
      s.moveTo(-len * 0.31, 0.0);
      s.lineTo(len * 0.24, 0.0);
      s.lineTo(len * 0.1, 0.52);
      s.quadraticCurveTo(-len * 0.06, 0.57, -len * 0.21, 0.51);
      s.closePath();
    }
    const cw = w * 0.72;
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: cw,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -cw * 0.5);
    geo.rotateY(-Math.PI / 2);
    return geo;
  });
}

function getArchLipGeo(radius: number): THREE.BufferGeometry {
  return cachedGeo(`arch_${radius.toFixed(2)}`, () => {
    const g = new THREE.TorusGeometry(radius, 0.055, 6, 14, Math.PI);
    g.rotateY(Math.PI / 2);
    return g;
  });
}

function getTrafficWheelUnit(radius: number, tireMat: THREE.Material, rimMat: THREE.Material): THREE.Group {
  const pivot = new THREE.Group();
  const tireGeo = cachedGeo(`tTire_${radius.toFixed(2)}`, () => {
    const g = new THREE.TorusGeometry(radius * 0.72, radius * 0.28, 8, 16);
    g.rotateY(Math.PI / 2);
    return g;
  });
  const rimGeo = cachedGeo(`tRim_${radius.toFixed(2)}`, () => {
    const g = new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, 0.19, 12);
    g.rotateZ(Math.PI / 2);
    return g;
  });
  const hubGeo = cachedGeo(`tHub_${radius.toFixed(2)}`, () => {
    const g = new THREE.CylinderGeometry(radius * 0.18, radius * 0.2, 0.22, 8);
    g.rotateZ(Math.PI / 2);
    return g;
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  const rim = new THREE.Mesh(rimGeo, rimMat);
  const hub = new THREE.Mesh(hubGeo, tireMat);
  pivot.add(tire, rim, hub);
  return pivot;
}

export interface SculptedTrafficCarOptions {
  style: 'sedan' | 'suv' | 'thar';
  colorHex: number;
  roofColorHex?: number;
  length?: number;
  width?: number;
  openHood?: boolean;
  hasRoofBeacon?: boolean;
  beaconColor?: number;
  hasTaxiSign?: boolean;
  castShadow?: boolean;
}

/**
 * Sculpted 3D Car/SUV for ambient road traffic, showroom pumps & world street events
 * (Aerodynamic beveled hull, curved cabin, wheel-arch flares, 3D grille, projector lights, alloy wheels).
 */
export function buildSculptedTrafficCar(opts: SculptedTrafficCarOptions): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  bodyMat: THREE.MeshStandardMaterial;
} {
  const len = opts.length ?? 4.0;
  const w = opts.width ?? 1.88;
  const hl = len * 0.5;
  const hw = w * 0.5;

  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: opts.colorHex,
    roughness: 0.26,
    metalness: 0.44,
    envMapIntensity: 1.35,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: opts.roofColorHex ?? opts.colorHex,
    roughness: 0.28,
    metalness: 0.4,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.85,
    envMapIntensity: 1.6,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65, metalness: 0.25 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  // 1. Extruded beveled lower chassis & flared body silhouette
  const hull = new THREE.Mesh(getSedanProfileGeo(len, w, opts.style), bodyMat);
  hull.castShadow = Boolean(opts.castShadow);
  hull.receiveShadow = true;
  group.add(hull);

  // Lower splitter & front/rear sculpted bumpers
  const bumperGeo = getBeveledBoxGeometry(w * 0.96, 0.2, 0.26, 0.05, 0.03);
  const fBumper = new THREE.Mesh(bumperGeo, trimMat);
  fBumper.position.set(0, 0.34, hl - 0.02);
  const rBumper = new THREE.Mesh(bumperGeo, trimMat);
  rBumper.position.set(0, 0.36, -hl + 0.02);
  const skirtGeo = getBeveledBoxGeometry(w * 0.98, 0.12, len * 0.64, 0.03, 0.02);
  const skirt = new THREE.Mesh(skirtGeo, trimMat);
  skirt.position.set(0, 0.28, 0);
  group.add(fBumper, rBumper, skirt);

  // 2. Curved beveled cabin glasshouse + roof cap
  const cabinY = opts.style === 'sedan' ? 0.74 : 0.84;
  const cabin = new THREE.Mesh(getCabinDomeGeo(len, w, opts.style), glassMat);
  cabin.position.set(0, cabinY, -0.05);
  group.add(cabin);

  const roofCap = new THREE.Mesh(
    getBeveledBoxGeometry(w * 0.68, 0.08, len * (opts.style === 'sedan' ? 0.32 : 0.42), 0.04, 0.025),
    roofMat,
  );
  roofCap.position.set(0, cabinY + (opts.style === 'sedan' ? 0.52 : 0.61), -len * 0.07);
  roofCap.castShadow = Boolean(opts.castShadow);
  group.add(roofCap);

  // Side mirrors + door handles
  const mirGeo = getBeveledBoxGeometry(0.18, 0.1, 0.14, 0.03, 0.02);
  for (const sx of [-1, 1]) {
    const mir = new THREE.Mesh(mirGeo, bodyMat);
    mir.position.set(sx * (hw + 0.04), cabinY + 0.14, len * 0.12);
    group.add(mir);
  }

  // 3. Recessed Radiator Grille + Projector Headlights + Wraparound Taillights
  const grille = new THREE.Mesh(getBeveledBoxGeometry(w * 0.56, 0.22, 0.08, 0.03, 0.015), trimMat);
  grille.position.set(0, 0.52, hl + 0.02);
  const grilleRim = new THREE.Mesh(getBeveledBoxGeometry(w * 0.6, 0.045, 0.09, 0.02, 0.01), chromeMat);
  grilleRim.position.set(0, 0.64, hl + 0.025);
  group.add(grille, grilleRim);

  const hlGeo = cachedGeo('tHL', () => new THREE.SphereGeometry(0.11, 8, 8));
  const tlGeo = getBeveledBoxGeometry(0.36, 0.12, 0.08, 0.03, 0.015);
  for (const sx of [-w * 0.34, w * 0.34]) {
    const hlBezel = new THREE.Mesh(getBeveledBoxGeometry(0.3, 0.16, 0.09, 0.04, 0.02), trimMat);
    hlBezel.position.set(sx, 0.58, hl - 0.01);
    const hlLens = new THREE.Mesh(hlGeo, hlMat);
    hlLens.scale.set(1.25, 0.72, 0.55);
    hlLens.position.set(sx, 0.58, hl + 0.02);
    const tl = new THREE.Mesh(tlGeo, tlMat);
    tl.position.set(sx, 0.64, -hl - 0.01);
    group.add(hlBezel, hlLens, tl);
  }

  // Optional Hood Pop (Car Breakdown)
  if (opts.openHood) {
    const hood = new THREE.Mesh(getBeveledBoxGeometry(w * 0.76, 0.06, len * 0.28, 0.03, 0.02), bodyMat);
    hood.position.set(0, 1.24, hl * 0.6);
    hood.rotation.x = -0.68;
    group.add(hood);
  }

  // Optional Thar Spare Tire + Roof Rack
  if (opts.style === 'thar') {
    const rack = new THREE.Mesh(getBeveledBoxGeometry(w * 0.7, 0.09, len * 0.38, 0.03, 0.02), trimMat);
    rack.position.set(0, cabinY + 0.68, -len * 0.09);
    const spare = getTrafficWheelUnit(0.34, tireMat, chromeMat);
    spare.rotation.y = Math.PI / 2;
    spare.position.set(0, 0.88, -hl - 0.14);
    group.add(rack, spare);
  }

  // Optional Taxi Top Sign / VIP Beacon
  if (opts.hasTaxiSign) {
    const taxiPod = new THREE.Mesh(getBeveledBoxGeometry(0.56, 0.17, 0.24, 0.04, 0.02), roofMat);
    taxiPod.position.set(0, cabinY + 0.64, 0.05);
    const glowSign = new THREE.Mesh(
      getBeveledBoxGeometry(0.46, 0.11, 0.25, 0.02, 0.01),
      new THREE.MeshBasicMaterial({ color: 0xfde047 }),
    );
    glowSign.position.set(0, cabinY + 0.64, 0.05);
    group.add(taxiPod, glowSign);
  }
  if (opts.hasRoofBeacon) {
    const bMat = new THREE.MeshBasicMaterial({ color: opts.beaconColor ?? 0x38bdf8 });
    const bar = new THREE.Mesh(getBeveledBoxGeometry(0.68, 0.14, 0.24, 0.04, 0.02), bMat);
    bar.position.set(0, cabinY + 0.7, 0.15);
    group.add(bar);
  }

  // 4. Wheel Arch Fender Flares + 4 Alloy Wheels
  const wheelR = opts.style === 'sedan' ? 0.35 : 0.4;
  const archGeo = getArchLipGeo(wheelR + 0.07);
  const wheelZ = len * 0.31;
  for (const sx of [-hw + 0.02, hw - 0.02]) {
    for (const wz of [-wheelZ, wheelZ]) {
      const arch = new THREE.Mesh(archGeo, trimMat);
      arch.position.set(sx * 0.98, wheelR + 0.02, wz);
      group.add(arch);

      const wh = getTrafficWheelUnit(wheelR, tireMat, chromeMat);
      wh.position.set(sx, wheelR, wz);
      group.add(wh);
      wheels.push(wh);
    }
  }

  return { group, wheels, bodyMat };
}

/**
 * Sculpted 3D Indian Truck / Army Convoy Truck with beveled cab, curved visor,
 * 3D grille, bumper, wheel arches & 6 wheels.
 */
export function buildSculptedTrafficTruck(isArmy: boolean, colorOverride?: number): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
} {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const cabMat = new THREE.MeshStandardMaterial({
    color: colorOverride ?? (isArmy ? 0x3f4f2f : 0xea580c),
    roughness: isArmy ? 0.72 : 0.38,
    metalness: 0.24,
  });
  const tarpMat = new THREE.MeshStandardMaterial({
    color: isArmy ? 0x364526 : 0x1d4ed8,
    roughness: 0.84,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.3 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d8e0, roughness: 0.22, metalness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.85 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  // Chassis rails + heavy front bumper
  const chassis = new THREE.Mesh(getBeveledBoxGeometry(2.1, 0.34, 6.2, 0.06, 0.03), trimMat);
  chassis.position.set(0, 0.56, -0.15);
  const bumper = new THREE.Mesh(getBeveledBoxGeometry(2.34, 0.28, 0.26, 0.05, 0.03), chromeMat);
  bumper.position.set(0, 0.54, 2.94);
  group.add(chassis, bumper);

  // Beveled truck cab + curved crown roof + angled windshield
  const cab = new THREE.Mesh(getBeveledBoxGeometry(2.22, 1.65, 1.98, 0.14, 0.06), cabMat);
  cab.position.set(0, 1.38, 1.85);
  const cabCrown = new THREE.Mesh(getBeveledBoxGeometry(2.14, 0.24, 1.84, 0.1, 0.05), isArmy ? cabMat : goldMat);
  cabCrown.position.set(0, 2.26, 1.82);
  const ws = new THREE.Mesh(getBeveledBoxGeometry(1.98, 0.66, 0.1, 0.05, 0.02), glassMat);
  ws.position.set(0, 1.78, 2.82);
  const grille = new THREE.Mesh(getBeveledBoxGeometry(1.36, 0.52, 0.1, 0.04, 0.02), chromeMat);
  grille.position.set(0, 1.06, 2.84);
  group.add(cab, cabCrown, ws, grille);

  // Arched Cargo Tarp / Carrier Box
  const cargo = new THREE.Mesh(getBeveledBoxGeometry(2.34, 2.08, 4.15, 0.16, 0.07), tarpMat);
  cargo.position.set(0, 1.72, -1.35);
  group.add(cargo);

  // Side mirrors + lights
  for (const sx of [-1.2, 1.2]) {
    const mir = new THREE.Mesh(getBeveledBoxGeometry(0.14, 0.34, 0.16, 0.03, 0.02), trimMat);
    mir.position.set(sx, 1.75, 2.55);
    group.add(mir);
  }
  for (const sx of [-0.78, 0.78]) {
    const hl = new THREE.Mesh(getBeveledBoxGeometry(0.3, 0.18, 0.08, 0.03, 0.015), hlMat);
    hl.position.set(sx, 0.94, 2.86);
    const tl = new THREE.Mesh(getBeveledBoxGeometry(0.28, 0.16, 0.08, 0.03, 0.015), tlMat);
    tl.position.set(sx, 0.76, -3.44);
    group.add(hl, tl);
  }

  // 6 Wheels + wheel arch lips
  const archGeo = getArchLipGeo(0.55);
  for (const sx of [-1.14, 1.14]) {
    for (const wz of [-2.4, -0.9, 1.85]) {
      const arch = new THREE.Mesh(archGeo, trimMat);
      arch.position.set(sx * 0.96, 0.5, wz);
      group.add(arch);
      const w = getTrafficWheelUnit(0.46, tireMat, chromeMat);
      w.position.set(sx, 0.46, wz);
      group.add(w);
      wheels.push(w);
    }
  }

  return { group, wheels };
}

/**
 * Sculpted 3D Indian Auto-Rickshaw with curved fairing nose, arched canopy roof & 3D wheel wells.
 */
export function buildSculptedTrafficAuto(isGreenYellow = false): THREE.Group {
  const g = new THREE.Group();
  const lowerMat = new THREE.MeshStandardMaterial({
    color: isGreenYellow ? 0x15803d : 0x111827,
    roughness: 0.34,
    metalness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.22 });
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.12,
    metalness: 0.3,
    transparent: true,
    opacity: 0.52,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

  // Extruded curved Auto hull profile
  const autoGeo = cachedGeo('tAutoHull', () => {
    const s = new THREE.Shape();
    s.moveTo(-1.18, 0.28);
    s.lineTo(1.06, 0.28);
    s.quadraticCurveTo(1.26, 0.58, 0.92, 1.06);
    s.lineTo(0.52, 1.06);
    s.lineTo(0.42, 0.64);
    s.lineTo(-0.92, 0.64);
    s.lineTo(-1.18, 1.12);
    s.closePath();
    const eg = new THREE.ExtrudeGeometry(s, {
      depth: 1.24,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    eg.translate(0, 0, -0.62);
    eg.rotateY(-Math.PI / 2);
    return eg;
  });
  const body = new THREE.Mesh(autoGeo, lowerMat);
  g.add(body);

  // Yellow Waistband & Rounded Arched Canopy Roof
  const belt = new THREE.Mesh(getBeveledBoxGeometry(1.4, 0.24, 2.34, 0.06, 0.03), trimMat);
  belt.position.set(0, 0.96, -0.02);
  const canopyGeo = cachedGeo('tAutoCanopy', () => {
    const cs = new THREE.Shape();
    cs.moveTo(-0.98, 0);
    cs.lineTo(0.74, 0);
    cs.quadraticCurveTo(0.66, 0.24, 0.32, 0.3);
    cs.quadraticCurveTo(-0.32, 0.34, -0.94, 0.22);
    cs.closePath();
    const eg = new THREE.ExtrudeGeometry(cs, {
      depth: 1.26,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    eg.translate(0, 0, -0.63);
    eg.rotateY(-Math.PI / 2);
    return eg;
  });
  const canopy = new THREE.Mesh(canopyGeo, hoodMat);
  canopy.position.set(0, 1.62, -0.14);
  g.add(belt, canopy);

  // Rollbar Pillars & Curved Windshield
  for (const [px, pz] of [
    [-0.6, 0.44],
    [0.6, 0.44],
    [-0.6, -1.04],
    [0.6, -1.04],
  ]) {
    const post = new THREE.Mesh(
      cachedGeo('tPost', () => new THREE.CylinderGeometry(0.032, 0.032, 0.72, 8)),
      chromeMat,
    );
    post.position.set(px, 1.32, pz);
    g.add(post);
  }
  const ws = new THREE.Mesh(getBeveledBoxGeometry(1.14, 0.5, 0.05, 0.03, 0.015), glassMat);
  ws.position.set(0, 1.32, 0.56);
  ws.rotation.x = -0.24;
  const hl = new THREE.Mesh(
    cachedGeo('tAutoHL', () => new THREE.SphereGeometry(0.11, 8, 8)),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
  );
  hl.position.set(0, 0.74, 1.18);
  g.add(ws, hl);

  // 3 Wheels
  for (const [wx, wz] of [
    [0, 0.88],
    [-0.68, -0.78],
    [0.68, -0.78],
  ]) {
    const w = getTrafficWheelUnit(0.25, tireMat, chromeMat);
    w.position.set(wx, 0.25, wz);
    g.add(w);
  }
  return g;
}

/**
 * Sculpted 3D Lathe/Capsule Human Figure for pack drivers, riders, constables & waiting commuters
 * (Eliminates all rectangular box torsos & box limbs).
 */
export function buildSculptedHumanFigure(opts: {
  shirtColor: number;
  pantsColor?: number;
  skinColor?: number;
  headgear?: 'cap' | 'helmet' | 'police_cap' | 'none';
  headgearColor?: number;
  pose: 'seated_drive' | 'seated_moto' | 'standing_wave';
}): {
  group: THREE.Group;
  head: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
} {
  const g = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsColor ?? 0x1e293b, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinColor ?? 0xc68642, roughness: 0.56 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });

  // Sculpted Lathe Torso (broad shoulders tapering to waist)
  const torsoGeo = cachedGeo('figTorso', () => {
    const pts = [
      new THREE.Vector2(0.125, 0),
      new THREE.Vector2(0.145, 0.18),
      new THREE.Vector2(0.172, 0.42),
      new THREE.Vector2(0.132, 0.54),
      new THREE.Vector2(0.058, 0.58),
    ];
    return new THREE.LatheGeometry(pts, 14);
  });
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.scale.set(1.16, 1, 0.76);
  const collar = new THREE.Mesh(
    cachedGeo('figCollar', () => new THREE.TorusGeometry(0.082, 0.02, 6, 12)),
    shirtMat,
  );
  collar.rotation.x = Math.PI / 2;

  const baseY = opts.pose === 'standing_wave' ? 0.92 : 0.0;
  torso.position.y = baseY;
  collar.position.set(0, baseY + 0.57, 0.01);
  g.add(torso, collar);

  // Standing Legs (sculpted thighs + calves + rounded sneakers)
  if (opts.pose === 'standing_wave') {
    const legGeo = cachedGeo('figLeg', () => new THREE.CapsuleGeometry(0.072, 0.62, 6, 10));
    const shoeGeo = getBeveledBoxGeometry(0.12, 0.09, 0.24, 0.04, 0.02);
    for (const sx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(legGeo, pantsMat);
      leg.position.set(sx, 0.46, 0);
      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(sx, 0.05, 0.04);
      g.add(leg, shoe);
    }
  }

  // Neck + Sculpted Cranium + Chin/Jaw + Nose + Ears
  const head = new THREE.Group();
  head.position.set(0, baseY + 0.58, 0);
  const neck = new THREE.Mesh(cachedGeo('figNeck', () => new THREE.CylinderGeometry(0.046, 0.056, 0.11, 10)), skinMat);
  neck.position.y = 0.045;
  const cranium = new THREE.Mesh(cachedGeo('figSkull', () => new THREE.SphereGeometry(0.115, 14, 12)), skinMat);
  cranium.position.y = 0.19;
  cranium.scale.set(0.9, 1.06, 0.98);
  const jaw = new THREE.Mesh(cachedGeo('figJaw', () => new THREE.SphereGeometry(0.082, 10, 8)), skinMat);
  jaw.position.set(0, 0.135, 0.024);
  jaw.scale.set(0.86, 0.88, 0.92);
  const nose = new THREE.Mesh(cachedGeo('figNose', () => new THREE.CapsuleGeometry(0.012, 0.024, 4, 6)), skinMat);
  nose.position.set(0, 0.185, 0.112);
  const eyeGeo = cachedGeo('figEye', () => new THREE.SphereGeometry(0.013, 6, 6));
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  for (const ex of [-0.036, 0.036]) {
    const e = new THREE.Mesh(eyeGeo, eyeMat);
    e.position.set(ex, 0.205, 0.102);
    head.add(e);
  }
  head.add(neck, cranium, jaw, nose);

  if (opts.headgear === 'helmet') {
    const hMat = new THREE.MeshStandardMaterial({
      color: opts.headgearColor ?? 0xf97316,
      roughness: 0.2,
      metalness: 0.35,
    });
    const shell = new THREE.Mesh(cachedGeo('figHelm', () => new THREE.SphereGeometry(0.15, 14, 12)), hMat);
    shell.position.set(0, 0.2, -0.004);
    shell.scale.set(0.96, 1.04, 1.08);
    const visor = new THREE.Mesh(
      cachedGeo('figVisor', () => new THREE.CylinderGeometry(0.142, 0.144, 0.08, 12, 1, false, -1.0, 2.0)),
      new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.08, metalness: 0.9 }),
    );
    visor.position.set(0, 0.21, 0.02);
    head.add(shell, visor);
  } else if (opts.headgear === 'cap' || opts.headgear === 'police_cap') {
    const cMat = new THREE.MeshStandardMaterial({
      color: opts.headgearColor ?? 0x1e3a8a,
      roughness: 0.55,
    });
    const dome = new THREE.Mesh(
      cachedGeo('figCapDome', () => new THREE.SphereGeometry(0.122, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.54)),
      cMat,
    );
    dome.position.set(0, 0.215, 0);
    const brim = new THREE.Mesh(getBeveledBoxGeometry(0.15, 0.016, 0.085, 0.03, 0.006), cMat);
    brim.position.set(0, 0.23, 0.095);
    brim.rotation.x = 0.12;
    head.add(dome, brim);
  } else {
    const hair = new THREE.Mesh(
      cachedGeo('figHair', () => new THREE.SphereGeometry(0.12, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat,
    );
    hair.position.set(0, 0.205, -0.01);
    head.add(hair);
  }
  g.add(head);

  // Articulated Sculpted Capsule Arms + Hands
  const upperGeo = cachedGeo('figArmU', () => new THREE.CapsuleGeometry(0.048, 0.2, 5, 8));
  const lowerGeo = cachedGeo('figArmL', () => new THREE.CapsuleGeometry(0.038, 0.18, 5, 8));
  const handGeo = cachedGeo('figHand', () => new THREE.SphereGeometry(0.038, 8, 8));

  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.21, baseY + 0.52, 0.02);
    const up = new THREE.Mesh(upperGeo, shirtMat);
    up.position.y = -0.12;
    const lo = new THREE.Mesh(lowerGeo, skinMat);
    lo.position.set(0, -0.34, 0.04);
    lo.rotation.x = -0.3;
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.set(0, -0.46, 0.08);
    arm.add(up, lo, hand);
    if (opts.pose === 'seated_drive' || opts.pose === 'seated_moto') {
      arm.rotation.x = -1.15;
    }
    g.add(arm);
    return arm;
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  if (opts.pose === 'standing_wave') {
    armR.rotation.z = 2.65;
  }

  return { group: g, head, armL, armR };
}
