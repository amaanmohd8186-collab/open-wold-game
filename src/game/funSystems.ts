import * as THREE from 'three';
import type { CharacterRig } from './models';
import type { RideableKind, StateBiomeId } from './types';
import type { ColliderBox } from './world';

interface RideableInstance {
  id: string;
  kind: RideableKind;
  label: string;
  group: THREE.Group;
  body: THREE.Group;
  legs: THREE.Object3D[];
  neck?: THREE.Object3D;
  tail?: THREE.Object3D;
  wheels: THREE.Object3D[];
  glowPads: THREE.Mesh[];
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  heading: number;
  grounded: boolean;
  animPhase: number;
  trickTimer: number;
  biome: StateBiomeId;
  riderOffsetY: number;
  isBoard: boolean;
}

interface ActiveRocket {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  color: number;
  mesh: THREE.Mesh;
}

interface BurstParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  gravity: number;
  drag: number;
  color: THREE.Color;
}

interface SkyLantern {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
}

interface GulalSplat {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

export interface FunExtrasCallbacks {
  onGrappleFire: () => void;
  onFireworkLaunch: () => void;
  onFireworkBoom: () => void;
  onHoofStep: () => void;
  onBurnerFlame: () => void;
  onTrickBonus: (label: string, cash: number, respect: number) => void;
  onPopup: (msg: string, tone: 'cyan' | 'gold' | 'alert') => void;
}

const FEST_COLORS = [0xec4899, 0xfacc15, 0x22d3ee, 0x22c55e, 0xf97316, 0xa855f7, 0xf43f5e, 0x38bdf8];
const _dummy = new THREE.Object3D();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _col = new THREE.Color();

function createMountMesh(kind: RideableKind): {
  group: THREE.Group;
  body: THREE.Group;
  legs: THREE.Object3D[];
  neck?: THREE.Object3D;
  tail?: THREE.Object3D;
  wheels: THREE.Object3D[];
  glowPads: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const legs: THREE.Object3D[] = [];
  const wheels: THREE.Object3D[] = [];
  const glowPads: THREE.Mesh[] = [];
  let neck: THREE.Object3D | undefined;
  let tail: THREE.Object3D | undefined;

  if (kind === 'horse') {
    const coat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.04 });
    const mane = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const hoof = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
    const saddleMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.65 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 1.72), coat);
    torso.position.set(0, 1.24, 0);
    torso.castShadow = true;
    body.add(torso);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.72), saddleMat);
    saddle.position.set(0, 1.62, -0.05);
    body.add(saddle);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.8), goldMat);
    trim.position.set(0, 1.54, -0.05);
    body.add(trim);

    neck = new THREE.Group();
    neck.position.set(0, 1.48, 0.68);
    const neckMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.42), coat);
    neckMesh.position.set(0, 0.34, 0.18);
    neckMesh.rotation.x = 0.42;
    neck.add(neckMesh);
    const maneStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.12), mane);
    maneStrip.position.set(0, 0.42, -0.02);
    maneStrip.rotation.x = 0.42;
    neck.add(maneStrip);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.64), coat);
    head.position.set(0, 0.72, 0.48);
    head.rotation.x = 0.28;
    neck.add(head);
    for (const ex of [-0.1, 0.1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), coat);
      ear.position.set(ex, 0.96, 0.32);
      neck.add(ear);
    }
    body.add(neck);

    tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.14), mane);
    tail.position.set(0, 1.12, -0.92);
    tail.rotation.x = -0.32;
    body.add(tail);

    const legCoords: Array<[number, number]> = [
      [-0.22, 0.62],
      [0.22, 0.62],
      [-0.22, -0.62],
      [0.22, -0.62],
    ];
    for (const [lx, lz] of legCoords) {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 0.98, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 0.18), coat);
      leg.position.y = -0.44;
      leg.castShadow = true;
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.2), hoof);
      h.position.y = -0.91;
      pivot.add(leg, h);
      body.add(pivot);
      legs.push(pivot);
    }
  } else if (kind === 'camel') {
    const coat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.78 });
    const rug = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.65 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.45 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 1.85), coat);
    torso.position.set(0, 1.48, 0);
    torso.castShadow = true;
    body.add(torso);

    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), coat);
    hump.scale.set(0.85, 0.95, 1.15);
    hump.position.set(0, 2.04, -0.05);
    body.add(hump);

    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.96), rug);
    blanket.position.set(0, 1.88, -0.05);
    body.add(blanket);
    const border = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 1.0), gold);
    border.position.set(0, 1.72, -0.05);
    body.add(border);

    neck = new THREE.Group();
    neck.position.set(0, 1.68, 0.82);
    const n1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.36), coat);
    n1.position.set(0, 0.26, 0.32);
    n1.rotation.x = 0.72;
    neck.add(n1);
    const n2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.32), coat);
    n2.position.set(0, 0.76, 0.64);
    n2.rotation.x = -0.15;
    neck.add(n2);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.62), coat);
    head.position.set(0, 1.06, 0.88);
    neck.add(head);
    body.add(neck);

    for (const [lx, lz] of [[-0.26, 0.68], [0.26, 0.68], [-0.26, -0.68], [0.26, -0.68]]) {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 1.18, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.12, 0.18), coat);
      leg.position.y = -0.56;
      leg.castShadow = true;
      pivot.add(leg);
      body.add(pivot);
      legs.push(pivot);
    }
  } else if (kind === 'skateboard') {
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.48 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.95 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 1.28), deckMat);
    deck.position.y = 0.14;
    deck.castShadow = true;
    body.add(deck);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 1.12), gripMat);
    grip.position.y = 0.172;
    body.add(grip);
    const wGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.07, 8);
    wGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [[-0.18, 0.38], [0.18, 0.38], [-0.18, -0.38], [0.18, -0.38]]) {
      const w = new THREE.Mesh(wGeo, wheelMat);
      w.position.set(wx, 0.06, wz);
      body.add(w);
      wheels.push(w);
    }
  } else {
    // hoverboard
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9 });
    const padMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 1.38), deckMat);
    deck.position.y = 0.44;
    deck.castShadow = true;
    body.add(deck);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 1.42), trimMat);
    trim.position.y = 0.42;
    body.add(trim);
    for (const pz of [-0.42, 0.42]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12), padMat);
      pad.position.set(0, 0.38, pz);
      body.add(pad);
      glowPads.push(pad);
    }
  }

  return { group, body, legs, neck, tail, wheels, glowPads };
}

