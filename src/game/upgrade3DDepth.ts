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

const SHARED_SPOT_MAT = new THREE.MeshBasicMaterial({
  color: 0xfef08a,
});

export function upgradeFlatPlanesTo3D(root: THREE.Object3D, options: Upgrade3DOptions = {}): Upgrade3DStats {
  const { skipTransparent = false, maxCount = 160 } = options;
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
    // Skip tiny decals (< 0.25m) and giant horizon/sky planes (> 36m)
    if (w < 0.25 || h < 0.25 || w > 36 || h > 36) {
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

  // Cap upgrades per pass so draw-call count and shadow passes remain ultra-fast
  const limit = Math.min(candidates.length, maxCount);
  let shadowCasters = 0;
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
      : THREE.MathUtils.clamp(Math.min(w, h) * 0.055, 0.025, 0.14);

    // Single crisp framed metallic backing housing
    const casing = new THREE.Mesh(
      SHARED_UNIT_BOX,
      isGlassLike ? SHARED_BACKING_MAT : SHARED_TRIM_MAT,
    );
    casing.scale.set(w + rim * 2.2, h + rim * 2.2, depth);
    casing.position.set(0, 0, -depth * 0.54);
    if (!isGlassLike && w >= 4.2 && h >= 2.0 && shadowCasters < 20) {
      casing.castShadow = true;
      shadowCasters++;
    } else {
      casing.castShadow = false;
    }
    casing.userData.__upgradedTo3D = true;
    mesh.add(casing);

    // Sculpted billboard steel side trusses + top light-bar cap for large billboards
    if (!isGlassLike && w >= 4.2 && h >= 2.0) {
      const postW = THREE.MathUtils.clamp(w * 0.035, 0.14, 0.28);
      const postL = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_BACKING_MAT);
      postL.scale.set(postW, h + rim * 2.6, depth * 1.45);
      postL.position.set(-(w * 0.5 + rim), 0, -depth * 0.45);
      postL.userData.__upgradedTo3D = true;

      const postR = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_BACKING_MAT);
      postR.scale.set(postW, h + rim * 2.6, depth * 1.45);
      postR.position.set(w * 0.5 + rim, 0, -depth * 0.45);
      postR.userData.__upgradedTo3D = true;

      const lightBar = new THREE.Mesh(SHARED_UNIT_BOX, SHARED_SPOT_MAT);
      lightBar.scale.set(w * 0.86, 0.08, 0.14);
      lightBar.position.set(0, h * 0.5 + rim + 0.08, 0.26);
      lightBar.userData.__upgradedTo3D = true;

      mesh.add(postL, postR, lightBar);
    }

    mesh.userData.__upgradedTo3D = true;
    stats.upgradedCount++;
  }

  return stats;
}
