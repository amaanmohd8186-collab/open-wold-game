import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { createWeaponMesh } from './models';
import { EmoteId, WeaponId } from './types';

export type CustomCharacterFormat = 'glb' | 'gltf' | 'fbx' | 'obj';
export type CharacterAnimationMode =
  | 'embedded_clips'
  | 'rigged_bones'
  | 'auto_rigged'
  | 'procedural_script';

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
  dodgeProgress?: number;
  landSquat?: number;
  emote?: EmoteId | null;
  emoteTime?: number;
  standingBoard?: boolean;
  wingsuit?: boolean;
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
  hasTexture: boolean;
  fileName: string;
  flipFacing: () => boolean;
  setScale: (scale: number) => void;
  setArmRelaxOffset: (offset: number) => void;
  getSettings: () => { scale: number; armRelax: number; flipped: boolean };
  applyTextureFiles: (files: File[]) => Promise<boolean>;
  updatePose: (dt: number, pose: CharacterPoseInput) => void;
  dispose: () => void;
}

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

const BONE_HIPS = 0;
const BONE_SPINE = 1;
const BONE_CHEST = 2;
const BONE_NECK = 3;
const BONE_HEAD = 4;
const BONE_L_UPPER_ARM = 5;
const BONE_L_FOREARM = 6;
const BONE_L_HAND = 7;
const BONE_R_UPPER_ARM = 8;
const BONE_R_FOREARM = 9;
const BONE_R_HAND = 10;
const BONE_L_THIGH = 11;
const BONE_L_SHIN = 12;
const BONE_R_THIGH = 13;
const BONE_R_SHIN = 14;
const BONE_COUNT = 15;

interface AutoHumanoidRig {
  rigRoot: THREE.Group;
  skeleton: THREE.Skeleton;
  bones: THREE.Bone[];
  height: number;
  restHipsY: number;
  armRelaxDrop: number;
  hasSkirt: boolean;
  leftElbowAxis: THREE.Vector3;
  rightElbowAxis: THREE.Vector3;
}

interface BakedMeshEntry {
  name: string;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
}

const _tmpV = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _identityMat4 = new THREE.Matrix4();
const _weightScratch = new Float32Array(BONE_COUNT);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = edge1 - edge0;
  if (Math.abs(denom) < 1e-6) return x < edge0 ? 0 : 1;
  const t = THREE.MathUtils.clamp((x - edge0) / denom, 0, 1);
  return t * t * (3 - 2 * t);
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) * 0.5;
}

export function baseNameLower(path: string): string {
  const parts = path.replace(/\\/g, '/').split('/');
  const last = (parts[parts.length - 1] || '').split('?')[0];
  try {
    return decodeURIComponent(last).toLowerCase();
  } catch {
    return last.toLowerCase();
  }
}

export function isImageFile(name: string): boolean {
  return /\.(png|jpe?g|webp|bmp|gif)$/i.test(name);
}

export function pickPrimaryColorImage(files: File[]): File | null {
  if (files.length === 0) return null;
  const preferred = files.find((f) =>
    /(albedo|diffuse|basecolor|base_color|color|col|skin|tex)/i.test(f.name) &&
    !/(normal|nrm|bump|rough|metal|ao|occ|spec|height|emiss)/i.test(f.name),
  );
  if (preferred) return preferred;
  const nonData = files.find(
    (f) => !/(normal|nrm|bump|rough|metal|ao|occ|spec|height|disp)/i.test(f.name),
  );
  return nonData ?? files[0];
}

export function pickNormalImage(files: File[]): File | null {
  return files.find((f) => /(normal|nrm|bump)/i.test(f.name)) ?? null;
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

function isSideLeft(rawLower: string): boolean {
  return /(?:^|[\s_.:-])(?:l|left)(?:$|[\s_.:-])|left/i.test(rawLower);
}

function isSideRight(rawLower: string): boolean {
  return /(?:^|[\s_.:-])(?:r|right)(?:$|[\s_.:-])|right/i.test(rawLower);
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

  // Only inspect genuine skeleton bones so static .obj child meshes (pivoted at origin)
  // never falsely get rotated as limbs.
  root.traverse((obj) => {
    const isBone = obj instanceof THREE.Bone || obj.type === 'Bone';
    if (!isBone || !obj.name) return;

    const raw = obj.name.toLowerCase();
    const n = raw.replace(/[^a-z0-9]/g, '');
    const isLeft = isSideLeft(raw) && !isSideRight(raw);
    const isRight = isSideRight(raw) && !isSideLeft(raw);

    if (!rig.leftThigh && isLeft && (n.includes('upleg') || n.includes('thigh') || n.includes('upperleg'))) {
      rig.leftThigh = bindBone(obj);
    } else if (!rig.rightThigh && isRight && (n.includes('upleg') || n.includes('thigh') || n.includes('upperleg'))) {
      rig.rightThigh = bindBone(obj);
    } else if (!rig.leftShin && isLeft && (n.includes('shin') || n.includes('calf') || n.includes('lowerleg') || n.includes('leftleg') || n.endsWith('legl'))) {
      rig.leftShin = bindBone(obj);
    } else if (!rig.rightShin && isRight && (n.includes('shin') || n.includes('calf') || n.includes('lowerleg') || n.includes('rightleg') || n.endsWith('legr'))) {
      rig.rightShin = bindBone(obj);
    } else if (!rig.leftArm && isLeft && (n.includes('upperarm') || (n.includes('arm') && !n.includes('fore') && !n.includes('lower')))) {
      rig.leftArm = bindBone(obj);
    } else if (!rig.rightArm && isRight && (n.includes('upperarm') || (n.includes('arm') && !n.includes('fore') && !n.includes('lower')))) {
      rig.rightArm = bindBone(obj);
    } else if (!rig.leftForearm && isLeft && (n.includes('forearm') || n.includes('lowerarm'))) {
      rig.leftForearm = bindBone(obj);
    } else if (!rig.rightForearm && isRight && (n.includes('forearm') || n.includes('lowerarm'))) {
      rig.rightForearm = bindBone(obj);
    } else if (!rig.rightHand && isRight && (n.includes('hand') || n.includes('wrist'))) {
      rig.rightHand = bindBone(obj);
    } else if (!rig.spine && (n.includes('spine2') || n.includes('spine1') || n.includes('spine') || n.includes('chest') || n.includes('torso'))) {
      rig.spine = bindBone(obj);
    } else if (!rig.head && (n === 'head' || n.endsWith('head')) && !n.includes('top') && !n.includes('end')) {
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

export function convertObjMaterialToPbr(
  mat: THREE.Material,
  hasVertexColors: boolean,
  hasMtl: boolean,
  fallbackColorMap: THREE.Texture | null,
  fallbackNormalMap: THREE.Texture | null,
): { material: THREE.MeshStandardMaterial; textured: boolean } {
  const anyMat = mat as THREE.MeshPhongMaterial & THREE.MeshStandardMaterial;
  const existingMap = anyMat.map ?? null;
  if (existingMap) existingMap.colorSpace = THREE.SRGBColorSpace;
  const existingNormal = anyMat.normalMap ?? null;
  const existingBump = anyMat.bumpMap ?? null;
  const existingAlpha = anyMat.alphaMap ?? null;

  const isDefaultBareWhite =
    !hasMtl &&
    !existingMap &&
    (!anyMat.color || (anyMat.color.r > 0.94 && anyMat.color.g > 0.94 && anyMat.color.b > 0.94));

  const mapToUse = existingMap ?? fallbackColorMap;
  const normalToUse = existingNormal ?? fallbackNormalMap;
  const useVtxColor = !mapToUse && hasVertexColors;
  const textured = Boolean(mapToUse || useVtxColor);

  const color = new THREE.Color();
  if (mapToUse || useVtxColor) {
    if (isDefaultBareWhite || !anyMat.color) {
      color.setHex(0xffffff);
    } else {
      color.copy(anyMat.color);
    }
  } else if (isDefaultBareWhite) {
    // Matte neutral clay-slate tone so untextured .obj contours read crisply
    // instead of blowing out as flat glowing white under ACESFilmic + RoomEnvironment.
    color.setHex(0xd6dce4);
  } else if (anyMat.color) {
    color.copy(anyMat.color);
  } else {
    color.setHex(0xd6dce4);
  }

  let roughness = typeof anyMat.roughness === 'number' ? anyMat.roughness : 0.68;
  if (typeof anyMat.shininess === 'number' && typeof anyMat.roughness !== 'number') {
    roughness = THREE.MathUtils.clamp(1 - Math.sqrt(Math.max(0, anyMat.shininess) / 160), 0.35, 0.88);
  }
  const metalness = typeof anyMat.metalness === 'number' ? anyMat.metalness : 0.04;
  const isTransparent = Boolean(anyMat.transparent || (typeof anyMat.opacity === 'number' && anyMat.opacity < 0.99));

  const std = new THREE.MeshStandardMaterial({
    name: mat.name,
    color,
    map: mapToUse,
    normalMap: normalToUse,
    bumpMap: existingBump,
    bumpScale: typeof anyMat.bumpScale === 'number' ? anyMat.bumpScale : 0.015,
    alphaMap: existingAlpha,
    vertexColors: useVtxColor,
    roughness: isDefaultBareWhite && !mapToUse ? 0.72 : roughness,
    metalness: isDefaultBareWhite && !mapToUse ? 0.04 : metalness,
    transparent: isTransparent,
    opacity: typeof anyMat.opacity === 'number' ? anyMat.opacity : 1,
    alphaTest: existingAlpha ? 0.35 : 0,
    side: isTransparent ? THREE.DoubleSide : anyMat.side ?? THREE.FrontSide,
    envMapIntensity: textured ? 0.72 : 0.48,
  });

  if (std !== (mat as unknown as THREE.MeshStandardMaterial)) {
    mat.dispose();
  }
  return { material: std, textured };
}

function autoOrientAndNormalizeModel(model: THREE.Group, targetHeight = 1.78): number {
  model.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(model);
  if (rawBox.isEmpty()) return 0;

  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);

  // Many Blender/3dsMax/CAD .obj exports are Z-up instead of Y-up.
  if (rawSize.z > rawSize.y * 1.45 && rawSize.z > rawSize.x * 1.15) {
    model.rotation.x -= Math.PI / 2;
    model.updateMatrixWorld(true);
  }

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);
  const height = Math.max(0.001, size.y);
  const scale = targetHeight / height;
  model.scale.multiplyScalar(scale);

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y -= scaledBox.min.y;
  model.updateMatrixWorld(true);

  // Detect front-facing direction via toe extension vs ankle (toes point forward).
  let footZSum = 0;
  let footCount = 0;
  let ankleZSum = 0;
  let ankleCount = 0;
  let totalVerts = 0;

  model.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry?.attributes?.position) {
      totalVerts += obj.geometry.attributes.position.count;
    }
  });
  const step = Math.max(1, Math.floor(totalVerts / 40000));

  model.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const pos = obj.geometry?.attributes?.position as THREE.BufferAttribute | undefined;
    if (!pos) return;
    const mw = obj.matrixWorld;
    for (let i = 0; i < pos.count; i += step) {
      _tmpV.fromBufferAttribute(pos, i).applyMatrix4(mw);
      const ny = _tmpV.y / targetHeight;
      if (ny >= 0 && ny <= 0.055) {
        footZSum += _tmpV.z;
        footCount++;
      } else if (ny >= 0.095 && ny <= 0.165) {
        ankleZSum += _tmpV.z;
        ankleCount++;
      }
    }
  });

  if (footCount >= 12 && ankleCount >= 12) {
    const toeDeltaZ = footZSum / footCount - ankleZSum / ankleCount;
    if (toeDeltaZ < -0.015 * targetHeight) {
      // Model toes point toward -Z; rotate 180 deg around world Y (safe even after Z-up X rotation).
      model.rotateOnWorldAxis(_upAxis, Math.PI);
      model.updateMatrixWorld(true);
      const flippedBox = new THREE.Box3().setFromObject(model);
      const fc = new THREE.Vector3();
      flippedBox.getCenter(fc);
      model.position.x -= fc.x;
      model.position.z -= fc.z;
      model.position.y -= flippedBox.min.y;
      model.updateMatrixWorld(true);
    }
  }

  return totalVerts;
}

