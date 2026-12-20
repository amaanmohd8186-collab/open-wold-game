import * as THREE from 'three';
import { VEHICLE_SPECS } from './data';
import { CharacterRig, createVehicleMesh, VehicleRig } from './models';
import { ProceduralTextureSet } from './textures';
import { CabRideHudState, DroneHudState, FishingHudState, StateBiomeId } from './types';

export interface RoadNode {
  x: number;
  z: number;
  edges: Array<{ to: number; dist: number }>;
}

export interface RouteResult {
  points: Array<{ x: number; z: number }>;
  turnHint: string | null;
}

interface BaraatiActor {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Mesh;
  baseX: number;
  baseZ: number;
  phase: number;
  isDhol: boolean;
}

interface PigeonActor {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  anchorX: number;
  anchorZ: number;
  x: number;
  y: number;
  z: number;
  heading: number;
  state: 'pecking' | 'flying' | 'returning';
  timer: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitHeight: number;
  flapPhase: number;
  homeOffX: number;
  homeOffZ: number;
}

interface StreetDogActor {
  group: THREE.Group;
  legs: THREE.Mesh[];
  tail: THREE.Group;
  head: THREE.Group;
  anchorX: number;
  anchorZ: number;
  x: number;
  z: number;
  heading: number;
  targetX: number;
  targetZ: number;
  pauseTimer: number;
  walkPhase: number;
  happyTimer: number;
  petCooldown: number;
}

export interface StreetLifeTickResult {
  baraatNearby: boolean;
  isBaraatDancing: boolean;
  baraatPushX: number;
  baraatPushZ: number;
  dholBeat: { accent: boolean; volume: number } | null;
}

export interface FishingTickResult {
  hud: FishingHudState | null;
  splashIntensity: number;
  caught: { fishName: string; rewardCash: number } | null;
  escaped: boolean;
}

export interface CabTickResult {
  hud: CabRideHudState | null;
  honked: boolean;
  boarded: boolean;
  ridingPos: { x: number; y: number; z: number; heading: number } | null;
  arrived: { x: number; z: number; fare: number; destLabel: string } | null;
}

export interface DroneTickResult {
  hud: DroneHudState | null;
  autoRecalled: boolean;
}

// Reusable scratch vectors (zero per-frame GC allocations)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();

// Closed road loop for the Shaadi Baraat on the central mainland boulevards
const BARAAT_LOOP: Array<{ x: number; z: number }> = [
  { x: -38, z: 38 },
  { x: 38, z: 38 },
  { x: 38, z: -38 },
  { x: -38, z: -38 },
];

// 8-step Punjabi dhol groove accent mask
const DHOL_PATTERN = [1, 0, 1, 1, 0, 1, 0, 1];
const DHOL_ACCENT = [true, false, false, true, false, false, false, false];

const FISH_CATALOG: Record<string, Array<{ name: string; cash: number }>> = {
  kashmir: [
    { name: 'Dal Trout', cash: 360 },
    { name: 'Kashmir Snow Trout', cash: 480 },
    { name: 'Golden Mahseer', cash: 620 },
  ],
  varanasi: [
    { name: 'Ganga Rohu', cash: 220 },
    { name: 'Hilsa', cash: 410 },
    { name: 'Golden Mahseer', cash: 650 },
  ],
  goa: [
    { name: 'Silver Pomfret', cash: 290 },
    { name: 'Kingfish Surmai', cash: 440 },
    { name: 'Golden Mahseer', cash: 610 },
  ],
  kerala: [
    { name: 'Karimeen Pearl Spot', cash: 340 },
    { name: 'Malabar Pomfret', cash: 390 },
    { name: 'Hilsa', cash: 520 },
  ],
  default: [
    { name: 'Rohu', cash: 120 },
    { name: 'Pomfret', cash: 240 },
    { name: 'Hilsa', cash: 380 },
    { name: 'Dal Trout', cash: 460 },
    { name: 'Golden Mahseer', cash: 650 },
  ],
};

function buildMainRoadGraph(): RoadNode[] {
  const nodes: RoadNode[] = [];
  const keyToIdx = new Map<string, number>();
  const addNode = (x: number, z: number): number => {
    const k = `${x},${z}`;
    const existing = keyToIdx.get(k);
    if (existing !== undefined) return existing;
    const idx = nodes.length;
    nodes.push({ x, z, edges: [] });
    keyToIdx.set(k, idx);
    return idx;
  };
  const link = (a: number, b: number): void => {
    const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].z - nodes[b].z);
    if (!nodes[a].edges.some((e) => e.to === b)) nodes[a].edges.push({ to: b, dist: d });
    if (!nodes[b].edges.some((e) => e.to === a)) nodes[b].edges.push({ to: a, dist: d });
  };
  const linkCoords = (ax: number, az: number, bx: number, bz: number): void => {
    link(addNode(ax, az), addNode(bx, bz));
  };

  // Mainland asphalt boulevards strictly on [-76, -38, 38, 76]
  const roads = [-76, -38, 38, 76];
  for (let i = 0; i < roads.length; i++) {
    for (let j = 0; j < roads.length - 1; j++) {
      linkCoords(roads[i], roads[j], roads[i], roads[j + 1]);
      linkCoords(roads[j], roads[i], roads[j + 1], roads[i]);
    }
  }
  // Midpoint junctions on outer perimeter for airport & Grassrivers spurs
  linkCoords(-76, -38, -76, 0);
  linkCoords(-76, 0, -76, 38);
  linkCoords(-38, 76, 0, 76);
  linkCoords(0, 76, 38, 76);

  // Airport & West / South-West links
  linkCoords(-132, 38, -76, 38);
  linkCoords(-132, 0, -76, 0);
  linkCoords(-132, 0, -132, 38);
  linkCoords(-156, 112, -132, 38);
  linkCoords(-156, 112, -76, 76);

  // Grassrivers boardwalk link
  linkCoords(0, 76, 0, 93);
  linkCoords(0, 93, 0, 152);

  // North causeway bridge (z = -54)
  linkCoords(76, -76, 76, -54);
  linkCoords(76, -54, 76, -38);
  linkCoords(76, -54, 188, -54);

  // South causeway bridge (z = 36/38)
  linkCoords(76, 38, 188, 36);

  // Starfish Island & South Keys
  linkCoords(188, -54, 268, -54);
  linkCoords(188, -54, 188, 36);
  linkCoords(268, -54, 268, 36);
  linkCoords(188, 36, 268, 36);
  linkCoords(188, 36, 188, 62);
  linkCoords(188, 62, 188, 166);

  return nodes;
}

function wrapAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export class CityLifeExtrasController {
  private readonly scene: THREE.Scene;
  private readonly mainWorldGroup: THREE.Group;
  private readonly textures: ProceduralTextureSet;
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];

  // 1. Road Graph & Dijkstra reusable buffers
  private readonly roadNodes: RoadNode[];
  private readonly dijkDist: Float64Array;
  private readonly dijkPrev: Int16Array;
  private readonly dijkVisited: Uint8Array;

  // 2. Shaadi Baraat
  private readonly baraatRoot = new THREE.Group();
  private readonly baraatWheels: THREE.Object3D[] = [];
  private readonly baraatHorseHead = new THREE.Group();
  private readonly baraatHorseLegs: THREE.Mesh[] = [];
  private readonly baraatGroomTorso = new THREE.Group();
  private readonly baraatActors: BaraatiActor[] = [];
  private baraatSegIdx = 0;
  private baraatSegDist = 14;
  public baraatX = -24;
  public baraatZ = 38;
  private baraatHeading = Math.PI / 2;
  private baraatDanceTimer = 0;
  private baraatCooldown = 0;
  private dholStepTimer = 0;
  private dholStepIdx = 0;
  private baraatLoopElapsed = 0;

  // 3. Flocking Pigeons
  private readonly pigeonRoot = new THREE.Group();
  private readonly pigeons: PigeonActor[] = [];

  // 4. Friendly Street Dogs
  private readonly dogRoot = new THREE.Group();
  private readonly dogs: StreetDogActor[] = [];

  // 5. Fishing Mini-Game
  private readonly fishRoot = new THREE.Group();
  private readonly rodPivot = new THREE.Group();
  private readonly fishLine: THREE.Line;
  private readonly fishLinePos: Float32Array;
  private readonly bobber: THREE.Group;
  private readonly bobberRipple: THREE.Mesh;
  private readonly fishMesh: THREE.Group;
  private fishing: {
    phase: 'casting' | 'waiting' | 'bite' | 'reel' | 'caught';
    timer: number;
    duration: number;
    progress: number;
    waterX: number;
    waterZ: number;
    fishName: string;
    rewardCash: number;
    caughtEmitted: boolean;
  } | null = null;
  private fishingHudCache: FishingHudState = {
    phase: 'casting',
    progressPct: 0,
    timerPct: 100,
    fishName: '',
    rewardCash: 0,
    prompt: '',
  };

  // 6. Passenger Cab / Auto Ride
  private readonly cabRoot = new THREE.Group();
  private cabRig: VehicleRig | null = null;
  private cabKindBuilt: 'kaali_peeli' | 'rickshaw' | null = null;
  private cabDriver: THREE.Group | null = null;
  private cab: {
    phase: 'arriving' | 'riding';
    preferAuto: boolean;
    vehicleLabel: string;
    destX: number;
    destZ: number;
    destLabel: string;
    fare: number;
    hurry: boolean;
    x: number;
    y: number;
    z: number;
    heading: number;
    speed: number;
    wheelSpin: number;
    honkSent: boolean;
    boardPause: number;
    route: Array<{ x: number; z: number }>;
    routeIdx: number;
  } | null = null;
  private cabHudCache: CabRideHudState = {
    phase: 'arriving',
    vehicleLabel: 'Kaali-Peeli Cab',
    destLabel: '',
    distanceM: 0,
    hurry: false,
    fare: 40,
  };

  // 7. Flyable RC Camera Drone
  private readonly droneRoot = new THREE.Group();
  private readonly droneBody = new THREE.Group();
  private readonly droneRotors: THREE.Object3D[] = [];
  private readonly droneEmpRing: THREE.Mesh;
  private readonly droneEmpMat: THREE.MeshBasicMaterial;
  private drone: {
    active: boolean;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    yaw: number;
    battery: number;
    empCooldown: number;
    empFxTimer: number;
  } = {
    active: false,
    x: 0,
    y: 4,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    battery: 100,
    empCooldown: 0,
    empFxTimer: 0,
  };
  private droneHudCache: DroneHudState = {
    active: false,
    altitudeM: 0,
    distanceM: 0,
    maxRangeM: 160,
    batteryPct: 100,
    empCooldownSec: 0,
  };

  constructor(scene: THREE.Scene, mainWorldGroup: THREE.Group, textures: ProceduralTextureSet) {
    this.scene = scene;
    this.mainWorldGroup = mainWorldGroup;
    this.textures = textures;

    // Road graph + Dijkstra arrays
    this.roadNodes = buildMainRoadGraph();
    const n = this.roadNodes.length;
    this.dijkDist = new Float64Array(n);
    this.dijkPrev = new Int16Array(n);
    this.dijkVisited = new Uint8Array(n);

    // Build main-city street life (auto-hidden when swapping to state biomes/interiors)
    this.buildBaraat();
    this.buildPigeons();
    this.buildStreetDogs();
    this.mainWorldGroup.add(this.baraatRoot, this.pigeonRoot, this.dogRoot);

    // Build scene-level fishing rig (works in main city & all biomes)
    this.fishRoot.visible = false;
    const { line, posArr, bobber, ripple, fishMesh } = this.buildFishingRig();
    this.fishLine = line;
    this.fishLinePos = posArr;
    this.bobber = bobber;
    this.bobberRipple = ripple;
    this.fishMesh = fishMesh;
    this.scene.add(this.fishRoot);

    // Cab container (vehicle rig instantiated lazily on first call)
    this.cabRoot.visible = false;
    this.scene.add(this.cabRoot);

    // RC Drone container
    this.droneRoot.visible = false;
    const empRingGeo = this.trackGeo(new THREE.TorusGeometry(0.65, 0.14, 8, 28));
    empRingGeo.rotateX(Math.PI / 2);
    this.droneEmpMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ) as THREE.MeshBasicMaterial;
    this.droneEmpRing = new THREE.Mesh(empRingGeo, this.droneEmpMat);
    this.droneEmpRing.visible = false;
    this.scene.add(this.droneEmpRing);
    this.buildDrone();
    this.scene.add(this.droneRoot);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  // =========================================================================
  // 1. ROAD GRAPH & DIJKSTRA GPS ROUTER
  // =========================================================================
  private findNearestNode(x: number, z: number): number {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < this.roadNodes.length; i++) {
      const nd = this.roadNodes[i];
      const d = (nd.x - x) * (nd.x - x) + (nd.z - z) * (nd.z - z);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  public computeRoadRoute(sx: number, sz: number, tx: number, tz: number, inBiome: boolean): RouteResult {
    const directDist = Math.hypot(tx - sx, tz - sz);
    const sameSideMain = sx < 105 && tx < 105 && sz < 96 && tz < 96;
    const sameSideIsland = sx > 155 && tx > 155 && sz < 95 && tz < 95;

    if (inBiome || (directDist < 36 && (sameSideMain || sameSideIsland))) {
      const pts = [
        { x: sx, z: sz },
        { x: tx, z: tz },
      ];
      return {
        points: pts,
        turnHint: directDist < 16 ? `Arrive in ${Math.max(1, Math.round(directDist))}m` : `Straight ${Math.round(directDist)}m`,
      };
    }

    const startIdx = this.findNearestNode(sx, sz);
    const endIdx = this.findNearestNode(tx, tz);
    const n = this.roadNodes.length;
    this.dijkDist.fill(Infinity);
    this.dijkPrev.fill(-1);
    this.dijkVisited.fill(0);
    this.dijkDist[startIdx] = 0;

    for (let step = 0; step < n; step++) {
      let u = -1;
      let bestD = Infinity;
      for (let i = 0; i < n; i++) {
        if (!this.dijkVisited[i] && this.dijkDist[i] < bestD) {
          bestD = this.dijkDist[i];
          u = i;
        }
      }
      if (u === -1 || u === endIdx) break;
      this.dijkVisited[u] = 1;
      const edges = this.roadNodes[u].edges;
      for (let e = 0; e < edges.length; e++) {
        const v = edges[e].to;
        if (this.dijkVisited[v]) continue;
        const alt = bestD + edges[e].dist;
        if (alt < this.dijkDist[v]) {
          this.dijkDist[v] = alt;
          this.dijkPrev[v] = u;
        }
      }
    }

    const nodePath: Array<{ x: number; z: number }> = [];
    if (this.dijkDist[endIdx] < Infinity) {
      let cur = endIdx;
      while (cur !== -1) {
        nodePath.push({ x: this.roadNodes[cur].x, z: this.roadNodes[cur].z });
        cur = this.dijkPrev[cur];
      }
      nodePath.reverse();
    }

    // Trim immediate backtrack node if player is already between node 0 and node 1
    while (nodePath.length >= 2) {
      const a = nodePath[0];
      const b = nodePath[1];
      const dot = (a.x - sx) * (b.x - a.x) + (a.z - sz) * (b.z - a.z);
      if (dot < -12 || Math.hypot(a.x - sx, a.z - sz) < 7) {
        nodePath.shift();
      } else {
        break;
      }
    }
    while (nodePath.length >= 2) {
      const last = nodePath[nodePath.length - 1];
      const prev = nodePath[nodePath.length - 2];
      const dot = (tx - last.x) * (last.x - prev.x) + (tz - last.z) * (last.z - prev.z);
      if (dot < -12 || Math.hypot(last.x - tx, last.z - tz) < 7) {
        nodePath.pop();
      } else {
        break;
      }
    }

    const points: Array<{ x: number; z: number }> = [{ x: sx, z: sz }, ...nodePath, { x: tx, z: tz }];
    const turnHint = this.computeTurnHint(points);
    return { points, turnHint };
  }

  public computeTurnHint(points: Array<{ x: number; z: number }>, px?: number, pz?: number): string | null {
    if (points.length < 2) return null;
    const sx = px ?? points[0].x;
    const sz = pz ?? points[0].z;
    const next = points[1];
    const distNext = Math.hypot(next.x - sx, next.z - sz);
    if (points.length === 2) {
      return distNext < 18 ? `Arrive in ${Math.max(1, Math.round(distNext))}m` : `Straight ${Math.round(distNext)}m`;
    }
    const after = points[2];
    const ax = next.x - sx;
    const az = next.z - sz;
    const bx = after.x - next.x;
    const bz = after.z - next.z;
    const la = Math.hypot(ax, az);
    const lb = Math.hypot(bx, bz);
    if (la < 1 || lb < 1) return `Straight ${Math.round(distNext)}m`;
    // Right-handed Y-up: heading sin(h)=x, cos(h)=z -> left turn gives ax*bz - az*bx < 0?
    // Check: forward (0, 1) -> left (+1, 0): 0*0 - 1*1 = -1 (wait: in Three.js, facing +Z, +X is screen-left!)
    const cross = (ax * bz - az * bx) / (la * lb);
    const dot = (ax * bx + az * bz) / (la * lb);
    const rounded = Math.max(5, Math.round(distNext));
    if (dot < -0.65) return `U-Turn in ${rounded}m`;
    if (cross < -0.35) return `Turn Left in ${rounded}m`;
    if (cross > 0.35) return `Turn Right in ${rounded}m`;
    return `Straight ${rounded}m`;
  }

  // =========================================================================
  // 2. SHAADI BARAAT PROCESSION
  // =========================================================================
  private buildBaraat(): void {
    const creamMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35, metalness: 0.12 }));
    const goldMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.82 }));
    const crimsonMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 }));
    const marigoldOrange = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }));
    const marigoldYellow = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }));
    const bulbMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde68a, emissiveIntensity: 2.2, roughness: 0.2 }),
    );
    const skinMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xc68652, roughness: 0.65 }));
    const whiteHorseMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 }));
    const woodMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 }));

    // Ornate buggy base
    const deck = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.15, 0.36, 2.75)), creamMat);
    deck.position.set(0, 0.86, 0);
    deck.castShadow = true;
    this.baraatRoot.add(deck);

    const trimRail = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.26, 0.14, 2.86)), goldMat);
    trimRail.position.set(0, 1.06, 0);
    this.baraatRoot.add(trimRail);

    const velvetSeat = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.72, 0.52, 0.92)), crimsonMat);
    velvetSeat.position.set(0, 1.32, -0.58);
    this.baraatRoot.add(velvetSeat);

    const seatBack = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.76, 0.96, 0.22)), crimsonMat);
    seatBack.position.set(0, 1.85, -0.96);
    this.baraatRoot.add(seatBack);

    // 4 spoked brass wheels
    const wheelGeo = this.trackGeo(new THREE.TorusGeometry(0.48, 0.055, 8, 18));
    wheelGeo.rotateY(Math.PI / 2);
    const spokeGeo = this.trackGeo(new THREE.BoxGeometry(0.04, 0.9, 0.04));
    const wheelOffsets: Array<[number, number]> = [
      [-1.12, 0.88],
      [1.12, 0.88],
      [-1.12, -0.92],
      [1.12, -0.92],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.5, wz);
      wg.add(new THREE.Mesh(wheelGeo, goldMat));
      const s1 = new THREE.Mesh(spokeGeo, goldMat);
      const s2 = new THREE.Mesh(spokeGeo, goldMat);
      s2.rotation.x = Math.PI / 2;
      wg.add(s1, s2);
      this.baraatRoot.add(wg);
      this.baraatWheels.push(wg);
    }

    // 4 corner pillars + royal dome canopy
    const pillarGeo = this.trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 1.85, 8));
    const bulbGeo = this.trackGeo(new THREE.SphereGeometry(0.065, 6, 6));
    const flowerGeo = this.trackGeo(new THREE.SphereGeometry(0.11, 6, 6));
    for (const px of [-0.94, 0.94]) {
      for (const pz of [-1.18, 1.18]) {
        const p = new THREE.Mesh(pillarGeo, goldMat);
        p.position.set(px, 1.98, pz);
        this.baraatRoot.add(p);
        const b = new THREE.Mesh(bulbGeo, bulbMat);
        b.position.set(px, 2.86, pz);
        this.baraatRoot.add(b);
      }
    }
    const roof = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.22, 0.16, 2.66)), crimsonMat);
    roof.position.set(0, 2.94, 0);
    roof.castShadow = true;
    this.baraatRoot.add(roof);

    const dome = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.72, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), crimsonMat);
    dome.position.set(0, 3.0, 0);
    this.baraatRoot.add(dome);
    const finial = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.12, 0.42, 8)), goldMat);
    finial.position.set(0, 3.88, 0);
    this.baraatRoot.add(finial);

    // Marigold garlands draped around roof eaves
    for (let i = -4; i <= 4; i++) {
      const z = i * 0.29;
      const sag = Math.cos(i * 0.78) * 0.14;
      const mat = i % 2 === 0 ? marigoldOrange : marigoldYellow;
      for (const sx of [-1.1, 1.1]) {
        const fl = new THREE.Mesh(flowerGeo, mat);
        fl.position.set(sx, 2.74 - Math.abs(sag), z);
        this.baraatRoot.add(fl);
      }
    }
    for (let i = -3; i <= 3; i++) {
      const fl = new THREE.Mesh(flowerGeo, i % 2 === 0 ? marigoldYellow : marigoldOrange);
      fl.position.set(i * 0.3, 2.74, 1.33);
      this.baraatRoot.add(fl);
    }

    // Groom (sherwani + crimson safa)
    this.baraatGroomTorso.position.set(0, 1.62, -0.52);
    const gBody = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.68, 10)), creamMat);
    gBody.position.y = 0.34;
    const gGarland = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(0.18, 0.055, 6, 12)), marigoldOrange);
    gGarland.position.set(0, 0.46, 0.14);
    const gHead = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.17, 10, 8)), skinMat);
    gHead.position.y = 0.84;
    const gSafa = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.21, 0.18, 0.18, 10)), crimsonMat);
    gSafa.position.y = 0.99;
    const gKalgi = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.05, 0.16, 6)), goldMat);
    gKalgi.position.set(0, 1.14, 0.12);
    this.baraatGroomTorso.add(gBody, gGarland, gHead, gSafa, gKalgi);
    this.baraatRoot.add(this.baraatGroomTorso);

    // White wedding horse (ghori) out front
    const horseGroup = new THREE.Group();
    horseGroup.position.set(0, 0, 2.65);
    const hBody = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.56, 0.62, 1.38)), whiteHorseMat);
    hBody.position.y = 1.08;
    hBody.castShadow = true;
    const hSaddle = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.6, 0.16, 0.56)), crimsonMat);
    hSaddle.position.y = 1.38;
    horseGroup.add(hBody, hSaddle);

    this.baraatHorseHead.position.set(0, 1.32, 0.58);
    const hNeck = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.26, 0.62, 0.32)), whiteHorseMat);
    hNeck.position.set(0, 0.24, 0.16);
    hNeck.rotation.x = 0.42;
    const hSnout = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.24, 0.24, 0.48)), whiteHorseMat);
    hSnout.position.set(0, 0.52, 0.42);
    this.baraatHorseHead.add(hNeck, hSnout);
    horseGroup.add(this.baraatHorseHead);

    const hLegGeo = this.trackGeo(new THREE.CylinderGeometry(0.075, 0.06, 0.86, 6));
    for (const [lx, lz] of [
      [-0.2, 0.48],
      [0.2, 0.48],
      [-0.2, -0.48],
      [0.2, -0.48],
    ]) {
      const leg = new THREE.Mesh(hLegGeo, whiteHorseMat);
      leg.position.set(lx, 0.44, lz);
      horseGroup.add(leg);
      this.baraatHorseLegs.push(leg);
    }
    // Shafts connecting horse to buggy
    const shaftGeo = this.trackGeo(new THREE.BoxGeometry(0.06, 0.06, 1.75));
    for (const sx of [-0.42, 0.42]) {
      const shaft = new THREE.Mesh(shaftGeo, goldMat);
      shaft.position.set(sx, 0.92, -0.95);
      horseGroup.add(shaft);
    }
    this.baraatRoot.add(horseGroup);

    // 2 glowing brass umbrella light-bearers flanking rear corners
    const lampPoleGeo = this.trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 2.35, 6));
    const lampHaloGeo = this.trackGeo(new THREE.TorusGeometry(0.42, 0.065, 6, 14));
    for (const sx of [-1.85, 1.85]) {
      const lg = new THREE.Group();
      lg.position.set(sx, 0, -0.4);
      const pole = new THREE.Mesh(lampPoleGeo, goldMat);
      pole.position.y = 1.65;
      const halo = new THREE.Mesh(lampHaloGeo, bulbMat);
      halo.position.y = 2.85;
      lg.add(pole, halo);
      const bearer = this.createMiniDancer(0xfef08a, skinMat, false);
      lg.add(bearer.group);
      this.baraatRoot.add(lg);
      this.baraatActors.push({ ...bearer, baseX: 0, baseZ: 0, phase: sx > 0 ? 1.1 : 2.7 });
    }

    // 2 dhol-walas ahead of the horse
    for (let i = 0; i < 2; i++) {
      const sx = i === 0 ? -1.45 : 1.45;
      const d = this.createMiniDancer(i === 0 ? 0xf97316 : 0xdc2626, skinMat, true, woodMat, creamMat);
      d.group.position.set(sx, 0, 4.15);
      this.baraatRoot.add(d.group);
      this.baraatActors.push({ ...d, baseX: sx, baseZ: 4.15, phase: i * Math.PI * 0.5 });
    }

    // 6 dancing baraatis in festive Indian attire
    const palette = [0xec4899, 0xf59e0b, 0x2563eb, 0x10b981, 0xeab308, 0xe11d48];
    const dancerCoords: Array<[number, number]> = [
      [-1.2, 5.6],
      [0.15, 6.2],
      [1.35, 5.5],
      [-2.15, 2.4],
      [2.15, 2.5],
      [0.0, 4.95],
    ];
    for (let i = 0; i < dancerCoords.length; i++) {
      const [dx, dz] = dancerCoords[i];
      const d = this.createMiniDancer(palette[i], skinMat, false);
      d.group.position.set(dx, 0, dz);
      this.baraatRoot.add(d.group);
      this.baraatActors.push({ ...d, baseX: dx, baseZ: dz, phase: i * 1.15 });
    }

    this.baraatRoot.position.set(this.baraatX, 0, this.baraatZ);
    this.baraatRoot.rotation.y = this.baraatHeading;
  }

  private createMiniDancer(
    kurtaColor: number,
    skinMat: THREE.Material,
    isDhol: boolean,
    woodMat?: THREE.Material,
    drumHeadMat?: THREE.Material,
  ): Omit<BaraatiActor, 'baseX' | 'baseZ' | 'phase'> {
    const group = new THREE.Group();
    const kurtaMat = this.trackMat(new THREE.MeshStandardMaterial({ color: kurtaColor, roughness: 0.55 }));
    const pantMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));

    const legs = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.14, 0.12, 0.72, 6)), pantMat);
    legs.position.y = 0.36;
    const torso = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 0.62, 7)), kurtaMat);
    torso.position.y = 0.98;
    const head = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.14, 7, 6)), skinMat);
    head.position.y = 1.44;
    const turban = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.15, 0.14, 0.1, 7)), kurtaMat);
    turban.position.y = 1.56;
    group.add(legs, torso, head, turban);

    const armGeo = this.trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.48, 5));
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.22, 1.22, 0);
    const laMesh = new THREE.Mesh(armGeo, kurtaMat);
    laMesh.position.y = -0.22;
    leftArm.add(laMesh);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.22, 1.22, 0);
    const raMesh = new THREE.Mesh(armGeo, kurtaMat);
    raMesh.position.y = -0.22;
    rightArm.add(raMesh);
    group.add(leftArm, rightArm);

    if (isDhol && woodMat && drumHeadMat) {
      const barrel = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.19, 0.19, 0.54, 8)), woodMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0, 0.94, 0.28);
      const capL = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.195, 0.195, 0.04, 8)), drumHeadMat);
      capL.rotation.z = Math.PI / 2;
      capL.position.set(-0.27, 0.94, 0.28);
      const capR = capL.clone();
      capR.position.x = 0.27;
      group.add(barrel, capL, capR);
    }

    return { group, leftArm, rightArm, head, isDhol };
  }

  public isPlayerNearBaraat(px: number, pz: number): boolean {
    if (!this.mainWorldGroup.visible) return false;
    return Math.hypot(px - this.baraatX, pz - this.baraatZ) < 8.5;
  }

  public triggerBaraatDance(): { started: boolean; cooldownLeft?: number } {
    if (this.baraatDanceTimer > 0) return { started: false };
    if (this.baraatCooldown > 0) return { started: false, cooldownLeft: Math.ceil(this.baraatCooldown) };
    this.baraatDanceTimer = 3.2;
    this.baraatCooldown = 12.0;
    return { started: true };
  }

  // =========================================================================
  // 3. FLOCKING STREET PIGEONS (24)
  // =========================================================================
  private buildPigeons(): void {
    const bodyGeo = this.trackGeo(new THREE.SphereGeometry(0.11, 7, 6));
    bodyGeo.scale(0.85, 0.78, 1.35);
    const headGeo = this.trackGeo(new THREE.SphereGeometry(0.06, 6, 5));
    const wingGeo = this.trackGeo(new THREE.BoxGeometry(0.22, 0.018, 0.13));
    const bodyMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65 }));
    const wingMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }));
    const neckMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4, metalness: 0.25 }));

    const anchors: Array<[number, number]> = [
      [0, -14], // India Gate
      [-8, 8], // Central Park
      [88, -10], // Beach Promenade
    ];
    for (let f = 0; f < anchors.length; f++) {
      const [ax, az] = anchors[f];
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.12;
        const neck = new THREE.Mesh(headGeo, neckMat);
        neck.position.set(0, 0.21, 0.11);
        g.add(body, neck);

        const lw = new THREE.Group();
        lw.position.set(-0.07, 0.15, 0.01);
        const lwm = new THREE.Mesh(wingGeo, wingMat);
        lwm.position.x = -0.1;
        lw.add(lwm);

        const rw = new THREE.Group();
        rw.position.set(0.07, 0.15, 0.01);
        const rwm = new THREE.Mesh(wingGeo, wingMat);
        rwm.position.x = 0.1;
        rw.add(rwm);
        g.add(lw, rw);

        const ang = (i / 8) * Math.PI * 2 + f * 0.7;
        const rad = 1.2 + (i % 3) * 1.15;
        const ox = Math.cos(ang) * rad;
        const oz = Math.sin(ang) * rad;
        g.position.set(ax + ox, 0.02, az + oz);
        g.rotation.y = ang + 1.5;
        this.pigeonRoot.add(g);

        this.pigeons.push({
          group: g,
          leftWing: lw,
          rightWing: rw,
          anchorX: ax,
          anchorZ: az,
          x: ax + ox,
          y: 0.02,
          z: az + oz,
          heading: ang + 1.5,
          state: 'pecking',
          timer: 1 + (i % 4) * 0.6,
          orbitAngle: ang,
          orbitRadius: 8 + (i % 4) * 2.2,
          orbitHeight: 7 + (i % 3) * 2.4,
          flapPhase: i * 0.9,
          homeOffX: ox,
          homeOffZ: oz,
        });
      }
    }
  }

  public scarePigeonsNear(x: number, z: number, radius: number): void {
    if (!this.mainWorldGroup.visible) return;
    const r2 = radius * radius;
    for (let i = 0; i < this.pigeons.length; i++) {
      const p = this.pigeons[i];
      if (p.state === 'flying') continue;
      const dx = p.x - x;
      const dz = p.z - z;
      if (dx * dx + dz * dz <= r2) {
        p.state = 'flying';
        p.timer = 6.2 + ((i * 1.37) % 3.8);
        p.orbitAngle = Math.atan2(dz, dx);
        p.flapPhase = i * 0.8;
      }
    }
  }

  // =========================================================================
  // 4. FRIENDLY STREET DOGS (5)
  // =========================================================================
  private buildStreetDogs(): void {
    const coats = [0xd97706, 0xe7c89b, 0x92400e, 0xc28a4b, 0xb45309];
    const spots: Array<[number, number]> = [
      [14, 16],
      [-28, 22],
      [62, 12],
      [-64, 24],
      [-146, 108],
    ];
    const bodyGeo = this.trackGeo(new THREE.BoxGeometry(0.28, 0.28, 0.64));
    const headGeo = this.trackGeo(new THREE.BoxGeometry(0.22, 0.21, 0.24));
    const snoutGeo = this.trackGeo(new THREE.BoxGeometry(0.12, 0.1, 0.14));
    const earGeo = this.trackGeo(new THREE.BoxGeometry(0.07, 0.12, 0.08));
    const legGeo = this.trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.28, 5));
    const tailGeo = this.trackGeo(new THREE.CylinderGeometry(0.024, 0.036, 0.28, 5));
    const noseMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
    const collarMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));

    for (let i = 0; i < spots.length; i++) {
      const [ax, az] = spots[i];
      const mat = this.trackMat(new THREE.MeshStandardMaterial({ color: coats[i], roughness: 0.78 }));
      const g = new THREE.Group();

      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 0.36;
      body.castShadow = true;
      const collar = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.26, 0.06, 0.06)), collarMat);
      collar.position.set(0, 0.44, 0.29);
      g.add(body, collar);

      const head = new THREE.Group();
      head.position.set(0, 0.5, 0.36);
      const hMesh = new THREE.Mesh(headGeo, mat);
      const snout = new THREE.Mesh(snoutGeo, mat);
      snout.position.set(0, -0.04, 0.16);
      const nose = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.03, 5, 5)), noseMat);
      nose.position.set(0, -0.02, 0.23);
      const earL = new THREE.Mesh(earGeo, mat);
      earL.position.set(-0.1, 0.1, -0.02);
      earL.rotation.z = 0.25;
      const earR = new THREE.Mesh(earGeo, mat);
      earR.position.set(0.1, 0.1, -0.02);
      earR.rotation.z = -0.25;
      head.add(hMesh, snout, nose, earL, earR);
      g.add(head);

      const tail = new THREE.Group();
      tail.position.set(0, 0.46, -0.31);
      const tMesh = new THREE.Mesh(tailGeo, mat);
      tMesh.position.set(0, 0.11, -0.07);
      tMesh.rotation.x = -0.6;
      tail.add(tMesh);
      g.add(tail);

      const legs: THREE.Mesh[] = [];
      for (const [lx, lz] of [
        [-0.09, 0.21],
        [0.09, 0.21],
        [-0.09, -0.21],
        [0.09, -0.21],
      ]) {
        const leg = new THREE.Mesh(legGeo, mat);
        leg.position.set(lx, 0.14, lz);
        g.add(leg);
        legs.push(leg);
      }

      g.position.set(ax, 0, az);
      this.dogRoot.add(g);
      this.dogs.push({
        group: g,
        legs,
        tail,
        head,
        anchorX: ax,
        anchorZ: az,
        x: ax,
        z: az,
        heading: i * 1.2,
        targetX: ax + 2.2,
        targetZ: az - 1.5,
        pauseTimer: 0.8 + i * 0.5,
        walkPhase: i * 0.7,
        happyTimer: 0,
        petCooldown: 0,
      });
    }
  }

  public findNearbyDog(px: number, pz: number): number {
    if (!this.mainWorldGroup.visible) return -1;
    let best = -1;
    let bestD = 2.65;
    for (let i = 0; i < this.dogs.length; i++) {
      const d = this.dogs[i];
      if (d.petCooldown > 0) continue;
      const dist = Math.hypot(px - d.x, pz - d.z);
      if (dist < bestD) {
        bestD = dist;
        best = i;
      }
    }
    return best;
  }

  public petDog(idx: number): { x: number; z: number } | null {
    const d = this.dogs[idx];
    if (!d) return null;
    d.happyTimer = 2.6;
    d.petCooldown = 6.0;
    d.pauseTimer = 3.0;
    return { x: d.x, z: d.z };
  }

  // =========================================================================
  // UPDATE STREET LIFE (BARAAT + PIGEONS + DOGS)
  // =========================================================================
  public updateStreetLife(
    dt: number,
    px: number,
    pz: number,
    inBiome: boolean,
    inInterior: boolean,
    getHeight: (x: number, z: number) => number,
  ): StreetLifeTickResult {
    const out: StreetLifeTickResult = {
      baraatNearby: false,
      isBaraatDancing: this.baraatDanceTimer > 0,
      baraatPushX: 0,
      baraatPushZ: 0,
      dholBeat: null,
    };

    if (this.baraatDanceTimer > 0) this.baraatDanceTimer = Math.max(0, this.baraatDanceTimer - dt);
    if (this.baraatCooldown > 0) this.baraatCooldown = Math.max(0, this.baraatCooldown - dt);
    out.isBaraatDancing = this.baraatDanceTimer > 0;

    if (inBiome || inInterior) return out;

    // --- Baraat movement along central loop ---
    this.baraatLoopElapsed += dt;
    const segA = BARAAT_LOOP[this.baraatSegIdx];
    const segB = BARAAT_LOOP[(this.baraatSegIdx + 1) % BARAAT_LOOP.length];
    const segLen = Math.hypot(segB.x - segA.x, segB.z - segA.z);
    const targetHeading = Math.atan2(segB.x - segA.x, segB.z - segA.z);
    const dxB = px - this.baraatX;
    const dzB = pz - this.baraatZ;
    const distB = Math.hypot(dxB, dzB);
    const sinH = Math.sin(this.baraatHeading);
    const cosH = Math.cos(this.baraatHeading);
    const fwdDist = dxB * sinH + dzB * cosH;
    const sideDist = Math.abs(dxB * cosH - dzB * sinH);
    const blocked = fwdDist > 0 && fwdDist < 7.2 && sideDist < 2.2 && this.baraatDanceTimer <= 0;

    if (!blocked) {
      this.baraatSegDist += 2.35 * dt;
      if (this.baraatSegDist >= segLen) {
        this.baraatSegDist -= segLen;
        this.baraatSegIdx = (this.baraatSegIdx + 1) % BARAAT_LOOP.length;
      }
      const na = BARAAT_LOOP[this.baraatSegIdx];
      const nb = BARAAT_LOOP[(this.baraatSegIdx + 1) % BARAAT_LOOP.length];
      const nl = Math.hypot(nb.x - na.x, nb.z - na.z);
      const t = this.baraatSegDist / nl;
      this.baraatX = na.x + (nb.x - na.x) * t;
      this.baraatZ = na.z + (nb.z - na.z) * t;
      const diff = wrapAngle(targetHeading - this.baraatHeading);
      this.baraatHeading += diff * (1 - Math.exp(-3.5 * dt));
      for (let i = 0; i < this.baraatWheels.length; i++) {
        this.baraatWheels[i].rotation.x += 4.6 * dt;
      }
      for (let i = 0; i < this.baraatHorseLegs.length; i++) {
        this.baraatHorseLegs[i].rotation.x = Math.sin(this.baraatLoopElapsed * 5.2 + i * Math.PI) * 0.36;
      }
    }
    this.baraatRoot.position.set(this.baraatX, getHeight(this.baraatX, this.baraatZ), this.baraatZ);
    this.baraatRoot.rotation.y = this.baraatHeading;
    this.baraatHorseHead.rotation.x = Math.sin(this.baraatLoopElapsed * 4.2) * 0.14;
    this.baraatGroomTorso.position.y = 1.62 + Math.abs(Math.sin(this.baraatLoopElapsed * 4.4)) * 0.05;

    // Animate dancing baraatis & dhol-walas (only when within 85m for FPS)
    if (distB < 85) {
      for (let i = 0; i < this.baraatActors.length; i++) {
        const a = this.baraatActors[i];
        const beat = this.baraatLoopElapsed * 6.8 + a.phase;
        if (a.isDhol) {
          a.group.position.y = Math.abs(Math.sin(beat)) * 0.06;
          a.leftArm.rotation.x = -1.05 + Math.sin(beat * 2) * 0.45;
          a.rightArm.rotation.x = -1.05 - Math.sin(beat * 2) * 0.45;
          a.leftArm.rotation.z = -0.35;
          a.rightArm.rotation.z = 0.35;
        } else {
          a.group.position.y = Math.abs(Math.sin(beat)) * 0.14;
          a.leftArm.rotation.z = 2.45 + Math.sin(beat) * 0.42;
          a.rightArm.rotation.z = -2.45 - Math.sin(beat) * 0.42;
          a.leftArm.rotation.x = Math.cos(beat) * 0.25;
          a.rightArm.rotation.x = -Math.cos(beat) * 0.25;
          a.head.rotation.z = Math.sin(beat * 0.5) * 0.18;
        }
      }
    }

    // Soft push-out from buggy core
    if (distB < 2.25 && distB > 0.001) {
      const push = 2.25 - distB;
      out.baraatPushX = (dxB / distB) * push;
      out.baraatPushZ = (dzB / distB) * push;
    }

    out.baraatNearby = distB < 9.5;
    if (distB < 28) {
      this.dholStepTimer += dt;
      if (this.dholStepTimer >= 0.21) {
        this.dholStepTimer -= 0.21;
        if (DHOL_PATTERN[this.dholStepIdx]) {
          out.dholBeat = {
            accent: DHOL_ACCENT[this.dholStepIdx],
            volume: Math.max(0.08, (1 - distB / 28) * 0.65),
          };
        }
        this.dholStepIdx = (this.dholStepIdx + 1) % DHOL_PATTERN.length;
      }
    }

    // --- Pigeons ---
    this.scarePigeonsNear(px, pz, 6.5);
    for (let i = 0; i < this.pigeons.length; i++) {
      const p = this.pigeons[i];
      if (p.state === 'pecking') {
        p.timer -= dt;
        const peck = p.timer < 0.35 ? Math.sin(((0.35 - p.timer) / 0.35) * Math.PI) * 0.55 : 0;
        p.group.rotation.x = peck;
        p.leftWing.rotation.z = 0.08;
        p.rightWing.rotation.z = -0.08;
        if (p.timer <= 0) {
          p.timer = 1.6 + ((i * 0.73) % 2.4);
          p.heading += ((i % 2 === 0 ? 1 : -1) * 0.75);
          p.group.rotation.y = p.heading;
        }
      } else if (p.state === 'flying') {
        p.timer -= dt;
        p.orbitAngle += 1.45 * dt;
        p.flapPhase += 26 * dt;
        const tx = p.anchorX + Math.cos(p.orbitAngle) * p.orbitRadius;
        const tz = p.anchorZ + Math.sin(p.orbitAngle) * p.orbitRadius;
        const ty = p.orbitHeight + Math.sin(p.orbitAngle * 2) * 1.1;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dz = tz - p.z;
        const k = 1 - Math.exp(-3.2 * dt);
        p.x += dx * k;
        p.y += dy * k;
        p.z += dz * k;
        p.heading = Math.atan2(dx, dz);
        p.group.position.set(p.x, p.y, p.z);
        p.group.rotation.set(-0.22, p.heading, 0);
        const flap = Math.sin(p.flapPhase) * 1.15;
        p.leftWing.rotation.z = flap;
        p.rightWing.rotation.z = -flap;
        if (p.timer <= 0) p.state = 'returning';
      } else {
        p.flapPhase += 18 * dt;
        const tx = p.anchorX + p.homeOffX;
        const tz = p.anchorZ + p.homeOffZ;
        const gy = getHeight(tx, tz) + 0.02;
        const dx = tx - p.x;
        const dy = gy - p.y;
        const dz = tz - p.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 0.25) {
          p.x = tx;
          p.y = gy;
          p.z = tz;
          p.state = 'pecking';
          p.timer = 1.5;
          p.group.rotation.x = 0;
        } else {
          const spd = Math.min(dist, 5.8 * dt);
          p.x += (dx / dist) * spd;
          p.y += (dy / dist) * spd;
          p.z += (dz / dist) * spd;
          p.heading = Math.atan2(dx, dz);
          p.group.rotation.set(0.18, p.heading, 0);
        }
        p.group.position.set(p.x, p.y, p.z);
        const flap = Math.sin(p.flapPhase) * 0.7;
        p.leftWing.rotation.z = flap;
        p.rightWing.rotation.z = -flap;
      }
    }

    // --- Friendly Street Dogs ---
    for (let i = 0; i < this.dogs.length; i++) {
      const d = this.dogs[i];
      if (d.petCooldown > 0) d.petCooldown = Math.max(0, d.petCooldown - dt);
      if (d.happyTimer > 0) d.happyTimer = Math.max(0, d.happyTimer - dt);
      const distP = Math.hypot(px - d.x, pz - d.z);
      if (distP > 90) continue;

      let moving = false;
      if (d.happyTimer > 0) {
        d.heading = Math.atan2(px - d.x, pz - d.z);
      } else if (d.pauseTimer > 0) {
        d.pauseTimer -= dt;
        if (distP < 5.5) {
          const toP = Math.atan2(px - d.x, pz - d.z);
          d.heading += wrapAngle(toP - d.heading) * (1 - Math.exp(-5 * dt));
        }
        if (d.pauseTimer <= 0) {
          const a = ((this.baraatLoopElapsed * 0.7 + i * 2.1) % (Math.PI * 2));
          const r = 1.8 + ((i * 1.9 + this.baraatLoopElapsed) % 3.6);
          d.targetX = d.anchorX + Math.cos(a) * r;
          d.targetZ = d.anchorZ + Math.sin(a) * r;
        }
      } else {
        const dx = d.targetX - d.x;
        const dz = d.targetZ - d.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.35) {
          d.pauseTimer = 2.0 + (i % 3) * 1.1;
        } else {
          moving = true;
          const spd = 1.35 * dt;
          d.x += (dx / dist) * spd;
          d.z += (dz / dist) * spd;
          const th = Math.atan2(dx, dz);
          d.heading += wrapAngle(th - d.heading) * (1 - Math.exp(-7 * dt));
          d.walkPhase += 10 * dt;
        }
      }
      const gy = getHeight(d.x, d.z);
      const hop = d.happyTimer > 0 ? Math.abs(Math.sin(d.happyTimer * 12)) * 0.24 : 0;
      d.group.position.set(d.x, gy + hop, d.z);
      d.group.rotation.y = d.heading;
      const wagSpeed = d.happyTimer > 0 ? 22 : distP < 6 ? 12 : 4.5;
      const wagAmp = d.happyTimer > 0 ? 0.75 : distP < 6 ? 0.45 : 0.2;
      d.tail.rotation.z = Math.sin(this.baraatLoopElapsed * wagSpeed + i) * wagAmp;
      d.head.rotation.x = d.happyTimer > 0 ? -0.28 : 0;
      for (let li = 0; li < 4; li++) {
        const sign = li === 0 || li === 3 ? 1 : -1;
        d.legs[li].rotation.x = moving ? Math.sin(d.walkPhase) * 0.45 * sign : 0;
      }
    }

    return out;
  }

  // =========================================================================
  // 5. FISHING MINI-GAME
  // =========================================================================
  private buildFishingRig() {
    const rodMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.45 }));
    const corkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }));
    const handle = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.022, 0.025, 0.36, 6)), corkMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.z = 0.14;
    const shaft = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.008, 0.02, 2.05, 6)), rodMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 1.25;
    this.rodPivot.add(handle, shaft);
    this.fishRoot.add(this.rodPivot);

    const posArr = new Float32Array(8 * 3);
    const lineGeo = this.trackGeo(new THREE.BufferGeometry());
    lineGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const lineMat = this.trackMat(new THREE.LineBasicMaterial({ color: 0xe2e8f0 }));
    const line = new THREE.Line(lineGeo, lineMat);
    line.frustumCulled = false;
    this.fishRoot.add(line);

    const bobber = new THREE.Group();
    const bTop = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.11, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })),
    );
    const bBot = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.11, 8, 6, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })),
    );
    bobber.add(bTop, bBot);
    this.fishRoot.add(bobber);

    const rippleGeo = this.trackGeo(new THREE.TorusGeometry(0.22, 0.032, 6, 18));
    rippleGeo.rotateX(Math.PI / 2);
    const ripple = new THREE.Mesh(
      rippleGeo,
      this.trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65, depthWrite: false })),
    );
    this.fishRoot.add(ripple);

    const fishMesh = new THREE.Group();
    const fBody = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.22, 8, 6)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.25 })),
    );
    fBody.scale.set(0.45, 0.72, 1.85);
    const fTail = new THREE.Mesh(
      this.trackGeo(new THREE.ConeGeometry(0.14, 0.22, 4)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })),
    );
    fTail.rotation.x = Math.PI / 2;
    fTail.position.z = -0.44;
    fishMesh.add(fBody, fTail);
    fishMesh.visible = false;
    this.fishRoot.add(fishMesh);

    return { line, posArr, bobber, ripple, fishMesh };
  }

  public isFishing(): boolean {
    return this.fishing !== null;
  }

  public canFishAt(
    px: number,
    pz: number,
    heading: number,
    isWaterAt: (x: number, z: number) => boolean,
  ): { x: number; z: number } | null {
    if (isWaterAt(px, pz)) return null;
    const angles = [heading, heading + 0.55, heading - 0.55, heading + 1.15, heading - 1.15, 0, Math.PI / 2, Math.PI, -Math.PI / 2];
    const dists = [2.2, 3.4, 4.5];
    for (let ai = 0; ai < angles.length; ai++) {
      const sa = Math.sin(angles[ai]);
      const ca = Math.cos(angles[ai]);
      for (let di = 0; di < dists.length; di++) {
        const wx = px + sa * dists[di];
        const wz = pz + ca * dists[di];
        if (isWaterAt(wx, wz)) {
          return { x: px + sa * (dists[di] + 1.8), z: pz + ca * (dists[di] + 1.8) };
        }
      }
    }
    return null;
  }

  public startFishing(wx: number, wz: number, biome: StateBiomeId): void {
    const pool = FISH_CATALOG[biome] ?? FISH_CATALOG.default;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    this.fishing = {
      phase: 'casting',
      timer: 0,
      duration: 0.6,
      progress: 0,
      waterX: wx,
      waterZ: wz,
      fishName: chosen.name,
      rewardCash: chosen.cash,
      caughtEmitted: false,
    };
    this.fishRoot.visible = true;
    this.fishMesh.visible = false;
    this.bobber.visible = true;
  }

  public handleFishingAction(): boolean {
    if (!this.fishing) return false;
    if (this.fishing.phase === 'bite') {
      this.fishing.phase = 'reel';
      this.fishing.timer = 0;
      this.fishing.duration = 9.0;
      this.fishing.progress = 0.34;
      return true;
    }
    if (this.fishing.phase === 'reel') {
      this.fishing.progress = Math.min(1, this.fishing.progress + 0.16);
      return true;
    }
    return false;
  }

  public cancelFishing(): void {
    this.fishing = null;
    this.fishRoot.visible = false;
  }

  public updateFishing(
    dt: number,
    rig: CharacterRig,
    px: number,
    py: number,
    pz: number,
    actionHeld: boolean,
    waterLevel = 0,
  ): FishingTickResult {
    const res: FishingTickResult = { hud: null, splashIntensity: 0, caught: null, escaped: false };
    const f = this.fishing;
    if (!f) return res;

    f.timer += dt;
    const heading = Math.atan2(f.waterX - px, f.waterZ - pz);
    const sinH = Math.sin(heading);
    const cosH = Math.cos(heading);

    // Pose protagonist holding the fishing rod
    rig.group.rotation.y = heading;
    const rodLift =
      f.phase === 'casting'
        ? Math.sin((f.timer / f.duration) * Math.PI) * 0.75
        : f.phase === 'bite' || f.phase === 'reel'
          ? 0.42 + Math.sin(f.timer * 18) * 0.14
          : f.phase === 'caught'
            ? 0.68
            : 0.12 + Math.sin(f.timer * 2.2) * 0.04;
    rig.rightShoulder.rotation.set(-0.95 - rodLift * 0.55, 0, -0.08);
    rig.rightForearm.rotation.x = -0.35;
    rig.leftShoulder.rotation.set(-0.85, 0.25, 0.15);
    rig.leftForearm.rotation.x = f.phase === 'reel' ? -0.65 + Math.sin(f.timer * 20) * 0.35 : -0.5;

    this.rodPivot.position.set(px + cosH * -0.18 + sinH * 0.25, py + 1.18, pz - sinH * -0.18 + cosH * 0.25);
    this.rodPivot.rotation.set(-0.28 - rodLift, heading, 0);

    // Compute world rod tip
    _vA.set(0, 0, 2.25).applyEuler(this.rodPivot.rotation).add(this.rodPivot.position);

    let bx = f.waterX;
    let bz = f.waterZ;
    let by = waterLevel + 0.04;

    if (f.phase === 'casting') {
      const t = Math.min(1, f.timer / f.duration);
      bx = THREE.MathUtils.lerp(_vA.x, f.waterX, t);
      bz = THREE.MathUtils.lerp(_vA.z, f.waterZ, t);
      by = THREE.MathUtils.lerp(_vA.y, waterLevel + 0.04, t) + Math.sin(t * Math.PI) * 1.85;
      if (f.timer >= f.duration) {
        f.phase = 'waiting';
        f.timer = 0;
        f.duration = 1.8 + Math.random() * 2.6;
        res.splashIntensity = 0.55;
      }
    } else if (f.phase === 'waiting') {
      by = waterLevel + 0.04 + Math.sin(f.timer * 3.4) * 0.045;
      if (f.timer >= f.duration) {
        f.phase = 'bite';
        f.timer = 0;
        f.duration = 1.85;
        res.splashIntensity = 0.95;
      }
    } else if (f.phase === 'bite') {
      by = waterLevel - 0.12 + Math.sin(f.timer * 24) * 0.16;
      if (f.timer >= f.duration) {
        this.cancelFishing();
        res.escaped = true;
        return res;
      }
    } else if (f.phase === 'reel') {
      if (actionHeld) f.progress = Math.min(1, f.progress + 0.34 * dt);
      f.progress -= 0.19 * dt;
      if (Math.random() < 0.08) res.splashIntensity = 0.45;
      const pull = THREE.MathUtils.clamp(f.progress, 0, 1);
      bx = THREE.MathUtils.lerp(f.waterX, px + sinH * 1.6, pull * 0.72) + Math.sin(f.timer * 14) * 0.25 * (1 - pull);
      bz = THREE.MathUtils.lerp(f.waterZ, pz + cosH * 1.6, pull * 0.72) + Math.cos(f.timer * 14) * 0.25 * (1 - pull);
      by = waterLevel - 0.04 + Math.sin(f.timer * 20) * 0.1;
      if (f.progress <= 0) {
        this.cancelFishing();
        res.escaped = true;
        return res;
      }
      if (f.progress >= 1) {
        f.phase = 'caught';
        f.timer = 0;
        f.duration = 1.65;
        this.bobber.visible = false;
        this.fishMesh.visible = true;
        res.splashIntensity = 1.0;
        if (!f.caughtEmitted) {
          f.caughtEmitted = true;
          res.caught = { fishName: f.fishName, rewardCash: f.rewardCash };
        }
      }
    } else {
      // caught
      bx = _vA.x;
      bz = _vA.z;
      by = _vA.y - 0.85 + Math.sin(f.timer * 12) * 0.08;
      this.fishMesh.position.set(bx, by, bz);
      this.fishMesh.rotation.set(Math.PI / 2, f.timer * 6, 0);
      if (f.timer >= f.duration) {
        this.cancelFishing();
        return res;
      }
    }

    this.bobber.position.set(bx, by, bz);
    const ripScale = f.phase === 'bite' || f.phase === 'reel' ? 1.2 + Math.sin(f.timer * 18) * 0.55 : 0.85 + Math.sin(f.timer * 3) * 0.25;
    this.bobberRipple.visible = f.phase === 'waiting' || f.phase === 'bite' || f.phase === 'reel';
    this.bobberRipple.position.set(bx, waterLevel + 0.03, bz);
    this.bobberRipple.scale.setScalar(ripScale);

    // Update fishing line vertices in-place
    const sag = f.phase === 'reel' || f.phase === 'bite' || f.phase === 'caught' ? 0.04 : 0.35;
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      this.fishLinePos[i * 3] = _vA.x + (bx - _vA.x) * t;
      this.fishLinePos[i * 3 + 1] = _vA.y + (by - _vA.y) * t - Math.sin(t * Math.PI) * sag;
      this.fishLinePos[i * 3 + 2] = _vA.z + (bz - _vA.z) * t;
    }
    this.fishLine.geometry.attributes.position.needsUpdate = true;

    this.fishingHudCache.phase = f.phase;
    this.fishingHudCache.progressPct = Math.round(THREE.MathUtils.clamp(f.progress, 0, 1) * 100);
    this.fishingHudCache.timerPct =
      f.phase === 'bite' ? Math.round(THREE.MathUtils.clamp(1 - f.timer / f.duration, 0, 1) * 100) : 100;
    this.fishingHudCache.fishName = f.fishName;
    this.fishingHudCache.rewardCash = f.rewardCash;
    this.fishingHudCache.prompt =
      f.phase === 'casting'
        ? 'Casting line...'
        : f.phase === 'waiting'
          ? 'Wait for a bite...'
          : f.phase === 'bite'
            ? 'BITE! Press SPACE / E now!'
            : f.phase === 'reel'
              ? 'Tap / Hold SPACE to reel in!'
              : `Caught ${f.fishName}! +$${f.rewardCash}`;
    res.hud = { ...this.fishingHudCache };
    return res;
  }

  public getFishingHud(): FishingHudState | null {
    return this.fishing ? { ...this.fishingHudCache } : null;
  }

  // =========================================================================
  // 6. PASSENGER CAB / AUTO RIDE
  // =========================================================================
  private ensureCabMesh(preferAuto: boolean): void {
    const kind: 'kaali_peeli' | 'rickshaw' = preferAuto ? 'rickshaw' : 'kaali_peeli';
    if (this.cabKindBuilt === kind && this.cabRig) return;
    if (this.cabRig) {
      this.cabRoot.remove(this.cabRig.group);
      this.cabRig.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    const spec = VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.kaali_peeli ?? VEHICLE_SPECS.pegassi;
    this.cabRig = createVehicleMesh(spec, this.textures);
    this.cabRig.group.rotation.order = 'YXZ';
    this.cabRoot.add(this.cabRig.group);
    this.cabKindBuilt = kind;

    if (this.cabDriver) this.cabRoot.remove(this.cabDriver);
    const drv = new THREE.Group();
    const shirt = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.42, 0.46, 0.24)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: preferAuto ? 0xd97706 : 0xf8fafc, roughness: 0.7 })),
    );
    const head = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.15, 7, 6)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0xb07246, roughness: 0.65 })),
    );
    head.position.y = 0.34;
    drv.add(shirt, head);
    drv.position.set(preferAuto ? 0 : -0.34, preferAuto ? 0.96 : 0.92, preferAuto ? 0.45 : 0.2);
    this.cabRig.bodyTilt.add(drv);
    this.cabDriver = drv;
  }

  public isCabActive(): boolean {
    return this.cab !== null;
  }

  public isRidingCab(): boolean {
    return this.cab?.phase === 'riding';
  }

  public startCabRide(
    px: number,
    pz: number,
    destX: number,
    destZ: number,
    destLabel: string,
    preferAuto: boolean,
    inBiome: boolean,
    getHeight: (x: number, z: number) => number,
    fare = 40,
  ): void {
    this.ensureCabMesh(preferAuto);
    const routeRes = this.computeRoadRoute(px, pz, destX, destZ, inBiome);
    const spawnAngle = Math.atan2(destX - px, destZ - pz) + Math.PI * 0.75;
    const sx = THREE.MathUtils.clamp(px + Math.sin(spawnAngle) * 22, -260, 290);
    const sz = THREE.MathUtils.clamp(pz + Math.cos(spawnAngle) * 22, -200, 210);
    const sy = getHeight(sx, sz);
    const heading = Math.atan2(px - sx, pz - sz);
    this.cab = {
      phase: 'arriving',
      preferAuto,
      vehicleLabel: preferAuto ? 'Desi Auto' : 'Kaali-Peeli Cab',
      destX,
      destZ,
      destLabel,
      fare,
      hurry: false,
      x: sx,
      y: sy,
      z: sz,
      heading,
      speed: 9.5,
      wheelSpin: 0,
      honkSent: false,
      boardPause: 0,
      route: routeRes.points,
      routeIdx: Math.min(1, routeRes.points.length - 1),
    };
    this.cabRoot.visible = true;
    if (this.cabRig) {
      this.cabRig.group.position.set(sx, sy, sz);
      this.cabRig.group.rotation.y = heading;
    }
  }

  public toggleCabHurry(): boolean {
    if (!this.cab) return false;
    this.cab.hurry = !this.cab.hurry;
    return this.cab.hurry;
  }

  public skipCabToDest(): { x: number; z: number; fare: number; destLabel: string } | null {
    const c = this.cab;
    if (!c) return null;
    const drop = { x: c.destX, z: c.destZ, fare: c.fare, destLabel: c.destLabel };
    this.cancelCabRide();
    return drop;
  }

  public cancelCabRide(): void {
    this.cab = null;
    this.cabRoot.visible = false;
  }

  public updateCabRide(
    dt: number,
    px: number,
    pz: number,
    rig: CharacterRig,
    getHeight: (x: number, z: number) => number,
    inInterior: boolean,
  ): CabTickResult {
    const out: CabTickResult = { hud: null, honked: false, boarded: false, ridingPos: null, arrived: null };
    const c = this.cab;
    if (!c || !this.cabRig) return out;
    if (inInterior) {
      this.cancelCabRide();
      return out;
    }

    if (c.phase === 'arriving') {
      const dx = px - c.x;
      const dz = pz - c.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 3.6) {
        const th = Math.atan2(dx, dz);
        c.heading += wrapAngle(th - c.heading) * (1 - Math.exp(-6 * dt));
        c.speed = Math.min(11.5, Math.max(3.5, (dist - 2.6) * 2.2));
        c.x += Math.sin(c.heading) * c.speed * dt;
        c.z += Math.cos(c.heading) * c.speed * dt;
        c.wheelSpin += (c.speed / 0.36) * dt;
      } else {
        c.speed = 0;
        if (!c.honkSent) {
          c.honkSent = true;
          out.honked = true;
        }
        c.boardPause += dt;
        if (c.boardPause >= 0.45) {
          c.phase = 'riding';
          out.boarded = true;
        }
      }
      c.y = getHeight(c.x, c.z);
    } else {
      const wp = c.route[c.routeIdx] ?? { x: c.destX, z: c.destZ };
      const dx = wp.x - c.x;
      const dz = wp.z - c.z;
      const distWp = Math.hypot(dx, dz);
      const isLast = c.routeIdx >= c.route.length - 1;
      if (distWp < (isLast ? 4.5 : 5.5)) {
        if (isLast) {
          const drop = {
            x: c.x - Math.cos(c.heading) * 2.5,
            z: c.z + Math.sin(c.heading) * 2.5,
            fare: c.fare,
            destLabel: c.destLabel,
          };
          this.cancelCabRide();
          out.arrived = drop;
          return out;
        }
        c.routeIdx += 1;
      }
      const th = Math.atan2(dx, dz);
      c.heading += wrapAngle(th - c.heading) * (1 - Math.exp(-(c.hurry ? 7.5 : 5.2) * dt));
      const targetSpd = c.hurry ? 26.5 : 13.8;
      c.speed += (targetSpd - c.speed) * (1 - Math.exp(-3.8 * dt));
      c.x += Math.sin(c.heading) * c.speed * dt;
      c.z += Math.cos(c.heading) * c.speed * dt;
      c.y = getHeight(c.x, c.z);
      c.wheelSpin += (c.speed / 0.36) * dt;

      // Seat player visibly in back passenger seat
      const sinH = Math.sin(c.heading);
      const cosH = Math.cos(c.heading);
      const backZ = c.preferAuto ? -0.58 : -0.78;
      const seatX = c.x + sinH * backZ;
      const seatZ = c.z + cosH * backZ;
      const seatY = c.y + (c.preferAuto ? 0.38 : 0.32);
      rig.group.visible = true;
      rig.group.position.set(seatX, seatY, seatZ);
      rig.group.rotation.y = c.heading;
      rig.leftThigh.rotation.x = -1.35;
      rig.rightThigh.rotation.x = -1.35;
      rig.leftShin.rotation.x = 1.25;
      rig.rightShin.rotation.x = 1.25;
      rig.leftShoulder.rotation.set(-0.35, 0, 0.12);
      rig.rightShoulder.rotation.set(-0.35, 0, -0.12);
      rig.leftForearm.rotation.x = -0.55;
      rig.rightForearm.rotation.x = -0.55;
      out.ridingPos = { x: c.x, y: c.y, z: c.z, heading: c.heading };
    }

    this.cabRig.group.position.set(c.x, c.y, c.z);
    this.cabRig.group.rotation.y = c.heading;
    if (this.cabRig.frontLeftWheel.children[0]) this.cabRig.frontLeftWheel.children[0].rotation.x = c.wheelSpin;
    if (this.cabRig.frontRightWheel.children[0]) this.cabRig.frontRightWheel.children[0].rotation.x = c.wheelSpin;
    if (this.cabRig.rearLeftWheel.children[0]) this.cabRig.rearLeftWheel.children[0].rotation.x = c.wheelSpin;
    if (this.cabRig.rearRightWheel.children[0]) this.cabRig.rearRightWheel.children[0].rotation.x = c.wheelSpin;

    this.cabHudCache.phase = c.phase;
    this.cabHudCache.vehicleLabel = c.vehicleLabel;
    this.cabHudCache.destLabel = c.destLabel;
    this.cabHudCache.distanceM = Math.max(1, Math.round(Math.hypot(c.destX - c.x, c.destZ - c.z)));
    this.cabHudCache.hurry = c.hurry;
    this.cabHudCache.fare = c.fare;
    out.hud = { ...this.cabHudCache };
    return out;
  }

  public getCabHud(): CabRideHudState | null {
    return this.cab ? { ...this.cabHudCache } : null;
  }

  // =========================================================================
  // 7. FLYABLE RC CAMERA DRONE
  // =========================================================================
  private buildDrone(): void {
    const bodyMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 }));
    const armMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 }));
    const rotorMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    const greenLed = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 3.0 }));
    const redLed = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xef4444, emissiveIntensity: 3.0 }));

    const core = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.26, 0.09, 0.36)), bodyMat);
    const gimbal = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.065, 8, 6)), bodyMat);
    gimbal.position.set(0, -0.075, 0.16);
    const lens = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 1.5 })),
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.075, 0.22);
    this.droneBody.add(core, gimbal, lens);

    const armGeo = this.trackGeo(new THREE.BoxGeometry(0.32, 0.028, 0.036));
    const rotorGeo = this.trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 12));
    const ringGeo = this.trackGeo(new THREE.TorusGeometry(0.15, 0.014, 6, 14));
    ringGeo.rotateX(Math.PI / 2);
    const bladeGeo = this.trackGeo(new THREE.BoxGeometry(0.26, 0.01, 0.025));

    const corners: Array<[number, number, boolean]> = [
      [-0.24, 0.24, true],
      [0.24, 0.24, true],
      [-0.24, -0.24, false],
      [0.24, -0.24, false],
    ];
    for (const [cx, cz, isFront] of corners) {
      const arm = new THREE.Mesh(armGeo, armMat);
      arm.position.set(cx * 0.5, 0, cz * 0.5);
      arm.rotation.y = Math.atan2(cz, cx);
      this.droneBody.add(arm);

      const led = new THREE.Mesh(ringGeo, isFront ? greenLed : redLed);
      led.position.set(cx, 0.03, cz);
      this.droneBody.add(led);

      const rg = new THREE.Group();
      rg.position.set(cx, 0.045, cz);
      rg.add(new THREE.Mesh(rotorGeo, rotorMat));
      rg.add(new THREE.Mesh(bladeGeo, armMat));
      this.droneBody.add(rg);
      this.droneRotors.push(rg);
    }

    this.droneRoot.add(this.droneBody);
  }

  public isDroneActive(): boolean {
    return this.drone.active;
  }

  public launchDrone(px: number, py: number, pz: number, heading: number): void {
    this.drone.active = true;
    this.drone.x = px + Math.sin(heading) * 1.6;
    this.drone.z = pz + Math.cos(heading) * 1.6;
    this.drone.y = py + 2.1;
    this.drone.vx = 0;
    this.drone.vy = 0;
    this.drone.vz = 0;
    this.drone.yaw = heading;
    this.drone.battery = 100;
    this.droneRoot.visible = true;
    this.droneRoot.position.set(this.drone.x, this.drone.y, this.drone.z);
  }

  public recallDrone(): void {
    this.drone.active = false;
    this.droneRoot.visible = false;
  }

  public triggerEmp(): { x: number; y: number; z: number } | null {
    if (!this.drone.active || this.drone.empCooldown > 0) return null;
    this.drone.empCooldown = 8.0;
    this.drone.empFxTimer = 0.65;
    this.droneEmpRing.visible = true;
    this.droneEmpRing.position.set(this.drone.x, this.drone.y - 0.1, this.drone.z);
    this.droneEmpRing.scale.setScalar(1);
    return { x: this.drone.x, y: this.drone.y, z: this.drone.z };
  }

  public updateDrone(
    dt: number,
    fwd: number,
    right: number,
    up: number,
    yawDelta: number,
    px: number,
    pz: number,
    getHeight: (x: number, z: number) => number,
    camera: THREE.PerspectiveCamera,
  ): DroneTickResult {
    if (this.drone.empCooldown > 0) this.drone.empCooldown = Math.max(0, this.drone.empCooldown - dt);
    if (this.drone.empFxTimer > 0) {
      this.drone.empFxTimer = Math.max(0, this.drone.empFxTimer - dt);
      const t = 1 - this.drone.empFxTimer / 0.65;
      this.droneEmpRing.scale.setScalar(1 + t * 18);
      this.droneEmpMat.opacity = (1 - t) * 0.85;
      if (this.drone.empFxTimer <= 0) this.droneEmpRing.visible = false;
    }

    if (!this.drone.active) {
      return { hud: null, autoRecalled: false };
    }

    this.drone.yaw += yawDelta * 2.1 * dt;
    const sinY = Math.sin(this.drone.yaw);
    const cosY = Math.cos(this.drone.yaw);
    // In Three.js facing (sinY, cosY), screen-right is (-cosY, sinY)
    const targetVx = (sinY * fwd - cosY * right) * 18.5;
    const targetVz = (cosY * fwd + sinY * right) * 18.5;
    const targetVy = up * 10.5;
    const damp = 1 - Math.exp(-7.5 * dt);
    this.drone.vx += (targetVx - this.drone.vx) * damp;
    this.drone.vy += (targetVy - this.drone.vy) * damp;
    this.drone.vz += (targetVz - this.drone.vz) * damp;

    this.drone.x += this.drone.vx * dt;
    this.drone.z += this.drone.vz * dt;
    this.drone.y += this.drone.vy * dt;

    // Range clamp 160m from operator
    const dx = this.drone.x - px;
    const dz = this.drone.z - pz;
    const dist = Math.hypot(dx, dz);
    if (dist > 160) {
      this.drone.x = px + (dx / dist) * 160;
      this.drone.z = pz + (dz / dist) * 160;
    }
    const gy = getHeight(this.drone.x, this.drone.z);
    this.drone.y = THREE.MathUtils.clamp(this.drone.y, gy + 1.1, gy + 68);

    this.drone.battery = Math.max(0, this.drone.battery - 0.85 * dt);
    if (this.drone.battery <= 0) {
      this.recallDrone();
      return { hud: null, autoRecalled: true };
    }

    this.droneRoot.position.set(this.drone.x, this.drone.y, this.drone.z);
    this.droneRoot.rotation.y = this.drone.yaw;
    this.droneBody.rotation.x = THREE.MathUtils.clamp(fwd * 0.24, -0.28, 0.28);
    this.droneBody.rotation.z = THREE.MathUtils.clamp(-right * 0.24, -0.28, 0.28);
    for (let i = 0; i < this.droneRotors.length; i++) {
      this.droneRotors[i].rotation.y += (i % 2 === 0 ? 48 : -48) * dt;
    }

    // First-person gimbal camera slightly forward & below body
    _vA.set(this.drone.x + sinY * 0.34, this.drone.y - 0.14, this.drone.z + cosY * 0.34);
    camera.position.lerp(_vA, 1 - Math.exp(-16 * dt));
    _vB.set(this.drone.x + sinY * 22, this.drone.y - 4.2, this.drone.z + cosY * 22);
    camera.lookAt(_vB);

    this.droneHudCache.active = true;
    this.droneHudCache.altitudeM = Math.max(1, Math.round(this.drone.y - gy));
    this.droneHudCache.distanceM = Math.round(Math.min(160, dist));
    this.droneHudCache.batteryPct = Math.round(this.drone.battery);
    this.droneHudCache.empCooldownSec = Number(this.drone.empCooldown.toFixed(1));
    return { hud: { ...this.droneHudCache }, autoRecalled: false };
  }

  public getDroneHud(): DroneHudState | null {
    return this.drone.active ? { ...this.droneHudCache } : null;
  }

  public cancelAllActivities(): void {
    this.cancelFishing();
    this.cancelCabRide();
    this.recallDrone();
    this.baraatDanceTimer = 0;
  }

  public dispose(): void {
    this.cancelAllActivities();
    this.mainWorldGroup.remove(this.baraatRoot, this.pigeonRoot, this.dogRoot);
    this.scene.remove(this.fishRoot, this.cabRoot, this.droneRoot, this.droneEmpRing);
    for (let i = 0; i < this.ownedGeos.length; i++) this.ownedGeos[i].dispose();
    for (let i = 0; i < this.ownedMats.length; i++) this.ownedMats[i].dispose();
    this.ownedGeos.length = 0;
    this.ownedMats.length = 0;
  }
}
