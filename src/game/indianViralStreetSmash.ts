import * as THREE from 'three';
import { gameAudio } from './audio';
import type { BharatPhysicsDestructionEngine } from './bharatPhysicsDestruction';
import type { WorldVehicle } from './world';

export type StreetCartKind = 'chai_tapri' | 'pani_puri' | 'fruit_thela';

export interface SmashableThela {
  id: string;
  kind: StreetCartKind;
  x: number;
  y: number;
  z: number;
  heading: number;
  group: THREE.Group;
  broken: boolean;
  respawnTimer: number;
}

export interface PoliceBarricade {
  id: string;
  x: number;
  y: number;
  z: number;
  heading: number;
  group: THREE.Group;
  hasSpikes: boolean;
  broken: boolean;
  respawnTimer: number;
}

interface FlyingItem {
  active: boolean;
  type: 'puri' | 'chai_pot' | 'watermelon' | 'glass' | 'wood_shard' | 'pipe';
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  avx: number;
  avy: number;
  avz: number;
  life: number;
  maxLife: number;
  scale: number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _zero = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * Indian Viral Street Smash System:
 * - Smashable Chai Tapris, Golgappa / Pani-Puri stalls & Fruit Thelas with flying item scatter
 * - Dynamic Police Scorpio Roadblocks & Spike Strips with splintering physics & PIT maneuvers
 * - Stray holy cows reacting to vehicle horns with moos, head turns & sidewalk strolls
 */
export class IndianViralStreetSmashSystem {
  public readonly root = new THREE.Group();
  public readonly thelas: SmashableThela[] = [];
  public readonly barricades: PoliceBarricade[] = [];
  private readonly getSurfaceHeight: (x: number, z: number) => number;

  // Flying Prop Pools (Instanced Meshes)
  private readonly puriMesh: THREE.InstancedMesh;
  private readonly fruitMesh: THREE.InstancedMesh;
  private readonly debrisMesh: THREE.InstancedMesh;
  private readonly flyingItems: FlyingItem[] = [];
  private itemCursor = 0;
  private prevPuriCount = 0;
  private prevFruitCount = 0;
  private prevDebrisCount = 0;
  private disposed = false;

  // Stray Cows
  public readonly cows: Array<{
    group: THREE.Group;
    headGroup: THREE.Group;
    x: number;
    z: number;
    heading: number;
    walking: boolean;
    walkTimer: number;
    headTilt: number;
  }> = [];

