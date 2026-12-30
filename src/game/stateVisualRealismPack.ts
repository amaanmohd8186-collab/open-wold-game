import * as THREE from 'three';
import type { StateBiomeId } from './types';

export interface StuntRampZone {
  x: number;
  z: number;
  heading: number;
  width: number;
  length: number;
  label: string;
}

export interface StateVisualRealismHandle {
  ramps: StuntRampZone[];
  update: (dt: number, elapsed: number, isNight: boolean, isRaining?: boolean) => void;
}

interface BiomeVisualPalette {
  hillLow: number;
  hillMid: number;
  hillHigh: number;
  hillPeak: number;
  hillHeight: number;
  grassBase: number;
  grassTip: number;
  grassDensity: number;
  rockBase: number;
  rockAlt: number;
  mistHex: number;
  waterDeep: number;
  waterShallow: number;
  waterFoam: number;
  skyReflect: number;
}

const BIOME_PALETTES: Record<Exclude<StateBiomeId, 'main'>, BiomeVisualPalette> = {
  hyderabad: {
    hillLow: 0x6f7d3d,
    hillMid: 0x7c7454,
    hillHigh: 0x686153,
    hillPeak: 0x8b8372,
    hillHeight: 58,
    grassBase: 0x45732b,
    grassTip: 0xa2b846,
    grassDensity: 0.78,
    rockBase: 0x7a7267,
    rockAlt: 0x9c9182,
    mistHex: 0xdbeafe,
    waterDeep: 0x0b4f7a,
    waterShallow: 0x1e88b5,
    waterFoam: 0xdff6ff,
    skyReflect: 0x93c5fd,
  },
  kashmir: {
    hillLow: 0x3b6243,
    hillMid: 0x526570,
    hillHigh: 0xcbd5e1,
    hillPeak: 0xf8fafc,
    hillHeight: 82,
    grassBase: 0x2f6b3a,
    grassTip: 0x7ab86b,
    grassDensity: 0.9,
    rockBase: 0x64748b,
    rockAlt: 0xcbd5e1,
    mistHex: 0xe2e8f0,
    waterDeep: 0x0d5c63,
    waterShallow: 0x14b8a6,
    waterFoam: 0xecfeff,
    skyReflect: 0xbae6fd,
  },
  ladakh: {
    hillLow: 0x9c8265,
    hillMid: 0x7d6552,
    hillHigh: 0xa89b8d,
    hillPeak: 0xf1f5f9,
    hillHeight: 92,
    grassBase: 0x8d7b45,
    grassTip: 0xbda96b,
    grassDensity: 0.4,
    rockBase: 0x786757,
    rockAlt: 0x9b8673,
    mistHex: 0xe0f2fe,
    waterDeep: 0x075985,
    waterShallow: 0x0284c7,
    waterFoam: 0xe0f2fe,
    skyReflect: 0x7dd3fc,
  },
  rajasthan: {
    hillLow: 0xd4a36a,
    hillMid: 0xb8814f,
    hillHigh: 0x9c6540,
    hillPeak: 0xc99665,
    hillHeight: 42,
    grassBase: 0x9b873e,
    grassTip: 0xd4ba6a,
    grassDensity: 0.45,
    rockBase: 0xb57c50,
    rockAlt: 0x9e633b,
    mistHex: 0xfef3c7,
    waterDeep: 0x0f6b6e,
    waterShallow: 0x14b8a6,
    waterFoam: 0xfef9c3,
    skyReflect: 0xfde68a,
  },
  goa: {
    hillLow: 0x2f6e3d,
    hillMid: 0x255a36,
    hillHigh: 0x4b7047,
    hillPeak: 0x6b7f54,
    hillHeight: 48,
    grassBase: 0x2d7a3e,
    grassTip: 0x6fb858,
    grassDensity: 1.0,
    rockBase: 0x6c5548,
    rockAlt: 0x8a6552,
    mistHex: 0xe0f2fe,
    waterDeep: 0x0369a1,
    waterShallow: 0x06b6d4,
    waterFoam: 0xf0f9ff,
    skyReflect: 0x93c5fd,
  },
  kerala: {
    hillLow: 0x1e5c34,
    hillMid: 0x1b4e2e,
    hillHigh: 0x2f6b3e,
    hillPeak: 0x478052,
    hillHeight: 62,
    grassBase: 0x1f6e37,
    grassTip: 0x56a850,
    grassDensity: 1.05,
    rockBase: 0x575d52,
    rockAlt: 0x6b7063,
    mistHex: 0xd1fae5,
    waterDeep: 0x0f5149,
    waterShallow: 0x0f766e,
    waterFoam: 0xccfbf1,
    skyReflect: 0x99f6e4,
  },
  varanasi: {
    hillLow: 0x6f7f45,
    hillMid: 0x827c5c,
    hillHigh: 0x9c8b68,
    hillPeak: 0xb5a482,
    hillHeight: 28,
    grassBase: 0x537333,
    grassTip: 0x94b054,
    grassDensity: 0.78,
    rockBase: 0x8f7d65,
    rockAlt: 0xa8967c,
    mistHex: 0xfef3c7,
    waterDeep: 0x1e3a8a,
    waterShallow: 0x2563eb,
    waterFoam: 0xfde68a,
    skyReflect: 0xfcd34d,
  },
  mumbai: {
    hillLow: 0x3b5e3d,
    hillMid: 0x4d5c50,
    hillHigh: 0x576168,
    hillPeak: 0x6f7a82,
    hillHeight: 54,
    grassBase: 0x386638,
    grassTip: 0x6e9e54,
    grassDensity: 0.72,
    rockBase: 0x52525b,
    rockAlt: 0x71717a,
    mistHex: 0xe2e8f0,
    waterDeep: 0x0c4a6e,
    waterShallow: 0x0e7490,
    waterFoam: 0xe0f2fe,
    skyReflect: 0x7dd3fc,
  },
  punjab: {
    hillLow: 0x4b7d31,
    hillMid: 0x628c3b,
    hillHigh: 0x84a145,
    hillPeak: 0xa4b856,
    hillHeight: 24,
    grassBase: 0x3f7a2c,
    grassTip: 0x94bf40,
    grassDensity: 1.0,
    rockBase: 0x857862,
    rockAlt: 0x9c8f78,
    mistHex: 0xfef9c3,
    waterDeep: 0x0369a1,
    waterShallow: 0x0284c7,
    waterFoam: 0xf0f9ff,
    skyReflect: 0xbae6fd,
  },
  kolkata: {
    hillLow: 0x35643d,
    hillMid: 0x476b4c,
    hillHigh: 0x58745b,
    hillPeak: 0x6e8570,
    hillHeight: 26,
    grassBase: 0x2f6b38,
    grassTip: 0x6aa352,
    grassDensity: 0.85,
    rockBase: 0x646864,
    rockAlt: 0x7e807b,
    mistHex: 0xe2e8f0,
    waterDeep: 0x0c4a6e,
    waterShallow: 0x0e7490,
    waterFoam: 0xe0f2fe,
    skyReflect: 0xbae6fd,
  },
  northeast: {
    hillLow: 0x1d5235,
    hillMid: 0x276240,
    hillHigh: 0x3c7554,
    hillPeak: 0x6a947a,
    hillHeight: 74,
    grassBase: 0x1f6938,
    grassTip: 0x5ca85a,
    grassDensity: 1.1,
    rockBase: 0x4b5563,
    rockAlt: 0x64748b,
    mistHex: 0xd1fae5,
    waterDeep: 0x0f5149,
    waterShallow: 0x0d9488,
    waterFoam: 0xecfeff,
    skyReflect: 0x99f6e4,
  },
};

