import * as THREE from 'three';
import type { WeatherType } from './types';

export const LANTERN_SOUK_ANCHOR = { x: -38, z: 24, yaw: 0 };

interface SunbeamShaft {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  floorGlow: THREE.Mesh;
  floorMat: THREE.MeshBasicMaterial;
  baseX: number;
  baseZ: number;
  phase: number;
}

interface LanternItem {
  pivot: THREE.Group;
  bulbMat: THREE.MeshBasicMaterial;
  phase: number;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.35, 'rgba(255, 244, 214, 0.72)');
    grad.addColorStop(0.7, 'rgba(255, 224, 150, 0.18)');
    grad.addColorStop(1.0, 'rgba(255, 210, 120, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createWaterRippleMaterial(poolRadius: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: poolRadius },
      uSunColor: { value: new THREE.Color(0xffe0a3) },
      uDeepColor: { value: new THREE.Color(0x0b4f6c) },
      uShallowColor: { value: new THREE.Color(0x28b8d5) },
      uIntensity: { value: 1.0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uRadius;
      varying vec2 vLocalPos;
      varying float vWave;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec3 p = position;
        float r = length(p.xy);
        float rn = r / max(0.001, uRadius);

        // Multi-epicenter concentric splash ripples (center + 4 jet impact points)
        float wCenter = sin(r * 9.5 - uTime * 5.2) * exp(-rn * 1.35) * 0.048;
        float jetR = uRadius * 0.56;
        float wJ = 0.0;
        for (int i = 0; i < 4; i++) {
          float ang = float(i) * 1.5707963;
          vec2 jp = vec2(cos(ang), sin(ang)) * jetR;
          float d = length(p.xy - jp);
          wJ += sin(d * 14.0 - uTime * 6.4 + float(i)) * exp(-d * 1.15) * 0.022;
        }
        float wave = wCenter + wJ;
        p.z += wave;
        vWave = wave;
        vLocalPos = p.xy;

        vec4 worldPos = modelMatrix * vec4(p, 1.0);
        // Approximate perturbed normal for crisp Fresnel & specular glint
        vec2 grad = normalize(p.xy + vec2(0.0001)) * cos(r * 9.5 - uTime * 5.2) * 0.35;
        vec3 n = normalize(vec3(-grad.x, 1.0, -grad.y));
        vWorldNormal = n;
        vViewDir = normalize(cameraPosition - worldPos.xyz);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uRadius;
      uniform vec3 uSunColor;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform float uIntensity;
      varying vec2 vLocalPos;
      varying float vWave;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        float r = length(vLocalPos);
        float rn = clamp(r / max(0.001, uRadius), 0.0, 1.0);

        // Expanding concentric ring highlights
        float ring1 = pow(max(0.0, sin(r * 9.8 - uTime * 5.2)), 6.0) * (1.0 - rn * 0.65);
        float ring2 = pow(max(0.0, sin(r * 16.5 - uTime * 7.1 + 1.4)), 8.0) * (1.0 - rn * 0.5);

        // Caustic lattice shimmer
        float caustA = sin(vLocalPos.x * 5.2 + uTime * 2.1) * cos(vLocalPos.y * 5.2 - uTime * 1.8);
        float caustB = sin((vLocalPos.x - vLocalPos.y) * 4.4 - uTime * 2.4);
        float caustic = smoothstep(0.35, 0.95, abs(caustA + caustB) * 0.55);

        // Center splash foam ring & 4 jet impact rings
        float centerFoam = smoothstep(0.28, 0.04, rn) * (0.65 + 0.35 * sin(uTime * 12.0));
        float jetFoam = 0.0;
        float jetR = uRadius * 0.56;
        for (int i = 0; i < 4; i++) {
          float ang = float(i) * 1.5707963;
          vec2 jp = vec2(cos(ang), sin(ang)) * jetR;
          float d = length(vLocalPos - jp);
          jetFoam += smoothstep(0.45, 0.05, d) * (0.6 + 0.4 * sin(uTime * 11.0 + float(i) * 1.7));
        }

        // Fresnel sky/sun reflection
        float fresnel = pow(1.0 - clamp(dot(normalize(vWorldNormal), normalize(vViewDir)), 0.0, 1.0), 3.0);

        vec3 baseCol = mix(uShallowColor, uDeepColor, smoothstep(0.1, 0.95, rn));
        vec3 col = baseCol;
        col += vec3(0.48, 0.90, 1.0) * (ring1 * 0.36 + ring2 * 0.25 + caustic * 0.22);
        col += uSunColor * (fresnel * 0.48 + max(0.0, vWave) * 3.8);
        col += vec3(0.94, 0.98, 1.0) * clamp(centerFoam * 0.65 + jetFoam * 0.55, 0.0, 0.85);
        col *= uIntensity;

        float alpha = mix(0.76, 0.90, fresnel);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

function createSunbeamShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xffd27d) },
      uOpacity: { value: 0.28 },
      uPhase: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPhase;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;

      void main() {
        // Soft radial Fresnel falloff so volumetric cone edges never look harsh
        float rim = abs(dot(normalize(vNormalV), normalize(vViewPos)));
        float edgeFade = pow(clamp(rim, 0.0, 1.0), 1.65);

        // Fade top gently into skylight & soften near floor
        float verticalFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.35, vUv.y);

        // Subtle drifting dusty striations inside the sunbeam
        float streaks = 0.72 + 0.28 * sin(vUv.x * 26.0 + uTime * 0.6 + uPhase);
        float dustDrift = 0.8 + 0.2 * sin(vUv.y * 18.0 - uTime * 1.15 + uPhase * 2.0);

        float alpha = edgeFade * verticalFade * streaks * dustDrift * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

