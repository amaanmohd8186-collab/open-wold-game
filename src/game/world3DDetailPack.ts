import * as THREE from 'three';
import type { ColliderBox } from './world';
import type { WeatherType } from './types';

export interface World3DDetailConfig {
  scene: THREE.Scene;
  colliders: ColliderBox[];
  getSurfaceHeight: (x: number, z: number) => number;
  isTouchDevice: boolean;
  isSoftwareGl: boolean;
}

export interface World3DDetailUpdateInput {
  dt: number;
  elapsed: number;
  visible: boolean;
  weather: WeatherType;
  wetness: number; // 0..1 smooth
  windStrength: number; // 0..1
  nightFactor: number; // 0..1
  lightningFlash: number; // 0..1
}

interface PuddleZone {
  x: number;
  z: number;
  r: number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * GPU-instanced 3D city detail layer (60 FPS safe, minimal draw calls):
 * - 3D concrete curbs, raised zebra crosswalk bars, manholes & storm drain grates
 * - Dynamic reflective rain puddles with animated concentric ripple shader
 * - Building-anchored 3D window sills/frames, steel balconies & AC compressor units
 * - Rooftop black/blue ribbed water tanks, tilted solar panels & blinking beacons
 * - Sidewalk market stalls, colored produce crates, bollards & wind-swaying 3D flora
 */
export class World3DDetailPack {
  public readonly root = new THREE.Group();
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];
  private readonly puddleZones: PuddleZone[] = [];

  private puddleMat!: THREE.ShaderMaterial;
  private floraMat!: THREE.MeshStandardMaterial;
  private beaconMat!: THREE.MeshBasicMaterial;
  private windowGlassMat!: THREE.MeshStandardMaterial;
  private puddleMesh!: THREE.InstancedMesh;
  private floraWindUniforms = { uTime: { value: 0 }, uWind: { value: 0.25 } };

  private disposed = false;

  constructor(cfg: World3DDetailConfig) {
    this.root.name = 'World3DDetailPack';
    const isLite = cfg.isTouchDevice || cfg.isSoftwareGl;
    const { colliders, getSurfaceHeight } = cfg;

    // ------------------------------------------------------------------
    // 1. 3D Road Curbs, Raised Crosswalk Bars, Manholes & Drain Grates
    // ------------------------------------------------------------------
    const roads = [
      { pos: -76, halfW: 7 },
      { pos: -38, halfW: 6 },
      { pos: 38, halfW: 6 },
      { pos: 76, halfW: 7 },
    ];
    const blockRanges: Array<[number, number]> = [
      [-67, -46],
      [-30, 30],
      [46, 67],
    ];

    const curbMats: THREE.Matrix4[] = [];
    const grateMats: THREE.Matrix4[] = [];
    const manholeMats: THREE.Matrix4[] = [];
    const bollardMats: THREE.Matrix4[] = [];
    const stallMats: Array<{ m: THREE.Matrix4; col: number }> = [];
    const crateMats: Array<{ m: THREE.Matrix4; col: number }> = [];
    const floraMats: Array<{ m: THREE.Matrix4; col: number }> = [];

    const addBoxMatrix = (arr: THREE.Matrix4[], x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) => {
      _p.set(x, y, z);
      _e.set(0, ry, 0);
      _q.setFromEuler(_e);
      _s.set(sx, sy, sz);
      _m.compose(_p, _q, _s);
      arr.push(_m.clone());
    };

    const isInsideBuilding = (x: number, z: number, pad = 0.7): boolean => {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (x >= c.minX - pad && x <= c.maxX + pad && z >= c.minZ - pad && z <= c.maxZ + pad) {
          return true;
        }
      }
      return false;
    };

