import * as THREE from 'three';
import type { StateBiomeId, WeatherType } from './types';
import type { WorldVehicle } from './world';

interface SprayParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  baseScale: number;
  colorHex: number;
}

interface SkidMark {
  x: number;
  y: number;
  z: number;
  yaw: number;
  life: number;
  maxLife: number;
}

interface CloudItem {
  angle: number;
  radius: number;
  height: number;
  speed: number;
  sx: number;
  sy: number;
  sz: number;
}

interface BirdItem {
  cx: number;
  cz: number;
  radius: number;
  y: number;
  speed: number;
  phase: number;
  group: THREE.Group;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
}

/**
 * Global Driving Juice, Cinematic Sky, Flocking Birds & 3+ Star Police Roadblocks
 * Works seamlessly across Main City AND ALL Indian State Maps (mobile 60 FPS safe).
 */
export class BharatDrivingAndSkyPack {
  private readonly root = new THREE.Group();
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTex: THREE.Texture[] = [];

  // 1. Biome-aware tire spray / dust / snow / rain rooster-tails (InstancedMesh)
  private sprayInst!: THREE.InstancedMesh;
  private readonly sprayPool: SprayParticle[] = [];
  private sprayCursor = 0;
  private hadSpray = false;

  // 2. Persistent drift skid marks (InstancedMesh)
  private skidInst!: THREE.InstancedMesh;
  private readonly skidPool: SkidMark[] = [];
  private skidCursor = 0;
  private hadSkid = false;
  private skidAccum = 0;

  // 3. Exhaust Backfire Flames (twin cones following active vehicle)
  private exhaustGroup = new THREE.Group();
  private exhaustMat!: THREE.MeshBasicMaterial;
  private exhaustL!: THREE.Mesh;
  private exhaustR!: THREE.Mesh;
  private backfireTimer = 0;

  // 4. Night Headlight Ground Beam Cone & Red Brake-Light Pool
  private lightPoolGroup = new THREE.Group();
  private headlightMesh!: THREE.Mesh;
  private headlightMat!: THREE.MeshBasicMaterial;
  private brakelightMesh!: THREE.Mesh;
  private brakelightMat!: THREE.MeshBasicMaterial;

  // 5. Cinematic Sky Layer: Sun/Moon Halo + Drifting Layered Clouds + Flocking Birds
  private sunHaloMesh!: THREE.Mesh;
  private sunHaloMat!: THREE.MeshBasicMaterial;
  private cloudInst!: THREE.InstancedMesh;
  private cloudMat!: THREE.MeshLambertMaterial;
  private readonly clouds: CloudItem[] = [];
  private birdGroup = new THREE.Group();
  private readonly birds: BirdItem[] = [];

  // 5b. Aviation Navigation Strobe Lights (Red Port / Green Starboard) for Planes, Jets & Helicopters
  private navGroup = new THREE.Group();
  private navRedMat!: THREE.MeshBasicMaterial;
  private navGreenMat!: THREE.MeshBasicMaterial;
  private navRedMesh!: THREE.Mesh;
  private navGreenMesh!: THREE.Mesh;

  // 6. 3+ Star Police Roadblock & Spike Strip (all maps)
  private roadblockGroup = new THREE.Group();
  private beaconRedMat!: THREE.MeshBasicMaterial;
  private beaconBlueMat!: THREE.MeshBasicMaterial;
  private roadblockActive = false;
  private roadblockX = 0;
  private roadblockZ = 0;
  private roadblockYaw = 0;
  private roadblockCooldown = 4;
  private roadblockHitCooldown = 0;

  private elapsed = 0;
  private disposed = false;

  private readonly _dummy = new THREE.Object3D();
  private readonly _col = new THREE.Color();

