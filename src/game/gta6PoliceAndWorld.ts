import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import { ProceduralTextureSet } from './textures';
import { Gta6StreetEventHudState } from './types';
import type { ColliderBox, WorldNpc, WorldVehicle } from './world';

// Smart Police (roadblocks + spike strips), Witness calling 100, Destructible City Props
// with tumbling bounce physics, Real Visual Car Damage tracking, Living NPCs (rain umbrellas,
// stunt-filming smartphones, Greet/Threaten/Rob social prompts), and 3 Random Street Events.

interface RoadblockUnit {
  group: THREE.Group;
  barricades: Array<{
    mesh: THREE.Group;
    wx: number;
    wz: number;
    smashed: boolean;
    vx: number;
    vy: number;
    vz: number;
    rx: number;
    rz: number;
  }>;
  beaconRed: THREE.MeshBasicMaterial;
  beaconBlue: THREE.MeshBasicMaterial;
  spikeX: number;
  spikeZ: number;
  spikeTriggered: boolean;
  cx: number;
  cz: number;
  heading: number; // road direction player travels along
  age: number;
}

interface BreakableProp {
  kind: 'cone' | 'bin' | 'crate' | 'cart' | 'lamp';
  mesh: THREE.Group;
  homeX: number;
  homeZ: number;
  homeRot: number;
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
  vrz: number;
  broken: boolean;
  respawnTimer: number;
  radius: number;
}

interface FlyingDebris {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  vx: number;
  vy: number;
  vz: number;
  vrx: number;
  vry: number;
  life: number;
}

interface VehicleDamageState {
  bumperDetached: boolean;
  hoodDetached: boolean;
  smokeTimer: number;
  fireTimer: number;
}

interface WitnessState {
  npc: WorldNpc;
  timeLeft: number;
  marker: THREE.Group;
  phone: THREE.Mesh;
}

type StreetEventKind = 'snatcher' | 'breakdown' | 'vip_convoy';

interface ActiveStreetEvent {
  kind: StreetEventKind;
  group: THREE.Group;
  marker: THREE.Mesh;
  x: number;
  z: number;
  heading: number;
  timeLeft: number;
  npcRig?: CharacterRig;
  walkPhase: number;
  interacted: boolean;
  speed: number;
  rewardCash: number;
}

export interface Gta6WorldCallbacks {
  onSmoke: (x: number, y: number, z: number, dark: boolean) => void;
  onSpark: (x: number, y: number, z: number) => void;
  onFire: (x: number, y: number, z: number) => void;
  onDebrisBurst: (x: number, y: number, z: number, colorHex: number) => void;
  onSpikeHit: () => void;
  onRoadblockSpawned: (distM: number) => void;
  onWitnessStarted: () => void;
  onWitnessReported: () => void;
  onWitnessCancelled: (reason: 'intimidated' | 'stopped') => void;
  onPropSmashed: (cash: number, respect: number) => void;
  onNpcFilmedStunt: (followers: number) => void;
  onEventStarted: (kind: StreetEventKind, title: string, subtitle: string) => void;
  onEventCompleted: (kind: StreetEventKind, title: string, cash: number, respect: number, followers: number) => void;
  onEventExpired: (title: string) => void;
  onPopup: (text: string, tone: 'cash' | 'respect' | 'alert' | 'gold' | 'cyan') => void;
}

export interface Gta6WorldUpdateInput {
  dt: number;
  elapsed: number;
  isPlaying: boolean;
  isMainCity: boolean;
  isIndoors: boolean;
  isCinematic: boolean;
  weather: string;
  wantedStars: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  isDriving: boolean;
  isSprinting: boolean;
  isAttacking: boolean;
  speedKmh: number;
  vehiclePunctured: boolean;
  currentVehicle: WorldVehicle | null;
  vehicles: WorldVehicle[];
  npcs: WorldNpc[];
  hasActiveMission: boolean;
  stuntPulse: boolean; // true on frame a stunt/nitro burst/wheelie/drift starts
  shotPoint: { x: number; z: number } | null;
}

