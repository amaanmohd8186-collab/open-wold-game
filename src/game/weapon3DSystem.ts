import * as THREE from 'three';
import type { WeaponId } from './types';

export interface WeaponAnchorMeta {
  isTwoHanded: boolean;
  isLongGun: boolean;
  hasBuiltInScope: boolean;
  foregripLocal: THREE.Vector3;
  muzzleLocal: THREE.Vector3;
  suppressedMuzzleLocal: THREE.Vector3;
  laserLocal: THREE.Vector3;
  carryYaw: number;
  carryPitch: number;
  /** Ideal dominant right-hand target position in hipGroup local space during ADS (male baseline; auto-scaled by shoulderX). */
  aimHandBase: THREE.Vector3;
  /** Ideal dominant right-hand target position in hipGroup local space during low-ready carry. */
  carryHandBase: THREE.Vector3;
  /** Tactical bladed torso yaw (+Y rotates left shoulder forward +Z so left hand locks on foregrip!). */
  aimHipYaw: number;
  carryHipYaw: number;
}

export interface WeaponPbrPalette {
  gunmetal: THREE.MeshStandardMaterial;
  gunmetalDark: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  polymer: THREE.MeshStandardMaterial;
  olive: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  redMat: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  taserYellow: THREE.MeshStandardMaterial;
  lensGlass: THREE.MeshPhysicalMaterial;
  reticleMat: THREE.MeshBasicMaterial;
  redDotLensMat: THREE.MeshBasicMaterial;
  laserBodyMat: THREE.MeshStandardMaterial;
  laserGlowMat: THREE.MeshBasicMaterial;
}

