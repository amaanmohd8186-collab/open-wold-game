import * as THREE from 'three';
import type { WeatherType } from './types';
import type { WorldVehicle } from './world';

export interface UltraVfxUiState {
  lensFlareOpacity: number;
  mudSplatterOpacity: number;
  crashCrackAlpha: number;
  slowMoGradeAlpha: number;
  sonicBoomActive: boolean;
  puddleWetness: number;
  brakesGlowing: boolean;
  engineDamaged: boolean;
}

interface RippleItem {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
}

interface ShockwaveItem {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  active: boolean;
}

interface TrailSegment {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  active: boolean;
}

interface ParticleDrop {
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
 * Hollywood / GTA VI Ultra 3D VFX Pack:
 * - Wet reflective road puddles & expanding rain splash ripples
 * - Glowing red-orange brake discs & neon taillight ribbon trails
 * - Damaged engine dark smoke, hood fire & expanding crash shockwave rings
 * - Supersonic vapor boom cone & exhaust heat-wave shimmer
 * - Night fireflies (jugnu), afternoon dust devils & speed-kicked leaf/petal swirls
 * - Screen-space telemetry for sun lens flare, mud splatter, glass crack & slow-mo flash
 */
export class UltraVfxPack {
  private readonly root = new THREE.Group();
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private elapsed = 0;
  private disposed = false;

  // 1. Wet Puddle Reflections (12 puddles)
  private puddles: THREE.Mesh[] = [];
  private puddleMat!: THREE.MeshStandardMaterial;
  private puddleWetness = 0;

  // 2. Dynamic Rain Ripples (36 rings)
  private ripples: RippleItem[] = [];
  private rippleCursor = 0;
  private rippleSpawnTimer = 0;

  // 3. Expanding 3D Blast / Hard-Crash Shockwave Rings (5 pooled)
  private shockwaves: ShockwaveItem[] = [];
  private shockCursor = 0;

  // 4. Dual Glowing Taillight Ribbon Trails (36 pooled quads)
  private trails: TrailSegment[] = [];
  private trailCursor = 0;
  private trailSpawnTimer = 0;

  // 5. Heated Red-Orange Brake Disc Rings & Exhaust Heat Shimmer
  private brakeDiscL!: THREE.Mesh;
  private brakeDiscR!: THREE.Mesh;
  private brakeGlowMat!: THREE.MeshBasicMaterial;
  private heatWarpRing!: THREE.Mesh;
  private heatWarpMat!: THREE.MeshBasicMaterial;

  // 6. Supersonic Sonic Boom Vapor Cone
  private sonicCone!: THREE.Mesh;
  private sonicConeMat!: THREE.MeshBasicMaterial;
  private sonicTimer = 0;
  private sonicCooldown = 0;

  // 7. Damaged Engine Dark Smoke & Flickering Hood Fire (48 + 20 points)
  private engSmokeAttr!: THREE.BufferAttribute;
  private engSmokeDrops: ParticleDrop[] = [];
  private engSmokeCursor = 0;
  private engFireAttr!: THREE.BufferAttribute;
  private engFireDrops: ParticleDrop[] = [];
  private engFireCursor = 0;

  // 8. Night Fireflies (Jugnu) (48 points) & Daytime Dust Devils (3 vortices)
  private fireflyAttr!: THREE.BufferAttribute;
  private fireflyMat!: THREE.PointsMaterial;
  private fireflyBases: Array<{ x: number; y: number; z: number; phase: number }> = [];
  private dustDevils: THREE.Group[] = [];
  private dustDevilMat!: THREE.PointsMaterial;

  // 9. Speed-Kicked Leaves / Marigold Petals (64 points)
  private leafAttr!: THREE.BufferAttribute;
  private leafDrops: ParticleDrop[] = [];
  private leafCursor = 0;

  // 10. Screen-space VFX state
  private crashCrackAlpha = 0;
  private mudSplatterOpacity = 0;
  private lensFlareOpacity = 0;
  private slowMoGradeAlpha = 0;
  private brakesGlowing = false;
  private engineDamaged = false;