const UMBRELLA_COLORS = [0xe11d48, 0x0ea5e9, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899, 0x14b8a6, 0xf97316];
const PROP_COORDS: Array<{ x: number; z: number; kind: BreakableProp['kind']; rot: number }> = [
  { x: -30.5, z: -48, kind: 'cone', rot: 0 },
  { x: -30.5, z: -20, kind: 'bin', rot: 0.2 },
  { x: -30.5, z: 14, kind: 'crate', rot: 0.1 },
  { x: -30.5, z: 46, kind: 'cart', rot: Math.PI / 2 },
  { x: -30.5, z: 68, kind: 'cone', rot: 0 },
  { x: -6.2, z: -60, kind: 'lamp', rot: 0 },
  { x: -6.2, z: -24, kind: 'bin', rot: 0 },
  { x: -6.2, z: 10, kind: 'cone', rot: 0.3 },
  { x: -6.2, z: 26, kind: 'cart', rot: Math.PI / 2 },
  { x: -6.2, z: 54, kind: 'crate', rot: 0.4 },
  { x: 6.2, z: -56, kind: 'cone', rot: 0 },
  { x: 6.2, z: -18, kind: 'cart', rot: -Math.PI / 2 },
  { x: 6.2, z: 18, kind: 'bin', rot: 0 },
  { x: 6.2, z: 44, kind: 'lamp', rot: Math.PI },
  { x: 6.2, z: 64, kind: 'crate', rot: 0 },
  { x: 30.5, z: -52, kind: 'bin', rot: 0 },
  { x: 30.5, z: -14, kind: 'cone', rot: 0 },
  { x: 30.5, z: 22, kind: 'crate', rot: 0.2 },
  { x: 30.5, z: 52, kind: 'cart', rot: -Math.PI / 2 },
  { x: 42.2, z: -42, kind: 'lamp', rot: 0 },
  { x: 42.2, z: -8, kind: 'bin', rot: 0 },
  { x: 42.2, z: 30, kind: 'cone', rot: 0 },
  { x: 42.2, z: 60, kind: 'crate', rot: 0.5 },
  { x: -42.2, z: -44, kind: 'crate', rot: 0 },
  { x: -42.2, z: -12, kind: 'cone', rot: 0 },
  { x: -42.2, z: 24, kind: 'bin', rot: 0 },
  { x: -42.2, z: 56, kind: 'lamp', rot: Math.PI },
  { x: -58, z: -30.5, kind: 'cone', rot: 0 },
  { x: -22, z: -30.5, kind: 'bin', rot: Math.PI / 2 },
  { x: 20, z: -30.5, kind: 'cart', rot: 0 },
  { x: 56, z: -30.5, kind: 'crate', rot: 0 },
  { x: -54, z: -6.2, kind: 'bin', rot: 0 },
  { x: -20, z: -6.2, kind: 'cone', rot: 0 },
  { x: 20, z: -6.2, kind: 'crate', rot: 0 },
  { x: 54, z: -6.2, kind: 'lamp', rot: Math.PI / 2 },
  { x: -58, z: 6.2, kind: 'cart', rot: Math.PI },
  { x: -20, z: 6.2, kind: 'bin', rot: 0 },
  { x: 22, z: 6.2, kind: 'cone', rot: 0 },
  { x: 58, z: 6.2, kind: 'crate', rot: 0 },
  { x: -52, z: 30.5, kind: 'cone', rot: 0 },
  { x: -18, z: 30.5, kind: 'crate', rot: 0.2 },
  { x: 18, z: 30.5, kind: 'bin', rot: 0 },
  { x: 52, z: 30.5, kind: 'cart', rot: 0 },
  { x: 66.2, z: 16, kind: 'lamp', rot: 0 },
];

export class Gta6PoliceAndWorld {
  private root = new THREE.Group();
  private propsGroup = new THREE.Group();
  private roadblockGroup = new THREE.Group();
  private npcFxGroup = new THREE.Group();
  private eventGroup = new THREE.Group();

  private props: BreakableProp[] = [];
  private debris: FlyingDebris[] = [];
  private roadblocks: RoadblockUnit[] = [];
  private damageMap = new Map<string, VehicleDamageState>();

  private witness: WitnessState | null = null;
  private witnessMarkerGroup: THREE.Group;
  private witnessPhoneMesh: THREE.Mesh;

  private umbrellas: THREE.Group[] = [];
  private npcPhones: THREE.Mesh[] = [];
  private flashRing: THREE.Mesh;
  private flashTimer = 0;
  private lastFilmAt = -20;

  private nearbySocialNpc: WorldNpc | null = null;
  private socialCooldownMap = new Map<string, number>();

  private activeEvent: ActiveStreetEvent | null = null;
  private nextEventTimer = 38;
  private lastEventKind: StreetEventKind | null = null;

  private textures: ProceduralTextureSet;
  private cb: Gta6WorldCallbacks;