  constructor(getSurfaceHeight: (x: number, z: number) => number) {
    this.root.name = 'IndianViralStreetSmashSystem';
    this.getSurfaceHeight = getSurfaceHeight;

    // 1. Build Thela Locations
    const thelaSpots: Array<{ id: string; kind: StreetCartKind; x: number; z: number; heading: number }> = [
      { id: 'chai_1', kind: 'chai_tapri', x: 26, z: -18, heading: 0.4 },
      { id: 'pani_1', kind: 'pani_puri', x: 32, z: -14, heading: -0.2 },
      { id: 'fruit_1', kind: 'fruit_thela', x: 21, z: -22, heading: 0.1 },
      { id: 'chai_2', kind: 'chai_tapri', x: -55, z: 38, heading: Math.PI * 0.5 },
      { id: 'pani_2', kind: 'pani_puri', x: -62, z: 42, heading: Math.PI * 0.5 },
      { id: 'fruit_2', kind: 'fruit_thela', x: 78, z: 12, heading: 1.2 },
      { id: 'chai_3', kind: 'chai_tapri', x: 104, z: -28, heading: -1.4 },
      { id: 'pani_3', kind: 'pani_puri', x: -35, z: 75, heading: 0.8 },
      { id: 'fruit_3', kind: 'fruit_thela', x: -72, z: -45, heading: -0.5 },
    ];

    for (const spot of thelaSpots) {
      const g = this.buildThelaModel(spot.kind);
      const gy = this.getSurfaceHeight(spot.x, spot.z);
      g.position.set(spot.x, gy, spot.z);
      g.rotation.y = spot.heading;
      this.root.add(g);
      this.thelas.push({
        id: spot.id,
        kind: spot.kind,
        x: spot.x,
        y: gy,
        z: spot.z,
        heading: spot.heading,
        group: g,
        broken: false,
        respawnTimer: 0,
      });
    }

    // 2. Build Police Barricades & Roadblocks
    const barricadeSpots: Array<{ id: string; x: number; z: number; heading: number; hasSpikes: boolean }> = [
      { id: 'barr_1', x: 48, z: -8, heading: Math.PI / 2, hasSpikes: true },
      { id: 'barr_2', x: 48, z: -12, heading: Math.PI / 2, hasSpikes: false },
      { id: 'barr_3', x: -22, z: 45, heading: 0, hasSpikes: true },
      { id: 'barr_4', x: 92, z: 28, heading: -Math.PI / 2, hasSpikes: false },
      { id: 'barr_5', x: -80, z: 10, heading: 0, hasSpikes: true },
    ];

    for (const b of barricadeSpots) {
      const g = this.buildBarricadeModel(b.hasSpikes);
      const gy = this.getSurfaceHeight(b.x, b.z);
      g.position.set(b.x, gy, b.z);
      g.rotation.y = b.heading;
      this.root.add(g);
      this.barricades.push({
        id: b.id,
        x: b.x,
        y: gy,
        z: b.z,
        heading: b.heading,
        group: g,
        hasSpikes: b.hasSpikes,
        broken: false,
        respawnTimer: 0,
      });
    }

    // 3. Build Stray Holy Cows
    const cowSpots = [
      { x: 38, z: -10, heading: 0.8 },
      { x: -48, z: 52, heading: -1.2 },
      { x: 82, z: -35, heading: 2.1 },
    ];
    for (const c of cowSpots) {
      const { group, headGroup } = this.buildCowModel();
      const gy = this.getSurfaceHeight(c.x, c.z);
      group.position.set(c.x, gy, c.z);
      group.rotation.y = c.heading;
      this.root.add(group);
      this.cows.push({
        group,
        headGroup,
        x: c.x,
        z: c.z,
        heading: c.heading,
        walking: false,
        walkTimer: 0,
        headTilt: 0,
      });
    }

    // 4. Instanced Puri Items (64 max)
    const puriGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.04, 8);
    const puriMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.82,
      metalness: 0.05,
    });
    this.puriMesh = new THREE.InstancedMesh(puriGeo, puriMat, 64);
    this.puriMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 64; i++) {
      this.puriMesh.setMatrixAt(i, _zero);
    }
    this.puriMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.puriMesh);

    // 5. Instanced Fruit Items (Watermelons / Mangoes, 64 max)
    const fruitGeo = new THREE.SphereGeometry(0.22, 7, 7);
    const fruitMat = new THREE.MeshStandardMaterial({
      color: 0x166534, // Watermelon rind green
      roughness: 0.45,
      metalness: 0.1,
    });
    this.fruitMesh = new THREE.InstancedMesh(fruitGeo, fruitMat, 64);
    this.fruitMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 64; i++) {
      this.fruitMesh.setMatrixAt(i, _zero);
    }
    this.fruitMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.fruitMesh);

    // 6. Instanced Wood & Metal Barricade Debris (96 max)
    const debrisGeo = new THREE.BoxGeometry(0.12, 0.08, 0.75);
    const debrisMat = new THREE.MeshStandardMaterial({
      color: 0xb45309, // Wood / rust
      roughness: 0.88,
      metalness: 0.2,
    });
    this.debrisMesh = new THREE.InstancedMesh(debrisGeo, debrisMat, 96);
    this.debrisMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 96; i++) {
      this.debrisMesh.setMatrixAt(i, _zero);
      this.flyingItems.push({
        active: false,
        type: 'wood_shard',
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        avx: 0,
        avy: 0,
        avz: 0,
        life: 0,
        maxLife: 1.5,
        scale: 1,
      });
    }
    this.debrisMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.debrisMesh);
  }

  private buildThelaModel(kind: StreetCartKind): THREE.Group {
    const g = new THREE.Group();
    // 4 Wooden legs & flat top
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.85 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 1.1), woodMat);
    top.position.y = 0.85;
    g.add(top);

    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6);
    const legOffsets = [
      [-0.8, 0.42, -0.45],
      [0.8, 0.42, -0.45],
      [-0.8, 0.42, 0.45],
      [0.8, 0.42, 0.45],
    ];
    for (const [lx, ly, lz] of legOffsets) {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(lx, ly, lz);
      g.add(leg);
    }

    if (kind === 'chai_tapri') {
      // Blue tarp canopy + poles
      const tarpMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 });
      const tarp = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 1.4), tarpMat);
      tarp.position.y = 2.15;
      g.add(tarp);
      // Brass Chai Kettle
      const kettleMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.22 });
      const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.38, 8), kettleMat);
      kettle.position.set(0.2, 1.08, 0);
      g.add(kettle);
      // Glasses tray
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.65 });
      const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.45), glassMat);
      glasses.position.set(-0.4, 0.95, 0.1);
      g.add(glasses);
    } else if (kind === 'pani_puri') {
      // Steel pot with green water & puri showcase
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.15 });
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.45, 10), steelMat);
      pot.position.set(0.35, 1.1, 0);
      g.add(pot);
      // Spicy green water surface
      const waterMat = new THREE.MeshBasicMaterial({ color: 0x15803d });
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.26, 8), waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.set(0.35, 1.33, 0);
      g.add(water);
      // Glass box dome filled with puris
      const glassBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.55, 0.65),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, transparent: true, opacity: 0.5 }),
      );
      glassBox.position.set(-0.4, 1.18, 0);
      g.add(glassBox);
    } else {
      // Fruit Thela with watermelon pyramid
      const melonMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.45 });
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 7), melonMat);
        m.position.set(-0.4 + (i % 3) * 0.35, 0.98 + Math.floor(i / 3) * 0.22, (i % 2) * 0.2 - 0.1);
        g.add(m);
      }
    }

    return g;
  }

  private buildBarricadeModel(hasSpikes: boolean): THREE.Group {
    const g = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.6, roughness: 0.4 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

    // 2 upright posts & crossbeam
    const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.25, 6);
    const leftP = new THREE.Mesh(postGeo, frameMat);
    leftP.position.set(-1.1, 0.62, 0);
    const rightP = new THREE.Mesh(postGeo, frameMat);
    rightP.position.set(1.1, 0.62, 0);
    g.add(leftP, rightP);

    // Board with police stripes
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.42, 0.08), stripeMat);
    board.position.set(0, 0.85, 0);
    g.add(board);
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.44, 0.09), whiteMat);
    stripe1.position.set(-0.55, 0.85, 0);
    const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.44, 0.09), whiteMat);
    stripe2.position.set(0.55, 0.85, 0);
    g.add(stripe1, stripe2);

    // Spike strip across the front base
    if (hasSpikes) {
      const spikeBed = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.05, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.85 }),
      );
      spikeBed.position.set(0, 0.03, 0.4);
      g.add(spikeBed);
      const spikeGeo = new THREE.ConeGeometry(0.03, 0.14, 4);
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95 });
      for (let i = 0; i < 9; i++) {
        const spike = new THREE.Mesh(spikeGeo, steelMat);
        spike.position.set(-1.0 + i * 0.25, 0.1, 0.4);
        g.add(spike);
      }
    }

    return g;
  }

  private buildCowModel(): { group: THREE.Group; headGroup: THREE.Group } {
    const group = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });

    // Torso & Hump
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 2.1), whiteMat);
    body.position.y = 1.1;
    group.add(body);
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.38, 7, 7), whiteMat);
    hump.position.set(0, 1.62, 0.45);
    group.add(hump);

    // 4 legs
    const legGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.85, 6);
    const legOffsets = [
      [-0.42, 0.42, -0.75],
      [0.42, 0.42, -0.75],
      [-0.42, 0.42, 0.75],
      [0.42, 0.42, 0.75],
    ];
    for (const [lx, ly, lz] of legOffsets) {
      const leg = new THREE.Mesh(legGeo, whiteMat);
      leg.position.set(lx, ly, lz);
      group.add(leg);
    }

    // Head pivot
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.45, 1.15);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.75), whiteMat);
    head.position.set(0, 0, 0.2);
    headGroup.add(head);

    // Horns
    const hornGeo = new THREE.ConeGeometry(0.04, 0.35, 5);
    const leftHorn = new THREE.Mesh(hornGeo, darkMat);
    leftHorn.position.set(-0.24, 0.32, 0.1);
    leftHorn.rotation.z = 0.4;
    const rightHorn = new THREE.Mesh(hornGeo, darkMat);
    rightHorn.position.set(0.24, 0.32, 0.1);
    rightHorn.rotation.z = -0.4;
    headGroup.add(leftHorn, rightHorn);

    group.add(headGroup);
    return { group, headGroup };
  }

  /**
   * Smash a thela and scatter flying props into the air.
   */
  public smashThela(
    thela: SmashableThela,
    hitDirX: number,
    hitDirZ: number,
    hitSpeed: number,
  ): { reward: number; label: string } {
    if (thela.broken) return { reward: 0, label: '' };
    thela.broken = true;
    thela.respawnTimer = 45; // 45 seconds respawn
    thela.group.visible = false;

    let reward = 350;
    let label = 'Chai Tapri Smash! +$350';

    if (thela.kind === 'pani_puri') {
      reward = 450;
      label = 'Golgappa Explosion! +$450';
      gameAudio.playPuriCrunch();
      gameAudio.playWaterSplash(0.8);
      // Spawn flying puris
      for (let i = 0; i < 18; i++) {
        this.spawnFlyingItem('puri', thela.x, thela.y + 0.9, thela.z, hitDirX, hitDirZ, hitSpeed);
      }
    } else if (thela.kind === 'fruit_thela') {
      reward = 400;
      label = 'Fruit Thela Rampage! +$400';
      gameAudio.playBumpThump(0.85);
      for (let i = 0; i < 16; i++) {
        this.spawnFlyingItem('watermelon', thela.x, thela.y + 0.9, thela.z, hitDirX, hitDirZ, hitSpeed);
      }
    } else {
      gameAudio.playMetalCrunch(0.85);
      gameAudio.playGlassShatter(0.65);
    }

    // Spawn flying wood planks & debris
    for (let i = 0; i < 14; i++) {
      this.spawnFlyingItem('wood_shard', thela.x, thela.y + 0.6, thela.z, hitDirX, hitDirZ, hitSpeed);
    }

    return { reward, label };
  }

  /**
   * Smash a police barricade.
   */
  public smashBarricade(barricade: PoliceBarricade, hitDirX: number, hitDirZ: number, hitSpeed: number): void {
    if (barricade.broken) return;
    barricade.broken = true;
    barricade.respawnTimer = 60;
    barricade.group.visible = false;

    gameAudio.playMetalCrunch(1.1);
    for (let i = 0; i < 16; i++) {
      this.spawnFlyingItem('wood_shard', barricade.x, barricade.y + 0.8, barricade.z, hitDirX, hitDirZ, hitSpeed);
    }
  }

  private spawnFlyingItem(
    type: FlyingItem['type'],
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    speed: number,
  ): void {
    const item = this.flyingItems[this.itemCursor];
    this.itemCursor = (this.itemCursor + 1) % this.flyingItems.length;
    item.active = true;
    item.type = type;
    item.x = x + (Math.random() - 0.5) * 0.6;
    item.y = y + Math.random() * 0.4;
    item.z = z + (Math.random() - 0.5) * 0.6;
    const spread = (Math.random() - 0.5) * 1.8;
    const launchSpd = Math.max(5.5, speed * (0.45 + Math.random() * 0.4));
    item.vx = (dirX * 0.7 + spread * 0.3) * launchSpd;
    item.vy = 3.5 + Math.random() * 6.0;
    item.vz = (dirZ * 0.7 + spread * 0.3) * launchSpd;
    item.rx = Math.random() * Math.PI;
    item.ry = Math.random() * Math.PI;
    item.rz = Math.random() * Math.PI;
    item.avx = (Math.random() - 0.5) * 12;
    item.avy = (Math.random() - 0.5) * 12;
    item.avz = (Math.random() - 0.5) * 12;
    item.life = 0;
    item.maxLife = 1.4 + Math.random() * 0.8;
    item.scale = type === 'puri' ? 0.85 : 1.0;
  }

  /**
   * React holy cows when player honks their vehicle horn nearby.
   */
  public triggerCowHornReaction(playerX: number, playerZ: number): void {
    for (const c of this.cows) {
      const dx = c.x - playerX;
      const dz = c.z - playerZ;
      if (dx * dx + dz * dz < 18 * 18) {
        c.walking = true;
        c.walkTimer = 4.5;
        c.headTilt = 0.45;
        gameAudio.playCowMoo();
        break;
      }
    }
  }

  /**
   * Update all street smash physics, flying props, barricade collisions & cow animations.
   */
  public update(
    dt: number,
    playerVehicle: WorldVehicle | null,
    bharatPhysics: BharatPhysicsDestructionEngine,
  ): { chaosToast: string | null; chaosScore: number } {
    let chaosToast: string | null = null;
    let chaosScore = 0;

    // 0. Always tick respawn timers (even when player is stopped or on foot!)
    for (const thela of this.thelas) {
      if (thela.broken) {
        thela.respawnTimer -= dt;
        if (thela.respawnTimer <= 0) {
          thela.broken = false;
          thela.group.visible = true;
        }
      }
    }
    for (const b of this.barricades) {
      if (b.broken) {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) {
          b.broken = false;
          b.group.visible = true;
        }
      }
    }

    // 1. Check Player Vehicle collisions with Thelas & Barricades
    if (playerVehicle && Math.abs(playerVehicle.speed) > 5.5) {
      const pv = playerVehicle;
      const dirX = Math.sin(pv.heading);
      const dirZ = Math.cos(pv.heading);

      for (const thela of this.thelas) {
        if (thela.broken) continue;
        const dx = pv.x - thela.x;
        const dz = pv.z - thela.z;
        if (dx * dx + dz * dz < 2.5 * 2.5) {
          const res = this.smashThela(thela, dirX, dirZ, Math.abs(pv.speed));
          if (res.reward > 0) {
            chaosToast = res.label;
            chaosScore += res.reward;
            pv.speed *= 0.82;
          }
        }
      }

      for (const b of this.barricades) {
        if (b.broken) continue;
        const dx = pv.x - b.x;
        const dz = pv.z - b.z;
        if (dx * dx + dz * dz < 2.6 * 2.6) {
          this.smashBarricade(b, dirX, dirZ, Math.abs(pv.speed));
          pv.speed *= 0.75;
          chaosToast = 'POLICE BARRICADE SMASHED! +$300';
          chaosScore += 300;
          if (b.hasSpikes) {
            bharatPhysics.triggerTireBlowout(pv, 'FL');
            bharatPhysics.triggerTireBlowout(pv, 'FR');
          }
        }
      }
    }

    // 3. Update Stray Cow Animations (clamped cleanly inside mainland)
    for (const cow of this.cows) {
      if (cow.walking) {
        cow.walkTimer -= dt;
        cow.x = THREE.MathUtils.clamp(cow.x + Math.sin(cow.heading) * dt * 0.8, -145, 225);
        cow.z = THREE.MathUtils.clamp(cow.z + Math.cos(cow.heading) * dt * 0.8, -125, 165);
        const gy = this.getSurfaceHeight(cow.x, cow.z);
        cow.group.position.set(cow.x, gy, cow.z);
        cow.headGroup.rotation.y = Math.sin(cow.walkTimer * 3.5) * 0.35;
        if (cow.walkTimer <= 0) {
          cow.walking = false;
          cow.headGroup.rotation.y = 0;
        }
      }
    }

    // 4. Update Flying Props & Instanced Meshes
    let puriCount = 0;
    let fruitCount = 0;
    let debrisCount = 0;

    for (let i = 0; i < this.flyingItems.length; i++) {
      const item = this.flyingItems[i];
      if (!item.active) continue;
      item.life += dt;
      if (item.life >= item.maxLife) {
        item.active = false;
        continue;
      }
      item.vy -= 14.0 * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.z += item.vz * dt;
      item.rx += item.avx * dt;
      item.ry += item.avy * dt;
      item.rz += item.avz * dt;

      const gy = this.getSurfaceHeight(item.x, item.z);
      if (item.y <= gy) {
        item.y = gy + 0.05;
        item.vy *= -0.32;
        item.vx *= 0.65;
        item.vz *= 0.65;
      }

      const fade = Math.max(0, 1.0 - item.life / item.maxLife);
      _p.set(item.x, item.y, item.z);
      _e.set(item.rx, item.ry, item.rz);
      _q.setFromEuler(_e);
      _s.set(item.scale * fade, item.scale * fade, item.scale * fade);
      _m.compose(_p, _q, _s);

      if (item.type === 'puri' && puriCount < 64) {
        this.puriMesh.setMatrixAt(puriCount++, _m);
      } else if (item.type === 'watermelon' && fruitCount < 64) {
        this.fruitMesh.setMatrixAt(fruitCount++, _m);
      } else if (debrisCount < 96) {
        this.debrisMesh.setMatrixAt(debrisCount++, _m);
      }
    }

    if (puriCount > 0 || this.prevPuriCount > 0) {
      for (let i = puriCount; i < this.prevPuriCount; i++) this.puriMesh.setMatrixAt(i, _zero);
      this.puriMesh.instanceMatrix.needsUpdate = true;
      this.prevPuriCount = puriCount;
    }
    if (fruitCount > 0 || this.prevFruitCount > 0) {
      for (let i = fruitCount; i < this.prevFruitCount; i++) this.fruitMesh.setMatrixAt(i, _zero);
      this.fruitMesh.instanceMatrix.needsUpdate = true;
      this.prevFruitCount = fruitCount;
    }
    if (debrisCount > 0 || this.prevDebrisCount > 0) {
      for (let i = debrisCount; i < this.prevDebrisCount; i++) this.debrisMesh.setMatrixAt(i, _zero);
      this.debrisMesh.instanceMatrix.needsUpdate = true;
      this.prevDebrisCount = debrisCount;
    }

    return { chaosToast, chaosScore };
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    this.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) geos.add(mesh.geometry);
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          for (const m of mesh.material) mats.add(m);
        } else {
          mats.add(mesh.material);
        }
      }
    });
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    this.root.clear();
    this.thelas.length = 0;
    this.barricades.length = 0;
    this.cows.length = 0;
    this.flyingItems.length = 0;
  }
}
