import * as THREE from 'three';
import type { WeatherType } from './types';
import { getSoftCumulusCloudTexture } from './cloudTexture';

function hash2D(x: number, y: number, seed = 701): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x: number, z: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = fade(xf);
  const v = fade(zf);
  const a = hash2D(xi, zi);
  const b = hash2D(xi + 1, zi);
  const c = hash2D(xi, zi + 1);
  const d = hash2D(xi + 1, zi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

function fbmPerlin(x: number, z: number): number {
  let sum = 0;
  let amp = 0.56;
  let freq = 1.0;
  for (let i = 0; i < 3; i++) {
    sum += (valueNoise2D(x * freq, z * freq) * 2 - 1) * amp;
    freq *= 2.05;
    amp *= 0.48;
  }
  return sum;
}

interface RoadSample {
  x: number;
  y: number;
  z: number;
  rx: number;
  rz: number;
}

interface SpatialChunk {
  group: THREE.Group;
  cx: number;
  cz: number;
  activeRadiusSq: number;
}

function createGhatAsphaltTexture(aniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#242933';
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 3500; i++) {
    const x = hash2D(i, 1, 91) * 256;
    const y = hash2D(i, 2, 91) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.09)' : 'rgba(15,23,42,0.16)';
    ctx.fillRect(x, y, 2, 2);
  }
  // Mountain road white edge lines & dashed yellow center
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.fillRect(14, 0, 6, 512);
  ctx.fillRect(236, 0, 6, 512);
  ctx.fillStyle = '#fbbf24';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(125, y, 6, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = aniso;
  return tex;
}

/**
 * Video 3 (Playzy Open-World Bike & Nature Pack — 60 FPS Mobile-Safe):
 * 1. Perlin Noise 3D Hills + Slope/Height Splat Mapping Shader (Grass -> Laterite -> Granite Cliff -> Snow Frost)
 * 2. Smooth CatmullRomCurve3 Spline Mountain Ghat Highway + Roadside Bollards & Chevron Curve Signs
 * 3. Poisson-Disc Scattered Mountain Trees & GPU Vertex-Wind-Swaying Grass Blades (InstancedMesh)
 * 4. Volumetric-Style Mountain Peak Mist Clouds
 * 5. Chunked Distance Streaming so city FPS stays untouched when not near the Western Ghats
 */
export class GhatHillsAndNaturePack {
  private readonly root = new THREE.Group();
  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeos: THREE.BufferGeometry[] = [];

  private readonly roadSamples: RoadSample[] = [];
  private readonly chunks: SpatialChunk[] = [];
  private readonly windUniforms = {
    uTime: { value: 0 },
    uWindAmp: { value: 0.16 },
  };

  private cloudGroup = new THREE.Group();
  private cloudMat!: THREE.MeshBasicMaterial;
  private disposed = false;

  // Spatial bounding box for quick O(1) region rejection
  private readonly minX = -330;
  private readonly maxX = -168;
  private readonly minZ = -252;
  private readonly maxZ = -34;

  constructor(
    scene: THREE.Scene,
    private readonly isTouchDevice: boolean,
    private readonly isSoftwareGl: boolean,
    maxAnisotropy: number,
  ) {
    this.root.name = 'GhatHillsAndNaturePack';
    const aniso = Math.max(4, Math.min(maxAnisotropy || 8, 12));

    this.sampleGhatSplineRoad();
    this.buildPerlinSplatTerrainChunks();
    this.buildSplineGhatHighwayAndProps(aniso);
    this.buildPoissonTreesAndWindGrass();
    this.buildMountainMistClouds();

    scene.add(this.root);
  }

