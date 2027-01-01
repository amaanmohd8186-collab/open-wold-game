import * as THREE from 'three';
import type { CharacterRig } from './models';
import type { WorldVehicle } from './world';
import { RACE_CHECKPOINTS } from './data';

function createKerbTexture(aniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 === 0 ? '#ef4444' : '#f8fafc';
    ctx.fillRect(0, y, 128, 64);
  }
  ctx.fillStyle = 'rgba(15,23,42,0.22)';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(114, 0, 14, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.anisotropy = aniso;
  return tex;
}

interface SparkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

/**
 * Video 2 (Overcut GP Racing) + Video 3 (Bike IK & Wind Scarf) Mobile-Safe Pack:
 * 1. Analytical Handlebar IK & Leaning Rider + Fluttering Speed Scarf while riding two-wheelers
 * 2. Lofted / Bevelled Curved Aero Splitters & Canopies on Race Rivals & Pegassi Supercars
 * 3. Red-White FIA Track Kerbs + Curb/High-Speed Sparks (InstancedMesh)
 * 4. GPU-Waving Instanced Race Spectator Crowds along Ocean Drive Race Strip
 * 5. Smooth CatmullRomCurve3 Apex Racing-Line AI for Rivals
 * 6. Lightweight 1-Quad Camera Radial Speed Motion Streaks (activates >78 km/h or NOS)
 */
export class BikeIkAndRacingPack {
  private readonly root = new THREE.Group();
  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly upgradedAeroCars = new WeakSet<WorldVehicle>();
  private aeroSplitterGeo: THREE.BufferGeometry | null = null;
  private aeroSpoilerGeo: THREE.BufferGeometry | null = null;
  private aeroSkirtGeo: THREE.BufferGeometry | null = null;
  private aeroCarbonMat: THREE.MeshStandardMaterial | null = null;

  // Fluttering Rider Scarf attached dynamically to player's neck/bodyPivot when on a bike
  private scarfGroup = new THREE.Group();
  private scarfSegments: THREE.Mesh[] = [];
  private scarfOwnerRig: CharacterRig | null = null;

  // FIA Track Kerbs & Kerb Hit Zones
  private readonly kerbZones: Array<{ x: number; z: number; rx: number; rz: number }> = [];
  private readonly kerbMeshes: THREE.Mesh[] = [];

  // Instanced Sparks (48 pooled)
  private sparkInst!: THREE.InstancedMesh;
  private readonly sparks: SparkParticle[] = [];
  private sparkCursor = 0;

  // Instanced Cheering Crowd
  private crowdBodyInst!: THREE.InstancedMesh;
  private crowdHeadInst!: THREE.InstancedMesh;
  private readonly crowdUniforms = {
    uTime: { value: 0 },
    uCheer: { value: 0.35 },
  };

  // Closed CatmullRomCurve3 Racing Line samples for smooth Apex AI
  private readonly racingSamples: THREE.Vector3[] = [];

  // Camera-Space Radial Motion Streaks (Overcut GP High-Speed Blur)
  private motionStreakMesh!: THREE.Mesh;
  private motionStreakMat!: THREE.ShaderMaterial;

  private elapsed = 0;
  private hadActiveSpark = false;
  private disposed = false;

  private readonly _dummy = new THREE.Object3D();
  private readonly _tmpColor = new THREE.Color();

  constructor(
    scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    vehicles: WorldVehicle[],
    raceRivals: Array<{ rig: WorldVehicle['rig'] }>,
    private readonly isTouchDevice: boolean,
    private readonly isSoftwareGl: boolean,
    maxAnisotropy: number,
  ) {
    this.root.name = 'BikeIkAndRacingPack';
    const aniso = Math.max(4, Math.min(maxAnisotropy || 8, 12));

    this.buildRacingSpline();
    this.buildScarfRig();
    this.buildTrackKerbsAndCrowds(getSurfaceHeight, aniso);
    this.buildKerbSparks();
    this.buildMotionStreakPlane();
    this.upgradeSupercarsAndRivals(vehicles, raceRivals);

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

  private buildRacingSpline(): void {
    const pts = RACE_CHECKPOINTS.map((c) => new THREE.Vector3(c.x, 0, c.z));
    const spline = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.4);
    for (let i = 0; i < 120; i++) {
      this.racingSamples.push(spline.getPointAt(i / 120));
    }
  }