export class FunExtrasController {
  private scene: THREE.Scene;
  private cb: FunExtrasCallbacks;
  private root = new THREE.Group();
  private elapsed = 0;
  private currentBiome: StateBiomeId = 'main';

  // Grapple Hook
  private grappleActive = false;
  private grappleTarget = new THREE.Vector3();
  private grappleTimer = 0;
  private grappleCooldown = 0;
  private grappleRope: THREE.Mesh;
  private grappleHook: THREE.Mesh;

  // Wingsuit
  private wingsuitActive = false;
  private wingsuitGroup = new THREE.Group();

  // Diwali & Holi
  private diwaliActive = false;
  private holiActive = false;
  private autoRocketTimer = 0;
  private rockets: ActiveRocket[] = [];
  private burstPool: BurstParticle[] = [];
  private burstMesh: THREE.InstancedMesh;
  private burstCursor = 0;
  private lanterns: SkyLantern[] = [];
  private lanternMesh: THREE.InstancedMesh;
  private splats: GulalSplat[] = [];
  private splatCursor = 0;

  // Rideables
  private rides: RideableInstance[] = [];
  private activeRide: RideableInstance | null = null;
  private hoofTimer = 0;

  // Hot Air Balloon
  private balloonGroup = new THREE.Group();
  private balloonFlame: THREE.Mesh;
  private balloonActive = false;
  private balloonX = -22;
  private balloonY = 0;
  private balloonZ = 18;
  private balloonVx = 0;
  private balloonVy = 0;
  private balloonVz = 0;
  private burnerSoundTimer = 0;

  // City Mount Chiliad Ropeway (main biome only)
  private ropewayRoot = new THREE.Group();
  private ropewayCabin = new THREE.Group();
  private ropewayStart = new THREE.Vector3(-154, 1.5, -108);
  private ropewayEnd = new THREE.Vector3(-218, 28, -172);
  private ropewayT = 0.05;
  private ropewayDir: 1 | -1 = 1;
  private ropewayActive = false;