  private trackTex<T extends THREE.Texture>(t: T): T {
    this.ownedTextures.push(t);
    return t;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMaterials.push(m);
    return m;
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private sampleGhatSplineRoad(): void {
    // Drivable scenic Western Ghats mountain road linking West Corridor -> High Peaks -> Chiliad Pass
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-174, 0.04, -68),
        new THREE.Vector3(-208, 3.6, -58),
        new THREE.Vector3(-248, 8.8, -74),
        new THREE.Vector3(-278, 14.2, -108),
        new THREE.Vector3(-284, 15.8, -148),
        new THREE.Vector3(-264, 11.4, -188),
        new THREE.Vector3(-226, 4.8, -138),
        new THREE.Vector3(-184, 0.04, -124),
      ],
      false,
      'catmullrom',
      0.45,
    );

    const steps = 110;
    const pt = new THREE.Vector3();
    const tan = new THREE.Vector3();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      curve.getPointAt(t, pt);
      curve.getTangentAt(t, tan);
      const horiz = Math.hypot(tan.x, tan.z) || 1;
      const rx = -tan.z / horiz;
      const rz = tan.x / horiz;
      this.roadSamples.push({ x: pt.x, y: pt.y, z: pt.z, rx, rz });
    }
  }

  /**
   * Deterministic raw Perlin terrain height before road carving.
   */
  private rawHillHeightAt(x: number, z: number): number {
    if (x < this.minX - 10 || x > this.maxX + 10 || z < this.minZ - 10 || z > this.maxZ + 10) {
      return 0;
    }
    // Smooth boundary mask so hills blend seamlessly to y=0 at city, Gaon, Area 69 & Chiliad borders
    const maskWest = smoothstep(-172, -206, x);
    const maskSouth = smoothstep(-36, -64, z);
    const maskNorth = smoothstep(-250, -218, z);
    const maskEdgeW = smoothstep(-330, -296, x);
    // Keep Swades Gaon (-175..-95, -148..-80) and Chiliad cone (-220, -176, r=52) completely clear
    const dChiliad = Math.hypot(x + 220, z + 176);
    const clearChiliad = smoothstep(49, 64, dChiliad);
    const clearGaon = 1 - (1 - smoothstep(-188, -170, x)) * (1 - smoothstep(-152, -74, z));

    const mask = maskWest * maskSouth * maskNorth * maskEdgeW * clearChiliad;
    if (mask <= 0.002) return 0;

    const ridge = (fbmPerlin(x * 0.022 + 3.1, z * 0.022 - 1.7) * 0.5 + 0.5) * 24.0;
    const peak = Math.max(0, fbmPerlin(x * 0.045 - 8.2, z * 0.045 + 4.4)) * 12.5;
    const h = (ridge + peak) * mask * (0.4 + 0.6 * clearGaon);
    return Math.max(0, h);
  }

  /**
   * Nearest road sample elevation & distance so terrain carves smoothly under the ghat spline road.
   */
  private nearestRoadInfo(x: number, z: number): { dist: number; y: number } {
    let bestD2 = Infinity;
    let bestY = 0;
    for (let i = 0; i < this.roadSamples.length; i++) {
      const s = this.roadSamples[i];
      const dx = x - s.x;
      const dz = z - s.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestY = s.y;
      }
    }
    return { dist: Math.sqrt(bestD2), y: bestY };
  }

  public getRoadHeightAt(x: number, z: number): number | null {
    if (x < -298 || x > -168 || z < -202 || z > -46) return null;
    const { dist, y } = this.nearestRoadInfo(x, z);
    if (dist <= 4.6) return y;
    return null;
  }

  public getHeightAt(x: number, z: number): number | null {
    if (x < this.minX || x > this.maxX || z < this.minZ || z > this.maxZ) return null;
    const roadY = this.getRoadHeightAt(x, z);
    if (roadY !== null) return roadY;

    const raw = this.rawHillHeightAt(x, z);
    const road = this.nearestRoadInfo(x, z);
    if (road.dist < 13.5) {
      const blend = smoothstep(4.6, 13.5, road.dist);
      return lerp(Math.max(0, road.y - 0.08), raw, blend);
    }
    return raw > 0.04 ? raw : null;
  }

  public isDrivable(x: number, z: number): boolean {
    return x >= -302 && x <= -166 && z >= -232 && z <= -44;
  }

  private buildPerlinSplatTerrainChunks(): void {
    // 2x2 Spatial Chunks covering the Western Ghats ridge -> chunked LOD streaming!
    const splatMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.04,
        envMapIntensity: 0.85,
      }),
    );

    if (!this.isSoftwareGl) {
      splatMat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            varying vec3 vGhatWorldPos;
            varying vec3 vGhatWorldNorm;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vec4 gw = modelMatrix * vec4(transformed, 1.0);
            vGhatWorldPos = gw.xyz;
            vGhatWorldNorm = normalize(mat3(modelMatrix) * objectNormal);`,
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            varying vec3 vGhatWorldPos;
            varying vec3 vGhatWorldNorm;`,
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            // Splat Mapping: Grass -> Laterite Soil -> Granite Cliff -> Misty Snow Frost
            float slope = clamp(vGhatWorldNorm.y, 0.0, 1.0);
            float micro = sin(vGhatWorldPos.x * 0.85) * cos(vGhatWorldPos.z * 0.85) * 0.08;
            vec3 grassCol = vec3(0.16, 0.42, 0.19) + vec3(0.05, 0.08, 0.02) * micro;
            vec3 soilCol = vec3(0.46, 0.28, 0.16) + vec3(0.04) * micro;
            vec3 cliffCol = vec3(0.32, 0.34, 0.38) + vec3(0.06) * sin(vGhatWorldPos.y * 1.9 + vGhatWorldPos.x * 0.4);
            vec3 snowCol = vec3(0.88, 0.92, 0.97);

            float rockBlend = smoothstep(0.84, 0.56, slope);
            float soilBlend = smoothstep(0.92, 0.78, slope) * (1.0 - rockBlend);
            vec3 surf = mix(grassCol, soilCol, soilBlend);
            surf = mix(surf, cliffCol, rockBlend);

            float snowBlend = smoothstep(15.5, 21.5, vGhatWorldPos.y + micro * 8.0) * smoothstep(0.55, 0.85, slope);
            surf = mix(surf, snowCol, snowBlend);
            diffuseColor.rgb = surf;`,
          );
      };
      splatMat.customProgramCacheKey = () => 'bharat-ghat-splat-v1';
    } else {
      splatMat.color.setHex(0x2f6b35);
    }

    const chunkDefs = [
      { minX: -328, maxX: -248, minZ: -248, maxZ: -142 },
      { minX: -248, maxX: -168, minZ: -248, maxZ: -142 },
      { minX: -328, maxX: -248, minZ: -142, maxZ: -36 },
      { minX: -248, maxX: -168, minZ: -142, maxZ: -36 },
    ];

    const segs = this.isTouchDevice ? 14 : 28;
    for (const def of chunkDefs) {
      const w = def.maxX - def.minX;
      const d = def.maxZ - def.minZ;
      const cx = (def.minX + def.maxX) * 0.5;
      const cz = (def.minZ + def.maxZ) * 0.5;

      const geo = this.trackGeo(new THREE.PlaneGeometry(w, d, segs, segs));
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const wx = cx + pos.getX(i);
        const wz = cz + pos.getZ(i);
        const road = this.nearestRoadInfo(wx, wz);
        let h = this.rawHillHeightAt(wx, wz);
        if (road.dist < 13.5) {
          const blend = smoothstep(4.6, 13.5, road.dist);
          h = lerp(Math.max(-0.15, road.y - 0.14), h, blend);
        }
        // Slightly sink base perimeter so zero z-fighting with city asphalt y=0
        if (h < 0.08 && road.dist > 5.5) h = -0.18;
        pos.setY(i, h);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, splatMat);
      mesh.position.set(cx, 0, cz);
      mesh.receiveShadow = true;

      const chunkGroup = new THREE.Group();
      chunkGroup.add(mesh);
      this.root.add(chunkGroup);
      this.chunks.push({
        group: chunkGroup,
        cx,
        cz,
        activeRadiusSq: (this.isTouchDevice ? 225 : 275) ** 2,
      });
    }
  }

  private buildSplineGhatHighwayAndProps(aniso: number): void {
    const roadTex = this.trackTex(createGhatAsphaltTexture(aniso));
    const roadMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: roadTex,
        roughness: 0.72,
        metalness: 0.08,
        envMapIntensity: 1.0,
      }),
    );

    const n = this.roadSamples.length;
    const halfW = 4.35;
    const positions = new Float32Array(n * 2 * 3);
    const uvs = new Float32Array(n * 2 * 2);
    const indices: number[] = [];

    let cumDist = 0;
    for (let i = 0; i < n; i++) {
      const s = this.roadSamples[i];
      if (i > 0) {
        const p = this.roadSamples[i - 1];
        cumDist += Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z);
      }
      const lx = s.x - s.rx * halfW;
      const lz = s.z - s.rz * halfW;
      const rx = s.x + s.rx * halfW;
      const rz = s.z + s.rz * halfW;

      const vi = i * 6;
      positions[vi] = lx;
      positions[vi + 1] = s.y + 0.04;
      positions[vi + 2] = lz;
      positions[vi + 3] = rx;
      positions[vi + 4] = s.y + 0.04;
      positions[vi + 5] = rz;

      const ui = i * 4;
      uvs[ui] = 0;
      uvs[ui + 1] = cumDist * 0.14;
      uvs[ui + 2] = 1;
      uvs[ui + 3] = cumDist * 0.14;

      if (i < n - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = this.trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const roadMesh = new THREE.Mesh(geo, roadMat);
    roadMesh.receiveShadow = true;
    this.root.add(roadMesh);

    // Roadside safety bollards & reflective cat-eye posts along curves (1 InstancedMesh!)
    const postGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.9, 6));
    const postMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0xf97316,
        emissiveIntensity: 0.45,
        roughness: 0.38,
      }),
    );
    const postSamples: Array<{ x: number; y: number; z: number }> = [];
    for (let i = 4; i < n - 4; i += 4) {
      const s = this.roadSamples[i];
      postSamples.push({ x: s.x - s.rx * (halfW + 0.55), y: s.y, z: s.z - s.rz * (halfW + 0.55) });
      postSamples.push({ x: s.x + s.rx * (halfW + 0.55), y: s.y, z: s.z + s.rz * (halfW + 0.55) });
    }
    const postInst = new THREE.InstancedMesh(postGeo, postMat, postSamples.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < postSamples.length; i++) {
      const p = postSamples[i];
      dummy.position.set(p.x, p.y + 0.45, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    }
    postInst.instanceMatrix.needsUpdate = true;
    postInst.computeBoundingSphere();
    this.root.add(postInst);
  }

  private buildPoissonTreesAndWindGrass(): void {
    // 1. Poisson-like Blue-Noise Mountain Pine Trees (Trunk + Double Foliage Cones)
    const treeCount = this.isTouchDevice ? 26 : 68;
    const trunkGeo = this.trackGeo(new THREE.CylinderGeometry(0.18, 0.3, 2.2, 6));
    const crownGeo = this.trackGeo(new THREE.ConeGeometry(1.75, 4.4, 7));

    const trunkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }));
    const crownMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.78,
        metalness: 0.02,
      }),
    );

    if (!this.isSoftwareGl) {
      crownMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = this.windUniforms.uTime;
        shader.uniforms.uWindAmp = this.windUniforms.uWindAmp;
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uTime;
            uniform float uWindAmp;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            float topFactor = clamp((position.y + 1.8) / 4.2, 0.0, 1.0);
            float instSeed = instanceMatrix[3][0] * 0.27 + instanceMatrix[3][2] * 0.19;
            float sway = sin(uTime * 1.9 + instSeed) * uWindAmp * topFactor * topFactor;
            transformed.x += sway;
            transformed.z += cos(uTime * 1.4 + instSeed) * uWindAmp * 0.55 * topFactor;`,
          );
      };
      crownMat.customProgramCacheKey = () => 'bharat-tree-wind-v1';
    }

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    let placed = 0;
    const treePts: Array<{ x: number; z: number }> = [];
    for (let attempt = 0; attempt < treeCount * 6 && placed < treeCount; attempt++) {
      const tx = -318 + hash2D(attempt, 1, 503) * 136;
      const tz = -238 + hash2D(attempt, 2, 503) * 188;
      // Avoid road corridor, Chiliad cone & close tree overlap (Poisson spacing)
      if (this.nearestRoadInfo(tx, tz).dist < 8.5) continue;
      if (Math.hypot(tx + 220, tz + 176) < 55) continue;
      let tooClose = false;
      for (const prev of treePts) {
        if ((prev.x - tx) ** 2 + (prev.z - tz) ** 2 < 11 * 11) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const h = this.rawHillHeightAt(tx, tz);
      if (h < 1.2 || h > 20.5) continue;

      treePts.push({ x: tx, z: tz });
      const sc = 0.85 + hash2D(attempt, 3, 503) * 0.5;
      dummy.position.set(tx, h + 0.9 * sc, tz);
      dummy.rotation.set(0, hash2D(attempt, 4, 503) * Math.PI * 2, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(tx, h + 3.4 * sc, tz);
      dummy.updateMatrix();
      crownInst.setMatrixAt(placed, dummy.matrix);

      tint.setHSL(0.32 + (hash2D(attempt, 5, 503) - 0.5) * 0.06, 0.52, 0.24 + hash2D(attempt, 6, 503) * 0.1);
      crownInst.setColorAt(placed, tint);
      placed++;
    }
    trunkInst.count = placed;
    crownInst.count = placed;
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    this.root.add(trunkInst, crownInst);

    // 2. GPU Vertex-Wind-Swaying Grass Blades (InstancedMesh)
    const grassCount = this.isTouchDevice ? 190 : 820;
    const bladeGeo = this.trackGeo(new THREE.ConeGeometry(0.16, 0.72, 3));
    bladeGeo.translate(0, 0.36, 0);
    const grassMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.72,
        metalness: 0.02,
      }),
    );

    if (!this.isSoftwareGl) {
      grassMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = this.windUniforms.uTime;
        shader.uniforms.uWindAmp = this.windUniforms.uWindAmp;
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uTime;
            uniform float uWindAmp;`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            float tip = clamp(position.y / 0.72, 0.0, 1.0);
            float wx = instanceMatrix[3][0];
            float wz = instanceMatrix[3][2];
            float gust = sin(uTime * 2.8 + wx * 0.22 + wz * 0.18) + cos(uTime * 1.6 + wx * 0.09) * 0.45;
            transformed.x += gust * uWindAmp * 1.55 * tip * tip;
            transformed.z += gust * uWindAmp * 0.75 * tip * tip;`,
          );
      };
      grassMat.customProgramCacheKey = () => 'bharat-grass-wind-v1';
    }

    const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, grassCount);
    let gPlaced = 0;
    for (let i = 0; i < grassCount * 4 && gPlaced < grassCount; i++) {
      const gx = -316 + hash2D(i, 11, 777) * 140;
      const gz = -242 + hash2D(i, 12, 777) * 195;
      if (this.nearestRoadInfo(gx, gz).dist < 5.6) continue;
      if (Math.hypot(gx + 220, gz + 176) < 52) continue;
      const h = this.rawHillHeightAt(gx, gz);
      if (h < 0.35 || h > 15.5) continue;

      dummy.position.set(gx, h - 0.04, gz);
      dummy.rotation.set(0, hash2D(i, 13, 777) * Math.PI * 2, 0);
      const sc = 0.75 + hash2D(i, 14, 777) * 0.75;
      dummy.scale.set(sc, sc * (0.85 + hash2D(i, 15, 777) * 0.5), sc);
      dummy.updateMatrix();
      grassInst.setMatrixAt(gPlaced, dummy.matrix);

      tint.setHSL(0.28 + (hash2D(i, 16, 777) - 0.5) * 0.07, 0.58, 0.34 + hash2D(i, 17, 777) * 0.14);
      grassInst.setColorAt(gPlaced, tint);
      gPlaced++;
    }
    grassInst.count = gPlaced;
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    grassInst.computeBoundingSphere();
    this.root.add(grassInst);
  }

  private buildMountainMistClouds(): void {
    const puffGeo = this.trackGeo(new THREE.PlaneGeometry(19, 10.5));
    this.cloudMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        map: getSoftCumulusCloudTexture(),
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const anchors: Array<[number, number, number, number]> = [
      [-265, 22, -120, 1.4],
      [-285, 25, -165, 1.65],
      [-235, 24, -195, 1.5],
      [-250, 20, -82, 1.25],
    ];
    for (const [cx, cy, cz, sc] of anchors) {
      for (let p = 0; p < 2; p++) {
        const m = new THREE.Mesh(puffGeo, this.cloudMat);
        m.position.set(cx + (p - 0.5) * 6.5, cy + (p % 2) * 1.4, cz + (p - 0.5) * 3.0);
        m.scale.set(sc, sc * 0.9, 1);
        m.rotation.y = p === 0 ? 0.35 : -0.75;
        this.cloudGroup.add(m);
      }
    }
    this.root.add(this.cloudGroup);
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    weather: WeatherType;
    gameTimeHours: number;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, playerX, playerZ, weather, gameTimeHours, isMainOutdoor } = params;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    this.windUniforms.uTime.value += dt;
    const isStorm = weather === 'storm';
    const isRain = weather === 'rain' || isStorm;
    this.windUniforms.uWindAmp.value = isStorm ? 0.34 : isRain ? 0.24 : 0.16;

    // Distance-based Chunk Streaming (hides Western Ghats terrain chunks when downtown!)
    for (let i = 0; i < this.chunks.length; i++) {
      const ch = this.chunks[i];
      const dx = playerX - ch.cx;
      const dz = playerZ - ch.cz;
      ch.group.visible = dx * dx + dz * dz <= ch.activeRadiusSq;
    }

    // Gentle mist cloud drift & sunset tint
    const h = ((gameTimeHours % 24) + 24) % 24;
    const golden = Math.max(0, 1 - Math.min(Math.abs(h - 17.5), Math.abs(h - 6.7)) / 2.8);
    const isNight = h >= 19.2 || h < 5.6;
    this.cloudMat.color.setHex(isNight ? 0x334155 : golden > 0.35 ? 0xfed7aa : 0xf8fafc);
    this.cloudMat.opacity = isNight ? 0.2 : isRain ? 0.55 : 0.38;
    this.cloudGroup.position.x = Math.sin(this.windUniforms.uTime.value * 0.08) * 14;
  }

  public dispose(): void {
    this.disposed = true;
    this.root.removeFromParent();
    for (const t of this.ownedTextures) t.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    for (const g of this.ownedGeos) g.dispose();
    this.ownedTextures.length = 0;
    this.ownedMaterials.length = 0;
    this.ownedGeos.length = 0;
  }
}
