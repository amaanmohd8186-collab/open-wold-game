import * as THREE from 'three';

const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _up = new THREE.Vector3(0, 1, 0);
const _col = new THREE.Color();

interface SmokePuff {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  groundY: number;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  rotZ: number;
  spin: number;
  heat: number;
  curlPhase: number;
  layer: 0 | 1; // 0 = dense hot core, 1 = wide billowing outer plume
}

interface TireEmber {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  groundY: number;
  age: number;
  maxAge: number;
  size: number;
}

interface SkidDecal {
  active: boolean;
  x: number;
  y: number;
  z: number;
  heading: number;
  width: number;
  length: number;
  age: number;
  maxAge: number;
}

export interface SuspensionInput {
  dt: number;
  speed: number;
  steerInput: number;
  accelInput: number;
  slipVel: number;
  isBurnout: boolean;
  isDrifting: boolean;
  isBraking: boolean;
  isBike: boolean;
  isTruckOrSuv: boolean;
  vehicleId: string;
}

export interface SuspensionOutput {
  roll: number;
  pitch: number;
  heave: number;
}

function makeSmokePuffTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 160, 160);
    // Multi-lobe turbulent billow shape for realistic dense tire rubber smoke
    const lobes = [
      { x: 80, y: 80, r: 58, a: 0.72 },
      { x: 56, y: 68, r: 44, a: 0.56 },
      { x: 106, y: 74, r: 46, a: 0.54 },
      { x: 74, y: 52, r: 38, a: 0.46 },
      { x: 92, y: 104, r: 42, a: 0.48 },
      { x: 60, y: 100, r: 36, a: 0.42 },
    ];
    for (const l of lobes) {
      const g = ctx.createRadialGradient(l.x, l.y, l.r * 0.08, l.x, l.y, l.r);
      g.addColorStop(0, `rgba(252, 253, 255, ${l.a})`);
      g.addColorStop(0.38, `rgba(226, 232, 240, ${l.a * 0.72})`);
      g.addColorStop(0.72, `rgba(176, 186, 200, ${l.a * 0.28})`);
      g.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle sunlit top highlight for volumetric 3D depth
    const hi = ctx.createRadialGradient(72, 62, 4, 72, 62, 48);
    hi.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    hi.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = hi;
    ctx.fillRect(0, 0, 160, 160);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkidTreadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    // Realistic dual-edge rubber tire tread ribs + feathered front/back edges
    const vFade = ctx.createLinearGradient(0, 0, 0, 64);
    vFade.addColorStop(0, 'rgba(12,12,14,0)');
    vFade.addColorStop(0.18, 'rgba(12,12,14,0.88)');
    vFade.addColorStop(0.82, 'rgba(12,12,14,0.88)');
    vFade.addColorStop(1, 'rgba(12,12,14,0)');
    ctx.fillStyle = vFade;
    ctx.fillRect(6, 0, 14, 64);
    ctx.fillRect(25, 0, 14, 64);
    ctx.fillRect(44, 0, 14, 64);
    // Darker outer shoulder heat scorch
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(4, 10, 6, 44);
    ctx.fillRect(54, 10, 6, 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dedicated tire screech smoke puffs, continuous asphalt rubber skidmarks,
 * and coupled spring-damper suspension body roll/pitch kinematics.
 */
export class TireAndSuspensionFX {
  private readonly smokeMesh: THREE.InstancedMesh;
  private readonly smokeGeo: THREE.PlaneGeometry;
  private readonly smokeMat: THREE.MeshBasicMaterial;
  private readonly smokeTex: THREE.CanvasTexture;
  private readonly puffs: SmokePuff[] = [];
  private smokeCursor = 0;

  private readonly emberMesh: THREE.InstancedMesh;
  private readonly emberGeo: THREE.BoxGeometry;
  private readonly emberMat: THREE.MeshBasicMaterial;
  private readonly embers: TireEmber[] = [];
  private emberCursor = 0;

  private readonly skidMesh: THREE.InstancedMesh;
  private readonly skidGeo: THREE.PlaneGeometry;
  private readonly skidMat: THREE.MeshBasicMaterial;
  private readonly skidTex: THREE.CanvasTexture;
  private readonly skids: SkidDecal[] = [];
  private skidCursor = 0;

  // Previous rear wheel contact points for seamless ribbon skidmarks
  private prevTrackValid = false;
  private prevVehicleId = '';
  private prevLX = 0;
  private prevLZ = 0;
  private prevRX = 0;
  private prevRZ = 0;
  private smokeEmitTimer = 0;

  // Second-order spring-damper suspension state
  private rollAngle = 0;
  private rollVel = 0;
  private pitchAngle = 0;
  private pitchVel = 0;
  private heaveOffset = 0;
  private heaveVel = 0;
  private prevSpeed = 0;
  private suspVehicleId = '';

  constructor(private readonly scene: THREE.Scene) {
    // ── 1. Volumetric Tire Smoke Pool (380 multi-lobe billowing puffs) ──
    const maxPuffs = 380;
    this.smokeTex = makeSmokePuffTexture();
    this.smokeGeo = new THREE.PlaneGeometry(1, 1);
    this.smokeMat = new THREE.MeshBasicMaterial({
      map: this.smokeTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.smokeMesh = new THREE.InstancedMesh(this.smokeGeo, this.smokeMat, maxPuffs);
    this.smokeMesh.frustumCulled = false;
    this.smokeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.smokeMesh.renderOrder = 3;

    _mat.makeScale(0, 0, 0);
    for (let i = 0; i < maxPuffs; i++) {
      this.puffs.push({
        active: false,
        x: 0, y: -60, z: 0,
        vx: 0, vy: 0, vz: 0,
        groundY: 0,
        age: 0, maxAge: 1,
        startScale: 0.5, endScale: 2,
        rotZ: 0, spin: 0, heat: 0,
        curlPhase: 0, layer: 0,
      });
      this.smokeMesh.setMatrixAt(i, _mat);
      this.smokeMesh.setColorAt(i, _col.setHex(0xe2e8f0));
    }
    this.scene.add(this.smokeMesh);

    // ── 1b. Hot Rubber Grit & Friction Ember Pool (60 specks) ──
    const maxEmbers = 60;
    this.emberGeo = new THREE.BoxGeometry(1, 1, 1);
    this.emberMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.emberMesh = new THREE.InstancedMesh(this.emberGeo, this.emberMat, maxEmbers);
    this.emberMesh.frustumCulled = false;
    this.emberMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.emberMesh.renderOrder = 4;
    for (let i = 0; i < maxEmbers; i++) {
      this.embers.push({
        active: false,
        x: 0, y: -60, z: 0,
        vx: 0, vy: 0, vz: 0,
        groundY: 0,
        age: 0, maxAge: 0.45,
        size: 0.06,
      });
      this.emberMesh.setMatrixAt(i, _mat);
      this.emberMesh.setColorAt(i, _col.setHex(0xfbbf24));
    }
    this.scene.add(this.emberMesh);

    // ── 2. Continuous Asphalt Burnout & Drift Skidmark Pool (420 decals) ──
    const maxSkids = 420;
    this.skidTex = makeSkidTreadTexture();
    this.skidGeo = new THREE.PlaneGeometry(1, 1);
    this.skidGeo.rotateX(-Math.PI / 2);
    this.skidMat = new THREE.MeshBasicMaterial({
      map: this.skidTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.skidMesh = new THREE.InstancedMesh(this.skidGeo, this.skidMat, maxSkids);
    this.skidMesh.frustumCulled = false;
    this.skidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.skidMesh.renderOrder = 2;

    for (let i = 0; i < maxSkids; i++) {
      this.skids.push({
        active: false,
        x: 0, y: -60, z: 0,
        heading: 0, width: 0.34, length: 0.8,
        age: 0, maxAge: 28,
      });
      this.skidMesh.setMatrixAt(i, _mat);
    }
    this.scene.add(this.skidMesh);
  }

  /**
   * Computes realistic second-order spring-damper suspension body roll, squat/dive pitch,
   * and subtle vertical heave from lateral G-force, braking deceleration, and burnout torque.
   */
  public stepSuspension(inp: SuspensionInput): SuspensionOutput {
    const dt = Math.min(0.05, Math.max(0.001, inp.dt));
    if (this.suspVehicleId !== inp.vehicleId) {
      this.suspVehicleId = inp.vehicleId;
      this.prevSpeed = inp.speed;
      this.rollAngle = 0;
      this.rollVel = 0;
      this.pitchAngle = 0;
      this.pitchVel = 0;
      this.heaveOffset = 0;
      this.heaveVel = 0;
    }

    const longAccel = THREE.MathUtils.clamp((inp.speed - this.prevSpeed) / dt, -26, 26);
    this.prevSpeed = inp.speed;

    // Lateral G blends steering demand * speed + actual lateral tire slip velocity
    const lateralDemand = inp.steerInput * Math.min(1.6, Math.abs(inp.speed) * 0.055);
    const slipRoll = THREE.MathUtils.clamp(inp.slipVel * 0.025, -0.45, 0.45);
    const stiffnessScale = inp.isBike ? 1.35 : inp.isTruckOrSuv ? 0.68 : 1.0;
    const rollAmp = inp.isBike ? 0.14 : inp.isTruckOrSuv ? 0.135 : 0.088;

    // Cars roll outward in turns; bikes already lean inward via base roll
    const targetRoll = inp.isBike
      ? -lateralDemand * 0.06
      : THREE.MathUtils.clamp(-(lateralDemand * 0.72 + slipRoll * 0.45) * rollAmp * (inp.isDrifting ? 1.38 : 1.0), -0.19, 0.19);

    // Squat rear down on hard accel/burnout; dive nose forward on braking
    const burnoutSquat = inp.isBurnout ? -0.065 : 0;
    const targetPitch = THREE.MathUtils.clamp(
      -longAccel * 0.0042 + (inp.isBraking && inp.speed > 2 ? 0.055 : 0) + burnoutSquat,
      -0.14,
      0.13,
    );

    // Spring-damper integration (slight under-damping gives satisfying natural sway bounce)
    const kRoll = 48 * stiffnessScale;
    const cRoll = 7.4 * Math.sqrt(stiffnessScale);
    this.rollVel += (kRoll * (targetRoll - this.rollAngle) - cRoll * this.rollVel) * dt;
    this.rollAngle = THREE.MathUtils.clamp(this.rollAngle + this.rollVel * dt, -0.22, 0.22);

    const kPitch = 56 * stiffnessScale;
    const cPitch = 8.4 * Math.sqrt(stiffnessScale);
    this.pitchVel += (kPitch * (targetPitch - this.pitchAngle) - cPitch * this.pitchVel) * dt;
    this.pitchAngle = THREE.MathUtils.clamp(this.pitchAngle + this.pitchVel * dt, -0.16, 0.16);

    // Subtle engine torque heave ripple during burnout or hard launch
    const targetHeave = inp.isBurnout
      ? Math.sin(performance.now() * 0.052) * 0.022
      : Math.abs(this.rollAngle) * -0.045;
    this.heaveVel += (64 * (targetHeave - this.heaveOffset) - 9.5 * this.heaveVel) * dt;
    this.heaveOffset = THREE.MathUtils.clamp(this.heaveOffset + this.heaveVel * dt, -0.08, 0.06);

    return { roll: this.rollAngle, pitch: this.pitchAngle, heave: this.heaveOffset };
  }

  /**
   * Emits volumetric rear tire screech smoke puffs and continuous rubber skidmark ribbons
   * during burnouts, drifts, and hard locked-wheel braking.
   */
  public emitTireEffects(opts: {
    dt: number;
    vehicleId: string;
    x: number;
    y: number;
    z: number;
    heading: number;
    width: number;
    length: number;
    speed: number;
    slipMag: number;
    isBurnout: boolean;
    isDrifting: boolean;
    isHardBrake: boolean;
    isBike: boolean;
    isWet: boolean;
  }): void {
    const active = opts.isBurnout || opts.isDrifting || opts.isHardBrake;
    if (!active) {
      this.prevTrackValid = false;
      this.smokeEmitTimer = 0;
      return;
    }

    const sinH = Math.sin(opts.heading);
    const cosH = Math.cos(opts.heading);
    const rearDist = opts.length * 0.31;
    const rx = opts.x - sinH * rearDist;
    const rz = opts.z - cosH * rearDist;
    const halfTrack = opts.isBike ? 0 : opts.width * 0.41;

    const lx = rx - cosH * halfTrack;
    const lz = rz + sinH * halfTrack;
    const rwx = rx + cosH * halfTrack;
    const rwz = rz - sinH * halfTrack;
    const markY = opts.y + 0.036;

    // Seamless continuous segment skidmarks between previous and current wheel points
    if (this.prevTrackValid && this.prevVehicleId === opts.vehicleId) {
      const distL = Math.hypot(lx - this.prevLX, lz - this.prevLZ);
      const skidWidth = opts.isBurnout ? 0.42 : opts.isBike ? 0.22 : 0.35;
      if (distL > 0.14 && distL < 5.5) {
        const mx = (this.prevLX + lx) * 0.5;
        const mz = (this.prevLZ + lz) * 0.5;
        const segHeading = Math.atan2(lx - this.prevLX, lz - this.prevLZ);
        this.pushSkid(mx, markY, mz, segHeading, skidWidth, Math.max(0.45, distL * 1.18));
        if (!opts.isBike) {
          const mrx = (this.prevRX + rwx) * 0.5;
          const mrz = (this.prevRZ + rwz) * 0.5;
          this.pushSkid(mrx, markY, mrz, segHeading, skidWidth, Math.max(0.45, distL * 1.18));
        }
        this.prevLX = lx;
        this.prevLZ = lz;
        this.prevRX = rwx;
        this.prevRZ = rwz;
      } else if (opts.isBurnout) {
        // Stationary burnout builds dark wide rubber patches right under the rear tires
        this.pushSkid(lx, markY, lz, opts.heading, 0.44, 0.92);
        if (!opts.isBike) {
          this.pushSkid(rwx, markY, rwz, opts.heading, 0.44, 0.92);
        }
      }
    } else {
      this.prevTrackValid = true;
      this.prevVehicleId = opts.vehicleId;
      this.prevLX = lx;
      this.prevLZ = lz;
      this.prevRX = rwx;
      this.prevRZ = rwz;
      this.pushSkid(lx, markY, lz, opts.heading, opts.isBurnout ? 0.42 : 0.34, 0.72);
      if (!opts.isBike) {
        this.pushSkid(rwx, markY, rwz, opts.heading, opts.isBurnout ? 0.42 : 0.34, 0.72);
      }
    }

    // Volumetric dual-layer billowing screech smoke plumes + rubber grit/ember sparks
    const intensity = opts.isBurnout ? 1.0 : Math.min(1, 0.48 + opts.slipMag * 0.09);
    const interval = opts.isBurnout ? 0.018 : 0.028;
    this.smokeEmitTimer -= opts.dt;
    if (this.smokeEmitTimer <= 0) {
      this.smokeEmitTimer = interval;
      const heat = opts.isWet ? 0 : opts.isBurnout ? 1 : Math.min(0.85, 0.35 + opts.slipMag * 0.05);
      const backSpeed = opts.isBurnout ? 2.4 : Math.max(1.2, Math.abs(opts.speed) * 0.14);
      const backX = -sinH * backSpeed;
      const backZ = -cosH * backSpeed;
      const sideKick = opts.isBurnout ? 1.35 : 0.85;

      // Dense core smoke + wider billowing outer curl plume on left rear wheel
      this.pushSmoke(lx, opts.y + 0.2, lz, opts.y, backX, 1.55 * intensity, backZ, heat, opts.isWet, 0);
      this.pushSmoke(lx - cosH * 0.25, opts.y + 0.38, lz + sinH * 0.25, opts.y, backX * 0.72 - cosH * sideKick, 2.05 * intensity, backZ * 0.72 + sinH * sideKick, heat, opts.isWet, 1);

      if (!opts.isBike) {
        this.pushSmoke(rwx, opts.y + 0.2, rwz, opts.y, backX, 1.55 * intensity, backZ, heat, opts.isWet, 0);
        this.pushSmoke(rwx + cosH * 0.25, opts.y + 0.38, rwz - sinH * 0.25, opts.y, backX * 0.72 + cosH * sideKick, 2.05 * intensity, backZ * 0.72 - sinH * sideKick, heat, opts.isWet, 1);
      }

      // Emit occasional dark rubber specks & glowing friction sparks on dry burnouts / hard drifts
      if (!opts.isWet && (opts.isBurnout || (opts.isDrifting && Math.random() < 0.55))) {
        this.pushEmber(lx, opts.y + 0.09, lz, opts.y, backX * 2.1, 1.8 + Math.random() * 1.9, backZ * 2.1, opts.isBurnout);
        if (!opts.isBike && Math.random() < 0.75) {
          this.pushEmber(rwx, opts.y + 0.09, rwz, opts.y, backX * 2.1, 1.8 + Math.random() * 1.9, backZ * 2.1, opts.isBurnout);
        }
      }
    }
  }

  private pushSkid(x: number, y: number, z: number, heading: number, width: number, length: number): void {
    const idx = this.skidCursor;
    this.skidCursor = (this.skidCursor + 1) % this.skids.length;
    const s = this.skids[idx];
    s.active = true;
    s.x = x;
    s.y = y;
    s.z = z;
    s.heading = heading;
    s.width = width;
    s.length = length;
    s.age = 0;
    s.maxAge = 28;
    _pos.set(x, y, z);
    _quat.setFromAxisAngle(_up, heading);
    _scale.set(width, 1, length);
    _mat.compose(_pos, _quat, _scale);
    this.skidMesh.setMatrixAt(idx, _mat);
    this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  private pushSmoke(
    x: number,
    y: number,
    z: number,
    groundY: number,
    vx: number,
    vy: number,
    vz: number,
    heat: number,
    isWet: boolean,
    layer: 0 | 1,
  ): void {
    const idx = this.smokeCursor;
    this.smokeCursor = (this.smokeCursor + 1) % this.puffs.length;
    const p = this.puffs[idx];
    p.active = true;
    p.x = x + (Math.random() - 0.5) * (layer === 0 ? 0.24 : 0.48);
    p.y = y + Math.random() * 0.16;
    p.z = z + (Math.random() - 0.5) * (layer === 0 ? 0.24 : 0.48);
    p.groundY = groundY;
    p.vx = vx + (Math.random() - 0.5) * (layer === 0 ? 1.25 : 2.1);
    p.vy = vy * (layer === 0 ? 0.72 : 1.05) + Math.random() * 0.75;
    p.vz = vz + (Math.random() - 0.5) * (layer === 0 ? 1.25 : 2.1);
    p.age = 0;
    p.maxAge = layer === 0 ? (heat > 0.7 ? 1.25 : 0.9) : heat > 0.7 ? 2.15 : 1.45;
    p.startScale = layer === 0 ? 0.52 + Math.random() * 0.2 : 0.85 + Math.random() * 0.3;
    p.endScale = layer === 0 ? (heat > 0.7 ? 2.2 : 1.65) : heat > 0.7 ? 4.2 + Math.random() * 0.9 : 3.0 + Math.random() * 0.65;
    p.rotZ = Math.random() * Math.PI * 2;
    p.spin = (Math.random() - 0.5) * (layer === 0 ? 1.8 : 0.95);
    p.heat = heat;
    p.curlPhase = Math.random() * Math.PI * 2;
    p.layer = layer;

    if (isWet) {
      // Cool wet-road tire mist
      _col.setHex(layer === 0 ? 0xdbeafe : 0x94a3b8);
    } else if (layer === 0 && heat > 0.72) {
      // Hot blistering bright white core smoke
      _col.setHex(0xffffff);
    } else if (layer === 1 && heat > 0.72) {
      // Warm rubber-tinted billowing outer cloud
      _col.setHex(0xe2e8f0);
    } else {
      _col.setHex(layer === 0 ? 0xf1f5f9 : 0xcbd5e1);
    }
    this.smokeMesh.setColorAt(idx, _col);
    if (this.smokeMesh.instanceColor) this.smokeMesh.instanceColor.needsUpdate = true;
  }

  private pushEmber(
    x: number,
    y: number,
    z: number,
    groundY: number,
    vx: number,
    vy: number,
    vz: number,
    hot: boolean,
  ): void {
    const idx = this.emberCursor;
    this.emberCursor = (this.emberCursor + 1) % this.embers.length;
    const e = this.embers[idx];
    e.active = true;
    e.x = x + (Math.random() - 0.5) * 0.24;
    e.y = y;
    e.z = z + (Math.random() - 0.5) * 0.24;
    e.groundY = groundY;
    e.vx = vx + (Math.random() - 0.5) * 2.2;
    e.vy = vy;
    e.vz = vz + (Math.random() - 0.5) * 2.2;
    e.age = 0;
    e.maxAge = 0.26 + Math.random() * 0.28;
    e.size = 0.045 + Math.random() * 0.045;
    _col.setHex(hot && Math.random() < 0.45 ? 0xf59e0b : 0x1e293b);
    this.emberMesh.setColorAt(idx, _col);
    if (this.emberMesh.instanceColor) this.emberMesh.instanceColor.needsUpdate = true;
  }

  public update(dt: number, camera: THREE.Camera): void {
    const step = Math.min(0.05, Math.max(0.001, dt));

    // Update billowing dual-layer tire smoke puffs with curl drift & ground bounce clamp
    let smokeDirty = false;
    const camQuat = camera.quaternion;
    for (let i = 0; i < this.puffs.length; i++) {
      const p = this.puffs[i];
      if (!p.active) continue;
      smokeDirty = true;
      p.age += step;
      if (p.age >= p.maxAge) {
        p.active = false;
        _mat.makeScale(0, 0, 0);
        this.smokeMesh.setMatrixAt(i, _mat);
        continue;
      }
      const t = p.age / p.maxAge;
      const drag = Math.exp((p.layer === 0 ? -2.4 : -1.55) * step);
      p.vx *= drag;
      p.vz *= drag;
      p.vy = p.vy * Math.exp(-1.15 * step) + (p.layer === 1 ? 0.45 : 0.2) * step;
      // Gentle swirling curl turbulence as plume rises and expands
      const curl = Math.sin(p.age * 3.8 + p.curlPhase) * (p.layer === 1 ? 1.1 : 0.45);
      p.x += (p.vx + curl) * step;
      p.y += p.vy * step;
      p.z += (p.vz + Math.cos(p.age * 3.1 + p.curlPhase) * 0.65) * step;
      const floorY = p.groundY + 0.14;
      if (p.y < floorY) {
        p.y = floorY;
        p.vy = Math.abs(p.vy) * 0.25;
      }
      p.rotZ += p.spin * step;

      // Rapid puff expansion on launch, lush rolling linger, then soft shrink dissolve
      const grow = p.startScale + (p.endScale - p.startScale) * (1 - Math.pow(1 - t, p.layer === 0 ? 2.4 : 1.9));
      const fadeScale = t > 0.6 ? grow * Math.max(0.05, (1 - t) / 0.4) : grow;
      _euler.setFromQuaternion(camQuat, 'YXZ');
      _euler.z += p.rotZ;
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scale.set(fadeScale, fadeScale * (p.layer === 1 ? 0.92 : 1.0), 1);
      _mat.compose(_pos, _quat, _scale);
      this.smokeMesh.setMatrixAt(i, _mat);
    }
    if (smokeDirty) this.smokeMesh.instanceMatrix.needsUpdate = true;

    // Update hot rubber grit & friction embers
    let emberDirty = false;
    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      if (!e.active) continue;
      emberDirty = true;
      e.age += step;
      if (e.age >= e.maxAge) {
        e.active = false;
        _mat.makeScale(0, 0, 0);
        this.emberMesh.setMatrixAt(i, _mat);
        continue;
      }
      e.vy -= 11.5 * step;
      e.x += e.vx * step;
      e.y += e.vy * step;
      e.z += e.vz * step;
      if (e.y < e.groundY + 0.03) {
        e.y = e.groundY + 0.03;
        e.vy = Math.abs(e.vy) * 0.35;
        e.vx *= 0.7;
        e.vz *= 0.7;
      }
      const k = Math.max(0.1, 1 - e.age / e.maxAge);
      _pos.set(e.x, e.y, e.z);
      _quat.identity();
      _scale.setScalar(e.size * k);
      _mat.compose(_pos, _quat, _scale);
      this.emberMesh.setMatrixAt(i, _mat);
    }
    if (emberDirty) this.emberMesh.instanceMatrix.needsUpdate = true;

    // Gradually fade expired skidmarks
    let skidDirty = false;
    for (let i = 0; i < this.skids.length; i++) {
      const s = this.skids[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.maxAge) {
        s.active = false;
        _mat.makeScale(0, 0, 0);
        this.skidMesh.setMatrixAt(i, _mat);
        skidDirty = true;
      } else if (s.age > s.maxAge - 5) {
        const k = Math.max(0.05, (s.maxAge - s.age) / 5);
        _pos.set(s.x, s.y, s.z);
        _quat.setFromAxisAngle(_up, s.heading);
        _scale.set(s.width * k, 1, s.length);
        _mat.compose(_pos, _quat, _scale);
        this.skidMesh.setMatrixAt(i, _mat);
        skidDirty = true;
      }
    }
    if (skidDirty) this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.scene.remove(this.smokeMesh);
    this.scene.remove(this.emberMesh);
    this.scene.remove(this.skidMesh);
    this.smokeGeo.dispose();
    this.smokeMat.dispose();
    this.smokeTex.dispose();
    this.emberGeo.dispose();
    this.emberMat.dispose();
    this.skidGeo.dispose();
    this.skidMat.dispose();
    this.skidTex.dispose();
  }
}
