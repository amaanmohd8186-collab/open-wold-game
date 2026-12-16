import * as THREE from 'three';
import { createHandItemMesh, createLootPickupMesh, createWeaponMesh } from './models';
import type { LootPickupKind, WeaponId } from './types';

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
  // Stylized stealth fedora / cap + aviator shades + mask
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

function disposeObjectTree(root: THREE.Object3D): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) geos.add(m.geometry);
    if (Array.isArray(m.material)) m.material.forEach((mat) => mats.add(mat));
    else if (m.material) mats.add(m.material);
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

/**
 * Renders crisp studio-lit 3D PNG thumbnails using the SINGLE existing WebGLRenderer
 * into a temporary 96x96 WebGLRenderTarget (zero extra WebGL contexts created!).
 * Safe on legacy GPUs & Android WebGL; returns `{}` gracefully if anything fails.
 */
export function renderUltra3dItemIcons(
  renderer: THREE.WebGLRenderer,
  environment: THREE.Texture | null,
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

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.45);
    const key = new THREE.DirectionalLight(0xfff7ed, 2.2);
    key.position.set(2.4, 3.2, 2.8);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rim.position.set(-2.6, 1.4, -2.0);
    const fill = new THREE.DirectionalLight(0xf43f5e, 0.65);
    fill.position.set(-1.5, -1.2, 2.0);
    miniScene.add(hemi, key, rim, fill);

    const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 30);
    cam.position.set(0, 0.35, 3.2);
    cam.lookAt(0, 0, 0);

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return out;
    const imgData = ctx.createImageData(size, size);
    const pixels = new Uint8Array(size * size * 4);
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    const dim = new THREE.Vector3();

    renderer.shadowMap.enabled = false;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 0);

    const renderEntry = (id: string, model: THREE.Group, yaw = 0.62, pitch = 0.24) => {
      model.visible = true;
      // Strip ground glow ring on loot pickups so icon frames the 3D object tightly
      const toRemove: THREE.Object3D[] = [];
      model.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && mesh.material instanceof THREE.MeshBasicMaterial) {
          const mat = mesh.material;
          if (mat.transparent && mesh.position.y < -0.28) toRemove.push(mesh);
        }
      });
      toRemove.forEach((r) => r.parent?.remove(r));

      const pivot = new THREE.Group();
      pivot.add(model);
      box.setFromObject(model);
      if (box.isEmpty()) {
        disposeObjectTree(model);
        return;
      }
      box.getCenter(center);
      box.getSize(dim);
      const maxDim = Math.max(dim.x, dim.y, dim.z, 0.001);
      const scale = 1.48 / maxDim;
      model.position.sub(center).multiplyScalar(scale);
      model.scale.multiplyScalar(scale);
      pivot.rotation.set(pitch, yaw, 0);

      miniScene.add(pivot);
      renderer.clear(true, true, false);
      renderer.render(miniScene, cam);
      renderer.readRenderTargetPixels(rt!, 0, 0, size, size, pixels);

      // Flip Y when copying from WebGL bottom-left origin to 2D canvas top-left origin
      for (let y = 0; y < size; y++) {
        const srcRow = (size - 1 - y) * size * 4;
        const dstRow = y * size * 4;
        imgData.data.set(pixels.subarray(srcRow, srcRow + size * 4), dstRow);
      }
      ctx.putImageData(imgData, 0, 0);
      out[id] = canvas.toDataURL('image/png');

      miniScene.remove(pivot);
      disposeObjectTree(model);
    };

    // 5 Core Inventory Items
    renderEntry('chai', createHandItemMesh('chai'), 0.55, 0.28);
    renderEntry('lassi', createLassiGlassModel(), 0.5, 0.26);
    renderEntry('disguise', createDisguiseKitModel(), 0.48, 0.22);

    // Core Loot / Gear Pickups
    const lootIds: LootPickupKind[] = ['medkit', 'vest', 'cash', 'ammo', 'repair_nitro'];
    for (const lid of lootIds) {
      renderEntry(lid, createLootPickupMesh(lid), lid === 'vest' ? 0.32 : 0.62, 0.22);
    }

    // Weapons (side-angled 3/4 hero pose)
    const weaponIds: WeaponId[] = [
      'pistol', 'katta', 'smg', 'shotgun', 'rifle', 'sniper',
      'katana', 'bat', 'rpg', 'minigun', 'flamethrower', 'chainsaw',
      'grenade', 'sticky_c4', 'molotov', 'taser',
    ];
    for (const wid of weaponIds) {
      try {
        const wm = createWeaponMesh(wid);
        renderEntry(wid, wm, Math.PI * 0.42, 0.22);
      } catch {
        // skip unsupported weapon id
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