function getPalette(biome: Exclude<StateBiomeId, 'main'>): BiomeVisualPalette {
  return BIOME_PALETTES[biome] ?? BIOME_PALETTES.hyderabad;
}

function hash2D(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates a single shared linear micro-normal map for terrain relief.
 * Zero extra draw calls; gives grass, soil, sand, and stone crisp sunlight grain.
 */
export function createTerrainMicroNormalTexture(
  biome: Exclude<StateBiomeId, 'main'>,
  ownedTextures: THREE.Texture[],
): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const heights = new Float32Array(size * size);
  const seed = biome.charCodeAt(0) * 13 + biome.charCodeAt(1) * 7;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const wave =
        Math.sin((x / size) * Math.PI * 8) * Math.cos((y / size) * Math.PI * 8) * 0.25 +
        Math.sin((x / size + y / size) * Math.PI * 16) * 0.14;
      const fine = hash2D(x, y, seed) * 0.62;
      heights[y * size + x] = wave + fine;
    }
  }

  const strength = biome === 'rajasthan' ? 1.55 : biome === 'kashmir' ? 1.4 : 1.85;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      img.data[i] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(48, 48);
  ownedTextures.push(tex);
  return tex;
}

/**
 * Generates a single shared stone/plaster normal + roughness map pair
 * used to break up flat plastic matte landmark/building boxes without onBeforeCompile storms.
 */
function createArchitecturalStoneMaps(ownedTextures: THREE.Texture[]): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 128;
  const nCanvas = document.createElement('canvas');
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / 16);
    const mortarY = y % 16 === 0 ? -0.35 : 0;
    const offset = (row % 2) * 16;
    for (let x = 0; x < size; x++) {
      const mortarX = (x + offset) % 32 === 0 ? -0.3 : 0;
      const grain = (hash2D(x, y, 421) - 0.5) * 0.34;
      h[y * size + x] = 0.55 + mortarY + mortarX + grain;
    }
  }

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (h[y * size + xp] - h[y * size + xm]) * 1.4;
      const dy = (h[yp * size + x] - h[ym * size + x]) * 1.4;
      const nx = -dx;
      const ny = -dy;
      const nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      nImg.data[i] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;

      const rv = Math.max(120, Math.min(248, Math.round((0.72 + (hash2D(x, y, 913) - 0.5) * 0.28) * 255)));
      rImg.data[i] = rv;
      rImg.data[i + 1] = rv;
      rImg.data[i + 2] = rv;
      rImg.data[i + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  ownedTextures.push(normalMap, roughnessMap);
  return { normalMap, roughnessMap };
}

/**
 * Animated GLSL rippling water shader replacing flat solid-color water planes across ALL state maps.
 * Single draw call, crisp wave highlights, sky Fresnel reflection & subtle shoreline foam shimmer.
 */
