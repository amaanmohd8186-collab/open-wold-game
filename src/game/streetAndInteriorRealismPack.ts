import * as THREE from 'three';
import type { WeatherType } from './types';

function hash2D(x: number, y: number, seed = 109): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeNormalCanvas(
  size: number,
  strength: number,
  hFn: (x: number, y: number) => number,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      h[y * size + x] = hFn(x, y);
    }
  }
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (h[y * size + xp] - h[y * size + xm]) * strength;
      const dy = (h[yp * size + x] - h[ym * size + x]) * strength;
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
  return c;
}

/**
 * Video 1 (Interior & Street Hyper-Realism Pack — 60 FPS Mobile-Safe):
 * 1. Procedural Surface Imperfections: peeling paint, monsoon damp stains, road hairline cracks,
 *    oil/tar patches & worn plaster normal maps injected with zero extra draw calls.
 * 2. Smart Warm Bounce Lighting (Fake Global Illumination): warm floor/wall bounce hemisphere +
 *    adaptive indoor bounce light rig so interiors & alleys look richly GI-lit without raytracing.
 * 3. Bevelled Geometry Props: sculpted chamfered benches, counters, bollards & architectural trims
 *    using ExtrudeGeometry with real bevels + varied PBR roughness.
 * 4. Volumetric Window Sunbeams & Dust/Chai Steam Motes: Fresnel-faded additive shafts + points.
 */
export class StreetAndInteriorRealismPack {
  private readonly root = new THREE.Group();
  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly patchedMaterials = new WeakSet<THREE.Material>();

  private grimeDecalTex!: THREE.CanvasTexture;
  private woodScratchNormalTex!: THREE.CanvasTexture;
  private plasterCrackNormalTex!: THREE.CanvasTexture;

  // Smart Fake GI Bounce Lights
  private warmBounceLight!: THREE.PointLight;
  private coolSkylightFill!: THREE.PointLight;

  // Volumetric Window Sunbeams & Steam/Dust Motes
  private sunbeamsGroup = new THREE.Group();
  private sunbeamMats: THREE.ShaderMaterial[] = [];
  private dustPoints!: THREE.Points;
  private dustMat!: THREE.PointsMaterial;
  private dustBase!: Float32Array;
  private dustPositions!: Float32Array;

  // Main-City-anchored props & ground decals (hidden when inside another state map)
  private readonly mainCityPropsGroup = new THREE.Group();
  private roadPatchMesh!: THREE.InstancedMesh;

  private elapsed = 0;
  private disposed = false;

