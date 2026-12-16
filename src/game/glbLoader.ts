import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { createWeaponMesh } from './models';
import { WeaponId } from './types';

export type CustomCharacterFormat = 'glb' | 'gltf' | 'fbx' | 'obj';
export type CharacterAnimationMode = 'embedded_clips' | 'rigged_bones' | 'procedural_script';

export interface CharacterPoseInput {
  moving: boolean;
  sprint: boolean;
  grounded: boolean;
  swimming: boolean;
  crouch: boolean;
  seated?: boolean;
  speedFactor: number;
  cycle: number;
  turnLean?: number;
  elapsed?: number;
  weaponId?: WeaponId;
  aiming?: boolean;
  attackAnim?: number;
  wetness?: number;
  steerAngle?: number;
  hitFlash?: number;
}

export interface LoadedGlbCharacter {
  root: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  idleAction: THREE.AnimationAction | null;
  walkAction: THREE.AnimationAction | null;
  runAction: THREE.AnimationAction | null;
  jumpAction: THREE.AnimationAction | null;
  activeClip: 'idle' | 'walk' | 'run' | 'jump';
  format: CustomCharacterFormat;
  animationMode: CharacterAnimationMode;
  updatePose: (dt: number, pose: CharacterPoseInput) => void;
  dispose: () => void;
}

const gltfLoader = new GLTFLoader();
const fbxLoader = new FBXLoader();
const objLoader = new OBJLoader();

interface BoneBind {
  node: THREE.Object3D;
  restX: number;
  restY: number;
  restZ: number;
}

interface DetectedRig {
  leftThigh: BoneBind | null;
  rightThigh: BoneBind | null;
  leftShin: BoneBind | null;
  rightShin: BoneBind | null;
  leftArm: BoneBind | null;
  rightArm: BoneBind | null;
  leftForearm: BoneBind | null;
  rightForearm: BoneBind | null;
  rightHand: BoneBind | null;
  spine: BoneBind | null;
  head: BoneBind | null;
}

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

function bindBone(node: THREE.Object3D): BoneBind {
  return {
    node,
    restX: node.rotation.x,
    restY: node.rotation.y,
    restZ: node.rotation.z,
  };
}

function detectHumanoidRig(root: THREE.Object3D): DetectedRig {
  const rig: DetectedRig = {
    leftThigh: null,
    rightThigh: null,
    leftShin: null,
    rightShin: null,
    leftArm: null,
    rightArm: null,
    leftForearm: null,
    rightForearm: null,
    rightHand: null,
    spine: null,
    head: null,
  };

  root.traverse((obj) => {
    const isBoneLike =
      obj instanceof THREE.Bone ||
      obj.type === 'Bone' ||
      /leg|thigh|shin|calf|arm|shoulder|forearm|hand|wrist|spine|torso|head|hips/i.test(obj.name);
    if (!isBoneLike || !obj.name) return;

    const n = obj.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const isLeft = n.includes('left') || n.endsWith('l') || n.includes('l_') || n.startsWith('l');
    const isRight = n.includes('right') || n.endsWith('r') || n.includes('r_') || n.startsWith('r');

    if (!rig.leftThigh && isLeft && (n.includes('upleg') || n.includes('thigh') || n.includes('upperleg'))) {
      rig.leftThigh = bindBone(obj);
    } else if (!rig.rightThigh && isRight && (n.includes('upleg') || n.includes('thigh') || n.includes('upperleg'))) {
      rig.rightThigh = bindBone(obj);
    } else if (!rig.leftShin && isLeft && (n.includes('shin') || n.includes('calf') || n.includes('lowerleg') || n === 'leftleg' || n === 'legl')) {
      rig.leftShin = bindBone(obj);
    } else if (!rig.rightShin && isRight && (n.includes('shin') || n.includes('calf') || n.includes('lowerleg') || n === 'rightleg' || n === 'legr')) {
      rig.rightShin = bindBone(obj);
    } else if (!rig.leftArm && isLeft && (n.includes('upperarm') || (n.includes('arm') && !n.includes('fore')) || n.includes('shoulder'))) {
      rig.leftArm = bindBone(obj);
    } else if (!rig.rightArm && isRight && (n.includes('upperarm') || (n.includes('arm') && !n.includes('fore')) || n.includes('shoulder'))) {
      rig.rightArm = bindBone(obj);
    } else if (!rig.leftForearm && isLeft && (n.includes('forearm') || n.includes('lowerarm'))) {
      rig.leftForearm = bindBone(obj);
    } else if (!rig.rightForearm && isRight && (n.includes('forearm') || n.includes('lowerarm'))) {
      rig.rightForearm = bindBone(obj);
    } else if (!rig.rightHand && isRight && (n.includes('hand') || n.includes('wrist'))) {
      rig.rightHand = bindBone(obj);
    } else if (!rig.spine && (n.includes('spine2') || n.includes('spine1') || n.includes('spine') || n.includes('chest') || n.includes('torso'))) {
      rig.spine = bindBone(obj);
    } else if (!rig.head && n === 'head') {
      rig.head = bindBone(obj);
    }
  });

  return rig;
}

