import * as THREE from 'three';

// Next-gen procedural GTA 6 sky dome (golden/pink sunset, sun disc, Mie halo, night stars),
// drifting fluffy 3D clouds (InstancedMesh), subtle additive sun shafts, wet rain road puddles
// with splash triggers, and dual volumetric headlight cones for the player's active vehicle.

interface CloudPuff {
  cluster: number;
  ox: number;
  oy: number;
  oz: number;
  sx: number;
  sy: number;
  sz: number;
}

interface CloudCluster {
  x: number;
  y: number;
  z: number;
  speed: number;
  rotY: number;
}

interface PuddleSpot {
  x: number;
  z: number;
  rx: number;
  rz: number;
  rot: number;
  lastSplashAt: number;
}

interface RippleDrop {
  puddleIdx: number;
  ox: number;
  oz: number;
  phase: number;
  speed: number;
  maxRadius: number;
}

interface BirdAgent {
  cx: number;
  cz: number;
  baseY: number;
  radius: number;
  ecc: number;
  angle: number;
  angSpeed: number;
  flapPhase: number;
  flapRate: number;
  glideOffset: number;
  scale: number;
  isGull: boolean;
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uGroundColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uStarAmount;
  uniform float uRainFactor;
  uniform float uTime;
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 col;
    if (dir.y >= 0.0) {
      vec3 lower = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
      col = mix(lower, uTopColor, smoothstep(0.22, 0.85, h));
    } else {
      col = mix(uHorizonColor, uGroundColor, smoothstep(0.0, 0.25, -dir.y));
    }

    // Soft Mie scatter halo + crisp sun disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunVis = (1.0 - uRainFactor * 0.78) * smoothstep(-0.08, 0.12, uSunDir.y);
    float halo = pow(sunDot, 10.0) * 0.38 * sunVis;
    float tight = pow(sunDot, 180.0) * 0.65 * sunVis;
    float disc = smoothstep(0.9985, 0.9994, sunDot) * 1.15 * sunVis;
    col += uSunColor * (halo + tight + disc);

    // Subtle overcast haze during rain
    vec3 stormTint = mix(vec3(0.30, 0.35, 0.42), vec3(0.08, 0.10, 0.15), uStarAmount);
    col = mix(col, stormTint, uRainFactor * 0.46);