  constructor(
    private readonly scene: THREE.Scene,
    mainWorldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
    private readonly isTouchDevice: boolean,
    private readonly isSoftwareGl: boolean,
    maxAnisotropy: number,
  ) {
    this.root.name = 'StreetAndInteriorRealismPack';
    const aniso = Math.max(4, Math.min(maxAnisotropy || 8, 12));

    this.root.add(this.mainCityPropsGroup);
    this.buildImperfectionTextures(aniso);
    this.buildFakeGlobalIlluminationRig();
    this.buildBevelledStreetAndCafeProps(getSurfaceHeight);
    this.buildRoadCrackImperfectionDecals(getSurfaceHeight);
    this.buildWindowSunbeamsAndDust(getSurfaceHeight);
    if (!this.isTouchDevice && !this.isSoftwareGl) {
      this.applySurfaceImperfectionsToGroup(mainWorldGroup);
    }

    this.scene.add(this.root);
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

  private buildImperfectionTextures(aniso: number): void {
    // 1. Road Tar Cracks, Monsoon Stain & Peeling Grunge Decal Texture
    {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, 256, 256);

      // Soft dark damp/oil smudge base
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 118);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
      grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.22)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Branching hairline asphalt cracks
      ctx.strokeStyle = 'rgba(9, 12, 18, 0.68)';
      ctx.lineCap = 'round';
      for (let branch = 0; branch < 6; branch++) {
        let cx = 128 + (hash2D(branch, 1, 51) - 0.5) * 44;
        let cy = 128 + (hash2D(branch, 2, 51) - 0.5) * 44;
        let ang = (branch / 6) * Math.PI * 2 + hash2D(branch, 3, 51) * 0.5;
        ctx.lineWidth = 1.8 - (branch % 2) * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (let seg = 0; seg < 6; seg++) {
          ang += (hash2D(branch * 10 + seg, 4, 51) - 0.5) * 0.85;
          cx += Math.cos(ang) * 16;
          cy += Math.sin(ang) * 16;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }

      // Subtle rust / paan / dust speckles
      for (let i = 0; i < 65; i++) {
        const px = 40 + hash2D(i, 7, 99) * 176;
        const py = 40 + hash2D(i, 8, 99) * 176;
        const r = 1.5 + hash2D(i, 9, 99) * 4.5;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(120, 53, 15, 0.16)' : 'rgba(100, 116, 139, 0.12)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      this.grimeDecalTex = this.trackTex(new THREE.CanvasTexture(c));
      this.grimeDecalTex.colorSpace = THREE.SRGBColorSpace;
      this.grimeDecalTex.anisotropy = aniso;
    }

    // 2. Wood Grain + Scratches Normal Map (interiors, benches, chai tapri counters)
    const woodCanvas = makeNormalCanvas(128, 2.0, (x, y) => {
      const grain = Math.sin(y * 0.42 + Math.sin(x * 0.09) * 2.2) * 0.45;
      const scratch = hash2D(x >> 2, y, 73) > 0.94 ? -0.35 : 0;
      return grain + scratch + hash2D(x, y, 17) * 0.12;
    });
    this.woodScratchNormalTex = this.trackTex(new THREE.CanvasTexture(woodCanvas));
    this.woodScratchNormalTex.colorSpace = THREE.NoColorSpace;
    this.woodScratchNormalTex.wrapS = THREE.RepeatWrapping;
    this.woodScratchNormalTex.wrapT = THREE.RepeatWrapping;
    this.woodScratchNormalTex.repeat.set(2, 2);
    this.woodScratchNormalTex.anisotropy = aniso;

    // 3. Weathered Plaster & Masonry Cracks Normal Map
    const plasterCanvas = makeNormalCanvas(128, 2.3, (x, y) => {
      const base = hash2D(x >> 1, y >> 1, 211) * 0.45 + Math.sin(x * 0.18 + y * 0.14) * 0.18;
      const peel = Math.sin(x * 0.08) * Math.cos(y * 0.08) > 0.65 ? -0.45 : 0;
      return base + peel;
    });
    this.plasterCrackNormalTex = this.trackTex(new THREE.CanvasTexture(plasterCanvas));
    this.plasterCrackNormalTex.colorSpace = THREE.NoColorSpace;
    this.plasterCrackNormalTex.wrapS = THREE.RepeatWrapping;
    this.plasterCrackNormalTex.wrapT = THREE.RepeatWrapping;
    this.plasterCrackNormalTex.repeat.set(3, 3);
    this.plasterCrackNormalTex.anisotropy = aniso;
  }

  private buildFakeGlobalIlluminationRig(): void {
    // Smart Fake GI: warm sunlit bounce light + cool indirect sky fill orbiting player
    // Zero raytracing cost -> smooth 60 FPS on mobile while giving rich color-bleed depth
    this.warmBounceLight = new THREE.PointLight(0xffb36b, 0.55, 24, 1.6);
    this.warmBounceLight.castShadow = false;
    this.root.add(this.warmBounceLight);

    this.coolSkylightFill = new THREE.PointLight(0x93c5fd, 0.28, 28, 1.4);
    this.coolSkylightFill.castShadow = false;
    this.root.add(this.coolSkylightFill);
  }