  constructor(
    private readonly scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
  ) {
    this.getSurfaceHeight = getSurfaceHeight;
    this.root.name = 'ultra_vfx_pack';
    this.scene.add(this.root);

    this.buildWetPuddlesAndRipples();
    this.buildShockwavesAndTrails();
    this.buildVehicleFXAttachments();
    this.buildEngineSmokeAndFire();
    this.buildFirefliesDustAndLeaves();
  }

  private buildWetPuddlesAndRipples(): void {
    this.puddleMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.96,
      roughness: 0.06,
      transparent: true,
      opacity: 0.0,
      envMapIntensity: 1.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const coords: Array<[number, number, number]> = [
      [-4, -22, 3.6], [5, -10, 4.2], [-3, 6, 3.8], [4, 18, 4.5],
      [-5, 32, 3.4], [14, -4, 3.9], [-18, -8, 4.1], [22, 14, 3.5],
      [-26, 18, 3.8], [8, -36, 4.0], [-12, -30, 3.6], [30, -18, 4.3],
    ];
    for (const [px, pz, r] of coords) {
      const gy = this.getSurfaceHeight(px, pz);
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 18), this.puddleMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(px, gy + 0.045, pz);
      mesh.scale.set(1.25, 0.85, 1);
      this.root.add(mesh);
      this.puddles.push(mesh);
    }