    // Twinkling night stars
    if (uStarAmount > 0.02 && dir.y > 0.06 && uRainFactor < 0.75) {
      vec3 cell = floor(dir * 165.0);
      float rnd = hash(cell);
      if (rnd > 0.9945) {
        float twinkle = 0.6 + 0.4 * sin(uTime * (2.0 + fract(rnd * 97.0) * 4.0) + rnd * 62.8);
        float fade = smoothstep(0.06, 0.28, dir.y) * uStarAmount * (1.0 - uRainFactor);
        col += vec3(0.88, 0.93, 1.0) * twinkle * fade * 0.95;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface AtmosphereUpdateInput {
  dt: number;
  elapsed: number;
  timeOfDay: number; // 0..24
  weather: string; // 'clear' | 'rain' | 'storm' | 'fog' | 'sunset' | ...
  cameraPos: THREE.Vector3;
  sunDir: THREE.Vector3;
  isMainCity: boolean;
  isIndoors: boolean;
  isCruising: boolean;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  isDriving: boolean;
  headlightsIntact: boolean;
  speedKmh: number;
  nitroActive: boolean;
  isSoftwareGl: boolean;
  onPuddleSplash?: (x: number, z: number) => void;
}

export class Gta6Atmosphere {
  private root = new THREE.Group();
  private skyMesh: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;

  private cloudMesh: THREE.InstancedMesh;
  private cloudMat: THREE.MeshLambertMaterial;
  private clusters: CloudCluster[] = [];
  private puffs: CloudPuff[] = [];

  private shaftGroup = new THREE.Group();
  private shaftMat: THREE.MeshBasicMaterial;
  private shafts: THREE.Mesh[] = [];

  private puddleMesh: THREE.InstancedMesh;
  private puddleMat: THREE.MeshStandardMaterial;
  private puddleAlphaTex: THREE.CanvasTexture;
  private puddles: PuddleSpot[] = [];

  private rippleMesh: THREE.InstancedMesh;
  private rippleMat: THREE.MeshBasicMaterial;
  private ripples: RippleDrop[] = [];

  private birdBodyMesh: THREE.InstancedMesh;
  private birdLeftWingMesh: THREE.InstancedMesh;
  private birdRightWingMesh: THREE.InstancedMesh;
  private birdMat: THREE.MeshLambertMaterial;
  private birds: BirdAgent[] = [];
  private wingDummy = new THREE.Object3D();

  private beamGroup = new THREE.Group();
  private beamMat: THREE.MeshBasicMaterial;

  private dummy = new THREE.Object3D();
  private wetness = 0;
  private fovBoost = 0;
  private speedLineOpacity = 0;
  private tmpColorA = new THREE.Color();
  private tmpColorB = new THREE.Color();

  // Reusable palette anchors
  private readonly cNightTop = new THREE.Color(0x050914);
  private readonly cNightMid = new THREE.Color(0x0b1528);
  private readonly cNightHor = new THREE.Color(0x162440);

  private readonly cDawnTop = new THREE.Color(0x283e78);
  private readonly cDawnMid = new THREE.Color(0xb85e7e);
  private readonly cDawnHor = new THREE.Color(0xffb47d);

  private readonly cDayTop = new THREE.Color(0x1e6ec7);
  private readonly cDayMid = new THREE.Color(0x5fa9e6);
  private readonly cDayHor = new THREE.Color(0xc8e7ff);

  // Iconic Vice / GTA 6 golden-pink-violet dusk
  private readonly cDuskTop = new THREE.Color(0x2a2466);
  private readonly cDuskMid = new THREE.Color(0xc9527e);
  private readonly cDuskHor = new THREE.Color(0xff9c5b);

  constructor(scene: THREE.Scene) {
    this.root.name = 'gta6_atmosphere_root';

    // 1. Procedural Sky Dome (radius kept well inside camera.far = 480; depthTest/Write disabled so it draws strictly first)
    const skyGeo = new THREE.SphereGeometry(320, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
      uniforms: {
        uTopColor: { value: this.cDayTop.clone() },
        uMidColor: { value: this.cDayMid.clone() },
        uHorizonColor: { value: this.cDayHor.clone() },
        uGroundColor: { value: new THREE.Color(0x1a2638) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.3).normalize() },
        uSunColor: { value: new THREE.Color(0xfff0cc) },
        uStarAmount: { value: 0 },
        uRainFactor: { value: 0 },
        uTime: { value: 0 },
      },
    });
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = -100;
    this.root.add(this.skyMesh);

    // 2. Drifting 3D Volumetric Fluffy Clouds (InstancedMesh: 32 clusters, ~140 puffs)
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let c = 0; c < 32; c++) {
      const cluster: CloudCluster = {
        x: (rand() - 0.5) * 480,
        y: 82 + rand() * 44,
        z: (rand() - 0.5) * 480,
        speed: 1.1 + rand() * 2.3,
        rotY: rand() * Math.PI * 2,
      };
      this.clusters.push(cluster);
      const count = 4 + Math.floor(rand() * 3); // 4..6 billowing puffs
      for (let p = 0; p < count; p++) {
        const angle = (p / count) * Math.PI * 2 + rand() * 0.55;
        const dist = p === 0 ? 0 : 4.2 + rand() * 8.4;
        this.puffs.push({
          cluster: c,
          ox: Math.cos(angle) * dist,
          oy: (p === 0 ? 2.4 : (p % 2 === 0 ? 1.1 : -0.7) + rand() * 1.4),
          oz: Math.sin(angle) * dist * 0.78,
          sx: (p === 0 ? 11.4 : 6.8) + rand() * 5.6,
          sy: (p === 0 ? 4.4 : 3.2) + rand() * 2.8,
          sz: (p === 0 ? 8.8 : 5.6) + rand() * 4.4,
        });
      }
    }

    const puffGeo = new THREE.IcosahedronGeometry(1, 1);
    this.cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      fog: true,
    });
    this.cloudMesh = new THREE.InstancedMesh(puffGeo, this.cloudMat, this.puffs.length);
    this.cloudMesh.frustumCulled = false;
    this.root.add(this.cloudMesh);

    // 3. Volumetric Additive 3D Sun God-Ray Shafts (7 wide angled beams)
    const shaftTex = this.createSoftGradientTexture();
    const shaftGeo = new THREE.BoxGeometry(28, 165, 0.75);
    this.shaftMat = new THREE.MeshBasicMaterial({
      map: shaftTex,
      color: 0xffd2a1,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(shaftGeo, this.shaftMat);
      m.position.set((i - 3) * 30, 52, -98 + (i % 2) * 20);
      m.rotation.z = -0.36 + (i - 3) * 0.045;
      m.frustumCulled = false;
      this.shafts.push(m);
      this.shaftGroup.add(m);
    }
    this.root.add(this.shaftGroup);

    // 4. Organic Reflective Rain Road Puddles (56 instances strictly on real asphalt roads)
    const roads = [-76, -38, 38, 76];
    let tries = 0;
    while (this.puddles.length < 56 && tries < 600) {
      tries++;
      const alongZ = tries % 2 === 0;
      const lane = roads[Math.floor(rand() * roads.length)];
      const spread = Math.abs(lane) === 76 ? 4.4 : 3.6;
      const x = alongZ ? lane + (rand() - 0.5) * spread * 2 : (rand() - 0.5) * 158;
      const z = alongZ ? (rand() - 0.5) * 158 : lane + (rand() - 0.5) * spread * 2;
      // Avoid Central Park lawn & Ocean Drive lobby showcase stage
      if (Math.abs(x) < 30 && Math.abs(z) < 30) continue;
      if (Math.hypot(x - 76.5, z + 10) < 14.5) continue;
      this.puddles.push({
        x,
        z,
        rx: 1.35 + rand() * 1.95,
        rz: 0.95 + rand() * 1.35,
        rot: rand() * Math.PI * 2,
        lastSplashAt: -10,
      });
    }

    // Organic multi-lobe feathered radial alpha mask
    const pc = document.createElement('canvas');
    pc.width = 128;
    pc.height = 128;
    const pctx = pc.getContext('2d');
    if (pctx) {
      pctx.clearRect(0, 0, 128, 128);
      const blobs: Array<[number, number, number]> = [
        [64, 64, 48],
        [44, 58, 30],
        [84, 68, 28],
        [62, 44, 24],
        [72, 84, 22],
      ];
      for (const [bx, by, br] of blobs) {
        const g = pctx.createRadialGradient(bx, by, br * 0.25, bx, by, br);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.68, 'rgba(255,255,255,0.82)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        pctx.fillStyle = g;
        pctx.beginPath();
        pctx.arc(bx, by, br, 0, Math.PI * 2);
        pctx.fill();
      }
    }
    this.puddleAlphaTex = new THREE.CanvasTexture(pc);
    this.puddleAlphaTex.needsUpdate = true;

    const puddleShape = new THREE.Shape();
    const lobes = 18;
    for (let i = 0; i <= lobes; i++) {
      const a = (i / lobes) * Math.PI * 2;
      const r = 0.84 + 0.14 * Math.sin(a * 3 + 0.5) + 0.08 * Math.cos(a * 5 - 0.8);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) puddleShape.moveTo(px, py);
      else puddleShape.lineTo(px, py);
    }
    const puddleGeo = new THREE.ExtrudeGeometry(puddleShape, {
      depth: 0.018,
      bevelEnabled: false,
      curveSegments: 10,
    });
    // Normalize UVs from [-1..1] to [0..1] for the radial feathered alpha map
    const posAttr = puddleGeo.getAttribute('position');
    const uvs = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      uvs[i * 2] = posAttr.getX(i) * 0.5 + 0.5;
      uvs[i * 2 + 1] = posAttr.getY(i) * 0.5 + 0.5;
    }
    puddleGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    puddleGeo.rotateX(-Math.PI / 2);

    this.puddleMat = new THREE.MeshStandardMaterial({
      color: 0x4b7096,
      alphaMap: this.puddleAlphaTex,
      metalness: 0.94,
      roughness: 0.035,
      envMapIntensity: 2.3,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.puddleMesh = new THREE.InstancedMesh(puddleGeo, this.puddleMat, this.puddles.length);
    for (let i = 0; i < this.puddles.length; i++) {
      const p = this.puddles[i];
      this.dummy.position.set(p.x, 0.064, p.z);
      this.dummy.rotation.set(0, p.rot, 0);
      this.dummy.scale.set(p.rx, 1, p.rz);
      this.dummy.updateMatrix();
      this.puddleMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.puddleMesh.instanceMatrix.needsUpdate = true;
    this.puddleMesh.visible = false;
    this.root.add(this.puddleMesh);

    // 4b. Animated Expanding Raindrop Ripple Rings (48 instances, 1 draw call)
    for (let i = 0; i < 48; i++) {
      this.ripples.push({
        puddleIdx: i % this.puddles.length,
        ox: (rand() - 0.5) * 1.15,
        oz: (rand() - 0.5) * 0.95,
        phase: rand(),
        speed: 1.05 + rand() * 0.95,
        maxRadius: 0.28 + rand() * 0.34,
      });
    }
    const rippleGeo = new THREE.TorusGeometry(0.88, 0.11, 6, 14);
    rippleGeo.rotateX(Math.PI / 2);
    rippleGeo.scale(1, 0.18, 1);
    this.rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    this.rippleMesh = new THREE.InstancedMesh(rippleGeo, this.rippleMat, this.ripples.length);
    this.rippleMesh.frustumCulled = false;
    this.rippleMesh.visible = false;
    this.root.add(this.rippleMesh);

    // 4c. Soaring & Flapping 3D Flocking Birds (36 birds across 4 flocks, 3 InstancedMeshes = 3 draw calls)
    const flockCenters: Array<[number, number, number, number, boolean]> = [
      [112, -12, 26, 28, true],   // Ocean Drive seagulls
      [0, 0, 24, 24, false],      // Central Park pigeons
      [182, -8, 30, 32, true],    // Starfish Island seagulls
      [-58, -56, 32, 30, false],  // Skyway skyline flock
    ];
    const birdCount = 36;
    for (let i = 0; i < birdCount; i++) {
      const [fcx, fcz, fy, fr, isGull] = flockCenters[i % flockCenters.length];
      this.birds.push({
        cx: fcx + (rand() - 0.5) * 14,
        cz: fcz + (rand() - 0.5) * 14,
        baseY: fy + rand() * 14,
        radius: fr * (0.65 + rand() * 0.55),
        ecc: 0.72 + rand() * 0.35,
        angle: rand() * Math.PI * 2,
        angSpeed: (0.18 + rand() * 0.14) * (i % 2 === 0 ? 1 : -1),
        flapPhase: rand() * Math.PI * 2,
        flapRate: isGull ? 6.2 + rand() * 2.2 : 9.0 + rand() * 2.5,
        glideOffset: rand() * Math.PI * 2,
        scale: isGull ? 0.55 + rand() * 0.2 : 0.38 + rand() * 0.14,
        isGull,
      });
    }
    const bodyGeo = new THREE.ConeGeometry(0.16, 0.95, 5);
    bodyGeo.rotateX(Math.PI / 2);
    const lWingGeo = new THREE.BoxGeometry(0.95, 0.04, 0.32);
    lWingGeo.translate(-0.48, 0, 0);
    const rWingGeo = new THREE.BoxGeometry(0.95, 0.04, 0.32);
    rWingGeo.translate(0.48, 0, 0);
    this.birdMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    this.birdBodyMesh = new THREE.InstancedMesh(bodyGeo, this.birdMat, birdCount);
    this.birdLeftWingMesh = new THREE.InstancedMesh(lWingGeo, this.birdMat, birdCount);
    this.birdRightWingMesh = new THREE.InstancedMesh(rWingGeo, this.birdMat, birdCount);
    const gullColor = new THREE.Color(0xf8fafc);
    const pigeonColor = new THREE.Color(0x64748b);
    for (let i = 0; i < birdCount; i++) {
      const c = this.birds[i].isGull ? gullColor : pigeonColor;
      this.birdBodyMesh.setColorAt(i, c);
      this.birdLeftWingMesh.setColorAt(i, c);
      this.birdRightWingMesh.setColorAt(i, c);
    }
    this.birdBodyMesh.frustumCulled = false;
    this.birdLeftWingMesh.frustumCulled = false;
    this.birdRightWingMesh.frustumCulled = false;
    this.root.add(this.birdBodyMesh, this.birdLeftWingMesh, this.birdRightWingMesh);

    // 5. Dual Volumetric Headlight Cones for Player's Active Vehicle
    const coneGeo = new THREE.ConeGeometry(2.3, 14, 14, 1, true);
    coneGeo.translate(0, -7, 0);
    coneGeo.rotateX(-Math.PI / 2); // Tip at (0,0,0), opens toward +Z
    this.beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3d1,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const leftCone = new THREE.Mesh(coneGeo, this.beamMat);
    leftCone.position.set(-0.68, 0.72, 1.95);
    leftCone.rotation.x = 0.06;
    const rightCone = new THREE.Mesh(coneGeo, this.beamMat);
    rightCone.position.set(0.68, 0.72, 1.95);
    rightCone.rotation.x = 0.06;
    this.beamGroup.add(leftCone, rightCone);
    this.beamGroup.visible = false;
    this.root.add(this.beamGroup);

    scene.add(this.root);
  }

  private createSoftGradientTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gH = ctx.createLinearGradient(0, 0, 64, 0);
      gH.addColorStop(0, 'rgba(255,255,255,0)');
      gH.addColorStop(0.5, 'rgba(255,244,220,0.9)');
      gH.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gH;
      ctx.fillRect(0, 0, 64, 128);
      ctx.globalCompositeOperation = 'destination-in';
      const gV = ctx.createLinearGradient(0, 0, 0, 128);
      gV.addColorStop(0, 'rgba(255,255,255,0.65)');
      gV.addColorStop(0.65, 'rgba(255,255,255,0.22)');
      gV.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gV;
      ctx.fillRect(0, 0, 64, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  public getWetness(): number {
    return this.wetness;
  }

  public getFovBoost(): number {
    return this.fovBoost;
  }

  public getSpeedLineOpacity(): number {
    return this.speedLineOpacity;
  }

  private sampleSkyColors(
    t: number,
    outTop: THREE.Color,
    outMid: THREE.Color,
    outHor: THREE.Color
  ): { star: number; golden: number; duskNight: number } {
    const h = ((t % 24) + 24) % 24;
    const lerpSet = (
      aT: THREE.Color,
      aM: THREE.Color,
      aH: THREE.Color,
      bT: THREE.Color,
      bM: THREE.Color,
      bH: THREE.Color,
      k: number
    ) => {
      const s = k * k * (3 - 2 * k);
      outTop.lerpColors(aT, bT, s);
      outMid.lerpColors(aM, bM, s);
      outHor.lerpColors(aH, bH, s);
    };

    if (h < 5) {
      outTop.copy(this.cNightTop);
      outMid.copy(this.cNightMid);
      outHor.copy(this.cNightHor);
      return { star: 1, golden: 0, duskNight: 1 };
    }
    if (h < 7.2) {
      const k = (h - 5) / 2.2;
      lerpSet(this.cNightTop, this.cNightMid, this.cNightHor, this.cDawnTop, this.cDawnMid, this.cDawnHor, k);
      return { star: Math.max(0, 1 - k * 1.4), golden: Math.sin(k * Math.PI * 0.9), duskNight: 1 - k * 0.7 };
    }
    if (h < 9.5) {
      const k = (h - 7.2) / 2.3;
      lerpSet(this.cDawnTop, this.cDawnMid, this.cDawnHor, this.cDayTop, this.cDayMid, this.cDayHor, k);
      return { star: 0, golden: (1 - k) * 0.65, duskNight: 0 };
    }
    if (h < 16.5) {
      outTop.copy(this.cDayTop);
      outMid.copy(this.cDayMid);
      outHor.copy(this.cDayHor);
      return { star: 0, golden: 0.12, duskNight: 0 };
    }
    if (h < 19.0) {
      const k = (h - 16.5) / 2.5;
      lerpSet(this.cDayTop, this.cDayMid, this.cDayHor, this.cDuskTop, this.cDuskMid, this.cDuskHor, k);
      return { star: Math.max(0, (k - 0.65) * 1.2), golden: Math.sin(k * Math.PI * 0.85), duskNight: k * 0.75 };
    }
    if (h < 21.0) {
      const k = (h - 19.0) / 2.0;
      lerpSet(this.cDuskTop, this.cDuskMid, this.cDuskHor, this.cNightTop, this.cNightMid, this.cNightHor, k);
      return { star: 0.4 + k * 0.6, golden: (1 - k) * 0.45, duskNight: 0.75 + k * 0.25 };
    }
    outTop.copy(this.cNightTop);
    outMid.copy(this.cNightMid);
    outHor.copy(this.cNightHor);
    return { star: 1, golden: 0, duskNight: 1 };
  }

  public update(input: AtmosphereUpdateInput): void {
    const dt = Math.min(input.dt, 0.08);
    const isRain = input.weather === 'rain' || input.weather === 'storm';
    const isStorm = input.weather === 'storm';
    const rainTarget = isStorm ? 0.95 : isRain ? 0.65 : 0;

    // Wetness builds during rain, dries slowly after
    const wetTarget = isStorm ? 1 : isRain ? 0.82 : 0;
    this.wetness += (wetTarget - this.wetness) * Math.min(1, dt * (wetTarget > this.wetness ? 0.18 : 0.045));

    // Sky dome stays centered on camera so horizon stays crisp and stays inside camera.far
    this.skyMesh.visible = true;
    this.skyMesh.position.copy(input.cameraPos);

    const { star, golden, duskNight } = this.sampleSkyColors(
      input.timeOfDay,
      this.skyMat.uniforms.uTopColor.value as THREE.Color,
      this.skyMat.uniforms.uMidColor.value as THREE.Color,
      this.skyMat.uniforms.uHorizonColor.value as THREE.Color
    );
    (this.skyMat.uniforms.uGroundColor.value as THREE.Color)
      .copy(this.skyMat.uniforms.uHorizonColor.value as THREE.Color)
      .multiplyScalar(0.32 + (1 - star) * 0.24);

    const sunDir = (this.skyMat.uniforms.uSunDir.value as THREE.Vector3).copy(input.sunDir).normalize();
    const sunColor = this.skyMat.uniforms.uSunColor.value as THREE.Color;
    this.tmpColorA.setHex(0xfff1d6);
    this.tmpColorB.setHex(0xff7f4d);
    sunColor.lerpColors(this.tmpColorA, this.tmpColorB, golden);

    this.skyMat.uniforms.uStarAmount.value = star;
    this.skyMat.uniforms.uRainFactor.value +=
      (rainTarget - (this.skyMat.uniforms.uRainFactor.value as number)) * Math.min(1, dt * 1.4);
    this.skyMat.uniforms.uTime.value = input.elapsed;

    // Drifting clouds (hide inside tight indoor rooms or on cruise corridor at different altitude)
    const showClouds = !input.isIndoors;
    this.cloudMesh.visible = showClouds;
    if (showClouds) {
      const baseCloudY = input.cameraPos.y > 180 ? input.cameraPos.y + 42 : 0;
      // Tint clouds softly by horizon/sun
      const cDay = this.tmpColorA.setHex(0xffffff);
      const cTint = this.tmpColorB.copy(this.skyMat.uniforms.uHorizonColor.value as THREE.Color);
      this.cloudMat.color.lerpColors(cDay, cTint, 0.35 + golden * 0.4 + star * 0.45);
      if (isRain) this.cloudMat.color.multiplyScalar(0.68);
      this.cloudMat.opacity = isStorm ? 0.88 : isRain ? 0.8 : 0.72 * (1 - star * 0.55);

      const windMul = isStorm ? 2.6 : isRain ? 1.6 : 1.0;
      for (let c = 0; c < this.clusters.length; c++) {
        const cl = this.clusters[c];
        cl.x += cl.speed * windMul * dt;
        if (cl.x > 250) cl.x = -250;
      }
      const tileX = Math.round(input.cameraPos.x / 500) * 500;
      const tileZ = Math.round(input.cameraPos.z / 500) * 500;
      for (let i = 0; i < this.puffs.length; i++) {
        const pf = this.puffs[i];
        const cl = this.clusters[pf.cluster];
        this.dummy.position.set(
          tileX + cl.x + pf.ox,
          (baseCloudY > 0 ? baseCloudY + (cl.y - 105) * 0.4 : cl.y) + pf.oy,
          tileZ + cl.z + pf.oz
        );
        this.dummy.rotation.set(0, cl.rotY, 0);
        this.dummy.scale.set(pf.sx, pf.sy, pf.sz);
        this.dummy.updateMatrix();
        this.cloudMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.cloudMesh.instanceMatrix.needsUpdate = true;
    }

    // Volumetric sun god-ray shafts (gated off on software WebGL, indoors, night, or storm)
    const showShafts =
      !input.isSoftwareGl && !input.isIndoors && !isStorm && sunDir.y > 0.06 && golden > 0.08 && star < 0.4;
    this.shaftGroup.visible = showShafts;
    if (showShafts) {
      this.shaftGroup.position.set(input.cameraPos.x, Math.max(0, input.cameraPos.y - 16), input.cameraPos.z);
      const yaw = Math.atan2(sunDir.x, sunDir.z);
      this.shaftGroup.rotation.y = yaw + Math.PI;
      this.shaftMat.color.copy(sunColor);
      this.shaftMat.opacity = Math.min(0.16, (0.04 + golden * 0.12) * (1 - rainTarget * 0.85));
    }

    // Wet reflective road puddles & raindrop ripple rings in main city
    const showPuddles = input.isMainCity && !input.isIndoors && !input.isCruising && this.wetness > 0.06;
    this.puddleMesh.visible = showPuddles;
    const showRipples = showPuddles && isRain && this.wetness > 0.12 && !input.isSoftwareGl;
    this.rippleMesh.visible = showRipples;
    if (showPuddles) {
      this.puddleMat.opacity = Math.min(0.68, this.wetness * 0.66);
      this.puddleMat.color
        .copy(this.skyMat.uniforms.uHorizonColor.value as THREE.Color)
        .multiplyScalar(0.58 + (1 - star) * 0.36);

      if (showRipples) {
        this.rippleMat.opacity = Math.min(0.52, (isStorm ? 0.5 : 0.36) * this.wetness);
        for (let i = 0; i < this.ripples.length; i++) {
          const rp = this.ripples[i];
          rp.phase = (rp.phase + dt * rp.speed * (isStorm ? 1.45 : 1.0)) % 1;
          const pd = this.puddles[rp.puddleIdx];
          const r = 0.05 + rp.phase * rp.maxRadius;
          const fadeScale = rp.phase > 0.85 ? (1 - rp.phase) / 0.15 : 1;
          const cosR = Math.cos(pd.rot);
          const sinR = Math.sin(pd.rot);
          const wx = pd.x + (rp.ox * pd.rx * cosR - rp.oz * pd.rz * sinR) * 0.65;
          const wz = pd.z + (rp.ox * pd.rx * sinR + rp.oz * pd.rz * cosR) * 0.65;
          this.dummy.position.set(wx, 0.069, wz);
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.scale.set(r * fadeScale, 1, r * fadeScale);
          this.dummy.updateMatrix();
          this.rippleMesh.setMatrixAt(i, this.dummy.matrix);
        }
        this.rippleMesh.instanceMatrix.needsUpdate = true;
      }

      // Puddle splash callback while driving fast
      if (input.isDriving && input.speedKmh > 18 && input.onPuddleSplash) {
        for (let i = 0; i < this.puddles.length; i++) {
          const p = this.puddles[i];
          if (input.elapsed - p.lastSplashAt < 0.65) continue;
          const dx = input.playerX - p.x;
          const dz = input.playerZ - p.z;
          const rad = Math.max(p.rx, p.rz) + 0.9;
          if (dx * dx + dz * dz < rad * rad) {
            p.lastSplashAt = input.elapsed;
            input.onPuddleSplash(p.x, p.z);
            break;
          }
        }
      }
    }

    // Soaring & flapping 3D flocking birds overhead (hidden indoors, cruising, storm, or off main city)
    const showBirds = input.isMainCity && !input.isIndoors && !input.isCruising && !isStorm;
    this.birdBodyMesh.visible = showBirds;
    this.birdLeftWingMesh.visible = showBirds;
    this.birdRightWingMesh.visible = showBirds;
    if (showBirds) {
      const t = input.elapsed;
      for (let i = 0; i < this.birds.length; i++) {
        const b = this.birds[i];
        b.angle += b.angSpeed * dt;
        const bx = b.cx + Math.cos(b.angle) * b.radius;
        const bz = b.cz + Math.sin(b.angle) * b.radius * b.ecc;
        const vx = -Math.sin(b.angle) * b.radius * b.angSpeed;
        const vz = Math.cos(b.angle) * b.radius * b.ecc * b.angSpeed;
        const yaw = Math.atan2(vx, vz);
        const glideCycle = Math.sin(t * 0.75 + b.glideOffset);
        const flapAmp = glideCycle > 0.15 ? 0.62 : 0.12;
        const flap = Math.sin(t * b.flapRate + b.flapPhase) * flapAmp + (glideCycle <= 0.15 ? 0.16 : 0);
        const by = b.baseY + Math.sin(t * 1.1 + b.flapPhase) * 1.4 - flap * 0.25;
        const bank = b.angSpeed > 0 ? -0.22 : 0.22;

        this.dummy.position.set(bx, by, bz);
        this.dummy.rotation.set(0, yaw, bank);
        this.dummy.scale.setScalar(b.scale);
        this.dummy.updateMatrix();
        this.birdBodyMesh.setMatrixAt(i, this.dummy.matrix);

        this.wingDummy.position.set(bx, by, bz);
        this.wingDummy.rotation.set(0, yaw, bank + flap);
        this.wingDummy.scale.setScalar(b.scale);
        this.wingDummy.updateMatrix();
        this.birdLeftWingMesh.setMatrixAt(i, this.wingDummy.matrix);

        this.wingDummy.rotation.set(0, yaw, bank - flap);
        this.wingDummy.updateMatrix();
        this.birdRightWingMesh.setMatrixAt(i, this.wingDummy.matrix);
      }
      this.birdBodyMesh.instanceMatrix.needsUpdate = true;
      this.birdLeftWingMesh.instanceMatrix.needsUpdate = true;
      this.birdRightWingMesh.instanceMatrix.needsUpdate = true;
    }

    // Dual volumetric headlight cones when driving at dusk/night/rain
    const beamStrength = Math.max(duskNight, rainTarget * 0.65);
    const showBeams =
      input.isDriving && !input.isIndoors && !input.isCruising && input.headlightsIntact && beamStrength > 0.2;
    this.beamGroup.visible = showBeams;
    if (showBeams) {
      this.beamGroup.position.set(input.playerX, input.playerY, input.playerZ);
      this.beamGroup.rotation.set(0, input.playerHeading, 0);
      this.beamMat.opacity = Math.min(0.16, beamStrength * 0.14);
    }

    // Dynamic FOV boost (+0..+12 deg) and radial speed-line opacity (0..0.65)
    const speedRatio = input.isDriving ? Math.max(0, Math.min(1, (input.speedKmh - 42) / 115)) : 0;
    const targetFov = speedRatio * 10 + (input.nitroActive && input.isDriving ? 3.5 : 0);
    this.fovBoost += (Math.min(12, targetFov) - this.fovBoost) * Math.min(1, dt * 4.5);

    const lineTarget =
      input.isDriving && (input.speedKmh > 85 || input.nitroActive)
        ? Math.min(0.65, Math.max(0, (input.speedKmh - 82) / 90) * 0.52 + (input.nitroActive ? 0.24 : 0))
        : 0;
    this.speedLineOpacity += (lineTarget - this.speedLineOpacity) * Math.min(1, dt * 6.0);
  }

  public dispose(): void {
    this.skyMesh.geometry.dispose();
    this.skyMat.dispose();
    this.cloudMesh.geometry.dispose();
    this.cloudMat.dispose();
    for (const s of this.shafts) s.geometry.dispose();
    if (this.shaftMat.map) this.shaftMat.map.dispose();
    this.shaftMat.dispose();
    this.puddleMesh.geometry.dispose();
    this.puddleAlphaTex.dispose();
    this.puddleMat.dispose();
    this.rippleMesh.geometry.dispose();
    this.rippleMat.dispose();
    this.birdBodyMesh.geometry.dispose();
    this.birdLeftWingMesh.geometry.dispose();
    this.birdRightWingMesh.geometry.dispose();
    this.birdMat.dispose();
    this.beamGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    this.beamMat.dispose();
    this.root.removeFromParent();
  }
}
