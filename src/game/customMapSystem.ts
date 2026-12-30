import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { VEHICLE_SPECS } from './data';
import {
  baseNameLower,
  convertObjMaterialToPbr,
  isImageFile,
  loadTextureFromFile,
  pickNormalImage,
  pickPrimaryColorImage,
} from './glbLoader';
import { createVehicleMesh } from './models';
import { ProceduralTextureSet } from './textures';
import type { CustomMapHudState, CustomMapSettings, VehicleKind } from './types';
import type { WorldVehicle } from './world';

export const DEFAULT_CUSTOM_MAP_SETTINGS: CustomMapSettings = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  offsetZ: 0,
  rotationDeg: 0,
  flipZUp: false,
  hideDefaultCity: true,
  autoCollision: true,
};

export const DEFAULT_CUSTOM_MAP_HUD: CustomMapHudState = {
  active: false,
  loading: false,
  fileName: null,
  meshCount: 0,
  triangleCount: 0,
  widthM: 0,
  depthM: 0,
  settings: { ...DEFAULT_CUSTOM_MAP_SETTINGS },
  error: null,
  savedLocally: false,
};

export interface CustomMapBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  spawnX: number;
  spawnY: number;
  spawnZ: number;
}

const GRID_RES = 72;
const _raycaster = new THREE.Raycaster();
const _rayOrigin = new THREE.Vector3();
const _rayDown = new THREE.Vector3(0, -1, 0);
const _rayHoriz = new THREE.Vector3();
const _tmpBox = new THREE.Box3();
const _tmpSize = new THREE.Vector3();
const _hits: THREE.Intersection[] = [];
const _queryBuf: THREE.Mesh[] = [];
const _querySeen = new Set<number>();

const HORIZ_DIRS: Array<[number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [0.7071, 0.7071],
  [-0.7071, 0.7071],
  [0.7071, -0.7071],
  [-0.7071, -0.7071],
];

const FLEET_KINDS: VehicleKind[] = [
  'pegassi',
  'thar_4x4',
  'superbike',
  'patrol',
  'truck',
  'helicopter',
];

function isModelFile(name: string): boolean {
  return /\.(glb|gltf|fbx|obj)$/i.test(name);
}

export class CustomMapSystem {
  public readonly root = new THREE.Group();
  private readonly mapContainer = new THREE.Group();
  private readonly fleetGroup = new THREE.Group();
  private readonly textures: ProceduralTextureSet;

  private rawRoot: THREE.Object3D | null = null;
  private rawBaseScale = 1;
  private rawCenter = new THREE.Vector3();
  private rawMinY = 0;
  private ownedTextures: THREE.Texture[] = [];

  private settings: CustomMapSettings = { ...DEFAULT_CUSTOM_MAP_SETTINGS };
  private fileName: string | null = null;
  private loading = false;
  private error: string | null = null;
  private savedLocally = false;
  private meshCount = 0;
  private triangleCount = 0;

  private meshes: THREE.Mesh[] = [];
  private cells: THREE.Mesh[][] = [];
  private cellMinX = -100;
  private cellMinZ = -100;
  private cellSizeX = 4;
  private cellSizeZ = 4;

  private bounds: CustomMapBounds = {
    minX: -120,
    maxX: 120,
    minY: 0,
    maxY: 40,
    minZ: -120,
    maxZ: 120,
    spawnX: 0,
    spawnY: 0.2,
    spawnZ: 0,
  };

  private vehicles: WorldVehicle[] = [];
  private hintY: number | undefined = undefined;
  private heightCacheKey = '';
  private heightCacheVal: number | null = null;