  private roadblockColliders: ColliderBox[] = [];
  private roadblockAheadM: number | null = null;
  private lastRoadblockSpawnAt = -30;
  private rimSparkTimer = 0;
  private elapsed = 0;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, callbacks: Gta6WorldCallbacks) {
    this.textures = textures;
    this.cb = callbacks;
    this.root.name = 'gta6_police_world_root';
    this.root.add(this.propsGroup, this.roadblockGroup, this.npcFxGroup, this.eventGroup);

    // Build 44 pooled breakable props
    for (const def of PROP_COORDS) {
      const mesh = this.buildPropMesh(def.kind);
      mesh.position.set(def.x, 0, def.z);
      mesh.rotation.y = def.rot;
      this.propsGroup.add(mesh);
      this.props.push({
        kind: def.kind,
        mesh,
        homeX: def.x,
        homeZ: def.z,
        homeRot: def.rot,
        x: def.x,
        y: 0,
        z: def.z,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: def.rot,
        rz: 0,
        vrx: 0,
        vry: 0,
        vrz: 0,
        broken: false,
        respawnTimer: 0,
        radius: def.kind === 'cart' ? 1.15 : def.kind === 'crate' ? 0.8 : 0.6,
      });
    }

    // Reusable witness overhead '!' marker & glowing phone
    this.witnessMarkerGroup = new THREE.Group();
    const excMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), excMat);
    bar.position.y = 0.42;
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), excMat);
    dot.position.y = -0.02;
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 16), ringMat);
    halo.position.y = 0.28;
    this.witnessMarkerGroup.add(bar, dot, halo);
    this.witnessMarkerGroup.visible = false;
    this.npcFxGroup.add(this.witnessMarkerGroup);

    this.witnessPhoneMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.16, 0.03),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    this.witnessPhoneMesh.visible = false;
    this.npcFxGroup.add(this.witnessPhoneMesh);

    // 16 pooled rain umbrellas
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
    const canopyGeo = new THREE.ConeGeometry(0.72, 0.28, 10);
    const poleGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.05, 6);
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group();
      const canopy = new THREE.Mesh(
        canopyGeo,
        new THREE.MeshStandardMaterial({ color: UMBRELLA_COLORS[i % UMBRELLA_COLORS.length], roughness: 0.45 })
      );
      canopy.position.y = 1.02;
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 0.52;
      g.add(canopy, pole);
      g.visible = false;
      this.npcFxGroup.add(g);
      this.umbrellas.push(g);
    }

    // 8 pooled smartphones for NPCs filming player stunts
    const phoneGeo = new THREE.BoxGeometry(0.08, 0.15, 0.025);
    const phoneMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    for (let i = 0; i < 8; i++) {
      const pm = new THREE.Mesh(phoneGeo, phoneMat);
      pm.visible = false;
      this.npcFxGroup.add(pm);
      this.npcPhones.push(pm);
    }

    // Camera flash sparkle disc
    this.flashRing = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
    );
    this.flashRing.visible = false;
    this.npcFxGroup.add(this.flashRing);

    scene.add(this.root);
  }

  private buildPropMesh(kind: BreakableProp['kind']): THREE.Group {
    const g = new THREE.Group();
    if (kind === 'cone') {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.06, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
      );
      base.position.y = 0.03;
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
      );
      cone.position.y = 0.34;
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.12, 0.14, 10),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      stripe.position.y = 0.38;
      g.add(base, cone, stripe);
    } else if (kind === 'bin') {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.27, 0.88, 10),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.55, metalness: 0.25 })
      );
      body.position.y = 0.44;
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.1, 10),
        new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.5 })
      );
      lid.position.y = 0.92;
      g.add(body, lid);
    } else if (kind === 'crate') {
      const wood = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 });
      const trim = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), wood);
      box.position.y = 0.41;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.86), trim);
      slat.position.y = 0.41;
      g.add(box, slat);
    } else if (kind === 'cart') {
      const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
      const awning = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.6 });
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.95), wood);
      deck.position.y = 0.72;
      for (const sx of [-0.62, 0.62]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 10), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(sx, 0.28, 0.46);
        g.add(w);
        const w2 = w.clone();
        w2.position.z = -0.46;
        g.add(w2);
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 6), wood);
        p.position.set(sx, 1.32, 0);
        g.add(p);
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.1, 1.1), awning);
      roof.position.y = 1.88;
      const crate1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.24, 0.34),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      );
      crate1.position.set(-0.32, 0.95, 0);
      const crate2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.24, 0.34),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
      );
      crate2.position.set(0.28, 0.95, 0);
      g.add(deck, roof, crate1, crate2);
    } else {
      // Decorative breakable boulevard lamp post
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.09, 3.8, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 })
      );
      pole.position.y = 1.9;
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
      );
      globe.position.y = 3.92;
      g.add(pole, globe);
    }
    return g;
  }

  private launchProp(p: BreakableProp, ix: number, iz: number, power: number): void {
    if (p.broken) return;
    p.broken = true;
    p.respawnTimer = 45;
    const len = Math.hypot(ix, iz) || 1;
    p.vx = (ix / len) * power + (Math.random() - 0.5) * 2.5;
    p.vz = (iz / len) * power + (Math.random() - 0.5) * 2.5;
    p.vy = 3.8 + Math.min(7.5, power * 0.48);
    p.vrx = (Math.random() - 0.5) * 11;
    p.vry = (Math.random() - 0.5) * 9;
    p.vrz = (Math.random() - 0.5) * 11;
    const color =
      p.kind === 'cone'
        ? 0xf97316
        : p.kind === 'bin'
          ? 0x10b981
          : p.kind === 'cart'
            ? 0xfacc15
            : p.kind === 'lamp'
              ? 0xfef3c7
              : 0xb45309;
    this.cb.onDebrisBurst(p.x, 0.8, p.z, color);
    this.cb.onPropSmashed(15, 5);
  }

  private spawnFlyingDebris(x: number, y: number, z: number, colorHex: number, sx: number, sy: number, sz: number): void {
    if (this.debris.length > 18) return;
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45, metalness: 0.45 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    mesh.position.set(x, y, z);
    this.root.add(mesh);
    const ang = Math.random() * Math.PI * 2;
    const spd = 4 + Math.random() * 6;
    this.debris.push({
      mesh,
      mat,
      vx: Math.cos(ang) * spd,
      vy: 4.5 + Math.random() * 4,
      vz: Math.sin(ang) * spd,
      vrx: (Math.random() - 0.5) * 10,
      vry: (Math.random() - 0.5) * 10,
      life: 2.6,
    });
  }

  public notifyVehicleRepaired(vehicleId?: string): void {
    if (vehicleId) {
      this.damageMap.delete(vehicleId);
    } else {
      this.damageMap.clear();
    }
  }

  public notifyCrime(
    playerX: number,
    playerZ: number,
    wantedStars: number,
    npcs: WorldNpc[],
    isMainCity: boolean,
    isIndoors: boolean
  ): void {
    if (!isMainCity || isIndoors || wantedStars > 0 || this.witness) return;
    let best: WorldNpc | null = null;
    let bestD2 = 24 * 24;
    for (const n of npcs) {
      if (n.role !== 'civilian' || n.state === 'downed') continue;
      const dx = n.x - playerX;
      const dz = n.z - playerZ;
      const d2 = dx * dx + dz * dz;
      if (d2 > 2.2 * 2.2 && d2 < bestD2) {
        bestD2 = d2;
        best = n;
      }
    }
    if (!best) return;
    best.state = 'fleeing';
    best.heading = Math.atan2(best.x - playerX, best.z - playerZ);
    this.witness = {
      npc: best,
      timeLeft: 9.0,
      marker: this.witnessMarkerGroup,
      phone: this.witnessPhoneMesh,
    };
    this.witnessMarkerGroup.visible = true;
    this.witnessPhoneMesh.visible = true;
    this.cb.onWitnessStarted();
  }

  public clearWitness(): void {
    this.witness = null;
    this.witnessMarkerGroup.visible = false;
    this.witnessPhoneMesh.visible = false;
  }

  public clearRoadblocks(): void {
    for (const rb of this.roadblocks) {
      this.roadblockGroup.remove(rb.group);
      rb.beaconRed.dispose();
      rb.beaconBlue.dispose();
    }
    this.roadblocks = [];
    this.roadblockColliders = [];
    this.roadblockAheadM = null;
  }

  public intimidateWitness(playerX: number, playerZ: number): boolean {
    if (!this.witness) return false;
    const d = Math.hypot(this.witness.npc.x - playerX, this.witness.npc.z - playerZ);
    if (d > 6.2) return false;
    this.witness.npc.state = 'fleeing';
    this.clearWitness();
    this.cb.onWitnessCancelled('intimidated');
    return true;
  }

  public getWitnessHud(playerX: number, playerZ: number): {
    active: boolean;
    timeLeft: number;
    distanceM: number;
    canIntimidate: boolean;
  } | null {
    if (!this.witness) return null;
    const d = Math.hypot(this.witness.npc.x - playerX, this.witness.npc.z - playerZ);
    return {
      active: true,
      timeLeft: Math.max(0, Number(this.witness.timeLeft.toFixed(1))),
      distanceM: Math.round(d),
      canIntimidate: d <= 5.8,
    };
  }

  public getRoadblockColliders(): ColliderBox[] {
    return this.roadblockColliders;
  }

  public getRoadblockAheadM(): number | null {
    return this.roadblockAheadM;
  }

  public getNearbyNpcSocial(): { npcId: string; label: string } | null {
    if (!this.nearbySocialNpc) return null;
    return { npcId: this.nearbySocialNpc.id, label: 'Citizen' };
  }

  public performNpcSocial(
    action: 'greet' | 'threaten' | 'rob',
    playerX: number,
    playerZ: number
  ): { ok: boolean; cash: number; respect: number; followers: number; shouldWitness: boolean } {
    const npc = this.nearbySocialNpc;
    if (!npc || npc.state === 'downed') {
      return { ok: false, cash: 0, respect: 0, followers: 0, shouldWitness: false };
    }
    const d = Math.hypot(npc.x - playerX, npc.z - playerZ);
    if (d > 4.6) {
      return { ok: false, cash: 0, respect: 0, followers: 0, shouldWitness: false };
    }
    this.socialCooldownMap.set(npc.id, this.elapsed + 14);
    this.nearbySocialNpc = null;

    if (action === 'greet') {
      npc.heading = Math.atan2(playerX - npc.x, playerZ - npc.z);
      return { ok: true, cash: 0, respect: 10, followers: 15, shouldWitness: false };
    }
    if (action === 'threaten') {
      npc.state = 'fleeing';
      npc.heading = Math.atan2(npc.x - playerX, npc.z - playerZ);
      return { ok: true, cash: 0, respect: 12, followers: 0, shouldWitness: Math.random() < 0.35 };
    }
    // Rob
    npc.state = 'fleeing';
    npc.heading = Math.atan2(npc.x - playerX, npc.z - playerZ);
    const cash = 120 + Math.floor(Math.random() * 260);
    return { ok: true, cash, respect: 20, followers: 0, shouldWitness: true };
  }

  private spawnRoadblock(px: number, pz: number, heading: number): void {
    const dist = 48 + Math.random() * 10;
    const cx = Math.max(-105, Math.min(105, px + Math.sin(heading) * dist));
    const cz = Math.max(-105, Math.min(105, pz + Math.cos(heading) * dist));

    const group = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6 });
    const beaconRed = new THREE.MeshBasicMaterial({ color: 0xff2244 });
    const beaconBlue = new THREE.MeshBasicMaterial({ color: 0x2288ff });

    const barricades: RoadblockUnit['barricades'] = [];
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);

    for (const offset of [-3.4, 0, 3.4]) {
      const bg = new THREE.Group();
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.22), offset === 0 ? redMat : whiteMat);
      board.position.y = 0.78;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.22, 0.25), offset === 0 ? whiteMat : redMat);
      stripe.position.y = 0.78;
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.55), legMat);
      legL.position.set(-1.05, 0.45, 0);
      const legR = legL.clone();
      legR.position.x = 1.05;
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.28), offset < 0 ? beaconRed : beaconBlue);
      lamp.position.y = 1.24;
      bg.add(board, stripe, legL, legR, lamp);

      const wx = cx + rightX * offset;
      const wz = cz + rightZ * offset;
      bg.position.set(wx, 0, wz);
      bg.rotation.y = heading;
      group.add(bg);
      barricades.push({
        mesh: bg,
        wx,
        wz,
        smashed: false,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        rz: 0,
      });
    }

    // Yellow/black 3D spike strip laid slightly ahead of the barricades
    const spikeX = cx - Math.sin(heading) * 3.8;
    const spikeZ = cz - Math.cos(heading) * 3.8;
    const strip = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.08, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    base.position.y = 0.04;
    strip.add(base);
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.2 });
    const spikeGeo = new THREE.ConeGeometry(0.05, 0.22, 4);
    for (let i = -5; i <= 5; i++) {
      const sp = new THREE.Mesh(spikeGeo, spikeMat);
      sp.position.set(i * 0.52, 0.16, 0);
      strip.add(sp);
    }
    strip.position.set(spikeX, 0, spikeZ);
    strip.rotation.y = heading;
    group.add(strip);

    this.roadblockGroup.add(group);
    this.roadblocks.push({
      group,
      barricades,
      beaconRed,
      beaconBlue,
      spikeX,
      spikeZ,
      spikeTriggered: false,
      cx,
      cz,
      heading,
      age: 0,
    });
    this.lastRoadblockSpawnAt = this.elapsed;
    this.cb.onRoadblockSpawned(Math.round(dist));
  }

  public clearStreetEvent(): void {
    if (this.activeEvent) {
      this.eventGroup.remove(this.activeEvent.group);
      this.activeEvent = null;
    }
  }

  public triggerStreetEvent(playerX: number, playerZ: number, forcedKind?: StreetEventKind): void {
    this.clearStreetEvent();
    const kinds: StreetEventKind[] = ['snatcher', 'breakdown', 'vip_convoy'];
    const pool = kinds.filter((k) => k !== this.lastEventKind);
    const kind = forcedKind ?? pool[Math.floor(Math.random() * pool.length)];
    this.lastEventKind = kind;

    const ang = Math.random() * Math.PI * 2;
    const dist = 26 + Math.random() * 14;
    const x = Math.max(-88, Math.min(88, playerX + Math.cos(ang) * dist));
    const z = Math.max(-88, Math.min(88, playerZ + Math.sin(ang) * dist));

    const g = new THREE.Group();
    const markerColor = kind === 'snatcher' ? 0xf43f5e : kind === 'breakdown' ? 0xf59e0b : 0x38bdf8;
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.42, 0.9, 6),
      new THREE.MeshBasicMaterial({ color: markerColor })
    );
    marker.rotation.x = Math.PI;
    marker.position.y = 3.2;
    g.add(marker);

    let npcRig: CharacterRig | undefined;
    let rewardCash = 850;
    let title = 'Purse Snatcher!';
    let subtitle = 'Chor ko pakdo (+$850)';

    if (kind === 'snatcher') {
      npcRig = createNpcCharacter(0x18181b, 0x334155, 0xc68642, false, this.textures, undefined, 'gang');
      g.add(npcRig.group);
      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.24, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 })
      );
      bag.position.set(0.32, 0.92, 0.16);
      npcRig.group.add(bag);
    } else if (kind === 'breakdown') {
      rewardCash = 650;
      title = 'Car Breakdown';
      subtitle = 'Driver ki madad karo [E] (+$650)';
      const car = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.85, 4.1),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.5 })
      );
      body.position.y = 0.62;
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.68, 2.1),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
      );
      cabin.position.set(0, 1.32, -0.2);
      const hood = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.1, 1.15),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 })
      );
      hood.position.set(0, 1.38, 1.25);
      hood.rotation.x = -0.68;
      car.add(body, cabin, hood);
      g.add(car);
      npcRig = createNpcCharacter(0xf8fafc, 0x1e3a8a, 0x8d5524, true, this.textures);
      npcRig.group.position.set(1.5, 0, 1.2);
      g.add(npcRig.group);
    } else {
      rewardCash = 1000;
      title = 'VIP Convoy!';
      subtitle = 'Convoy ke paas jaakar salute karo (+$1,000)';
      for (const zOff of [-3.2, 3.2]) {
        const suv = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.05, 1.05, 4.4),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.75 })
        );
        body.position.y = 0.78;
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(1.88, 0.72, 2.8),
          new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 })
        );
        roof.position.set(0, 1.56, -0.25);
        const beacon = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.18, 0.26),
          new THREE.MeshBasicMaterial({ color: zOff > 0 ? 0xf59e0b : 0x38bdf8 })
        );
        beacon.position.set(0, 2.02, 0.4);
        suv.add(body, roof, beacon);
        suv.position.z = zOff;
        g.add(suv);
      }
      marker.position.y = 4.2;
    }

    g.position.set(x, 0, z);
    this.eventGroup.add(g);
    this.activeEvent = {
      kind,
      group: g,
      marker,
      x,
      z,
      heading: Math.atan2(-x, -z),
      timeLeft: 48,
      npcRig,
      walkPhase: 0,
      interacted: false,
      speed: kind === 'snatcher' ? 4.4 : kind === 'vip_convoy' ? 8.5 : 0,
      rewardCash,
    };
    this.nextEventTimer = 60;
    this.cb.onEventStarted(kind, title, subtitle);
  }

  public interactStreetEvent(playerX: number, playerZ: number): boolean {
    const ev = this.activeEvent;
    if (!ev) return false;
    const d = Math.hypot(ev.x - playerX, ev.z - playerZ);
    const req = ev.kind === 'vip_convoy' ? 9.5 : 5.2;
    if (d > req) return false;

    const kind = ev.kind;
    const reward = ev.rewardCash;
    this.clearStreetEvent();
    if (kind === 'snatcher') {
      this.cb.onEventCompleted(kind, 'Snatcher Caught!', reward, 45, 80);
    } else if (kind === 'breakdown') {
      this.cb.onEventCompleted(kind, 'Car Repaired!', reward, 35, 65);
    } else {
      this.cb.onEventCompleted(kind, 'VIP Convoy Escorted!', reward, 50, 120);
    }
    return true;
  }

  public getStreetEventHud(playerX: number, playerZ: number): Gta6StreetEventHudState | null {
    const ev = this.activeEvent;
    if (!ev) return null;
    const d = Math.hypot(ev.x - playerX, ev.z - playerZ);
    const req = ev.kind === 'vip_convoy' ? 9.5 : 5.2;
    return {
      kind: ev.kind,
      title: ev.kind === 'snatcher' ? 'Purse Snatcher' : ev.kind === 'breakdown' ? 'Car Breakdown' : 'VIP Convoy',
      subtitle:
        ev.kind === 'snatcher'
          ? 'Catch the fleeing thief'
          : ev.kind === 'breakdown'
            ? 'Jump-start driver car'
            : 'Overtake & salute SUVs',
      distanceM: Math.round(d),
      timeLeft: Math.ceil(ev.timeLeft),
      rewardCash: ev.rewardCash,
      canInteract: d <= req,
      interactLabel: ev.kind === 'snatcher' ? 'Catch Thief' : ev.kind === 'breakdown' ? 'Help Driver' : 'Salute VIP',
    };
  }

  public update(input: Gta6WorldUpdateInput): void {
    const dt = Math.min(input.dt, 0.08);
    this.elapsed = input.elapsed;

    const visibleMain = input.isMainCity && !input.isIndoors && !input.isCinematic;
    this.propsGroup.visible = visibleMain;
    this.roadblockGroup.visible = visibleMain;
    this.npcFxGroup.visible = visibleMain;
    this.eventGroup.visible = visibleMain;

    if (!visibleMain) {
      this.roadblockColliders = [];
      this.roadblockAheadM = null;
      this.nearbySocialNpc = null;
      return;
    }

    // 1. Breakable City Props
    for (const p of this.props) {
      if (!p.broken) {
        const dx = p.x - input.playerX;
        const dz = p.z - input.playerZ;
        const hitRad = p.radius + (input.isDriving ? 1.55 : input.isAttacking ? 1.5 : 0.72);
        if (dx * dx + dz * dz < hitRad * hitRad) {
          if (input.isDriving && input.speedKmh > 8) {
            this.launchProp(p, dx + Math.sin(input.playerHeading) * 1.4, dz + Math.cos(input.playerHeading) * 1.4, 6 + input.speedKmh * 0.14);
          } else if (input.isAttacking || input.isSprinting) {
            this.launchProp(p, dx, dz, input.isAttacking ? 7.5 : 4.2);
          }
        } else if (input.shotPoint) {
          const sx = p.x - input.shotPoint.x;
          const sz = p.z - input.shotPoint.z;
          if (sx * sx + sz * sz < 1.35 * 1.35) {
            this.launchProp(p, sx + (Math.random() - 0.5), sz + (Math.random() - 0.5), 7.2);
          }
        }
      } else {
        if (p.respawnTimer > 0) {
          p.respawnTimer -= dt;
          if (p.y > 0.02 || Math.abs(p.vy) > 0.2) {
            p.vy -= 18 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            p.rx += p.vrx * dt;
            p.ry += p.vry * dt;
            p.rz += p.vrz * dt;
            if (p.y < 0.05) {
              p.y = 0.05;
              p.vy = Math.abs(p.vy) * 0.34;
              p.vx *= 0.62;
              p.vz *= 0.62;
              p.vrx *= 0.6;
              p.vrz *= 0.6;
              if (Math.abs(p.vy) < 0.5) p.vy = 0;
            }
            p.mesh.position.set(p.x, p.y, p.z);
            p.mesh.rotation.set(p.rx, p.ry, p.rz);
          }
        } else {
          // Respawn only when player is reasonably far away
          const d2 = (p.homeX - input.playerX) ** 2 + (p.homeZ - input.playerZ) ** 2;
          if (d2 > 28 * 28) {
            p.broken = false;
            p.x = p.homeX;
            p.y = 0;
            p.z = p.homeZ;
            p.vx = p.vy = p.vz = 0;
            p.rx = p.rz = 0;
            p.ry = p.homeRot;
            p.mesh.position.set(p.x, 0, p.z);
            p.mesh.rotation.set(0, p.homeRot, 0);
          }
        }
      }
    }

    // 2. Flying detached car debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      d.vy -= 19 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.rotation.x += d.vrx * dt;
      d.mesh.rotation.y += d.vry * dt;
      if (d.mesh.position.y < 0.08) {
        d.mesh.position.y = 0.08;
        d.vy *= -0.35;
        d.vx *= 0.65;
        d.vz *= 0.65;
      }
      if (d.life <= 0) {
        this.root.remove(d.mesh);
        d.mesh.geometry.dispose();
        d.mat.dispose();
        this.debris.splice(i, 1);
      }
    }

    // 3. Real Visual Car Damage (smoke, detached bumper/hood debris, engine fire)
    for (const v of input.vehicles) {
      const ratio = v.maxHp > 0 ? v.hp / v.maxHp : 1;
      if (ratio >= 0.65 || v.wrecked) {
        if (ratio >= 0.92 && this.damageMap.has(v.id)) {
          this.damageMap.delete(v.id);
        }
        continue;
      }
      const d2 = (v.x - input.playerX) ** 2 + (v.z - input.playerZ) ** 2;
      if (d2 > 75 * 75) continue;

      let st = this.damageMap.get(v.id);
      if (!st) {
        st = { bumperDetached: false, hoodDetached: false, smokeTimer: 0, fireTimer: 0 };
        this.damageMap.set(v.id, st);
      }
      const hx = v.x + Math.sin(v.heading) * 1.45;
      const hz = v.z + Math.cos(v.heading) * 1.45;
      const hy = v.y + 1.05;

      st.smokeTimer -= dt;
      if (st.smokeTimer <= 0) {
        st.smokeTimer = ratio < 0.35 ? 0.16 : 0.32;
        this.cb.onSmoke(hx, hy, hz, ratio < 0.35);
      }
      if (ratio < 0.6 && !(v.hoodPopped && v.hoodPopped > 0.2)) {
        v.hoodPopped = 0.45;
      }
      if (ratio < 0.35 && !st.bumperDetached) {
        st.bumperDetached = true;
        this.spawnFlyingDebris(hx, v.y + 0.5, hz, v.baseColor || 0x334155, 1.55, 0.24, 0.32);
        this.cb.onSpark(hx, v.y + 0.6, hz);
      }
      if (ratio < 0.2 && !st.hoodDetached) {
        st.hoodDetached = true;
        this.spawnFlyingDebris(hx, hy + 0.1, hz, v.baseColor || 0x475569, 1.35, 0.1, 1.05);
      }
      if (ratio < 0.16) {
        st.fireTimer -= dt;
        if (st.fireTimer <= 0) {
          st.fireTimer = 0.14;
          this.cb.onFire(hx, hy, hz);
        }
      }
    }

    // Continuous rim sparks when driving with punctured tyres
    if (input.isDriving && input.vehiclePunctured && input.speedKmh > 10) {
      this.rimSparkTimer -= dt;
      if (this.rimSparkTimer <= 0) {
        this.rimSparkTimer = 0.08;
        this.cb.onSpark(
          input.playerX + (Math.random() - 0.5) * 1.1,
          input.playerY + 0.18,
          input.playerZ + (Math.random() - 0.5) * 1.1
        );
      }
    }

    // 4. Police Roadblocks & Spike Strips (wantedStars >= 2)
    this.roadblockColliders = [];
    this.roadblockAheadM = null;
    if (input.wantedStars >= 2 && input.isPlaying) {
      if (this.roadblocks.length < 2 && this.elapsed - this.lastRoadblockSpawnAt > 20) {
        this.spawnRoadblock(input.playerX, input.playerZ, input.playerHeading);
      }
    } else if (this.roadblocks.length > 0) {
      this.clearRoadblocks();
    }

    const blink = Math.floor(this.elapsed * 7) % 2 === 0;
    for (let i = this.roadblocks.length - 1; i >= 0; i--) {
      const rb = this.roadblocks[i];
      rb.age += dt;
      rb.beaconRed.color.setHex(blink ? 0xff2244 : 0x3b0812);
      rb.beaconBlue.color.setHex(blink ? 0x0a1e40 : 0x38bdf8);

      const distCenter = Math.hypot(rb.cx - input.playerX, rb.cz - input.playerZ);
      if (distCenter > 135 || rb.age > 55) {
        this.roadblockGroup.remove(rb.group);
        rb.beaconRed.dispose();
        rb.beaconBlue.dispose();
        this.roadblocks.splice(i, 1);
        continue;
      }

      if (distCenter < 75) {
        const fwdDot =
          ((rb.cx - input.playerX) * Math.sin(input.playerHeading) +
            (rb.cz - input.playerZ) * Math.cos(input.playerHeading)) /
          Math.max(1, distCenter);
        if (fwdDot > 0.35 && (this.roadblockAheadM === null || distCenter < this.roadblockAheadM)) {
          this.roadblockAheadM = Math.round(distCenter);
        }
      }

      // Check spike strip puncture
      if (!rb.spikeTriggered && input.isDriving) {
        const sd = Math.hypot(input.playerX - rb.spikeX, input.playerZ - rb.spikeZ);
        if (sd < 3.4) {
          rb.spikeTriggered = true;
          this.cb.onSpark(input.playerX, input.playerY + 0.25, input.playerZ);
          this.cb.onSpikeHit();
        }
      }

      for (const b of rb.barricades) {
        if (!b.smashed) {
          const d = Math.hypot(input.playerX - b.wx, input.playerZ - b.wz);
          if (input.isDriving && input.speedKmh > 22 && d < 2.2) {
            b.smashed = true;
            b.vx = Math.sin(input.playerHeading) * (9 + input.speedKmh * 0.14);
            b.vz = Math.cos(input.playerHeading) * (9 + input.speedKmh * 0.14);
            b.vy = 6.2;
            this.cb.onDebrisBurst(b.wx, 0.8, b.wz, 0xdc2626);
          } else {
            this.roadblockColliders.push({
              minX: b.wx - 1.15,
              maxX: b.wx + 1.15,
              minZ: b.wz - 0.55,
              maxZ: b.wz + 0.55,
              minY: 0,
              maxY: 1.4,
              label: 'roadblock',
            });
          }
        } else if (b.mesh.position.y > 0.05 || Math.abs(b.vy) > 0.2) {
          b.vy -= 18 * dt;
          b.mesh.position.x += b.vx * dt;
          b.mesh.position.y += b.vy * dt;
          b.mesh.position.z += b.vz * dt;
          b.rx += 7 * dt;
          b.rz += 5 * dt;
          b.mesh.rotation.set(b.rx, rb.heading, b.rz);
          if (b.mesh.position.y < 0.08) {
            b.mesh.position.y = 0.08;
            b.vy = 0;
            b.vx *= 0.4;
            b.vz *= 0.4;
          }
        }
      }
    }

    // 5. Witness calling 100
    if (this.witness) {
      const w = this.witness;
      if (w.npc.state === 'downed' || w.npc.hp <= 0) {
        this.clearWitness();
        this.cb.onWitnessCancelled('stopped');
      } else if (input.wantedStars > 0) {
        this.clearWitness();
      } else {
        w.timeLeft -= dt;
        w.marker.position.set(w.npc.x, 2.55 + Math.sin(this.elapsed * 7) * 0.14, w.npc.z);
        w.marker.rotation.y = this.elapsed * 3.8;
        w.phone.position.set(w.npc.x + Math.cos(w.npc.heading) * 0.28, 1.56, w.npc.z - Math.sin(w.npc.heading) * 0.28);
        if (w.timeLeft <= 0) {
          this.clearWitness();
          this.cb.onWitnessReported();
        }
      }
    }

    // 6. Living NPCs: Rain umbrellas, stunt-filming phones, social prompt
    const isRain = input.weather === 'rain' || input.weather === 'storm';
    let umbIdx = 0;
    let phoneIdx = 0;
    let bestSocial: WorldNpc | null = null;
    let bestSocialD = 3.6;
    let filmedThisFrame = false;

    for (const n of input.npcs) {
      if (n.role !== 'civilian' || n.state === 'downed') continue;
      const dx = n.x - input.playerX;
      const dz = n.z - input.playerZ;
      const d2 = dx * dx + dz * dz;
      if (d2 > 42 * 42) continue;

      if (isRain && umbIdx < this.umbrellas.length && n.state !== 'fleeing') {
        const u = this.umbrellas[umbIdx++];
        u.visible = true;
        u.position.set(n.x, 1.18, n.z);
        u.rotation.z = Math.sin(this.elapsed * 2.5 + umbIdx) * 0.08;
      }

      if (d2 < 18 * 18 && phoneIdx < this.npcPhones.length && n.state !== 'fleeing') {
        if (input.stuntPulse && this.elapsed - this.lastFilmAt > 6.5) {
          n.heading = Math.atan2(input.playerX - n.x, input.playerZ - n.z);
          const pm = this.npcPhones[phoneIdx++];
          pm.visible = true;
          pm.position.set(n.x + Math.sin(n.heading) * 0.45, 1.48, n.z + Math.cos(n.heading) * 0.45);
          if (!filmedThisFrame) {
            filmedThisFrame = true;
            this.flashRing.position.copy(pm.position);
            this.flashRing.visible = true;
            this.flashTimer = 0.22;
          }
        } else if (n.archetype === 'influencer' || n.archetype === 'tourist') {
          const pm = this.npcPhones[phoneIdx++];
          pm.visible = true;
          pm.position.set(n.x + Math.sin(n.heading) * 0.38, 1.38, n.z + Math.cos(n.heading) * 0.38);
        }
      }

      if (!input.isDriving && n.state !== 'fleeing') {
        const d = Math.sqrt(d2);
        const cd = this.socialCooldownMap.get(n.id) ?? 0;
        if (d < bestSocialD && this.elapsed >= cd) {
          bestSocialD = d;
          bestSocial = n;
        }
      }
    }
    for (let i = umbIdx; i < this.umbrellas.length; i++) this.umbrellas[i].visible = false;
    for (let i = phoneIdx; i < this.npcPhones.length; i++) this.npcPhones[i].visible = false;
    this.nearbySocialNpc = bestSocial;

    if (filmedThisFrame) {
      this.lastFilmAt = this.elapsed;
      this.cb.onNpcFilmedStunt(25);
    }
    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) this.flashRing.visible = false;
    }

    // 7. Random Street Events
    if (!this.activeEvent && input.isPlaying && !input.hasActiveMission && input.wantedStars === 0) {
      this.nextEventTimer -= dt;
      if (this.nextEventTimer <= 0) {
        this.triggerStreetEvent(input.playerX, input.playerZ);
      }
    } else if (this.activeEvent) {
      const ev = this.activeEvent;
      ev.timeLeft -= dt;
      ev.marker.rotation.y = this.elapsed * 3.2;
      ev.marker.position.y = (ev.kind === 'vip_convoy' ? 4.2 : 3.2) + Math.sin(this.elapsed * 5) * 0.25;

      if (ev.kind === 'snatcher') {
        const awayX = ev.x - input.playerX;
        const awayZ = ev.z - input.playerZ;
        const dist = Math.hypot(awayX, awayZ) || 1;
        if (dist < 22) {
          ev.heading = Math.atan2(awayX, awayZ);
        }
        ev.x = Math.max(-96, Math.min(96, ev.x + Math.sin(ev.heading) * ev.speed * dt));
        ev.z = Math.max(-96, Math.min(96, ev.z + Math.cos(ev.heading) * ev.speed * dt));
        if (Math.abs(ev.x) > 94 || Math.abs(ev.z) > 94) ev.heading += Math.PI * 0.65;
        ev.group.position.set(ev.x, 0, ev.z);
        if (ev.npcRig) {
          ev.npcRig.group.rotation.y = ev.heading;
          ev.walkPhase += dt * 11;
          const s = Math.sin(ev.walkPhase);
          ev.npcRig.leftThigh.rotation.x = s * 0.72;
          ev.npcRig.rightThigh.rotation.x = -s * 0.72;
          ev.npcRig.leftShoulder.rotation.x = -s * 0.85;
          ev.npcRig.rightShoulder.rotation.x = s * 0.85;
        }
        // Auto-catch if tackled/bumped by player
        if (dist < (input.isDriving ? 3.2 : 2.1)) {
          this.interactStreetEvent(input.playerX, input.playerZ);
          return;
        }
      } else if (ev.kind === 'breakdown') {
        if (Math.random() < dt * 3.5) {
          this.cb.onSmoke(ev.x, 1.35, ev.z + 1.25, true);
        }
        if (ev.npcRig) {
          ev.npcRig.rightShoulder.rotation.x = -2.4 + Math.sin(this.elapsed * 8) * 0.35;
        }
      } else if (ev.kind === 'vip_convoy') {
        ev.x += Math.sin(ev.heading) * ev.speed * dt;
        ev.z += Math.cos(ev.heading) * ev.speed * dt;
        if (Math.abs(ev.x) > 90 || Math.abs(ev.z) > 90) ev.heading += Math.PI * 0.5;
        ev.group.position.set(ev.x, 0, ev.z);
        ev.group.rotation.y = ev.heading;
      }

      if (ev.timeLeft <= 0) {
        const label = ev.kind === 'snatcher' ? 'Snatcher escaped' : ev.kind === 'breakdown' ? 'Driver got towed' : 'VIP convoy departed';
        this.clearStreetEvent();
        this.cb.onEventExpired(label);
      }
    }
  }

  public dispose(): void {
    this.clearRoadblocks();
    this.clearStreetEvent();
    for (const d of this.debris) {
      d.mesh.geometry.dispose();
      d.mat.dispose();
    }
    this.debris = [];
    this.root.removeFromParent();
  }
}