// ---------------------------------------------------------------------------
// 1. Cached Procedural PBR Textures (zero external dependencies)
// ---------------------------------------------------------------------------
let _cachedTex: {
  gunmetalColor: THREE.CanvasTexture;
  gunmetalBump: THREE.CanvasTexture;
  woodColor: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  polymerBump: THREE.CanvasTexture;
  reticleMap: THREE.CanvasTexture;
  holoMap: THREE.CanvasTexture;
} | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function getWeaponTextures() {
  if (_cachedTex) return _cachedTex;

  // Brushed Gunmetal color & bump
  const [gmC, gmCtx] = makeCanvas(256, 256);
  const [gmB, gmbCtx] = makeCanvas(256, 256);
  gmCtx.fillStyle = '#25303f';
  gmCtx.fillRect(0, 0, 256, 256);
  gmbCtx.fillStyle = '#808080';
  gmbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 30 + Math.floor(Math.sin(y * 1.7) * 4 + (Math.random() - 0.5) * 14);
    gmCtx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 16})`;
    gmCtx.fillRect(0, y, 256, 1);
    const bShade = 112 + Math.floor((Math.random() - 0.5) * 44);
    gmbCtx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    gmbCtx.fillRect(0, y, 256, 1);
  }
  const gunmetalColor = new THREE.CanvasTexture(gmC);
  gunmetalColor.colorSpace = THREE.SRGBColorSpace;
  gunmetalColor.wrapS = gunmetalColor.wrapT = THREE.RepeatWrapping;
  const gunmetalBump = new THREE.CanvasTexture(gmB);
  gunmetalBump.wrapS = gunmetalBump.wrapT = THREE.RepeatWrapping;

  // Oiled Walnut Wood color & bump
  const [wdC, wdCtx] = makeCanvas(256, 256);
  const [wdB, wdbCtx] = makeCanvas(256, 256);
  wdCtx.fillStyle = '#7c4521';
  wdCtx.fillRect(0, 0, 256, 256);
  wdbCtx.fillStyle = '#808080';
  wdbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 12;
    const r = Math.max(60, Math.min(180, 128 + wave + (Math.random() - 0.5) * 20));
    const g = Math.max(30, Math.min(110, 70 + wave * 0.5 + (Math.random() - 0.5) * 12));
    const b = Math.max(15, Math.min(70, 36 + wave * 0.25));
    wdCtx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    wdCtx.fillRect(0, y, 256, 2);
    const bv = 100 + Math.floor(Math.sin(y * 0.22) * 32 + (Math.random() - 0.5) * 20);
    wdbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    wdbCtx.fillRect(0, y, 256, 2);
  }
  const woodColor = new THREE.CanvasTexture(wdC);
  woodColor.colorSpace = THREE.SRGBColorSpace;
  woodColor.wrapS = woodColor.wrapT = THREE.RepeatWrapping;
  const woodBump = new THREE.CanvasTexture(wdB);
  woodBump.wrapS = woodBump.wrapT = THREE.RepeatWrapping;

  // Stippled polymer grip diamond checkering bump
  const [plB, plCtx] = makeCanvas(128, 128);
  plCtx.fillStyle = '#505050';
  plCtx.fillRect(0, 0, 128, 128);
  plCtx.fillStyle = '#c8c8c8';
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const ox = (y / 8) % 2 === 0 ? 0 : 4;
      plCtx.beginPath();
      plCtx.moveTo(x + ox, y);
      plCtx.lineTo(x + ox + 3, y + 3);
      plCtx.lineTo(x + ox, y + 6);
      plCtx.lineTo(x + ox - 3, y + 3);
      plCtx.closePath();
      plCtx.fill();
    }
  }
  const polymerBump = new THREE.CanvasTexture(plB);
  polymerBump.wrapS = polymerBump.wrapT = THREE.RepeatWrapping;
  polymerBump.repeat.set(3, 3);

  // Etched Mil-Dot Scope Reticle texture (for rear scope ocular lens)
  const [rtC, rtCtx] = makeCanvas(256, 256);
  rtCtx.clearRect(0, 0, 256, 256);
  rtCtx.strokeStyle = 'rgba(12, 18, 28, 0.92)';
  rtCtx.lineWidth = 3;
  rtCtx.beginPath();
  rtCtx.arc(128, 128, 118, 0, Math.PI * 2);
  rtCtx.stroke();
  rtCtx.strokeStyle = '#38bdf8';
  rtCtx.lineWidth = 2;
  rtCtx.beginPath();
  rtCtx.moveTo(16, 128);
  rtCtx.lineTo(106, 128);
  rtCtx.moveTo(150, 128);
  rtCtx.lineTo(240, 128);
  rtCtx.moveTo(128, 16);
  rtCtx.lineTo(128, 106);
  rtCtx.moveTo(128, 150);
  rtCtx.lineTo(128, 240);
  rtCtx.stroke();
  rtCtx.fillStyle = '#f43f5e';
  rtCtx.beginPath();
  rtCtx.arc(128, 128, 4.5, 0, Math.PI * 2);
  rtCtx.fill();
  const reticleMap = new THREE.CanvasTexture(rtC);
  reticleMap.colorSpace = THREE.SRGBColorSpace;

  // Holographic Red-Dot Ring texture
  const [hlC, hlCtx] = makeCanvas(128, 128);
  hlCtx.clearRect(0, 0, 128, 128);
  hlCtx.strokeStyle = 'rgba(244, 63, 94, 0.9)';
  hlCtx.lineWidth = 4;
  hlCtx.beginPath();
  hlCtx.arc(64, 64, 24, 0, Math.PI * 2);
  hlCtx.stroke();
  hlCtx.fillStyle = '#ff2a5f';
  hlCtx.beginPath();
  hlCtx.arc(64, 64, 5, 0, Math.PI * 2);
  hlCtx.fill();
  const holoMap = new THREE.CanvasTexture(hlC);
  holoMap.colorSpace = THREE.SRGBColorSpace;

  _cachedTex = {
    gunmetalColor,
    gunmetalBump,
    woodColor,
    woodBump,
    polymerBump,
    reticleMap,
    holoMap,
  };
  return _cachedTex;
}

function makeBeveledBox(w: number, h: number, d: number, r = 0.005): THREE.ExtrudeGeometry {
  const hw = Math.max(0.001, w * 0.5 - r);
  const hh = Math.max(0.001, h * 0.5 - r);
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh - r);
  s.lineTo(hw, -hh - r);
  s.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  s.lineTo(hw + r, hh);
  s.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  s.lineTo(-hw, hh + r);
  s.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  s.lineTo(-hw - r, -hh);
  s.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.002, d - r * 2),
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r * 0.65,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.center();
  return geo;
}

function addPicatinnyRail(
  parent: THREE.Group,
  length: number,
  y: number,
  zCenter: number,
  width: number,
  mat: THREE.Material,
): void {
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.008, length), mat);
  base.position.set(0, y, zCenter);
  parent.add(base);
  const slotCount = Math.max(3, Math.floor(length / 0.024));
  const step = length / slotCount;
  for (let i = 0; i < slotCount; i++) {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(width * 1.06, 0.006, step * 0.48), mat);
    lug.position.set(0, y + 0.006, zCenter - length * 0.5 + (i + 0.5) * step);
    parent.add(lug);
  }
}

function buildHolographicSight(
  railZ: number,
  railY: number,
  pal: WeaponPbrPalette,
): THREE.Group {
  const optic = new THREE.Group();
  optic.userData.isRedDot = true;
  optic.visible = false;
  optic.position.set(0, railY + 0.008, railZ);

  const clamp = new THREE.Mesh(makeBeveledBox(0.032, 0.012, 0.068, 0.002), pal.gunmetalDark);
  clamp.position.y = 0.004;
  optic.add(clamp);

  // Hooded frame walls (open window so you actually look through the glass!)
  const wallL = new THREE.Mesh(makeBeveledBox(0.005, 0.034, 0.056, 0.0015), pal.gunmetal);
  wallL.position.set(-0.016, 0.026, 0);
  const wallR = wallL.clone();
  wallR.position.x = 0.016;
  const roof = new THREE.Mesh(makeBeveledBox(0.037, 0.005, 0.056, 0.0015), pal.gunmetal);
  roof.position.set(0, 0.043, 0);
  optic.add(wallL, wallR, roof);

  // Coated optical glass lens window + holographic red reticle plane
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 0.03), pal.lensGlass);
  glass.position.set(0, 0.026, 0.018);
  const holo = new THREE.Mesh(new THREE.PlaneGeometry(0.024, 0.024), pal.redDotLensMat);
  holo.position.set(0, 0.026, 0.012);
  const glassBack = glass.clone();
  glassBack.position.z = -0.018;
  glassBack.rotation.y = Math.PI;
  optic.add(glass, glassBack, holo);

  // Side brightness dial
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 10), pal.steel);
  dial.rotation.z = Math.PI / 2;
  dial.position.set(0.021, 0.022, -0.004);
  optic.add(dial);

  return optic;
}

function buildFlutedSuppressor(
  zStart: number,
  y: number,
  length: number,
  radius: number,
  pal: WeaponPbrPalette,
): THREE.Group {
  const sup = new THREE.Group();
  sup.userData.isSuppressor = true;
  sup.visible = false;
  sup.position.set(0, y, zStart + length * 0.5);

  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.04, length, 14),
    pal.gunmetalDark,
  );
  tube.rotation.x = Math.PI / 2;
  tube.castShadow = true;
  sup.add(tube);

  // Machined grip collar & baffle rings
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.18, radius * 1.18, 0.022, 12),
    pal.steel,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.z = -length * 0.42;
  sup.add(collar);

  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.01, 0.0028, 6, 14),
      pal.gunmetal,
    );
    ring.position.z = -length * 0.16 + i * (length * 0.24);
    sup.add(ring);
  }
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, 0.012, 10),
    new THREE.MeshBasicMaterial({ color: 0x090b10 }),
  );
  crown.rotation.x = Math.PI / 2;
  crown.position.z = length * 0.5 + 0.001;
  sup.add(crown);
  return sup;
}

function buildTacticalLaserBox(
  xSide: number,
  y: number,
  z: number,
  pal: WeaponPbrPalette,
): THREE.Group {
  const laser = new THREE.Group();
  laser.userData.isLaserModule = true;
  laser.position.set(xSide, y, z);

  const box = new THREE.Mesh(makeBeveledBox(0.022, 0.022, 0.068, 0.003), pal.laserBodyMat);
  const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.012, 10), pal.steel);
  emitter.rotation.x = Math.PI / 2;
  emitter.position.set(0, 0, 0.036);
  const diode = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 8), pal.laserGlowMat);
  diode.position.set(0, 0, 0.043);
  laser.add(box, emitter, diode);
  return laser;
}

function buildOpticalScope(
  railZ: number,
  railY: number,
  length: number,
  objRadius: number,
  pal: WeaponPbrPalette,
  isAlwaysVisible: boolean,
): THREE.Group {
  const scope = new THREE.Group();
  scope.userData.isScope = true;
  if (!isAlwaysVisible) {
    scope.userData.isRedDot = true;
    scope.visible = false;
  }
  scope.position.set(0, railY + objRadius + 0.024, railZ);

  // Twin scope mounting rings gripping Picatinny rail
  for (const rz of [-length * 0.24, length * 0.16]) {
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.022), pal.gunmetalDark);
    stem.position.set(0, -objRadius - 0.006, rz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(objRadius * 0.78, 0.0065, 8, 16), pal.gunmetalDark);
    ring.position.set(0, 0, rz);
    scope.add(stem, ring);
  }

  // Main scope body tube (lathed taper: ocular -> center -> objective bell sunshade)
  const midR = objRadius * 0.68;
  const ocularR = objRadius * 0.84;
  const half = length * 0.5;
  const profile = [
    new THREE.Vector2(ocularR, -half),
    new THREE.Vector2(ocularR, -half * 0.52),
    new THREE.Vector2(midR, -half * 0.34),
    new THREE.Vector2(midR, half * 0.32),
    new THREE.Vector2(objRadius, half * 0.62),
    new THREE.Vector2(objRadius, half),
  ];
  const tubeGeo = new THREE.LatheGeometry(profile, 18);
  tubeGeo.rotateX(Math.PI / 2);
  const tube = new THREE.Mesh(tubeGeo, pal.gunmetalDark);
  tube.castShadow = true;
  scope.add(tube);

  // Elevation (top) & windage (right) knurled adjustment turrets
  const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.022, 12), pal.steel);
  turretTop.position.set(0, midR + 0.011, -0.005);
  const turretSide = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.011, 0.022, 12), pal.steel);
  turretSide.rotation.z = Math.PI / 2;
  turretSide.position.set(midR + 0.01, 0, -0.005);
  scope.add(turretTop, turretSide);

  // Front objective coated magnifying glass lens (anti-reflective blue-cyan tint)
  const frontLens = new THREE.Mesh(new THREE.CircleGeometry(objRadius * 0.92, 18), pal.lensGlass);
  frontLens.position.set(0, 0, half + 0.0015);
  // Rear ocular coated lens + etched crosshair reticle disc
  const rearLens = new THREE.Mesh(new THREE.CircleGeometry(ocularR * 0.88, 16), pal.lensGlass);
  rearLens.position.set(0, 0, -half - 0.0015);
  rearLens.rotation.y = Math.PI;
  const reticle = new THREE.Mesh(new THREE.CircleGeometry(ocularR * 0.82, 16), pal.reticleMat);
  reticle.position.set(0, 0, -half - 0.0022);
  reticle.rotation.y = Math.PI;
  scope.add(frontLens, rearLens, reticle);

  // Sunshade knurled ring on front bell
  const hoodRing = new THREE.Mesh(new THREE.TorusGeometry(objRadius, 0.004, 6, 18), pal.gunmetal);
  hoodRing.position.set(0, 0, half - 0.004);
  scope.add(hoodRing);

  return scope;
}

function createPalette(): WeaponPbrPalette {
  const tex = getWeaponTextures();
  const gunmetal = new THREE.MeshStandardMaterial({
    color: 0x384658,
    map: tex.gunmetalColor,
    bumpMap: tex.gunmetalBump,
    bumpScale: 0.004,
    metalness: 0.86,
    roughness: 0.28,
  });
  gunmetal.userData.isWeaponMetal = true;

  const gunmetalDark = new THREE.MeshStandardMaterial({
    color: 0x161e29,
    bumpMap: tex.gunmetalBump,
    bumpScale: 0.003,
    metalness: 0.82,
    roughness: 0.34,
  });

  const steel = new THREE.MeshStandardMaterial({
    color: 0xb5c2d1,
    bumpMap: tex.gunmetalBump,
    bumpScale: 0.002,
    metalness: 0.92,
    roughness: 0.2,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.14,
  });

  const wood = new THREE.MeshStandardMaterial({
    color: 0xb67a44,
    map: tex.woodColor,
    bumpMap: tex.woodBump,
    bumpScale: 0.005,
    roughness: 0.62,
    metalness: 0.04,
  });

  const polymer = new THREE.MeshStandardMaterial({
    color: 0x181b20,
    bumpMap: tex.polymerBump,
    bumpScale: 0.006,
    roughness: 0.8,
    metalness: 0.06,
  });

  const olive = new THREE.MeshStandardMaterial({
    color: 0x3f6212,
    bumpMap: tex.gunmetalBump,
    bumpScale: 0.002,
    roughness: 0.56,
    metalness: 0.2,
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    bumpMap: tex.gunmetalBump,
    bumpScale: 0.002,
    metalness: 0.94,
    roughness: 0.18,
  });

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.36,
    metalness: 0.42,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd4a44a,
    metalness: 0.9,
    roughness: 0.24,
  });

  const taserYellow = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    bumpMap: tex.polymerBump,
    bumpScale: 0.003,
    roughness: 0.42,
    metalness: 0.15,
  });

  const lensGlass = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.15,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const reticleMat = new THREE.MeshBasicMaterial({
    map: tex.reticleMap,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const redDotLensMat = new THREE.MeshBasicMaterial({
    map: tex.holoMap,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const laserBodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.65,
  });

  const laserGlowMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  return {
    gunmetal,
    gunmetalDark,
    steel,
    chrome,
    wood,
    polymer,
    olive,
    gold,
    redMat,
    brass,
    taserYellow,
    lensGlass,
    reticleMat,
    redDotLensMat,
    laserBodyMat,
    laserGlowMat,
  };
}

/** Default anchor factory helper */
function makeMeta(partial: Partial<WeaponAnchorMeta>): WeaponAnchorMeta {
  return {
    isTwoHanded: false,
    isLongGun: false,
    hasBuiltInScope: false,
    foregripLocal: new THREE.Vector3(0, -0.02, 0.24),
    muzzleLocal: new THREE.Vector3(0, 0.03, 0.34),
    suppressedMuzzleLocal: new THREE.Vector3(0, 0.03, 0.48),
    laserLocal: new THREE.Vector3(0.028, 0.012, 0.2),
    carryYaw: -0.08,
    carryPitch: 0.46,
    aimHandBase: new THREE.Vector3(0.05, 0.51, 0.41),
    carryHandBase: new THREE.Vector3(0.19, 0.2, 0.28),
    aimHipYaw: 0.24,
    carryHipYaw: 0.08,
    ...partial,
  };
}

// ---------------------------------------------------------------------------
// 2. Sculpted Multi-Part 3D Models for All 17 Weapons
// ---------------------------------------------------------------------------
export function createSculptedWeapon3D(kind: WeaponId): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'fists') {
    g.visible = false;
    g.userData.anchors = makeMeta({});
    return g;
  }

  const pal = createPalette();
  let meta = makeMeta({});

  if (kind === 'bat') {
    const profile = [
      new THREE.Vector2(0.026, -0.1),
      new THREE.Vector2(0.018, -0.085),
      new THREE.Vector2(0.017, 0.16),
      new THREE.Vector2(0.024, 0.34),
      new THREE.Vector2(0.039, 0.56),
      new THREE.Vector2(0.041, 0.72),
      new THREE.Vector2(0.032, 0.76),
      new THREE.Vector2(0.001, 0.775),
    ];
    const batGeo = new THREE.LatheGeometry(profile, 14);
    batGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(batGeo, pal.wood);
    body.castShadow = true;
    const tapeGeo = new THREE.CylinderGeometry(0.0195, 0.0195, 0.24, 12);
    tapeGeo.rotateX(Math.PI / 2);
    const tape = new THREE.Mesh(tapeGeo, pal.polymer);
    tape.position.z = 0.04;
    g.add(body, tape);
    meta = makeMeta({
      isTwoHanded: true,
      foregripLocal: new THREE.Vector3(0, 0, 0.12),
      muzzleLocal: new THREE.Vector3(0, 0, 0.76),
      carryYaw: -0.35,
      carryPitch: -0.45,
      aimHandBase: new THREE.Vector3(0.2, 0.36, 0.3),
      carryHandBase: new THREE.Vector3(0.22, 0.26, 0.24),
    });
  } else if (kind === 'katana') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 0.26, 12), pal.polymer);
    hilt.rotation.x = Math.PI / 2;
    hilt.position.set(0, 0, 0.04);
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 12), pal.gold);
    pommel.rotation.x = Math.PI / 2;
    pommel.position.set(0, 0, -0.09);
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 16), pal.gold);
    tsuba.rotation.x = Math.PI / 2;
    tsuba.position.set(0, 0, 0.175);
    // Curved forged steel blade using Shape + ExtrudeGeometry
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.018);
    bladeShape.quadraticCurveTo(0.45, -0.008, 0.84, 0.022);
    bladeShape.lineTo(0.88, 0.045);
    bladeShape.quadraticCurveTo(0.45, 0.036, 0, 0.018);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.006,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 1,
    });
    bladeGeo.rotateY(-Math.PI / 2);
    bladeGeo.translate(0.003, 0, 0.175);
    const blade = new THREE.Mesh(bladeGeo, pal.chrome);
    blade.castShadow = true;
    g.add(hilt, pommel, tsuba, blade);
    meta = makeMeta({
      isTwoHanded: true,
      foregripLocal: new THREE.Vector3(0, 0, -0.03),
      muzzleLocal: new THREE.Vector3(0, 0.03, 1.02),
      carryYaw: -0.32,
      carryPitch: 0.36,
      aimHandBase: new THREE.Vector3(0.18, 0.32, 0.32),
      carryHandBase: new THREE.Vector3(0.22, 0.24, 0.25),
    });
  } else if (kind === 'pistol') {
    const grip = new THREE.Mesh(makeBeveledBox(0.034, 0.128, 0.048, 0.006), pal.polymer);
    grip.position.set(0, -0.052, 0.002);
    grip.rotation.x = 0.24;
    const magPlate = new THREE.Mesh(makeBeveledBox(0.036, 0.016, 0.052, 0.003), pal.gunmetalDark);
    magPlate.position.set(0, -0.114, -0.012);
    const extMag = new THREE.Mesh(makeBeveledBox(0.03, 0.12, 0.04, 0.004), pal.gunmetalDark);
    extMag.position.set(0, -0.14, -0.016);
    extMag.rotation.x = 0.24;
    extMag.userData.isExtMag = true;
    extMag.visible = false;

    const frame = new THREE.Mesh(makeBeveledBox(0.036, 0.026, 0.22, 0.004), pal.polymer);
    frame.position.set(0, 0.006, 0.088);
    const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0045, 6, 12), pal.polymer);
    triggerGuard.rotation.y = Math.PI / 2;
    triggerGuard.position.set(0, -0.012, 0.052);
    const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.022, 0.008), pal.steel);
    trigger.position.set(0, -0.006, 0.048);
    trigger.rotation.x = 0.3;

    const slide = new THREE.Mesh(makeBeveledBox(0.04, 0.038, 0.245, 0.005), pal.gunmetal);
    slide.position.set(0, 0.032, 0.095);
    slide.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.06, 10), pal.steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.034, 0.232);
    // 3-dot tritium iron sights
    const ironF = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.009, 0.008), pal.steel);
    ironF.position.set(0, 0.054, 0.205);
    const ironR = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.009, 0.008), pal.gunmetalDark);
    ironR.position.set(0, 0.054, -0.012);

    g.add(grip, magPlate, extMag, frame, triggerGuard, trigger, slide, barrel, ironF, ironR);
    g.add(buildHolographicSight(0.05, 0.05, pal));
    g.add(buildFlutedSuppressor(0.255, 0.034, 0.16, 0.018, pal));
    g.add(buildTacticalLaserBox(0, -0.012, 0.165, pal));
    meta = makeMeta({
      isTwoHanded: false,
      foregripLocal: new THREE.Vector3(-0.028, -0.045, 0.01),
      muzzleLocal: new THREE.Vector3(0, 0.034, 0.27),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.034, 0.43),
      laserLocal: new THREE.Vector3(0, -0.012, 0.21),
      carryYaw: -0.08,
      carryPitch: 0.48,
      aimHandBase: new THREE.Vector3(0.04, 0.51, 0.42),
      carryHandBase: new THREE.Vector3(0.2, 0.19, 0.28),
      aimHipYaw: 0.24,
      carryHipYaw: 0.06,
    });
  } else if (kind === 'katta') {
    const grip = new THREE.Mesh(makeBeveledBox(0.04, 0.115, 0.056, 0.007), pal.wood);
    grip.position.set(0, -0.042, 0.0);
    grip.rotation.x = 0.46;
    const breech = new THREE.Mesh(makeBeveledBox(0.048, 0.052, 0.14, 0.005), pal.gunmetal);
    breech.position.set(0, 0.02, 0.08);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.29, 12), pal.steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.034, 0.25);
    barrel.castShadow = true;
    const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0045, 6, 12), pal.brass);
    band1.position.set(0, 0.034, 0.18);
    const band2 = band1.clone();
    band2.position.z = 0.34;
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.016), pal.steel);
    hammer.position.set(0, 0.048, 0.005);
    hammer.rotation.x = -0.45;
    g.add(grip, breech, barrel, band1, band2, hammer);
    meta = makeMeta({
      foregripLocal: new THREE.Vector3(-0.028, -0.04, 0.015),
      muzzleLocal: new THREE.Vector3(0, 0.034, 0.41),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.034, 0.41),
      laserLocal: new THREE.Vector3(0.028, 0.02, 0.2),
      carryYaw: -0.08,
      carryPitch: 0.45,
      aimHandBase: new THREE.Vector3(0.045, 0.51, 0.41),
      carryHandBase: new THREE.Vector3(0.2, 0.19, 0.28),
      aimHipYaw: 0.24,
      carryHipYaw: 0.06,
    });
  } else if (kind === 'taser') {
    const grip = new THREE.Mesh(makeBeveledBox(0.036, 0.118, 0.046, 0.005), pal.polymer);
    grip.position.set(0, -0.048, 0);
    grip.rotation.x = 0.24;
    const body = new THREE.Mesh(makeBeveledBox(0.046, 0.056, 0.22, 0.007), pal.taserYellow);
    body.position.set(0, 0.024, 0.085);
    const cart = new THREE.Mesh(makeBeveledBox(0.042, 0.042, 0.05, 0.004), pal.gunmetalDark);
    cart.position.set(0, 0.022, 0.2);
    const prongL = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.042, 6), pal.chrome);
    prongL.rotation.x = Math.PI / 2;
    prongL.position.set(-0.013, 0.022, 0.24);
    const prongR = prongL.clone();
    prongR.position.x = 0.013;
    g.add(grip, body, cart, prongL, prongR);
    g.add(buildTacticalLaserBox(0, -0.008, 0.145, pal));
    meta = makeMeta({
      muzzleLocal: new THREE.Vector3(0, 0.022, 0.27),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.022, 0.27),
      laserLocal: new THREE.Vector3(0, -0.008, 0.19),
      carryYaw: -0.08,
      carryPitch: 0.45,
      aimHandBase: new THREE.Vector3(0.045, 0.51, 0.41),
      carryHandBase: new THREE.Vector3(0.2, 0.19, 0.28),
      aimHipYaw: 0.24,
      carryHipYaw: 0.06,
    });
  } else if (kind === 'smg') {
    const grip = new THREE.Mesh(makeBeveledBox(0.036, 0.125, 0.046, 0.005), pal.polymer);
    grip.position.set(0, -0.052, 0);
    grip.rotation.x = 0.2;
    const body = new THREE.Mesh(makeBeveledBox(0.052, 0.072, 0.3, 0.006), pal.gunmetal);
    body.position.set(0, 0.026, 0.095);
    body.castShadow = true;
    addPicatinnyRail(g, 0.22, 0.064, 0.11, 0.028, pal.gunmetalDark);
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.18, 12), pal.gunmetalDark);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(0, 0.03, 0.3);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 10), pal.steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03, 0.4);
    const mag = new THREE.Mesh(makeBeveledBox(0.026, 0.165, 0.042, 0.004), pal.polymer);
    mag.position.set(0, -0.086, 0.145);
    mag.rotation.x = 0.12;
    const extMag = new THREE.Mesh(makeBeveledBox(0.026, 0.11, 0.04, 0.004), pal.gunmetalDark);
    extMag.position.set(0, -0.17, 0.135);
    extMag.rotation.x = 0.12;
    extMag.userData.isExtMag = true;
    extMag.visible = false;
    const foregrip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 10), pal.polymer);
    foregrip.position.set(0, -0.045, 0.24);
    const stockTop = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.18), pal.steel);
    stockTop.position.set(0, 0.04, -0.12);
    const stockPad = new THREE.Mesh(makeBeveledBox(0.024, 0.09, 0.022, 0.004), pal.polymer);
    stockPad.position.set(0, 0.01, -0.21);
    g.add(grip, body, shroud, barrel, mag, extMag, foregrip, stockTop, stockPad);
    g.add(buildHolographicSight(0.11, 0.068, pal));
    g.add(buildFlutedSuppressor(0.425, 0.03, 0.17, 0.02, pal));
    g.add(buildTacticalLaserBox(0.033, 0.026, 0.24, pal));
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: false,
      foregripLocal: new THREE.Vector3(0, -0.04, 0.24),
      muzzleLocal: new THREE.Vector3(0, 0.03, 0.44),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.03, 0.6),
      laserLocal: new THREE.Vector3(0.033, 0.026, 0.285),
      carryYaw: -0.64,
      carryPitch: 0.34,
      aimHandBase: new THREE.Vector3(0.06, 0.49, 0.24),
      carryHandBase: new THREE.Vector3(0.14, 0.31, 0.26),
      aimHipYaw: 0.48,
      carryHipYaw: 0.34,
    });
  } else if (kind === 'shotgun') {
    const stock = new THREE.Mesh(makeBeveledBox(0.044, 0.095, 0.26, 0.008), pal.wood);
    stock.position.set(0, -0.014, -0.12);
    stock.rotation.x = 0.08;
    const buttPad = new THREE.Mesh(makeBeveledBox(0.046, 0.105, 0.024, 0.005), pal.polymer);
    buttPad.position.set(0, -0.024, -0.25);
    const grip = new THREE.Mesh(makeBeveledBox(0.038, 0.118, 0.048, 0.005), pal.polymer);
    grip.position.set(0, -0.052, 0.005);
    grip.rotation.x = 0.26;
    const receiver = new THREE.Mesh(makeBeveledBox(0.056, 0.074, 0.24, 0.007), pal.gunmetal);
    receiver.position.set(0, 0.024, 0.11);
    receiver.castShadow = true;
    addPicatinnyRail(g, 0.16, 0.063, 0.11, 0.03, pal.gunmetalDark);
    // Side shell saddle with 4 red brass shells
    for (let s = 0; s < 4; s++) {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.056, 8), pal.redMat);
      sh.position.set(-0.034, 0.018, 0.05 + s * 0.028);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.0094, 0.0094, 0.014, 8), pal.brass);
      base.position.set(-0.034, -0.006, 0.05 + s * 0.028);
      g.add(sh, base);
    }
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.56, 12), pal.steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.044, 0.49);
    barrel.castShadow = true;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 10), pal.gunmetalDark);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.008, 0.43);
    const pump = new THREE.Mesh(makeBeveledBox(0.052, 0.056, 0.22, 0.014), pal.wood);
    pump.position.set(0, 0.006, 0.34);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), pal.brass);
    bead.position.set(0, 0.065, 0.75);
    g.add(stock, buttPad, grip, receiver, barrel, tube, pump, bead);
    g.add(buildHolographicSight(0.11, 0.068, pal));
    g.add(buildFlutedSuppressor(0.76, 0.044, 0.19, 0.024, pal));
    g.add(buildTacticalLaserBox(0.034, 0.01, 0.56, pal));
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(0, 0.0, 0.26),
      muzzleLocal: new THREE.Vector3(0, 0.044, 0.79),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.044, 0.96),
      laserLocal: new THREE.Vector3(0.034, 0.01, 0.61),
      carryYaw: -0.68,
      carryPitch: 0.32,
      aimHandBase: new THREE.Vector3(0.06, 0.48, 0.2),
      carryHandBase: new THREE.Vector3(0.14, 0.31, 0.24),
      aimHipYaw: 0.58,
      carryHipYaw: 0.42,
    });
  } else if (kind === 'rifle') {
    const stock = new THREE.Mesh(makeBeveledBox(0.044, 0.098, 0.24, 0.007), pal.wood);
    stock.position.set(0, 0.0, -0.13);
    const buttPad = new THREE.Mesh(makeBeveledBox(0.046, 0.11, 0.022, 0.004), pal.polymer);
    buttPad.position.set(0, 0, -0.25);
    const grip = new THREE.Mesh(makeBeveledBox(0.036, 0.125, 0.048, 0.005), pal.polymer);
    grip.position.set(0, -0.052, 0.0);
    grip.rotation.x = 0.24;
    const body = new THREE.Mesh(makeBeveledBox(0.052, 0.078, 0.34, 0.007), pal.gunmetal);
    body.position.set(0, 0.025, 0.13);
    body.castShadow = true;
    const charging = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.022), pal.chrome);
    charging.position.set(0.034, 0.032, 0.15);
    addPicatinnyRail(g, 0.38, 0.066, 0.19, 0.03, pal.gunmetalDark);
    const handguard = new THREE.Mesh(makeBeveledBox(0.05, 0.056, 0.22, 0.009), pal.gunmetalDark);
    handguard.position.set(0, 0.02, 0.37);
    const foregrip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.095, 10), pal.polymer);
    foregrip.position.set(0, -0.044, 0.27);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.28, 12), pal.steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.032, 0.56);
    const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.055, 10), pal.gunmetalDark);
    brake.rotation.x = Math.PI / 2;
    brake.position.set(0, 0.032, 0.7);
    const fsPost = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.042, 0.018), pal.gunmetalDark);
    fsPost.position.set(0, 0.055, 0.58);
    // Curved Assault Rifle magazine
    const mag = new THREE.Mesh(makeBeveledBox(0.03, 0.185, 0.068, 0.005), pal.polymer);
    mag.position.set(0, -0.088, 0.195);
    mag.rotation.x = 0.28;
    const extMag = new THREE.Mesh(makeBeveledBox(0.032, 0.11, 0.065, 0.005), pal.gunmetalDark);
    extMag.position.set(0, -0.195, 0.225);
    extMag.rotation.x = 0.34;
    extMag.userData.isExtMag = true;
    extMag.visible = false;
    g.add(
      stock,
      buttPad,
      grip,
      body,
      charging,
      handguard,
      foregrip,
      barrel,
      brake,
      fsPost,
      mag,
      extMag,
    );
    // Tactical ACOG-style compact optical glass scope toggled via redDot mod
    g.add(buildOpticalScope(0.11, 0.07, 0.16, 0.022, pal, false));
    g.add(buildFlutedSuppressor(0.71, 0.032, 0.19, 0.021, pal));
    g.add(buildTacticalLaserBox(0.034, 0.022, 0.38, pal));
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(0, -0.04, 0.27),
      muzzleLocal: new THREE.Vector3(0, 0.032, 0.74),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.032, 0.91),
      laserLocal: new THREE.Vector3(0.034, 0.022, 0.43),
      carryYaw: -0.68,
      carryPitch: 0.32,
      aimHandBase: new THREE.Vector3(0.06, 0.49, 0.2),
      carryHandBase: new THREE.Vector3(0.14, 0.31, 0.24),
      aimHipYaw: 0.58,
      carryHipYaw: 0.42,
    });
  } else if (kind === 'sniper') {
    const stock = new THREE.Mesh(makeBeveledBox(0.046, 0.1, 0.28, 0.007), pal.polymer);
    stock.position.set(0, -0.012, -0.14);
    const cheekRiser = new THREE.Mesh(makeBeveledBox(0.038, 0.032, 0.13, 0.005), pal.gunmetalDark);
    cheekRiser.position.set(0, 0.042, -0.14);
    const buttPad = new THREE.Mesh(makeBeveledBox(0.048, 0.125, 0.024, 0.005), pal.gunmetalDark);
    buttPad.position.set(0, -0.016, -0.285);
    const grip = new THREE.Mesh(makeBeveledBox(0.038, 0.128, 0.048, 0.005), pal.polymer);
    grip.position.set(0, -0.052, 0.0);
    grip.rotation.x = 0.24;
    const receiver = new THREE.Mesh(makeBeveledBox(0.056, 0.074, 0.38, 0.007), pal.gunmetal);
    receiver.position.set(0, 0.025, 0.14);
    receiver.castShadow = true;
    // Bolt action handle + ball knob
    const boltRod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.048, 8), pal.chrome);
    boltRod.rotation.z = Math.PI / 2;
    boltRod.position.set(0.042, 0.024, 0.07);
    const boltBall = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), pal.chrome);
    boltBall.position.set(0.068, 0.024, 0.07);
    addPicatinnyRail(g, 0.36, 0.065, 0.15, 0.032, pal.gunmetalDark);
    const handguard = new THREE.Mesh(makeBeveledBox(0.052, 0.054, 0.28, 0.009), pal.olive);
    handguard.position.set(0, 0.016, 0.42);
    // Folding tactical bipod tucked beneath front handguard
    for (const sx of [-0.026, 0.026]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.22, 8), pal.gunmetalDark);
      leg.rotation.x = Math.PI / 2;
      leg.position.set(sx, -0.02, 0.44);
      g.add(leg);
    }
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.019, 0.64, 14), pal.steel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.038, 0.62);
    barrel.castShadow = true;
    const brake = new THREE.Mesh(makeBeveledBox(0.036, 0.034, 0.078, 0.005), pal.gunmetalDark);
    brake.position.set(0, 0.038, 0.96);
    const mag = new THREE.Mesh(makeBeveledBox(0.034, 0.115, 0.085, 0.005), pal.gunmetalDark);
    mag.position.set(0, -0.054, 0.175);

    g.add(
      stock,
      cheekRiser,
      buttPad,
      grip,
      receiver,
      boltRod,
      boltBall,
      handguard,
      barrel,
      brake,
      mag,
    );
    // Always-mounted heavy precision optical glass scope with twin rings & coated lenses!
    g.add(buildOpticalScope(0.14, 0.068, 0.34, 0.031, pal, true));
    g.add(buildFlutedSuppressor(0.99, 0.038, 0.22, 0.024, pal));
    g.add(buildTacticalLaserBox(0.036, 0.018, 0.46, pal));
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      hasBuiltInScope: true,
      foregripLocal: new THREE.Vector3(0, -0.02, 0.28),
      muzzleLocal: new THREE.Vector3(0, 0.038, 1.01),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.038, 1.21),
      laserLocal: new THREE.Vector3(0.036, 0.018, 0.51),
      carryYaw: -0.68,
      carryPitch: 0.32,
      aimHandBase: new THREE.Vector3(0.06, 0.5, 0.19),
      carryHandBase: new THREE.Vector3(0.14, 0.31, 0.24),
      aimHipYaw: 0.58,
      carryHipYaw: 0.42,
    });
  } else if (kind === 'rpg') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.052, 1.04, 16), pal.olive);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.04, 0.16);
    tube.castShadow = true;
    const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.061, 0.38, 16), pal.wood);
    heatShield.rotation.x = Math.PI / 2;
    heatShield.position.set(0, 0.04, 0.06);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.05, 0.18, 16), pal.gunmetalDark);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0, 0.04, -0.41);
    const grip = new THREE.Mesh(makeBeveledBox(0.036, 0.13, 0.048, 0.005), pal.polymer);
    grip.position.set(0, -0.05, 0.02);
    const foregrip = new THREE.Mesh(makeBeveledBox(0.034, 0.11, 0.044, 0.005), pal.polymer);
    foregrip.position.set(0, -0.044, 0.25);
    const warheadProfile = [
      new THREE.Vector2(0.026, 0),
      new THREE.Vector2(0.082, 0.11),
      new THREE.Vector2(0.072, 0.19),
      new THREE.Vector2(0.018, 0.3),
      new THREE.Vector2(0.001, 0.32),
    ];
    const whGeo = new THREE.LatheGeometry(warheadProfile, 14);
    whGeo.rotateX(Math.PI / 2);
    const warhead = new THREE.Mesh(whGeo, pal.olive);
    warhead.position.set(0, 0.04, 0.66);
    g.add(tube, heatShield, exhaust, grip, foregrip, warhead);
    g.add(buildOpticalScope(0.08, 0.095, 0.14, 0.02, pal, true));
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(0, -0.04, 0.24),
      muzzleLocal: new THREE.Vector3(0, 0.04, 0.99),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.04, 0.99),
      laserLocal: new THREE.Vector3(0.06, 0.04, 0.42),
      carryYaw: -0.45,
      carryPitch: 0.22,
      aimHandBase: new THREE.Vector3(0.14, 0.56, 0.22),
      carryHandBase: new THREE.Vector3(0.18, 0.48, 0.24),
      aimHipYaw: 0.56,
      carryHipYaw: 0.38,
    });
  } else if (kind === 'minigun') {
    const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 16), pal.gunmetal);
    motorHousing.rotation.x = Math.PI / 2;
    motorHousing.position.set(0, 0.02, 0.08);
    motorHousing.castShadow = true;
    const topGrip = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 16), pal.polymer);
    topGrip.position.set(0, 0.14, 0.04);
    const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.24, 16), pal.olive);
    ammoDrum.rotation.z = Math.PI / 2;
    ammoDrum.position.set(0.065, -0.1, 0.12);
    const barrelCluster = new THREE.Group();
    barrelCluster.position.set(0, 0.02, 0.56);
    barrelCluster.userData.isMinigunBarrels = true;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.66, 10), pal.steel);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(ang) * 0.056, Math.sin(ang) * 0.056, 0);
      barrelCluster.add(b);
    }
    for (const cz of [0.02, 0.24]) {
      const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 16), pal.gunmetalDark);
      clampRing.position.set(0, 0, cz);
      barrelCluster.add(clampRing);
    }
    g.add(motorHousing, topGrip, ammoDrum, barrelCluster);
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(-0.08, 0.14, 0.08),
      muzzleLocal: new THREE.Vector3(0, 0.02, 0.92),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.02, 0.92),
      laserLocal: new THREE.Vector3(0.09, 0.04, 0.28),
      carryYaw: -0.25,
      carryPitch: 0.18,
      aimHandBase: new THREE.Vector3(0.18, 0.24, 0.22),
      carryHandBase: new THREE.Vector3(0.19, 0.21, 0.22),
      aimHipYaw: 0.42,
      carryHipYaw: 0.3,
    });
  } else if (kind === 'chainsaw') {
    const engineBody = new THREE.Mesh(makeBeveledBox(0.18, 0.185, 0.28, 0.018), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.24 }));
    engineBody.position.set(0, 0.03, 0.05);
    engineBody.castShadow = true;
    const topHandle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 8, 16), pal.polymer);
    topHandle.rotation.y = Math.PI / 2;
    topHandle.position.set(0, 0.13, 0.05);
    const bar = new THREE.Mesh(makeBeveledBox(0.02, 0.105, 0.62, 0.004), pal.steel);
    bar.position.set(0, 0.015, 0.46);
    bar.castShadow = true;
    const chainStrip = new THREE.Mesh(makeBeveledBox(0.028, 0.125, 0.64, 0.004), pal.gunmetalDark);
    chainStrip.position.set(0, 0.015, 0.46);
    const muffler = new THREE.Mesh(makeBeveledBox(0.075, 0.07, 0.09, 0.008), pal.gunmetalDark);
    muffler.position.set(0.09, 0.02, 0.06);
    g.add(engineBody, topHandle, bar, chainStrip, muffler);
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(-0.07, 0.14, 0.08),
      muzzleLocal: new THREE.Vector3(0, 0.015, 0.78),
      carryYaw: -0.25,
      carryPitch: 0.28,
      aimHandBase: new THREE.Vector3(0.18, 0.24, 0.24),
      carryHandBase: new THREE.Vector3(0.19, 0.21, 0.22),
      aimHipYaw: 0.42,
      carryHipYaw: 0.3,
    });
  } else if (kind === 'flamethrower') {
    const body = new THREE.Mesh(makeBeveledBox(0.078, 0.096, 0.48, 0.01), pal.gunmetal);
    body.position.set(0, 0.02, 0.18);
    const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.26, 14), pal.redMat);
    tankL.rotation.x = Math.PI / 2;
    tankL.position.set(0.065, -0.065, 0.22);
    const tankR = tankL.clone();
    tankR.position.x = -0.065;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.28, 12), pal.steel);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(0, 0.03, 0.54);
    const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    pilot.position.set(0, 0.03, 0.69);
    const grip = new THREE.Mesh(makeBeveledBox(0.036, 0.12, 0.048, 0.005), pal.polymer);
    grip.position.set(0, -0.048, 0);
    g.add(body, tankL, tankR, nozzle, pilot, grip);
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(0, -0.03, 0.25),
      muzzleLocal: new THREE.Vector3(0, 0.03, 0.72),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.03, 0.72),
      carryYaw: -0.62,
      carryPitch: 0.3,
      aimHandBase: new THREE.Vector3(0.09, 0.42, 0.23),
      carryHandBase: new THREE.Vector3(0.15, 0.3, 0.24),
      aimHipYaw: 0.52,
      carryHipYaw: 0.38,
    });
  } else if (kind === 'stinger') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.06, 1.15, 16), pal.olive);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.05, 0.18);
    tube.castShadow = true;
    const seeker = new THREE.Mesh(makeBeveledBox(0.115, 0.115, 0.145, 0.012), pal.gunmetalDark);
    seeker.position.set(0, 0.05, 0.78);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    lens.position.set(0, 0.05, 0.855);
    const grip = new THREE.Mesh(makeBeveledBox(0.038, 0.13, 0.048, 0.005), pal.polymer);
    grip.position.set(0, -0.044, 0.04);
    const foregrip = new THREE.Mesh(makeBeveledBox(0.036, 0.11, 0.044, 0.005), pal.polymer);
    foregrip.position.set(0, -0.042, 0.26);
    g.add(tube, seeker, lens, grip, foregrip);
    g.add(buildOpticalScope(0.12, 0.105, 0.16, 0.024, pal, true));
    meta = makeMeta({
      isTwoHanded: true,
      isLongGun: true,
      foregripLocal: new THREE.Vector3(0, -0.04, 0.25),
      muzzleLocal: new THREE.Vector3(0, 0.05, 0.9),
      suppressedMuzzleLocal: new THREE.Vector3(0, 0.05, 0.9),
      carryYaw: -0.45,
      carryPitch: 0.22,
      aimHandBase: new THREE.Vector3(0.14, 0.56, 0.22),
      carryHandBase: new THREE.Vector3(0.18, 0.48, 0.24),
      aimHipYaw: 0.56,
      carryHipYaw: 0.38,
    });
  } else if (kind === 'grenade') {
    const profile = [
      new THREE.Vector2(0.002, -0.05),
      new THREE.Vector2(0.036, -0.035),
      new THREE.Vector2(0.052, 0.005),
      new THREE.Vector2(0.046, 0.042),
      new THREE.Vector2(0.024, 0.058),
      new THREE.Vector2(0.02, 0.072),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 14), pal.olive);
    body.position.set(0, 0.01, 0.03);
    const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.09, 0.022), pal.steel);
    spoon.position.set(-0.04, 0.028, 0.03);
    spoon.rotation.z = 0.2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), pal.gold);
    ring.position.set(0.022, 0.074, 0.03);
    g.add(body, spoon, ring);
    meta = makeMeta({ carryPitch: 0.2, aimHandBase: new THREE.Vector3(0.22, 0.52, 0.38) });
  } else if (kind === 'sticky_c4') {
    const brick = new THREE.Mesh(makeBeveledBox(0.115, 0.048, 0.088, 0.006), pal.olive);
    brick.position.set(0, 0.01, 0.04);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    led.position.set(0.032, 0.038, 0.04);
    const pad = new THREE.Mesh(makeBeveledBox(0.052, 0.016, 0.052, 0.003), pal.gunmetalDark);
    pad.position.set(-0.022, 0.036, 0.04);
    g.add(brick, led, pad);
    meta = makeMeta({ carryPitch: 0.15, aimHandBase: new THREE.Vector3(0.22, 0.45, 0.38) });
  } else if (kind === 'molotov') {
    const bottleProfile = [
      new THREE.Vector2(0.002, -0.06),
      new THREE.Vector2(0.038, -0.058),
      new THREE.Vector2(0.038, 0.045),
      new THREE.Vector2(0.015, 0.095),
      new THREE.Vector2(0.016, 0.145),
    ];
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x15803d,
      transparent: true,
      opacity: 0.78,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const glass = new THREE.Mesh(new THREE.LatheGeometry(bottleProfile, 14), glassMat);
    glass.position.set(0, 0.01, 0.03);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    flame.position.set(0, 0.18, 0.03);
    g.add(glass, flame);
    meta = makeMeta({ carryPitch: 0.1, aimHandBase: new THREE.Vector3(0.22, 0.52, 0.38) });
  }

  g.userData.anchors = meta;
  g.visible = false;
  return g;
}

/** Multi-ray layered 3D muzzle flash star replacing the flat yellow sphere */
export function createMuzzleFlashStar(scale = 1): THREE.Group {
  const star = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.048 * scale, 0), coreMat);
  const coneFwd = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.22 * scale, 6), flameMat);
  coneFwd.rotation.x = Math.PI / 2;
  coneFwd.position.z = 0.095 * scale;
  star.add(core, coneFwd);

  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03 * scale, 0.15 * scale, 5), flameMat);
    spike.rotation.z = (i * Math.PI) / 2;
    spike.position.set(
      Math.cos((i * Math.PI) / 2 + Math.PI / 2) * -0.055 * scale,
      Math.sin((i * Math.PI) / 2 + Math.PI / 2) * -0.055 * scale,
      0.01 * scale,
    );
    star.add(spike);
  }
  star.visible = false;
  return star;
}

// ---------------------------------------------------------------------------
// 3. Exact Zero-Roll Analytic 2-Bone Arm IK & Weapon Grip Solver
// ---------------------------------------------------------------------------
const _vS = new THREE.Vector3();
const _vT = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vPole = new THREE.Vector3();
const _vElbowLocal = new THREE.Vector3();
const _vSideA = new THREE.Vector3();
const _vSideB = new THREE.Vector3();
const _vUpA = new THREE.Vector3();
const _vUpB = new THREE.Vector3();
const _vForeGrip = new THREE.Vector3();
const _vRightTarget = new THREE.Vector3();
const _vLeftTarget = new THREE.Vector3();
const _matA = new THREE.Matrix4();
const _matB = new THREE.Matrix4();
const _qDesiredWep = new THREE.Quaternion();
const _qForearm = new THREE.Quaternion();
const _qInv = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

function solveTwoBoneArmIK(
  shoulderPivot: THREE.Object3D,
  forearmPivot: THREE.Object3D,
  targetInHip: THREE.Vector3,
  poleInHip: THREE.Vector3,
  L1: number,
  L2: number,
): void {
  _vS.copy(shoulderPivot.position);
  _vDir.subVectors(targetInHip, _vS);
  const rawDist = _vDir.length();
  const maxReach = (L1 + L2) * 0.992;
  const minReach = Math.abs(L1 - L2) + 0.04;
  const dist = THREE.MathUtils.clamp(rawDist, minReach, maxReach);
  if (rawDist < 0.0001) _vDir.set(0, -1, 0);
  else _vDir.multiplyScalar(1 / rawDist);

  // Law of cosines -> elbow flexion (negative rotation.x swings forearm forward toward +Z!)
  const cosElbow = THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
  const bendAngle = Math.PI - Math.acos(cosElbow);
  forearmPivot.rotation.set(-bendAngle, 0, 0);

  // Compute unrotated vector from shoulder (0,0,0) to hand in shoulder local frame
  _vElbowLocal.set(0, -L1 - L2 * Math.cos(bendAngle), L2 * Math.sin(bendAngle)).normalize();
  // Local bend pole points toward -Z (since elbow swings backward when forearm bends forward +Z)
  const localPoleX = 0;
  const localPoleY = 0;
  const localPoleZ = -1;

  // Build orthonormal basis A (local arm frame)
  _vSideA.set(
    _vElbowLocal.y * localPoleZ - _vElbowLocal.z * localPoleY,
    _vElbowLocal.z * localPoleX - _vElbowLocal.x * localPoleZ,
    _vElbowLocal.x * localPoleY - _vElbowLocal.y * localPoleX,
  );
  if (_vSideA.lengthSq() < 1e-6) _vSideA.set(1, 0, 0);
  else _vSideA.normalize();
  _vUpA.crossVectors(_vSideA, _vElbowLocal).normalize();

  // Build orthonormal basis B (target world/hip frame with pole pointing elbow naturally down/out!)
  _vPole.copy(poleInHip).normalize();
  _vSideB.crossVectors(_vDir, _vPole);
  if (_vSideB.lengthSq() < 1e-6) _vSideB.set(1, 0, 0);
  else _vSideB.normalize();
  _vUpB.crossVectors(_vSideB, _vDir).normalize();

  _matA.makeBasis(_vElbowLocal, _vSideA, _vUpA);
  _matB.makeBasis(_vDir, _vSideB, _vUpB);
  _matB.multiply(_matA.transpose());
  shoulderPivot.quaternion.setFromRotationMatrix(_matB);
}

export interface GripSolveParams {
  hipGroup: THREE.Group;
  rightShoulder: THREE.Object3D;
  rightForearm: THREE.Object3D;
  handGripPivot?: THREE.Object3D;
  leftShoulder: THREE.Object3D;
  leftForearm: THREE.Object3D;
  leftHandGripPivot?: THREE.Object3D;
  weaponId: WeaponId;
  weaponMesh?: THREE.Object3D | null;
  aiming: boolean;
  isDualWield?: boolean;
  aimPitch?: number; // positive = look UP, negative = look DOWN (radians)
  recoilKick?: number; // 0..1 sharp impulse
  swayX?: number;
  swayY?: number;
  isHero?: boolean;
}

const DEFAULT_FALLBACK_ANCHOR: WeaponAnchorMeta = makeMeta({});

/**
 * Exact zero-roll two-hand IK grip solver:
 *  - Dominant right hand locks stock/grip into shoulder pocket at natural height
 *  - Weapon barrel points dead straight along (desiredYaw, desiredPitch, roll = 0)
 *  - Support left hand IK-tracks exact weapon foregripLocal (or Weaver pistol cup!)
 */
export function solveWeaponGripPose(p: GripSolveParams): void {
  if (!p.handGripPivot) return;
  const meta: WeaponAnchorMeta =
    (p.weaponMesh?.userData?.anchors as WeaponAnchorMeta | undefined) ?? DEFAULT_FALLBACK_ANCHOR;

  const isHero = p.isHero !== false;
  const L1 = isHero ? 0.26 : 0.235;
  const L2R = isHero ? 0.27 : 0.235;
  const L2L = isHero ? 0.262 : 0.23;
  const shoulderScale = THREE.MathUtils.clamp(p.rightShoulder.position.x / 0.25, 0.82, 1.16);
  const kick = p.recoilKick ?? 0;
  const aimPitch = THREE.MathUtils.clamp(p.aimPitch ?? 0, -0.58, 0.58);

  const isRpg = p.weaponId === 'rpg' || p.weaponId === 'stinger';
  const useTwoHandLeft =
    !p.isDualWield &&
    (meta.isTwoHanded ||
      (p.aiming &&
        !isRpg &&
        p.weaponId !== 'grenade' &&
        p.weaponId !== 'sticky_c4' &&
        p.weaponId !== 'molotov'));

  // Tactical bladed stance: rotate hipGroup +Y so left shoulder reaches forward naturally!
  const hipYaw = p.isDualWield ? 0 : p.aiming ? meta.aimHipYaw : meta.carryHipYaw;
  p.hipGroup.rotation.y = hipYaw;

  const worldDesiredYaw = p.aiming ? (p.swayX ?? 0) * 0.65 : meta.carryYaw;
  const localYaw = worldDesiredYaw - hipYaw;
  const desiredPitch = p.aiming
    ? -aimPitch - kick * (meta.isLongGun ? 0.14 : 0.22) + (p.swayY ?? 0) * 0.65
    : meta.carryPitch;

  // Dominant right-hand target expressed in character-facing space, then rotated into hipGroup local space
  const baseH = p.aiming ? meta.aimHandBase : meta.carryHandBase;
  _vRightTarget.set(
    (baseH.x + (p.isDualWield && p.aiming ? 0.18 : 0)) * shoulderScale,
    baseH.y + (p.aiming ? Math.sin(aimPitch) * 0.15 + kick * 0.022 : 0),
    baseH.z - kick * (meta.isLongGun ? 0.052 : 0.038) - (p.aiming ? (1 - Math.cos(aimPitch)) * 0.07 : 0),
  );
  if (Math.abs(hipYaw) > 0.001) {
    _euler.set(0, -hipYaw, 0, 'YXZ');
    _qInv.setFromEuler(_euler);
    _vRightTarget.applyQuaternion(_qInv);
  }

  // Solve right arm with natural downward-outward elbow pole
  solveTwoBoneArmIK(
    p.rightShoulder,
    p.rightForearm,
    _vRightTarget,
    _vT.set(0.82, -0.68, -0.55),
    L1,
    L2R,
  );

  // Cancel right arm Euler twist -> ZERO barrel roll, exact horizontal/pitched aim!
  _qForearm.copy(p.rightShoulder.quaternion).multiply(p.rightForearm.quaternion);
  _euler.set(desiredPitch, localYaw, 0, 'YXZ');
  _qDesiredWep.setFromEuler(_euler);
  p.handGripPivot.quaternion.copy(_qForearm).invert().multiply(_qDesiredWep);

  // Support left hand: dual-wield OR analytic IK directly onto exact weapon foregripLocal!
  if (p.isDualWield) {
    const dualX = (p.aiming ? -0.22 : -0.21) * shoulderScale;
    const dualY = p.aiming ? 0.515 + Math.sin(aimPitch) * 0.15 : 0.19;
    const dualZ = (p.aiming ? 0.44 : 0.28) - kick * 0.038;
    _vLeftTarget.set(dualX, dualY, dualZ);
    solveTwoBoneArmIK(
      p.leftShoulder,
      p.leftForearm,
      _vLeftTarget,
      _vT.set(-0.82, -0.68, -0.55),
      L1,
      L2L,
    );
    if (p.leftHandGripPivot) {
      _qForearm.copy(p.leftShoulder.quaternion).multiply(p.leftForearm.quaternion);
      _euler.set(desiredPitch, p.aiming ? -(p.swayX ?? 0) * 0.55 : -meta.carryYaw, 0, 'YXZ');
      _qDesiredWep.setFromEuler(_euler);
      p.leftHandGripPivot.quaternion.copy(_qForearm).invert().multiply(_qDesiredWep);
    }
  } else if (useTwoHandLeft) {
    // Transform exact weapon foregripLocal (plus weaponMesh 0.015 Z offset) directly into hipGroup space!
    _vForeGrip.copy(meta.foregripLocal);
    _vForeGrip.z += 0.015;
    _vForeGrip.applyQuaternion(_qDesiredWep).add(_vRightTarget);

    solveTwoBoneArmIK(
      p.leftShoulder,
      p.leftForearm,
      _vForeGrip,
      _vT.set(-0.68, -0.78, -0.35),
      L1,
      L2L,
    );
  }
}

/**
 * Helper to transform any weapon-local anchor (muzzleLocal, laserLocal) into WORLD coordinates.
 */
export function getWeaponAnchorWorld(
  weaponMesh: THREE.Object3D | null | undefined,
  handGripPivot: THREE.Object3D | undefined,
  anchorKey: 'muzzleLocal' | 'suppressedMuzzleLocal' | 'laserLocal',
  out: THREE.Vector3,
): THREE.Vector3 | null {
  if (!handGripPivot) return null;
  const meta = weaponMesh?.userData?.anchors as WeaponAnchorMeta | undefined;
  if (meta) {
    out.copy(meta[anchorKey]);
    out.z += 0.015;
  } else {
    out.set(0, 0.03, 0.36);
  }
  handGripPivot.updateWorldMatrix(true, false);
  return out.applyMatrix4(handGripPivot.matrixWorld);
}