  public getRacingLookaheadTarget(
    x: number,
    z: number,
    checkpointIdx: number,
  ): { x: number; z: number } {
    const count = this.racingSamples.length;
    if (count === 0) {
      const cp = RACE_CHECKPOINTS[checkpointIdx] ?? RACE_CHECKPOINTS[0];
      return { x: cp.x, z: cp.z };
    }
    // Find nearest point on closed racing spline & project 4 samples ahead for smooth apex carving
    let bestIdx = 0;
    let bestD2 = Infinity;
    for (let i = 0; i < count; i++) {
      const s = this.racingSamples[i];
      const dx = s.x - x;
      const dz = s.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestIdx = i;
      }
    }
    const lookIdx = (bestIdx + 5) % count;
    const target = this.racingSamples[lookIdx];
    return { x: target.x, z: target.z };
  }

  private buildScarfRig(): void {
    // 3-link articulated fluttering scarf trailing behind bike rider
    const scarfMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0x7c2d12,
        emissiveIntensity: 0.14,
        roughness: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    const segGeo = this.trackGeo(new THREE.BoxGeometry(0.14, 0.03, 0.24));
    segGeo.translate(0, 0, -0.12);

    this.scarfGroup.name = 'RiderScarf';
    let parent: THREE.Object3D = this.scarfGroup;
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(segGeo, scarfMat);
      m.position.set(0, 0, i === 0 ? 0 : -0.22);
      parent.add(m);
      this.scarfSegments.push(m);
      parent = m;
    }
    this.scarfGroup.visible = false;
  }

  private buildTrackKerbsAndCrowds(
    getSurfaceHeight: (x: number, z: number) => number,
    aniso: number,
  ): void {
    const kerbTex = this.trackTex(createKerbTexture(aniso));
    const kerbMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: kerbTex,
        roughness: 0.55,
        metalness: 0.05,
      }),
    );

    // Sculpted bevelled FIA kerb profile
    const shape = new THREE.Shape();
    shape.moveTo(-0.55, 0);
    shape.lineTo(0.55, 0);
    shape.lineTo(0.45, 0.09);
    shape.lineTo(-0.45, 0.09);
    shape.closePath();

    const kerbGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth: 10.5,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 1,
      }),
    );
    kerbGeo.center();

    const kerbDefs: Array<[number, number, number]> = [
      [81.8, 18, 0],
      [81.8, 72, 0.18],
      [81.8, -56, -0.14],
      [234.0, 36, 0],
      [234.0, -54, 0],
      [-178.0, -68, 0.35], // Ghat entrance apex kerb
    ];

    for (const [kx, kz, rotY] of kerbDefs) {
      const gy = getSurfaceHeight(kx, kz);
      const mesh = new THREE.Mesh(kerbGeo, kerbMat);
      mesh.position.set(kx, gy + 0.03, kz);
      mesh.rotation.y = rotY;
      mesh.receiveShadow = true;
      this.root.add(mesh);
      this.kerbMeshes.push(mesh);
      this.kerbZones.push({ x: kx, z: kz, rx: 2.2, rz: 5.8 });
    }

    // Instanced Cheering Spectator Crowds along Ocean Drive Start/Finish Strip
    const crowdCount = this.isTouchDevice ? 32 : 56;
    const torsoGeo = this.trackGeo(new THREE.CapsuleGeometry(0.18, 0.52, 3, 6));
    const headGeo = this.trackGeo(new THREE.SphereGeometry(0.14, 6, 6));

    const crowdBodyMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }),
    );
    const crowdHeadMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc68b65, roughness: 0.58 }),
    );

    if (!this.isSoftwareGl) {
      const injectCheer = (mat: THREE.MeshStandardMaterial, yOff: number) => {
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uTime = this.crowdUniforms.uTime;
          shader.uniforms.uCheer = this.crowdUniforms.uCheer;
          shader.vertexShader = shader.vertexShader
            .replace(
              '#include <common>',
              `#include <common>
              uniform float uTime;
              uniform float uCheer;`,
            )
            .replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
              float seed = instanceMatrix[3][0] * 0.7 + instanceMatrix[3][2] * 0.5;
              float jump = abs(sin(uTime * 5.2 + seed)) * 0.16 * uCheer;
              transformed.y += jump + ${yOff.toFixed(2)} * 0.0;`,
            );
        };
        mat.customProgramCacheKey = () => `bharat-crowd-${yOff}`;
      };
      injectCheer(crowdBodyMat, 0);
      injectCheer(crowdHeadMat, 1);
    }

    this.crowdBodyInst = new THREE.InstancedMesh(torsoGeo, crowdBodyMat, crowdCount);
    this.crowdHeadInst = new THREE.InstancedMesh(headGeo, crowdHeadMat, crowdCount);

    const palette = [0xf43f5e, 0x3b82f6, 0xf59e0b, 0x10b981, 0xa855f7, 0xec4899, 0x06b6d4];
    for (let i = 0; i < crowdCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const cz = -46 + (i / crowdCount) * 84;
      const cx = side > 0 ? 85.2 + (i % 3) * 0.85 : 67.2 - (i % 3) * 0.85;
      const gy = getSurfaceHeight(cx, cz);

      this._dummy.position.set(cx, gy + 0.56, cz);
      this._dummy.rotation.set(0, side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0);
      this._dummy.scale.setScalar(0.92 + (i % 4) * 0.05);
      this._dummy.updateMatrix();
      this.crowdBodyInst.setMatrixAt(i, this._dummy.matrix);

      this._dummy.position.set(cx, gy + 1.08, cz);
      this._dummy.updateMatrix();
      this.crowdHeadInst.setMatrixAt(i, this._dummy.matrix);

      this._tmpColor.setHex(palette[i % palette.length]);
      this.crowdBodyInst.setColorAt(i, this._tmpColor);
    }
    this.crowdBodyInst.instanceMatrix.needsUpdate = true;
    this.crowdHeadInst.instanceMatrix.needsUpdate = true;
    if (this.crowdBodyInst.instanceColor) this.crowdBodyInst.instanceColor.needsUpdate = true;
    this.crowdBodyInst.computeBoundingSphere();
    this.crowdHeadInst.computeBoundingSphere();
    this.root.add(this.crowdBodyInst, this.crowdHeadInst);
  }

  private buildKerbSparks(): void {
    const count = 48;
    const geo = this.trackGeo(new THREE.BoxGeometry(0.05, 0.05, 0.28));
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.sparkInst = new THREE.InstancedMesh(geo, mat, count);
    this.sparkInst.frustumCulled = false;
    this.sparkInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    for (let i = 0; i < count; i++) {
      this.sparks.push({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.35 });
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.sparkInst.setMatrixAt(i, this._dummy.matrix);
    }
    this.sparkInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.sparkInst);
  }

  public spawnKerbSparks(x: number, y: number, z: number, heading: number, count = 4): void {
    const backX = -Math.sin(heading);
    const backZ = -Math.cos(heading);
    for (let k = 0; k < count; k++) {
      const sp = this.sparks[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % this.sparks.length;
      sp.x = x + (Math.random() - 0.5) * 0.5;
      sp.y = y + 0.14;
      sp.z = z + (Math.random() - 0.5) * 0.5;
      sp.vx = backX * (6 + Math.random() * 7) + (Math.random() - 0.5) * 3.5;
      sp.vy = 2.2 + Math.random() * 3.5;
      sp.vz = backZ * (6 + Math.random() * 7) + (Math.random() - 0.5) * 3.5;
      sp.maxLife = 0.25 + Math.random() * 0.2;
      sp.life = sp.maxLife;
    }
  }

  private buildMotionStreakPlane(): void {
    // 1-Quad Camera-Space Radial Motion Blur Streaks (high-speed / NOS feel, ~0 GPU cost)
    const geo = this.trackGeo(new THREE.BoxGeometry(2.4, 1.5, 0.02));
    this.motionStreakMat = this.trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0 },
          uColor: { value: new THREE.Color(0xe0f2fe) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uIntensity;
          uniform vec3 uColor;
          varying vec2 vUv;

          float hash(float n) { return fract(sin(n) * 43758.5453); }

          void main() {
            vec2 p = vUv - 0.5;
            float r = length(p);
            float ang = atan(p.y, p.x);
            float ray = floor((ang + 3.14159) * 18.0);
            float n = hash(ray + floor(uTime * 24.0) * 0.13);
            float streak = smoothstep(0.62, 0.96, n) * smoothstep(0.28, 0.58, r);
            float alpha = streak * uIntensity * 0.42;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.motionStreakMesh = new THREE.Mesh(geo, this.motionStreakMat);
    this.motionStreakMesh.renderOrder = 995;
    this.motionStreakMesh.visible = false;
    this.root.add(this.motionStreakMesh);
  }

  private ensureAeroAssets(): void {
    if (this.aeroCarbonMat && this.aeroSplitterGeo && this.aeroSpoilerGeo && this.aeroSkirtGeo) return;
    const splitterShape = new THREE.Shape();
    splitterShape.moveTo(-0.92, 0);
    splitterShape.lineTo(0.92, 0);
    splitterShape.quadraticCurveTo(0.75, 0.36, 0, 0.44);
    splitterShape.quadraticCurveTo(-0.75, 0.36, -0.92, 0);

    const splitterGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(splitterShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2,
      }),
    );
    splitterGeo.rotateX(Math.PI / 2);

    this.aeroSplitterGeo = splitterGeo;
    this.aeroSpoilerGeo = this.trackGeo(new THREE.BoxGeometry(1.0, 0.09, 0.28));
    this.aeroSkirtGeo = this.trackGeo(new THREE.BoxGeometry(0.11, 0.12, 1.0));
    this.aeroCarbonMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.26,
        metalness: 0.68,
        envMapIntensity: 1.65,
      }),
    );
  }

  private attachCarAeroKit(
    rig: WorldVehicle['rig'],
    kind: WorldVehicle['spec']['kind'],
    width: number,
    length: number,
  ): void {
    this.ensureAeroAssets();
    if (!this.aeroCarbonMat || !this.aeroSplitterGeo || !this.aeroSpoilerGeo || !this.aeroSkirtGeo) return;

    const wScale = THREE.MathUtils.clamp(width / 1.92, 0.72, 1.25);
    const isSport = kind === 'pegassi' || kind === 'cheetah' || kind === 'convertible' || kind === 'lowrider';
    const isTallSuv = kind === 'thar_4x4' || kind === 'mafia_suv' || kind === 'scorpio_police';
    const isSuvOrSedan = isTallSuv || kind === 'kaali_peeli' || kind === 'patrol';
    if (!isSport && !isSuvOrSedan) return;

    // Front carbon aero splitter
    const splitter = new THREE.Mesh(this.aeroSplitterGeo, this.aeroCarbonMat);
    splitter.position.set(0, 0.13, length * 0.48);
    splitter.scale.set(wScale, 1, isSport ? 1.05 : 0.72);
    rig.bodyTilt.add(splitter);

    // Side carbon aero skirts
    const skirtLen = length * 0.56;
    const skirtL = new THREE.Mesh(this.aeroSkirtGeo, this.aeroCarbonMat);
    skirtL.position.set(-width * 0.49, 0.2, 0);
    skirtL.scale.set(1, 1, skirtLen);
    const skirtR = new THREE.Mesh(this.aeroSkirtGeo, this.aeroCarbonMat);
    skirtR.position.set(width * 0.49, 0.2, 0);
    skirtR.scale.set(1, 1, skirtLen);
    rig.bodyTilt.add(skirtL, skirtR);

    // Rear lip spoiler on sport cars & sleek roof spoiler on SUVs/sedans
    const spoiler = new THREE.Mesh(this.aeroSpoilerGeo, this.aeroCarbonMat);
    const spoilerY = isSport ? 0.98 : isTallSuv ? 1.72 : 1.38;
    spoiler.position.set(0, spoilerY, -length * 0.44);
    spoiler.scale.set(width * (isSport ? 0.92 : 0.78), isSport ? 1.15 : 0.85, isSport ? 1.15 : 0.85);
    rig.bodyTilt.add(spoiler);
  }

  public upgradeVehicles(vehicles: WorldVehicle[]): void {
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      if (this.upgradedAeroCars.has(v)) continue;
      this.upgradedAeroCars.add(v);
      this.attachCarAeroKit(v.rig, v.spec.kind, v.spec.width, v.spec.length);
    }
  }

  public upgradeSupercarsAndRivals(
    vehicles: WorldVehicle[],
    raceRivals: Array<{ rig: WorldVehicle['rig'] }>,
  ): void {
    this.upgradeVehicles(vehicles);
    for (const rr of raceRivals) {
      this.attachCarAeroKit(rr.rig, 'pegassi', 1.96, 4.3);
    }
  }

  /**
   * Analytical 2-Bone Bike Handlebar IK + Dynamic Corner Lean + Rider Scarf Animation
   */
  public applyBikeRiderIK(params: {
    rig: CharacterRig;
    vehicle: WorldVehicle;
    isWheelie: boolean;
    isStoppie: boolean;
    dt: number;
  }): void {
    const { rig, vehicle, isWheelie, isStoppie, dt } = params;
    const isMoto =
      vehicle.spec.kind === 'bike' ||
      vehicle.spec.kind === 'superbike' ||
      vehicle.spec.kind === 'bullet_350' ||
      vehicle.spec.kind === 'bmx' ||
      vehicle.spec.kind === 'pizza_boy';
    if (!isMoto) {
      this.scarfGroup.visible = false;
      return;
    }

    // Attach fluttering rider scarf to active rig torso if needed
    if (this.scarfOwnerRig !== rig) {
      this.scarfOwnerRig = rig;
      this.scarfGroup.removeFromParent();
      this.scarfGroup.position.set(0, 1.32, -0.14);
      rig.bodyPivot.add(this.scarfGroup);
    }
    this.scarfGroup.visible = rig.group.visible;

    // 1. Handlebar grip coordinates shift in local rider space when fork steers
    const steer = THREE.MathUtils.clamp(vehicle.steerAngle * 1.45, -0.62, 0.62);
    const barWidth = vehicle.spec.kind === 'superbike' ? 0.31 : 0.36;
    const reachForward = vehicle.spec.kind === 'superbike' ? 0.56 : 0.48;
    const tuckForward =
      isWheelie
        ? -0.34
        : isStoppie
          ? 0.28
          : vehicle.spec.kind === 'superbike'
            ? 0.32 + Math.min(0.24, Math.abs(vehicle.speed) * 0.008)
            : Math.min(0.16, Math.abs(vehicle.speed) * 0.005);

    rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, tuckForward, 10, dt);

    // 2. Analytical IK solve: Left grip pulls closer & down when turning left (+steer), extends right arm
    const leftGripFwd = reachForward - Math.sin(steer) * barWidth * 0.65;
    const rightGripFwd = reachForward + Math.sin(steer) * barWidth * 0.65;
    const leftShoulderX = -1.06 - (leftGripFwd - 0.48) * 0.72 - tuckForward * 0.45;
    const rightShoulderX = -1.06 - (rightGripFwd - 0.48) * 0.72 - tuckForward * 0.45;
    const leftElbowBend = -0.34 - Math.max(0, -steer) * 0.38;
    const rightElbowBend = -0.34 - Math.max(0, steer) * 0.38;

    rig.leftShoulder.rotation.set(leftShoulderX, steer * 0.28, -steer * 0.16);
    rig.rightShoulder.rotation.set(rightShoulderX, steer * 0.28, -steer * 0.16);
    rig.leftForearm.rotation.x = THREE.MathUtils.damp(rig.leftForearm.rotation.x, leftElbowBend, 14, dt);
    rig.rightForearm.rotation.x = THREE.MathUtils.damp(rig.rightForearm.rotation.x, rightElbowBend, 14, dt);

    // Counter-lean head into apex so rider looks into the corner!
    const bikeRoll = vehicle.rig.bodyTilt.rotation.z;
    rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, steer * 0.52, 10, dt);
    rig.headGroup.rotation.z = THREE.MathUtils.damp(rig.headGroup.rotation.z, -bikeRoll * 0.45, 10, dt);

    // 3. Fluttering Rider Scarf wave animation scaled by bike velocity
    const spd = Math.abs(vehicle.speed);
    const waveFreq = 5.5 + spd * 0.85;
    const liftAngle = Math.min(0.68, spd * 0.025);
    for (let i = 0; i < this.scarfSegments.length; i++) {
      const seg = this.scarfSegments[i];
      const phase = this.elapsed * waveFreq - i * 1.15;
      seg.rotation.x = (i === 0 ? -0.45 + liftAngle : 0) + Math.sin(phase) * (0.08 + Math.min(0.24, spd * 0.01));
      seg.rotation.y = Math.cos(phase * 0.85) * (0.06 + Math.min(0.22, spd * 0.008)) - steer * 0.22;
    }
  }

  public update(params: {
    dt: number;
    camera: THREE.Camera;
    currentVehicle: WorldVehicle | null;
    speedKmh: number;
    nitroActive: boolean;
    isRaceActive: boolean;
    isMainOutdoor: boolean;
    isInBiome?: boolean;
  }): void {
    if (this.disposed) return;
    const { dt, camera, currentVehicle, speedKmh, nitroActive, isRaceActive, isMainOutdoor, isInBiome = false } = params;
    this.elapsed += dt;

    const showEffects = isMainOutdoor || isInBiome;
    this.root.visible = showEffects;
    if (!showEffects) {
      this.motionStreakMesh.visible = false;
      this.scarfGroup.visible = false;
      return;
    }

    // Hide Main-City-anchored kerbs & race spectator crowds when visiting another Indian state map
    this.crowdBodyInst.visible = isMainOutdoor;
    this.crowdHeadInst.visible = isMainOutdoor;
    for (let i = 0; i < this.kerbMeshes.length; i++) {
      this.kerbMeshes[i].visible = isMainOutdoor;
    }

    if (!currentVehicle || (
      currentVehicle.spec.kind !== 'bike' &&
      currentVehicle.spec.kind !== 'superbike' &&
      currentVehicle.spec.kind !== 'bullet_350' &&
      currentVehicle.spec.kind !== 'bmx' &&
      currentVehicle.spec.kind !== 'pizza_boy'
    )) {
      this.scarfGroup.visible = false;
    }

    if (isMainOutdoor) {
      this.crowdUniforms.uTime.value = this.elapsed;
      this.crowdUniforms.uCheer.value = isRaceActive ? 1.0 : 0.28;

      // 1. Check Kerb hits for driving vehicle -> emit curb sparks!
      if (currentVehicle && Math.abs(currentVehicle.speed) > 14) {
        for (let i = 0; i < this.kerbZones.length; i++) {
          const kz = this.kerbZones[i];
          if (Math.abs(currentVehicle.x - kz.x) < kz.rx && Math.abs(currentVehicle.z - kz.z) < kz.rz) {
            if (Math.random() < 0.65) {
              this.spawnKerbSparks(currentVehicle.x, currentVehicle.y, currentVehicle.z, currentVehicle.heading, 2);
            }
            break;
          }
        }
      }
    }

    // Drift / Hard-corner / NOS chassis sparks on ALL maps (Main City + every Indian state!)
    if (
      currentVehicle &&
      currentVehicle.spec.kind !== 'boat' &&
      currentVehicle.spec.kind !== 'jetski' &&
      currentVehicle.spec.kind !== 'airboat' &&
      currentVehicle.spec.kind !== 'seaplane' &&
      currentVehicle.spec.kind !== 'helicopter' &&
      currentVehicle.spec.kind !== 'fighter_jet' &&
      currentVehicle.spec.kind !== 'submarine' &&
      ((speedKmh > 48 && Math.abs(currentVehicle.steerAngle) > 0.24) || (nitroActive && speedKmh > 35))
    ) {
      if (Math.random() < (nitroActive ? 0.52 : 0.34)) {
        this.spawnKerbSparks(currentVehicle.x, currentVehicle.y, currentVehicle.z, currentVehicle.heading, 1);
      }
    }

    // 2. Update pooled Kerb Sparks
    let anySpark = false;
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      if (sp.life <= 0) {
        this._dummy.scale.setScalar(0);
        this._dummy.updateMatrix();
        this.sparkInst.setMatrixAt(i, this._dummy.matrix);
        continue;
      }
      anySpark = true;
      sp.life -= dt;
      sp.vy -= 14.5 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.z += sp.vz * dt;
      const t = Math.max(0, sp.life / sp.maxLife);
      this._dummy.position.set(sp.x, sp.y, sp.z);
      this._dummy.rotation.set(0, Math.atan2(sp.vx, sp.vz), 0);
      this._dummy.scale.set(t, t, t * 1.4);
      this._dummy.updateMatrix();
      this.sparkInst.setMatrixAt(i, this._dummy.matrix);
    }
    if (anySpark || this.hadActiveSpark) {
      this.sparkInst.instanceMatrix.needsUpdate = true;
    }
    this.hadActiveSpark = anySpark;

    // 3. Camera-Space Speed Motion Streaks (Overcut GP high-speed feel)
    const targetBlur =
      currentVehicle && (speedKmh > 78 || nitroActive)
        ? THREE.MathUtils.clamp((speedKmh - 75) / 85 + (nitroActive ? 0.45 : 0), 0, 1)
        : 0;
    const prevBlur = this.motionStreakMat.uniforms.uIntensity.value as number;
    const nextBlur = THREE.MathUtils.damp(prevBlur, targetBlur, 8, dt);
    this.motionStreakMat.uniforms.uIntensity.value = nextBlur;
    this.motionStreakMat.uniforms.uTime.value = this.elapsed;
    (this.motionStreakMat.uniforms.uColor.value as THREE.Color).setHex(nitroActive ? 0x38bdf8 : 0xe0f2fe);

    if (nextBlur > 0.02) {
      this.motionStreakMesh.visible = true;
      this.motionStreakMesh.position.copy(camera.position);
      this.motionStreakMesh.quaternion.copy(camera.quaternion);
      this.motionStreakMesh.translateZ(-0.62);
    } else {
      this.motionStreakMesh.visible = false;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.scarfGroup.removeFromParent();
    this.root.removeFromParent();
    for (const t of this.ownedTextures) t.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    for (const g of this.ownedGeos) g.dispose();
    this.ownedTextures.length = 0;
    this.ownedMaterials.length = 0;
    this.ownedGeos.length = 0;
  }
}