    for (const r of roads) {
      for (const [a, b] of blockRanges) {
        const mid = (a + b) * 0.5;
        const len = b - a;
        // Vertical road running along Z at x = r.pos
        for (const side of [-1, 1]) {
          const cx = r.pos + side * (r.halfW + 0.24);
          if (!isInsideBuilding(cx, mid, 0.2)) {
            addBoxMatrix(curbMats, cx, 0.085, mid, 0.42, 0.17, len, 0);
          }
          // Storm drain grates tucked along curb gutters
          for (const f of [0.25, 0.75]) {
            const gz = a + (b - a) * f;
            addBoxMatrix(grateMats, r.pos + side * (r.halfW - 0.58), 0.056, gz, 0.56, 0.03, 0.92, 0);
          }
          // Corner bollards protecting pedestrians
          if (!isLite) {
            for (const end of [a + 0.8, b - 0.8]) {
              const bx = r.pos + side * (r.halfW + 0.82);
              if (!isInsideBuilding(bx, end, 0.45)) {
                addBoxMatrix(bollardMats, bx, 0.45, end, 1, 1, 1, 0);
              }
            }
          }
        }
        // Horizontal road running along X at z = r.pos
        for (const side of [-1, 1]) {
          const cz = r.pos + side * (r.halfW + 0.24);
          if (!isInsideBuilding(mid, cz, 0.2)) {
            addBoxMatrix(curbMats, mid, 0.085, cz, len, 0.17, 0.42, 0);
          }
          for (const f of [0.3, 0.7]) {
            const gx = a + (b - a) * f;
            addBoxMatrix(grateMats, gx, 0.056, r.pos + side * (r.halfW - 0.58), 0.92, 0.03, 0.56, 0);
          }
        }
        // Manhole covers along road spine
        addBoxMatrix(manholeMats, r.pos + (hash1(r.pos + mid) - 0.5) * 1.4, 0.055, mid, 1, 1, 1, 0);
        addBoxMatrix(manholeMats, mid, 0.055, r.pos + (hash1(r.pos * 2 + mid) - 0.5) * 1.4, 1, 1, 1, 0);

        // Puddles near gutter dips
        const pSeed = r.pos * 3.1 + a * 0.7;
        const pSide = hash1(pSeed) > 0.5 ? 1 : -1;
        const px = r.pos + pSide * (r.halfW - 2.3);
        const pz = a + 3 + hash1(pSeed + 5) * Math.max(4, len - 6);
        this.puddleZones.push({ x: px, z: pz, r: 2.3 + hash1(pSeed + 11) * 1.9 });

        const hx = a + 3 + hash1(pSeed + 19) * Math.max(4, len - 6);
        const hz = r.pos - pSide * (r.halfW - 2.4);
        this.puddleZones.push({ x: hx, z: hz, r: 2.1 + hash1(pSeed + 23) * 1.8 });
      }
    }

    // Raised 3D Zebra Crosswalk bars at all intersections
    const crosswalkMats: THREE.Matrix4[] = [];
    for (const rx of roads) {
      for (const rz of roads) {
        const half = Math.max(rx.halfW, rz.halfW);
        // Skip outer corner edges where roads don't continue beyond 84m
        for (const side of [-1, 1]) {
          // Z-facing crosswalks (north/south of intersection)
          const cz = rz.pos + side * (half + 1.85);
          if (Math.abs(cz) < 81) {
            const stripeCount = Math.floor((rx.halfW * 2 - 2.2) / 1.45);
            for (let s = 0; s < stripeCount; s++) {
              const sx = rx.pos - (stripeCount - 1) * 0.725 + s * 1.45;
              addBoxMatrix(crosswalkMats, sx, 0.052, cz, 0.62, 0.018, 2.75, 0);
            }
          }
          // X-facing crosswalks (east/west of intersection)
          const cx = rx.pos + side * (half + 1.85);
          if (Math.abs(cx) < 81) {
            const stripeCount = Math.floor((rz.halfW * 2 - 2.2) / 1.45);
            for (let s = 0; s < stripeCount; s++) {
              const sz = rz.pos - (stripeCount - 1) * 0.725 + s * 1.45;
              addBoxMatrix(crosswalkMats, cx, 0.052, sz, 2.75, 0.018, 0.62, 0);
            }
          }
        }
      }
    }

