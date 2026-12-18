import * as THREE from 'three';

const _dummy = new THREE.Object3D();

export interface PortCraneRig {
  trolleyGroup: THREE.Group;
  cableL: THREE.Mesh;
  cableR: THREE.Mesh;
  spreaderGroup: THREE.Group;
}

interface TowerCraneRig {
  jibPivot: THREE.Group;
  trolley: THREE.Group;
  cable: THREE.Mesh;
  hook: THREE.Group;
  beaconMat: THREE.MeshBasicMaterial;
  phase: number;
}

interface EscalatorRig {
  steps: THREE.Mesh[];
  riseY: number;
  runZ: number;
  dir: 1 | -1; // 1 = going up (+Z -> riseY), -1 = going down
  phase: number;
}

interface SteamPuff {
  originX: number;
  originY: number;
  originZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface WashRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  active: boolean;
  isWater: boolean;
}

export interface RoofLadderDef {
  id: string;
  label: string;
  x: number;
  z: number;
  baseY: number;
  topY: number;
  facingHeading: number; // player faces ladder wall while climbing (towards deck)
  exitX: number;
  exitZ: number;
  deck: { minX: number; maxX: number; minZ: number; maxZ: number; y: number };
}

export interface CityMotionUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isInMall: boolean;
  isNightOrDusk: boolean;
  isRaining: boolean;
  aircraftX: number;
  aircraftY: number;
  aircraftZ: number;
  aircraftAltitude: number;
  isRotorAircraft: boolean;
  isOverWater: boolean;
}

/**
 * Adds constant ambient motion & climbable verticality to the 3D Bharat city:
 * - Helicopter rotor-wash dust rings & concentric water ripples below low-flying choppers.
 * - Animated Vice Port gantry cranes (sliding trolley, hoisting cables, swaying cargo container)
 *   plus 2 tall slewing high-rise construction tower cranes with blinking beacons.
 * - Rising wispy steam puffs from roadside chai/dhaba & street-food stalls.
 * - Real moving 3D escalators at both elevated Metro stations and inside Vice Mall Atrium.
 * - 5 climbable yellow-steel roof access ladders with walkable elevated decks.
 */
export class CityMotionExtras {
  public readonly worldGroup = new THREE.Group();
  public readonly mallGroup = new THREE.Group();
  public readonly fxGroup = new THREE.Group();
  public readonly ladders: RoofLadderDef[] = [];

  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly portCranes: Array<{ rig: PortCraneRig; phase: number }> = [];
  private readonly towerCranes: TowerCraneRig[] = [];
  private readonly outdoorEscalators: EscalatorRig[] = [];
  private readonly mallEscalators: EscalatorRig[] = [];

  private readonly steamMesh: THREE.InstancedMesh;
  private readonly steamMat: THREE.MeshBasicMaterial;
  private readonly steams: SteamPuff[] = [];

  private readonly washRings: WashRing[] = [];
  private washAccum = 0;