export function createRealisticStateWaterMaterial(
  biome: Exclude<StateBiomeId, 'main'>,
): { material: THREE.ShaderMaterial; uniforms: { uTime: { value: number }; uNight: { value: number } } } {
  const pal = getPalette(biome);
  const uniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uDeep: { value: new THREE.Color(pal.waterDeep) },
    uShallow: { value: new THREE.Color(pal.waterShallow) },
    uFoam: { value: new THREE.Color(pal.waterFoam) },
    uSky: { value: new THREE.Color(pal.skyReflect) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uNight;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      uniform vec3 uSky;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec2 p = vWorldPos.xz;
        float w1 = sin(p.x * 0.17 + uTime * 1.15) * cos(p.y * 0.14 - uTime * 0.85);
        float w2 = sin((p.x * 0.29 - p.y * 0.23) + uTime * 1.55);
        float w3 = cos((p.x * 0.51 + p.y * 0.44) - uTime * 2.15);
        float ripple = (w1 * 0.5 + w2 * 0.32 + w3 * 0.18);

        // Analytical perturbed normal for bright specular sunlight glints
        float nx = cos(p.x * 0.24 + uTime * 1.3) * 0.18 + sin(p.y * 0.48 - uTime * 1.8) * 0.09;
        float nz = sin(p.y * 0.22 - uTime * 1.1) * 0.18 + cos(p.x * 0.44 + uTime * 1.9) * 0.09;
        vec3 nrm = normalize(vec3(nx, 1.0, nz));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 sunDir = normalize(vec3(0.45, 0.72, 0.52));

        float fresnel = pow(1.0 - max(dot(nrm, viewDir), 0.0), 3.0);
        vec3 halfVec = normalize(sunDir + viewDir);
        float spec = pow(max(dot(nrm, halfVec), 0.0), 42.0);

        float grad = smoothstep(-0.75, 0.85, ripple);
        vec3 baseCol = mix(uDeep, uShallow, grad);
        vec3 skyCol = mix(uSky, vec3(0.08, 0.14, 0.28), uNight);
        vec3 col = mix(baseCol, skyCol, clamp(fresnel * 0.58 + 0.1, 0.0, 0.65));

        // Soft sparkle crest highlights & gentle foam ribbons
        float foamLine = smoothstep(0.66, 0.92, ripple) * (1.0 - uNight * 0.55);
        col = mix(col, uFoam, foamLine * 0.28);
        col += vec3(1.0, 0.96, 0.86) * spec * mix(0.85, 0.22, uNight);

        gl_FragColor = vec4(col, mix(0.88, 0.92, fresnel));
      }
    `,
  });

  return { material, uniforms };
}

/**
 * Seamless 360-degree rolling mountain / hill silhouette ring surrounding every state map,
 * eliminating flat square floating edges against the sky.
 */
function buildHorizonHillRing(
  biome: Exclude<StateBiomeId, 'main'>,
  pal: BiomeVisualPalette,
  waterLevel: number,
): THREE.Mesh {
  const radSegs = 96;
  const ringSegs = 4;
  const innerR = 278;
  const midR = 358;
  const outerR = 468;
  const effectiveHillHeight = Math.max(54, pal.hillHeight);
  const verts: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cLow = new THREE.Color(pal.hillLow);
  const cMid = new THREE.Color(pal.hillMid);
  const cHigh = new THREE.Color(pal.hillHigh);
  const cPeak = new THREE.Color(pal.hillPeak);
  const tmp = new THREE.Color();

  const seed = biome.split('').reduce((a, ch) => a * 17 + ch.charCodeAt(0), 19);

  for (let rIdx = 0; rIdx <= ringSegs; rIdx++) {
    const rt = rIdx / ringSegs;
    const rad = rt < 0.5 ? innerR + (midR - innerR) * (rt * 2) : midR + (outerR - midR) * ((rt - 0.5) * 2);
    // Arch up sharply along the ridge line, grounded smoothly at inner/outer skirts
    const ridgeMask = Math.sin(rt * Math.PI);
    const skirtDrop = rIdx === 0 || rIdx === ringSegs ? -8 : 0;

    for (let aIdx = 0; aIdx <= radSegs; aIdx++) {
      const theta = (aIdx / radSegs) * Math.PI * 2;
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;

      const wave =
        Math.sin(theta * 5 + seed * 0.1) * 0.34 +
        Math.sin(theta * 11 - seed * 0.23) * 0.26 +
        Math.cos(theta * 19 + seed * 0.37) * 0.17 +
        Math.sin(theta * 31 + rIdx * 1.4) * 0.1;
      const crest = Math.max(0.18, 0.62 + wave);
      const y = waterLevel + skirtDrop + crest * effectiveHillHeight * ridgeMask;

      verts.push(x, y, z);

      const hNorm = Math.max(0, Math.min(1, (y - waterLevel) / Math.max(12, effectiveHillHeight)));
      if (hNorm < 0.36) tmp.copy(cLow).lerp(cMid, hNorm / 0.36);
      else if (hNorm < 0.72) tmp.copy(cMid).lerp(cHigh, (hNorm - 0.36) / 0.36);
      else tmp.copy(cHigh).lerp(cPeak, (hNorm - 0.72) / 0.28);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
  }

  const stride = radSegs + 1;
  for (let rIdx = 0; rIdx < ringSegs; rIdx++) {
    for (let aIdx = 0; aIdx < radSegs; aIdx++) {
      const a = rIdx * stride + aIdx;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: biome === 'kashmir' || biome === 'ladakh' ? 0.8 : 0.94,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'StateHorizonHillRing';
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Crossed-plane grass tuft geometry (2 intersecting curved quads = rich 3D volume, only 8 tris per tuft).
 */
function buildGrassTuftGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const planes = [0, Math.PI / 3, (Math.PI * 2) / 3];
  const hw = 0.58;
  const h = 0.78;
  for (let i = 0; i < planes.length; i++) {
    const a = planes[i];
    const cx = Math.cos(a) * hw;
    const cz = Math.sin(a) * hw;
    const base = i * 4;
    pos.push(
      -cx, 0, -cz,
      cx, 0, cz,
      -cx * 1.18, h, -cz * 1.18,
      cx * 1.18, h, cz * 1.18,
    );
    uv.push(0, 0, 1, 0, 0, 1, 1, 1);
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Organic sculpted boulder geometry for natural rocky outcrops across state plateaus & coasts.
 */
function buildSculptedBoulderGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const warp =
      0.82 +
      Math.sin(vx * 3.1 + vy * 2.4) * 0.16 +
      Math.cos(vz * 3.6 - vx * 2.1) * 0.14;
    pos.setXYZ(i, vx * warp, Math.max(-0.55, vy * warp * 0.72), vz * warp);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSoftMistTexture(ownedTextures: THREE.Texture[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,0.42)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(tex);
  return tex;
}

function createFacadeWindowPanelTexture(ownedTextures: THREE.Texture[]): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const w = 128;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const eCtx = ec.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Subtle horizontal concrete band lines + framed Indian residential/commercial windows
  const cols = 4;
  const rows = 4;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    // Subtle plaster sill band under each floor
    ctx.fillStyle = 'rgba(30, 41, 59, 0.28)';
    ctx.fillRect(0, r * cellH + cellH - 4, w, 3);
    for (let col = 0; col < cols; col++) {
      const wx = col * cellW + 5;
      const wy = r * cellH + 5;
      const ww = cellW - 10;
      const wh = cellH - 13;

      // Dark stone outer recess frame
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx - 1.5, wy - 1.5, ww + 3, wh + 3);

      // Glass gradient (sky reflection + dark interior contrast)
      const litSeed = hash2D(col + 3, r + 7, 771);
      const isLit = litSeed > 0.56;
      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (isLit) {
        grad.addColorStop(0, '#fef3c7');
        grad.addColorStop(1, '#d97706');
      } else {
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(0.5, '#1e3a5f');
        grad.addColorStop(1, '#0f172a');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Crisp mullion crossbars inside window frame
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
      ctx.fillRect(wx, wy + wh * 0.52 - 0.8, ww, 1.6);

      // Concrete projecting window sill highlight
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(wx - 2.5, wy + wh + 1, ww + 5, 2.5);

      if (isLit) {
        eCtx.fillStyle = litSeed > 0.78 ? '#fde68a' : '#f59e0b';
        eCtx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;

  ownedTextures.push(map, emissiveMap);
  return { map, emissiveMap };
}

/**
 * Enhances ALL Indian state maps with realistic atmosphere, terrain relief,
 * wind-swaying instanced grass tufts, sculpted granite outcrops, horizon hills,
 * soft horizon mist wisps, shared architectural stone weathering, AND a crisp
 * 4-draw-call instanced building detail pass (plinths, cornices, windows, balconies).
 */
export function buildStateVisualRealism(opts: {
  group: THREE.Group;
  biome: Exclude<StateBiomeId, 'main'>;
  waterLevel: number;
  getHeight: (x: number, z: number) => number;
  isWater: (x: number, z: number) => boolean;
  isDirtOrSand: (x: number, z: number) => boolean;
  waterUniforms: { uTime: { value: number }; uNight: { value: number } };
  ownedTextures: THREE.Texture[];
  skipRoots?: THREE.Object3D[];
  vehicleRoots?: THREE.Object3D[];
  npcRoots?: THREE.Object3D[];
}): StateVisualRealismHandle {
  const {
    group,
    biome,
    waterLevel,
    getHeight,
    isWater,
    isDirtOrSand,
    waterUniforms,
    ownedTextures,
    skipRoots = [],
    vehicleRoots = [],
    npcRoots = [],
  } = opts;
  const pal = getPalette(biome);
  const rng = seededRand(
    biome.split('').reduce((acc, ch) => acc * 41 + ch.charCodeAt(0), 1337),
  );

  // 1. 360-degree rolling mountain / hill horizon ring (no floating plane edge)
  const hillRing = buildHorizonHillRing(biome, pal, waterLevel);
  group.add(hillRing);

  // 2. Instanced wind-swaying grass tufts (1 draw call, ShaderMaterial)
  const maxGrass = Math.round(240 * pal.grassDensity);
  const grassGeo = buildGrassTuftGeometry();
  const grassUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uBaseColor: { value: new THREE.Color(pal.grassBase) },
    uTipColor: { value: new THREE.Color(pal.grassTip) },
  };
  const grassMat = new THREE.ShaderMaterial({
    uniforms: grassUniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying float vH;
      varying vec3 vTint;
      void main() {
        vH = uv.y;
        #ifdef USE_INSTANCING_COLOR
          vTint = instanceColor;
        #else
          vTint = vec3(1.0);
        #endif
        vec3 p = position;
        float sway = sin(uTime * 1.9 + instanceMatrix[3][0] * 0.14 + instanceMatrix[3][2] * 0.12) * 0.16;
        p.x += sway * uv.y * uv.y;
        p.z += cos(uTime * 1.5 + instanceMatrix[3][2] * 0.18) * 0.08 * uv.y * uv.y;
        vec4 mvPos = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uTipColor;
      uniform float uNight;
      varying float vH;
      varying vec3 vTint;
      void main() {
        vec3 col = mix(uBaseColor, uTipColor, smoothstep(0.05, 0.98, vH)) * vTint;
        col *= mix(1.0, 0.36, uNight);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, maxGrass);
  grassInst.name = 'StateGrassTufts';
  grassInst.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  let gCnt = 0;
  for (let tries = 0; tries < maxGrass * 12 && gCnt < maxGrass; tries++) {
    const x = (rng() - 0.5) * 420;
    const z = (rng() - 0.5) * 420;
    // Keep airport runway/apron & central landmark plaza clean
    if (x < -40 && x > -148 && z > 2 && z < 92) continue;
    if (Math.hypot(x, z) < 26) continue;
    if (isWater(x, z)) continue;
    if (isDirtOrSand(x, z)) continue;
    const y = getHeight(x, z);
    if (y < waterLevel + 0.35 || y > 32) continue;

    const sc = 0.72 + rng() * 0.75;
    dummy.position.set(x, y - 0.04, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(sc * (0.85 + rng() * 0.35), sc * (0.8 + rng() * 0.45), sc);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gCnt, dummy.matrix);
    const bright = 0.84 + rng() * 0.32;
    tint.setRGB(bright, bright * (0.95 + rng() * 0.1), bright * 0.88);
    grassInst.setColorAt(gCnt, tint);
    gCnt++;
  }
  grassInst.count = gCnt;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  group.add(grassInst);

  // 3. Instanced natural sculpted boulders / granite outcrops (1 draw call)
  const maxRocks = biome === 'hyderabad' || biome === 'ladakh' ? 68 : 48;
  const rockGeo = buildSculptedBoulderGeometry();
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.04,
  });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, maxRocks);
  rockInst.name = 'StateNaturalBoulders';
  rockInst.castShadow = false;
  rockInst.receiveShadow = true;

  const cRockA = new THREE.Color(pal.rockBase);
  const cRockB = new THREE.Color(pal.rockAlt);
  let rCnt = 0;
  for (let tries = 0; tries < maxRocks * 14 && rCnt < maxRocks; tries++) {
    const r = 42 + rng() * 245;
    const ang = rng() * Math.PI * 2;
    const x = Math.cos(ang) * r;
    const z = Math.sin(ang) * r;
    if (x < -40 && x > -150 && z > 0 && z < 96) continue;
    if (isWater(x, z)) continue;
    if (isDirtOrSand(x, z) && biome !== 'ladakh' && biome !== 'rajasthan') continue;
    const y = getHeight(x, z);
    if (y < waterLevel + 0.18) continue;

    const sx = 1.4 + rng() * 3.8;
    const sy = 0.85 + rng() * 2.6;
    const sz = 1.2 + rng() * 3.4;
    dummy.position.set(x, y + sy * 0.22, z);
    dummy.rotation.set((rng() - 0.5) * 0.28, rng() * Math.PI * 2, (rng() - 0.5) * 0.28);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    rockInst.setMatrixAt(rCnt, dummy.matrix);
    tint.copy(cRockA).lerp(cRockB, rng());
    rockInst.setColorAt(rCnt, tint);
    rCnt++;
  }
  rockInst.count = rCnt;
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  group.add(rockInst);

  // 4. Soft distant horizon mist wisps (1 draw call, adds aerial depth & cinematic mood)
  const mistCount = 18;
  const mistGeo = new THREE.PlaneGeometry(115, 34);
  const mistTex = createSoftMistTexture(ownedTextures);
  const mistMat = new THREE.MeshBasicMaterial({
    color: pal.mistHex,
    map: mistTex,
    transparent: true,
    opacity: biome === 'northeast' || biome === 'kashmir' || biome === 'kerala' ? 0.26 : 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mistInst = new THREE.InstancedMesh(mistGeo, mistMat, mistCount);
  mistInst.name = 'StateHorizonMist';
  for (let i = 0; i < mistCount; i++) {
    const a = (i / mistCount) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const dist = 250 + rng() * 95;
    const mx = Math.cos(a) * dist;
    const mz = Math.sin(a) * dist;
    const my = waterLevel + 10 + rng() * 14;
    dummy.position.set(mx, my, mz);
    dummy.rotation.set(0, -a + Math.PI / 2, 0);
    const sc = 0.85 + rng() * 0.65;
    dummy.scale.set(sc, 0.8 + rng() * 0.5, 1);
    dummy.updateMatrix();
    mistInst.setMatrixAt(i, dummy.matrix);
  }
  mistInst.instanceMatrix.needsUpdate = true;
  group.add(mistInst);

  // 5. Lightweight architectural stone/plaster weathering pass (1 shared texture pair, NO onBeforeCompile)
  const skipSet = new Set<THREE.Object3D>();
  for (let i = 0; i < skipRoots.length; i++) {
    skipRoots[i].traverse((child) => skipSet.add(child));
  }

  const { normalMap: stoneNormal, roughnessMap: stoneRough } = createArchitecturalStoneMaps(ownedTextures);
  const visitedMats = new WeakSet<THREE.Material>();
  let patchedCount = 0;
  group.traverse((obj) => {
    if (patchedCount >= 64) return;
    if (!(obj instanceof THREE.Mesh) || obj instanceof THREE.InstancedMesh) return;
    if (obj === hillRing || skipSet.has(obj)) return;
    const mat = obj.material;
    if (!(mat instanceof THREE.MeshStandardMaterial)) return;
    if (visitedMats.has(mat)) return;
    visitedMats.add(mat);
    // Only enrich flat matte untextured landmark/building stone/plaster surfaces
    if (mat.map || mat.normalMap || mat.transparent || mat.metalness > 0.35 || mat.emissiveIntensity > 0.25) {
      return;
    }
    if (mat.roughness < 0.45) return;
    mat.normalMap = stoneNormal;
    mat.normalScale.set(0.28, 0.28);
    mat.roughnessMap = stoneRough;
    mat.needsUpdate = true;
    patchedCount++;
  });

  // 6. Crisp 4-draw-call Instanced Building Upgrade Pass (Foundation AO Plinths, Roof Cornices,
  //    Framed Multi-Storey Night-Lit Windows & Projecting Balcony/Chajja Ledges)
  group.updateMatrixWorld(true);
  const boxScratch = new THREE.Box3();
  const sizeScratch = new THREE.Vector3();
  const centerScratch = new THREE.Vector3();
  const quatScratch = new THREE.Quaternion();
  const eulerScratch = new THREE.Euler();
  interface BuildingCandidate {
    cx: number;
    cy: number;
    cz: number;
    w: number;
    h: number;
    d: number;
    minY: number;
    maxY: number;
  }
  const candidates: BuildingCandidate[] = [];
  const maxBuildings = 96;

  group.traverse((obj) => {
    if (candidates.length >= maxBuildings) return;
    if (!(obj instanceof THREE.Mesh) || obj instanceof THREE.InstancedMesh) return;
    if (obj === hillRing || skipSet.has(obj)) return;
    if (!(obj.geometry instanceof THREE.BoxGeometry)) return;
    const mat = obj.material;
    if (Array.isArray(mat)) return;
    if (!(mat instanceof THREE.MeshStandardMaterial)) return;
    if (mat.transparent || mat.metalness > 0.65 || mat.emissiveIntensity > 0.3) return;
    // Skip already-textured walls that likely hold signage or custom maps
    if (mat.map) return;

    // Only apply axis-aligned trims to upright cardinal-facing boxes so windows sit flush
    obj.getWorldQuaternion(quatScratch);
    eulerScratch.setFromQuaternion(quatScratch, 'YXZ');
    if (Math.abs(eulerScratch.x) > 0.08 || Math.abs(eulerScratch.z) > 0.08) return;
    if (Math.abs(Math.sin(eulerScratch.y * 2)) > 0.14) return;

    boxScratch.setFromObject(obj);
    boxScratch.getSize(sizeScratch);
    boxScratch.getCenter(centerScratch);
    const w = sizeScratch.x;
    const h = sizeScratch.y;
    const d = sizeScratch.z;
    // Only upgrade actual building/house/tower volumes (skip thin roads, roofs, posts, huge walls)
    if (w < 2.6 || d < 2.6 || h < 2.9 || h > 34 || Math.max(w, d) > 36) return;
    if (Math.max(w, d) / Math.min(w, d) > 3.8) return;
    if (boxScratch.max.y < waterLevel + 0.5) return;

    candidates.push({
      cx: centerScratch.x,
      cy: centerScratch.y,
      cz: centerScratch.z,
      w,
      h,
      d,
      minY: boxScratch.min.y,
      maxY: boxScratch.max.y,
    });
  });

  let windowMat: THREE.MeshStandardMaterial | null = null;

  if (candidates.length > 0) {
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.94,
      metalness: 0.04,
      normalMap: stoneNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
    });
    const corniceMat = new THREE.MeshStandardMaterial({
      color: biome === 'rajasthan' ? 0x9a3412 : biome === 'hyderabad' ? 0x645d54 : 0x475569,
      roughness: 0.86,
      metalness: 0.05,
    });
    const balconyMat = new THREE.MeshStandardMaterial({
      color: biome === 'rajasthan' ? 0xe7c8a0 : 0xcbd5e1,
      roughness: 0.82,
      metalness: 0.06,
    });
    const { map: winMap, emissiveMap: winEmissive } = createFacadeWindowPanelTexture(ownedTextures);
    const winGeo = new THREE.PlaneGeometry(1, 1);
    windowMat = new THREE.MeshStandardMaterial({
      map: winMap,
      emissive: new THREE.Color(0xffd27d),
      emissiveMap: winEmissive,
      emissiveIntensity: 0.16,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.22,
      metalness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.FrontSide,
    });

    const nB = candidates.length;
    const plinthInst = new THREE.InstancedMesh(unitBoxGeo, plinthMat, nB);
    const corniceInst = new THREE.InstancedMesh(unitBoxGeo, corniceMat, nB);
    const winInst = new THREE.InstancedMesh(winGeo, windowMat, nB * 4);
    const balconyInst = new THREE.InstancedMesh(unitBoxGeo, balconyMat, nB * 2);
    plinthInst.name = 'StateBuildingPlinths';
    corniceInst.name = 'StateBuildingCornices';
    winInst.name = 'StateBuildingWindows';
    balconyInst.name = 'StateBuildingBalconies';

    let wIdx = 0;
    let bIdx = 0;
    for (let i = 0; i < nB; i++) {
      const b = candidates[i];
      // Grounded darkened stone plinth base
      dummy.position.set(b.cx, b.minY + 0.22, b.cz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w + 0.44, 0.48, b.d + 0.44);
      dummy.updateMatrix();
      plinthInst.setMatrixAt(i, dummy.matrix);

      // Overhanging roof parapet cornice rim
      dummy.position.set(b.cx, b.maxY + 0.16, b.cz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w + 0.6, 0.42, b.d + 0.6);
      dummy.updateMatrix();
      corniceInst.setMatrixAt(i, dummy.matrix);

      // Crisp recessed framed window panels on all 4 vertical facades
      const winH = Math.max(1.8, b.h - 1.15);
      const winY = b.minY + 0.55 + winH * 0.5;
      const sides: Array<[number, number, number, number]> = [
        [0, b.d * 0.5 + 0.08, 0, b.w * 0.84],
        [0, -b.d * 0.5 - 0.08, Math.PI, b.w * 0.84],
        [b.w * 0.5 + 0.08, 0, Math.PI * 0.5, b.d * 0.84],
        [-b.w * 0.5 - 0.08, 0, -Math.PI * 0.5, b.d * 0.84],
      ];
      for (let s = 0; s < 4; s++) {
        const [ox, oz, ry, sw] = sides[s];
        dummy.position.set(b.cx + ox, winY, b.cz + oz);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.set(sw, winH, 1);
        dummy.updateMatrix();
        winInst.setMatrixAt(wIdx++, dummy.matrix);
      }

      // Projecting concrete chajja / balcony ledge on multi-storey buildings
      if (b.h >= 4.4) {
        const ledgeY = b.minY + b.h * 0.52;
        dummy.position.set(b.cx, ledgeY, b.cz + b.d * 0.5 + 0.24);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w * 0.72, 0.18, 0.56);
        dummy.updateMatrix();
        balconyInst.setMatrixAt(bIdx++, dummy.matrix);

        dummy.position.set(b.cx, ledgeY, b.cz - b.d * 0.5 - 0.24);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w * 0.72, 0.18, 0.56);
        dummy.updateMatrix();
        balconyInst.setMatrixAt(bIdx++, dummy.matrix);
      }
    }

    winInst.count = wIdx;
    balconyInst.count = bIdx;
    plinthInst.instanceMatrix.needsUpdate = true;
    corniceInst.instanceMatrix.needsUpdate = true;
    winInst.instanceMatrix.needsUpdate = true;
    balconyInst.instanceMatrix.needsUpdate = true;
    group.add(plinthInst, corniceInst, winInst, balconyInst);
  }

  // 7. Realistic Layered Organic Trees + Under-Tree Ground Shadow Discs (3 draw calls total)
  const treeCount = biome === 'rajasthan' || biome === 'ladakh' ? 22 : biome === 'kerala' || biome === 'northeast' ? 52 : 40;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.42, 4.4, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
  // Sculpted organic foliage cluster (3 overlapping perturbed spheres merged by vertex offsets in 1 draw call)
  const canopyGeo = new THREE.IcosahedronGeometry(2.15, 1);
  const cPos = canopyGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const puff = 0.88 + Math.sin(vx * 1.9 + vz * 1.4) * 0.16 + Math.cos(vy * 2.3) * 0.12;
    cPos.setXYZ(i, vx * puff * 1.18, vy * puff * 0.72, vz * puff * 1.12);
  }
  canopyGeo.computeVertexNormals();
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.02,
  });

  const shadowTexCanvas = document.createElement('canvas');
  shadowTexCanvas.width = 64;
  shadowTexCanvas.height = 64;
  const sCtx = shadowTexCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  sGrad.addColorStop(0, 'rgba(9,12,18,0.46)');
  sGrad.addColorStop(0.6, 'rgba(9,12,18,0.2)');
  sGrad.addColorStop(1, 'rgba(9,12,18,0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 64, 64);
  const shadowDiscTex = new THREE.CanvasTexture(shadowTexCanvas);
  shadowDiscTex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(shadowDiscTex);

  const shadowGeo = new THREE.PlaneGeometry(5.6, 5.6);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowDiscTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount * 2);
  const treeShadowInst = new THREE.InstancedMesh(shadowGeo, shadowMat, treeCount);
  trunkInst.name = 'StateLayeredTreeTrunks';
  canopyInst.name = 'StateLayeredTreeCanopies';
  treeShadowInst.name = 'StateTreeGroundShadows';

  const leafA = new THREE.Color(pal.grassBase).lerp(new THREE.Color(0x166534), 0.45);
  const leafB = new THREE.Color(pal.grassTip).lerp(new THREE.Color(0x22c55e), 0.25);
  let tCnt = 0;
  let lobeCnt = 0;
  for (let tries = 0; tries < treeCount * 16 && tCnt < treeCount; tries++) {
    const r = 34 + rng() * 195;
    const ang = rng() * Math.PI * 2;
    const x = Math.cos(ang) * r;
    const z = Math.sin(ang) * r;
    if (x < -38 && x > -152 && z > -2 && z < 98) continue;
    if (isWater(x, z) || isDirtOrSand(x, z)) continue;
    const y = getHeight(x, z);
    if (y < waterLevel + 0.45 || y > 30) continue;

    const sc = 0.8 + rng() * 0.58;
    const lean = (rng() - 0.5) * 0.14;
    dummy.position.set(x, y + 2.0 * sc, z);
    dummy.rotation.set(lean, rng() * Math.PI * 2, lean * 0.7);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(tCnt, dummy.matrix);

    // Lower main foliage crown
    dummy.position.set(x, y + 4.3 * sc, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(sc * 1.15, sc * 0.92, sc * 1.1);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(lobeCnt, dummy.matrix);
    tint.copy(leafA).lerp(leafB, rng() * 0.55);
    canopyInst.setColorAt(lobeCnt, tint);
    lobeCnt++;

    // Upper offset crown lobe for natural layered silhouette
    dummy.position.set(x + (rng() - 0.5) * 1.1 * sc, y + 5.7 * sc, z + (rng() - 0.5) * 1.1 * sc);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(sc * 0.78, sc * 0.76, sc * 0.78);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(lobeCnt, dummy.matrix);
    tint.copy(leafB).lerp(leafA, rng() * 0.45);
    canopyInst.setColorAt(lobeCnt, tint);
    lobeCnt++;

    // Soft under-tree ground shadow disc
    dummy.position.set(x, y + 0.08, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(sc * 1.08);
    dummy.updateMatrix();
    treeShadowInst.setMatrixAt(tCnt, dummy.matrix);

    tCnt++;
  }
  trunkInst.count = tCnt;
  canopyInst.count = lobeCnt;
  treeShadowInst.count = tCnt;
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  treeShadowInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  group.add(trunkInst, canopyInst, treeShadowInst);

  // 8. Instanced State Streetlights + Warm Night Lantern Pools (3 draw calls total)
  const lampSpots: Array<[number, number]> = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rad = i % 2 === 0 ? 44 : 78;
    const lx = Math.cos(a) * rad;
    const lz = Math.sin(a) * rad;
    if (lx < -40 && lx > -145 && lz > 6 && lz < 90) continue;
    if (isWater(lx, lz)) continue;
    lampSpots.push([lx, lz]);
  }
  let bulbMat: THREE.MeshBasicMaterial | null = null;
  let poolMat: THREE.MeshBasicMaterial | null = null;
  if (lampSpots.length > 0) {
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.12, 6.2, 5);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.72 });
    const bulbGeo = new THREE.SphereGeometry(0.28, 6, 6);
    bulbMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    const poolTexCanvas = document.createElement('canvas');
    poolTexCanvas.width = 64;
    poolTexCanvas.height = 64;
    const pCtx = poolTexCanvas.getContext('2d')!;
    const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    pGrad.addColorStop(0, 'rgba(253,224,71,0.58)');
    pGrad.addColorStop(0.55, 'rgba(245,158,11,0.2)');
    pGrad.addColorStop(1, 'rgba(245,158,11,0)');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 64, 64);
    const poolTex = new THREE.CanvasTexture(poolTexCanvas);
    poolTex.colorSpace = THREE.SRGBColorSpace;
    ownedTextures.push(poolTex);

    const poolGeo = new THREE.PlaneGeometry(11.5, 11.5);
    poolGeo.rotateX(-Math.PI / 2);
    poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampSpots.length);
    const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampSpots.length);
    const poolInst = new THREE.InstancedMesh(poolGeo, poolMat, lampSpots.length);
    poleInst.name = 'StateStreetlightPoles';
    bulbInst.name = 'StateStreetlightBulbs';
    poolInst.name = 'StateStreetlightPools';

    for (let i = 0; i < lampSpots.length; i++) {
      const [lx, lz] = lampSpots[i];
      const ly = getHeight(lx, lz);
      dummy.position.set(lx, ly + 3.1, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      poleInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lx, ly + 6.25, lz);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lx, ly + 0.07, lz);
      dummy.updateMatrix();
      poolInst.setMatrixAt(i, dummy.matrix);
    }
    poleInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    poolInst.instanceMatrix.needsUpdate = true;
    group.add(poleInst, bulbInst, poolInst);
  }

  // 9. Mega Stunt Ramps (3 bold striped launch ramps per state map!)
  const ramps: StuntRampZone[] = [];
  const rampStripeCanvas = document.createElement('canvas');
  rampStripeCanvas.width = 128;
  rampStripeCanvas.height = 128;
  const rsCtx = rampStripeCanvas.getContext('2d')!;
  rsCtx.fillStyle = '#1e293b';
  rsCtx.fillRect(0, 0, 128, 128);
  rsCtx.fillStyle = '#facc15';
  for (let y = -128; y < 256; y += 32) {
    rsCtx.beginPath();
    rsCtx.moveTo(0, y);
    rsCtx.lineTo(128, y - 48);
    rsCtx.lineTo(128, y - 34);
    rsCtx.lineTo(0, y + 14);
    rsCtx.closePath();
    rsCtx.fill();
  }
  const rampTex = new THREE.CanvasTexture(rampStripeCanvas);
  rampTex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(rampTex);

  const rampShape = new THREE.Shape();
  rampShape.moveTo(0, 0);
  rampShape.lineTo(8.5, 0);
  rampShape.lineTo(8.5, 2.75);
  rampShape.closePath();
  const rampGeo = new THREE.ExtrudeGeometry(rampShape, { depth: 4.8, bevelEnabled: false });
  rampGeo.translate(-4.25, 0, -2.4);
  rampGeo.rotateY(-Math.PI / 2);
  const rampMat = new THREE.MeshStandardMaterial({ map: rampTex, roughness: 0.65, metalness: 0.25 });

  const rampPresets: Array<[number, number, number, string]> = [
    [28, -58, 0, 'NORTH MEGA JUMP'],
    [-26, -78, Math.PI * 0.5, 'WEST OVERDRIVE RAMP'],
    [62, 42, Math.PI, 'LAKEFRONT SKY LAUNCH'],
  ];
  for (let i = 0; i < rampPresets.length; i++) {
    const [rx, rz, heading, label] = rampPresets[i];
    if (isWater(rx, rz)) continue;
    const ry = getHeight(rx, rz);
    const mesh = new THREE.Mesh(rampGeo, rampMat);
    mesh.position.set(rx, ry, rz);
    mesh.rotation.y = heading;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    group.add(mesh);
    ramps.push({ x: rx, z: rz, heading, width: 4.8, length: 8.5, label });
  }

  // 10. Parked Vehicle & Dynamic NPC Soft Contact Shadow Discs (2 draw calls, reuses shadowDiscTex)
  const vehShadowGeo = new THREE.PlaneGeometry(3.2, 5.2);
  vehShadowGeo.rotateX(-Math.PI / 2);
  const vehShadowMat = new THREE.MeshBasicMaterial({
    map: shadowDiscTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const vehShadowInst =
    vehicleRoots.length > 0
      ? new THREE.InstancedMesh(vehShadowGeo, vehShadowMat, vehicleRoots.length)
      : null;
  if (vehShadowInst) {
    vehShadowInst.name = 'StateVehicleContactShadows';
    vehShadowInst.frustumCulled = false;
    group.add(vehShadowInst);
  } else {
    vehShadowGeo.dispose();
    vehShadowMat.dispose();
  }

  const npcShadowGeo = new THREE.PlaneGeometry(1.45, 1.45);
  npcShadowGeo.rotateX(-Math.PI / 2);
  const npcShadowMat = new THREE.MeshBasicMaterial({
    map: shadowDiscTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const npcShadowInst =
    npcRoots.length > 0
      ? new THREE.InstancedMesh(npcShadowGeo, npcShadowMat, npcRoots.length)
      : null;
  if (npcShadowInst) {
    npcShadowInst.name = 'StateNpcContactShadows';
    npcShadowInst.frustumCulled = false;
    group.add(npcShadowInst);
  } else {
    npcShadowGeo.dispose();
    npcShadowMat.dispose();
  }

  const syncContactShadows = () => {
    if (vehShadowInst) {
      for (let i = 0; i < vehicleRoots.length; i++) {
        const obj = vehicleRoots[i];
        const gy = getHeight(obj.position.x, obj.position.z);
        dummy.position.set(obj.position.x, gy + 0.06, obj.position.z);
        dummy.rotation.set(0, obj.rotation.y, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        vehShadowInst.setMatrixAt(i, dummy.matrix);
      }
      vehShadowInst.instanceMatrix.needsUpdate = true;
    }
    if (npcShadowInst) {
      for (let i = 0; i < npcRoots.length; i++) {
        const obj = npcRoots[i];
        const gy = getHeight(obj.position.x, obj.position.z);
        dummy.position.set(obj.position.x, gy + 0.05, obj.position.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        npcShadowInst.setMatrixAt(i, dummy.matrix);
      }
      npcShadowInst.instanceMatrix.needsUpdate = true;
    }
  };
  syncContactShadows();

  // 11. Central Monument Golden Uplift Glow Cones & Dusk/Night Ambient Fireflies
  const upliftGeo = new THREE.ConeGeometry(8.2, 19, 14, 1, true);
  const upliftMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.04,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const upliftSpots: Array<[number, number, number]> = [
    [0, 0, 1.15],
    [16, 18, 0.72],
    [-16, 18, 0.72],
  ];
  for (let i = 0; i < upliftSpots.length; i++) {
    const [ux, uz, sc] = upliftSpots[i];
    if (isWater(ux, uz) && i > 0) continue;
    const uy = getHeight(ux, uz);
    const m = new THREE.Mesh(upliftGeo, upliftMat);
    m.name = 'StateMonumentUpliftGlow';
    m.position.set(ux, uy + 9.2 * sc, uz);
    m.scale.setScalar(sc);
    group.add(m);
  }

  const ffCount = 44;
  const ffBase = new Float32Array(ffCount * 3);
  const ffPos = new Float32Array(ffCount * 3);
  const ffPhase = new Float32Array(ffCount);
  for (let i = 0; i < ffCount; i++) {
    const r = 18 + rng() * 98;
    const a = rng() * Math.PI * 2;
    const fx = Math.cos(a) * r;
    const fz = Math.sin(a) * r;
    const fy = Math.max(waterLevel + 1.4, getHeight(fx, fz) + 1.3 + rng() * 3.8);
    ffBase[i * 3] = fx;
    ffBase[i * 3 + 1] = fy;
    ffBase[i * 3 + 2] = fz;
    ffPos[i * 3] = fx;
    ffPos[i * 3 + 1] = fy;
    ffPos[i * 3 + 2] = fz;
    ffPhase[i] = rng() * Math.PI * 2;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({
    color: 0xd9f99d,
    size: 0.72,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  fireflies.name = 'StateNightFireflies';
  fireflies.frustumCulled = false;
  group.add(fireflies);

  // 12. State Airport Blinking Runway Approach Lights & Glowing Railway Platform Edge Strips
  const runwayCount = 16; // 8 per side along x = -86 & -66, z = 10..80
  const rwGeo = new THREE.SphereGeometry(0.32, 6, 6);
  const rwMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const rwInst = new THREE.InstancedMesh(rwGeo, rwMat, runwayCount);
  rwInst.name = 'StateRunwayApproachLights';
  const rwColor = new THREE.Color();
  let rwIdx = 0;
  for (let i = 0; i < 8; i++) {
    const rz = 10 + i * 10;
    const sides = [-86, -66];
    for (let s = 0; s < sides.length; s++) {
      const rx = sides[s];
      const ry = getHeight(rx, rz);
      dummy.position.set(rx, ry + 0.34, rz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      rwInst.setMatrixAt(rwIdx, dummy.matrix);
      rwColor.setHex(i === 0 || i === 7 ? 0xf59e0b : 0x38bdf8);
      rwInst.setColorAt(rwIdx, rwColor);
      rwIdx++;
    }
  }
  rwInst.instanceMatrix.needsUpdate = true;
  if (rwInst.instanceColor) rwInst.instanceColor.needsUpdate = true;
  group.add(rwInst);

  const railStripGeo = new THREE.BoxGeometry(0.28, 0.08, 38);
  const railStripMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.42,
  });
  const railStripX = [-126, -117];
  for (let i = 0; i < railStripX.length; i++) {
    const sx = railStripX[i];
    const sy = getHeight(sx, 19);
    const strip = new THREE.Mesh(railStripGeo, railStripMat);
    strip.name = 'StateRailwayWarningStrip';
    strip.position.set(sx, sy + 0.14, 19);
    group.add(strip);
  }

  let shadowSyncAccum = 0;
  const baseMistOpacity = mistMat.opacity;

  return {
    ramps,
    update(dt: number, elapsed: number, isNight: boolean, isRaining = false): void {
      const nightVal = isNight ? 1 : 0;
      waterUniforms.uTime.value = elapsed;
      waterUniforms.uNight.value = nightVal;
      grassUniforms.uTime.value = elapsed;
      grassUniforms.uNight.value = nightVal;
      mistMat.opacity = isRaining
        ? Math.min(0.42, baseMistOpacity * 1.45)
        : isNight
          ? baseMistOpacity * 0.42
          : baseMistOpacity;
      if (windowMat) {
        windowMat.emissiveIntensity = isNight ? 1.08 : isRaining ? 0.34 : 0.14;
      }
      if (poolMat) {
        poolMat.opacity = isNight ? 0.72 : isRaining ? 0.22 : 0.04;
      }
      if (bulbMat) {
        bulbMat.color.setHex(isNight ? 0xfef08a : isRaining ? 0xfde68a : 0x94a3b8);
      }

      // Sync parked vehicle + dynamic NPC ground shadow discs (~15 Hz keeps mobile CPU icy cool)
      shadowSyncAccum += dt;
      if (shadowSyncAccum >= 0.065) {
        shadowSyncAccum = 0;
        syncContactShadows();
      }

      // Monument uplift glow cones brighten warmly at night / storm
      upliftMat.opacity = isNight
        ? 0.22 + Math.sin(elapsed * 1.4) * 0.03
        : isRaining
          ? 0.09
          : 0.03;

      // Ambient drifting fireflies at dusk/night
      const ffTargetOp = isNight ? 0.85 : isRaining ? 0.18 : 0.0;
      ffMat.opacity = ffTargetOp;
      if (ffTargetOp > 0.02) {
        const attr = ffGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < ffCount; i++) {
          const ph = ffPhase[i];
          attr.setXYZ(
            i,
            ffBase[i * 3] + Math.sin(elapsed * 0.7 + ph) * 2.1,
            ffBase[i * 3 + 1] + Math.sin(elapsed * 1.5 + ph * 1.7) * 0.75,
            ffBase[i * 3 + 2] + Math.cos(elapsed * 0.65 + ph) * 2.1,
          );
        }
        attr.needsUpdate = true;
      }

      // Blinking wave runway approach lights + pulsing railway warning edge strip
      const rwPulse = 0.55 + Math.sin(elapsed * 6.5) * 0.45;
      rwMat.color.setHex(
        isNight || isRaining
          ? rwPulse > 0.5
            ? 0xfef08a
            : 0x38bdf8
          : 0x64748b,
      );
      railStripMat.opacity = (isNight ? 0.78 : 0.36) + Math.sin(elapsed * 4.2) * 0.16;
    },
  };
}
