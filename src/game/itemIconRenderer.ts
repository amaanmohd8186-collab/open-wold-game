import * as THREE from 'three';
import {
  createHandItemMesh,
  createLootPickupMesh,
  createVehicleMesh,
  createWeaponMesh,
} from './models';
import type { ProceduralTextureSet } from './textures';
import type { LootPickupKind, ProtagonistId, VehicleKind, VehicleSpec, WeaponId } from './types';

export interface Render3dIconOptions {
  textures?: ProceduralTextureSet;
  vehicleSpecs?: Partial<Record<VehicleKind, VehicleSpec>>;
  isSoftwareGl?: boolean;
}

function createLassiGlassModel(): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const profile = [
    new THREE.Vector2(0.01, -0.22),
    new THREE.Vector2(0.11, -0.22),
    new THREE.Vector2(0.145, 0.14),
    new THREE.Vector2(0.16, 0.2),
    new THREE.Vector2(0.138, 0.205),
    new THREE.Vector2(0.125, 0.14),
  ];
  const tumbler = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), brassMat);
  const lassi = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.125, 0.04, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.28 }),
  );
  lassi.position.y = 0.155;
  const saffron = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 }),
  );
  saffron.scale.set(1.3, 0.35, 1.0);
  saffron.position.y = 0.18;
  const strawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.1, 0),
    new THREE.Vector3(0.06, 0.3, 0.02),
    new THREE.Vector3(0.13, 0.35, 0.03),
  ]);
  const straw = new THREE.Mesh(
    new THREE.TubeGeometry(strawCurve, 8, 0.014, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 }),
  );
  g.add(tumbler, lassi, saffron, straw);
  return g;
}

function createDisguiseKitModel(): THREE.Group {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.25 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.35, metalness: 0.4 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.03, 20), darkMat);
  brim.scale.set(1.0, 1, 1.18);
  brim.position.y = 0.08;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.18, 16), darkMat);
  crown.position.y = 0.18;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.202, 0.04, 16), accentMat);
  band.position.y = 0.11;
  for (const sx of [-0.095, 0.095]) {
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), lensMat);
    lens.scale.set(1.15, 0.72, 0.35);
    lens.position.set(sx, -0.02, 0.18);
    g.add(lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.018, 0.02), accentMat);
  bridge.position.set(0, 0.0, 0.18);
  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10, 0, Math.PI, Math.PI * 0.42, Math.PI * 0.45), accentMat);
  mask.position.set(0, -0.09, 0.04);
  g.add(brim, crown, band, bridge, mask);
  return g;
}

function createFistModel(): THREE.Group {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd2976e, roughness: 0.52, metalness: 0.06 });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68, metalness: 0.05 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4, metalness: 0.2 });
  // Taped wrist cuff
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.22, 14), wrapMat);
  wrist.position.set(0, -0.24, 0);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.14, 0.055, 14), stripeMat);
  band.position.set(0, -0.17, 0);
  // Clenched palm wrapped in tape
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.2), wrapMat);
  palm.position.set(0, -0.01, -0.01);
  // 4 sculpted curled knuckle fingers
  for (let i = 0; i < 4; i++) {
    const fx = -0.118 + i * 0.078;
    const fy = i === 1 ? 0.115 : i === 2 ? 0.105 : i === 0 ? 0.092 : 0.072;
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.039, 0.075, 6, 10), skinMat);
    finger.rotation.x = Math.PI * 0.44;
    finger.position.set(fx, fy, 0.035);
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.041, 10, 8), skinMat);
    knuckle.position.set(fx, fy + 0.025, -0.015);
    g.add(finger, knuckle);
  }
  // Crossed thumb locking across knuckles
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.12, 6, 10), skinMat);
  thumb.rotation.set(0.25, 0.15, Math.PI * 0.42);
  thumb.position.set(0.06, 0.02, 0.105);
  g.add(wrist, band, palm, thumb);
  return g;
}

function createWantedStarModel(active: boolean): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const spikes = 5;
  const outerR = 0.56;
  const innerR = 0.24;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  geo.center();
  const mat = active
    ? new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.65,
        metalness: 0.72,
        roughness: 0.18,
      })
    : new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.78,
        roughness: 0.34,
      });
  const star = new THREE.Mesh(geo, mat);
  g.add(star);
  if (active) {
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        metalness: 0.85,
        roughness: 0.12,
      }),
    );
    core.scale.set(1, 1, 1.45);
    g.add(core);
  }
  return g;
}