/**
 * Automatically converts a static humanoid mesh hierarchy (.obj or unrigged .glb/.fbx)
 * into a 15-bone GPU-skinned THREE.SkinnedMesh skeleton using horizontal silhouette
 * air-gap slicing so legs, knees, arms, elbows, hips, spine, and head animate cleanly
 * with zero hip-to-hand tearing (supports both A-pose and T-pose meshes).
 */
function buildAutoHumanoidRig(model: THREE.Group): AutoHumanoidRig | null {
  model.updateMatrixWorld(true);

  const sourceMeshes: THREE.Mesh[] = [];
  let totalVerts = 0;
  model.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh &&
      !(obj instanceof THREE.SkinnedMesh) &&
      !(obj instanceof THREE.InstancedMesh) &&
      obj.geometry?.attributes?.position
    ) {
      sourceMeshes.push(obj);
      totalVerts += obj.geometry.attributes.position.count;
    }
  });

  if (sourceMeshes.length === 0 || totalVerts < 60) return null;

  const baked: BakedMeshEntry[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let m = 0; m < sourceMeshes.length; m++) {
    const mesh = sourceMeshes[m];
    const geo = mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrixWorld);
    if (!geo.getAttribute('normal')) {
      geo.computeVertexNormals();
    }
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    baked.push({ name: mesh.name, geometry: geo, material: mesh.material });
  }

  const H = maxY - minY;
  const widthX = maxX - minX;
  const depthZ = maxZ - minZ;

  // Reject clearly non-humanoid props (flat planes, cars, wide walls).
  if (H < 0.05 || widthX < H * 0.14 || widthX > H * 1.65 || depthZ > H * 0.98) {
    for (const b of baked) b.geometry.dispose();
    return null;
  }

  // Exact bottom-center alignment in normalized rigRoot space.
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  if (Math.abs(cx) > 1e-4 || Math.abs(minY) > 1e-4 || Math.abs(cz) > 1e-4) {
    for (const b of baked) {
      b.geometry.translate(-cx, -minY, -cz);
    }
    minX -= cx;
    maxX -= cx;
    minZ -= cz;
    maxZ -= cz;
    minY = 0;
    maxY = H;
  }

  const invH = 1 / H;
  const SLICES = 48;
  const BINS = 128;
  const halfSpan = Math.max(Math.abs(minX), Math.abs(maxX), 0.36 * H) + 0.01;
  const binWidth = (halfSpan * 2) / BINS;
  const occ = new Uint8Array(SLICES * BINS);

  const markSpan = (xMin: number, xMax: number, y: number) => {
    const s = THREE.MathUtils.clamp(Math.floor(y * invH * SLICES), 0, SLICES - 1);
    const b0 = THREE.MathUtils.clamp(Math.floor((xMin + halfSpan) / binWidth), 0, BINS - 1);
    const b1 = THREE.MathUtils.clamp(Math.floor((xMax + halfSpan) / binWidth), 0, BINS - 1);
    const row = s * BINS;
    for (let bi = b0; bi <= b1; bi++) occ[row + bi] = 1;
  };

  let totalTris = 0;
  for (const b of baked) {
    const idx = b.geometry.getIndex();
    const pos = b.geometry.getAttribute('position') as THREE.BufferAttribute;
    totalTris += idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  }
  const triStep = Math.max(1, Math.floor(totalTris / 45000));

  for (const b of baked) {
    const pos = b.geometry.getAttribute('position') as THREE.BufferAttribute;
    const idx = b.geometry.getIndex();
    const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
    // Rasterize each triangle's X-span across every slice it touches so solid torsos/pelvises
    // never show false internal gaps between sparse vertices, while air gaps stay sharp.
    for (let t = 0; t < triCount; t += triStep) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      const x0 = pos.getX(i0), y0 = pos.getY(i0);
      const x1 = pos.getX(i1), y1 = pos.getY(i1);
      const x2 = pos.getX(i2), y2 = pos.getY(i2);
      const yMin = Math.min(y0, y1, y2);
      const yMax = Math.max(y0, y1, y2);
      const s0 = THREE.MathUtils.clamp(Math.floor(yMin * invH * SLICES), 0, SLICES - 1);
      const s1 = THREE.MathUtils.clamp(Math.floor(yMax * invH * SLICES), 0, SLICES - 1);
      if (s0 === s1) {
        markSpan(Math.min(x0, x1, x2), Math.max(x0, x1, x2), yMin);
      } else {
        for (let s = s0; s <= s1; s++) {
          const sy = ((s + 0.5) / SLICES) * H;
          const yc = THREE.MathUtils.clamp(sy, yMin, yMax);
          let sxMin = Infinity;
          let sxMax = -Infinity;
          const checkEdge = (ax: number, ay: number, bx: number, by: number) => {
            if ((ay <= yc && by >= yc) || (by <= yc && ay >= yc)) {
              const dy = by - ay;
              const ix = Math.abs(dy) < 1e-6 ? ax : ax + ((yc - ay) / dy) * (bx - ax);
              if (ix < sxMin) sxMin = ix;
              if (ix > sxMax) sxMax = ix;
            }
          };
          checkEdge(x0, y0, x1, y1);
          checkEdge(x1, y1, x2, y2);
          checkEdge(x2, y2, x0, y0);
          if (sxMin <= sxMax) {
            markSpan(sxMin, sxMax, yc);
          }
        }
      }
    }
  }

  interface Run {
    x0: number;
    x1: number;
    mid: number;
  }
  const sliceRuns: Run[][] = new Array(SLICES);
  const sliceHalfW = new Float32Array(SLICES);

  for (let s = 0; s < SLICES; s++) {
    const runs: Run[] = [];
    const base = s * BINS;
    let inRun = false;
    let start = 0;
    for (let bi = 0; bi <= BINS; bi++) {
      const filled = bi < BINS ? occ[base + bi] === 1 : false;
      if (filled && !inRun) {
        inRun = true;
        start = bi;
      } else if (!filled && inRun) {
        inRun = false;
        const x0 = -halfSpan + start * binWidth;
        const x1 = -halfSpan + bi * binWidth;
        runs.push({ x0, x1, mid: (x0 + x1) * 0.5 });
      }
    }
    sliceRuns[s] = runs;
    if (runs.length > 0) {
      sliceHalfW[s] = Math.max(Math.abs(runs[0].x0), Math.abs(runs[runs.length - 1].x1));
    }
  }

  // 1) Detect crotch height & per-slice leg midline split.
  const legSplitX = new Float32Array(SLICES);
  const legSplitValid = new Uint8Array(SLICES);
  const thighCenters: number[] = [];
  let crotchSlice = -1;
  let consecutiveSplit = 0;
  let legGapSlicesInLower = 0;

  const sLegTop = Math.floor(0.56 * SLICES);
  const sLegBot = Math.floor(0.18 * SLICES);
  for (let s = sLegTop; s >= sLegBot; s--) {
    const runs = sliceRuns[s];
    const ny = (s + 0.5) / SLICES;
    // Pick the pair of runs closest to x = 0 within leg corridor (ignoring outer hanging hands).
    let bestLeft: Run | null = null;
    let bestRight: Run | null = null;
    for (let r = 0; r < runs.length; r++) {
      const run = runs[r];
      if (run.x0 > 0.16 * H || run.x1 < -0.16 * H) continue;
      if (run.mid >= 0 && run.x0 > -0.018 * H) {
        if (!bestLeft || run.x0 < bestLeft.x0) bestLeft = run;
      } else if (run.mid < 0 && run.x1 < 0.018 * H) {
        if (!bestRight || run.x1 > bestRight.x1) bestRight = run;
      }
    }
    if (bestLeft && bestRight && bestLeft.x0 - bestRight.x1 >= 0.003 * H) {
      const midGap = THREE.MathUtils.clamp((bestLeft.x0 + bestRight.x1) * 0.5, -0.04 * H, 0.04 * H);
      legSplitX[s] = midGap;
      legSplitValid[s] = 1;
      if (ny <= 0.44 && ny >= 0.22) legGapSlicesInLower++;
      consecutiveSplit++;
      if (crotchSlice < 0 && consecutiveSplit >= 2) {
        crotchSlice = s + 1;
      }
    } else {
      consecutiveSplit = 0;
    }
  }

  const hasSkirt = legGapSlicesInLower < 2;
  const crotchNy =
    crotchSlice >= 0 ? THREE.MathUtils.clamp((crotchSlice + 0.5) / SLICES, 0.38, 0.53) : 0.46;

  // Fill remaining legSplitX entries via nearest valid slice.
  for (let s = 0; s < SLICES; s++) {
    if (legSplitValid[s]) continue;
    for (let d = 1; d < SLICES; d++) {
      if (s - d >= 0 && legSplitValid[s - d]) {
        legSplitX[s] = legSplitX[s - d];
        break;
      }
      if (s + d < SLICES && legSplitValid[s + d]) {
        legSplitX[s] = legSplitX[s + d];
        break;
      }
    }
  }

  for (let s = Math.floor((crotchNy - 0.14) * SLICES); s <= Math.floor((crotchNy - 0.02) * SLICES); s++) {
    if (s < 0 || s >= SLICES) continue;
    for (const run of sliceRuns[s]) {
      if (Math.abs(run.mid) >= 0.025 * H && Math.abs(run.mid) <= 0.12 * H) {
        thighCenters.push(Math.abs(run.mid));
      }
    }
  }
  const hipX = THREE.MathUtils.clamp(median(thighCenters, 0.056 * H), 0.038 * H, 0.095 * H);
  const hipNy = Math.min(0.54, crotchNy + 0.048);
  const hipsRootNy = hipNy + 0.018;
  const kneeNy = THREE.MathUtils.clamp(crotchNy * 0.56, 0.23, 0.30);

  // 2) Detect torso half-width, armpit height, and exact arm-vs-torso air-gap split per slice.
  const armSplitPos = new Float32Array(SLICES);
  const armSplitNeg = new Float32Array(SLICES);
  const armSplitPosValid = new Uint8Array(SLICES);
  const armSplitNegValid = new Uint8Array(SLICES);
  const centerBodyHalfW = new Float32Array(SLICES);
  const torsoSamplesDetached: number[] = [];
  const torsoSamplesAll: number[] = [];
  let highestGapNy = -1;

  for (let s = Math.floor(0.32 * SLICES); s <= Math.floor(0.84 * SLICES); s++) {
    const runs = sliceRuns[s];
    if (runs.length === 0) continue;
    const ny = (s + 0.5) / SLICES;

    // Central torso/pelvis extent (below crotch, treat the inner two thigh runs as the body core).
    let bodyMinX = 0;
    let bodyMaxX = 0;
    let bodyFound = false;

    if (ny >= crotchNy - 0.01) {
      let centerRun: Run | null = null;
      let bestDist = Infinity;
      for (const run of runs) {
        const dist = run.x0 <= 0 && run.x1 >= 0 ? 0 : Math.min(Math.abs(run.x0), Math.abs(run.x1));
        if (dist < bestDist) {
          bestDist = dist;
          centerRun = run;
        }
      }
      if (centerRun && bestDist < 0.06 * H) {
        bodyMinX = centerRun.x0;
        bodyMaxX = centerRun.x1;
        bodyFound = true;
      }
    } else {
      for (const run of runs) {
        if (Math.abs(run.mid) <= 0.145 * H) {
          bodyMinX = Math.min(bodyMinX, run.x0);
          bodyMaxX = Math.max(bodyMaxX, run.x1);
          bodyFound = true;
        }
      }
    }

    if (!bodyFound) continue;
    centerBodyHalfW[s] = Math.max(Math.abs(bodyMinX), Math.abs(bodyMaxX));

    // Find detached left arm run strictly to the right of bodyMaxX.
    let leftArmRun: Run | null = null;
    for (const run of runs) {
      if (run.x0 > bodyMaxX + 0.002 * H && run.x0 > 0.048 * H) {
        leftArmRun = run;
        break;
      }
    }
    // Find detached right arm run strictly to the left of bodyMinX.
    let rightArmRun: Run | null = null;
    for (let r = runs.length - 1; r >= 0; r--) {
      const run = runs[r];
      if (run.x1 < bodyMinX - 0.002 * H && run.x1 < -0.048 * H) {
        rightArmRun = run;
        break;
      }
    }

    if (leftArmRun && ny <= 0.80) {
      armSplitPos[s] = (bodyMaxX + leftArmRun.x0) * 0.5;
      armSplitPosValid[s] = 1;
      if (ny > highestGapNy) highestGapNy = ny;
    }
    if (rightArmRun && ny <= 0.80) {
      armSplitNeg[s] = (bodyMinX + rightArmRun.x1) * 0.5;
      armSplitNegValid[s] = 1;
      if (ny > highestGapNy) highestGapNy = ny;
    }

    if (ny >= 0.55 && ny <= 0.72) {
      torsoSamplesAll.push(centerBodyHalfW[s]);
      if (leftArmRun || rightArmRun) {
        torsoSamplesDetached.push(centerBodyHalfW[s]);
      }
    }
  }

  const torsoHalfW = THREE.MathUtils.clamp(
    torsoSamplesDetached.length >= 2
      ? median(torsoSamplesDetached, 0.088 * H)
      : median(torsoSamplesAll, 0.088 * H),
    0.058 * H,
    0.138 * H,
  );

  // Detect armpit height (supports both A-pose gap end and T-pose sudden widening).
  let armpitNy = highestGapNy > 0.62 ? highestGapNy + 0.015 : 0.745;
  if (highestGapNy <= 0.62) {
    for (let s = Math.floor(0.67 * SLICES); s <= Math.floor(0.82 * SLICES); s++) {
      if (sliceHalfW[s] > torsoHalfW * 1.48) {
        armpitNy = (s + 0.5) / SLICES;
        break;
      }
    }
  }
  armpitNy = THREE.MathUtils.clamp(armpitNy, 0.68, 0.79);

  // Fill/extrapolate missing arm split entries cleanly (never cutting inside the torso or hips).
  const fillArmSplit = (arr: Float32Array, valid: Uint8Array, sign: 1 | -1) => {
    for (let s = 0; s < SLICES; s++) {
      const coreW = centerBodyHalfW[s] > 0 && centerBodyHalfW[s] < torsoHalfW * 1.45
        ? centerBodyHalfW[s] + 0.006 * H
        : 0;
      const floorMag = Math.max(torsoHalfW * 1.04, coreW, 0.068 * H);
      if (valid[s]) {
        arr[s] = sign * Math.max(Math.abs(arr[s]), floorMag);
        continue;
      }
      let found: number | null = null;
      for (let d = 1; d < SLICES; d++) {
        const up = s + d;
        const dn = s - d;
        if (up < SLICES && valid[up]) {
          found = arr[up];
          break;
        }
        if (dn >= 0 && valid[dn]) {
          found = arr[dn];
          break;
        }
      }
      arr[s] = found !== null ? sign * Math.max(Math.abs(found), floorMag) : sign * Math.max(floorMag, torsoHalfW * 1.18, 0.095 * H);
    }
  };
  fillArmSplit(armSplitPos, armSplitPosValid, 1);
  fillArmSplit(armSplitNeg, armSplitNegValid, -1);

  const shoulderX = THREE.MathUtils.clamp(torsoHalfW * 1.05, 0.068 * H, 0.145 * H);
  const shoulderNy = THREE.MathUtils.clamp(armpitNy + 0.052, 0.76, 0.835);
  const shoulderY = shoulderNy * H;

  // 3) Measure arm centerline (shoulder -> wrist) & rest angle (handles narrow A-pose through T-pose).
  const leftArmPts: Array<{ x: number; y: number; z: number; d: number }> = [];
  const rightArmPts: Array<{ x: number; y: number; z: number; d: number }> = [];
  const armSampleStep = Math.max(1, Math.floor(totalVerts / 30000));

  for (const b of baked) {
    const pos = b.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += armSampleStep) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = y * invH;
      if (ny < 0.34 || ny > 0.89) continue;
      const s = THREE.MathUtils.clamp(Math.floor(ny * SLICES), 0, SLICES - 1);
      const absX = Math.abs(x);
      if (absX < torsoHalfW * 1.16) continue;
      if (x > 0) {
        if (ny < armpitNy && x < armSplitPos[s]) continue;
        const d = Math.hypot(x - shoulderX, y - shoulderY);
        if (d <= 0.49 * H && d >= 0.04 * H) leftArmPts.push({ x, y, z, d });
      } else {
        if (ny < armpitNy && x > armSplitNeg[s]) continue;
        const d = Math.hypot(-x - shoulderX, y - shoulderY);
        if (d <= 0.49 * H && d >= 0.04 * H) rightArmPts.push({ x, y, z, d });
      }
    }
  }

  const estimateWrist = (
    pts: Array<{ x: number; y: number; z: number; d: number }>,
  ): { dx: number; dy: number; dz: number } | null => {
    if (pts.length < 8) return null;
    pts.sort((a, b) => a.d - b.d);
    const iStart = Math.floor(pts.length * 0.86);
    const iEnd = Math.max(iStart + 1, Math.floor(pts.length * 0.96));
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (let i = iStart; i < iEnd; i++) {
      sx += Math.abs(pts[i].x);
      sy += pts[i].y;
      sz += pts[i].z;
      cnt++;
    }
    if (cnt === 0) return null;
    return { dx: sx / cnt - shoulderX, dy: sy / cnt - shoulderY, dz: sz / cnt };
  };

  const wL = estimateWrist(leftArmPts);
  const wR = estimateWrist(rightArmPts);
  let armDx = 0.16 * H;
  let armDy = -0.29 * H;
  let armDz = 0;
  if (wL && wR) {
    armDx = (wL.dx + wR.dx) * 0.5;
    armDy = (wL.dy + wR.dy) * 0.5;
    armDz = (wL.dz + wR.dz) * 0.5;
  } else if (wL) {
    armDx = wL.dx;
    armDy = wL.dy;
    armDz = wL.dz;
  } else if (wR) {
    armDx = wR.dx;
    armDy = wR.dy;
    armDz = wR.dz;
  }

  armDx = Math.max(0.025 * H, armDx);
  const rawArmLen = Math.hypot(armDx, armDy, armDz);
  const armLen = THREE.MathUtils.clamp(rawArmLen, 0.22 * H, 0.41 * H);
  const invRawArm = rawArmLen > 1e-4 ? 1 / rawArmLen : 1;
  const dirX = armDx * invRawArm;
  const dirY = armDy * invRawArm;
  const dirZ = THREE.MathUtils.clamp(armDz * invRawArm, -0.25, 0.25);
  const dirNorm = Math.hypot(dirX, dirY, dirZ) || 1;
  const adx = dirX / dirNorm;
  const ady = dirY / dirNorm;
  const adz = dirZ / dirNorm;

  // Angle from straight down (0, -1, 0) outward toward +X.
  const armRestAngle = Math.atan2(adx, -ady);
  const armRelaxDrop = THREE.MathUtils.clamp(armRestAngle - 0.14, 0, 1.32);

  const wristY = shoulderY + ady * armLen;
  const wristNy = wristY * invH;
  const restHipsY = hipsRootNy * H;
  const spineY = 0.595 * H;
  const chestY = 0.725 * H;
  const neckY = 0.835 * H;
  const headY = 0.892 * H;
  const hipY = hipNy * H;
  const kneeY = kneeNy * H;

  // 4) Build the 15-bone humanoid hierarchy (all bind rotations = identity).
  const bones: THREE.Bone[] = new Array(BONE_COUNT);
  const makeBone = (idx: number, name: string, px: number, py: number, pz: number, parent?: number) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(px, py, pz);
    bones[idx] = bone;
    if (parent !== undefined) bones[parent].add(bone);
  };

  makeBone(BONE_HIPS, 'AutoHips', 0, restHipsY, 0);
  makeBone(BONE_SPINE, 'AutoSpine', 0, spineY - restHipsY, 0, BONE_HIPS);
  makeBone(BONE_CHEST, 'AutoChest', 0, chestY - spineY, 0, BONE_SPINE);
  makeBone(BONE_NECK, 'AutoNeck', 0, neckY - chestY, 0, BONE_CHEST);
  makeBone(BONE_HEAD, 'AutoHead', 0, headY - neckY, 0, BONE_NECK);

  const upperLen = armLen * 0.5;
  const foreLen = armLen * 0.5;

  makeBone(BONE_L_UPPER_ARM, 'AutoLeftUpperArm', shoulderX, shoulderY - chestY, 0, BONE_CHEST);
  makeBone(BONE_L_FOREARM, 'AutoLeftForearm', adx * upperLen, ady * upperLen, adz * upperLen, BONE_L_UPPER_ARM);
  makeBone(BONE_L_HAND, 'AutoLeftHand', adx * foreLen, ady * foreLen, adz * foreLen, BONE_L_FOREARM);

  makeBone(BONE_R_UPPER_ARM, 'AutoRightUpperArm', -shoulderX, shoulderY - chestY, 0, BONE_CHEST);
  makeBone(BONE_R_FOREARM, 'AutoRightForearm', -adx * upperLen, ady * upperLen, adz * upperLen, BONE_R_UPPER_ARM);
  makeBone(BONE_R_HAND, 'AutoRightHand', -adx * foreLen, ady * foreLen, adz * foreLen, BONE_R_FOREARM);

  makeBone(BONE_L_THIGH, 'AutoLeftThigh', hipX, hipY - restHipsY, 0, BONE_HIPS);
  makeBone(BONE_L_SHIN, 'AutoLeftShin', 0, kneeY - hipY, 0, BONE_L_THIGH);

  makeBone(BONE_R_THIGH, 'AutoRightThigh', -hipX, hipY - restHipsY, 0, BONE_HIPS);
  makeBone(BONE_R_SHIN, 'AutoRightShin', 0, kneeY - hipY, 0, BONE_R_THIGH);

  const rigRoot = new THREE.Group();
  rigRoot.name = 'AutoRiggedHumanoidRoot';
  rigRoot.add(bones[BONE_HIPS]);
  rigRoot.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);

  // 5) Compute smooth, air-gap-aware linear-blend skin weights (top 4 bones per vertex).
  const armBottomNyCutoff = THREE.MathUtils.clamp(wristNy - 0.13, 0.28, 0.72);
  const invArmLen = 1 / armLen;

  const topIdx = new Int32Array(4);
  const topVal = new Float32Array(4);

  for (const entry of baked) {
    const geo = entry.geometry;
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    const count = pos.count;
    const skinIndices = new Uint16Array(count * 4);
    const skinWeights = new Float32Array(count * 4);

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = y * invH;
      const absX = Math.abs(x);
      const slice = THREE.MathUtils.clamp(Math.floor(ny * SLICES), 0, SLICES - 1);

      _weightScratch.fill(0);

      // Step A: Arm vs Body classification with air-gap precision below armpit.
      let wArm = 0;
      const isLeftSide = x >= 0;

      if (ny >= armBottomNyCutoff && ny <= shoulderNy + 0.072) {
        const wArmShoulder =
          smoothstep(shoulderX * 0.72, shoulderX * 1.24, absX) *
          (1 - smoothstep(shoulderNy + 0.032, shoulderNy + 0.068, ny));

        const splitMag = isLeftSide ? armSplitPos[slice] : -armSplitNeg[slice];
        const wArmGap = smoothstep(splitMag - 0.008 * H, splitMag + 0.008 * H, absX);

        const tBand = smoothstep(armpitNy - 0.016, armpitNy + 0.016, ny);
        wArm = THREE.MathUtils.lerp(wArmGap, wArmShoulder, tBand);
      }

      if (wArm > 1e-4) {
        const sx = isLeftSide ? shoulderX : -shoulderX;
        const sideAdx = isLeftSide ? adx : -adx;
        const u = ((x - sx) * sideAdx + (y - shoulderY) * ady + z * adz) * invArmLen;
        const wUpper = 1 - smoothstep(0.38, 0.62, u);
        const wHand = smoothstep(0.84, 0.98, u);
        const wFore = Math.max(0, 1 - wUpper - wHand);

        if (isLeftSide) {
          _weightScratch[BONE_L_UPPER_ARM] += wArm * wUpper;
          _weightScratch[BONE_L_FOREARM] += wArm * wFore;
          _weightScratch[BONE_L_HAND] += wArm * wHand;
        } else {
          _weightScratch[BONE_R_UPPER_ARM] += wArm * wUpper;
          _weightScratch[BONE_R_FOREARM] += wArm * wFore;
          _weightScratch[BONE_R_HAND] += wArm * wHand;
        }
      }

      // Step B: Remaining weight -> Legs vs Torso/Head.
      const wBody = 1 - wArm;
      if (wBody > 1e-4) {
        const wLegFrac = 1 - smoothstep(crotchNy - 0.015, crotchNy + 0.088, ny);
        const wLegs = wBody * wLegFrac;
        const wTorso = wBody * (1 - wLegFrac);

        if (wLegs > 1e-4) {
          const mx = legSplitX[slice];
          const aboveCrotch = Math.max(0, ny - crotchNy);
          const legBlend = (hasSkirt ? 0.048 : 0.005) * H + aboveCrotch * 0.45 * H;
          const tLeft = smoothstep(mx - legBlend, mx + legBlend, x);
          const tRight = 1 - tLeft;
          const tShin = 1 - smoothstep(kneeNy - 0.045, kneeNy + 0.045, ny);
          const tThigh = 1 - tShin;

          _weightScratch[BONE_L_THIGH] += wLegs * tLeft * tThigh;
          _weightScratch[BONE_L_SHIN] += wLegs * tLeft * tShin;
          _weightScratch[BONE_R_THIGH] += wLegs * tRight * tThigh;
          _weightScratch[BONE_R_SHIN] += wLegs * tRight * tShin;
        }

        if (wTorso > 1e-4) {
          const tSpine = smoothstep(hipsRootNy - 0.025, 0.61, ny);
          const tChest = smoothstep(0.60, 0.74, ny);
          const tNeck = smoothstep(0.79, 0.85, ny);
          const tHead = smoothstep(0.845, 0.898, ny);

          _weightScratch[BONE_HIPS] += wTorso * (1 - tSpine);
          _weightScratch[BONE_SPINE] += wTorso * tSpine * (1 - tChest);
          _weightScratch[BONE_CHEST] += wTorso * tChest * (1 - tNeck);
          _weightScratch[BONE_NECK] += wTorso * tNeck * (1 - tHead);
          _weightScratch[BONE_HEAD] += wTorso * tHead;
        }
      }

      // Pick top 4 bone weights and normalize strictly to 1.0.
      topIdx[0] = 0; topIdx[1] = 0; topIdx[2] = 0; topIdx[3] = 0;
      topVal[0] = 0; topVal[1] = 0; topVal[2] = 0; topVal[3] = 0;

      for (let b = 0; b < BONE_COUNT; b++) {
        const w = _weightScratch[b];
        if (w <= topVal[3]) continue;
        let slot = 3;
        while (slot > 0 && w > topVal[slot - 1]) {
          topVal[slot] = topVal[slot - 1];
          topIdx[slot] = topIdx[slot - 1];
          slot--;
        }
        topVal[slot] = w;
        topIdx[slot] = b;
      }

      const sum = topVal[0] + topVal[1] + topVal[2] + topVal[3];
      const o = i * 4;
      if (sum > 1e-6) {
        const invSum = 1 / sum;
        skinIndices[o] = topIdx[0];
        skinIndices[o + 1] = topIdx[1];
        skinIndices[o + 2] = topIdx[2];
        skinIndices[o + 3] = topIdx[3];
        skinWeights[o] = topVal[0] * invSum;
        skinWeights[o + 1] = topVal[1] * invSum;
        skinWeights[o + 2] = topVal[2] * invSum;
        skinWeights[o + 3] = topVal[3] * invSum;
      } else {
        skinIndices[o] = BONE_HIPS;
        skinWeights[o] = 1;
      }
    }

    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();

    const skinned = new THREE.SkinnedMesh(geo, entry.material);
    skinned.name = entry.name;
    skinned.castShadow = true;
    skinned.receiveShadow = true;
    skinned.frustumCulled = false;
    skinned.bind(skeleton, _identityMat4);
    rigRoot.add(skinned);
  }

  // Dispose original un-baked geometries (materials are kept and owned by the new SkinnedMeshes).
  for (const mesh of sourceMeshes) {
    mesh.geometry.dispose();
  }

  // Precompute exact bind-space elbow hinge axes so forearms bend cleanly forward (+Z)
  // regardless of whether the original .obj was A-pose (20-45 deg) or T-pose (90 deg).
  const leftElbowAxis = new THREE.Vector3(Math.cos(armRestAngle), Math.sin(armRestAngle), 0).normalize();
  const rightElbowAxis = new THREE.Vector3(Math.cos(armRestAngle), -Math.sin(armRestAngle), 0).normalize();

  return {
    rigRoot,
    skeleton,
    bones,
    height: H,
    restHipsY,
    armRelaxDrop,
    hasSkirt,
    leftElbowAxis,
    rightElbowAxis,
  };
}