  constructor(
    scene: THREE.Scene,
    private readonly getSurfaceHeight: (x: number, z: number) => number,
    private readonly isTouchDevice: boolean,
    private readonly onSpikeHit: () => void,
  ) {
    this.root.name = 'BharatDrivingAndSkyPack';
    this.buildTireSpray();
    this.buildSkidMarks();
    this.buildExhaustFlames();
    this.buildVehicleLightPools();
    this.buildSunHaloAndClouds();
    this.buildAviationNavLights();
    this.buildFlockingBirds();
    this.buildPoliceRoadblock();
    scene.add(this.root);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  private trackTex<T extends THREE.Texture>(t: T): T {
    this.ownedTex.push(t);
    return t;
  }

  private createRadialSoftTex(inner: string, mid: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, mid);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = this.trackTex(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildTireSpray(): void {
    const maxCount = this.isTouchDevice ? 36 : 56;
    const geo = this.trackGeo(new THREE.IcosahedronGeometry(0.42, 0));
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
    this.sprayInst = new THREE.InstancedMesh(geo, mat, maxCount);
    this.sprayInst.frustumCulled = false;
    this.sprayInst.count = maxCount;
    for (let i = 0; i < maxCount; i++) {
      this.sprayPool.push({
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        baseScale: 1,
        colorHex: 0xe2e8f0,
      });
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.sprayInst.setMatrixAt(i, this._dummy.matrix);
      this.sprayInst.setColorAt(i, this._col.setHex(0xffffff));
    }
    this.sprayInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.sprayInst);
  }

  private buildSkidMarks(): void {
    const maxCount = this.isTouchDevice ? 48 : 80;
    const geo = this.trackGeo(new THREE.BoxGeometry(0.32, 0.022, 0.95));
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    this.skidInst = new THREE.InstancedMesh(geo, mat, maxCount);
    this.skidInst.frustumCulled = false;
    this.skidInst.count = maxCount;
    for (let i = 0; i < maxCount; i++) {
      this.skidPool.push({ x: 0, y: -999, z: 0, yaw: 0, life: 0, maxLife: 1 });
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.skidInst.setMatrixAt(i, this._dummy.matrix);
    }
    this.skidInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.skidInst);
  }

  private buildExhaustFlames(): void {
    const coneGeo = this.trackGeo(new THREE.ConeGeometry(0.14, 0.72, 6));
    coneGeo.rotateX(-Math.PI / 2);
    this.exhaustMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.exhaustL = new THREE.Mesh(coneGeo, this.exhaustMat);
    this.exhaustR = new THREE.Mesh(coneGeo, this.exhaustMat);
    this.exhaustGroup.add(this.exhaustL, this.exhaustR);
    this.exhaustGroup.visible = false;
    this.root.add(this.exhaustGroup);
  }

  private buildVehicleLightPools(): void {
    const beamTex = this.createRadialSoftTex('rgba(255,248,214,0.68)', 'rgba(254,240,138,0.22)');
    const beamGeo = this.trackGeo(new THREE.BoxGeometry(5.6, 0.03, 12.5));
    this.headlightMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    this.headlightMesh = new THREE.Mesh(beamGeo, this.headlightMat);

    const brakeTex = this.createRadialSoftTex('rgba(244,63,94,0.72)', 'rgba(239,68,68,0.24)');
    const brakeGeo = this.trackGeo(new THREE.BoxGeometry(3.4, 0.03, 3.8));
    this.brakelightMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: brakeTex,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    this.brakelightMesh = new THREE.Mesh(brakeGeo, this.brakelightMat);

    this.lightPoolGroup.add(this.headlightMesh, this.brakelightMesh);
    this.lightPoolGroup.visible = false;
    this.root.add(this.lightPoolGroup);
  }