function createLeonidaEmblemModel(): THREE.Group {
  const g = new THREE.Group();
  const coralMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.55,
    metalness: 0.78,
    roughness: 0.18,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.65,
    metalness: 0.82,
    roughness: 0.15,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    metalness: 0.9,
    roughness: 0.14,
  });
  const outer = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.068, 12, 36), coralMat);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.048, 10, 32), cyanMat);
  inner.rotation.y = 0.22;
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), goldMat);
  sun.scale.set(1, 1, 0.55);
  sun.position.set(0, 0.04, -0.04);
  const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.075, 0.09), goldMat);
  bar1.position.set(0, -0.1, 0.1);
  const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.068, 0.09), coralMat);
  bar2.position.set(0, -0.24, 0.12);
  g.add(outer, inner, sun, bar1, bar2);
  return g;
}

function createPortraitBustModel(who: ProtagonistId, shades: boolean, mask: boolean): THREE.Group {
  const g = new THREE.Group();
  const isLucia = who === 'lucia';
  const skinMat = new THREE.MeshStandardMaterial({
    color: isLucia ? 0xc88862 : 0xd49c75,
    roughness: 0.52,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: isLucia ? 0x1b1311 : 0x452f20,
    roughness: 0.46,
    metalness: 0.12,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: isLucia ? 0xe11d48 : 0x0f766e,
    roughness: 0.38,
    metalness: 0.22,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: isLucia ? 0x0f172a : 0xf8fafc,
    roughness: 0.55,
  });

  // Sculpted shoulders & jacket torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(isLucia ? 0.34 : 0.39, isLucia ? 0.3 : 0.34, 0.38, 16), jacketMat);
  torso.scale.set(1.18, 1, 0.68);
  torso.position.set(0, -0.34, 0);
  g.add(torso);
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(isLucia ? 0.175 : 0.205, 14, 12), jacketMat);
    shoulder.scale.set(1.05, 0.9, 0.85);
    shoulder.position.set(sx * (isLucia ? 0.32 : 0.37), -0.21, 0);
    g.add(shoulder);
  }
  const innerTee = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 12), collarMat);
  innerTee.scale.set(1, 1, 0.72);
  innerTee.position.set(0, -0.22, 0.08);
  g.add(innerTee);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(isLucia ? 0.088 : 0.108, isLucia ? 0.1 : 0.122, 0.22, 12), skinMat);
  neck.position.set(0, -0.06, 0.01);
  g.add(neck);

  // Cranium + tapered jawline
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 18), skinMat);
  head.scale.set(isLucia ? 0.88 : 0.92, 1.08, 0.95);
  head.position.set(0, 0.19, 0.02);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), skinMat);
  jaw.scale.set(isLucia ? 0.88 : 1.02, 0.72, 0.88);
  jaw.position.set(0, 0.055, 0.065);
  g.add(head, jaw);

  // Ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    ear.scale.set(0.45, 1.15, 0.75);
    ear.position.set(sx * (isLucia ? 0.21 : 0.222), 0.18, 0.01);
    g.add(ear);
  }

  // Nose bridge & tip
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 8), skinMat);
  nose.rotation.x = Math.PI * 0.14;
  nose.position.set(0, 0.165, 0.245);
  g.add(nose);

  // Eyes & brows
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: isLucia ? 0x1e1b18 : 0x0c4a6e, roughness: 0.15 });
  for (const sx of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.088, isLucia ? 0.018 : 0.024, 0.028), hairMat);
    brow.position.set(sx * 0.082, 0.248, 0.215);
    brow.rotation.z = sx * -0.09;
    g.add(brow);
    if (!shades) {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), eyeWhiteMat);
      sclera.scale.set(1.2, 0.72, 0.55);
      sclera.position.set(sx * 0.082, 0.21, 0.222);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), irisMat);
      pupil.position.set(sx * 0.082, 0.21, 0.236);
      g.add(sclera, pupil);
    }
  }

  // Hair sculpture
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.258, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  crown.scale.set(isLucia ? 0.92 : 0.96, 1.08, 1.0);
  crown.position.set(0, 0.215, 0.0);
  g.add(crown);
  if (isLucia) {
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 12), hairMat);
    backHair.scale.set(0.95, 1.15, 0.85);
    backHair.position.set(0, 0.19, -0.065);
    const pony = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.24, 8, 12), hairMat);
    pony.position.set(-0.18, 0.06, -0.14);
    pony.rotation.z = -0.35;
    pony.rotation.x = 0.25;
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.022, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 }),
    );
    tie.position.set(-0.14, 0.18, -0.12);
    tie.rotation.y = 0.8;
    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.022, 0.025),
      new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.32 }),
    );
    lip.position.set(0, 0.075, 0.218);
    g.add(backHair, pony, tie, lip);
  } else {
    const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), hairMat);
    quiff.scale.set(1.28, 0.52, 0.92);
    quiff.position.set(0.02, 0.43, 0.09);
    const beard = new THREE.Mesh(
      new THREE.SphereGeometry(0.158, 12, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.78 }),
    );
    beard.scale.set(1.03, 0.76, 0.92);
    beard.position.set(0, 0.06, 0.068);
    const mouth = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.018, 0.022),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.55 }),
    );
    mouth.position.set(0, 0.072, 0.218);
    g.add(quiff, beard, mouth);
  }

  // Optional 3D aviator shades
  if (shades) {
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.15 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      metalness: 0.95,
      roughness: 0.08,
    });
    for (const sx of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.074, 12, 10), lensMat);
      lens.scale.set(1.18, 0.82, 0.28);
      lens.position.set(sx * 0.092, 0.205, 0.242);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 6, 16), rimMat);
      rim.scale.set(1.18, 0.82, 1);
      rim.position.set(sx * 0.092, 0.205, 0.246);
      g.add(lens, rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.018), rimMat);
    bridge.position.set(0, 0.225, 0.248);
    g.add(bridge);
  }

  // Optional 3D tactical heist mask
  if (mask) {
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.55 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.65 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 12, -Math.PI * 0.1, Math.PI * 1.2, Math.PI * 0.4, Math.PI * 0.52), maskMat);
    shell.scale.set(1.06, 0.92, 1.08);
    shell.position.set(0, 0.125, 0.095);
    g.add(shell);
    for (const sx of [-1, 1]) {
      const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.065, 10), maskMat);
      filter.rotation.z = sx * Math.PI * 0.35;
      filter.rotation.x = 0.28;
      filter.position.set(sx * 0.14, 0.06, 0.215);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 6, 12), stripeMat);
      ring.position.set(sx * 0.165, 0.055, 0.228);
      ring.rotation.y = sx * 0.85;
      g.add(filter, ring);
    }
  }

  return g;
}