function dampBoneX(bind: BoneBind | null, offsetX: number, lambda: number, dt: number): void {
  if (!bind) return;
  bind.node.rotation.x = THREE.MathUtils.damp(bind.node.rotation.x, bind.restX + offsetX, lambda, dt);
}

function dampBoneZ(bind: BoneBind | null, offsetZ: number, lambda: number, dt: number): void {
  if (!bind) return;
  bind.node.rotation.z = THREE.MathUtils.damp(bind.node.rotation.z, bind.restZ + offsetZ, lambda, dt);
}

export async function loadCustomGlbCharacter(file: File): Promise<LoadedGlbCharacter> {
  const lower = file.name.toLowerCase();
  const format: CustomCharacterFormat = lower.endsWith('.fbx')
    ? 'fbx'
    : lower.endsWith('.obj')
      ? 'obj'
      : lower.endsWith('.gltf')
        ? 'gltf'
        : 'glb';

  const buffer = await file.arrayBuffer();

  let model: THREE.Group;
  let animations: THREE.AnimationClip[] = [];

  if (format === 'fbx') {
    const fbxGroup = fbxLoader.parse(buffer, '');
    model = fbxGroup;
    animations = fbxGroup.animations || [];
  } else if (format === 'obj') {
    const text = new TextDecoder().decode(buffer);
    model = objLoader.parse(text);
    const defaultMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.58,
      metalness: 0.14,
    });
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (!obj.material) {
          obj.material = defaultMat;
        }
      }
    });
  } else {
    const gltf = await new Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }>(
      (resolve, reject) => {
        gltfLoader.parse(
          buffer,
          '',
          (res) => resolve({ scene: res.scene, animations: res.animations || [] }),
          (err) => reject(err),
        );
      },
    );
    model = gltf.scene;
    animations = gltf.animations;
  }

  const wrapper = new THREE.Group();
  const motionPivot = new THREE.Group();
  const trackedMats: Array<{ mat: THREE.MeshStandardMaterial; baseRoughness: number }> = [];

  model.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if ('envMapIntensity' in m) {
            const stdMat = m as THREE.MeshStandardMaterial;
            stdMat.envMapIntensity = 0.85;
            trackedMats.push({
              mat: stdMat,
              baseRoughness: typeof stdMat.roughness === 'number' ? stdMat.roughness : 0.65,
            });
          }
        }
      }
    }
  });

  // Normalize height to ~1.78m and ground bottom-center at (0, 0, 0)
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);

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

  motionPivot.add(model);
  wrapper.add(motionPivot);

  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let walkAction: THREE.AnimationAction | null = null;
  let runAction: THREE.AnimationAction | null = null;
  let jumpAction: THREE.AnimationAction | null = null;

  if (animations.length > 0) {
    mixer = new THREE.AnimationMixer(model);
    const idleClip =
      pickClip(animations, ['idle', 'stand', 'breath']) ?? animations[0];
    const walkClip =
      pickClip(animations, ['walk', 'jog', 'move']) ?? animations[0];
    const runClip =
      pickClip(animations, ['run', 'sprint']) ?? walkClip;
    const jumpClip =
      pickClip(animations, ['jump', 'leap', 'air']) ?? null;

    idleAction = mixer.clipAction(idleClip);
    walkAction = mixer.clipAction(walkClip);
    runAction = mixer.clipAction(runClip);
    jumpAction = jumpClip ? mixer.clipAction(jumpClip) : null;
    idleAction.play();
  }

  const detectedRig = detectHumanoidRig(model);
  const hasRiggedBones = Boolean(
    !mixer &&
      (detectedRig.leftThigh || detectedRig.rightThigh || detectedRig.leftArm || detectedRig.rightArm),
  );
  const animationMode: CharacterAnimationMode = mixer
    ? 'embedded_clips'
    : hasRiggedBones
      ? 'rigged_bones'
      : 'procedural_script';

  // Dedicated 3D Weapon Socket synchronized to rightHand bone (or procedural right-hand position)
  const weaponSocket = new THREE.Group();
  motionPivot.add(weaponSocket);
  const weaponCache: Partial<Record<WeaponId, THREE.Group>> = {};
  const handWorldPos = new THREE.Vector3();
  let activeWeaponId: WeaponId = 'fists';

  const syncCustomWeapon = (pose: CharacterPoseInput, dt: number) => {
    const wid = pose.weaponId ?? 'fists';
    if (wid !== activeWeaponId) {
      activeWeaponId = wid;
      for (const [k, m] of Object.entries(weaponCache)) {
        if (m) m.visible = k === wid && wid !== 'fists' && !pose.seated && !pose.swimming;
      }
      if (wid !== 'fists' && !weaponCache[wid]) {
        const mesh = createWeaponMesh(wid);
        weaponCache[wid] = mesh;
        weaponSocket.add(mesh);
      }
    }

    const activeMesh = weaponCache[wid];
    if (activeMesh) {
      activeMesh.visible = wid !== 'fists' && !pose.seated && !pose.swimming;
    }
    if (!activeMesh || !activeMesh.visible) return;

    const swing = pose.attackAnim ?? 0;
    const aiming = Boolean(pose.aiming);
    const trackNode = detectedRig.rightHand?.node ?? detectedRig.rightForearm?.node;
    if (trackNode) {
      motionPivot.updateMatrixWorld(true);
      trackNode.getWorldPosition(handWorldPos);
      motionPivot.worldToLocal(handWorldPos);
      weaponSocket.position.copy(handWorldPos);
    } else {
      const hipY = pose.crouch ? 0.8 : 1.04;
      const targetX = aiming ? 0.24 : 0.34;
      const targetY = aiming ? hipY + 0.16 : hipY + (pose.moving ? Math.sin(pose.cycle) * 0.04 : 0);
      const targetZ = aiming ? 0.42 : 0.22;
      weaponSocket.position.x = THREE.MathUtils.damp(weaponSocket.position.x, targetX, 16, dt);
      weaponSocket.position.y = THREE.MathUtils.damp(weaponSocket.position.y, targetY, 16, dt);
      weaponSocket.position.z = THREE.MathUtils.damp(weaponSocket.position.z, targetZ, 16, dt);
    }

    const swingPitch = swing > 0 ? Math.sin((1 - swing / 0.3) * Math.PI) * 0.95 : 0;
    const aimPitch = aiming ? -0.05 : 0.12;
    weaponSocket.rotation.x = THREE.MathUtils.damp(weaponSocket.rotation.x, aimPitch - swingPitch, 18, dt);
    weaponSocket.rotation.y = THREE.MathUtils.damp(weaponSocket.rotation.y, aiming ? 0 : 0.08, 16, dt);
  };

  const result: LoadedGlbCharacter = {
    root: wrapper,
    mixer,
    idleAction,
    walkAction,
    runAction,
    jumpAction,
    activeClip: 'idle',
    format,
    animationMode,
    updatePose: (dt: number, pose: CharacterPoseInput) => {
      const time = pose.elapsed ?? 0;
      const turnLean = pose.turnLean ?? 0;
      const speedNorm = THREE.MathUtils.clamp(pose.speedFactor, 0, 1.35);
      const wet = THREE.MathUtils.clamp(pose.wetness ?? 0, 0, 1);
      if (trackedMats.length > 0) {
        const targetEnv = 0.85 + wet * 0.75;
        for (let i = 0; i < trackedMats.length; i++) {
          const entry = trackedMats[i];
          entry.mat.roughness = THREE.MathUtils.lerp(entry.baseRoughness, 0.16, wet);
          entry.mat.envMapIntensity = targetEnv;
        }
      }
      syncCustomWeapon(pose, dt);

      if (mixer) {
        const nextClip: 'idle' | 'walk' | 'run' | 'jump' =
          !pose.grounded && jumpAction
            ? 'jump'
            : pose.moving
              ? pose.sprint
                ? 'run'
                : 'walk'
              : 'idle';

        if (result.activeClip !== nextClip) {
          const prevAct =
            result.activeClip === 'jump'
              ? jumpAction
              : result.activeClip === 'run'
                ? runAction
                : result.activeClip === 'walk'
                  ? walkAction
                  : idleAction;
          const nextAct =
            nextClip === 'jump'
              ? jumpAction
              : nextClip === 'run'
                ? runAction
                : nextClip === 'walk'
                  ? walkAction
                  : idleAction;
          if (nextAct && prevAct && nextAct !== prevAct) {
            nextAct.reset().fadeIn(0.16).play();
            prevAct.fadeOut(0.16);
          } else if (nextAct && !prevAct) {
            nextAct.reset().fadeIn(0.16).play();
          }
          result.activeClip = nextClip;
        }
        if (nextClip === 'walk' || nextClip === 'run') {
          const activeAct = nextClip === 'run' ? runAction : walkAction;
          if (activeAct) {
            activeAct.timeScale = THREE.MathUtils.clamp(0.7 + speedNorm * 0.55, 0.7, 1.45);
          }
        }
        mixer.update(dt);

        // Upper-body additive combat / aiming / seated steering blend over embedded clips
        const wid = pose.weaponId ?? 'fists';
        const swing = pose.attackAnim ?? 0;
        const steer = pose.steerAngle ?? 0;
        if (pose.seated) {
          if (detectedRig.leftArm) detectedRig.leftArm.node.rotation.x -= 0.78 - steer * 0.25;
          if (detectedRig.rightArm) detectedRig.rightArm.node.rotation.x -= 0.78 + steer * 0.25;
          if (detectedRig.head) detectedRig.head.node.rotation.y += steer * 0.35;
        } else if (pose.aiming || swing > 0 || (wid !== 'fists' && !pose.swimming)) {
          const aimPitch = pose.aiming ? 0.92 : 0.42;
          const swingArc = swing > 0 ? Math.sin((1 - swing / 0.3) * Math.PI) * 1.15 : 0;
          if (detectedRig.rightArm) {
            detectedRig.rightArm.node.rotation.x -= aimPitch + swingArc;
          }
          if (detectedRig.rightForearm) {
            detectedRig.rightForearm.node.rotation.x -= pose.aiming ? 0.28 : 0.55;
          }
          const isTwoHand =
            wid === 'rifle' || wid === 'shotgun' || wid === 'sniper' || wid === 'rpg' || wid === 'minigun';
          if ((isTwoHand || pose.aiming) && detectedRig.leftArm) {
            detectedRig.leftArm.node.rotation.x -= aimPitch * 0.85;
            detectedRig.leftArm.node.rotation.y += 0.32;
          }
          if (detectedRig.spine && swingArc > 0) {
            detectedRig.spine.node.rotation.y += swingArc * 0.32;
          }
        }

        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, turnLean * 0.6, 10, dt);
        motionPivot.rotation.x = THREE.MathUtils.damp(
          motionPivot.rotation.x,
          pose.swimming && pose.moving ? 0.85 : pose.crouch ? 0.16 : 0,
          10,
          dt,
        );
        return;
      }

      // Tier 2: Script-driven skeletal bone locomotion (FBX/GLB without embedded clips)
      if (hasRiggedBones && detectedRig) {
        if (pose.seated) {
          dampBoneX(detectedRig.leftThigh, -1.05, 12, dt);
          dampBoneX(detectedRig.rightThigh, -1.05, 12, dt);
          dampBoneX(detectedRig.leftShin, 1.05, 12, dt);
          dampBoneX(detectedRig.rightShin, 1.05, 12, dt);
          dampBoneX(detectedRig.leftArm, -0.75, 12, dt);
          dampBoneX(detectedRig.rightArm, -0.75, 12, dt);
          dampBoneX(detectedRig.leftForearm, -0.45, 12, dt);
          dampBoneX(detectedRig.rightForearm, -0.45, 12, dt);
          dampBoneX(detectedRig.spine, 0.08, 12, dt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, 0, 12, dt);
          motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, 0, 12, dt);
          motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, 0, 12, dt);
          return;
        }

        if (pose.swimming) {
          const stroke = pose.moving ? pose.cycle * 1.15 : time * 3.1;
          const amp = pose.moving ? 0.85 : 0.25;
          dampBoneX(detectedRig.leftArm, -1.1 + Math.sin(stroke) * amp, 12, dt);
          dampBoneX(detectedRig.rightArm, -1.1 - Math.sin(stroke) * amp, 12, dt);
          dampBoneX(detectedRig.leftThigh, Math.sin(stroke * 1.6) * 0.35, 12, dt);
          dampBoneX(detectedRig.rightThigh, -Math.sin(stroke * 1.6) * 0.35, 12, dt);
          motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, pose.moving ? 0.95 : 0.12, 10, dt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, Math.sin(time * 3.2) * 0.04, 10, dt);
          return;
        }

        if (!pose.grounded) {
          dampBoneX(detectedRig.leftThigh, -0.45, 12, dt);
          dampBoneX(detectedRig.rightThigh, 0.22, 12, dt);
          dampBoneX(detectedRig.leftShin, 0.65, 12, dt);
          dampBoneX(detectedRig.rightShin, 0.35, 12, dt);
          dampBoneX(detectedRig.leftArm, -0.58, 12, dt);
          dampBoneX(detectedRig.rightArm, -0.42, 12, dt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, 0.04, 10, dt);
          return;
        }

        if (pose.moving) {
          const stride = (pose.crouch ? 0.32 : 0.42) + (pose.sprint ? 0.34 : 0) * Math.min(1, speedNorm);
          const s = Math.sin(pose.cycle);
          const c = Math.cos(pose.cycle);
          dampBoneX(detectedRig.leftThigh, (pose.crouch ? -0.38 : 0) + s * stride, 16, dt);
          dampBoneX(detectedRig.rightThigh, (pose.crouch ? -0.38 : 0) - s * stride, 16, dt);
          dampBoneX(detectedRig.leftShin, Math.max(0.05, -s * 0.55 + 0.28), 16, dt);
          dampBoneX(detectedRig.rightShin, Math.max(0.05, s * 0.55 + 0.28), 16, dt);
          dampBoneX(detectedRig.leftArm, -s * (stride * 0.85), 16, dt);
          dampBoneX(detectedRig.rightArm, s * (stride * 0.85), 16, dt);
          dampBoneX(detectedRig.leftForearm, -0.35 - Math.abs(c) * 0.28, 14, dt);
          dampBoneX(detectedRig.rightForearm, -0.35 - Math.abs(c) * 0.28, 14, dt);
          dampBoneX(detectedRig.spine, pose.sprint ? 0.14 : 0.05, 10, dt);
          dampBoneZ(detectedRig.spine, turnLean * 0.45, 10, dt);
          motionPivot.position.y = THREE.MathUtils.damp(
            motionPivot.position.y,
            Math.abs(s) * (pose.sprint ? 0.07 : 0.035),
            16,
            dt,
          );
          motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, turnLean * 0.5, 10, dt);
          motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, pose.crouch ? 0.18 : 0, 10, dt);
        } else {
          const breath = Math.sin(time * 2.1);
          dampBoneX(detectedRig.leftThigh, pose.crouch ? -0.42 : 0, 10, dt);
          dampBoneX(detectedRig.rightThigh, pose.crouch ? -0.42 : 0, 10, dt);
          dampBoneX(detectedRig.leftShin, pose.crouch ? 0.72 : 0, 10, dt);
          dampBoneX(detectedRig.rightShin, pose.crouch ? 0.72 : 0, 10, dt);
          dampBoneX(detectedRig.leftArm, breath * 0.03, 10, dt);
          dampBoneX(detectedRig.rightArm, -breath * 0.03, 10, dt);
          dampBoneX(detectedRig.leftForearm, -0.08, 10, dt);
          dampBoneX(detectedRig.rightForearm, -0.08, 10, dt);
          dampBoneX(detectedRig.spine, breath * 0.025, 10, dt);
          dampBoneX(detectedRig.head, Math.sin(time * 0.85) * 0.04, 8, dt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, pose.crouch ? -0.26 : 0, 10, dt);
          motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, 0, 10, dt);
          motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, pose.crouch ? 0.15 : 0, 10, dt);
        }
        return;
      }

      // Tier 3: Procedural script-driven locomotion for static meshes (.obj / unrigged .glb/.fbx)
      if (pose.seated) {
        motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, -0.18, 12, dt);
        motionPivot.position.x = THREE.MathUtils.damp(motionPivot.position.x, 0, 12, dt);
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, -0.08, 12, dt);
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, 0, 12, dt);
        motionPivot.scale.y = THREE.MathUtils.damp(motionPivot.scale.y, 0.92, 12, dt);
        return;
      }

      if (pose.swimming) {
        const swimBob = Math.sin(time * (pose.moving ? 6.4 : 3.0)) * 0.06;
        const swimRoll = pose.moving ? Math.sin(pose.cycle) * 0.14 : Math.sin(time * 2.2) * 0.05;
        motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, swimBob, 12, dt);
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, pose.moving ? 0.92 : 0.12, 10, dt);
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, swimRoll, 12, dt);
        motionPivot.scale.y = THREE.MathUtils.damp(motionPivot.scale.y, 1, 10, dt);
        return;
      }

      if (!pose.grounded) {
        motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, 0.05, 12, dt);
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, -0.12, 10, dt);
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, turnLean * 0.65, 10, dt);
        motionPivot.scale.y = THREE.MathUtils.damp(motionPivot.scale.y, 1.04, 12, dt);
        return;
      }

      if (pose.moving) {
        const stepBounce = Math.abs(Math.sin(pose.cycle)) * (pose.sprint ? 0.11 : 0.06);
        const waddleRoll = Math.sin(pose.cycle) * (pose.sprint ? 0.075 : 0.048);
        const yawTwist = Math.cos(pose.cycle) * (pose.sprint ? 0.07 : 0.04);
        const fwdLean = pose.crouch ? 0.24 : pose.sprint ? 0.18 : 0.07;
        motionPivot.position.y = THREE.MathUtils.damp(
          motionPivot.position.y,
          (pose.crouch ? -0.22 : 0) + stepBounce,
          18,
          dt,
        );
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, fwdLean, 12, dt);
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, waddleRoll + turnLean * 0.7, 14, dt);
        motionPivot.rotation.y = THREE.MathUtils.damp(motionPivot.rotation.y, yawTwist, 14, dt);
        motionPivot.scale.y = THREE.MathUtils.damp(motionPivot.scale.y, pose.crouch ? 0.84 : 1, 12, dt);
      } else {
        const breath = Math.sin(time * 2.2);
        motionPivot.position.y = THREE.MathUtils.damp(
          motionPivot.position.y,
          (pose.crouch ? -0.26 : 0) + breath * 0.015,
          10,
          dt,
        );
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, pose.crouch ? 0.18 : 0, 10, dt);
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, 0, 10, dt);
        motionPivot.rotation.y = THREE.MathUtils.damp(motionPivot.rotation.y, breath * 0.03, 8, dt);
        motionPivot.scale.y = THREE.MathUtils.damp(
          motionPivot.scale.y,
          pose.crouch ? 0.82 : 1 + breath * 0.012,
          10,
          dt,
        );
      }
    },
    dispose: () => {
      mixer?.stopAllAction();
      wrapper.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
    },
  };

  return result;
}
