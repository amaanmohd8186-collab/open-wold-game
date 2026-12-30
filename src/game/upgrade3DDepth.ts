import * as THREE from 'three';

/**
 * Automatically upgrades flat vertical 2D PlaneGeometry signboards, billboards,
 * banners, neon strips, screens, and vehicle/building glass panels across a
 * Three.js scene graph into solid extruded 3D framed boxes with metallic
 * backing housings and crisp beveled trim bars.
 *
 * Safely skips:
 * - Ground/ocean/road horizontal planes (facing up/down)
 * - Huge skyboxes / horizon walls (> 36m)
 * - Additive glow halos, shadows, sprites, transparent FX planes (opacity < 0.72)
 * - Meshes already processed (userData.__upgradedTo3D)
 */
export interface Upgrade3DStats {
  upgradedCount: number;
  skippedCount: number;
}

export interface Upgrade3DOptions {
  skipTransparent?: boolean;
  maxCount?: number;
}

const SHARED_BACKING_MAT = new THREE.MeshStandardMaterial({
  color: 0x0f172a,
  roughness: 0.42,
  metalness: 0.72,
});

const SHARED_TRIM_MAT = new THREE.MeshStandardMaterial({
  color: 0x334155,
  roughness: 0.32,
  metalness: 0.84,
});

const SHARED_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

export function upgradeFlatPlanesTo3D(root: THREE.Object3D, options: Upgrade3DOptions = {}): Upgrade3DStats {
  const { skipTransparent = false, maxCount = 420 } = options;
  const stats: Upgrade3DStats = { upgradedCount: 0, skippedCount: 0 };
  const candidates: THREE.Mesh[] = [];
  const tempQuat = new THREE.Quaternion();
  const tempNormal = new THREE.Vector3();

  root.updateMatrixWorld(true);

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (obj.userData?.__upgradedTo3D) return;
    if (!(obj.geometry instanceof THREE.PlaneGeometry)) return;

    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (!mat) return;

    // Skip additive glows, soft shadows, fade masks, and transparent FX planes
    if (mat.blending === THREE.AdditiveBlending) {
      stats.skippedCount++;
      return;
    }
    if (skipTransparent && mat.transparent) {
      stats.skippedCount++;
      return;
    }
    if (mat.transparent && mat.opacity < 0.72) {
      stats.skippedCount++;
      return;
    }
    if (mat instanceof THREE.ShaderMaterial) {
      stats.skippedCount++;
      return;
    }

    const params = obj.geometry.parameters;
    const w = params.width || 1;
    const h = params.height || 1;
    // Skip tiny micro-decals (< 0.04m) and giant horizon/sky planes (> 36m)
    if (w < 0.04 || h < 0.04 || w > 36 || h > 36) {
      stats.skippedCount++;
      return;
    }

    // Check world normal orientation: only upgrade vertical/angled boards (skip flat ground/road planes)
    obj.getWorldQuaternion(tempQuat);
    tempNormal.set(0, 0, 1).applyQuaternion(tempQuat);
    if (Math.abs(tempNormal.y) > 0.72) {
      stats.skippedCount++;
      return;
    }

    candidates.push(obj);
  });

  // Cap upgrades per pass so initialization stays ultra-snappy on all GPUs
  const limit = Math.min(candidates.length, maxCount);
  for (let i = 0; i < limit; i++) {
    const mesh = candidates[i];
    const params = (mesh.geometry as THREE.PlaneGeometry).parameters;
    const w = params.width;
    const h = params.height;

    const isGlassLike =
      mesh.material instanceof THREE.MeshPhysicalMaterial ||
      (mesh.material instanceof THREE.MeshStandardMaterial && mesh.material.metalness > 0.6 && mesh.material.roughness < 0.25);

    const depth = isGlassLike
      ? THREE.MathUtils.clamp(Math.min(w, h) * 0.04, 0.03, 0.1)
      : THREE.MathUtils.clamp(Math.min(w, h) * 0.075, 0.045, 0.22);

    const rim = isGlassLike
      ? THREE.MathUtils.clamp(Math.min(w, h) * 0.025, 0.015, 0.06)
      : THREE.MathUtils.clamp(Math.min(w, h) * 0.045, 0.02, 0.12);

    const casing = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_BACKING_MAT);
    casing.scale.set(w + rim * 2, h + rim * 2, depth);
    casing.position.set(0, 0, -depth * 0.52);
    casing.castShadow = w >= 1.8 && h >= 0.8;
    casing.userData.__upgradedTo3D = true;
    mesh.add(casing);

    // Add 4 metallic perimeter frame rails for unmistakable 3D silhouette depth
    if (w >= 0.35 && h >= 0.2 && !isGlassLike) {
      const railDepth = depth + rim * 0.55;
      const topRail = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_TRIM_MAT);
      topRail.scale.set(w + rim * 2.2, rim, railDepth);
      topRail.position.set(0, h * 0.5 + rim * 0.5, -depth * 0.38);

      const botRail = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_TRIM_MAT);
      botRail.scale.set(w + rim * 2.2, rim, railDepth);
      botRail.position.set(0, -h * 0.5 - rim * 0.5, -depth * 0.38);

      const leftRail = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_TRIM_MAT);
      leftRail.scale.set(rim, h, railDepth);
      leftRail.position.set(-w * 0.5 - rim * 0.5, 0, -depth * 0.38);

      const rightRail = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_TRIM_MAT);
      rightRail.scale.set(rim, h, railDepth);
      rightRail.position.set(w * 0.5 + rim * 0.5, 0, -depth * 0.38);

      topRail.userData.__upgradedTo3D = true;
      botRail.userData.__upgradedTo3D = true;
      leftRail.userData.__upgradedTo3D = true;
      rightRail.userData.__upgradedTo3D = true;
      mesh.add(topRail, botRail, leftRail, rightRail);
    }

    mesh.userData.__upgradedTo3D = true;
    stats.upgradedCount++;
  }

  return stats;
}