function createAttachmentModel(kind: 'suppressor' | 'extMag' | 'redDot' | 'goldFinish'): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.86, roughness: 0.26 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.42 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.75 });

  if (kind === 'suppressor') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.68, 16), steelMat);
    tube.rotation.z = Math.PI / 2;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 14), darkMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = -0.26;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.016, 8, 18), cyanMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = 0.24;
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 12), darkMat);
    muzzle.rotation.z = Math.PI / 2;
    muzzle.position.x = 0.34;
    g.add(tube, collar, ring, muzzle);
  } else if (kind === 'extMag') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.11), steelMat);
    top.position.set(-0.02, 0.14, 0);
    top.rotation.z = -0.08;
    const bot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.11), steelMat);
    bot.position.set(0.055, -0.14, 0);
    bot.rotation.z = -0.34;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.065, 0.135), darkMat);
    base.position.set(0.12, -0.31, 0);
    base.rotation.z = -0.34;
    const brass = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.12, 6, 8),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18 }),
    );
    brass.rotation.z = Math.PI / 2;
    brass.position.set(-0.04, 0.33, 0);
    g.add(top, bot, base, brass);
  } else if (kind === 'redDot') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.22), darkMat);
    base.position.y = -0.16;
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 10, 22, Math.PI * 1.18), steelMat);
    hood.rotation.z = -Math.PI * 0.09;
    hood.position.set(0.02, 0.0, 0);
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.02, 18),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.52,
      }),
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0.02, 0.04, 0);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    );
    dot.position.set(0.02, 0.05, 0.015);
    g.add(base, hood, lens, dot);
  } else {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.38,
      metalness: 0.96,
      roughness: 0.1,
    });
    const makeBar = () => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.14, 4), goldMat);
      m.rotation.y = Math.PI / 4;
      m.scale.set(1.85, 1, 0.95);
      return m;
    };
    const b1 = makeBar();
    b1.position.set(0, -0.09, -0.14);
    const b2 = makeBar();
    b2.position.set(0, -0.09, 0.14);
    const b3 = makeBar();
    b3.position.set(0, 0.05, 0);
    g.add(b1, b2, b3);
  }
  return g;
}