export function loadTextureFromFile(
  file: File,
  isColor: boolean,
  objectUrls: string[],
  ownedTextures: THREE.Texture[],
): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        ownedTextures.push(tex);
        resolve(tex);
      },
      undefined,
      (err) => reject(err),
    );
  });
}

export async function loadCustomGlbCharacter(
  input: File | File[],
): Promise<LoadedGlbCharacter> {
  const files = Array.isArray(input) ? input : [input];
  const modelFile = files.find((f) => /\.(glb|gltf|fbx|obj)$/i.test(f.name)) ?? files[0];
  if (!modelFile) {
    throw new Error('No 3D model file selected');
  }

  const mtlFile = files.find((f) => /\.mtl$/i.test(f.name)) ?? null;
  const imageFiles = files.filter((f) => isImageFile(f.name));
  const companionFiles = files.filter((f) => f !== modelFile);

  const objectUrls: string[] = [];
  const ownedTextures: THREE.Texture[] = [];
  const fileUrlMap = new Map<string, string>();
  for (const cf of companionFiles) {
    const url = URL.createObjectURL(cf);
    objectUrls.push(url);
    fileUrlMap.set(baseNameLower(cf.name), url);
  }

  const manager = new THREE.LoadingManager();
  manager.onError = () => {
    // Ignore optional missing companion textures referenced inside external .mtl/.fbx/.gltf
  };
  manager.setURLModifier((url) => {
    if (url.startsWith('blob:') || url.startsWith('data:')) return url;
    const key = baseNameLower(url);
    return fileUrlMap.get(key) ?? url;
  });

  const lower = modelFile.name.toLowerCase();
  const format: CustomCharacterFormat = lower.endsWith('.fbx')
    ? 'fbx'
    : lower.endsWith('.obj')
      ? 'obj'
      : lower.endsWith('.gltf')
        ? 'gltf'
        : 'glb';

  const buffer = await modelFile.arrayBuffer();

  let model: THREE.Group;
  let animations: THREE.AnimationClip[] = [];
  let hasTexture = false;

  if (format === 'fbx') {
    const fbxLoader = new FBXLoader(manager);
    const fbxGroup = fbxLoader.parse(buffer, '');
    model = fbxGroup;
    animations = fbxGroup.animations || [];
  } else if (format === 'obj') {
    const objLoader = new OBJLoader(manager);
    const hasMtl = Boolean(mtlFile);

    if (mtlFile) {
      const mtlText = await mtlFile.text();
      const mtlLoader = new MTLLoader(manager);
      const materials = mtlLoader.parse(mtlText, '');
      materials.preload();
      objLoader.setMaterials(materials);
    }

    let fallbackColorMap: THREE.Texture | null = null;
    let fallbackNormalMap: THREE.Texture | null = null;
    if (!hasMtl && imageFiles.length > 0) {
      const colorImg = pickPrimaryColorImage(imageFiles);
      const normImg = pickNormalImage(imageFiles);
      if (colorImg) {
        try {
          fallbackColorMap = await loadTextureFromFile(colorImg, true, objectUrls, ownedTextures);
        } catch {
          fallbackColorMap = null;
        }
      }
      if (normImg) {
        try {
          fallbackNormalMap = await loadTextureFromFile(normImg, false, objectUrls, ownedTextures);
        } catch {
          fallbackNormalMap = null;
        }
      }
    }

    const text = new TextDecoder().decode(buffer);
    model = objLoader.parse(text);

    // If user selected .obj + .mtl + a single image whose filename didn't match the .mtl path,
    // use that image as a graceful fallback color map.
    let anyMtlMap = false;
    model.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if ((m as THREE.MeshPhongMaterial).map) anyMtlMap = true;
      }
    });
    if (hasMtl && !anyMtlMap && imageFiles.length > 0) {
      const colorImg = pickPrimaryColorImage(imageFiles);
      if (colorImg) {
        try {
          fallbackColorMap = await loadTextureFromFile(colorImg, true, objectUrls, ownedTextures);
        } catch {
          fallbackColorMap = null;
        }
      }
    }

    model.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const hasVtxColor = Boolean(obj.geometry?.getAttribute('color'));
      if (!obj.geometry?.getAttribute('normal')) {
        obj.geometry?.computeVertexNormals();
      }
      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map((m) => {
          const conv = convertObjMaterialToPbr(m, hasVtxColor, hasMtl, fallbackColorMap, fallbackNormalMap);
          if (conv.textured) hasTexture = true;
          return conv.material;
        });
      } else if (obj.material) {
        const conv = convertObjMaterialToPbr(obj.material, hasVtxColor, hasMtl, fallbackColorMap, fallbackNormalMap);
        if (conv.textured) hasTexture = true;
        obj.material = conv.material;
      } else {
        const conv = convertObjMaterialToPbr(
          new THREE.MeshPhongMaterial({ color: 0xffffff }),
          hasVtxColor,
          hasMtl,
          fallbackColorMap,
          fallbackNormalMap,
        );
        if (conv.textured) hasTexture = true;
        obj.material = conv.material;
      }
    });
  } else {
    const gltfLoader = new GLTFLoader(manager);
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

  const trackedMats: Array<{ mat: THREE.MeshStandardMaterial; baseRoughness: number; baseEnv: number }> = [];

  model.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          const anyM = m as THREE.MeshStandardMaterial;
          if (anyM.map || anyM.vertexColors) hasTexture = true;
          if ('envMapIntensity' in m) {
            const baseEnv = format === 'obj' && !anyM.map && !anyM.vertexColors ? 0.48 : 0.8;
            anyM.envMapIntensity = baseEnv;
            trackedMats.push({
              mat: anyM,
              baseRoughness: typeof anyM.roughness === 'number' ? anyM.roughness : 0.65,
              baseEnv,
            });
          }
        }
      }
    }
  });

  // Normalize orientation (Z-up & -Z backwards toes), scale to ~1.78m, and ground at (0,0,0).
  autoOrientAndNormalizeModel(model, 1.78);

  const wrapper = new THREE.Group();
  const motionPivot = new THREE.Group();
  const orientPivot = new THREE.Group();
  motionPivot.add(orientPivot);
  wrapper.add(motionPivot);

  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let walkAction: THREE.AnimationAction | null = null;
  let runAction: THREE.AnimationAction | null = null;
  let jumpAction: THREE.AnimationAction | null = null;

  if (animations.length > 0) {
    mixer = new THREE.AnimationMixer(model);
    const idleClip = pickClip(animations, ['idle', 'stand', 'breath']) ?? animations[0];
    const walkClip = pickClip(animations, ['walk', 'jog', 'move']) ?? animations[0];
    const runClip = pickClip(animations, ['run', 'sprint']) ?? walkClip;
    const jumpClip = pickClip(animations, ['jump', 'leap', 'air']) ?? null;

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

  let autoRig: AutoHumanoidRig | null = null;
  if (!mixer && !hasRiggedBones) {
    autoRig = buildAutoHumanoidRig(model);
  }

  if (autoRig) {
    orientPivot.add(autoRig.rigRoot);
  } else {
    orientPivot.add(model);
  }

  const animationMode: CharacterAnimationMode = mixer
    ? 'embedded_clips'
    : hasRiggedBones
      ? 'rigged_bones'
      : autoRig
        ? 'auto_rigged'
        : 'procedural_script';

  // Dedicated 3D Weapon Socket synchronized to rightHand bone (or procedural right-hand position).
  const weaponSocket = new THREE.Group();
  motionPivot.add(weaponSocket);
  const weaponCache: Partial<Record<WeaponId, THREE.Group>> = {};
  const handWorldPos = new THREE.Vector3();
  let activeWeaponId: WeaponId = 'fists';

  let facingFlipped = false;
  let userScale = 1.0;
  let userArmRelaxOffset = 0.0;

  // Smooth internal locomotion state (prevents jerky snapping when joystick taps reset engine walkCycle).
  let moveBlend = 0;
  let sprintBlend = 0;
  let crouchBlend = 0;
  let airBlend = 0;
  let swimBlend = 0;
  let seatBlend = 0;
  let gaitPhase = 0;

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
    const autoHandNode = autoRig
      ? autoRig.bones[facingFlipped ? BONE_L_HAND : BONE_R_HAND]
      : null;
    const trackNode = autoHandNode ?? detectedRig.rightHand?.node ?? detectedRig.rightForearm?.node;
    if (trackNode) {
      motionPivot.updateMatrixWorld(true);
      trackNode.getWorldPosition(handWorldPos);
      motionPivot.worldToLocal(handWorldPos);
      weaponSocket.position.copy(handWorldPos);
    } else {
      const hipY = pose.crouch ? 0.8 : 1.04;
      const targetX = aiming ? -0.22 : -0.32;
      const targetY = aiming ? hipY + 0.16 : hipY + (pose.moving ? Math.sin(gaitPhase) * 0.035 : 0);
      const targetZ = aiming ? 0.42 : 0.22;
      weaponSocket.position.x = THREE.MathUtils.damp(weaponSocket.position.x, targetX, 16, dt);
      weaponSocket.position.y = THREE.MathUtils.damp(weaponSocket.position.y, targetY, 16, dt);
      weaponSocket.position.z = THREE.MathUtils.damp(weaponSocket.position.z, targetZ, 16, dt);
    }

    const swingPitch = swing > 0 ? Math.sin((1 - swing / 0.3) * Math.PI) * 0.95 : 0;
    const aimPitch = aiming ? -0.05 : 0.12;
    weaponSocket.rotation.x = THREE.MathUtils.damp(weaponSocket.rotation.x, aimPitch - swingPitch, 18, dt);
    weaponSocket.rotation.y = THREE.MathUtils.damp(weaponSocket.rotation.y, aiming ? 0 : -0.08, 16, dt);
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
    hasTexture,
    fileName: modelFile.name,
    flipFacing: () => {
      facingFlipped = !facingFlipped;
      orientPivot.rotation.y = facingFlipped ? Math.PI : 0;
      return facingFlipped;
    },
    setScale: (scale: number) => {
      userScale = THREE.MathUtils.clamp(scale, 0.65, 1.45);
      wrapper.scale.setScalar(userScale);
    },
    setArmRelaxOffset: (offset: number) => {
      userArmRelaxOffset = THREE.MathUtils.clamp(offset, -0.35, 0.55);
    },
    getSettings: () => ({
      scale: userScale,
      armRelax: userArmRelaxOffset,
      flipped: facingFlipped,
    }),
    applyTextureFiles: async (newFiles: File[]): Promise<boolean> => {
      const imgs = newFiles.filter((f) => isImageFile(f.name));
      const newMtl = newFiles.find((f) => /\.mtl$/i.test(f.name)) ?? null;
      if (imgs.length === 0 && !newMtl) return false;

      let applied = false;
      const colorImg = pickPrimaryColorImage(imgs);
      const normImg = pickNormalImage(imgs);

      let colorTex: THREE.Texture | null = null;
      let normTex: THREE.Texture | null = null;
      if (colorImg) {
        colorTex = await loadTextureFromFile(colorImg, true, objectUrls, ownedTextures);
      }
      if (normImg) {
        normTex = await loadTextureFromFile(normImg, false, objectUrls, ownedTextures);
      }

      if (colorTex || normTex) {
        orientPivot.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh) || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            const std = m as THREE.MeshStandardMaterial;
            if (colorTex) {
              std.map = colorTex;
              std.vertexColors = false;
              if (std.color) std.color.setHex(0xffffff);
              std.roughness = Math.min(std.roughness ?? 0.65, 0.65);
              if ('envMapIntensity' in std) std.envMapIntensity = 0.72;
            }
            if (normTex) {
              std.normalMap = normTex;
            }
            std.needsUpdate = true;
            applied = true;
          }
        });
      } else if (newMtl) {
        const mtlText = await newMtl.text();
        const mtlLoader = new MTLLoader(manager);
        const creator = mtlLoader.parse(mtlText, '');
        creator.preload();
        const mtlByName = creator.materials;
        orientPivot.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh) || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            const src = mtlByName[m.name] ?? Object.values(mtlByName)[0];
            if (!src) continue;
            const std = m as THREE.MeshStandardMaterial;
            const srcPhong = src as THREE.MeshPhongMaterial;
            if (srcPhong.color && std.color) std.color.copy(srcPhong.color);
            if (srcPhong.map) {
              srcPhong.map.colorSpace = THREE.SRGBColorSpace;
              std.map = srcPhong.map;
              if (std.color) std.color.setHex(0xffffff);
            }
            std.needsUpdate = true;
            applied = true;
          }
        });
      }

      if (applied) {
        result.hasTexture = true;
      }
      return applied;
    },
    updatePose: (dt: number, pose: CharacterPoseInput) => {
      const safeDt = Math.min(dt, 0.05);
      const time = pose.elapsed ?? 0;
      const turnLean = pose.turnLean ?? 0;
      const speedNorm = THREE.MathUtils.clamp(pose.speedFactor, 0, 1.35);
      const wet = THREE.MathUtils.clamp(pose.wetness ?? 0, 0, 1);

      if (trackedMats.length > 0) {
        for (let i = 0; i < trackedMats.length; i++) {
          const entry = trackedMats[i];
          entry.mat.roughness = THREE.MathUtils.lerp(entry.baseRoughness, 0.16, wet);
          entry.mat.envMapIntensity = entry.baseEnv + wet * 0.65;
        }
      }

      const targetMove = pose.moving && !pose.seated && speedNorm > 0.03 ? Math.min(1, 0.25 + speedNorm * 1.15) : 0;
      moveBlend = THREE.MathUtils.damp(moveBlend, targetMove, targetMove > moveBlend ? 12 : 9, safeDt);
      sprintBlend = THREE.MathUtils.damp(sprintBlend, pose.sprint && targetMove > 0.1 ? 1 : 0, 8, safeDt);
      crouchBlend = THREE.MathUtils.damp(crouchBlend, pose.crouch && !pose.seated && !pose.swimming ? 1 : 0, 10, safeDt);
      airBlend = THREE.MathUtils.damp(airBlend, !pose.grounded && !pose.seated && !pose.swimming ? 1 : 0, 12, safeDt);
      swimBlend = THREE.MathUtils.damp(swimBlend, pose.swimming && !pose.seated ? 1 : 0, 8, safeDt);
      seatBlend = THREE.MathUtils.damp(seatBlend, pose.seated ? 1 : 0, 14, safeDt);

      if (moveBlend > 0.01) {
        const strideRate = (3.4 + speedNorm * 8.6) * (1 - crouchBlend * 0.22);
        gaitPhase += safeDt * strideRate;
      }

      // Tier 1: Embedded animation clips (.glb / .gltf / .fbx)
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
        mixer.update(safeDt);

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
          if (detectedRig.rightArm) detectedRig.rightArm.node.rotation.x -= aimPitch + swingArc;
          if (detectedRig.rightForearm) detectedRig.rightForearm.node.rotation.x -= pose.aiming ? 0.28 : 0.55;
          const isTwoHand =
            wid === 'rifle' || wid === 'shotgun' || wid === 'sniper' || wid === 'rpg' || wid === 'minigun';
          if ((isTwoHand || pose.aiming) && detectedRig.leftArm) {
            detectedRig.leftArm.node.rotation.x -= aimPitch * 0.85;
            detectedRig.leftArm.node.rotation.y += 0.32;
          }
          if (detectedRig.spine && swingArc > 0) detectedRig.spine.node.rotation.y += swingArc * 0.32;
        }

        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, turnLean * 0.6, 10, safeDt);
        motionPivot.rotation.x = THREE.MathUtils.damp(
          motionPivot.rotation.x,
          pose.swimming && pose.moving ? 0.85 : pose.crouch ? 0.16 : 0,
          10,
          safeDt,
        );
        syncCustomWeapon(pose, safeDt);
        return;
      }

      // Tier 2: Script-driven skeletal bone locomotion (FBX/GLB with real bones, no embedded clips)
      if (hasRiggedBones) {
        if (pose.seated) {
          dampBoneX(detectedRig.leftThigh, -1.05, 12, safeDt);
          dampBoneX(detectedRig.rightThigh, -1.05, 12, safeDt);
          dampBoneX(detectedRig.leftShin, 1.05, 12, safeDt);
          dampBoneX(detectedRig.rightShin, 1.05, 12, safeDt);
          dampBoneX(detectedRig.leftArm, -0.75, 12, safeDt);
          dampBoneX(detectedRig.rightArm, -0.75, 12, safeDt);
          dampBoneX(detectedRig.leftForearm, -0.45, 12, safeDt);
          dampBoneX(detectedRig.rightForearm, -0.45, 12, safeDt);
          dampBoneX(detectedRig.spine, 0.08, 12, safeDt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, 0, 12, safeDt);
          motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, 0, 12, safeDt);
          motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, 0, 12, safeDt);
          syncCustomWeapon(pose, safeDt);
          return;
        }

        if (pose.swimming) {
          const stroke = pose.moving ? gaitPhase * 1.05 : time * 3.1;
          const amp = pose.moving ? 0.85 : 0.25;
          dampBoneX(detectedRig.leftArm, -1.1 + Math.sin(stroke) * amp, 12, safeDt);
          dampBoneX(detectedRig.rightArm, -1.1 - Math.sin(stroke) * amp, 12, safeDt);
          dampBoneX(detectedRig.leftThigh, Math.sin(stroke * 1.6) * 0.35, 12, safeDt);
          dampBoneX(detectedRig.rightThigh, -Math.sin(stroke * 1.6) * 0.35, 12, safeDt);
          motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, pose.moving ? 0.95 : 0.12, 10, safeDt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, Math.sin(time * 3.2) * 0.04, 10, safeDt);
          syncCustomWeapon(pose, safeDt);
          return;
        }

        if (!pose.grounded) {
          dampBoneX(detectedRig.leftThigh, -0.45, 12, safeDt);
          dampBoneX(detectedRig.rightThigh, 0.22, 12, safeDt);
          dampBoneX(detectedRig.leftShin, 0.65, 12, safeDt);
          dampBoneX(detectedRig.rightShin, 0.35, 12, safeDt);
          dampBoneX(detectedRig.leftArm, -0.58, 12, safeDt);
          dampBoneX(detectedRig.rightArm, -0.42, 12, safeDt);
          motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, 0.04, 10, safeDt);
          syncCustomWeapon(pose, safeDt);
          return;
        }

        const breath = Math.sin(time * 2.1);
        const s = Math.sin(gaitPhase);
        const c = Math.cos(gaitPhase);
        const stride = (0.38 + sprintBlend * 0.32 - crouchBlend * 0.12) * moveBlend;
        dampBoneX(detectedRig.leftThigh, -crouchBlend * 0.42 + s * stride, 16, safeDt);
        dampBoneX(detectedRig.rightThigh, -crouchBlend * 0.42 - s * stride, 16, safeDt);
        dampBoneX(detectedRig.leftShin, crouchBlend * 0.7 + Math.max(0, -c) * (0.4 + sprintBlend * 0.38) * moveBlend, 16, safeDt);
        dampBoneX(detectedRig.rightShin, crouchBlend * 0.7 + Math.max(0, c) * (0.4 + sprintBlend * 0.38) * moveBlend, 16, safeDt);
        dampBoneX(detectedRig.leftArm, -s * stride * 0.8 + breath * 0.025, 16, safeDt);
        dampBoneX(detectedRig.rightArm, s * stride * 0.8 - breath * 0.025, 16, safeDt);
        dampBoneX(detectedRig.leftForearm, -0.14 - moveBlend * (0.22 + sprintBlend * 0.32), 14, safeDt);
        dampBoneX(detectedRig.rightForearm, -0.14 - moveBlend * (0.22 + sprintBlend * 0.32), 14, safeDt);
        dampBoneX(detectedRig.spine, breath * 0.02 + moveBlend * (0.04 + sprintBlend * 0.1), 10, safeDt);
        dampBoneZ(detectedRig.spine, turnLean * 0.45, 10, safeDt);
        dampBoneX(detectedRig.head, Math.sin(time * 0.85) * 0.035, 8, safeDt);
        motionPivot.position.y = THREE.MathUtils.damp(
          motionPivot.position.y,
          -crouchBlend * 0.24 - moveBlend * (0.02 + sprintBlend * 0.02) * (1 - Math.abs(c)),
          16,
          safeDt,
        );
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, turnLean * 0.5, 10, safeDt);
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, crouchBlend * 0.15, 10, safeDt);
        syncCustomWeapon(pose, safeDt);
        return;
      }

      // Tier 2.5: Auto-Rigged 15-bone GPU SkinnedMesh (.obj & unrigged .glb/.fbx)
      if (autoRig) {
        const bones = autoRig.bones;
        const fwdSign = facingFlipped ? -1 : 1;
        const relax = THREE.MathUtils.clamp(autoRig.armRelaxDrop + userArmRelaxOffset, -0.15, 1.55);
        const skirtMul = autoRig.hasSkirt ? 0.62 : 1.0;

        const breath = Math.sin(time * 2.15);
        const sway = Math.sin(time * 0.92);
        const s = Math.sin(gaitPhase);
        const c = Math.cos(gaitPhase);
        const landSquat = pose.landSquat ?? 0;
        const dodge = pose.dodgeProgress ?? 0;

        // Grounded gait / idle / crouch targets
        const stride = (0.40 + sprintBlend * 0.34 - crouchBlend * 0.14) * moveBlend * skirtMul;
        const kneeLiftAmp = (0.42 + sprintBlend * 0.48) * moveBlend * skirtMul;

        let lThighX = -crouchBlend * 0.46 + s * stride;
        let rThighX = -crouchBlend * 0.46 - s * stride;
        let lShinX = 0.05 * moveBlend + crouchBlend * 0.68 + Math.max(0, -c) * kneeLiftAmp;
        let rShinX = 0.05 * moveBlend + crouchBlend * 0.68 + Math.max(0, c) * kneeLiftAmp;
        let thighSpreadZ = crouchBlend * 0.06;

        const armSwing = (0.34 + sprintBlend * 0.42) * moveBlend;
        let lArmX = -s * armSwing + breath * 0.02;
        let rArmX = s * armSwing - breath * 0.02;
        let lArmY = 0;
        let rArmY = 0;
        let lArmAbduct = 0.055 * moveBlend + 0.05 * sprintBlend + breath * 0.015;
        let rArmAbduct = 0.055 * moveBlend + 0.05 * sprintBlend + breath * 0.015;
        let lElbow = -0.16 - moveBlend * (0.18 + sprintBlend * 0.56 + Math.max(0, s) * 0.28);
        let rElbow = -0.16 - moveBlend * (0.18 + sprintBlend * 0.56 + Math.max(0, -s) * 0.28);

        let hipsY =
          autoRig.restHipsY -
          crouchBlend * (0.16 * autoRig.height) -
          landSquat * 0.35 -
          moveBlend * (0.022 + sprintBlend * 0.028) * (1 - Math.abs(c)) +
          (1 - moveBlend) * breath * 0.004;
        let hipsX = (1 - moveBlend) * sway * 0.008 + c * 0.012 * moveBlend;
        let hipsZ = 0;
        let hipsRotY = s * (0.085 + sprintBlend * 0.065) * moveBlend * fwdSign;
        let hipsRotZ = c * (0.032 + sprintBlend * 0.015) * moveBlend * fwdSign + (1 - moveBlend) * sway * 0.01;

        let spineRotX = 0.02 + moveBlend * (0.04 + sprintBlend * 0.11) + crouchBlend * 0.22;
        let spineRotY = -s * (0.05 + sprintBlend * 0.045) * moveBlend * fwdSign;
        let chestRotX = breath * 0.022 + moveBlend * (0.025 + sprintBlend * 0.065) + crouchBlend * 0.11;
        let chestRotY = -s * (0.065 + sprintBlend * 0.055) * moveBlend * fwdSign;
        let headRotX = -(crouchBlend * 0.22 + sprintBlend * 0.09) + breath * 0.014;
        let headRotY = sway * 0.055 * (1 - moveBlend) + s * 0.035 * moveBlend * fwdSign;

        // Airborne blend
        if (airBlend > 0.001) {
          lThighX = THREE.MathUtils.lerp(lThighX, -0.48 * skirtMul, airBlend);
          rThighX = THREE.MathUtils.lerp(rThighX, 0.22 * skirtMul, airBlend);
          lShinX = THREE.MathUtils.lerp(lShinX, 0.78 * skirtMul, airBlend);
          rShinX = THREE.MathUtils.lerp(rShinX, 0.36 * skirtMul, airBlend);
          lArmX = THREE.MathUtils.lerp(lArmX, -0.58, airBlend);
          rArmX = THREE.MathUtils.lerp(rArmX, -0.36, airBlend);
          lArmAbduct = THREE.MathUtils.lerp(lArmAbduct, 0.26, airBlend);
          rArmAbduct = THREE.MathUtils.lerp(rArmAbduct, 0.26, airBlend);
          lElbow = THREE.MathUtils.lerp(lElbow, -0.45, airBlend);
          rElbow = THREE.MathUtils.lerp(rElbow, -0.45, airBlend);
          hipsY = THREE.MathUtils.lerp(hipsY, autoRig.restHipsY + 0.04, airBlend);
        }

        // Swimming blend
        if (swimBlend > 0.001) {
          const stroke = moveBlend > 0.15 ? gaitPhase * 0.95 : time * 3.0;
          const amp = moveBlend > 0.15 ? 0.92 : 0.24;
          lArmX = THREE.MathUtils.lerp(lArmX, -1.25 + Math.sin(stroke) * amp, swimBlend);
          rArmX = THREE.MathUtils.lerp(rArmX, -1.25 - Math.sin(stroke) * amp, swimBlend);
          lArmAbduct = THREE.MathUtils.lerp(lArmAbduct, 0.28, swimBlend);
          rArmAbduct = THREE.MathUtils.lerp(rArmAbduct, 0.28, swimBlend);
          lElbow = THREE.MathUtils.lerp(lElbow, -0.38, swimBlend);
          rElbow = THREE.MathUtils.lerp(rElbow, -0.38, swimBlend);
          lThighX = THREE.MathUtils.lerp(lThighX, Math.sin(stroke * 1.7) * 0.32, swimBlend);
          rThighX = THREE.MathUtils.lerp(rThighX, -Math.sin(stroke * 1.7) * 0.32, swimBlend);
          lShinX = THREE.MathUtils.lerp(lShinX, 0.24, swimBlend);
          rShinX = THREE.MathUtils.lerp(rShinX, 0.24, swimBlend);
          headRotX = THREE.MathUtils.lerp(headRotX, -0.48 * moveBlend, swimBlend);
        }

        // Weapon aiming / holding / melee swing (only when upright on foot)
        const wid = pose.weaponId ?? 'fists';
        const swing = pose.attackAnim ?? 0;
        if (seatBlend < 0.5 && swimBlend < 0.5 && (pose.aiming || swing > 0 || wid !== 'fists')) {
          const aimPitch = pose.aiming ? -1.18 : wid !== 'fists' ? -0.48 : 0;
          const swingArc = swing > 0 ? Math.sin((1 - swing / 0.3) * Math.PI) * 1.25 : 0;
          const isTwoHand =
            wid === 'rifle' || wid === 'shotgun' || wid === 'sniper' || wid === 'rpg' || wid === 'minigun';
          const dominantIsLeftBone = facingFlipped;
          const weight = 1 - Math.max(seatBlend, swimBlend);

          if (dominantIsLeftBone) {
            lArmX = THREE.MathUtils.lerp(lArmX, aimPitch - swingArc, weight);
            lElbow = THREE.MathUtils.lerp(lElbow, pose.aiming ? -0.22 : -0.58, weight);
            lArmAbduct = THREE.MathUtils.lerp(lArmAbduct, 0.1, weight);
            if (isTwoHand || pose.aiming) {
              rArmX = THREE.MathUtils.lerp(rArmX, aimPitch * 0.88, weight);
              rArmY = THREE.MathUtils.lerp(rArmY, -0.34, weight);
              rElbow = THREE.MathUtils.lerp(rElbow, -0.48, weight);
            }
          } else {
            rArmX = THREE.MathUtils.lerp(rArmX, aimPitch - swingArc, weight);
            rElbow = THREE.MathUtils.lerp(rElbow, pose.aiming ? -0.22 : -0.58, weight);
            rArmAbduct = THREE.MathUtils.lerp(rArmAbduct, 0.1, weight);
            if (isTwoHand || pose.aiming) {
              lArmX = THREE.MathUtils.lerp(lArmX, aimPitch * 0.88, weight);
              lArmY = THREE.MathUtils.lerp(lArmY, 0.34, weight);
              lElbow = THREE.MathUtils.lerp(lElbow, -0.48, weight);
            }
          }
          if (swingArc > 0) {
            chestRotY += swingArc * 0.34 * weight * (dominantIsLeftBone ? -1 : 1);
          }
        }

        // Seated (bike / car / boat / cab) blend
        if (seatBlend > 0.001) {
          const steer = THREE.MathUtils.clamp((pose.steerAngle ?? 0) * 1.4, -0.55, 0.55);
          hipsY = THREE.MathUtils.lerp(hipsY, 0.50, seatBlend);
          hipsX = THREE.MathUtils.lerp(hipsX, 0, seatBlend);
          hipsZ = THREE.MathUtils.lerp(hipsZ, -0.05 * fwdSign, seatBlend);
          hipsRotY = THREE.MathUtils.lerp(hipsRotY, 0, seatBlend);
          hipsRotZ = THREE.MathUtils.lerp(hipsRotZ, 0, seatBlend);
          lThighX = THREE.MathUtils.lerp(lThighX, -1.16, seatBlend);
          rThighX = THREE.MathUtils.lerp(rThighX, -1.16, seatBlend);
          lShinX = THREE.MathUtils.lerp(lShinX, 1.20, seatBlend);
          rShinX = THREE.MathUtils.lerp(rShinX, 1.20, seatBlend);
          thighSpreadZ = THREE.MathUtils.lerp(thighSpreadZ, 0.10, seatBlend);
          spineRotX = THREE.MathUtils.lerp(spineRotX, 0.08, seatBlend);
          chestRotX = THREE.MathUtils.lerp(chestRotX, 0.06, seatBlend);
          spineRotY = THREE.MathUtils.lerp(spineRotY, 0, seatBlend);
          chestRotY = THREE.MathUtils.lerp(chestRotY, steer * 0.14, seatBlend);
          lArmX = THREE.MathUtils.lerp(lArmX, -0.94 + steer * 0.28 * fwdSign, seatBlend);
          rArmX = THREE.MathUtils.lerp(rArmX, -0.94 - steer * 0.28 * fwdSign, seatBlend);
          lArmY = THREE.MathUtils.lerp(lArmY, 0.08, seatBlend);
          rArmY = THREE.MathUtils.lerp(rArmY, -0.08, seatBlend);
          lArmAbduct = THREE.MathUtils.lerp(lArmAbduct, 0.12, seatBlend);
          rArmAbduct = THREE.MathUtils.lerp(rArmAbduct, 0.12, seatBlend);
          lElbow = THREE.MathUtils.lerp(lElbow, -0.44 - steer * 0.12 * fwdSign, seatBlend);
          rElbow = THREE.MathUtils.lerp(rElbow, -0.44 + steer * 0.12 * fwdSign, seatBlend);
          headRotY = THREE.MathUtils.lerp(headRotY, steer * 0.42, seatBlend);
          headRotX = THREE.MathUtils.lerp(headRotX, -0.06, seatBlend);
        }

        // Dodge roll tuck
        if (dodge > 0.01) {
          hipsY = 0.56;
          lThighX = -1.15;
          rThighX = -1.15;
          lShinX = 1.45;
          rShinX = 1.45;
          spineRotX = 0.45;
          lArmX = -0.85;
          rArmX = -0.85;
          lElbow = -1.1;
          rElbow = -1.1;
        } else if (pose.wingsuit) {
          // Spread-eagle wingsuit glide stance
          lArmX = -0.25;
          rArmX = -0.25;
          lArmAbduct = Math.max(0.95, relax + 0.35);
          rArmAbduct = Math.max(0.95, relax + 0.35);
          lElbow = -0.15;
          rElbow = -0.15;
          lThighX = 0.08;
          rThighX = 0.08;
          thighSpreadZ = 0.22;
          lShinX = 0.14;
          rShinX = 0.14;
          headRotX = -0.58;
        } else if (pose.standingBoard && seatBlend < 0.5) {
          // Athletic skateboard / hoverboard balance stance
          const bal = Math.sin(time * 5.2) * 0.08;
          hipsY = autoRig.restHipsY - 0.1 * autoRig.height;
          hipsRotY = 0.48 * fwdSign;
          lThighX = -0.34;
          rThighX = -0.34;
          thighSpreadZ = 0.16;
          lShinX = 0.56;
          rShinX = 0.56;
          lArmX = -0.18;
          rArmX = -0.18;
          lArmAbduct = 0.52 + bal;
          rArmAbduct = 0.52 - bal;
          lElbow = -0.32;
          rElbow = -0.32;
          spineRotX = 0.12;
          chestRotY = -0.38 * fwdSign;
        } else if (pose.emote && moveBlend < 0.25 && seatBlend < 0.25 && swimBlend < 0.25) {
          const et = pose.emoteTime ?? time;
          if (pose.emote === 'wave') {
            rArmX = -2.45;
            rArmAbduct = 0.45 + Math.sin(et * 9.5) * 0.28;
            rElbow = -0.65 - Math.sin(et * 9.5) * 0.22;
            headRotY = 0.16;
          } else if (pose.emote === 'celebrate') {
            const hop = Math.abs(Math.sin(et * 6.5));
            hipsY = autoRig.restHipsY + hop * 0.09;
            lArmX = -2.55;
            rArmX = -2.55;
            lArmAbduct = 0.42;
            rArmAbduct = 0.42;
            lElbow = -0.45 - hop * 0.3;
            rElbow = -0.45 - hop * 0.3;
            chestRotX = -0.12;
          } else if (pose.emote === 'flex') {
            lArmX = -1.35;
            rArmX = -1.35;
            lArmAbduct = 0.78;
            rArmAbduct = 0.78;
            lElbow = -1.65;
            rElbow = -1.65;
            chestRotX = -0.1;
            thighSpreadZ = 0.08;
          } else if (pose.emote === 'dance') {
            const beat = Math.sin(et * 8.2);
            const bounce = Math.abs(Math.cos(et * 8.2));
            hipsY = autoRig.restHipsY - (1 - bounce) * 0.08;
            hipsX = beat * 0.055;
            hipsRotZ = beat * 0.12;
            hipsRotY = beat * 0.22;
            chestRotY = -beat * 0.28;
            lArmX = -1.45 + beat * 0.75;
            rArmX = -1.45 - beat * 0.75;
            lArmAbduct = 0.55;
            rArmAbduct = 0.55;
            lElbow = -1.05;
            rElbow = -1.05;
            lThighX = -0.22 + beat * 0.22;
            rThighX = -0.22 - beat * 0.22;
            lShinX = 0.38;
            rShinX = 0.38;
            headRotY = beat * 0.2;
          }
        }

        // Apply transforms to the 15-bone skeleton (Euler 'XYZ': Rz applied first to relax A/T-pose, then Ry, then Rx).
        const hips = bones[BONE_HIPS];
        hips.position.set(hipsX, hipsY, hipsZ);
        hips.rotation.set(0, hipsRotY, hipsRotZ, 'XYZ');

        bones[BONE_SPINE].rotation.set(spineRotX * fwdSign, spineRotY, 0, 'XYZ');
        bones[BONE_CHEST].rotation.set(chestRotX * fwdSign, chestRotY, 0, 'XYZ');
        bones[BONE_NECK].rotation.set(headRotX * 0.35 * fwdSign, headRotY * 0.35, 0, 'XYZ');
        bones[BONE_HEAD].rotation.set(headRotX * 0.65 * fwdSign, headRotY * 0.65, 0, 'XYZ');

        bones[BONE_L_THIGH].rotation.set(lThighX * fwdSign, 0, thighSpreadZ, 'XYZ');
        bones[BONE_R_THIGH].rotation.set(rThighX * fwdSign, 0, -thighSpreadZ, 'XYZ');
        bones[BONE_L_SHIN].rotation.set(lShinX * fwdSign, 0, 0, 'XYZ');
        bones[BONE_R_SHIN].rotation.set(rShinX * fwdSign, 0, 0, 'XYZ');

        bones[BONE_L_UPPER_ARM].rotation.set(lArmX * fwdSign, lArmY * fwdSign, -relax + lArmAbduct, 'XYZ');
        bones[BONE_R_UPPER_ARM].rotation.set(rArmX * fwdSign, rArmY * fwdSign, relax - rArmAbduct, 'XYZ');

        _tmpQuat.setFromAxisAngle(autoRig.leftElbowAxis, lElbow * fwdSign);
        bones[BONE_L_FOREARM].quaternion.copy(_tmpQuat);
        _tmpQuat.setFromAxisAngle(autoRig.rightElbowAxis, rElbow * fwdSign);
        bones[BONE_R_FOREARM].quaternion.copy(_tmpQuat);

        // Motion pivot handles world-space swim pitch, dodge roll, and smooth turning lean.
        motionPivot.position.y = THREE.MathUtils.damp(
          motionPivot.position.y,
          swimBlend * Math.sin(time * 3.1) * 0.035 + (dodge > 0.01 ? 0.32 : 0),
          12,
          safeDt,
        );
        const targetPivotX =
          dodge > 0.01
            ? dodge * Math.PI * 2
            : pose.wingsuit
              ? 1.18
              : swimBlend * (0.12 + 0.82 * moveBlend);
        motionPivot.rotation.x =
          dodge > 0.01
            ? targetPivotX
            : THREE.MathUtils.damp(motionPivot.rotation.x, targetPivotX, 10, safeDt);
        motionPivot.rotation.y = THREE.MathUtils.damp(
          motionPivot.rotation.y,
          pose.standingBoard ? 0.35 : 0,
          12,
          safeDt,
        );
        motionPivot.rotation.z = THREE.MathUtils.damp(
          motionPivot.rotation.z,
          turnLean * (seatBlend > 0.5 ? 0.35 : 0.65),
          10,
          safeDt,
        );
        motionPivot.scale.set(1, 1, 1);

        syncCustomWeapon(pose, safeDt);
        return;
      }

      // Tier 3: Ultra-smooth non-jerky locomotion fallback for non-humanoid static props
      if (pose.seated) {
        motionPivot.position.y = THREE.MathUtils.damp(motionPivot.position.y, -0.18, 12, safeDt);
        motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, -0.06, 12, safeDt);
        motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, 0, 12, safeDt);
        motionPivot.rotation.y = THREE.MathUtils.damp(motionPivot.rotation.y, 0, 12, safeDt);
        motionPivot.scale.y = THREE.MathUtils.damp(motionPivot.scale.y, 0.92, 12, safeDt);
        syncCustomWeapon(pose, safeDt);
        return;
      }

      const breath = Math.sin(time * 2.1);
      const stepBob = Math.abs(Math.sin(gaitPhase)) * (0.025 + sprintBlend * 0.02) * moveBlend;
      const fwdLean = swimBlend * (0.12 + 0.78 * moveBlend) + crouchBlend * 0.16 + moveBlend * (0.04 + sprintBlend * 0.08);
      motionPivot.position.y = THREE.MathUtils.damp(
        motionPivot.position.y,
        -crouchBlend * 0.22 + stepBob + breath * 0.008 * (1 - moveBlend) + airBlend * 0.04,
        12,
        safeDt,
      );
      motionPivot.rotation.x = THREE.MathUtils.damp(motionPivot.rotation.x, fwdLean, 10, safeDt);
      motionPivot.rotation.z = THREE.MathUtils.damp(motionPivot.rotation.z, turnLean * 0.55, 10, safeDt);
      motionPivot.rotation.y = THREE.MathUtils.damp(motionPivot.rotation.y, 0, 10, safeDt);
      motionPivot.scale.y = THREE.MathUtils.damp(
        motionPivot.scale.y,
        1 - crouchBlend * 0.16 + breath * 0.008 * (1 - moveBlend),
        10,
        safeDt,
      );
      syncCustomWeapon(pose, safeDt);
    },
    dispose: () => {
      mixer?.stopAllAction();
      autoRig?.skeleton.dispose();
      const disposedMats = new Set<THREE.Material>();
      wrapper.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          }
        }
      });
      for (const tex of ownedTextures) {
        tex.dispose();
      }
      for (const url of objectUrls) {
        URL.revokeObjectURL(url);
      }
    },
  };

  return result;
}

