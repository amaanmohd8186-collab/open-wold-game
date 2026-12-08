import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface LoadedGlbCharacter {
  root: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  idleAction: THREE.AnimationAction | null;
  walkAction: THREE.AnimationAction | null;
  runAction: THREE.AnimationAction | null;
  activeClip: 'idle' | 'walk' | 'run';
  dispose: () => void;
}

const loader = new GLTFLoader();

function pickClip(
  clips: THREE.AnimationClip[],
  keywords: string[],
): THREE.AnimationClip | undefined {
  for (const kw of keywords) {
    const found = clips.find((c) => c.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return undefined;
}

export async function loadCustomGlbCharacter(file: File): Promise<LoadedGlbCharacter> {
  const buffer = await file.arrayBuffer();

  const gltf = await new Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }>(
    (resolve, reject) => {
      loader.parse(
        buffer,
        '',
        (res) => resolve({ scene: res.scene, animations: res.animations || [] }),
        (err) => reject(err),
      );
    },
  );

  const wrapper = new THREE.Group();
  const model = gltf.scene;

  model.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material && !Array.isArray(obj.material)) {
        obj.material.envMapIntensity = 0.85;
      }
    }
  });

  // Normalize height to ~1.78m and ground bottom-center at (0, 0, 0)
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const height = Math.max(0.01, size.y);
  const targetHeight = 1.78;
  const scale = targetHeight / height;
  model.scale.multiplyScalar(scale);

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y -= scaledBox.min.y;

  wrapper.add(model);

  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let walkAction: THREE.AnimationAction | null = null;
  let runAction: THREE.AnimationAction | null = null;

  if (gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(model);
    const idleClip =
      pickClip(gltf.animations, ['idle', 'stand', 'breath']) ?? gltf.animations[0];
    const walkClip =
      pickClip(gltf.animations, ['walk', 'jog', 'move']) ?? gltf.animations[0];
    const runClip =
      pickClip(gltf.animations, ['run', 'sprint']) ?? walkClip;

    idleAction = mixer.clipAction(idleClip);
    walkAction = mixer.clipAction(walkClip);
    runAction = mixer.clipAction(runClip);
    idleAction.play();
  }

  const dispose = () => {
    mixer?.stopAllAction();
    wrapper.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
  };

  return {
    root: wrapper,
    mixer,
    idleAction,
    walkAction,
    runAction,
    activeClip: 'idle',
    dispose,
  };
}