function createRideOrGearModel(kind: 'horse' | 'camel' | 'skateboard' | 'hoverboard' | 'grapple' | 'wingsuit'): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'horse' || kind === 'camel') {
    const coat = new THREE.MeshStandardMaterial({
      color: kind === 'horse' ? 0x7c2d12 : 0xd97706,
      roughness: 0.62,
    });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.7 });
    const saddle = new THREE.MeshStandardMaterial({ color: kind === 'horse' ? 0xe11d48 : 0x0ea5e9, roughness: 0.45 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.36, 8, 12), coat);
    body.rotation.z = Math.PI / 2;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.32, 10), coat);
    neck.position.set(0.24, 0.19, 0);
    neck.rotation.z = -0.38;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.11), coat);
    head.position.set(0.35, 0.32, 0);
    head.rotation.z = -0.22;
    g.add(body, neck, head);
    for (const lx of [-0.18, 0.18]) {
      for (const lz of [-0.08, 0.08]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.34, 8), dark);
        leg.position.set(lx, -0.22, lz);
        g.add(leg);
      }
    }
    if (kind === 'camel') {
      for (const hx of [-0.08, 0.09]) {
        const hump = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), coat);
        hump.scale.set(0.9, 1.15, 0.85);
        hump.position.set(hx, 0.17, 0);
        g.add(hump);
      }
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.34), saddle);
      blanket.position.set(0, 0.08, 0);
      g.add(blanket);
    } else {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.33), saddle);
      pad.position.set(-0.02, 0.13, 0);
      const mane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.05), dark);
      mane.position.set(0.17, 0.22, 0);
      mane.rotation.z = -0.38;
      g.add(pad, mane);
    }
  } else if (kind === 'skateboard') {
    const deck = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12, 0.56, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35, metalness: 0.2 }),
    );
    deck.rotation.z = Math.PI / 2;
    deck.scale.set(0.28, 1, 1);
    const grip = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.022, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 }),
    );
    grip.position.y = 0.03;
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    for (const wx of [-0.22, 0.22]) {
      for (const wz of [-0.1, 0.1]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.042, 12), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, -0.075, wz);
        g.add(w);
      }
    }
    g.add(deck, grip);
  } else if (kind === 'hoverboard') {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13, 0.54, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.82, roughness: 0.18 }),
    );
    body.rotation.z = Math.PI / 2;
    body.scale.set(0.35, 1, 1.05);
    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9 }),
    );
    trim.rotation.x = Math.PI / 2;
    trim.position.set(-0.22, -0.055, 0);
    const trim2 = trim.clone();
    trim2.position.x = 0.22;
    g.add(body, trim, trim2);
  } else if (kind === 'grapple') {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.18 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.65 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 10), goldMat);
    g.add(shaft);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const prong = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.3, 8), goldMat);
      prong.position.set(Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14);
      prong.rotation.z = -Math.cos(a) * 1.15;
      prong.rotation.x = Math.sin(a) * 1.15;
      g.add(prong);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 16), cyanMat);
    ring.position.y = -0.3;
    g.add(ring);
  } else {
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.3 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.45 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.7 });
    for (const sx of [-1, 1]) {
      const s = new THREE.Shape();
      s.moveTo(0, 0.28);
      s.lineTo(sx * 0.52, 0.04);
      s.lineTo(sx * 0.18, -0.3);
      s.lineTo(0, -0.34);
      s.closePath();
      const wg = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015 });
      wg.center();
      const wm = new THREE.Mesh(wg, darkMat);
      wm.position.set(sx * 0.26, 0, 0);
      g.add(wm);
    }
    const core = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 6, 10), orangeMat);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.055, 0.075), cyanMat);
    bar.position.y = 0.06;
    g.add(core, bar);
  }
  return g;
}

function disposeObjectTree(root: THREE.Object3D, disposeTexturedMats = true): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) geos.add(m.geometry);
    if (Array.isArray(m.material)) m.material.forEach((mat) => mats.add(mat));
    else if (m.material) mats.add(m.material);
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => {
    const std = m as THREE.MeshStandardMaterial;
    if (!disposeTexturedMats && (std.map || std.normalMap || std.roughnessMap)) return;
    m.dispose();
  });
}

/**
 * Renders crisp studio-lit 3D PNG thumbnails using the SINGLE existing WebGLRenderer
 * into a temporary 96x96 WebGLRenderTarget (zero extra WebGL contexts created!).
 * Safe on legacy GPUs & Android WebGL; returns `{}` gracefully if anything fails.
 */