export class SoukAndMosqueFX {
  private readonly root = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private readonly raycaster = new THREE.Raycaster();
  private readonly rayOrigin = new THREE.Vector3();
  private readonly rayDir = new THREE.Vector3();
  private readonly sunOccluders: THREE.Object3D[] = [];

  private elapsed = 0;
  private disposed = false;

  private readonly dustTex: THREE.CanvasTexture;

  // Lantern Souk state
  private readonly soukGroup = new THREE.Group();
  private readonly sunbeams: SunbeamShaft[] = [];
  private readonly lanterns: LanternItem[] = [];
  private dustPoints: THREE.Points | null = null;
  private dustMat: THREE.ShaderMaterial | null = null;
  private dustBasePos: Float32Array = new Float32Array(0);
  private dustPhases: Float32Array = new Float32Array(0);

  // Existing central plaza fountain ripple shader
  private plazaFountainRef: THREE.Mesh | null = null;
  private plazaRippleMat: THREE.ShaderMaterial | null = null;
  private plazaOriginalMat: THREE.Material | THREE.Material[] | null = null;

  constructor(
    worldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
    existingPlazaFountain?: THREE.Mesh | null,
  ) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.root.name = 'souk_fx_root';
    this.worldGroup.add(this.root);

    this.dustTex = createSoftParticleTexture();