  private buildSunHaloAndClouds(): void {
    const haloGeo = this.trackGeo(new THREE.SphereGeometry(14, 16, 12));
    this.sunHaloMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    this.sunHaloMesh = new THREE.Mesh(haloGeo, this.sunHaloMat);
    const outerAura = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(26, 14, 10)),
      this.trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        }),
      ),
    );
    this.sunHaloMesh.add(outerAura);
    this.sunHaloMesh.name = 'SkySunMoonHalo';
    this.root.add(this.sunHaloMesh);

    const cloudCount = this.isTouchDevice ? 16 : 24;
    const cloudGeo = this.trackGeo(new THREE.IcosahedronGeometry(1.1, 1));
    this.cloudMat = this.trackMat(
      new THREE.MeshLambertMaterial({
        color: 0xffffff,
        emissive: 0xe2e8f0,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        fog: false,
      }),
    );
    this.cloudInst = new THREE.InstancedMesh(cloudGeo, this.cloudMat, cloudCount);
    this.cloudInst.frustumCulled = false;
    for (let i = 0; i < cloudCount; i++) {
      this.clouds.push({
        angle: (i / cloudCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
        radius: 170 + Math.random() * 145,
        height: 88 + Math.random() * 38,
        speed: 0.006 + Math.random() * 0.011,
        sx: 32 + Math.random() * 28,
        sy: 18 + Math.random() * 14,
        sz: 1,
      });
    }
    this.root.add(this.cloudInst);
  }

  private buildAviationNavLights(): void {
    const bulbGeo = this.trackGeo(new THREE.SphereGeometry(0.24, 6, 6));
    this.navRedMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xff2a3c }));
    this.navGreenMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    this.navRedMesh = new THREE.Mesh(bulbGeo, this.navRedMat);
    this.navGreenMesh = new THREE.Mesh(bulbGeo, this.navGreenMat);
    this.navGroup.add(this.navRedMesh, this.navGreenMesh);
    this.navGroup.visible = false;
    this.root.add(this.navGroup);
  }

  private buildFlockingBirds(): void {
    const birdCount = this.isTouchDevice ? 6 : 10;
    const wingGeo = this.trackGeo(new THREE.BoxGeometry(0.95, 0.06, 0.28));
    const birdMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x1e293b }));
    for (let i = 0; i < birdCount; i++) {
      const grp = new THREE.Group();
      const wingL = new THREE.Mesh(wingGeo, birdMat);
      wingL.position.x = -0.45;
      const wingR = new THREE.Mesh(wingGeo, birdMat);
      wingR.position.x = 0.45;
      grp.add(wingL, wingR);
      this.birdGroup.add(grp);
      this.birds.push({
        cx: 0,
        cz: 0,
        radius: 26 + Math.random() * 44,
        y: 28 + Math.random() * 22,
        speed: 0.22 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        group: grp,
        wingL,
        wingR,
      });
    }
    this.root.add(this.birdGroup);
  }

  private buildPoliceRoadblock(): void {
    const barrierGeo = this.trackGeo(new THREE.BoxGeometry(3.8, 0.95, 0.42));
    const orangeMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72 }));
    const darkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const metalMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.85 }));

    const barL = new THREE.Mesh(barrierGeo, orangeMat);
    barL.position.set(-4.1, 0.48, 0);
    const barR = new THREE.Mesh(barrierGeo, orangeMat);
    barR.position.set(4.1, 0.48, 0);

    // Metallic spike strip laid across center gap
    const stripBase = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(4.6, 0.08, 0.65)), darkMat);
    stripBase.position.set(0, 0.04, 0);
    const spikeGeo = this.trackGeo(new THREE.ConeGeometry(0.08, 0.24, 4));
    for (let i = -3; i <= 3; i++) {
      const sp = new THREE.Mesh(spikeGeo, metalMat);
      sp.position.set(i * 0.62, 0.16, 0);
      this.roadblockGroup.add(sp);
    }

    // Flashing police beacons
    this.beaconRedMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    this.beaconBlueMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    const beaconGeo = this.trackGeo(new THREE.SphereGeometry(0.24, 6, 6));
    const bRed = new THREE.Mesh(beaconGeo, this.beaconRedMat);
    bRed.position.set(-3.2, 1.15, 0);
    const bBlue = new THREE.Mesh(beaconGeo, this.beaconBlueMat);
    bBlue.position.set(3.2, 1.15, 0);

    this.roadblockGroup.add(barL, barR, stripBase, bRed, bBlue);
    this.roadblockGroup.visible = false;
    this.root.add(this.roadblockGroup);
  }

  private emitSpray(x: number, y: number, z: number, heading: number, colorHex: number, scale: number): void {
    const p = this.sprayPool[this.sprayCursor];
    this.sprayCursor = (this.sprayCursor + 1) % this.sprayPool.length;
    const spread = (Math.random() - 0.5) * 2.4;
    p.x = x;
    p.y = y + 0.18;
    p.z = z;
    p.vx = -Math.sin(heading) * (1.8 + Math.random() * 2.2) + spread;
    p.vy = 1.1 + Math.random() * 1.8;
    p.vz = -Math.cos(heading) * (1.8 + Math.random() * 2.2) + spread;
    p.maxLife = 0.48 + Math.random() * 0.28;
    p.life = p.maxLife;
    p.baseScale = scale * (0.75 + Math.random() * 0.65);
    p.colorHex = colorHex;
  }

  private stampSkid(x: number, y: number, z: number, yaw: number): void {
    const s = this.skidPool[this.skidCursor];
    this.skidCursor = (this.skidCursor + 1) % this.skidPool.length;
    s.x = x;
    s.y = y + 0.04;
    s.z = z;
    s.yaw = yaw;
    s.maxLife = 6.5;
    s.life = s.maxLife;
  }

  public update(params: {
    dt: number;
    camera: THREE.Camera;
    playerX: number;
    playerZ: number;
    currentVehicle: WorldVehicle | null;
    isBraking: boolean;
    nitroActive: boolean;
    weather: WeatherType;
    gameTimeHours: number;
    wantedStars: number;
    biome: StateBiomeId;
    phase: string;
    isIndoors: boolean;
  }): void {
    if (this.disposed) return;
    const {
      dt,
      camera,
      playerX,
      playerZ,
      currentVehicle,
      isBraking,
      nitroActive,
      weather,
      gameTimeHours,
      wantedStars,
      biome,
      phase,
      isIndoors,
    } = params;

    this.elapsed += dt;
    this.root.visible = !isIndoors;
    if (isIndoors) return;

    const h = ((gameTimeHours % 24) + 24) % 24;
    const isNight = h >= 19.0 || h < 5.8;
    const isRain = weather === 'rain' || weather === 'storm';
    const isSunset = (h >= 16.4 && h < 19.0) || (h >= 5.8 && h < 7.6);

    // 1. Moving Sky Sun/Moon Halo + Drifting Layered Clouds
    const sunAngle = ((h - 6) / 12) * Math.PI;
    const arcY = Math.max(24, Math.sin(sunAngle) * 165);
    const arcX = Math.cos(sunAngle) * 210;
    this.sunHaloMesh.position.set(playerX + arcX, arcY, playerZ - 210);
    this.sunHaloMesh.quaternion.copy(camera.quaternion);
    this.sunHaloMat.color.setHex(isNight ? 0xcbd5e1 : isSunset ? 0xfb923c : 0xfef3c7);
    this.sunHaloMat.opacity = isRain ? 0.14 : isNight ? 0.26 : isSunset ? 0.58 : 0.42;

    this.cloudMat.color.setHex(
      isRain ? 0x64748b : isNight ? 0x334155 : isSunset ? 0xffdfc2 : 0xffffff,
    );
    this.cloudMat.opacity = isNight ? 0.18 : isRain ? 0.5 : 0.46;
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.angle += c.speed * dt;
      this._dummy.position.set(
        playerX + Math.cos(c.angle) * c.radius,
        c.height,
        playerZ + Math.sin(c.angle) * c.radius,
      );
      this._dummy.quaternion.copy(camera.quaternion);
      this._dummy.scale.set(c.sx * 0.85, c.sy * 0.65, c.sx * 0.65);
      this._dummy.updateMatrix();
      this.cloudInst.setMatrixAt(i, this._dummy.matrix);
    }
    this.cloudInst.instanceMatrix.needsUpdate = true;

    // 2. Flocking Soaring Birds circling above player (day/sunset only)
    this.birdGroup.visible = !isNight && !isRain;
    if (this.birdGroup.visible) {
      for (let i = 0; i < this.birds.length; i++) {
        const b = this.birds[i];
        const a = this.elapsed * b.speed + b.phase;
        b.group.position.set(
          playerX + Math.cos(a) * b.radius,
          b.y + Math.sin(a * 2.1) * 1.4,
          playerZ + Math.sin(a) * b.radius,
        );
        b.group.rotation.y = -a;
        const flap = Math.sin(this.elapsed * 7.2 + b.phase) * 0.48;
        b.wingL.rotation.z = -flap;
        b.wingR.rotation.z = flap;
      }
    }

    // 3. Biome-aware tire spray, drift skid marks, exhaust backfire & headlight/brake light pools
    const isLandVehicle = Boolean(
      currentVehicle &&
        currentVehicle.spec.kind !== 'boat' &&
        currentVehicle.spec.kind !== 'jetski' &&
        currentVehicle.spec.kind !== 'airboat' &&
        currentVehicle.spec.kind !== 'seaplane' &&
        currentVehicle.spec.kind !== 'helicopter' &&
        currentVehicle.spec.kind !== 'fighter_jet' &&
        currentVehicle.spec.kind !== 'submarine',
    );

    if (currentVehicle && isLandVehicle) {
      this.navGroup.visible = false;
      const spd = Math.abs(currentVehicle.speed);
      const speedKmh = spd * 3.6;
      const hx = Math.sin(currentVehicle.heading);
      const hz = Math.cos(currentVehicle.heading);
      const rx = hz;
      const rz = -hx;
      const halfW = currentVehicle.spec.width * 0.42;
      const halfL = currentVehicle.spec.length * 0.46;
      const backX = currentVehicle.x - hx * halfL;
      const backZ = currentVehicle.z - hz * halfL;

      const isDrifting = speedKmh > 32 && (Math.abs(currentVehicle.steerAngle) > 0.22 || isBraking);

      // Biome-specific spray tint: Rajasthan ochre dust, Kashmir/Ladakh snow, Rain water splash, else tire smoke
      const sprayColor =
        isRain
          ? 0xdbeafe
          : biome === 'kashmir' || biome === 'ladakh'
            ? 0xf1f5f9
            : biome === 'rajasthan'
              ? 0xd4a36a
              : 0xe2e8f0;

      if ((speedKmh > 38 && (isRain || biome === 'rajasthan' || biome === 'kashmir' || biome === 'ladakh')) || isDrifting) {
        if (Math.random() < (isDrifting ? 0.85 : 0.48)) {
          this.emitSpray(backX + rx * halfW, currentVehicle.y, backZ + rz * halfW, currentVehicle.heading, sprayColor, isDrifting ? 1.15 : 0.85);
          this.emitSpray(backX - rx * halfW, currentVehicle.y, backZ - rz * halfW, currentVehicle.heading, sprayColor, isDrifting ? 1.15 : 0.85);
        }
      }

      // Skid marks left on road during hard drifts
      if (isDrifting && speedKmh > 36) {
        this.skidAccum += dt;
        if (this.skidAccum >= 0.045) {
          this.skidAccum = 0;
          const gy = this.getSurfaceHeight(backX, backZ);
          this.stampSkid(backX + rx * halfW, gy, backZ + rz * halfW, currentVehicle.heading);
          this.stampSkid(backX - rx * halfW, gy, backZ - rz * halfW, currentVehicle.heading);
        }
      }

      // Exhaust backfire flames during NOS or high-speed punch
      if (nitroActive || (spd > 18 && Math.random() < 0.05)) {
        this.backfireTimer = nitroActive ? 0.12 : 0.09;
      }
      if (this.backfireTimer > 0) {
        this.backfireTimer = Math.max(0, this.backfireTimer - dt);
        this.exhaustGroup.visible = true;
        this.exhaustMat.color.setHex(nitroActive ? 0x38bdf8 : 0xf97316);
        const flicker = 0.75 + Math.random() * 0.75;
        this.exhaustL.position.set(backX + rx * (halfW * 0.55), currentVehicle.y + 0.34, backZ + rz * (halfW * 0.55));
        this.exhaustR.position.set(backX - rx * (halfW * 0.55), currentVehicle.y + 0.34, backZ - rz * (halfW * 0.55));
        this.exhaustL.rotation.set(0, currentVehicle.heading, 0);
        this.exhaustR.rotation.set(0, currentVehicle.heading, 0);
        this.exhaustL.scale.set(1, 1, flicker * (nitroActive ? 1.65 : 1.0));
        this.exhaustR.scale.set(1, 1, flicker * (nitroActive ? 1.65 : 1.0));
      } else {
        this.exhaustGroup.visible = false;
      }

      // Night Headlight Ground Cone & Red Brake-Light Pool
      this.lightPoolGroup.visible = true;
      const showHead = isNight || isRain;
      this.headlightMesh.visible = showHead;
      if (showHead) {
        const frontX = currentVehicle.x + hx * (halfL + 5.2);
        const frontZ = currentVehicle.z + hz * (halfL + 5.2);
        this.headlightMesh.position.set(frontX, this.getSurfaceHeight(frontX, frontZ) + 0.06, frontZ);
        this.headlightMesh.rotation.set(0, currentVehicle.heading, 0);
        this.headlightMat.opacity = isNight ? 0.56 : 0.28;
      }
      this.brakelightMesh.visible = isBraking;
      if (isBraking) {
        this.brakelightMesh.position.set(
          backX - hx * 1.4,
          this.getSurfaceHeight(backX, backZ) + 0.06,
          backZ - hz * 1.4,
        );
        this.brakelightMesh.rotation.set(0, currentVehicle.heading, 0);
      }
    } else if (
      currentVehicle &&
      (currentVehicle.spec.kind === 'fighter_jet' ||
        currentVehicle.spec.kind === 'seaplane' ||
        currentVehicle.spec.kind === 'helicopter')
    ) {
      // 3b. Aircraft & Helicopter Effects (Jet Afterburner, Wingtip Contrails, Nav Strobes, Heli Downwash!)
      const kind = currentVehicle.spec.kind;
      const spd = Math.abs(currentVehicle.speed);
      const hx = Math.sin(currentVehicle.heading);
      const hz = Math.cos(currentVehicle.heading);
      const rx = hz;
      const rz = -hx;
      const halfL = currentVehicle.spec.length * 0.48;
      const span = currentVehicle.spec.width * (kind === 'helicopter' ? 0.48 : 0.56);
      const backX = currentVehicle.x - hx * halfL;
      const backZ = currentVehicle.z - hz * halfL;
      const groundY = this.getSurfaceHeight(currentVehicle.x, currentVehicle.z);
      const agl = currentVehicle.y - groundY;

      // Blinking Red Port / Green Starboard Navigation Strobe Lights
      this.navGroup.visible = true;
      const strobe = Math.sin(this.elapsed * 9) > 0.25;
      this.navRedMat.color.setHex(strobe ? 0xff2a3c : 0x450a0a);
      this.navGreenMat.color.setHex(strobe ? 0x22c55e : 0x052e16);
      this.navRedMesh.position.set(currentVehicle.x - rx * span, currentVehicle.y + 0.85, currentVehicle.z - rz * span);
      this.navGreenMesh.position.set(currentVehicle.x + rx * span, currentVehicle.y + 0.85, currentVehicle.z + rz * span);

      if (kind === 'fighter_jet' || kind === 'seaplane') {
        // Afterburner thrust cone behind jet/plane nozzle
        if (spd > 6 || nitroActive) {
          this.exhaustGroup.visible = true;
          this.exhaustMat.color.setHex(kind === 'fighter_jet' ? (nitroActive ? 0x38bdf8 : 0xf97316) : 0xbae6fd);
          const flk = 1.15 + Math.random() * 0.85;
          this.exhaustL.position.set(backX, currentVehicle.y + 0.65, backZ);
          this.exhaustR.position.set(backX, currentVehicle.y + 0.65, backZ);
          this.exhaustL.rotation.set(0, currentVehicle.heading, 0);
          this.exhaustR.rotation.set(0, currentVehicle.heading, 0);
          this.exhaustL.scale.set(kind === 'fighter_jet' ? 2.1 : 1.1, kind === 'fighter_jet' ? 2.1 : 1.1, flk * 2.8);
          this.exhaustR.scale.set(0.01, 0.01, 0.01);
        } else {
          this.exhaustGroup.visible = false;
        }
        // Twin white wingtip contrails while flying fast!
        if (spd > 14 && Math.random() < 0.72) {
          this.emitSpray(currentVehicle.x - rx * span, currentVehicle.y + 0.55, currentVehicle.z - rz * span, currentVehicle.heading, 0xf8fafc, 0.95);
          this.emitSpray(currentVehicle.x + rx * span, currentVehicle.y + 0.55, currentVehicle.z + rz * span, currentVehicle.heading, 0xf8fafc, 0.95);
        }
      } else {
        this.exhaustGroup.visible = false;
        // Helicopter rotor downwash dust/water ring when hovering low over land or water!
        if (agl < 16 && Math.random() < 0.85) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 2.2 + Math.random() * 3.4;
          const dustCol = isRain || biome === 'goa' || biome === 'kerala' ? 0xdbeafe : biome === 'rajasthan' ? 0xd4a36a : 0xe2e8f0;
          this.emitSpray(currentVehicle.x + Math.cos(ang) * rad, groundY + 0.15, currentVehicle.z + Math.sin(ang) * rad, ang, dustCol, 1.35);
        }
      }

      // Aircraft landing/search headlight ground pool when low at night
      const showAirLight = (isNight || isRain) && agl < 28;
      this.lightPoolGroup.visible = showAirLight;
      this.headlightMesh.visible = showAirLight;
      this.brakelightMesh.visible = false;
      if (showAirLight) {
        const fx = currentVehicle.x + hx * (halfL + 10);
        const fz = currentVehicle.z + hz * (halfL + 10);
        this.headlightMesh.position.set(fx, this.getSurfaceHeight(fx, fz) + 0.08, fz);
        this.headlightMesh.rotation.set(0, currentVehicle.heading, 0);
        this.headlightMat.opacity = 0.45;
      }
    } else {
      this.exhaustGroup.visible = false;
      this.lightPoolGroup.visible = false;
      this.navGroup.visible = false;
    }

    // 3c. Extra Freight Train Effects (Roof Chimney Smoke Plume + Track Headlight Cone + Sparks!)
    if (currentVehicle && currentVehicle.spec.kind === 'freight_train') {
      const spd = Math.abs(currentVehicle.speed);
      const hx = Math.sin(currentVehicle.heading);
      const hz = Math.cos(currentVehicle.heading);
      if (Math.random() < (spd > 2 ? 0.85 : 0.35)) {
        this.emitSpray(
          currentVehicle.x + hx * 2.2,
          currentVehicle.y + 3.65,
          currentVehicle.z + hz * 2.2,
          currentVehicle.heading,
          0xcbd5e1,
          1.65,
        );
      }
      if ((isBraking || spd > 14) && Math.random() < 0.42) {
        this.emitSpray(
          currentVehicle.x - hx * 1.4,
          currentVehicle.y + 0.12,
          currentVehicle.z - hz * 1.4,
          currentVehicle.heading,
          0xfbbf24,
          0.65,
        );
      }
      this.lightPoolGroup.visible = true;
      this.headlightMesh.visible = true;
      const fx = currentVehicle.x + hx * (currentVehicle.spec.length * 0.5 + 9.5);
      const fz = currentVehicle.z + hz * (currentVehicle.spec.length * 0.5 + 9.5);
      this.headlightMesh.position.set(fx, this.getSurfaceHeight(fx, fz) + 0.09, fz);
      this.headlightMesh.rotation.set(0, currentVehicle.heading, 0);
      this.headlightMat.opacity = isNight ? 0.72 : 0.32;
    }

    // Update pooled spray instances
    let anySpray = false;
    for (let i = 0; i < this.sprayPool.length; i++) {
      const p = this.sprayPool[i];
      if (p.life <= 0) {
        this._dummy.scale.setScalar(0);
        this._dummy.updateMatrix();
        this.sprayInst.setMatrixAt(i, this._dummy.matrix);
        continue;
      }
      anySpray = true;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy *= 0.94;
      const t = 1 - p.life / p.maxLife;
      const sc = p.baseScale * (0.45 + t * 1.55) * (p.life / p.maxLife);
      this._dummy.position.set(p.x, p.y, p.z);
      this._dummy.rotation.set(t * 2, t * 1.4, 0);
      this._dummy.scale.setScalar(Math.max(0, sc));
      this._dummy.updateMatrix();
      this.sprayInst.setMatrixAt(i, this._dummy.matrix);
      this._col.setHex(p.colorHex);
      this.sprayInst.setColorAt(i, this._col);
    }
    if (anySpray || this.hadSpray) {
      this.sprayInst.instanceMatrix.needsUpdate = true;
      if (this.sprayInst.instanceColor) this.sprayInst.instanceColor.needsUpdate = true;
    }
    this.hadSpray = anySpray;

    // Update pooled skid marks
    let anySkid = false;
    for (let i = 0; i < this.skidPool.length; i++) {
      const s = this.skidPool[i];
      if (s.life <= 0) {
        this._dummy.scale.setScalar(0);
        this._dummy.updateMatrix();
        this.skidInst.setMatrixAt(i, this._dummy.matrix);
        continue;
      }
      anySkid = true;
      s.life -= dt;
      const fade = Math.max(0, Math.min(1, s.life / 1.5));
      this._dummy.position.set(s.x, s.y, s.z);
      this._dummy.rotation.set(0, s.yaw, 0);
      this._dummy.scale.set(fade, 1, 1);
      this._dummy.updateMatrix();
      this.skidInst.setMatrixAt(i, this._dummy.matrix);
    }
    if (anySkid || this.hadSkid) {
      this.skidInst.instanceMatrix.needsUpdate = true;
    }
    this.hadSkid = anySkid;

    // 4. 3+ Star Police Roadblock & Spike Strip (ALL maps!)
    if (this.roadblockHitCooldown > 0) this.roadblockHitCooldown = Math.max(0, this.roadblockHitCooldown - dt);
    if (wantedStars >= 3 && phase === 'playing') {
      if (!this.roadblockActive) {
        this.roadblockCooldown -= dt;
        if (this.roadblockCooldown <= 0) {
          const yaw = currentVehicle ? currentVehicle.heading : Math.random() * Math.PI * 2;
          const dist = 54;
          const rx = playerX + Math.sin(yaw) * dist;
          const rz = playerZ + Math.cos(yaw) * dist;
          const ry = this.getSurfaceHeight(rx, rz);
          this.roadblockX = rx;
          this.roadblockZ = rz;
          this.roadblockYaw = yaw;
          this.roadblockGroup.position.set(rx, ry, rz);
          this.roadblockGroup.rotation.y = yaw;
          this.roadblockGroup.visible = true;
          this.roadblockActive = true;
        }
      } else {
        const flash = Math.sin(this.elapsed * 14) > 0;
        this.beaconRedMat.color.setHex(flash ? 0xef4444 : 0x450a0a);
        this.beaconBlueMat.color.setHex(flash ? 0x172554 : 0x3b82f6);
        const dist = Math.hypot(playerX - this.roadblockX, playerZ - this.roadblockZ);
        if (dist > 115) {
          this.roadblockActive = false;
          this.roadblockGroup.visible = false;
          this.roadblockCooldown = 10;
        } else if (currentVehicle && isLandVehicle && dist < 3.4 && this.roadblockHitCooldown <= 0) {
          this.roadblockHitCooldown = 2.6;
          currentVehicle.speed *= 0.42;
          this.emitSpray(playerX, currentVehicle.y, playerZ, this.roadblockYaw, 0xfbbf24, 1.4);
          this.onSpikeHit();
        }
      }
    } else if (this.roadblockActive) {
      this.roadblockActive = false;
      this.roadblockGroup.visible = false;
      this.roadblockCooldown = 5;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.root.removeFromParent();
    for (const g of this.ownedGeos) g.dispose();
    for (const m of this.ownedMats) m.dispose();
    for (const t of this.ownedTex) t.dispose();
    this.ownedGeos.length = 0;
    this.ownedMats.length = 0;
    this.ownedTex.length = 0;
  }
}
