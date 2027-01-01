import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { BeardStyleId, LootPickupKind, ProtagonistId, TattooId, VehicleSpec, WeaponId } from './types';
import { buildModernIndianPlazaShell } from './indianModernBuildings';
import {
  applyCharacterSkinSSS,
  getHeroCharacterPBRSet,
  getUltraCharacterPBRSet,
} from './ultraSkinAndFabricPBR';
import { getBeveledBoxGeometry } from './sculpted3DHelpers';
import {
  buildSculptedHandGroup,
  getContouredArmorPlateGeometry,
  getCurvedHemWrapGeometry,
  getCurvedLapelGeometry,
  getLoftedAnatomyGeometry,
  getSculptedEarGeometry,
  getSculptedHairLockGeometry,
  getSculptedHeadGeometry,
  getSculptedLipsGeometry,
  getSculptedNoseGeometry,
  getSculptedPhoneGeometry,
  getSculptedTorsoGeometry,
} from './characterSculptedGeo';
import {
  applyClothWindShader,
  ClothSpringRigState,
  ClothWindUniforms,
  createClothSpringState,
  createHeroClothUniforms,
} from './clothWindSystem';

export interface CharacterRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  hipGroup: THREE.Group;
  torsoMesh?: THREE.Mesh;
  pelvisMesh?: THREE.Mesh;
  chestDetail?: THREE.Mesh;
  muscleScaleNodes?: THREE.Object3D[];
  muscleMorph?: {
    isJason: boolean;
    baseShoulderX: number;
    baseThighX: number;
    midriffMesh?: THREE.Mesh;
    leftSleeve?: THREE.Mesh;
    rightSleeve?: THREE.Mesh;
    leftDeltoid: THREE.Mesh;
    rightDeltoid: THREE.Mesh;
    leftUpperArm: THREE.Mesh;
    rightUpperArm: THREE.Mesh;
    leftForearm: THREE.Mesh;
    rightForearm: THREE.Mesh;
    leftThighMesh: THREE.Mesh;
    rightThighMesh: THREE.Mesh;
    leftCalfMesh: THREE.Mesh;
    rightCalfMesh: THREE.Mesh;
    pecsGroup: THREE.Group;
    trapsGroup: THREE.Group;
    latsGroup: THREE.Group;
    absGroup: THREE.Group;
    leftBicepPeak: THREE.Mesh;
    rightBicepPeak: THREE.Mesh;
    leftTricepPeak: THREE.Mesh;
    rightTricepPeak: THREE.Mesh;
    leftQuadSweep: THREE.Mesh;
    rightQuadSweep: THREE.Mesh;
    definitionShadeMat: THREE.MeshStandardMaterial;
    pecMeshes?: THREE.Mesh[];
    trapMeshes?: THREE.Mesh[];
    latMeshes?: THREE.Mesh[];
    abMeshes?: THREE.Mesh[];
    shoeSoleMat?: THREE.MeshStandardMaterial;
    jacketLapelsGroup?: THREE.Group;
    warriorStrapMeshes?: THREE.Object3D[];
    luciaChestEmblem?: THREE.Group;
  };
  beardGroups?: Partial<Record<BeardStyleId, THREE.Group>>;
  tattooGroups?: Partial<Record<TattooId, THREE.Group>>;
  leftThigh: THREE.Group;
  leftShin: THREE.Group;
  rightThigh: THREE.Group;
  rightShin: THREE.Group;
  leftShoulder: THREE.Group;
  leftForearm: THREE.Group;
  rightShoulder: THREE.Group;
  rightForearm: THREE.Group;
  handGripPivot?: THREE.Group;
  leftHandGripPivot?: THREE.Group;
  headGroup: THREE.Group;
  ponytail?: THREE.Group;
  leftDumbbell?: THREE.Group;
  rightDumbbell?: THREE.Group;
  weapons?: Partial<Record<WeaponId, THREE.Group>>;
  leftDualWeapons?: Partial<Record<WeaponId, THREE.Group>>;
  muzzleFlash?: THREE.Mesh;
  leftMuzzleFlash?: THREE.Mesh;
  topMat?: THREE.MeshStandardMaterial;
  hemMat?: THREE.MeshStandardMaterial;
  innerShirtMat?: THREE.MeshStandardMaterial;
  pantsMat?: THREE.MeshStandardMaterial;
  shoeUpperMat?: THREE.MeshStandardMaterial;
  skinMat?: THREE.MeshStandardMaterial;
  hairMat?: THREE.MeshStandardMaterial;
  baseSkinColor?: number;
  baseTopColor?: number;
  basePantsColor?: number;
  baseShoeColor?: number;
  leftBrow?: THREE.Mesh;
  rightBrow?: THREE.Mesh;
  leftEyelid?: THREE.Mesh;
  rightEyelid?: THREE.Mesh;
  lipsMesh?: THREE.Mesh;
  ponytailTip?: THREE.Group;
  clothHemPivot?: THREE.Group;
  leftLapelPivot?: THREE.Group;
  rightLapelPivot?: THREE.Group;
  scarfTailPivot?: THREE.Group;
  clothUniforms?: ClothWindUniforms;
  clothSpring?: ClothSpringRigState;
  helmetGroup?: THREE.Group;
  holsteredPistolMesh?: THREE.Group;
  backWeaponGroup?: THREE.Group;
  sunglassesGroup?: THREE.Group;
  maskGroup?: THREE.Group;
  vestMesh?: THREE.Group;
  holsterMesh?: THREE.Group;
  duffelBag?: THREE.Group;
  parachuteGroup?: THREE.Group;
  phoneMesh?: THREE.Group;
  umbrellaGroup?: THREE.Group;
  winterCoatGroup?: THREE.Group;
  drinkCupMesh?: THREE.Group;
  fuelNozzleMesh?: THREE.Group;
  magazineMesh?: THREE.Group;
  customGlbHolder?: THREE.Group;
  shadow: THREE.Mesh;
}

export interface VehicleRig {
  group: THREE.Group;
  bodyTilt: THREE.Group;
  frontLeftWheel: THREE.Group;
  frontRightWheel: THREE.Group;
  rearLeftWheel: THREE.Group;
  rearRightWheel: THREE.Group;
  mainRotor?: THREE.Group;
  tailRotor?: THREE.Group;
  exhaustFlames?: THREE.Group;
  exhaustOuterMat?: THREE.MeshBasicMaterial;
  paintMat: THREE.MeshStandardMaterial;
  rimMat?: THREE.MeshStandardMaterial;
  glassMat?: THREE.MeshStandardMaterial;
  spoilerMesh?: THREE.Group;
  truckArtGroup?: THREE.Group;
  taillightMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  neonStrip?: THREE.Mesh;
  neonMat?: THREE.MeshBasicMaterial;
  beaconLeftMat?: THREE.MeshStandardMaterial;
  beaconRightMat?: THREE.MeshStandardMaterial;
  headlightBeamGroup?: THREE.Group;
  headlightBeamMat?: THREE.MeshBasicMaterial;
  driverDoorPivot?: THREE.Group;
  hoodPivot?: THREE.Group;
  trunkPivot?: THREE.Group;
  indicatorLeftMat?: THREE.MeshStandardMaterial;
  indicatorRightMat?: THREE.MeshStandardMaterial;
  reverseLightMat?: THREE.MeshStandardMaterial;
  steeringWheel?: THREE.Object3D;
  shadow: THREE.Mesh;
}

export function createContactShadow(
  texture: THREE.Texture,
  width: number,
  length: number,
  opacity = 0.48,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(width, 0.02, length);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  mesh.renderOrder = 1;
  return mesh;
}

function createLatheLimb(
  radii: Array<[number, number]>,
  material: THREE.Material,
  radialSegments = 18,
): THREE.Mesh {
  const pts = radii.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

let cachedSneakerSoleGeo: THREE.BufferGeometry | null = null;
let cachedSneakerUpperGeo: THREE.BufferGeometry | null = null;

function createSculptedSneaker(
  upperMat: THREE.Material,
  soleMat: THREE.Material,
): THREE.Group {
  const shoe = new THREE.Group();

  if (!cachedSneakerSoleGeo || !cachedSneakerUpperGeo) {
    const soleShape = new THREE.Shape();
    soleShape.moveTo(-0.065, -0.09);
    soleShape.quadraticCurveTo(0, -0.11, 0.065, -0.09);
    soleShape.lineTo(0.072, 0.09);
    soleShape.quadraticCurveTo(0.068, 0.165, 0, 0.175);
    soleShape.quadraticCurveTo(-0.068, 0.165, -0.072, 0.09);
    soleShape.closePath();

    cachedSneakerSoleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 3,
    });
    cachedSneakerSoleGeo.rotateX(Math.PI / 2);
    cachedSneakerSoleGeo.userData.__sharedCachedGeo = true;

    cachedSneakerUpperGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.014,
      bevelSegments: 4,
    });
    cachedSneakerUpperGeo.rotateX(Math.PI / 2);
    cachedSneakerUpperGeo.userData.__sharedCachedGeo = true;
  }

  const sole = new THREE.Mesh(cachedSneakerSoleGeo, soleMat);
  sole.position.y = 0.045;
  sole.castShadow = true;
  shoe.add(sole);

  const upper = new THREE.Mesh(cachedSneakerUpperGeo, upperMat);
  upper.position.y = 0.11;
  upper.scale.set(0.92, 1, 0.88);
  upper.castShadow = true;
  shoe.add(upper);

  return shoe;
}

function createGymDumbbell(): THREE.Group {
  const g = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.45 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 10), chromeMat);
  bar.rotation.z = Math.PI / 2;
  g.add(bar);
  for (const sx of [-0.1, 0.1]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 14), ironMat);
    plate.rotation.z = Math.PI / 2;
    plate.position.x = sx;
    plate.castShadow = true;
    g.add(plate);
  }
  g.visible = false;
  return g;
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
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

function createBeveledBoxGeo(w: number, h: number, d: number, radius = 0.04, bevel = 0.02): THREE.ExtrudeGeometry {
  const innerD = Math.max(0.01, d - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(makeRoundedRectShape(w - bevel * 2, h - bevel * 2, radius), {
    depth: innerD,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.translate(0, 0, -innerD * 0.5);
  return geo;
}

/**
 * Generates an ultra-3D retail display cluster (bottles, cans, glass jars, fruit bowls,
 * snack pouches, and beveled cartons) to replace solid cube placeholders on store counters & shelves.
 */
export function createUltra3dMerchandiseCluster(seed = 0): THREE.Group {
  const g = new THREE.Group();
  const palette = [0xef4444, 0x22c55e, 0xf59e0b, 0x0ea5e9, 0xa855f7, 0xf97316, 0xec4899, 0xeab308];
  const pick = (i: number) => palette[(seed * 3 + i) % palette.length];
  const variant = Math.abs(seed) % 3;

  if (variant === 0) {
    // 3 glossy contoured beverage bottles + 2 soda cans
    const bottleProfile = [
      new THREE.Vector2(0.005, 0),
      new THREE.Vector2(0.048, 0),
      new THREE.Vector2(0.05, 0.16),
      new THREE.Vector2(0.042, 0.22),
      new THREE.Vector2(0.02, 0.28),
      new THREE.Vector2(0.02, 0.33),
    ];
    const bottleGeo = new THREE.LatheGeometry(bottleProfile, 12);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    for (let i = 0; i < 3; i++) {
      const bMat = new THREE.MeshStandardMaterial({
        color: pick(i),
        roughness: 0.16,
        metalness: 0.18,
      });
      const b = new THREE.Mesh(bottleGeo, bMat);
      b.position.set(-0.14 + i * 0.13, 0, i === 1 ? -0.05 : 0.04);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 10), capMat);
      cap.position.y = 0.34;
      b.add(cap);
      g.add(b);
    }
    for (let c = 0; c < 2; c++) {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.13, 12),
        new THREE.MeshStandardMaterial({ color: pick(c + 4), metalness: 0.72, roughness: 0.24 }),
      );
      can.position.set(-0.06 + c * 0.14, 0.065, 0.14);
      g.add(can);
    }
  } else if (variant === 1) {
    // Woven shallow basket stacked with round fresh fruit spheres + glass spice jar
    const bowlProfile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.16, 0),
      new THREE.Vector2(0.24, 0.12),
      new THREE.Vector2(0.22, 0.13),
      new THREE.Vector2(0.15, 0.03),
    ];
    const bowl = new THREE.Mesh(
      new THREE.LatheGeometry(bowlProfile, 14),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.86 }),
    );
    bowl.position.set(-0.08, 0, 0);
    g.add(bowl);
    const fruitMat = new THREE.MeshStandardMaterial({ color: pick(2), roughness: 0.36 });
    const fPos: Array<[number, number, number]> = [
      [-0.14, 0.09, 0.04], [-0.02, 0.09, 0.05], [-0.08, 0.09, -0.06],
      [-0.12, 0.16, -0.01], [-0.04, 0.16, 0.0],
    ];
    for (const [fx, fy, fz] of fPos) {
      const fr = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), fruitMat);
      fr.position.set(fx, fy, fz);
      g.add(fr);
    }
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: pick(5), roughness: 0.18, metalness: 0.1 }),
    );
    jar.position.set(0.22, 0.12, -0.02);
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.038, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.22 }),
    );
    lid.position.y = 0.135;
    jar.add(lid);
    g.add(jar);
  } else {
    // 2 beveled snack/cereal cartons + 2 plump foil chip pouches
    for (let i = 0; i < 2; i++) {
      const carton = new THREE.Mesh(
        createBeveledBoxGeo(0.16, 0.29 + i * 0.05, 0.09, 0.02, 0.01),
        new THREE.MeshStandardMaterial({ color: pick(i + 1), roughness: 0.35 }),
      );
      carton.position.set(-0.14 + i * 0.2, 0.15 + i * 0.025, -0.04);
      carton.rotation.y = (i === 0 ? 1 : -1) * 0.18;
      g.add(carton);
    }
    for (let p = 0; p < 2; p++) {
      const pouch = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 10),
        new THREE.MeshStandardMaterial({ color: pick(p + 3), roughness: 0.28, metalness: 0.42 }),
      );
      pouch.scale.set(0.95, 1.35, 0.42);
      pouch.position.set(-0.08 + p * 0.19, 0.12, 0.1);
      pouch.rotation.set(-0.22, (p === 0 ? -0.15 : 0.22), 0);
      g.add(pouch);
    }
  }
  return g;
}

export function createHandItemMesh(kind: 'chai' | 'kirana' | 'medical' | 'garments'): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'chai') {
    // Sculpted terracotta kulhad with rim lip, saucer & frothy masala chai
    const clayMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
    const profile = [
      new THREE.Vector2(0.004, -0.07),
      new THREE.Vector2(0.044, -0.07),
      new THREE.Vector2(0.056, -0.01),
      new THREE.Vector2(0.068, 0.055),
      new THREE.Vector2(0.074, 0.068),
      new THREE.Vector2(0.062, 0.072),
      new THREE.Vector2(0.056, 0.05),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 18), clayMat);
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.057, 0.055, 0.014, 16),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.2, metalness: 0.08 }),
    );
    liquid.position.y = 0.052;
    const foam = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.008, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 }),
    );
    foam.rotation.x = Math.PI / 2;
    foam.position.y = 0.059;
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.06, 0.016, 16),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 }),
    );
    saucer.position.y = -0.076;
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
    const steamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.01, 0.07, 0),
      new THREE.Vector3(0.012, 0.11, 0.008),
      new THREE.Vector3(-0.008, 0.155, -0.005),
    ]);
    const steam = new THREE.Mesh(new THREE.TubeGeometry(steamCurve, 8, 0.0045, 5, false), steamMat);
    g.add(saucer, cup, liquid, foam, steam);
  } else if (kind === 'medical') {
    const shell = new THREE.Mesh(
      createBeveledBoxGeo(0.25, 0.17, 0.14, 0.028, 0.016),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.08 }),
    );
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 8, 14, Math.PI), chromeMat);
    handle.position.y = 0.082;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 });
    for (const sz of [-0.073, 0.073]) {
      const c1 = new THREE.Mesh(createBeveledBoxGeo(0.11, 0.036, 0.016, 0.008, 0.004), redMat);
      const c2 = new THREE.Mesh(createBeveledBoxGeo(0.036, 0.11, 0.016, 0.008, 0.004), redMat);
      c1.position.z = sz;
      c2.position.z = sz;
      g.add(c1, c2);
    }
    for (const lx of [-0.068, 0.068]) {
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.03, 0.025), chromeMat);
      latch.position.set(lx, 0.075, 0.068);
      g.add(latch);
    }
    g.add(shell, handle);
  } else {
    const bagColor = kind === 'kirana' ? 0x16a34a : 0xe11d48;
    const bag = new THREE.Mesh(
      createBeveledBoxGeo(0.24, 0.28, 0.13, 0.024, 0.014),
      new THREE.MeshStandardMaterial({ color: bagColor, roughness: 0.62 }),
    );
    const cordMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 });
    for (const hz of [-0.042, 0.042]) {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 6, 14, Math.PI), cordMat);
      handle.position.set(0, 0.135, hz);
      g.add(handle);
    }
    // Peeking 3D contents inside the open bag
    const peek = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.07, 4, 8),
      new THREE.MeshStandardMaterial({ color: kind === 'kirana' ? 0xf59e0b : 0x38bdf8, roughness: 0.5 }),
    );
    peek.position.set(0.04, 0.15, 0);
    peek.rotation.z = -0.35;
    g.add(bag, peek);
  }
  g.visible = false;
  return g;
}

export function createWeaponMesh(kind: WeaponId): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'fists') {
    g.visible = false;
    return g;
  }

  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb47b44, roughness: 0.65 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.25,
  });
  gunmetalMat.userData.isWeaponMetal = true;
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.9,
    roughness: 0.2,
  });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.58, metalness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.22 });
  const suppressorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.28 });
  const redDotHousingMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.3 });
  const redDotLensMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  const addAttachments = (supZ: number, supY: number, opticZ: number, opticY: number) => {
    const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), suppressorMat);
    sup.rotation.x = Math.PI / 2;
    sup.position.set(0, supY, supZ);
    sup.userData.isSuppressor = true;
    sup.visible = false;
    g.add(sup);

    const opticGroup = new THREE.Group();
    opticGroup.userData.isRedDot = true;
    opticGroup.visible = false;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.055), redDotHousingMat);
    base.position.set(0, opticY, opticZ);
    const reticle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.008), redDotLensMat);
    reticle.position.set(0, opticY + 0.014, opticZ);
    opticGroup.add(base, reticle);
    g.add(opticGroup);
  };

  if (kind === 'bat') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.24, 10), gripMat);
    handle.position.set(0, -0.02, 0.06);
    handle.rotation.x = Math.PI * 0.45;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.024, 0.58, 12), woodMat);
    barrel.position.set(0, 0.03, 0.43);
    barrel.rotation.x = Math.PI * 0.45;
    barrel.castShadow = true;
    g.add(handle, barrel);
  } else if (kind === 'katana') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.24, 10), gripMat);
    hilt.rotation.x = Math.PI / 2;
    hilt.position.set(0, 0.0, 0.04);
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.014, 12), goldMat);
    tsuba.rotation.x = Math.PI / 2;
    tsuba.position.set(0, 0.0, 0.16);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.038, 0.78), steelMat);
    blade.position.set(0, 0.006, 0.55);
    blade.castShadow = true;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.78), goldMat);
    edge.position.set(0, 0.024, 0.55);
    g.add(hilt, tsuba, blade, edge);
  } else if (kind === 'pistol') {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.125, 0.052), gripMat);
    grip.position.set(0, -0.048, 0.01);
    grip.rotation.x = 0.22;
    const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.005, 6, 10), gunmetalMat);
    triggerGuard.rotation.y = Math.PI / 2;
    triggerGuard.position.set(0, -0.008, 0.055);
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.052, 0.24), gunmetalMat);
    slide.position.set(0, 0.024, 0.095);
    slide.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.026, 0.23);
    g.add(grip, triggerGuard, slide, barrel);
    addAttachments(0.32, 0.026, 0.09, 0.056);
  } else if (kind === 'smg') {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.12, 0.048), gripMat);
    grip.position.set(0, -0.045, 0.0);
    grip.rotation.x = 0.18;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.078, 0.28), gunmetalMat);
    body.position.set(0, 0.024, 0.09);
    body.castShadow = true;
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10), steelMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(0, 0.03, 0.28);
    const extMag = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.18, 0.042), gripMat);
    extMag.position.set(0, -0.09, 0.14);
    extMag.rotation.x = 0.12;
    const foregrip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.09, 8), gripMat);
    foregrip.position.set(0, -0.042, 0.23);
    const wireStock = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.05, 0.15), steelMat);
    wireStock.position.set(0, 0.02, -0.1);
    g.add(grip, body, shroud, extMag, foregrip, wireStock);
    addAttachments(0.42, 0.03, 0.11, 0.072);
  } else if (kind === 'shotgun') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.09, 0.25), woodMat);
    stock.position.set(0, -0.015, -0.09);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.048), gripMat);
    grip.position.set(0, -0.045, 0.01);
    grip.rotation.x = 0.24;
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.078, 0.24), gunmetalMat);
    receiver.position.set(0, 0.022, 0.11);
    receiver.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.54, 10), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.045, 0.48);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8), gunmetalMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.01, 0.43);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 10), woodMat);
    pump.rotation.x = Math.PI / 2;
    pump.position.set(0, 0.005, 0.41);
    g.add(stock, grip, receiver, barrel, tube, pump);
    addAttachments(0.79, 0.045, 0.12, 0.068);
  } else if (kind === 'rifle') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.1, 0.24), woodMat);
    stock.position.set(0, 0.0, -0.1);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.12, 0.046), gripMat);
    grip.position.set(0, -0.048, 0.0);
    grip.rotation.x = 0.22;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.084, 0.34), gunmetalMat);
    body.position.set(0, 0.025, 0.14);
    body.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 10), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.038, 0.46);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.18, 0.072), gripMat);
    mag.position.set(0, -0.088, 0.19);
    mag.rotation.x = 0.26;
    const forend = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.19), woodMat);
    forend.position.set(0, 0.016, 0.34);
    g.add(stock, grip, body, barrel, mag, forend);
    addAttachments(0.71, 0.038, 0.15, 0.074);
  } else if (kind === 'sniper') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.28), gripMat);
    stock.position.set(0, -0.01, -0.12);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.12, 0.048), gripMat);
    grip.position.set(0, -0.048, 0.0);
    grip.rotation.x = 0.22;
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.08, 0.36), gunmetalMat);
    receiver.position.set(0, 0.025, 0.14);
    receiver.castShadow = true;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.62, 10), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.038, 0.6);
    const brake = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.07), gunmetalMat);
    brake.position.set(0, 0.038, 0.92);
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.28, 12), gunmetalMat);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0, 0.092, 0.16);
    const scopeLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.01, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    scopeLens.rotation.x = Math.PI / 2;
    scopeLens.position.set(0, 0.092, 0.305);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.11, 0.08), gripMat);
    mag.position.set(0, -0.05, 0.18);
    g.add(stock, grip, receiver, barrel, brake, scopeTube, scopeLens, mag);
    addAttachments(0.99, 0.038, 0.16, 0.125);
  } else if (kind === 'rpg') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.052, 1.04, 14), oliveMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.04, 0.16);
    tube.castShadow = true;
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.16, 12), steelMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0, 0.04, -0.4);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.13, 0.048), gripMat);
    grip.position.set(0, -0.045, 0.02);
    const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.044), gripMat);
    foregrip.position.set(0, -0.04, 0.25);
    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.24, 12), oliveMat);
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(0, 0.04, 0.78);
    g.add(tube, exhaust, grip, foregrip, warhead);
  } else if (kind === 'chainsaw') {
    const engineBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.19, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42, metalness: 0.25 }),
    );
    engineBody.position.set(0, 0.03, 0.05);
    engineBody.castShadow = true;
    const topHandle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 6, 12), gripMat);
    topHandle.rotation.y = Math.PI / 2;
    topHandle.position.set(0, 0.13, 0.04);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.62), steelMat);
    bar.position.set(0, 0.015, 0.46);
    bar.castShadow = true;
    const chainStrip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.64), gunmetalMat);
    chainStrip.position.set(0, 0.015, 0.46);
    const muffler = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.09), gunmetalMat);
    muffler.position.set(0.08, 0.02, 0.06);
    g.add(engineBody, topHandle, bar, chainStrip, muffler);
  } else if (kind === 'minigun') {
    const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12), gunmetalMat);
    motorHousing.rotation.x = Math.PI / 2;
    motorHousing.position.set(0, 0.02, 0.08);
    motorHousing.castShadow = true;
    const topGrip = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 12), gripMat);
    topGrip.position.set(0, 0.14, 0.02);
    const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.24, 12), oliveMat);
    ammoDrum.rotation.z = Math.PI / 2;
    ammoDrum.position.set(0.06, -0.1, 0.12);

    const barrelCluster = new THREE.Group();
    barrelCluster.position.set(0, 0.02, 0.56);
    barrelCluster.userData.isMinigunBarrels = true;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.64, 8), steelMat);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(ang) * 0.055, Math.sin(ang) * 0.055, 0);
      barrelCluster.add(b);
    }
    const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 14), gunmetalMat);
    clampRing.position.set(0, 0, 0.22);
    barrelCluster.add(clampRing);
    g.add(motorHousing, topGrip, ammoDrum, barrelCluster);
  } else if (kind === 'grenade') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), oliveMat);
    body.scale.set(0.88, 1.15, 0.88);
    body.position.set(0, 0.01, 0.03);
    const fuze = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.035, 8), steelMat);
    fuze.position.set(0, 0.075, 0.03);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 10), goldMat);
    ring.position.set(0.02, 0.08, 0.03);
    g.add(body, fuze, ring);
  } else if (kind === 'katta') {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.055), woodMat);
    grip.position.set(0, -0.04, 0.0);
    grip.rotation.x = 0.45;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.16), gunmetalMat);
    body.position.set(0, 0.02, 0.09);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.24, 10), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.035, 0.24);
    g.add(grip, body, barrel);
  } else if (kind === 'taser') {
    const taserMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.3 });
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.115, 0.048), gripMat);
    grip.position.set(0, -0.045, 0.0);
    grip.rotation.x = 0.24;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.058, 0.22), taserMat);
    body.position.set(0, 0.022, 0.085);
    const prongL = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.045, 6), steelMat);
    prongL.rotation.x = Math.PI / 2;
    prongL.position.set(-0.014, 0.022, 0.21);
    const prongR = prongL.clone();
    prongR.position.x = 0.014;
    g.add(grip, body, prongL, prongR);
  } else if (kind === 'flamethrower') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.45 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.48), gunmetalMat);
    body.position.set(0, 0.02, 0.18);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 12), redMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0.06, -0.07, 0.22);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.26, 10), steelMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(0, 0.03, 0.54);
    const pilot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    pilot.position.set(0, 0.03, 0.68);
    g.add(body, tank, nozzle, pilot);
  } else if (kind === 'stinger') {
    const camGreen = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.55 });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.062, 1.15, 14), camGreen);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.05, 0.18);
    const seeker = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.14), gunmetalMat);
    seeker.position.set(0, 0.05, 0.78);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    lens.position.set(0, 0.05, 0.85);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.05), gripMat);
    grip.position.set(0, -0.04, 0.04);
    g.add(tube, seeker, lens, grip);
  } else if (kind === 'sticky_c4') {
    const brick = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.085), oliveMat);
    brick.position.set(0, 0.01, 0.04);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    led.position.set(0.03, 0.038, 0.04);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.05), gunmetalMat);
    pad.position.set(-0.02, 0.036, 0.04);
    g.add(brick, led, pad);
  } else if (kind === 'molotov') {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0x15803d, transparent: true, opacity: 0.78, roughness: 0.15 }));
    glass.position.set(0, 0.02, 0.03);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.028, 0.06, 8), new THREE.MeshStandardMaterial({ color: 0x15803d, transparent: true, opacity: 0.78 }));
    neck.position.set(0, 0.12, 0.03);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    flame.position.set(0, 0.17, 0.03);
    g.add(glass, neck, flame);
  }

  g.visible = false;
  return g;
}

export function createLootPickupMesh(kind: LootPickupKind): THREE.Group {
  const g = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.2 });

  if (kind === 'cash') {
    // Fanned 3D stacked banknote bundles + cream currency strap + metallic gold coins
    const billMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.38,
      roughness: 0.42,
    });
    const billDarkMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.5 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 });
    for (let s = 0; s < 3; s++) {
      const bundle = new THREE.Group();
      const body = new THREE.Mesh(createBeveledBoxGeo(0.46, 0.085, 0.22, 0.02, 0.01), s === 1 ? billDarkMat : billMat);
      const strap = new THREE.Mesh(createBeveledBoxGeo(0.12, 0.094, 0.232, 0.014, 0.006), bandMat);
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.098, 12), brassMat);
      seal.position.x = -0.14;
      bundle.add(body, strap, seal);
      bundle.position.set((s - 1) * 0.05, -0.07 + s * 0.085, (s - 1) * 0.03);
      bundle.rotation.set(0.06 * (s - 1), (s - 1) * 0.32, (s - 1) * 0.04);
      g.add(bundle);
    }
    for (let c = 0; c < 4; c++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.022, 14), brassMat);
      coin.position.set(0.24 - (c % 2) * 0.09, -0.16 + c * 0.024, 0.14);
      g.add(coin);
    }
  } else if (kind === 'medkit') {
    // Beveled hardcase trauma kit with twin chrome latches, carry handle & raised 3D cross
    const shell = new THREE.Mesh(
      createBeveledBoxGeo(0.5, 0.36, 0.24, 0.055, 0.028),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x38bdf8, emissiveIntensity: 0.2, roughness: 0.24, metalness: 0.1 }),
    );
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.51, 0.024, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35 }),
    );
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 10, 18, Math.PI), chromeMat);
    handle.position.y = 0.175;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.28, roughness: 0.24 });
    for (const sz of [-0.125, 0.125]) {
      const c1 = new THREE.Mesh(createBeveledBoxGeo(0.24, 0.075, 0.028, 0.016, 0.008), redMat);
      const c2 = new THREE.Mesh(createBeveledBoxGeo(0.075, 0.24, 0.028, 0.016, 0.008), redMat);
      c1.position.z = sz;
      c2.position.z = sz;
      g.add(c1, c2);
    }
    for (const lx of [-0.15, 0.15]) {
      const clasp = new THREE.Mesh(createBeveledBoxGeo(0.055, 0.075, 0.045, 0.01, 0.005), chromeMat);
      clasp.position.set(lx, 0.16, 0.115);
      g.add(clasp);
    }
    g.add(shell, seam, handle);
  } else if (kind === 'vest') {
    // Sculpted 3D tactical Kevlar plate carrier (SAPI plates, curved shoulder straps, MOLLE pouches)
    const kevlarMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.32,
      roughness: 0.42,
      metalness: 0.18,
    });
    const pouchMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.25 });
    const plateShape = new THREE.Shape();
    plateShape.moveTo(-0.2, -0.24);
    plateShape.lineTo(0.2, -0.24);
    plateShape.lineTo(0.23, 0.1);
    plateShape.lineTo(0.13, 0.26);
    plateShape.lineTo(-0.13, 0.26);
    plateShape.lineTo(-0.23, 0.1);
    plateShape.closePath();
    const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    plateGeo.translate(0, 0, -0.0275);
    const frontPlate = new THREE.Mesh(plateGeo, kevlarMat);
    frontPlate.position.z = 0.095;
    const backPlate = new THREE.Mesh(plateGeo, kevlarMat);
    backPlate.position.z = -0.095;
    // Curved shoulder straps connecting front & back
    for (const sx of [-0.125, 0.125]) {
      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.22, 0.09),
        new THREE.Vector3(sx, 0.35, 0),
        new THREE.Vector3(sx, 0.22, -0.09),
      ]);
      const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 10, 0.044, 8, false), pouchMat);
      g.add(strap);
    }
    // Side cummerbund wraps
    for (const sx of [-0.21, 0.21]) {
      const band = new THREE.Mesh(createBeveledBoxGeo(0.05, 0.18, 0.2, 0.012, 0.008), pouchMat);
      band.position.set(sx, -0.1, 0);
      g.add(band);
    }
    // 3 front MOLLE mag pouches + Velcro chest patch
    for (let m = -1; m <= 1; m++) {
      const pouch = new THREE.Mesh(createBeveledBoxGeo(0.105, 0.16, 0.055, 0.015, 0.008), pouchMat);
      pouch.position.set(m * 0.125, -0.11, 0.155);
      g.add(pouch);
    }
    const patch = new THREE.Mesh(
      createBeveledBoxGeo(0.18, 0.07, 0.02, 0.008, 0.004),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.3 }),
    );
    patch.position.set(0, 0.12, 0.145);
    g.add(frontPlate, backPlate, patch);
  } else if (kind === 'repair_nitro') {
    // Contoured LatheGeometry glossy NOS pressurized cylinder + brass valve + sculpted open-jaw wrench
    const nosProfile = [
      new THREE.Vector2(0.005, -0.3),
      new THREE.Vector2(0.145, -0.3),
      new THREE.Vector2(0.155, -0.24),
      new THREE.Vector2(0.155, 0.14),
      new THREE.Vector2(0.135, 0.22),
      new THREE.Vector2(0.085, 0.27),
      new THREE.Vector2(0.045, 0.3),
      new THREE.Vector2(0.045, 0.34),
    ];
    const bottle = new THREE.Mesh(
      new THREE.LatheGeometry(nosProfile, 20),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.42,
        metalness: 0.72,
        roughness: 0.18,
      }),
    );
    bottle.position.x = -0.06;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.1, 20), brassMat);
    stripe.position.set(-0.06, -0.02, 0);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 8, 14), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 }));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(-0.06, 0.38, 0);
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 12), chromeMat);
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(0.01, 0.31, 0.05);
    // Double-ended sculpted chrome wrench
    const wrench = new THREE.Group();
    const shaft = new THREE.Mesh(createBeveledBoxGeo(0.46, 0.07, 0.036, 0.018, 0.008), chromeMat);
    const jawL = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.024, 8, 14, Math.PI * 1.45), chromeMat);
    jawL.position.x = -0.23;
    jawL.rotation.z = 0.65;
    const jawR = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.022, 8, 14, Math.PI * 1.45), chromeMat);
    jawR.position.x = 0.23;
    jawR.rotation.z = Math.PI + 0.65;
    wrench.add(shaft, jawL, jawR);
    wrench.rotation.set(0.1, -0.2, 0.68);
    wrench.position.set(0.16, -0.02, 0.16);
    g.add(bottle, stripe, wheel, gauge, wrench);
  } else if (kind === 'ammo') {
    // Beveled military ammo can + hinged lid lip + top handle + brass bullet cartridges
    const oliveMat = new THREE.MeshStandardMaterial({
      color: 0x3f6212,
      emissive: 0x65a30d,
      emissiveIntensity: 0.22,
      roughness: 0.48,
      metalness: 0.35,
    });
    const crate = new THREE.Mesh(createBeveledBoxGeo(0.48, 0.3, 0.28, 0.032, 0.018), oliveMat);
    const lid = new THREE.Mesh(createBeveledBoxGeo(0.52, 0.075, 0.31, 0.022, 0.012), oliveMat);
    lid.position.y = 0.165;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.055, 0.292), brassMat);
    stripe.position.y = 0.02;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 14, Math.PI), chromeMat);
    handle.position.y = 0.2;
    const latch = new THREE.Mesh(createBeveledBoxGeo(0.06, 0.1, 0.04, 0.008, 0.004), chromeMat);
    latch.position.set(0.24, 0.1, 0);
    // 3 brass rifle cartridges standing beside crate
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.9, roughness: 0.18 });
    for (let b = 0; b < 3; b++) {
      const bx = -0.1 + b * 0.1;
      const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.16, 10), brassMat);
      casing.position.set(bx, -0.06, 0.19);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.07, 10), copperMat);
      tip.position.y = 0.115;
      casing.add(tip);
      g.add(casing);
    }
    g.add(crate, lid, stripe, handle, latch);
  } else {
    const weapon = createWeaponMesh(kind);
    weapon.visible = true;
    weapon.scale.setScalar(1.35);
    weapon.rotation.y = Math.PI / 2;
    g.add(weapon);
  }

  const ringCol = kind === 'repair_nitro' ? 0x22d3ee : kind === 'medkit' ? 0xef4444 : kind === 'vest' ? 0x38bdf8 : kind === 'cash' ? 0x4ade80 : 0xfbbf24;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.036, 10, 28),
    new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.82 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.34;
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.08, 6, 24),
    new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.22 }),
  );
  innerRing.rotation.x = Math.PI / 2;
  innerRing.scale.set(1, 1, 0.25);
  innerRing.position.y = -0.35;
  g.add(ring, innerRing);
  return g;
}

// 1. Ultra-Detailed Anatomically Sculpted Protagonist (Jason & Lucia — 4K Procedural PBR + GTA V Sculpt)
export function createProtagonistCharacter(
  who: ProtagonistId,
  textures: ProceduralTextureSet,
  gpuOptions?: { maxTextureSize?: number; isSoftwareGl?: boolean },
): CharacterRig {
  const isJason = who === 'jason';

  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const charPbr = getHeroCharacterPBRSet(
    gpuOptions?.maxTextureSize ?? 4096,
    Boolean(gpuOptions?.isSoftwareGl),
  );

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0xd29c76 : 0xc68863,
    map: charPbr.skinDetailMap,
    roughness: 0.6,
    metalness: 0.0,
    normalMap: charPbr.skinNormalMap,
    normalScale: new THREE.Vector2(0.58, 0.58),
    roughnessMap: charPbr.skinRoughnessMap,
    sheen: 0.4,
    sheenRoughness: 0.64,
    sheenColor: new THREE.Color(0xffbfa3),
    clearcoat: 0.09,
    clearcoatRoughness: 0.5,
    envMapIntensity: 1.22,
  });
  applyCharacterSkinSSS(skinMat, 0.54);

  const clothUniforms = createHeroClothUniforms();
  const clothSpring = createClothSpringState();

  const topMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0x15181e : 0x2c332d,
    map: charPbr.fabricDetailMap,
    roughness: isJason ? 0.46 : 0.72,
    metalness: isJason ? 0.12 : 0.04,
    normalMap: charPbr.fabricNormalMap,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughnessMap: charPbr.fabricRoughnessMap,
    sheen: isJason ? 0.26 : 0.38,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xdbeafe),
  });
  applyClothWindShader(topMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'torso' });

  const hemMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0x15181e : 0x2c332d,
    map: charPbr.fabricDetailMap,
    roughness: isJason ? 0.46 : 0.72,
    metalness: isJason ? 0.12 : 0.04,
    normalMap: charPbr.fabricNormalMap,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughnessMap: charPbr.fabricRoughnessMap,
    sheen: isJason ? 0.28 : 0.42,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color(0xdbeafe),
    side: THREE.DoubleSide,
  });
  applyClothWindShader(hemMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'hem' });

  const innerShirtMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0xf1f5f9 : 0x18181b,
    map: charPbr.fabricDetailMap,
    roughness: 0.8,
    metalness: 0.02,
    normalMap: charPbr.fabricNormalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: charPbr.fabricRoughnessMap,
    sheen: 0.34,
    sheenRoughness: 0.78,
  });
  applyClothWindShader(innerShirtMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'torso', flexAmp: 0.75 });

  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0x283d5a : 0x434b35,
    map: charPbr.fabricDetailMap,
    roughness: 0.78,
    metalness: 0.03,
    normalMap: charPbr.fabricNormalMap,
    normalScale: new THREE.Vector2(0.68, 0.68),
    roughnessMap: charPbr.fabricRoughnessMap,
    sheen: 0.28,
    sheenRoughness: 0.76,
    sheenColor: new THREE.Color(0x94a3b8),
  });
  applyClothWindShader(pantsMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'pants' });
  const shoeUpperMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0x161618 : 0x1b1d1e,
    roughness: 0.36,
    metalness: 0.1,
    clearcoat: 0.32,
    clearcoatRoughness: 0.3,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.65,
    metalness: 0.05,
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: isJason ? 0x2b1d14 : 0x2a1a12,
    map: charPbr.hairDetailMap,
    roughness: 0.46,
    metalness: 0.08,
    normalMap: charPbr.hairNormalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    clearcoat: 0.26,
    clearcoatRoughness: 0.42,
    sheen: 0.36,
    sheenColor: new THREE.Color(0x7c5c42),
  });
  const metalAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.2,
    metalness: 0.9,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.1,
    envMapIntensity: 1.45,
  });

  const baseSkinColor = skinMat.color.getHex();
  const baseTopColor = topMat.color.getHex();
  const basePantsColor = pantsMat.color.getHex();
  const baseShoeColor = shoeUpperMat.color.getHex();

  const hipGroup = new THREE.Group();
  hipGroup.position.y = 0.92;
  bodyPivot.add(hipGroup);

  const pelvisMesh = new THREE.Mesh(
    getLoftedAnatomyGeometry(
      `hero_pelvis_${isJason ? 'm' : 'f'}`,
      [
        { y: -0.14, rx: 0.015, rz: 0.015 },
        { y: -0.09, rx: 0.142, rz: 0.135, pecBulge: 0.006, spineGroove: -0.012 },
        { y: 0.0, rx: isJason ? 0.166 : 0.176, rz: isJason ? 0.156 : 0.166, spineGroove: -0.014, foldWave: 0.004 },
        { y: 0.1, rx: isJason ? 0.15 : 0.136, rz: isJason ? 0.142 : 0.128, foldWave: 0.003 },
        { y: 0.13, rx: 0.015, rz: 0.015 },
      ],
      22,
    ),
    pantsMat,
  );
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  pelvisMesh.scale.set(1.16, 1, 0.78);
  hipGroup.add(pelvisMesh);

  const buildLeg = (side: -1 | 1) => {
    const thighPivot = new THREE.Group();
    thighPivot.position.set(side * (isJason ? 0.115 : 0.105), -0.02, 0);

    const thighMesh = new THREE.Mesh(
      getLoftedAnatomyGeometry(
        `hero_thigh_${isJason ? 'm' : 'f'}`,
        [
          { y: -0.43, rx: 0.068, rz: 0.068, foldWave: 0.003 },
          { y: -0.32, rx: 0.079, rz: 0.082, pecBulge: 0.008, foldWave: 0.003 },
          { y: -0.2, rx: 0.09, rz: 0.094, pecBulge: 0.014, foldWave: 0.003 },
          { y: -0.06, rx: isJason ? 0.104 : 0.099, rz: isJason ? 0.106 : 0.102, pecBulge: 0.01 },
          { y: 0.04, rx: 0.078, rz: 0.082 },
        ],
        18,
      ),
      pantsMat,
    );
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    thighMesh.scale.set(0.95, 1, 1.05);
    thighPivot.add(thighMesh);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), pantsMat);
    kneeJoint.position.y = -0.43;
    kneeJoint.scale.set(0.96, 1.02, 1.04);
    kneeJoint.castShadow = true;
    thighPivot.add(kneeJoint);

    const shinPivot = new THREE.Group();
    shinPivot.position.y = -0.43;
    thighPivot.add(shinPivot);

    const calfMesh = new THREE.Mesh(
      getLoftedAnatomyGeometry(
        `hero_calf_${isJason ? 'm' : 'f'}`,
        [
          { y: -0.39, rx: 0.048, rz: 0.052, foldWave: 0.002 },
          { y: -0.27, rx: 0.058, rz: 0.062, zOffset: -0.006, foldWave: 0.003 },
          { y: -0.16, rx: 0.073, rz: 0.078, zOffset: -0.012 },
          { y: -0.06, rx: 0.071, rz: 0.074, zOffset: -0.005 },
          { y: 0.0, rx: 0.066, rz: 0.068 },
        ],
        18,
      ),
      pantsMat,
    );
    calfMesh.castShadow = true;
    calfMesh.receiveShadow = true;
    shinPivot.add(calfMesh);

    const shoe = createSculptedSneaker(shoeUpperMat, shoeSoleMat);
    shoe.position.set(0, -0.45, 0.02);
    shinPivot.add(shoe);

    const quadSweep = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), pantsMat);
    quadSweep.position.set(side * 0.028, -0.2, 0.048);
    quadSweep.scale.set(0.82, 1.85, 0.72);
    quadSweep.visible = false;
    thighPivot.add(quadSweep);

    return { thighPivot, shinPivot, thighMesh, calfMesh, quadSweep };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  hipGroup.add(leftLeg.thighPivot, rightLeg.thighPivot);

  // Vertex-Sculpted Anatomical Torso (pectoral shelf, sternum valley, back spine groove & natural cloth drape)
  const torsoMesh = new THREE.Mesh(
    getSculptedTorsoGeometry(isJason ? 'hero_male' : 'hero_female'),
    topMat,
  );
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoMesh.position.y = 0.09;
  torsoMesh.scale.set(1.22, 1, 0.78);
  hipGroup.add(torsoMesh);

  let midriffMesh: THREE.Mesh | undefined;
  if (!isJason) {
    // Toned sculpted bare midriff between high-waisted denim and cropped top
    midriffMesh = new THREE.Mesh(
      getLoftedAnatomyGeometry(
        'hero_lucia_midriff',
        [
          { y: 0.0, rx: 0.128, rz: 0.122, spineGroove: 0.008 },
          { y: 0.11, rx: 0.112, rz: 0.106, pecBulge: 0.008, spineGroove: 0.01 },
          { y: 0.23, rx: 0.116, rz: 0.11, pecBulge: 0.01, spineGroove: 0.01 },
        ],
        22,
      ),
      skinMat,
    );
    midriffMesh.castShadow = true;
    midriffMesh.receiveShadow = true;
    midriffMesh.position.y = 0.09;
    midriffMesh.scale.set(1.16, 1, 0.76);
    hipGroup.add(midriffMesh);
  }

  const chestDetail = createLatheLimb(
    isJason
      ? [
          [0.075, 0.0],
          [0.125, 0.18],
          [0.068, 0.3],
        ]
      : [
          [0.068, 0.0],
          [0.102, 0.11],
          [0.052, 0.21],
        ],
    innerShirtMat,
    18,
  );
  chestDetail.position.set(0, isJason ? 0.37 : 0.41, 0.045);
  chestDetail.scale.set(0.92, 1, 0.72);
  hipGroup.add(chestDetail);

  // Sculpted muscle-definition groups scaled dynamically by applyBodyMorph()
  const definitionShadeMat = new THREE.MeshStandardMaterial({
    color: isJason ? 0x0f172a : 0x5c341d,
    roughness: 0.78,
    metalness: 0.02,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const pecsGroup = new THREE.Group();
  const pecMeshes: THREE.Mesh[] = [];
  const pecGeo = new THREE.SphereGeometry(isJason ? 0.108 : 0.072, 12, 10);
  for (const side of [-1, 1] as const) {
    const pec = new THREE.Mesh(pecGeo, topMat);
    pec.position.set(side * (isJason ? 0.095 : 0.074), isJason ? 0.5 : 0.47, isJason ? 0.118 : 0.092);
    pec.scale.set(1.08, 0.76, 0.66);
    pecsGroup.add(pec);
    pecMeshes.push(pec);
  }
  pecsGroup.visible = false;
  hipGroup.add(pecsGroup);

  const trapsGroup = new THREE.Group();
  const trapMeshes: THREE.Mesh[] = [];
  const trapGeo = new THREE.SphereGeometry(isJason ? 0.088 : 0.056, 10, 8);
  for (const side of [-1, 1] as const) {
    const trap = new THREE.Mesh(trapGeo, topMat);
    trap.position.set(side * (isJason ? 0.115 : 0.082), 0.65, -0.02);
    trap.scale.set(1.25, 0.64, 0.88);
    trap.rotation.z = side * -0.46;
    trapsGroup.add(trap);
    trapMeshes.push(trap);
  }
  trapsGroup.visible = false;
  hipGroup.add(trapsGroup);

  const latsGroup = new THREE.Group();
  const latMeshes: THREE.Mesh[] = [];
  const latGeo = new THREE.SphereGeometry(isJason ? 0.1 : 0.068, 10, 8);
  for (const side of [-1, 1] as const) {
    const lat = new THREE.Mesh(latGeo, topMat);
    lat.position.set(side * (isJason ? 0.185 : 0.138), 0.47, -0.055);
    lat.scale.set(0.68, 1.55, 0.82);
    lat.rotation.z = side * -0.24;
    latsGroup.add(lat);
    latMeshes.push(lat);
  }
  latsGroup.visible = false;
  hipGroup.add(latsGroup);

  const absGroup = new THREE.Group();
  const abMeshes: THREE.Mesh[] = [];
  const abGeo = new THREE.SphereGeometry(isJason ? 0.039 : 0.024, 10, 8);
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1] as const) {
      const ab = new THREE.Mesh(abGeo, isJason ? definitionShadeMat : skinMat);
      ab.position.set(
        side * (isJason ? 0.044 : 0.031),
        (isJason ? 0.365 : 0.25) - row * (isJason ? 0.062 : 0.046),
        isJason ? 0.146 - row * 0.005 : 0.095 - row * 0.002,
      );
      ab.scale.set(1.12, 0.68, 0.48);
      absGroup.add(ab);
      abMeshes.push(ab);
    }
  }
  const linea = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, isJason ? 0.21 : 0.14, 0.009),
    definitionShadeMat,
  );
  linea.position.set(0, isJason ? 0.305 : 0.21, isJason ? 0.15 : 0.098);
  absGroup.add(linea);
  absGroup.visible = false;
  hipGroup.add(absGroup);

  // Waist belt with brushed silver buckle + tactical details (biker lapels, thigh straps, knee pads, emblem)
  const leatherStrapMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.46,
    metalness: 0.14,
  });
  const silverBuckleMat = new THREE.MeshStandardMaterial({
    color: 0xd4d8df,
    roughness: 0.24,
    metalness: 0.88,
  });
  const beltBand = new THREE.Mesh(
    new THREE.CylinderGeometry(isJason ? 0.16 : 0.145, isJason ? 0.164 : 0.15, 0.042, 20),
    leatherStrapMat,
  );
  beltBand.position.y = 0.092;
  beltBand.scale.set(1.17, 1, 0.8);
  const beltBuckle = new THREE.Mesh(createBeveledBoxGeo(0.064, 0.048, 0.024, 0.01, 0.006), silverBuckleMat);
  beltBuckle.position.set(0, 0.092, isJason ? 0.128 : 0.116);
  hipGroup.add(beltBand, beltBuckle);

  let jacketLapelsGroup: THREE.Group | undefined;
  let leftLapelPivot: THREE.Group | undefined;
  let rightLapelPivot: THREE.Group | undefined;
  let luciaChestEmblem: THREE.Group | undefined;
  if (isJason) {
    jacketLapelsGroup = new THREE.Group();
    const collarWrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.098, 0.024, 10, 20, Math.PI * 1.45),
      topMat,
    );
    collarWrap.rotation.set(Math.PI * 0.48, 0, Math.PI * 0.78);
    collarWrap.position.set(0, 0.66, 0.005);
    jacketLapelsGroup.add(collarWrap);

    for (const side of [-1, 1] as const) {
      const lapelPivot = new THREE.Group();
      lapelPivot.position.set(side * 0.054, 0.56, 0.145);
      const lapel = new THREE.Mesh(getCurvedLapelGeometry(side, 0.24, 0.068), hemMat);
      lapel.position.set(0, -0.065, 0);
      lapel.rotation.set(-0.08, side * -0.26, side * 0.12);
      const collar = new THREE.Mesh(getCurvedLapelGeometry(side, 0.085, 0.07), hemMat);
      collar.position.set(side * 0.021, 0.06, -0.03);
      collar.rotation.set(0.24, side * -0.45, side * -0.35);
      lapelPivot.add(lapel, collar);
      jacketLapelsGroup.add(lapelPivot);
      if (side < 0) leftLapelPivot = lapelPivot;
      else rightLapelPivot = lapelPivot;

      const zip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.28, 8), silverBuckleMat);
      zip.position.set(side * 0.068, 0.42, 0.148);
      zip.rotation.z = side * 0.1;
      jacketLapelsGroup.add(zip);
    }
    hipGroup.add(jacketLapelsGroup);
  } else {
    luciaChestEmblem = new THREE.Group();
    const badge = new THREE.Mesh(getBeveledBoxGeometry(0.084, 0.024, 0.02, 0.008, 0.004), metalAccentMat);
    badge.position.set(0.0, 0.495, 0.132);
    const strap = new THREE.Mesh(getContouredArmorPlateGeometry('lucia_chest_strap', 0.185, 0.02, 0.012, 2.2), leatherStrapMat);
    strap.position.set(0.0, 0.47, 0.129);
    luciaChestEmblem.add(badge, strap);
    hipGroup.add(luciaChestEmblem);
  }

  const warriorStrapMeshes: THREE.Object3D[] = [];
  for (const leg of [leftLeg, rightLeg]) {
    if (isJason) {
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.1, 0.036, 16), leatherStrapMat);
      strap.position.y = -0.17;
      strap.scale.set(0.98, 1, 1.08);
      strap.visible = false;
      const clip = new THREE.Mesh(getBeveledBoxGeometry(0.03, 0.034, 0.02, 0.006, 0.003), silverBuckleMat);
      clip.position.set(0, -0.17, 0.108);
      clip.visible = false;
      leg.thighPivot.add(strap, clip);
      warriorStrapMeshes.push(strap, clip);
    } else {
      const pad = new THREE.Mesh(getContouredArmorPlateGeometry('lucia_kneepad', 0.082, 0.078, 0.024, 3.2), leatherStrapMat);
      pad.position.set(0, -0.43, 0.068);
      const pouch = new THREE.Mesh(getBeveledBoxGeometry(0.048, 0.086, 0.076, 0.014, 0.007), leatherStrapMat);
      pouch.position.set(leg === leftLeg ? -0.092 : 0.092, -0.18, 0.01);
      leg.thighPivot.add(pad, pouch);
    }
  }

  const chain = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.011, 8, 20, Math.PI * 1.15),
    metalAccentMat,
  );
  chain.position.set(0, 0.61, 0.04);
  chain.rotation.x = Math.PI * 0.42;
  chain.rotation.z = Math.PI * 0.92;
  hipGroup.add(chain);

  // Contoured Curved Cloth Hem / Flowing Blouse Wrap (pleated torso wrap for wind & sprint physics)
  const clothHemPivot = new THREE.Group();
  clothHemPivot.position.set(0, isJason ? 0.12 : 0.305, -0.005);
  if (isJason) {
    const jacketHem = new THREE.Mesh(
      getCurvedHemWrapGeometry('hero_jason_hem_v3', 0.188, 0.136, 0.145, 0.48),
      hemMat,
    );
    jacketHem.castShadow = true;
    clothHemPivot.add(jacketHem);
  } else {
    const blouseRearHem = new THREE.Mesh(
      getCurvedHemWrapGeometry('hero_lucia_hem_v3', 0.152, 0.114, 0.135, 1.55),
      hemMat,
    );
    blouseRearHem.castShadow = true;
    blouseRearHem.rotation.y = Math.PI; // open front midriff clean, flowing rear/side tail!
    const cropKnot = new THREE.Mesh(
      getSculptedHairLockGeometry('lucia_back_tie_v2', 0.115, 0.036, -0.026),
      hemMat,
    );
    cropKnot.position.set(0, -0.01, -0.094);
    cropKnot.rotation.x = 0.22;
    clothHemPivot.add(blouseRearHem, cropKnot);
  }
  hipGroup.add(clothHemPivot);

  const buildArm = (side: -1 | 1) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * (isJason ? 0.25 : 0.205), 0.59, 0);

    const deltoid = new THREE.Mesh(
      new THREE.SphereGeometry(isJason ? 0.072 : 0.054, 16, 14),
      isJason ? topMat : skinMat,
    );
    deltoid.scale.set(1.04, 1.08, 0.96);
    deltoid.castShadow = true;
    shoulderPivot.add(deltoid);

    const upperArm = new THREE.Mesh(
      getLoftedAnatomyGeometry(
        `hero_upperarm_${isJason ? 'm' : 'f'}`,
        [
          { y: -0.26, rx: isJason ? 0.05 : 0.04, rz: isJason ? 0.052 : 0.041 },
          { y: -0.14, rx: isJason ? 0.062 : 0.048, rz: isJason ? 0.066 : 0.05, pecBulge: 0.008 },
          { y: -0.05, rx: isJason ? 0.067 : 0.051, rz: isJason ? 0.068 : 0.052, pecBulge: 0.006 },
          { y: 0.0, rx: isJason ? 0.068 : 0.052, rz: isJason ? 0.068 : 0.052 },
        ],
        16,
      ),
      skinMat,
    );
    upperArm.castShadow = true;
    upperArm.receiveShadow = true;
    shoulderPivot.add(upperArm);

    let sleeve: THREE.Mesh | undefined;
    if (isJason) {
      sleeve = createLatheLimb(
        [
          [0.067, -0.13],
          [0.072, -0.04],
          [0.073, 0.01],
        ],
        topMat,
        16,
      );
      shoulderPivot.add(sleeve);
    }

    const bicepPeak = new THREE.Mesh(
      new THREE.SphereGeometry(isJason ? 0.056 : 0.04, 12, 10),
      skinMat,
    );
    bicepPeak.position.set(0, -0.165, 0.032);
    bicepPeak.scale.set(0.92, 1.38, 0.85);
    bicepPeak.visible = false;
    shoulderPivot.add(bicepPeak);

    const tricepPeak = new THREE.Mesh(
      new THREE.SphereGeometry(isJason ? 0.052 : 0.037, 12, 10),
      skinMat,
    );
    tricepPeak.position.set(side * 0.012, -0.155, -0.03);
    tricepPeak.scale.set(0.88, 1.42, 0.78);
    tricepPeak.visible = false;
    shoulderPivot.add(tricepPeak);

    const elbowJoint = new THREE.Mesh(
      new THREE.SphereGeometry(isJason ? 0.048 : 0.039, 14, 12),
      skinMat,
    );
    elbowJoint.position.y = -0.26;
    shoulderPivot.add(elbowJoint);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.y = -0.26;
    shoulderPivot.add(forearmPivot);

    const forearm = new THREE.Mesh(
      getLoftedAnatomyGeometry(
        `hero_forearm_${isJason ? 'm' : 'f'}`,
        [
          { y: -0.24, rx: 0.029, rz: 0.036 },
          { y: -0.16, rx: 0.037, rz: 0.044 },
          { y: -0.07, rx: isJason ? 0.048 : 0.04, rz: isJason ? 0.052 : 0.043, pecBulge: 0.005 },
          { y: 0.0, rx: isJason ? 0.047 : 0.039, rz: isJason ? 0.049 : 0.041 },
        ],
        16,
      ),
      skinMat,
    );
    forearm.castShadow = true;
    forearm.receiveShadow = true;
    forearmPivot.add(forearm);

    // Sculpted Articulated 5-Finger Hand (curved palm, 4 multi-phalanx fingers + opposable thumb)
    const hand = buildSculptedHandGroup(side, skinMat, true);
    hand.position.y = -0.262;
    forearmPivot.add(hand);

    const dumbbell = createGymDumbbell();
    dumbbell.position.set(0, -0.28, 0.02);
    forearmPivot.add(dumbbell);

    return { shoulderPivot, forearmPivot, dumbbell, deltoid, upperArm, forearm, sleeve, bicepPeak, tricepPeak };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  hipGroup.add(leftArm.shoulderPivot, rightArm.shoulderPivot);
  const muscleScaleNodes: THREE.Object3D[] = [
    leftLeg.thighMesh,
    rightLeg.thighMesh,
    leftArm.deltoid,
    leftArm.upperArm,
    leftArm.forearm,
    rightArm.deltoid,
    rightArm.upperArm,
    rightArm.forearm,
  ];

  const muscleMorph: NonNullable<CharacterRig['muscleMorph']> = {
    isJason,
    baseShoulderX: isJason ? 0.25 : 0.205,
    baseThighX: isJason ? 0.115 : 0.105,
    midriffMesh,
    leftSleeve: leftArm.sleeve,
    rightSleeve: rightArm.sleeve,
    leftDeltoid: leftArm.deltoid,
    rightDeltoid: rightArm.deltoid,
    leftUpperArm: leftArm.upperArm,
    rightUpperArm: rightArm.upperArm,
    leftForearm: leftArm.forearm,
    rightForearm: rightArm.forearm,
    leftThighMesh: leftLeg.thighMesh,
    rightThighMesh: rightLeg.thighMesh,
    leftCalfMesh: leftLeg.calfMesh,
    rightCalfMesh: rightLeg.calfMesh,
    pecsGroup,
    trapsGroup,
    latsGroup,
    absGroup,
    leftBicepPeak: leftArm.bicepPeak,
    rightBicepPeak: rightArm.bicepPeak,
    leftTricepPeak: leftArm.tricepPeak,
    rightTricepPeak: rightArm.tricepPeak,
    leftQuadSweep: leftLeg.quadSweep,
    rightQuadSweep: rightLeg.quadSweep,
    definitionShadeMat,
    pecMeshes,
    trapMeshes,
    latMeshes,
    abMeshes,
    shoeSoleMat,
    jacketLapelsGroup,
    warriorStrapMeshes,
    luciaChestEmblem,
  };

  // Hand Grip Pivot oriented +PI/2 around X so when arm extends forward (-PI/2), barrel (+Z) aims straight ahead horizontally!
  const handGripPivot = new THREE.Group();
  handGripPivot.position.set(0, -0.27, 0.012);
  handGripPivot.rotation.x = Math.PI / 2;
  rightArm.forearmPivot.add(handGripPivot);

  const weapons: Partial<Record<WeaponId, THREE.Group>> = {
    bat: createWeaponMesh('bat'),
    katana: createWeaponMesh('katana'),
    chainsaw: createWeaponMesh('chainsaw'),
    pistol: createWeaponMesh('pistol'),
    katta: createWeaponMesh('katta'),
    taser: createWeaponMesh('taser'),
    smg: createWeaponMesh('smg'),
    shotgun: createWeaponMesh('shotgun'),
    rifle: createWeaponMesh('rifle'),
    sniper: createWeaponMesh('sniper'),
    minigun: createWeaponMesh('minigun'),
    flamethrower: createWeaponMesh('flamethrower'),
    rpg: createWeaponMesh('rpg'),
    stinger: createWeaponMesh('stinger'),
    grenade: createWeaponMesh('grenade'),
    sticky_c4: createWeaponMesh('sticky_c4'),
    molotov: createWeaponMesh('molotov'),
  };
  for (const wMesh of Object.values(weapons)) {
    if (!wMesh) continue;
    wMesh.position.set(0, 0, 0.015);
    handGripPivot.add(wMesh);
  }
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  muzzleFlash.position.set(0, 0.03, 0.3);
  muzzleFlash.visible = false;
  handGripPivot.add(muzzleFlash);

  const leftHandGripPivot = new THREE.Group();
  leftHandGripPivot.position.set(0, -0.27, 0.012);
  leftHandGripPivot.rotation.x = Math.PI / 2;
  leftArm.forearmPivot.add(leftHandGripPivot);

  const leftDualWeapons: Partial<Record<WeaponId, THREE.Group>> = {
    pistol: createWeaponMesh('pistol'),
    smg: createWeaponMesh('smg'),
  };
  for (const lwMesh of Object.values(leftDualWeapons)) {
    if (!lwMesh) continue;
    lwMesh.position.set(0, 0, 0.015);
    lwMesh.visible = false;
    leftHandGripPivot.add(lwMesh);
  }
  const leftMuzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  leftMuzzleFlash.position.set(0, 0.03, 0.3);
  leftMuzzleFlash.visible = false;
  leftHandGripPivot.add(leftMuzzleFlash);

  // Tactical Kevlar Armor Vest (shown automatically when armor > 0)
  const vestMesh = new THREE.Group();
  const kevlarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.25 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.45 });
  const plateGeo = createBeveledBoxGeo(0.32, 0.34, 0.062, 0.024, 0.014);
  const frontPlate = new THREE.Mesh(plateGeo, plateMat);
  frontPlate.position.set(0, 0.39, 0.125);
  const backPlate = new THREE.Mesh(plateGeo, plateMat);
  backPlate.position.set(0, 0.39, -0.125);
  for (const sx of [-0.11, 0.11]) {
    const strapTop = new THREE.Mesh(createBeveledBoxGeo(0.064, 0.06, 0.24, 0.014, 0.008), kevlarMat);
    strapTop.position.set(sx, 0.57, 0);
    vestMesh.add(strapTop);
  }
  const cummerbund = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.19, 0.16, 18), kevlarMat);
  cummerbund.scale.set(1.06, 1, 0.78);
  cummerbund.position.set(0, 0.3, 0);
  vestMesh.add(frontPlate, backPlate, cummerbund);
  vestMesh.visible = false;
  hipGroup.add(vestMesh);

  // Auto-equipped Himalayan Winter Parka & Scarf (shown in snowy Kashmir / Ladakh worlds)
  const winterCoatGroup = new THREE.Group();
  const parkaMat = new THREE.MeshStandardMaterial({
    color: isJason ? 0x1e3a5f : 0x9f1239,
    roughness: 0.78,
    metalness: 0.04,
  });
  applyClothWindShader(parkaMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'coat' });
  const parkaTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.92,
    metalness: 0.0,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: isJason ? 0xd97706 : 0xf59e0b,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  applyClothWindShader(scarfMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'scarf' });
  const torsoRadiusX = isJason ? 0.215 : 0.19;
  const torsoRadiusZ = isJason ? 0.16 : 0.145;
  for (let b = 0; b < 4; b++) {
    const baffle = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.98, 0.125, 14), parkaMat);
    const taper = b === 0 ? 1.04 : b === 3 ? 1.08 : 1.0;
    baffle.scale.set(torsoRadiusX * taper, 1, torsoRadiusZ * taper);
    baffle.position.set(0, 0.18 + b * 0.115, 0);
    winterCoatGroup.add(baffle);
  }
  // Zipper placket & dark metallic pull
  const zipLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.48, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 }),
  );
  zipLine.position.set(0, 0.35, torsoRadiusZ + 0.008);
  winterCoatGroup.add(zipLine);
  // Fur-lined winter collar resting around neck base
  const furCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.048, 8, 16), parkaTrimMat);
  furCollar.rotation.x = Math.PI / 2;
  furCollar.position.set(0, 0.60, -0.02);
  winterCoatGroup.add(furCollar);
  // Wrapped woolen scarf + articulated wind-responsive hanging tail
  const scarfLoop = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.036, 8, 16), scarfMat);
  scarfLoop.rotation.x = Math.PI / 2 + 0.08;
  scarfLoop.position.set(0, 0.625, 0.01);
  winterCoatGroup.add(scarfLoop);
  const scarfTailPivot = new THREE.Group();
  scarfTailPivot.position.set(0.055, 0.60, torsoRadiusZ + 0.018);
  const scarfTail = new THREE.Mesh(
    getSculptedHairLockGeometry('hero_scarf_tail_v2', 0.24, 0.082, -0.022),
    scarfMat,
  );
  scarfTail.rotation.z = -0.14;
  scarfTailPivot.add(scarfTail);
  winterCoatGroup.add(scarfTailPivot);
  winterCoatGroup.visible = false;
  hipGroup.add(winterCoatGroup);

  // Handheld Realism Props (Chai Kulhad Cup, Contoured Smartphone, Petrol Nozzle, Reload Magazine)
  const drinkCupMesh = new THREE.Group();
  const kulhadMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.88, metalness: 0.02 });
  const chaiMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.08 });
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.1, 12), kulhadMat);
  const cupLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.038, 0.012, 12), chaiMat);
  cupLiquid.position.y = 0.044;
  drinkCupMesh.add(cupBody, cupLiquid);
  drinkCupMesh.position.set(0, -0.27, 0.025);
  drinkCupMesh.rotation.x = Math.PI * 0.45;
  drinkCupMesh.visible = false;
  rightArm.forearmPivot.add(drinkCupMesh);

  const phoneMesh = new THREE.Group();
  const phoneBodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.84 });
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.4,
    roughness: 0.12,
  });
  const phoneBody = new THREE.Mesh(getSculptedPhoneGeometry(0.072, 0.135, 0.012), phoneBodyMat);
  const phoneScreen = new THREE.Mesh(getSculptedPhoneGeometry(0.06, 0.118, 0.005), phoneScreenMat);
  phoneScreen.position.z = 0.0055;
  phoneMesh.add(phoneBody, phoneScreen);
  phoneMesh.position.set(0, -0.27, 0.025);
  phoneMesh.rotation.set(Math.PI * 0.25, Math.PI, 0);
  phoneMesh.visible = false;
  rightArm.forearmPivot.add(phoneMesh);

  const fuelNozzleMesh = new THREE.Group();
  const nozzleRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.25 });
  const nozzleGripMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72, metalness: 0.2 });
  const nozzleMetalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 });
  const nozzleGrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.055), nozzleGripMat);
  const nozzleHead = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.08, 0.14), nozzleRedMat);
  nozzleHead.position.set(0, 0.065, 0.05);
  const nozzleSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.22, 8), nozzleMetalMat);
  nozzleSpout.rotation.x = Math.PI * 0.42;
  nozzleSpout.position.set(0, 0.05, 0.2);
  fuelNozzleMesh.add(nozzleGrip, nozzleHead, nozzleSpout);
  fuelNozzleMesh.position.set(0, -0.27, 0.03);
  fuelNozzleMesh.rotation.x = Math.PI * 0.42;
  fuelNozzleMesh.visible = false;
  rightArm.forearmPivot.add(fuelNozzleMesh);

  const magazineMesh = new THREE.Group();
  const magMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.78 });
  const magBody = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.145, 0.055), magMat);
  magBody.rotation.x = 0.16;
  const magBase = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.018, 0.064), nozzleGripMat);
  magBase.position.set(0, -0.072, -0.01);
  magazineMesh.add(magBody, magBase);
  magazineMesh.position.set(0, -0.27, 0.02);
  magazineMesh.visible = false;
  leftArm.forearmPivot.add(magazineMesh);

  // Drop-leg Pistol Holster on Right Thigh (with holstered pistol visible when stowed)
  const holsterMesh = new THREE.Group();
  const holMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65, metalness: 0.2 });
  const thighStrap = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.012, 6, 14), holMat);
  thighStrap.rotation.x = Math.PI / 2;
  thighStrap.position.set(0, -0.16, 0);
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.085), holMat);
  pouch.position.set(0.095, -0.16, 0.01);
  const holsteredPistolMesh = new THREE.Group();
  const gunSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.26 });
  const holSlide = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.125, 0.044), gunSteelMat);
  holSlide.position.set(0, 0.01, 0.01);
  const holGrip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.072, 0.036), holMat);
  holGrip.position.set(0, 0.068, -0.028);
  holGrip.rotation.x = -0.45;
  holsteredPistolMesh.add(holSlide, holGrip);
  holsteredPistolMesh.position.set(0.104, -0.125, 0.015);
  holsteredPistolMesh.rotation.x = 0.22;
  holsterMesh.add(thighStrap, pouch, holsteredPistolMesh);
  rightLeg.thighPivot.add(holsterMesh);

  // Slung Back Rifle/Weapon Group (visible when heavy weapons are unlocked & stowed)
  const backWeaponGroup = new THREE.Group();
  const backRifleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.28 });
  const backStockMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68, metalness: 0.12 });
  const slingStrap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.015), holMat);
  slingStrap.position.set(0, 0.02, 0.02);
  const backReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.36, 0.068), backRifleMat);
  const backBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.34, 8), backRifleMat);
  backBarrel.position.set(0, 0.31, -0.01);
  const backStock = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.19, 0.056), backStockMat);
  backStock.position.set(0, -0.25, -0.008);
  const backMag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, 0.042), backRifleMat);
  backMag.position.set(0, 0.04, -0.052);
  backMag.rotation.x = 0.22;
  backWeaponGroup.add(slingStrap, backReceiver, backBarrel, backStock, backMag);
  backWeaponGroup.position.set(-0.02, 0.39, -0.155);
  backWeaponGroup.rotation.z = -0.58;
  backWeaponGroup.visible = false;
  hipGroup.add(backWeaponGroup);

  // Heavy Heist Duffel Bag (shown during bank heist / high loot)
  const duffelBag = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.68 });
  const bagZipMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });
  const mainBag = new THREE.Mesh(createBeveledBoxGeo(0.35, 0.42, 0.19, 0.035, 0.018), bagMat);
  mainBag.position.set(0, 0.38, -0.22);
  mainBag.castShadow = true;
  const bagStripe = new THREE.Mesh(createBeveledBoxGeo(0.36, 0.048, 0.196, 0.016, 0.008), bagZipMat);
  bagStripe.position.set(0, 0.48, -0.22);
  duffelBag.add(mainBag, bagStripe);
  duffelBag.visible = false;
  hipGroup.add(duffelBag);

  // Belt + Gold Buckle + Wristwatch for GTA VI Protagonist realism
  const belt = new THREE.Mesh(
    new THREE.TorusGeometry(isJason ? 0.165 : 0.148, 0.015, 8, 22),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 }),
  );
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.16, 0.8, 1);
  belt.position.set(0, 0.1, 0);
  hipGroup.add(belt);

  const buckle = new THREE.Mesh(createBeveledBoxGeo(0.052, 0.038, 0.026, 0.008, 0.005), metalAccentMat);
  buckle.position.set(0, 0.1, 0.13);
  hipGroup.add(buckle);

  // Sculpted leather belt loops around waist for crisp rear/side silhouette
  const beltLoopMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.72 });
  for (const ang of [-2.4, -1.57, -0.7, 0.7, 1.57, 2.4]) {
    const loop = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.044, 0.022), beltLoopMat);
    loop.position.set(Math.sin(ang) * (isJason ? 0.188 : 0.168), 0.1, Math.cos(ang) * (isJason ? 0.132 : 0.118));
    loop.rotation.y = ang;
    hipGroup.add(loop);
  }

  // Subtle metallic necklace chain / pendant accent on neckline
  const chainMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.082, 0.0055, 6, 18, Math.PI * 1.15),
    metalAccentMat,
  );
  chainMesh.position.set(0, 0.635, 0.048);
  chainMesh.rotation.set(Math.PI * 0.42, 0, Math.PI * 0.92);
  hipGroup.add(chainMesh);

  const watch = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 14), metalAccentMat);
  watch.rotation.x = Math.PI / 2;
  watch.position.set(0, -0.22, 0);
  const watchDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.017, 0.008, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.72, roughness: 0.18 }),
  );
  watchDial.rotation.z = Math.PI / 2;
  watchDial.position.set(-0.042, -0.22, 0);
  leftArm.forearmPivot.add(watch, watchDial);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0.01);
  hipGroup.add(headGroup);

  const neck = new THREE.Mesh(
    getLoftedAnatomyGeometry(
      `hero_neck_${isJason ? 'm' : 'f'}`,
      [
        { y: -0.01, rx: isJason ? 0.068 : 0.056, rz: isJason ? 0.064 : 0.054 },
        { y: 0.06, rx: isJason ? 0.055 : 0.047, rz: isJason ? 0.056 : 0.048, zOffset: 0.004 },
        { y: 0.125, rx: isJason ? 0.058 : 0.049, rz: isJason ? 0.06 : 0.05, zOffset: 0.008 },
      ],
      16,
    ),
    skinMat,
  );
  neck.castShadow = true;
  neck.receiveShadow = true;
  headGroup.add(neck);

  // Single Continuous Sculpted Skull, Jawline, Orbital Sockets & Cheekbones (zero disjointed egg/jaw seams!)
  const cranium = new THREE.Mesh(getSculptedHeadGeometry(isJason, true), skinMat);
  cranium.position.y = 0.205;
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  headGroup.add(cranium);

  // Sculpted Anatomical 3D Ears with helical bowl
  for (const sx of [-1, 1] as const) {
    const ear = new THREE.Mesh(getSculptedEarGeometry(sx), skinMat);
    ear.position.set(sx * 0.101, 0.198, -0.004);
    ear.rotation.z = sx * -0.1;
    ear.castShadow = true;
    headGroup.add(ear);
  }

  // Cohesive Sculpted 3D Nose (Bridge + Tip + Flared Alar Nostrils)
  const sculptedNose = new THREE.Mesh(getSculptedNoseGeometry(isJason), skinMat);
  sculptedNose.position.set(0, 0.19, 0.108);
  sculptedNose.rotation.x = 0.12;
  sculptedNose.castShadow = true;
  headGroup.add(sculptedNose);

  // Sculpted Cupid's-Bow Upper & Fuller Lower Lip (preserves lipsMesh dialogue animation!)
  const lipMat = new THREE.MeshStandardMaterial({
    color: isJason ? 0xa56956 : 0xb93852,
    roughness: 0.34,
  });
  const lipsMesh = new THREE.Mesh(getSculptedLipsGeometry(isJason), lipMat);
  lipsMesh.position.set(0, 0.139, 0.101);
  headGroup.add(lipsMesh);

  let leftBrow!: THREE.Mesh;
  let rightBrow!: THREE.Mesh;
  for (const sx of [-0.036, 0.036]) {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.026, 4, 8), hairMat);
    brow.rotation.z = Math.PI / 2 + (sx < 0 ? 0.09 : -0.09);
    brow.position.set(sx, 0.23, 0.101);
    headGroup.add(brow);
    if (sx < 0) leftBrow = brow;
    else rightBrow = brow;
  }

  // Wet Glossy Cornea + Textured Iris Eyes nestled inside Orbital Eye Sockets + Animated Blinking Eyelids
  const eyeWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const pupilMat = new THREE.MeshPhysicalMaterial({
    map: charPbr.irisMap,
    color: isJason ? 0xe0f2fe : 0xfde68a,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.42,
  });
  const irisRingMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  let leftEyelid!: THREE.Mesh;
  let rightEyelid!: THREE.Mesh;
  for (const sx of [-0.036, 0.036]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 16, 14), eyeWhiteMat);
    eye.position.set(sx, 0.208, 0.096);
    headGroup.add(eye);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0096, 14, 12), pupilMat);
    iris.position.set(sx, 0.208, 0.104);
    iris.rotation.y = Math.PI * 0.5;
    headGroup.add(iris);
    const darkPupil = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 10, 10), irisRingMat);
    darkPupil.position.set(sx, 0.208, 0.111);
    headGroup.add(darkPupil);
    const catchDot = new THREE.Mesh(new THREE.SphereGeometry(0.0021, 8, 8), catchlightMat);
    catchDot.position.set(sx + 0.003, 0.2115, 0.1145);
    headGroup.add(catchDot);
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.0162, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      skinMat,
    );
    eyelid.position.set(sx, 0.209, 0.097);
    eyelid.rotation.x = -1.05;
    headGroup.add(eyelid);
    if (sx < 0) leftEyelid = eyelid;
    else rightEyelid = eyelid;
  }

  // Toggleable Aviator Sunglasses Group
  const sunglassesGroup = new THREE.Group();
  for (const sx of [-0.04, 0.04]) {
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 12), glassMat);
    lens.scale.set(1.15, 0.85, 0.38);
    lens.position.set(sx, 0.209, 0.109);
    sunglassesGroup.add(lens);
  }
  const bridge = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.LineCurve3(new THREE.Vector3(-0.04, 0.218, 0.118), new THREE.Vector3(0.04, 0.218, 0.118)),
      4,
      0.0045,
      6,
      false,
    ),
    metalAccentMat,
  );
  sunglassesGroup.add(bridge);
  sunglassesGroup.visible = isJason;
  headGroup.add(sunglassesGroup);

  // Toggleable Contoured GTA V Heist Tactical Gas Mask (curved face seal + dual filters)
  const maskGroup = new THREE.Group();
  const maskMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6, metalness: 0.35 });
  const filterMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
  const filterRingMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const maskBody = new THREE.Mesh(
    getContouredArmorPlateGeometry('hero_gas_mask_v2', 0.112, 0.088, 0.055, 6.2),
    maskMat,
  );
  maskBody.position.set(0, 0.144, 0.098);
  maskGroup.add(maskBody);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.035, 0.045, 12), maskMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.148, 0.132);
  maskGroup.add(snout);
  for (const fx of [-0.066, 0.066]) {
    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.042, 12), filterMat);
    canister.rotation.z = Math.PI / 2;
    canister.rotation.y = fx < 0 ? 0.35 : -0.35;
    canister.position.set(fx, 0.14, 0.104);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 12), filterRingMat);
    ring.rotation.y = Math.PI / 2 + (fx < 0 ? 0.35 : -0.35);
    ring.position.set(fx * 1.15, 0.14, 0.111);
    maskGroup.add(canister, ring);
  }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.009, 6, 18), maskMat);
  strap.rotation.x = Math.PI / 2;
  strap.position.set(0, 0.15, 0.0);
  maskGroup.add(strap);
  maskGroup.visible = false;
  headGroup.add(maskGroup);

  if (isJason) {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.121, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat,
    );
    hairCap.position.set(0, 0.215, -0.008);
    hairCap.scale.set(0.9, 1.06, 1.0);
    headGroup.add(hairCap);
    // Sculpted textured crown tufts & contoured hairline nape/sideburns (zero boxy shapes!)
    const jasonCrownGeo = getSculptedHairLockGeometry('jason_crown_tuft', 0.072, 0.036, 0.024);
    for (let i = 0; i < 5; i++) {
      const tuft = new THREE.Mesh(jasonCrownGeo, hairMat);
      tuft.position.set((i - 2) * 0.028, 0.32 - Math.abs(i - 2) * 0.007, 0.035 - i * 0.006);
      tuft.rotation.set(-0.68, (i - 2) * 0.14, (i - 2) * -0.1);
      headGroup.add(tuft);
    }
    const napeLockGeo = getSculptedHairLockGeometry('jason_nape_lock', 0.078, 0.042, -0.01);
    for (let n = -1; n <= 1; n++) {
      const nape = new THREE.Mesh(napeLockGeo, hairMat);
      nape.position.set(n * 0.036, 0.21, -0.098);
      nape.rotation.x = -0.12;
      headGroup.add(nape);
    }
    const sideburnGeo = getSculptedHairLockGeometry('jason_sideburn', 0.068, 0.022, 0.014);
    for (const sx of [-0.094, 0.094]) {
      const sideburn = new THREE.Mesh(sideburnGeo, hairMat);
      sideburn.position.set(sx, 0.228, 0.028);
      sideburn.rotation.z = sx < 0 ? 0.08 : -0.08;
      headGroup.add(sideburn);
    }
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.122, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.64),
      hairMat,
    );
    hairCap.position.set(0, 0.216, -0.01);
    hairCap.scale.set(0.9, 1.07, 1.02);
    headGroup.add(hairCap);
    // Sculpted side-part crown wave for Kavya
    const waveLockGeo = getSculptedHairLockGeometry('lucia_wave_lock', 0.095, 0.034, 0.026);
    for (const sx of [-0.046, 0.042]) {
      const wave = new THREE.Mesh(waveLockGeo, hairMat);
      wave.position.set(sx, 0.315, 0.032);
      wave.rotation.set(-0.52, sx < 0 ? 0.3 : -0.26, sx < 0 ? -0.24 : 0.22);
      headGroup.add(wave);
    }

    // Face-framing curved hair locks for Kavya
    const frameLockGeo = getSculptedHairLockGeometry('lucia_frame_lock', 0.125, 0.028, 0.02);
    for (const sx of [-0.086, 0.086]) {
      const strand = new THREE.Mesh(frameLockGeo, hairMat);
      strand.position.set(sx, 0.235, 0.048);
      strand.rotation.z = sx < 0 ? 0.15 : -0.15;
      headGroup.add(strand);
    }

    for (const sx of [-0.102, 0.102]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0045, 8, 18), metalAccentMat);
      hoop.position.set(sx, 0.168, 0.005);
      hoop.rotation.y = Math.PI / 2;
      headGroup.add(hoop);
    }
  }

  // Auto-Equipped Glossy Biker / Racing Helmet (curved chinbar, zero boxy edges)
  const helmetGroup = new THREE.Group();
  const helmetShellMat = new THREE.MeshStandardMaterial({
    color: isJason ? 0x0f172a : 0xbe123c,
    roughness: 0.14,
    metalness: 0.48,
    envMapIntensity: 1.4,
  });
  const helmetStripeMat = new THREE.MeshStandardMaterial({
    color: isJason ? 0x38bdf8 : 0xfbbf24,
    roughness: 0.2,
    metalness: 0.72,
  });
  const helmetShell = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 18), helmetShellMat);
  helmetShell.position.set(0, 0.205, -0.004);
  helmetShell.scale.set(0.95, 1.03, 1.08);
  helmetShell.castShadow = true;
  const helmetStripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.156, 0.016, 8, 24, Math.PI * 1.15),
    helmetStripeMat,
  );
  helmetStripe.rotation.y = Math.PI / 2;
  helmetStripe.rotation.z = -0.18;
  helmetStripe.position.set(0, 0.205, -0.004);
  const helmetVisor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.148, 0.088, 20, 1, false, -Math.PI * 0.34, Math.PI * 0.68),
    new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.06,
      metalness: 0.92,
      transparent: true,
      opacity: 0.9,
      envMapIntensity: 1.7,
    }),
  );
  helmetVisor.position.set(0, 0.212, 0.024);
  const chinBar = new THREE.Mesh(
    getContouredArmorPlateGeometry('hero_helmet_chin', 0.148, 0.068, 0.052, 5.2),
    helmetShellMat,
  );
  chinBar.position.set(0, 0.142, 0.098);
  helmetGroup.add(helmetShell, helmetStripe, helmetVisor, chinBar);
  helmetGroup.visible = false;
  headGroup.add(helmetGroup);

  let ponytail: THREE.Group | undefined;
  let ponytailTip: THREE.Group | undefined;
  if (!isJason) {
    ponytail = new THREE.Group();
    ponytail.position.set(0, 0.255, -0.115);
    const tailUpperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.07, -0.1),
      new THREE.Vector3(0, -0.22, -0.14),
    ]);
    const tailUpperMesh = new THREE.Mesh(
      new THREE.TubeGeometry(tailUpperCurve, 10, 0.048, 10, false),
      hairMat,
    );
    tailUpperMesh.castShadow = true;
    const hairTie = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 6, 12), topMat);
    hairTie.rotation.x = Math.PI * 0.3;

    ponytailTip = new THREE.Group();
    ponytailTip.position.set(0, -0.22, -0.14);
    const tailLowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.12, -0.02),
      new THREE.Vector3(0, -0.24, 0.03),
    ]);
    const tailLowerMesh = new THREE.Mesh(
      new THREE.TubeGeometry(tailLowerCurve, 10, 0.035, 8, false),
      hairMat,
    );
    tailLowerMesh.castShadow = true;
    ponytailTip.add(tailLowerMesh);

    ponytail.add(tailUpperMesh, hairTie, ponytailTip);
    headGroup.add(ponytail);
  }

  const parachuteGroup = new THREE.Group();
  const packMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.12 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  applyClothWindShader(canopyMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'canopy' });
  const canopyStripeMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 0.35,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  applyClothWindShader(canopyStripeMat, { scope: 'hero', heroUniforms: clothUniforms, garmentType: 'canopy' });
  const cordMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.45 });

  const reservePack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.14), packMat);
  reservePack.position.set(0, 0.34, -0.15);
  reservePack.castShadow = true;
  parachuteGroup.add(reservePack);

  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    canopyMat,
  );
  canopy.position.set(0, 2.35, -0.1);
  canopy.scale.set(1.24, 0.56, 0.88);
  canopy.castShadow = true;
  parachuteGroup.add(canopy);

  const canopyBand = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.08, 8, 28),
    canopyStripeMat,
  );
  canopyBand.rotation.x = Math.PI / 2;
  canopyBand.position.set(0, 2.55, -0.1);
  canopyBand.scale.set(1.22, 0.86, 1.0);
  parachuteGroup.add(canopyBand);

  for (const [cx, cz] of [
    [-1.45, 0.72],
    [1.45, 0.72],
    [-1.45, -0.92],
    [1.45, -0.92],
  ]) {
    const start = new THREE.Vector3(cx < 0 ? -0.14 : 0.14, 0.52, -0.06);
    const end = new THREE.Vector3(cx, 2.42, cz);
    const mid = start.clone().lerp(end, 0.5);
    const len = start.distanceTo(end);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 6), cordMat);
    cord.position.copy(mid);
    cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    parachuteGroup.add(cord);
  }
  parachuteGroup.visible = false;
  hipGroup.add(parachuteGroup);

  const customGlbHolder = new THREE.Group();
  customGlbHolder.visible = false;
  group.add(customGlbHolder);

  const shadow = createContactShadow(textures.contactShadow, 1.05, 1.05, 0.5);
  group.add(shadow);

  // Sculpted 3D Beard Styles on Head Group (zero boxy mustaches!)
  const beardGroups: Partial<Record<BeardStyleId, THREE.Group>> = {};
  const stubbleGroup = new THREE.Group();
  const stubbleBand = new THREE.Mesh(
    new THREE.SphereGeometry(0.091, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.42),
    hairMat,
  );
  stubbleBand.position.set(0, 0.144, 0.024);
  stubbleBand.scale.set(0.84, 0.85, 0.94);
  stubbleGroup.add(stubbleBand);
  stubbleGroup.visible = false;
  headGroup.add(stubbleGroup);
  beardGroups.stubble = stubbleGroup;

  const goateeGroup = new THREE.Group();
  const stacheG = new THREE.Mesh(new THREE.CapsuleGeometry(0.0058, 0.036, 4, 8), hairMat);
  stacheG.rotation.z = Math.PI / 2;
  stacheG.position.set(0, 0.153, 0.104);
  const chinBeard = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.072, 12), hairMat);
  chinBeard.rotation.x = Math.PI;
  chinBeard.position.set(0, 0.104, 0.088);
  goateeGroup.add(stacheG, chinBeard);
  goateeGroup.visible = false;
  headGroup.add(goateeGroup);
  beardGroups.goatee = goateeGroup;

  const fullBeardGroup = new THREE.Group();
  const fullJaw = new THREE.Mesh(
    getContouredArmorPlateGeometry('hero_full_beard_v2', 0.16, 0.098, 0.088, 3.2),
    hairMat,
  );
  fullJaw.position.set(0, 0.132, 0.052);
  const fullStache = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.044, 4, 8), hairMat);
  fullStache.rotation.z = Math.PI / 2;
  fullStache.position.set(0, 0.154, 0.106);
  fullBeardGroup.add(fullJaw, fullStache);
  fullBeardGroup.visible = false;
  headGroup.add(fullBeardGroup);
  beardGroups.full_beard = fullBeardGroup;

  const handlebarGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    const wingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.154, 0.111),
      new THREE.Vector3(sx * 0.022, 0.152, 0.108),
      new THREE.Vector3(sx * 0.042, 0.144, 0.102),
      new THREE.Vector3(sx * 0.048, 0.154, 0.098),
    ]);
    const wing = new THREE.Mesh(new THREE.TubeGeometry(wingCurve, 10, 0.006, 6, false), hairMat);
    handlebarGroup.add(wing);
  }
  handlebarGroup.visible = false;
  headGroup.add(handlebarGroup);
  beardGroups.handlebar = handlebarGroup;

  // 3D Tattoo Sleeves & Emblems on Arms/Chest
  const tattooGroups: Partial<Record<TattooId, THREE.Group>> = {};
  const makeTattooSpec = (id: Exclude<TattooId, 'none'>, colorHex: number, emissiveHex: number) => {
    const g = new THREE.Group();
    const inkMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.28,
      roughness: 0.45,
    });
    const bandL = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.14, 12, 1, true), inkMat);
    bandL.position.set(0, -0.15, 0);
    leftArm.shoulderPivot.add(bandL);
    const bandR = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.14, 12, 1, true), inkMat);
    bandR.position.set(0, -0.15, 0);
    rightArm.shoulderPivot.add(bandR);
    const foreBandL = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.13, 12, 1, true), inkMat);
    foreBandL.position.set(0, -0.12, 0);
    leftArm.forearmPivot.add(foreBandL);
    const chestEmblem = new THREE.Mesh(
      id === 'gang_crown'
        ? new THREE.OctahedronGeometry(0.046, 0)
        : new THREE.TorusGeometry(0.046, 0.01, 6, 12),
      inkMat,
    );
    chestEmblem.position.set(0, 0.48, 0.165);
    g.add(chestEmblem);
    const syncParts = [bandL, bandR, foreBandL, chestEmblem];
    g.userData.parts = syncParts;
    for (const p of syncParts) p.visible = false;
    hipGroup.add(g);
    tattooGroups[id] = g;
  };
  makeTattooSpec('grove_dragon', 0x16a34a, 0x22c55e);
  makeTattooSpec('trident_arm', 0xf97316, 0xea580c);
  makeTattooSpec('tribal_sleeve', 0x0ea5e9, 0x38bdf8);
  makeTattooSpec('gang_crown', 0xfacc15, 0xeab308);

  return {
    group,
    bodyPivot,
    hipGroup,
    torsoMesh,
    pelvisMesh,
    chestDetail,
    muscleScaleNodes,
    muscleMorph,
    beardGroups,
    tattooGroups,
    leftThigh: leftLeg.thighPivot,
    leftShin: leftLeg.shinPivot,
    rightThigh: rightLeg.thighPivot,
    rightShin: rightLeg.shinPivot,
    leftShoulder: leftArm.shoulderPivot,
    leftForearm: leftArm.forearmPivot,
    rightShoulder: rightArm.shoulderPivot,
    rightForearm: rightArm.forearmPivot,
    handGripPivot,
    leftHandGripPivot,
    headGroup,
    ponytail,
    ponytailTip,
    clothHemPivot,
    leftLapelPivot,
    rightLapelPivot,
    scarfTailPivot,
    clothUniforms,
    clothSpring,
    leftBrow,
    rightBrow,
    leftEyelid,
    rightEyelid,
    lipsMesh,
    helmetGroup,
    holsteredPistolMesh,
    backWeaponGroup,
    leftDumbbell: leftArm.dumbbell,
    rightDumbbell: rightArm.dumbbell,
    weapons,
    leftDualWeapons,
    muzzleFlash,
    leftMuzzleFlash,
    topMat,
    hemMat,
    innerShirtMat,
    pantsMat,
    shoeUpperMat,
    skinMat,
    hairMat,
    baseSkinColor,
    baseTopColor,
    basePantsColor,
    baseShoeColor,
    sunglassesGroup,
    maskGroup,
    vestMesh,
    holsterMesh,
    duffelBag,
    parachuteGroup,
    winterCoatGroup,
    drinkCupMesh,
    phoneMesh,
    fuelNozzleMesh,
    magazineMesh,
    customGlbHolder,
    shadow,
  };
}

const npcMatCache = new Map<string, THREE.Material>();
function getCachedNpcMat<T extends THREE.Material>(key: string, factory: () => T): T {
  let m = npcMatCache.get(key) as T | undefined;
  if (!m) {
    m = factory();
    npcMatCache.set(key, m);
  }
  return m;
}

// 1B. Sculpted Realistic Street NPCs & Police (Shared Cached Sculpted Geometry + SSS PBR, 60 FPS Safe!)
export function createNpcCharacter(
  shirtHex: number,
  pantsHex: number,
  skinHex: number,
  hasKurtaOrDress: boolean,
  textures: ProceduralTextureSet,
  weaponKind?: WeaponId,
  roleHint: 'civilian' | 'gang' | 'police' | 'dockworker' = 'civilian',
  bandanaColor = 0xb91c1c,
): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const seed = (shirtHex * 13 + pantsHex * 7 + skinHex) >>> 0;
  const isFemaleNpc = hasKurtaOrDress && roleHint !== 'police' && roleHint !== 'dockworker';
  const hairPalette = [0x14110f, 0x291c14, 0x4a2f1d, 0x714423, 0x27272a];
  const hairHex = roleHint === 'police' ? 0x18181b : hairPalette[seed % hairPalette.length];

  const npcPbr = getUltraCharacterPBRSet();
  const skinMat = getCachedNpcMat(`npc_skin_${skinHex}`, () => {
    const m = new THREE.MeshStandardMaterial({
      color: skinHex,
      map: npcPbr.skinDetailMap,
      roughness: 0.6,
      metalness: 0.0,
      normalMap: npcPbr.skinNormalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: npcPbr.skinRoughnessMap,
    });
    applyCharacterSkinSSS(m, 0.36);
    return m;
  });
  const shirtMat = getCachedNpcMat(`npc_shirt_${shirtHex}_${hasKurtaOrDress ? 'k' : 's'}`, () => {
    const m = new THREE.MeshStandardMaterial({
      color: shirtHex,
      map: npcPbr.fabricDetailMap,
      roughness: 0.76,
      normalMap: npcPbr.fabricNormalMap,
      normalScale: new THREE.Vector2(0.44, 0.44),
      roughnessMap: npcPbr.fabricRoughnessMap,
    });
    applyClothWindShader(m, { scope: 'npc', garmentType: hasKurtaOrDress ? 'kurta' : 'torso' });
    return m;
  });
  const shirtHemMat = getCachedNpcMat(`npc_shirt_hem_${shirtHex}`, () => {
    const m = new THREE.MeshStandardMaterial({
      color: shirtHex,
      map: npcPbr.fabricDetailMap,
      roughness: 0.75,
      normalMap: npcPbr.fabricNormalMap,
      normalScale: new THREE.Vector2(0.46, 0.46),
      roughnessMap: npcPbr.fabricRoughnessMap,
      side: THREE.DoubleSide,
    });
    applyClothWindShader(m, { scope: 'npc', garmentType: 'hem' });
    return m;
  });
  const pantsMat = getCachedNpcMat(`npc_pants_${pantsHex}`, () => {
    const m = new THREE.MeshStandardMaterial({
      color: pantsHex,
      map: npcPbr.fabricDetailMap,
      roughness: 0.82,
      normalMap: npcPbr.fabricNormalMap,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: npcPbr.fabricRoughnessMap,
    });
    applyClothWindShader(m, { scope: 'npc', garmentType: 'pants' });
    return m;
  });
  const hairMat = getCachedNpcMat(`npc_hair_${hairHex}`, () =>
    new THREE.MeshStandardMaterial({
      color: hairHex,
      map: npcPbr.hairDetailMap,
      roughness: 0.5,
      metalness: 0.06,
      normalMap: npcPbr.hairNormalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
    }),
  );
  const shoeMat = getCachedNpcMat('npc_shoe', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52 }));
  const soleMat = getCachedNpcMat('npc_sole', () => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 }));
  const leatherMat = getCachedNpcMat('npc_leather', () => new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.15 }));
  const tieClothMat = getCachedNpcMat('npc_tie_cloth', () => {
    const m = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.52, metalness: 0.08, side: THREE.DoubleSide });
    applyClothWindShader(m, { scope: 'npc', garmentType: 'scarf' });
    return m;
  });
  const metalMat = getCachedNpcMat('npc_metal', () => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 }));

  // Natural slight height & build variation per NPC
  const heightScale = roleHint === 'police' ? 1.03 : 0.95 + (seed % 11) * 0.01;
  bodyPivot.scale.set(heightScale, heightScale, heightScale);

  const hipGroup = new THREE.Group();
  hipGroup.position.y = 0.9;
  bodyPivot.add(hipGroup);

  const pelvisGeo = getLoftedAnatomyGeometry(
    'npc_pelvis_v2',
    [
      { y: -0.14, rx: 0.02, rz: 0.02 },
      { y: -0.06, rx: 0.142, rz: 0.136, spineGroove: -0.01 },
      { y: 0.04, rx: 0.15, rz: 0.144, spineGroove: -0.012, foldWave: 0.003 },
      { y: 0.12, rx: 0.124, rz: 0.118, foldWave: 0.003 },
    ],
    14,
  );
  const pelvis = new THREE.Mesh(pelvisGeo, hasKurtaOrDress ? shirtMat : pantsMat);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  pelvis.scale.set(1.1, 1, 0.78);
  hipGroup.add(pelvis);

  // Waist belt & buckle (or police tactical duty belt)
  const beltGeo = getLoftedAnatomyGeometry(
    'npc_belt_v2',
    [
      { y: -0.028, rx: 0.148, rz: 0.148 },
      { y: 0.028, rx: 0.145, rz: 0.145 },
    ],
    16,
  );
  const belt = new THREE.Mesh(beltGeo, leatherMat);
  belt.scale.set(1.12, 1, 0.82);
  belt.position.y = 0.08;
  const buckleMat = getCachedNpcMat(`npc_buckle_${roleHint === 'police' ? 'gold' : 'silver'}`, () =>
    new THREE.MeshStandardMaterial({
      color: roleHint === 'police' ? 0xfacc15 : 0xcbd5e1,
      metalness: 0.85,
      roughness: 0.22,
    }),
  );
  const buckle = new THREE.Mesh(getBeveledBoxGeometry(0.055, 0.044, 0.028, 0.01, 0.005), buckleMat);
  buckle.position.set(0, 0.08, 0.125);
  hipGroup.add(belt, buckle);
  if (roleHint === 'police') {
    const pouchGeo = getBeveledBoxGeometry(0.052, 0.092, 0.08, 0.014, 0.008);
    for (const px of [-0.15, 0.15]) {
      const pouch = new THREE.Mesh(pouchGeo, leatherMat);
      pouch.position.set(px, 0.06, 0.04);
      hipGroup.add(pouch);
    }
  }

  const thighGeo = getLoftedAnatomyGeometry(
    'npc_thigh_v2',
    [
      { y: -0.4, rx: 0.066, rz: 0.068, foldWave: 0.002 },
      { y: -0.18, rx: 0.088, rz: 0.092, pecBulge: 0.01, foldWave: 0.002 },
      { y: 0.02, rx: 0.076, rz: 0.08 },
    ],
    14,
  );
  const calfGeo = getLoftedAnatomyGeometry(
    'npc_calf_v2',
    [
      { y: -0.38, rx: 0.046, rz: 0.05 },
      { y: -0.16, rx: 0.066, rz: 0.07, zOffset: -0.009 },
      { y: 0, rx: 0.061, rz: 0.064 },
    ],
    14,
  );
  const kneeGeo = getLoftedAnatomyGeometry(
    'npc_knee_v2',
    [
      { y: -0.055, rx: 0.054, rz: 0.056 },
      { y: 0, rx: 0.064, rz: 0.066 },
      { y: 0.055, rx: 0.054, rz: 0.056 },
    ],
    10,
  );

  const buildLeg = (side: -1 | 1) => {
    const thighPivot = new THREE.Group();
    thighPivot.position.set(side * 0.098, -0.02, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    thighPivot.add(thigh);
    const knee = new THREE.Mesh(kneeGeo, pantsMat);
    knee.position.y = -0.4;
    knee.castShadow = true;
    thighPivot.add(knee);
    const shinPivot = new THREE.Group();
    shinPivot.position.y = -0.4;
    thighPivot.add(shinPivot);
    const calf = new THREE.Mesh(calfGeo, pantsMat);
    calf.castShadow = true;
    calf.receiveShadow = true;
    shinPivot.add(calf);
    const shoe = createSculptedSneaker(shoeMat, soleMat);
    shoe.position.set(0, -0.44, 0.02);
    shinPivot.add(shoe);
    return { thighPivot, shinPivot };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  hipGroup.add(leftLeg.thighPivot, rightLeg.thighPivot);

  // Vertex-Sculpted Anatomical NPC / Police Torso (with pec contour, spine groove & cloth folds)
  const torsoVariant = hasKurtaOrDress
    ? 'npc_kurta'
    : roleHint === 'police' || !isFemaleNpc
      ? 'npc_male'
      : 'npc_female';
  const torso = new THREE.Mesh(getSculptedTorsoGeometry(torsoVariant), shirtMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  torso.position.y = 0.08;
  torso.scale.set(1.18, 1, 0.78);
  hipGroup.add(torso);

  // Curved Sculpted Collar & Shirt Lapels
  const collarGeo = getLoftedAnatomyGeometry(
    'npc_collar_v2',
    [
      { y: -0.015, rx: 0.096, rz: 0.096 },
      { y: 0.018, rx: 0.076, rz: 0.076 },
    ],
    14,
  );
  const collar = new THREE.Mesh(collarGeo, shirtMat);
  collar.position.set(0, 0.65, 0.01);
  hipGroup.add(collar);
  for (const side of [-1, 1] as const) {
    const lapel = new THREE.Mesh(getCurvedLapelGeometry(side, 0.16, 0.046), shirtHemMat);
    lapel.position.set(side * 0.042, 0.54, 0.125);
    lapel.rotation.set(-0.08, side * -0.24, side * 0.14);
    hipGroup.add(lapel);
  }

  // Flowing cloth skirt / untucked beach shirt wrap for NPCs (shared cached geometry!)
  let npcClothHemPivot: THREE.Group | undefined;
  let npcScarfTailPivot: THREE.Group | undefined;
  if (hasKurtaOrDress) {
    npcClothHemPivot = new THREE.Group();
    npcClothHemPivot.position.set(0, 0.09, 0);
    const kurtaHem = new THREE.Mesh(
      getCurvedHemWrapGeometry('npc_kurta_hem_v2', 0.192, 0.166, 0.23, 0.24),
      shirtHemMat,
    );
    kurtaHem.castShadow = true;
    npcClothHemPivot.add(kurtaHem);
    hipGroup.add(npcClothHemPivot);
  } else if (roleHint === 'civilian' && seed % 2 === 0) {
    npcClothHemPivot = new THREE.Group();
    npcClothHemPivot.position.set(0, 0.10, -0.004);
    const shirtHem = new THREE.Mesh(
      getCurvedHemWrapGeometry('npc_shirt_hem_v2', 0.172, 0.136, 0.098, 0.44),
      shirtHemMat,
    );
    npcClothHemPivot.add(shirtHem);
    hipGroup.add(npcClothHemPivot);
  }

  if (roleHint === 'police') {
    const copGoldMat = getCachedNpcMat('npc_cop_gold', () =>
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 }),
    );
    const badge = new THREE.Mesh(
      getContouredArmorPlateGeometry('npc_cop_badge', 0.056, 0.068, 0.012, 2.5),
      copGoldMat,
    );
    badge.position.set(0.085, 0.52, 0.136);
    npcScarfTailPivot = new THREE.Group();
    npcScarfTailPivot.position.set(0, 0.62, 0.132);
    const tie = new THREE.Mesh(
      getSculptedHairLockGeometry('npc_cop_tie', 0.27, 0.036, 0.008),
      tieClothMat,
    );
    npcScarfTailPivot.add(tie);
    hipGroup.add(badge, npcScarfTailPivot);
  } else if (roleHint === 'dockworker') {
    const vestMat = getCachedNpcMat('npc_dock_vest', () =>
      new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: 0x65a30d,
        emissiveIntensity: 0.28,
        roughness: 0.45,
      }),
    );
    const vestGeo = getLoftedAnatomyGeometry(
      'npc_dock_vest_v2',
      [
        { y: 0.09, rx: 0.142, rz: 0.136, foldWave: 0.004 },
        { y: 0.24, rx: 0.16, rz: 0.15, pecBulge: 0.012 },
        { y: 0.46, rx: 0.186, rz: 0.166, pecBulge: 0.018 },
        { y: 0.57, rx: 0.145, rz: 0.128 },
      ],
      16,
    );
    const vestShell = new THREE.Mesh(vestGeo, vestMat);
    vestShell.scale.set(1.19, 1, 0.8);
    hipGroup.add(vestShell);
  } else if (roleHint === 'gang') {
    const gangGoldMat = getCachedNpcMat('npc_gang_gold', () =>
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.95, roughness: 0.18 }),
    );
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 8, 16), gangGoldMat);
    chain.rotation.x = Math.PI / 2 + 0.38;
    chain.position.set(0, 0.57, 0.055);
    hipGroup.add(chain);
  } else if (seed % 4 === 0) {
    const packColor = seed % 8 === 0 ? 0x0f172a : 0x7c2d12;
    const packMat = getCachedNpcMat(`npc_pack_${packColor}`, () =>
      new THREE.MeshStandardMaterial({ color: packColor, roughness: 0.78 }),
    );
    const pack = new THREE.Mesh(getBeveledBoxGeometry(0.24, 0.34, 0.14, 0.045, 0.025), packMat);
    pack.position.set(0, 0.42, -0.175);
    pack.castShadow = true;
    hipGroup.add(pack);
    const strapGeo = getBeveledBoxGeometry(0.032, 0.28, 0.24, 0.01, 0.005);
    for (const sx of [-0.085, 0.085]) {
      const strap = new THREE.Mesh(strapGeo, packMat);
      strap.position.set(sx, 0.49, -0.02);
      hipGroup.add(strap);
    }
  }

  const upperArmGeo = getLoftedAnatomyGeometry(
    'npc_upper_arm_v2',
    [
      { y: -0.25, rx: 0.044, rz: 0.046 },
      { y: -0.1, rx: 0.056, rz: 0.06, pecBulge: 0.006 },
      { y: 0, rx: 0.055, rz: 0.056 },
    ],
    12,
  );
  const lowerArmGeo = getLoftedAnatomyGeometry(
    'npc_forearm_v2',
    [
      { y: -0.21, rx: 0.028, rz: 0.034 },
      { y: -0.07, rx: 0.042, rz: 0.046, pecBulge: 0.004 },
      { y: 0, rx: 0.04, rz: 0.042 },
    ],
    12,
  );

  const buildArm = (side: -1 | 1) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.21, 0.56, 0);
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), shirtMat);
    deltoid.castShadow = true;
    shoulderPivot.add(deltoid);
    const upper = new THREE.Mesh(upperArmGeo, shirtMat);
    upper.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.01, 6, 12), shirtMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.24;
    shoulderPivot.add(upper, cuff);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.041, 10, 8), skinMat);
    elbow.position.y = -0.25;
    shoulderPivot.add(elbow);
    const forearmPivot = new THREE.Group();
    forearmPivot.position.y = -0.25;
    shoulderPivot.add(forearmPivot);
    const lower = new THREE.Mesh(lowerArmGeo, skinMat);
    lower.castShadow = true;
    // Shared-geometry Articulated 5-Finger Hand (palm + 4 fingers + opposable thumb!)
    const hand = buildSculptedHandGroup(side, skinMat, false);
    hand.position.set(0, -0.228, 0.008);
    forearmPivot.add(lower, hand);
    if (side === -1 && seed % 3 === 0) {
      const watch = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12), metalMat);
      watch.rotation.x = Math.PI / 2;
      watch.position.y = -0.18;
      forearmPivot.add(watch);
    }
    return { shoulderPivot, forearmPivot };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  hipGroup.add(leftArm.shoulderPivot, rightArm.shoulderPivot);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.64, 0);
  hipGroup.add(headGroup);

  const neckGeo = getLoftedAnatomyGeometry(
    'npc_neck_v2',
    [
      { y: 0.0, rx: 0.056, rz: 0.054 },
      { y: 0.06, rx: 0.048, rz: 0.05, zOffset: 0.004 },
      { y: 0.115, rx: 0.052, rz: 0.054, zOffset: 0.007 },
    ],
    12,
  );
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.castShadow = true;
  headGroup.add(neck);

  // Single Seamless Vertex-Sculpted Head (Jawline + Orbital Eye Sockets + Cheekbones + Chin)
  const cranium = new THREE.Mesh(getSculptedHeadGeometry(!isFemaleNpc, false), skinMat);
  cranium.position.y = 0.198;
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  headGroup.add(cranium);

  // Sculpted Anatomical Ears
  for (const ex of [-1, 1] as const) {
    const ear = new THREE.Mesh(getSculptedEarGeometry(ex), skinMat);
    ear.position.set(ex * 0.096, 0.192, -0.005);
    ear.rotation.z = ex * -0.1;
    headGroup.add(ear);
  }

  // Cohesive Sculpted 3D Nose (Bridge + Tip + Flared Nostrils)
  const nose = new THREE.Mesh(getSculptedNoseGeometry(!isFemaleNpc), skinMat);
  nose.position.set(0, 0.184, 0.104);
  nose.rotation.x = 0.12;
  headGroup.add(nose);

  // Wet Multi-Ring Iris Eyes nested in Orbital Sockets + Brows + Sculpted Lips
  const scleraMat = getCachedNpcMat('npc_sclera', () =>
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.08, clearcoat: 0.9 }),
  );
  const pupilMat = getCachedNpcMat('npc_iris_pupil', () =>
    new THREE.MeshPhysicalMaterial({
      map: npcPbr.irisMap,
      color: 0xdbeafe,
      roughness: 0.06,
      clearcoat: 1.0,
    }),
  );
  const browMat = getCachedNpcMat('npc_brow', () =>
    new THREE.MeshStandardMaterial({ color: 0x171412, roughness: 0.8 }),
  );
  const lipMat = getCachedNpcMat('npc_lip', () =>
    new THREE.MeshStandardMaterial({ color: 0x8d3a2e, roughness: 0.48 }),
  );
  for (const ex of [-0.035, 0.035]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0138, 10, 8), scleraMat);
    eye.scale.set(1.05, 0.85, 0.65);
    eye.position.set(ex, 0.203, 0.092);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), pupilMat);
    pupil.position.set(ex, 0.203, 0.099);
    pupil.rotation.y = Math.PI * 0.5;
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.025, 4, 6), browMat);
    brow.rotation.z = Math.PI / 2 + (ex < 0 ? 0.08 : -0.08);
    brow.position.set(ex, 0.224, 0.096);
    headGroup.add(eye, pupil, brow);
  }
  const mouth = new THREE.Mesh(getSculptedLipsGeometry(!isFemaleNpc), lipMat);
  mouth.position.set(0, 0.135, 0.097);
  headGroup.add(mouth);

  // Sculpted Hairstyles, Police Peaked Caps, Hardhats, Bandanas & Sunglasses
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.114, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hair.position.set(0, 0.208, -0.008);
  hair.scale.set(0.89, 1.06, 1.0);
  hair.castShadow = true;
  headGroup.add(hair);

  let npcPonytail: THREE.Group | undefined;
  if (roleHint === 'police') {
    const copCapMat = getCachedNpcMat('npc_cop_cap', () =>
      new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.48 }),
    );
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.106, 0.075, 16), copCapMat);
    crown.position.set(0, 0.278, 0);
    crown.castShadow = true;
    const visor = new THREE.Mesh(
      getContouredArmorPlateGeometry('npc_cop_visor', 0.155, 0.075, 0.014, 4.2),
      leatherMat,
    );
    visor.rotation.x = Math.PI * 0.42;
    visor.position.set(0, 0.242, 0.092);
    const copBadgeMat = getCachedNpcMat('npc_cop_gold', () =>
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 }),
    );
    const capBadge = new THREE.Mesh(
      getContouredArmorPlateGeometry('npc_cap_badge', 0.036, 0.044, 0.008, 3.0),
      copBadgeMat,
    );
    capBadge.position.set(0, 0.278, 0.112);
    headGroup.add(crown, visor, capBadge);
  } else if (roleHint === 'dockworker') {
    const hatMat = getCachedNpcMat('npc_hardhat', () =>
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.1 }),
    );
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.124, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hatMat,
    );
    dome.position.set(0, 0.222, 0);
    dome.castShadow = true;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.136, 0.016, 16), hatMat);
    brim.position.set(0, 0.226, 0.018);
    headGroup.add(dome, brim);
  } else if (roleHint === 'gang') {
    const bandMat = getCachedNpcMat(`npc_bandana_${bandanaColor}`, () =>
      new THREE.MeshStandardMaterial({ color: bandanaColor, roughness: 0.72 }),
    );
    const bandana = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.113, 0.056, 16), bandMat);
    bandana.position.set(0, 0.246, 0);
    headGroup.add(bandana);
  } else if (seed % 5 === 1) {
    const capColor = seed % 2 === 0 ? 0x0284c7 : 0xe11d48;
    const capMat = getCachedNpcMat(`npc_cap_${capColor}`, () =>
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.65 }),
    );
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.118, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      capMat,
    );
    capDome.position.set(0, 0.218, 0);
    capDome.castShadow = true;
    const capBrim = new THREE.Mesh(
      getContouredArmorPlateGeometry('npc_cap_brim', 0.145, 0.075, 0.012, 4.2),
      capMat,
    );
    capBrim.rotation.x = Math.PI * 0.44;
    capBrim.position.set(0, 0.23, 0.092);
    headGroup.add(capDome, capBrim);
  } else if (hasKurtaOrDress && seed % 2 === 0) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), hairMat);
    bun.position.set(0, 0.245, -0.115);
    bun.castShadow = true;
    headGroup.add(bun);
  } else {
    // Sculpted hair volume locks on crown (+ flowing breezy ponytail on select pedestrians)
    const npcHairLock = getSculptedHairLockGeometry('npc_crown_lock', 0.075, 0.032, 0.02);
    for (let i = -1; i <= 1; i++) {
      const lock = new THREE.Mesh(npcHairLock, hairMat);
      lock.position.set(i * 0.032, 0.312, 0.025);
      lock.rotation.set(-0.55, i * 0.16, i * -0.12);
      headGroup.add(lock);
    }
    if (isFemaleNpc) {
      npcPonytail = new THREE.Group();
      npcPonytail.position.set(0, 0.235, -0.105);
      const tail = new THREE.Mesh(
        getSculptedHairLockGeometry('npc_ponytail_lock', 0.22, 0.052, -0.042),
        hairMat,
      );
      npcPonytail.add(tail);
      headGroup.add(npcPonytail);
    }
  }

  // Wraparound Sculpted 3D Aviator / Street Sunglasses
  if (roleHint === 'police' || roleHint === 'gang' || seed % 3 === 1) {
    const shadeMat = getCachedNpcMat('npc_shades', () =>
      new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.82, roughness: 0.12 }),
    );
    for (const sx of [-0.037, 0.037]) {
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), shadeMat);
      lens.scale.set(1.12, 0.8, 0.4);
      lens.position.set(sx, 0.203, 0.102);
      headGroup.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), metalMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.208, 0.106);
    headGroup.add(bridge);
  }

  // Sculpted Curved 3D Mustache on select male civilians
  if (!hasKurtaOrDress && roleHint !== 'dockworker' && seed % 4 === 2) {
    for (const sx of [-1, 1] as const) {
      const stacheCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.15, 0.102),
        new THREE.Vector3(sx * 0.018, 0.148, 0.1),
        new THREE.Vector3(sx * 0.034, 0.142, 0.094),
      ]);
      const wing = new THREE.Mesh(new THREE.TubeGeometry(stacheCurve, 6, 0.0055, 5, false), hairMat);
      headGroup.add(wing);
    }
  }

  const shadow = createContactShadow(textures.contactShadow, 0.95, 0.95, 0.44);
  group.add(shadow);

  let npcWeapons: Partial<Record<WeaponId, THREE.Group>> | undefined;
  let npcMuzzle: THREE.Mesh | undefined;
  let npcGripPivot: THREE.Group | undefined;
  if (weaponKind && weaponKind !== 'fists') {
    npcGripPivot = new THREE.Group();
    npcGripPivot.position.set(0, -0.23, 0.01);
    npcGripPivot.rotation.x = Math.PI / 2;
    rightArm.forearmPivot.add(npcGripPivot);

    const wMesh = createWeaponMesh(weaponKind);
    wMesh.traverse((child) => {
      child.castShadow = false;
    });
    wMesh.visible = true;
    wMesh.position.set(0, 0, 0.015);
    npcGripPivot.add(wMesh);
    npcWeapons = { [weaponKind]: wMesh };
    npcMuzzle = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    const muzzleZ =
      weaponKind === 'shotgun' || weaponKind === 'rifle' ? 0.68 : weaponKind === 'smg' ? 0.36 : 0.28;
    npcMuzzle.position.set(0, 0.03, muzzleZ);
    npcMuzzle.visible = false;
    npcGripPivot.add(npcMuzzle);
  }

  const phoneMesh = new THREE.Group();
  const phoneBodyMat = getCachedNpcMat('npc_phone_body', () =>
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.78 }),
  );
  const phoneScreenMat = getCachedNpcMat('npc_phone_screen', () =>
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  const phoneBody = new THREE.Mesh(getSculptedPhoneGeometry(0.068, 0.135, 0.012), phoneBodyMat);
  const phoneScreen = new THREE.Mesh(getSculptedPhoneGeometry(0.056, 0.115, 0.005), phoneScreenMat);
  phoneScreen.position.z = 0.0055;
  phoneMesh.add(phoneBody, phoneScreen);
  phoneMesh.position.set(0, -0.23, 0.052);
  phoneMesh.visible = false;
  rightArm.forearmPivot.add(phoneMesh);

  const umbrellaGroup = new THREE.Group();
  const umbPalette = [0xf43f5e, 0x0ea5e9, 0xf59e0b, 0x8b5cf6, 0x10b981, 0x1e293b];
  const umbCol = umbPalette[seed % umbPalette.length];
  const umbHandleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.65 });
  const umbCanopyMat = new THREE.MeshStandardMaterial({
    color: umbCol,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const umbShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.88, 6), umbHandleMat);
  umbShaft.position.y = 0.44;
  const umbCanopy = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.22, 8, 1, true), umbCanopyMat);
  umbCanopy.position.y = 0.82;
  const umbTip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 6), umbHandleMat);
  umbTip.position.y = 0.96;
  umbrellaGroup.add(umbShaft, umbCanopy, umbTip);
  umbrellaGroup.position.set(0, -0.22, 0.03);
  umbrellaGroup.rotation.x = 0.72;
  umbrellaGroup.visible = false;
  rightArm.forearmPivot.add(umbrellaGroup);

  return {
    group,
    bodyPivot,
    hipGroup,
    leftThigh: leftLeg.thighPivot,
    leftShin: leftLeg.shinPivot,
    rightThigh: rightLeg.thighPivot,
    rightShin: rightLeg.shinPivot,
    leftShoulder: leftArm.shoulderPivot,
    leftForearm: leftArm.forearmPivot,
    rightShoulder: rightArm.shoulderPivot,
    rightForearm: rightArm.forearmPivot,
    handGripPivot: npcGripPivot,
    headGroup,
    ponytail: npcPonytail,
    clothHemPivot: npcClothHemPivot,
    scarfTailPivot: npcScarfTailPivot,
    weapons: npcWeapons,
    muzzleFlash: npcMuzzle,
    phoneMesh,
    umbrellaGroup,
    shadow,
  };
}

// 2. Sculpted Aerodynamic Vehicles + Indian Auto-Rickshaw (3-Wheeler)
export function createVehicleMesh(
  spec: VehicleSpec,
  textures: ProceduralTextureSet,
  _attachSpotlight = false,
): VehicleRig {
  const group = new THREE.Group();
  const bodyTilt = new THREE.Group();
  group.add(bodyTilt);

  const paintMat = new THREE.MeshStandardMaterial({
    color: spec.primaryColor,
    metalness: spec.kind === 'rickshaw' ? 0.45 : 0.78,
    roughness: spec.kind === 'rickshaw' ? 0.32 : 0.14,
    envMapIntensity: 1.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.accentColor,
    metalness: 0.72,
    roughness: 0.28,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x141820,
    metalness: 0.35,
    roughness: 0.74,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    metalness: 0.28,
    roughness: 0.06,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMapIntensity: 1.4,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.85,
    metalness: 0.1,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.12,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.38,
    metalness: 0.25,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    roughness: 0.92,
    metalness: 0.04,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.94,
    roughness: 0.14,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    metalness: 0.5,
    roughness: 0.3,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5dc,
    emissive: 0xffe4a0,
    emissiveIntensity: 0.9,
    roughness: 0.12,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.75,
    roughness: 0.18,
  });

  const w = spec.width;
  const len = spec.length;
  const isTruck =
    spec.kind === 'truck' ||
    spec.kind === 'swat_van' ||
    spec.kind === 'ambulance' ||
    spec.kind === 'firetruck' ||
    spec.kind === 'monster_truck' ||
    spec.kind === 'mafia_suv' ||
    spec.kind === 'desi_truck' ||
    spec.kind === 'thar_4x4' ||
    spec.kind === 'scorpio_police' ||
    spec.kind === 'tractor' ||
    spec.kind === 'harvester' ||
    spec.kind === 'freight_train' ||
    spec.kind === 'double_decker';
  const isPegassi = spec.kind === 'pegassi' || spec.kind === 'cheetah' || spec.kind === 'lowrider';
  const isConvertible = spec.kind === 'convertible' || spec.kind === 'golf_caddy';
  const isPatrol =
    spec.kind === 'patrol' ||
    spec.kind === 'swat_van' ||
    spec.kind === 'ambulance' ||
    spec.kind === 'firetruck' ||
    spec.kind === 'scorpio_police';
  const isRickshaw = spec.kind === 'rickshaw';
  const isBike =
    spec.kind === 'bike' ||
    spec.kind === 'pizza_boy' ||
    spec.kind === 'superbike' ||
    spec.kind === 'bullet_350' ||
    spec.kind === 'bmx';
  const isJetpack = spec.kind === 'jetpack';
  const isQuad = spec.kind === 'quad_bike';
  const isHarvester = spec.kind === 'harvester';
  const isFreightTrain = spec.kind === 'freight_train';
  const isDoubleDecker = spec.kind === 'double_decker';
  const isBoat = spec.kind === 'boat';
  const isJetski = spec.kind === 'jetski';
  const isAirboat = spec.kind === 'airboat';
  const isHeli = spec.kind === 'helicopter';
  const isSeaplane = spec.kind === 'seaplane';
  const isFighterJet = spec.kind === 'fighter_jet';
  const isSubmarine = spec.kind === 'submarine';
  const isRhino = spec.kind === 'rhino';

  const makeExhaustFlames = (offsets: Array<[number, number, number]>, scale = 1): THREE.Group => {
    const fg = new THREE.Group();
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (const [fx, fy, fz] of offsets) {
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.78 * scale, 10), outerMat);
      outer.rotation.x = -Math.PI / 2;
      outer.position.set(fx, fy, fz - 0.36 * scale);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.48 * scale, 8), innerMat);
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(fx, fy, fz - 0.24 * scale);
      fg.add(outer, inner);
    }
    fg.userData.outerMat = outerMat;
    fg.visible = false;
    bodyTilt.add(fg);
    return fg;
  };

  const neonMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.85,
  });
  let neonStrip: THREE.Mesh | undefined;

  if (isRhino) {
    // Heavy Armored Rhino Battle Tank with Rotating Turret (assigned to mainRotor) & 120mm Barrel
    const armorMat = new THREE.MeshStandardMaterial({
      color: spec.primaryColor,
      roughness: 0.62,
      metalness: 0.38,
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.96, len * 0.92), armorMat);
    hull.position.set(0, 0.88, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    const glacis = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.42, 0.95), trimMat);
    glacis.position.set(0, 0.86, len * 0.45);
    glacis.rotation.x = -0.52;
    bodyTilt.add(hull, glacis);

    for (const sx of [-w * 0.46, w * 0.46]) {
      const trackPod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, len * 0.98), chassisMat);
      trackPod.position.set(sx, 0.56, 0);
      trackPod.castShadow = true;
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, len * 0.94), armorMat);
      skirt.position.set(sx, 0.95, 0);
      bodyTilt.add(trackPod, skirt);
    }

    const turret = new THREE.Group();
    turret.position.set(0, 1.56, -0.15);
    const turretBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.76, 2.55), armorMat);
    turretBody.castShadow = true;
    const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.32, 10), trimMat);
    cupola.position.set(0.48, 0.5, -0.35);
    const gunMantlet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.58), trimMat);
    gunMantlet.position.set(0, 0.04, 1.38);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.65, 12), chromeMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.06, 3.1);
    barrel.castShadow = true;
    const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.42), chassisMat);
    muzzleBrake.position.set(0, 0.06, 4.92);
    turret.add(turretBody, cupola, gunMantlet, barrel, muzzleBrake);
    bodyTilt.add(turret);

    for (const hx of [-0.95, 0.95]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), headlightMat);
      hl.position.set(hx, 1.02, len * 0.48);
      bodyTilt.add(hl);
    }

    const makeBogie = (x: number, z: number) => {
      const p = new THREE.Group();
      p.position.set(x, 0.42, z);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.48, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      p.add(wheel);
      group.add(p);
      return p;
    };
    const frontLeftWheel = makeBogie(-w * 0.46, len * 0.34);
    const frontRightWheel = makeBogie(w * 0.46, len * 0.34);
    const rearLeftWheel = makeBogie(-w * 0.46, -len * 0.34);
    const rearRightWheel = makeBogie(w * 0.46, -len * 0.34);

    const shadow = createContactShadow(textures.contactShadow, w * 1.35, len * 1.22, 0.62);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel,
      frontRightWheel,
      rearLeftWheel,
      rearRightWheel,
      mainRotor: turret,
      paintMat: armorMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isJetpack) {
    // Area 69 Thruster Jetpack: twin brushed-metal turbine tanks + control grips + flames
    for (const tx of [-0.21, 0.21]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.68, 14), paintMat);
      tank.position.set(tx, 1.15, -0.2);
      tank.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), trimMat);
      cap.position.set(tx, 1.49, -0.2);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.18, 12), chassisMat);
      nozzle.position.set(tx, 0.76, -0.2);
      const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.44), chromeMat);
      armBar.position.set(tx * 1.35, 1.08, 0.02);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), trimMat);
      grip.position.set(tx * 1.35, 1.12, 0.22);
      bodyTilt.add(tank, cap, nozzle, armBar, grip);
    }
    const crossBrace = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.12), chassisMat);
    crossBrace.position.set(0, 1.24, -0.15);
    const packLight = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), headlightMat);
    packLight.position.set(0, 1.35, -0.32);
    bodyTilt.add(crossBrace, packLight);

    const exhaustFlames = makeExhaustFlames(
      [
        [-0.21, 0.66, -0.2],
        [0.21, 0.66, -0.2],
      ],
      0.58,
    );
    exhaustFlames.rotation.x = Math.PI / 2;
    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, 0.9, 0.9, 0.45);
    group.add(shadow);
    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      exhaustFlames,
      exhaustOuterMat: exhaustFlames.userData.outerMat as THREE.MeshBasicMaterial | undefined,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isQuad) {
    // Rugged 4-Wheel Trail Quad ATV
    const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.34, len * 0.76), paintMat);
    body.position.set(0, 0.64, 0);
    body.castShadow = true;
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.24, 0.56), paintMat);
    cowl.position.set(0, 0.84, 0.55);
    cowl.rotation.x = -0.28;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.88), interiorMat);
    seat.position.set(0, 0.86, -0.28);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.06, 0.48);
    const bullbar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, 0.22, 0.14), chromeMat);
    bullbar.position.set(0, 0.56, len * 0.46);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), headlightMat);
    hl.position.set(0, 0.88, len * 0.44);
    bodyTilt.add(body, cowl, seat, bar, bullbar, hl);

    const makeQuadWheel = (x: number, z: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.32, z);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.11, 10, 16), tireMat);
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 10), rimMat);
      rim.rotation.z = Math.PI / 2;
      pivot.add(tire, rim);
      group.add(pivot);
      return pivot;
    };
    const frontLeftWheel = makeQuadWheel(-w * 0.46, len * 0.34);
    const frontRightWheel = makeQuadWheel(w * 0.46, len * 0.34);
    const rearLeftWheel = makeQuadWheel(-w * 0.46, -len * 0.34);
    const rearRightWheel = makeQuadWheel(w * 0.46, -len * 0.34);
    const exhaustFlames = makeExhaustFlames([[0.22, 0.52, -len * 0.46]], 0.75);
    const shadow = createContactShadow(textures.contactShadow, w * 1.3, len * 1.2, 0.52);
    group.add(shadow);
    return {
      group,
      bodyTilt,
      frontLeftWheel,
      frontRightWheel,
      rearLeftWheel,
      rearRightWheel,
      exhaustFlames,
      exhaustOuterMat: exhaustFlames.userData.outerMat as THREE.MeshBasicMaterial | undefined,
      paintMat,
      rimMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isBike && spec.kind === 'bmx') {
    // Authentic Ultra-3D Modern Indian Hero Ranger MTB Gear Cycle (no fairing, visor, or exhaust pipes!)
    const goldBellMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.88 });
    const saddleMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
    const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    // Helper: tubular metal frame member between two points
    const addTube = (
      ax: number, ay: number, az: number,
      bx: number, by: number, bz: number,
      r: number,
      mat: THREE.Material,
    ) => {
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const dist = Math.hypot(dx, dy, dz);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dist, 8), mat);
      t.position.set((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5);
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      t.castShadow = true;
      bodyTilt.add(t);
    };

    // Tubular diamond frame: head tube, top tube, down tube, seat tube, seatpost
    addTube(0, 0.74, 0.46, 0, 0.90, 0.41, 0.026, paintMat); // head tube
    addTube(0, 0.86, 0.42, 0, 0.78, -0.22, 0.022, paintMat); // top tube (sloped MTB)
    addTube(0, 0.76, 0.44, 0, 0.36, -0.10, 0.026, paintMat); // down tube
    addTube(0, 0.36, -0.10, 0, 0.82, -0.23, 0.022, paintMat); // seat tube
    addTube(0, 0.80, -0.23, 0, 0.96, -0.27, 0.014, chromeMat); // seatpost
    // Twin seatstays & chainstays to rear axle (z = -0.68, y = 0.36)
    for (const sx of [-0.07, 0.07]) {
      addTube(sx * 0.3, 0.76, -0.22, sx, 0.36, -0.68, 0.012, paintMat); // seatstay
      addTube(sx * 0.5, 0.36, -0.10, sx, 0.36, -0.68, 0.013, paintMat); // chainstay
      // Front telescopic suspension fork to front axle (z = 0.68, y = 0.36)
      addTube(sx, 0.78, 0.44, sx, 0.36, 0.68, 0.016, chassisMat);
      addTube(sx, 0.78, 0.44, sx, 0.60, 0.54, 0.022, paintMat);
    }
    // Contoured sports MTB saddle
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.30), saddleMat);
    saddle.position.set(0, 0.98, -0.28);
    saddle.rotation.x = 0.06;
    bodyTilt.add(saddle);

    // Stem + MTB riser handlebar + rubber grips + brake levers + shiny brass bell + LED lamp
    addTube(0, 0.90, 0.41, 0, 1.02, 0.43, 0.016, chassisMat);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 8), chassisMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.03, 0.43);
    bodyTilt.add(bar);
    for (const sx of [-1, 1]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.13, 8), saddleMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(sx * 0.28, 1.03, 0.43);
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.012, 0.015), chromeMat);
      lever.position.set(sx * 0.20, 1.01, 0.47);
      bodyTilt.add(grip, lever);
    }
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), goldBellMat);
    bell.position.set(-0.11, 1.055, 0.43);
    bodyTilt.add(bell);

    // Crankset chainring + twin crank arms + pedals + chain line
    const chainRing = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.018, 14), chromeMat);
    chainRing.rotation.z = Math.PI / 2;
    chainRing.position.set(-0.075, 0.36, -0.10);
    bodyTilt.add(chainRing);
    for (const [sx, dy] of [[-1, 0.14], [1, -0.14]] as const) {
      addTube(sx * 0.08, 0.36, -0.10, sx * 0.09, 0.36 + dy, -0.10, 0.010, chromeMat);
      const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.025, 0.075), saddleMat);
      pedal.position.set(sx * 0.13, 0.36 + dy, -0.10);
      bodyTilt.add(pedal);
    }
    addTube(-0.075, 0.42, -0.10, -0.07, 0.39, -0.68, 0.006, chassisMat);

    // Rear steel Indian carrier rack + curved front & rear mudguards + kickstand
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.38), chassisMat);
    rack.position.set(0, 0.78, -0.62);
    bodyTilt.add(rack);
    addTube(-0.07, 0.77, -0.78, -0.07, 0.38, -0.68, 0.008, chassisMat);
    addTube(0.07, 0.77, -0.78, 0.07, 0.38, -0.68, 0.008, chassisMat);
    addTube(0.07, 0.36, -0.42, 0.18, 0.03, -0.52, 0.009, chassisMat); // kickstand
    for (const wz of [-0.68, 0.68]) {
      const mud = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.022, 6, 16, Math.PI * 0.65), chassisMat);
      mud.rotation.y = Math.PI / 2;
      mud.rotation.z = Math.PI * 0.18;
      mud.position.set(0, 0.36, wz);
      bodyTilt.add(mud);
    }
    // Compact front LED headlamp & rear red reflector
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.07, 10), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.94, 0.50);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.03), reflectorMat);
    tl.position.set(0, 0.78, -0.82);
    bodyTilt.add(hl, tl);

    neonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 1.35), neonMat);
    neonStrip.position.set(0, 0.025, 0);
    neonStrip.visible = false;
    group.add(neonStrip);

    // Slim 26-inch spoked bicycle wheels with hubs & disc rotors
    const spokeGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.64, 4);
    const makeCycleWheel = (z: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.36, z);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.032, 10, 24), tireMat);
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.012, 8, 24), rimMat);
      rim.rotation.y = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.10, 10), chromeMat);
      hub.rotation.z = Math.PI / 2;
      pivot.add(tire, rim, hub);
      for (let s = 0; s < 6; s++) {
        const sp = new THREE.Mesh(spokeGeo, chromeMat);
        sp.rotation.x = (s / 6) * Math.PI;
        pivot.add(sp);
      }
      group.add(pivot);
      return pivot;
    };
    const frontLeftWheel = makeCycleWheel(0.68);
    const frontRightWheel = makeCycleWheel(0.68);
    frontRightWheel.visible = false;
    const rearLeftWheel = makeCycleWheel(-0.68);
    const rearRightWheel = makeCycleWheel(-0.68);
    rearRightWheel.visible = false;

    const headlightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfff5d6,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const headlightBeamGroup = new THREE.Group();
    headlightBeamGroup.visible = false;
    const beamCone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 5.2, 12, 1, true), headlightBeamMat);
    beamCone.rotation.x = -Math.PI / 2 + 0.1;
    beamCone.position.set(0, 0.56, 3.1);
    headlightBeamGroup.add(beamCone);
    bodyTilt.add(headlightBeamGroup);

    const exhaustFlames = makeExhaustFlames([[0, -10, 0]], 0.001);
    exhaustFlames.visible = false;
    const shadow = createContactShadow(textures.contactShadow, 0.52, 1.85, 0.42);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel,
      frontRightWheel,
      rearLeftWheel,
      rearRightWheel,
      exhaustFlames,
      paintMat,
      rimMat,
      taillightMat,
      headlightMat,
      neonStrip,
      neonMat,
      headlightBeamGroup,
      headlightBeamMat,
      shadow,
    };
  }

  if (isBike) {
    // Sculpted Motorcycle or Pizza Boy Scooter
    const isPizza = spec.kind === 'pizza_boy';
    const isBmx = false;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(isBmx ? 0.08 : 0.28, isBmx ? 0.08 : 0.34, len * 0.65),
      isBmx ? paintMat : chassisMat,
    );
    frame.position.set(0, isBmx ? 0.68 : 0.56, 0);
    frame.castShadow = true;
    bodyTilt.add(frame);

    if (isBmx) {
      const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8), paintMat);
      downTube.rotation.x = 0.85;
      downTube.position.set(0, 0.52, 0.28);
      const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 8), paintMat);
      seatTube.rotation.x = -0.22;
      seatTube.position.set(0, 0.56, -0.24);
      const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), chromeMat);
      crank.rotation.z = Math.PI / 2;
      crank.position.set(0, 0.34, -0.14);
      bodyTilt.add(downTube, seatTube, crank);
    } else if (isPizza) {
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.65, 0.18), paintMat);
      shield.position.set(0, 0.72, 0.65);
      shield.rotation.x = -0.18;
      const pizzaBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.42, 0.54),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }),
      );
      pizzaBox.position.set(0, 1.02, -0.68);
      pizzaBox.castShadow = true;
      bodyTilt.add(shield, pizzaBox);
    } else {
      const fuelTank = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), paintMat);
      fuelTank.scale.set(0.88, 0.72, 1.45);
      fuelTank.position.set(0, 0.86, 0.25);
      fuelTank.castShadow = true;
      bodyTilt.add(fuelTank);
    }

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.78), interiorMat);
    seat.position.set(0, 0.78, -0.35);
    seat.rotation.x = 0.08;
    bodyTilt.add(seat);

    if (spec.kind === 'bullet_350') {
      const roundLampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 12), chromeMat);
      roundLampHousing.rotation.x = Math.PI / 2;
      roundLampHousing.position.set(0, 0.86, 0.88);
      const tankBadge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.36), trimMat);
      tankBadge.position.set(0, 0.9, 0.25);
      const longSilencer = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.25, 8), chromeMat);
      longSilencer.rotation.x = Math.PI / 2;
      longSilencer.position.set(0.22, 0.36, -0.35);
      bodyTilt.add(roundLampHousing, tankBadge, longSilencer);
    } else {
      const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.45), paintMat);
      fairing.position.set(0, 0.86, 0.74);
      fairing.rotation.x = -0.35;
      fairing.castShadow = true;
      bodyTilt.add(fairing);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.05), glassMat);
      visor.position.set(0, 1.04, 0.72);
      visor.rotation.x = -0.55;
      bodyTilt.add(visor);
    }

    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), chromeMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 0.96, 0.55);
    bodyTilt.add(handleBar);

    for (const sx of [-0.12, 0.12]) {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8), chromeMat);
      fork.position.set(sx, 0.62, 0.74);
      fork.rotation.x = -0.32;
      bodyTilt.add(fork);

      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.82, 8), chromeMat);
      pipe.rotation.x = Math.PI / 2 + 0.12;
      pipe.position.set(sx * 1.4, 0.36, -0.45);
      bodyTilt.add(pipe);
    }

    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), headlightMat);
    hl.position.set(0, 0.84, 0.96);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), taillightMat);
    tl.position.set(0, 0.82, -0.84);
    bodyTilt.add(hl, tl);

    neonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 1.45), neonMat);
    neonStrip.position.set(0, 0.03, 0);
    neonStrip.visible = false;
    group.add(neonStrip);

    const makeBikeWheel = (z: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.34, z);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.09, 10, 20), tireMat);
      tire.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), rimMat);
      rim.rotation.z = Math.PI / 2;
      pivot.add(tire, rim);
      group.add(pivot);
      return pivot;
    };
    const frontLeftWheel = makeBikeWheel(0.82);
    const frontRightWheel = makeBikeWheel(0.82);
    frontRightWheel.visible = false;
    const rearLeftWheel = makeBikeWheel(-0.78);
    const rearRightWheel = makeBikeWheel(-0.78);
    rearRightWheel.visible = false;

    const headlightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfff5d6,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const headlightBeamGroup = new THREE.Group();
    headlightBeamGroup.visible = false;
    const beamCone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 9.2, 16, 1, true), headlightBeamMat);
    beamCone.rotation.x = -Math.PI / 2 + 0.08;
    beamCone.position.set(0, 0.48, 5.5);
    headlightBeamGroup.add(beamCone);
    bodyTilt.add(headlightBeamGroup);

    const exhaustFlames = makeExhaustFlames(
      [
        [-0.17, 0.38, -0.88],
        [0.17, 0.38, -0.88],
      ],
      0.8,
    );

    const shadow = createContactShadow(textures.contactShadow, 0.85, 2.1, 0.52);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel,
      frontRightWheel,
      rearLeftWheel,
      rearRightWheel,
      exhaustFlames,
      paintMat,
      taillightMat,
      headlightMat,
      neonStrip,
      neonMat,
      headlightBeamGroup,
      headlightBeamMat,
      shadow,
    };
  }

  if (isJetski) {
    // SeaShark Agile Personal Watercraft
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.42, 2.55), paintMat);
    hull.position.set(0, 0.26, 0);
    hull.castShadow = true;
    const prow = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.05, 4), paintMat);
    prow.rotation.y = Math.PI / 4;
    prow.rotation.x = Math.PI / 2;
    prow.scale.set(1, 0.52, 1);
    prow.position.set(0, 0.32, 1.55);
    const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 2.35), trimMat);
    deckTrim.position.set(0, 0.44, -0.05);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 1.12), interiorMat);
    seat.position.set(0, 0.62, -0.25);
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.55), trimMat);
    cowl.position.set(0, 0.68, 0.55);
    cowl.rotation.x = -0.38;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.88, 0.42);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), headlightMat);
    hl.position.set(0, 0.58, 1.18);
    bodyTilt.add(hull, prow, deckTrim, seat, cowl, bar, hl);

    const exhaustFlames = makeExhaustFlames([[0, 0.34, -1.32]], 0.9);
    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, 1.15, 2.8, 0.35);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      exhaustFlames,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isAirboat) {
    // Everglades / Grassrivers Flat-Hull Swamp Airboat with Rear Wire Cage & Fan
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.44, 4.35), paintMat);
    hull.position.set(0, 0.28, 0);
    hull.castShadow = true;
    const bowRamp = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.24, 1.05), trimMat);
    bowRamp.position.set(0, 0.44, 2.35);
    bowRamp.rotation.x = -0.32;
    const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 3.85), chassisMat);
    deckFloor.position.set(0, 0.52, -0.05);

    // Raised Pilot Frame & Seat
    const pilotRig = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.85), chassisMat);
    pilotRig.position.set(0, 0.82, 0.35);
    const pilotSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.56), interiorMat);
    pilotSeat.position.set(0, 1.18, 0.3);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 8), chromeMat);
    stick.position.set(-0.36, 1.25, 0.62);
    stick.rotation.x = 0.25;

    // Rear Fan Shroud Ring + Twin Rudder Fins + Spinning Air Propeller (mainRotor)
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.06, 8, 22), chromeMat);
    shroud.position.set(0, 1.48, -1.65);
    for (const rx of [-0.46, 0.46]) {
      const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.58), trimMat);
      rudder.position.set(rx, 1.45, -2.05);
      bodyTilt.add(rudder);
    }
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 1.48, -1.6);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 10), chassisMat);
    hub.rotation.x = Math.PI / 2;
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 0.04), trimMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.72, 0.04), trimMat);
    mainRotor.add(hub, blade1, blade2);

    for (const hx of [-0.72, 0.72]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), headlightMat);
      hl.position.set(hx, 0.66, 2.38);
      bodyTilt.add(hl);
    }

    bodyTilt.add(hull, bowRamp, deckFloor, pilotRig, pilotSeat, stick, shroud, mainRotor);
    const exhaustFlames = makeExhaustFlames(
      [
        [-0.36, 0.92, -1.45],
        [0.36, 0.92, -1.45],
      ],
      0.95,
    );
    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, 2.6, 4.9, 0.4);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      mainRotor,
      exhaustFlames,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isSeaplane) {
    // Vice Skimmer Amphibious Bush Seaplane
    const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.24, 5.2), paintMat);
    fuselage.position.set(0, 1.48, -0.15);
    fuselage.castShadow = true;
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.68, 1.05, 12), trimMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.44, 2.85);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.58, 0.72), glassMat);
    windshield.position.set(0, 1.98, 1.35);
    windshield.rotation.x = 0.46;
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.24, 1.95), paintMat);
    cabinRoof.position.set(0, 2.18, 0.22);

    // High-Wing Aerofoil + Wingtip Pontoons & Nav Lights
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 1.55), paintMat);
    wing.position.set(0, 2.32, 0.42);
    wing.castShadow = true;
    const wingStripe = new THREE.Mesh(new THREE.BoxGeometry(9.66, 0.08, 0.36), trimMat);
    wingStripe.position.set(0, 2.38, 0.2);

    const navRed = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8 }),
    );
    navRed.position.set(-4.82, 2.34, 0.42);
    const navGreen = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.8 }),
    );
    navGreen.position.set(4.82, 2.34, 0.42);

    // Twin Amphibious Float Pontoons + Struts (so it lands smoothly on water AND Escobar tarmac)
    for (const sx of [-1.25, 1.25]) {
      const pontoon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 4.7), chromeMat);
      pontoon.position.set(sx, 0.28, 0.5);
      pontoon.castShadow = true;
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 6), trimMat);
      bow.rotation.x = Math.PI / 2;
      bow.position.set(sx, 0.32, 3.15);
      for (const sz of [-0.6, 1.1]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.05, 8), chassisMat);
        strut.position.set(sx * 0.72, 0.84, sz);
        strut.rotation.z = sx < 0 ? -0.38 : 0.38;
        bodyTilt.add(strut);
      }
      bodyTilt.add(pontoon, bow);
    }

    // Tail Empennage
    const vStab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.38, 1.05), trimMat);
    vStab.position.set(0, 2.28, -2.55);
    vStab.rotation.x = -0.25;
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.75), paintMat);
    hStab.position.set(0, 1.72, -2.6);

    // Nose 2-Blade Propeller (reusing mainRotor so engine spins it cleanly!)
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 1.45, 3.44);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 10), chromeMat);
    spinner.rotation.x = Math.PI / 2;
    const propBlade = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.04), chassisMat);
    const propTipL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.05), trimMat);
    propTipL.position.x = -1.12;
    const propTipR = propTipL.clone();
    propTipR.position.x = 1.12;
    mainRotor.add(spinner, propBlade, propTipL, propTipR);

    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), headlightMat);
    hl.position.set(0, 1.1, 2.9);

    bodyTilt.add(
      fuselage,
      nose,
      windshield,
      cabinRoof,
      wing,
      wingStripe,
      navRed,
      navGreen,
      vStab,
      hStab,
      mainRotor,
      hl,
    );

    const exhaustFlames = makeExhaustFlames(
      [
        [-0.45, 1.2, 1.9],
        [0.45, 1.2, 1.9],
      ],
      1.1,
    );

    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, 3.6, 5.8, 0.42);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      mainRotor,
      exhaustFlames,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isFighterJet) {
    // Tejas / Hydra Supersonic Fighter Jet
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 6.2, 14), paintMat);
    hull.rotation.x = Math.PI / 2;
    hull.position.set(0, 1.38, 0);
    hull.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.9, 14), trimMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.38, 4.0);
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      glassMat,
    );
    canopy.scale.set(0.85, 0.9, 2.2);
    canopy.position.set(0, 1.78, 1.45);
    const deltaWing = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.12, 2.8), paintMat);
    deltaWing.position.set(0, 1.28, -0.45);
    deltaWing.castShadow = true;
    const wingTipTrim = new THREE.Mesh(new THREE.BoxGeometry(8.86, 0.14, 0.42), trimMat);
    wingTipTrim.position.set(0, 1.29, -1.65);
    for (const tx of [-0.52, 0.52]) {
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 1.25), trimMat);
      tailFin.position.set(tx, 2.22, -2.55);
      tailFin.rotation.z = tx < 0 ? 0.22 : -0.22;
      tailFin.rotation.x = -0.25;
      bodyTilt.add(tailFin);

      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8), chassisMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(tx * 4.2, 1.12, -0.35);
      bodyTilt.add(pod);
    }
    const afterburner = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.72, 14), chassisMat);
    afterburner.rotation.x = Math.PI / 2;
    afterburner.position.set(0, 1.38, -3.35);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), headlightMat);
    hl.position.set(0, 0.98, 2.8);
    // Retracted tricycle gear
    for (const gx of [-1.1, 1.1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 10), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.36, -0.8);
      bodyTilt.add(wheel);
    }
    const fGear = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10), tireMat);
    fGear.rotation.z = Math.PI / 2;
    fGear.position.set(0, 0.34, 2.2);
    bodyTilt.add(hull, nose, canopy, deltaWing, wingTipTrim, afterburner, hl, fGear);

    const exhaustFlames = makeExhaustFlames([[0, 1.38, -3.72]], 2.1);
    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, 4.2, 6.8, 0.44);
    group.add(shadow);
    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      exhaustFlames,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isSubmarine) {
    // Deep-Sea Mini Research & Assault Submarine
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.86, 3.8, 10, 18), paintMat);
    hull.rotation.x = Math.PI / 2;
    hull.position.set(0, 0.92, -0.2);
    hull.castShadow = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.74, 14, 12), glassMat);
    dome.position.set(0, 0.95, 2.05);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.92, 1.45), trimMat);
    tower.position.set(0, 1.92, 0.15);
    const periscope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8), chromeMat);
    periscope.position.set(0, 2.55, 0.35);
    const diveFin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.56), trimMat);
    diveFin.position.set(0, 0.92, 0.45);
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 0.92, -2.9);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.04), chromeMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.04), chromeMat);
    mainRotor.add(b1, b2);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), headlightMat);
    hl.position.set(0, 0.42, 2.2);
    bodyTilt.add(hull, dome, tower, periscope, diveFin, mainRotor, hl);
    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, 2.2, 5.2, 0.35);
    group.add(shadow);
    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      mainRotor,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isBoat) {
    // Drivable Vice Marlin Speedboat
    const boatShape = new THREE.Shape();
    boatShape.moveTo(-len * 0.5, 0.1);
    boatShape.lineTo(len * 0.3, 0.1);
    boatShape.quadraticCurveTo(len * 0.55, 0.45, len * 0.58, 1.32);
    boatShape.lineTo(-len * 0.5, 1.24);
    boatShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(boatShape, {
      depth: w * 0.9,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.12,
      bevelSegments: 3,
    });
    hullGeo.translate(0, 0, -w * 0.45);
    hullGeo.rotateY(-Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, paintMat);
    hull.castShadow = true;
    bodyTilt.add(hull);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.2, len * 0.85), trimMat);
    stripe.position.set(0, 0.85, 0);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.65, 0.08), glassMat);
    windshield.position.set(0, 1.45, 0.8);
    windshield.rotation.x = -0.58;
    const helmSeat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.48, 0.6), interiorMat);
    helmSeat.position.set(0, 1.0, -0.4);
    const motor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.55), chassisMat);
    motor.position.set(0, 0.9, -len * 0.52);
    bodyTilt.add(stripe, windshield, helmSeat, motor);

    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), headlightMat);
    hl.position.set(0, 1.2, len * 0.52);
    bodyTilt.add(hl);

    // Dummy hidden wheel pivots so steering/wheel animation loop stays uniform without branches
    const makeEmptyWheel = () => {
      const p = new THREE.Group();
      const m = new THREE.Group();
      p.add(m);
      return p;
    };
    const shadow = createContactShadow(textures.contactShadow, w * 1.4, len * 1.2, 0.35);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  if (isHeli) {
    // Sleek Vice Maverick Twin-Skid Helicopter (GTA V Trailer Skyline Chopper)
    const fuselage = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 14), paintMat);
    fuselage.scale.set(0.95, 0.92, 1.95);
    fuselage.position.set(0, 1.55, 0.35);
    fuselage.castShadow = true;
    bodyTilt.add(fuselage);

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(1.06, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      glassMat,
    );
    canopy.scale.set(0.92, 0.96, 1.48);
    canopy.rotation.x = Math.PI * 0.36;
    canopy.position.set(0, 1.68, 1.25);
    bodyTilt.add(canopy);

    // Interior cockpit seat so visible pilot sits cleanly inside
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.85), interiorMat);
    seat.position.set(0, 0.95, 0.65);
    bodyTilt.add(seat);

    // Twin Steel Landing Skids
    for (const sx of [-1.02, 1.02]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.2, 10), chromeMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.08, 0.25);
      skid.castShadow = true;
      bodyTilt.add(skid);
      for (const sz of [-0.95, 1.1]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), chassisMat);
        strut.position.set(sx * 0.82, 0.45, sz);
        strut.rotation.z = sx < 0 ? -0.35 : 0.35;
        bodyTilt.add(strut);
      }
    }

    // Turbine Housing + Accent Stripe
    const turbine = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 2.25), chassisMat);
    turbine.position.set(0, 2.55, -0.35);
    turbine.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 2.8), trimMat);
    stripe.position.set(0, 1.48, 0.1);
    bodyTilt.add(turbine, stripe);

    // Tail Boom + Vertical Fin + Stabilizers
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 4.4, 12), paintMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 1.62, -3.15);
    boom.castShadow = true;
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.72), trimMat);
    tailFin.position.set(0, 2.1, -5.05);
    tailFin.rotation.x = -0.32;
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.42), chassisMat);
    hStab.position.set(0, 1.65, -4.45);
    bodyTilt.add(boom, tailFin, hStab);

    // 4-Blade Main Rotor
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.05, 0.15);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.45, 10), chromeMat);
    mast.position.y = -0.15;
    mainRotor.add(mast);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 3.6), chassisMat);
      blade.rotation.y = ang;
      blade.position.set(Math.sin(ang) * 1.85, 0.05, Math.cos(ang) * 1.85);
      blade.castShadow = true;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.32), trimMat);
      tip.rotation.y = ang;
      tip.position.set(Math.sin(ang) * 3.55, 0.05, Math.cos(ang) * 3.55);
      mainRotor.add(blade, tip);
    }
    bodyTilt.add(mainRotor);

    // 2-Blade Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.22, 2.22, -5.05);
    for (let i = 0; i < 2; i++) {
      const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.12), trimMat);
      tBlade.rotation.x = (i * Math.PI) / 2;
      tailRotor.add(tBlade);
    }
    bodyTilt.add(tailRotor);

    // Nose Searchlight
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), headlightMat);
    hl.position.set(0, 0.95, 2.25);
    bodyTilt.add(hl);

    const makeEmptyWheel = () => new THREE.Group();
    const shadow = createContactShadow(textures.contactShadow, w * 1.4, len * 1.25, 0.45);
    group.add(shadow);

    return {
      group,
      bodyTilt,
      frontLeftWheel: makeEmptyWheel(),
      frontRightWheel: makeEmptyWheel(),
      rearLeftWheel: makeEmptyWheel(),
      rearRightWheel: makeEmptyWheel(),
      mainRotor,
      tailRotor,
      paintMat,
      taillightMat,
      headlightMat,
      shadow,
    };
  }

  const halfL = len * 0.5;
  const bodyShape = new THREE.Shape();

  if (isRickshaw) {
    // Classic Indian Green & Yellow Auto-Rickshaw Body
    bodyShape.moveTo(-halfL, 0.3);
    bodyShape.lineTo(halfL - 0.12, 0.3);
    bodyShape.quadraticCurveTo(halfL + 0.08, 0.58, halfL - 0.25, 1.06);
    bodyShape.lineTo(halfL * 0.44, 1.06);
    bodyShape.lineTo(halfL * 0.36, 0.65);
    bodyShape.lineTo(-halfL + 0.25, 0.65);
    bodyShape.lineTo(-halfL, 1.12);
    bodyShape.closePath();
  } else if (isPegassi) {
    bodyShape.moveTo(-halfL, 0.28);
    bodyShape.lineTo(halfL - 0.32, 0.26);
    bodyShape.quadraticCurveTo(halfL + 0.08, 0.44, halfL - 0.14, 0.72);
    bodyShape.lineTo(halfL * 0.34, 0.84);
    bodyShape.lineTo(halfL * 0.26, 0.74);
    bodyShape.lineTo(-halfL * 0.36, 0.74);
    bodyShape.quadraticCurveTo(-halfL * 0.74, 0.9, -halfL, 0.88);
    bodyShape.closePath();
  } else if (isTruck) {
    bodyShape.moveTo(-halfL, 0.42);
    bodyShape.lineTo(halfL, 0.42);
    bodyShape.lineTo(halfL - 0.08, 1.06);
    bodyShape.lineTo(halfL * 0.4, 1.12);
    bodyShape.lineTo(halfL * 0.34, 0.96);
    bodyShape.lineTo(-halfL * 0.36, 0.96);
    bodyShape.lineTo(-halfL * 0.4, 1.12);
    bodyShape.lineTo(-halfL, 1.12);
    bodyShape.closePath();
  } else {
    bodyShape.moveTo(-halfL, 0.3);
    bodyShape.lineTo(halfL - 0.1, 0.3);
    bodyShape.quadraticCurveTo(halfL + 0.06, 0.54, halfL - 0.15, 0.8);
    bodyShape.lineTo(halfL * 0.38, 0.88);
    bodyShape.lineTo(halfL * 0.28, 0.76);
    bodyShape.lineTo(-halfL * 0.42, 0.76);
    bodyShape.lineTo(-halfL * 0.65, 0.92);
    bodyShape.lineTo(-halfL, 0.88);
    bodyShape.closePath();
  }

  const hullGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: w * 0.88,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 4,
  });
  hullGeo.translate(0, 0, -w * 0.44);
  hullGeo.rotateY(-Math.PI / 2);
  const hullMesh = new THREE.Mesh(hullGeo, paintMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  bodyTilt.add(hullMesh);

  let steeringWheel: THREE.Object3D | undefined;
  if (isRickshaw) {
    // Curved Extruded Arched Canopy Top + Rear Canvas Flap
    const canopyShape = new THREE.Shape();
    canopyShape.moveTo(-len * 0.33, 0);
    canopyShape.lineTo(len * 0.25, 0);
    canopyShape.quadraticCurveTo(len * 0.22, 0.22, len * 0.08, 0.27);
    canopyShape.quadraticCurveTo(-len * 0.12, 0.3, -len * 0.31, 0.2);
    canopyShape.closePath();
    const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
      depth: w * 0.88,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 3,
    });
    canopyGeo.translate(0, 0, -w * 0.44);
    canopyGeo.rotateY(-Math.PI / 2);
    const canopyTop = new THREE.Mesh(canopyGeo, trimMat);
    canopyTop.position.set(0, 1.58, -0.14);
    canopyTop.castShadow = true;
    bodyTilt.add(canopyTop);

    for (const px of [-w * 0.44, w * 0.44]) {
      for (const pz of [0.22, -len * 0.44]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 10), chassisMat);
        pillar.position.set(px, 1.24, pz);
        bodyTilt.add(pillar);
      }
    }
    const windshield = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.84, 0.52, 0.05, 0.04, 0.014),
      glassMat,
    );
    windshield.position.set(0, 1.32, 0.46);
    windshield.rotation.x = -0.22;
    const mudguard = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.05, 8, 14, Math.PI * 0.8),
      paintMat,
    );
    mudguard.rotation.y = Math.PI / 2;
    mudguard.rotation.z = Math.PI * 0.1;
    mudguard.position.set(0, 0.3, len * 0.31);
    const rBumperBar = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.94, 0.11, 0.14, 0.03, 0.016),
      chromeMat,
    );
    rBumperBar.position.set(0, 0.36, -halfL - 0.04);
    bodyTilt.add(windshield, mudguard, rBumperBar);

    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 10), chromeMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 1.05, 0.62);
    const speedoPod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 10), interiorMat);
    speedoPod.rotation.x = -0.4;
    speedoPod.position.set(0, 1.08, 0.66);
    bodyTilt.add(handleBar, speedoPod);

    const rearBench = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.78, 0.26, 0.52, 0.06, 0.028),
      interiorMat,
    );
    rearBench.position.set(0, 0.75, -0.62);
    const rearBackrest = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.76, 0.42, 0.12, 0.04, 0.02),
      interiorMat,
    );
    rearBackrest.position.set(0, 0.98, -0.84);
    const driverSeat = new THREE.Mesh(
      createBeveledBoxGeo(0.44, 0.22, 0.4, 0.06, 0.025),
      interiorMat,
    );
    driverSeat.position.set(0, 0.74, 0.15);
    bodyTilt.add(rearBench, rearBackrest, driverSeat);
  } else {
    // Sculpted Lower Aero Splitter + Beveled Front & Rear Bumpers + Side Skirts
    const splitter = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.95, 0.13, len * 0.96, 0.05, 0.024),
      chassisMat,
    );
    splitter.position.y = isTruck ? 0.38 : 0.27;
    const fBumper = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.96, isTruck ? 0.24 : 0.19, 0.24, 0.05, 0.028),
      chassisMat,
    );
    fBumper.position.set(0, isTruck ? 0.46 : 0.34, halfL - 0.01);
    const rBumper = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.96, isTruck ? 0.24 : 0.2, 0.24, 0.05, 0.028),
      chassisMat,
    );
    rBumper.position.set(0, isTruck ? 0.46 : 0.36, -halfL + 0.01);
    bodyTilt.add(splitter, fBumper, rBumper);

    // Recessed 3D Radiator Grille + Horizontal Slats + Chrome Surround
    const grilleHousing = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.6, isTruck ? 0.36 : 0.23, 0.09, 0.04, 0.02),
      chassisMat,
    );
    grilleHousing.position.set(0, isTruck ? 0.76 : 0.5, halfL + 0.05);
    bodyTilt.add(grilleHousing);

    for (const sy of [-0.05, 0, 0.05]) {
      const slat = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.54, 0.018, 0.095, 0.008, 0.004),
        chromeMat,
      );
      slat.position.set(0, (isTruck ? 0.76 : 0.5) + sy * (isTruck ? 1.45 : 1), halfL + 0.055);
      bodyTilt.add(slat);
    }

    const grilleTrim = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.63, 0.042, 0.095, 0.02, 0.01),
      chromeMat,
    );
    grilleTrim.position.set(0, isTruck ? 0.94 : 0.62, halfL + 0.055);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), chromeMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, isTruck ? 0.78 : 0.52, halfL + 0.095);
    bodyTilt.add(grilleTrim, badge);

    // Detailed see-through 3D car cabin interior (contoured seats, bolsters, headrests, console, glowing dash)
    const cabinY = isTruck ? 0.96 : 0.72;
    const seatTanMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.74, metalness: 0.08 });
    const screenGlowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

    const dash = new THREE.Mesh(createBeveledBoxGeo(w * 0.78, 0.22, 0.4, 0.05, 0.022), interiorMat);
    dash.position.set(0, cabinY + 0.11, 0.46);
    const gaugeScreen = new THREE.Mesh(
      createBeveledBoxGeo(0.28, 0.09, 0.03, 0.015, 0.006),
      screenGlowMat,
    );
    gaugeScreen.position.set(-w * 0.22, cabinY + 0.16, 0.26);
    const infoScreen = new THREE.Mesh(
      createBeveledBoxGeo(0.22, 0.11, 0.03, 0.015, 0.006),
      screenGlowMat,
    );
    infoScreen.position.set(0, cabinY + 0.17, 0.28);
    const centerConsole = new THREE.Mesh(
      createBeveledBoxGeo(0.2, 0.18, 0.78, 0.035, 0.018),
      interiorMat,
    );
    centerConsole.position.set(0, cabinY + 0.02, -0.05);
    const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.16, 8), chromeMat);
    shifter.position.set(0, cabinY + 0.14, 0.12);
    const shiftKnob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), trimMat);
    shiftKnob.position.set(0, cabinY + 0.22, 0.12);
    bodyTilt.add(dash, gaugeScreen, infoScreen, centerConsole, shifter, shiftKnob);

    steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 8, 16), interiorMat);
    steeringWheel.position.set(-w * 0.22, cabinY + 0.2, 0.3);
    steeringWheel.rotation.x = 0.45;
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), chromeMat);
    wheelHub.rotation.x = Math.PI / 2;
    steeringWheel.add(wheelHub);
    bodyTilt.add(steeringWheel);

    for (const sx of [-w * 0.22, w * 0.22]) {
      const seatCush = new THREE.Mesh(
        createBeveledBoxGeo(0.42, 0.14, 0.44, 0.04, 0.02),
        seatTanMat,
      );
      seatCush.position.set(sx, cabinY - 0.02, -0.08);
      const seatBack = new THREE.Mesh(
        createBeveledBoxGeo(0.42, 0.54, 0.12, 0.04, 0.02),
        seatTanMat,
      );
      seatBack.position.set(sx, cabinY + 0.2, -0.32);
      seatBack.rotation.x = -0.18;
      const headrest = new THREE.Mesh(
        createBeveledBoxGeo(0.22, 0.15, 0.1, 0.035, 0.015),
        interiorMat,
      );
      headrest.position.set(sx, cabinY + 0.5, -0.37);
      bodyTilt.add(seatCush, seatBack, headrest);
    }

    // Rear bench seat & headrests
    if (!isTruck) {
      const rearBench = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.72, 0.36, 0.24, 0.05, 0.025),
        seatTanMat,
      );
      rearBench.position.set(0, cabinY + 0.12, -0.74);
      rearBench.rotation.x = -0.16;
      bodyTilt.add(rearBench);
      for (const rx of [-w * 0.2, w * 0.2]) {
        const rh = new THREE.Mesh(createBeveledBoxGeo(0.2, 0.12, 0.09, 0.03, 0.015), interiorMat);
        rh.position.set(rx, cabinY + 0.34, -0.78);
        bodyTilt.add(rh);
      }
    }

    const windH = isTruck ? 0.58 : 0.44;
    const windshield = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.78, windH, 0.05, 0.04, 0.012),
      glassMat,
    );
    windshield.position.set(0, isTruck ? 1.32 : 1.02, 0.42);
    windshield.rotation.x = -0.68;
    windshield.renderOrder = 3;
    bodyTilt.add(windshield);

    const rvMirror = new THREE.Mesh(
      createBeveledBoxGeo(0.2, 0.055, 0.03, 0.015, 0.008),
      interiorMat,
    );
    rvMirror.position.set(0, isTruck ? 1.5 : 1.15, 0.24);
    bodyTilt.add(rvMirror);

    if (!isConvertible) {
      const roof = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.78, 0.1, len * 0.34, 0.07, 0.032),
        isPatrol ? trimMat : paintMat,
      );
      roof.position.set(0, isTruck ? 1.62 : 1.25, -0.22);
      roof.castShadow = true;
      const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), chassisMat);
      sharkFin.rotation.x = -0.4;
      sharkFin.scale.set(0.45, 1, 1.5);
      sharkFin.position.set(0, (isTruck ? 1.68 : 1.32) + 0.02, -0.22 - len * 0.12);
      bodyTilt.add(roof, sharkFin);

      const rearGlass = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.74, windH * 0.86, 0.05, 0.04, 0.012),
        glassMat,
      );
      rearGlass.position.set(0, isTruck ? 1.35 : 1.05, -0.82);
      rearGlass.rotation.x = 0.72;
      rearGlass.renderOrder = 3;
      bodyTilt.add(rearGlass);

      for (const sx of [-w * 0.37, w * 0.37]) {
        const sideWin = new THREE.Mesh(
          createBeveledBoxGeo(0.04, windH * 0.76, len * 0.28, 0.025, 0.01),
          glassMat,
        );
        sideWin.position.set(sx, isTruck ? 1.35 : 1.05, -0.2);
        sideWin.renderOrder = 3;
        bodyTilt.add(sideWin);
        // Sculpted beveled A, B, and C pillars framing the see-through cabin
        const aPillar = new THREE.Mesh(
          createBeveledBoxGeo(0.06, windH + 0.08, 0.065, 0.015, 0.008),
          chassisMat,
        );
        aPillar.position.set(sx, isTruck ? 1.32 : 1.03, 0.38);
        aPillar.rotation.x = -0.66;
        const bPillar = new THREE.Mesh(
          createBeveledBoxGeo(0.06, windH * 0.82, 0.08, 0.015, 0.008),
          chassisMat,
        );
        bPillar.position.set(sx, isTruck ? 1.35 : 1.05, -0.26);
        const cPillar = new THREE.Mesh(
          createBeveledBoxGeo(0.07, windH * 0.92, 0.095, 0.02, 0.01),
          paintMat,
        );
        cPillar.position.set(sx, isTruck ? 1.35 : 1.05, -0.78);
        cPillar.rotation.x = 0.68;
        bodyTilt.add(aPillar, bPillar, cPillar);
      }
    }

    for (const sx of [-w * 0.52, w * 0.52]) {
      const mirArm = new THREE.Mesh(
        createBeveledBoxGeo(0.1, 0.04, 0.05, 0.012, 0.006),
        chassisMat,
      );
      mirArm.position.set(sx * 0.9, isTruck ? 1.08 : 0.86, 0.38);
      const mirror = new THREE.Mesh(
        createBeveledBoxGeo(0.18, 0.1, 0.14, 0.035, 0.018),
        paintMat,
      );
      mirror.position.set(sx, isTruck ? 1.1 : 0.88, 0.38);
      bodyTilt.add(mirArm, mirror);

      const handle = new THREE.Mesh(
        createBeveledBoxGeo(0.05, 0.045, 0.2, 0.015, 0.008),
        chromeMat,
      );
      handle.position.set(sx * 0.94, isTruck ? 0.92 : 0.72, -0.08);
      bodyTilt.add(handle);
    }

    for (const ex of [-w * 0.26, w * 0.26]) {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.22, 12), chromeMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(ex, 0.34, -halfL - 0.04);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.04, 10), chassisMat);
      bore.rotation.x = Math.PI / 2;
      bore.position.set(ex, 0.34, -halfL - 0.14);
      bodyTilt.add(exhaust, bore);
    }
    const plate = new THREE.Mesh(
      createBeveledBoxGeo(0.46, 0.18, 0.04, 0.02, 0.008),
      plateMat,
    );
    plate.position.set(0, 0.55, -halfL - 0.05);
    bodyTilt.add(plate);

    const sideAccent = new THREE.Mesh(
      createBeveledBoxGeo(w + 0.04, 0.08, len * 0.62, 0.025, 0.012),
      trimMat,
    );
    sideAccent.position.set(0, isTruck ? 0.76 : 0.58, -0.04);
    bodyTilt.add(sideAccent);
  }

  if (spec.kind === 'golf_caddy') {
    const canopyTop = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.92, 0.1, len * 0.62, 0.06, 0.028),
      trimMat,
    );
    canopyTop.position.set(0, 1.72, -0.15);
    canopyTop.castShadow = true;
    bodyTilt.add(canopyTop);
    for (const px of [-w * 0.4, w * 0.4]) {
      for (const pz of [0.38, -0.82]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), chromeMat);
        post.position.set(px, 1.24, pz);
        bodyTilt.add(post);
      }
    }
    const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.82, 10), chassisMat);
    bag.position.set(0.22, 1.05, -halfL + 0.18);
    bag.rotation.x = -0.35;
    bodyTilt.add(bag);
  } else if (spec.kind === 'ambulance') {
    const boxBody = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.96, 1.38, len * 0.6, 0.08, 0.04),
      paintMat,
    );
    boxBody.position.set(0, 1.56, -0.78);
    boxBody.castShadow = true;
    const redStripe = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.98, 0.18, len * 0.61, 0.04, 0.02),
      trimMat,
    );
    redStripe.position.set(0, 1.32, -0.78);
    bodyTilt.add(boxBody, redStripe);
  } else if (spec.kind === 'firetruck') {
    const pumpBody = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.96, 1.24, len * 0.66, 0.08, 0.04),
      paintMat,
    );
    pumpBody.position.set(0, 1.48, -0.85);
    pumpBody.castShadow = true;
    const ladder = new THREE.Mesh(
      createBeveledBoxGeo(0.68, 0.16, len * 0.78, 0.03, 0.015),
      chromeMat,
    );
    ladder.position.set(0, 2.2, -0.45);
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 10), chromeMat);
    cannon.rotation.x = Math.PI / 2 - 0.18;
    cannon.position.set(0, 2.32, 0.85);
    bodyTilt.add(pumpBody, ladder, cannon);
  } else if (isPegassi) {
    const wing = new THREE.Mesh(createBeveledBoxGeo(w * 0.94, 0.06, 0.3, 0.025, 0.012), trimMat);
    wing.position.set(0, 1.08, -halfL + 0.25);
    bodyTilt.add(wing);
  } else if (spec.kind === 'monster_truck') {
    bodyTilt.position.y = 0.48;
    const rollBar = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.72, 0.65, 0.12, 0.035, 0.018),
      chromeMat,
    );
    rollBar.position.set(0, 1.78, -0.75);
    const lightPod = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.6, 0.18, 0.18, 0.04, 0.02),
      headlightMat,
    );
    lightPod.position.set(0, 2.12, -0.75);
    bodyTilt.add(rollBar, lightPod);
  } else if (spec.kind === 'mafia_suv') {
    const bullbar = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.8, 0.45, 0.14, 0.04, 0.02),
      chromeMat,
    );
    bullbar.position.set(0, 0.72, halfL + 0.14);
    const roofRack = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.74, 0.09, len * 0.45, 0.03, 0.015),
      chassisMat,
    );
    roofRack.position.set(0, 1.7, -0.25);
    bodyTilt.add(bullbar, roofRack);
  } else if (spec.kind === 'swat_van') {
    const troopBox = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.96, 1.46, len * 0.64, 0.07, 0.035),
      paintMat,
    );
    troopBox.position.set(0, 1.56, -0.82);
    troopBox.castShadow = true;
    const armorBand = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.99, 0.24, len * 0.65, 0.04, 0.02),
      trimMat,
    );
    armorBand.position.set(0, 1.4, -0.82);
    const ramBumper = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.92, 0.5, 0.22, 0.05, 0.025),
      chassisMat,
    );
    ramBumper.position.set(0, 0.66, halfL + 0.16);
    const swatTex = textures.createShopSignTexture('LCPD SWAT', 'TACTICAL ENFORCER', '#0f172a', '#38bdf8');
    const sideSignL = new THREE.Mesh(
      new THREE.BoxGeometry(len * 0.44, 0.48, 0.04),
      new THREE.MeshBasicMaterial({ map: swatTex }),
    );
    sideSignL.position.set(-w * 0.49, 1.42, -0.82);
    sideSignL.rotation.y = -Math.PI / 2;
    const sideSignR = sideSignL.clone();
    sideSignR.position.x = w * 0.49;
    sideSignR.rotation.y = Math.PI / 2;
    bodyTilt.add(troopBox, armorBand, ramBumper, sideSignL, sideSignR);
  } else if (spec.kind === 'desi_truck') {
    const cargoBox = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.94, 1.48, len * 0.58, 0.08, 0.04),
      paintMat,
    );
    cargoBox.position.set(0, 1.56, -0.82);
    cargoBox.castShadow = true;
    const marigoldBand = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.98, 0.22, len * 0.6, 0.04, 0.02),
      trimMat,
    );
    marigoldBand.position.set(0, 1.4, -0.82);
    const hornSignTex = textures.createShopSignTexture('HORN OK', 'PLEASE · BHARAT HIGHWAY', '#7c2d12', '#fde047');
    const backSign = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.82, 0.9, 0.04),
      new THREE.MeshBasicMaterial({ map: hornSignTex }),
    );
    backSign.position.set(0, 1.52, -halfL - 0.16);
    backSign.rotation.y = Math.PI;
    bodyTilt.add(cargoBox, marigoldBand, backSign);
  } else if (spec.kind === 'kaali_peeli') {
    const yellowRoof = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.82, 0.14, len * 0.38, 0.06, 0.025),
      trimMat,
    );
    yellowRoof.position.set(0, 1.29, -0.2);
    const taxiSign = new THREE.Mesh(
      createBeveledBoxGeo(0.56, 0.16, 0.22, 0.035, 0.016),
      trimMat,
    );
    taxiSign.position.set(0, 1.44, 0.02);
    const taxiLabel = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.12, 0.03),
      new THREE.MeshBasicMaterial({
        map: textures.createShopSignTexture('TAXI', 'MUMBAI KAALI-PEELI', '#facc15', '#111827'),
      }),
    );
    taxiLabel.position.set(0, 1.44, 0.14);
    bodyTilt.add(yellowRoof, taxiSign, taxiLabel);
  } else if (spec.kind === 'thar_4x4') {
    const rollCage = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.82, 0.12, len * 0.42, 0.04, 0.02),
      chassisMat,
    );
    rollCage.position.set(0, 1.68, -0.26);
    const spareTire = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.12, 8, 16), tireMat);
    spareTire.position.set(0, 0.96, -halfL - 0.12);
    const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 12), rimMat);
    spareRim.rotation.x = Math.PI / 2;
    spareRim.position.set(0, 0.96, -halfL - 0.12);
    const fenderL = new THREE.Mesh(
      createBeveledBoxGeo(0.14, 0.14, len * 0.78, 0.04, 0.02),
      chassisMat,
    );
    fenderL.position.set(-w * 0.51, 0.68, 0);
    const fenderR = fenderL.clone();
    fenderR.position.x = w * 0.51;
    bodyTilt.add(rollCage, spareTire, spareRim, fenderL, fenderR);
  } else if (spec.kind === 'scorpio_police') {
    const bullbar = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.82, 0.44, 0.14, 0.04, 0.02),
      chromeMat,
    );
    bullbar.position.set(0, 0.72, halfL + 0.14);
    const policeTex = textures.createShopSignTexture('POLICE', 'BHARAT PATROL', '#1e3a8a', '#f8fafc');
    const doorSignL = new THREE.Mesh(
      new THREE.BoxGeometry(len * 0.38, 0.36, 0.035),
      new THREE.MeshBasicMaterial({ map: policeTex }),
    );
    doorSignL.position.set(-w * 0.49, 0.86, 0);
    doorSignL.rotation.y = -Math.PI / 2;
    const doorSignR = doorSignL.clone();
    doorSignR.position.x = w * 0.49;
    doorSignR.rotation.y = Math.PI / 2;
    bodyTilt.add(bullbar, doorSignL, doorSignR);
  } else if (spec.kind === 'tractor') {
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.15, 10), chassisMat);
    chimney.position.set(0.38, 1.56, halfL * 0.48);
    const canopyRoof = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.78, 0.09, len * 0.38, 0.04, 0.018),
      trimMat,
    );
    canopyRoof.position.set(0, 1.98, -0.35);
    for (const px of [-w * 0.34, w * 0.34]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), chassisMat);
      post.position.set(px, 1.56, -0.35);
      bodyTilt.add(post);
    }
    const hitch = new THREE.Mesh(
      createBeveledBoxGeo(0.65, 0.18, 0.35, 0.03, 0.015),
      chassisMat,
    );
    hitch.position.set(0, 0.56, -halfL - 0.12);
    bodyTilt.add(chimney, canopyRoof, hitch);
  } else if (isHarvester) {
    const hopper = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.88, 1.35, len * 0.54, 0.07, 0.035),
      paintMat,
    );
    hopper.position.set(0, 1.72, -0.82);
    hopper.castShadow = true;
    const cabGlass = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.56, 0.95, 1.05, 0.06, 0.025),
      glassMat,
    );
    cabGlass.position.set(0, 2.02, 1.05);
    const augerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.8, 10), trimMat);
    augerPipe.rotation.z = 0.95;
    augerPipe.position.set(-w * 0.56, 2.32, -0.65);
    const headerDeck = new THREE.Mesh(
      createBeveledBoxGeo(w * 1.18, 0.28, 0.88, 0.04, 0.02),
      trimMat,
    );
    headerDeck.position.set(0, 0.52, halfL + 0.42);
    const reelGroup = new THREE.Group();
    reelGroup.position.set(0, 0.86, halfL + 0.68);
    const reelBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, w * 1.15, 10), chromeMat);
    reelBar.rotation.z = Math.PI / 2;
    reelGroup.add(reelBar);
    for (let bi = 0; bi < 4; bi++) {
      const ang = (bi * Math.PI) / 2;
      const blade = new THREE.Mesh(
        createBeveledBoxGeo(w * 1.12, 0.08, 0.22, 0.02, 0.008),
        trimMat,
      );
      blade.position.set(0, Math.sin(ang) * 0.32, Math.cos(ang) * 0.32);
      reelGroup.add(blade);
    }
    bodyTilt.add(hopper, cabGlass, augerPipe, headerDeck, reelGroup);
    bodyTilt.userData.harvesterReel = reelGroup;
  } else if (isFreightTrain) {
    const hood = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.86, 1.72, len * 0.68, 0.09, 0.04),
      paintMat,
    );
    hood.position.set(0, 1.74, -0.65);
    hood.castShadow = true;
    const cab = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.94, 2.05, 1.85, 0.09, 0.04),
      trimMat,
    );
    cab.position.set(0, 1.92, 1.45);
    cab.castShadow = true;
    const plow = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.92, 0.52, 0.65, 0.06, 0.03),
      trimMat,
    );
    plow.position.set(0, 0.45, halfL + 0.16);
    const roofVent = new THREE.Mesh(
      createBeveledBoxGeo(0.85, 0.26, 2.2, 0.05, 0.025),
      chassisMat,
    );
    roofVent.position.set(0, 2.72, -0.8);
    const trainSignTex = textures.createShopSignTexture('INDIAN RAIL', 'WDM-3A FREIGHT', '#1e3a8a', '#f97316');
    const sideSignL = new THREE.Mesh(
      new THREE.BoxGeometry(len * 0.42, 0.62, 0.04),
      new THREE.MeshBasicMaterial({ map: trainSignTex }),
    );
    sideSignL.position.set(-w * 0.44, 1.72, -0.65);
    sideSignL.rotation.y = -Math.PI / 2;
    const sideSignR = sideSignL.clone();
    sideSignR.position.x = w * 0.44;
    sideSignR.rotation.y = Math.PI / 2;
    bodyTilt.add(hood, cab, plow, roofVent, sideSignL, sideSignR);
  } else if (isDoubleDecker) {
    const busRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.16 });
    const busStripe = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.36, metalness: 0.12 });
    const busWin = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.7,
    });
    const lowerDeck = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.98, 1.48, len * 0.96, 0.09, 0.045),
      busRed,
    );
    lowerDeck.position.set(0, 1.18, 0);
    lowerDeck.castShadow = true;
    const midStripe = new THREE.Mesh(
      createBeveledBoxGeo(w * 1.0, 0.2, len * 0.97, 0.04, 0.02),
      busStripe,
    );
    midStripe.position.set(0, 1.98, 0);
    const upperDeck = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.96, 1.42, len * 0.94, 0.1, 0.05),
      busRed,
    );
    upperDeck.position.set(0, 2.74, -0.02);
    upperDeck.castShadow = true;
    const roofCap = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.92, 0.18, len * 0.9, 0.08, 0.04),
      trimMat,
    );
    roofCap.position.set(0, 3.52, -0.02);
    const acPod = new THREE.Mesh(
      createBeveledBoxGeo(1.45, 0.22, 2.1, 0.06, 0.03),
      chromeMat,
    );
    acPod.position.set(0, 3.7, -0.4);
    bodyTilt.add(lowerDeck, midStripe, upperDeck, roofCap, acPod);

    for (const sx of [-w * 0.495, w * 0.495]) {
      const lowWin = new THREE.Mesh(
        createBeveledBoxGeo(0.05, 0.68, len * 0.8, 0.02, 0.008),
        busWin,
      );
      lowWin.position.set(sx, 1.38, -0.1);
      const upWin = new THREE.Mesh(
        createBeveledBoxGeo(0.05, 0.68, len * 0.82, 0.02, 0.008),
        busWin,
      );
      upWin.position.set(sx, 2.86, -0.04);
      bodyTilt.add(lowWin, upWin);
    }
    const frontLowWin = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.84, 0.72, 0.06, 0.04, 0.015),
      busWin,
    );
    frontLowWin.position.set(0, 1.42, len * 0.482);
    const frontUpWin = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.84, 0.66, 0.06, 0.04, 0.015),
      busWin,
    );
    frontUpWin.position.set(0, 2.88, len * 0.452);
    const bestTex = textures.createShopSignTexture('BEST · 101 AC', 'MARINE DRIVE — GATEWAY', '#991b1b', '#facc15');
    const destBoard = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.78, 0.34, 0.05, 0.02, 0.008),
      new THREE.MeshBasicMaterial({ map: bestTex }),
    );
    destBoard.position.set(0, 2.28, len * 0.482);
    const sideBannerL = new THREE.Mesh(
      createBeveledBoxGeo(len * 0.56, 0.42, 0.05, 0.02, 0.008),
      new THREE.MeshBasicMaterial({ map: bestTex }),
    );
    sideBannerL.position.set(-w * 0.505, 2.24, 0);
    sideBannerL.rotation.y = -Math.PI / 2;
    const sideBannerR = sideBannerL.clone();
    sideBannerR.position.x = w * 0.505;
    sideBannerR.rotation.y = Math.PI / 2;
    bodyTilt.add(frontLowWin, frontUpWin, destBoard, sideBannerL, sideBannerR);
  } else if (spec.kind === 'lowrider') {
    const bumperF = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.98, 0.18, 0.22, 0.05, 0.025),
      chromeMat,
    );
    bumperF.position.set(0, 0.38, halfL + 0.12);
    const bumperR = bumperF.clone();
    bumperR.position.z = -halfL - 0.12;
    const chromeTrim = new THREE.Mesh(
      createBeveledBoxGeo(w + 0.08, 0.08, len * 0.82, 0.03, 0.015),
      chromeMat,
    );
    chromeTrim.position.set(0, 0.64, 0);
    bodyTilt.add(bumperF, bumperR, chromeTrim);
  }

  // Toggleable Desi Truck Art & Marigold Garland for Mod Garage
  const truckArtGroup = new THREE.Group();
  const marigoldMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.25,
    roughness: 0.45,
  });
  const yellowMalaMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.22,
    roughness: 0.45,
  });
  const malaCount = 7;
  for (let mi = 0; mi < malaCount; mi++) {
    const t = (mi / (malaCount - 1)) * 2 - 1;
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 6),
      mi % 2 === 0 ? marigoldMat : yellowMalaMat,
    );
    const dip = Math.cos(t * Math.PI * 0.45) * 0.12;
    puff.position.set(t * w * 0.38, (isTruck ? 0.72 : 0.48) - dip, halfL + 0.12);
    truckArtGroup.add(puff);
  }
  const hornOkMiniTex = textures.createShopSignTexture('HORN OK', 'PLEASE · DESI EDITION', '#9a3412', '#fde047');
  const hornOkMini = new THREE.Mesh(
    createBeveledBoxGeo(Math.min(w * 0.58, 1.15), 0.28, 0.05, 0.02, 0.008),
    new THREE.MeshBasicMaterial({ map: hornOkMiniTex }),
  );
  hornOkMini.position.set(0, isTruck ? 0.88 : 0.68, -halfL - 0.1);
  hornOkMini.rotation.y = Math.PI;
  truckArtGroup.add(hornOkMini);
  truckArtGroup.visible = false;
  bodyTilt.add(truckArtGroup);

  // Toggleable 3D Neon Underglow for Mod Garage
  neonStrip = new THREE.Mesh(
    createBeveledBoxGeo(w * 1.18, 0.035, len * 0.92, 0.08, 0.014),
    neonMat,
  );
  neonStrip.position.set(0, 0.035, 0);
  neonStrip.visible = false;
  group.add(neonStrip);

  // Sculpted 3D Projector Headlight Bezels & Wraparound 3D Taillight Housings
  for (const sx of [-w * 0.32, w * 0.32]) {
    const hlBezel = new THREE.Mesh(
      createBeveledBoxGeo(isRickshaw ? 0.24 : 0.3, 0.16, 0.09, 0.04, 0.018),
      chassisMat,
    );
    hlBezel.position.set(isRickshaw ? 0 : sx, isTruck ? 0.82 : 0.58, halfL - 0.03);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), headlightMat);
    hl.scale.set(1.15, 0.7, 0.55);
    hl.position.set(isRickshaw ? 0 : sx, isTruck ? 0.82 : 0.58, halfL + 0.01);
    const drlBrow = new THREE.Mesh(
      createBeveledBoxGeo(isRickshaw ? 0.22 : 0.28, 0.025, 0.06, 0.01, 0.005),
      chromeMat,
    );
    drlBrow.position.set(isRickshaw ? 0 : sx, (isTruck ? 0.82 : 0.58) + 0.08, halfL + 0.005);
    bodyTilt.add(hlBezel, hl, drlBrow);

    const tlHousing = new THREE.Mesh(
      createBeveledBoxGeo(0.35, 0.15, 0.09, 0.035, 0.015),
      chassisMat,
    );
    tlHousing.position.set(sx, isTruck ? 0.86 : 0.68, -halfL - 0.02);
    const tl = new THREE.Mesh(
      createBeveledBoxGeo(0.31, 0.11, 0.08, 0.025, 0.012),
      taillightMat,
    );
    tl.position.set(sx, isTruck ? 0.86 : 0.68, -halfL - 0.045);
    bodyTilt.add(tlHousing, tl);
  }

  let beaconLeftMat: THREE.MeshStandardMaterial | undefined;
  let beaconRightMat: THREE.MeshStandardMaterial | undefined;
  if (isPatrol) {
    beaconLeftMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    beaconRightMat = new THREE.MeshStandardMaterial({
      color: spec.kind === 'ambulance' ? 0xf8fafc : spec.kind === 'firetruck' ? 0xfbbf24 : 0x3b82f6,
      emissive: spec.kind === 'ambulance' ? 0xf8fafc : spec.kind === 'firetruck' ? 0xfbbf24 : 0x3b82f6,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    const by =
      spec.kind === 'ambulance' || spec.kind === 'firetruck' || spec.kind === 'swat_van' ? 2.34 : 1.36;
    const beaconBase = new THREE.Mesh(
      createBeveledBoxGeo(1.06, 0.05, 0.24, 0.03, 0.012),
      chassisMat,
    );
    beaconBase.position.set(0, by - 0.05, spec.kind === 'swat_van' ? 0.85 : 0.15);
    const bL = new THREE.Mesh(
      createBeveledBoxGeo(0.45, 0.11, 0.22, 0.04, 0.02),
      beaconLeftMat,
    );
    bL.position.set(-0.28, by, spec.kind === 'swat_van' ? 0.85 : 0.15);
    const bR = new THREE.Mesh(
      createBeveledBoxGeo(0.45, 0.11, 0.22, 0.04, 0.02),
      beaconRightMat,
    );
    bR.position.set(0.28, by, spec.kind === 'swat_van' ? 0.85 : 0.15);
    bodyTilt.add(beaconBase, bL, bR);
  }

  const wheelRadius =
    spec.kind === 'monster_truck'
      ? 0.84
      : isTruck
        ? 0.44
        : isRickshaw
          ? 0.28
          : 0.36;
  const trackX = isRickshaw ? w * 0.42 : w * 0.48;
  const axleZ = len * 0.31;

  // 3D Wheel-Arch Fender Flares & Dark Inner Wheel-Well Liners (no flat flush box sides)
  if (!isRickshaw && spec.kind !== 'tractor' && spec.kind !== 'monster_truck') {
    const archR = wheelRadius + 0.08;
    const archFlareGeo = new THREE.TorusGeometry(archR, 0.06, 8, 16, Math.PI);
    archFlareGeo.rotateY(Math.PI / 2);
    const wellGeo = new THREE.CylinderGeometry(archR - 0.01, archR - 0.01, 0.28, 14, 1, false, 0, Math.PI);
    wellGeo.rotateZ(Math.PI / 2);
    for (const sx of [-trackX * 0.96, trackX * 0.96]) {
      for (const wz of [-axleZ, axleZ]) {
        const arch = new THREE.Mesh(archFlareGeo, chassisMat);
        arch.position.set(sx, wheelRadius + 0.02, wz);
        const well = new THREE.Mesh(wellGeo, chassisMat);
        well.position.set(sx * 0.88, wheelRadius + 0.02, wz);
        bodyTilt.add(arch, well);
      }
    }
  }

  // Concave Multi-Spoke 3D Alloy Wheels with Vented Disc Brake Rotor, Caliper & Center Hub
  const tireGeo = new THREE.TorusGeometry(wheelRadius * 0.72, wheelRadius * 0.28, 10, 20);
  tireGeo.rotateY(Math.PI / 2);
  const rimBarrelGeo = new THREE.CylinderGeometry(wheelRadius * 0.56, wheelRadius * 0.54, 0.2, 16, 1, true);
  rimBarrelGeo.rotateZ(Math.PI / 2);
  const brakeDiscGeo = new THREE.CylinderGeometry(wheelRadius * 0.4, wheelRadius * 0.4, 0.04, 14);
  brakeDiscGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(wheelRadius * 0.16, wheelRadius * 0.18, 0.23, 10);
  hubGeo.rotateZ(Math.PI / 2);

  const makeWheel = (x: number, z: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, wheelRadius, z);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimBarrelGeo, rimMat);
    const brakeDisc = new THREE.Mesh(brakeDiscGeo, chassisMat);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    pivot.add(tire, rim, brakeDisc, hub);

    const outerDir = x >= 0 ? 1 : -1;
    for (let sp = 0; sp < 5; sp++) {
      const ang = (sp / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        createBeveledBoxGeo(0.05, wheelRadius * 0.46, 0.045, 0.012, 0.005),
        rimMat,
      );
      spoke.position.set(outerDir * 0.075, Math.cos(ang) * wheelRadius * 0.28, Math.sin(ang) * wheelRadius * 0.28);
      spoke.rotation.x = ang;
      pivot.add(spoke);
    }
    const caliper = new THREE.Mesh(
      createBeveledBoxGeo(0.11, 0.15, 0.11, 0.025, 0.01),
      caliperMat,
    );
    caliper.position.set(outerDir * 0.02, 0.08, 0.12);
    pivot.add(caliper);

    group.add(pivot);
    return pivot;
  };

  const frontLeftWheel = makeWheel(isRickshaw ? 0 : -trackX, axleZ);
  const frontRightWheel = makeWheel(isRickshaw ? 0 : trackX, axleZ);
  if (isRickshaw) frontRightWheel.visible = false;
  const rearLeftWheel = makeWheel(-trackX, -axleZ);
  const rearRightWheel = makeWheel(trackX, -axleZ);
  if (spec.kind === 'tractor') {
    frontLeftWheel.scale.setScalar(0.75);
    frontLeftWheel.position.y = wheelRadius * 0.75;
    frontRightWheel.scale.setScalar(0.75);
    frontRightWheel.position.y = wheelRadius * 0.75;
    rearLeftWheel.scale.set(1.25, 1.55, 1.55);
    rearLeftWheel.position.y = wheelRadius * 1.55;
    rearRightWheel.scale.set(1.25, 1.55, 1.55);
    rearRightWheel.position.y = wheelRadius * 1.55;
  }

  const headlightBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfff5d6,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const headlightBeamGroup = new THREE.Group();
  headlightBeamGroup.visible = false;
  const beamGeo = new THREE.ConeGeometry(isRickshaw ? 1.5 : 1.75, 10.5, 16, 1, true);
  const hlY = isTruck ? 0.82 : 0.58;
  const beamOffsets = isRickshaw ? [0] : [-w * 0.32, w * 0.32];
  for (const bx of beamOffsets) {
    const beamCone = new THREE.Mesh(beamGeo, headlightBeamMat);
    beamCone.rotation.x = -Math.PI / 2 + 0.065;
    beamCone.position.set(bx, hlY - 0.34, halfL + 5.15);
    headlightBeamGroup.add(beamCone);
  }
  bodyTilt.add(headlightBeamGroup);

  const exhaustFlames = makeExhaustFlames(
    isRickshaw
      ? [[0, 0.24, -halfL - 0.05]]
      : [
          [-w * 0.24, 0.32, -halfL - 0.05],
          [w * 0.24, 0.32, -halfL - 0.05],
        ],
    isRickshaw ? 0.78 : isTruck ? 1.15 : 1.0,
  );
  const exhaustOuterMat = exhaustFlames.userData.outerMat as THREE.MeshBasicMaterial | undefined;

  const shadow = createContactShadow(textures.contactShadow, w * 1.45, len * 1.32, 0.56);
  group.add(shadow);

  // Toggleable GT Carbon Spoiler Wing for Car Meet Mod Garage
  let spoilerMesh: THREE.Group | undefined;
  if (!isRickshaw) {
    spoilerMesh = new THREE.Group();
    const deckY = isTruck ? 1.14 : 0.94;
    const deckZ = -halfL + 0.22;
    const wingBlade = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.98, 0.055, 0.28, 0.025, 0.012),
      trimMat,
    );
    wingBlade.position.set(0, deckY + 0.18, deckZ);
    for (const sx of [-w * 0.34, w * 0.34]) {
      const strut = new THREE.Mesh(
        createBeveledBoxGeo(0.05, 0.2, 0.14, 0.015, 0.008),
        chassisMat,
      );
      strut.position.set(sx, deckY + 0.08, deckZ);
      spoilerMesh.add(strut);
    }
    spoilerMesh.add(wingBlade);
    spoilerMesh.visible = Boolean(isPegassi);
    bodyTilt.add(spoilerMesh);
  }

  // Hinged Beveled Driver Door & Crash-Popping Hood for 4-wheel vehicles
  let driverDoorPivot: THREE.Group | undefined;
  let hoodPivot: THREE.Group | undefined;
  if (!isRickshaw && spec.kind !== 'rhino' && spec.kind !== 'freight_train') {
    const doorLen = Math.min(1.06, Math.max(0.76, len * 0.24));
    const doorH = isTruck ? 0.62 : 0.44;
    driverDoorPivot = new THREE.Group();
    driverDoorPivot.position.set(-w * 0.475, isTruck ? 0.92 : 0.68, 0.36);
    const doorPanel = new THREE.Mesh(
      createBeveledBoxGeo(0.06, doorH, doorLen, 0.025, 0.012),
      paintMat,
    );
    doorPanel.position.set(0, 0, -doorLen * 0.5);
    doorPanel.castShadow = true;
    const doorTrim = new THREE.Mesh(
      createBeveledBoxGeo(0.072, 0.042, doorLen * 0.94, 0.015, 0.008),
      trimMat,
    );
    doorTrim.position.set(-0.005, -doorH * 0.22, -doorLen * 0.5);
    const doorHandle = new THREE.Mesh(
      createBeveledBoxGeo(0.045, 0.032, 0.14, 0.012, 0.006),
      chromeMat,
    );
    doorHandle.position.set(-0.04, doorH * 0.2, -doorLen * 0.78);
    driverDoorPivot.add(doorPanel, doorTrim, doorHandle);
    bodyTilt.add(driverDoorPivot);

    const hoodLen = Math.max(0.68, halfL * 0.56);
    hoodPivot = new THREE.Group();
    hoodPivot.position.set(0, isTruck ? 1.12 : 0.86, halfL * 0.36);
    const hoodPanel = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.82, 0.055, hoodLen, 0.04, 0.016),
      paintMat,
    );
    hoodPanel.position.set(0, 0, hoodLen * 0.5);
    hoodPanel.castShadow = true;
    const hoodCrease = new THREE.Mesh(
      createBeveledBoxGeo(w * 0.4, 0.026, hoodLen * 0.84, 0.02, 0.008),
      trimMat,
    );
    hoodCrease.position.set(0, 0.034, hoodLen * 0.48);
    hoodPivot.add(hoodPanel, hoodCrease);
    bodyTilt.add(hoodPivot);
  }

  // Hinged Car Trunk (Diggi) with interior stash props + beveled amber turn indicators & white reverse lights
  let trunkPivot: THREE.Group | undefined;
  let indicatorLeftMat: THREE.MeshStandardMaterial | undefined;
  let indicatorRightMat: THREE.MeshStandardMaterial | undefined;
  let reverseLightMat: THREE.MeshStandardMaterial | undefined;
  if (spec.kind !== 'rhino' && spec.kind !== 'freight_train') {
    const lightY = isTruck ? 0.8 : 0.56;
    indicatorLeftMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.05,
      roughness: 0.25,
    });
    indicatorRightMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.05,
      roughness: 0.25,
    });
    reverseLightMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0xf8fafc,
      emissiveIntensity: 0.04,
      roughness: 0.2,
    });
    const indGeo = createBeveledBoxGeo(0.24, 0.1, 0.06, 0.02, 0.01);
    const flInd = new THREE.Mesh(indGeo, indicatorLeftMat);
    flInd.position.set(-w * 0.41, lightY, halfL + 0.02);
    const frInd = new THREE.Mesh(indGeo, indicatorRightMat);
    frInd.position.set(w * 0.41, lightY, halfL + 0.02);
    const rlInd = new THREE.Mesh(indGeo, indicatorLeftMat);
    rlInd.position.set(-w * 0.41, lightY, -halfL - 0.02);
    const rrInd = new THREE.Mesh(indGeo, indicatorRightMat);
    rrInd.position.set(w * 0.41, lightY, -halfL - 0.02);
    const revGeo = createBeveledBoxGeo(0.2, 0.09, 0.055, 0.02, 0.008);
    const rlRev = new THREE.Mesh(revGeo, reverseLightMat);
    rlRev.position.set(-w * 0.22, lightY - 0.04, -halfL - 0.025);
    const rrRev = new THREE.Mesh(revGeo, reverseLightMat);
    rrRev.position.set(w * 0.22, lightY - 0.04, -halfL - 0.025);
    bodyTilt.add(flInd, frInd, rlInd, rrInd, rlRev, rrRev);

    if (!isRickshaw && spec.kind !== 'tractor' && spec.kind !== 'harvester') {
      const trunkLen = Math.max(0.56, halfL * 0.48);
      const trunkY = isTruck ? 1.12 : 0.86;
      const hingeZ = -halfL * 0.42;
      const trunkWell = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.76, 0.22, trunkLen * 0.84, 0.03, 0.015),
        chassisMat,
      );
      trunkWell.position.set(0, trunkY - 0.14, hingeZ - trunkLen * 0.48);
      const duffel = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.34, 0.16, trunkLen * 0.46, 0.04, 0.02),
        new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.78 }),
      );
      duffel.position.set(-w * 0.16, trunkY - 0.04, hingeZ - trunkLen * 0.48);
      const medBox = new THREE.Mesh(
        createBeveledBoxGeo(0.28, 0.13, 0.22, 0.025, 0.012),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }),
      );
      medBox.position.set(w * 0.18, trunkY - 0.05, hingeZ - trunkLen * 0.44);
      bodyTilt.add(trunkWell, duffel, medBox);

      trunkPivot = new THREE.Group();
      trunkPivot.position.set(0, trunkY, hingeZ);
      const trunkLid = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.82, 0.055, trunkLen, 0.035, 0.015),
        paintMat,
      );
      trunkLid.position.set(0, 0.025, -trunkLen * 0.5);
      trunkLid.castShadow = true;
      const trunkTrim = new THREE.Mesh(
        createBeveledBoxGeo(w * 0.42, 0.03, 0.045, 0.01, 0.005),
        chromeMat,
      );
      trunkTrim.position.set(0, 0.045, -trunkLen + 0.05);
      trunkPivot.add(trunkLid, trunkTrim);
      bodyTilt.add(trunkPivot);
    }
  }

  return {
    group,
    bodyTilt,
    frontLeftWheel,
    frontRightWheel,
    rearLeftWheel,
    rearRightWheel,
    exhaustFlames,
    exhaustOuterMat,
    mainRotor: bodyTilt.userData.harvesterReel as THREE.Group | undefined,
    paintMat,
    rimMat,
    glassMat,
    spoilerMesh,
    truckArtGroup,
    taillightMat,
    headlightMat,
    neonStrip,
    neonMat,
    beaconLeftMat,
    beaconRightMat,
    headlightBeamGroup,
    headlightBeamMat,
    driverDoorPivot,
    hoodPivot,
    trunkPivot,
    indicatorLeftMat,
    indicatorRightMat,
    reverseLightMat,
    steeringWheel,
    shadow,
  };
}

// 3. Real-Life Indian Fitness Gym ("IRON GYM · AKHAADA") with Structural Columns, Recessed Glass Entry & Rooftop HVAC
export function createGymBuilding(
  textures: ProceduralTextureSet,
  interiorGlowMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.72,
    metalness: 0.22,
  });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.3 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.6 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.5 });

  // Stone Plinth & Main Facade Core
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.65, 13.4), plinthMat);
  plinth.position.y = 0.325;
  plinth.receiveShadow = true;
  const body = new THREE.Mesh(new THREE.BoxGeometry(14.8, 7.2, 12.6), wallMat);
  body.position.y = 3.9;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(plinth, body);

  // Corner & Mid-Bay Structural Concrete Pilasters + Top Cornice Parapet
  for (const px of [-7.35, -3.9, 3.9, 7.35]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 7.8, 0.75), plinthMat);
    col.position.set(px, 3.9, 6.32);
    col.castShadow = true;
    group.add(col);
  }
  for (const px of [-7.35, 7.35]) {
    const colBack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 7.8, 0.7), plinthMat);
    colBack.position.set(px, 3.9, -6.28);
    group.add(colBack);
  }
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.48, 13.4), accentMat);
  cornice.position.y = 7.72;
  cornice.castShadow = true;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.55, 13.0), plinthMat);
  parapet.position.y = 8.22;
  group.add(cornice, parapet);

  // Recessed Illuminated Gym Glass Front Window + Steel Mullion Grid + Entrance Canopy
  const glassBay = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.3, 0.26), interiorGlowMat);
  glassBay.position.set(0, 2.55, 6.26);
  const entranceCanopy = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.32, 1.85), plinthMat);
  entranceCanopy.position.set(0, 4.78, 7.05);
  entranceCanopy.castShadow = true;
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(8.48, 0.14, 1.92), accentMat);
  canopyTrim.position.set(0, 4.96, 7.05);
  group.add(glassBay, entranceCanopy, canopyTrim);

  for (const mx of [-2.2, 0, 2.2]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.4, 0.36), steelMat);
    mullion.position.set(mx, 2.55, 6.35);
    group.add(mullion);
  }

  // Side Clerestory Louver Windows
  for (const sx of [-7.42, 7.42]) {
    for (const sz of [-3.2, 0, 3.2]) {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 2.2), interiorGlowMat);
      sideWin.position.set(sx, 5.2, sz);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 2.5), plinthMat);
      hood.position.set(sx + (sx > 0 ? 0.2 : -0.2), 6.08, sz);
      group.add(sideWin, hood);
    }
  }

  // Rooftop HVAC Chiller Unit & Exhaust Ducts
  const hvacBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 2.4), steelMat);
  hvacBase.position.set(-3.2, 8.95, -1.6);
  const fanHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.28, 12), plinthMat);
  fanHousing.position.set(-3.2, 9.6, -1.6);
  const duct = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 0.55), steelMat);
  duct.position.set(0.6, 8.65, -1.6);
  group.add(hvacBase, fanHousing, duct);

  // Signboard: IRON GYM AKHAADA on Steel Mounting Frame
  const signTex = textures.createShopSignTexture('IRON GYM', 'AKHAADA · 24HR FITNESS', '#111827', '#f97316');
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.65, 0.42), plinthMat);
  signFrame.position.set(0, 6.45, 6.62);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 2.35, 0.48),
    new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.62 }),
  );
  sign.position.set(0, 6.45, 6.66);
  group.add(signFrame, sign);

  // Outdoor Barbell Squat Rack + Dumbbell Bench in front of Gym
  for (const px of [-2.4, 0.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), steelMat);
    post.position.set(px, 1.2, 8.2);
    group.add(post);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 8), steelMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(-1.0, 2.0, 8.2);
  group.add(bar);

  for (const wx of [-2.6, -2.45, 0.45, 0.6]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14), plateMat);
    plate.rotation.z = Math.PI / 2;
    plate.position.set(wx, 2.0, 8.2);
    group.add(plate);
  }

  // Glowing 3D Torus Workout Marker Ring
  const padGeo = new THREE.TorusGeometry(1.28, 0.18, 8, 24);
  padGeo.rotateX(Math.PI / 2);
  const pad = new THREE.Mesh(padGeo, accentMat);
  pad.position.set(2.8, 0.08, 8.3);
  group.add(pad);

  return group;
}

// 4. Real-Life Multi-Story Indian Commercial & Residential Building (Kirana, Medical, Garments, Arms, Barber, Garage, Bank)
export function createIndianStoreBuilding(
  title: string,
  subtitle: string,
  wallHex: number,
  signBgHex: string,
  signAccentHex: string,
  awningHex: number,
  textures: ProceduralTextureSet,
  bulbMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();

  // Sleek 2025 modern Indian G+2 commercial plaza & builder-floor shell (exact 13.4 × 11.4 footprint)
  buildModernIndianPlazaShell(
    group,
    title,
    subtitle,
    wallHex,
    signBgHex,
    signAccentHex,
    awningHex,
    textures,
    bulbMat,
  );

  // Front Shop Counter & Real Ultra-3D Store Merchandise (exact z = 7.15 alignment for shopkeepers)
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.48 });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.62 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.02, 1.15), counterMat);
  counter.position.set(0, 0.51, 7.15);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.08, 1.25), counterTopMat);
  counterTop.position.set(0, 1.04, 7.15);
  group.add(counter, counterTop);

  for (let i = 0; i < 6; i++) {
    const cluster = createUltra3dMerchandiseCluster(i + title.length);
    cluster.scale.setScalar(1.18);
    cluster.position.set(-3.4 + i * 1.35, 1.08, 7.15);
    group.add(cluster);
  }

  // Hanging warm LED globes under cantilevered showroom canopy
  for (const bx of [-4.2, 0, 4.2]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bulbMat);
    bulb.position.set(bx, 3.06, 7.95);
    group.add(bulb);
  }

  return group;
}

// 5. Roadside Indian Chai Tapri Stall (Tea Kettle, Kulhad Tray, Canopy & Warm Bulb)
export function createChaiTapri(
  textures: ProceduralTextureSet,
  bulbMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.85 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.8, side: THREE.DoubleSide });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const kulhadMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });

  const table = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.6), woodMat);
  table.position.set(0, 0.5, 0.5);
  table.castShadow = true;
  group.add(table);

  for (const px of [-1.9, 1.9]) {
    for (const pz of [-0.6, 1.2]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), woodMat);
      pole.position.set(px, 1.4, pz);
      group.add(pole);
    }
  }

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.12, 2.8),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      normalMap: textures.corrugatedNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
  );
  roof.position.set(0, 2.8, 0.3);
  roof.rotation.x = 0.1;
  group.add(roof);
  // Scalloped front valence along canopy
  for (let s = -4; s <= 4; s++) {
    const flap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 10, 1, false, 0, Math.PI), tarpMat);
    flap.rotation.set(Math.PI / 2, 0, 0);
    flap.position.set(s * 0.48, 2.62, 1.68);
    group.add(flap);
  }

  // Gas Burner Ring + Sculpted Brass/Steel Chai Kettle (Spout, Handle, Domed Lid)
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.22 });
  const burner = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 16), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.4 }));
  burner.rotation.x = Math.PI / 2;
  burner.position.set(-0.9, 1.03, 0.55);
  const flame = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 6, 14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  flame.rotation.x = Math.PI / 2;
  flame.position.set(-0.9, 1.05, 0.55);
  const kettle = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.25, 0.04),
    new THREE.Vector2(0.23, 0.28),
    new THREE.Vector2(0.14, 0.4),
    new THREE.Vector2(0.17, 0.43),
    new THREE.Vector2(0.1, 0.47),
    new THREE.Vector2(0.01, 0.49),
  ], 18), steelMat);
  kettle.position.set(-0.9, 1.05, 0.55);
  const spoutCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.7, 1.24, 0.55),
    new THREE.Vector3(-0.48, 1.32, 0.55),
    new THREE.Vector3(-0.42, 1.52, 0.55),
  );
  const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.032, 8, false), steelMat);
  const kHandle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 14, Math.PI), brassMat);
  kHandle.position.set(-0.9, 1.48, 0.55);
  group.add(burner, flame, kettle, spout, kHandle);

  // Metal Serving Tray + Sculpted LatheGeometry Kulhads + Glass Biscuit Jar
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.03, 18), steelMat);
  tray.scale.set(1.4, 1, 0.85);
  tray.position.set(0.65, 1.015, 0.65);
  group.add(tray);
  const kulhadGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.055, 0),
    new THREE.Vector2(0.08, 0.14),
    new THREE.Vector2(0.086, 0.155),
    new THREE.Vector2(0.072, 0.155),
  ], 14);
  for (const [kx, kz] of [[0.28, 0.65], [0.56, 0.54], [0.76, 0.72], [1.02, 0.6]]) {
    const cup = new THREE.Mesh(kulhadGeo, kulhadMat);
    cup.position.set(kx, 1.03, kz);
    group.add(cup);
  }
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, roughness: 0.12 }),
  );
  jar.position.set(1.52, 1.18, 0.55);
  const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }));
  jarLid.position.y = 0.19;
  jar.add(jarLid);
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
  for (let b = 0; b < 3; b++) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bunMat);
    bun.scale.set(1, 0.68, 1);
    bun.position.set(1.52 + (b - 1) * 0.04, 1.07 + b * 0.08, 0.55);
    group.add(bun);
  }
  group.add(jar);

  const signTex = textures.createShopSignTexture('CHAI TAPRI', 'MASALA CHAI · SNACKS', '#7c2d12', '#fde047');
  const signBack = new THREE.Mesh(
    createBeveledBoxGeo(3.9, 0.92, 0.14, 0.08, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.55 }),
  );
  signBack.position.set(0, 2.4, 1.62);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.68, 0.76, 0.08),
    new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.55 }),
  );
  sign.position.set(0, 2.4, 1.71);
  group.add(signBack, sign);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), bulbMat);
  bulb.position.set(0, 2.2, 1.15);
  group.add(bulb);

  return group;
}

// 6. Vice City Ocean Drive Art Deco Hotel (Stepped Pilasters, Eyebrow Canopies, 3D Balconies & Neon Ziggurat Crown)
export function createArtDecoHotel(
  width: number,
  depth: number,
  height: number,
  neonHex: number,
  textures: ProceduralTextureSet,
  emissiveMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();

  const stuccoTrimMat = new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.58, metalness: 0.08 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 });
  const lobbyGlassMat = new THREE.MeshStandardMaterial({
    map: textures.glassTower,
    emissiveMap: textures.glassTowerEmissive,
    emissive: 0xffe4a0,
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.7,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: neonHex,
    emissive: neonHex,
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });

  // Raised Terrazzo Entry Plinth + Main Hotel Tower Body
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.55, depth + 1.2), stuccoTrimMat);
  plinth.position.y = 0.275;
  plinth.receiveShadow = true;
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), emissiveMat);
  body.position.y = height * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(plinth, body);

  // Vertical Fluted Corner & Center Art Deco Pilasters (breaking the box silhouette!)
  const hw = width * 0.5;
  const hd = depth * 0.5;
  for (const px of [-hw, hw]) {
    for (const pz of [-hd, hd]) {
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, height + 1.4, 14), stuccoTrimMat);
      fin.position.set(px, (height + 1.4) * 0.5, pz);
      fin.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), stuccoTrimMat);
      cap.position.set(px, height + 1.4, pz);
      group.add(fin, cap);
    }
  }
  // Center vertical Art Deco tower spine fin + vertical neon tube on Ocean Drive & street side
  for (const side of [-1, 1]) {
    const spine = new THREE.Mesh(new THREE.BoxGeometry(2.2, height + 3.4, 0.9), stuccoTrimMat);
    spine.position.set(0, (height + 3.4) * 0.5, side * (hd + 0.15));
    spine.castShadow = true;
    const vNeon = new THREE.Mesh(new THREE.BoxGeometry(0.28, height + 1.8, 0.28), neonMat);
    vNeon.position.set(0, (height + 1.8) * 0.5 + 1.4, side * (hd + 0.64));
    group.add(spine, vNeon);
  }

  // Horizontal Wrap-Around Art Deco Eyebrow Canopies + Oceanfront 3D Balconies
  const floors = Math.max(2, Math.floor(height / 4.2));
  for (let f = 1; f <= floors; f++) {
    const fy = f * 3.8;
    if (fy >= height - 0.8) break;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.26, depth + 0.9), stuccoTrimMat);
    ledge.position.y = fy;
    ledge.castShadow = true;
    group.add(ledge);

    // Protruding Left & Right Front Balconies with Iron Railings
    for (const bx of [-width * 0.27, width * 0.27]) {
      const balcFloor = new THREE.Mesh(new THREE.BoxGeometry(width * 0.28, 0.22, 1.35), stuccoTrimMat);
      balcFloor.position.set(bx, fy, hd + 0.65);
      const balcRail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.28, 0.72, 0.1), darkMetalMat);
      balcRail.position.set(bx, fy + 0.45, hd + 1.25);
      group.add(balcFloor, balcRail);
    }
  }

  // Ground-Floor Illuminated Lobby Glass + Portico Canopy + Entrance Neon Strip
  for (const side of [-1, 1]) {
    const lobby = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 3.0, 0.3), lobbyGlassMat);
    lobby.position.set(0, 1.75, side * (hd + 0.04));
    const portico = new THREE.Mesh(new THREE.BoxGeometry(width * 0.58, 0.35, 2.2), stuccoTrimMat);
    portico.position.set(0, 3.35, side * (hd + 0.95));
    portico.castShadow = true;
    const porticoNeon = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 0.14, 2.28), neonMat);
    porticoNeon.position.set(0, 3.55, side * (hd + 0.95));
    group.add(lobby, portico, porticoNeon);
  }

  // Stepped Ziggurat Art Deco Roofline Crown, Neon Collar & Rooftop Chillers
  const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.75, depth + 0.5), stuccoTrimMat);
  roofParapet.position.y = height + 0.37;
  const crown = new THREE.Mesh(new THREE.BoxGeometry(width * 0.68, 2.4, depth * 0.68), stuccoTrimMat);
  crown.position.y = height + 1.5;
  crown.castShadow = true;
  const upperCrown = new THREE.Mesh(new THREE.BoxGeometry(width * 0.4, 1.6, depth * 0.4), stuccoTrimMat);
  upperCrown.position.y = height + 3.4;
  const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.4, depth + 0.6), neonMat);
  neonStrip.position.y = height - 0.35;
  const topNeon = new THREE.Mesh(new THREE.BoxGeometry(width * 0.7, 0.28, depth * 0.7), neonMat);
  topNeon.position.y = height + 2.75;
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.8), darkMetalMat);
  acUnit.position.set(-width * 0.25, height + 0.9, -depth * 0.2);
  group.add(roofParapet, crown, upperCrown, neonStrip, topNeon, acUnit);

  return group;
}

// 7. Pegassi Tower (Iconic Flared Granite Podium, Gold Exoskeleton Ribs, Sky-Terrace Setback, Helipad Truss & Twin Spires)
export function createPegassiTower(
  textures: ProceduralTextureSet,
  glassMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();

  const podiumMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.38,
    metalness: 0.62,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.92 });
  const cyanNeon = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.4 });
  const magentaNeon = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.4 });

  // Double-Height Colonnade Lobby Podium + Overhanging Entrance Canopy + PEGASSI Sign
  const podium = new THREE.Mesh(new THREE.BoxGeometry(24, 6.5, 24), podiumMat);
  podium.position.y = 3.25;
  podium.castShadow = true;
  podium.receiveShadow = true;
  const podiumCollar = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.55, 25.2), goldMat);
  podiumCollar.position.y = 6.6;
  const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(16, 4.4, 24.3), glassMat);
  lobbyGlass.position.y = 2.4;
  const entranceCanopy = new THREE.Mesh(new THREE.BoxGeometry(14, 0.45, 4.2), podiumMat);
  entranceCanopy.position.set(0, 4.7, 13.4);
  const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.16, 4.3), cyanNeon);
  canopyGlow.position.set(0, 4.95, 13.4);
  const pegassiTex = textures.createShopSignTexture('PEGASSI TOWER', 'CORPORATE HQ · SKY HELIPAD', '#090d16', '#fbbf24');
  const pegassiSign = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 2.2, 0.35),
    new THREE.MeshStandardMaterial({ map: pegassiTex, emissiveMap: pegassiTex, emissive: 0xffffff, emissiveIntensity: 0.72 }),
  );
  pegassiSign.position.set(0, 5.7, 12.2);
  group.add(podium, podiumCollar, lobbyGlass, entranceCanopy, canopyGlow, pegassiSign);

  // Lower Curtain-Wall Shaft + Vertical Gold Exoskeleton Corner Columns + Mid Mechanical Louver Band
  const lowerShaft = new THREE.Mesh(new THREE.BoxGeometry(19, 36, 19), glassMat);
  lowerShaft.position.y = 24.5;
  lowerShaft.castShadow = true;
  lowerShaft.receiveShadow = true;
  group.add(lowerShaft);

  for (const cx of [-9.65, 9.65]) {
    for (const cz of [-9.65, 9.65]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.95, 36.8, 0.95), goldMat);
      rib.position.set(cx, 24.8, cz);
      group.add(rib);
    }
  }
  for (const mx of [-4.6, 4.6]) {
    const finFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 36, 19.6), podiumMat);
    finFront.position.set(mx, 24.5, 0);
    const finSide = new THREE.Mesh(new THREE.BoxGeometry(19.6, 36, 0.42), podiumMat);
    finSide.position.set(0, 24.5, mx);
    group.add(finFront, finSide);
  }

  // Mid-Tower Sky Terrace Setback + Glowing Neon Collar
  const mechBand = new THREE.Mesh(new THREE.BoxGeometry(20.0, 2.2, 20.0), podiumMat);
  mechBand.position.y = 42.2;
  const midNeon = new THREE.Mesh(new THREE.BoxGeometry(20.2, 0.35, 20.2), magentaNeon);
  midNeon.position.y = 43.35;
  group.add(mechBand, midNeon);

  // Upper Penthouse Shaft + Corner Ribs
  const penthouse = new THREE.Mesh(new THREE.BoxGeometry(14.6, 15.5, 14.6), glassMat);
  penthouse.position.y = 51.0;
  penthouse.castShadow = true;
  const crownCollar = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.9, 15.4), podiumMat);
  crownCollar.position.y = 58.9;
  const crownNeon = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.35, 15.6), cyanNeon);
  crownNeon.position.y = 59.4;
  group.add(penthouse, crownCollar, crownNeon);

  // Cantilevered Helipad Deck + Illuminated Gold Ring + Twin Broadcast Spires
  const helipad = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.0, 0.65, 24), podiumMat);
  helipad.position.y = 59.8;
  const heliRing = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.24, 8, 28), goldMat);
  heliRing.rotation.x = Math.PI / 2;
  heliRing.position.y = 60.15;
  for (const sx of [-5.2, 5.2]) {
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 11.5, 8), goldMat);
    spire.position.set(sx, 65.2, -5.2);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), magentaNeon);
    beacon.position.set(sx, 71.0, -5.2);
    group.add(spire, beacon);
  }
  group.add(helipad, heliRing);

  const shadow = createContactShadow(textures.contactShadow, 28, 28, 0.35);
  group.add(shadow);

  return group;
}

// 7B. Multi-Tier Architectural Downtown Glass Skyscrapers (Replaces Plain Box Towers!)
export function createDowntownSkyscraper(
  width: number,
  depth: number,
  height: number,
  accentHex: number,
  styleIndex: number,
  textures: ProceduralTextureSet,
  glassMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: styleIndex === 1 ? 0x334155 : 0x1e293b,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.42,
    metalness: 0.58,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: styleIndex === 2 ? 0xe2e8f0 : 0x94a3b8,
    roughness: 0.28,
    metalness: 0.78,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  // Tier 1: Street-Level Granite Lobby Podium + Glowing Entrance Canopy
  const podiumH = 5.4;
  const podium = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, podiumH, depth + 0.8), frameMat);
  podium.position.y = podiumH * 0.5;
  podium.castShadow = true;
  podium.receiveShadow = true;
  const lobbyCanopy = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.36, 2.8), trimMat);
  lobbyCanopy.position.set(0, 3.8, depth * 0.5 + 1.45);
  const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(width * 0.64, 0.14, 2.9), neonMat);
  canopyGlow.position.set(0, 4.0, depth * 0.5 + 1.45);
  group.add(podium, lobbyCanopy, canopyGlow);

  // Tier 2: Main Curtain-Wall Tower Shaft + External Vertical Structural Fins
  const lowerH = height * 0.58;
  const lowerShaft = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, lowerH, depth * 0.92), glassMat);
  lowerShaft.position.y = podiumH + lowerH * 0.5;
  lowerShaft.castShadow = true;
  lowerShaft.receiveShadow = true;
  group.add(lowerShaft);

  // Protruding Corner Columns + Mid-Facade Exoskeleton Ribs
  const lw = width * 0.46;
  const ld = depth * 0.46;
  for (const cx of [-lw, lw]) {
    for (const cz of [-ld, ld]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, lowerH + 0.6, 12), trimMat);
      col.position.set(cx, podiumH + lowerH * 0.5, cz);
      group.add(col);
    }
  }
  for (const off of [-width * 0.22, width * 0.22]) {
    const ribZ = new THREE.Mesh(new THREE.BoxGeometry(0.38, lowerH, depth * 0.95), frameMat);
    ribZ.position.set(off, podiumH + lowerH * 0.5, 0);
    const ribX = new THREE.Mesh(new THREE.BoxGeometry(width * 0.95, lowerH, 0.38), frameMat);
    ribX.position.set(0, podiumH + lowerH * 0.5, off);
    group.add(ribZ, ribX);
  }

  // Dark Louvered Mechanical Floor Band + Neon Setback Collar
  const mechY = podiumH + lowerH;
  const mechFloor = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 1.8, depth * 0.96), frameMat);
  mechFloor.position.y = mechY + 0.9;
  const setbackNeon = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.28, depth * 0.98), neonMat);
  setbackNeon.position.y = mechY + 1.9;
  group.add(mechFloor, setbackNeon);

  // Tier 3: Tapered Upper Tower Shaft + Stepped Crown
  const upperBaseY = mechY + 1.8;
  const upperH = Math.max(8, height - upperBaseY);
  const upperScale = styleIndex === 1 ? 0.72 : 0.78;
  const upperShaft = new THREE.Mesh(
    new THREE.BoxGeometry(width * upperScale, upperH, depth * upperScale),
    glassMat,
  );
  upperShaft.position.y = upperBaseY + upperH * 0.5;
  upperShaft.castShadow = true;
  upperShaft.receiveShadow = true;
  group.add(upperShaft);

  // Penthouse Crown Frame + Neon Trim + Rooftop HVAC Units + Broadcast Spire
  const crownY = upperBaseY + upperH;
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(width * (upperScale + 0.04), 1.4, depth * (upperScale + 0.04)),
    frameMat,
  );
  crown.position.y = crownY + 0.7;
  const topNeon = new THREE.Mesh(
    new THREE.BoxGeometry(width * (upperScale + 0.06), 0.34, depth * (upperScale + 0.06)),
    neonMat,
  );
  topNeon.position.y = crownY + 1.5;

  if (styleIndex === 0) {
    // Slanted Penthouse Wedge + Tall Spire
    const peak = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 3.6, depth * 0.52), glassMat);
    peak.position.y = crownY + 3.2;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.26, 9.5, 8), trimMat);
    spire.position.y = crownY + 9.4;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), beaconMat);
    beacon.position.y = crownY + 14.2;
    group.add(peak, spire, beacon);
  } else if (styleIndex === 1) {
    // Curved Architectural Sky-Arch Crown + Antenna Mast
    const arch = new THREE.Mesh(new THREE.TorusGeometry(width * 0.34, 0.68, 10, 22, Math.PI), trimMat);
    arch.position.set(0, crownY + 1.4, 0);
    const archNeon = new THREE.Mesh(new THREE.TorusGeometry(width * 0.34 + 0.55, 0.16, 8, 22, Math.PI), neonMat);
    archNeon.position.set(0, crownY + 1.4, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 7.5, 8), trimMat);
    mast.position.y = crownY + 5.2;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), beaconMat);
    beacon.position.y = crownY + 9.0;
    group.add(arch, archNeon, mast, beacon);
  } else {
    // Glass Pyramid Atrium Crown
    const pyramid = new THREE.Mesh(new THREE.ConeGeometry(width * 0.48, 5.2, 4), glassMat);
    pyramid.rotation.y = Math.PI / 4;
    pyramid.position.y = crownY + 4.1;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), beaconMat);
    beacon.position.y = crownY + 6.8;
    group.add(pyramid, beacon);
  }

  group.add(crown, topNeon);
  return group;
}

// 8. Watchtower
export function createWatchtower(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const concMat = new THREE.MeshStandardMaterial({ map: textures.concreteWall, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.3 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 14, 4.6), concMat);
  base.position.y = 7;
  base.castShadow = true;
  group.add(base);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.2, 6.2), roofMat);
  cab.position.y = 15.5;
  group.add(cab);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.2, 4), roofMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 18.2;
  group.add(cap);

  const searchlight = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 10), beaconMat);
  searchlight.position.set(0, 15.4, 3.3);
  group.add(searchlight);

  return group;
}

let _palmShared: {
  trunkMat: THREE.MeshStandardMaterial;
  frondMat: THREE.MeshStandardMaterial;
  frondLightMat: THREE.MeshStandardMaterial;
  frondGeo: THREE.BufferGeometry;
  coconutMat: THREE.MeshStandardMaterial;
  coconutGeo: THREE.SphereGeometry;
  flareGeo: THREE.CylinderGeometry;
} | null = null;

function buildArchedPalmFrondGeo(): THREE.BufferGeometry {
  const segs = 9;
  const len = 4.15;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = t * len;
    // Graceful upward arch then drooping tip
    const y = Math.sin(t * Math.PI * 0.78) * 0.78 - t * t * 1.45;
    // Tapered feather-blade width with slight serrated leaflet ripple
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const width = env * 0.86 * (0.86 + (i % 2) * 0.18);
    const droop = width * 0.36;
    // 3 vertices per cross-section: left edge, raised center midrib, right edge
    positions.push(-width, y - droop, z);
    positions.push(0, y + 0.08 * env, z);
    positions.push(width, y - droop, z);
    if (i < segs) {
      const r0 = i * 3;
      const r1 = (i + 1) * 3;
      indices.push(r0, r0 + 1, r1 + 1, r0, r1 + 1, r1);
      indices.push(r0 + 1, r0 + 2, r1 + 2, r0 + 1, r1 + 2, r1 + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 9. Palm Tree (Arched segmented pinnate fronds, ringed bark trunk, root flare & coconuts)
export function createPalmTree(textures: ProceduralTextureSet, heightScale = 1): THREE.Group {
  if (!_palmShared) {
    _palmShared = {
      trunkMat: new THREE.MeshStandardMaterial({
        color: 0x73543d,
        normalMap: textures.barkNormal,
        normalScale: new THREE.Vector2(0.95, 0.95),
        roughness: 0.9,
        metalness: 0.02,
      }),
      frondMat: new THREE.MeshStandardMaterial({
        color: 0x1f7f46,
        roughness: 0.62,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      frondLightMat: new THREE.MeshStandardMaterial({
        color: 0x2f9b55,
        roughness: 0.58,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      frondGeo: buildArchedPalmFrondGeo(),
      coconutMat: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.82 }),
      coconutGeo: new THREE.SphereGeometry(0.17, 8, 8),
      flareGeo: new THREE.CylinderGeometry(0.28, 0.52, 0.72, 10),
    };
  }
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.35, 2.8 * heightScale, 0.15),
    new THREE.Vector3(0.7, 5.8 * heightScale, 0.25),
    new THREE.Vector3(0.5, 8.2 * heightScale, 0.1),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.25, 9, false), _palmShared.trunkMat);
  trunk.castShadow = true;
  const flare = new THREE.Mesh(_palmShared.flareGeo, _palmShared.trunkMat);
  flare.position.y = 0.34;
  group.add(trunk, flare);

  const crown = new THREE.Group();
  crown.position.set(0.5, 8.15 * heightScale, 0.1);
  group.add(crown);

  // Clustered coconuts tucked beneath crown
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + 0.4;
    const nut = new THREE.Mesh(_palmShared.coconutGeo, _palmShared.coconutMat);
    nut.position.set(Math.cos(a) * 0.24, -0.22 - (c % 2) * 0.08, Math.sin(a) * 0.24);
    crown.add(nut);
  }

  // 10 gracefully arched fronds (lower spreading ring + upper sunlit shoots)
  for (let i = 0; i < 10; i++) {
    const upper = i >= 6;
    const f = new THREE.Mesh(_palmShared.frondGeo, upper ? _palmShared.frondLightMat : _palmShared.frondMat);
    f.rotation.y = (i / (upper ? 4 : 6)) * Math.PI * 2 + (upper ? 0.55 : 0);
    f.rotation.x = upper ? -0.34 : 0.06 + (i % 2) * 0.16;
    if (upper) f.scale.setScalar(0.82);
    crown.add(f);
  }

  const shadow = createContactShadow(textures.contactShadow, 3.8, 3.8, 0.38);
  group.add(shadow);

  return group;
}

// 10. Speedboat
export function createSpeedboat(): THREE.Group {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.3, envMapIntensity: 1.3 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.8 });

  const boatShape = new THREE.Shape();
  boatShape.moveTo(-4.5, 0);
  boatShape.lineTo(2.8, 0);
  boatShape.quadraticCurveTo(5.2, 0.4, 5.4, 1.35);
  boatShape.lineTo(-4.5, 1.25);
  boatShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(boatShape, {
    depth: 2.6,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.14,
    bevelSegments: 3,
  });
  hullGeo.translate(0, 0, -1.3);
  hullGeo.rotateY(-Math.PI / 2);

  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.castShadow = true;
  group.add(hull);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.22, 8.2), stripeMat);
  stripe.position.set(0, 0.8, 0);
  group.add(stripe);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 3.2), glassMat);
  cabin.position.set(0, 1.6, 0.5);
  group.add(cabin);

  return group;
}

let _streetLampShared: {
  poleMat: THREE.MeshStandardMaterial;
  baseGeo: THREE.LatheGeometry;
  shaftGeo: THREE.CylinderGeometry;
  armGeo: THREE.TubeGeometry;
  housingGeo: THREE.ExtrudeGeometry;
  bulbGeo: THREE.SphereGeometry;
} | null = null;

// 11. Street Lamp Post (Sculpted fluted pedestal + curved gooseneck arm + cobra-head luminaire)
export function createStreetLamp(lampMat: THREE.MeshStandardMaterial): THREE.Group {
  if (!_streetLampShared) {
    const baseProfile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.28, 0),
      new THREE.Vector2(0.28, 0.18),
      new THREE.Vector2(0.21, 0.28),
      new THREE.Vector2(0.18, 0.65),
      new THREE.Vector2(0.14, 0.8),
    ];
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.15, 0),
      new THREE.Vector3(0.18, 5.9, 0),
      new THREE.Vector3(0.88, 6.22, 0),
      new THREE.Vector3(1.58, 6.08, 0),
    ]);
    const hoodGeo = createBeveledBoxGeo(0.72, 0.18, 0.36, 0.08, 0.03);
    _streetLampShared = {
      poleMat: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.82 }),
      baseGeo: new THREE.LatheGeometry(baseProfile, 12),
      shaftGeo: new THREE.CylinderGeometry(0.072, 0.125, 4.5, 10),
      armGeo: new THREE.TubeGeometry(armCurve, 12, 0.056, 8, false),
      housingGeo: hoodGeo,
      bulbGeo: new THREE.SphereGeometry(0.22, 10, 8),
    };
  }
  const group = new THREE.Group();

  const base = new THREE.Mesh(_streetLampShared.baseGeo, _streetLampShared.poleMat);
  const shaft = new THREE.Mesh(_streetLampShared.shaftGeo, _streetLampShared.poleMat);
  shaft.position.y = 2.95;
  const arm = new THREE.Mesh(_streetLampShared.armGeo, _streetLampShared.poleMat);
  const housing = new THREE.Mesh(_streetLampShared.housingGeo, _streetLampShared.poleMat);
  housing.position.set(1.76, 6.06, 0);
  housing.rotation.z = -0.14;
  const bulb = new THREE.Mesh(_streetLampShared.bulbGeo, lampMat);
  bulb.scale.set(1.15, 0.34, 0.62);
  bulb.position.set(1.78, 5.96, 0);

  group.add(base, shaft, arm, housing, bulb);
  return group;
}

// 12. 4-Way Cantilever Traffic Signal Gantry
export interface TrafficSignalRig {
  group: THREE.Group;
  nsRed: THREE.MeshStandardMaterial;
  nsAmber: THREE.MeshStandardMaterial;
  nsGreen: THREE.MeshStandardMaterial;
  ewRed: THREE.MeshStandardMaterial;
  ewAmber: THREE.MeshStandardMaterial;
  ewGreen: THREE.MeshStandardMaterial;
}

export function createTrafficSignalGantry(): TrafficSignalRig {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.75 });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.4 });

  const makeBulbMat = (color: number) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.1,
      roughness: 0.25,
    });

  const nsRed = makeBulbMat(0xef4444);
  const nsAmber = makeBulbMat(0xf59e0b);
  const nsGreen = makeBulbMat(0x22c55e);
  const ewRed = makeBulbMat(0xef4444);
  const ewAmber = makeBulbMat(0xf59e0b);
  const ewGreen = makeBulbMat(0x22c55e);

  // Corner mast + two cantilevered arms overhanging N-S and E-W lanes
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 10), poleMat);
  mast.position.y = 3.1;
  mast.castShadow = true;
  group.add(mast);

  const armEW = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
  armEW.rotation.z = Math.PI / 2;
  armEW.position.set(2.5, 5.7, 0);
  group.add(armEW);

  const armNS = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
  armNS.rotation.x = Math.PI / 2;
  armNS.position.set(0, 5.7, 2.5);
  group.add(armNS);

  const buildHead = (
    x: number,
    z: number,
    rotY: number,
    rMat: THREE.MeshStandardMaterial,
    aMat: THREE.MeshStandardMaterial,
    gMat: THREE.MeshStandardMaterial,
  ) => {
    const h = new THREE.Group();
    h.position.set(x, 5.25, z);
    h.rotation.y = rotY;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.34), housingMat);
    h.add(box);
    const mats = [rMat, aMat, gMat];
    [0.32, 0, -0.32].forEach((ly, idx) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats[idx]);
      b.position.set(0, ly, 0.17);
      h.add(b);
      const bBack = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats[idx]);
      bBack.position.set(0, ly, -0.17);
      h.add(bBack);
    });
    group.add(h);
  };

  buildHead(3.8, 0, 0, nsRed, nsAmber, nsGreen);
  buildHead(0, 3.8, Math.PI / 2, ewRed, ewAmber, ewGreen);

  return { group, nsRed, nsAmber, nsGreen, ewRed, ewAmber, ewGreen };
}

// 13. Central Plaza Park Bench (Slatted teak wood + scrolled wrought-iron legs & armrests)
export function createParkBench(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8f522a, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.82 });

  // 4 contoured wooden seat slats
  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.045, 0.115), woodMat);
    slat.position.set(0, 0.45 + (i === 3 ? -0.015 : 0), -0.19 + i * 0.135);
    slat.rotation.x = i === 3 ? 0.18 : 0.03;
    slat.castShadow = true;
    group.add(slat);
  }
  // 3 gently reclined backrest slats
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.11, 0.042), woodMat);
    slat.position.set(0, 0.62 + i * 0.145, -0.24 - i * 0.035);
    slat.rotation.x = -0.2;
    slat.castShadow = true;
    group.add(slat);
  }

  // Curved wrought-iron side frames + scrolled armrests
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.26),
    new THREE.Vector3(0, 0.44, 0.22),
    new THREE.Vector3(0, 0.66, 0.18),
    new THREE.Vector3(0, 0.66, -0.22),
    new THREE.Vector3(0, 0.94, -0.32),
  ]);
  const rearLegCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.26),
    new THREE.Vector3(0, 0.44, -0.22),
    new THREE.Vector3(0, 0.66, -0.22),
  ]);
  const armGeo = new THREE.TubeGeometry(armCurve, 14, 0.032, 7, false);
  const rearGeo = new THREE.TubeGeometry(rearLegCurve, 8, 0.03, 7, false);
  for (const sx of [-0.9, 0.9]) {
    const front = new THREE.Mesh(armGeo, ironMat);
    front.position.x = sx;
    const rear = new THREE.Mesh(rearGeo, ironMat);
    rear.position.x = sx;
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 6), ironMat);
    brace.rotation.x = Math.PI / 2;
    brace.position.set(sx, 0.42, 0);
    group.add(front, rear, brace);
  }
  return group;
}

// 14. Beach Umbrella + Contoured Lounge Chair Set
export function createBeachUmbrellaSet(canopyHex: number): THREE.Group {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.6 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: canopyHex, roughness: 0.68, side: THREE.DoubleSide });
  const loungerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.58 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: canopyHex, roughness: 0.78 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 2.55, 10), poleMat);
  pole.position.y = 1.27;
  pole.castShadow = true;
  const domeProfile = [
    new THREE.Vector2(0.01, 0.58),
    new THREE.Vector2(0.55, 0.5),
    new THREE.Vector2(1.15, 0.28),
    new THREE.Vector2(1.62, 0.0),
    new THREE.Vector2(1.66, -0.14),
  ];
  const canopy = new THREE.Mesh(new THREE.LatheGeometry(domeProfile, 12), canopyMat);
  canopy.position.y = 2.15;
  canopy.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), poleMat);
  finial.position.y = 2.75;
  group.add(pole, canopy, finial);

  for (const lx of [-0.78, 0.78]) {
    const bed = new THREE.Mesh(createBeveledBoxGeo(0.7, 0.14, 1.85, 0.06, 0.025), loungerMat);
    bed.position.set(lx, 0.28, 0.35);
    bed.castShadow = true;
    const backrest = new THREE.Mesh(createBeveledBoxGeo(0.68, 0.12, 0.72, 0.05, 0.02), loungerMat);
    backrest.position.set(lx, 0.5, -0.45);
    backrest.rotation.x = 0.52;
    const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 4, 8), cushionMat);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(lx, 0.68, -0.64);
    const towel = new THREE.Mesh(createBeveledBoxGeo(0.56, 0.035, 1.15, 0.02, 0.008), cushionMat);
    towel.position.set(lx, 0.36, 0.45);
    group.add(bed, backrest, pillow, towel);
  }
  return group;
}

// 15. Lifeguard Watch Hut on Vice Beach
export function createLifeguardHut(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.55 });
  const coralMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.55 });

  for (const px of [-1.2, 1.2]) {
    for (const pz of [-1.2, 1.2]) {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 8), woodMat);
      stilt.position.set(px, 1.2, pz);
      stilt.castShadow = true;
      group.add(stilt);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 3.6), woodMat);
  deck.position.y = 2.35;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 2.5), tealMat);
  cabin.position.y = 3.5;
  cabin.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.0, 4), coralMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.1;
  group.add(deck, cabin, roof);
  return group;
}

// 16. Vice Mod Garage Props (Fuel/Air Pump + Tire Stack + Oil Drums)
export function createGarageProps(): THREE.Group {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45, metalness: 0.4 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
  const drumMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5, metalness: 0.4 });

  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.55), redMat);
  pump.position.set(0, 0.925, 0);
  pump.castShadow = true;
  group.add(pump);

  for (let i = 0; i < 3; i++) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.14, 10, 16), rubberMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(1.4, 0.14 + i * 0.25, 0.2);
    tire.castShadow = true;
    group.add(tire);
  }

  for (const dx of [-1.2, -1.9]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 12), drumMat);
    drum.position.set(dx, 0.475, -0.2);
    drum.castShadow = true;
    group.add(drum);
  }
  return group;
}

// 17. Indian Chowk Overhead Festive String Lights
export function createFestiveBunting(length: number, lampMat: THREE.MeshStandardMaterial): THREE.Group {
  const group = new THREE.Group();
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, length, 6), wireMat);
  wire.rotation.z = Math.PI / 2;
  group.add(wire);

  const colors = [0xfbbf24, 0xf43f5e, 0x22d3ee, 0x34d399];
  const count = Math.floor(length / 1.8);
  for (let i = 0; i <= count; i++) {
    const x = -length / 2 + i * 1.8;
    const sag = Math.sin((i / count) * Math.PI) * 0.45;
    const mat = i % 2 === 0 ? lampMat : new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), mat);
    bulb.position.set(x, -0.14 - sag, 0);
    group.add(bulb);
  }
  return group;
}

// 18. GTA V Inspired Vicewood Hills & Towering 3D "VICEWOOD" Horizon Sign
export function createVicewoodHillsAndSign(): THREE.Group {
  const group = new THREE.Group();
  const hillMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    metalness: 0.03,
  });
  const letterMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.28,
    roughness: 0.35,
  });
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.6 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x645d54, roughness: 0.94, metalness: 0.04 });

  // Continuous sculpted chaparral mountain ridge range (eliminates sharp ConeGeometry pyramids)
  const segX = 52;
  const segZ = 20;
  const spanX = 204;
  const spanZ = 58;
  const minZ = -60;
  const posArr: number[] = [];
  const colArr: number[] = [];
  const idxArr: number[] = [];

  const cFoothill = new THREE.Color(0x365314);
  const cMidSlope = new THREE.Color(0x4d7c0f);
  const cChaparral = new THREE.Color(0x6b7c32);
  const cGranite = new THREE.Color(0x78716c);
  const cCrest = new THREE.Color(0xa8a29e);
  const tmpCol = new THREE.Color();

  const ridgePeaks: Array<[number, number, number, number, number]> = [
    [-74, -36, 26.5, 29, 17],
    [-28, -32, 32.5, 28, 16],
    [16, -34, 36.5, 31, 17],
    [64, -35, 28.0, 27, 16],
  ];

  const evalRidgeH = (x: number, z: number): number => {
    const frontFade = THREE.MathUtils.smoothstep(z, -2, -16);
    const backFade = THREE.MathUtils.smoothstep(z, -60, -45);
    const sideFade = THREE.MathUtils.smoothstep(Math.abs(x), 102, 78);
    let h = 4.5 * frontFade * backFade * sideFade;
    for (const [px, pz, ph, sx, sz] of ridgePeaks) {
      const dx = (x - px) / sx;
      const dz = (z - pz) / sz;
      const d2 = dx * dx + dz * dz;
      // Asymmetric ridgeline with craggy shoulder spurs
      const ridgeCrest = Math.exp(-d2 * 0.92) * ph;
      const spur = Math.exp(-((dx * 0.72) ** 2 + (dz * 1.35) ** 2)) * ph * 0.28;
      h = Math.max(h, (ridgeCrest + spur) * backFade * sideFade);
    }
    const strata =
      Math.sin(x * 0.14 + z * 0.19) * 1.65 +
      Math.cos(x * 0.27 - z * 0.23) * 0.95 +
      Math.sin(x * 0.45 + z * 0.35) * 0.48;
    const raw = Math.max(0, h + strata * frontFade * backFade * sideFade * Math.min(1, h / 10));
    return raw;
  };

  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ;
    const z = minZ + tz * spanZ;
    for (let ix = 0; ix <= segX; ix++) {
      const tx = ix / segX;
      const x = -spanX * 0.5 + tx * spanX;
      const y = evalRidgeH(x, z);
      posArr.push(x, y, z);

      const hNorm = THREE.MathUtils.clamp(y / 36, 0, 1);
      const rockNoise = 0.5 + 0.5 * Math.sin(x * 0.22 + z * 0.31);
      if (hNorm < 0.28) {
        tmpCol.copy(cFoothill).lerp(cMidSlope, hNorm / 0.28);
      } else if (hNorm < 0.62) {
        tmpCol.copy(cMidSlope).lerp(cChaparral, (hNorm - 0.28) / 0.34);
        if (rockNoise > 0.68) tmpCol.lerp(cGranite, (rockNoise - 0.68) * 1.8);
      } else {
        tmpCol.copy(cGranite).lerp(cCrest, (hNorm - 0.62) / 0.38);
        if (rockNoise < 0.35) tmpCol.lerp(cChaparral, 0.35);
      }
      colArr.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }

  const stride = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      idxArr.push(a, c, b, b, c, d);
    }
  }

  const mountainGeo = new THREE.BufferGeometry();
  mountainGeo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  mountainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
  mountainGeo.setIndex(idxArr);
  mountainGeo.computeVertexNormals();

  const mountainMesh = new THREE.Mesh(mountainGeo, hillMat);
  mountainMesh.receiveShadow = true;
  mountainMesh.castShadow = true;
  group.add(mountainMesh);

  // Rocky retaining cliff boulders north of switchback road (clear of z=-114 road)
  for (let bx = -78; bx <= 78; bx += 14) {
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 1), rockMat);
    boulder.scale.set(1.7, 0.95, 1.1);
    boulder.position.set(bx, 1.35, -2.5);
    boulder.rotation.set(0.2, bx * 0.3, 0.15);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    group.add(boulder);
  }

  // 3D Block Letters Spelling "VICEWOOD" across the central ridge
  const glyphs: Record<string, Array<[number, number, number, number, number?]>> = {
    V: [[-1.3, 3.6, 0.85, 7.2, 0.24], [1.3, 3.6, 0.85, 7.2, -0.24]],
    I: [[0, 3.6, 0.9, 7.2], [0, 6.9, 2.8, 0.9], [0, 0.45, 2.8, 0.9]],
    C: [[-1.4, 3.6, 0.9, 7.2], [0.2, 6.75, 3.6, 0.95], [0.2, 0.45, 3.6, 0.95]],
    E: [[-1.4, 3.6, 0.9, 7.2], [0.2, 6.75, 3.4, 0.95], [0, 3.6, 2.8, 0.85], [0.2, 0.45, 3.4, 0.95]],
    W: [[-1.9, 3.6, 0.8, 7.2, 0.14], [-0.6, 2.8, 0.75, 5.2, -0.18], [0.6, 2.8, 0.75, 5.2, 0.18], [1.9, 3.6, 0.8, 7.2, -0.14]],
    O: [[-1.45, 3.6, 0.88, 7.2], [1.45, 3.6, 0.88, 7.2], [0, 6.75, 3.5, 0.95], [0, 0.45, 3.5, 0.95]],
    D: [[-1.45, 3.6, 0.9, 7.2], [1.45, 3.6, 0.88, 5.8], [0, 6.75, 3.1, 0.95], [0, 0.45, 3.1, 0.95]],
  };

  const word = 'VICEWOOD';
  const signGroup = new THREE.Group();
  signGroup.position.set(0, 15.2, -13.5);
  word.split('').forEach((ch, idx) => {
    const lx = (idx - (word.length - 1) / 2) * 6.8;
    const lg = new THREE.Group();
    lg.position.set(lx, Math.sin(idx * 0.45) * 0.7, 0);
    const bars = glyphs[ch] || [];
    for (const [bx, by, bw, bh, rotZ] of bars) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.85), letterMat);
      m.position.set(bx, by, 0);
      if (rotZ) m.rotation.z = rotZ;
      m.castShadow = true;
      lg.add(m);
    }
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 9.5, 6), trussMat);
    strut.position.set(0, -2.6, -1.3);
    strut.rotation.x = 0.26;
    lg.add(strut);
    signGroup.add(lg);
  });
  group.add(signGroup);
  return group;
}

// 19. GTA V Vespucci/Del Perro Pier + Spinning Neon Ferris Wheel
export function createFerrisWheelPier(textures: ProceduralTextureSet): {
  group: THREE.Group;
  wheel: THREE.Group;
} {
  const group = new THREE.Group();
  const deckMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.86 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.3 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const pinkRimMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.8,
    roughness: 0.25,
  });

  // Pier Deck extending from Beach into Vice Bay
  const deck = new THREE.Mesh(new THREE.BoxGeometry(46, 0.75, 11), deckMat);
  deck.position.set(16, 0.85, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  for (let px = -4; px <= 36; px += 8) {
    for (const pz of [-4.6, 4.6]) {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.2, 8), deckMat);
      piling.position.set(px, -0.4, pz);
      group.add(piling);
    }
  }

  // Amusement Arcade Booth at Pier Entrance
  const booth = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 3.4, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.55 }),
  );
  booth.position.set(4, 2.9, -2.5);
  booth.castShadow = true;
  const boothSign = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.95, 0.25), rimMat);
  boothSign.position.set(4, 4.8, -0.35);
  group.add(booth, boothSign);

  // Ferris Wheel A-Frame Legs
  const wheelCenterX = 28;
  const wheelCenterY = 14.2;
  for (const lz of [-2.4, 2.4]) {
    for (const dir of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 15.2, 8), steelMat);
      leg.position.set(wheelCenterX + dir * 3.8, 7.6, lz);
      leg.rotation.z = dir * 0.44;
      leg.castShadow = true;
      group.add(leg);
    }
  }

  // Rotating Ferris Wheel
  const wheel = new THREE.Group();
  wheel.position.set(wheelCenterX, wheelCenterY, 0);
  const rimFront = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.22, 10, 36), rimMat);
  rimFront.position.z = 1.4;
  const rimBack = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.22, 10, 36), pinkRimMat);
  rimBack.position.z = -1.4;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.8, 16), steelMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(rimFront, rimBack, hub);

  const gondolaColors = [0xf43f5e, 0x22d3ee, 0xfbbf24, 0x34d399, 0xa855f7, 0xf97316];
  const spokes = 12;
  for (let i = 0; i < spokes; i++) {
    const ang = (i / spokes) * Math.PI * 2;
    const gx = Math.cos(ang) * 10.5;
    const gy = Math.sin(ang) * 10.5;

    for (const sz of [-1.4, 1.4]) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 21.0, 6), steelMat);
      spoke.rotation.z = ang;
      spoke.position.z = sz;
      if (i < spokes / 2) wheel.add(spoke);
    }

    const gondola = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.45, 2.2),
      new THREE.MeshStandardMaterial({
        color: gondolaColors[i % gondolaColors.length],
        emissive: gondolaColors[i % gondolaColors.length],
        emissiveIntensity: 0.22,
        roughness: 0.35,
      }),
    );
    gondola.position.set(gx, gy, 0);
    wheel.add(gondola);
  }
  group.add(wheel);

  return { group, wheel };
}

// 20. Part 2: Arched Tropical Sea Bridge (Connects Mainland Ocean Drive <-> Starfish Island)
export function createSeaBridge(
  width: number,
  archHeight: number,
  textures: ProceduralTextureSet,
  roadMaterials: THREE.MeshStandardMaterial[],
  lampMat: THREE.MeshStandardMaterial,
  neonHex: number,
): THREE.Group {
  const group = new THREE.Group();
  const rampLen = 24;
  const centerLen = 56;
  const slopeLen = Math.hypot(rampLen, archHeight);
  const slopeAngle = Math.atan2(archHeight, rampLen);

  const makeBridgeRoadMat = (repeatLen: number) => {
    const tex = textures.asphalt.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.repeat.set(1, Math.max(1, Math.round(repeatLen / 12)));
    const nTex = textures.asphaltNormal.clone();
    nTex.colorSpace = THREE.NoColorSpace;
    nTex.needsUpdate = true;
    nTex.repeat.set(1, Math.max(1, Math.round(repeatLen / 12)));
    const rTex = textures.asphaltRoughness.clone();
    rTex.colorSpace = THREE.NoColorSpace;
    rTex.needsUpdate = true;
    rTex.repeat.set(1, Math.max(1, Math.round(repeatLen / 12)));
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      normalMap: nTex,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: rTex,
      roughness: 0.85,
      metalness: 0.08,
    });
    roadMaterials.push(mat);
    return mat;
  };

  const concMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: neonHex,
    emissive: neonHex,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });

  // Helper to build a tilted deck segment rotated around Z (local X = length along bridge)
  const addDeck = (cx: number, cy: number, segLen: number, tiltZ: number, mat: THREE.MeshStandardMaterial) => {
    const seg = new THREE.Group();
    seg.position.set(cx, cy, 0);
    seg.rotation.z = tiltZ;

    const roadGeo = new THREE.BoxGeometry(width, 0.08, segLen);
    roadGeo.rotateY(Math.PI / 2);
    const roadMesh = new THREE.Mesh(roadGeo, mat);
    roadMesh.position.y = 0.01;
    roadMesh.receiveShadow = true;
    seg.add(roadMesh);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.55, width + 1.4), concMat);
    slab.position.y = -0.26;
    slab.castShadow = true;
    slab.receiveShadow = true;
    seg.add(slab);

    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.85, 0.45), concMat);
      curb.position.set(0, 0.42, side * (width * 0.5 + 0.35));
      curb.castShadow = true;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.14, 0.22), railMat);
      rail.position.set(0, 0.98, side * (width * 0.5 + 0.35));
      const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.12, 0.1), neonMat);
      neonTrim.position.set(0, 0.66, side * (width * 0.5 + 0.12));
      seg.add(curb, rail, neonTrim);
    }
    group.add(seg);
  };

  // Bridge spans local X from -52 (world x=84) to +52 (world x=188), center at x=0 (world x=136)
  // West Ramp (-52 to -28): rises 0 -> archHeight
  addDeck(-40, archHeight * 0.5, slopeLen, slopeAngle, makeBridgeRoadMat(slopeLen));
  // Center Elevated Span (-28 to +28): flat at archHeight
  addDeck(0, archHeight, centerLen, 0, makeBridgeRoadMat(centerLen));
  // East Ramp (+28 to +52): drops archHeight -> 0
  addDeck(40, archHeight * 0.5, slopeLen, -slopeAngle, makeBridgeRoadMat(slopeLen));

  // Concrete Marine Piers into Atlantic Water
  for (const px of [-36, -20, 0, 20, 36]) {
    const deckY = px === 0 || Math.abs(px) === 20 ? archHeight : archHeight * 0.66;
    for (const pz of [-width * 0.38, width * 0.38]) {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, deckY + 2.8, 10), concMat);
      pier.position.set(px, (deckY - 2.4) * 0.5, pz);
      pier.castShadow = true;
      group.add(pier);
    }
  }

  // Twin Suspension Steel Arches + Lamps on Center Span
  for (const side of [-1, 1]) {
    const archZ = side * (width * 0.5 + 0.35);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.2, 0.85), railMat);
    tower.position.set(0, archHeight + 4.4, archZ);
    tower.castShadow = true;
    group.add(tower);

    for (const dir of [-1, 1]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 20, 6), neonMat);
      cable.position.set(dir * 9, archHeight + 4.4, archZ);
      cable.rotation.z = dir * 1.14;
      group.add(cable);
    }
  }

  for (const lx of [-22, -10, 10, 22]) {
    for (const side of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.4, 8), railMat);
      pole.position.set(lx, archHeight + 2.2, side * (width * 0.5 + 0.35));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), lampMat);
      bulb.position.set(lx, archHeight + 4.4, side * (width * 0.44));
      group.add(pole, bulb);
    }
  }

  return group;
}

// 21. Part 2: Elevated Highway Flyover (Vice Skyline Expressway)
export function createHighwayFlyover(
  width: number,
  deckHeight: number,
  textures: ProceduralTextureSet,
  roadMaterials: THREE.MeshStandardMaterial[],
  lampMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const rampLen = 24;
  const centerLen = 104;
  const slopeLen = Math.hypot(rampLen, deckHeight);
  const slopeAngle = Math.atan2(deckHeight, rampLen);

  const makeFlyMat = (repeatLen: number) => {
    const tex = textures.asphalt.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.repeat.set(1, Math.max(1, Math.round(repeatLen / 12)));
    const nTex = textures.asphaltNormal.clone();
    nTex.colorSpace = THREE.NoColorSpace;
    nTex.needsUpdate = true;
    nTex.repeat.set(1, Math.max(1, Math.round(repeatLen / 12)));
    const rTex = textures.asphaltRoughness.clone();
    rTex.colorSpace = THREE.NoColorSpace;
    rTex.needsUpdate = true;
    rTex.repeat.set(1, Math.max(1, Math.round(repeatLen / 12)));
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      normalMap: nTex,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: rTex,
      roughness: 0.85,
      metalness: 0.08,
    });
    roadMaterials.push(mat);
    return mat;
  };

  const concMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.45 });

  const addSeg = (cx: number, cy: number, segLen: number, tiltZ: number, mat: THREE.MeshStandardMaterial) => {
    const seg = new THREE.Group();
    seg.position.set(cx, cy, 0);
    seg.rotation.z = tiltZ;

    const roadGeo = new THREE.BoxGeometry(width, 0.08, segLen);
    roadGeo.rotateY(Math.PI / 2);
    const road = new THREE.Mesh(roadGeo, mat);
    road.position.y = 0.01;
    road.receiveShadow = true;
    seg.add(road);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.65, width + 1.1), concMat);
    slab.position.y = -0.32;
    slab.castShadow = true;
    slab.receiveShadow = true;
    seg.add(slab);

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.9, 0.38), barrierMat);
      wall.position.set(0, 0.45, side * (width * 0.5 + 0.28));
      wall.castShadow = true;
      seg.add(wall);
    }
    group.add(seg);
  };

  // Total span: -76 to +76 (152m); Ramps [-76..-52] and [52..76]; Center [-52..52]
  addSeg(-64, deckHeight * 0.5, slopeLen, slopeAngle, makeFlyMat(slopeLen));
  addSeg(0, deckHeight, centerLen, 0, makeFlyMat(centerLen));
  addSeg(64, deckHeight * 0.5, slopeLen, -slopeAngle, makeFlyMat(slopeLen));

  // Support Pillars
  for (const px of [-46, -24, 0, 24, 46]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, deckHeight, 10), concMat);
    col.position.set(px, deckHeight * 0.5 - 0.15, 0);
    col.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, width * 0.88), concMat);
    cap.position.set(px, deckHeight - 0.55, 0);
    group.add(col, cap);
  }

  for (const lx of [-40, -16, 16, 40]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 8), barrierMat);
    pole.position.set(lx, deckHeight + 2.2, -width * 0.5 - 0.25);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), lampMat);
    bulb.position.set(lx, deckHeight + 4.4, -width * 0.45);
    group.add(pole, bulb);
  }

  return group;
}

// 22. Part 2: Starfish Island Vercetti / Malibu Estate Mansion + Infinity Pool
export function createVercettiMansion(
  textures: ProceduralTextureSet,
  neonMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const stuccoMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({
    map: textures.glassTower,
    emissiveMap: textures.glassTowerEmissive,
    emissive: 0xffe4a0,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.6,
  });

  // Grand Raised Terrace Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(22, 1.1, 28), stuccoMat);
  plinth.position.set(0, 0.55, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Main 3-Story Villa Hall
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(15, 11.5, 18), stuccoMat);
  mainHall.position.set(1.5, 6.2, 0);
  mainHall.castShadow = true;
  mainHall.receiveShadow = true;
  group.add(mainHall);

  // North & South Estate Wings
  for (const wz of [-10.5, 10.5]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(12, 8.2, 5.5), stuccoMat);
    wing.position.set(0.5, 4.6, wz);
    wing.castShadow = true;
    const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.8, 4), roofMat);
    wingRoof.rotation.y = Math.PI / 4;
    wingRoof.position.set(0.5, 10.0, wz);
    group.add(wing, wingRoof);
  }

  // Grand Pyramid Atrium Roof
  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 4.2, 4), roofMat);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.position.set(1.5, 14.0, 0);
  mainRoof.castShadow = true;
  group.add(mainRoof);

  // Glowing Front Glass Facade & Colonnade Pillars + 2nd-Story Balustrade Balcony
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8.5, 10.5), glassMat);
  frontGlass.position.set(-6.05, 5.8, 0);
  const midTrim = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.36, 18.6), trimMat);
  midTrim.position.set(1.5, 6.2, 0);
  const terraceBalcony = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 13.8), stuccoMat);
  terraceBalcony.position.set(-7.4, 5.2, 0);
  group.add(frontGlass, midTrim, terraceBalcony);

  for (const pz of [-6.2, -2.5, 2.5, 6.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 7.6, 12), stuccoMat);
    col.position.set(-8.6, 4.8, pz);
    col.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 1.1), trimMat);
    cap.position.set(-8.6, 8.48, pz);
    group.add(col, cap);
  }
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 14.8), trimMat);
  porticoRoof.position.set(-7.6, 8.8, 0);
  group.add(porticoRoof);

  // Grand Front Staircase Steps
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 7.6), stuccoMat);
    step.position.set(-11.4 - s * 0.85, 0.96 - s * 0.26, 0);
    group.add(step);
  }

  // Turquoise Infinity Pool beside the Villa
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.45, 13.4), stuccoMat);
  poolRim.position.set(-13.8, 0.22, -7.8);
  const poolWater = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.16, 12.0),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.45,
      envMapIntensity: 1.3,
    }),
  );
  poolWater.position.set(-13.8, 0.40, -7.8);
  const neonCrown = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 15.0), neonMat);
  neonCrown.position.set(-7.6, 9.2, 0);
  group.add(poolRim, poolWater, neonCrown);

  return group;
}

// 23. Part 2: Neon Malibu Club Exterior (Architectural Pilasters, Rooftop Lounge Parapet & VIP Canopy)
export function createMalibuClubBuilding(
  textures: ProceduralTextureSet,
  bulbMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    normalMap: textures.facadeNormal,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.55,
    metalness: 0.25,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.45, 14.8), steelMat);
  plinth.position.y = 0.225;
  const body = new THREE.Mesh(new THREE.BoxGeometry(17.8, 9.4, 13.8), wallMat);
  body.position.set(0, 4.7, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(plinth, body);

  // Corner & Front Pilasters + Rooftop Parapet & VIP HVAC Deck
  for (const px of [-8.85, -4.6, 4.6, 8.85]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.68, 9.8, 0.65), steelMat);
    pil.position.set(px, 4.9, 6.95);
    group.add(pil);
  }
  const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.75, 14.2), steelMat);
  roofParapet.position.set(0, 9.75, 0);
  const rooftopAc = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 2.4), steelMat);
  rooftopAc.position.set(-4.2, 10.6, -2.0);
  group.add(roofParapet, rooftopAc);

  const marqueeTex = textures.createShopSignTexture(
    'MALIBU CLUB',
    'VIP LOUNGE · NIGHTLIFE · VICE BAY',
    '#1e1b4b',
    '#f43f5e',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 2.8, 0.45),
    new THREE.MeshStandardMaterial({
      map: marqueeTex,
      emissive: 0xffffff,
      emissiveMap: marqueeTex,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    }),
  );
  sign.position.set(0, 7.6, 7.25);
  group.add(sign);

  const neonTop = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.35, 14.6), trimMat);
  neonTop.position.set(0, 10.15, 0);
  const neonMid = new THREE.Mesh(new THREE.BoxGeometry(18.3, 0.28, 14.3), cyanMat);
  neonMid.position.set(0, 4.6, 0);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 3.4), steelMat);
  canopy.position.set(0, 3.4, 8.4);
  const velvetRopeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 3.6), trimMat);
  velvetRopeL.position.set(-2.1, 0.45, 8.8);
  const velvetRopeR = velvetRopeL.clone();
  velvetRopeR.position.x = 2.1;
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.06, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.8 }),
  );
  carpet.position.set(0, 0.04, 8.8);
  const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 0.2), bulbMat);
  doorGlow.position.set(0, 1.4, 7.08);
  group.add(neonTop, neonMid, canopy, velvetRopeL, velvetRopeR, carpet, doorGlow);

  return group;
}

// 24. Part 2: Illuminated Vice City Street Billboard
export function createStreetBillboard(
  headline: string,
  subline: string,
  bgHex: string,
  accentHex: string,
  textures: ProceduralTextureSet,
): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.38 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 7.4, 10), steelMat);
  post.position.set(0, 3.7, 0);
  post.castShadow = true;
  const frame = new THREE.Mesh(createBeveledBoxGeo(9.55, 4.55, 0.46, 0.14, 0.06), steelMat);
  frame.position.set(0, 8.4, 0);
  frame.castShadow = true;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 0.6, 12), steelMat);
  collar.position.y = 0.3;
  // Maintenance catwalk ledges & angled floodlights
  const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  for (const sz of [-1, 1]) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.1, 0.85), steelMat);
    walk.position.set(0, 6.08, sz * 0.58);
    group.add(walk);
    for (const lx of [-3.0, 0, 3.0]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 6), steelMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(lx, 10.75, sz * 0.62);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.28), lampGlow);
      hood.position.set(lx, 10.68, sz * 1.12);
      hood.rotation.x = sz * 0.45;
      group.add(arm, hood);
    }
  }

  const boardTex = textures.createShopSignTexture(headline, subline, bgHex, accentHex);
  const faceMat = new THREE.MeshStandardMaterial({
    map: boardTex,
    emissive: 0xffffff,
    emissiveMap: boardTex,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });
  const frontFace = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.8, 0.08), faceMat);
  frontFace.position.set(0, 8.4, 0.27);
  const backFace = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.8, 0.08), faceMat);
  backFace.position.set(0, 8.4, -0.27);
  backFace.rotation.y = Math.PI;

  group.add(post, collar, frame, frontFace, backFace);
  return group;
}

export interface PoliceChopperRig {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
  beamGroup: THREE.Group;
  beamMat: THREE.MeshBasicMaterial;
  beaconLeftMat: THREE.MeshStandardMaterial;
  beaconRightMat: THREE.MeshStandardMaterial;
}

// 25. Part 3: 4-5 Star Police Air Patrol Chopper with Sweeping Searchlight Beam
export function createPoliceChopper(): PoliceChopperRig {
  const group = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x082f49,
    roughness: 0.12,
    metalness: 0.28,
    envMapIntensity: 1.3,
  });

  const fuselage = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 12), darkMat);
  fuselage.scale.set(0.95, 0.92, 1.95);
  fuselage.position.set(0, 1.55, 0.35);
  fuselage.castShadow = true;
  group.add(fuselage);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 2.7), whiteMat);
  stripe.position.set(0, 1.48, 0.12);
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    glassMat,
  );
  canopy.scale.set(0.92, 0.96, 1.48);
  canopy.rotation.x = Math.PI * 0.36;
  canopy.position.set(0, 1.68, 1.25);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 4.4, 10), darkMat);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 1.62, -3.15);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.72), whiteMat);
  tailFin.position.set(0, 2.1, -5.05);
  tailFin.rotation.x = -0.32;
  group.add(stripe, canopy, boom, tailFin);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.85, 0.15);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 3.6), darkMat);
    blade.rotation.y = ang;
    blade.position.set(Math.sin(ang) * 1.85, 0, Math.cos(ang) * 1.85);
    mainRotor.add(blade);
  }
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.22, 2.22, -5.05);
  for (let i = 0; i < 2; i++) {
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.12), whiteMat);
    tBlade.rotation.x = (i * Math.PI) / 2;
    tailRotor.add(tBlade);
  }
  group.add(mainRotor, tailRotor);

  const beaconLeftMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
  });
  const beaconRightMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x3b82f6,
    emissiveIntensity: 2.2,
  });
  const bL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), beaconLeftMat);
  bL.position.set(-0.62, 0.95, -0.4);
  const bR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), beaconRightMat);
  bR.position.set(0.62, 0.95, -0.4);
  group.add(bL, bR);

  // Volumetric Searchlight Cone (live SpotLight comes from pooled engine light)
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, 0.72, 1.9);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(6.8, 34, 18, 1, true), beamMat);
  beamCone.rotation.x = -Math.PI / 2;
  beamCone.position.z = 17;
  beamGroup.add(beamCone);
  group.add(beamGroup);

  return {
    group,
    mainRotor,
    tailRotor,
    beamGroup,
    beamMat,
    beaconLeftMat,
    beaconRightMat,
  };
}

export interface MalibuInteriorRig {
  group: THREE.Group;
  discoBall: THREE.Mesh;
  danceMats: THREE.MeshStandardMaterial[];
  dancers: CharacterRig[];
}

// 26. Part 4: Enterable Malibu Club Interior (Disco Floor, Mirror Ball, DJ Booth, Bar, VIP Lounge)
export function createMalibuClubInterior(textures: ProceduralTextureSet): MalibuInteriorRig {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x110e24, roughness: 0.72, metalness: 0.18 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.35 });
  const neonPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const neonCyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });

  // Main Floor & Enclosing Walls (28m x 24m x 8.2m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), floorMat);
  floor.position.set(0, -0.2, 0);
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), wallMat);
  ceiling.position.set(0, 8.2, 0);

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(28, 8.4, 0.5), wallMat);
  wallN.position.set(0, 4.1, -12);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(28, 8.4, 0.5), wallMat);
  wallS.position.set(0, 4.1, 12);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.4, 24), wallMat);
  wallW.position.set(-14, 4.1, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.4, 24), wallMat);
  wallE.position.set(14, 4.1, 0);
  group.add(floor, ceiling, wallN, wallS, wallW, wallE);

  // Neon Perimeter Wall Strips
  const stripN = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.18, 0.16), neonPinkMat);
  stripN.position.set(0, 4.8, -11.68);
  const stripW = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 23.2), neonCyanMat);
  stripW.position.set(-13.68, 4.8, 0);
  const stripE = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 23.2), neonPinkMat);
  stripE.position.set(13.68, 4.8, 0);
  group.add(stripN, stripW, stripE);

  // Illuminated 5x5 Disco Dance Floor Grid
  const danceMats: THREE.MeshStandardMaterial[] = [];
  const palette = [0xf43f5e, 0x22d3ee, 0xa855f7, 0xfbbf24];
  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const hex = palette[(Math.abs(gx) + Math.abs(gz)) % palette.length];
      const tMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: hex,
        emissiveIntensity: 0.75,
        roughness: 0.16,
        metalness: 0.4,
      });
      danceMats.push(tMat);
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.9), tMat);
      tile.position.set(gx * 2.05, 0.03, gz * 2.05 + 1.0);
      group.add(tile);
    }
  }

  // Spinning Mirror Disco Ball + Ceiling Rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 8), chromeMat);
  rod.position.set(0, 7.2, 1.0);
  const discoBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.85, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.95, roughness: 0.12, flatShading: true }),
  );
  discoBall.position.set(0, 6.2, 1.0);
  group.add(rod, discoBall);

  // Elevated DJ Stage & Turntables (North Wall)
  const stage = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.6, 4.2), wallMat);
  stage.position.set(0, 0.3, -8.8);
  const djDesk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 1.0), floorMat);
  djDesk.position.set(0, 1.15, -7.7);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.16, 1.04), neonCyanMat);
  deskTrim.position.set(0, 1.55, -7.7);
  const speakerL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.2), floorMat);
  speakerL.position.set(-3.6, 2.2, -9.2);
  const speakerR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.2), floorMat);
  speakerR.position.set(3.6, 2.2, -9.2);
  const signTex = textures.createShopSignTexture('MALIBU CLUB', 'LIVE SYNTHWAVE · DJ VICE', '#1e1b4b', '#22d3ee');
  const stageBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 2.6, 0.16),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.8 }),
  );
  stageBackdrop.position.set(0, 4.0, -11.62);
  group.add(stage, djDesk, deskTrim, speakerL, speakerR, stageBackdrop);

  // Neon Cocktail Bar Counter (East Side)
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 10.5), floorMat);
  barBase.position.set(9.4, 0.6, -1.0);
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 10.7), neonCyanMat);
  barTop.position.set(9.4, 1.25, -1.0);
  const backShelf = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.4, 9.0), wallMat);
  backShelf.position.set(12.8, 1.7, -1.0);
  group.add(barBase, barTop, backShelf);

  for (let i = 0; i < 5; i++) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.78, 10), chromeMat);
    stool.position.set(7.8, 0.39, -4.6 + i * 1.8);
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 10), velvetMat);
    cushion.position.set(7.8, 0.82, -4.6 + i * 1.8);
    group.add(stool, cushion);
  }

  // VIP Velvet Booths (West Side)
  for (let b = 0; b < 3; b++) {
    const bz = -4.5 + b * 4.5;
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 2.8), velvetMat);
    sofa.position.set(-12.2, 0.55, bz);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), chromeMat);
    table.position.set(-10.1, 0.72, bz);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.34, 8), neonPinkMat);
    lamp.position.set(-10.1, 0.92, bz);
    group.add(sofa, table, lamp);
  }

  // Exit Portal Frame (South Wall)
  const exitTex = textures.createShopSignTexture('EXIT DOOR', 'PRESS E · STARFISH STREET', '#0f172a', '#f43f5e');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.1, 0.14),
    new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 0.9 }),
  );
  exitSign.position.set(0, 3.3, 11.65);
  exitSign.rotation.y = Math.PI;
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.7, 0.2), neonPinkMat);
  exitDoor.position.set(0, 1.35, 11.75);
  group.add(exitSign, exitDoor);

  // Club Dancers + DJ
  const dancers: CharacterRig[] = [];
  const dancerDefs: Array<[number, number, number, number, number, number]> = [
    [0, 0.6, -9.0, 0, 0x22d3ee, 0x0f172a], // DJ behind turntables
    [-2.4, 0, 0.8, 0.5, 0xf43f5e, 0x1e293b],
    [2.6, 0, 1.8, -0.4, 0xa855f7, 0x0f172a],
    [0.2, 0, -2.0, 0.1, 0xfbbf24, 0x1e1b4b],
  ];
  for (const [dx, dy, dz, rot, top, pants] of dancerDefs) {
    const dancer = createNpcCharacter(top, pants, 0xc28661, Math.abs(dx) > 1, textures, 'fists');
    dancer.group.position.set(dx, dy, dz);
    dancer.group.rotation.y = rot;
    group.add(dancer.group);
    dancers.push(dancer);
  }

  return { group, discoBall, danceMats, dancers };
}

export interface BankInteriorRig {
  group: THREE.Group;
  vaultDoorPivot: THREE.Group;
  alarmBeaconMat: THREE.MeshStandardMaterial;
}

// 27. Part 4: Enterable Leonida Reserve Bank Lobby & Titanium Vault
export function createBankVaultInterior(textures: ProceduralTextureSet): BankInteriorRig {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.12 });
  const darkWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.24 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.18 });
  const cashMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65 });
  const emeraldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.65,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.15,
  });

  // Floor, Ceiling, Enclosing Walls (26m x 28m x 8.4m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 28), marbleMat);
  floor.position.set(0, -0.2, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 28), darkWallMat);
  ceiling.position.set(0, 8.4, 0);

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(26, 8.6, 0.5), darkWallMat);
  wallN.position.set(0, 4.2, -14);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(26, 8.6, 0.5), darkWallMat);
  wallS.position.set(0, 4.2, 14);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.6, 28), darkWallMat);
  wallW.position.set(-13, 4.2, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.6, 28), darkWallMat);
  wallE.position.set(13, 4.2, 0);
  group.add(floor, ceiling, wallN, wallS, wallW, wallE);

  // Center Emerald/Gold Marble Runner
  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 22), cashMat);
  runner.position.set(0, 0.02, 1.5);
  group.add(runner);

  // Grand Marble Pillars
  for (const px of [-6.8, 6.8]) {
    for (const pz of [-3.5, 4.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.65, 8.2, 14), marbleMat);
      col.position.set(px, 4.1, pz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.6), goldMat);
      cap.position.set(px, 8.0, pz);
      group.add(col, cap);
    }
  }

  // Reinforced Teller Counter (West Side)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 11.5), marbleMat);
  counter.position.set(-10.2, 0.62, 1.5);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 11.2), glassMat);
  glass.position.set(-9.55, 2.0, 1.5);
  group.add(counter, glass);

  // Heavy Concrete Vault Bulkhead with Open Portal at z = -9.8
  const bulkLeft = new THREE.Mesh(new THREE.BoxGeometry(10.6, 8.2, 0.9), steelMat);
  bulkLeft.position.set(-7.6, 4.1, -9.8);
  const bulkRight = new THREE.Mesh(new THREE.BoxGeometry(10.6, 8.2, 0.9), steelMat);
  bulkRight.position.set(7.6, 4.1, -9.8);
  const bulkTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.6, 0.9), steelMat);
  bulkTop.position.set(0, 6.4, -9.8);
  group.add(bulkLeft, bulkRight, bulkTop);

  // Circular Titanium Vault Door on Hinge Pivot (swings open when cracked!)
  const vaultDoorPivot = new THREE.Group();
  vaultDoorPivot.position.set(-2.3, 2.3, -9.4);
  const doorDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.42, 24), steelMat);
  doorDisc.rotation.x = Math.PI / 2;
  doorDisc.position.set(2.3, 0, 0);
  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 10, 20), goldMat);
  wheelRing.position.set(2.3, 0, 0.28);
  const wheelBarA = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.1), goldMat);
  wheelBarA.position.set(2.3, 0, 0.28);
  const wheelBarB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 0.1), goldMat);
  wheelBarB.position.set(2.3, 0, 0.28);
  vaultDoorPivot.add(doorDisc, wheelRing, wheelBarA, wheelBarB);
  group.add(vaultDoorPivot);

  // Gold Bullion & Cash Pallets Inside Vault Alcove (z = -11.5..-13.5)
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 1.15), goldMat);
    bar.position.set(-1.1 + (i % 3) * 1.1, 0.18 + Math.floor(i / 3) * 0.36, -12.6);
    group.add(bar);
  }
  for (let c = 0; c < 4; c++) {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.9), cashMat);
    stack.position.set(2.2 + (c % 2) * 1.15, 0.28 + Math.floor(c / 2) * 0.56, -12.3);
    group.add(stack);
  }

  // Vault Security Terminal beside door
  const termPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.25, 0.7), darkWallMat);
  termPedestal.position.set(3.6, 0.62, -8.8);
  const termScreen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 0.12), emeraldGlowMat);
  termScreen.position.set(3.6, 1.38, -8.5);
  group.add(termPedestal, termScreen);

  // Bank Banner + Exit Door
  const bankTex = textures.createShopSignTexture('VICE RESERVE VAULT', 'HIGH SECURITY TITANIUM', '#064e3b', '#34d399');
  const bankSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.8, 0.16),
    new THREE.MeshStandardMaterial({ map: bankTex, emissive: 0xffffff, emissiveMap: bankTex, emissiveIntensity: 0.75 }),
  );
  bankSign.position.set(0, 6.2, -9.24);
  const exitTex = textures.createShopSignTexture('EXIT DOOR', 'PRESS E · DOWNTOWN STREET', '#0f172a', '#34d399');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.1, 0.14),
    new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 0.85 }),
  );
  exitSign.position.set(0, 3.3, 13.65);
  exitSign.rotation.y = Math.PI;
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.7, 0.2), emeraldGlowMat);
  exitDoor.position.set(0, 1.35, 13.75);
  group.add(bankSign, exitSign, exitDoor);

  // Heist Alarm Beacon (lights driven by engine's pooled interiorPointLights)
  const alarmBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.25,
  });
  const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), alarmBeaconMat);
  beaconMesh.position.set(0, 7.6, -8.8);
  group.add(beaconMesh);

  return { group, vaultDoorPivot, alarmBeaconMat };
}

// 28. Part 6: Street Fire Hydrant Prop (Destructible with Pressurized Water Geyser)
export function createFireHydrant(): THREE.Group {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.25 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.14, 10), redMat);
  base.position.y = 0.07;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.54, 10), redMat);
  body.position.y = 0.4;
  body.castShadow = true;
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10), redMat);
  flange.position.y = 0.68;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), redMat);
  dome.position.y = 0.72;
  const topNut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 6), silverMat);
  topNut.position.y = 0.9;
  const sideNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 8), silverMat);
  sideNozzle.rotation.z = Math.PI / 2;
  sideNozzle.position.y = 0.5;
  const frontNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 8), silverMat);
  frontNozzle.rotation.x = Math.PI / 2;
  frontNozzle.position.set(0, 0.5, 0.16);
  g.add(base, body, flange, dome, topNut, sideNozzle, frontNozzle);
  return g;
}

export interface MansionInteriorRig {
  group: THREE.Group;
  chandelierA: THREE.Group;
  chandelierB: THREE.Group;
}

// 29. Part 6: Enterable Vercetti Estate Mansion Grand Hall
export function createMansionInterior(textures: ProceduralTextureSet): MansionInteriorRig {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.08 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });
  const mahoganyMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.52 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.6 });
  const chandelierGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0.78,
  });

  // Grand Hall Floor, Ceiling & Enclosing Walls (28m x 26m x 9m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 26), marbleMat);
  floor.position.set(0, -0.2, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 26), creamWallMat);
  ceiling.position.set(0, 9.0, 0);

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 0.5), creamWallMat);
  wallN.position.set(0, 4.5, -13);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 0.5), creamWallMat);
  wallS.position.set(0, 4.5, 13);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.2, 26), creamWallMat);
  wallW.position.set(-14, 4.5, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.2, 26), creamWallMat);
  wallE.position.set(14, 4.5, 0);
  group.add(floor, ceiling, wallN, wallS, wallW, wallE);

  // Crimson Carpet Grand Runner & Center Medallion
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 19.5), crimsonMat);
  carpet.position.set(0, 0.02, 2.0);
  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.05, 24), goldMat);
  medallion.position.set(0, 0.025, 1.5);
  const medallionInner = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.06, 24), crimsonMat);
  medallionInner.position.set(0, 0.028, 1.5);
  group.add(carpet, medallion, medallionInner);

  // Mezzanine Balcony + Twin Grand Staircases (North End)
  const mezzanine = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.45, 6.2), marbleMat);
  mezzanine.position.set(0, 3.9, -9.8);
  const balust = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.9, 0.25), goldMat);
  balust.position.set(0, 4.55, -6.8);
  group.add(mezzanine, balust);

  for (const dir of [-1, 1]) {
    for (let s = 0; s < 10; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.39, 0.65), marbleMat);
      step.position.set(dir * 6.4, 0.2 + s * 0.38, -2.5 - s * 0.45);
      const runner = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.66), crimsonMat);
      runner.position.set(dir * 6.4, 0.21 + s * 0.38, -2.5 - s * 0.45);
      group.add(step, runner);
    }
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 8.8, 14), marbleMat);
    pillar.position.set(dir * 4.2, 4.4, -2.0);
    const pillarB = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 8.8, 14), marbleMat);
    pillarB.position.set(dir * 4.2, 4.4, 5.2);
    group.add(pillar, pillarB);
  }

  // Executive Vercetti Desk + Gold Trophy + Espresso Counter
  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 1.5), mahoganyMat);
  desk.position.set(0, 0.52, -8.2);
  const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.55, 10), goldMat);
  trophy.position.set(0.9, 1.32, -8.1);
  const signTex = textures.createShopSignTexture('VERCETTI ESTATE', 'STARFISH ISLAND · THE WORLD IS YOURS', '#450a0a', '#fbbf24');
  const crestSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.2, 0.16),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.72 }),
  );
  crestSign.position.set(0, 6.4, -12.64);
  group.add(desk, trophy, crestSign);

  // Espresso & Cigar Bar (East) + Leather VIP Lounge (West)
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.15, 7.6), mahoganyMat);
  bar.position.set(10.6, 0.58, 1.5);
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 7.8), goldMat);
  barTop.position.set(10.6, 1.2, 1.5);
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 5.4), leatherMat);
  sofa.position.set(-11.4, 0.48, 2.0);
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 3.2), mahoganyMat);
  table.position.set(-9.0, 0.26, 2.0);
  group.add(bar, barTop, sofa, table);

  // Hanging Golden Chandeliers
  const makeChandelier = (cz: number) => {
    const ch = new THREE.Group();
    ch.position.set(0, 7.3, cz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8), goldMat);
    stem.position.y = 0.8;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.08, 8, 20), goldMat);
    ring.rotation.x = Math.PI / 2;
    ch.add(stem, ring);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), chandelierGlowMat);
      bulb.position.set(Math.cos(a) * 1.35, 0.12, Math.sin(a) * 1.35);
      ch.add(bulb);
    }
    return ch;
  };
  const chandelierA = makeChandelier(-1.5);
  const chandelierB = makeChandelier(5.5);
  group.add(chandelierA, chandelierB);

  const exitTex = textures.createShopSignTexture('EXIT DOOR', 'PRESS E · STARFISH MANSION STEPS', '#0f172a', '#fbbf24');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.1, 0.14),
    new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 0.85 }),
  );
  exitSign.position.set(0, 3.3, 12.65);
  exitSign.rotation.y = Math.PI;
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.7, 0.2), goldMat);
  exitDoor.position.set(0, 1.35, 12.75);
  group.add(exitSign, exitDoor);

  return { group, chandelierA, chandelierB };
}

// 30. Part 7: Neon Stunt Ramp Wedge
export function createStuntRamp(
  width: number,
  length: number,
  height: number,
  neonHex: number,
): THREE.Group {
  const g = new THREE.Group();
  const halfL = length * 0.5;
  const slopeShape = new THREE.Shape();
  slopeShape.moveTo(-halfL, 0);
  slopeShape.lineTo(halfL, 0);
  slopeShape.lineTo(halfL, height);
  slopeShape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(slopeShape, {
    depth: width,
    bevelEnabled: false,
  });
  wedgeGeo.translate(0, 0, -width * 0.5);
  wedgeGeo.rotateY(-Math.PI / 2);

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.55,
    metalness: 0.35,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: neonHex,
    emissive: neonHex,
    emissiveIntensity: 1.1,
    roughness: 0.25,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });

  const wedge = new THREE.Mesh(wedgeGeo, deckMat);
  wedge.castShadow = true;
  wedge.receiveShadow = true;
  g.add(wedge);

  const slopeAngle = Math.atan2(height, length);
  const slopeHyp = Math.hypot(length, height);
  for (const sx of [-width * 0.48, width * 0.48]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, slopeHyp), neonMat);
    rail.position.set(sx, height * 0.5 + 0.08, 0);
    rail.rotation.x = -slopeAngle;
    g.add(rail);
  }
  for (let i = 0; i < 3; i++) {
    const frac = 0.25 + i * 0.28;
    const chev = new THREE.Mesh(new THREE.BoxGeometry(width * 0.65, 0.06, 0.38), hazardMat);
    chev.position.set(0, height * frac + 0.03, (frac - 0.5) * length);
    chev.rotation.x = -slopeAngle;
    g.add(chev);
  }
  return g;
}

export interface PoliceBarricadeRig {
  group: THREE.Group;
  lightLeftMat: THREE.MeshStandardMaterial;
  lightRightMat: THREE.MeshStandardMaterial;
  sawhorses: THREE.Group[];
  spikeStrip: THREE.Group;
}

// 31. Part 7 + Part 10: 3+ Star LCPD Sawhorse, Flashing Beacon & Spike Strip Roadblock
export function createPoliceRoadblock(): PoliceBarricadeRig {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const spikeSteelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
  const lightLeftMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.4,
  });
  const lightRightMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.4,
  });

  const sawhorses: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const sh = new THREE.Group();
    sh.position.set((i - 1) * 3.2, 0, 0);
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.34, 0.14), woodMat);
    board.position.y = 0.88;
    board.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 0.16), stripeMat);
    band.position.y = 0.88;
    for (const lx of [-1.05, 1.05]) {
      const legA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), stripeMat);
      legA.position.set(lx, 0.48, -0.18);
      legA.rotation.x = 0.22;
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), stripeMat);
      legB.position.set(lx, 0.48, 0.18);
      legB.rotation.x = -0.22;
      sh.add(legA, legB);
    }
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      i % 2 === 0 ? lightLeftMat : lightRightMat,
    );
    beacon.position.set(0, 1.15, 0);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 8), coneMat);
    cone.position.set(1.38, 0.28, 0.35);
    sh.add(board, band, beacon, cone);
    group.add(sh);
    sawhorses.push(sh);
  }

  // Yellow & Black Tire-Shredder Spike Strip deployed in front of roadblock
  const spikeStrip = new THREE.Group();
  spikeStrip.position.set(0, 0.02, 2.35);
  const baseMat = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.04, 0.48), woodMat);
  spikeStrip.add(baseMat);
  for (let s = -3.4; s <= 3.4; s += 0.38) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 4), spikeSteelMat);
    spike.position.set(s, 0.1, (Math.round(s * 3) % 2 === 0 ? 0.08 : -0.08));
    spikeStrip.add(spike);
  }
  group.add(spikeStrip);

  return { group, lightLeftMat, lightRightMat, sawhorses, spikeStrip };
}

// 32. Part 8: Drive-Through Pay 'n' Spray Instant Respray & Heat-Clear Gantry
export function createPayNSprayArch(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.34 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.15 });
  const cyanNeonMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.3,
    roughness: 0.2,
  });
  const pinkNeonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.3,
    roughness: 0.2,
  });
  const bollardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

  for (const sx of [-6.3, 6.3]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 1.8), steelMat);
    pillar.position.set(sx, 2.6, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    const neonBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 0.22), sx < 0 ? cyanNeonMat : pinkNeonMat);
    neonBar.position.set(sx + (sx < 0 ? 0.38 : -0.38), 2.5, 0);
    group.add(neonBar);

    for (const bz of [-1.25, 1.25]) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.95, 10), bollardMat);
      bollard.position.set(sx, 0.48, bz);
      group.add(bollard);
    }
  }

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.35, 2.6), steelMat);
  canopy.position.set(0, 5.4, 0);
  canopy.castShadow = true;
  group.add(canopy);

  const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(13.9, 0.14, 2.7), cyanNeonMat);
  neonTrim.position.set(0, 4.72, 0);
  group.add(neonTrim);

  // Twin Spray Mist Nozzles hanging under gantry
  for (const nx of [-2.4, 0, 2.4]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.45, 10), trimMat);
    nozzle.position.set(nx, 4.55, 0);
    group.add(nozzle);
  }

  const signTex = textures.createShopSignTexture(
    "PAY 'N' SPRAY",
    'RESPRAY · REPAIR · CLEAR HEAT ($150)',
    '#0f172a',
    '#22d3ee',
  );
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffffff,
    emissiveMap: signTex,
    emissiveIntensity: 0.72,
    roughness: 0.3,
  });
  for (const sz of [-1.32, 1.32]) {
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.15, 0.14), signMat);
    signBoard.position.set(0, 5.42, sz);
    if (sz < 0) signBoard.rotation.y = Math.PI;
    group.add(signBoard);
  }

  const bayStrip = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.04, 3.2),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.2 }),
  );
  bayStrip.position.set(0, 0.025, 0);
  group.add(bayStrip);

  return group;
}

// 33. Part 8: Ocean Drive Checkered Street Race Start / Finish Gantry
export function createRaceStartArch(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.38 });
  const goldNeonMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xfacc15,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  const roseNeonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });

  for (const sx of [-7.2, 7.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.6, 12), towerMat);
    post.position.set(sx, 2.8, 0);
    post.castShadow = true;
    group.add(post);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), sx < 0 ? goldNeonMat : roseNeonMat);
    beacon.position.set(sx, 5.8, 0);
    group.add(beacon);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 8), coneMat);
    cone.position.set(sx < 0 ? sx + 0.8 : sx - 0.8, 0.33, 0.6);
    group.add(cone);
  }

  const header = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.4, 0.9), towerMat);
  header.position.set(0, 5.5, 0);
  header.castShadow = true;
  group.add(header);

  const raceTex = textures.createShopSignTexture(
    'VICE SPRINT',
    '7-CHECKPOINT CIRCUIT · $4,500 PRIZE',
    '#18181b',
    '#facc15',
  );
  const raceMat = new THREE.MeshStandardMaterial({
    map: raceTex,
    emissive: 0xffffff,
    emissiveMap: raceTex,
    emissiveIntensity: 0.78,
    roughness: 0.25,
  });
  for (const sz of [-0.47, 0.47]) {
    const banner = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.22, 0.12), raceMat);
    banner.position.set(0, 5.5, sz);
    if (sz < 0) banner.rotation.y = Math.PI;
    group.add(banner);
  }

  // Solid 3D Checkered Start Line across Ocean Drive
  const checkWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const checkBlack = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  for (let i = 0; i < 12; i++) {
    for (let r = 0; r < 2; r++) {
      const sq = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.035, 0.95),
        (i + r) % 2 === 0 ? checkWhite : checkBlack,
      );
      sq.position.set(-5.2 + i * 0.95, 0.025, -0.5 + r * 0.95);
      group.add(sq);
    }
  }

  return group;
}

// 34. Part 9: Modern Vice Metro Glass Bus Stop Shelter with Bench & Illuminated Map
export function createBusStopShelter(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.28 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.38,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });

  for (const sx of [-1.55, 1.55]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 10), frameMat);
    post.position.set(sx, 1.28, -0.48);
    post.castShadow = true;
    group.add(post);
  }
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.15, 0.05), glassMat);
  backGlass.position.set(0, 1.32, -0.5);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 1.45), frameMat);
  roof.position.set(0, 2.55, 0.08);
  roof.castShadow = true;
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.48), woodMat);
  bench.position.set(-0.25, 0.48, -0.15);
  bench.castShadow = true;
  for (const bx of [-1.1, 0.6]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.42), frameMat);
    leg.position.set(bx, 0.23, -0.15);
    group.add(leg);
  }

  // Illuminated Metro Transit Map Panel
  const mapTex = textures.createShopSignTexture('VICE METRO', 'ROUTE 01 · OCEAN DR -> ESCOBAR', '#0f172a', '#38bdf8');
  const adBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.75, 0.22), frameMat);
  adBox.position.set(1.68, 1.22, -0.15);
  const adMat = new THREE.MeshStandardMaterial({ map: mapTex, emissive: 0xffffff, emissiveMap: mapTex, emissiveIntensity: 0.68 });
  const adPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.52, 0.04),
    [frameMat, frameMat, frameMat, frameMat, adMat, frameMat],
  );
  adPanel.position.set(1.68, 1.22, -0.03);
  group.add(backGlass, roof, bench, adBox, adPanel);
  return group;
}

// 35. Part 9: Glowing Street ATM & Sprunk Soda Vending Kiosk
export function createStreetKiosk(kind: 'atm' | 'soda', textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const isAtm = kind === 'atm';
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isAtm ? 0x1e293b : 0x15803d,
    metalness: 0.42,
    roughness: 0.38,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: isAtm ? 0x38bdf8 : 0x4ade80,
    emissive: isAtm ? 0x0ea5e9 : 0x22c55e,
    emissiveIntensity: 1.15,
    roughness: 0.18,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.25 });

  const cabinet = new THREE.Mesh(createBeveledBoxGeo(0.98, 1.9, 0.76, 0.08, 0.035), bodyMat);
  cabinet.position.y = 0.95;
  cabinet.castShadow = true;
  const hood = new THREE.Mesh(createBeveledBoxGeo(1.06, 0.14, 0.96, 0.06, 0.025), bodyMat);
  hood.position.set(0, 1.9, 0.1);
  const bezel = new THREE.Mesh(createBeveledBoxGeo(0.76, 0.64, 0.08, 0.04, 0.015), trimMat);
  bezel.position.set(0, 1.28, 0.37);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.54, 0.04), screenMat);
  screen.position.set(0, 1.28, 0.4);
  const headerTex = textures.createShopSignTexture(
    isAtm ? 'MAZE ATM' : 'SPRUNK',
    isAtm ? '24/7 CASH' : 'ICE COLD $2',
    isAtm ? '#0f172a' : '#14532d',
    isAtm ? '#38bdf8' : '#a3e635',
  );
  const header = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.26, 0.05),
    new THREE.MeshStandardMaterial({ map: headerTex, emissive: 0xffffff, emissiveMap: headerTex, emissiveIntensity: 0.75 }),
  );
  header.position.set(0, 1.72, 0.39);
  const tray = new THREE.Mesh(createBeveledBoxGeo(0.6, 0.2, 0.2, 0.03, 0.014), trimMat);
  tray.position.set(0, 0.58, 0.36);
  if (isAtm) {
    // 3D keypad + green-lit card slot
    const keypad = new THREE.Mesh(createBeveledBoxGeo(0.32, 0.2, 0.06, 0.02, 0.01), trimMat);
    keypad.position.set(-0.12, 0.84, 0.4);
    keypad.rotation.x = -0.35;
    const slotLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    slotLed.position.set(0.24, 0.88, 0.4);
    group.add(keypad, slotLed);
  } else {
    // Visible 3D colorful soda cans lined on display shelf
    const canCols = [0x22c55e, 0xef4444, 0xfacc15, 0x38bdf8];
    for (let c = 0; c < 4; c++) {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: canCols[c], metalness: 0.72, roughness: 0.22 }),
      );
      can.position.set(-0.21 + c * 0.14, 0.86, 0.38);
      group.add(can);
    }
  }
  group.add(cabinet, hood, bezel, screen, header, tray);
  return group;
}

// 36. Part 9: Civic Sidewalk Slatted Waste & Recycling Bin
export function createTrashBin(): THREE.Group {
  const group = new THREE.Group();
  const binMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.5, metalness: 0.38 });
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.78 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.76, 14), binMat);
  drum.position.y = 0.38;
  drum.castShadow = true;
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 6, 14), capMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.03;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.028), slatMat);
    slat.position.set(Math.cos(a) * 0.275, 0.38, Math.sin(a) * 0.275);
    slat.rotation.y = -a + Math.PI / 2;
    group.add(slat);
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
  dome.position.y = 0.76;
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.1), new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.9 }));
  chute.position.set(0, 0.86, 0.24);
  group.add(drum, baseRing, dome, chute);
  return group;
}

// 37. Part 9: Vice Beach Volleyball Net, Striped Loungers & Planted Surfboards
export function createBeachLoungeSet(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.7,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.35 });

  // Beach Volleyball Net & Court Lines
  for (const px of [-3.4, 3.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 8), poleMat);
    pole.position.set(px, 1.18, 0);
    pole.castShadow = true;
    group.add(pole);
  }
  const net = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.92, 0.03), netMat);
  net.position.set(0, 1.72, 0);
  const topTape = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.08, 0.05), woodMat);
  topTape.position.set(0, 2.18, 0);
  group.add(net, topTape);

  // Twin Colorful Striped Sun Loungers
  const colors = [0x06b6d4, 0xf43f5e];
  colors.forEach((col, i) => {
    const lx = i === 0 ? -1.4 : 1.4;
    const cushionMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 1.55), woodMat);
    base.position.set(lx, 0.24, 3.8);
    base.castShadow = true;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.09, 1.48), cushionMat);
    mattress.position.set(lx, 0.34, 3.8);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.65), cushionMat);
    backrest.position.set(lx, 0.56, 3.02);
    backrest.rotation.x = 0.58;
    group.add(base, mattress, backrest);
  });

  // Planted Fiberglass Surfboard
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 2.1, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.18 }),
  );
  board.position.set(3.85, 0.92, 3.2);
  board.rotation.z = -0.14;
  board.rotation.y = 0.32;
  board.castShadow = true;
  group.add(board);

  return group;
}

// 38. Part 11: Escobar International Airfield ATC Radar Tower & Steel Hangar
export function createEscobarTowerAndHangar(textures: ProceduralTextureSet): {
  group: THREE.Group;
  radarDish: THREE.Group;
} {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.52, roughness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.68,
  });

  // Open-Bay Aircraft Hangar
  const hangarBody = new THREE.Mesh(new THREE.BoxGeometry(15, 7.2, 16), steelMat);
  hangarBody.position.set(0, 3.6, 0);
  hangarBody.castShadow = true;
  hangarBody.receiveShadow = true;
  const hangarRoof = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 16.4, 16, 1, false, 0, Math.PI), roofMat);
  hangarRoof.rotation.z = Math.PI / 2;
  hangarRoof.rotation.y = Math.PI / 2;
  hangarRoof.position.set(0, 7.0, 0);
  const bayInterior = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 5.4, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.9 }),
  );
  bayInterior.position.set(0, 2.7, 7.6);
  const signTex = textures.createShopSignTexture('ESCOBAR INTL', 'AIRPORT & SEAPLANE TERMINAL', '#0f172a', '#22d3ee');
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 1.45, 0.16),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.75 }),
  );
  signBoard.position.set(0, 6.2, 8.12);
  group.add(hangarBody, hangarRoof, bayInterior, signBoard);

  // ATC Control Tower beside Hangar
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.35, 15.5, 8), concreteMat);
  shaft.position.set(-10.5, 7.75, -5.5);
  shaft.castShadow = true;
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 2.2, 2.8, 8), glassMat);
  cab.position.set(-10.5, 16.6, -5.5);
  const cabRoof = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.4, 0.55, 8), roofMat);
  cabRoof.position.set(-10.5, 18.2, -5.5);
  const beaconRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 }),
  );
  beaconRed.position.set(-10.5, 19.8, -5.5);

  const radarDish = new THREE.Group();
  radarDish.position.set(-10.5, 18.9, -5.5);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 0.24), concreteMat);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.75, 8), steelMat);
  mast.position.y = -0.35;
  radarDish.add(bar, mast);

  group.add(shaft, cab, cabRoof, beaconRed, radarDish);

  return { group, radarDish };
}

let _cypressShared: {
  barkMat: THREE.MeshStandardMaterial;
  canopyMat: THREE.MeshStandardMaterial;
  mossMat: THREE.MeshStandardMaterial;
  trunkGeo: THREE.CylinderGeometry;
  crownGeo: THREE.DodecahedronGeometry;
  drapeGeo: THREE.ConeGeometry;
} | null = null;

// 39. GTA 6 Map Expansion: Grassrivers Swamp Cypress Tree with Flared Buttress Trunk & Moss
export function createCypressTree(scale = 1): THREE.Group {
  if (!_cypressShared) {
    _cypressShared = {
      barkMat: new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.94 }),
      canopyMat: new THREE.MeshStandardMaterial({ color: 0x1e5631, roughness: 0.82 }),
      mossMat: new THREE.MeshStandardMaterial({ color: 0x6b7f5e, roughness: 0.9, side: THREE.DoubleSide }),
      trunkGeo: new THREE.CylinderGeometry(0.32, 0.95, 6.2, 8),
      crownGeo: new THREE.DodecahedronGeometry(1, 1),
      drapeGeo: new THREE.ConeGeometry(0.18, 1.6, 5),
    };
  }
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(_cypressShared.trunkGeo, _cypressShared.barkMat);
  trunk.scale.setScalar(scale);
  trunk.position.y = 3.1 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  for (const [cx, cy, cz, cr] of [
    [0, 6.8, 0, 2.7],
    [-1.4, 5.9, 0.9, 1.9],
    [1.5, 6.1, -0.8, 2.0],
  ]) {
    const crown = new THREE.Mesh(_cypressShared.crownGeo, _cypressShared.canopyMat);
    crown.scale.set(1.2 * cr * scale, 0.65 * cr * scale, 1.2 * cr * scale);
    crown.position.set(cx * scale, cy * scale, cz * scale);
    group.add(crown);
  }

  for (let m = 0; m < 4; m++) {
    const ang = (m / 4) * Math.PI * 2 + 0.4;
    const drape = new THREE.Mesh(_cypressShared.drapeGeo, _cypressShared.mossMat);
    drape.scale.setScalar(scale);
    drape.rotation.x = Math.PI;
    drape.position.set(Math.cos(ang) * 1.55 * scale, 4.7 * scale, Math.sin(ang) * 1.55 * scale);
    group.add(drape);
  }
  return group;
}

// 40. GTA 6 Map Expansion: Grassrivers Rustic Gator Shack & Swamp Boardwalk
export function createGatorShack(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.88 });
  const tinMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.62, roughness: 0.48 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.42, 8.5), woodMat);
  deck.position.set(0, 0.65, 0);
  deck.receiveShadow = true;
  group.add(deck);

  for (const sx of [-4.6, 4.6]) {
    for (const sz of [-3.6, 3.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.4, 8), woodMat);
      post.position.set(sx, 0.1, sz);
      group.add(post);
    }
  }

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 5.2), woodMat);
  cabin.position.set(0, 2.55, -0.6);
  cabin.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 6.8), tinMat);
  roof.position.set(0, 4.45, -0.4);
  roof.rotation.x = 0.14;
  roof.castShadow = true;

  const signTex = textures.createShopSignTexture('GRASSRIVERS', 'AIRBOAT & GATOR TOURS', '#14532d', '#a3e635');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.2, 0.16),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.72 }),
  );
  sign.position.set(0, 3.9, 2.12);
  group.add(cabin, roof, sign);
  return group;
}

// 41. GTA 6 Map Expansion: Vice Port Harbor Gantry Crane & Stacked Cargo Containers
export function createVicePortCrane(colorHex = 0xe11d48): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.55, roughness: 0.38 });
  const cabMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });

  for (const lx of [-4.2, 4.2]) {
    for (const lz of [-3.2, 3.2]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 19.5, 0.85), steelMat);
      leg.position.set(lx, 9.75, lz);
      leg.castShadow = true;
      group.add(leg);
    }
  }
  const bridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.4, 24.5), steelMat);
  bridgeBeam.position.set(0, 18.8, 4.2);
  bridgeBeam.castShadow = true;

  // Articulated sliding trolley + extensible dual cables + hanging swinging shipping container
  const trolleyGroup = new THREE.Group();
  trolleyGroup.position.set(0, 17.9, 6.5);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.6), cabMat);
  cab.position.set(0, -0.4, 0);
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 2.8), cableMat);
  trolleyGroup.add(cab, trolley);

  const wireGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.0, 6);
  const cableL = new THREE.Mesh(wireGeo, cableMat);
  cableL.position.set(-1.1, -3.5, 0);
  cableL.scale.y = 7.0;
  const cableR = new THREE.Mesh(wireGeo, cableMat);
  cableR.position.set(1.1, -3.5, 0);
  cableR.scale.y = 7.0;
  trolleyGroup.add(cableL, cableR);

  const spreaderGroup = new THREE.Group();
  spreaderGroup.position.set(0, -7.0, 0);
  const spreader = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 1.8), cableMat);
  const cargoMat = new THREE.MeshStandardMaterial({
    color: colorHex === 0xe11d48 ? 0x0284c7 : 0x16a34a,
    roughness: 0.48,
    metalness: 0.35,
  });
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 2.2), cargoMat);
  cargo.position.y = -1.25;
  spreaderGroup.add(spreader, cargo);
  trolleyGroup.add(spreaderGroup);

  group.add(bridgeBeam, trolleyGroup);
  group.userData.craneRig = { trolleyGroup, cableL, cableR, spreaderGroup };
  return group;
}

// 42. GTA 6 Map Expansion: South Keys Lighthouse & Tropical Tiki Pavilion
export function createSouthKeysLighthouseAndTiki(textures: ProceduralTextureSet): {
  group: THREE.Group;
  beaconBeam: THREE.Group;
} {
  const group = new THREE.Group();
  const towerWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const towerRed = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.58 });
  const darkIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.32 });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.8,
  });

  // Striped Coastal Lighthouse
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 6.0, 14), towerWhite);
  base.position.set(0, 3.0, 0);
  base.castShadow = true;
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 6.5, 14), towerRed);
  mid.position.set(0, 9.25, 0);
  mid.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.0, 5.5, 14), towerWhite);
  top.position.set(0, 15.25, 0);
  top.castShadow = true;
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.4, 14), darkIron);
  gallery.position.set(0, 18.1, 0);
  const lampOrb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), beaconMat);
  lampOrb.position.set(0, 19.3, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.8, 12), darkIron);
  cap.position.set(0, 20.8, 0);

  const beaconBeam = new THREE.Group();
  beaconBeam.position.set(0, 19.3, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 24, 14, 1, true), beamMat);
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 12;
  beaconBeam.add(cone);

  // Palm-Thatched Tiki Bar Pavilion beside Lighthouse
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.85 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.92 });
  const tikiDeck = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 6.5), woodMat);
  tikiDeck.position.set(-14, 0.18, 6);
  for (const px of [-17.5, -10.5]) {
    for (const pz of [3.2, 8.8]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.4, 8), woodMat);
      pole.position.set(px, 1.8, pz);
      group.add(pole);
    }
  }
  const tikiRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.4, 4), thatchMat);
  tikiRoof.rotation.y = Math.PI / 4;
  tikiRoof.position.set(-14, 4.5, 6);
  tikiRoof.castShadow = true;

  const signTex = textures.createShopSignTexture('SOUTH KEYS', 'TIKI BAY & LIGHTHOUSE', '#0c4a6e', '#fde047');
  const tikiSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 1.05, 0.16),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.72 }),
  );
  tikiSign.position.set(-14, 3.25, 9.25);

  group.add(base, mid, top, gallery, lampOrb, cap, beaconBeam, tikiDeck, tikiRoof, tikiSign);
  return { group, beaconBeam };
}

// 43. GTA 6 Map Expansion: Wynwood Neon Arts District Arch & Street Murals
export function createWynwoodNeonArch(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.35 });
  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.4,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
  });

  for (const sx of [-6.8, 6.8]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.8, 0.65), steelMat);
    col.position.set(sx, 2.9, 0);
    col.castShadow = true;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.8, 0.72), sx < 0 ? pinkMat : cyanMat);
    strip.position.set(sx, 2.9, 0);
    group.add(col, strip);
  }
  const span = new THREE.Mesh(new THREE.BoxGeometry(14.4, 1.35, 0.75), steelMat);
  span.position.set(0, 5.7, 0);
  const signTex = textures.createShopSignTexture('WYNWOOD ARTS', 'NEON DISTRICT · STREET MURALS', '#4c0519', '#22d3ee');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffffff,
    emissiveMap: signTex,
    emissiveIntensity: 0.85,
  });
  for (const sz of [-0.4, 0.4]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.15, 0.14), signMat);
    board.position.set(0, 5.7, sz);
    if (sz < 0) board.rotation.y = Math.PI;
    group.add(board);
  }
  group.add(span);
  return group;
}

// 44. GTA 6 Map Expansion: Overhead Interstate Highway Sign Gantry
export function createHighwaySignGantry(
  topText: string,
  subText: string,
  textures: ProceduralTextureSet,
): THREE.Group {
  const group = new THREE.Group();
  const galvMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.3 });
  for (const sx of [-7.4, 7.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 6.2, 8), galvMat);
    post.position.set(sx, 3.1, 0);
    post.castShadow = true;
    group.add(post);
  }
  const truss = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.42, 0.42), galvMat);
  truss.position.set(0, 5.9, 0);
  const signTex = textures.createShopSignTexture(topText, subText, '#065f46', '#f8fafc');
  const boardMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffffff,
    emissiveMap: signTex,
    emissiveIntensity: 0.42,
    roughness: 0.35,
  });
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.85, 0.24), galvMat);
  boardBack.position.set(0, 5.65, 0);
  for (const sz of [-0.14, 0.14]) {
    const face = new THREE.Mesh(new THREE.BoxGeometry(9.9, 1.65, 0.08), boardMat);
    face.position.set(0, 5.65, sz);
    if (sz < 0) face.rotation.y = Math.PI;
    group.add(face);
  }
  group.add(truss, boardBack);
  return group;
}

// 45. GTA 6 Map Expansion: Roadside Highway Speed Camera / Radar Trap
export function createSpeedCameraGantry(): {
  group: THREE.Group;
  flashMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.25 });
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.4, 10), poleMat);
  post.position.y = 2.2;
  post.castShadow = true;
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.62), boxMat);
  housing.position.set(0, 4.15, 0);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), poleMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 4.02, 0.34);
  const flashBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), flashMat);
  flashBulb.position.set(0, 4.38, 0.33);

  group.add(post, housing, lens, flashBulb);
  return { group, flashMat };
}

export interface GasStationRig {
  group: THREE.Group;
  pumpMeshes: THREE.Group[];
  pumpBodyMats: THREE.MeshStandardMaterial[];
}

// 46. Explodable Gas Station Canopy, Neon Price Sign & Twin Fuel Pumps
export function createGasStation(
  title: string,
  subtitle: string,
  textures: ProceduralTextureSet,
): GasStationRig {
  const group = new THREE.Group();
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 });
  const trimNeonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.15,
  });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });

  // Concrete pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.14, 9.2), concreteMat);
  pad.position.set(0, 0.07, 0);
  pad.receiveShadow = true;
  group.add(pad);

  // Overhead canopy + glowing red stripe
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.65, 8.4), canopyMat);
  canopy.position.set(0, 4.8, 0);
  canopy.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.95, 0.2, 8.55), trimNeonMat);
  stripe.position.set(0, 4.85, 0);
  group.add(canopy, stripe);

  // Branded fascia sign
  const signTex = textures.createShopSignTexture(title, subtitle, '#1e1b4b', '#fde047');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffffff,
    emissiveMap: signTex,
    emissiveIntensity: 0.85,
  });
  for (const sz of [-4.28, 4.28]) {
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.95, 0.14), signMat);
    fascia.position.set(0, 4.85, sz);
    if (sz < 0) fascia.rotation.y = Math.PI;
    group.add(fascia);
  }

  // 4 steel support columns
  for (const px of [-4.4, 4.4]) {
    for (const pz of [-3.2, 3.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.6, 10), pillarMat);
      col.position.set(px, 2.35, pz);
      col.castShadow = true;
      group.add(col);
    }
  }

  // 2 central Explodable Fuel Pump Islands
  const pumpMeshes: THREE.Group[] = [];
  const pumpBodyMats: THREE.MeshStandardMaterial[] = [];
  for (const px of [-2.2, 2.2]) {
    const island = new THREE.Group();
    island.position.set(px, 0.14, 0);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.0), concreteMat);
    curb.position.y = 0.09;
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.2,
      roughness: 0.35,
      metalness: 0.35,
    });
    const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.65, 0.56), pMat);
    pumpBody.position.y = 0.98;
    pumpBody.castShadow = true;
    const meter = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.42, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.55 }),
    );
    meter.position.y = 1.38;
    island.add(curb, pumpBody, meter);
    group.add(island);
    pumpMeshes.push(island);
    pumpBodyMats.push(pMat);
  }

  return { group, pumpMeshes, pumpBodyMats };
}

export interface AlligatorRig {
  group: THREE.Group;
  jaw: THREE.Group;
  tail: THREE.Group;
}

// 47. Animated Grassrivers Swamp Alligator
export function createAlligatorMesh(): AlligatorRig {
  const group = new THREE.Group();
  const scaleMat = new THREE.MeshStandardMaterial({ color: 0x2d4a22, roughness: 0.82 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0x657d47, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.75,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 1.85), scaleMat);
  body.position.set(0, 0.18, 0);
  body.castShadow = true;
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 1.75), bellyMat);
  belly.position.set(0, 0.05, 0);
  group.add(body, belly);

  // Dorsal ridges
  for (let r = -0.65; r <= 0.65; r += 0.26) {
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), scaleMat);
    ridge.position.set(0, 0.36, r);
    group.add(ridge);
  }

  // Head + Snapping Upper Jaw
  const jaw = new THREE.Group();
  jaw.position.set(0, 0.22, 0.92);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.82), scaleMat);
  snout.position.set(0, 0.05, 0.38);
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.76), bellyMat);
  lowerJaw.position.set(0, -0.06, 0.35);
  for (const ex of [-0.14, 0.14]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), eyeMat);
    eye.position.set(ex, 0.15, 0.12);
    jaw.add(eye);
  }
  jaw.add(snout, lowerJaw);
  group.add(jaw);

  // Articulated Whipping Tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.16, -0.92);
  const tailBase = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.55, 6), scaleMat);
  tailBase.rotation.x = -Math.PI / 2;
  tailBase.position.set(0, 0, -0.76);
  tail.add(tailBase);
  group.add(tail);

  // 4 Splayed Swamp Legs
  for (const lx of [-0.42, 0.42]) {
    for (const lz of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.2), scaleMat);
      leg.position.set(lx, 0.09, lz);
      leg.rotation.y = lx > 0 ? -0.3 : 0.3;
      group.add(leg);
    }
  }

  return { group, jaw, tail };
}

// 48. Vicewood Hills Underground Express Highway Tunnel (x = -76..76, z = -98)
export function createMountainTunnelShell(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
  const roadMat = new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.85 });
  const amberLightMat = new THREE.MeshBasicMaterial({ color: 0xfdba74 });

  // Sunken roadbed spanning x = -78..78 along z = -98
  const road = new THREE.Mesh(new THREE.BoxGeometry(156, 0.25, 11.5), roadMat);
  road.position.set(0, -2.28, -98);
  road.receiveShadow = true;
  group.add(road);

  // Concrete tunnel vault for central section (x = -48..48)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(96, 1.2, 13.5), concreteMat);
  roof.position.set(0, 3.6, -98);
  roof.castShadow = true;
  const rockCap = new THREE.Mesh(new THREE.BoxGeometry(92, 2.2, 16), rockMat);
  rockCap.position.set(0, 5.1, -98);
  group.add(roof, rockCap);

  for (const sz of [-104.2, -91.8]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(96, 6.2, 0.9), concreteMat);
    wall.position.set(0, 0.7, sz);
    group.add(wall);
  }

  // Entrance & Exit Portal Signage + Neon Strip Lights
  for (const dir of [-1, 1]) {
    const portal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.2, 14.5), concreteMat);
    portal.position.set(dir * 48, 1.2, -98);
    const signTex = textures.createShopSignTexture('VICEWOOD TUNNEL', 'I-95 EXPRESS BYPASS', '#064e3b', '#fde047');
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 1.35, 0.14),
      new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.7 }),
    );
    board.position.set(dir * 48.85, 3.9, -98);
    board.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(portal, board);
  }

  for (let lx = -40; lx <= 40; lx += 16) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.55), amberLightMat);
    strip.position.set(lx, 2.85, -98);
    group.add(strip);
  }

  return group;
}

// 49. Enterable Grassrivers Gator Shack Bar & Lounge Interior
export function createGatorBarInterior(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.85 });
  const plankWall = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.88 });
  const neonLime = new THREE.MeshStandardMaterial({
    color: 0xa3e635,
    emissive: 0x84cc16,
    emissiveIntensity: 0.65,
  });
  const feltMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 16), woodMat);
  floor.position.set(0, -0.2, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 16), plankWall);
  ceiling.position.set(0, 5.2, 0);
  const wallN = new THREE.Mesh(new THREE.BoxGeometry(18, 5.4, 0.4), plankWall);
  wallN.position.set(0, 2.6, -8);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(18, 5.4, 0.4), plankWall);
  wallS.position.set(0, 2.6, 8);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.4, 16), plankWall);
  wallW.position.set(-9, 2.6, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.4, 16), plankWall);
  wallE.position.set(9, 2.6, 0);
  group.add(floor, ceiling, wallN, wallS, wallW, wallE);

  // Wooden Bar Counter + Stools
  const bar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 1.4), plankWall);
  bar.position.set(-2.2, 0.58, -4.6);
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.1, 1.6), woodMat);
  barTop.position.set(-2.2, 1.18, -4.6);
  group.add(bar, barTop);
  for (let i = 0; i < 4; i++) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.72, 10), neonLime);
    stool.position.set(-4.8 + i * 1.7, 0.36, -3.2);
    group.add(stool);
  }

  // Swamp Pool Table
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.78, 1.85), plankWall);
  tableBase.position.set(4.2, 0.39, 1.0);
  const felt = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.5), feltMat);
  felt.position.set(4.2, 0.81, 1.0);
  group.add(tableBase, felt);

  const signTex = textures.createShopSignTexture('GATOR BAR', 'GRASSRIVERS BAYOU · ICE COLD DRINKS', '#14532d', '#bef264');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.5, 0.08),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.7 }),
  );
  sign.position.set(0, 3.3, -7.75);
  group.add(sign);

  const exitTex = textures.createShopSignTexture('EXIT BAR', 'PRESS E · GRASSRIVERS DOCK', '#0f172a', '#a3e635');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.95, 0.08),
    new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 0.7 }),
  );
  exitSign.position.set(0, 2.7, 7.75);
  exitSign.rotation.y = Math.PI;
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.4, 0.2), neonLime);
  exitDoor.position.set(0, 1.2, 7.82);
  group.add(exitSign, exitDoor);

  return group;
}

// 50. Enterable Escobar International Airport Departure Terminal Interior
export function createAirportTerminalInterior(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const tileMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.1 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.65,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 20), tileMat);
  floor.position.set(0, -0.2, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 20), wallMat);
  ceiling.position.set(0, 6.2, 0);
  const wallN = new THREE.Mesh(new THREE.BoxGeometry(24, 6.4, 0.4), wallMat);
  wallN.position.set(0, 3.1, -10);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(24, 6.4, 0.4), wallMat);
  wallS.position.set(0, 3.1, 10);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.4, 20), wallMat);
  wallW.position.set(-12, 3.1, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.4, 20), wallMat);
  wallE.position.set(12, 3.1, 0);
  group.add(floor, ceiling, wallN, wallS, wallW, wallE);

  // Check-In Desks + Security Metal Detector Arch
  const counter = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.15, 1.6), deskMat);
  counter.position.set(-4.5, 0.58, -6.2);
  const arch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 0.65), cyanMat);
  arch.position.set(5.5, 1.35, -1.5);
  const archHole = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.72), wallMat);
  archHole.position.set(5.5, 1.18, -1.5);
  group.add(counter, arch, archHole);

  // Baggage Claim Carousel Oval
  const carousel = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.55, 20), deskMat);
  carousel.scale.set(1.8, 1, 0.85);
  carousel.position.set(5.2, 0.28, 3.8);
  group.add(carousel);

  // Flight Departures Board
  const boardTex = textures.createShopSignTexture('ESCOBAR INTL', 'GATE A1 VICE · GATE B4 LIBERTY · ON TIME', '#020617', '#38bdf8');
  const boardMat = new THREE.MeshStandardMaterial({ map: boardTex, emissive: 0xffffff, emissiveMap: boardTex, emissiveIntensity: 0.65 });
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 2.0, 0.12),
    [deskMat, deskMat, deskMat, deskMat, boardMat, deskMat],
  );
  board.position.set(-3.5, 4.2, -9.75);
  group.add(board);

  const exitTex = textures.createShopSignTexture('EXIT TERMINAL', 'PRESS E · ESCOBAR RUNWAY', '#0f172a', '#22d3ee');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.0, 0.08),
    new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 0.68 }),
  );
  exitSign.position.set(0, 3.0, 9.75);
  exitSign.rotation.y = Math.PI;
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 0.2), cyanMat);
  exitDoor.position.set(0, 1.25, 9.82);
  group.add(exitSign, exitDoor);

  return group;
}

// 51. Vice City Collectible Jade Tiki Hidden Package Statue (Sculpted Lathe totem + carved face + feathered crown)
export function createJadeTikiMesh(): THREE.Group {
  const g = new THREE.Group();
  const jadeMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.45,
    metalness: 0.3,
    roughness: 0.22,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.18 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const totemProfile = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.4, -0.34),
    new THREE.Vector2(0.36, -0.2),
    new THREE.Vector2(0.28, 0.02),
    new THREE.Vector2(0.38, 0.24),
    new THREE.Vector2(0.34, 0.56),
    new THREE.Vector2(0.26, 0.68),
    new THREE.Vector2(0.01, 0.7),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(totemProfile, 16), jadeMat);
  const brow = new THREE.Mesh(createBeveledBoxGeo(0.62, 0.14, 0.26, 0.04, 0.02), jadeMat);
  brow.position.set(0, 0.46, 0.24);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 4), jadeMat);
  nose.rotation.y = Math.PI / 4;
  nose.position.set(0, 0.28, 0.36);
  const mouth = new THREE.Mesh(createBeveledBoxGeo(0.44, 0.12, 0.12, 0.03, 0.015), goldMat);
  mouth.position.set(0, 0.08, 0.29);
  for (const sx of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeMat);
    eye.position.set(sx, 0.36, 0.33);
    g.add(eye);
  }
  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.14, 14), goldMat);
  crownBand.position.y = 0.72;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 6), goldMat);
    plume.position.set(Math.cos(a) * 0.22, 0.94, Math.sin(a) * 0.22);
    plume.rotation.z = -Math.cos(a) * 0.25;
    plume.rotation.x = Math.sin(a) * 0.25;
    g.add(plume);
  }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.05, 10, 26),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.78 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.35;
  g.add(body, brow, nose, mouth, crownBand, ring);
  return g;
}

// 52. Vice City Rampage Crimson Skull Pickup (Anatomical sculpted skull + cheekbones + teeth + horns)
export function createRampageSkullMesh(): THREE.Group {
  const g = new THREE.Group();
  const skullMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c0a12, roughness: 0.9 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.35 });
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), skullMat);
  cranium.scale.set(0.95, 1.05, 1.08);
  cranium.position.y = 0.2;
  const jaw = new THREE.Mesh(createBeveledBoxGeo(0.4, 0.26, 0.38, 0.08, 0.03), skullMat);
  jaw.position.set(0, -0.14, 0.14);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (const sx of [-0.15, 0.15]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), darkMat);
    socket.position.set(sx, 0.14, 0.36);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    ember.position.set(sx, 0.14, 0.44);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), skullMat);
    cheek.position.set(sx * 1.65, 0.02, 0.24);
    // Curved mini obsidian horns
    const hornCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 1.9, 0.44, 0.04),
      new THREE.Vector3(sx * 3.1, 0.66, 0.08),
      new THREE.Vector3(sx * 2.5, 0.92, 0.16),
    );
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 8, 0.055, 6, false), boneMat);
    g.add(socket, ember, cheek, horn);
  }
  const nasal = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 3), darkMat);
  nasal.position.set(0, 0.02, 0.42);
  for (let t = -2; t <= 2; t++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.075, 0.05), boneMat);
    tooth.position.set(t * 0.068, -0.17, 0.34);
    g.add(tooth);
  }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.06, 10, 26),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.82 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.45;
  g.add(cranium, jaw, nasal, ring);
  return g;
}

// 53. Sunshine Autos Import/Export Car Dealership & Showroom (2-Tier Glass Showroom, Columns, Rooftop Billboard & Service Bays)
export function createSunshineAutosBuilding(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({
    map: textures.glassTower,
    emissiveMap: textures.glassTowerEmissive,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.55,
    roughness: 0.1,
    metalness: 0.72,
  });

  const showroom = new THREE.Mesh(new THREE.BoxGeometry(15.6, 6.2, 11.8), wallMat);
  showroom.position.set(0, 3.1, 0);
  showroom.castShadow = true;
  showroom.receiveShadow = true;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.68, 13.4), trimMat);
  canopy.position.set(0.4, 6.4, 0);
  canopy.castShadow = true;

  // Steel Showroom Front Columns + Mullioned Curtain-Wall Glass
  for (const cz of [-5.8, -2.0, 2.0, 5.8]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.4, 0.6), darkMat);
    col.position.set(8.0, 3.2, cz);
    g.add(col);
  }
  const windowFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.3, 11.2), glassMat);
  windowFront.position.set(7.88, 2.35, 0);
  // Service Garage Roll-Up Bay Doors on Side
  for (const gx of [-3.5, 2.5]) {
    const bayDoor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 0.24), darkMat);
    bayDoor.position.set(gx, 1.75, 5.95);
    g.add(bayDoor);
  }
  // Rooftop HVAC & Sign Frame
  const roofHvac = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 2.2), darkMat);
  roofHvac.position.set(-4.0, 7.2, -2.5);
  const signTex = textures.createShopSignTexture('SUNSHINE AUTOS', 'IMPORT · EXPORT · SHOWROOM', '#0c4a6e', '#38bdf8');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 2.3, 11.0),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.65 }),
  );
  sign.position.set(8.18, 7.6, 0);
  g.add(showroom, canopy, windowFront, roofHvac, sign);
  return g;
}

// 54. North Point Vice Mall Exterior (Colonaded Arcade, Skylight Atrium Dome, Side Wings & Neon Cornice)
export function createViceMallBuilding(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const stuccoMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    normalMap: textures.facadeNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.65,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const neonTrim = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.85,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    map: textures.glassTower,
    emissiveMap: textures.glassTowerEmissive,
    emissive: 0xfde68a,
    emissiveIntensity: 0.55,
    roughness: 0.1,
    metalness: 0.72,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(35.2, 0.5, 23.2), trimMat);
  plinth.position.y = 0.25;
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(33.4, 10.4, 21.4), stuccoMat);
  mainHall.position.set(0, 5.2, 0);
  mainHall.castShadow = true;
  mainHall.receiveShadow = true;

  // Front Colonnade Pillars + Glass Mezzanine Windows
  for (const px of [-16.6, -11.2, -5.8, 5.8, 11.2, 16.6]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, 10.8, 0.95), trimMat);
    col.position.set(px, 5.4, 10.8);
    col.castShadow = true;
    g.add(col);
  }
  const glassGallery = new THREE.Mesh(new THREE.BoxGeometry(28.5, 4.2, 0.25), glassMat);
  glassGallery.position.set(0, 2.8, 10.75);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0.25, envMapIntensity: 1.3 }),
  );
  dome.scale.set(1.4, 0.65, 1.0);
  dome.position.set(0, 10.5, 0);
  const band = new THREE.Mesh(new THREE.BoxGeometry(34.6, 0.45, 22.6), neonTrim);
  band.position.set(0, 10.3, 0);
  const midBand = new THREE.Mesh(new THREE.BoxGeometry(34.2, 0.3, 22.2), trimMat);
  midBand.position.set(0, 5.4, 0);

  const signTex = textures.createShopSignTexture('NORTH POINT MALL', 'FASHION · TECH · VICE PLAZA', '#500724', '#f472b6');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(14.2, 3.0, 0.35),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.7 }),
  );
  sign.position.set(0, 7.9, 11.15);
  const portico = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.45, 3.2), trimMat);
  portico.position.set(0, 4.3, 12.1);
  const entry = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.1, 0.4), glassMat);
  entry.position.set(0, 2.05, 10.95);
  g.add(plinth, mainHall, glassGallery, dome, band, midBand, sign, portico, entry);
  return g;
}

// 55. North Point Vice Mall Enterable Interior (x = -180, y = -40)
export function createViceMallInterior(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.62 });
  const kioskMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 });
  const neonPink = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.55,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), marbleMat);
  floor.position.set(0, -0.2, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), wallMat);
  ceiling.position.set(0, 7.4, 0);
  const wallN = new THREE.Mesh(new THREE.BoxGeometry(28, 7.6, 0.4), wallMat);
  wallN.position.set(0, 3.7, -12);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(28, 7.6, 0.4), wallMat);
  wallS.position.set(0, 3.7, 12);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 24), wallMat);
  wallW.position.set(-14, 3.7, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 24), wallMat);
  wallE.position.set(14, 3.7, 0);
  group.add(floor, ceiling, wallN, wallS, wallW, wallE);

  // Center Palm Fountain Kiosk & Boutique Counters
  const fountain = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.85, 18), kioskMat);
  fountain.position.set(0, 0.42, -1);
  const palm = createPalmTree(textures, 0.72);
  palm.position.set(0, 0.65, -1);
  const shopCounterL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 9.5), kioskMat);
  shopCounterL.position.set(-10.2, 0.6, -1.5);
  const shopCounterR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 9.5), kioskMat);
  shopCounterR.position.set(10.2, 0.6, -1.5);
  group.add(fountain, palm, shopCounterL, shopCounterR);

  const mallTex = textures.createShopSignTexture('VICE MALL ATRIUM', 'VINYL COUNTDOWN · AMMU-NATION · FOOD COURT', '#3b0764', '#f472b6');
  const bannerMat = new THREE.MeshStandardMaterial({ map: mallTex, emissive: 0xffffff, emissiveMap: mallTex, emissiveIntensity: 0.65 });
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 2.2, 0.12),
    [kioskMat, kioskMat, kioskMat, kioskMat, bannerMat, kioskMat],
  );
  banner.position.set(0, 4.8, -11.75);
  group.add(banner);

  const exitTex = textures.createShopSignTexture('EXIT MALL', 'PRESS E · OCEAN BEACH BLVD', '#0f172a', '#f472b6');
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.0, 0.08),
    new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 0.68 }),
  );
  exitSign.position.set(0, 3.2, 11.75);
  exitSign.rotation.y = Math.PI;
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 0.2), neonPink);
  exitDoor.position.set(0, 1.3, 11.82);
  group.add(exitSign, exitDoor);

  return group;
}

// 56. Leaf Links Golf Club Clubhouse Building (Veranda Columns, Pitched Roof Overhang & Chimney)
export function createGolfClubhouse(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    normalMap: textures.facadeNormal,
    normalScale: new THREE.Vector2(0.26, 0.26),
    roughness: 0.68,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({
    map: textures.glassTower,
    emissiveMap: textures.glassTowerEmissive,
    emissive: 0xfef08a,
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.65,
  });

  const veranda = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.42, 12.2), woodMat);
  veranda.position.y = 0.21;
  const main = new THREE.Mesh(new THREE.BoxGeometry(14, 5.2, 10), wallMat);
  main.position.set(0, 2.6, 0);
  main.castShadow = true;
  main.receiveShadow = true;
  for (const vx of [-6.4, -2.2, 2.2, 6.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.8, 8), wallMat);
    post.position.set(vx, 2.4, 5.7);
    g.add(post);
  }
  const eave = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.3, 12.0), roofMat);
  eave.position.y = 5.15;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(10.8, 3.4, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 6.9, 0);
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.6, 0.24), glassMat);
  frontGlass.position.set(0, 1.8, 5.02);
  const signTex = textures.createShopSignTexture('LEAF LINKS', 'COUNTRY & GOLF CLUB · CADDIES', '#14532d', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 1.8, 0.24),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.55 }),
  );
  sign.position.set(0, 4.1, 5.22);
  g.add(veranda, main, eave, roof, frontGlass, sign);
  return g;
}

// 57. Explosive Red Fuel Barrel Prop
export function createExplosiveBarrelMesh(): THREE.Group {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.4 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.3 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 12), redMat);
  drum.position.y = 0.58;
  drum.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.435, 0.22, 12), bandMat);
  band.position.y = 0.62;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 8), bandMat);
  cap.position.set(0.16, 1.17, 0);
  g.add(drum, band, cap);
  return g;
}

// 58. Elevated Metro Viaduct Loop & Animated 3-Car Glowing Metro Train
export function createMetroLoopAndTrain(): {
  trackGroup: THREE.Group;
  trainGroup: THREE.Group;
  pillarPositions: Array<{ x: number; z: number }>;
} {
  const trackGroup = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 });
  const glowStripMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const pillarPositions: Array<{ x: number; z: number }> = [];

  const rx = 58;
  const rz = 58;
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    const a1 = (i / segs) * Math.PI * 2;
    const a2 = ((i + 1) / segs) * Math.PI * 2;
    const x1 = Math.cos(a1) * rx;
    const z1 = Math.sin(a1) * rz;
    const x2 = Math.cos(a2) * rx;
    const z2 = Math.sin(a2) * rz;
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const segLen = Math.hypot(x2 - x1, z2 - z1) + 0.35;
    const ang = Math.atan2(x2 - x1, z2 - z1);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, segLen), concreteMat);
    deck.position.set(mx, 9.6, mz);
    deck.rotation.y = ang;
    trackGroup.add(deck);

    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, segLen), railMat);
    railL.position.set(mx + Math.cos(ang) * 1.1, 9.92, mz - Math.sin(ang) * 1.1);
    railL.rotation.y = ang;
    const railR = railL.clone();
    railR.position.set(mx - Math.cos(ang) * 1.1, 9.92, mz + Math.sin(ang) * 1.1);
    trackGroup.add(railL, railR);

    if (i % 3 === 0) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 9.5, 10), concreteMat);
      pillar.position.set(x1, 4.75, z1);
      pillar.castShadow = true;
      trackGroup.add(pillar);
      pillarPositions.push({ x: x1, z: z1 });
    }
  }

  // Upgraded hollow walk-in 3-car Elevated Metro with sliding doors, swinging straps, seats & driver cab
  const trainGroup = new THREE.Group();
  const coachBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.48, roughness: 0.24 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.4 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 });
  const strapMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    metalness: 0.45,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const doorLedMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const metroDoors: Array<{ mesh: THREE.Mesh; baseZ: number; dir: number }> = [];
  const metroStraps: THREE.Group[] = [];

  for (const cz of [-6.8, 0, 6.8]) {
    // Floor, roof & lower waist skirts
    const cFloor = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.22, 6.2), darkMat);
    cFloor.position.set(0, 10.12, cz);
    const cRoof = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.22, 6.2), coachBodyMat);
    cRoof.position.set(0, 12.22, cz);
    const ceilLed = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 5.4), new THREE.MeshBasicMaterial({ color: 0xf0f9ff }));
    ceilLed.position.set(0, 12.09, cz);
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 2.8), poleMat);
    acPod.position.set(0, 12.44, cz);
    trainGroup.add(cFloor, cRoof, ceilLed, acPod);

    for (const sx of [-1.28, 1.28]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 6.2), coachBodyMat);
      skirt.position.set(sx, 10.64, cz);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 6.22), glowStripMat);
      stripe.position.set(sx, 10.42, cz);
      const win = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 0.05), glassMat);
      win.position.set(sx, 11.58, cz);
      win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      trainGroup.add(skirt, stripe, win);

      // Longitudinal stainless commuter benches inside cabin
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 2.2), seatMat);
      bench.position.set(sx * 0.78, 10.62, cz - 1.65);
      const bench2 = bench.clone();
      bench2.position.z = cz + 1.65;
      trainGroup.add(bench, bench2);

      // Bi-parting sliding doors centered at cz on both flanks
      for (const dir of [-1, 1]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.88, 0.62), coachBodyMat);
        door.position.set(sx * 1.01, 11.16, cz + dir * 0.32);
        const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.42), glassMat);
        dWin.position.y = 0.25;
        door.add(dWin);
        trainGroup.add(door);
        metroDoors.push({ mesh: door, baseZ: cz + dir * 0.32, dir });
      }
      const dLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.48), doorLedMat);
      dLed.position.set(sx * 1.02, 12.14, cz);
      trainGroup.add(dLed);
    }

    // Center grab poles & overhead horizontal grab bars with swinging yellow commuter straps
    const vPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.9, 6), poleMat);
    vPole.position.set(0, 11.16, cz);
    trainGroup.add(vPole);
    for (const rx of [-0.52, 0.52]) {
      const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 5.2, 6), poleMat);
      hBar.rotation.x = Math.PI / 2;
      hBar.position.set(rx, 11.96, cz);
      trainGroup.add(hBar);
      if (cz === 0 || cz === 6.8) {
        for (const sz of [-1.4, 0, 1.4]) {
          const sp = new THREE.Group();
          sp.position.set(rx, 11.95, cz + sz);
          const cord = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.02), darkMat);
          cord.position.y = -0.11;
          const loop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 5, 10), strapMat);
          loop.position.y = -0.25;
          sp.add(cord, loop);
          trainGroup.add(sp);
          metroStraps.push(sp);
        }
      }
    }
  }

  // Front aerodynamic nose lower desk + twin glowing headlights + rear red tail lights
  const cabDesk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 0.65), darkMat);
  cabDesk.position.set(0, 10.65, 9.65);
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.25, 0.05), glassMat);
  cabGlass.position.set(0, 11.55, 9.9);
  trainGroup.add(cabDesk, cabGlass);
  for (const hx of [-0.72, 0.72]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    hl.position.set(hx, 10.58, 9.98);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    tl.position.set(hx, 10.58, -9.98);
    trainGroup.add(hl, tl);
  }
  trainGroup.userData.metroRig = { doors: metroDoors, straps: metroStraps, doorLedMat };

  return { trackGroup, trainGroup, pillarPositions };
}

// 59. Bollywood / Vice Film Studio (Arch Hangar Soundstage, Studio Columns, Red-Carpet Canopy & Rooftop Trusses)
export function createBollywoodStudioBuilding(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f5,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.65,
  });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.42, metalness: 0.35 });
  const neonPink = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });

  const stage = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 8.5, 20, 1, false, 0, Math.PI), wallMat);
  stage.rotation.z = Math.PI / 2;
  stage.rotation.y = Math.PI / 2;
  stage.scale.set(1, 0.7, 1.4);
  stage.position.set(0, 2.5, 0);
  const hall = new THREE.Mesh(new THREE.BoxGeometry(18, 7.8, 16), domeMat);
  hall.position.set(0, 3.9, 0);
  hall.castShadow = true;
  hall.receiveShadow = true;

  for (const bx of [-8.8, -4.4, 4.4, 8.8]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8.2, 0.65), steelMat);
    col.position.set(bx, 4.1, 8.08);
    g.add(col);
  }
  const marqueeCanopy = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.42, 2.8), steelMat);
  marqueeCanopy.position.set(0, 4.0, 9.2);
  const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.32, 16.4), neonPink);
  neonStrip.position.set(0, 7.9, 0);
  const acBox = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 2.4), steelMat);
  acBox.position.set(5.2, 8.6, -4.2);

  const signTex = textures.createShopSignTexture('BOLLYWOOD STUDIO', 'VICE FILM CITY · SOUNDSTAGE 7', '#1e1b4b', '#f43f5e');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(12, 2.6, 0.32),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.7 }),
  );
  sign.position.set(0, 6.2, 8.18);
  g.add(stage, hall, marqueeCanopy, neonStrip, acBox, sign);
  return g;
}

// 60. Chor Bazaar Fight Ring & Street Market Stalls
export function createChorBazaarArena(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const matDark = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const ropeMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const canvasMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 });
  const stage = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.8, 9.5), canvasMat);
  stage.position.y = 0.4;
  g.add(stage);
  for (const px of [-4.4, 4.4]) {
    for (const pz of [-4.4, 4.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), matDark);
      post.position.set(px, 1.5, pz);
      g.add(post);
    }
  }
  for (const ry of [1.2, 1.8, 2.4]) {
    const rN = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.06, 0.06), ropeMat);
    rN.position.set(0, ry, -4.4);
    const rS = rN.clone();
    rS.position.z = 4.4;
    const rW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 8.8), ropeMat);
    rW.position.set(-4.4, ry, 0);
    const rE = rW.clone();
    rE.position.x = 4.4;
    g.add(rN, rS, rW, rE);
  }
  const signTex = textures.createShopSignTexture('CHOR BAZAAR', 'UNDERGROUND AKHAADA ARENA', '#450a0a', '#fbbf24');
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.65 });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.6, 0.14),
    [matDark, matDark, matDark, matDark, signMat, signMat],
  );
  sign.position.set(0, 3.6, -4.4);
  g.add(sign);
  return g;
}

// 61. Highway Toll Plaza Gantry
export function createHighwayTollPlaza(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 });
  const boothMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.1, 4.6), steelMat);
  roof.position.set(0, 5.2, 0);
  for (const bx of [-5.8, 0, 5.8]) {
    const booth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.7, 3.2), boothMat);
    booth.position.set(bx, 2.35, 0);
    g.add(booth);
  }
  const signTex = textures.createShopSignTexture('LEONIDA TOLL PLAZA', 'FASTAG EXPRESS · FREE FOR VIP', '#064e3b', '#34d399');
  const tSignMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.65 });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(11.2, 1.8, 0.1),
    [steelMat, steelMat, steelMat, steelMat, tSignMat, steelMat],
  );
  sign.position.set(0, 5.25, 2.36);
  const signBack = sign.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.z = -2.36;
  g.add(roof, sign, signBack);
  return g;
}

// 62. Sunken Shipwreck & Underwater $5,000 Arched Treasure Chest
export function createSunkenShipwreckWithChest(): { wreckGroup: THREE.Group; chestMesh: THREE.Group } {
  const wreckGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.92 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.88 });
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.4, 12.6, 12, 1, false, 0, Math.PI), woodMat);
  hull.rotation.set(Math.PI / 2 + 0.14, 0, 0.34 + Math.PI);
  hull.position.y = -3.6;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 6.2, 8), woodMat);
  mast.position.set(0.4, -1.6, 1.2);
  mast.rotation.z = 0.48;
  const reef = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 1), mossMat);
  reef.scale.set(1.2, 0.7, 1.0);
  reef.position.set(-2.2, -4.6, -2.5);
  wreckGroup.add(hull, mast, reef);

  const chestMesh = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.55, metalness: 0.88, roughness: 0.2 });
  const base = new THREE.Mesh(createBeveledBoxGeo(1.32, 0.62, 0.88, 0.06, 0.03), woodMat);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.32, 14, 1, false, 0, Math.PI), woodMat);
  lid.rotation.z = Math.PI / 2;
  lid.position.y = 0.31;
  for (const sx of [-0.46, 0.46]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 14, Math.PI), goldMat);
    strap.rotation.y = Math.PI / 2;
    strap.position.set(sx, 0.31, 0);
    chestMesh.add(strap);
  }
  const lock = new THREE.Mesh(createBeveledBoxGeo(0.22, 0.26, 0.12, 0.03, 0.01), goldMat);
  lock.position.set(0, 0.2, 0.46);
  const coinMound = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), goldMat);
  coinMound.scale.set(1.4, 0.4, 0.9);
  coinMound.position.y = 0.3;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.5 }));
  beacon.position.y = 1.05;
  chestMesh.add(base, lid, lock, coinMound, beacon);
  chestMesh.position.set(0, -3.9, 0);
  return { wreckGroup, chestMesh };
}

// 63. Destructible Traffic Cone, Sloped Highway Jersey Barrier & Chor Bazaar Market Stall
export function createTrafficCone(): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 0.22, roughness: 0.25 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 8), baseMat);
  base.rotation.y = Math.PI / 8;
  base.position.y = 0.04;
  const cone = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.22, 0.06),
    new THREE.Vector2(0.065, 0.8),
    new THREE.Vector2(0.045, 0.82),
    new THREE.Vector2(0.01, 0.82),
  ], 14), orangeMat);
  cone.castShadow = true;
  const band1 = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.132, 0.14, 14), whiteMat);
  band1.position.y = 0.56;
  const band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.09, 14), whiteMat);
  band2.position.y = 0.34;
  g.add(base, cone, band1, band2);
  return g;
}

export function createJerseyBarrier(): THREE.Group {
  const g = new THREE.Group();
  const concMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.84 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.28, roughness: 0.4 });
  // Authentic sloped New Jersey concrete barrier profile
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 0);
  shape.lineTo(0.34, 0);
  shape.lineTo(0.34, 0.14);
  shape.lineTo(0.18, 0.38);
  shape.lineTo(0.12, 0.94);
  shape.lineTo(-0.12, 0.94);
  shape.lineTo(-0.18, 0.38);
  shape.lineTo(-0.34, 0.14);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.36, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
  geo.translate(0, 0, -1.18);
  geo.rotateY(Math.PI / 2);
  const body = new THREE.Mesh(geo, concMat);
  body.castShadow = true;
  body.receiveShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 0.27), stripeMat);
  stripe.position.y = 0.8;
  g.add(body, stripe);
  return g;
}

export function createMarketStall(awningColor: number): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.86 });
  const clothMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.76 });
  const whiteCloth = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
  const counter = new THREE.Mesh(createBeveledBoxGeo(2.85, 0.92, 1.32, 0.05, 0.025), woodMat);
  counter.position.y = 0.46;
  counter.castShadow = true;
  for (const px of [-1.25, 1.25]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 2.35, 8), woodMat);
    pole.position.set(px, 1.18, -0.5);
    g.add(pole);
  }
  // Striped scalloped awning strips
  for (let i = 0; i < 6; i++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.08, 1.72), i % 2 === 0 ? clothMat : whiteCloth);
    strip.position.set(-1.275 + i * 0.51, 2.34, 0.1);
    strip.rotation.x = 0.22;
    strip.castShadow = true;
    const scallop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 8, 1, false, 0, Math.PI), i % 2 === 0 ? clothMat : whiteCloth);
    scallop.rotation.x = Math.PI / 2;
    scallop.position.set(-1.275 + i * 0.51, 2.08, 0.92);
    g.add(strip, scallop);
  }
  // 3D produce & merchandise clusters instead of bare cubes
  for (let m = 0; m < 3; m++) {
    const cluster = createUltra3dMerchandiseCluster(m + awningColor);
    cluster.scale.setScalar(1.35);
    cluster.position.set(-0.85 + m * 0.85, 0.92, 0.08);
    g.add(cluster);
  }
  g.add(counter);
  return g;
}

// 64. Fortified Leonida Penitentiary Complex (Concrete Buttress Ribs, Barred Cell Windows, Sally-Port Gatehouse & Roof Razor Parapet)
export function createPenitentiaryComplex(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const concMat = new THREE.MeshStandardMaterial({
    map: textures.concreteWall,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.88,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
  const cellGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });

  // Main Cellblock + Raised Upper Tier
  const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(19.4, 9.8, 17.4), concMat);
  mainBlock.position.y = 4.9;
  mainBlock.castShadow = true;
  mainBlock.receiveShadow = true;
  const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(13.6, 2.4, 11.6), concMat);
  upperBlock.position.y = 11.0;
  upperBlock.castShadow = true;
  g.add(mainBlock, upperBlock);

  // Heavy Concrete Structural Buttress Ribs along All 4 Walls
  for (const bx of [-8.8, -4.4, 0, 4.4, 8.8]) {
    const ribF = new THREE.Mesh(new THREE.BoxGeometry(0.95, 10.2, 0.85), concMat);
    ribF.position.set(bx, 5.1, 8.78);
    const ribB = ribF.clone();
    ribB.position.z = -8.78;
    g.add(ribF, ribB);
  }
  for (const bz of [-7.4, -3.2, 3.2, 7.4]) {
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 10.2, 0.95), concMat);
    ribL.position.set(-9.78, 5.1, bz);
    const ribR = ribL.clone();
    ribR.position.x = 9.78;
    g.add(ribL, ribR);
  }

  // Barred Recessed Cellblock Slit Windows
  for (const wy of [4.2, 7.4]) {
    for (const wx of [-6.6, -2.2, 2.2, 6.6]) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.25), cellGlowMat);
      slit.position.set(wx, wy, 8.74);
      const grate = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.34), darkSteelMat);
      grate.position.set(wx, wy, 8.76);
      g.add(slit, grate);
    }
  }

  // Armored Sally-Port Entrance Gatehouse + Hazard Trim + Rooftop Razor Parapet & HVAC
  const gatehouse = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.4, 1.8), darkSteelMat);
  gatehouse.position.set(0, 2.2, 9.2);
  const hazardTrim = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.38, 1.9), hazardMat);
  hazardTrim.position.set(0, 4.45, 9.2);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.8, 18.0), darkSteelMat);
  parapet.position.y = 10.1;
  const ventTower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 2.6), darkSteelMat);
  ventTower.position.set(-3.4, 13.0, -2.2);
  const signTex = textures.createShopSignTexture('LEONIDA PENITENTIARY', 'MAXIMUM SECURITY · SECTOR 4', '#090d16', '#f59e0b');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 1.75, 0.28),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.5 }),
  );
  sign.position.set(0, 6.2, 9.05);
  g.add(gatehouse, hazardTrim, parapet, ventTower, sign);

  return g;
}

// 65. Brian's Marina Timber & Corrugated Steel Boathouse (Gable Roof, Boat-Bay Door, Dock Overhang & Lifebuoy)
export function createBoathouseBuilding(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.58,
    metalness: 0.18,
  });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.82 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48, metalness: 0.25 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 });
  const buoyMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 11.4), woodMat);
  deck.position.y = 0.225;
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.8, 5.8, 9.8), wallMat);
  body.position.y = 3.1;
  body.castShadow = true;
  body.receiveShadow = true;
  for (const cx of [-4.9, 4.9]) {
    for (const cz of [-4.9, 4.9]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.1, 0.45), woodMat);
      post.position.set(cx, 3.05, cz);
      g.add(post);
    }
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 3.0, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 7.4;
  roof.castShadow = true;
  const bayDoor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 5.6), doorMat);
  bayDoor.position.set(4.95, 2.3, 0);
  const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 8, 16), buoyMat);
  buoy.rotation.y = Math.PI / 2;
  buoy.position.set(5.05, 3.1, -3.5);
  const signTex = textures.createShopSignTexture("BRIAN'S BOAT WORKS", 'MARINA · CHARTERS · REPAIRS', '#0c4a6e', '#38bdf8');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.45, 7.2),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.55 }),
  );
  sign.position.set(5.08, 5.1, 0);
  g.add(deck, body, roof, bayDoor, buoy, sign);
  return g;
}

export interface MarineCreatureRig {
  group: THREE.Group;
  tail: THREE.Group;
}

// 66. Vice Bay Reef Shark (Dorsal Fin, Sleek Hull & Articulated Swimming Tail)
export function createSharkMesh(): MarineCreatureRig {
  const group = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.15 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), topMat);
  body.scale.set(0.75, 0.72, 2.55);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.39, 12, 8), bellyMat);
  belly.scale.set(0.68, 0.45, 2.25);
  belly.position.y = -0.14;

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 10), topMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.02, 1.32);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 4), topMat);
  dorsal.rotation.x = -0.35;
  dorsal.scale.set(0.35, 1, 1.1);
  dorsal.position.set(0, 0.52, -0.08);

  for (const side of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.34), topMat);
    pec.position.set(side * 0.48, -0.12, 0.25);
    pec.rotation.y = side * -0.45;
    pec.rotation.z = side * -0.18;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), eyeMat);
    eye.position.set(side * 0.22, 0.08, 1.02);
    group.add(pec, eye);
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0, -1.08);
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 8), topMat);
  tailStem.rotation.x = -Math.PI / 2;
  tailStem.position.z = -0.42;
  const tailFinTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.28), topMat);
  tailFinTop.position.set(0, 0.24, -0.92);
  tailFinTop.rotation.x = -0.45;
  const tailFinBot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.22), topMat);
  tailFinBot.position.set(0, -0.18, -0.88);
  tailFinBot.rotation.x = 0.45;
  tail.add(tailStem, tailFinTop, tailFinBot);

  group.add(body, belly, snout, dorsal, tail);
  return { group, tail };
}

// 67. Vice Bay Friendly Dolphin (Curved Dorsal, Sleek Bottle Snout & Horizontal Fluke)
export function createDolphinMesh(): MarineCreatureRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.22 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), skinMat);
  body.scale.set(0.75, 0.78, 2.25);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), bellyMat);
  belly.scale.set(0.68, 0.42, 1.9);
  belly.position.y = -0.12;

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 10), skinMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.98);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 5), skinMat);
  dorsal.rotation.x = -0.42;
  dorsal.scale.set(0.35, 1, 1);
  dorsal.position.set(0, 0.4, -0.06);

  for (const side of [-1, 1]) {
    const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.22), skinMat);
    flipper.position.set(side * 0.34, -0.12, 0.18);
    flipper.rotation.y = side * -0.5;
    group.add(flipper);
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0, -0.82);
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 8), skinMat);
  tailStem.rotation.x = -Math.PI / 2;
  tailStem.position.z = -0.32;
  const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.26), skinMat);
  fluke.position.set(0, 0, -0.68);
  tail.add(tailStem, fluke);

  group.add(body, belly, beak, dorsal, tail);
  return { group, tail };
}

// 68. Underwater Vice Bay Coral Reef Cluster (Staghorn, Brain Coral & Sea Grass)
export function createCoralCluster(variant: number): THREE.Group {
  const g = new THREE.Group();
  const palette = [0xf43f5e, 0xf59e0b, 0x10b981, 0xa855f7, 0x06b6d4];
  const coralMat = new THREE.MeshStandardMaterial({
    color: palette[variant % palette.length],
    emissive: palette[variant % palette.length],
    emissiveIntensity: 0.16,
    roughness: 0.72,
  });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 });

  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), rockMat);
  rock.scale.set(1.3, 0.55, 1.15);
  rock.position.y = 0.22;
  g.add(rock);

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + variant * 0.6;
    const h = 0.75 + ((variant + i) % 3) * 0.38;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, h, 7), coralMat);
    branch.position.set(Math.cos(angle) * 0.42, 0.35 + h * 0.45, Math.sin(angle) * 0.42);
    branch.rotation.z = Math.cos(angle) * 0.32;
    branch.rotation.x = Math.sin(angle) * 0.32;
    g.add(branch);
  }
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), coralMat);
  brain.position.set(0.18, 0.48, -0.15);
  brain.scale.set(1.1, 0.75, 1.0);
  g.add(brain);
  return g;
}

export interface ZiplineRig {
  group: THREE.Group;
  trolleyGroup: THREE.Group;
}

// 69. Skyline Zip-Line Steel Pylons, Catenary Cable & Pulley Trolley
export function createZiplineRig(
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
): ZiplineRig {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.32 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.6,
  });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

  const buildPylon = (px: number, py: number, pz: number) => {
    const pylon = new THREE.Group();
    pylon.position.set(px, py, pz);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.24, 12), steelMat);
    pad.position.y = 0.12;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 6, 20), beaconMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 4.2, 8), steelMat);
    mast.position.set(0, 2.1, 0);
    mast.castShadow = true;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.35, 8), accentMat);
    collar.position.set(0, 3.85, 0);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), beaconMat);
    beacon.position.set(0, 4.35, 0);
    pylon.add(pad, ring, mast, collar, beacon);
    group.add(pylon);
  };

  buildPylon(x1, y1, z1);
  buildPylon(x2, y2, z2);

  const pStart = new THREE.Vector3(x1, y1 + 3.9, z1);
  const pEnd = new THREE.Vector3(x2, y2 + 3.9, z2);
  const pMid = new THREE.Vector3(
    (x1 + x2) * 0.5,
    Math.max(y1, y2) + 8.5,
    (z1 + z2) * 0.5,
  );
  const curve = new THREE.QuadraticBezierCurve3(pStart, pMid, pEnd);
  const cableGeo = new THREE.TubeGeometry(curve, 24, 0.055, 6, false);
  const cableMesh = new THREE.Mesh(cableGeo, cableMat);
  group.add(cableMesh);

  const trolleyGroup = new THREE.Group();
  const pulley = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.42), accentMat);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 8), steelMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.y = -0.35;
  trolleyGroup.add(pulley, handlebar);
  trolleyGroup.visible = false;
  group.add(trolleyGroup);

  return { group, trolleyGroup };
}

// 70. Vice Bay Luxury Superyacht (Helipad, Infinity Pool, Bridge Tower & Safe Vault)
export function createSuperyachtMesh(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.16,
    metalness: 0.2,
    envMapIntensity: 1.3,
  });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.35 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    metalness: 0.3,
    roughness: 0.08,
    transparent: true,
    opacity: 0.62,
  });
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.65,
    roughness: 0.15,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });

  // Main stepped yacht hull (X length = 28m, Z width = 9.4m)
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(24, 2.2, 9.2), navyMat);
  lowerHull.position.set(0, 0.55, 0);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;

  const bow = new THREE.Mesh(new THREE.ConeGeometry(4.6, 8.5, 4), hullMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.scale.set(0.48, 1.0, 1.0);
  bow.position.set(16.0, 0.95, 0);

  const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.35, 9.4), teakMat);
  mainDeck.position.set(-0.2, 1.78, 0);
  mainDeck.receiveShadow = true;

  // Stern infinity pool
  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 4.8), poolMat);
  poolBasin.position.set(-9.4, 1.94, 0);

  // Midship Luxury Superstructure & Bridge
  const saloon = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.5, 6.8), hullMat);
  saloon.position.set(1.2, 3.15, 0);
  saloon.castShadow = true;

  const saloonWin = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.15, 7.0), glassMat);
  saloonWin.position.set(1.2, 3.25, 0);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.75, 5.4), hullMat);
  upperDeck.position.set(1.8, 5.2, 0);
  upperDeck.castShadow = true;

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 3.2, 8), navyMat);
  mast.position.set(3.4, 7.4, 0);
  const radar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 2.4), goldMat);
  radar.position.set(3.4, 8.85, 0);

  // Bow Helipad with Glowing H
  const helipad = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 0.28, 18), navyMat);
  helipad.position.set(11.5, 1.98, 0);
  const hGlow = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const hBar1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.38), hGlow);
  hBar1.position.set(11.5, 2.13, -0.75);
  const hBar2 = hBar1.clone();
  hBar2.position.z = 0.75;
  const hCross = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 1.7), hGlow);
  hCross.position.set(11.5, 2.13, 0);

  // Aft Yacht Vault Terminal
  const vault = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 1.0), navyMat);
  vault.position.set(-5.6, 2.6, 0);
  const vaultSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.9, 0.08),
    new THREE.MeshBasicMaterial({
      map: textures.createShopSignTexture('VICE SUPERYACHT', 'HEIST VAULT · HELIPAD', '#0f172a', '#22d3ee'),
    }),
  );
  vaultSign.position.set(-4.95, 3.8, 0);
  vaultSign.rotation.y = -Math.PI / 2;

  g.add(
    lowerHull,
    bow,
    mainDeck,
    poolBasin,
    saloon,
    saloonWin,
    upperDeck,
    mast,
    radar,
    helipad,
    hBar1,
    hBar2,
    hCross,
    vault,
    vaultSign,
  );
  return g;
}

// 71. Interactive 3D ATM Kiosk (Hackable for Quick Cash)
export function createAtmMachineMesh(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.32 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.15,
  });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.88, 0.72), bodyMat);
  cabinet.position.y = 0.94;
  cabinet.castShadow = true;

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.88), accentMat);
  hood.position.set(0, 1.92, 0.06);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.03), screenMat);
  screen.position.set(0, 1.38, 0.365);

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.24, 0.03),
    new THREE.MeshBasicMaterial({
      map: textures.createShopSignTexture('VICE ATM', '24/7 CASH', '#022c22', '#34d399'),
    }),
  );
  sign.position.set(0, 1.72, 0.37);

  g.add(cabinet, hood, screen, sign);
  return g;
}

// 72. Elevated Metro Boarding Station Platform & Stair Tower
export function createMetroStationPlatform(textures: ProceduralTextureSet, label: string): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.32 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.35,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.25,
    metalness: 0.45,
    transparent: true,
    opacity: 0.84,
  });

  const kiosk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.7, 3.2), steelMat);
  kiosk.position.set(0, 1.35, 0);
  kiosk.castShadow = true;

  const riser = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.6, 1.4), steelMat);
  riser.position.set(0, 4.8, 0);
  riser.castShadow = true;

  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 3.4), neonMat);
  trim.position.set(0, 2.75, 0);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.2, 5.2), roofMat);
  canopy.position.set(0, 12.6, 0);

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.9, 0.08),
    new THREE.MeshBasicMaterial({
      map: textures.createShopSignTexture('VICE METRO', label, '#0c4a6e', '#38bdf8'),
    }),
  );
  sign.position.set(0, 2.35, 1.63);
  const signBack = sign.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.z = -1.63;

  g.add(kiosk, riser, trim, canopy, sign, signBack);
  return g;
}

// 73. Bhai Arms Open-Air Shooting Range Booth + 3 Oscillating Bullseye Targets
export function createShootingRangeBooth(textures: ProceduralTextureSet): {
  group: THREE.Group;
  targets: THREE.Group[];
} {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.4 });
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // Shooting bench counter (at z = -3.8 relative to center)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 0.75), deskMat);
  desk.position.set(0, 0.5, -3.6);
  desk.castShadow = true;

  // Backstop steel baffle wall (at z = +4.2)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.2, 0.35), steelMat);
  backWall.position.set(0, 1.6, 4.2);
  backWall.castShadow = true;

  // Roof frame & sign facing -z
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 8.6), steelMat);
  canopy.position.set(0, 3.3, 0.2);
  for (const px of [-2.35, 2.35]) {
    for (const pz of [-3.6, 4.0]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.3, 8), steelMat);
      post.position.set(px, 1.65, pz);
      group.add(post);
    }
  }

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.85, 0.08),
    new THREE.MeshBasicMaterial({
      map: textures.createShopSignTexture('AMMU-RANGE', 'TARGET CHALLENGE', '#090d16', '#f43f5e'),
    }),
  );
  sign.position.set(0, 3.0, -4.12);
  sign.rotation.y = Math.PI;
  group.add(desk, backWall, canopy, sign);

  const targets: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const tGroup = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 8), steelMat);
    pole.position.y = 0.675;
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.07, 18), redMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.y = 1.48;
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.085, 18), whiteMat);
    mid.rotation.x = Math.PI / 2;
    mid.position.y = 1.48;
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16), redMat);
    bull.rotation.x = Math.PI / 2;
    bull.position.y = 1.48;
    tGroup.add(pole, outer, mid, bull);
    tGroup.position.set((i - 1) * 1.45, 0, 2.4 + (i % 2) * 0.9);
    group.add(tGroup);
    targets.push(tGroup);
  }

  return { group, targets };
}

// 74. Vice Bay Offshore Boat & Jet-Ski Time Trial Floating Buoy Beacon
export function createBoatRaceBuoy(): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.25, 0.85, 16),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }),
  );
  base.position.y = 0.25;
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 16, 20, 1, true), beaconMat);
  col.position.y = 8;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.18, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.65;
  g.add(base, col, ring);
  return g;
}

export interface K9DogRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  tailGroup: THREE.Group;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
}

// 75. Tactical K9 Companion ("Rex") — Multi-Part German Shepherd Rig
export function createK9DogMesh(textures: ProceduralTextureSet): K9DogRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const tanMat = new THREE.MeshStandardMaterial({ color: 0xb47b44, roughness: 0.78, metalness: 0.04 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85, metalness: 0.06 });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.25, metalness: 0.1 });

  // Torso + dark saddle coat + tactical chest harness
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.44, 8, 12), tanMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.44, 0);
  torso.castShadow = true;

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.42), saddleMat);
  saddle.position.set(0, 0.51, -0.02);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 14), collarMat);
  collar.rotation.x = Math.PI * 0.34;
  collar.position.set(0, 0.52, 0.26);

  bodyGroup.add(torso, saddle, collar);

  // Articulated Head + Snout + Upright Ears
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.34);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), tanMat);
  cranium.castShadow = true;
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.18), saddleMat);
  muzzle.position.set(0, -0.02, 0.14);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), noseMat);
  nose.position.set(0, 0.0, 0.23);

  for (const ex of [-0.075, 0.075]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 6), saddleMat);
    ear.position.set(ex, 0.15, -0.02);
    ear.rotation.z = ex < 0 ? 0.16 : -0.16;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), noseMat);
    eye.position.set(ex * 0.72, 0.04, 0.11);
    headGroup.add(ear, eye);
  }
  headGroup.add(cranium, muzzle, nose);
  bodyGroup.add(headGroup);

  // Articulated Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.49, -0.32);
  const tailMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.24, 6, 8), saddleMat);
  tailMesh.rotation.x = -Math.PI * 0.32;
  tailMesh.position.set(0, 0.06, -0.1);
  tailGroup.add(tailMesh);
  bodyGroup.add(tailGroup);

  const makeLeg = (x: number, z: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.36, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.32, 8), tanMat);
    upper.position.y = -0.16;
    upper.castShadow = true;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), saddleMat);
    paw.scale.set(1, 0.65, 1.3);
    paw.position.set(0, -0.32, 0.02);
    leg.add(upper, paw);
    bodyGroup.add(leg);
    return leg;
  };

  const legFL = makeLeg(-0.11, 0.22);
  const legFR = makeLeg(0.11, 0.22);
  const legBL = makeLeg(-0.11, -0.22);
  const legBR = makeLeg(0.11, -0.22);

  const shadow = createContactShadow(textures.contactShadow, 0.55, 0.95, 0.44);
  group.add(shadow);

  return { group, bodyGroup, headGroup, tailGroup, legFL, legFR, legBL, legBR };
}

export function createHighwayDhabaBuilding(
  textures: ProceduralTextureSet,
  interiorGlowMat: THREE.MeshStandardMaterial,
  bulbMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const mudWallMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 });

  // Main Dhaba Kitchen + Canopy Porch
  const hall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 6.4), mudWallMat);
  hall.position.set(0, 2.1, -1.2);
  hall.castShadow = true;
  hall.receiveShadow = true;

  const tinRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.25, 10.6), terracottaMat);
  tinRoof.position.set(0, 4.35, 0.4);
  tinRoof.rotation.x = 0.08;
  tinRoof.castShadow = true;

  const frontWindow = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 0.14), interiorGlowMat);
  frontWindow.position.set(0, 2.15, 2.02);

  // Bamboo Porch Pillars
  for (const px of [-5.2, -1.8, 1.8, 5.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.1, 8), woodMat);
    post.position.set(px, 2.05, 5.2);
    post.castShadow = true;
    group.add(post);
  }

  // Tandoor Clay Oven + Chimney Pipe
  const tandoor = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 1.15, 12), terracottaMat);
  tandoor.position.set(-4.2, 0.58, 3.6);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.8, 8), metalMat);
  chimney.position.set(-4.2, 3.0, -3.2);

  // 2 Classic Charpai Woven Cots Outside
  for (const cx of [-0.9, 2.6]) {
    const cotFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.15), woodMat);
    cotFrame.position.set(cx, 0.48, 3.8);
    const cotWeave = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.96), ropeMat);
    cotWeave.position.set(cx, 0.52, 3.8);
    for (const lx of [-0.96, 0.96]) {
      for (const lz of [-0.46, 0.46]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.48, 6), woodMat);
        leg.position.set(cx + lx, 0.24, 3.8 + lz);
        group.add(leg);
      }
    }
    group.add(cotFrame, cotWeave);
  }

  // Hanging Fairy Light Bulbs along the Porch
  for (let i = -4; i <= 4; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), bulbMat);
    bulb.position.set(i * 1.15, 3.92, 5.2);
    group.add(bulb);
  }

  // Neon Dhaba Signboard
  const signTex = textures.createShopSignTexture('BHARAT DHABA', 'TANDOOR · CHAI · 24 HRS', '#9a3412', '#fde047');
  const dSignMat = new THREE.MeshBasicMaterial({ map: signTex });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.65, 0.12),
    [woodMat, woodMat, woodMat, woodMat, dSignMat, woodMat],
  );
  sign.position.set(0, 5.15, 5.15);

  group.add(hall, tinRoof, frontWindow, tandoor, chimney, sign);
  return group;
}

export interface RailwayPhatakAndTrainRig {
  group: THREE.Group;
  trainGroup: THREE.Group;
  gates: THREE.Group[];
  lampRedMat: THREE.MeshStandardMaterial;
}

export function createRailwayPhatakAndTrain(textures: ProceduralTextureSet): RailwayPhatakAndTrainRig {
  const group = new THREE.Group();
  const railSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const ballastMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 });

  // Straight scenic East-West Railway Corridor along z = 81.5 (crossing Ocean Drive at local x = 77 -> world x = 76)
  const trackLen = 182;
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(trackLen, 0.14, 3.4), ballastMat);
  ballast.position.y = 0.05;
  group.add(ballast);

  for (const rz of [-0.72, 0.72]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(trackLen, 0.12, 0.14), railSteelMat);
    rail.position.set(0, 0.16, rz);
    group.add(rail);
  }

  const sleeperCount = 88;
  const sleeperGeo = new THREE.BoxGeometry(0.32, 0.09, 2.2);
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    dummy.position.set(-trackLen * 0.5 + (i / (sleeperCount - 1)) * trackLen, 0.11, 0);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  group.add(sleepers);

  // Railway Level Crossing Phatak Gates & Red Warning Signals at local x = 77
  const gateYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const gateBlackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const lampRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.15,
    roughness: 0.25,
  });

  const gates: THREE.Group[] = [];
  for (const gz of [-3.4, 3.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.6, 8), gateBlackMat);
    post.position.set(77 - 4.8, 1.3, gz);
    group.add(post);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lampRedMat);
    lamp.position.set(77 - 4.8, 2.75, gz);
    group.add(lamp);

    const boomPivot = new THREE.Group();
    boomPivot.position.set(77 - 4.8, 1.15, gz);
    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.14, 0.14),
        s % 2 === 0 ? gateYellowMat : gateBlackMat,
      );
      seg.position.set(0.8 + s * 1.5, 0, 0);
      boomPivot.add(seg);
    }
    boomPivot.rotation.z = Math.PI * 0.42; // Raised upright by default
    group.add(boomPivot);
    gates.push(boomPivot);
  }

  // Vande Bharat Express Train (Locomotive + 2 Passenger Coaches)
  const trainGroup = new THREE.Group();
  const bodyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.2, roughness: 0.18, envMapIntensity: 1.25 });
  const saffronMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
  const blueStripeMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.7 });

  const makeCoach = (ox: number, isEngine: boolean) => {
    const c = new THREE.Group();
    c.position.x = ox;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.85, 2.45), bodyWhiteMat);
    hull.position.y = 1.85;
    hull.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.56, 0.48, 2.5), isEngine ? saffronMat : blueStripeMat);
    stripe.position.y = 1.35;
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.72, 2.5), winMat);
    winBand.position.y = 2.25;
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.55, 1.85), gateBlackMat);
    bogie.position.y = 0.45;
    c.add(hull, stripe, winBand, bogie);
    if (isEngine) {
      const nose = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.35, 2.42), saffronMat);
      nose.position.set(6.35, 1.62, 0);
      nose.rotation.z = -0.35;
      const headBeam = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
      );
      headBeam.position.set(7.15, 1.55, 0);
      c.add(nose, headBeam);
    }
    return c;
  };

  trainGroup.add(makeCoach(0, true), makeCoach(-12.4, false), makeCoach(-24.8, false));
  trainGroup.position.y = 0.12;
  group.add(trainGroup);

  const railSignTex = textures.createShopSignTexture('PHATAK', 'RAILWAY CROSSING', '#facc15', '#111827');
  const rSignMat = new THREE.MeshBasicMaterial({ map: railSignTex });
  const railSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.0, 0.08),
    [gateBlackMat, gateBlackMat, gateBlackMat, gateBlackMat, rSignMat, rSignMat],
  );
  railSign.position.set(77 + 5.2, 2.6, 3.6);
  group.add(railSign);

  return { group, trainGroup, gates, lampRedMat };
}

export function createStrayCowMesh(seed: number): THREE.Group {
  const group = new THREE.Group();
  const coatColor = seed % 3 === 0 ? 0xf8fafc : seed % 3 === 1 ? 0xd97706 : 0x475569;
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.85 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.85, 6, 10), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.78, 0);
  body.castShadow = true;

  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), coatMat);
  hump.position.set(0, 1.12, 0.28);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.44), coatMat);
  head.position.set(0, 0.96, 0.76);
  head.rotation.x = 0.28;

  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.16), noseMat);
  muzzle.position.set(0, 0.86, 0.96);

  for (const sx of [-0.15, 0.15]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24, 6), hornMat);
    horn.position.set(sx, 1.2, 0.68);
    horn.rotation.z = sx < 0 ? 0.55 : -0.55;
    group.add(horn);
  }

  for (const lx of [-0.2, 0.2]) {
    for (const lz of [-0.42, 0.42]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.62, 6), coatMat);
      leg.position.set(lx, 0.31, lz);
      leg.castShadow = true;
      group.add(leg);
    }
  }

  group.add(body, hump, head, muzzle);
  return group;
}

export function createFestivalLanternCluster(count = 28): {
  group: THREE.Group;
  lanterns: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; baseY: number; phase: number }>;
} {
  const group = new THREE.Group();
  const lanterns: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; baseY: number; phase: number }> = [];
  const palette = [0xf97316, 0xfacc15, 0xf43f5e, 0xfb923c];
  const geo = new THREE.CylinderGeometry(0.34, 0.22, 0.72, 8);
  const flameGeo = new THREE.SphereGeometry(0.14, 6, 6);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const rad = 28 + (i % 4) * 26;
    const bx = Math.cos(ang) * rad;
    const bz = Math.sin(ang) * rad;
    const by = 11 + (i % 5) * 3.8;
    const mat = new THREE.MeshBasicMaterial({
      color: palette[i % palette.length],
      transparent: true,
      opacity: 0.92,
    });
    const lm = new THREE.Group();
    const shell = new THREE.Mesh(geo, mat);
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.y = -0.25;
    lm.add(shell, flame);
    lm.position.set(bx, by, bz);
    group.add(lm);
    lanterns.push({ mesh: lm, baseX: bx, baseZ: bz, baseY: by, phase: i * 0.7 });
  }
  group.visible = false;
  return { group, lanterns };
}

export function createGullyCricketPitch(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const turfMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
  const stripMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
  const chalkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const ground = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.06, 16.5), turfMat);
  ground.position.y = 0.03;
  ground.receiveShadow = true;

  const strip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 12.2), stripMat);
  strip.position.y = 0.05;

  const crease = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.09, 0.12), chalkMat);
  crease.position.set(0, 0.06, 4.4);

  const signTex = textures.createShopSignTexture('GULLY CRICKET', 'WIN CASH FOR SIXES!', '#14532d', '#fde047');
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.3, 0.12),
    new THREE.MeshBasicMaterial({ map: signTex }),
  );
  board.position.set(0, 2.2, -6.4);

  group.add(ground, strip, crease, board);
  return group;
}

export function createMountChiliadPeak(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x6b645c,
    map: textures.concreteWall,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.93,
    metalness: 0.04,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x365314,
    map: textures.parkGrass,
    normalMap: textures.grassNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.9,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.7,
  });
  const dirtMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    normalMap: textures.barkNormal,
    roughness: 0.95,
  });

  // Sculpted stratified rock mountain matching getSurfaceHeight(x, z): plateau radius 8 at y=26, base radius 52 at y=0
  const coneGeo = new THREE.CylinderGeometry(8, 52, 26, 36, 8);
  const cPos = coneGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const r = Math.hypot(vx, vz);
    if (r > 9.2 && vy < 11.5 && vy > -12.0) {
      const ang = Math.atan2(vz, vx);
      const ridge =
        Math.sin(ang * 5 + vy * 0.16) * 2.1 +
        Math.cos(ang * 9 - vy * 0.24) * 1.15;
      const scale = 1 + ridge / Math.max(12, r);
      cPos.setX(i, vx * scale);
      cPos.setZ(i, vz * scale);
    }
  }
  coneGeo.computeVertexNormals();
  const cone = new THREE.Mesh(coneGeo, rockMat);
  cone.position.y = 13;
  cone.receiveShadow = true;
  cone.castShadow = true;
  group.add(cone);

  const skirtGeo = new THREE.CylinderGeometry(28, 53.5, 4.8, 32, 2);
  const sPos = skirtGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sPos.count; i++) {
    const vx = sPos.getX(i);
    const vy = sPos.getY(i);
    const vz = sPos.getZ(i);
    if (vy > 0) {
      const ang = Math.atan2(vz, vx);
      sPos.setY(i, vy + Math.sin(ang * 6) * 0.85);
    }
  }
  skirtGeo.computeVertexNormals();
  const skirt = new THREE.Mesh(skirtGeo, grassMat);
  skirt.position.y = 2.4;
  skirt.receiveShadow = true;
  group.add(skirt);

  const summitCap = new THREE.Mesh(new THREE.CylinderGeometry(8.15, 8.8, 0.42, 24), snowMat);
  summitCap.position.y = 25.95;
  summitCap.receiveShadow = true;
  group.add(summitCap);

  // Dirt trail ribbon up South-East flank toward Swades Kisan Gaon
  const trail = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.35, 45), dirtMat);
  trail.position.set(16, 13.0, 20);
  trail.rotation.y = 0.65;
  trail.rotation.x = 0.52;
  group.add(trail);

  // Wooden observation shed & Mount Chiliad Summit Signboard
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.85 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 5.2), woodMat);
  deck.position.set(-2.5, 26.15, -2.5);
  group.add(deck);
  for (const px of [-5.2, 0.2]) {
    for (const pz of [-4.6, -0.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 8), woodMat);
      post.position.set(px, 27.3, pz);
      group.add(post);
    }
  }
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 4.8), rockMat);
  shedRoof.position.set(-2.5, 28.5, -2.5);
  group.add(shedRoof);

  const signTex = textures.createShopSignTexture('MOUNT CHILIAD', 'SUMMIT 2,600M · STUNT JUMP', '#14532d', '#fde047');
  const sSignMat = new THREE.MeshBasicMaterial({ map: signTex });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 1.6, 0.12),
    [woodMat, woodMat, woodMat, woodMat, sSignMat, woodMat],
  );
  signBoard.position.set(-2.5, 27.6, -0.1);
  group.add(signBoard);

  // Summit Launch Ramp facing South
  const rampGeo = new THREE.BoxGeometry(4.2, 0.3, 6.4);
  const rampMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.7 });
  const ramp = new THREE.Mesh(rampGeo, rampMat);
  ramp.position.set(3.2, 26.6, 5.2);
  ramp.rotation.x = -0.28;
  group.add(ramp);

  // Multi-Tiered Foothill Pine Trees (3-tier evergreen spruce silhouette)
  const pineLeafMat = new THREE.MeshStandardMaterial({ color: 0x1e4d2b, roughness: 0.88 });
  const t1Geo = new THREE.ConeGeometry(2.1, 2.8, 7);
  const t2Geo = new THREE.ConeGeometry(1.65, 2.5, 7);
  const t3Geo = new THREE.ConeGeometry(1.12, 2.2, 7);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    if (Math.abs(ang - 0.9) < 0.45) continue;
    const rad = 36 + (i % 3) * 6;
    const ty = Math.max(0, 26 * (1 - (rad - 8) / 44));
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 2.8, 6), dirtMat);
    trunk.position.y = 1.4;
    const b1 = new THREE.Mesh(t1Geo, pineLeafMat);
    b1.position.y = 3.1;
    b1.castShadow = true;
    const b2 = new THREE.Mesh(t2Geo, pineLeafMat);
    b2.position.y = 4.4;
    b2.rotation.y = 0.4;
    b2.castShadow = true;
    const b3 = new THREE.Mesh(t3Geo, pineLeafMat);
    b3.position.y = 5.65;
    b3.rotation.y = 0.8;
    b3.castShadow = true;
    tree.add(trunk, b1, b2, b3);
    tree.position.set(Math.cos(ang) * rad, ty - 0.2, Math.sin(ang) * rad);
    group.add(tree);
  }

  return group;
}

export function createArea69Complex(textures: ProceduralTextureSet): {
  group: THREE.Group;
  radarDish: THREE.Group;
} {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
  const bunkerMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72, metalness: 0.25 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const alertMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  // Concrete Tarmac Compound Base (82 x 96)
  const pad = new THREE.Mesh(new THREE.BoxGeometry(82, 0.26, 96), concreteMat);
  pad.position.y = -0.1;
  pad.receiveShadow = true;
  group.add(pad);

  // Helipad Circle
  const heliRing = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.36, 8, 24), hazardMat);
  heliRing.rotation.x = Math.PI / 2;
  heliRing.scale.set(1, 1, 0.18);
  heliRing.position.set(16, 0.06, -18);
  group.add(heliRing);

  // Main Subterranean Research Hangar (Black Project)
  const hangar = new THREE.Mesh(new THREE.BoxGeometry(22, 7.2, 26), bunkerMat);
  hangar.position.set(-14, 3.6, -12);
  hangar.castShadow = true;
  hangar.receiveShadow = true;
  const hangarTrim = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.65, 26.4), hazardMat);
  hangarTrim.position.set(-14, 7.3, -12);
  const doorTex = textures.createShopSignTexture('AREA 69', 'RESTRICTED · BLACK PROJECT', '#7f1d1d', '#fef08a');
  const doorSign = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 3.4, 0.14),
    new THREE.MeshBasicMaterial({ map: doorTex }),
  );
  doorSign.position.set(-2.9, 4.4, -12);
  doorSign.rotation.y = Math.PI / 2;
  group.add(hangar, hangarTrim, doorSign);

  // Control Bunker + Rotating Military Radar Dish
  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(9, 10.5, 9), bunkerMat);
  towerBase.position.set(-16, 5.25, 22);
  towerBase.castShadow = true;
  group.add(towerBase);

  const radarDish = new THREE.Group();
  radarDish.position.set(-16, 11.4, 22);
  const dishPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.85, 1.8, 10), steelMat);
  const dishBowl = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
    steelMat,
  );
  dishBowl.rotation.x = Math.PI * 0.62;
  dishBowl.position.set(0, 1.6, 0.4);
  const radarBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), alertMat);
  radarBeacon.position.set(0, 2.8, 0.4);
  radarDish.add(dishPedestal, dishBowl, radarBeacon);
  group.add(radarDish);

  // Corner Guard Watchtowers
  for (const [wx, wz] of [
    [-36, -42],
    [36, -42],
    [-36, 42],
    [36, 42],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.5, 2.6), steelMat);
    leg.position.set(wx, 3.75, wz);
    const booth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 4.2), bunkerMat);
    booth.position.set(wx, 8.6, wz);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), alertMat);
    beacon.position.set(wx, 10.2, wz);
    group.add(leg, booth, beacon);
  }

  // East Gate Entrance Arch (at x=+40, z=0)
  const gateTex = textures.createShopSignTexture('NO TRESPASSING', 'LETHAL FORCE · 5-STAR ZONE', '#991b1b', '#ffffff');
  const gateMat = new THREE.MeshBasicMaterial({ map: gateTex });
  const gateBanner = new THREE.Mesh(
    new THREE.BoxGeometry(14, 2.6, 0.16),
    [bunkerMat, bunkerMat, bunkerMat, bunkerMat, gateMat, gateMat],
  );
  gateBanner.position.set(40, 5.2, 0);
  gateBanner.rotation.y = Math.PI / 2;
  group.add(gateBanner);
  for (const gz of [-8, 8]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.2, 1.2), bunkerMat);
    pillar.position.set(40, 3.1, gz);
    group.add(pillar);
  }

  // Perimeter Security Walls (leaving East Gate z: -8..+8 open!)
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(82, 3.2, 0.6), steelMat);
  northWall.position.set(0, 1.6, -48);
  const southWall = northWall.clone();
  southWall.position.z = 48;
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 96), steelMat);
  westWall.position.set(-41, 1.6, 0);
  const eastNorthWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 40), steelMat);
  eastNorthWall.position.set(41, 1.6, -28);
  const eastSouthWall = eastNorthWall.clone();
  eastSouthWall.position.z = 28;
  group.add(northWall, southWall, westWall, eastNorthWall, eastSouthWall);

  return { group, radarDish };
}

export function createGroveStreetCulDeSac(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    normalMap: textures.asphaltNormal,
    roughnessMap: textures.asphaltRoughness,
    roughness: 0.88,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    map: textures.parkGrass,
    normalMap: textures.grassNormal,
    roughness: 0.88,
  });
  const trimGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.62 });
  const wallCreamMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece1,
    map: textures.concreteWall,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.84,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.84 });
  const plinthStoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    normalMap: textures.concreteWallNormal,
    roughness: 0.9,
  });
  const glassPaneMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.14,
    roughness: 0.18,
    metalness: 0.55,
  });
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

  // Cul-de-sac Circular Tarmac & Center Grass Island
  const circleTarmac = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.16, 28), roadMat);
  circleTarmac.position.y = -0.02;
  circleTarmac.receiveShadow = true;
  const centerIsland = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.28, 20), grassMat);
  centerIsland.position.y = 0.04;
  group.add(circleTarmac, centerIsland);

  // Entry Street Connector North toward main city road
  const streetStem = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 34), roadMat);
  streetStem.position.set(0, -0.02, -23);
  streetStem.receiveShadow = true;
  group.add(streetStem);

  // 4 Iconic Green-Trimmed Grove Street Mohalla Houses around Cul-de-sac
  const houseSpots: Array<{ x: number; z: number; rot: number; label: string }> = [
    { x: -17, z: 14, rot: 2.35, label: 'CJ HOME' },
    { x: 0, z: 22, rot: Math.PI, label: 'GROVE HQ' },
    { x: 17, z: 14, rot: -2.35, label: 'SWEET HOUSE' },
    { x: -18, z: -6, rot: Math.PI / 2, label: 'RYDER YARD' },
  ];
  for (const hs of houseSpots) {
    const house = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 7.2), wallCreamMat);
    base.position.y = 2.1;
    base.castShadow = true;
    base.receiveShadow = true;
    const hPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.84, 0.46, 7.54), plinthStoneMat);
    hPlinth.position.y = 0.23;
    // Corner pilasters for crisp 3D relief
    for (const cx of [-4.22, 4.22]) {
      for (const cz of [-3.56, 3.56]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.22, 0.42), plinthStoneMat);
        pil.position.set(cx, 2.11, cz);
        house.add(pil);
      }
    }
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(9.25, 0.3, 7.95), trimGreenMat);
    fascia.position.y = 4.25;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.65, 2.45, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 5.52;
    roof.castShadow = true;
    // Brick roof chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.75, 0.75), roofMat);
    chimney.position.set(2.1, 5.75, -1.2);
    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.95), plinthStoneMat);
    chimneyCap.position.set(2.1, 6.66, -1.2);
    // Covered veranda porch + columns + steps
    const porch = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.36, 2.3), trimGreenMat);
    porch.position.set(0, 0.18, 4.35);
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.22, 2.4), roofMat);
    porchRoof.position.set(0, 3.05, 4.45);
    porchRoof.rotation.x = 0.15;
    for (const px of [-2.25, 2.25]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.85, 8), winFrameMat);
      col.position.set(px, 1.62, 5.35);
      house.add(col);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.45, 0.22), trimGreenMat);
    door.position.set(0, 1.38, 3.63);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.65, 0.16), winFrameMat);
    doorFrame.position.set(0, 1.4, 3.6);

    // Recessed framed windows + chajja sunshades on ALL 4 walls
    for (const wx of [-2.55, 2.55]) {
      for (const fz of [3.62, -3.62]) {
        const signZ = Math.sign(fz);
        const wf = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.36, 0.2), winFrameMat);
        wf.position.set(wx, 2.2, fz);
        const wg = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.04, 0.24), glassPaneMat);
        wg.position.set(wx, 2.2, fz + signZ * 0.02);
        const chajja = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 0.45), trimGreenMat);
        chajja.position.set(wx, 2.94, fz + signZ * 0.16);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 0.28), plinthStoneMat);
        sill.position.set(wx, 1.48, fz + signZ * 0.06);
        house.add(wf, wg, chajja, sill);
      }
    }
    for (const sx of [-4.26, 4.26]) {
      const signX = Math.sign(sx);
      for (const wz of [-1.6, 1.6]) {
        const swf = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.32, 1.46), winFrameMat);
        swf.position.set(sx, 2.25, wz);
        const swg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.02, 1.16), glassPaneMat);
        swg.position.set(sx + signX * 0.02, 2.25, wz);
        const schajja = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 1.65), trimGreenMat);
        schajja.position.set(sx + signX * 0.16, 2.97, wz);
        house.add(swf, swg, schajja);
      }
    }

    const bannerTex = textures.createShopSignTexture(hs.label, 'GROVE STREET FAMILIES', '#14532d', '#4ade80');
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.1, 0.08),
      new THREE.MeshBasicMaterial({ map: bannerTex }),
    );
    banner.position.set(0, 3.65, 3.68);
    house.add(base, hPlinth, fascia, roof, chimney, chimneyCap, porch, porchRoof, doorFrame, door, banner);
    house.position.set(hs.x, 0, hs.z);
    house.rotation.y = hs.rot;
    group.add(house);
  }

  // Grove Street Basketball Court (east side of hood at local +16, -16 -> world (-140, 96))
  const courtGroup = new THREE.Group();
  courtGroup.position.set(16, 0.04, -16);
  const courtSlab = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.08, 13),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 }),
  );
  const courtLine = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 0.09, 11.8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
  );
  courtLine.scale.set(1, 1, 0.02);
  courtLine.position.z = 0;
  const hoopPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }),
  );
  hoopPole.position.set(0, 1.8, -5.6);
  const backboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.4, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }),
  );
  backboard.position.set(0, 3.4, -5.2);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.04, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.5 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 3.05, -4.65);
  courtGroup.add(courtSlab, courtLine, hoopPole, backboard, rim);
  group.add(courtGroup);

  // Cluckin' Bell / Desi Burger Joint (local +22, -26 -> world (-134, 86)) — full 360-degree 3D storefront detail!
  const cluckin = new THREE.Group();
  cluckin.position.set(22, 0, -26);
  const cBodyMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    map: textures.concreteWall,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.78,
  });
  const cPurpleMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.48 });
  const cGoldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.4, 7.2), cBodyMat);
  cBody.position.y = 2.2;
  cBody.castShadow = true;
  cBody.receiveShadow = true;
  const cPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.92, 0.56, 7.62), plinthStoneMat);
  cPlinth.position.y = 0.28;
  // Architectural corner columns & mid-band cornice
  for (const cx of [-4.24, 4.24]) {
    for (const cz of [-3.58, 3.58]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.44, 4.45, 0.44), cPurpleMat);
      col.position.set(cx, 2.22, cz);
      cluckin.add(col);
    }
  }
  const cTrimStripe = new THREE.Mesh(new THREE.BoxGeometry(8.78, 0.28, 7.48), cGoldTrimMat);
  cTrimStripe.position.y = 2.95;
  const cRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.62, 7.9), cPurpleMat);
  cRoof.position.y = 4.66;
  cRoof.castShadow = true;
  const cParapet = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.26, 8.15), cGoldTrimMat);
  cParapet.position.y = 4.98;
  // Rooftop HVAC, ducting & rotating vent + exhaust stack
  const cHvac = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.78, 1.8), plinthStoneMat);
  cHvac.position.set(-1.6, 5.45, -1.0);
  const cVent = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.75, 10), winFrameMat);
  cVent.position.set(1.8, 5.42, 0.6);
  const cTank = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.6, 1.15, 10), plinthStoneMat);
  cTank.position.set(2.3, 5.6, -1.6);

  // Front double glass entrance + wide display windows + deep canopy with support pillars
  const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(6.3, 2.34, 0.22), cPurpleMat);
  frontFrame.position.set(0, 1.54, 3.64);
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.85, 2.02, 0.26), glassPaneMat);
  frontGlass.position.set(0, 1.54, 3.66);
  const frontAwning = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.22, 1.65), cPurpleMat);
  frontAwning.position.set(0, 2.86, 4.35);
  frontAwning.rotation.x = 0.24;
  for (const px of [-3.3, 3.3]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.75, 8), cGoldTrimMat);
    post.position.set(px, 1.38, 4.95);
    cluckin.add(post);
  }

  // Both Side Walls — deep framed panoramic diner windows + drive-thru counter ledge & awning
  for (const sx of [-4.28, 4.28]) {
    const sSign = Math.sign(sx);
    const sideWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.72, 4.9), cPurpleMat);
    sideWinFrame.position.set(sx, 1.84, 0);
    const sideWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.4, 4.55), glassPaneMat);
    sideWinGlass.position.set(sx + sSign * 0.02, 1.84, 0);
    const sideMullion = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.44, 0.16), winFrameMat);
    sideMullion.position.set(sx + sSign * 0.03, 1.84, 0);
    const sideSill = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 5.1), cGoldTrimMat);
    sideSill.position.set(sx + sSign * 0.18, 0.96, 0);
    const sideAwning = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.2, 5.3), cPurpleMat);
    sideAwning.position.set(sx + sSign * 0.52, 2.82, 0);
    sideAwning.rotation.z = sSign * -0.25;
    cluckin.add(sideWinFrame, sideWinGlass, sideMullion, sideSill, sideAwning);
  }
  // Rear Wall (road-facing from crosswalk!) — full backlit storefront windows, service bay & rear canopy + sign
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.15, 0.22), cPurpleMat);
  backFrame.position.set(0, 1.62, -3.64);
  const backDoor = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.35, 0.26), plinthStoneMat);
  backDoor.position.set(-1.95, 1.42, -3.66);
  const backWin = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.38, 0.26), glassPaneMat);
  backWin.position.set(1.35, 1.85, -3.66);
  const backAwning = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 1.35), cPurpleMat);
  backAwning.position.set(0, 2.85, -4.2);
  backAwning.rotation.x = -0.24;

  const cTex = textures.createShopSignTexture("CLUCKIN' BELL", 'BURGERS · +HP +FAT', '#581c87', '#fde047');
  const cSign = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.65, 0.1),
    new THREE.MeshBasicMaterial({ map: cTex }),
  );
  cSign.position.set(0, 3.82, 3.68);
  const cBackSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 1.45, 0.1),
    new THREE.MeshBasicMaterial({ map: cTex }),
  );
  cBackSign.position.set(0, 3.82, -3.68);
  cBackSign.rotation.y = Math.PI;
  const cSideTex = textures.createShopSignTexture("CLUCKIN' BELL", 'DRIVE-THRU · 24x7', '#581c87', '#fde047');
  const cSideSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.15, 0.1),
    new THREE.MeshBasicMaterial({ map: cSideTex }),
  );
  cSideSign.position.set(-4.36, 3.82, 0);
  cSideSign.rotation.y = -Math.PI / 2;
  const cSideSignR = cSideSign.clone();
  cSideSignR.position.set(4.36, 3.82, 0);
  cSideSignR.rotation.y = Math.PI / 2;

  cluckin.add(
    cBody, cPlinth, cTrimStripe, cRoof, cParapet, cHvac, cVent, cTank,
    frontFrame, frontGlass, frontAwning, backFrame, backDoor, backWin, backAwning,
    cSign, cBackSign, cSideSign, cSideSignR,
  );
  group.add(cluckin);

  return group;
}

export function createSprayTagProp(
  textures: ProceduralTextureSet,
  label: string,
): { group: THREE.Group; rivalMesh: THREE.Mesh; groveMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.concreteWall,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.88,
  });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72 });
  const wall = new THREE.Mesh(createBeveledBoxGeo(3.25, 2.4, 0.38, 0.05, 0.03), wallMat);
  wall.position.y = 1.2;
  wall.castShadow = true;
  const cap = new THREE.Mesh(createBeveledBoxGeo(3.48, 0.18, 0.56, 0.04, 0.02), capMat);
  cap.position.y = 2.44;
  const plinth = new THREE.Mesh(createBeveledBoxGeo(3.52, 0.24, 0.62, 0.04, 0.02), capMat);
  plinth.position.y = 0.12;
  const frame = new THREE.Mesh(
    createBeveledBoxGeo(2.74, 1.54, 0.08, 0.04, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.3 }),
  );
  frame.position.set(0, 1.35, 0.2);
  // Two 3D spray-paint cans sitting on the base plinth
  for (const [cx, col] of [[-1.05, 0x22c55e], [1.05, 0xe879f9]] as Array<[number, number]>) {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.65, roughness: 0.25 }),
    );
    can.position.set(cx, 0.38, 0.28);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    nozzle.position.y = 0.16;
    can.add(nozzle);
    group.add(can);
  }
  group.add(wall, cap, plinth, frame);

  const rivalTex = textures.createShopSignTexture('BALLAS', label.toUpperCase(), '#581c87', '#e879f9');
  const rivalMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.4, 0.04),
    new THREE.MeshBasicMaterial({ map: rivalTex }),
  );
  rivalMesh.position.set(0, 1.35, 0.248);

  const groveTex = textures.createShopSignTexture('GROVE ST', '4 LIFE · TAGGED', '#14532d', '#4ade80');
  const groveMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.4, 0.04),
    new THREE.MeshBasicMaterial({ map: groveTex }),
  );
  groveMesh.position.set(0, 1.35, 0.252);
  groveMesh.visible = false;

  group.add(rivalMesh, groveMesh);
  return { group, rivalMesh, groveMesh };
}

export function createSchoolGateRing(): THREE.Group {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.22, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.88 }),
  );
  const inner = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.08, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.72 }),
  );
  group.add(ring, inner);
  group.visible = false;
  return group;
}

let _bballMatCache: THREE.MeshStandardMaterial | null = null;
export function createBasketballProp(textures?: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  if (!_bballMatCache) {
    if (textures?.basketball) {
      _bballMatCache = new THREE.MeshStandardMaterial({
        map: textures.basketball,
        bumpMap: textures.basketballBump,
        bumpScale: 0.008,
        roughness: 0.56,
      });
    } else {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 64;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, 0, 128, 64);
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 32); ctx.lineTo(128, 32);
      ctx.moveTo(32, 0); ctx.lineTo(32, 64);
      ctx.moveTo(96, 0); ctx.lineTo(96, 64);
      ctx.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      _bballMatCache = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.56 });
    }
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), _bballMatCache);
  ball.castShadow = true;
  g.add(ball);
  g.visible = false;
  return g;
}

export interface TrailerRig {
  group: THREE.Group;
  wheels: THREE.Group[];
  hitchPointLocalZ: number;
  halfLength: number;
}

export function createTrailerRig(
  kind: 'kisan_trolley' | 'cargo_trailer',
  textures: ProceduralTextureSet,
): TrailerRig {
  const group = new THREE.Group();
  const wheels: THREE.Group[] = [];
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.4 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.3 });

  const makeWheel = (wx: number, wy: number, wz: number, rad: number, w: number) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, w, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.56, rad * 0.56, w + 0.02, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    wg.position.set(wx, wy, wz);
    group.add(wg);
    wheels.push(wg);
  };

  if (kind === 'kisan_trolley') {
    const paintBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.25 });
    const slatRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    const wheatMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.92 });
    const reflectMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 3.3), chassisMat);
    bed.position.y = 0.74;
    bed.castShadow = true;

    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 3.3), paintBlue);
    sideL.position.set(-0.98, 1.25, 0);
    const sideR = sideL.clone();
    sideR.position.x = 0.98;
    const backGate = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.9, 0.12), slatRed);
    backGate.position.set(0, 1.25, -1.6);
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.9, 0.12), paintBlue);
    frontWall.position.set(0, 1.25, 1.6);

    const grainLoad = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.0, 2.8, 10), wheatMat);
    grainLoad.rotation.x = Math.PI / 2;
    grainLoad.scale.set(1, 1, 0.55);
    grainLoad.position.set(0, 1.48, 0);

    // A-Frame Tow Bar reaching forward (+Z)
    const towL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.55), chassisMat);
    towL.position.set(-0.36, 0.68, 2.25);
    towL.rotation.y = -0.34;
    const towR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.55), chassisMat);
    towR.position.set(0.36, 0.68, 2.25);
    towR.rotation.y = 0.34;
    const hitchRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 12), rimMat);
    hitchRing.rotation.x = Math.PI / 2;
    hitchRing.position.set(0, 0.68, 2.95);

    for (const rx of [-0.7, 0.7]) {
      const ref = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.05), reflectMat);
      ref.position.set(rx, 0.85, -1.68);
      group.add(ref);
    }

    makeWheel(-1.12, 0.52, -0.2, 0.52, 0.32);
    makeWheel(1.12, 0.52, -0.2, 0.52, 0.32);
    group.add(bed, sideL, sideR, backGate, frontWall, grainLoad, towL, towR, hitchRing);
    return { group, wheels, hitchPointLocalZ: 2.95, halfLength: 2.2 };
  }

  // Heavy Interstate Cargo Freight Trailer
  const bodyWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.12 });
  const orangeStripe = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
  const greenStripe = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 });
  const signTex = textures.createShopSignTexture('BHARAT EXPRESS', 'ALL INDIA CARGO PERMIT', '#0f172a', '#fbbf24');

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.24, 6.2), chassisMat);
  deck.position.y = 0.92;
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.36, 2.25, 6.1), bodyWhite);
  box.position.y = 2.15;
  box.castShadow = true;

  const sTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 6.08), orangeStripe);
  sTop.position.y = 2.95;
  const sBot = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 6.08), greenStripe);
  sBot.position.y = 1.35;

  for (const side of [-1.19, 1.19]) {
    const decal = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 0.04), new THREE.MeshBasicMaterial({ map: signTex }));
    decal.position.set(side, 2.15, 0);
    decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(decal);
  }

  const towBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.45), chassisMat);
  towBar.position.set(0, 0.88, 3.65);
  const kingpinRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 6, 12), rimMat);
  kingpinRing.rotation.x = Math.PI / 2;
  kingpinRing.position.set(0, 0.88, 4.32);

  for (const wz of [-2.1, -1.05]) {
    makeWheel(-1.18, 0.52, wz, 0.52, 0.34);
    makeWheel(1.18, 0.52, wz, 0.52, 0.34);
  }
  group.add(deck, box, sTop, sBot, towBar, kingpinRing);
  return { group, wheels, hitchPointLocalZ: 4.32, halfLength: 3.4 };
}

export function createDynamicSpikeStripRig(): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.05, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }),
  );
  base.position.y = 0.03;
  group.add(base);

  const spikeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const spikeGeo = new THREE.ConeGeometry(0.045, 0.18, 4);
  for (let x = -2.6; x <= 2.6; x += 0.36) {
    const s = new THREE.Mesh(spikeGeo, spikeMat);
    s.position.set(x, 0.12, 0);
    group.add(s);
  }
  group.visible = false;
  return group;
}