    this.buildLanternSoukAlley();
    if (existingPlazaFountain) {
      this.upgradeExistingPlazaFountain(existingPlazaFountain);
    }
  }

  private buildLanternSoukAlley(): void {
    const gy = this.getSurfaceHeight(LANTERN_SOUK_ANCHOR.x, LANTERN_SOUK_ANCHOR.z);
    this.soukGroup.position.set(LANTERN_SOUK_ANCHOR.x, gy, LANTERN_SOUK_ANCHOR.z);
    this.soukGroup.name = 'lantern_souk_alley';

    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: 0xc99c6b,
      roughness: 0.86,
      metalness: 0.06,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x8f5b34,
      roughness: 0.72,
      metalness: 0.14,
    });
    const rugMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.92,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a046,
      roughness: 0.28,
      metalness: 0.88,
    });

    // Cobblestone carpet alley floor (length 34m, width 9.6m)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 34), sandstoneMat);
    floor.position.y = 0.07;
    floor.receiveShadow = true;
    this.soukGroup.add(floor);

    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 30), rugMat);
    runner.position.y = 0.08;
    this.soukGroup.add(runner);

    // Side arcade walls & scalloped bazaar arch bays
    const alleyHalfW = 4.6;
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.6, 34), sandstoneMat);
      wall.position.set(side * (alleyHalfW + 0.45), 3.8, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.soukGroup.add(wall);
      this.sunOccluders.push(wall);

      // Decorative spice/carpet awning ledges
      for (let z = -12; z <= 12; z += 6) {
        const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 4.2), trimMat);
        ledge.position.set(side * (alleyHalfW - 0.65), 3.1, z);
        ledge.rotation.z = side * 0.22;
        this.soukGroup.add(ledge);
      }
    }

    // Overhead mashrabiya timber slats with open gaps for raycasted sunbeams
    for (let z = -15.5; z <= 15.5; z += 3.1) {
      const isGap = Math.abs(Math.round(z / 3.1)) % 2 === 1;
      if (!isGap) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.42, 1.35), trimMat);
        slat.position.set(0, 7.55, z);
        slat.castShadow = true;
        this.soukGroup.add(slat);
        this.sunOccluders.push(slat);
      }
      // Subtle arch pillars framing each bay
      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 7.6, 8), trimMat);
        pillar.position.set(side * (alleyHalfW - 0.12), 3.8, z);
        this.soukGroup.add(pillar);
      }
    }

    // Hanging Moroccan Brass Lanterns gently swaying overhead
    const lanternColors = [0xffb347, 0xff9f1c, 0xfbbf24, 0xf97316, 0x38bdf8];
    for (let i = 0; i < 14; i++) {
      const z = -13.5 + i * 2.1;
      const x = (i % 2 === 0 ? -1 : 1) * (1.2 + (i % 3) * 0.55);
      const chainLen = 1.15 + (i % 3) * 0.45;

      const pivot = new THREE.Group();
      pivot.position.set(x, 7.35, z);

      const chain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, chainLen, 5),
        brassMat,
      );
      chain.position.y = -chainLen * 0.5;
      pivot.add(chain);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.28, 6), brassMat);
      cap.position.y = -chainLen - 0.12;
      pivot.add(cap);

      const bulbMat = new THREE.MeshBasicMaterial({
        color: lanternColors[i % lanternColors.length],
      });
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), bulbMat);
      body.scale.set(1, 1.35, 1);
      body.position.y = -chainLen - 0.48;
      pivot.add(body);

      const base = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 6), brassMat);
      base.rotation.x = Math.PI;
      base.position.y = -chainLen - 0.84;
      pivot.add(base);

      this.soukGroup.add(pivot);
      this.lanterns.push({ pivot, bulbMat, phase: i * 0.9 });
    }

    // Warm bounce fill point lights inside the covered souk alley
    const lightZ = [-9, 0, 9];
    for (const lz of lightZ) {
      const pl = new THREE.PointLight(0xffb454, 1.85, 18, 1.5);
      pl.position.set(0, 5.2, lz);
      this.soukGroup.add(pl);
    }

    // Drifting Volumetric Sunbeam Raycast Shafts through skylight gaps
    const beamZPositions = [-12.4, -6.2, 0.0, 6.2, 12.4];
    const shaftGeo = new THREE.CylinderGeometry(1.15, 2.55, 8.6, 16, 1, true);
    const floorGlowGeo = new THREE.CircleGeometry(2.3, 20);
    floorGlowGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < beamZPositions.length; i++) {
      const bz = beamZPositions[i];
      const bx = (i % 2 === 0 ? -0.45 : 0.45);
      const mat = createSunbeamShaderMaterial();
      mat.uniforms.uPhase.value = i * 1.4;
      const shaft = new THREE.Mesh(shaftGeo, mat);
      shaft.position.set(bx, 4.15, bz);
      shaft.rotation.z = 0.28;
      this.soukGroup.add(shaft);

      const floorMat = new THREE.MeshBasicMaterial({
        color: 0xffd27d,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const floorGlow = new THREE.Mesh(floorGlowGeo, floorMat);
      floorGlow.position.set(bx + 1.05, 0.19, bz);
      this.soukGroup.add(floorGlow);

      this.sunbeams.push({ mesh: shaft, mat, floorGlow, floorMat, baseX: bx, baseZ: bz, phase: i * 1.4 });
    }

    // Volumetric Dust Motes (Points shader sparkling brightly inside sunbeams)
    const dustCount = 260;
    const pos = new Float32Array(dustCount * 3);
    this.dustBasePos = new Float32Array(dustCount * 3);
    this.dustPhases = new Float32Array(dustCount);
    const sizes = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const dx = (Math.random() - 0.5) * 8.2;
      const dy = 0.5 + Math.random() * 6.8;
      const dz = (Math.random() - 0.5) * 31.0;
      pos[i * 3] = dx;
      pos[i * 3 + 1] = dy;
      pos[i * 3 + 2] = dz;
      this.dustBasePos[i * 3] = dx;
      this.dustBasePos[i * 3 + 1] = dy;
      this.dustBasePos[i * 3 + 2] = dz;
      this.dustPhases[i] = Math.random() * Math.PI * 2;
      sizes[i] = 10 + Math.random() * 18;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(this.dustPhases, 1));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    this.dustMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uTex: { value: this.dustTex },
        uColor: { value: new THREE.Color(0xffe4a0) },
        uBeamIntensity: { value: 1.0 },
      },
      vertexShader: `
        attribute float aPhase;
        attribute float aSize;
        uniform float uTime;
        varying float vTwinkle;
        varying float vBeamBoost;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.45 + aPhase) * 0.45;
          p.y += cos(uTime * 0.35 + aPhase * 1.3) * 0.35;
          p.z += sin(uTime * 0.3 + aPhase * 0.8) * 0.4;

          // Brighten dust motes floating through skylight beam bands along Z
          float band = max(0.0, cos((p.z / 6.2) * 3.14159265 * 2.0));
          vBeamBoost = 0.28 + 0.95 * pow(band, 2.0);
          vTwinkle = 0.55 + 0.45 * sin(uTime * 2.6 + aPhase * 3.0);

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (16.0 / max(2.5, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec3 uColor;
        uniform float uBeamIntensity;
        varying float vTwinkle;
        varying float vBeamBoost;
        void main() {
          vec4 tex = texture2D(uTex, gl_PointCoord);
          float alpha = tex.a * vTwinkle * vBeamBoost * uBeamIntensity * 0.85;
          gl_FragColor = vec4(uColor * (1.0 + vBeamBoost * 0.4), alpha);
        }
      `,
    });

    this.dustPoints = new THREE.Points(dustGeo, this.dustMat);
    this.soukGroup.add(this.dustPoints);
    this.root.add(this.soukGroup);
  }

  private upgradeExistingPlazaFountain(fountainWater: THREE.Mesh): void {
    this.plazaFountainRef = fountainWater;
    this.plazaOriginalMat = fountainWater.material;
    this.plazaRippleMat = createWaterRippleMaterial(3.4);
    fountainWater.material = this.plazaRippleMat;
  }

  public update(params: {
    dt: number;
    gameTimeHours: number;
    weather: WeatherType;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, gameTimeHours, weather, isMainOutdoor } = params;
    this.elapsed += dt;

    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    const isNight = gameTimeHours < 5.8 || gameTimeHours >= 18.8;
    const isGolden = (gameTimeHours >= 16.0 && gameTimeHours < 18.8) || (gameTimeHours >= 5.8 && gameTimeHours < 8.2);
    const isStorm = weather === 'storm';

    // 1. Lantern Souk swaying brass lanterns
    for (const l of this.lanterns) {
      l.pivot.rotation.z = Math.sin(this.elapsed * 1.45 + l.phase) * 0.085;
      l.pivot.rotation.x = Math.cos(this.elapsed * 1.05 + l.phase) * 0.055;
    }

    // 2. Drifting Sunbeam Raycast Shafts aligned dynamically with solar arc
    const dayProgress = Math.max(0, Math.min(1, (gameTimeHours - 6) / 12));
    const sunTiltZ = isNight ? 0.14 : -0.45 + dayProgress * 0.9;
    const beamColor = isNight ? 0x93c5fd : isGolden ? 0xffb347 : 0xffe6a7;
    const beamOp = isStorm ? 0.12 : isNight ? 0.16 : isGolden ? 0.34 : 0.25;

    for (let i = 0; i < this.sunbeams.length; i++) {
      const b = this.sunbeams[i];
      // Periodic raycast check from sun vector downward through mashrabiya skylight gaps
      this.rayOrigin.set(
        this.soukGroup.position.x + b.baseX + Math.sin(sunTiltZ) * 14,
        this.soukGroup.position.y + 18,
        this.soukGroup.position.z + b.baseZ,
      );
      this.rayDir.set(-Math.sin(sunTiltZ), -Math.cos(sunTiltZ), 0).normalize();
      this.raycaster.set(this.rayOrigin, this.rayDir);
      const occluded = this.raycaster.intersectObjects(this.sunOccluders, false).length > 0;
      const occlusionFactor = occluded ? 0.32 : 1.0;

      const driftX = Math.sin(this.elapsed * 0.28 + b.phase) * 0.32;
      b.mesh.position.x = b.baseX + driftX;
      b.mesh.rotation.z = sunTiltZ + Math.sin(this.elapsed * 0.22 + b.phase) * 0.03;

      b.floorGlow.position.x = b.baseX + driftX + Math.sin(sunTiltZ) * 3.8;
      b.floorMat.color.setHex(beamColor);
      b.floorMat.opacity = beamOp * occlusionFactor * 0.82;

      b.mat.uniforms.uTime.value = this.elapsed;
      b.mat.uniforms.uColor.value.setHex(beamColor);
      b.mat.uniforms.uOpacity.value = beamOp * occlusionFactor;
    }

    // 3. Volumetric Dust Motes shader update
    if (this.dustMat) {
      this.dustMat.uniforms.uTime.value = this.elapsed;
      this.dustMat.uniforms.uColor.value.setHex(isNight ? 0xbae6fd : 0xffe4a0);
      this.dustMat.uniforms.uBeamIntensity.value = isStorm ? 0.55 : isGolden ? 1.25 : 0.95;
    }

    // 4. Existing central plaza fountain ripples in sync
    const sunCol = isNight ? 0x93c5fd : isGolden ? 0xffb347 : 0xfff3c4;
    const wIntensity = isNight ? 0.82 : 1.08;
    if (this.plazaRippleMat) {
      this.plazaRippleMat.uniforms.uTime.value = this.elapsed;
      this.plazaRippleMat.uniforms.uSunColor.value.setHex(sunCol);
      this.plazaRippleMat.uniforms.uIntensity.value = wIntensity;
    }
  }

  public dispose(): void {
    this.disposed = true;
    if (this.plazaFountainRef && this.plazaOriginalMat) {
      this.plazaFountainRef.material = this.plazaOriginalMat;
    }
    this.plazaRippleMat?.dispose();
    this.dustTex.dispose();
    this.worldGroup.remove(this.root);
    this.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
  }
}