  // Game Creator 3D Visual FX Rig (holographic spawn beacon, orbiting rings, atmospheric motes)
  private readonly fxGroup = new THREE.Group();
  private readonly spawnBeaconGroup = new THREE.Group();
  private readonly spawnRingOuter: THREE.Mesh;
  private readonly spawnRingInner: THREE.Mesh;
  private readonly spawnCrystal: THREE.Mesh;
  private readonly fxMotes: THREE.Points;
  private readonly fxMoteGeo: THREE.BufferGeometry;
  private readonly fxMoteMat: THREE.PointsMaterial;
  private readonly fxMoteBase = new Float32Array(72 * 3);

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet) {
    this.textures = textures;
    this.root.name = 'CustomMapSystemRoot';

    // Build sculpted holographic spawn pedestal & floating directional crystal
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.28,
      metalness: 0.8,
      envMapIntensity: 1.3,
    });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.95, 0.16, 32), padMat);
    pad.position.y = 0.08;
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.45, 7.5, 24, 1, true), beamMat);
    beam.position.y = 3.8;
    this.spawnRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.06, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9 }),
    );
    this.spawnRingOuter.rotation.x = Math.PI / 2;
    this.spawnRingOuter.position.y = 0.22;

    this.spawnRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.045, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 }),
    );
    this.spawnRingInner.rotation.x = Math.PI / 2;
    this.spawnRingInner.position.y = 0.38;

    this.spawnCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.2,
        roughness: 0.18,
        metalness: 0.8,
      }),
    );
    this.spawnCrystal.position.y = 3.2;
    this.spawnBeaconGroup.add(pad, beam, this.spawnRingOuter, this.spawnRingInner, this.spawnCrystal);
    this.fxGroup.add(this.spawnBeaconGroup);

    // Ambient floating atmospheric motes across custom map world
    const mPos = new Float32Array(72 * 3);
    for (let i = 0; i < 72; i++) {
      const rx = (Math.random() - 0.5) * 70;
      const ry = 1.2 + Math.random() * 14;
      const rz = (Math.random() - 0.5) * 70;
      this.fxMoteBase[i * 3] = rx;
      this.fxMoteBase[i * 3 + 1] = ry;
      this.fxMoteBase[i * 3 + 2] = rz;
      mPos[i * 3] = rx;
      mPos[i * 3 + 1] = ry;
      mPos[i * 3 + 2] = rz;
    }
    this.fxMoteGeo = new THREE.BufferGeometry();
    this.fxMoteGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    this.fxMoteMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.42,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.fxMotes = new THREE.Points(this.fxMoteGeo, this.fxMoteMat);
    this.fxMotes.frustumCulled = false;
    this.fxGroup.add(this.fxMotes);

    this.root.add(this.mapContainer, this.fleetGroup, this.fxGroup);
    this.root.visible = false;
    scene.add(this.root);
  }

  public isActive(): boolean {
    return this.rawRoot !== null;
  }

  public isReplacingCity(): boolean {
    return this.rawRoot !== null && this.settings.hideDefaultCity;
  }

  public setVisible(visible: boolean): void {
    this.root.visible = visible && this.rawRoot !== null;
  }

  public setHintY(y: number | undefined): void {
    this.hintY = y;
  }

  public setSavedLocally(saved: boolean): void {
    this.savedLocally = saved;
  }

  public getSettings(): CustomMapSettings {
    return { ...this.settings };
  }

  public getBounds(): CustomMapBounds {
    return { ...this.bounds };
  }

  public getVehicles(): WorldVehicle[] {
    return this.vehicles;
  }

  public getHudState(): CustomMapHudState {
    return {
      active: this.rawRoot !== null,
      loading: this.loading,
      fileName: this.fileName,
      meshCount: this.meshCount,
      triangleCount: this.triangleCount,
      widthM: this.rawRoot ? Math.round(this.bounds.maxX - this.bounds.minX) : 0,
      depthM: this.rawRoot ? Math.round(this.bounds.maxZ - this.bounds.minZ) : 0,
      settings: { ...this.settings },
      error: this.error,
      savedLocally: this.savedLocally,
    };
  }

  public async loadFromFiles(
    input: File | File[],
    initialSettings?: Partial<CustomMapSettings>,
    onApplyCustomVehicle?: (v: WorldVehicle) => void,
  ): Promise<{ ok: boolean; error?: string; fileName?: string; files?: File[] }> {
    const files = Array.isArray(input) ? input : [input];
    const primary =
      files.find((f) => /\.glb$/i.test(f.name)) ??
      files.find((f) => /\.gltf$/i.test(f.name)) ??
      files.find((f) => /\.fbx$/i.test(f.name)) ??
      files.find((f) => /\.obj$/i.test(f.name)) ??
      files.find((f) => isModelFile(f.name));

    if (!primary) {
      this.error = 'Please pick a .glb, .gltf, .fbx, or .obj 3D map file.';
      return { ok: false, error: this.error };
    }

    this.loading = true;
    this.error = null;
    const objectUrls: string[] = [];
    const newOwnedTextures: THREE.Texture[] = [];

    try {
      const fileMap = new Map<string, string>();
      for (const f of files) {
        const url = URL.createObjectURL(f);
        objectUrls.push(url);
        fileMap.set(baseNameLower(f.name), url);
      }

      const manager = new THREE.LoadingManager();
      manager.setURLModifier((rawUrl) => {
        if (rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) return rawUrl;
        const key = baseNameLower(rawUrl);
        return fileMap.get(key) ?? rawUrl;
      });

      const lowerName = primary.name.toLowerCase();
      let loadedObj: THREE.Object3D;

      if (lowerName.endsWith('.glb') || lowerName.endsWith('.gltf')) {
        const loader = new GLTFLoader(manager);
        const buf = await primary.arrayBuffer();
        const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
          loader.parse(buf, '', resolve, reject);
        });
        loadedObj = gltf.scene;
      } else if (lowerName.endsWith('.fbx')) {
        const loader = new FBXLoader(manager);
        const buf = await primary.arrayBuffer();
        loadedObj = loader.parse(buf, '');
      } else {
        // OBJ (+ optional MTL + companion textures)
        const mtlFile = files.find((f) => /\.mtl$/i.test(f.name)) ?? null;
        const imgFiles = files.filter((f) => isImageFile(f.name));
        let fallbackColor: THREE.Texture | null = null;
        let fallbackNormal: THREE.Texture | null = null;
        const primaryImg = pickPrimaryColorImage(imgFiles);
        const normalImg = pickNormalImage(imgFiles);
        if (primaryImg) {
          fallbackColor = await loadTextureFromFile(primaryImg, true, objectUrls, newOwnedTextures);
        }
        if (normalImg) {
          fallbackNormal = await loadTextureFromFile(normalImg, false, objectUrls, newOwnedTextures);
        }

        const objLoader = new OBJLoader(manager);
        if (mtlFile) {
          const mtlLoader = new MTLLoader(manager);
          const mtlText = await mtlFile.text();
          const creator = mtlLoader.parse(mtlText, '');
          creator.preload();
          objLoader.setMaterials(creator);
        }
        const objText = await primary.text();
        loadedObj = objLoader.parse(objText);
        loadedObj.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          const hasVC = Boolean(mesh.geometry?.attributes?.color);
          const convert = (m: THREE.Material) => {
            const res = convertObjMaterialToPbr(m, hasVC, Boolean(mtlFile), fallbackColor, fallbackNormal);
            res.material.side = THREE.DoubleSide;
            m.dispose();
            return res.material;
          };
          if (Array.isArray(mesh.material)) mesh.material = mesh.material.map(convert);
          else if (mesh.material) mesh.material = convert(mesh.material);
        });
      }

      // Compute raw mesh stats & fix color spaces / normals / shadow flags
      let mCount = 0;
      let tCount = 0;
      loadedObj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;
        const pos = mesh.geometry.attributes?.position;
        if (!pos || pos.count === 0) return;
        mCount++;
        const idx = mesh.geometry.index;
        tCount += idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
        if (!mesh.geometry.attributes.normal) {
          mesh.geometry.computeVertexNormals();
        }
        mesh.geometry.computeBoundingBox();
        mesh.geometry.computeBoundingSphere();
        const gb = mesh.geometry.boundingBox;
        const isThin = gb
          ? Math.min(gb.max.x - gb.min.x, gb.max.y - gb.min.y, gb.max.z - gb.min.z) < 0.08
          : false;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m) continue;
          const sm = m as THREE.MeshStandardMaterial;
          if (sm.map) sm.map.colorSpace = THREE.SRGBColorSpace;
          if (sm.emissiveMap) sm.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          if (isThin && !sm.transparent) sm.side = THREE.DoubleSide;
          // Auto PBR sheen & lighting polish so blocky/flat imported assets pop in 3D
          if (typeof sm.roughness === 'number') {
            if (!sm.roughnessMap && sm.roughness > 0.86) sm.roughness = 0.66;
            sm.envMapIntensity = Math.max(sm.envMapIntensity ?? 1, 1.18);
          }
          const mName = `${mesh.name} ${sm.name ?? ''}`.toLowerCase();
          if (/neon|lamp|light|emiss|glow|sign/.test(mName) && sm.color) {
            sm.emissive?.copy(sm.color);
            sm.emissiveIntensity = Math.max(sm.emissiveIntensity ?? 0, 1.15);
          }
        }
      });

      if (mCount === 0) {
        this.error = 'No 3D meshes found in this file.';
        this.loading = false;
        return { ok: false, error: this.error };
      }

      // Shadow casting capped on huge multi-hundred-mesh cities to preserve mobile FPS
      const allowCast = mCount <= 220;
      loadedObj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.receiveShadow = true;
        mesh.castShadow = allowCast;
      });

      // Clear any previous loaded map
      this.clearMapGeometryOnly();

      this.rawRoot = loadedObj;
      this.ownedTextures = newOwnedTextures;
      this.fileName = primary.name;
      this.meshCount = mCount;
      this.triangleCount = tCount;
      this.settings = { ...DEFAULT_CUSTOM_MAP_SETTINGS, ...(initialSettings ?? {}) };

      // Measure raw unrotated bounds to compute sensible auto-normalization factor
      loadedObj.updateMatrixWorld(true);
      _tmpBox.setFromObject(loadedObj);
      _tmpBox.getSize(_tmpSize);
      const maxHoriz = Math.max(_tmpSize.x, _tmpSize.z, 0.01);
      if (maxHoriz < 25) this.rawBaseScale = 160 / maxHoriz;
      else if (maxHoriz > 1200) this.rawBaseScale = 480 / maxHoriz;
      else this.rawBaseScale = 1;

      this.mapContainer.add(loadedObj);
      this.applyTransformAndIndex(onApplyCustomVehicle);
      this.root.visible = true;
      this.loading = false;
      this.error = null;
      return { ok: true, fileName: primary.name, files };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/draco/i.test(msg)) {
        this.error = 'Draco-compressed GLB is unsupported offline. Re-export from Blender with Compression OFF.';
      } else {
        this.error = `Could not load 3D map: ${msg.slice(0, 120)}`;
      }
      for (const t of newOwnedTextures) t.dispose();
      this.loading = false;
      return { ok: false, error: this.error };
    } finally {
      // Wait a tick before revoking object URLs so Image elements decode safely
      setTimeout(() => {
        for (const u of objectUrls) {
          try {
            URL.revokeObjectURL(u);
          } catch {
            // ignore
          }
        }
      }, 4000);
    }
  }

  public updateSettings(
    patch: Partial<CustomMapSettings>,
    onApplyCustomVehicle?: (v: WorldVehicle) => void,
  ): void {
    const prev = this.settings;
    this.settings = {
      ...prev,
      ...patch,
      scale: THREE.MathUtils.clamp(patch.scale ?? prev.scale, 0.1, 6),
      offsetY: THREE.MathUtils.clamp(patch.offsetY ?? prev.offsetY, -60, 80),
      rotationDeg: ((patch.rotationDeg ?? prev.rotationDeg) % 360 + 360) % 360,
    };
    if (!this.rawRoot) return;
    const transformChanged =
      prev.scale !== this.settings.scale ||
      prev.offsetX !== this.settings.offsetX ||
      prev.offsetY !== this.settings.offsetY ||
      prev.offsetZ !== this.settings.offsetZ ||
      prev.rotationDeg !== this.settings.rotationDeg ||
      prev.flipZUp !== this.settings.flipZUp;
    if (transformChanged) {
      this.applyTransformAndIndex(onApplyCustomVehicle);
    } else if (prev.hideDefaultCity !== this.settings.hideDefaultCity) {
      this.syncStarterFleet(onApplyCustomVehicle);
    }
  }

  private applyTransformAndIndex(onApplyCustomVehicle?: (v: WorldVehicle) => void): void {
    if (!this.rawRoot) return;
    const s = this.settings;

    // Reset transform to compute clean centered base with optional Z-up flip
    this.rawRoot.position.set(0, 0, 0);
    this.rawRoot.rotation.set(s.flipZUp ? -Math.PI / 2 : 0, 0, 0);
    this.rawRoot.scale.setScalar(1);
    this.rawRoot.updateMatrixWorld(true);
    _tmpBox.setFromObject(this.rawRoot);
    _tmpBox.getCenter(this.rawCenter);
    this.rawMinY = _tmpBox.min.y;

    // Position inside container centered at (0, 0, 0) on XZ with base at Y = 0
    this.rawRoot.position.set(-this.rawCenter.x, -this.rawMinY, -this.rawCenter.z);

    const totalScale = this.rawBaseScale * s.scale;
    this.mapContainer.scale.setScalar(totalScale);
    this.mapContainer.rotation.set(0, THREE.MathUtils.degToRad(s.rotationDeg), 0);
    this.mapContainer.position.set(s.offsetX, s.offsetY, s.offsetZ);
    this.mapContainer.updateMatrixWorld(true);

    // Measure final world bounds & collect raycastable meshes
    _tmpBox.setFromObject(this.mapContainer);
    this.bounds.minX = _tmpBox.min.x;
    this.bounds.maxX = _tmpBox.max.x;
    this.bounds.minY = _tmpBox.min.y;
    this.bounds.maxY = _tmpBox.max.y;
    this.bounds.minZ = _tmpBox.min.z;
    this.bounds.maxZ = _tmpBox.max.z;

    this.meshes = [];
    this.mapContainer.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      const pos = mesh.geometry.attributes?.position;
      if (!pos || pos.count === 0) return;
      this.meshes.push(mesh);
    });

    // Build 2D spatial grid for O(1) cell lookup during height & wall raycasts
    const pad = 2;
    this.cellMinX = this.bounds.minX - pad;
    this.cellMinZ = this.bounds.minZ - pad;
    const spanX = Math.max(4, this.bounds.maxX - this.bounds.minX + pad * 2);
    const spanZ = Math.max(4, this.bounds.maxZ - this.bounds.minZ + pad * 2);
    this.cellSizeX = spanX / GRID_RES;
    this.cellSizeZ = spanZ / GRID_RES;
    this.cells = new Array<THREE.Mesh[]>(GRID_RES * GRID_RES);
    for (let i = 0; i < this.cells.length; i++) this.cells[i] = [];

    for (let i = 0; i < this.meshes.length; i++) {
      const mesh = this.meshes[i];
      _tmpBox.setFromObject(mesh);
      const x0 = THREE.MathUtils.clamp(Math.floor((_tmpBox.min.x - this.cellMinX) / this.cellSizeX), 0, GRID_RES - 1);
      const x1 = THREE.MathUtils.clamp(Math.floor((_tmpBox.max.x - this.cellMinX) / this.cellSizeX), 0, GRID_RES - 1);
      const z0 = THREE.MathUtils.clamp(Math.floor((_tmpBox.min.z - this.cellMinZ) / this.cellSizeZ), 0, GRID_RES - 1);
      const z1 = THREE.MathUtils.clamp(Math.floor((_tmpBox.max.z - this.cellMinZ) / this.cellSizeZ), 0, GRID_RES - 1);
      for (let gz = z0; gz <= z1; gz++) {
        const row = gz * GRID_RES;
        for (let gx = x0; gx <= x1; gx++) {
          this.cells[row + gx].push(mesh);
        }
      }
    }

    this.heightCacheKey = '';
    this.heightCacheVal = null;

    // Pick a clean flat open spawn point near center
    this.computeSafeSpawn();
    this.spawnBeaconGroup.position.set(this.bounds.spawnX, this.bounds.spawnY + 0.02, this.bounds.spawnZ);
    this.fxMotes.position.set(this.bounds.spawnX, this.bounds.spawnY, this.bounds.spawnZ);
    this.syncStarterFleet(onApplyCustomVehicle);
  }

  public update(elapsed: number): void {
    if (!this.rawRoot || !this.root.visible) return;
    this.spawnRingOuter.rotation.z = elapsed * 0.9;
    this.spawnRingInner.rotation.z = -elapsed * 1.4;
    this.spawnCrystal.rotation.y = elapsed * 1.6;
    this.spawnCrystal.position.y = 3.15 + Math.sin(elapsed * 2.2) * 0.25;
    const pos = this.fxMoteGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < 72; i++) {
      const bx = this.fxMoteBase[i * 3];
      const by = this.fxMoteBase[i * 3 + 1];
      const bz = this.fxMoteBase[i * 3 + 2];
      pos.setXYZ(
        i,
        bx + Math.sin(elapsed * 0.6 + i) * 1.2,
        ((by + elapsed * 0.55) % 14) + 0.6,
        bz + Math.cos(elapsed * 0.5 + i * 0.7) * 1.2,
      );
    }
    pos.needsUpdate = true;
  }

  private gatherCellMeshes(x: number, z: number, radius: number): THREE.Mesh[] {
    _queryBuf.length = 0;
    if (this.cells.length === 0) return _queryBuf;
    const x0 = Math.floor((x - radius - this.cellMinX) / this.cellSizeX);
    const x1 = Math.floor((x + radius - this.cellMinX) / this.cellSizeX);
    const z0 = Math.floor((z - radius - this.cellMinZ) / this.cellSizeZ);
    const z1 = Math.floor((z + radius - this.cellMinZ) / this.cellSizeZ);
    if (x1 < 0 || x0 >= GRID_RES || z1 < 0 || z0 >= GRID_RES) return _queryBuf;

    const cx0 = Math.max(0, x0);
    const cx1 = Math.min(GRID_RES - 1, x1);
    const cz0 = Math.max(0, z0);
    const cz1 = Math.min(GRID_RES - 1, z1);

    if (cx0 === cx1 && cz0 === cz1) {
      return this.cells[cz0 * GRID_RES + cx0];
    }

    _querySeen.clear();
    for (let gz = cz0; gz <= cz1; gz++) {
      const row = gz * GRID_RES;
      for (let gx = cx0; gx <= cx1; gx++) {
        const list = this.cells[row + gx];
        for (let i = 0; i < list.length; i++) {
          const m = list[i];
          if (!_querySeen.has(m.id)) {
            _querySeen.add(m.id);
            _queryBuf.push(m);
          }
        }
      }
    }
    return _queryBuf;
  }

  public getHeightIfHit(x: number, z: number, overrideHintY?: number): number | null {
    if (!this.rawRoot) return null;
    const hy = overrideHintY !== undefined ? overrideHintY : this.hintY;
    const qx = Math.round(x * 4);
    const qz = Math.round(z * 4);
    const qh = hy !== undefined ? Math.round(hy * 2) : 99999;
    const key = `${qx},${qz},${qh}`;
    if (key === this.heightCacheKey) return this.heightCacheVal;

    const gx = Math.floor((x - this.cellMinX) / this.cellSizeX);
    const gz = Math.floor((z - this.cellMinZ) / this.cellSizeZ);
    if (gx < 0 || gx >= GRID_RES || gz < 0 || gz >= GRID_RES) {
      this.heightCacheKey = key;
      this.heightCacheVal = null;
      return null;
    }
    const candidates = this.cells[gz * GRID_RES + gx];
    if (!candidates || candidates.length === 0) {
      this.heightCacheKey = key;
      this.heightCacheVal = null;
      return null;
    }

    const topOrigin = this.bounds.maxY + 8;
    const startY = hy !== undefined ? Math.min(topOrigin, hy + 1.85) : topOrigin;
    _rayOrigin.set(x, startY, z);
    _raycaster.set(_rayOrigin, _rayDown);
    _raycaster.near = 0.05;
    _raycaster.far = startY - this.bounds.minY + 18;
    _hits.length = 0;
    _raycaster.intersectObjects(candidates, false, _hits);

    let result: number | null = _hits.length > 0 ? _hits[0].point.y : null;

    // Fallback from sky top if player dipped below the floor or hint was beneath terrain
    if (result === null && hy !== undefined && startY < topOrigin - 1) {
      _rayOrigin.set(x, topOrigin, z);
      _raycaster.set(_rayOrigin, _rayDown);
      _raycaster.far = topOrigin - this.bounds.minY + 18;
      _hits.length = 0;
      _raycaster.intersectObjects(candidates, false, _hits);
      if (_hits.length > 0) result = _hits[0].point.y;
    }

    this.heightCacheKey = key;
    this.heightCacheVal = result;
    return result;
  }

  public getHeight(x: number, z: number, overrideHintY?: number): number {
    const hit = this.getHeightIfHit(x, z, overrideHintY);
    if (hit !== null) return hit;
    return this.bounds.minY;
  }

  public resolveHorizontal(
    nx: number,
    nz: number,
    radius: number,
    curY: number,
  ): { x: number; z: number; hit: boolean } {
    if (!this.rawRoot || !this.settings.autoCollision) {
      return { x: nx, z: nz, hit: false };
    }
    const candidates = this.gatherCellMeshes(nx, nz, radius + 0.5);
    if (candidates.length === 0) return { x: nx, z: nz, hit: false };

    let outX = nx;
    let outZ = nz;
    let hit = false;
    const probeY = curY + 0.95;
    const probeDist = radius + 0.24;

    // Two light passes allow smooth sliding into corners
    for (let pass = 0; pass < 2; pass++) {
      let passHit = false;
      for (let d = 0; d < HORIZ_DIRS.length; d++) {
        const dx = HORIZ_DIRS[d][0];
        const dz = HORIZ_DIRS[d][1];
        _rayOrigin.set(outX, probeY, outZ);
        _rayHoriz.set(dx, 0, dz);
        _raycaster.set(_rayOrigin, _rayHoriz);
        _raycaster.near = 0.02;
        _raycaster.far = probeDist;
        _hits.length = 0;
        _raycaster.intersectObjects(candidates, false, _hits);
        if (_hits.length > 0 && _hits[0].distance < radius) {
          const push = radius - _hits[0].distance + 0.01;
          outX -= dx * push;
          outZ -= dz * push;
          hit = true;
          passHit = true;
        }
      }
      if (!passHit) break;
    }
    return { x: outX, z: outZ, hit };
  }

  private computeSafeSpawn(): void {
    const cx = (this.bounds.minX + this.bounds.maxX) * 0.5;
    const cz = (this.bounds.minZ + this.bounds.maxZ) * 0.5;
    const maxR = Math.min(80, Math.max(this.bounds.maxX - this.bounds.minX, this.bounds.maxZ - this.bounds.minZ) * 0.35);

    let bestX = cx;
    let bestZ = cz;
    let bestY = this.bounds.minY;
    let bestScore = Infinity;

    for (let ring = 0; ring <= 8; ring++) {
      const r = (ring / 8) * maxR;
      const steps = ring === 0 ? 1 : 10;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const tx = cx + Math.cos(a) * r;
        const tz = cz + Math.sin(a) * r;
        const h = this.getHeightIfHit(tx, tz, undefined);
        if (h === null) continue;
        // Prefer flat, low-elevation street-level spots (not narrow skyscraper roofs)
        let maxDiff = 0;
        let allHit = true;
        for (const [ox, oz] of [[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]]) {
          const nh = this.getHeightIfHit(tx + ox, tz + oz, undefined);
          if (nh === null) {
            allHit = false;
            break;
          }
          maxDiff = Math.max(maxDiff, Math.abs(nh - h));
        }
        if (!allHit || maxDiff > 1.1) continue;
        const heightPenalty = (h - this.bounds.minY) * 1.4;
        const score = r * 0.25 + heightPenalty + maxDiff * 6;
        if (score < bestScore) {
          bestScore = score;
          bestX = tx;
          bestZ = tz;
          bestY = h;
        }
      }
    }

    this.bounds.spawnX = bestX;
    this.bounds.spawnY = bestY;
    this.bounds.spawnZ = bestZ;
  }

  private syncStarterFleet(onApplyCustomVehicle?: (v: WorldVehicle) => void): void {
    this.disposeFleet();
    if (!this.rawRoot || !this.settings.hideDefaultCity) return;

    const sx = this.bounds.spawnX;
    const sz = this.bounds.spawnZ;
    FLEET_KINDS.forEach((kind, idx) => {
      const baseSpec = VEHICLE_SPECS[kind];
      if (!baseSpec) return;
      const spec = { ...baseSpec };
      const angle = (idx / FLEET_KINDS.length) * Math.PI * 2 + 0.35;
      const dist = kind === 'helicopter' ? 14 : 9.5;
      const vx = sx + Math.cos(angle) * dist;
      const vz = sz + Math.sin(angle) * dist;
      const vy = this.getHeight(vx, vz, this.bounds.spawnY + 2);
      const heading = angle + Math.PI * 0.5;
      const rig = createVehicleMesh(spec, this.textures, false);
      rig.group.position.set(vx, vy, vz);
      rig.group.rotation.y = heading;
      this.fleetGroup.add(rig.group);
      const wv: WorldVehicle = {
        id: `custom_map_veh_${idx}_${kind}`,
        spec,
        rig,
        x: vx,
        y: vy,
        z: vz,
        heading,
        speed: 0,
        vy: 0,
        vx: 0,
        vz: 0,
        steerAngle: 0,
        wheelSpin: 0,
        rotorSpin: 0,
        isTraffic: false,
        isPatrol: false,
        modColorIndex: 0,
        turbo: false,
        neon: false,
        spoiler: false,
        truckArt: false,
        rimStyle: 'alloy',
        suspensionMode: 'stock',
        windowTint: 'clear',
        hornStyle: 'stock',
        hp: 100,
        maxHp: 100,
        fuel: 100,
        maxFuel: 100,
        suspY: 0,
        suspVy: 0,
        deformPitch: 0,
        flipRoll: 0,
        waterSinkProgress: 0,
        headlightBroken: false,
        wrecked: false,
        wreckTimer: 0,
        spawnX: vx,
        spawnZ: vz,
        spawnHeading: heading,
        baseColor: spec.primaryColor,
        dirtLevel: 0,
        hoodPopped: 0,
        trunkOpen: false,
        trunkAngle: 0,
      };
      onApplyCustomVehicle?.(wv);
      this.vehicles.push(wv);
    });
  }

  private disposeFleet(): void {
    for (const v of this.vehicles) {
      this.fleetGroup.remove(v.rig.group);
      v.rig.group.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
        else if (m.material) m.material.dispose();
      });
    }
    this.vehicles = [];
  }

  private clearMapGeometryOnly(): void {
    this.disposeFleet();
    if (this.rawRoot) {
      this.mapContainer.remove(this.rawRoot);
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      const texs = new Set<THREE.Texture>();
      this.rawRoot.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) geos.add(m.geometry);
        const list = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mat of list) {
          mats.add(mat);
          const sm = mat as THREE.MeshStandardMaterial;
          if (sm.map) texs.add(sm.map);
          if (sm.normalMap) texs.add(sm.normalMap);
          if (sm.roughnessMap) texs.add(sm.roughnessMap);
          if (sm.metalnessMap) texs.add(sm.metalnessMap);
          if (sm.emissiveMap) texs.add(sm.emissiveMap);
          if (sm.aoMap) texs.add(sm.aoMap);
        }
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      this.rawRoot = null;
    }
    for (const t of this.ownedTextures) {
      try {
        t.dispose();
      } catch {
        // ignore
      }
    }
    this.ownedTextures = [];
    this.meshes = [];
    this.cells = [];
    this.heightCacheKey = '';
    this.heightCacheVal = null;
  }

  public clear(): void {
    this.clearMapGeometryOnly();
    this.fileName = null;
    this.meshCount = 0;
    this.triangleCount = 0;
    this.error = null;
    this.savedLocally = false;
    this.settings = { ...DEFAULT_CUSTOM_MAP_SETTINGS };
    this.root.visible = false;
  }

  public dispose(): void {
    this.clear();
    this.root.parent?.remove(this.root);
  }
}
