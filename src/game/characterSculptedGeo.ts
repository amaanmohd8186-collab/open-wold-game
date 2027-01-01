import * as THREE from 'three';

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

export interface AnatomicalRing {
  y: number;
  rx: number;
  rz: number;
  zOffset?: number;
  pecBulge?: number;
  spineGroove?: number;
  foldWave?: number;
}

/**
 * Generates an asymmetrically sculpted lofted mesh with clean cylindrical UVs and normals.
 * Supports front pectoral shelf, spine valley groove, cloth fold ripples, and anatomical curvature.
 */
export function getLoftedAnatomyGeometry(
  cacheKey: string,
  rings: AnatomicalRing[],
  radialSegments = 24,
): THREE.BufferGeometry {
  return cachedGeo(cacheKey, () => {
    const segs = radialSegments;
    const cols = segs + 1;
    const rows = rings.length;
    const positions = new Float32Array(rows * cols * 3);
    const uvs = new Float32Array(rows * cols * 2);
    const indices: number[] = [];

    const yMin = rings[0].y;
    const yMax = rings[rows - 1].y;
    const ySpan = Math.max(0.001, yMax - yMin);

    for (let r = 0; r < rows; r++) {
      const ring = rings[r];
      const v = (ring.y - yMin) / ySpan;
      const zOff = ring.zOffset ?? 0;
      const pec = ring.pecBulge ?? 0;
      const spine = ring.spineGroove ?? 0;
      const fold = ring.foldWave ?? 0;

      for (let c = 0; c <= segs; c++) {
        const u = c / segs;
        const theta = u * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta); // +1 = front (+Z), -1 = back (-Z)

        // Front chest / quad contour + sternum crease
        const frontMask = Math.max(0, cosT);
        const sternumNotch = Math.exp(-Math.pow(sinT * 4.5, 2)) * frontMask;
        const pecLobe = Math.pow(frontMask, 1.35) * (1 - sternumNotch * 0.72) * pec;

        // Back spine indentation + scapular ridge
        const backMask = Math.max(0, -cosT);
        const spineNotch = Math.exp(-Math.pow(sinT * 5.0, 2)) * backMask * spine;

        // Subtle organic cloth/muscle drape wave
        const ripple = Math.sin(theta * 5 + r * 1.3) * fold;

        const x = sinT * (ring.rx + ripple * 0.5);
        const z = cosT * (ring.rz + ripple) + pecLobe + spineNotch + zOff;

        const pIdx = (r * cols + c) * 3;
        positions[pIdx] = x;
        positions[pIdx + 1] = ring.y;
        positions[pIdx + 2] = z;

        const uvIdx = (r * cols + c) * 2;
        uvs[uvIdx] = u;
        uvs[uvIdx + 1] = v;
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < segs; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = (r + 1) * cols + c;
        const e = d + 1;
        indices.push(a, b, d);
        indices.push(b, e, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * GTA V–style vertex-sculpted torso geometry with pectoral shelf, sternum valley,
 * tapered obliques, scapula back curvature, and subtle cloth drape folds.
 */
export function getSculptedTorsoGeometry(
  variant: 'hero_male' | 'hero_female' | 'npc_male' | 'npc_female' | 'npc_kurta',
): THREE.BufferGeometry {
  if (variant === 'hero_male') {
    return getLoftedAnatomyGeometry(
      'torso_hero_male_v2',
      [
        { y: -0.02, rx: 0.148, rz: 0.142, zOffset: 0.002, foldWave: 0.004 },
        { y: 0.05, rx: 0.142, rz: 0.136, zOffset: 0.005, spineGroove: 0.006, foldWave: 0.005 },
        { y: 0.15, rx: 0.154, rz: 0.146, zOffset: 0.009, pecBulge: 0.008, spineGroove: 0.01, foldWave: 0.004 },
        { y: 0.27, rx: 0.176, rz: 0.164, zOffset: 0.012, pecBulge: 0.018, spineGroove: 0.014, foldWave: 0.003 },
        { y: 0.39, rx: 0.198, rz: 0.178, zOffset: 0.014, pecBulge: 0.032, spineGroove: 0.016 },
        { y: 0.49, rx: 0.208, rz: 0.174, zOffset: 0.01, pecBulge: 0.028, spineGroove: 0.012 },
        { y: 0.56, rx: 0.164, rz: 0.134, zOffset: 0.002, pecBulge: 0.01, spineGroove: 0.008 },
        { y: 0.60, rx: 0.072, rz: 0.068, zOffset: 0.004 },
      ],
      28,
    );
  }
  if (variant === 'hero_female') {
    return getLoftedAnatomyGeometry(
      'torso_hero_female_v2',
      [
        { y: 0.21, rx: 0.114, rz: 0.108, zOffset: 0.006, foldWave: 0.003 },
        { y: 0.28, rx: 0.128, rz: 0.12, zOffset: 0.008, pecBulge: 0.012, spineGroove: 0.01 },
        { y: 0.38, rx: 0.164, rz: 0.156, zOffset: 0.012, pecBulge: 0.028, spineGroove: 0.012 },
        { y: 0.48, rx: 0.156, rz: 0.142, zOffset: 0.008, pecBulge: 0.018, spineGroove: 0.01 },
        { y: 0.55, rx: 0.118, rz: 0.102, zOffset: 0.004 },
        { y: 0.59, rx: 0.056, rz: 0.054, zOffset: 0.004 },
      ],
      26,
    );
  }
  if (variant === 'npc_kurta') {
    return getLoftedAnatomyGeometry(
      'torso_npc_kurta_v2',
      [
        { y: -0.24, rx: 0.205, rz: 0.195, foldWave: 0.009 },
        { y: -0.1, rx: 0.18, rz: 0.17, foldWave: 0.007 },
        { y: 0.02, rx: 0.148, rz: 0.14, foldWave: 0.005 },
        { y: 0.18, rx: 0.152, rz: 0.142, pecBulge: 0.012, spineGroove: 0.008, foldWave: 0.004 },
        { y: 0.42, rx: 0.174, rz: 0.158, pecBulge: 0.022, spineGroove: 0.01 },
        { y: 0.54, rx: 0.132, rz: 0.116 },
        { y: 0.59, rx: 0.062, rz: 0.058 },
      ],
      20,
    );
  }
  const isMale = variant === 'npc_male';
  return getLoftedAnatomyGeometry(
    `torso_${variant}_v2`,
    [
      { y: 0.0, rx: isMale ? 0.134 : 0.12, rz: isMale ? 0.126 : 0.116, foldWave: 0.004 },
      { y: 0.16, rx: isMale ? 0.148 : 0.132, rz: isMale ? 0.14 : 0.128, pecBulge: 0.01, spineGroove: 0.008, foldWave: 0.004 },
      { y: 0.36, rx: isMale ? 0.176 : 0.158, rz: isMale ? 0.16 : 0.148, pecBulge: isMale ? 0.022 : 0.024, spineGroove: 0.01 },
      { y: 0.48, rx: isMale ? 0.182 : 0.152, rz: isMale ? 0.154 : 0.132, pecBulge: 0.016, spineGroove: 0.008 },
      { y: 0.56, rx: isMale ? 0.136 : 0.116, rz: isMale ? 0.114 : 0.098 },
      { y: 0.59, rx: 0.062, rz: 0.058 },
    ],
    20,
  );
}

/**
 * Single continuous vertex-sculpted human cranium + defined jawline + sunken eye sockets +
 * zygomatic cheekbones + brow ridge + occipital curve.
 * Centered at headGroup local coordinates matching cranium center y = 0.195 (hero: 0.20).
 */
export function getSculptedHeadGeometry(isMale: boolean, highRes = true): THREE.BufferGeometry {
  const key = `head_sculpt_${isMale ? 'm' : 'f'}_${highRes ? 'hi' : 'lo'}_v2`;
  return cachedGeo(key, () => {
    const wSegs = highRes ? 32 : 20;
    const hSegs = highRes ? 26 : 16;
    const geo = new THREE.SphereGeometry(0.118, wSegs, hSegs);
    const pos = geo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Normalize directional weights
      const nx = x / 0.118;
      const ny = y / 0.118;
      const nz = z / 0.118;

      // Overall cranial proportions (slightly narrower temples, subtle sagittal crown height)
      x *= isMale ? 0.88 : 0.84;
      y *= 1.07;
      z *= 0.99;

      // Forehead taper + temple flattening
      if (ny > 0.15 && Math.abs(nx) > 0.52) {
        x *= 0.94;
      }

      // Brow ridge prominence just above eye sockets
      if (nz > 0.45 && ny > 0.1 && ny < 0.34) {
        const browW = Math.exp(-Math.pow((ny - 0.22) * 8.5, 2)) * (1 - Math.abs(nx) * 0.45);
        z += browW * (isMale ? 0.011 : 0.006);
      }

      // Recessed orbital eye sockets (so 3D eyes nest cleanly inside head)
      if (nz > 0.52) {
        for (const sx of [-0.036, 0.036]) {
          const dx = (x - sx) / 0.025;
          const dy = (y - 0.008) / 0.02;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 1.35) {
            const recess = Math.exp(-dist2 * 1.45) * 0.013;
            z -= recess;
          }
        }
      }

      // Sculpted zygomatic cheekbones
      if (nz > 0.28 && ny < 0.05 && ny > -0.35 && Math.abs(nx) > 0.28) {
        const cheekW = Math.exp(-Math.pow((ny + 0.12) * 5.2, 2)) * Math.exp(-Math.pow((Math.abs(nx) - 0.48) * 3.8, 2));
        x += Math.sign(x) * cheekW * 0.007;
        z += cheekW * 0.01;
      }

      // Taper & elongate lower jaw + defined chin + crisp mandibular corner
      if (ny < -0.08) {
        const t = Math.min(1, (-ny - 0.08) / 0.92);
        // Elongate chin downward slightly for realistic face length
        y -= t * (isMale ? 0.036 : 0.03);
        // Sculpt jaw width (squared corner for male, tapered oval for female)
        const jawCorner = Math.exp(-Math.pow((t - 0.42) * 3.5, 2)) * (isMale ? 0.012 : 0.003);
        const chinPinch = 1 - Math.pow(t, 1.35) * (isMale ? 0.34 : 0.42);
        x = x * chinPinch + Math.sign(x) * jawCorner * Math.max(0, 0.45 - nz * 0.3);

        // Chin forward projection + subtle cleft contour
        if (nz > 0.35 && t > 0.55) {
          const chinProj = Math.exp(-Math.pow(nx * 3.2, 2)) * (t - 0.55) * 2.2;
          z += chinProj * (isMale ? 0.016 : 0.011);
        }
        // Under-jaw underside tuck toward neck
        if (nz < 0.15 && t > 0.45) {
          y += (t - 0.45) * 0.016;
          z += (t - 0.45) * 0.012;
        }
      }

      // Occipital cranium roundness in rear
      if (nz < -0.35 && ny > -0.3) {
        z -= Math.exp(-Math.pow((ny - 0.05) * 3.2, 2)) * 0.008;
      }

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Cohesive sculpted 3D nose bridge + tip + flared alar nostrils in one continuous mesh.
 */
export function getSculptedNoseGeometry(isMale: boolean): THREE.BufferGeometry {
  const key = `nose_sculpt_${isMale ? 'm' : 'f'}_v2`;
  return cachedGeo(key, () => {
    const geo = new THREE.CylinderGeometry(0.007, 0.0155, 0.052, 14, 10);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      let z = pos.getZ(i);
      const t = (0.026 - y) / 0.052; // 0 = bridge top, 1 = nose base/tip

      // Bridge projection slope forward toward tip
      const tipCurve = Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.65);
      z += tipCurve * (isMale ? 0.014 : 0.011);

      // Alar nostril flare near base (t ~ 0.7..0.95)
      const alar = Math.exp(-Math.pow((t - 0.8) * 5.2, 2));
      x *= (isMale ? 0.92 : 0.82) + alar * 0.55;

      // Narrow nasal ridge along front
      if (z > 0 && t < 0.7) {
        x *= 0.82;
      }
      // Subtle under-tip nostril curve
      if (t > 0.86 && z > 0) {
        z *= 0.78;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Sculpted 3D Cupid's-bow upper & lower lip geometry.
 */
export function getSculptedLipsGeometry(isMale: boolean): THREE.BufferGeometry {
  const key = `lips_sculpt_${isMale ? 'm' : 'f'}_v2`;
  return cachedGeo(key, () => {
    const geo = new THREE.SphereGeometry(0.018, 18, 12);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      const nx = x / 0.018; // -1..1
      const ny = y / 0.018; // -1..1
      // Stretch horizontally into realistic mouth width & wrap backward slightly along jaw arc
      x *= 1.32;
      y *= isMale ? 0.44 : 0.52;
      z *= 0.62;
      z -= nx * nx * 0.008;

      // Cupid's bow dip at center of upper lip, fuller central lower lip
      if (ny > 0) {
        const bow = Math.exp(-Math.pow((Math.abs(nx) - 0.24) * 5.0, 2)) * 0.0022;
        const centerDip = Math.exp(-Math.pow(nx * 6.5, 2)) * 0.0014;
        y += bow - centerDip;
      } else {
        const fullness = Math.exp(-Math.pow(nx * 2.2, 2)) * (isMale ? 0.0025 : 0.0036);
        y -= fullness * 0.5;
        z += fullness;
      }
      // Lip crease groove at y = 0
      const crease = Math.exp(-Math.pow(ny * 7.5, 2)) * 0.0028;
      z -= crease;

      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Contoured 3D ear with antihelix ridge & concave concha bowl.
 */
export function getSculptedEarGeometry(side: -1 | 1): THREE.BufferGeometry {
  return cachedGeo(`ear_sculpt_${side}_v2`, () => {
    const geo = new THREE.SphereGeometry(0.024, 14, 12);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const ny = y / 0.024;
      const nz = z / 0.024;

      // Flatten laterally, elongate vertically, angle slightly back
      x *= 0.36;
      y *= 1.22;
      z *= 0.78;
      // Taper bottom lobe
      if (ny < -0.35) {
        z *= 0.76;
      }
      // Outer ear dish concavity on outward-facing side
      if (x * side > 0 && Math.abs(ny) < 0.65 && nz > -0.4 && nz < 0.5) {
        x -= side * 0.0035;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Sculpted anatomical palm (tapered curved metacarpal arch, zero blocky box look).
 */
export function getSculptedPalmGeometry(side: -1 | 1): THREE.BufferGeometry {
  return cachedGeo(`palm_sculpt_${side}_v2`, () => {
    const s = new THREE.Shape();
    // Trapezoid anatomical metacarpal contour (wider at knuckles, tapered wrist, angled pinky drop)
    s.moveTo(-0.015, 0.028);
    s.lineTo(0.015, 0.028);
    s.quadraticCurveTo(0.022, 0.0, 0.021, -0.026);
    s.lineTo(0.012, -0.032);
    s.quadraticCurveTo(0, -0.036, -0.019, -0.028);
    s.quadraticCurveTo(-0.021, 0.0, -0.015, 0.028);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 6,
    });
    geo.translate(0, 0, -0.012);
    // Rotate so palm faces medially like natural resting arm & grip orientation
    geo.rotateY(side * Math.PI * 0.5);
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Builds an articulated 5-finger sculpted hand (curved palm, 4 multi-phalanx fingers with
 * natural resting curl + staggered lengths, and opposable 2-segment thumb).
 * Uses shared cached BufferGeometries so Hero, NPCs & Police all get 5 real fingers at 60 FPS!
 */
export function buildSculptedHandGroup(
  side: -1 | 1,
  skinMat: THREE.Material,
  detailedPhalanges: boolean,
): THREE.Group {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(getSculptedPalmGeometry(side), skinMat);
  palm.castShadow = detailedPhalanges;
  hand.add(palm);

  // Sculpted knuckle ridge
  const knuckleGeo = cachedGeo('hand_knuckle_v2', () => new THREE.SphereGeometry(0.0072, 6, 5));

  // Four distinct finger specs: [zOffset from back-to-front, lengthScale, lateralCurl]
  // Note: palm faces medially (hand along Y axis, +Z forward)
  const fingerSpecs: Array<[number, number, number]> = [
    [0.018, 0.96, 0.08], // Index
    [0.006, 1.04, 0.02], // Middle
    [-0.006, 0.95, -0.03], // Ring
    [-0.018, 0.78, -0.08], // Pinky
  ];

  const proxGeo = cachedGeo('finger_prox_v2', () => new THREE.CapsuleGeometry(0.0058, 0.017, 3, 6));
  const distGeo = cachedGeo('finger_dist_v2', () => new THREE.CapsuleGeometry(0.0048, 0.014, 3, 6));
  const npcFingerGeo = cachedGeo('finger_npc_v2', () => new THREE.CapsuleGeometry(0.0054, 0.026, 3, 5));

  for (let i = 0; i < fingerSpecs.length; i++) {
    const [fz, lenScale, yaw] = fingerSpecs[i];
    const fingerRoot = new THREE.Group();
    fingerRoot.position.set(side * -0.002, -0.03, fz);
    fingerRoot.rotation.z = side * 0.24; // gentle natural curl inward toward palm
    fingerRoot.rotation.y = yaw;

    const knuck = new THREE.Mesh(knuckleGeo, skinMat);
    knuck.scale.set(0.85, 0.75, 0.9);
    fingerRoot.add(knuck);

    if (detailedPhalanges) {
      const prox = new THREE.Mesh(proxGeo, skinMat);
      prox.scale.y = lenScale;
      prox.position.set(0, -0.013 * lenScale, 0);
      fingerRoot.add(prox);

      const distJoint = new THREE.Group();
      distJoint.position.set(0, -0.025 * lenScale, 0);
      distJoint.rotation.z = side * 0.42;
      const dist = new THREE.Mesh(distGeo, skinMat);
      dist.scale.y = lenScale;
      dist.position.set(0, -0.011 * lenScale, 0);
      distJoint.add(dist);
      fingerRoot.add(distJoint);
    } else {
      const f = new THREE.Mesh(npcFingerGeo, skinMat);
      f.scale.y = lenScale;
      f.position.set(side * -0.003, -0.016 * lenScale, 0);
      f.rotation.z = side * 0.16;
      fingerRoot.add(f);
    }
    hand.add(fingerRoot);
  }

  // Opposable sculpted thumb (metacarpal pad + angled distal phalanx)
  const thumbPadGeo = cachedGeo('thumb_pad_v2', () => new THREE.CapsuleGeometry(0.0085, 0.016, 3, 6));
  const thumbTipGeo = cachedGeo('thumb_tip_v2', () => new THREE.CapsuleGeometry(0.0068, 0.015, 3, 6));
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(side * -0.009, 0.006, 0.021);
  thumbGroup.rotation.set(0.42, side * 0.25, side * 0.36);

  const thumbBase = new THREE.Mesh(thumbPadGeo, skinMat);
  thumbBase.position.set(0, -0.008, 0.004);
  const thumbTip = new THREE.Mesh(thumbTipGeo, skinMat);
  thumbTip.position.set(side * -0.003, -0.023, 0.01);
  thumbTip.rotation.z = side * 0.32;
  thumbGroup.add(thumbBase, thumbTip);
  hand.add(thumbGroup);

  return hand;
}

/**
 * Curved jacket lapel / collar / cloth hem flap (replaces boxy Extrude/Box slabs).
 */
export function getCurvedLapelGeometry(side: -1 | 1, height = 0.24, width = 0.062): THREE.BufferGeometry {
  return cachedGeo(`lapel_sculpt_${side}_${height.toFixed(2)}_${width.toFixed(2)}_v2`, () => {
    const s = new THREE.Shape();
    s.moveTo(0, -height * 0.5);
    s.quadraticCurveTo(side * width * 0.9, -height * 0.1, side * width, height * 0.32);
    s.lineTo(side * width * 0.45, height * 0.5);
    s.quadraticCurveTo(side * width * 0.12, height * 0.15, 0, -height * 0.5);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 8,
    });
    geo.translate(0, 0, -0.007);
    // Curve gently backward to hug chest convexity
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const curveZ = -px * px * 2.2 + Math.sin((py / height) * Math.PI) * 0.006;
      pos.setZ(i, pz + curveZ);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Contoured curved torso-hugging jacket hem / kurta / shirt skirt with natural wave pleats.
 */
export function getCurvedHemWrapGeometry(
  key: string,
  rx: number,
  rz: number,
  drop: number,
  frontGapRad = 0.45,
): THREE.BufferGeometry {
  return cachedGeo(key, () => {
    const segs = 22;
    const rows = 4;
    const cols = segs + 1;
    const positions = new Float32Array(rows * cols * 3);
    const uvs = new Float32Array(rows * cols * 2);
    const indices: number[] = [];

    const startTheta = frontGapRad;
    const spanTheta = Math.PI * 2 - frontGapRad * 2;

    for (let r = 0; r < rows; r++) {
      const t = r / (rows - 1); // 0 = waist top, 1 = flared hem bottom
      const y = -t * drop;
      const flare = 1 + t * 0.14;
      for (let c = 0; c <= segs; c++) {
        const u = c / segs;
        const theta = startTheta + u * spanTheta;
        const pleat = Math.sin(theta * 7) * 0.007 * t;
        const x = Math.sin(theta) * (rx * flare + pleat);
        const z = Math.cos(theta) * (rz * flare + pleat);
        const idx = (r * cols + c) * 3;
        positions[idx] = x;
        positions[idx + 1] = y;
        positions[idx + 2] = z;
        const uvIdx = (r * cols + c) * 2;
        uvs[uvIdx] = u;
        uvs[uvIdx + 1] = 1 - t;
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < segs; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = (r + 1) * cols + c;
        const e = d + 1;
        indices.push(a, d, b);
        indices.push(b, d, e);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Curved tapered 3D hair lock / sideburn / scarf tail (zero boxy cards!).
 */
export function getSculptedHairLockGeometry(
  key: string,
  length = 0.11,
  width = 0.028,
  curveBack = 0.026,
): THREE.BufferGeometry {
  return cachedGeo(key, () => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -length * 0.45, curveBack * 0.45),
      new THREE.Vector3(0, -length * 0.85, curveBack * 0.9),
      new THREE.Vector3(0, -length, curveBack * 0.7),
    ]);
    const geo = new THREE.TubeGeometry(curve, 8, width * 0.5, 6, false);
    // Flatten slightly along Z & taper tip
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = Math.min(1, Math.max(0, -y / Math.max(0.01, length)));
      const taper = 1 - Math.pow(t, 1.5) * 0.75;
      pos.setXYZ(i, x * taper * 1.15, y, z * taper * 0.62);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Curved contoured tactical chest/back armor carapace plate that wraps around torso muscles.
 */
export function getContouredArmorPlateGeometry(
  key: string,
  w: number,
  h: number,
  thickness = 0.028,
  curvature = 1.8,
): THREE.BufferGeometry {
  return cachedGeo(key, () => {
    const s = new THREE.Shape();
    const hw = w * 0.5;
    const hh = h * 0.5;
    s.moveTo(-hw * 0.72, -hh);
    s.lineTo(hw * 0.72, -hh);
    s.lineTo(hw, -hh * 0.35);
    s.lineTo(hw * 0.88, hh * 0.72);
    s.lineTo(hw * 0.35, hh);
    s.lineTo(-hw * 0.35, hh);
    s.lineTo(-hw * 0.88, hh * 0.72);
    s.lineTo(-hw, -hh * 0.35);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 2,
      curveSegments: 6,
    });
    geo.translate(0, 0, -thickness * 0.5);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      pos.setZ(i, pz - px * px * curvature);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Sculpted rounded bezel smartphone (replaces raw BoxGeometry phones).
 */
export function getSculptedPhoneGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  return cachedGeo(`phone_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`, () => {
    const s = new THREE.Shape();
    const hw = w * 0.5;
    const hh = h * 0.5;
    const r = Math.min(hw, hh) * 0.24;
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.002, d - 0.004),
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
      curveSegments: 4,
    });
    geo.translate(0, 0, -(d - 0.004) * 0.5);
    return geo;
  });
}