  constructor(
    mainWorldGroup: THREE.Group,
    mallInteriorGroup: THREE.Group | null,
    scene: THREE.Scene,
    portCraneObjects: THREE.Group[],
    steamOrigins: Array<{ x: number; y: number; z: number }>,
  ) {
    this.worldGroup.name = 'CityMotionWorld';
    this.mallGroup.name = 'CityMotionMall';
    this.fxGroup.name = 'CityMotionFx';

    const track = <T extends { dispose: () => void }>(res: T): T => {
      this.disposables.push(res);
      return res;
    };

    // 1. Register animated port gantry cranes created in models.ts
    portCraneObjects.forEach((obj, idx) => {
      const rig = obj.userData.craneRig as PortCraneRig | undefined;
      if (rig) this.portCranes.push({ rig, phase: idx * 2.3 });
    });

    // 2. Build 2 tall slewing construction tower cranes (placed clear of main road grid)
    const yellowMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.45 }));
    const darkSteel = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.65 }));
    const concreteMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }));
    const loadMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 }));

    const towerSpots: Array<[number, number, number]> = [
      [22, -52, 0.2],
      [-52, 52, 2.6],
    ];
    for (const [tx, tz, phase] of towerSpots) {
      const g = new THREE.Group();
      g.position.set(tx, 0, tz);
      const base = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.0, 2.6)), concreteMat);
      base.position.y = 0.5;
      const mast = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 29, 1.15)), yellowMat);
      mast.position.y = 15;
      g.add(base, mast);

      const jibPivot = new THREE.Group();
      jibPivot.position.y = 29.8;
      const apex = new THREE.Mesh(track(new THREE.ConeGeometry(0.95, 3.6, 4)), yellowMat);
      apex.rotation.y = Math.PI / 4;
      apex.position.y = 2.0;
      const jib = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 1.0, 22)), yellowMat);
      jib.position.set(0, 0.2, 6.2);
      const counter = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 1.4, 3.2)), concreteMat);
      counter.position.set(0, 0.2, -5.6);
      const cab = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 1.5, 1.5)), darkSteel);
      cab.position.set(1.1, -0.6, 1.2);
      const beaconMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 8, 8)), beaconMat);
      beacon.position.y = 4.05;
      jibPivot.add(apex, jib, counter, cab, beacon);

      const trolley = new THREE.Group();
      trolley.position.set(0, -0.35, 10);
      trolley.add(new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.35, 1.2)), darkSteel));
      const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 5)), darkSteel);
      const hook = new THREE.Group();
      hook.add(new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.9, 2.2)), loadMat));
      trolley.add(cable, hook);
      jibPivot.add(trolley);

      g.add(jibPivot);
      this.worldGroup.add(g);
      this.towerCranes.push({ jibPivot, trolley, cable, hook, beaconMat, phase });
    }

    // 3. Moving 3D escalators helper
    const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.82 }));
    const stepMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.72 }));
    const glassMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const buildEscalator = (
      riseY: number,
      runZ: number,
      width: number,
      dir: 1 | -1,
      accentHex: number,
      stepCount: number,
    ): { group: THREE.Group; rig: EscalatorRig } => {
      const group = new THREE.Group();
      const diag = Math.hypot(riseY, runZ);
      const pitch = Math.atan2(riseY, runZ);
      const accentMat = track(new THREE.MeshBasicMaterial({ color: accentHex }));

      const truss = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.24, 0.45, diag)), darkSteel);
      truss.position.set(0, riseY * 0.5 - 0.28, runZ * 0.5);
      truss.rotation.x = -pitch;
      group.add(truss);

      for (const sx of [-width * 0.5 - 0.08, width * 0.5 + 0.08]) {
        const bal = new THREE.Mesh(track(new THREE.PlaneGeometry(diag, 0.92)), glassMat);
        bal.position.set(sx, riseY * 0.5 + 0.48, runZ * 0.5);
        bal.rotation.y = Math.PI / 2;
        bal.rotation.x = 0;
        // Align glass panel along slope
        const holder = new THREE.Group();
        holder.position.set(sx, riseY * 0.5 + 0.46, runZ * 0.5);
        holder.rotation.x = -pitch;
        const pane = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.88, diag)), glassMat);
        const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.08, diag + 0.3)), darkSteel);
        rail.position.y = 0.46;
        const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.05, diag)), accentMat);
        strip.position.y = -0.32;
        holder.add(pane, rail, strip);
        group.add(holder);
        void bal;
      }

      const stepGeo = track(new THREE.BoxGeometry(width - 0.06, 0.14, (runZ / stepCount) * 0.86));
      const steps: THREE.Mesh[] = [];
      for (let i = 0; i < stepCount; i++) {
        const sm = new THREE.Mesh(stepGeo, i % 4 === 0 ? chromeMat : stepMat);
        group.add(sm);
        steps.push(sm);
      }
      return { group, rig: { steps, riseY, runZ, dir, phase: 0 } };
    };

    // Metro station moving escalators (East Central & Wynwood West)
    for (const [mx, mz, dir] of [
      [62.2, 1.9, 1],
      [62.2, 3.3, -1],
      [-62.2, -1.9, 1],
      [-62.2, -3.3, -1],
    ] as const) {
      const esc = buildEscalator(9.4, 9.2, 1.05, dir, 0x38bdf8, 16);
      esc.group.position.set(mx, 0, mz > 0 ? 11.2 : -11.2);
      esc.group.position.x = mx + (mz > 0 ? (dir === 1 ? -0.6 : 0.65) : dir === 1 ? -0.6 : 0.65);
      esc.group.rotation.y = mz > 0 ? Math.PI : 0;
      this.worldGroup.add(esc.group);
      this.outdoorEscalators.push(esc.rig);
    }

    // Vice Mall Atrium neon moving escalators + upper glass mezzanine balcony
    if (mallInteriorGroup) {
      const mezz = new THREE.Mesh(
        track(new THREE.BoxGeometry(27.2, 0.32, 3.4)),
        track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.45 })),
      );
      mezz.position.set(0, 4.1, -10.1);
      const mezzRail = new THREE.Mesh(track(new THREE.BoxGeometry(27.2, 0.85, 0.08)), glassMat);
      mezzRail.position.set(0, 4.65, -8.45);
      this.mallGroup.add(mezz, mezzRail);

      for (const [ex, dir] of [
        [-5.8, 1],
        [5.8, -1],
      ] as const) {
        const esc = buildEscalator(4.1, 6.2, 1.35, dir, 0xf43f5e, 14);
        esc.group.position.set(ex, 0, -2.2);
        esc.group.rotation.y = Math.PI;
        this.mallGroup.add(esc.group);
        this.mallEscalators.push(esc.rig);
      }
      mallInteriorGroup.add(this.mallGroup);
    }

    // 4. Roadside Chai/Dhaba rising wispy steam puffs (InstancedMesh, 48 puffs)
    const steamCount = 48;
    const steamGeo = track(new THREE.SphereGeometry(0.24, 6, 5));
    this.steamMat = track(
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.24, depthWrite: false }),
    );
    this.steamMesh = new THREE.InstancedMesh(steamGeo, this.steamMat, steamCount);
    this.steamMesh.frustumCulled = false;
    this.steamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const origins = steamOrigins.length > 0 ? steamOrigins : [{ x: -20, y: 1.5, z: 23 }];
    for (let i = 0; i < steamCount; i++) {
      const o = origins[i % origins.length];
      this.steams.push({
        originX: o.x,
        originY: o.y,
        originZ: o.z,
        x: o.x,
        y: o.y,
        z: o.z,
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.65 + Math.random() * 0.45,
        vz: (Math.random() - 0.5) * 0.22,
        life: (i / steamCount) * 2.8,
        maxLife: 2.2 + Math.random() * 1.4,
      });
    }
    this.worldGroup.add(this.steamMesh);

    // 5. Helicopter rotor-wash expanding dust / water ripple rings (pooled 10 rings)
    const ringGeo = track(new THREE.RingGeometry(1.1, 1.95, 22));
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const mat = track(
        new THREE.MeshBasicMaterial({
          color: 0xd6d3d1,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      const m = new THREE.Mesh(ringGeo, mat);
      m.visible = false;
      this.fxGroup.add(m);
      this.washRings.push({ mesh: m, life: 0, maxLife: 0.85, active: false, isWater: false });
    }

    // 6. Climbable vertical roof access ladders + steel port lookout tower
    const towerDeckY = 11.4;
    const wt = new THREE.Group();
    wt.position.set(92.5, 0, 108);
    for (const lx of [-2.0, 2.0]) {
      for (const lz of [-2.0, 2.0]) {
        const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, towerDeckY, 0.28)), darkSteel);
        leg.position.set(lx, towerDeckY * 0.5, lz);
        wt.add(leg);
      }
    }
    const wtPlat = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.3, 4.8)), darkSteel);
    wtPlat.position.y = towerDeckY;
    wt.add(wtPlat);
    this.worldGroup.add(wt);

    this.ladders = [
      {
        id: 'ladder_metro_east',
        label: 'Climb to East Metro Deck',
        x: 64.15,
        z: -0.9,
        baseY: 0,
        topY: 9.6,
        facingHeading: -Math.PI / 2,
        exitX: 61.6,
        exitZ: -0.9,
        deck: { minX: 59.8, maxX: 64.2, minZ: -3.2, maxZ: 3.2, y: 9.6 },
      },
      {
        id: 'ladder_metro_west',
        label: 'Climb to West Metro Deck',
        x: -64.15,
        z: 0.9,
        baseY: 0,
        topY: 9.6,
        facingHeading: Math.PI / 2,
        exitX: -61.6,
        exitZ: 0.9,
        deck: { minX: -64.2, maxX: -59.8, minZ: -3.2, maxZ: 3.2, y: 9.6 },
      },
      {
        id: 'ladder_bollywood',
        label: 'Climb Bollywood Studio Roof',
        x: -96.55,
        z: -24,
        baseY: 0,
        topY: 8.1,
        facingHeading: -Math.PI / 2,
        exitX: -99.2,
        exitZ: -24,
        deck: { minX: -115, maxX: -97, minZ: -34, maxZ: -14, y: 8.1 },
      },
      {
        id: 'ladder_dhaba',
        label: 'Climb Dhaba Terrace',
        x: -100.55,
        z: -44,
        baseY: 0,
        topY: 5.0,
        facingHeading: -Math.PI / 2,
        exitX: -103.0,
        exitZ: -44,
        deck: { minX: -110.5, maxX: -101, minZ: -50, maxZ: -38, y: 5.0 },
      },
      {
        id: 'ladder_port_tower',
        label: 'Climb Harbor Watchtower',
        x: 92.5,
        z: 105.45,
        baseY: 0,
        topY: towerDeckY + 0.15,
        facingHeading: 0,
        exitX: 92.5,
        exitZ: 107.8,
        deck: { minX: 90.0, maxX: 95.0, minZ: 105.5, maxZ: 110.5, y: towerDeckY + 0.15 },
      },
    ];

    const railGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6));
    const rungGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6));
    rungGeo.rotateZ(Math.PI / 2);
    const glowMat = track(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    for (const lad of this.ladders) {
      const h = lad.topY - lad.baseY;
      const lg = new THREE.Group();
      lg.position.set(lad.x, lad.baseY, lad.z);
      lg.rotation.y = lad.facingHeading;
      for (const rx of [-0.3, 0.3]) {
        const rail = new THREE.Mesh(railGeo, yellowMat);
        rail.scale.y = h + 0.65;
        rail.position.set(rx, (h + 0.65) * 0.5, 0.12);
        lg.add(rail);
      }
      const rungs = Math.floor(h / 0.42);
      for (let r = 1; r <= rungs; r++) {
        const rung = new THREE.Mesh(rungGeo, chromeMat);
        rung.position.set(0, r * 0.42, 0.12);
        lg.add(rung);
      }
      const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.08, 0.08)), glowMat);
      topBar.position.set(0, h + 0.65, 0.12);
      lg.add(topBar);
      this.worldGroup.add(lg);
    }

    mainWorldGroup.add(this.worldGroup);
    scene.add(this.fxGroup);
  }

  public getDeckHeight(x: number, z: number): number | null {
    for (let i = 0; i < this.ladders.length; i++) {
      const d = this.ladders[i].deck;
      if (x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ) {
        return d.y;
      }
    }
    return null;
  }

  public findNearbyLadder(x: number, y: number, z: number): RoofLadderDef | null {
    for (let i = 0; i < this.ladders.length; i++) {
      const lad = this.ladders[i];
      const dist = Math.hypot(x - lad.x, z - lad.z);
      if (dist < 1.85 && y <= lad.topY + 1.0 && y >= lad.baseY - 0.8) {
        return lad;
      }
    }
    return null;
  }

  private updateEscalators(list: EscalatorRig[], dt: number): void {
    for (const esc of list) {
      esc.phase = (esc.phase + dt * 0.95 * esc.dir) % 1;
      if (esc.phase < 0) esc.phase += 1;
      const n = esc.steps.length;
      for (let i = 0; i < n; i++) {
        const t = (i / n + esc.phase) % 1;
        esc.steps[i].position.set(0, t * esc.riseY + 0.08, t * esc.runZ);
      }
    }
  }

  /** Returns normalized rotor-wash intensity (0..1) for subtle camera shimmer. */
  public update(input: CityMotionUpdateInput): number {
    const dt = Math.min(0.05, Math.max(0.001, input.dt));

    if (input.isMainOutdoor) {
      // Animate port gantry cranes (sliding trolley, hoisting spreader, swaying container)
      for (const pc of this.portCranes) {
        const t = input.elapsed * 0.28 + pc.phase;
        const slideZ = 1.5 + Math.sin(t) * 10.2;
        const drop = 4.2 + (Math.sin(t * 1.7 + 0.8) * 0.5 + 0.5) * 6.8;
        pc.rig.trolleyGroup.position.set(0, 17.9, slideZ);
        pc.rig.cableL.scale.y = drop;
        pc.rig.cableL.position.y = -drop * 0.5;
        pc.rig.cableR.scale.y = drop;
        pc.rig.cableR.position.y = -drop * 0.5;
        pc.rig.spreaderGroup.position.y = -drop;
        pc.rig.spreaderGroup.rotation.x = Math.cos(t * 2.1) * 0.045;
      }

      // Animate tall construction tower cranes
      const blink = Math.floor(input.elapsed * 1.8) % 2 === 0;
      for (const tc of this.towerCranes) {
        const t = input.elapsed * 0.14 + tc.phase;
        tc.jibPivot.rotation.y = Math.sin(t) * 1.45;
        const tz = 6.5 + (Math.sin(t * 1.9) * 0.5 + 0.5) * 8.5;
        const drop = 5.0 + (Math.cos(t * 2.4) * 0.5 + 0.5) * 9.5;
        tc.trolley.position.z = tz;
        tc.cable.scale.y = drop;
        tc.cable.position.y = -drop * 0.5;
        tc.hook.position.y = -drop;
        tc.hook.rotation.y = Math.sin(t * 3.1) * 0.35;
        tc.beaconMat.color.setHex(blink ? 0xef4444 : 0x450a0a);
      }

      // Metro escalators
      this.updateEscalators(this.outdoorEscalators, dt);

      // Roadside chai/dhaba steam puffs
      this.steamMat.opacity = input.isNightOrDusk || input.isRaining ? 0.34 : 0.2;
      for (let i = 0; i < this.steams.length; i++) {
        const s = this.steams[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.life = 0;
          s.x = s.originX + (Math.random() - 0.5) * 0.7;
          s.y = s.originY;
          s.z = s.originZ + (Math.random() - 0.5) * 0.7;
        }
        const u = s.life / s.maxLife;
        s.x += (s.vx + Math.sin(input.elapsed * 1.8 + i) * 0.18) * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        const sc = (0.55 + u * 2.2) * (1 - u * 0.78);
        _dummy.position.set(s.x, s.y, s.z);
        _dummy.scale.setScalar(Math.max(0.01, sc));
        _dummy.updateMatrix();
        this.steamMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.steamMesh.instanceMatrix.needsUpdate = true;
    }

    if (input.isInMall) {
      this.updateEscalators(this.mallEscalators, dt);
    }

    // Helicopter rotor-wash dust / water rings
    let washIntensity = 0;
    if (input.isRotorAircraft && input.aircraftAltitude >= 0 && input.aircraftAltitude < 19) {
      washIntensity = THREE.MathUtils.clamp(1 - input.aircraftAltitude / 19, 0, 1);
      this.washAccum += dt * (4 + washIntensity * 9);
      if (this.washAccum >= 1) {
        this.washAccum -= 1;
        const slot = this.washRings.find((r) => !r.active) ?? this.washRings[0];
        slot.active = true;
        slot.life = 0;
        slot.maxLife = 0.65 + (1 - washIntensity) * 0.3;
        slot.isWater = input.isOverWater;
        const groundY = input.aircraftY - input.aircraftAltitude;
        slot.mesh.position.set(input.aircraftX, groundY + 0.14, input.aircraftZ);
        slot.mesh.scale.setScalar(0.55);
        slot.mesh.visible = true;
        (slot.mesh.material as THREE.MeshBasicMaterial).color.setHex(input.isOverWater ? 0xe0f2fe : 0xd6d3d1);
      }
    }
    for (const r of this.washRings) {
      if (!r.active) continue;
      r.life += dt;
      if (r.life >= r.maxLife) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const u = r.life / r.maxLife;
      const sc = 0.7 + u * 5.8;
      r.mesh.scale.setScalar(sc);
      r.mesh.rotation.z += dt * (r.isWater ? 0.5 : 3.2);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * (r.isWater ? 0.42 : 0.34);
    }

    return washIntensity;
  }

  public dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.worldGroup.removeFromParent();
    this.mallGroup.removeFromParent();
    this.fxGroup.removeFromParent();
  }
}