export function renderUltra3dItemIcons(
  renderer: THREE.WebGLRenderer,
  environment: THREE.Texture | null,
  options?: Render3dIconOptions,
): Record<string, string> {
  const out: Record<string, string> = {};
  const size = 96;
  let rt: THREE.WebGLRenderTarget | null = null;
  const prevTarget = renderer.getRenderTarget();
  const prevClearColor = new THREE.Color();
  renderer.getClearColor(prevClearColor);
  const prevClearAlpha = renderer.getClearAlpha();
  const prevShadow = renderer.shadowMap.enabled;

  try {
    rt = new THREE.WebGLRenderTarget(size, size, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
    });

    const miniScene = new THREE.Scene();
    if (environment) miniScene.environment = environment;

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.1);
    const key = new THREE.DirectionalLight(0xfff7ed, 1.65);
    key.position.set(2.4, 3.2, 2.8);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rim.position.set(-2.6, 1.4, -2.0);
    const fill = new THREE.DirectionalLight(0xf43f5e, 0.52);
    fill.position.set(-1.5, -1.2, 2.0);
    miniScene.add(hemi, key, rim, fill);

    const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 40);
    cam.position.set(0, 0.32, 3.15);
    cam.lookAt(0, 0, 0);

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return out;
    const imgData = ctx.createImageData(size, size);
    const pixels = new Uint8Array(size * size * 4);
    const linearToSrgb = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
      const c = i / 255;
      const s = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
      linearToSrgb[i] = Math.min(255, Math.max(0, Math.round(s * 255)));
    }
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    const dim = new THREE.Vector3();

    renderer.shadowMap.enabled = false;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 0);

    const renderEntry = (
      id: string,
      model: THREE.Group,
      yaw = 0.62,
      pitch = 0.24,
      fitSize = 1.48,
      disposeTexturedMats = true,
    ) => {
      model.visible = true;
      const toRemove: THREE.Object3D[] = [];
      model.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && mesh.material instanceof THREE.MeshBasicMaterial) {
          const mat = mesh.material;
          if (mat.transparent && mesh.position.y < -0.28) toRemove.push(mesh);
        }
      });
      toRemove.forEach((r) => {
        r.parent?.remove(r);
        disposeObjectTree(r, disposeTexturedMats);
      });

      const pivot = new THREE.Group();
      pivot.add(model);
      box.setFromObject(model);
      if (box.isEmpty()) {
        disposeObjectTree(model, disposeTexturedMats);
        return;
      }
      box.getCenter(center);
      box.getSize(dim);
      const maxDim = Math.max(dim.x, dim.y, dim.z, 0.001);
      const scale = fitSize / maxDim;
      model.position.sub(center).multiplyScalar(scale);
      model.scale.multiplyScalar(scale);
      pivot.rotation.set(pitch, yaw, 0);

      miniScene.add(pivot);
      renderer.clear(true, true, false);
      renderer.render(miniScene, cam);
      renderer.readRenderTargetPixels(rt!, 0, 0, size, size, pixels);

      const dst = imgData.data;
      const rowBytes = size * 4;
      for (let y = 0; y < size; y++) {
        const srcRow = (size - 1 - y) * rowBytes;
        const dstRow = y * rowBytes;
        for (let x = 0; x < rowBytes; x += 4) {
          dst[dstRow + x] = linearToSrgb[pixels[srcRow + x]];
          dst[dstRow + x + 1] = linearToSrgb[pixels[srcRow + x + 1]];
          dst[dstRow + x + 2] = linearToSrgb[pixels[srcRow + x + 2]];
          dst[dstRow + x + 3] = pixels[srcRow + x + 3];
        }
      }
      ctx.putImageData(imgData, 0, 0);
      out[id] = canvas.toDataURL('image/png');

      miniScene.remove(pivot);
      disposeObjectTree(model, disposeTexturedMats);
    };

    const safeRender = (fn: () => void) => {
      try {
        fn();
      } catch {
        // skip single thumbnail failure
      }
    };

    // Core Inventory Items
    safeRender(() => renderEntry('chai', createHandItemMesh('chai'), 0.55, 0.28));
    safeRender(() => renderEntry('lassi', createLassiGlassModel(), 0.5, 0.26));
    safeRender(() => renderEntry('disguise', createDisguiseKitModel(), 0.48, 0.22));

    // Core Loot / Gear Pickups
    const lootIds: LootPickupKind[] = ['medkit', 'vest', 'cash', 'ammo', 'repair_nitro'];
    for (const lid of lootIds) {
      safeRender(() => renderEntry(lid, createLootPickupMesh(lid), lid === 'vest' ? 0.32 : 0.62, 0.22));
    }

    // All 18 Weapons (including taped 3D fists & stinger launcher)
    safeRender(() => renderEntry('fists', createFistModel(), -0.35, 0.22, 1.56));
    const weaponIds: WeaponId[] = [
      'pistol', 'katta', 'smg', 'shotgun', 'rifle', 'sniper',
      'katana', 'bat', 'rpg', 'stinger', 'minigun', 'flamethrower', 'chainsaw',
      'grenade', 'sticky_c4', 'molotov', 'taser',
    ];
    for (const wid of weaponIds) {
      safeRender(() => renderEntry(wid, createWeaponMesh(wid), Math.PI * 0.42, 0.22, 1.54));
    }

    // 3D Beveled Wanted Stars & Title Emblem
    safeRender(() => renderEntry('star_active', createWantedStarModel(true), 0.14, 0.08, 1.62));
    safeRender(() => renderEntry('star_inactive', createWantedStarModel(false), 0.14, 0.08, 1.58));
    safeRender(() => renderEntry('emblem_leonida', createLeonidaEmblemModel(), 0.32, 0.16, 1.64));

    // 3D Sculpted Protagonist Bust Portraits (Jason & Lucia, facing slightly inward toward HUD)
    for (const who of ['jason', 'lucia'] as const) {
      safeRender(() => renderEntry(`portrait_${who}`, createPortraitBustModel(who, false, false), -0.22, 0.06, 1.72));
      safeRender(() => renderEntry(`portrait_${who}_shades`, createPortraitBustModel(who, true, false), -0.22, 0.06, 1.72));
      safeRender(() => renderEntry(`portrait_${who}_mask`, createPortraitBustModel(who, false, true), -0.22, 0.06, 1.72));
      safeRender(() => renderEntry(`portrait_${who}_shades_mask`, createPortraitBustModel(who, true, true), -0.22, 0.06, 1.72));
    }

    // 3D Tactical Weapon Attachment Icons
    safeRender(() => renderEntry('mod_suppressor', createAttachmentModel('suppressor'), 0.65, 0.24, 1.56));
    safeRender(() => renderEntry('mod_extMag', createAttachmentModel('extMag'), 0.52, 0.22, 1.56));
    safeRender(() => renderEntry('mod_redDot', createAttachmentModel('redDot'), 0.45, 0.2, 1.54));
    safeRender(() => renderEntry('mod_goldFinish', createAttachmentModel('goldFinish'), 0.58, 0.34, 1.56));

    // 3D Fun Rides & Gadget Icons
    safeRender(() => renderEntry('ride_horse', createRideOrGearModel('horse'), -0.48, 0.18, 1.56));
    safeRender(() => renderEntry('ride_camel', createRideOrGearModel('camel'), -0.48, 0.18, 1.56));
    safeRender(() => renderEntry('ride_skateboard', createRideOrGearModel('skateboard'), 0.62, 0.38, 1.56));
    safeRender(() => renderEntry('ride_hoverboard', createRideOrGearModel('hoverboard'), 0.62, 0.38, 1.56));
    safeRender(() => renderEntry('gear_grapple', createRideOrGearModel('grapple'), 0.45, 0.25, 1.56));
    safeRender(() => renderEntry('gear_wingsuit', createRideOrGearModel('wingsuit'), 0.32, 0.26, 1.62));

    // 3D Hero Vehicle Thumbnails (skip only on software rasterizers to keep boot snappy)
    if (options?.textures && options?.vehicleSpecs && !options.isSoftwareGl) {
      const heroVehicles: VehicleKind[] = [
        'convertible', 'pegassi', 'cheetah', 'thar_4x4',
        'superbike', 'bullet_350', 'bike', 'bmx', 'rickshaw',
        'truck', 'pizza_boy', 'rhino', 'fighter_jet',
        'submarine', 'helicopter',
      ];
      for (const vk of heroVehicles) {
        const spec = options.vehicleSpecs[vk];
        if (!spec) continue;
        safeRender(() => {
          const rig = createVehicleMesh(spec, options.textures!, false);
          renderEntry(`veh_${vk}`, rig.group, 0.72, 0.28, 1.62, false);
        });
      }
    }
  } catch {
    // Gracefully fall back to styled 3D badge in Item3dThumb
  } finally {
    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);
    renderer.shadowMap.enabled = prevShadow;
    rt?.dispose();
  }

  return out;
}