  constructor(scene: THREE.Scene, cb: FunExtrasCallbacks, mainGetHeight: (x: number, z: number) => number) {
    this.scene = scene;
    this.cb = cb;
    this.scene.add(this.root);

    // 1. Grapple Rope & Hook
    this.grappleRope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1, 6),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    this.grappleRope.visible = false;
    this.grappleHook = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.42, 6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 }),
    );
    this.grappleHook.visible = false;
    this.root.add(this.grappleRope, this.grappleHook);

    // 2. Sculpted 3D Ribbed Ram-Air Wingsuit Mesh
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xf97316,
      emissiveIntensity: 0.28,
      roughness: 0.42,
      metalness: 0.25,
    });
    const wingTrimMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.4,
    });
    const wingAccentMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.38,
      metalness: 0.2,
    });
    const makeAirfoilWing = (side: 1 | -1): THREE.Group => {
      const wg = new THREE.Group();
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.56);
      shape.lineTo(side * 1.18, 0.14);
      shape.quadraticCurveTo(side * 1.24, -0.02, side * 1.04, -0.22);
      shape.lineTo(side * 0.42, -0.58);
      shape.lineTo(0, -0.68);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.055,
        bevelEnabled: true,
        bevelThickness: 0.024,
        bevelSize: 0.022,
        bevelSegments: 2,
      });
      geo.rotateX(-Math.PI / 2);
      geo.translate(0, -0.025, 0);
      wg.add(new THREE.Mesh(geo, wingMat));

      // Glowing cyan leading-edge tube spar
      const sparCurve = new THREE.LineCurve3(
        new THREE.Vector3(0, 0.015, -0.56),
        new THREE.Vector3(side * 1.16, 0.01, -0.14),
      );
      wg.add(new THREE.Mesh(new THREE.TubeGeometry(sparCurve, 6, 0.032, 6, false), wingTrimMat));

      // 3D inflated ram-air ribs
      for (const frac of [0.32, 0.62]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.078, 0.72 * (1 - frac * 0.42)), wingAccentMat);
        rib.position.set(side * (0.28 + frac * 0.68), 0.01, 0.1 - frac * 0.08);
        wg.add(rib);
      }
      return wg;
    };
    const leftWing = makeAirfoilWing(1);
    leftWing.position.set(0.14, 0, 0.04);
    const rightWing = makeAirfoilWing(-1);
    rightWing.position.set(-0.14, 0, 0.04);

    // 3D beveled leg tail-wing + dorsal stabilizer spine
    const legShape = new THREE.Shape();
    legShape.moveTo(-0.34, 0.42);
    legShape.lineTo(0.34, 0.42);
    legShape.lineTo(0.24, -0.44);
    legShape.lineTo(-0.24, -0.44);
    legShape.closePath();
    const legGeo = new THREE.ExtrudeGeometry(legShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    legGeo.rotateX(-Math.PI / 2);
    const legWing = new THREE.Mesh(legGeo, wingTrimMat);
    legWing.position.set(0, -0.025, 0.62);
    const spinePack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.68), wingMat);
    spinePack.position.set(0, 0.07, -0.02);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.42), wingAccentMat);
    tailFin.position.set(0, 0.14, 0.18);
    // Authoring used -Z as leading edge; rotate PI around Y so leading edge faces +Z (player forward)
    const wingsuitBody = new THREE.Group();
    wingsuitBody.rotation.y = Math.PI;
    wingsuitBody.add(leftWing, rightWing, legWing, spinePack, tailFin);
    this.wingsuitGroup.add(wingsuitBody);
    this.wingsuitGroup.visible = false;
    this.root.add(this.wingsuitGroup);

    // 3. Fireworks Rockets & Shared Burst Particle Pool (no vertexColors!)
    const rocketGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.55, 6);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(rocketGeo, new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      m.visible = false;
      this.root.add(m);
      this.rockets.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, color: 0xfacc15, mesh: m });
    }

    const burstCount = 360;
    this.burstMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      burstCount,
    );
    this.burstMesh.frustumCulled = false;
    for (let i = 0; i < burstCount; i++) {
      _dummy.scale.set(0, 0, 0);
      _dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _dummy.matrix);
      this.burstMesh.setColorAt(i, _col.setHex(0xffffff));
      this.burstPool.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        scale: 1,
        gravity: 9.8,
        drag: 0.96,
        color: new THREE.Color(0xffffff),
      });
    }
    this.root.add(this.burstMesh);

    // Floating Diwali Sky Lanterns
    const lanternCount = 26;
    this.lanternMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.42, 0.28, 0.76, 8),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
      lanternCount,
    );
    this.lanternMesh.frustumCulled = false;
    for (let i = 0; i < lanternCount; i++) {
      this.lanterns.push({
        x: ((i * 23) % 90) - 45,
        y: 8 + ((i * 11) % 38),
        z: ((i * 31) % 90) - 45,
        speed: 0.8 + (i % 5) * 0.25,
        phase: i * 1.1,
      });
    }
    this.lanternMesh.visible = false;
    this.root.add(this.lanternMesh);

    // Pooled Holi Gulal Ground Splats
    const splatGeo = new THREE.CircleGeometry(1.45, 14);
    splatGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(
        splatGeo,
        new THREE.MeshBasicMaterial({
          color: FEST_COLORS[i % FEST_COLORS.length],
          transparent: true,
          opacity: 0,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      m.visible = false;
      this.root.add(m);
      this.splats.push({ mesh: m, life: 0, maxLife: 14 });
    }

    // 4. World-placed Rideable Mounts & Boards
    this.addRide('main_horse', 'horse', 14, -14, 'main');
    this.addRide('main_skate', 'skateboard', -14, 16, 'main');
    this.addRide('main_hover', 'hoverboard', 26, 10, 'main');
    this.addRide('kashmir_horse', 'horse', -32, 34, 'kashmir');
    this.addRide('rajasthan_camel', 'camel', -30, 32, 'rajasthan');
    this.addRide('punjab_horse', 'horse', -32, 30, 'punjab');
    this.addRide('mumbai_hover', 'hoverboard', -28, 34, 'mumbai');

    // 5. Hot Air Balloon
    this.buildHotAirBalloon();
    this.balloonFlame = this.balloonGroup.getObjectByName('balloon_flame') as THREE.Mesh;
    this.root.add(this.balloonGroup);

    // 6. Main City Mount Chiliad Ropeway
    this.buildCityRopeway(mainGetHeight);
    this.root.add(this.ropewayRoot);

    this.syncBiome('main', mainGetHeight);
  }

  private addRide(id: string, kind: RideableKind, x: number, z: number, biome: StateBiomeId): RideableInstance {
    const built = createMountMesh(kind);
    const label =
      kind === 'horse'
        ? 'Royal White Horse'
        : kind === 'camel'
          ? 'Desert Camel'
          : kind === 'skateboard'
            ? 'Street Skateboard'
            : 'Neon Hoverboard';
    const inst: RideableInstance = {
      id,
      kind,
      label,
      ...built,
      x,
      y: 0,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      speed: 0,
      heading: 0,
      grounded: true,
      animPhase: 0,
      trickTimer: 0,
      biome,
      riderOffsetY: kind === 'horse' ? 1.56 : kind === 'camel' ? 2.15 : kind === 'skateboard' ? 0.18 : 0.48,
      isBoard: kind === 'skateboard' || kind === 'hoverboard',
    };
    this.root.add(inst.group);
    this.rides.push(inst);
    return inst;
  }

  private buildHotAirBalloon(): void {
    const basketMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 });
    const basket = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 2.1), basketMat);
    basket.position.y = 0.7;
    basket.castShadow = true;
    this.balloonGroup.add(basket);

    for (const [rx, rz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 5), ropeMat);
      rope.position.set(rx * 1.15, 2.85, rz * 1.15);
      this.balloonGroup.add(rope);
    }

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.25, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    flame.name = 'balloon_flame';
    flame.position.set(0, 3.25, 0);
    flame.visible = false;
    this.balloonGroup.add(flame);

    // Colorful striped envelope using stacked segments & gores
    const palette = [0xf43f5e, 0xfacc15, 0x22d3ee, 0xf97316, 0x8b5cf6, 0xf8fafc];
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const gore = new THREE.Mesh(
        new THREE.SphereGeometry(4.6, 8, 12, a0, Math.PI / 6 + 0.01),
        new THREE.MeshStandardMaterial({ color: palette[i % palette.length], roughness: 0.55 }),
      );
      gore.scale.set(1, 1.18, 1);
      gore.position.y = 9.2;
      gore.castShadow = true;
      this.balloonGroup.add(gore);
    }
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 1.15, 1.6, 12, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
    );
    skirt.position.y = 4.35;
    this.balloonGroup.add(skirt);
  }

  private buildCityRopeway(getHeight: (x: number, z: number) => number): void {
    const sy = Math.max(0.2, getHeight(-154, -108));
    const ey = Math.max(22, getHeight(-218, -172));
    this.ropewayStart.set(-154, sy + 7.2, -108);
    this.ropewayEnd.set(-218, ey + 7.2, -172);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72 });
    const makeTower = (x: number, groundY: number, z: number) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 7.6, 8), steelMat);
      tower.position.set(x, groundY + 3.8, z);
      tower.castShadow = true;
      this.ropewayRoot.add(tower);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 0.55), steelMat);
      cross.position.set(x, groundY + 7.4, z);
      cross.rotation.y = Math.PI / 4;
      this.ropewayRoot.add(cross);
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.3, 5.6),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }),
      );
      pad.position.set(x, groundY + 0.15, z);
      this.ropewayRoot.add(pad);
    };
    makeTower(-154, sy, -108);
    makeTower(-218, ey, -172);

    // Taut cable between towers
    _vDir.subVectors(this.ropewayEnd, this.ropewayStart);
    const len = _vDir.length();
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, len, 6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.3 }),
    );
    cable.position.copy(this.ropewayStart).addScaledVector(_vDir, 0.5);
    _quat.setFromUnitVectors(_up, _vDir.clone().normalize());
    cable.quaternion.copy(_quat);
    this.ropewayRoot.add(cable);

    // Suspended crimson/gold glass gondola cabin
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), steelMat);
    hanger.position.y = -1.1;
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.24, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }),
    );
    roof.position.y = -2.2;
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.35, 2.05),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.52, roughness: 0.1 }),
    );
    glass.position.y = -3.0;
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.72, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 }),
    );
    floor.position.y = -4.02;
    floor.castShadow = true;
    this.ropewayCabin.add(hanger, roof, glass, floor);
    this.ropewayRoot.add(this.ropewayCabin);
  }

  public syncBiome(biome: StateBiomeId, getHeight: (x: number, z: number) => number): void {
    this.currentBiome = biome;
    this.activeRide = null;
    this.balloonActive = false;
    this.ropewayActive = false;
    this.grappleActive = false;
    this.grappleRope.visible = false;
    this.grappleHook.visible = false;
    this.wingsuitActive = false;
    this.wingsuitGroup.visible = false;

    for (const r of this.rides) {
      r.group.visible = r.biome === biome;
      if (r.group.visible) {
        r.y = Math.max(0, getHeight(r.x, r.z));
        r.speed = 0;
        r.vy = 0;
        r.group.position.set(r.x, r.y, r.z);
        r.group.rotation.y = r.heading;
      }
    }

    if (biome === 'main') {
      this.balloonX = -22;
      this.balloonZ = 18;
    } else {
      this.balloonX = -38;
      this.balloonZ = 48;
    }
    this.balloonY = Math.max(0.1, getHeight(this.balloonX, this.balloonZ));
    this.balloonVx = this.balloonVy = this.balloonVz = 0;
    this.balloonGroup.position.set(this.balloonX, this.balloonY, this.balloonZ);
    this.balloonFlame.visible = false;

    this.ropewayRoot.visible = biome === 'main';
  }

  public isGrappling(): boolean {
    return this.grappleActive;
  }

  public isWingsuitActive(): boolean {
    return this.wingsuitActive;
  }

  public isDiwaliActive(): boolean {
    return this.diwaliActive;
  }

  public isHoliActive(): boolean {
    return this.holiActive;
  }

  public getActiveRide(): { kind: RideableKind; label: string; isBoard: boolean; speed: number } | null {
    if (!this.activeRide) return null;
    return {
      kind: this.activeRide.kind,
      label: this.activeRide.label,
      isBoard: this.activeRide.isBoard,
      speed: this.activeRide.speed,
    };
  }

  public isBalloonActive(): boolean {
    return this.balloonActive;
  }

  public isRopewayActive(): boolean {
    return this.ropewayActive;
  }

  public cancelAll(): void {
    this.activeRide = null;
    this.balloonActive = false;
    this.ropewayActive = false;
    this.grappleActive = false;
    this.grappleRope.visible = false;
    this.grappleHook.visible = false;
    this.wingsuitActive = false;
    this.wingsuitGroup.visible = false;
    this.balloonFlame.visible = false;
  }

  public startGrapple(
    px: number,
    absY: number,
    pz: number,
    heading: number,
    colliders: ColliderBox[],
    getHeight: (x: number, z: number) => number,
  ): boolean {
    if (this.grappleCooldown > 0 || this.grappleActive || this.activeRide || this.balloonActive || this.ropewayActive) {
      return false;
    }
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);

    // Search forward cone up to 52m for a solid collider wall/rooftop to latch onto
    let bestDist = 54;
    let found = false;
    let tx = px;
    let ty = absY + 8;
    let tz = pz;

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const cx = (c.minX + c.maxX) * 0.5;
      const cz = (c.minZ + c.maxZ) * 0.5;
      const dx = cx - px;
      const dz = cz - pz;
      const d = Math.hypot(dx, dz);
      if (d < 4.5 || d > bestDist) continue;
      const dot = (dx * fx + dz * fz) / d;
      if (dot < 0.55) continue;
      // Closest point on box facing player
      const hx = Math.max(c.minX, Math.min(px, c.maxX));
      const hz = Math.max(c.minZ, Math.min(pz, c.maxZ));
      const hd = Math.hypot(hx - px, hz - pz);
      if (hd < 4.0 || hd > 52) continue;
      bestDist = hd;
      tx = hx - fx * 0.4;
      tz = hz - fz * 0.4;
      const groundH = Math.max(0, getHeight(hx, hz));
      ty = c.maxY && c.maxY > groundH + 2 && c.maxY < 60 ? c.maxY + 0.6 : groundH + 11.5;
      found = true;
    }

    // Fallback: latch onto elevated hill/ridge or forward zip point
    if (!found) {
      const testD = 26;
      const fx2 = px + fx * testD;
      const fz2 = pz + fz * testD;
      const gh = getHeight(fx2, fz2);
      if (gh >= -0.1) {
        tx = fx2;
        tz = fz2;
        ty = Math.max(absY + 6.5, gh + 4.5);
        found = true;
      }
    }

    if (!found) {
      this.cb.onPopup('No grapple point ahead', 'alert');
      return false;
    }

    this.grappleActive = true;
    this.grappleTarget.set(tx, ty, tz);
    this.grappleTimer = 0;
    this.grappleCooldown = 1.4;
    this.wingsuitActive = false;
    this.wingsuitGroup.visible = false;
    this.grappleHook.position.copy(this.grappleTarget);
    this.grappleHook.visible = true;
    this.grappleRope.visible = true;
    this.spawnParticles(tx, ty, tz, 10, 0x22d3ee, 5.5, 10, 0.94, 0.35, 0.16);
    this.cb.onGrappleFire();
    return true;
  }

  public updateGrapple(
    dt: number,
    px: number,
    absY: number,
    pz: number,
    outPos: THREE.Vector3,
  ): { active: boolean; finished: boolean; heading: number } {
    if (!this.grappleActive) return { active: false, finished: false, heading: 0 };
    this.grappleTimer += dt;
    _vA.set(px, absY + 1.25, pz);
    _vDir.subVectors(this.grappleTarget, _vA);
    const dist = _vDir.length();
    const heading = Math.atan2(_vDir.x, _vDir.z);

    if (dist < 2.2 || this.grappleTimer > 2.2) {
      this.grappleActive = false;
      this.grappleRope.visible = false;
      this.grappleHook.visible = false;
      outPos.set(px, absY, pz);
      return { active: false, finished: true, heading };
    }

    const step = Math.min(dist, 34 * dt);
    _vDir.divideScalar(dist);
    outPos.set(px + _vDir.x * step, absY + _vDir.y * step, pz + _vDir.z * step);

    // Orient rope cylinder between player shoulder and hook target
    _vB.set(outPos.x, outPos.y + 1.25, outPos.z);
    _vDir.subVectors(this.grappleTarget, _vB);
    const rLen = Math.max(0.1, _vDir.length());
    this.grappleRope.position.copy(_vB).addScaledVector(_vDir, 0.5);
    this.grappleRope.scale.set(1, rLen, 1);
    _quat.setFromUnitVectors(_up, _vDir.divideScalar(rLen));
    this.grappleRope.quaternion.copy(_quat);
    return { active: true, finished: false, heading };
  }

  public toggleWingsuit(force?: boolean): boolean {
    const next = force !== undefined ? force : !this.wingsuitActive;
    this.wingsuitActive = next;
    this.wingsuitGroup.visible = next;
    if (next) {
      this.grappleActive = false;
      this.grappleRope.visible = false;
      this.grappleHook.visible = false;
      this.cb.onPopup('Wingsuit deployed! Steer to glide', 'cyan');
    }
    return this.wingsuitActive;
  }

  public syncWingsuitTransform(px: number, absY: number, pz: number, heading: number, turnLean: number): void {
    this.wingsuitGroup.visible = this.wingsuitActive;
    if (!this.wingsuitActive) return;
    this.wingsuitGroup.position.set(px, absY + 0.92, pz);
    this.wingsuitGroup.rotation.set(0.16, heading, -turnLean * 0.75, 'YXZ');
  }

  public setDiwali(on: boolean): void {
    this.diwaliActive = on;
    this.lanternMesh.visible = on;
    if (on) {
      this.holiActive = false;
      this.autoRocketTimer = 0.25;
      this.cb.onPopup('Diwali Night active! Fire rockets anytime', 'gold');
    }
  }

  public setHoli(on: boolean): void {
    this.holiActive = on;
    if (on) {
      this.diwaliActive = false;
      this.lanternMesh.visible = false;
      this.cb.onPopup('Holi Mode active! Throw gulal colors', 'gold');
    }
  }

  public launchFirework(x: number, y: number, z: number): void {
    const slot = this.rockets.find((r) => !r.active);
    if (!slot) return;
    const color = FEST_COLORS[Math.floor(Math.random() * FEST_COLORS.length)];
    slot.active = true;
    slot.x = x;
    slot.y = y + 0.5;
    slot.z = z;
    slot.vx = (Math.random() - 0.5) * 4.5;
    slot.vy = 22 + Math.random() * 10;
    slot.vz = (Math.random() - 0.5) * 4.5;
    slot.life = 0.95 + Math.random() * 0.45;
    slot.color = color;
    (slot.mesh.material as THREE.MeshBasicMaterial).color.setHex(color);
    slot.mesh.position.set(slot.x, slot.y, slot.z);
    slot.mesh.visible = true;
    this.cb.onFireworkLaunch();
  }

  public throwGulal(
    px: number,
    absY: number,
    pz: number,
    heading: number,
    getHeight: (x: number, z: number) => number,
    npcs?: Array<{ x: number; z: number; pauseTimer?: number; state?: string }>,
  ): void {
    const color = FEST_COLORS[Math.floor(Math.random() * FEST_COLORS.length)];
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    const tx = px + fx * 3.8;
    const tz = pz + fz * 3.8;
    this.spawnParticles(px + fx * 1.1, absY + 1.45, pz + fz * 1.1, 34, color, 8.8, 3.8, 0.9, 1.35, 0.34, fx * 5.2, fz * 5.2);

    // Colored ground splat decal
    const splat = this.splats[this.splatCursor];
    this.splatCursor = (this.splatCursor + 1) % this.splats.length;
    const gy = Math.max(0.02, getHeight(tx, tz) + 0.05);
    splat.mesh.position.set(tx, gy, tz);
    splat.mesh.rotation.y = Math.random() * Math.PI * 2;
    const sc = 0.75 + Math.random() * 0.75;
    splat.mesh.scale.set(sc, 1, sc);
    const mat = splat.mesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(color);
    mat.opacity = 0.72;
    splat.mesh.visible = true;
    splat.life = 0;

    if (npcs) {
      let cheered = 0;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (n.state === 'downed') continue;
        if (Math.hypot(n.x - tx, n.z - tz) < 7.0) {
          if (typeof n.pauseTimer === 'number') n.pauseTimer = Math.max(n.pauseTimer, 3.5);
          cheered++;
        }
      }
      if (cheered > 0) {
        this.cb.onPopup(`Happy Holi! ${cheered} cheered`, 'gold');
      }
    }
    this.cb.onFireworkLaunch();
  }

  private spawnParticles(
    x: number,
    y: number,
    z: number,
    count: number,
    colorHex: number,
    speed: number,
    gravity: number,
    drag: number,
    maxLife: number,
    scale: number,
    biasVx = 0,
    biasVz = 0,
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.burstPool[this.burstCursor];
      this.burstCursor = (this.burstCursor + 1) % this.burstPool.length;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const sp = speed * (0.45 + Math.random() * 0.7);
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = Math.sin(phi) * Math.cos(theta) * sp + biasVx;
      p.vy = Math.cos(phi) * sp + 1.5;
      p.vz = Math.sin(phi) * Math.sin(theta) * sp + biasVz;
      p.life = 0;
      p.maxLife = maxLife * (0.75 + Math.random() * 0.5);
      p.scale = scale * (0.75 + Math.random() * 0.6);
      p.gravity = gravity;
      p.drag = drag;
      p.color.setHex(colorHex);
    }
  }

  public spawnRide(kind: RideableKind, px: number, pz: number, heading: number, getHeight: (x: number, z: number) => number): void {
    const sx = px + Math.sin(heading) * 3.0;
    const sz = pz + Math.cos(heading) * 3.0;
    let inst = this.rides.find((r) => r.kind === kind && r.biome === this.currentBiome && r !== this.activeRide);
    if (!inst) {
      inst = this.addRide(`spawn_${kind}_${Date.now()}`, kind, sx, sz, this.currentBiome);
    }
    inst.x = sx;
    inst.z = sz;
    inst.y = Math.max(0, getHeight(sx, sz));
    inst.heading = heading;
    inst.speed = 0;
    inst.vy = 0;
    inst.group.visible = true;
    inst.group.position.set(inst.x, inst.y, inst.z);
    inst.group.rotation.y = inst.heading;
    this.spawnParticles(sx, inst.y + 1.0, sz, 16, 0xfacc15, 4.5, 6, 0.92, 0.65, 0.22);
    this.cb.onPopup(`${inst.label} spawned nearby!`, 'gold');
  }

  public getNearbyPrompt(px: number, pz: number): string | null {
    if (this.activeRide || this.balloonActive || this.ropewayActive) return null;
    for (const r of this.rides) {
      if (!r.group.visible) continue;
      if (Math.hypot(r.x - px, r.z - pz) < 3.2) {
        return r.isBoard ? `Ride ${r.label}` : `Mount ${r.label}`;
      }
    }
    if (Math.hypot(this.balloonX - px, this.balloonZ - pz) < 4.2 && this.balloonY < 6) {
      return 'Board Hot Air Balloon';
    }
    if (this.ropewayRoot.visible) {
      const dStart = Math.hypot(px - this.ropewayStart.x, pz - this.ropewayStart.z);
      const dEnd = Math.hypot(px - this.ropewayEnd.x, pz - this.ropewayEnd.z);
      if (dStart < 5.5 || dEnd < 5.5) {
        return 'Board Chiliad Ropeway';
      }
    }
    return null;
  }

  public tryInteract(px: number, pz: number, getHeight: (x: number, z: number) => number): boolean {
    if (this.activeRide || this.balloonActive || this.ropewayActive) return false;
    for (const r of this.rides) {
      if (!r.group.visible) continue;
      if (Math.hypot(r.x - px, r.z - pz) < 3.2) {
        this.activeRide = r;
        this.cb.onPopup(`Riding ${r.label} · F to dismount`, 'cyan');
        return true;
      }
    }
    if (Math.hypot(this.balloonX - px, this.balloonZ - pz) < 4.2) {
      const gy = getHeight(this.balloonX, this.balloonZ);
      if (this.balloonY - gy < 4.5) {
        this.balloonActive = true;
        this.cb.onPopup('Hot Air Balloon · Hold Space/UP to rise', 'cyan');
        return true;
      }
    }
    if (this.ropewayRoot.visible) {
      const dStart = Math.hypot(px - this.ropewayStart.x, pz - this.ropewayStart.z);
      const dEnd = Math.hypot(px - this.ropewayEnd.x, pz - this.ropewayEnd.z);
      if (dStart < 5.5 || dEnd < 5.5) {
        this.ropewayActive = true;
        this.ropewayT = dStart < dEnd ? 0.02 : 0.98;
        this.ropewayDir = dStart < dEnd ? 1 : -1;
        this.cb.onPopup('Chiliad Ropeway · E or F to exit', 'cyan');
        return true;
      }
    }
    return false;
  }

  public triggerRideJump(): boolean {
    const r = this.activeRide;
    if (!r || !r.grounded) return false;
    r.vy = r.kind === 'skateboard' ? 8.2 : r.kind === 'hoverboard' ? 9.4 : 7.4;
    r.grounded = false;
    if (r.kind === 'skateboard' || r.kind === 'hoverboard') {
      r.trickTimer = 0.58;
      this.cb.onTrickBonus(r.kind === 'skateboard' ? 'Kickflip!' : 'Hover Spin!', 50, 10);
      this.spawnParticles(r.x, r.y + 0.3, r.z, 12, 0x22d3ee, 4.2, 6, 0.92, 0.55, 0.16);
    }
    return true;
  }

  public dismountRide(
    getHeight: (x: number, z: number) => number,
  ): { x: number; y: number; z: number; highAlt: boolean } | null {
    if (this.activeRide) {
      const r = this.activeRide;
      r.speed *= 0.2;
      const ex = r.x + Math.cos(r.heading) * 1.4;
      const ez = r.z - Math.sin(r.heading) * 1.4;
      this.activeRide = null;
      return { x: ex, y: 0, z: ez, highAlt: false };
    }
    if (this.balloonActive) {
      this.balloonActive = false;
      this.balloonFlame.visible = false;
      const gy = Math.max(0, getHeight(this.balloonX, this.balloonZ));
      const alt = Math.max(0, this.balloonY - gy);
      return { x: this.balloonX + 2.2, y: alt, z: this.balloonZ, highAlt: alt > 6.5 };
    }
    if (this.ropewayActive) {
      this.ropewayActive = false;
      const nearStart = this.ropewayT < 0.5;
      const anchor = nearStart ? this.ropewayStart : this.ropewayEnd;
      return { x: anchor.x + 2.5, y: 0, z: anchor.z + 2.5, highAlt: false };
    }
    return null;
  }

  public updateActiveRide(
    dt: number,
    throttle: number,
    steer: number,
    sprint: boolean,
    rig: CharacterRig,
    getHeight: (x: number, z: number) => number,
    isWater: (x: number, z: number) => boolean,
    resolvePos: (x: number, z: number, radius: number, absY: number) => { x: number; z: number; hit: boolean },
  ): { x: number; absY: number; z: number; heading: number; speed: number; isBoard: boolean } | null {
    const r = this.activeRide;
    if (!r) return null;

    const maxSpeed =
      r.kind === 'horse'
        ? sprint
          ? 24
          : 15
        : r.kind === 'camel'
          ? sprint
            ? 17
            : 11
          : r.kind === 'skateboard'
            ? sprint
              ? 21
              : 14
            : sprint
              ? 31
              : 21;
    const accel = r.kind === 'hoverboard' ? 32 : r.kind === 'horse' ? 24 : 18;
    const turnRate = r.isBoard ? 3.2 : 2.55;

    if (Math.abs(throttle) > 0.05) {
      r.speed += throttle * accel * dt;
    } else {
      r.speed *= Math.exp(-5.5 * dt);
    }
    r.speed = Math.max(-maxSpeed * 0.4, Math.min(maxSpeed, r.speed));

    const steerFactor = r.isBoard ? Math.min(1, Math.abs(r.speed) / 4 + 0.35) : 1;
    r.heading += steer * turnRate * steerFactor * dt * (r.speed < -0.5 ? -1 : 1);

    const nx = r.x + Math.sin(r.heading) * r.speed * dt;
    const nz = r.z + Math.cos(r.heading) * r.speed * dt;

    const waterBlocked = r.kind !== 'hoverboard' && isWater(nx, nz);
    if (!waterBlocked) {
      const res = resolvePos(nx, nz, r.isBoard ? 0.55 : 0.9, r.y);
      r.x = res.x;
      r.z = res.z;
      if (res.hit) r.speed *= 0.3;
    } else {
      r.speed *= -0.2;
    }

    const groundY = r.kind === 'hoverboard' && isWater(r.x, r.z) ? 0.05 : getHeight(r.x, r.z);
    if (!r.grounded || r.y > groundY + 0.08) {
      r.vy -= 21 * dt;
      r.y += r.vy * dt;
      if (r.y <= groundY) {
        r.y = groundY;
        r.vy = 0;
        r.grounded = true;
      }
    } else {
      r.y = groundY;
      r.grounded = true;
    }

    const absSpeed = Math.abs(r.speed);
    r.group.position.set(r.x, r.y, r.z);
    r.group.rotation.y = r.heading;

    if (r.kind === 'hoverboard') {
      r.body.position.y = Math.sin(this.elapsed * 5.2) * 0.08;
      r.body.rotation.z = -steer * 0.28;
      r.body.rotation.x = Math.min(0.18, absSpeed * 0.006);
    } else if (r.kind === 'skateboard') {
      r.body.rotation.z = -steer * 0.16;
      for (const w of r.wheels) w.rotation.x += r.speed * dt * 8;
    }

    if (r.trickTimer > 0) {
      r.trickTimer = Math.max(0, r.trickTimer - dt);
      const p = 1 - r.trickTimer / 0.58;
      if (r.kind === 'skateboard') r.body.rotation.z = p * Math.PI * 2;
      else r.body.rotation.y = p * Math.PI * 2;
      if (r.trickTimer === 0) {
        r.body.rotation.z = 0;
        r.body.rotation.y = 0;
      }
    }

    // Articulated quadruped gallop/trot animation
    if (r.legs.length === 4) {
      const rate = 2.4 + absSpeed * 0.85;
      if (absSpeed > 0.4) r.animPhase += dt * rate;
      const amp = Math.min(0.75, absSpeed * 0.055);
      const s0 = Math.sin(r.animPhase) * amp;
      const s1 = Math.sin(r.animPhase + Math.PI) * amp;
      r.legs[0].rotation.x = s0;
      r.legs[1].rotation.x = s1;
      r.legs[2].rotation.x = s1;
      r.legs[3].rotation.x = s0;
      r.body.position.y = absSpeed > 0.4 ? Math.abs(Math.cos(r.animPhase)) * 0.08 : 0;
      if (r.neck) r.neck.rotation.x = absSpeed > 0.4 ? Math.sin(r.animPhase) * 0.12 : Math.sin(this.elapsed * 1.8) * 0.04;
      if (r.tail) r.tail.rotation.z = Math.sin(this.elapsed * (3 + absSpeed * 0.5)) * 0.22;

      if (absSpeed > 1.8 && r.grounded) {
        this.hoofTimer -= dt;
        if (this.hoofTimer <= 0) {
          this.hoofTimer = Math.max(0.16, 0.46 - absSpeed * 0.014);
          this.cb.onHoofStep();
        }
      }
    }

    // Position player rig on mount / board
    const riderAbsY = r.y + r.riderOffsetY + r.body.position.y;
    rig.group.visible = true;
    rig.group.position.set(r.x, riderAbsY - (r.isBoard ? 0 : 0.72), r.z);
    rig.group.rotation.y = r.heading;
    if (r.isBoard) {
      rig.leftThigh.rotation.x = -0.3;
      rig.rightThigh.rotation.x = -0.3;
      rig.leftShin.rotation.x = 0.45;
      rig.rightShin.rotation.x = 0.45;
      rig.leftShoulder.rotation.z = 0.55;
      rig.rightShoulder.rotation.z = -0.55;
    } else {
      rig.leftThigh.rotation.set(-1.1, 0, 0.35);
      rig.rightThigh.rotation.set(-1.1, 0, -0.35);
      rig.leftShin.rotation.x = 1.05;
      rig.rightShin.rotation.x = 1.05;
      rig.leftShoulder.rotation.set(-0.78, 0, 0.12);
      rig.rightShoulder.rotation.set(-0.78, 0, -0.12);
    }

    return { x: r.x, absY: riderAbsY, z: r.z, heading: r.heading, speed: absSpeed, isBoard: r.isBoard };
  }

  public updateBalloon(
    dt: number,
    moveFwd: number,
    moveRight: number,
    ascend: boolean,
    descend: boolean,
    camYaw: number,
    rig: CharacterRig,
    getHeight: (x: number, z: number) => number,
  ): { x: number; absY: number; z: number; altM: number } | null {
    if (!this.balloonActive) return null;

    const fx = -Math.sin(camYaw);
    const fz = -Math.cos(camYaw);
    const rx = Math.cos(camYaw);
    const rz = -Math.sin(camYaw);

    const driftSpeed = 12.5;
    const wantVx = (fx * moveFwd + rx * moveRight) * driftSpeed;
    const wantVz = (fz * moveFwd + rz * moveRight) * driftSpeed;
    const blend = 1 - Math.exp(-2.2 * dt);
    this.balloonVx += (wantVx - this.balloonVx) * blend;
    this.balloonVz += (wantVz - this.balloonVz) * blend;

    const wantVy = ascend ? 9.5 : descend ? -8.2 : Math.sin(this.elapsed * 1.1) * 0.35;
    this.balloonVy += (wantVy - this.balloonVy) * (1 - Math.exp(-2.8 * dt));

    this.balloonX = Math.max(-240, Math.min(265, this.balloonX + this.balloonVx * dt));
    this.balloonZ = Math.max(-195, Math.min(200, this.balloonZ + this.balloonVz * dt));
    const groundY = Math.max(0.1, getHeight(this.balloonX, this.balloonZ));
    this.balloonY = Math.max(groundY, Math.min(groundY + 125, this.balloonY + this.balloonVy * dt));

    this.balloonGroup.position.set(this.balloonX, this.balloonY, this.balloonZ);
    this.balloonGroup.rotation.z = Math.sin(this.elapsed * 0.9) * 0.03 - this.balloonVx * 0.004;
    this.balloonFlame.visible = ascend;
    if (ascend) {
      const f = 0.85 + Math.sin(this.elapsed * 28) * 0.25;
      this.balloonFlame.scale.set(f, f * 1.15, f);
      this.burnerSoundTimer -= dt;
      if (this.burnerSoundTimer <= 0) {
        this.burnerSoundTimer = 0.42;
        this.cb.onBurnerFlame();
      }
    }

    rig.group.visible = true;
    rig.group.position.set(this.balloonX, this.balloonY + 0.15, this.balloonZ);
    return {
      x: this.balloonX,
      absY: this.balloonY + 1.0,
      z: this.balloonZ,
      altM: Math.round(Math.max(0, this.balloonY - groundY)),
    };
  }

  public getBalloonAltM(getHeight: (x: number, z: number) => number): number {
    return Math.round(Math.max(0, this.balloonY - Math.max(0, getHeight(this.balloonX, this.balloonZ))));
  }

  public getRopewayPassengerPos(out: THREE.Vector3): boolean {
    if (!this.ropewayActive) return false;
    out.copy(this.ropewayCabin.position);
    out.y -= 3.6;
    return true;
  }

  public updateAmbient(dt: number, px: number, pz: number, getHeight: (x: number, z: number) => number): void {
    this.elapsed += dt;
    if (this.grappleCooldown > 0) this.grappleCooldown = Math.max(0, this.grappleCooldown - dt);

    // Idle hoverboard bob
    for (const r of this.rides) {
      if (!r.group.visible || r === this.activeRide) continue;
      if (r.kind === 'hoverboard') {
        r.body.position.y = Math.sin(this.elapsed * 3.2) * 0.08;
      }
    }

    // Idle balloon gentle sway
    if (!this.balloonActive) {
      this.balloonGroup.rotation.z = Math.sin(this.elapsed * 0.8) * 0.025;
    }

    // City Mount Chiliad Ropeway motion
    if (this.ropewayRoot.visible) {
      this.ropewayT += this.ropewayDir * dt * 0.048;
      if (this.ropewayT >= 1) {
        this.ropewayT = 1;
        this.ropewayDir = -1;
      } else if (this.ropewayT <= 0) {
        this.ropewayT = 0;
        this.ropewayDir = 1;
      }
      const sag = Math.sin(this.ropewayT * Math.PI) * 1.9;
      this.ropewayCabin.position.lerpVectors(this.ropewayStart, this.ropewayEnd, this.ropewayT);
      this.ropewayCabin.position.y -= sag;
      this.ropewayCabin.rotation.z = Math.sin(this.elapsed * 1.4) * 0.035;
    }

    // Diwali automatic fireworks + drifting sky lanterns
    if (this.diwaliActive) {
      this.autoRocketTimer -= dt;
      if (this.autoRocketTimer <= 0) {
        this.autoRocketTimer = 0.85 + Math.random() * 0.75;
        const ang = Math.random() * Math.PI * 2;
        const dist = 14 + Math.random() * 26;
        const rx = px + Math.cos(ang) * dist;
        const rz = pz + Math.sin(ang) * dist;
        this.launchFirework(rx, Math.max(0, getHeight(rx, rz)), rz);
      }

      for (let i = 0; i < this.lanterns.length; i++) {
        const l = this.lanterns[i];
        l.y += l.speed * dt;
        if (l.y > 58) l.y = 8;
        const lx = px + l.x + Math.sin(this.elapsed * 0.5 + l.phase) * 2.4;
        const lz = pz + l.z + Math.cos(this.elapsed * 0.4 + l.phase) * 2.4;
        _dummy.position.set(lx, l.y, lz);
        _dummy.rotation.set(0, this.elapsed * 0.3 + l.phase, Math.sin(this.elapsed + l.phase) * 0.08);
        const pulse = 0.92 + Math.sin(this.elapsed * 4.5 + l.phase) * 0.08;
        _dummy.scale.set(pulse, pulse, pulse);
        _dummy.updateMatrix();
        this.lanternMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.lanternMesh.instanceMatrix.needsUpdate = true;
    }

    // Update rising firework rockets
    for (let i = 0; i < this.rockets.length; i++) {
      const rk = this.rockets[i];
      if (!rk.active) continue;
      rk.life -= dt;
      rk.vy -= 5.5 * dt;
      rk.x += rk.vx * dt;
      rk.y += rk.vy * dt;
      rk.z += rk.vz * dt;
      rk.mesh.position.set(rk.x, rk.y, rk.z);
      if (Math.random() < dt * 28) {
        this.spawnParticles(rk.x, rk.y - 0.3, rk.z, 1, 0xfef08a, 1.5, 4, 0.9, 0.25, 0.1);
      }
      if (rk.life <= 0) {
        rk.active = false;
        rk.mesh.visible = false;
        this.spawnParticles(rk.x, rk.y, rk.z, 38, rk.color, 13.5, 6.2, 0.94, 1.25, 0.28);
        this.spawnParticles(rk.x, rk.y, rk.z, 12, 0xffffff, 7.5, 5.0, 0.92, 0.85, 0.2);
        this.cb.onFireworkBoom();
      }
    }

    // Update shared instanced burst particle pool
    let anyBurst = false;
    for (let i = 0; i < this.burstPool.length; i++) {
      const p = this.burstPool[i];
      if (!p.active) continue;
      anyBurst = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.scale.set(0, 0, 0);
        _dummy.updateMatrix();
        this.burstMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const dragPow = Math.pow(p.drag, dt * 60);
      p.vx *= dragPow;
      p.vz *= dragPow;
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const fade = 1 - p.life / p.maxLife;
      const sc = p.scale * fade;
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.scale.set(sc, sc, sc);
      _dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _dummy.matrix);
      this.burstMesh.setColorAt(i, p.color);
    }
    if (anyBurst) {
      this.burstMesh.instanceMatrix.needsUpdate = true;
      if (this.burstMesh.instanceColor) this.burstMesh.instanceColor.needsUpdate = true;
    }

    // Fade Holi ground splats
    for (let i = 0; i < this.splats.length; i++) {
      const s = this.splats[i];
      if (!s.mesh.visible) continue;
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.mesh.visible = false;
      } else {
        const mat = s.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.72 * (1 - s.life / s.maxLife);
      }
    }
  }

  public getGrappleCooldown(): number {
    return this.grappleCooldown;
  }

  public dispose(): void {
    const mats = new Set<THREE.Material>();
    const geos = new Set<THREE.BufferGeometry>();
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        geos.add(obj.geometry);
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of list) mats.add(m);
      }
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    this.scene.remove(this.root);
  }
}
