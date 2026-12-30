import * as THREE from 'three';
import type { WorldNpc, WorldVehicle } from './world';

interface Puff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  color: number;
}

interface GlassShard {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  life: number;
  maxLife: number;
  scale: number;
}

interface BulletHole {
  x: number;
  y: number;
  z: number;
  yaw: number;
  life: number;
}

interface RingFX {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface TracerFX {
  line: THREE.Line;
  mat: THREE.LineBasicMaterial;
  pos: Float32Array;
  life: number;
  maxLife: number;
}

export interface SmokeEmitterAnchor {
  x: number;
  y: number;
  z: number;
  kind: 'chimney' | 'steam';
}

/**
 * Full-Game Missing Effects Pack (Mobile 60 FPS Safe):
 * - #1 Boats/Jetski/Airboat white V-wake foam & side spray + Submarine bubble trail & sonar pulse ring
 * - #2 Jetpack twin thruster flames + smoke; Tank cannon muzzle flash/shockwave;
 *      Emergency Siren red/blue road bounce light pools; Tractor/Harvester/Monster heavy mud dust;
 *      Rickshaw/Desi Truck/Double Decker exhaust puffs & warm night aura
 * - #3 Player & NPC on-foot water ripple rings, footstep dust/rain splashes, soft contact shadow disc
 * - #4 Glowing bullet tracers, vertical wall bullet-hole decals + concrete dust, 3D glass shatter shards,
 *      broken headlight sparks, explosion shockwaves
 * - #5 Ambient AI traffic exhaust + monsoon puddle splashes + Manali/Kashmir chimney smoke & chai stall steam
 * - #8 Interior ambient dust/steam motes & garage welding spark pops
 */
export class BharatFullEffectsPack {
  private readonly root = new THREE.Group();
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTex: THREE.Texture[] = [];

  // Shared pooled puff InstancedMesh (wake foam, splashes, mud dust, footstep dust, bubbles, smoke, sparks)
  private puffInst!: THREE.InstancedMesh;
  private readonly puffs: Puff[] = [];
  private puffCursor = 0;
  private hadPuff = false;

  // Pooled 3D shattering glass shards (windshields, headlights, showroom/shop glass)
  private glassInst!: THREE.InstancedMesh;
  private readonly shards: GlassShard[] = [];
  private shardCursor = 0;
  private hadShard = false;

  // Pooled vertical building/wall bullet-hole decals
  private bulletHoleInst!: THREE.InstancedMesh;
  private readonly bulletHoles: BulletHole[] = [];
  private holeCursor = 0;
  private hadHole = false;

  // Player soft contact shadow disc (visible across all maps!)
  private playerShadow!: THREE.Mesh;

  // Emergency Siren Bounce Light Pools (red + blue alternating road/wall glow)
  private sirenGroup = new THREE.Group();
  private sirenRedMesh!: THREE.Mesh;
  private sirenBlueMesh!: THREE.Mesh;
  private sirenRedMat!: THREE.MeshBasicMaterial;
  private sirenBlueMat!: THREE.MeshBasicMaterial;

  // Jetpack twin thruster flame cones
  private jetpackGroup = new THREE.Group();
  private jetL!: THREE.Mesh;
  private jetR!: THREE.Mesh;

  // Submarine / Tank / Explosion expanding shockwave rings
  private readonly rings: RingFX[] = [];
  private ringCursor = 0;

  // Pooled fast-fading glowing bullet tracers
  private readonly tracers: TracerFX[] = [];
  private tracerCursor = 0;

  // Subtle ambient throttled timers
  private interiorSteamTimer = 0;
  private sonarTimer = 0;
  private rippleTimer = 0;
  private footDustTimer = 0;
  private trafficFxTimer = 0;
  private npcFootTimer = 0;
  private chimneySteamTimer = 0;
  private headlightSparkTimer = 0;
  private elapsed = 0;
  private disposed = false;

  private readonly _dummy = new THREE.Object3D();
  private readonly _col = new THREE.Color();

  constructor(
    scene: THREE.Scene,
    private readonly getSurfaceHeight: (x: number, z: number) => number,
    private readonly isTouchDevice: boolean,
  ) {
    this.root.name = 'BharatFullEffectsPack';
    this.buildPuffPool();
    this.buildGlassPool();
    this.buildBulletHolePool();
    this.buildPlayerShadow();
    this.buildSirenPools();
    this.buildJetpackFlames();
    this.buildShockwaveRings();
    this.buildBulletTracers();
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

  private makeSoftDiscTex(inner: string, mid: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, inner);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    this.ownedTex.push(t);
    return t;
  }