    // 36 Pooled Expanding Rain Splash Ripple Rings
    const ringGeo = new THREE.RingGeometry(0.18, 0.25, 18);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 36; i++) {
      const mesh = new THREE.Mesh(ringGeo, ringMat);
      mesh.visible = false;
      this.root.add(mesh);
      this.ripples.push({ mesh, age: 0, maxAge: 0.72 });
    }
  }

  private buildShockwavesAndTrails(): void {
    // 5 Pooled Expanding 3D Crash / Blast Shockwave Rings
    const swGeo = new THREE.TorusGeometry(1.0, 0.14, 10, 32);
    swGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(swGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.shockwaves.push({ mesh, mat, age: 0, maxAge: 0.65, active: false });
    }

    // 36 Pooled Glowing Neon Taillight Ribbon Trails
    const trGeo = new THREE.BoxGeometry(0.18, 0.09, 1.35);
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(trGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.trails.push({ mesh, mat, age: 0, maxAge: 0.36, active: false });
    }
  }

  private buildVehicleFXAttachments(): void {
    // Glowing red-orange heated brake disc halos
    const discGeo = new THREE.RingGeometry(0.12, 0.28, 16);
    discGeo.rotateY(Math.PI / 2);
    this.brakeGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff4d00,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.brakeDiscL = new THREE.Mesh(discGeo, this.brakeGlowMat);
    this.brakeDiscR = new THREE.Mesh(discGeo, this.brakeGlowMat);
    this.brakeDiscL.visible = false;
    this.brakeDiscR.visible = false;
    this.root.add(this.brakeDiscL, this.brakeDiscR);

    // Exhaust heat-wave wobble ring
    this.heatWarpMat = new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.heatWarpRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.44, 14), this.heatWarpMat);
    this.heatWarpRing.visible = false;
    this.root.add(this.heatWarpRing);

    // Supersonic Vapor Boom Cone Ring
    this.sonicConeMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.sonicCone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.2, 24, 1, true), this.sonicConeMat);
    this.sonicCone.visible = false;
    this.root.add(this.sonicCone);
  }

  private buildEngineSmokeAndFire(): void {
    const sCount = 48;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      sPos[i * 3 + 1] = -999;
      this.engSmokeDrops.push({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.2 });
    }
    const sGeo = new THREE.BufferGeometry();
    this.engSmokeAttr = new THREE.BufferAttribute(sPos, 3);
    sGeo.setAttribute('position', this.engSmokeAttr);
    const sPts = new THREE.Points(
      sGeo,
      new THREE.PointsMaterial({ color: 0x1e293b, size: 1.15, transparent: true, opacity: 0.72, depthWrite: false }),
    );
    sPts.frustumCulled = false;
    this.root.add(sPts);

    const fCount = 20;
    const fPos = new Float32Array(fCount * 3);
    for (let i = 0; i < fCount; i++) {
      fPos[i * 3 + 1] = -999;
      this.engFireDrops.push({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.45 });
    }
    const fGeo = new THREE.BufferGeometry();
    this.engFireAttr = new THREE.BufferAttribute(fPos, 3);
    fGeo.setAttribute('position', this.engFireAttr);
    const fPts = new THREE.Points(
      fGeo,
      new THREE.PointsMaterial({ color: 0xf97316, size: 0.82, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    fPts.frustumCulled = false;
    this.root.add(fPts);
  }

  private buildFirefliesDustAndLeaves(): void {
    // 1. Night Fireflies (Jugnu) — 48 glowing points near parks/roads
    const ffCount = 48;
    const ffPos = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      const fx = (Math.random() - 0.5) * 96;
      const fz = (Math.random() - 0.5) * 96;
      const gy = this.getSurfaceHeight(fx, fz);
      const fy = gy + 1.2 + Math.random() * 4.2;
      ffPos[i * 3] = fx;
      ffPos[i * 3 + 1] = fy;
      ffPos[i * 3 + 2] = fz;
      this.fireflyBases.push({ x: fx, y: fy, z: fz, phase: Math.random() * 6.28 });
    }
    const ffGeo = new THREE.BufferGeometry();
    this.fireflyAttr = new THREE.BufferAttribute(ffPos, 3);
    ffGeo.setAttribute('position', this.fireflyAttr);
    this.fireflyMat = new THREE.PointsMaterial({
      color: 0xd9f99d,
      size: 0.46,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ffPts = new THREE.Points(ffGeo, this.fireflyMat);
    ffPts.frustumCulled = false;
    this.root.add(ffPts);

    // 2. Swirling Daytime Dust Devils (3 vortices)
    this.dustDevilMat = new THREE.PointsMaterial({
      color: 0xd6b078,
      size: 0.52,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const dustAnchors: Array<[number, number]> = [[-38, -28], [36, 26], [-28, 36]];
    for (const [dx, dz] of dustAnchors) {
      const dg = new THREE.Group();
      const gy = this.getSurfaceHeight(dx, dz);
      dg.position.set(dx, gy, dz);
      const dCount = 28;
      const dPos = new Float32Array(dCount * 3);
      for (let i = 0; i < dCount; i++) {
        const h = (i / dCount) * 7.5;
        const r = 0.45 + (i / dCount) * 2.1;
        const ang = i * 0.72;
        dPos[i * 3] = Math.cos(ang) * r;
        dPos[i * 3 + 1] = h;
        dPos[i * 3 + 2] = Math.sin(ang) * r;
      }
      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      dg.add(new THREE.Points(dGeo, this.dustDevilMat));
      this.root.add(dg);
      this.dustDevils.push(dg);
    }

    // 3. Speed-Kicked Leaves / Marigold Petals (64 colorful points)
    const lCount = 64;
    const lPos = new Float32Array(lCount * 3);
    const lCol = new Float32Array(lCount * 3);
    const pal = [new THREE.Color(0xf97316), new THREE.Color(0xfacc15), new THREE.Color(0xd97706), new THREE.Color(0x84cc16)];
    for (let i = 0; i < lCount; i++) {
      lPos[i * 3 + 1] = -999;
      const c = pal[i % pal.length];
      lCol[i * 3] = c.r;
      lCol[i * 3 + 1] = c.g;
      lCol[i * 3 + 2] = c.b;
      this.leafDrops.push({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.1 });
    }
    const lGeo = new THREE.BufferGeometry();
    this.leafAttr = new THREE.BufferAttribute(lPos, 3);
    lGeo.setAttribute('position', this.leafAttr);
    lGeo.setAttribute('color', new THREE.BufferAttribute(lCol, 3));
    const lPts = new THREE.Points(
      lGeo,
      new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false }),
    );
    lPts.frustumCulled = false;
    this.root.add(lPts);
  }

  public triggerCrashImpact(x: number, y: number, z: number, impactSpd: number): void {
    const sw = this.shockwaves[this.shockCursor % this.shockwaves.length];
    this.shockCursor += 1;
    sw.active = true;
    sw.age = 0;
    sw.maxAge = 0.58;
    sw.mesh.position.set(x, y + 0.65, z);
    sw.mesh.scale.setScalar(0.5);
    sw.mesh.visible = true;
    sw.mat.color.setHex(impactSpd > 24 ? 0xfb7185 : 0xfde68a);
    sw.mat.opacity = 0.85;

    if (impactSpd > 16) {
      this.crashCrackAlpha = Math.min(0.92, Math.max(this.crashCrackAlpha, (impactSpd - 14) * 0.055));
    }
  }

  public getUiState(): UltraVfxUiState {
    return {
      lensFlareOpacity: this.lensFlareOpacity,
      mudSplatterOpacity: this.mudSplatterOpacity,
      crashCrackAlpha: this.crashCrackAlpha,
      slowMoGradeAlpha: this.slowMoGradeAlpha,
      sonicBoomActive: this.sonicTimer > 0,
      puddleWetness: this.puddleWetness,
      brakesGlowing: this.brakesGlowing,
      engineDamaged: this.engineDamaged,
    };
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerZ: number;
    activeVehicle: WorldVehicle | null;
    isBraking: boolean;
    nitroActive: boolean;
    weather: WeatherType;
    gameTimeHours: number;
    slowMoActive: boolean;
    isMainOutdoor: boolean;
  }): void {
    if (this.disposed) return;
    const {
      dt,
      playerX,
      playerZ,
      activeVehicle,
      isBraking,
      nitroActive,
      weather,
      gameTimeHours,
      slowMoActive,
      isMainOutdoor,
    } = params;
    this.elapsed += dt;
    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    const isRain = weather === 'rain' || weather === 'storm';
    const isNight = gameTimeHours >= 18.2 || gameTimeHours <= 6.2;
    const isGoldenOrNoon = !isRain && gameTimeHours >= 6.8 && gameTimeHours <= 17.8;

    // Screen-space VFX state smooth updates
    const targetFlare = isGoldenOrNoon ? (gameTimeHours >= 15.6 || gameTimeHours <= 8.5 ? 0.56 : 0.34) : 0;
    this.lensFlareOpacity += (targetFlare - this.lensFlareOpacity) * (1 - Math.exp(-3 * dt));
    this.crashCrackAlpha = Math.max(0, this.crashCrackAlpha - dt * 0.42);
    const targetSlow = slowMoActive ? 0.52 : 0;
    this.slowMoGradeAlpha += (targetSlow - this.slowMoGradeAlpha) * (1 - Math.exp(-8 * dt));

    // 1. Wet Puddle Reflections fade in during rain/storm and dry slowly after
    const targetWet = isRain ? (weather === 'storm' ? 0.62 : 0.46) : 0.0;
    this.puddleWetness += (targetWet - this.puddleWetness) * (1 - Math.exp((isRain ? -1.8 : -0.45) * dt));
    this.puddleMat.opacity = this.puddleWetness;
    for (const p of this.puddles) p.visible = this.puddleWetness > 0.03;

    // 2. Dynamic Rain Splash Ripples around player
    this.rippleSpawnTimer -= dt;
    if (isRain && this.rippleSpawnTimer <= 0) {
      this.rippleSpawnTimer = weather === 'storm' ? 0.035 : 0.065;
      const r = this.ripples[this.rippleCursor % this.ripples.length];
      this.rippleCursor += 1;
      const rx = playerX + (Math.random() - 0.5) * 34;
      const rz = playerZ + (Math.random() - 0.5) * 34;
      r.mesh.position.set(rx, this.getSurfaceHeight(rx, rz) + 0.07, rz);
      r.age = 0;
      r.mesh.visible = true;
    }
    for (const r of this.ripples) {
      if (!r.mesh.visible) continue;
      r.age += dt;
      if (r.age >= r.maxAge) {
        r.mesh.visible = false;
      } else {
        const k = r.age / r.maxAge;
        r.mesh.scale.setScalar(0.5 + k * 2.8);
      }
    }

    // 3. Expanding 3D Shockwave Rings
    for (const sw of this.shockwaves) {
      if (!sw.active) continue;
      sw.age += dt;
      if (sw.age >= sw.maxAge) {
        sw.active = false;
        sw.mesh.visible = false;
      } else {
        const k = sw.age / sw.maxAge;
        sw.mesh.scale.setScalar(0.6 + k * 14.5);
        sw.mat.opacity = (1 - k) * 0.8;
      }
    }

    // 4. Active Vehicle VFX: Brake Glow, Taillight Trails, Heat Shimmer, Sonic Boom, Engine Smoke/Fire & Leaves
    this.brakesGlowing = false;
    this.engineDamaged = false;
    this.sonicCooldown = Math.max(0, this.sonicCooldown - dt);
    this.sonicTimer = Math.max(0, this.sonicTimer - dt);

    let wantSplatter = 0;
    if (activeVehicle) {
      const spd = Math.abs(activeVehicle.speed);
      const kmh = spd * 4.4;
      const sinH = Math.sin(activeVehicle.heading);
      const cosH = Math.cos(activeVehicle.heading);
      const halfL = activeVehicle.spec.length * 0.42;
      const halfW = activeVehicle.spec.width * 0.44;

      if (isRain && spd > 9) wantSplatter = Math.min(0.68, (spd - 8) * 0.032);

      // Glowing red-orange brake disc rings when hard-braking
      const showBrakeGlow = isBraking && spd > 5.5;
      this.brakesGlowing = showBrakeGlow;
      if (showBrakeGlow) {
        this.brakeDiscL.visible = true;
        this.brakeDiscR.visible = true;
        this.brakeGlowMat.opacity = 0.86;
        const rearX = activeVehicle.x - sinH * (halfL * 0.72);
        const rearZ = activeVehicle.z - cosH * (halfL * 0.72);
        this.brakeDiscL.position.set(rearX - cosH * halfW, activeVehicle.y + 0.42, rearZ + sinH * halfW);
        this.brakeDiscR.position.set(rearX + cosH * halfW, activeVehicle.y + 0.42, rearZ - sinH * halfW);
        this.brakeDiscL.rotation.y = activeVehicle.heading;
        this.brakeDiscR.rotation.y = activeVehicle.heading;
      } else {
        this.brakeGlowMat.opacity *= Math.exp(-6 * dt);
        if (this.brakeGlowMat.opacity < 0.04) {
          this.brakeDiscL.visible = false;
          this.brakeDiscR.visible = false;
        }
      }

      // Exhaust heat-wave shimmer disc
      if (nitroActive || spd > 18) {
        this.heatWarpRing.visible = true;
        this.heatWarpRing.position.set(
          activeVehicle.x - sinH * (halfL + 0.65),
          activeVehicle.y + 0.55,
          activeVehicle.z - cosH * (halfL + 0.65),
        );
        this.heatWarpRing.rotation.y = activeVehicle.heading;
        const wob = 0.85 + Math.sin(this.elapsed * 38) * 0.25;
        this.heatWarpRing.scale.setScalar(nitroActive ? wob * 1.45 : wob);
        this.heatWarpMat.opacity = nitroActive ? 0.36 : 0.16;
      } else {
        this.heatWarpRing.visible = false;
      }

      // Glowing dual taillight ribbon trails during night, high speed or nitro
      this.trailSpawnTimer -= dt;
      if ((isNight || nitroActive || spd > 22) && spd > 10 && this.trailSpawnTimer <= 0) {
        this.trailSpawnTimer = 0.032;
        const rearX = activeVehicle.x - sinH * halfL;
        const rearZ = activeVehicle.z - cosH * halfL;
        for (const side of [-1, 1]) {
          const seg = this.trails[this.trailCursor % this.trails.length];
          this.trailCursor += 1;
          seg.active = true;
          seg.age = 0;
          seg.mesh.position.set(rearX + cosH * side * halfW * 0.78, activeVehicle.y + 0.86, rearZ - sinH * side * halfW * 0.78);
          seg.mesh.rotation.y = activeVehicle.heading;
          seg.mat.color.setHex(nitroActive ? 0x22d3ee : 0xf43f5e);
          seg.mat.opacity = nitroActive ? 0.78 : 0.56;
          seg.mesh.visible = true;
        }
      }

      // Supersonic Vapor Boom Cone burst when crossing extreme top speed
      if ((kmh >= 182 || (nitroActive && spd > 28)) && this.sonicCooldown <= 0) {
        this.sonicCooldown = 4.2;
        this.sonicTimer = 0.65;
        this.sonicCone.visible = true;
        this.sonicCone.position.set(activeVehicle.x, activeVehicle.y + 1.0, activeVehicle.z);
        this.sonicCone.rotation.set(Math.PI / 2, activeVehicle.heading, 0);
        this.sonicConeMat.opacity = 0.68;
        this.sonicCone.scale.setScalar(0.5);
      }

      // Damaged Engine Dark Bonnet Smoke & Flickering Flames
      const hpRatio = activeVehicle.hp / Math.max(1, activeVehicle.maxHp);
      if (hpRatio < 0.62) {
        this.engineDamaged = true;
        const d = this.engSmokeDrops[this.engSmokeCursor % this.engSmokeDrops.length];
        this.engSmokeCursor += 1;
        d.x = activeVehicle.x + sinH * (halfL * 0.7) + (Math.random() - 0.5) * 0.6;
        d.y = activeVehicle.y + 1.1;
        d.z = activeVehicle.z + cosH * (halfL * 0.7) + (Math.random() - 0.5) * 0.6;
        d.vx = (Math.random() - 0.5) * 1.4;
        d.vy = 2.8 + Math.random() * 1.6;
        d.vz = (Math.random() - 0.5) * 1.4;
        d.life = 1.1;
        d.maxLife = 1.1;
      }
      if (hpRatio < 0.3) {
        const f = this.engFireDrops[this.engFireCursor % this.engFireDrops.length];
        this.engFireCursor += 1;
        f.x = activeVehicle.x + sinH * (halfL * 0.68) + (Math.random() - 0.5) * 0.5;
        f.y = activeVehicle.y + 1.08;
        f.z = activeVehicle.z + cosH * (halfL * 0.68) + (Math.random() - 0.5) * 0.5;
        f.vx = (Math.random() - 0.5) * 0.9;
        f.vy = 2.4 + Math.random() * 1.6;
        f.vz = (Math.random() - 0.5) * 0.9;
        f.life = 0.42;
        f.maxLife = 0.42;
      }

      // Speed-kicked roadside leaves & golden petals
      if (spd > 11 && !isRain) {
        const l = this.leafDrops[this.leafCursor % this.leafDrops.length];
        this.leafCursor += 1;
        l.x = activeVehicle.x - sinH * halfL + (Math.random() - 0.5) * 3.4;
        l.y = activeVehicle.y + 0.18;
        l.z = activeVehicle.z - cosH * halfL + (Math.random() - 0.5) * 3.4;
        l.vx = -sinH * 4.5 + (Math.random() - 0.5) * 4.2;
        l.vy = 2.4 + Math.random() * 2.8;
        l.vz = -cosH * 4.5 + (Math.random() - 0.5) * 4.2;
        l.life = 1.05;
        l.maxLife = 1.05;
      }
    }
    this.mudSplatterOpacity += (wantSplatter - this.mudSplatterOpacity) * (1 - Math.exp(-3.5 * dt));

    // Update sonic boom cone expansion
    if (this.sonicTimer > 0 && this.sonicCone.visible) {
      const k = 1 - this.sonicTimer / 0.65;
      this.sonicCone.scale.setScalar(0.6 + k * 3.2);
      this.sonicConeMat.opacity = (1 - k) * 0.65;
    } else {
      this.sonicCone.visible = false;
    }

    // Update taillight trails fade
    for (const seg of this.trails) {
      if (!seg.active) continue;
      seg.age += dt;
      if (seg.age >= seg.maxAge) {
        seg.active = false;
        seg.mesh.visible = false;
      } else {
        seg.mat.opacity *= Math.exp(-7 * dt);
      }
    }

    // Update engine smoke & hood fire particles
    const esArr = this.engSmokeAttr.array as Float32Array;
    for (let i = 0; i < this.engSmokeDrops.length; i++) {
      const d = this.engSmokeDrops[i];
      if (d.life <= 0) { esArr[i * 3 + 1] = -999; continue; }
      d.life -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      esArr[i * 3] = d.x; esArr[i * 3 + 1] = d.y; esArr[i * 3 + 2] = d.z;
    }
    this.engSmokeAttr.needsUpdate = true;

    const efArr = this.engFireAttr.array as Float32Array;
    for (let i = 0; i < this.engFireDrops.length; i++) {
      const d = this.engFireDrops[i];
      if (d.life <= 0) { efArr[i * 3 + 1] = -999; continue; }
      d.life -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      efArr[i * 3] = d.x; efArr[i * 3 + 1] = d.y; efArr[i * 3 + 2] = d.z;
    }
    this.engFireAttr.needsUpdate = true;

    // Update night fireflies (jugnu)
    const targetFf = isNight ? 0.85 : 0.0;
    this.fireflyMat.opacity += (targetFf - this.fireflyMat.opacity) * (1 - Math.exp(-2.5 * dt));
    if (this.fireflyMat.opacity > 0.02) {
      const ffArr = this.fireflyAttr.array as Float32Array;
      for (let i = 0; i < this.fireflyBases.length; i++) {
        const b = this.fireflyBases[i];
        ffArr[i * 3] = b.x + Math.sin(this.elapsed * 0.85 + b.phase) * 1.4;
        ffArr[i * 3 + 1] = b.y + Math.cos(this.elapsed * 1.2 + b.phase) * 0.85;
        ffArr[i * 3 + 2] = b.z + Math.cos(this.elapsed * 0.72 + b.phase) * 1.4;
      }
      this.fireflyAttr.needsUpdate = true;
    }

    // Update daytime dust devils
    const targetDust = isGoldenOrNoon ? 0.48 : 0.0;
    this.dustDevilMat.opacity += (targetDust - this.dustDevilMat.opacity) * (1 - Math.exp(-2 * dt));
    for (let i = 0; i < this.dustDevils.length; i++) {
      this.dustDevils[i].rotation.y += dt * (2.6 + i * 0.35);
    }

    // Update speed-kicked leaves/petals
    const lfArr = this.leafAttr.array as Float32Array;
    for (let i = 0; i < this.leafDrops.length; i++) {
      const l = this.leafDrops[i];
      if (l.life <= 0) { lfArr[i * 3 + 1] = -999; continue; }
      l.life -= dt;
      l.vy -= 4.2 * dt;
      l.x += (l.vx + Math.sin(this.elapsed * 5 + i) * 1.6) * dt;
      l.y += l.vy * dt;
      l.z += l.vz * dt;
      lfArr[i * 3] = l.x; lfArr[i * 3 + 1] = l.y; lfArr[i * 3 + 2] = l.z;
    }
    this.leafAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.disposed = true;
    this.scene.remove(this.root);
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