export interface LoadedCustomVehicle {
  group: THREE.Group;
  fileName: string;
  flipFacing: () => boolean;
  setFlipped: (flipped: boolean) => void;
  isFlipped: () => boolean;
  dispose: () => void;
}

export async function loadCustomVehicleMesh(
  input: File | File[],
  targetLength: number,
  targetWidth: number,
  targetHeight = 1.65,
): Promise<LoadedCustomVehicle> {
  const files = Array.isArray(input) ? input : [input];
  const modelFile = files.find((f) => /\.(glb|gltf|fbx|obj)$/i.test(f.name)) ?? files[0];
  if (!modelFile) throw new Error('No 3D vehicle file selected');

  const mtlFile = files.find((f) => /\.mtl$/i.test(f.name)) ?? null;
  const imageFiles = files.filter((f) => isImageFile(f.name));
  const companionFiles = files.filter((f) => f !== modelFile);

  const objectUrls: string[] = [];
  const ownedTextures: THREE.Texture[] = [];
  const fileUrlMap = new Map<string, string>();
  for (const cf of companionFiles) {
    const url = URL.createObjectURL(cf);
    objectUrls.push(url);
    fileUrlMap.set(baseNameLower(cf.name), url);
  }

  const manager = new THREE.LoadingManager();
  manager.onError = () => {};
  manager.setURLModifier((url) => {
    if (url.startsWith('blob:') || url.startsWith('data:')) return url;
    return fileUrlMap.get(baseNameLower(url)) ?? url;
  });

  const lower = modelFile.name.toLowerCase();
  const buffer = await modelFile.arrayBuffer();
  let model: THREE.Group;

  if (lower.endsWith('.fbx')) {
    model = new FBXLoader(manager).parse(buffer, '');
  } else if (lower.endsWith('.obj')) {
    const objLoader = new OBJLoader(manager);
    const hasMtl = Boolean(mtlFile);
    if (mtlFile) {
      const mtlText = await mtlFile.text();
      const materials = new MTLLoader(manager).parse(mtlText, '');
      materials.preload();
      objLoader.setMaterials(materials);
    }
    let fallbackColor: THREE.Texture | null = null;
    if (!hasMtl && imageFiles.length > 0) {
      const ci = pickPrimaryColorImage(imageFiles);
      if (ci) {
        try {
          fallbackColor = await loadTextureFromFile(ci, true, objectUrls, ownedTextures);
        } catch {
          fallbackColor = null;
        }
      }
    }
    model = objLoader.parse(new TextDecoder().decode(buffer));
    model.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (!obj.geometry?.getAttribute('normal')) obj.geometry?.computeVertexNormals();
      const hasVc = Boolean(obj.geometry?.getAttribute('color'));
      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map((m) => convertObjMaterialToPbr(m, hasVc, hasMtl, fallbackColor, null).material);
      } else if (obj.material) {
        obj.material = convertObjMaterialToPbr(obj.material, hasVc, hasMtl, fallbackColor, null).material;
      }
    });
  } else {
    const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
      new GLTFLoader(manager).parse(buffer, '', (res) => resolve({ scene: res.scene }), reject);
    });
    model = gltf.scene;
  }

  model.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // Normalize & align longest horizontal axis to +Z (vehicle forward)
  model.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  if (rawSize.z > 0.001 && rawSize.y > 0.001 && rawSize.z < rawSize.y * 0.55 && rawSize.x > rawSize.y * 1.1) {
    model.rotation.x -= Math.PI / 2;
    model.updateMatrixWorld(true);
  }
  const box1 = new THREE.Box3().setFromObject(model);
  const size1 = new THREE.Vector3();
  box1.getSize(size1);
  if (size1.x > size1.z * 1.25 && targetLength >= targetWidth * 1.15) {
    model.rotateOnWorldAxis(_upAxis, Math.PI / 2);
    model.updateMatrixWorld(true);
  }
  const box2 = new THREE.Box3().setFromObject(model);
  const size2 = new THREE.Vector3();
  box2.getSize(size2);
  const sx = targetWidth / Math.max(0.01, size2.x);
  const sy = targetHeight / Math.max(0.01, size2.y);
  const sz = targetLength / Math.max(0.01, size2.z);
  const uniformScale = Math.min(sz, Math.max(Math.min(sx, sy) * 1.25, sz * 0.72));
  model.scale.multiplyScalar(uniformScale);
  model.updateMatrixWorld(true);

  const box3 = new THREE.Box3().setFromObject(model);
  const center3 = new THREE.Vector3();
  box3.getCenter(center3);
  model.position.x -= center3.x;
  model.position.z -= center3.z;
  model.position.y -= box3.min.y;

  const group = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.add(model);
  group.add(pivot);
  let flipped = false;

  return {
    group,
    fileName: modelFile.name,
    flipFacing: () => {
      flipped = !flipped;
      pivot.rotation.y = flipped ? Math.PI : 0;
      return flipped;
    },
    setFlipped: (f: boolean) => {
      flipped = f;
      pivot.rotation.y = flipped ? Math.PI : 0;
    },
    isFlipped: () => flipped,
    dispose: () => {
      const disposedMats = new Set<THREE.Material>();
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          }
        }
      });
      for (const tex of ownedTextures) tex.dispose();
      for (const url of objectUrls) URL.revokeObjectURL(url);
    },
  };
}