  private buildPuffPool(): void {
    const maxCount = this.isTouchDevice ? 64 : 96;
    const geo = this.trackGeo(new THREE.IcosahedronGeometry(0.38, 0));
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      }),
    );
    this.puffInst = new THREE.InstancedMesh(geo, mat, maxCount);
    this.puffInst.frustumCulled = false;
    this.puffInst.count = maxCount;
    for (let i = 0; i < maxCount; i++) {
      this.puffs.push({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, scale: 1, color: 0xffffff });
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.puffInst.setMatrixAt(i, this._dummy.matrix);
      this.puffInst.setColorAt(i, this._col.setHex(0xffffff));
    }
    this.puffInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.puffInst);
  }

  private buildGlassPool(): void {
    const maxCount = this.isTouchDevice ? 36 : 56;
    const geo = this.trackGeo(new THREE.TetrahedronGeometry(0.14, 0));
    geo.scale(1.25, 0.24, 1.45);
    const mat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.2,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      }),
    );
    this.glassInst = new THREE.InstancedMesh(geo, mat, maxCount);
    this.glassInst.frustumCulled = false;
    this.glassInst.count = maxCount;
    for (let i = 0; i < maxCount; i++) {
      this.shards.push({
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: 0,
        vry: 0,
        life: 0,
        maxLife: 1,
        scale: 1,
      });
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.glassInst.setMatrixAt(i, this._dummy.matrix);
    }
    this.glassInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.glassInst);
  }

  private buildBulletHolePool(): void {
    const maxCount = 32;
    const geo = this.trackGeo(new THREE.CircleGeometry(0.12, 8));
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    this.bulletHoleInst = new THREE.InstancedMesh(geo, mat, maxCount);
    this.bulletHoleInst.frustumCulled = false;
    this.bulletHoleInst.count = maxCount;
    for (let i = 0; i < maxCount; i++) {
      this.bulletHoles.push({ x: 0, y: -999, z: 0, yaw: 0, life: 0 });
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.bulletHoleInst.setMatrixAt(i, this._dummy.matrix);
    }
    this.bulletHoleInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.bulletHoleInst);
  }

  private buildPlayerShadow(): void {
    const geo = this.trackGeo(new THREE.PlaneGeometry(1.5, 1.5));
    geo.rotateX(-Math.PI / 2);
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.makeSoftDiscTex('rgba(8,10,16,0.48)', 'rgba(8,10,16,0.2)'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    this.playerShadow = new THREE.Mesh(geo, mat);
    this.root.add(this.playerShadow);
  }

  private buildSirenPools(): void {
    const geo = this.trackGeo(new THREE.PlaneGeometry(8.5, 8.5));
    geo.rotateX(-Math.PI / 2);
    this.sirenRedMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.makeSoftDiscTex('rgba(239,68,68,0.68)', 'rgba(239,68,68,0.22)'),
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    this.sirenBlueMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.makeSoftDiscTex('rgba(59,130,246,0.68)', 'rgba(59,130,246,0.22)'),
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    this.sirenRedMesh = new THREE.Mesh(geo, this.sirenRedMat);
    this.sirenBlueMesh = new THREE.Mesh(geo, this.sirenBlueMat);
    this.sirenGroup.add(this.sirenRedMesh, this.sirenBlueMesh);
    this.sirenGroup.visible = false;
    this.root.add(this.sirenGroup);
  }

  private buildJetpackFlames(): void {
    const geo = this.trackGeo(new THREE.ConeGeometry(0.18, 1.1, 6));
    geo.rotateX(Math.PI);
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.jetL = new THREE.Mesh(geo, mat);
    this.jetR = new THREE.Mesh(geo, mat);
    this.jetpackGroup.add(this.jetL, this.jetR);
    this.jetpackGroup.visible = false;
    this.root.add(this.jetpackGroup);
  }

  private buildShockwaveRings(): void {
    const geo = this.trackGeo(new THREE.RingGeometry(0.75, 1.0, 24));
    geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const mat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        }),
      );
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.rings.push({ mesh, mat, life: 0, maxLife: 0.65, maxScale: 10 });
    }
  }

  private buildBulletTracers(): void {
    for (let i = 0; i < 8; i++) {
      const pos = new Float32Array(6);
      const geo = this.trackGeo(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = this.trackMat(
        new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95 }),
      );
      const line = new THREE.Line(geo, mat);
      line.visible = false;
      this.root.add(line);
      this.tracers.push({ line, mat, pos, life: 0, maxLife: 0.14 });
    }
  }

  private emitPuff(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    color: number,
    scale: number,
    maxLife = 0.65,
  ): void {
    const p = this.puffs[this.puffCursor];
    this.puffCursor = (this.puffCursor + 1) % this.puffs.length;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.color = color;
    p.scale = scale;
    p.maxLife = maxLife;
    p.life = maxLife;
  }

  public spawnShockwave(x: number, y: number, z: number, maxScale = 12, color = 0xfef08a, maxLife = 0.62): void {
    const r = this.rings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % this.rings.length;
    r.mesh.position.set(x, y + 0.18, z);
    r.mesh.scale.setScalar(0.6);
    r.mat.color.setHex(color);
    r.mat.opacity = 0.85;
    r.mesh.visible = true;
    r.maxScale = maxScale;
    r.maxLife = maxLife;
    r.life = maxLife;
  }

  public spawnTracer(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): void {
    const t = this.tracers[this.tracerCursor];
    this.tracerCursor = (this.tracerCursor + 1) % this.tracers.length;
    t.pos[0] = x1;
    t.pos[1] = y1;
    t.pos[2] = z1;
    t.pos[3] = x2;
    t.pos[4] = y2;
    t.pos[5] = z2;
    (t.line.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    t.mat.opacity = 0.95;
    t.line.visible = true;
    t.life = t.maxLife;
    // Small bright impact spark at hit point
    this.emitPuff(x2, y2, z2, (Math.random() - 0.5) * 2.5, 1.4, (Math.random() - 0.5) * 2.5, 0xfbbf24, 0.55, 0.25);
  }

  public spawnTankCannonBlast(x: number, y: number, z: number, heading: number): void {
    const mx = x + Math.sin(heading) * 4.4;
    const mz = z + Math.cos(heading) * 4.4;
    this.spawnShockwave(x, y, z, 11.5, 0xd97706, 0.55);
    for (let i = 0; i < 6; i++) {
      this.emitPuff(
        mx,
        y + 1.85,
        mz,
        Math.sin(heading) * (5 + Math.random() * 5) + (Math.random() - 0.5) * 2.4,
        1.2 + Math.random() * 2.2,
        Math.cos(heading) * (5 + Math.random() * 5) + (Math.random() - 0.5) * 2.4,
        i < 3 ? 0xf97316 : 0x94a3b8,
        1.55,
        0.55,
      );
    }
  }

  public spawnMeleeHit(x: number, y: number, z: number, weaponId: string, isComboFinisher = false): void {
    const col =
      weaponId === 'chainsaw'
        ? 0xf97316
        : weaponId === 'katana'
          ? 0x38bdf8
          : isComboFinisher
            ? 0xfacc15
            : 0xfef3c7;
    if (weaponId === 'katana' || isComboFinisher || weaponId === 'chainsaw') {
      this.spawnShockwave(x, y - 0.15, z, isComboFinisher ? 3.2 : 2.1, col, 0.28);
    }
    const count = weaponId === 'chainsaw' ? 7 : 5;
    for (let i = 0; i < count; i++) {
      this.emitPuff(
        x + (Math.random() - 0.5) * 0.35,
        y + (Math.random() - 0.5) * 0.25,
        z + (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * 4.8,
        1.2 + Math.random() * 2.4,
        (Math.random() - 0.5) * 4.8,
        col,
        0.34,
        0.26,
      );
    }
  }

  public spawnNpcImpactDust(x: number, y: number, z: number): void {
    this.spawnShockwave(x, y, z, 2.4, 0xd6d3d1, 0.42);
    for (let i = 0; i < 4; i++) {
      this.emitPuff(
        x + (Math.random() - 0.5) * 0.5,
        y + 0.12,
        z + (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 2.2,
        0.9 + Math.random() * 1.1,
        (Math.random() - 0.5) * 2.2,
        0xd6d3d1,
        0.62,
        0.48,
      );
    }
  }

  public spawnGlassShatter(x: number, y: number, z: number, vx = 0, vz = 0, count = 8): void {
    const n = Math.min(16, Math.max(2, count));
    for (let i = 0; i < n; i++) {
      const s = this.shards[this.shardCursor];
      this.shardCursor = (this.shardCursor + 1) % this.shards.length;
      s.x = x + (Math.random() - 0.5) * 0.7;
      s.y = y + Math.random() * 0.35;
      s.z = z + (Math.random() - 0.5) * 0.7;
      s.vx = vx * 0.4 + (Math.random() - 0.5) * 5.2;
      s.vy = 2.2 + Math.random() * 3.8;
      s.vz = vz * 0.4 + (Math.random() - 0.5) * 5.2;
      s.rx = Math.random() * Math.PI;
      s.ry = Math.random() * Math.PI;
      s.rz = Math.random() * Math.PI;
      s.vrx = (Math.random() - 0.5) * 16;
      s.vry = (Math.random() - 0.5) * 14;
      s.scale = 0.7 + Math.random() * 0.9;
      s.maxLife = 1.35 + Math.random() * 0.45;
      s.life = s.maxLife;
    }
  }

  public spawnHeadlightSpark(x: number, y: number, z: number): void {
    for (let i = 0; i < 3; i++) {
      this.emitPuff(
        x + (Math.random() - 0.5) * 0.16,
        y,
        z + (Math.random() - 0.5) * 0.16,
        (Math.random() - 0.5) * 2.8,
        0.7 + Math.random() * 1.4,
        (Math.random() - 0.5) * 2.8,
        i === 0 ? 0xe0f2fe : 0xfacc15,
        0.24,
        0.24,
      );
    }
  }

  public spawnWallBulletImpact(x: number, y: number, z: number, nx: number, nz: number): void {
    const len = Math.hypot(nx, nz) || 1;
    const ux = nx / len;
    const uz = nz / len;
    const h = this.bulletHoles[this.holeCursor];
    this.holeCursor = (this.holeCursor + 1) % this.bulletHoles.length;
    h.x = x + ux * 0.06;
    h.y = y;
    h.z = z + uz * 0.06;
    h.yaw = Math.atan2(ux, uz);
    h.life = 14.0;
    // Concrete dust plume + masonry chip sparks
    for (let i = 0; i < 4; i++) {
      this.emitPuff(
        x + ux * 0.12,
        y + (Math.random() - 0.5) * 0.15,
        z + uz * 0.12,
        ux * (1.2 + Math.random() * 2.2) + (Math.random() - 0.5) * 1.2,
        0.8 + Math.random() * 1.4,
        uz * (1.2 + Math.random() * 2.2) + (Math.random() - 0.5) * 1.2,
        i === 0 ? 0xfef08a : 0xd6d3d1,
        i === 0 ? 0.34 : 0.62,
        i === 0 ? 0.22 : 0.55,
      );
    }
  }

  public update(params: {
    dt: number;
    playerX: number;
    playerY: number;
    playerZ: number;
    playerSpeed: number;
    playerHeading: number;
    isInWater: boolean;
    waterLevel: number;
    currentVehicle: WorldVehicle | null;
    isIndoors: boolean;
    isNight: boolean;
    wantedStars: number;
    isPunctured?: boolean;
    isWingsuitOrChute?: boolean;
    weather?: string;
    biome?: string;
    vehicles?: WorldVehicle[];
    npcs?: WorldNpc[];
    smokeAnchors?: SmokeEmitterAnchor[];
  }): void {
    if (this.disposed) return;
    const {
      dt,
      playerX,
      playerY,
      playerZ,
      playerSpeed,
      playerHeading,
      isInWater,
      waterLevel,
      currentVehicle,
      isIndoors,
      isNight,
      wantedStars,
      isPunctured = false,
      isWingsuitOrChute = false,
      weather = 'clear',
      biome = 'main',
      vehicles = [],
      npcs = [],
      smokeAnchors = [],
    } = params;
    const isRain = weather === 'rain' || weather === 'storm';
    const footBackX = -Math.sin(playerHeading);
    const footBackZ = -Math.cos(playerHeading);

    this.elapsed += dt;

    // #3 Player soft contact shadow disc on ground when on foot
    const onFoot = !currentVehicle;
    this.playerShadow.visible = onFoot && !isInWater;
    if (this.playerShadow.visible) {
      const gy = this.getSurfaceHeight(playerX, playerZ);
      this.playerShadow.position.set(playerX, gy + 0.04, playerZ);
      const lift = Math.max(0, playerY - gy);
      const sc = Math.max(0.45, 1 - lift * 0.08);
      this.playerShadow.scale.setScalar(sc);
    }

    // #3 On-foot swimming ripple rings / splashes & sprint footstep dust puffs
    if (onFoot && !isIndoors) {
      if (isInWater) {
        this.rippleTimer -= dt;
        if (this.rippleTimer <= 0) {
          this.rippleTimer = playerSpeed > 1.2 ? 0.34 : 0.72;
          this.spawnShockwave(playerX, waterLevel - 0.08, playerZ, playerSpeed > 1.2 ? 3.2 : 2.1, 0xe0f2fe, 0.85);
          if (playerSpeed > 1.2) {
            this.emitPuff(playerX, waterLevel + 0.12, playerZ, (Math.random() - 0.5) * 1.4, 1.4, (Math.random() - 0.5) * 1.4, 0xf0f9ff, 0.65, 0.42);
          }
        }
      } else if (isWingsuitOrChute) {
        if (Math.random() < 0.72) {
          const wx = Math.cos(playerHeading) * 0.85;
          const wz = -Math.sin(playerHeading) * 0.85;
          this.emitPuff(playerX + wx, playerY + 1.15, playerZ + wz, footBackX * 2.2, 0.3, footBackZ * 2.2, 0xf8fafc, 0.44, 0.55);
          this.emitPuff(playerX - wx, playerY + 1.15, playerZ - wz, footBackX * 2.2, 0.3, footBackZ * 2.2, 0xf8fafc, 0.44, 0.55);
        }
      } else if (playerSpeed > 4.2) {
        this.footDustTimer -= dt;
        if (this.footDustTimer <= 0) {
          this.footDustTimer = 0.22;
          this.emitPuff(
            playerX + footBackX * 0.42,
            this.getSurfaceHeight(playerX, playerZ) + 0.12,
            playerZ + footBackZ * 0.42,
            footBackX * 0.55 + (Math.random() - 0.5) * 0.65,
            0.55 + Math.random() * 0.5,
            footBackZ * 0.55 + (Math.random() - 0.5) * 0.65,
            isRain ? 0xbae6fd : 0xd6d3d1,
            isRain ? 0.44 : 0.52,
            0.38,
          );
        }
      }
    }

    // #5 Nearby NPC walking footstep dust & monsoon puddle splashes
    if (!isIndoors && npcs.length > 0) {
      this.npcFootTimer -= dt;
      if (this.npcFootTimer <= 0) {
        this.npcFootTimer = 0.16;
        let nCount = 0;
        for (let i = 0; i < npcs.length && nCount < 4; i++) {
          const n = npcs[i];
          if (n.state === 'downed' || n.pauseTimer > 0) continue;
          const nd2 = (n.x - playerX) * (n.x - playerX) + (n.z - playerZ) * (n.z - playerZ);
          if (nd2 > 26 * 26) continue;
          if (Math.random() < (isRain ? 0.52 : 0.28)) {
            nCount++;
            this.emitPuff(
              n.x + (Math.random() - 0.5) * 0.28,
              this.getSurfaceHeight(n.x, n.z) + 0.08,
              n.z + (Math.random() - 0.5) * 0.28,
              (Math.random() - 0.5) * 0.7,
              isRain ? 0.75 + Math.random() * 0.6 : 0.35 + Math.random() * 0.35,
              (Math.random() - 0.5) * 0.7,
              isRain ? 0xdbeafe : 0xd6d3d1,
              isRain ? 0.34 : 0.32,
              0.34,
            );
          }
        }
      }
    }

    // #5 Ambient AI Traffic Tailpipe Exhaust, Rain Puddle Tire Splashes & Broken Headlight Sparks
    if (!isIndoors && vehicles.length > 0) {
      this.trafficFxTimer -= dt;
      this.headlightSparkTimer -= dt;
      const emitTrafficNow = this.trafficFxTimer <= 0;
      const emitSparkNow = this.headlightSparkTimer <= 0;
      if (emitTrafficNow) this.trafficFxTimer = 0.14;
      if (emitSparkNow) this.headlightSparkTimer = 0.24;

      let tCount = 0;
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        if (v.wrecked) continue;
        const vd2 = (v.x - playerX) * (v.x - playerX) + (v.z - playerZ) * (v.z - playerZ);
        if (vd2 > 46 * 46) continue;

        const vhx = Math.sin(v.heading);
        const vhz = Math.cos(v.heading);
        const vrx = vhz;
        const vrz = -vhx;
        const vHalfW = v.spec.width * 0.44;
        const vHalfL = v.spec.length * 0.48;
        const vSpd = Math.abs(v.speed);

        if (emitSparkNow && v.headlightBroken && vd2 < 32 * 32 && Math.random() < 0.7) {
          const side = Math.random() < 0.5 ? 1 : -1;
          this.spawnHeadlightSpark(
            v.x + vhx * vHalfL + vrx * vHalfW * 0.68 * side,
            v.y + 0.68,
            v.z + vhz * vHalfL + vrz * vHalfW * 0.68 * side,
          );
        }

        if (!emitTrafficNow || vSpd < 1.6 || tCount >= 5) continue;
        const kind = v.spec.kind;
        if (kind === 'boat' || kind === 'jetski' || kind === 'airboat' || kind === 'submarine' || kind === 'bmx') continue;
        tCount++;
        const tailX = v.x - vhx * vHalfL;
        const tailZ = v.z - vhz * vHalfL;

        // Ambient car / rickshaw / bike tailpipe exhaust
        if (Math.random() < 0.58) {
          this.emitPuff(
            tailX + vrx * vHalfW * 0.45,
            v.y + 0.34,
            tailZ + vrz * vHalfW * 0.45,
            -vhx * 0.8 + (Math.random() - 0.5) * 0.4,
            0.55 + Math.random() * 0.45,
            -vhz * 0.8 + (Math.random() - 0.5) * 0.4,
            0x94a3b8,
            0.38,
            0.48,
          );
        }
        // Monsoon rain puddle tire water spray
        if (isRain && vSpd > 3.2 && Math.random() < 0.78) {
          const side = Math.random() < 0.5 ? 1 : -1;
          this.emitPuff(
            tailX + vrx * vHalfW * side,
            v.y + 0.14,
            tailZ + vrz * vHalfW * side,
            vrx * side * (1.2 + Math.random()) - vhx * 1.1,
            1.15 + Math.random() * 1.0,
            vrz * side * (1.2 + Math.random()) - vhz * 1.1,
            0xe0f2fe,
            0.52,
            0.36,
          );
        }
      }
    }

    // #5 Mountain Chimney Woodsmoke (Kashmir/Manali/Ladakh) & Chai/Dhaba Cooking Steam
    if (!isIndoors && smokeAnchors.length > 0) {
      this.chimneySteamTimer -= dt;
      if (this.chimneySteamTimer <= 0) {
        this.chimneySteamTimer = biome === 'kashmir' || biome === 'ladakh' || biome === 'northeast' ? 0.28 : 0.38;
        for (let i = 0; i < smokeAnchors.length; i++) {
          const a = smokeAnchors[i];
          const ad2 = (a.x - playerX) * (a.x - playerX) + (a.z - playerZ) * (a.z - playerZ);
          if (ad2 > 75 * 75) continue;
          if (a.kind === 'chimney') {
            this.emitPuff(
              a.x + (Math.random() - 0.5) * 0.25,
              a.y,
              a.z + (Math.random() - 0.5) * 0.25,
              0.35 + (Math.random() - 0.5) * 0.35,
              1.65 + Math.random() * 0.55,
              (Math.random() - 0.5) * 0.35,
              0xe2e8f0,
              0.92,
              1.35,
            );
          } else {
            this.emitPuff(
              a.x + (Math.random() - 0.5) * 0.2,
              a.y,
              a.z + (Math.random() - 0.5) * 0.2,
              (Math.random() - 0.5) * 0.25,
              1.15 + Math.random() * 0.4,
              (Math.random() - 0.5) * 0.25,
              0xf8fafc,
              0.46,
              0.85,
            );
          }
        }
      }
    }

    // #1 Boats / Jetski / Airboat / Submarine + #2 Jetpack / Siren / Heavy / Desi Vehicles
    this.sirenGroup.visible = false;
    this.jetpackGroup.visible = false;
    if (currentVehicle) {
      const kind = currentVehicle.spec.kind;
      const spd = Math.abs(currentVehicle.speed);
      const hx = Math.sin(currentVehicle.heading);
      const hz = Math.cos(currentVehicle.heading);
      const rx = hz;
      const rz = -hx;
      const halfW = currentVehicle.spec.width * 0.48;
      const halfL = currentVehicle.spec.length * 0.48;
      const bx = currentVehicle.x - hx * halfL;
      const bz = currentVehicle.z - hz * halfL;

      // #1 Watercraft white V-wake foam & side spray
      if ((kind === 'boat' || kind === 'jetski' || kind === 'airboat') && spd > 1.5) {
        if (Math.random() < 0.88) {
          this.emitPuff(bx + rx * halfW, currentVehicle.y + 0.08, bz + rz * halfW, rx * 1.6 - hx, 0.65, rz * 1.6 - hz, 0xf0f9ff, 1.05, 0.72);
          this.emitPuff(bx - rx * halfW, currentVehicle.y + 0.08, bz - rz * halfW, -rx * 1.6 - hx, 0.65, -rz * 1.6 - hz, 0xf0f9ff, 1.05, 0.72);
        }
        this.rippleTimer -= dt;
        if (this.rippleTimer <= 0) {
          this.rippleTimer = 0.28;
          this.spawnShockwave(bx, currentVehicle.y - 0.1, bz, 5.2, 0xe0f2fe, 0.9);
        }
      }

      // #1 Submarine bubbles + cyan sonar ping pulse!
      if (kind === 'submarine') {
        if (Math.random() < 0.65) {
          this.emitPuff(bx, currentVehicle.y + 0.35, bz, (Math.random() - 0.5) * 0.6, 1.9, (Math.random() - 0.5) * 0.6, 0xbae6fd, 0.42, 0.88);
        }
        this.sonarTimer -= dt;
        if (this.sonarTimer <= 0) {
          this.sonarTimer = 2.6;
          this.spawnShockwave(currentVehicle.x, currentVehicle.y, currentVehicle.z, 18, 0x22d3ee, 1.3);
        }
      }

      // #2 Jetpack twin thruster flames + smoke trail
      if (kind === 'jetpack') {
        this.jetpackGroup.visible = true;
        const flk = 0.85 + Math.random() * 0.65;
        this.jetL.position.set(currentVehicle.x + rx * 0.24, currentVehicle.y + 0.45, currentVehicle.z + rz * 0.24);
        this.jetR.position.set(currentVehicle.x - rx * 0.24, currentVehicle.y + 0.45, currentVehicle.z - rz * 0.24);
        this.jetL.scale.set(1, flk * 1.25, 1);
        this.jetR.scale.set(1, flk * 1.25, 1);
        if (Math.random() < 0.75) {
          this.emitPuff(currentVehicle.x, currentVehicle.y + 0.1, currentVehicle.z, (Math.random() - 0.5) * 0.8, -1.8, (Math.random() - 0.5) * 0.8, 0xe2e8f0, 0.72, 0.46);
        }
      }

      // #2 Emergency vehicle alternating Red / Blue Siren bounce light pools
      const isEmergency =
        kind === 'patrol' ||
        kind === 'scorpio_police' ||
        kind === 'ambulance' ||
        kind === 'firetruck' ||
        kind === 'swat_van';
      if (isEmergency && (wantedStars > 0 || isNight || spd > 4)) {
        this.sirenGroup.visible = true;
        const phase = Math.sin(this.elapsed * 14) > 0;
        const gy = this.getSurfaceHeight(currentVehicle.x, currentVehicle.z) + 0.08;
        this.sirenRedMesh.position.set(currentVehicle.x - rx * 1.6, gy, currentVehicle.z - rz * 1.6);
        this.sirenBlueMesh.position.set(currentVehicle.x + rx * 1.6, gy, currentVehicle.z + rz * 1.6);
        this.sirenRedMat.opacity = phase ? 0.68 : 0.08;
        this.sirenBlueMat.opacity = phase ? 0.08 : 0.68;
      }

      // #2 Heavy farm / offroad mud dust clouds
      if (
        (kind === 'tractor' || kind === 'harvester' || kind === 'monster_truck' || kind === 'quad_bike') &&
        spd > 2.2 &&
        Math.random() < 0.78
      ) {
        this.emitPuff(bx + rx * halfW, currentVehicle.y + 0.25, bz + rz * halfW, (Math.random() - 0.5) * 1.4, 1.35, (Math.random() - 0.5) * 1.4, 0xb08968, 1.3, 0.7);
        this.emitPuff(bx - rx * halfW, currentVehicle.y + 0.25, bz - rz * halfW, (Math.random() - 0.5) * 1.4, 1.35, (Math.random() - 0.5) * 1.4, 0xb08968, 1.3, 0.7);
      }

      // #2 Punctured Tyre Metal Rim-Grinding Sparks & Shreds
      if (isPunctured && spd > 2.4 && Math.random() < 0.85) {
        for (const side of [-1, 1]) {
          this.emitPuff(
            bx + rx * halfW * side,
            currentVehicle.y + 0.22,
            bz + rz * halfW * side,
            -hx * (2.5 + Math.random() * 3.0) + (Math.random() - 0.5) * 1.6,
            1.4 + Math.random() * 2.1,
            -hz * (2.5 + Math.random() * 3.0) + (Math.random() - 0.5) * 1.6,
            Math.random() < 0.72 ? 0xf97316 : 0xfef08a,
            0.32,
            0.26,
          );
        }
      }

      // #2 Rickshaw / Desi Truck / Double Decker exhaust puff
      if (
        (kind === 'rickshaw' || kind === 'desi_truck' || kind === 'double_decker') &&
        spd > 2.0 &&
        Math.random() < 0.35
      ) {
        this.emitPuff(
          bx,
          currentVehicle.y + (kind === 'desi_truck' ? 2.4 : 0.4),
          bz,
          -hx * 1.2,
          1.4,
          -hz * 1.2,
          0x94a3b8,
          kind === 'rickshaw' ? 0.52 : 1.05,
          0.6,
        );
      }
    }

    // #8 Subtle Interior Ambient Dust/Steam Motes & Occasional Garage Welding Sparks
    if (isIndoors) {
      this.interiorSteamTimer -= dt;
      if (this.interiorSteamTimer <= 0) {
        this.interiorSteamTimer = 0.32;
        const spark = Math.random() < 0.22;
        this.emitPuff(
          playerX + (Math.random() - 0.5) * 7.5,
          playerY + 0.8 + Math.random() * 2.2,
          playerZ + (Math.random() - 0.5) * 7.5,
          spark ? (Math.random() - 0.5) * 2.4 : 0.2,
          spark ? 1.8 : 0.55,
          spark ? (Math.random() - 0.5) * 2.4 : 0.2,
          spark ? 0xfbbf24 : 0xfef3c7,
          spark ? 0.26 : 0.42,
          spark ? 0.3 : 0.95,
        );
      }
    }

    // Update pooled puff instances
    let anyPuff = false;
    for (let i = 0; i < this.puffs.length; i++) {
      const p = this.puffs[i];
      if (p.life <= 0) {
        this._dummy.scale.setScalar(0);
        this._dummy.updateMatrix();
        this.puffInst.setMatrixAt(i, this._dummy.matrix);
        continue;
      }
      anyPuff = true;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy *= 0.95;
      const frac = Math.max(0, p.life / p.maxLife);
      const sc = p.scale * (0.5 + (1 - frac) * 1.15) * frac;
      this._dummy.position.set(p.x, p.y, p.z);
      this._dummy.rotation.set(frac * 2, frac * 1.5, 0);
      this._dummy.scale.setScalar(Math.max(0, sc));
      this._dummy.updateMatrix();
      this.puffInst.setMatrixAt(i, this._dummy.matrix);
      this._col.setHex(p.color);
      this.puffInst.setColorAt(i, this._col);
    }
    if (anyPuff || this.hadPuff) {
      this.puffInst.instanceMatrix.needsUpdate = true;
      if (this.puffInst.instanceColor) this.puffInst.instanceColor.needsUpdate = true;
    }
    this.hadPuff = anyPuff;

    // Update pooled 3D shattering glass shards
    let anyShard = false;
    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];
      if (s.life <= 0) {
        if (this.hadShard) {
          this._dummy.scale.setScalar(0);
          this._dummy.updateMatrix();
          this.glassInst.setMatrixAt(i, this._dummy.matrix);
        }
        continue;
      }
      anyShard = true;
      s.life -= dt;
      s.vy -= 18 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.rx += s.vrx * dt;
      s.ry += s.vry * dt;
      const floorY = this.getSurfaceHeight(s.x, s.z) + 0.04;
      if (s.y <= floorY) {
        s.y = floorY;
        s.vy = Math.abs(s.vy) > 1.3 ? -s.vy * 0.32 : 0;
        s.vx *= 0.62;
        s.vz *= 0.62;
        s.vrx *= 0.5;
        s.vry *= 0.5;
      }
      const sc = s.life > 0 ? s.scale * Math.min(1, s.life / 0.35) : 0;
      this._dummy.position.set(s.x, s.y, s.z);
      this._dummy.rotation.set(s.rx, s.ry, s.rz);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.glassInst.setMatrixAt(i, this._dummy.matrix);
    }
    if (anyShard || this.hadShard) {
      this.glassInst.instanceMatrix.needsUpdate = true;
    }
    this.hadShard = anyShard;

    // Update pooled vertical bullet-hole decals
    let anyHole = false;
    for (let i = 0; i < this.bulletHoles.length; i++) {
      const h = this.bulletHoles[i];
      if (h.life <= 0) {
        if (this.hadHole) {
          this._dummy.scale.setScalar(0);
          this._dummy.updateMatrix();
          this.bulletHoleInst.setMatrixAt(i, this._dummy.matrix);
        }
        continue;
      }
      anyHole = true;
      h.life -= dt;
      this._dummy.position.set(h.x, h.y, h.z);
      this._dummy.rotation.set(0, h.yaw, 0);
      this._dummy.scale.setScalar(h.life > 0 ? Math.min(1, h.life / 1.5) : 0);
      this._dummy.updateMatrix();
      this.bulletHoleInst.setMatrixAt(i, this._dummy.matrix);
    }
    if (anyHole || this.hadHole) {
      this.bulletHoleInst.instanceMatrix.needsUpdate = true;
    }
    this.hadHole = anyHole;

    // Update expanding shockwave/ripple/sonar rings
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (r.life <= 0) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.mesh.visible = false;
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.mesh.scale.setScalar(0.6 + prog * r.maxScale);
      r.mat.opacity = (1 - prog) * 0.72;
    }

    // Update bullet tracers
    for (let i = 0; i < this.tracers.length; i++) {
      const t = this.tracers[i];
      if (t.life <= 0) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.line.visible = false;
        continue;
      }
      t.mat.opacity = t.life / t.maxLife;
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