    // Concrete curb batch
    const curbGeo = this.trackGeo(new THREE.BoxGeometry(1, 1, 1));
    const curbMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.88, metalness: 0.04 }),
    );
    const curbInst = new THREE.InstancedMesh(curbGeo, curbMat, curbMats.length);
    curbInst.receiveShadow = true;
    curbMats.forEach((m, i) => curbInst.setMatrixAt(i, m));
    curbInst.instanceMatrix.needsUpdate = true;
    this.root.add(curbInst);

    // Raised crosswalk batch
    const cwGeo = this.trackGeo(new THREE.BoxGeometry(1, 1, 1));
    const cwMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe8e4d8,
        roughness: 0.72,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    const cwInst = new THREE.InstancedMesh(cwGeo, cwMat, crosswalkMats.length);
    cwInst.receiveShadow = true;
    crosswalkMats.forEach((m, i) => cwInst.setMatrixAt(i, m));
    cwInst.instanceMatrix.needsUpdate = true;
    this.root.add(cwInst);

    // Drain grates
    const grateGeo = this.trackGeo(new THREE.BoxGeometry(1, 1, 1));
    const grateMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.52, metalness: 0.78 }),
    );
    const grateInst = new THREE.InstancedMesh(grateGeo, grateMat, grateMats.length);
    grateMats.forEach((m, i) => grateInst.setMatrixAt(i, m));
    grateInst.instanceMatrix.needsUpdate = true;
    this.root.add(grateInst);

    // Cast-iron round manhole covers
    const manGeo = this.trackGeo(new THREE.CylinderGeometry(0.46, 0.48, 0.028, 12));
    const manInst = new THREE.InstancedMesh(manGeo, grateMat, manholeMats.length);
    manholeMats.forEach((m, i) => manInst.setMatrixAt(i, m));
    manInst.instanceMatrix.needsUpdate = true;
    this.root.add(manInst);

    // Steel street bollards
    if (bollardMats.length > 0) {
      const bolGeo = this.trackGeo(new THREE.CylinderGeometry(0.085, 0.1, 0.78, 8));
      const bolMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.82 }),
      );
      const bolInst = new THREE.InstancedMesh(bolGeo, bolMat, bollardMats.length);
      bolInst.castShadow = false;
      bollardMats.forEach((m, i) => bolInst.setMatrixAt(i, m));
      bolInst.instanceMatrix.needsUpdate = true;
      this.root.add(bolInst);
    }

    // ------------------------------------------------------------------
    // 2. Dynamic Reflective Rain Puddles (Custom Fresnel + Ripple Shader)
    // ------------------------------------------------------------------
    const puddleGeo = this.trackGeo(new THREE.CircleGeometry(1, 18));
    puddleGeo.rotateX(-Math.PI / 2);
    this.puddleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uWetness: { value: 0.08 },
        uRain: { value: 0 },
        uNight: { value: 0 },
        uLightning: { value: 0 },
        uSkyTint: { value: new THREE.Color(0x9bd2f5) },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uWetness;
        uniform float uRain;
        uniform float uNight;
        uniform float uLightning;
        uniform vec3 uSkyTint;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec2 c = vUv * 2.0 - 1.0;
          float angle = atan(c.y, c.x);
          float wobble = 0.09 * sin(angle * 3.0 + vWorldPos.x * 0.4) + 0.06 * cos(angle * 5.0 - vWorldPos.z * 0.5);
          float d = length(c) + wobble;
          float edge = smoothstep(0.95, 0.42, d);
          if (edge < 0.02 || uWetness < 0.03) discard;

          // Animated concentric raindrop ripples across puddle surface
          float ripple = 0.0;
          if (uRain > 0.05) {
            vec2 g = vWorldPos.xz * 1.15;
            vec2 cell = floor(g);
            vec2 f = fract(g) - 0.5;
            float rnd = hash21(cell);
            float t = fract(uTime * (0.9 + rnd * 0.6) + rnd * 3.7);
            float r = length(f);
            float ring = smoothstep(0.06, 0.0, abs(r - t * 0.46)) * (1.0 - t);
            ripple = ring * uRain * 0.65;
          }

          vec3 V = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);

          vec3 darkAsphalt = vec3(0.04, 0.05, 0.07);
          vec3 skyRefl = mix(uSkyTint, vec3(0.14, 0.24, 0.42), uNight * 0.78);
          // Warm amber streetlamp reflection glint at night
          vec3 neonGlint = vec3(1.0, 0.65, 0.28) * uNight * 0.22 * smoothstep(0.3, 0.9, sin(vWorldPos.x * 0.35 + uTime * 0.4) * 0.5 + 0.5);
          vec3 col = mix(darkAsphalt, skyRefl, clamp(fresnel * 0.85 + 0.22, 0.0, 0.92)) + neonGlint;
          col += vec3(0.75, 0.88, 1.0) * (ripple + uLightning * 0.85);

          float alpha = edge * uWetness * mix(0.45, 0.78, fresnel);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    this.mats.push(this.puddleMat);

    this.puddleMesh = new THREE.InstancedMesh(puddleGeo, this.puddleMat, this.puddleZones.length);
    this.puddleZones.forEach((pz, i) => {
      _p.set(pz.x, 0.058, pz.z);
      _e.set(0, hash1(i * 19.3) * Math.PI * 2, 0);
      _q.setFromEuler(_e);
      _s.set(pz.r, 1, pz.r * (0.68 + hash1(i * 7.7) * 0.36));
      _m.compose(_p, _q, _s);
      this.puddleMesh.setMatrixAt(i, _m);
    });
    this.puddleMesh.instanceMatrix.needsUpdate = true;
    this.puddleMesh.frustumCulled = false;
    this.root.add(this.puddleMesh);

    // ------------------------------------------------------------------
    // 3. Real Building-Anchored 3D Windows, Balconies, AC Units & Roofs
    // ------------------------------------------------------------------
    const windowMats: Array<{ m: THREE.Matrix4; col: number }> = [];
    const frameMats: THREE.Matrix4[] = [];
    const balconySlabMats: THREE.Matrix4[] = [];
    const balconyRailMats: THREE.Matrix4[] = [];
    const acMats: THREE.Matrix4[] = [];
    const tankMats: Array<{ m: THREE.Matrix4; col: number }> = [];
    const solarMats: THREE.Matrix4[] = [];
    const beaconMats: THREE.Matrix4[] = [];

    const bldgCap = isLite ? 55 : 130;
    let bldgCount = 0;

    for (let i = 0; i < colliders.length && bldgCount < bldgCap; i++) {
      const c = colliders[i];
      const w = c.maxX - c.minX;
      const d = c.maxZ - c.minZ;
      const minY = c.minY ?? 0;
      const maxY = c.maxY ?? 0;
      const h = maxY - minY;
      // Only decorate genuine mainland city buildings (skip seawalls, thin fences, trees)
      if (minY > 2.5 || w < 6.5 || d < 6.5 || h < 5.2 || w > 42 || d > 42) continue;
      if (Math.abs(c.minX) > 94 || Math.abs(c.maxX) > 94 || Math.abs(c.minZ) > 94 || Math.abs(c.maxZ) > 94) continue;
      if (c.label && /seawall|wall|bridge|pier|dock|fence|tree|palm|pole/i.test(c.label)) continue;

      bldgCount++;
      const cx = (c.minX + c.maxX) * 0.5;
      const cz = (c.minZ + c.maxZ) * 0.5;
      const seed = cx * 1.37 + cz * 2.13;

      // Rooftop black/blue ribbed water tanks
      const numTanks = isLite ? 1 : h > 12 ? 2 : 1;
      for (let t = 0; t < numTanks; t++) {
        const tx = cx + (hash1(seed + t * 11) - 0.5) * Math.max(2, w - 4.2);
        const tz = cz + (hash1(seed + t * 17 + 3) - 0.5) * Math.max(2, d - 4.2);
        _p.set(tx, maxY + 0.85, tz);
        _q.identity();
        _s.set(1, 1, 1);
        _m.compose(_p, _q, _s);
        tankMats.push({
          m: _m.clone(),
          col: hash1(seed + t * 5) > 0.35 ? 0x161c24 : 0x0f3b66,
        });
      }

      // Tilted rooftop solar panel array
      if (w >= 9 && d >= 9 && hash1(seed + 41) > 0.35) {
        _p.set(cx + (hash1(seed + 43) - 0.5) * (w * 0.35), maxY + 0.42, cz + (hash1(seed + 47) - 0.5) * (d * 0.35));
        _e.set(0.32, hash1(seed + 51) > 0.5 ? 0 : Math.PI * 0.5, 0);
        _q.setFromEuler(_e);
        _s.set(Math.min(4.2, w * 0.28), 0.1, Math.min(2.6, d * 0.22));
        _m.compose(_p, _q, _s);
        solarMats.push(_m.clone());
      }

      // Blinking aviation beacon on tall buildings
      if (h >= 13) {
        addBoxMatrix(beaconMats, cx, maxY + 1.9, cz, 1, 1, 1, 0);
      }

      // Facade details on the 4 walls (AC units, recessed windows + sills, overhanging balconies)
      const floors = Math.min(isLite ? 3 : 5, Math.max(1, Math.floor((h - 2.6) / 3.4)));
      const sides: Array<{ nx: number; nz: number; len: number; ry: number; ox: number; oz: number }> = [
        { nx: 0, nz: 1, len: w, ry: 0, ox: cx, oz: c.maxZ + 0.08 },
        { nx: 0, nz: -1, len: w, ry: Math.PI, ox: cx, oz: c.minZ - 0.08 },
        { nx: 1, nz: 0, len: d, ry: Math.PI * 0.5, ox: c.maxX + 0.08, oz: cz },
        { nx: -1, nz: 0, len: d, ry: -Math.PI * 0.5, ox: c.minX - 0.08, oz: cz },
      ];

      for (let si = 0; si < 4; si++) {
        const s = sides[si];
        // Skip interior-hugging walls very close to another building
        const probeX = s.ox + s.nx * 1.4;
        const probeZ = s.oz + s.nz * 1.4;
        if (isInsideBuilding(probeX, probeZ, 0.2)) continue;

        const cols = Math.min(isLite ? 2 : 3, Math.max(1, Math.floor((s.len - 2.4) / 4.2)));
        for (let fl = 0; fl < floors; fl++) {
          const wy = minY + 3.4 + fl * 3.35;
          if (wy > maxY - 1.4) continue;
          for (let co = 0; co < cols; co++) {
            const offsetAlong = (co - (cols - 1) * 0.5) * 3.8;
            const wx = s.ox + s.nz * offsetAlong;
            const wz = s.oz - s.nx * offsetAlong;
            const wSeed = seed + si * 7 + fl * 13 + co * 31;

            // Extruded window frame + sill
            _p.set(wx + s.nx * 0.04, wy, wz + s.nz * 0.04);
            _e.set(0, s.ry, 0);
            _q.setFromEuler(_e);
            _s.set(1.65, 1.38, 0.14);
            _m.compose(_p, _q, _s);
            frameMats.push(_m.clone());

            // Recessed lit/reflective window pane
            const litRnd = hash1(wSeed);
            const winColor = litRnd > 0.62 ? 0xffd08a : litRnd > 0.35 ? 0x6ba8d1 : 0x1c2b3a;
            _p.set(wx + s.nx * 0.09, wy, wz + s.nz * 0.09);
            _s.set(1.42, 1.16, 0.05);
            _m.compose(_p, _q, _s);
            windowMats.push({ m: _m.clone(), col: winColor });

            // Cantilevered 3D Balcony with steel rail on selected mid-rise bays
            if (fl >= 1 && hash1(wSeed + 9) > 0.58) {
              _p.set(wx + s.nx * 0.54, wy - 0.88, wz + s.nz * 0.54);
              _s.set(2.35, 0.14, 1.05);
              _m.compose(_p, _q, _s);
              balconySlabMats.push(_m.clone());

              _p.set(wx + s.nx * 0.98, wy - 0.34, wz + s.nz * 0.98);
              _s.set(2.35, 0.72, 0.07);
              _m.compose(_p, _q, _s);
              balconyRailMats.push(_m.clone());
            }

            // Wall-mounted AC compressor unit beside window
            if (hash1(wSeed + 17) > 0.68) {
              const ax = wx + s.nz * 1.25 + s.nx * 0.24;
              const az = wz - s.nx * 1.25 + s.nz * 0.24;
              _p.set(ax, wy - 0.42, az);
              _s.set(0.72, 0.52, 0.38);
              _m.compose(_p, _q, _s);
              acMats.push(_m.clone());
            }
          }
        }
      }
    }

    // Build instanced building batches
    const boxGeo = this.trackGeo(new THREE.BoxGeometry(1, 1, 1));

    if (frameMats.length > 0) {
      const mat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.68, metalness: 0.22 }),
      );
      const inst = new THREE.InstancedMesh(boxGeo, mat, frameMats.length);
      frameMats.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.instanceMatrix.needsUpdate = true;
      this.root.add(inst);
    }

    this.windowGlassMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.12,
        metalness: 0.78,
        emissive: 0xffb75e,
        emissiveIntensity: 0.12,
      }),
    );
    if (windowMats.length > 0) {
      const inst = new THREE.InstancedMesh(boxGeo, this.windowGlassMat, windowMats.length);
      windowMats.forEach((item, i) => {
        inst.setMatrixAt(i, item.m);
        _c.setHex(item.col);
        inst.setColorAt(i, _c);
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      this.root.add(inst);
    }

    if (balconySlabMats.length > 0) {
      const slabMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.82, metalness: 0.08 }),
      );
      const slabInst = new THREE.InstancedMesh(boxGeo, slabMat, balconySlabMats.length);
      balconySlabMats.forEach((m, i) => slabInst.setMatrixAt(i, m));
      slabInst.instanceMatrix.needsUpdate = true;
      this.root.add(slabInst);

      const railMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85, wireframe: false }),
      );
      const railInst = new THREE.InstancedMesh(boxGeo, railMat, balconyRailMats.length);
      balconyRailMats.forEach((m, i) => railInst.setMatrixAt(i, m));
      railInst.instanceMatrix.needsUpdate = true;
      this.root.add(railInst);
    }

    if (acMats.length > 0) {
      const acMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xd8d5cd, roughness: 0.54, metalness: 0.36 }),
      );
      const acInst = new THREE.InstancedMesh(boxGeo, acMat, acMats.length);
      acMats.forEach((m, i) => acInst.setMatrixAt(i, m));
      acInst.instanceMatrix.needsUpdate = true;
      this.root.add(acInst);
    }

    if (tankMats.length > 0) {
      const tankGeo = this.trackGeo(new THREE.CylinderGeometry(0.72, 0.72, 1.55, 12));
      const tankMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.14 }),
      );
      const tankInst = new THREE.InstancedMesh(tankGeo, tankMat, tankMats.length);
      tankMats.forEach((t, i) => {
        tankInst.setMatrixAt(i, t.m);
        _c.setHex(t.col);
        tankInst.setColorAt(i, _c);
      });
      tankInst.instanceMatrix.needsUpdate = true;
      if (tankInst.instanceColor) tankInst.instanceColor.needsUpdate = true;
      this.root.add(tankInst);
    }

    if (solarMats.length > 0) {
      const solMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x0f274a, roughness: 0.18, metalness: 0.86 }),
      );
      const solInst = new THREE.InstancedMesh(boxGeo, solMat, solarMats.length);
      solarMats.forEach((m, i) => solInst.setMatrixAt(i, m));
      solInst.instanceMatrix.needsUpdate = true;
      this.root.add(solInst);
    }

    this.beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.mats.push(this.beaconMat);
    if (beaconMats.length > 0) {
      const bGeo = this.trackGeo(new THREE.SphereGeometry(0.24, 8, 8));
      const bInst = new THREE.InstancedMesh(bGeo, this.beaconMat, beaconMats.length);
      beaconMats.forEach((m, i) => bInst.setMatrixAt(i, m));
      bInst.instanceMatrix.needsUpdate = true;
      this.root.add(bInst);
    }

    // ------------------------------------------------------------------
    // 4. 3D Market Stalls, Striped Awnings, Crates & Wind-Swaying Flora
    // ------------------------------------------------------------------
    const stallPalette = [0xc2410c, 0x0f766e, 0xb45309, 0x1d4ed8, 0x9f1239];
    const cratePalette = [0xd97706, 0x16a34a, 0xdc2626, 0xeab308, 0x92400e];
    const bushPalette = [0x15803d, 0x166534, 0x4d7c0f, 0x0f766e];

    for (let i = 0; i < roads.length; i++) {
      const r = roads[i];
      for (let bi = 0; bi < blockRanges.length; bi++) {
        const [a, b] = blockRanges[bi];
        const mid = (a + b) * 0.5;
        const side = (i + bi) % 2 === 0 ? 1 : -1;
        const sx = r.pos + side * (r.halfW + 2.35);
        const sz = mid;
        if (!isInsideBuilding(sx, sz, 1.3)) {
          const gy = getSurfaceHeight(sx, sz);
          _p.set(sx, gy + 2.25, sz);
          _e.set(0, side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0.22);
          _q.setFromEuler(_e);
          _s.set(3.2, 0.12, 2.2);
          _m.compose(_p, _q, _s);
          stallMats.push({ m: _m.clone(), col: stallPalette[(i + bi) % stallPalette.length] });

          // Stacked wooden produce crates beneath each stall awning
          for (let cr = 0; cr < 3; cr++) {
            _p.set(sx + (cr - 1) * 0.72 * 0.35, gy + 0.32, sz + (cr - 1) * 0.85);
            _e.set(0, hash1(i * 7 + bi * 13 + cr) * 0.35, 0);
            _q.setFromEuler(_e);
            _s.set(0.68, 0.56, 0.62);
            _m.compose(_p, _q, _s);
            crateMats.push({ m: _m.clone(), col: cratePalette[(cr + bi + i) % cratePalette.length] });
          }
        }

        // Lush 3D sidewalk flora clumps (opposite side of road)
        for (const f of [0.22, 0.78]) {
          const fx = r.pos - side * (r.halfW + 1.45);
          const fz = a + (b - a) * f;
          if (!isInsideBuilding(fx, fz, 0.65)) {
            const gy = getSurfaceHeight(fx, fz);
            const sc = 0.55 + hash1(fx * 0.7 + fz * 1.1) * 0.45;
            _p.set(fx, gy + sc * 0.36, fz);
            _e.set(0, hash1(fx + fz) * Math.PI * 2, 0);
            _q.setFromEuler(_e);
            _s.set(sc * 1.25, sc * 0.92, sc * 1.25);
            _m.compose(_p, _q, _s);
            floraMats.push({ m: _m.clone(), col: bushPalette[Math.floor(hash1(fx * 3 + fz) * bushPalette.length)] });
          }
        }
      }
    }

    if (stallMats.length > 0) {
      const awnGeo = this.trackGeo(new THREE.BoxGeometry(1, 1, 1));
      const awnMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.04 }),
      );
      const awnInst = new THREE.InstancedMesh(awnGeo, awnMat, stallMats.length);
      stallMats.forEach((s, i) => {
        awnInst.setMatrixAt(i, s.m);
        _c.setHex(s.col);
        awnInst.setColorAt(i, _c);
      });
      awnInst.instanceMatrix.needsUpdate = true;
      if (awnInst.instanceColor) awnInst.instanceColor.needsUpdate = true;
      this.root.add(awnInst);
    }

    if (crateMats.length > 0) {
      const crMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, metalness: 0.02 }),
      );
      const crInst = new THREE.InstancedMesh(boxGeo, crMat, crateMats.length);
      crateMats.forEach((cr, i) => {
        crInst.setMatrixAt(i, cr.m);
        _c.setHex(cr.col);
        crInst.setColorAt(i, _c);
      });
      crInst.instanceMatrix.needsUpdate = true;
      if (crInst.instanceColor) crInst.instanceColor.needsUpdate = true;
      this.root.add(crInst);
    }

    // Wind-swaying sculpted 3D flora clumps
    const bushGeo = this.trackGeo(new THREE.DodecahedronGeometry(0.56, 1));
    this.floraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.02 });
    this.floraMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.floraWindUniforms.uTime;
      shader.uniforms.uWind = this.floraWindUniforms.uWind;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          uniform float uWind;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float hFac = clamp(position.y + 0.35, 0.0, 1.0);
          float gust = sin(uTime * 2.6 + position.x * 3.0) * 0.08 * uWind;
          transformed.x += gust * hFac;
          transformed.z += cos(uTime * 2.1 + position.z * 2.5) * 0.06 * uWind * hFac;`,
        );
    };
    this.mats.push(this.floraMat);

    if (floraMats.length > 0) {
      const fInst = new THREE.InstancedMesh(bushGeo, this.floraMat, floraMats.length);
      floraMats.forEach((fl, i) => {
        fInst.setMatrixAt(i, fl.m);
        _c.setHex(fl.col);
        fInst.setColorAt(i, _c);
      });
      fInst.instanceMatrix.needsUpdate = true;
      if (fInst.instanceColor) fInst.instanceColor.needsUpdate = true;
      this.root.add(fInst);
    }
  }

  /** Returns wetness factor (0..1) if (x, z) is sitting on a road puddle patch */
  public getPuddleHitAt(x: number, z: number): number {
    for (let i = 0; i < this.puddleZones.length; i++) {
      const pz = this.puddleZones[i];
      const dx = x - pz.x;
      const dz = z - pz.z;
      const rSq = pz.r * pz.r;
      if (dx * dx + dz * dz < rSq) {
        return 1 - Math.sqrt(dx * dx + dz * dz) / pz.r;
      }
    }
    return 0;
  }

  public update(input: World3DDetailUpdateInput): void {
    if (this.disposed) return;
    this.root.visible = input.visible;
    if (!input.visible) return;

    const isRain = input.weather === 'rain' || input.weather === 'storm';
    const rainPower = input.weather === 'storm' ? 1.0 : input.weather === 'rain' ? 0.65 : 0.0;

    this.puddleMesh.visible = input.wetness > 0.03;
    this.puddleMat.uniforms.uTime.value = input.elapsed;
    this.puddleMat.uniforms.uWetness.value = input.wetness;
    this.puddleMat.uniforms.uRain.value = rainPower;
    this.puddleMat.uniforms.uNight.value = input.nightFactor;
    this.puddleMat.uniforms.uLightning.value = input.lightningFlash;
    this.puddleMat.uniforms.uSkyTint.value.setHex(isRain ? 0x5c728a : 0x9bd2f5);

    this.floraWindUniforms.uTime.value = input.elapsed;
    this.floraWindUniforms.uWind.value = 0.25 + input.windStrength * 1.45;

    // Warm window glow rises gently at dusk/night
    this.windowGlassMat.emissiveIntensity = THREE.MathUtils.lerp(0.06, 0.72, input.nightFactor);

    // Blinking red rooftop aviation warning beacons
    const blink = Math.sin(input.elapsed * 3.1) > 0.45 ? 1.0 : 0.16;
    this.beaconMat.color.setRGB(blink, 0.08 * blink, 0.08 * blink);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.geos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.mats.push(m);
    return m;
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