  private buildBevelledStreetAndCafeProps(getSurfaceHeight: (x: number, z: number) => number): void {
    // Create sculpted bevelled extruded geometries (real chamfered edges catch specular rim highlights)
    const benchShape = new THREE.Shape();
    benchShape.moveTo(-0.82, 0);
    benchShape.lineTo(0.82, 0);
    benchShape.lineTo(0.82, 0.14);
    benchShape.lineTo(-0.82, 0.14);
    benchShape.closePath();

    const benchPlankGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(benchShape, {
        depth: 0.36,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.028,
        bevelSegments: 2,
      }),
    );
    benchPlankGeo.center();

    const pillarShape = new THREE.Shape();
    pillarShape.moveTo(-0.22, -0.22);
    pillarShape.lineTo(0.22, -0.22);
    pillarShape.lineTo(0.22, 0.22);
    pillarShape.lineTo(-0.22, 0.22);
    pillarShape.closePath();
    const bevelBollardGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(pillarShape, {
        depth: 0.85,
        bevelEnabled: true,
        bevelThickness: 0.055,
        bevelSize: 0.045,
        bevelSegments: 2,
      }),
    );
    bevelBollardGeo.rotateX(-Math.PI / 2);

    const teakWoodMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7c4a28,
        normalMap: this.woodScratchNormalTex,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughness: 0.56,
        metalness: 0.05,
        envMapIntensity: 1.25,
      }),
    );
    const graniteMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        normalMap: this.plasterCrackNormalTex,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.34,
        metalness: 0.22,
        envMapIntensity: 1.45,
      }),
    );
    const brassCapMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.22,
        metalness: 0.9,
        envMapIntensity: 1.85,
      }),
    );
    const capGeo = this.trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 8));

    // Place curated bevelled cafe/tea benches & brass-topped granite bollards at open plazas (zero road block)
    const benchSpots: Array<[number, number, number]> = [
      [-15.5, 16.5, 0], // Chai Tapri plaza bench
      [21.5, -18.5, Math.PI * 0.5], // Downtown promenade
      [-12.0, -34.0, 0], // Safehouse courtyard
      [44.0, 31.5, Math.PI * 0.5], // Mod Garage hangout bench
      [88.5, 12.0, Math.PI * 0.5], // Ocean Drive seafront bench
      [88.5, -24.0, Math.PI * 0.5],
      [-58.0, 14.0, 0], // Chor Bazaar corner bench
    ];

    for (const [bx, bz, rotY] of benchSpots) {
      const gy = getSurfaceHeight(bx, bz);
      const grp = new THREE.Group();
      grp.position.set(bx, gy, bz);
      grp.rotation.y = rotY;

      const seat = new THREE.Mesh(benchPlankGeo, teakWoodMat);
      seat.position.set(0, 0.44, 0);
      seat.castShadow = !this.isTouchDevice;
      seat.receiveShadow = true;

      const back = new THREE.Mesh(benchPlankGeo, teakWoodMat);
      back.position.set(0, 0.78, -0.18);
      back.rotation.x = Math.PI * 0.42;

      const legL = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.1, 0.44, 0.36)), graniteMat);
      legL.position.set(-0.62, 0.22, 0);
      const legR = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.1, 0.44, 0.36)), graniteMat);
      legR.position.set(0.62, 0.22, 0);

      grp.add(seat, back, legL, legR);
      this.mainCityPropsGroup.add(grp);
    }

    // Bevelled heritage bollards with brushed brass caps along sidewalk corners (instanced!)
    const bollardCoords: Array<[number, number]> = [
      [-11.5, -29.5], [-16.5, -29.5],
      [14.5, -14.5], [14.5, 14.5], [-14.5, 14.5],
      [46.5, 34.5], [53.5, 34.5],
      [89.5, -44.0], [89.5, -32.0], [89.5, 22.0], [89.5, 48.0],
      [-94.5, -56.0], [-94.5, -66.0],
    ];
    const bollardInst = new THREE.InstancedMesh(bevelBollardGeo, graniteMat, bollardCoords.length);
    const capInst = new THREE.InstancedMesh(capGeo, brassCapMat, bollardCoords.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bollardCoords.length; i++) {
      const [x, z] = bollardCoords[i];
      const gy = getSurfaceHeight(x, z);
      dummy.position.set(x, gy, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bollardInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, gy + 0.9, z);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    }
    bollardInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    bollardInst.computeBoundingSphere();
    capInst.computeBoundingSphere();
    this.mainCityPropsGroup.add(bollardInst, capInst);
  }

  private buildRoadCrackImperfectionDecals(getSurfaceHeight: (x: number, z: number) => number): void {
    // Ground road-crack / oil-stain / damp decals across busy Indian streets (1 single InstancedMesh draw call!)
    const decalGeo = this.trackGeo(new THREE.PlaneGeometry(3.2, 3.2));
    decalGeo.rotateX(-Math.PI / 2);
    const decalMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.grimeDecalTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );

    const spots: Array<[number, number, number]> = [
      [-6, -24, 1.1], [6, -12, 1.3], [-4, 4, 0.95], [7, 19, 1.25],
      [-8, 34, 1.15], [16, -2, 1.05], [-19, -6, 1.2], [25, 16, 1.1],
      [-28, 22, 1.35], [49, 36, 1.4], [-42, 12, 1.15], [-56, 22, 1.25],
      [74, -22, 1.1], [74, 24, 1.2], [-72, -32, 1.15], [-110, 52, 1.3],
      [-132, 10, 1.2], [-145, -18, 1.15], [-152, 108, 1.3], [-126, -104, 1.25],
    ];
    this.roadPatchMesh = new THREE.InstancedMesh(decalGeo, decalMat, spots.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < spots.length; i++) {
      const [x, z, s] = spots[i];
      const gy = getSurfaceHeight(x, z);
      dummy.position.set(x, gy + 0.03, z);
      dummy.rotation.set(0, hash2D(i, 3, 88) * Math.PI * 2, 0);
      dummy.scale.set(s, 1, s * (0.85 + hash2D(i, 4, 88) * 0.35));
      dummy.updateMatrix();
      this.roadPatchMesh.setMatrixAt(i, dummy.matrix);
    }
    this.roadPatchMesh.instanceMatrix.needsUpdate = true;
    this.roadPatchMesh.computeBoundingSphere();
    this.mainCityPropsGroup.add(this.roadPatchMesh);
  }

  private buildWindowSunbeamsAndDust(getSurfaceHeight: (x: number, z: number) => number): void {
    // Volumetric-style Fresnel-soft additive sunbeams streaming near awnings/plazas/mall + floating dust motes
    const beamAnchors: Array<[number, number, number]> = [
      [-14.5, 15.0, 0.3], // Chai Tapri golden steam & shaft
      [48.5, 36.0, -0.4], // Mod Garage skylight beam
      [106.0, -102.0, 0.25], // Vice Mall glass atrium shaft
      [-13.0, -33.0, 0.15], // Safehouse courtyard window beam
      [-142.0, -96.0, 0.2], // Swades Gaon temple/courtyard beam
    ];

    const beamGeo = this.trackGeo(new THREE.CylinderGeometry(0.45, 2.35, 9.5, 12, 1, true));
    for (let i = 0; i < beamAnchors.length; i++) {
      const [bx, bz, tilt] = beamAnchors[i];
      const gy = getSurfaceHeight(bx, bz);
      const mat = this.trackMat(
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(0xfde68a) },
            uIntensity: { value: 0.14 },
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vNormalView;
            varying vec3 vViewPos;
            void main() {
              vUv = uv;
              vNormalView = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vViewPos = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            uniform float uIntensity;
            varying vec2 vUv;
            varying vec3 vNormalView;
            varying vec3 vViewPos;
            void main() {
              vec3 vd = normalize(vViewPos);
              float fresnel = pow(abs(dot(vd, normalize(vNormalView))), 1.8);
              float verticalFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
              float alpha = fresnel * verticalFade * uIntensity;
              gl_FragColor = vec4(uColor, alpha);
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        }),
      );
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.position.set(bx, gy + 4.3, bz);
      mesh.rotation.set(tilt, i * 0.8, 0.28);
      this.sunbeamsGroup.add(mesh);
      this.sunbeamMats.push(mat);
    }
    this.root.add(this.sunbeamsGroup);

    // Floating sunlit dust & chai steam motes around player/landmarks
    const count = this.isTouchDevice ? 55 : 110;
    this.dustBase = new Float32Array(count * 3);
    this.dustPositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = beamAnchors[i % beamAnchors.length];
      const gy = getSurfaceHeight(a[0], a[1]);
      const ox = a[0] + (hash2D(i, 1, 313) - 0.5) * 4.5;
      const oy = gy + 0.6 + hash2D(i, 2, 313) * 4.2;
      const oz = a[1] + (hash2D(i, 3, 313) - 0.5) * 4.5;
      this.dustBase[i * 3] = ox;
      this.dustBase[i * 3 + 1] = oy;
      this.dustBase[i * 3 + 2] = oz;
      this.dustPositions[i * 3] = ox;
      this.dustPositions[i * 3 + 1] = oy;
      this.dustPositions[i * 3 + 2] = oz;
    }
    const ptsGeo = this.trackGeo(new THREE.BufferGeometry());
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3));
    this.dustMat = this.trackMat(
      new THREE.PointsMaterial({
        color: 0xfef3c7,
        size: this.isTouchDevice ? 0.14 : 0.11,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.dustPoints = new THREE.Points(ptsGeo, this.dustMat);
    this.dustPoints.frustumCulled = false;
    this.root.add(this.dustPoints);
  }

  private applySurfaceImperfectionsToGroup(group: THREE.Group): void {
    // Inject world-space procedural plaster grime, damp wall-base stains & warm floor-bounce AO
    // using Three.js onBeforeCompile — zero extra geometry & shares existing draw calls!
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!(m instanceof THREE.MeshStandardMaterial)) continue;
        if (m.transparent || m.name === 'ocean' || this.patchedMaterials.has(m)) continue;
        if (m.metalness > 0.72) continue;
        this.patchedMaterials.add(m);

        // Give flat matte surfaces subtle tactile micro-normal if none present
        if (!m.normalMap && m.roughness >= 0.45) {
          m.normalMap = this.plasterCrackNormalTex;
          m.normalScale = new THREE.Vector2(0.22, 0.22);
        }

        // Only add shader imperfection patina on static non-animated architecture on non-software GL
        const isDefaultShader = m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile;
        if (!this.isSoftwareGl && m.roughness >= 0.42 && isDefaultShader) {
          m.onBeforeCompile = (shader) => {
            shader.vertexShader = shader.vertexShader
              .replace(
                '#include <common>',
                `#include <common>
                varying vec3 vImperfWorldPos;
                varying vec3 vImperfNormal;`,
              )
              .replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                vec4 impWp = modelMatrix * vec4(transformed, 1.0);
                vImperfWorldPos = impWp.xyz;
                vImperfNormal = normalize(mat3(modelMatrix) * objectNormal);`,
              );
            shader.fragmentShader = shader.fragmentShader
              .replace(
                '#include <common>',
                `#include <common>
                varying vec3 vImperfWorldPos;
                varying vec3 vImperfNormal;`,
              )
              .replace(
                '#include <color_fragment>',
                `#include <color_fragment>
                float wallMask = 1.0 - abs(vImperfNormal.y);
                float dampBand = exp(-max(0.0, vImperfWorldPos.y) * 1.15) * wallMask;
                float patchNoise = sin(vImperfWorldPos.x * 0.65 + vImperfWorldPos.z * 0.55) * cos(vImperfWorldPos.y * 1.3 - vImperfWorldPos.x * 0.3);
                float grime = clamp(dampBand * 0.24 + max(0.0, patchNoise) * 0.06, 0.0, 0.32);
                diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.58, 0.54, 0.50), grime);
                // Warm indirect floor bounce (Fake GI uplift near ground)
                float bounceUp = exp(-max(0.0, vImperfWorldPos.y - 0.15) * 0.55) * wallMask * 0.07;
                diffuseColor.rgb += vec3(0.18, 0.11, 0.05) * bounceUp;`,
              );
          };
          m.customProgramCacheKey = () => 'bharat-imperf-v1';
          m.needsUpdate = true;
        }
      }
    });
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerY: number;
    playerZ: number;
    gameTimeHours: number;
    weather: WeatherType;
    isIndoors: boolean;
    isMainOutdoor: boolean;
    isInBiome?: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, playerX, playerY, playerZ, gameTimeHours, weather, isIndoors, isMainOutdoor, isInBiome = false } = params;
    this.elapsed += dt;

    const showWorld = isMainOutdoor || isIndoors || isInBiome;
    this.root.visible = showWorld;
    if (!showWorld) return;

    this.mainCityPropsGroup.visible = isMainOutdoor || isIndoors;

    const h = ((gameTimeHours % 24) + 24) % 24;
    const isNight = h >= 19.2 || h < 5.6;
    const isRain = weather === 'rain' || weather === 'storm';
    const golden = Math.max(0, 1 - Math.min(Math.abs(h - 17.5), Math.abs(h - 6.7)) / 2.8);

    // 1. Update Smart Fake GI Bounce Light Rig (active in Main City, Interiors & ALL Indian State maps)
    this.warmBounceLight.position.set(playerX + 1.8, playerY + 1.05, playerZ + 1.5);
    this.warmBounceLight.color.setHex(isIndoors ? 0xffc685 : isNight ? 0xf59e0b : 0xffb878);
    this.warmBounceLight.intensity = isIndoors
      ? 1.15
      : isNight
        ? 0.42
        : 0.48 + golden * 0.46;

    this.coolSkylightFill.position.set(playerX - 2.4, playerY + 4.8, playerZ - 2.0);
    this.coolSkylightFill.intensity = isIndoors ? 0.35 : isNight ? 0.22 : 0.42;

    // 2. Volumetric Sunbeams (Main City outdoor day/golden)
    this.sunbeamsGroup.visible = isMainOutdoor && !isIndoors && !isRain && !isNight;
    if (this.sunbeamsGroup.visible) {
      const beamAlpha = 0.06 + golden * 0.095;
      for (let i = 0; i < this.sunbeamMats.length; i++) {
        const mat = this.sunbeamMats[i];
        mat.uniforms.uIntensity.value = beamAlpha * (0.85 + 0.15 * Math.sin(this.elapsed * 0.8 + i));
        (mat.uniforms.uColor.value as THREE.Color).setHex(golden > 0.35 ? 0xfdba74 : 0xfef3c7);
      }
    }

    // 3. Animate Dust & Chai Steam Motes
    this.dustPoints.visible = isMainOutdoor && !isIndoors && !isRain;
    if (this.dustPoints.visible) {
      this.dustMat.opacity = isNight ? 0.18 : 0.35 + golden * 0.22;
      const posAttr = this.dustPoints.geometry.attributes.position as THREE.BufferAttribute;
      const n = this.dustBase.length / 3;
      for (let i = 0; i < n; i++) {
        const bx = this.dustBase[i * 3];
        const by = this.dustBase[i * 3 + 1];
        const bz = this.dustBase[i * 3 + 2];
        const t = this.elapsed * 0.55 + i * 0.7;
        this.dustPositions[i * 3] = bx + Math.sin(t) * 0.45;
        this.dustPositions[i * 3 + 1] = by + ((t * 0.35) % 2.4);
        this.dustPositions[i * 3 + 2] = bz + Math.cos(t * 0.8) * 0.45;
      }
      posAttr.needsUpdate = true;
    }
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
