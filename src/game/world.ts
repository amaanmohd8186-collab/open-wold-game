import * as THREE from 'three';
import {
  AlligatorRig,
  BankInteriorRig,
  CharacterRig,
  createAirportTerminalInterior,
  createAlligatorMesh,
  createArtDecoHotel,
  createAtmMachineMesh,
  createBankVaultInterior,
  createBeachLoungeSet,
  createBeachUmbrellaSet,
  createBoatRaceBuoy,
  createBoathouseBuilding,
  createBollywoodStudioBuilding,
  createBusStopShelter,
  createChaiTapri,
  createChorBazaarArena,
  createCoralCluster,
  createCypressTree,
  createDolphinMesh,
  createDowntownSkyscraper,
  createEscobarTowerAndHangar,
  createExplosiveBarrelMesh,
  createFerrisWheelPier,
  createFestiveBunting,
  createFireHydrant,
  createGarageProps,
  createGasStation,
  createGatorBarInterior,
  createGatorShack,
  createGolfClubhouse,
  createGymBuilding,
  createHandItemMesh,
  createHighwayFlyover,
  createHighwaySignGantry,
  createHighwayTollPlaza,
  createIndianStoreBuilding,
  createJadeTikiMesh,
  createJerseyBarrier,
  createLifeguardHut,
  createLootPickupMesh,
  createMalibuClubBuilding,
  createMalibuClubInterior,
  createMansionInterior,
  createMarketStall,
  createMetroLoopAndTrain,
  createMetroStationPlatform,
  createMountainTunnelShell,
  createNpcCharacter,
  createPalmTree,
  createParkBench,
  createPayNSprayArch,
  createPegassiTower,
  createPenitentiaryComplex,
  createPoliceRoadblock,
  createRaceStartArch,
  createRampageSkullMesh,
  createSeaBridge,
  createSharkMesh,
  createShootingRangeBooth,
  createSouthKeysLighthouseAndTiki,
  createSpeedboat,
  createSpeedCameraGantry,
  createStreetBillboard,
  createStreetKiosk,
  createStreetLamp,
  createStuntRamp,
  createSunkenShipwreckWithChest,
  createSunshineAutosBuilding,
  createSuperyachtMesh,
  createTrafficCone,
  createTrafficSignalGantry,
  createTrashBin,
  createVehicleMesh,
  createVercettiMansion,
  createViceMallBuilding,
  createViceMallInterior,
  createVicePortCrane,
  createVicewoodHillsAndSign,
  createWatchtower,
  createWynwoodNeonArch,
  createZiplineRig,
  MalibuInteriorRig,
  MansionInteriorRig,
  MarineCreatureRig,
  PoliceBarricadeRig,
  TrafficSignalRig,
  VehicleRig,
  ZiplineRig,
} from './models';
import { ProceduralTextureSet } from './textures';
import {
  ChapterMissionDef,
  FinaleChoice,
  InteractiveSpot,
  InteriorId,
  LandmarkInfo,
  LootPickupKind,
  NpcBehaviorArchetype,
  PropertyState,
  VehicleSpec,
  WeaponId,
} from './types';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
  label?: string;
}

export interface WorldVehicle {
  id: string;
  spec: VehicleSpec;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
  vy: number;
  vx: number;
  vz: number;
  steerAngle: number;
  wheelSpin: number;
  rotorSpin: number;
  isTraffic: boolean;
  isPatrol: boolean;
  trafficLaneAxis?: 'x' | 'z';
  trafficLaneCoord?: number;
  trafficDir?: 1 | -1;
  trafficMin?: number;
  trafficMax?: number;
  modColorIndex: number;
  turbo: boolean;
  neon: boolean;
  hp: number;
  maxHp: number;
  fuel: number;
  maxFuel: number;
  suspY: number;
  suspVy: number;
  deformPitch: number;
  headlightBroken: boolean;
  wrecked: boolean;
  wreckTimer: number;
  spawnX: number;
  spawnZ: number;
  spawnHeading: number;
  baseColor: number;
}

export interface WorldTurf {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  captured: boolean;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
}

export interface WorldStash {
  id: string;
  x: number;
  z: number;
  collected: boolean;
  mesh: THREE.Group;
}

export interface WorldNpc {
  id: string;
  role: 'civilian' | 'gang' | 'police';
  archetype: NpcBehaviorArchetype;
  rig: CharacterRig;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  heading: number;
  lookYaw: number;
  walkCycle: number;
  speed: number;
  hp: number;
  maxHp: number;
  state: 'walking' | 'chatting' | 'fleeing' | 'fighting' | 'downed';
  reactionState: 'none' | 'filming' | 'hands_up';
  reactionTimer: number;
  chatterCooldown: number;
  weapon: WeaponId;
  downedTimer: number;
  stunnedTimer?: number;
  attackCooldown: number;
  missionEnemy?: boolean;
  waypoints: Array<{ x: number; z: number }>;
  wpIndex: number;
  pauseTimer: number;
  ragdollActive?: boolean;
  ragdollVx?: number;
  ragdollVy?: number;
  ragdollVz?: number;
  ragdollY?: number;
  ragdollSpinX?: number;
  ragdollSpinZ?: number;
}

export interface WorldLootDrop {
  id: string;
  kind: LootPickupKind;
  x: number;
  z: number;
  amount: number;
  collected: boolean;
  mesh: THREE.Group;
}

export interface WorldGasStation {
  id: string;
  name: string;
  x: number;
  z: number;
  pumps: Array<{
    id: string;
    x: number;
    z: number;
    intact: boolean;
    respawnTimer: number;
    mesh: THREE.Group;
    mat: THREE.MeshStandardMaterial;
  }>;
}

export interface WorldAlligator {
  id: string;
  rig: AlligatorRig;
  x: number;
  z: number;
  centerX: number;
  centerZ: number;
  radius: number;
  angle: number;
  speed: number;
  snapTimer: number;
}

export interface WorldShopkeeper {
  spotId: string;
  name: string;
  rig: CharacterRig;
  handItem?: THREE.Group;
  x: number;
  z: number;
  baseHeading: number;
  interactTimer: number;
}

export interface TrafficSignalNode {
  x: number;
  z: number;
  rig: TrafficSignalRig;
}

export interface DestructibleProp {
  id: string;
  kind: 'lamp' | 'hydrant' | 'bench' | 'barrel' | 'cone' | 'barrier' | 'stall';
  mesh: THREE.Group;
  x: number;
  z: number;
  baseRotY: number;
  radius: number;
  intact: boolean;
  respawnTimer: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinZ: number;
  sprayTimer: number;
}

export interface StuntRampDef {
  id: string;
  name: string;
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
  dir: 'pz' | 'nz' | 'px';
  completed: boolean;
}

export interface WorldRampage {
  id: string;
  name: string;
  weapon: WeaponId;
  targetKills: number;
  x: number;
  z: number;
  active: boolean;
  completed: boolean;
  mesh: THREE.Group;
}

export interface PoliceRoadblockNode {
  id: string;
  x: number;
  z: number;
  rotY: number;
  rig: PoliceBarricadeRig;
  active: boolean;
  smashed: boolean;
  respawnTimer: number;
  pieces: Array<{
    mesh: THREE.Group;
    baseX: number;
    vx: number;
    vy: number;
    vz: number;
    spinX: number;
    spinZ: number;
  }>;
}

export interface RaceRivalState {
  id: string;
  name: string;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
  maxSpeed: number;
  checkpointIndex: number;
  finished: boolean;
  wheelSpin: number;
}

export interface CoastGuardBoatState {
  group: THREE.Group;
  x: number;
  z: number;
  heading: number;
  speed: number;
  phase: number;
  fireCooldown: number;
  leftLightMat: THREE.MeshStandardMaterial;
  rightLightMat: THREE.MeshStandardMaterial;
}

export interface SpeedTrapNode {
  id: string;
  label: string;
  x: number;
  z: number;
  minKmh: number;
  rewardCash: number;
  cleared: boolean;
  cooldown: number;
  flashTimer: number;
  flashMat: THREE.MeshBasicMaterial;
}

export interface WorldMarineLife {
  id: string;
  kind: 'shark' | 'dolphin';
  rig: MarineCreatureRig;
  centerX: number;
  centerZ: number;
  radius: number;
  angle: number;
  speed: number;
  baseY: number;
  x: number;
  y: number;
  z: number;
  phase: number;
}

export interface WorldZipline {
  id: string;
  label: string;
  x1: number;
  y1: number;
  z1: number;
  x2: number;
  y2: number;
  z2: number;
  rig: ZiplineRig;
}

export interface BuiltWorld {
  colliders: ColliderBox[];
  vehicles: WorldVehicle[];
  stashes: WorldStash[];
  rampages: WorldRampage[];
  lootDrops: WorldLootDrop[];
  npcs: WorldNpc[];
  shopkeepers: WorldShopkeeper[];
  spots: InteractiveSpot[];
  turfs: WorldTurf[];
  trafficSignals: TrafficSignalNode[];
  destructibleProps: DestructibleProp[];
  stuntRamps: StuntRampDef[];
  speedTraps: SpeedTrapNode[];
  policeRoadblocks: PoliceRoadblockNode[];
  raceRivals: RaceRivalState[];
  coastGuardBoat: CoastGuardBoatState;
  properties: PropertyState[];
  radarDish: THREE.Group;
  lighthouseBeacon: THREE.Group;
  gpsDots: THREE.InstancedMesh;
  boats: Array<{ group: THREE.Group; baseY: number; phase: number }>;
  oceanMesh: THREE.Mesh;
  oceanDryMask: Uint8Array;
  oceanMat: THREE.MeshPhysicalMaterial;
  oceanFoamStrip: THREE.Mesh;
  fountainWater: THREE.Mesh;
  ferrisWheel: THREE.Group;
  sidewalkMat: THREE.MeshStandardMaterial;
  roadMaterials: THREE.MeshStandardMaterial[];
  puddleMat: THREE.MeshPhysicalMaterial;
  nightPointLights: Array<{ light: THREE.PointLight; baseIntensity: number }>;
  celestialOrb: THREE.Mesh;
  celestialMat: THREE.MeshBasicMaterial;
  landmarks: LandmarkInfo[];
  chapters: ChapterMissionDef[];
  hotelEmissiveMat: THREE.MeshStandardMaterial;
  glassTowerMat: THREE.MeshStandardMaterial;
  storeBulbMat: THREE.MeshStandardMaterial;
  streetLampMat: THREE.MeshStandardMaterial;
  missionBeaconGroup: THREE.Group;
  waypointBeaconGroup: THREE.Group;
  jobBeaconGroup: THREE.Group;
  raceBeaconGroup: THREE.Group;
  raceCheckpoints: typeof RACE_CHECKPOINTS;
  boatRaceBeaconGroup: THREE.Group;
  waterRaceCheckpoints: typeof WATER_RACE_CHECKPOINTS;
  shootingRangeBooth: {
    x: number;
    z: number;
    targets: THREE.Group[];
  };
  gasStations: WorldGasStation[];
  alligators: WorldAlligator[];
  marineLife: WorldMarineLife[];
  ziplines: WorldZipline[];
  malibuInterior: MalibuInteriorRig;
  bankInterior: BankInteriorRig;
  mansionInterior: MansionInteriorRig;
  gatorBarInterior: THREE.Group;
  airportTerminalInterior: THREE.Group;
  viceMallInterior: THREE.Group;
  interiorColliders: Record<Exclude<InteriorId, null>, ColliderBox[]>;
  interiorSpots: Record<Exclude<InteriorId, null>, InteractiveSpot[]>;
  metroTrain: THREE.Group;
  treasureChest: { x: number; z: number; collected: boolean; mesh: THREE.Group };
  getDistrictAt: (x: number, z: number) => string;
  getSurfaceHeight: (x: number, z: number) => number;
}

export const RACE_CHECKPOINTS: Array<{ x: number; z: number; label: string }> = [
  { x: 76, z: 18, label: 'Ocean Drive Strip' },
  { x: 76, z: 74, label: 'Keys Corner Turn' },
  { x: 136, z: 36, label: 'South Sea Bridge Span' },
  { x: 228, z: 36, label: 'Starfish Malibu Blvd' },
  { x: 228, z: -54, label: 'Starfish North Estate' },
  { x: 136, z: -54, label: 'North Causeway Bridge' },
  { x: 76, z: -64, label: 'Ocean Drive Finish Line' },
];

export const WATER_RACE_CHECKPOINTS: Array<{ x: number; z: number; label: string }> = [
  { x: 136, z: 72, label: 'Marina Outbound Buoy' },
  { x: 158, z: 52, label: 'Deep Vice Bay Gate' },
  { x: 158, z: 10, label: 'Mid-Bay Slalom Buoy' },
  { x: 146, z: -24, label: 'Lighthouse Harbor Turn' },
  { x: 124, z: 18, label: 'Vice Harbor Finish Gate' },
];

export const VEHICLE_SPECS: Record<string, VehicleSpec> = {
  pegassi: {
    kind: 'pegassi',
    name: 'Pegassi Infernus VI',
    primaryColor: 0xf43f5e,
    accentColor: 0x18181b,
    maxSpeed: 40,
    acceleration: 26,
    turnSpeed: 2.7,
    driftGrip: 0.91,
    mass: 1.0,
    length: 4.5,
    width: 2.0,
  },
  convertible: {
    kind: 'convertible',
    name: 'Vice Banshee Cabrio',
    primaryColor: 0x22d3ee,
    accentColor: 0xf8fafc,
    maxSpeed: 35,
    acceleration: 22,
    turnSpeed: 2.5,
    driftGrip: 0.92,
    mass: 1.15,
    length: 4.6,
    width: 2.02,
  },
  truck: {
    kind: 'truck',
    name: 'Leonida Rancher 4x4',
    primaryColor: 0xd97706,
    accentColor: 0x1e293b,
    maxSpeed: 30,
    acceleration: 19,
    turnSpeed: 2.2,
    driftGrip: 0.94,
    mass: 1.5,
    length: 4.8,
    width: 2.12,
  },
  patrol: {
    kind: 'patrol',
    name: 'Leonida State Patrol',
    primaryColor: 0x111827,
    accentColor: 0xf8fafc,
    maxSpeed: 37,
    acceleration: 24,
    turnSpeed: 2.55,
    driftGrip: 0.92,
    mass: 1.25,
    length: 4.65,
    width: 2.02,
  },
  rickshaw: {
    kind: 'rickshaw',
    name: 'Mumbai Desi Auto Rickshaw Turbo',
    primaryColor: 0x15803d,
    accentColor: 0xfacc15,
    maxSpeed: 74,
    acceleration: 56,
    turnSpeed: 3.8,
    driftGrip: 0.9,
    mass: 0.72,
    length: 2.95,
    width: 1.52,
  },
  bike: {
    kind: 'bike',
    name: 'Nagasaki Bullet 650',
    primaryColor: 0xf43f5e,
    accentColor: 0x0f172a,
    maxSpeed: 43,
    acceleration: 30,
    turnSpeed: 3.1,
    driftGrip: 0.92,
    mass: 0.55,
    length: 2.15,
    width: 0.78,
  },
  boat: {
    kind: 'boat',
    name: 'Vice Marlin Speedboat',
    primaryColor: 0xf8fafc,
    accentColor: 0x0ea5e9,
    maxSpeed: 36,
    acceleration: 19,
    turnSpeed: 2.1,
    driftGrip: 0.9,
    mass: 1.4,
    length: 7.2,
    width: 2.6,
  },
  helicopter: {
    kind: 'helicopter',
    name: 'Vice Maverick Chopper',
    primaryColor: 0x0f172a,
    accentColor: 0x22d3ee,
    maxSpeed: 46,
    acceleration: 22,
    turnSpeed: 2.25,
    driftGrip: 0.94,
    mass: 1.6,
    length: 7.6,
    width: 3.1,
  },
  jetski: {
    kind: 'jetski',
    name: 'SeaShark Jet Ski',
    primaryColor: 0xfacc15,
    accentColor: 0x0f172a,
    maxSpeed: 44,
    acceleration: 28,
    turnSpeed: 3.35,
    driftGrip: 0.89,
    mass: 0.7,
    length: 2.8,
    width: 1.0,
  },
  airboat: {
    kind: 'airboat',
    name: 'Grassrivers Gator Airboat',
    primaryColor: 0x16a34a,
    accentColor: 0xfacc15,
    maxSpeed: 39,
    acceleration: 24,
    turnSpeed: 2.9,
    driftGrip: 0.88,
    mass: 1.05,
    length: 4.5,
    width: 2.15,
  },
  seaplane: {
    kind: 'seaplane',
    name: 'Vice Skimmer Seaplane',
    primaryColor: 0xf8fafc,
    accentColor: 0xf43f5e,
    maxSpeed: 54,
    acceleration: 23,
    turnSpeed: 2.05,
    driftGrip: 0.94,
    mass: 1.8,
    length: 7.4,
    width: 9.6,
  },
  cheetah: {
    kind: 'cheetah',
    name: '1986 Vice Cheetah Turbo',
    primaryColor: 0xef4444,
    accentColor: 0xf8fafc,
    maxSpeed: 88,
    acceleration: 62,
    turnSpeed: 3.2,
    driftGrip: 0.91,
    mass: 1.05,
    length: 4.55,
    width: 2.02,
  },
  ambulance: {
    kind: 'ambulance',
    name: 'Vice City EMS Ambulance Turbo',
    primaryColor: 0xf8fafc,
    accentColor: 0xef4444,
    maxSpeed: 74,
    acceleration: 52,
    turnSpeed: 2.8,
    driftGrip: 0.93,
    mass: 1.65,
    length: 5.1,
    width: 2.18,
  },
  firetruck: {
    kind: 'firetruck',
    name: 'Vice Fire Ladder Truck Turbo',
    primaryColor: 0xdc2626,
    accentColor: 0xfacc15,
    maxSpeed: 70,
    acceleration: 48,
    turnSpeed: 2.6,
    driftGrip: 0.94,
    mass: 2.1,
    length: 6.4,
    width: 2.3,
  },
  rhino: {
    kind: 'rhino',
    name: 'Rhino Battle Tank Turbo',
    primaryColor: 0x4d5b3b,
    accentColor: 0x1e293b,
    maxSpeed: 60,
    acceleration: 40,
    turnSpeed: 2.4,
    driftGrip: 0.96,
    mass: 4.5,
    length: 6.2,
    width: 3.15,
  },
  pizza_boy: {
    kind: 'pizza_boy',
    name: 'Well Stacked Pizza Boy Turbo',
    primaryColor: 0xea580c,
    accentColor: 0xfacc15,
    maxSpeed: 78,
    acceleration: 58,
    turnSpeed: 3.8,
    driftGrip: 0.92,
    mass: 0.52,
    length: 2.05,
    width: 0.78,
  },
  golf_caddy: {
    kind: 'golf_caddy',
    name: 'Leaf Links Golf Caddy Turbo',
    primaryColor: 0xf8fafc,
    accentColor: 0x16a34a,
    maxSpeed: 65,
    acceleration: 45,
    turnSpeed: 3.5,
    driftGrip: 0.93,
    mass: 0.65,
    length: 2.45,
    width: 1.25,
  },
  fighter_jet: {
    kind: 'fighter_jet',
    name: 'Tejas / Hydra Fighter Jet',
    primaryColor: 0x64748b,
    accentColor: 0xf97316,
    maxSpeed: 74,
    acceleration: 34,
    turnSpeed: 2.25,
    driftGrip: 0.95,
    mass: 2.2,
    length: 7.8,
    width: 8.8,
  },
  submarine: {
    kind: 'submarine',
    name: 'Kraken Deep-Sea Submarine',
    primaryColor: 0x0f172a,
    accentColor: 0x22d3ee,
    maxSpeed: 28,
    acceleration: 18,
    turnSpeed: 2.15,
    driftGrip: 0.92,
    mass: 2.6,
    length: 5.8,
    width: 2.2,
  },
  monster_truck: {
    kind: 'monster_truck',
    name: 'Desi Sher Monster Truck',
    primaryColor: 0xe11d48,
    accentColor: 0xfacc15,
    maxSpeed: 42,
    acceleration: 28,
    turnSpeed: 2.5,
    driftGrip: 0.94,
    mass: 3.6,
    length: 5.2,
    width: 2.6,
  },
  mafia_suv: {
    kind: 'mafia_suv',
    name: 'Armored Black Scorpio SUV',
    primaryColor: 0x09090b,
    accentColor: 0xd4d4d8,
    maxSpeed: 48,
    acceleration: 32,
    turnSpeed: 2.55,
    driftGrip: 0.93,
    mass: 2.3,
    length: 4.9,
    width: 2.15,
  },
  desi_truck: {
    kind: 'desi_truck',
    name: 'Horn OK Please Highway Truck',
    primaryColor: 0xd97706,
    accentColor: 0xfacc15,
    maxSpeed: 36,
    acceleration: 21,
    turnSpeed: 2.1,
    driftGrip: 0.94,
    mass: 2.8,
    length: 6.2,
    width: 2.25,
  },
  superbike: {
    kind: 'superbike',
    name: 'Dhoom Hayabusa Superbike',
    primaryColor: 0x0284c7,
    accentColor: 0x22d3ee,
    maxSpeed: 58,
    acceleration: 44,
    turnSpeed: 3.6,
    driftGrip: 0.92,
    mass: 0.55,
    length: 2.25,
    width: 0.82,
  },
  swat_van: {
    kind: 'swat_van',
    name: 'LCPD SWAT Enforcer',
    primaryColor: 0x1e293b,
    accentColor: 0x38bdf8,
    maxSpeed: 35,
    acceleration: 23,
    turnSpeed: 2.35,
    driftGrip: 0.94,
    mass: 2.4,
    length: 5.5,
    width: 2.25,
  },
};

export const CHAPTER_MISSIONS: ChapterMissionDef[] = [
  {
    id: 'ch1_just_like_paradise',
    chapterNum: 1,
    chapterName: 'Just Like Paradise',
    title: 'Keys Collision & Escape',
    district: "Leonida Keys · Brian's Boat Works",
    speaker: 'Jason Duval & Lucia Caminos',
    briefing:
      "Jason and Lucia collide boosting the same Banshee outside Brian's Boat Works. Improvise a cover story, dodge patrol, and reach Cal Hampton's Keys hideout.",
    completionQuote: 'Lucia: "Not bad, soldier. Next time pick your own car."',
    recommendedProtagonist: 'jason',
    rewardCash: 3500,
    rewardRespect: 200,
    timeLimit: 75,
    triggerWanted: 1,
    startPos: { x: 42, z: 54 },
    waypoints: [
      {
        x: 76,
        z: 56,
        label: "Boost the Banshee from Brian's Boat Works Pier",
        dialogue: 'Brian Heer: "Jason! You and that girl taking my Keys ride?!"',
      },
      {
        x: 0,
        z: 76,
        label: "Evade State Patrol down Keys Causeway",
        dialogue: 'Cal Hampton: "Patrol scanners just lit up! Swing west to my dock!"',
      },
      {
        x: -54,
        z: 58,
        label: "Stash the ride at Cal Hampton's Keys Safehouse",
      },
    ],
  },
  {
    id: 'ch2_paradise_lost',
    chapterNum: 2,
    chapterName: 'Paradise Lost',
    title: 'Leonida Parole Breakout',
    district: 'Leonida Penitentiary',
    speaker: 'Lucia Caminos',
    briefing:
      "Out on parole from Leonida Penitentiary while fighting to reunite with her son Tomás (Tommy), Lucia walks into a setup outside the prison gates.",
    completionQuote: 'Lucia: "Nobody keeps me away from Tommy. Nobody."',
    recommendedProtagonist: 'lucia',
    rewardCash: 5500,
    rewardRespect: 300,
    timeLimit: 80,
    triggerWanted: 2,
    startPos: { x: -56, z: -48 },
    waypoints: [
      {
        x: -76,
        z: -16,
        label: 'Break through the Leonida Penitentiary checkpoint',
        dialogue: 'Lucia: "Parole officer sold us out—step on it!"',
      },
      {
        x: 0,
        z: 0,
        label: 'Cut across Central Plaza to shake the pursuit',
      },
      {
        x: -36,
        z: 36,
        label: "Deliver Tommy's custody bond to the family safehouse",
      },
    ],
  },
  {
    id: 'ch3_street_money',
    chapterNum: 3,
    chapterName: 'Cash & Street Money',
    title: 'Boobie Ike & Raul Drops',
    district: 'Little Cuba · Underworld Strip',
    speaker: 'Boobie Ike & Raul Batista',
    briefing:
      "Boobie Ike and Raul Batista pull Jason and Lucia deeper into Leonida's smuggling syndicate. Clear all four cartel drop points before rival crews move in.",
    completionQuote: 'Raul Batista: "You two move like pros. Vice City is watching."',
    recommendedProtagonist: 'jason',
    rewardCash: 9000,
    rewardRespect: 400,
    timeLimit: 90,
    triggerWanted: 2,
    startPos: { x: -42, z: 12 },
    waypoints: [
      {
        x: -76,
        z: -56,
        label: "Collect Boobie Ike's ledger near North Gate",
      },
      {
        x: 38,
        z: -38,
        label: "Intercept Raul Batista's armored courier in Downtown",
      },
      {
        x: 76,
        z: 18,
        label: 'Drop the syndicate crates on Ocean Drive',
      },
      {
        x: -44,
        z: 44,
        label: 'Return to Little Cuba Club Vault',
      },
    ],
  },
  {
    id: 'ch4_vice_city_baby',
    chapterNum: 4,
    chapterName: 'Vice City, Baby',
    title: 'Ocean Drive Neon Heist',
    district: 'Vice City · Ocean Drive',
    speaker: 'Lucia Caminos & Jason Duval',
    briefing:
      'High rollers on Ocean Drive: hit the Vice City Reserve circuit in a Pegassi Infernus VI, grab the vault keycards, and outrun the 3-Star State Patrol.',
    completionQuote: 'Jason: "Look at those neon lights, Lucia. We made it to Vice City."',
    recommendedProtagonist: 'lucia',
    rewardCash: 15000,
    rewardRespect: 550,
    timeLimit: 85,
    triggerWanted: 3,
    startPos: { x: 66, z: 24 },
    waypoints: [
      {
        x: 76,
        z: -48,
        label: 'Hit the Ocean Drive Neon Hotel Drop',
        dialogue: 'Lucia: "Keycard secured. Watch the boardwalk palms!"',
      },
      {
        x: 12,
        z: -52,
        label: 'Breach Downtown Reserve outside Pegassi Tower',
      },
      {
        x: 76,
        z: 64,
        label: "Escape south to Brian's Marina Docks",
      },
    ],
  },
  {
    id: 'ch5_top_of_the_world',
    chapterNum: 5,
    chapterName: 'Top of the World, Ma',
    title: "Pegassi Penthouse & Niko's Twist",
    district: 'Downtown · Pegassi Tower',
    speaker: 'Giorgio Gallo & Niko Bellic',
    briefing:
      "Final Chapter: Recover the Coast Guard seized cargo from the Marina for Giorgio Gallo and bring it to his Pegassi Tower penthouse—where Niko Bellic steps out as Gallo's true boss.",
    completionQuote:
      'Niko Bellic: "In this city, you either own the penthouse or walk away while you still can."',
    recommendedProtagonist: 'jason',
    rewardCash: 35000,
    rewardRespect: 800,
    timeLimit: 95,
    triggerWanted: 4,
    startPos: { x: 14, z: -32 },
    waypoints: [
      {
        x: 84,
        z: 62,
        label: 'Seize the Coast Guard cargo at Marina Pier',
        dialogue: 'Giorgio Gallo: "Get my cargo off that Coast Guard boat and bring it to Pegassi Tower!"',
      },
      {
        x: 76,
        z: -10,
        label: 'Blast north up Ocean Drive past State Patrol blockades',
      },
      {
        x: 0,
        z: -56,
        label: 'Ascend to Pegassi Tower Penthouse & face Niko Bellic',
        dialogue: 'Niko Bellic: "Surprise, kids. Giorgio works for me. Now choose your future."',
      },
    ],
  },
  {
    id: 'ch6_akhaada_turf',
    chapterNum: 6,
    chapterName: 'Akhaada Turf Defense',
    title: 'Clear Cartel Extortion Crew',
    district: 'Akhaada & Kirana Chowk',
    speaker: 'Ustad Vikram & Sharma Ji',
    briefing:
      'Armed syndicate thugs are extorting Sharma Kirana and Iron Gym! Grab your cricket bat or pistol and take out the enforcers in Akhaada Chowk.',
    completionQuote: 'Sharma Ji: "Bahut badhiya! Akhaada Chowk is safe thanks to you!"',
    recommendedProtagonist: 'jason',
    rewardCash: 8500,
    rewardRespect: 420,
    timeLimit: 95,
    triggerWanted: 1,
    startPos: { x: 0, z: 38 },
    waypoints: [
      {
        x: 6,
        z: 44,
        label: 'Eliminate the armed extortion squad outside Kirana & Gym',
        dialogue: 'Ustad Vikram: "Look out, they have pistols! Fight back!"',
        enemyCount: 4,
      },
      {
        x: 19,
        z: 47,
        label: 'Check in with Sharma Ji at the Kirana Counter',
      },
    ],
  },
  {
    id: 'ch7_marina_arms',
    chapterNum: 7,
    chapterName: 'Marina Arms Hijack',
    title: 'Coastline Weapon Shipment',
    district: "Leonida Keys · Brian's Marina",
    speaker: 'Brian Heer & Cal Hampton',
    briefing:
      "A rival syndicate docked a military rifle shipment at Brian's Boat Works Pier. Eliminate the dock guards, seize the cargo, and race back to Little Cuba.",
    completionQuote: 'Brian Heer: "That hardware just put us back on top in Leonida Keys."',
    recommendedProtagonist: 'lucia',
    rewardCash: 16000,
    rewardRespect: 600,
    timeLimit: 105,
    triggerWanted: 2,
    startPos: { x: 82, z: 54 },
    waypoints: [
      {
        x: 92,
        z: 56,
        label: "Take out the cartel guards at Brian's Marina Pier",
        dialogue: 'Cal Hampton: "Four gunmen by the pier—watch their crossfire!"',
        enemyCount: 4,
      },
      {
        x: -44,
        z: 36,
        label: 'Deliver the weapon crates to Little Cuba Safehouse',
      },
    ],
  },
  {
    id: 'ch8_cartel_showdown',
    chapterNum: 8,
    chapterName: 'Vice Cartel Showdown',
    title: 'Downtown Syndicate Sweep',
    district: 'Vice Central Plaza',
    speaker: 'Jason Duval & Lucia Caminos',
    briefing:
      "Raul's heavy strike team surrounded Vice Central Plaza to reclaim the streets. Gear up at Bhai Arms & Armor and wipe out their elite squad.",
    completionQuote: 'Lucia: "Nobody touches our neighborhood in Vice City. Nobody."',
    recommendedProtagonist: 'jason',
    rewardCash: 28000,
    rewardRespect: 900,
    timeLimit: 115,
    triggerWanted: 3,
    startPos: { x: -12, z: 16 },
    waypoints: [
      {
        x: 0,
        z: 10,
        label: 'Defeat the heavily armed syndicate squad at Central Plaza',
        dialogue: 'Jason: "Keep moving, use Medkits and Armor if you take fire!"',
        enemyCount: 5,
      },
      {
        x: 0,
        z: -42,
        label: 'Secure Pegassi Plaza Front Steps',
      },
    ],
  },
  ...Array.from({ length: 92 }, (_, i) => {
    const num = i + 9;
    const districts = ['Leonida Keys', 'Grassrivers Everglades', 'Little Cuba', 'Ocean Beach', 'Vice Beach', 'Downtown', 'Port Gellhorn', 'Starfish Island', 'Vice Mall', 'Leaf Links Golf', 'Escobar Airport', 'Vice Port'];
    const dist = districts[i % districts.length];
    return {
      id: `ch${num}_operation_${num}`,
      chapterNum: num,
      chapterName: `Leonida Syndicate Op ${num}`,
      title: `Operation ${num}: ${dist} Strike`,
      district: `${dist} · District Sector ${num}`,
      speaker: i % 2 === 0 ? 'Jason Duval' : 'Lucia Caminos',
      briefing: `High-priority Leonida syndicate contract #${num}. Infiltrate ${dist}, eliminate target operatives, secure contraband crates, and escape before state patrol locks down the sector.`,
      completionQuote: 'Dispatch: "Operation successful. Syndicate supply lines compromised."',
      recommendedProtagonist: (i % 2 === 0 ? 'jason' : 'lucia') as 'jason' | 'lucia',
      rewardCash: 5000 + num * 450,
      rewardRespect: 200 + num * 15,
      timeLimit: 90 + (num % 30),
      triggerWanted: (num % 4 === 0 ? 3 : 2),
      startPos: { x: (i * 13) % 180 - 90, z: (i * 17) % 180 - 90 },
      waypoints: [
        {
          x: (i * 19) % 200 - 100,
          z: (i * 23) % 200 - 100,
          label: `Neutralize syndicate outpost guards in ${dist}`,
          enemyCount: 3 + (num % 4),
        },
        {
          x: (i * 29) % 180 - 90,
          z: (i * 31) % 180 - 90,
          label: `Secure contraband cache & deliver to safehouse`,
        },
      ],
    };
  }),
];

export const FINALE_CHOICES: FinaleChoice[] = [
  {
    id: 'empire',
    title: 'Rule Vice City with Niko & Gallo',
    subtitle: '+$250,000 Empire Cut · Own Pegassi Tower Penthouse',
    endingTitle: 'Ending A: Crown of Vice City',
    endingSummary:
      "Jason and Lucia take Niko Bellic's offer, claim the Pegassi Tower penthouse above Ocean Drive, and control Leonida's coastlines together.",
  },
  {
    id: 'family',
    title: 'Walk Away for Tomás & Start Clean',
    subtitle: 'Reunite with Tommy · Zero Wanted Level · +1,000 Respect',
    endingTitle: 'Ending B: Sunrise in the Keys',
    endingSummary:
      'Lucia and Jason cash out quietly, clear their names, reunite with their son Tomás in the Leonida Keys, and leave the underworld behind.',
  },
];

export function buildLeonidaWorld(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
): BuiltWorld {
  const colliders: ColliderBox[] = [];
  const vehicles: WorldVehicle[] = [];
  const stashes: WorldStash[] = [];
  const rampages: WorldRampage[] = [];
  const lootDrops: WorldLootDrop[] = [];
  const npcs: WorldNpc[] = [];
  const shopkeepers: WorldShopkeeper[] = [];
  const spots: InteractiveSpot[] = [];
  const turfs: WorldTurf[] = [];
  const trafficSignals: TrafficSignalNode[] = [];
  const destructibleProps: DestructibleProp[] = [];
  const stuntRamps: StuntRampDef[] = [];
  const speedTraps: SpeedTrapNode[] = [];
  const policeRoadblocks: PoliceRoadblockNode[] = [];
  const boats: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];

  const hotelEmissiveMat = new THREE.MeshStandardMaterial({
    map: textures.artDecoFacade,
    normalMap: textures.facadeNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    emissiveMap: textures.artDecoEmissive,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.24,
    roughness: 0.48,
    metalness: 0.22,
  });

  const glassTowerMat = new THREE.MeshStandardMaterial({
    map: textures.glassTower,
    normalMap: textures.glassTowerNormal,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughnessMap: textures.glassTowerRoughness,
    emissiveMap: textures.glassTowerEmissive,
    emissive: new THREE.Color(0xffe6b3),
    emissiveIntensity: 0.24,
    roughness: 0.72,
    metalness: 0.78,
    envMapIntensity: 1.45,
  });

  const storeBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.42,
    roughness: 0.25,
  });

  const streetLampMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfdba74,
    emissiveIntensity: 0.28,
    roughness: 0.25,
  });

  // 1. Mainland & Beach Terrain extending to horizon
  const mainland = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 900),
    new THREE.MeshStandardMaterial({
      map: textures.beachSand,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  mainland.rotation.x = -Math.PI / 2;
  mainland.position.y = -0.26;
  mainland.receiveShadow = true;
  scene.add(mainland);

  // City Urban Terrazzo Slab (x: -96..92, z: -96..96)
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkTile,
    normalMap: textures.sidewalkNormal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.82,
    metalness: 0.04,
  });
  const citySlab = new THREE.Mesh(new THREE.BoxGeometry(188, 0.4, 192), sidewalkMat);
  citySlab.position.set(-2, -0.2, 0);
  citySlab.receiveShadow = true;
  scene.add(citySlab);

  // Beachfront Seawall Promenade Curb (East border of city slab x = 92)
  const seawallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 });
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 192), seawallMat);
  seawall.position.set(92.2, 0.37, 0);
  seawall.castShadow = true;
  seawall.receiveShadow = true;
  scene.add(seawall);
  // Seawall colliders with clean gaps for Sea Bridges (z=-60..-48, 30..42) and Piers (z=-28..-16, 52..64)
  for (const [minZ, maxZ] of [
    [-95, -60],
    [-48, -28],
    [-16, 30],
    [42, 52],
    [64, 94],
  ]) {
    colliders.push({ minX: 91.75, maxX: 92.65, minZ, maxZ, label: 'Ocean Drive Seawall' });
  }

  // 2. Atlantic Turquoise Ocean + Land-Masked Vertex Waves (never floods roads/islands!)
  const oceanGeo = new THREE.PlaneGeometry(512, 920, 44, 64);
  const oceanPos = oceanGeo.attributes.position as THREE.BufferAttribute;
  const oceanDryMask = new Uint8Array(oceanPos.count);
  for (let i = 0; i < oceanPos.count; i++) {
    const wx = 352 + oceanPos.getX(i);
    const wz = -oceanPos.getY(i);
    const onDryLand =
      (wx < 96 && wz > -126 && wz < 98) || // Mainland & Vicewood
      (wx >= 86 && wx <= 130 && wz >= -128 && wz <= -78) || // North Point Mall
      (wx >= 138 && wx <= 208 && wz >= -150 && wz <= -84) || // Leaf Links Golf Island
      (wx >= 48 && wx <= 122 && wz >= 92 && wz <= 166) || // Vice Port Terminal
      (wx >= 174 && wx <= 282 && wz >= -76 && wz <= 76) || // Starfish Island
      (wx >= 140 && wx <= 238 && wz >= 154 && wz <= 218); // South Keys Island
    if (onDryLand) {
      oceanDryMask[i] = 1;
      oceanPos.setZ(i, -0.95);
    }
  }
  oceanPos.needsUpdate = true;
  oceanGeo.computeVertexNormals();

  const oceanMat = new THREE.MeshPhysicalMaterial({
    map: textures.oceanWater,
    normalMap: textures.oceanNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.08,
    metalness: 0.72,
    clearcoat: 0.94,
    clearcoatRoughness: 0.06,
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(352, -0.52, 0);
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  const oceanFoamStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 420),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  oceanFoamStrip.rotation.x = -Math.PI / 2;
  oceanFoamStrip.position.set(106.5, -0.24, 0);
  scene.add(oceanFoamStrip);

  // 3. Realistic 8K PBR Road Grid + Raised Concrete Curbs + Cat's-Eye Studs + Clean Intersections
  const roadMaterials: THREE.MeshStandardMaterial[] = [];
  const makeRoad = (x: number, z: number, len: number, width: number, horizontal: boolean) => {
    const repY = Math.max(1, Math.round(len / 14));
    const tex = textures.asphalt.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.repeat.set(1, repY);
    const nTex = textures.asphaltNormal.clone();
    nTex.colorSpace = THREE.NoColorSpace;
    nTex.needsUpdate = true;
    nTex.repeat.set(1, repY);
    const rTex = textures.asphaltRoughness.clone();
    rTex.colorSpace = THREE.NoColorSpace;
    rTex.needsUpdate = true;
    rTex.repeat.set(1, repY);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      normalMap: nTex,
      normalScale: new THREE.Vector2(0.58, 0.58),
      roughnessMap: rTex,
      roughness: 0.86,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    roadMaterials.push(mat);
    const geo = new THREE.PlaneGeometry(width, len);
    geo.rotateX(-Math.PI / 2);
    if (horizontal) geo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.045, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  makeRoad(76, 0, 168, 14, false); // Ocean Drive (East)
  makeRoad(-76, 0, 168, 14, false); // West Penitentiary / Little Cuba Hwy
  makeRoad(0, -76, 168, 14, true); // North Pegassi Skyline Ave
  makeRoad(0, 76, 168, 14, true); // South Keys Causeway
  makeRoad(-38, 0, 152, 12, false);
  makeRoad(38, 0, 152, 12, false);
  makeRoad(0, 38, 152, 12, true);
  makeRoad(0, -38, 152, 12, true);

  // Part 2: 2 Arched Sea Bridges + Elevated Highway Flyover + Starfish Island
  const northSeaBridge = createSeaBridge(11, 3.2, textures, roadMaterials, streetLampMat, 0x22d3ee);
  northSeaBridge.position.set(136, 0, -54);
  scene.add(northSeaBridge);

  const southSeaBridge = createSeaBridge(11, 3.2, textures, roadMaterials, streetLampMat, 0xf43f5e);
  southSeaBridge.position.set(136, 0, 36);
  scene.add(southSeaBridge);

  const southFlyover = createHighwayFlyover(9.5, 4.6, textures, roadMaterials, streetLampMat);
  southFlyover.position.set(0, 0, 88);
  scene.add(southFlyover);

  // Flyover under-deck concrete support pillars (ground cars collide at y=0; top deck at y=4.6 clears maxY=3.6!)
  for (const fx of [-46, -24, 0, 24, 46]) {
    colliders.push({
      minX: fx - 0.95,
      maxX: fx + 0.95,
      minZ: 88 - 0.95,
      maxZ: 88 + 0.95,
      maxY: 3.6,
      label: 'Flyover Support Pillar',
    });
  }
  // Elevated Flyover & Sea Bridge side guardrails (active only when driving elevated above y = 1.0)
  for (const side of [-1, 1]) {
    colliders.push(
      { minX: -54, maxX: 54, minZ: 88 + side * 5.05 - 0.25, maxZ: 88 + side * 5.05 + 0.25, minY: 1.0, label: 'Flyover Guardrail' },
      { minX: 105, maxX: 167, minZ: -54 + side * 5.85 - 0.25, maxZ: -54 + side * 5.85 + 0.25, minY: 0.9, label: 'North Bridge Parapet' },
      { minX: 105, maxX: 167, minZ: 36 + side * 5.85 - 0.25, maxZ: 36 + side * 5.85 + 0.25, minY: 0.9, label: 'South Bridge Parapet' },
      { minX: 188 + side * 5.85 - 0.25, maxX: 188 + side * 5.85 + 0.25, minZ: 82, maxZ: 146, minY: 0.9, label: 'Overseas Bridge Parapet' },
    );
  }

  // GTA 6 Map Expansion: Overseas Keys Sea Bridge (Starfish South z=62 -> South Keys Island z=166)
  const overseasBridge = createSeaBridge(11, 3.2, textures, roadMaterials, streetLampMat, 0xfacc15);
  overseasBridge.rotation.y = -Math.PI / 2;
  overseasBridge.position.set(188, 0, 114);
  scene.add(overseasBridge);

  // GTA 6 Map Expansion: Grassrivers Swamp & Gator Marshland (South z = 98..208, x = -126..16, well west of Vice Port)
  const swampWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x115e59,
    roughness: 0.16,
    metalness: 0.45,
    clearcoat: 0.78,
  });
  const swampWater = new THREE.Mesh(new THREE.PlaneGeometry(142, 110), swampWaterMat);
  swampWater.rotation.x = -Math.PI / 2;
  swampWater.position.set(-56, -0.34, 154);
  swampWater.receiveShadow = true;
  scene.add(swampWater);

  const marshDirtMat = new THREE.MeshStandardMaterial({ color: 0x4d412c, roughness: 0.94 });
  for (const [mx, mz, mw, md] of [
    [-68, 152, 26, 28],
    [-18, 174, 28, 24],
    [22, 134, 22, 22],
  ]) {
    const mound = new THREE.Mesh(new THREE.BoxGeometry(mw, 0.35, md), marshDirtMat);
    mound.position.set(mx, 0.02, mz);
    mound.receiveShadow = true;
    scene.add(mound);
  }

  // Wooden Boardwalk connecting South Mainland (0, 93) -> Grassrivers Gator Shack (-68, 152)
  const boardwalkMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.88 });
  const bwSouth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.32, 62), boardwalkMat);
  bwSouth.position.set(0, 0.29, 123);
  bwSouth.receiveShadow = true;
  const bwWest = new THREE.Mesh(new THREE.BoxGeometry(70, 0.32, 6.2), boardwalkMat);
  bwWest.position.set(-34, 0.29, 152);
  bwWest.receiveShadow = true;
  scene.add(bwSouth, bwWest);

  const gatorShack = createGatorShack(textures);
  gatorShack.position.set(-68, 0, 143);
  scene.add(gatorShack);
  colliders.push({ minX: -72.0, maxX: -64.0, minZ: 139.5, maxZ: 145.5, label: 'Grassrivers Gator Shack' });
  spots.push({
    id: 'spot_gator_bar',
    kind: 'gator_bar',
    name: 'Grassrivers Gator Bar',
    actionLabel: 'Enter Gator Bayou Bar',
    x: -68,
    z: 148.5,
    cost: 0,
    rewardRespect: 20,
    staminaBoost: 0,
  });

  // 4 Animated Grassrivers Swamp Alligators patrolling bayou waters
  const alligators: WorldAlligator[] = [];
  const gatorDefs: Array<{ id: string; cx: number; cz: number; r: number; speed: number; angle: number }> = [
    { id: 'gator_1', cx: -44, cz: 132, r: 8, speed: 0.42, angle: 0.2 },
    { id: 'gator_2', cx: -18, cz: 136, r: 7, speed: -0.48, angle: 1.9 },
    { id: 'gator_3', cx: -52, cz: 174, r: 9, speed: 0.36, angle: 3.4 },
    { id: 'gator_4', cx: 14, cz: 164, r: 8, speed: -0.4, angle: 5.0 },
  ];
  for (const gd of gatorDefs) {
    const rig = createAlligatorMesh();
    const gx = gd.cx + Math.cos(gd.angle) * gd.r;
    const gz = gd.cz + Math.sin(gd.angle) * gd.r;
    rig.group.position.set(gx, -0.04, gz);
    scene.add(rig.group);
    alligators.push({
      id: gd.id,
      rig,
      x: gx,
      z: gz,
      centerX: gd.cx,
      centerZ: gd.cz,
      radius: gd.r,
      angle: gd.angle,
      speed: gd.speed,
      snapTimer: 0,
    });
  }

  for (const [cx, cz, sc] of [
    [-92, 122, 1.1], [-108, 150, 1.25], [-88, 178, 1.05], [-56, 186, 1.15],
    [-34, 122, 0.95], [-16, 184, 1.2], [18, 176, 1.1], [28, 132, 1.0],
    [-76, 162, 0.92], [-60, 132, 1.08], [-40, 168, 1.05], [14, 126, 0.96],
  ]) {
    const cypress = createCypressTree(sc);
    cypress.position.set(cx, 0, cz);
    scene.add(cypress);
    colliders.push({ minX: cx - 0.85, maxX: cx + 0.85, minZ: cz - 0.85, maxZ: cz + 0.85, label: 'Cypress Tree' });
  }

  // GTA 6 Map Expansion: Vice Port Container Terminal & Harbor Cranes (x = 52..118, z = 96..162)
  const portSlab = new THREE.Mesh(new THREE.BoxGeometry(66, 0.4, 66), sidewalkMat);
  portSlab.position.set(85, -0.2, 129);
  portSlab.receiveShadow = true;
  scene.add(portSlab);
  makeRoad(76, 124, 68, 14, false); // Ocean Drive South Port Extension
  makeRoad(96, 134, 40, 12, true); // Pier Crane Loading Lane

  for (const [px, pz, col] of [
    [106, 114, 0xe11d48],
    [106, 148, 0xf59e0b],
  ]) {
    const crane = createVicePortCrane(col);
    crane.position.set(px, 0, pz);
    crane.rotation.y = -Math.PI / 2;
    scene.add(crane);
    colliders.push(
      { minX: px - 4.2, maxX: px + 4.2, minZ: pz - 5.2, maxZ: pz - 3.2, label: 'Port Crane Leg' },
      { minX: px - 4.2, maxX: px + 4.2, minZ: pz + 3.2, maxZ: pz + 5.2, label: 'Port Crane Leg' },
    );
  }
  const containerColors = [0xdc2626, 0x0284c7, 0x16a34a, 0xd97706, 0x7c3aed];
  const containerStacks: Array<[number, number, number, boolean]> = [
    [60, 114, 2, false],
    [60, 134, 2, false],
    [60, 150, 1, false],
    [92, 114, 2, true],
    [92, 154, 1, true],
  ];
  containerStacks.forEach(([bx, bz, tiers, rot], idx) => {
    for (let t = 0; t < tiers; t++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(rot ? 7.2 : 3.2, 2.8, rot ? 3.2 : 7.2),
        new THREE.MeshStandardMaterial({
          color: containerColors[(idx + t) % containerColors.length],
          roughness: 0.58,
          metalness: 0.28,
        }),
      );
      box.position.set(bx, 1.4 + t * 2.82, bz);
      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);
    }
    colliders.push({
      minX: bx - (rot ? 3.8 : 1.8),
      maxX: bx + (rot ? 3.8 : 1.8),
      minZ: bz - (rot ? 1.8 : 3.8),
      maxZ: bz + (rot ? 1.8 : 3.8),
      label: 'Cargo Container',
    });
  });

  // GTA 6 Map Expansion: South Keys Tropical Island (x = 144..234, z = 158..214)
  const southKeysSand = new THREE.Mesh(
    new THREE.BoxGeometry(96, 0.36, 62),
    new THREE.MeshStandardMaterial({ map: textures.beachSand, roughness: 0.92 }),
  );
  southKeysSand.position.set(189, -0.2, 186);
  southKeysSand.receiveShadow = true;
  const southKeysSlab = new THREE.Mesh(new THREE.BoxGeometry(88, 0.4, 54), sidewalkMat);
  southKeysSlab.position.set(189, -0.2, 186);
  southKeysSlab.receiveShadow = true;
  scene.add(southKeysSand, southKeysSlab);
  makeRoad(188, 180, 36, 12, false);
  makeRoad(190, 188, 56, 12, true);

  const southKeysDock = new THREE.Mesh(new THREE.BoxGeometry(16, 0.72, 8), boardwalkMat);
  southKeysDock.position.set(139, 0.34, 188);
  scene.add(southKeysDock);

  const southKeysHub = createSouthKeysLighthouseAndTiki(textures);
  southKeysHub.group.position.set(218, 0, 174);
  scene.add(southKeysHub.group);
  colliders.push(
    { minX: 214.5, maxX: 221.5, minZ: 170.5, maxZ: 177.5, label: 'South Keys Lighthouse' },
    { minX: 200.1, maxX: 200.9, minZ: 176.8, maxZ: 177.6, label: 'Tiki Pavilion Post' },
    { minX: 207.1, maxX: 207.9, minZ: 176.8, maxZ: 177.6, label: 'Tiki Pavilion Post' },
    { minX: 200.1, maxX: 200.9, minZ: 182.4, maxZ: 183.2, label: 'Tiki Pavilion Post' },
    { minX: 207.1, maxX: 207.9, minZ: 182.4, maxZ: 183.2, label: 'Tiki Pavilion Post' },
  );

  for (const [kx, kz] of [
    [156, 170], [168, 202], [204, 204], [224, 198], [176, 166], [224, 166],
  ]) {
    const p = createPalmTree(textures, 0.98);
    p.position.set(kx, 0, kz);
    scene.add(p);
    colliders.push({ minX: kx - 0.55, maxX: kx + 0.55, minZ: kz - 0.55, maxZ: kz + 0.55, label: 'Coconut Palm' });
  }

  // GTA 6 Map Expansion: Wynwood Neon Arts Archway & Colorful Street Murals
  const wynwoodArch = createWynwoodNeonArch(textures);
  wynwoodArch.position.set(-76, 0, 0);
  scene.add(wynwoodArch);
  colliders.push(
    { minX: -83.4, maxX: -82.2, minZ: -0.6, maxZ: 0.6, label: 'Wynwood Arch Pillar' },
    { minX: -69.8, maxX: -68.6, minZ: -0.6, maxZ: 0.6, label: 'Wynwood Arch Pillar' },
  );
  for (const [mx, mz, col] of [
    [-66.5, -14, 0xf43f5e],
    [-66.5, 14, 0x22d3ee],
    [-46.5, -12, 0xa855f7],
    [-46.5, 12, 0xfacc15],
  ]) {
    const mural = new THREE.Mesh(
      new THREE.PlaneGeometry(0.25, 4.2),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.72 }),
    );
    mural.position.set(mx, 2.5, mz);
    scene.add(mural);
  }

  // GTA 6 Map Expansion: 4 Overhead Interstate Highway Sign Gantries
  const gantrySpecs: Array<[number, number, number, number, string, string]> = [
    [-38, 0, -76, Math.PI / 2, 'I-95 NORTH · VICEWOOD', 'PEGASSI TOWER · ESCOBAR INTL'],
    [-95, 0, 38, Math.PI / 2, 'ESCOBAR INTL AIRPORT', 'RUNWAY · HANGAR · SEAPLANES'],
    [76, 0, 88, 0, 'VICE PORT · CARGO DOCKS', 'GRASSRIVERS SWAMP · SOUTH'],
    [188, 0, 66, 0, 'OVERSEAS KEYS HIGHWAY', 'SOUTH KEYS · LIGHTHOUSE'],
  ];
  for (const [gx, gy, gz, grot, t1, t2] of gantrySpecs) {
    const gantry = createHighwaySignGantry(t1, t2, textures);
    gantry.position.set(gx, gy, gz);
    gantry.rotation.y = grot;
    scene.add(gantry);
    const cosR = Math.cos(grot);
    const sinR = Math.sin(grot);
    for (const sx of [-7.4, 7.4]) {
      const px = gx + sx * cosR;
      const pz = gz - sx * sinR;
      colliders.push({
        minX: px - 0.45,
        maxX: px + 0.45,
        minZ: pz - 0.45,
        maxZ: pz + 0.45,
        label: 'Highway Gantry Post',
      });
    }
  }

  // Part 11: Escobar International Airfield Tarmac, Runway Strip & Taxiway (West x = -170..-96)
  const airportApron = new THREE.Mesh(new THREE.BoxGeometry(74, 0.4, 128), sidewalkMat);
  airportApron.position.set(-133, -0.2, 14);
  airportApron.receiveShadow = true;
  scene.add(airportApron);

  const runwayMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.06 });
  const runwayStrip = new THREE.Mesh(new THREE.PlaneGeometry(24, 114), runwayMat);
  runwayStrip.rotation.x = -Math.PI / 2;
  runwayStrip.position.set(-132, 0.024, 14);
  runwayStrip.receiveShadow = true;
  scene.add(runwayStrip);

  const taxiway = new THREE.Mesh(new THREE.PlaneGeometry(42, 12), runwayMat);
  taxiway.rotation.x = -Math.PI / 2;
  taxiway.position.set(-101, 0.022, 38);
  taxiway.receiveShadow = true;
  scene.add(taxiway);

  const stripeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const thresholdMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (let rz = -34; rz <= 62; rz += 9) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.4), stripeWhiteMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(-132, 0.032, rz);
    scene.add(dash);
  }
  for (const tz of [-39, 67]) {
    for (let tx = -141; tx <= -123; tx += 3.6) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5.2), thresholdMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(tx, 0.032, tz);
      scene.add(bar);
    }
  }
  const edgeLampMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.68,
  });
  for (let lz = -38; lz <= 66; lz += 17) {
    for (const lx of [-144.4, -119.6]) {
      const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 8), edgeLampMat);
      marker.position.set(lx, 0.21, lz);
      scene.add(marker);
    }
  }

  const escobarHub = createEscobarTowerAndHangar(textures);
  escobarHub.group.position.set(-155, 0, -14);
  scene.add(escobarHub.group);
  colliders.push(
    { minX: -162.8, maxX: -147.2, minZ: -22.2, maxZ: -5.8, label: 'Escobar Intl Hangar' },
    { minX: -168.5, maxX: -162.5, minZ: -22.5, maxZ: -16.5, label: 'Escobar ATC Tower' },
  );
  spots.push({
    id: 'spot_airport_terminal',
    kind: 'airport_terminal',
    name: 'Escobar Intl Departure Terminal',
    actionLabel: 'Enter Airport Concourse',
    x: -146.5,
    z: -4.5,
    cost: 0,
    rewardRespect: 20,
    staminaBoost: 0,
  });

  // Starfish Island (Malibu / Vercetti Estate Island across Vice Bay: x 178..278, z -72..72)
  const starfishSand = new THREE.Mesh(
    new THREE.BoxGeometry(108, 0.36, 152),
    new THREE.MeshStandardMaterial({ map: textures.beachSand, roughness: 0.92 }),
  );
  starfishSand.position.set(228, -0.2, 0);
  starfishSand.receiveShadow = true;
  scene.add(starfishSand);

  const starfishSlab = new THREE.Mesh(new THREE.BoxGeometry(100, 0.4, 144), sidewalkMat);
  starfishSlab.position.set(228, -0.2, 0);
  starfishSlab.receiveShadow = true;
  scene.add(starfishSlab);

  // Starfish Island Perimeter Seawall
  for (const [sx, sz, sw, sd] of [
    [178.2, 0, 0.8, 144],
    [277.8, 0, 0.8, 144],
    [228, -71.8, 100, 0.8],
    [228, 71.8, 100, 0.8],
  ]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.72, sd), seawallMat);
    wall.position.set(sx, 0.35, sz);
    wall.castShadow = true;
    scene.add(wall);
  }
  // Starfish seawall colliders (leaving clean gaps at bridges & marina pier)
  for (const [minZ, maxZ] of [[-71, -60], [-48, 5], [15, 30], [42, 71]]) {
    colliders.push({ minX: 177.8, maxX: 178.6, minZ, maxZ, label: 'Starfish Seawall' });
  }
  colliders.push(
    { minX: 277.4, maxX: 278.2, minZ: -71, maxZ: 71, label: 'Starfish East Seawall' },
    { minX: 178, maxX: 278, minZ: -72.2, maxZ: -71.4, label: 'Starfish North Seawall' },
    { minX: 194, maxX: 278, minZ: 71.4, maxZ: 72.2, label: 'Starfish South Seawall' },
  );

  // Starfish Island Road Grid
  makeRoad(188, 0, 128, 12, false); // West Starfish Shore Rd
  makeRoad(268, 0, 128, 12, false); // East Starfish Shore Rd
  makeRoad(228, -54, 92, 12, true); // North Causeway Ave
  makeRoad(228, 36, 92, 12, true); // South Malibu Ave
  makeRoad(212, -14, 48, 10, true); // Mansion Grand Driveway

  const vercettiMansion = createVercettiMansion(textures, hotelEmissiveMat);
  vercettiMansion.position.set(244, 0, -14);
  scene.add(vercettiMansion);
  colliders.push({
    minX: 230.5,
    maxX: 255.5,
    minZ: -29.0,
    maxZ: 1.0,
    label: 'Starfish Vercetti Mansion',
  });
  spots.push({
    id: 'spot_mansion_enter',
    kind: 'mansion',
    name: 'Vercetti Estate Mansion',
    actionLabel: 'Enter Vercetti Mansion',
    x: 229.2,
    z: -14,
    cost: 0,
    rewardRespect: 25,
    staminaBoost: 0,
  });

  const malibuClub = createMalibuClubBuilding(textures, storeBulbMat);
  malibuClub.position.set(214, 0, 56);
  malibuClub.rotation.y = Math.PI;
  scene.add(malibuClub);
  colliders.push({
    minX: 204.5,
    maxX: 223.5,
    minZ: 48.5,
    maxZ: 63.5,
    label: 'Malibu Neon Club',
  });
  spots.push({
    id: 'spot_malibu_enter',
    kind: 'malibu',
    name: 'Malibu Neon Club',
    actionLabel: 'Enter Malibu Club',
    x: 214,
    z: 45.8,
    cost: 0,
    rewardRespect: 20,
    staminaBoost: 0,
  });

  // Starfish Island Marina Pier (West Shore facing Vice Bay)
  const islandPier = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.75, 9),
    new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.85 }),
  );
  islandPier.position.set(171, 0.35, 10);
  islandPier.receiveShadow = true;
  scene.add(islandPier);

  // Vice City Addition: Sunshine Autos Import/Export Dealership (West Hwy: x = -116..-90, z = -76..-52)
  const sunshineApron = new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), sidewalkMat);
  sunshineApron.position.set(-103, -0.2, -64);
  sunshineApron.receiveShadow = true;
  scene.add(sunshineApron);
  makeRoad(-87, -64, 22, 12, true);

  const sunshineBuilding = createSunshineAutosBuilding(textures);
  sunshineBuilding.position.set(-105, 0, -64);
  sunshineBuilding.rotation.y = Math.PI / 2;
  scene.add(sunshineBuilding);
  colliders.push({
    minX: -112.5,
    maxX: -97.5,
    minZ: -71.5,
    maxZ: -56.5,
    label: 'Sunshine Autos Dealership',
  });
  spots.push({
    id: 'spot_sunshine_autos',
    kind: 'sunshine',
    name: 'Sunshine Autos Import/Export',
    actionLabel: 'Sunshine Autos Showroom & Import/Export',
    x: -92.5,
    z: -64,
    cost: 0,
    rewardRespect: 35,
    staminaBoost: 0,
  });

  // Vice City Addition: North Point Vice Mall (x = 90..126, z = -124..-82)
  const mallSlab = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 42), sidewalkMat);
  mallSlab.position.set(108, -0.2, -103);
  mallSlab.receiveShadow = true;
  scene.add(mallSlab);
  makeRoad(94, -84, 34, 12, true);

  const viceMallBuilding = createViceMallBuilding(textures);
  viceMallBuilding.position.set(108, 0, -104);
  scene.add(viceMallBuilding);
  colliders.push({
    minX: 93.0,
    maxX: 123.0,
    minZ: -118.0,
    maxZ: -94.0,
    label: 'North Point Vice Mall',
  });
  spots.push({
    id: 'spot_vice_mall',
    kind: 'vice_mall',
    name: 'North Point Vice Mall',
    actionLabel: 'Enter North Point Vice Mall',
    x: 104,
    z: -89.8,
    cost: 0,
    rewardRespect: 25,
    staminaBoost: 0,
  });

  // Vice City Addition: Leaf Links Golf Island (x = 142..204, z = -146..-88) & Timber Bridge
  const golfSand = new THREE.Mesh(
    new THREE.BoxGeometry(66, 0.34, 62),
    new THREE.MeshStandardMaterial({ map: textures.beachSand, roughness: 0.92 }),
  );
  golfSand.position.set(173, -0.22, -117);
  golfSand.receiveShadow = true;
  const golfFairway = new THREE.Mesh(
    new THREE.BoxGeometry(60, 0.4, 56),
    new THREE.MeshStandardMaterial({ map: textures.parkGrass, roughness: 0.88 }),
  );
  golfFairway.position.set(173, -0.18, -117);
  golfFairway.receiveShadow = true;
  scene.add(golfSand, golfFairway);

  const timberBridge = new THREE.Mesh(new THREE.BoxGeometry(24, 0.56, 10), boardwalkMat);
  timberBridge.position.set(134, 0.36, -114);
  timberBridge.receiveShadow = true;
  scene.add(timberBridge);
  for (const rz of [-118.7, -109.3]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.5, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }),
    );
    rail.position.set(134, 0.85, rz);
    scene.add(rail);
  }

  const golfClubhouse = createGolfClubhouse(textures);
  golfClubhouse.position.set(158, 0, -134);
  scene.add(golfClubhouse);
  colliders.push({
    minX: 150.5,
    maxX: 165.5,
    minZ: -139.5,
    maxZ: -128.5,
    label: 'Leaf Links Clubhouse',
  });

  const puttingGreen = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.82 }),
  );
  puttingGreen.position.set(190, 0.04, -106);
  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 2.8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.7 }),
  );
  flagPole.position.set(190, 1.4, -106);
  const flagBanner = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.5, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xef4444 }),
  );
  flagBanner.position.set(190.45, 2.5, -106);
  scene.add(puttingGreen, flagPole, flagBanner);

  for (const [gx, gz] of [
    [148, -140], [186, -138], [198, -124], [196, -94], [152, -96],
  ]) {
    const p = createPalmTree(textures, 0.94);
    p.position.set(gx, 0, gz);
    scene.add(p);
    colliders.push({ minX: gx - 0.55, maxX: gx + 0.55, minZ: gz - 0.55, maxZ: gz + 0.55, label: 'Leaf Links Palm' });
  }

  // Vice City Illuminated Street Billboards
  const billboardDefs: Array<[number, number, number, string, string, string, string]> = [
    [44, -69, -0.35, 'PEGASSI VI', 'BORN FOR OCEAN DRIVE', '#0f172a', '#22d3ee'],
    [-44, -69, 0.35, 'VICE RESERVE', 'YOUR TRUST · OUR VAULT', '#064e3b', '#34d399'],
    [85, -30, -Math.PI / 2, 'OCEAN BEACH', 'ENDLESS SUMMER NIGHTS', '#4c0519', '#f43f5e'],
    [-69, 28, Math.PI / 2, 'SHARMA KIRANA', '24/7 CHAI · LASSI · SNACKS', '#14532d', '#fbbf24'],
    [198, -45, 0.25, 'STARFISH ESTATE', 'WELCOME TO MALIBU ISLAND', '#1e1b4b', '#f43f5e'],
  ];
  for (const [bx, bz, brot, head, sub, bg, acc] of billboardDefs) {
    const bb = createStreetBillboard(head, sub, bg, acc, textures);
    bb.position.set(bx, 0, bz);
    bb.rotation.y = brot;
    scene.add(bb);
    colliders.push({ minX: bx - 0.8, maxX: bx + 0.8, minZ: bz - 0.8, maxZ: bz + 0.8, label: 'Billboard' });
  }

  // Glossy Reflective Rain Puddles (invisible in clear weather, fade in during rain)
  const puddleMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.04,
    metalness: 0.88,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const puddleGeo = new THREE.CircleGeometry(1.0, 18);
  puddleGeo.rotateX(-Math.PI / 2);
  const puddleSpots: Array<[number, number, number, number]> = [
    [74, -22, 3.2, 2.0], [77, 14, 2.8, 2.2], [75, 48, 3.4, 2.1],
    [0, 38, 3.6, 2.4], [38, 37, 2.9, 2.1], [-38, 37, 3.1, 2.2],
    [-38, -38, 3.2, 2.4], [38, -38, 3.5, 2.0], [-76, 10, 3.0, 2.2],
    [12, -38, 2.6, 1.9], [-18, 44, 2.5, 1.8], [18, 44, 2.5, 1.8],
  ];
  for (const [px, pz, sx, sz] of puddleSpots) {
    const puddle = new THREE.Mesh(puddleGeo, puddleMat);
    puddle.scale.set(sx, 1, sz);
    puddle.position.set(px, 0.056, pz);
    scene.add(puddle);
  }

  // Clean Asphalt Intersection Junction Squares (eliminates ugly overlapping road lines at crossings!)
  const interMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltIntersection,
    normalMap: textures.asphaltNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.asphaltRoughness,
    roughness: 0.85,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  roadMaterials.push(interMat);
  const intersectionJunctions: Array<[number, number, number, number]> = [
    [-76, -76, 14.2, 14.2], [0, -76, 14.2, 14.2], [76, -76, 14.2, 14.2],
    [-38, -76, 12.2, 14.2], [38, -76, 12.2, 14.2],
    [-76, -38, 14.2, 12.2], [-38, -38, 12.2, 12.2], [0, -38, 12.2, 12.2], [38, -38, 12.2, 12.2], [76, -38, 14.2, 12.2],
    [-76, 38, 14.2, 12.2], [-38, 38, 12.2, 12.2], [0, 38, 12.2, 12.2], [38, 38, 12.2, 12.2], [76, 38, 14.2, 12.2],
    [-76, 76, 14.2, 14.2], [-38, 76, 12.2, 14.2], [0, 76, 14.2, 14.2], [38, 76, 12.2, 14.2], [76, 76, 14.2, 14.2],
    [188, -54, 12.2, 12.2], [268, -54, 12.2, 12.2],
    [188, 36, 12.2, 12.2], [268, 36, 12.2, 12.2],
    [188, -14, 12.2, 10.2],
    [76, 134, 14.2, 12.2], [188, 188, 12.2, 12.2],
  ];
  for (const [jx, jz, jw, jd] of intersectionJunctions) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(jw, jd), interMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(jx, 0.052, jz);
    patch.receiveShadow = true;
    scene.add(patch);
  }

  // Reflective Amber Cat's-Eye Highway Studs along Main Boulevards
  const catsEyeGeo = new THREE.BoxGeometry(0.18, 0.045, 0.24);
  const catsEyeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.6,
  });
  const studCoords: Array<[number, number]> = [];
  for (const rx of [-76, -38, 38, 76]) {
    for (let sz = -64; sz <= 64; sz += 12) {
      if (Math.abs(sz - 38) < 9 || Math.abs(sz + 38) < 9) continue;
      studCoords.push([rx, sz]);
    }
  }
  for (const rz of [-76, -38, 38, 76]) {
    for (let sx = -64; sx <= 64; sx += 12) {
      if (Math.abs(sx - 38) < 9 || Math.abs(sx + 38) < 9 || Math.abs(sx) < 9) continue;
      studCoords.push([sx, rz]);
    }
  }
  const catsEyesInst = new THREE.InstancedMesh(catsEyeGeo, catsEyeMat, studCoords.length);
  const studDummy = new THREE.Object3D();
  studCoords.forEach(([cx, cz], idx) => {
    studDummy.position.set(cx, 0.055, cz);
    studDummy.updateMatrix();
    catsEyesInst.setMatrixAt(idx, studDummy.matrix);
  });
  catsEyesInst.instanceMatrix.needsUpdate = true;
  scene.add(catsEyesInst);

  // 3D Raised Concrete Sidewalk Kerbs around City Quadrants + Outer Guardrails
  const kerbMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.78 });
  const kerbSegs: Array<[number, number, number, number]> = [
    [-57, -57, 23.6, 23.6], [0, -57, 23.6, 23.6], [57, -57, 23.6, 23.6],
    [-57, 0, 23.6, 56], [57, 0, 23.6, 56],
    [-57, 57, 23.6, 23.6], [0, 57, 23.6, 23.6], [57, 57, 23.6, 23.6],
  ];
  for (const [kx, kz, kw, kd] of kerbSegs) {
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(kw, 0.08, kd), kerbMat);
    kerb.position.set(kx, 0.015, kz);
    kerb.receiveShadow = true;
    scene.add(kerb);
  }

  // Zebra Crosswalks at Major Intersections
  const cwMat = new THREE.MeshBasicMaterial({
    map: textures.crosswalk,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const cwGeo = new THREE.PlaneGeometry(11.2, 2.8);
  cwGeo.rotateX(-Math.PI / 2);
  const intersections = [
    [-38, -38],
    [38, -38],
    [-38, 38],
    [38, 38],
    [76, -38],
    [76, 38],
    [-76, -38],
    [-76, 38],
    [0, 38],
    [0, -38],
  ];
  for (const [ix, iz] of intersections) {
    for (const dz of [-8.2, 8.2]) {
      const m = new THREE.Mesh(cwGeo, cwMat);
      m.position.set(ix, 0.058, iz + dz);
      scene.add(m);
    }
    for (const dx of [-8.2, 8.2]) {
      const m = new THREE.Mesh(cwGeo, cwMat);
      m.rotation.y = Math.PI / 2;
      m.position.set(ix + dx, 0.058, iz);
      scene.add(m);
    }
  }

  // 4-Way Cantilever Traffic Signal Gantries at 8 Core Intersections
  for (const [tx, tz] of [
    [-38, -38],
    [38, -38],
    [-38, 38],
    [38, 38],
    [76, -38],
    [76, 38],
    [0, -38],
    [0, 38],
  ]) {
    const rig = createTrafficSignalGantry();
    rig.group.position.set(tx - 6.8, 0, tz - 6.8);
    scene.add(rig.group);
    colliders.push({
      minX: tx - 7.25,
      maxX: tx - 6.35,
      minZ: tz - 7.25,
      maxZ: tz - 6.35,
      label: 'Traffic Signal Pole',
    });
    trafficSignals.push({ x: tx, z: tz, rig });
  }

  // Boulevard Street Lamps along Main Avenues
  const lampCoords: Array<[number, number, number]> = [
    [68.5, -56, 0], [68.5, -24, 0], [68.5, 8, 0], [68.5, 42, 0],
    [83.5, -56, Math.PI], [83.5, -16, Math.PI], [83.5, 24, Math.PI],
    [-31.2, -20, 0], [-31.2, 20, 0], [31.2, -20, Math.PI], [31.2, 20, Math.PI],
    [-22, 44.5, -Math.PI / 2], [12, 44.5, -Math.PI / 2],
    [-22, -44.5, Math.PI / 2], [22, -44.5, Math.PI / 2],
  ];
  for (const [lx, lz, rot] of lampCoords) {
    const lamp = createStreetLamp(streetLampMat);
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;
    scene.add(lamp);
    destructibleProps.push({
      id: `prop_lamp_${destructibleProps.length}`,
      kind: 'lamp',
      mesh: lamp,
      x: lx,
      z: lz,
      baseRotY: rot,
      radius: 0.75,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  }

  // Destructible Crimson Street Fire Hydrants along Sidewalk Corners
  const hydrantCoords: Array<[number, number]> = [
    [68.4, -31], [68.4, 31], [31.0, 31.0], [-31.0, 31.0],
    [-31.0, -31.0], [31.0, -31.0], [-45.5, 44.5], [14.5, 44.5],
    [194.5, -47.0], [194.5, 29.0],
  ];
  for (const [hx, hz] of hydrantCoords) {
    const hydrant = createFireHydrant();
    hydrant.position.set(hx, 0, hz);
    scene.add(hydrant);
    destructibleProps.push({
      id: `prop_hydrant_${destructibleProps.length}`,
      kind: 'hydrant',
      mesh: hydrant,
      x: hx,
      z: hz,
      baseRotY: 0,
      radius: 0.6,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  }

  // Central Vice Plaza Park (Textured Lawn + Cross Walkways + Curb + Benches + Fountain Spire)
  const centralPark = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({ map: textures.parkGrass, roughness: 0.9 }),
  );
  centralPark.rotation.x = -Math.PI / 2;
  centralPark.position.set(0, 0.032, 0);
  centralPark.receiveShadow = true;
  scene.add(centralPark);

  const parkPathMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkTile,
    roughness: 0.82,
  });
  const pathNS = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 54), parkPathMat);
  pathNS.rotation.x = -Math.PI / 2;
  pathNS.position.set(0, 0.04, 0);
  pathNS.receiveShadow = true;
  const pathEW = new THREE.Mesh(new THREE.PlaneGeometry(54, 6.5), parkPathMat);
  pathEW.rotation.x = -Math.PI / 2;
  pathEW.position.set(0, 0.04, 0);
  pathEW.receiveShadow = true;
  scene.add(pathNS, pathEW);

  // Park Benches & Decorative Hedges
  const benchConfigs: Array<[number, number, number]> = [
    [-6.5, 11, Math.PI / 2],
    [6.5, 11, -Math.PI / 2],
    [-6.5, -11, Math.PI / 2],
    [6.5, -11, -Math.PI / 2],
    [-12, 6.5, Math.PI],
    [12, 6.5, Math.PI],
  ];
  for (const [bx, bz, brot] of benchConfigs) {
    const bench = createParkBench();
    bench.position.set(bx, 0.04, bz);
    bench.rotation.y = brot;
    scene.add(bench);
    destructibleProps.push({
      id: `prop_bench_${destructibleProps.length}`,
      kind: 'bench',
      mesh: bench,
      x: bx,
      z: bz,
      baseRotY: brot,
      radius: 0.95,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  }

  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.86 });
  for (const [hx, hz] of [
    [-14, -14], [14, -14], [-14, 14], [14, 14],
    [-9.5, 9.5], [9.5, 9.5], [-9.5, -9.5], [9.5, -9.5],
  ]) {
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), hedgeMat);
    shrub.scale.set(1.2, 0.72, 1.2);
    shrub.position.set(hx, 0.55, hz);
    shrub.castShadow = true;
    scene.add(shrub);
    colliders.push({ minX: hx - 1.1, maxX: hx + 1.1, minZ: hz - 1.1, maxZ: hz + 1.1, label: 'Park Hedge' });
  }

  // Central Fountain Monument with Multi-Tier Basin & Spire
  const fountainStoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
  const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 1.1, 24), fountainStoneMat);
  fountainBase.position.set(0, 0.55, 0);
  fountainBase.castShadow = true;
  const fountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(4.8, 4.8, 1.16, 24),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.08, metalness: 0.55 }),
  );
  fountainWater.position.set(0, 0.56, 0);
  const fountainPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 2.4, 14), fountainStoneMat);
  fountainPillar.position.set(0, 1.75, 0);
  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 0.9, 0.5, 18), fountainStoneMat);
  upperBowl.position.set(0, 2.75, 0);
  const fountainJet = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.4, 10),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72, roughness: 0.1 }),
  );
  fountainJet.position.set(0, 3.6, 0);
  scene.add(fountainBase, fountainWater, fountainPillar, upperBowl, fountainJet);
  colliders.push({ minX: -6, maxX: 6, minZ: -6, maxZ: 6, label: 'Vice Plaza Fountain' });

  // 4. Downtown & Pegassi Tower (North Center: 0, 0, -57)
  const pegassiTower = createPegassiTower(textures, glassTowerMat);
  pegassiTower.position.set(0, 0, -57);
  scene.add(pegassiTower);
  colliders.push({ minX: -12, maxX: 12, minZ: -69, maxZ: -45, label: 'Pegassi Tower' });

  // Surrounding Downtown Architectural Glass Skyscrapers (Multi-Tier Setbacks, Exoskeleton Ribs & Spires)
  const towerSpots: Array<[number, number, number, number, number, number, number]> = [
    [-22, -57, 14, 14, 38, 0x22d3ee, 0],
    [22, -57, 14, 14, 42, 0xf43f5e, 1],
    [57, -57, 15, 15, 36, 0xfbbf24, 2],
  ];
  for (const [tx, tz, tw, td, th, neonHex, styleIdx] of towerSpots) {
    const tGroup = createDowntownSkyscraper(tw, td, th, neonHex, styleIdx, textures, glassTowerMat);
    tGroup.position.set(tx, 0, tz);
    scene.add(tGroup);
    colliders.push({
      minX: tx - tw * 0.52,
      maxX: tx + tw * 0.52,
      minZ: tz - td * 0.52,
      maxZ: tz + td * 0.52,
      label: 'Downtown Tower',
    });
  }

  // 5. Ocean Drive Art Deco Hotels (East Strip)
  const hotelSpecs = [
    { x: 57, z: -19, w: 14, d: 16, h: 16, neon: 0x22d3ee },
    { x: 57, z: 19, w: 14, d: 16, h: 14, neon: 0xf43f5e },
    { x: 57, z: 57, w: 14, d: 14, h: 12, neon: 0xfbbf24 },
  ];
  for (const h of hotelSpecs) {
    const hotel = createArtDecoHotel(h.w, h.d, h.h, h.neon, textures, hotelEmissiveMat);
    hotel.position.set(h.x, 0, h.z);
    scene.add(hotel);
    colliders.push({
      minX: h.x - h.w * 0.52,
      maxX: h.x + h.w * 0.52,
      minZ: h.z - h.d * 0.52,
      maxZ: h.z + h.d * 0.52,
      label: 'Ocean Drive Hotel',
    });
  }

  // 6. Leonida Penitentiary (North-West: x=-57, z=-57)
  const prisonComplex = createPenitentiaryComplex(textures);
  prisonComplex.position.set(-57, 0, -57);
  scene.add(prisonComplex);
  colliders.push({ minX: -67.5, maxX: -46.5, minZ: -66.5, maxZ: -47.5, label: 'Leonida Penitentiary' });

  for (const [wx, wz] of [[-67, -45], [-47, -45]]) {
    const wt = createWatchtower(textures);
    wt.position.set(wx, 0, wz);
    scene.add(wt);
    colliders.push({ minX: wx - 1.5, maxX: wx + 1.5, minZ: wz - 1.5, maxZ: wz + 1.5, label: 'Prison Watchtower' });
  }

  // 7. Real-Life Indian Urban Stores, Iron Gym Akhaada, Shopkeepers & Chai Tapri Stalls
  const addShopkeeper = (
    spotId: string,
    name: string,
    x: number,
    z: number,
    baseHeading: number,
    shirtHex: number,
    pantsHex: number,
    skinHex: number,
    kurta: boolean,
    itemKind?: 'chai' | 'kirana' | 'medical' | 'garments',
  ) => {
    const rig = createNpcCharacter(shirtHex, pantsHex, skinHex, kurta, textures);
    rig.group.position.set(x, 0, z);
    rig.group.rotation.y = baseHeading;
    scene.add(rig.group);
    let handItem: THREE.Group | undefined;
    if (itemKind) {
      handItem = createHandItemMesh(itemKind);
      handItem.position.set(0, -0.25, 0.08);
      rig.rightForearm.add(handItem);
    }
    shopkeepers.push({
      spotId,
      name,
      rig,
      handItem,
      x,
      z,
      baseHeading,
      interactTimer: 0,
    });
  };

  // 7A. IRON GYM · AKHAADA at (-19, 57) rotated PI so front faces -z toward Central Blvd (z=38)
  const ironGym = createGymBuilding(textures, storeBulbMat);
  ironGym.position.set(-19, 0, 57);
  ironGym.rotation.y = Math.PI;
  scene.add(ironGym);
  colliders.push({ minX: -26.8, maxX: -11.2, minZ: 50.2, maxZ: 63.8, label: 'Iron Gym Akhaada' });
  spots.push({
    id: 'spot_gym',
    kind: 'gym',
    name: 'Iron Gym · Akhaada',
    actionLabel: 'Workout (+Fitness & Stamina)',
    x: -21.8,
    z: 48.7,
    cost: 0,
    rewardRespect: 45,
    staminaBoost: 100,
  });
  addShopkeeper('spot_gym', 'Ustad Vikram (Coach)', -17.6, 48.7, -Math.PI * 0.65, 0xf97316, 0x0f172a, 0xb27752, false);

  // 7B. SHARMA KIRANA STORE at (19, 57) rotated PI so front faces -z toward z=38 road
  const kiranaStore = createIndianStoreBuilding(
    'SHARMA KIRANA',
    'GROCERY · DAIRY · COLD DRINKS',
    0xfde68a,
    '#14532d',
    '#fde047',
    0xd97706,
    textures,
    storeBulbMat,
  );
  kiranaStore.position.set(19, 0, 57);
  kiranaStore.rotation.y = Math.PI;
  scene.add(kiranaStore);
  colliders.push({ minX: 12.0, maxX: 26.0, minZ: 49.4, maxZ: 63.0, label: 'Sharma Kirana Store' });
  spots.push({
    id: 'spot_kirana',
    kind: 'kirana',
    name: 'Sharma Kirana Store',
    actionLabel: 'Buy Snacks & Lassi ($25)',
    x: 19,
    z: 48.0,
    cost: 25,
    rewardRespect: 25,
    staminaBoost: 100,
  });
  addShopkeeper('spot_kirana', 'Sharma Ji', 19, 50.7, Math.PI, 0xfef3c7, 0xf8fafc, 0xb97d56, true, 'kirana');

  // 7C. CITY MEDICAL STORE at (-57, 19) rotated PI/2 so front faces +x toward x=-38 road
  const medicalStore = createIndianStoreBuilding(
    'CITY MEDICAL',
    '24HR CHEMIST · FIRST AID',
    0xe2e8f0,
    '#0f172a',
    '#38bdf8',
    0x0284c7,
    textures,
    storeBulbMat,
  );
  medicalStore.position.set(-57, 0, 19);
  medicalStore.rotation.y = Math.PI / 2;
  scene.add(medicalStore);
  colliders.push({ minX: -63.0, maxX: -49.4, minZ: 12.0, maxZ: 26.0, label: 'City Medical Store' });
  spots.push({
    id: 'spot_medical',
    kind: 'medical',
    name: 'City Medical Store',
    actionLabel: 'Medkit & Energy ($60)',
    x: -48.0,
    z: 19,
    cost: 60,
    rewardRespect: 30,
    staminaBoost: 100,
  });
  addShopkeeper('spot_medical', 'Dr. Verma', -50.7, 19, Math.PI / 2, 0xf8fafc, 0x1e293b, 0xc48a64, true, 'medical');

  // 7D. BAZAAR GARMENTS at (-57, -19) rotated PI/2 so front faces +x toward x=-38 road
  const garmentsStore = createIndianStoreBuilding(
    'BAZAAR GARMENTS',
    'KURTA · DENIM · STREETWEAR',
    0xfecdd3,
    '#881337',
    '#fbbf24',
    0xe11d48,
    textures,
    storeBulbMat,
  );
  garmentsStore.position.set(-57, 0, -19);
  garmentsStore.rotation.y = Math.PI / 2;
  scene.add(garmentsStore);
  colliders.push({ minX: -63.0, maxX: -49.4, minZ: -26.0, maxZ: -12.0, label: 'Bazaar Garments' });
  spots.push({
    id: 'spot_garments',
    kind: 'garments',
    name: 'Bazaar Garments',
    actionLabel: 'Fresh Street Fit ($80)',
    x: -48.0,
    z: -19,
    cost: 80,
    rewardRespect: 65,
    staminaBoost: 40,
  });
  addShopkeeper('spot_garments', 'Raju Bhai', -50.7, -19, Math.PI / 2, 0xe11d48, 0xf1f5f9, 0xa86f4c, true, 'garments');

  // 7E. Two Roadside CHAI TAPRI Stalls (Central Plaza + Ocean Drive)
  const chai1 = createChaiTapri(textures, storeBulbMat);
  chai1.position.set(19, 0, 23);
  scene.add(chai1);
  colliders.push({ minX: 16.6, maxX: 21.4, minZ: 22.5, maxZ: 24.4, label: 'Central Chai Tapri' });
  spots.push({
    id: 'spot_chai_plaza',
    kind: 'chai',
    name: 'Central Chai Tapri',
    actionLabel: 'Cutting Masala Chai ($10)',
    x: 19,
    z: 25.8,
    cost: 10,
    rewardRespect: 20,
    staminaBoost: 70,
  });
  addShopkeeper('spot_chai_plaza', 'Chhotu Chaiwala', 19, 22.1, 0, 0x3b82f6, 0x334155, 0xb47b56, false, 'chai');

  const chai2 = createChaiTapri(textures, storeBulbMat);
  chai2.position.set(57, 0, 0);
  chai2.rotation.y = Math.PI / 2;
  scene.add(chai2);
  colliders.push({ minX: 56.5, maxX: 58.4, minZ: -2.4, maxZ: 2.4, label: 'Ocean Drive Chai Tapri' });
  spots.push({
    id: 'spot_chai_ocean',
    kind: 'chai',
    name: 'Ocean Drive Chai Tapri',
    actionLabel: 'Cutting Masala Chai ($10)',
    x: 60.0,
    z: 0,
    cost: 10,
    rewardRespect: 20,
    staminaBoost: 70,
  });
  addShopkeeper('spot_chai_ocean', 'Munna Chaiwala', 56.1, 0, Math.PI / 2, 0xf59e0b, 0x1e293b, 0xa66e4c, false, 'chai');

  // 7F. BHAI ARMS & ARMOR at (0, 57) rotated PI so front faces -z toward z=38 road (between Gym and Kirana)
  const armsStore = createIndianStoreBuilding(
    'BHAI ARMS',
    'GUNS · VESTS · AMMO',
    0x334155,
    '#090d16',
    '#f43f5e',
    0x1e293b,
    textures,
    storeBulbMat,
  );
  armsStore.scale.set(0.82, 1, 0.94);
  armsStore.position.set(0, 0, 57);
  armsStore.rotation.y = Math.PI;
  scene.add(armsStore);
  colliders.push({ minX: -5.6, maxX: 5.6, minZ: 50.0, maxZ: 62.6, label: 'Bhai Arms & Armor' });
  spots.push({
    id: 'spot_arms',
    kind: 'arms',
    name: 'Bhai Arms & Armor',
    actionLabel: 'Buy Armor Vest & Ammo ($120)',
    x: 0,
    z: 48.0,
    cost: 120,
    rewardRespect: 45,
    staminaBoost: 25,
  });
  addShopkeeper('spot_arms', 'Kallu Arms Dealer', 0, 50.7, Math.PI, 0x18181b, 0x334155, 0xa66e4c, false, 'medical');

  // 7F-2. AMMU-RANGE SHOOTING CHALLENGE BOOTH beside Bhai Arms at (9.0, 55.5)
  const shootingRangeBooth = createShootingRangeBooth(textures);
  shootingRangeBooth.group.position.set(9.0, 0, 55.5);
  scene.add(shootingRangeBooth.group);
  colliders.push(
    { minX: 6.7, maxX: 11.3, minZ: 51.4, maxZ: 52.3, label: 'Shooting Range Bench' },
    { minX: 6.5, maxX: 11.5, minZ: 59.3, maxZ: 60.1, label: 'Shooting Range Backstop' },
  );
  spots.push({
    id: 'spot_shooting_range',
    kind: 'shooting_range',
    name: 'Ammu-Range Target Challenge',
    actionLabel: 'Start Shooting Range ($1,200 + Sharpshooter)',
    x: 9.0,
    z: 48.0,
    cost: 0,
    rewardRespect: 100,
    staminaBoost: 0,
  });

  // 7G. DESI DHABA & LASSI CART at (-20, 23) across Central Plaza
  const dhabaCart = createChaiTapri(textures, storeBulbMat);
  dhabaCart.position.set(-20, 0, 23);
  scene.add(dhabaCart);
  colliders.push({ minX: -22.4, maxX: -17.6, minZ: 22.5, maxZ: 24.4, label: 'Desi Dhaba & Lassi' });
  spots.push({
    id: 'spot_dhaba',
    kind: 'dhaba',
    name: 'Desi Dhaba & Lassi',
    actionLabel: 'Full Thali & Lassi ($30)',
    x: -20,
    z: 25.8,
    cost: 30,
    rewardRespect: 25,
    staminaBoost: 100,
  });
  addShopkeeper('spot_dhaba', 'Pappu Halwai', -20, 22.1, 0, 0xf97316, 0xf8fafc, 0xb97d56, true, 'kirana');

  // 7H. ROYAL CUT BARBER & SALON at (-57, 0) rotated PI/2 facing +x toward x=-38 road
  const barberStore = createIndianStoreBuilding(
    'ROYAL BARBER',
    'HAIRCUT · SHADES · STYLING',
    0x1e293b,
    '#0f172a',
    '#22d3ee',
    0x0284c7,
    textures,
    storeBulbMat,
  );
  barberStore.scale.set(0.86, 1, 0.9);
  barberStore.position.set(-57, 0, 0);
  barberStore.rotation.y = Math.PI / 2;
  scene.add(barberStore);
  colliders.push({ minX: -62.5, maxX: -50.2, minZ: -6.0, maxZ: 6.0, label: 'Royal Cut Barber' });
  spots.push({
    id: 'spot_barber',
    kind: 'barber',
    name: 'Royal Cut Barber & Salon',
    actionLabel: 'Hairstyle & Sunglasses',
    x: -48.0,
    z: 0,
    cost: 0,
    rewardRespect: 20,
    staminaBoost: 0,
  });
  addShopkeeper('spot_barber', 'Tony Stylist', -50.6, 0, Math.PI / 2, 0x22d3ee, 0x0f172a, 0xc48a64, false);

  // 7I. VICE CAR MOD & MECHANIC GARAGE at (19, -25) facing -z toward z=-38 road
  const garageStore = createIndianStoreBuilding(
    'VICE MODS',
    'PAINT · TURBO · NEON',
    0x334155,
    '#18181b',
    '#fbbf24',
    0xf59e0b,
    textures,
    storeBulbMat,
  );
  garageStore.scale.set(0.9, 1, 0.88);
  garageStore.position.set(19, 0, -25);
  garageStore.rotation.y = Math.PI;
  scene.add(garageStore);
  colliders.push({ minX: 12.6, maxX: 25.4, minZ: -30.2, maxZ: -19.2, label: 'Vice Mod Garage' });
  spots.push({
    id: 'spot_garage',
    kind: 'garage',
    name: 'Vice Mod & Mechanic Garage',
    actionLabel: 'Modify Vehicle (Paint / Turbo / Neon)',
    x: 19,
    z: -32.2,
    cost: 0,
    rewardRespect: 30,
    staminaBoost: 0,
  });
  addShopkeeper('spot_garage', 'Babu Mechanic', 19, -30.6, Math.PI, 0xf59e0b, 0x1e293b, 0xa86f4c, false);

  // 7J. LEONIDA RESERVE BANK HEIST at (-19, -25) facing -z toward z=-38 road
  const bankStore = createIndianStoreBuilding(
    'VICE RESERVE',
    'BANK VAULT · HIGH SECURITY',
    0xf1f5f9,
    '#090d16',
    '#34d399',
    0x10b981,
    textures,
    storeBulbMat,
  );
  bankStore.scale.set(0.92, 1.12, 0.88);
  bankStore.position.set(-19, 0, -25);
  bankStore.rotation.y = Math.PI;
  scene.add(bankStore);
  colliders.push({ minX: -25.6, maxX: -12.4, minZ: -30.2, maxZ: -19.2, label: 'Leonida Reserve Bank' });
  spots.push({
    id: 'spot_heist',
    kind: 'heist',
    name: 'Leonida Reserve Bank',
    actionLabel: 'Enter Reserve Bank Lobby',
    x: -19,
    z: -32.2,
    cost: 0,
    rewardRespect: 50,
    staminaBoost: 0,
  });

  const garageProps = createGarageProps();
  garageProps.position.set(27, 0, -29);
  scene.add(garageProps);
  colliders.push({ minX: 25.4, maxX: 28.6, minZ: -30.6, maxZ: -27.4, label: 'Garage Tool Rack' });

  // Overhead Indian Chowk Festive String Lights between Akhaada, Bhai Arms & Sharma Kirana
  const chowkBunting = createFestiveBunting(42, storeBulbMat);
  chowkBunting.position.set(0, 4.8, 46);
  scene.add(chowkBunting);

  // South-West Leonida Safehouse Block + Interactive Entrance
  const safehouseBlock = createArtDecoHotel(14, 14, 8, 0x10b981, textures, hotelEmissiveMat);
  safehouseBlock.position.set(-57, 0, 57);
  scene.add(safehouseBlock);
  colliders.push({
    minX: -64.3,
    maxX: -49.7,
    minZ: 49.7,
    maxZ: 64.3,
    label: "Jason & Lucia's Safehouse",
  });
  spots.push({
    id: 'spot_safehouse',
    kind: 'safehouse',
    name: "Jason & Lucia's Safehouse",
    actionLabel: 'Safehouse (Sleep · Wardrobe · Garage)',
    x: -48.0,
    z: 57,
    cost: 0,
    rewardRespect: 20,
    staminaBoost: 100,
  });

  // 8. Brian's Boat Works, Marina Pier Bollards & Vice Beachfront Props
  const pierMat = new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.85 });
  const marinaPier = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 12), pierMat);
  marinaPier.position.set(110, 0.35, 58);
  marinaPier.receiveShadow = true;
  scene.add(marinaPier);

  for (const bx of [98, 106, 114, 122]) {
    for (const bz of [52.6, 63.4]) {
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 1.3, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 }),
      );
      bollard.position.set(bx, 0.65, bz);
      scene.add(bollard);
    }
  }

  const lifeguardHut = createLifeguardHut();
  lifeguardHut.position.set(99, -0.18, -22);
  lifeguardHut.rotation.y = -Math.PI / 2;
  scene.add(lifeguardHut);
  colliders.push({ minX: 97.6, maxX: 100.4, minZ: -23.4, maxZ: -20.6, label: 'Lifeguard Tower' });

  const umbrellaColors = [0xf43f5e, 0x22d3ee, 0xfbbf24, 0x10b981];
  [-48, -6, 12, 28].forEach((uz, idx) => {
    const umb = createBeachUmbrellaSet(umbrellaColors[idx % umbrellaColors.length]);
    const ux = 99.5 + (idx % 2) * 1.4;
    umb.position.set(ux, -0.18, uz);
    umb.rotation.y = Math.PI / 2;
    scene.add(umb);
    colliders.push({ minX: ux - 0.55, maxX: ux + 0.55, minZ: uz - 0.55, maxZ: uz + 0.55, label: 'Beach Umbrella' });
  });

  const boatHouse = createBoathouseBuilding(textures);
  boatHouse.position.set(96, 0, 62);
  scene.add(boatHouse);
  colliders.push({ minX: 90.8, maxX: 101.2, minZ: 56.8, maxZ: 67.2, label: "Brian's Boat Works" });
  spots.push({
    id: 'spot_boat_race',
    kind: 'boat_race',
    name: 'Vice Bay Boat & Jet-Ski Time Trial',
    actionLabel: 'Start Water Time Trial ($3,800)',
    x: 107,
    z: 56,
    cost: 0,
    rewardRespect: 250,
    staminaBoost: 0,
  });

  // Part 9: Vice Beach Volleyball & Loungers + Glass Bus Stops + ATMs + Soda Kiosks + Trash Bins
  for (const vz of [2, 19]) {
    const beachSet = createBeachLoungeSet();
    beachSet.position.set(99, -0.18, vz);
    beachSet.rotation.y = Math.PI / 2;
    scene.add(beachSet);
  }

  const busStops: Array<[number, number, number]> = [
    [66.2, -4, Math.PI / 2],
    [-24, 46.5, Math.PI],
    [-66.2, -4, -Math.PI / 2],
  ];
  for (const [bx, bz, rot] of busStops) {
    const stop = createBusStopShelter(textures);
    stop.position.set(bx, 0, bz);
    stop.rotation.y = rot;
    scene.add(stop);
    const hz = Math.abs(Math.cos(rot)) > 0.5 ? 0.9 : 2.1;
    const hx = Math.abs(Math.cos(rot)) > 0.5 ? 2.1 : 0.9;
    colliders.push({ minX: bx - hx, maxX: bx + hx, minZ: bz - hz, maxZ: bz + hz, label: 'Bus Stop Shelter' });
  }

  const kiosks: Array<{ kind: 'atm' | 'soda'; x: number; z: number; rot: number }> = [
    { kind: 'atm', x: -12.2, z: -30.8, rot: Math.PI },
    { kind: 'atm', x: 66.2, z: 14, rot: Math.PI / 2 },
    { kind: 'atm', x: 180.5, z: -26, rot: Math.PI / 2 },
    { kind: 'soda', x: -9.5, z: 48.2, rot: Math.PI },
    { kind: 'soda', x: 22.8, z: 30.2, rot: 0 },
    { kind: 'soda', x: 86.2, z: -28, rot: -Math.PI / 2 },
  ];
  for (const k of kiosks) {
    const km = createStreetKiosk(k.kind, textures);
    km.position.set(k.x, 0, k.z);
    km.rotation.y = k.rot;
    scene.add(km);
    colliders.push({
      minX: k.x - 0.65,
      maxX: k.x + 0.65,
      minZ: k.z - 0.65,
      maxZ: k.z + 0.65,
      label: k.kind === 'atm' ? 'ATM Kiosk' : 'Soda Machine',
    });
  }

  const binCoords: Array<[number, number]> = [
    [66.8, -14],
    [66.8, 22],
    [12, 26.5],
    [-12, 26.5],
    [-28, 47.5],
    [28, 47.5],
    [181, 14],
    [-66.8, 12],
  ];
  for (const [tx, tz] of binCoords) {
    const bin = createTrashBin();
    bin.position.set(tx, 0, tz);
    scene.add(bin);
    colliders.push({ minX: tx - 0.42, maxX: tx + 0.42, minZ: tz - 0.42, maxZ: tz + 0.42, label: 'Trash Bin' });
  }

  // GTA V Horizon: Vicewood Hills, Drivable Switchback Lookout & Express Highway Tunnel
  const vicewoodHills = createVicewoodHillsAndSign();
  vicewoodHills.position.set(0, -0.18, -125);
  scene.add(vicewoodHills);

  // Solid Vicewood Hills North Mountain Cliff Colliders (stops vehicles/players driving inside hills!)
  colliders.push(
    { minX: -94, maxX: 94, minZ: -158, maxZ: -120.5, label: 'Vicewood Mountain Ridge' },
    { minX: -84, maxX: -76.5, minZ: -122, maxZ: -102, label: 'West Mountain Cliff' },
    { minX: 76.5, maxX: 84, minZ: -122, maxZ: -102, label: 'East Mountain Cliff' },
    // Express Tunnel surface-level concrete separation barriers (surface y=0 stays solid while tunnel y=-2.1 stays clear)
    { minX: -48, maxX: 48, minZ: -104.2, maxZ: -102.6, minY: -3.5, maxY: 0.6, label: 'Tunnel North Wall' },
    { minX: -48, maxX: 48, minZ: -93.4, maxZ: -91.8, minY: -3.5, maxY: 0.6, label: 'Tunnel South Wall' },
  );

  // Underground Express Tunnel at z = -98 (x = -76..76) + Connector Ramps to Hwy x=-76 & x=76
  const tunnelShell = createMountainTunnelShell(textures);
  scene.add(tunnelShell);
  const tunnelRoadMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    normalMap: textures.asphaltNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.asphaltRoughness,
    roughness: 0.85,
  });
  roadMaterials.push(tunnelRoadMat);
  for (const dir of [-1, 1]) {
    const conn = new THREE.Mesh(new THREE.BoxGeometry(12, 0.25, 22), tunnelRoadMat);
    conn.position.set(dir * 76, 0.01, -93);
    scene.add(conn);
  }

  // Drivable Vicewood Hills Switchback Road & Cliffside Observation Deck (z = -114, climbing to y=5.8 at x=0)
  const hillFlatLookout = new THREE.Mesh(new THREE.BoxGeometry(48, 0.4, 12), tunnelRoadMat);
  hillFlatLookout.position.set(0, 5.65, -114);
  hillFlatLookout.receiveShadow = true;
  scene.add(hillFlatLookout);
  for (const dir of [-1, 1]) {
    const slopeLen = Math.hypot(40, 5.8);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.4, 11), tunnelRoadMat);
    ramp.position.set(dir * 44, 2.75, -114);
    ramp.rotation.z = dir * -Math.atan2(5.8, 40);
    ramp.receiveShadow = true;
    const approach = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 14), tunnelRoadMat);
    approach.position.set(dir * 70, 0.01, -114);
    scene.add(ramp, approach);
  }
  const lookoutDeck = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.35, 6),
    new THREE.MeshStandardMaterial({ map: textures.woodDeck, roughness: 0.8 }),
  );
  lookoutDeck.position.set(0, 5.72, -106);
  scene.add(lookoutDeck);

  // 2 Explodable RON Gas Stations (Keys Fuel + Escobar Jet Fuel)
  const gasStations: WorldGasStation[] = [];
  const stationDefs: Array<{ id: string; name: string; sub: string; x: number; z: number; rotY: number }> = [
    { id: 'gas_keys', name: 'RON FUEL · KEYS', sub: '$3.89 GAL · EXPLOSIVE PUMPS', x: 46, z: 58, rotY: 0 },
    { id: 'gas_escobar', name: 'RON JET FUEL', sub: 'ESCOBAR AVIATION & ROAD STOP', x: -112, z: 56, rotY: 0 },
  ];
  for (const sd of stationDefs) {
    const rig = createGasStation(sd.name, sd.sub, textures);
    rig.group.position.set(sd.x, 0, sd.z);
    rig.group.rotation.y = sd.rotY;
    scene.add(rig.group);
    // 4 steel support pillars
    for (const px of [-4.4, 4.4]) {
      for (const pz of [-3.2, 3.2]) {
        colliders.push({
          minX: sd.x + px - 0.45,
          maxX: sd.x + px + 0.45,
          minZ: sd.z + pz - 0.45,
          maxZ: sd.z + pz + 0.45,
          label: `${sd.name} Pillar`,
        });
      }
    }
    const pumps = rig.pumpMeshes.map((mesh, idx) => {
      const px = sd.x + (idx === 0 ? -2.2 : 2.2);
      const pz = sd.z;
      colliders.push({
        minX: px - 0.8,
        maxX: px + 0.8,
        minZ: pz - 0.65,
        maxZ: pz + 0.65,
        label: 'Fuel Pump',
      });
      return {
        id: `${sd.id}_pump_${idx}`,
        x: px,
        z: pz,
        intact: true,
        respawnTimer: 0,
        mesh,
        mat: rig.pumpBodyMats[idx],
      };
    });
    gasStations.push({ id: sd.id, name: sd.name, x: sd.x, z: sd.z, pumps });
  }

  // GTA V Beachfront Amusement Pier & Spinning Neon Ferris Wheel
  const ferrisPier = createFerrisWheelPier(textures);
  ferrisPier.group.position.set(102, 0, -22);
  scene.add(ferrisPier.group);
  colliders.push(
    { minX: 103.2, maxX: 108.8, minZ: -26.8, maxZ: -22.2, label: 'Pier Arcade Booth' },
    { minX: 125.6, maxX: 127.0, minZ: -25.0, maxZ: -23.8, label: 'Ferris Wheel Support Leg' },
    { minX: 133.0, maxX: 134.4, minZ: -25.0, maxZ: -23.8, label: 'Ferris Wheel Support Leg' },
    { minX: 125.6, maxX: 127.0, minZ: -20.2, maxZ: -19.0, label: 'Ferris Wheel Support Leg' },
    { minX: 133.0, maxX: 134.4, minZ: -20.2, maxZ: -19.0, label: 'Ferris Wheel Support Leg' },
  );
  spots.push({
    id: 'spot_ferris',
    kind: 'ferris',
    name: 'Del Perro Neon Ferris Wheel',
    actionLabel: 'Ride Neon Ferris Wheel',
    x: 126,
    z: -22,
    cost: 0,
    rewardRespect: 25,
    staminaBoost: 25,
  });

  // Part 7 + GTA 6 Expansion: 10 Named Neon Stunt Launch Ramps
  const rampConfigs: Array<{ id: string; name: string; x: number; z: number; dir: 'pz' | 'nz' | 'px'; color: number; w: number; l: number; h: number }> = [
    { id: 'ramp_ocean', name: 'Ocean Drive Boardwalk Leap', x: 76, z: 12, dir: 'nz', color: 0x22d3ee, w: 5.4, l: 8.5, h: 2.3 },
    { id: 'ramp_keys', name: 'Keys Causeway Flyer', x: 20, z: 76, dir: 'px', color: 0xf43f5e, w: 5.4, l: 8.5, h: 2.3 },
    { id: 'ramp_west', name: 'Wynwood West Overpass', x: -76, z: -12, dir: 'pz', color: 0xfbbf24, w: 5.4, l: 8.5, h: 2.3 },
    { id: 'ramp_starfish', name: 'Starfish Yacht Jump', x: 188, z: 10, dir: 'nz', color: 0xa855f7, w: 5.2, l: 8.2, h: 2.2 },
    { id: 'ramp_escobar', name: 'Escobar Runway Takeoff', x: -132, z: 24, dir: 'nz', color: 0x38bdf8, w: 6.0, l: 9.0, h: 2.4 },
    { id: 'ramp_port', name: 'Vice Port Container Vault', x: 98, z: 134, dir: 'px', color: 0xf97316, w: 5.4, l: 8.4, h: 2.3 },
    { id: 'ramp_flyover', name: 'Akhaada Skyline Ramp', x: -38, z: 58, dir: 'pz', color: 0x22d3ee, w: 5.2, l: 8.0, h: 2.2 },
    { id: 'ramp_swamp', name: 'Grassrivers Bayou Launch', x: 0, z: 112, dir: 'pz', color: 0x10b981, w: 5.0, l: 7.8, h: 2.1 },
    { id: 'ramp_keys_island', name: 'South Keys Tiki Vault', x: 188, z: 174, dir: 'nz', color: 0xfacc15, w: 5.4, l: 8.4, h: 2.3 },
    { id: 'ramp_mansion', name: 'Vercetti Estate Drop', x: 228, z: -38, dir: 'pz', color: 0xa855f7, w: 5.2, l: 8.2, h: 2.2 },
  ];
  for (const rc of rampConfigs) {
    const rampMesh = createStuntRamp(rc.w, rc.l, rc.h, rc.color);
    rampMesh.position.set(rc.x, 0, rc.z);
    rampMesh.rotation.y = rc.dir === 'nz' ? Math.PI : rc.dir === 'px' ? Math.PI / 2 : 0;
    scene.add(rampMesh);
    stuntRamps.push({
      id: rc.id,
      name: rc.name,
      x: rc.x,
      z: rc.z,
      width: rc.w,
      length: rc.l,
      height: rc.h,
      dir: rc.dir,
      completed: false,
    });
  }

  // GTA 6 Map Expansion: 5 Highway Speed Cameras (Radar Traps)
  const trapConfigs: Array<{ id: string; label: string; x: number; y: number; z: number; poleOffsetX: number; poleOffsetZ: number; rotY: number; minKmh: number; rewardCash: number }> = [
    { id: 'trap_ocean', label: 'Ocean Drive Radar', x: 76, y: 0, z: -18, poleOffsetX: -7.5, poleOffsetZ: 0, rotY: Math.PI / 2, minKmh: 95, rewardCash: 450 },
    { id: 'trap_skyline', label: 'Pegassi Ave Camera', x: 0, y: 0, z: -76, poleOffsetX: 0, poleOffsetZ: -7.5, rotY: 0, minKmh: 95, rewardCash: 450 },
    { id: 'trap_escobar', label: 'Escobar Runway Trap', x: -132, y: 0, z: -10, poleOffsetX: -12.5, poleOffsetZ: 0, rotY: Math.PI / 2, minKmh: 110, rewardCash: 650 },
    { id: 'trap_keys', label: 'Keys Causeway Trap', x: 0, y: 0, z: 76, poleOffsetX: 0, poleOffsetZ: 7.5, rotY: Math.PI, minKmh: 95, rewardCash: 450 },
    { id: 'trap_overseas', label: 'Overseas Bridge Radar', x: 188, y: 3.2, z: 114, poleOffsetX: -6.2, poleOffsetZ: 0, rotY: Math.PI / 2, minKmh: 95, rewardCash: 550 },
  ];
  for (const tc of trapConfigs) {
    const cam = createSpeedCameraGantry();
    const poleX = tc.x + tc.poleOffsetX;
    const poleZ = tc.z + tc.poleOffsetZ;
    cam.group.position.set(poleX, tc.y, poleZ);
    cam.group.rotation.y = tc.rotY;
    scene.add(cam.group);
    colliders.push({
      minX: poleX - 0.45,
      maxX: poleX + 0.45,
      minZ: poleZ - 0.45,
      maxZ: poleZ + 0.45,
      label: 'Radar Camera Pole',
    });
    speedTraps.push({
      id: tc.id,
      label: tc.label,
      x: tc.x,
      z: tc.z,
      minKmh: tc.minKmh,
      rewardCash: tc.rewardCash,
      cleared: false,
      cooldown: 0,
      flashTimer: 0,
      flashMat: cam.flashMat,
    });
  }

  // Part 7: 4 Deployable 3+ Star LCPD Police Roadblocks on Key Avenues
  const roadblockSpecs: Array<{ id: string; x: number; z: number; rotY: number }> = [
    { id: 'rb_ocean', x: 76, z: -48, rotY: 0 },
    { id: 'rb_keys', x: 0, z: 76, rotY: Math.PI / 2 },
    { id: 'rb_central', x: -38, z: -12, rotY: 0 },
    { id: 'rb_bridge', x: 142, z: 36, rotY: Math.PI / 2 },
  ];
  for (const rb of roadblockSpecs) {
    const rig = createPoliceRoadblock();
    rig.group.position.set(rb.x, rb.id === 'rb_bridge' ? 3.2 : 0, rb.z);
    rig.group.rotation.y = rb.rotY;
    rig.group.visible = false;
    scene.add(rig.group);
    policeRoadblocks.push({
      id: rb.id,
      x: rb.x,
      z: rb.z,
      rotY: rb.rotY,
      rig,
      active: false,
      smashed: false,
      respawnTimer: 0,
      pieces: rig.sawhorses.map((sh) => ({
        mesh: sh,
        baseX: sh.position.x,
        vx: 0,
        vy: 0,
        vz: 0,
        spinX: 0,
        spinZ: 0,
      })),
    });
  }

  // Part 8: Drive-Through Pay 'n' Spray Gantry straddling z = 38 avenue at (50, 38)
  const payNSprayArch = createPayNSprayArch(textures);
  payNSprayArch.position.set(50, 0, 38);
  payNSprayArch.rotation.y = Math.PI / 2;
  scene.add(payNSprayArch);
  colliders.push(
    { minX: 48.6, maxX: 51.4, minZ: 31.1, maxZ: 32.3, label: "Pay 'n' Spray Pillar" },
    { minX: 48.6, maxX: 51.4, minZ: 43.7, maxZ: 44.9, label: "Pay 'n' Spray Pillar" },
  );
  spots.push({
    id: 'spot_pay_n_spray',
    kind: 'pay_n_spray',
    name: "Pay 'n' Spray Garage",
    actionLabel: "Pay 'n' Spray ($150)",
    x: 50,
    z: 38,
    cost: 150,
    rewardRespect: 20,
    staminaBoost: 0,
  });

  // Part 8: Vice Midnight Sprint Street Race Start/Finish Arch on Ocean Drive (76, -64)
  const raceStartArch = createRaceStartArch(textures);
  raceStartArch.position.set(76, 0, -64);
  scene.add(raceStartArch);
  colliders.push(
    { minX: 68.7, maxX: 70.1, minZ: -64.9, maxZ: -63.1, label: 'Race Start Pillar' },
    { minX: 81.9, maxX: 83.3, minZ: -64.9, maxZ: -63.1, label: 'Race Start Pillar' },
  );
  spots.push({
    id: 'spot_street_race',
    kind: 'street_race',
    name: 'Vice Midnight Sprint',
    actionLabel: 'Start Street Race ($4,500)',
    x: 76,
    z: -64,
    cost: 0,
    rewardRespect: 350,
    staminaBoost: 0,
  });

  // Helipads (Downtown Reserve & Vice Beach Coastline)
  const buildHelipad = (hx: number, hz: number) => {
    const padGroup = new THREE.Group();
    padGroup.position.set(hx, 0.038, hz);
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }),
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 4.9, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    const hMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const hL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 3.2), hMat);
    hL.position.set(-1.05, 0.07, 0);
    const hR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 3.2), hMat);
    hR.position.set(1.05, 0.07, 0);
    const hMid = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 0.45), hMat);
    hMid.position.set(0, 0.07, 0);
    padGroup.add(slab, ring, hL, hR, hMid);
    scene.add(padGroup);
  };
  buildHelipad(28, -44);
  buildHelipad(97, -44);
  buildHelipad(254, 16);

  // Ambient Speedboats in Vice Bay (kept clear of North z=-54 & South z=36 Sea Bridges)
  const boatCoords = [
    [146, -2, -0.35],
    [154, 18, 0.55],
  ];
  boatCoords.forEach(([bx, bz, rot], idx) => {
    const boat = createSpeedboat();
    boat.position.set(bx, -0.12, bz);
    boat.rotation.y = rot;
    scene.add(boat);
    boats.push({ group: boat, baseY: -0.12, phase: idx * 1.7 });
  });

  // 9. Vice City Coconut Palms along Ocean Drive, Central Park & Starfish Island
  const palmSpots = [
    [89, -70], [89, -42], [89, -12], [89, 12], [89, 26], [89, 48],
    [-22, 22], [22, -22], [-22, -22],
    [-89, -45], [-89, -10], [-89, 25], [-89, 60],
    [181, -66], [181, -36], [181, -8], [181, 22], [181, 52],
    [224, -32], [224, 4], [260, -44], [260, 48],
  ];
  palmSpots.forEach(([px, pz], idx) => {
    const palm = createPalmTree(textures, 0.86 + (idx % 3) * 0.14);
    palm.position.set(px, 0, pz);
    palm.rotation.y = idx * 1.15;
    scene.add(palm);
    colliders.push({ minX: px - 0.55, maxX: px + 0.55, minZ: pz - 0.55, maxZ: pz + 0.55, label: 'Coconut Palm' });
  });

  // Starfish Island Boulevard Lamps
  for (const [lx, lz, rot] of [
    [195, -24, 0], [195, 14, 0], [261, -24, Math.PI], [261, 14, Math.PI],
    [214, -47, Math.PI / 2], [244, -47, Math.PI / 2], [214, 43, -Math.PI / 2],
  ] as Array<[number, number, number]>) {
    const lamp = createStreetLamp(streetLampMat);
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;
    scene.add(lamp);
    destructibleProps.push({
      id: `prop_lamp_${destructibleProps.length}`,
      kind: 'lamp',
      mesh: lamp,
      x: lx,
      z: lz,
      baseRotY: rot,
      radius: 0.75,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  }

  // 10. Drivable Vehicles + Auto-Rickshaws + Traffic + Leonida State Patrol
  const spawnVehicle = (
    id: string,
    specKey: keyof typeof VEHICLE_SPECS,
    x: number,
    z: number,
    heading: number,
    opts: {
      isTraffic?: boolean;
      isPatrol?: boolean;
      axis?: 'x' | 'z';
      laneCoord?: number;
      dir?: 1 | -1;
      trafficMin?: number;
      trafficMax?: number;
      spotlight?: boolean;
    } = {},
  ) => {
    const spec = VEHICLE_SPECS[specKey];
    const rig = createVehicleMesh(spec, textures, Boolean(opts.spotlight));
    const initY = spec.kind === 'boat' ? -0.12 : 0;
    rig.group.position.set(x, initY, z);
    rig.group.rotation.y = heading;
    scene.add(rig.group);

    vehicles.push({
      id,
      spec,
      rig,
      x,
      y: initY,
      z,
      heading,
      speed: opts.isTraffic || opts.isPatrol ? 11 : 0,
      vy: 0,
      vx: 0,
      vz: 0,
      steerAngle: 0,
      wheelSpin: 0,
      rotorSpin: 0,
      isTraffic: Boolean(opts.isTraffic),
      isPatrol: Boolean(opts.isPatrol),
      trafficLaneAxis: opts.axis,
      trafficLaneCoord: opts.laneCoord,
      trafficDir: opts.dir,
      trafficMin: opts.trafficMin,
      trafficMax: opts.trafficMax,
      modColorIndex: 0,
      turbo: false,
      neon: false,
      hp:
        spec.kind === 'rhino'
          ? 480
          : spec.kind === 'swat_van'
            ? 250
            : spec.kind === 'firetruck'
              ? 220
              : spec.kind === 'ambulance' || spec.kind === 'helicopter'
                ? 160
                : spec.kind === 'truck' || spec.kind === 'patrol'
                  ? 140
                  : 100,
      maxHp:
        spec.kind === 'rhino'
          ? 480
          : spec.kind === 'swat_van'
            ? 250
            : spec.kind === 'firetruck'
              ? 220
              : spec.kind === 'ambulance' || spec.kind === 'helicopter'
                ? 160
                : spec.kind === 'truck' || spec.kind === 'patrol'
                  ? 140
                  : 100,
      wrecked: false,
      wreckTimer: 0,
      fuel: 100,
      maxFuel: 100,
      suspY: 0,
      suspVy: 0,
      deformPitch: 0,
      headlightBroken: false,
      spawnX: x,
      spawnZ: z,
      spawnHeading: heading,
      baseColor: rig.paintMat.color.getHex(),
    });
  };

  // Hero Parked Rides + Sports Bikes + Auto-Rickshaws + Speedboat + Flyable Helicopters + Vice City Specials
  spawnVehicle('plaza_pegassi', 'pegassi', 14, 32, -Math.PI / 2, { spotlight: true });
  spawnVehicle('plaza_cabrio', 'convertible', -14, 32, Math.PI / 2, { spotlight: true });
  spawnVehicle('plaza_bike', 'bike', -6, 32, 0, { spotlight: true });
  spawnVehicle('ocean_bike', 'bike', 81, -8, 0, { spotlight: true });
  spawnVehicle('plaza_rickshaw', 'rickshaw', 8, 32, 0, { spotlight: true });
  spawnVehicle('kirana_rickshaw', 'rickshaw', 25, 43, -Math.PI / 2, { spotlight: true });
  spawnVehicle('keys_truck', 'truck', 58, 44, 0, { spotlight: true });
  spawnVehicle('ocean_pegassi', 'pegassi', 81, 14, 0, { spotlight: true });
  spawnVehicle('prison_truck', 'truck', -52, -38, Math.PI / 2, { spotlight: true });
  spawnVehicle('downtown_patrol', 'patrol', 38, -28, Math.PI, { spotlight: true });
  spawnVehicle('marina_boat', 'boat', 118, 46, 0.25, { spotlight: true });
  spawnVehicle('marina_jetski', 'jetski', 114, 65, 0.35, { spotlight: true });
  spawnVehicle('bay_jetski', 'jetski', 162, 22, -Math.PI / 2, { spotlight: true });
  spawnVehicle('downtown_chopper', 'helicopter', 28, -44, Math.PI, { spotlight: true });
  spawnVehicle('beach_chopper', 'helicopter', 97, -44, -Math.PI / 2, { spotlight: true });
  spawnVehicle('escobar_seaplane', 'seaplane', -132, 48, Math.PI, { spotlight: true });
  spawnVehicle('bay_seaplane', 'seaplane', 146, -24, Math.PI / 2, { spotlight: true });
  spawnVehicle('airboat_swamp', 'airboat', -18, 126, Math.PI, { spotlight: true });
  spawnVehicle('airboat_gator', 'airboat', -50, 174, Math.PI / 2, { spotlight: true });
  spawnVehicle('vice_cheetah', 'cheetah', 72, -48, 0, { spotlight: true });
  spawnVehicle('medical_ambulance', 'ambulance', -43, 28, Math.PI, { spotlight: true });
  spawnVehicle('vice_firetruck', 'firetruck', -28, 44, Math.PI / 2, { spotlight: true });
  spawnVehicle('army_rhino_tank', 'rhino', -118, -32, Math.PI / 2, { spotlight: true });
  spawnVehicle('ocean_pizza_boy', 'pizza_boy', 66, 18, 0, { spotlight: true });
  spawnVehicle('plaza_pizza_boy', 'pizza_boy', 24, 34, -Math.PI / 2, { spotlight: true });
  spawnVehicle('golf_caddy_1', 'golf_caddy', 162, -120, 0, { spotlight: true });
  spawnVehicle('golf_caddy_2', 'golf_caddy', 172, -112, -Math.PI / 2, { spotlight: true });

  // Part 2: Starfish Island Fleet + Vice Port + South Keys Fleet
  spawnVehicle('starfish_pegassi', 'pegassi', 222, -20, -Math.PI / 2, { spotlight: true });
  spawnVehicle('starfish_cabrio', 'convertible', 202, 42, Math.PI, { spotlight: true });
  spawnVehicle('starfish_bike', 'bike', 225, 42, Math.PI, { spotlight: true });
  spawnVehicle('starfish_chopper', 'helicopter', 254, 16, -Math.PI / 2, { spotlight: true });
  spawnVehicle('starfish_boat', 'boat', 162, 10, -Math.PI / 2, { spotlight: true });
  spawnVehicle('port_truck', 'truck', 84, 144, 0, { spotlight: true });
  spawnVehicle('keys_cabrio', 'convertible', 198, 193, -Math.PI / 2, { spotlight: true });
  spawnVehicle('keys_boat', 'boat', 132, 184, -Math.PI / 2, { spotlight: true });
  spawnVehicle('keys_jetski', 'jetski', 140, 198, -Math.PI / 2, { spotlight: true });

  // 6 New Special Vehicles: Tejas Jet, Submarine, Monster Truck, Mafia Scorpio SUV, Desi Highway Truck, Superbike
  spawnVehicle('escobar_fighter_jet', 'fighter_jet', -132, 0, Math.PI, { spotlight: true });
  spawnVehicle('marina_submarine', 'submarine', 124, 66, Math.PI / 2, { spotlight: true });
  spawnVehicle('north_monster_truck', 'monster_truck', -54, -72, 0, { spotlight: true });
  spawnVehicle('starfish_mafia_suv', 'mafia_suv', 212, -26, -Math.PI / 2, { spotlight: true });
  spawnVehicle('highway_desi_truck', 'desi_truck', 82, -32, 0, { spotlight: true });
  spawnVehicle('plaza_superbike', 'superbike', 18, 22, -Math.PI / 2, { spotlight: true });

  // Parked Roadside Cars (Realistic street atmosphere & instant getaway rides)
  spawnVehicle('parked_ocean_1', 'convertible', 82.2, -30, 0);
  spawnVehicle('parked_ocean_2', 'pegassi', 82.2, 26, Math.PI);
  spawnVehicle('parked_downtown_1', 'convertible', -28, -44.2, Math.PI / 2);
  spawnVehicle('parked_chowk_1', 'rickshaw', -8, 44.2, -Math.PI / 2);
  spawnVehicle('parked_bazaar_1', 'bike', -44.2, -12, 0);
  spawnVehicle('parked_keys_1', 'truck', 42, 69.5, -Math.PI / 2);
  spawnVehicle('parked_starfish_1', 'convertible', 193.5, -18, 0);
  spawnVehicle('parked_starfish_2', 'pegassi', 262.5, -12, Math.PI);

  // Ambient Traffic (Cars, Auto-Rickshaws & Sports Bikes!)
  spawnVehicle('traffic_1', 'convertible', 73, -40, 0, { isTraffic: true, axis: 'z', laneCoord: 73, dir: 1 });
  spawnVehicle('traffic_2', 'truck', -79, 30, Math.PI, { isTraffic: true, axis: 'z', laneCoord: -79, dir: -1 });
  spawnVehicle('traffic_3', 'pegassi', -20, -79, Math.PI / 2, { isTraffic: true, axis: 'x', laneCoord: -79, dir: 1 });
  spawnVehicle('traffic_4', 'convertible', 30, 73, -Math.PI / 2, { isTraffic: true, axis: 'x', laneCoord: 73, dir: -1 });
  spawnVehicle('traffic_rickshaw_1', 'rickshaw', -35, 18, 0, { isTraffic: true, axis: 'z', laneCoord: -35, dir: 1 });
  spawnVehicle('traffic_rickshaw_2', 'rickshaw', 18, 35, Math.PI / 2, { isTraffic: true, axis: 'x', laneCoord: 35, dir: 1 });
  spawnVehicle('traffic_bike_1', 'bike', 35, -18, 0, { isTraffic: true, axis: 'z', laneCoord: 35, dir: 1 });
  spawnVehicle('traffic_starfish_1', 'convertible', 185, 0, 0, { isTraffic: true, axis: 'z', laneCoord: 185, dir: 1, trafficMin: -54, trafficMax: 54 });
  spawnVehicle('traffic_starfish_2', 'pegassi', 228, -51, Math.PI / 2, { isTraffic: true, axis: 'x', laneCoord: -51, dir: 1, trafficMin: 186, trafficMax: 268 });

  // Roaming Leonida State Patrol & SWAT Enforcers
  spawnVehicle('patrol_1', 'patrol', 79, 45, Math.PI, { isPatrol: true, axis: 'z', laneCoord: 79, dir: -1 });
  spawnVehicle('patrol_2', 'patrol', -40, 79, Math.PI / 2, { isPatrol: true, axis: 'x', laneCoord: 79, dir: 1 });
  spawnVehicle('swat_1', 'swat_van', -45, -45, Math.PI / 2, { isPatrol: true, axis: 'x', laneCoord: -38, dir: 1 });
  spawnVehicle('yacht_jetski', 'jetski', 232.5, 116, -Math.PI / 2, { spotlight: true });

  // Part 10: 3 AI Street Race Rivals (hidden until Vice Midnight Sprint race starts)
  const rivalConfigs: Array<{ id: string; name: string; kind: 'pegassi' | 'convertible'; color: number; maxSpeed: number }> = [
    { id: 'rival_1', name: 'Rico · Banshee GT', kind: 'convertible', color: 0xfacc15, maxSpeed: 33.5 },
    { id: 'rival_2', name: 'Nadia · Infernus Cyan', kind: 'pegassi', color: 0x06b6d4, maxSpeed: 36.2 },
    { id: 'rival_3', name: 'Viktor · Infernus Purple', kind: 'pegassi', color: 0xa855f7, maxSpeed: 38.0 },
  ];
  const raceRivals: RaceRivalState[] = rivalConfigs.map((rc) => {
    const spec = VEHICLE_SPECS[rc.kind];
    const rig = createVehicleMesh(spec, textures, false);
    rig.paintMat.color.setHex(rc.color);
    rig.group.visible = false;
    scene.add(rig.group);
    return {
      id: rc.id,
      name: rc.name,
      rig,
      x: 74,
      y: 0,
      z: -68,
      heading: 0,
      speed: 0,
      maxSpeed: rc.maxSpeed,
      checkpointIndex: 0,
      finished: false,
      wheelSpin: 0,
    };
  });

  // Part 10: Vice Bay Coast Guard Patrol Boat with Red/Blue Strobe Bar
  const cgGroup = createSpeedboat();
  const cgLeftMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.72 });
  const cgRightMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.72 });
  const cgLightBarL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.3), cgLeftMat);
  cgLightBarL.position.set(-0.35, 1.85, 0.6);
  const cgLightBarR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.3), cgRightMat);
  cgLightBarR.position.set(0.35, 1.85, 0.6);
  cgGroup.add(cgLightBarL, cgLightBarR);
  cgGroup.position.set(140, -0.12, 8);
  scene.add(cgGroup);
  const coastGuardBoat: CoastGuardBoatState = {
    group: cgGroup,
    x: 140,
    z: 8,
    heading: 0,
    speed: 9.5,
    phase: 0,
    fireCooldown: 0,
    leftLightMat: cgLeftMat,
    rightLightMat: cgRightMat,
  };

  // Part 11: Buyable Property Empire Deeds (Vice + Indian Business Empire)
  const properties: PropertyState[] = [
    {
      id: 'prop_kirana',
      name: 'Sharma Kirana & Dhaba Empire',
      district: 'Akhaada & Kirana Chowk',
      cost: 2800,
      incomePerCycle: 450,
      owned: false,
    },
    {
      id: 'prop_dhaba_chain',
      name: 'Chai Tapri & Midnight Dhaba Chain',
      district: 'Chowk & Ocean Drive',
      cost: 3900,
      incomePerCycle: 680,
      owned: false,
    },
    {
      id: 'prop_auto_fleet',
      name: 'Mumbai Desi Auto-Rickshaw Fleet',
      district: 'Central Vice Chowk',
      cost: 4800,
      incomePerCycle: 820,
      owned: false,
    },
    {
      id: 'prop_boatworks',
      name: "Brian's Boat Works & Marina",
      district: 'Leonida Keys Marina',
      cost: 5500,
      incomePerCycle: 900,
      owned: false,
    },
    {
      id: 'prop_petrol_pump',
      name: 'Bhai Highway Petrol Pump & Garage',
      district: 'Vice Expressway',
      cost: 7400,
      incomePerCycle: 1320,
      owned: false,
    },
    {
      id: 'prop_malibu',
      name: 'Malibu Neon Nightclub',
      district: 'Starfish Island',
      cost: 9200,
      incomePerCycle: 1650,
      owned: false,
    },
    {
      id: 'prop_starfish_casino',
      name: 'Starfish Teen Patti & High-Roller Suite',
      district: 'Malibu & Vice Mall',
      cost: 11800,
      incomePerCycle: 2250,
      owned: false,
    },
    {
      id: 'prop_mansion',
      name: 'Vercetti Starfish Estate',
      district: 'Starfish Palm Estate',
      cost: 14500,
      incomePerCycle: 2800,
      owned: false,
    },
  ];

  // 10B. Realistic Animated Street Civilians + GTA 6 Living Archetypes (Joggers, Influencers, Dancers, Tourists, Shoppers, Bouncers) + Armed Gang Enforcers + Police + Dockworkers
  const npcConfigs: Array<{
    role: 'civilian' | 'gang' | 'police';
    archetype?: NpcBehaviorArchetype;
    dockworker?: boolean;
    shirt: number;
    pants: number;
    skin: number;
    kurta: boolean;
    speed: number;
    weapon: WeaponId;
    waypoints: Array<{ x: number; z: number }>;
  }> = [
    // Central Plaza Park Loop (Civilians, Influencers, Joggers, Dancers)
    { role: 'civilian', archetype: 'shopper', shirt: 0xf97316, pants: 0xf8fafc, skin: 0xb47b56, kurta: true, speed: 2.1, weapon: 'fists', waypoints: [{ x: -16, z: -16 }, { x: 16, z: -16 }, { x: 16, z: 16 }, { x: -16, z: 16 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0x0ea5e9, pants: 0x1e293b, skin: 0xc68b65, kurta: false, speed: 3.9, weapon: 'fists', waypoints: [{ x: 15, z: 18 }, { x: -15, z: 18 }, { x: -15, z: -15 }, { x: 15, z: -15 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xec4899, pants: 0xf1f5f9, skin: 0xa66e4c, kurta: true, speed: 1.9, weapon: 'fists', waypoints: [{ x: -12, z: 25 }, { x: 14, z: 25 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0xfacc15, pants: 0x334155, skin: 0xc88d68, kurta: true, speed: 2.0, weapon: 'fists', waypoints: [{ x: 24, z: 14 }, { x: 24, z: -18 }] },
    { role: 'civilian', archetype: 'dancer', shirt: 0x22d3ee, pants: 0x0f172a, skin: 0xc48a64, kurta: false, speed: 1.7, weapon: 'fists', waypoints: [{ x: -6, z: 6 }, { x: 6, z: 6 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xf43f5e, pants: 0xf8fafc, skin: 0xd09b77, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 8, z: -8 }, { x: -8, z: -8 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0x84cc16, pants: 0x18181b, skin: 0xb57b55, kurta: false, speed: 4.1, weapon: 'fists', waypoints: [{ x: -24, z: -24 }, { x: 24, z: -24 }, { x: 24, z: 24 }, { x: -24, z: 24 }] },

    // Iron Gym, Bhai Arms & Sharma Kirana Sidewalk
    { role: 'civilian', archetype: 'jogger', shirt: 0x111827, pants: 0x475569, skin: 0xb97d56, kurta: false, speed: 3.7, weapon: 'fists', waypoints: [{ x: -29, z: 46 }, { x: -8, z: 46 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0x16a34a, pants: 0xf8fafc, skin: 0x9f6847, kurta: true, speed: 1.8, weapon: 'fists', waypoints: [{ x: 10, z: 47 }, { x: 28, z: 47 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0xa855f7, pants: 0xfef3c7, skin: 0xc88d68, kurta: true, speed: 2.0, weapon: 'fists', waypoints: [{ x: 29, z: 46 }, { x: 8, z: 46 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0xf97316, pants: 0x1e293b, skin: 0xb47b56, kurta: true, speed: 2.2, weapon: 'fists', waypoints: [{ x: -4, z: 44 }, { x: 24, z: 44 }] },
    { role: 'civilian', archetype: 'bouncer', shirt: 0x09090b, pants: 0x1e293b, skin: 0xa66e4c, kurta: false, speed: 1.6, weapon: 'fists', waypoints: [{ x: -22, z: 42 }, { x: -18, z: 42 }] },

    // Medical Store & Garments Street
    { role: 'civilian', archetype: 'shopper', shirt: 0xf8fafc, pants: 0x0f172a, skin: 0xb57b55, kurta: true, speed: 2.1, weapon: 'fists', waypoints: [{ x: -46, z: -28 }, { x: -46, z: 28 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0x14b8a6, pants: 0x1e293b, skin: 0xa66e4c, kurta: false, speed: 2.3, weapon: 'fists', waypoints: [{ x: -47, z: 28 }, { x: -47, z: -28 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0xf59e0b, pants: 0x3f3f46, skin: 0xc48a64, kurta: true, speed: 1.9, weapon: 'fists', waypoints: [{ x: -48, z: -12 }, { x: -48, z: 10 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xe879f9, pants: 0x18181b, skin: 0xc68b65, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: -45, z: 4 }, { x: -45, z: -18 }] },

    // Chai Tapri & Dhaba Patrons
    { role: 'civilian', archetype: 'walker', shirt: 0x3b82f6, pants: 0x1e293b, skin: 0xb27752, kurta: false, speed: 1.7, weapon: 'fists', waypoints: [{ x: 16, z: 27 }, { x: 22, z: 27 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0xe11d48, pants: 0xf1f5f9, skin: 0xc78d67, kurta: true, speed: 1.8, weapon: 'fists', waypoints: [{ x: 61, z: -8 }, { x: 61, z: 8 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0xfbbf24, pants: 0x334155, skin: 0xb47b56, kurta: true, speed: 1.9, weapon: 'fists', waypoints: [{ x: 20, z: 29 }, { x: 28, z: 29 }] },

    // Ocean Drive Boardwalk & Beach (Joggers, Influencers, Tourists, Dancers)
    { role: 'civilian', archetype: 'tourist', shirt: 0x22d3ee, pants: 0xf8fafc, skin: 0xd09b77, kurta: false, speed: 2.3, weapon: 'fists', waypoints: [{ x: 66, z: -30 }, { x: 66, z: 32 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xf43f5e, pants: 0x18181b, skin: 0xb67d59, kurta: false, speed: 2.2, weapon: 'fists', waypoints: [{ x: 67, z: 32 }, { x: 67, z: -30 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0x84cc16, pants: 0x334155, skin: 0xa36947, kurta: true, speed: 2.0, weapon: 'fists', waypoints: [{ x: 86, z: -24 }, { x: 86, z: 32 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0xfb923c, pants: 0xfef3c7, skin: 0xb47b56, kurta: true, speed: 2.1, weapon: 'fists', waypoints: [{ x: 28, z: -47 }, { x: -28, z: -47 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0x38bdf8, pants: 0x0f172a, skin: 0xc88d68, kurta: false, speed: 4.3, weapon: 'fists', waypoints: [{ x: 96, z: -42 }, { x: 96, z: 38 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0xf43f5e, pants: 0xf8fafc, skin: 0xd09b77, kurta: false, speed: 4.0, weapon: 'fists', waypoints: [{ x: 98, z: 38 }, { x: 98, z: -42 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xfacc15, pants: 0x18181b, skin: 0xc68b65, kurta: false, speed: 2.1, weapon: 'fists', waypoints: [{ x: 102, z: -18 }, { x: 102, z: 16 }] },
    { role: 'civilian', archetype: 'tourist', shirt: 0x34d399, pants: 0xfef3c7, skin: 0xb97d56, kurta: false, speed: 1.9, weapon: 'fists', waypoints: [{ x: 105, z: -26 }, { x: 105, z: 22 }] },
    { role: 'civilian', archetype: 'dancer', shirt: 0xa855f7, pants: 0xf8fafc, skin: 0xb47b56, kurta: false, speed: 1.8, weapon: 'fists', waypoints: [{ x: 112, z: -20 }, { x: 116, z: -16 }] },
    { role: 'civilian', archetype: 'tourist', shirt: 0xfb7185, pants: 0xf8fafc, skin: 0xd09b77, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 74, z: -46 }, { x: 88, z: -46 }] },

    // Malibu Club VIP Strip & Dancers (Outside Starfish & Ocean Drive)
    { role: 'civilian', archetype: 'bouncer', shirt: 0x09090b, pants: 0x111827, skin: 0xa66e4c, kurta: false, speed: 1.6, weapon: 'fists', waypoints: [{ x: 211, z: 41 }, { x: 217, z: 41 }] },
    { role: 'civilian', archetype: 'dancer', shirt: 0xf43f5e, pants: 0x09090b, skin: 0xc68b65, kurta: false, speed: 1.8, weapon: 'fists', waypoints: [{ x: 207, z: 36 }, { x: 221, z: 36 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0x22d3ee, pants: 0x18181b, skin: 0xd09b77, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 202, z: 45 }, { x: 228, z: 45 }] },

    // Armed Cartel / Gang Enforcers (fight back if attacked!)
    { role: 'gang', archetype: 'gang', shirt: 0x991b1b, pants: 0x18181b, skin: 0xb47b56, kurta: false, speed: 2.4, weapon: 'pistol', waypoints: [{ x: -46, z: 50 }, { x: -32, z: 62 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x7f1d1d, pants: 0x09090b, skin: 0xa66e4c, kurta: false, speed: 2.3, weapon: 'bat', waypoints: [{ x: -32, z: 60 }, { x: -46, z: 48 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x991b1b, pants: 0x18181b, skin: 0xc48a64, kurta: false, speed: 2.5, weapon: 'pistol', waypoints: [{ x: 88, z: 50 }, { x: 88, z: 66 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x7c2d12, pants: 0x1e293b, skin: 0xb27752, kurta: false, speed: 2.4, weapon: 'rifle', waypoints: [{ x: -64, z: -38 }, { x: -42, z: -38 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x991b1b, pants: 0x18181b, skin: 0xb97d56, kurta: false, speed: 2.5, weapon: 'shotgun', waypoints: [{ x: 34, z: -46 }, { x: 46, z: -28 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x7f1d1d, pants: 0x18181b, skin: 0xb47b56, kurta: false, speed: 2.4, weapon: 'smg', waypoints: [{ x: -66, z: -66 }, { x: -48, z: -66 }] },

    // Foot Police Patrol Officers (respond to gunfire & Wanted stars)
    { role: 'police', archetype: 'police', shirt: 0x1d4ed8, pants: 0x0f172a, skin: 0xc68b65, kurta: false, speed: 2.5, weapon: 'pistol', waypoints: [{ x: -28, z: -46 }, { x: 28, z: -46 }] },
    { role: 'police', archetype: 'police', shirt: 0x1d4ed8, pants: 0x0f172a, skin: 0xb57b55, kurta: false, speed: 2.4, weapon: 'pistol', waypoints: [{ x: 64, z: -18 }, { x: 64, z: 18 }] },
    { role: 'police', archetype: 'police', shirt: 0x1d4ed8, pants: 0x0f172a, skin: 0xa86f4c, kurta: false, speed: 2.5, weapon: 'pistol', waypoints: [{ x: -68, z: -32 }, { x: -68, z: 8 }] },
    { role: 'police', archetype: 'police', shirt: 0x1d4ed8, pants: 0x0f172a, skin: 0xc48a64, kurta: false, speed: 2.5, weapon: 'pistol', waypoints: [{ x: -16, z: 46 }, { x: 26, z: 46 }] },

    // Starfish Island Guests & Mansion Guards
    { role: 'civilian', archetype: 'tourist', shirt: 0x22d3ee, pants: 0xf8fafc, skin: 0xd09b77, kurta: false, speed: 2.2, weapon: 'fists', waypoints: [{ x: 196, z: 38 }, { x: 232, z: 38 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xf43f5e, pants: 0x0f172a, skin: 0xc68b65, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 214, z: 42 }, { x: 198, z: 42 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0x10b981, pants: 0x0f172a, skin: 0xb57b55, kurta: false, speed: 3.9, weapon: 'fists', waypoints: [{ x: 188, z: -24 }, { x: 268, z: -24 }, { x: 268, z: 24 }, { x: 188, z: 24 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x991b1b, pants: 0x18181b, skin: 0xb47b56, kurta: false, speed: 2.4, weapon: 'pistol', waypoints: [{ x: 204, z: 44 }, { x: 226, z: 44 }] },

    // Wynwood Arts District & Vice Mall Pedestrians
    { role: 'civilian', archetype: 'influencer', shirt: 0xd946ef, pants: 0x18181b, skin: 0xc48a64, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: -65, z: -14 }, { x: -65, z: 14 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0x10b981, pants: 0x1e293b, skin: 0xb47b56, kurta: false, speed: 2.1, weapon: 'fists', waypoints: [{ x: -65, z: 10 }, { x: -50, z: 10 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0x38bdf8, pants: 0xf8fafc, skin: 0xd09b77, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 155, z: -102 }, { x: 192, z: -102 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xf43f5e, pants: 0x18181b, skin: 0xc68b65, kurta: false, speed: 2.1, weapon: 'fists', waypoints: [{ x: 188, z: -96 }, { x: 162, z: -96 }] },

    // Leaf Links Golf Island Players
    { role: 'civilian', archetype: 'tourist', shirt: 0xf8fafc, pants: 0x10b981, skin: 0xd09b77, kurta: false, speed: 1.9, weapon: 'fists', waypoints: [{ x: 100, z: -112 }, { x: 118, z: -94 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0xfacc15, pants: 0x334155, skin: 0xc48a64, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 116, z: -116 }, { x: 96, z: -96 }] },

    // Vice Port Cargo Dockworkers (Hard Hats + Hi-Vis Safety Vests) & Smuggler
    { role: 'civilian', archetype: 'walker', dockworker: true, shirt: 0xea580c, pants: 0x1e293b, skin: 0xb27752, kurta: false, speed: 2.1, weapon: 'fists', waypoints: [{ x: 70, z: 112 }, { x: 88, z: 112 }] },
    { role: 'civilian', archetype: 'walker', dockworker: true, shirt: 0xf59e0b, pants: 0x334155, skin: 0xc68b65, kurta: false, speed: 2.2, weapon: 'fists', waypoints: [{ x: 96, z: 122 }, { x: 96, z: 146 }] },
    { role: 'civilian', archetype: 'walker', dockworker: true, shirt: 0xfacc15, pants: 0x18181b, skin: 0xa66e4c, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 64, z: 128 }, { x: 88, z: 132 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x991b1b, pants: 0x18181b, skin: 0xa66e4c, kurta: false, speed: 2.3, weapon: 'pistol', waypoints: [{ x: 68, z: 142 }, { x: 82, z: 148 }] },

    // Grassrivers Swamp & Gator Shack Locals
    { role: 'civilian', archetype: 'walker', shirt: 0x65a30d, pants: 0x3f3f46, skin: 0xb97d56, kurta: false, speed: 1.9, weapon: 'fists', waypoints: [{ x: -62, z: 150 }, { x: -34, z: 152 }] },
    { role: 'civilian', archetype: 'tourist', shirt: 0x22d3ee, pants: 0x334155, skin: 0xd09b77, kurta: false, speed: 1.9, weapon: 'fists', waypoints: [{ x: -58, z: 146 }, { x: -72, z: 146 }] },
    { role: 'gang', archetype: 'gang', shirt: 0x7c2d12, pants: 0x18181b, skin: 0xa86f4c, kurta: false, speed: 2.3, weapon: 'rifle', waypoints: [{ x: -75, z: 156 }, { x: -59, z: 160 }] },

    // South Keys Tiki Bay Tourists & Beach Joggers
    { role: 'civilian', archetype: 'tourist', shirt: 0x06b6d4, pants: 0xfef3c7, skin: 0xd09b77, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 176, z: 184 }, { x: 199, z: 184 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xfbbf24, pants: 0xf8fafc, skin: 0xb67d59, kurta: false, speed: 2.1, weapon: 'fists', waypoints: [{ x: 196, z: 198 }, { x: 215, z: 188 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0xf43f5e, pants: 0x0f172a, skin: 0xc88d68, kurta: false, speed: 3.8, weapon: 'fists', waypoints: [{ x: 162, z: 172 }, { x: 220, z: 172 }] },

    // Escobar International Airport Ground Crew, Travelers & Security
    { role: 'civilian', archetype: 'walker', dockworker: true, shirt: 0x84cc16, pants: 0x0f172a, skin: 0xb57b55, kurta: false, speed: 2.2, weapon: 'fists', waypoints: [{ x: -146, z: -2 }, { x: -146, z: 26 }] },
    { role: 'civilian', archetype: 'tourist', shirt: 0x3b82f6, pants: 0xf8fafc, skin: 0xc68b65, kurta: false, speed: 2.1, weapon: 'fists', waypoints: [{ x: -136, z: -6 }, { x: -136, z: 14 }] },
    { role: 'police', archetype: 'police', shirt: 0x1d4ed8, pants: 0x0f172a, skin: 0xc68b65, kurta: false, speed: 2.5, weapon: 'pistol', waypoints: [{ x: -142, z: -12 }, { x: -112, z: -12 }] },

    // North-South & East-West Crosstown Street Strollers
    { role: 'civilian', archetype: 'walker', shirt: 0xec4899, pants: 0x1e293b, skin: 0xb47b56, kurta: true, speed: 2.1, weapon: 'fists', waypoints: [{ x: -24, z: -72 }, { x: 24, z: -72 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0xf97316, pants: 0xf8fafc, skin: 0xc88d68, kurta: true, speed: 2.0, weapon: 'fists', waypoints: [{ x: 46, z: -34 }, { x: 46, z: 34 }] },
    { role: 'civilian', archetype: 'jogger', shirt: 0x22d3ee, pants: 0x18181b, skin: 0xb57b55, kurta: false, speed: 4.0, weapon: 'fists', waypoints: [{ x: -72, z: -50 }, { x: -72, z: 50 }] },
    { role: 'civilian', archetype: 'influencer', shirt: 0xa855f7, pants: 0xf8fafc, skin: 0xc48a64, kurta: false, speed: 2.0, weapon: 'fists', waypoints: [{ x: 48, z: -64 }, { x: 78, z: -64 }] },
  ];

  npcConfigs.forEach((cfg, idx) => {
    const roleHint =
      cfg.role === 'police'
        ? 'police'
        : cfg.role === 'gang'
          ? 'gang'
          : cfg.dockworker
            ? 'dockworker'
            : 'civilian';
    const rig = createNpcCharacter(
      cfg.shirt,
      cfg.pants,
      cfg.skin,
      cfg.kurta,
      textures,
      cfg.weapon !== 'fists' ? cfg.weapon : undefined,
      roleHint,
    );
    const start = cfg.waypoints[0];
    rig.group.position.set(start.x, 0, start.z);
    scene.add(rig.group);
    const maxHp = cfg.role === 'gang' ? 90 : cfg.role === 'police' ? 100 : 50;
    const archetype: NpcBehaviorArchetype =
      cfg.archetype ?? (cfg.role === 'gang' ? 'gang' : cfg.role === 'police' ? 'police' : 'walker');
    npcs.push({
      id: `npc_${idx}`,
      role: cfg.role,
      archetype,
      rig,
      x: start.x,
      z: start.z,
      homeX: start.x,
      homeZ: start.z,
      heading: 0,
      lookYaw: 0,
      walkCycle: idx * 0.7,
      speed: cfg.speed,
      hp: maxHp,
      maxHp,
      state: 'walking',
      reactionState: 'none',
      reactionTimer: 0,
      chatterCooldown: (idx % 7) * 1.5,
      weapon: cfg.weapon,
      downedTimer: 0,
      attackCooldown: 0.4 + (idx % 3) * 0.25,
      waypoints: cfg.waypoints,
      wpIndex: cfg.waypoints.length > 1 ? 1 : 0,
      pauseTimer: 0,
    });
  });

  // 10C. World Item & Weapon Pickups (All Weapons, Nitro Repair Kits, Armor, Medkits, Ammo & Cash)
  const initialLoots: Array<{ kind: LootPickupKind; x: number; z: number; amount: number }> = [
    { kind: 'shotgun', x: 86, z: 48, amount: 16 },
    { kind: 'rifle', x: -34, z: -42, amount: 60 },
    { kind: 'katana', x: -68, z: 6, amount: 1 },
    { kind: 'smg', x: 206, z: 42, amount: 90 },
    { kind: 'sniper', x: 0, z: -112, amount: 15 },
    { kind: 'rpg', x: 92, z: 130, amount: 4 },
    { kind: 'grenade', x: -46, z: -42, amount: 4 },
    { kind: 'chainsaw', x: 204, z: 32, amount: 1 },
    { kind: 'minigun', x: -150, z: -6, amount: 400 },
    // New Desi & Tactical Arsenal Pickups across Map
    { kind: 'katta', x: -50, z: 26, amount: 18 },
    { kind: 'taser', x: -44, z: -46, amount: 12 },
    { kind: 'flamethrower', x: 102, z: 126, amount: 180 },
    { kind: 'stinger', x: -124, z: 34, amount: 4 },
    { kind: 'sticky_c4', x: -10, z: -28, amount: 5 },
    { kind: 'molotov', x: -62, z: 146, amount: 5 },
    // Vehicle Nitro + Full Repair Pickups
    { kind: 'repair_nitro', x: 70, z: -56, amount: 100 },
    { kind: 'repair_nitro', x: 25, z: -34, amount: 100 },
    { kind: 'repair_nitro', x: -94, z: -56, amount: 100 },
    { kind: 'repair_nitro', x: 192, z: 26, amount: 100 },
    { kind: 'repair_nitro', x: 188, z: 152, amount: 100 },
    // Armor Vests, Medkits, Ammo Crates & Cash Briefcases
    { kind: 'vest', x: -44, z: 16, amount: 60 },
    { kind: 'vest', x: 106, z: -86, amount: 75 },
    { kind: 'vest', x: 226, z: -10, amount: 75 },
    { kind: 'medkit', x: -24, z: 44, amount: 1 },
    { kind: 'medkit', x: 176, z: -110, amount: 1 },
    { kind: 'medkit', x: -96, z: -18, amount: 1 },
    { kind: 'ammo', x: 5, z: 44, amount: 35 },
    { kind: 'ammo', x: 64, z: -12, amount: 35 },
    { kind: 'ammo', x: 204, z: 182, amount: 40 },
    { kind: 'cash', x: -46, z: 54, amount: 950 },
    { kind: 'cash', x: 16, z: -32, amount: 1100 },
    { kind: 'cash', x: 114, z: -88, amount: 1500 },
  ];
  initialLoots.forEach((lt, i) => {
    const mesh = createLootPickupMesh(lt.kind);
    const baseY = lt.kind === 'sniper' ? 6.55 : 0.72;
    mesh.position.set(lt.x, baseY, lt.z);
    scene.add(mesh);
    lootDrops.push({
      id: `loot_${i}`,
      kind: lt.kind,
      x: lt.x,
      z: lt.z,
      amount: lt.amount,
      collected: false,
      mesh,
    });
  });

  // 11. Collectible Jade Tiki Statues (12 Hidden Packages unlocking Shotgun/Chainsaw/Minigun)
  const stashSpots = [
    [0, 18], [32, 38], [-32, 38], [76, 62], [76, -62],
    [-76, -62], [-76, 62], [0, -76], [190, -106], [104, -92],
    [226, -14], [214, 44],
  ];
  stashSpots.forEach(([sx, sz], i) => {
    const tiki = createJadeTikiMesh();
    tiki.position.set(sx, 1.35, sz);
    scene.add(tiki);
    stashes.push({ id: `stash_${i}`, x: sx, z: sz, collected: false, mesh: tiki });
  });

  // 11B. 4 Vice City Rampage Skull Timed Kill Challenges
  const rampageDefs: Array<{ id: string; name: string; weapon: WeaponId; targetKills: number; x: number; z: number }> = [
    { id: 'rp_cuba', name: 'Little Cuba Chainsaw Mayhem', weapon: 'chainsaw', targetKills: 5, x: -42, z: 48 },
    { id: 'rp_ocean', name: 'Ocean Drive Minigun Madness', weapon: 'minigun', targetKills: 8, x: 70, z: -26 },
    { id: 'rp_port', name: 'Vice Port RPG Demolition', weapon: 'rpg', targetKills: 6, x: 76, z: 112 },
    { id: 'rp_mall', name: 'North Point Shotgun Frenzy', weapon: 'shotgun', targetKills: 6, x: 100, z: -86 },
  ];
  for (const rd of rampageDefs) {
    const skull = createRampageSkullMesh();
    skull.position.set(rd.x, 1.45, rd.z);
    scene.add(skull);
    rampages.push({
      id: rd.id,
      name: rd.name,
      weapon: rd.weapon,
      targetKills: rd.targetKills,
      x: rd.x,
      z: rd.z,
      active: false,
      completed: false,
      mesh: skull,
    });
  }

  // 12. Mission & Waypoint Beacons
  const makeBeacon = (colorHex: number) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.88,
      roughness: 0.2,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.2, 10, 28), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    g.add(ring);

    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.5, 22, 16, 1, true), beamMat);
    beam.position.y = 11;
    g.add(beam);
    g.visible = false;
    scene.add(g);
    return g;
  };

  // 11B. Capturable Gang Turf Zones (Little Cuba Docks, Marina Keys & Starfish Malibu)
  const turfDefs = [
    { id: 'turf_little_cuba', name: 'Little Cuba Docks', x: -39, z: 54, radius: 14 },
    { id: 'turf_marina', name: 'Marina Keys Turf', x: 86, z: 56, radius: 14 },
    { id: 'turf_starfish', name: 'Malibu Club Turf', x: 214, z: 42, radius: 14 },
  ];
  for (const td of turfDefs) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(td.radius - 0.5, td.radius, 36), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(td.x, 0.04, td.z);
    scene.add(ringMesh);
    turfs.push({
      id: td.id,
      name: td.name,
      x: td.x,
      z: td.z,
      radius: td.radius,
      captured: false,
      ringMesh,
      ringMat,
    });
  }

  const missionBeaconGroup = makeBeacon(0xf43f5e);
  const waypointBeaconGroup = makeBeacon(0x22d3ee);
  const jobBeaconGroup = makeBeacon(0xfacc15);
  const raceBeaconGroup = makeBeacon(0x38bdf8);
  const boatRaceBeaconGroup = createBoatRaceBuoy();
  boatRaceBeaconGroup.visible = false;
  scene.add(boatRaceBeaconGroup);

  const gpsGeo = new THREE.CircleGeometry(0.68, 4);
  gpsGeo.rotateX(-Math.PI / 2);
  const gpsMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  const gpsDots = new THREE.InstancedMesh(gpsGeo, gpsMat, 56);
  gpsDots.count = 0;
  gpsDots.frustumCulled = false;
  scene.add(gpsDots);

  // 13. Metro Loop (+ Pillar Colliders), Bollywood Studio, Chor Bazaar, Toll Plaza, Shipwreck, Cones, Barriers & Stalls
  const metro = createMetroLoopAndTrain();
  scene.add(metro.trackGroup, metro.trainGroup);
  for (const pp of metro.pillarPositions) {
    colliders.push({
      minX: pp.x - 0.9,
      maxX: pp.x + 0.9,
      minZ: pp.z - 0.9,
      maxZ: pp.z + 0.9,
      label: 'Metro Viaduct Pillar',
    });
  }

  const bollywoodStudio = createBollywoodStudioBuilding(textures);
  bollywoodStudio.position.set(-106, 0, -24);
  bollywoodStudio.rotation.y = Math.PI / 2;
  scene.add(bollywoodStudio);
  colliders.push({ minX: -115, maxX: -97, minZ: -34, maxZ: -14, label: 'Bollywood Film Studio' });

  const chorBazaar = createChorBazaarArena(textures);
  chorBazaar.position.set(-58, 0, 24);
  scene.add(chorBazaar);
  colliders.push({ minX: -63, maxX: -53, minZ: 19, maxZ: 29, maxY: 0.65, label: 'Chor Bazaar Fight Ring' });
  spots.push({
    id: 'spot_boxing',
    kind: 'boxing',
    name: 'Chor Bazaar Fight Ring',
    actionLabel: 'Enter Street Fight ($200 Bet -> $1,500+)',
    x: -58,
    z: 17.6,
    cost: 0,
    rewardRespect: 85,
    staminaBoost: 0,
  });

  // Vice Bay Luxury Superyacht (Helipad + Safe Vault Heist)
  const superyacht = createSuperyachtMesh(textures);
  superyacht.position.set(248, 0, 116);
  scene.add(superyacht);
  colliders.push(
    { minX: 235.6, maxX: 261.4, minZ: 111.4, maxZ: 120.6, maxY: 1.65, label: 'Vice Superyacht Hull' },
    { minX: 243.4, maxX: 254.6, minZ: 112.6, maxZ: 119.4, minY: 1.75, maxY: 4.3, label: 'Vice Superyacht Bridge' },
  );
  spots.push({
    id: 'spot_yacht_heist',
    kind: 'yacht_heist',
    name: 'Superyacht Aft Vault',
    actionLabel: 'Crack Yacht Vault ($12,500)',
    x: 242.4,
    z: 116,
    cost: 0,
    rewardRespect: 160,
    staminaBoost: 0,
  });

  // 2 Elevated Vice Metro Boarding Stations
  const stationConfigs: Array<[string, number, number, number, number, number, string]> = [
    ['spot_metro_east', 62.2, 0, -Math.PI / 2, 59.5, 0, 'EAST CENTRAL'],
    ['spot_metro_west', -62.2, 0, Math.PI / 2, -59.5, 0, 'WYNWOOD WEST'],
  ];
  for (const [id, px, pz, rot, sx, sz, lbl] of stationConfigs) {
    const station = createMetroStationPlatform(textures, lbl);
    station.position.set(px, 0, pz);
    station.rotation.y = rot;
    scene.add(station);
    colliders.push({ minX: px - 1.75, maxX: px + 1.75, minZ: pz - 1.75, maxZ: pz + 1.75, label: `Metro Station (${lbl})` });
    spots.push({
      id,
      kind: 'metro_station',
      name: `Vice Metro · ${lbl}`,
      actionLabel: 'Board Vice Metro Train (Free)',
      x: sx,
      z: sz,
      cost: 0,
      rewardRespect: 10,
      staminaBoost: 0,
    });
  }

  // 4 Interactive 3D ATMs across Leonida (Hack for quick cash)
  const atmConfigs: Array<[string, number, number, number, string]> = [
    ['spot_atm_downtown', -14, -36, 0, 'Downtown Bank ATM'],
    ['spot_atm_plaza', 22, -21, Math.PI, 'Central Plaza ATM'],
    ['spot_atm_ocean', 81.5, -4, -Math.PI / 2, 'Ocean Drive ATM'],
    ['spot_atm_chowk', -8, 43.2, 0, 'Akhaada Chowk ATM'],
  ];
  for (const [id, ax, az, rot, name] of atmConfigs) {
    const atm = createAtmMachineMesh(textures);
    atm.position.set(ax, 0, az);
    atm.rotation.y = rot;
    scene.add(atm);
    colliders.push({ minX: ax - 0.55, maxX: ax + 0.55, minZ: az - 0.55, maxZ: az + 0.55, label: name });
    spots.push({
      id,
      kind: 'atm',
      name,
      actionLabel: 'Hack ATM Terminal (+$850-$1,400)',
      x: ax + Math.sin(rot) * 1.15,
      z: az + Math.cos(rot) * 1.15,
      cost: 0,
      rewardRespect: 35,
      staminaBoost: 0,
    });
  }

  const tollPlaza = createHighwayTollPlaza(textures);
  tollPlaza.position.set(76, 0, -38);
  scene.add(tollPlaza);
  for (const bx of [-5.8, 0, 5.8]) {
    colliders.push({
      minX: 76 + bx - 0.9,
      maxX: 76 + bx + 0.9,
      minZ: -39.8,
      maxZ: -36.2,
      label: 'Toll Plaza Booth',
    });
  }

  const shipwreck = createSunkenShipwreckWithChest();
  shipwreck.wreckGroup.position.set(142, 0, 92);
  shipwreck.chestMesh.position.set(142, -3.9, 92);
  scene.add(shipwreck.wreckGroup, shipwreck.chestMesh);
  const treasureChest = { x: 142, z: 92, collected: false, mesh: shipwreck.chestMesh };

  // Underwater Vice Bay Coral Reefs, Patrolling Sharks & Leaping Dolphins
  const coralSpots: Array<[number, number, number]> = [
    [136, -3.8, 88], [148, -3.9, 95], [139, -3.7, 98], [146, -3.8, 84],
    [118, -3.6, 48], [126, -3.8, 28], [132, -3.9, 10], [156, -3.7, 54],
    [154, -3.8, -18], [142, -3.7, -36], [122, -3.6, 122], [136, -3.8, 138],
    [168, -3.9, 106], [174, -3.7, 132],
  ];
  coralSpots.forEach(([cx, cy, cz], i) => {
    const coral = createCoralCluster(i);
    coral.position.set(cx, cy, cz);
    coral.rotation.y = (i * 1.17) % (Math.PI * 2);
    scene.add(coral);
  });

  const marineLife: WorldMarineLife[] = [];
  const sharkRoutes: Array<{ cx: number; cz: number; r: number; y: number; spd: number }> = [
    { cx: 144, cz: 92, r: 16, y: -2.4, spd: 0.42 },
    { cx: 138, cz: 14, r: 20, y: -2.1, spd: 0.36 },
    { cx: 152, cz: -34, r: 18, y: -2.2, spd: 0.38 },
    { cx: 142, cz: 134, r: 17, y: -2.0, spd: 0.4 },
  ];
  sharkRoutes.forEach((sr, idx) => {
    const rig = createSharkMesh();
    const ang = idx * 1.6;
    const sx = sr.cx + Math.cos(ang) * sr.r;
    const sz = sr.cz + Math.sin(ang) * sr.r;
    rig.group.position.set(sx, sr.y, sz);
    scene.add(rig.group);
    marineLife.push({
      id: `shark_${idx}`,
      kind: 'shark',
      rig,
      centerX: sr.cx,
      centerZ: sr.cz,
      radius: sr.r,
      angle: ang,
      speed: sr.spd,
      baseY: sr.y,
      x: sx,
      y: sr.y,
      z: sz,
      phase: idx * 1.3,
    });
  });

  const dolphinRoutes: Array<{ cx: number; cz: number; r: number; y: number; spd: number }> = [
    { cx: 130, cz: 58, r: 14, y: -1.1, spd: 0.56 },
    { cx: 154, cz: 22, r: 15, y: -1.1, spd: 0.52 },
    { cx: 136, cz: -12, r: 14, y: -1.0, spd: 0.58 },
    { cx: 156, cz: 118, r: 16, y: -1.1, spd: 0.5 },
  ];
  dolphinRoutes.forEach((dr, idx) => {
    const rig = createDolphinMesh();
    const ang = idx * 1.9 + 0.5;
    const dx = dr.cx + Math.cos(ang) * dr.r;
    const dz = dr.cz + Math.sin(ang) * dr.r;
    rig.group.position.set(dx, dr.y, dz);
    scene.add(rig.group);
    marineLife.push({
      id: `dolphin_${idx}`,
      kind: 'dolphin',
      rig,
      centerX: dr.cx,
      centerZ: dr.cz,
      radius: dr.r,
      angle: ang,
      speed: dr.spd,
      baseY: dr.y,
      x: dx,
      y: dr.y,
      z: dz,
      phase: idx * 2.1,
    });
  });

  // 4 Interactive Skyline Zip-Lines Spanning Plaza, Bay, Airport & Keys
  const ziplineSpecs: Array<{
    id: string;
    label: string;
    x1: number;
    z1: number;
    x2: number;
    z2: number;
  }> = [
    { id: 'zip_plaza_beach', label: 'Vice Plaza ↔ Ocean Pier Zip-Line', x1: 20, z1: -28, x2: 96, z2: -16 },
    { id: 'zip_marina_starfish', label: 'Marina ↔ Starfish Bay Zip-Line', x1: 116, z1: 34, x2: 182, z2: 28 },
    { id: 'zip_vicewood_escobar', label: 'Vicewood ↔ Escobar Airfield Zip-Line', x1: -66, z1: -68, x2: -116, z2: -22 },
    { id: 'zip_keys_port', label: 'South Keys ↔ Vice Port Zip-Line', x1: 156, z1: 174, x2: 100, z2: 144 },
  ];
  const ziplines: WorldZipline[] = ziplineSpecs.map((zs) => {
    const y1 = getSurfaceHeight(zs.x1, zs.z1);
    const y2 = getSurfaceHeight(zs.x2, zs.z2);
    const rig = createZiplineRig(zs.x1, y1, zs.z1, zs.x2, y2, zs.z2);
    scene.add(rig.group);
    return {
      id: zs.id,
      label: zs.label,
      x1: zs.x1,
      y1,
      z1: zs.z1,
      x2: zs.x2,
      y2,
      z2: zs.z2,
      rig,
    };
  });

  const barrelCoords: Array<[number, number]> = [
    [-40, 52], [-37, 56], [85, 54], [88, 59],
    [212, 40], [217, 43], [-62, -36], [42, -32],
    [68, 128], [88, 138], [-116, 48], [67, -36],
    [-64, 24], [-100, -14], [19, -31], [-22, 52],
    [104, 120], [-98, -32], [194, -48], [182, 166],
  ];
  barrelCoords.forEach(([bx, bz], i) => {
    const barrel = createExplosiveBarrelMesh();
    barrel.position.set(bx, 0, bz);
    scene.add(barrel);
    destructibleProps.push({
      id: `prop_barrel_${i}`,
      kind: 'barrel',
      mesh: barrel,
      x: bx,
      z: bz,
      baseRotY: 0,
      radius: 0.65,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  });

  // Destructible Roadside Traffic Cones
  const coneCoords: Array<[number, number]> = [
    [68.5, -43], [68.5, -33], [83.5, -43], [83.5, -33],
    [44, 32], [56, 32], [24, -33], [14, -33],
    [-92, -57], [-92, -71], [-118, 22], [-118, 6],
    [82, 114], [82, 122], [182, 66], [194, 66],
  ];
  coneCoords.forEach(([cx, cz], i) => {
    const cone = createTrafficCone();
    cone.position.set(cx, 0, cz);
    scene.add(cone);
    destructibleProps.push({
      id: `prop_cone_${i}`,
      kind: 'cone',
      mesh: cone,
      x: cx,
      z: cz,
      baseRotY: 0,
      radius: 0.45,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  });

  // Destructible Concrete Roadwork Jersey Barriers
  const barrierCoords: Array<[number, number, number]> = [
    [-86, -84, 0], [-66, -84, 0], [66, -84, 0], [86, -84, 0],
    [64, 108, Math.PI / 2], [90, 108, Math.PI / 2], [-122, -40, 0], [-142, -40, 0],
  ];
  barrierCoords.forEach(([bx, bz, rot], i) => {
    const bar = createJerseyBarrier();
    bar.position.set(bx, 0, bz);
    bar.rotation.y = rot;
    scene.add(bar);
    destructibleProps.push({
      id: `prop_barrier_${i}`,
      kind: 'barrier',
      mesh: bar,
      x: bx,
      z: bz,
      baseRotY: rot,
      radius: 1.1,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  });

  // Destructible Indian Bazaar Fruit & Street Stalls (Chor Bazaar + Akhaada Chowk)
  const stallDefs: Array<[number, number, number, number]> = [
    [-64, 15, Math.PI / 2, 0xe11d48],
    [-52, 15, -Math.PI / 2, 0x0ea5e9],
    [-12, 46, Math.PI, 0xf59e0b],
    [12, 46, Math.PI, 0x10b981],
  ];
  stallDefs.forEach(([sx, sz, rot, col], i) => {
    const stall = createMarketStall(col);
    stall.position.set(sx, 0, sz);
    stall.rotation.y = rot;
    scene.add(stall);
    destructibleProps.push({
      id: `prop_stall_${i}`,
      kind: 'stall',
      mesh: stall,
      x: sx,
      z: sz,
      baseRotY: rot,
      radius: 1.25,
      intact: true,
      respawnTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinZ: 0,
      sprayTimer: 0,
    });
  });

  const landmarks: LandmarkInfo[] = [
    { name: 'Bollywood Studio', x: -96, z: -24 },
    { name: 'Chor Bazaar Ring', x: -58, z: 24 },
    { name: 'Vice Superyacht', x: 248, z: 116 },
    { name: 'East Metro Station', x: 60, z: 0 },
    { name: 'West Metro Station', x: -60, z: 0 },
    { name: 'Highway Toll Plaza', x: 76, z: -38 },
    { name: 'Sunken Shipwreck', x: 142, z: 92 },
    { name: 'Sunshine Autos', x: -101, z: -64 },
    { name: 'North Point Mall', x: 104, z: -90 },
    { name: 'Leaf Links Golf', x: 172, z: -117 },
    { name: 'Escobar Runway', x: -132, z: 14 },
    { name: 'Grassrivers Swamp', x: -68, z: 148 },
    { name: 'Vice Port Docks', x: 86, z: 132 },
    { name: 'South Keys', x: 190, z: 186 },
    { name: 'Wynwood Arts', x: -76, z: 0 },
    { name: 'Vicewood Hills', x: 0, z: -115 },
    { name: 'Vicewood Tunnel', x: 0, z: -98 },
    { name: 'Keys RON Fuel', x: 46, z: 58 },
    { name: 'Escobar Jet Fuel', x: -112, z: 56 },
    { name: 'Pegassi Tower', x: 0, z: -57 },
    { name: 'Ferris Pier', x: 126, z: -22 },
    { name: 'Ocean Drive', x: 76, z: 0 },
    { name: 'Vice Sprint', x: 76, z: -64 },
    { name: "Pay 'n' Spray", x: 50, z: 38 },
    { name: "Brian's Marina", x: 96, z: 58 },
    { name: 'Starfish Mansion', x: 244, z: -14 },
    { name: 'Malibu Club', x: 214, z: 56 },
    { name: 'Leonida Pen.', x: -57, z: -57 },
    { name: 'Iron Gym', x: -19, z: 57 },
    { name: 'Bhai Arms', x: 0, z: 57 },
    { name: 'Safehouse', x: -57, z: 57 },
    { name: 'Mod Garage', x: 19, z: -25 },
    { name: 'Vice Bank', x: -19, z: -25 },
  ];

  const getDistrictAt = (x: number, z: number): string => {
    if (x >= 142 && x <= 206 && z >= -146 && z <= -88) return 'Leaf Links Golf Club & Fairway';
    if (x >= 122 && x < 144 && z >= -120 && z <= -108) return 'Leaf Links Timber Bridge';
    if (x >= 90 && x <= 126 && z >= -124 && z <= -82) return 'North Point · Vice Mall';
    if (x <= -90 && z >= -76 && z <= -52) return 'Little Havana · Sunshine Autos';
    if (z >= 156 && x >= 140 && x <= 238) return 'South Keys · Tiki Bay & Lighthouse';
    if (x >= 180 && x <= 196 && z > 66 && z < 162) return 'Overseas Keys Highway Bridge';
    if (z >= 96 && x >= 50 && x <= 122) return 'Vice Port · Container Docks';
    if (z >= 96 && x >= -130 && x <= 48) return 'Grassrivers · Gator Swamp';
    if (x < -94) return 'Escobar Intl · Runway & Hangar';
    if (x >= 176 && z >= -74 && z <= 74) {
      if (x > 218 && z > -36 && z < 12) return 'Starfish Island · Vercetti Mansion';
      if (x > 195 && x < 236 && z > 36) return 'Starfish Island · Malibu Club';
      return 'Starfish Island · Palm Estate';
    }
    if (x > 92 && x < 179 && z >= -62 && z <= -46) return 'North Causeway Sea Bridge';
    if (x > 92 && x < 179 && z >= 28 && z <= 44) return 'Keys Drawbridge · Sea Span';
    if (x > 102 && z > -36 && z < -8) return 'Del Perro Pier · Ferris Wheel';
    if (z >= 82 && x >= -78 && x <= 78) return 'Vice Skyline Expressway';
    if (z < -92) return 'Vicewood Hills · Skyline Ridge';
    if (x > 102) return 'Vice Bay · Atlantic Ocean';
    if (x > 65 && z > 36) return "Leonida Keys · Brian's Marina";
    if (x > 62) return 'Vice City · Ocean Drive';
    if (x < -34 && z < -34) return 'Leonida Penitentiary';
    if (z < -34) return 'Downtown · Pegassi Tower';
    if (x < -34 && z > -32 && z < 32) return 'Wynwood Neon Arts · Bazaar';
    if (z > 40 && x > -32 && x < 32) return 'Akhaada & Kirana Chowk';
    if (x < -34) return 'Little Cuba · Safehouse';
    return 'Vice Central Plaza';
  };

  const getSurfaceHeight = (x: number, z: number): number => {
    // Leaf Links Golf Island Timber Bridge (x in 122..146, z in -119..-109)
    if (x >= 122 && x <= 146 && z >= -119 && z <= -109) {
      return 0.65;
    }
    // North Sea Bridge (z=-54) & South Sea Bridge (z=36), x in 84..188
    if (x >= 84 && x <= 188 && ((z >= -60 && z <= -48) || (z >= 30 && z <= 42))) {
      if (x < 108) return ((x - 84) / 24) * 3.2;
      if (x <= 164) return 3.2;
      return ((188 - x) / 24) * 3.2;
    }
    // Overseas Keys Highway Bridge (x=182..194, z=62..166)
    if (x >= 182 && x <= 194 && z >= 62 && z <= 166) {
      if (z < 86) return ((z - 62) / 24) * 3.2;
      if (z <= 142) return 3.2;
      return ((166 - z) / 24) * 3.2;
    }
    // Elevated South Skyline Expressway Flyover (z=83..93, x=-76..76)
    if (x >= -76 && x <= 76 && z >= 83 && z <= 93) {
      if (x < -52) return ((x + 76) / 24) * 4.6;
      if (x <= 52) return 4.6;
      return ((76 - x) / 24) * 4.6;
    }
    // Grassrivers Wooden Boardwalk (x=-4..4, z=93..154 & x=-68..4, z=149..155)
    if ((Math.abs(x) <= 3.1 && z >= 93 && z <= 154) || (x >= -68 && x <= 3.1 && z >= 148.9 && z <= 155.1)) {
      return 0.45;
    }
    // Vicewood Hills Drivable Switchback & Lookout Deck (x in -76..76, z in -121..-102)
    if (x >= -76 && x <= 76 && z >= -121 && z <= -102) {
      const ax = Math.abs(x);
      if (ax <= 24) return 5.85;
      if (ax < 64) return ((64 - ax) / 40) * 5.85;
      return 0;
    }
    // Vicewood Express Tunnel Roadbed (z in -103.5..-92.5, x in -68..68)
    if (z >= -103.5 && z <= -92.5 && Math.abs(x) <= 68) {
      const ax = Math.abs(x);
      if (ax <= 48) return -2.12;
      return -2.12 * (1 - (ax - 48) / 20);
    }
    // Del Perro Ferris Pier, Brian's Marina Pier & South Keys Dock
    if (x > 94 && x <= 148 && z >= -27.5 && z <= -16.5) return 1.2;
    if (x > 94 && x <= 125 && z >= 52 && z <= 64) return 0.75;
    if (x >= 131 && x <= 147 && z >= 184 && z <= 192) return 0.72;
    // Chor Bazaar Fight Ring Canvas (y = 0.8) & Vice Bay Superyacht Main/Helipad Deck (y = 2.05)
    if (x >= -62.5 && x <= -53.5 && z >= 19.5 && z <= 28.5) return 0.8;
    if (x >= 235.5 && x <= 261.5 && z >= 111.5 && z <= 120.5) return 2.05;
    // Neon Stunt Ramps
    for (const r of stuntRamps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const halfW = r.width * 0.5;
      const halfL = r.length * 0.5;
      if (r.dir === 'pz' && Math.abs(dx) <= halfW && Math.abs(dz) <= halfL) {
        return ((dz + halfL) / r.length) * r.height;
      }
      if (r.dir === 'nz' && Math.abs(dx) <= halfW && Math.abs(dz) <= halfL) {
        return ((halfL - dz) / r.length) * r.height;
      }
      if (r.dir === 'px' && Math.abs(dz) <= halfW && Math.abs(dx) <= halfL) {
        return ((dx + halfL) / r.length) * r.height;
      }
    }
    return 0;
  };

  const nightPointLights: Array<{ light: THREE.PointLight; baseIntensity: number }> = [];
  const addNightPool = (lx: number, ly: number, lz: number, colorHex: number, dist: number, baseIntensity: number) => {
    const pt = new THREE.PointLight(colorHex, 0, dist, 1.5);
    pt.position.set(lx, ly, lz);
    scene.add(pt);
    nightPointLights.push({ light: pt, baseIntensity });
  };
  addNightPool(72, 6, -19, 0x22d3ee, 40, 7); // Ocean Drive Neon Cyan Hotel
  addNightPool(72, 6, 19, 0xf43f5e, 40, 7); // Ocean Drive Neon Pink Hotel
  addNightPool(0, 6, 46, 0xfbbf24, 36, 6); // Akhaada & Kirana Chowk Festive Warm Lights
  addNightPool(128, 14, -22, 0x22d3ee, 44, 8); // Del Perro Ferris Wheel Glow
  addNightPool(0, 8, -44, 0xf43f5e, 38, 5.5); // Pegassi Tower Entrance Glow
  addNightPool(226, 7, -14, 0xfbbf24, 42, 6.5); // Starfish Vercetti Mansion Warm Pool
  addNightPool(214, 7, 45, 0xf43f5e, 40, 7); // Malibu Club Neon Entrance
  addNightPool(50, 5.5, 38, 0x22d3ee, 32, 6); // Pay 'n' Spray Neon Arch
  addNightPool(76, 6, -64, 0xfacc15, 32, 6); // Vice Sprint Race Start Arch
  addNightPool(-94, 5.5, -64, 0x22d3ee, 30, 5.5); // Sunshine Autos Showroom Glow
  addNightPool(104, 6.5, -92, 0xf43f5e, 34, 6); // North Point Vice Mall Glow

  const celestialMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0, fog: false });
  const celestialOrb = new THREE.Mesh(new THREE.SphereGeometry(14, 18, 16), celestialMat);
  celestialOrb.position.set(220, 72, -80);
  scene.add(celestialOrb);

  // Part 4 + Part 6 + Vice Mall: Underground Enterable Interiors Studio (y = -40)
  const malibuInterior = createMalibuClubInterior(textures);
  malibuInterior.group.position.set(0, -40, 0);
  scene.add(malibuInterior.group);

  const bankInterior = createBankVaultInterior(textures);
  bankInterior.group.position.set(60, -40, 0);
  scene.add(bankInterior.group);

  const mansionInterior = createMansionInterior(textures);
  mansionInterior.group.position.set(-60, -40, 0);
  scene.add(mansionInterior.group);

  const gatorBarInterior = createGatorBarInterior(textures);
  gatorBarInterior.position.set(120, -40, 0);
  scene.add(gatorBarInterior);

  const airportTerminalInterior = createAirportTerminalInterior(textures);
  airportTerminalInterior.position.set(-120, -40, 0);
  scene.add(airportTerminalInterior);

  const viceMallInterior = createViceMallInterior(textures);
  viceMallInterior.position.set(-180, -40, 0);
  scene.add(viceMallInterior);

  const interiorColliders: Record<Exclude<InteriorId, null>, ColliderBox[]> = {
    malibu: [
      { minX: -5.2, maxX: 5.2, minZ: -11.2, maxZ: -6.8, label: 'DJ Stage' },
      { minX: 8.3, maxX: 13.5, minZ: -6.6, maxZ: 4.5, label: 'Cocktail Bar' },
      { minX: -13.5, maxX: -9.2, minZ: -6.5, maxZ: 6.5, label: 'VIP Booths' },
    ],
    bank: [
      { minX: 48.8, maxX: 50.8, minZ: -4.5, maxZ: 7.5, label: 'Teller Counter' },
      { minX: 52.4, maxX: 54.0, minZ: -4.3, maxZ: -2.7, label: 'Pillar' },
      { minX: 66.0, maxX: 67.6, minZ: -4.3, maxZ: -2.7, label: 'Pillar' },
      { minX: 52.4, maxX: 54.0, minZ: 3.7, maxZ: 5.3, label: 'Pillar' },
      { minX: 66.0, maxX: 67.6, minZ: 3.7, maxZ: 5.3, label: 'Pillar' },
    ],
    mansion: [
      { minX: -62.2, maxX: -57.8, minZ: -9.2, maxZ: -7.2, label: 'Executive Desk' },
      { minX: -50.6, maxX: -48.0, minZ: -2.6, maxZ: 5.6, label: 'Espresso Bar' },
      { minX: -72.8, maxX: -68.0, minZ: -1.0, maxZ: 5.0, label: 'VIP Lounge' },
      { minX: -68.2, maxX: -64.4, minZ: -7.2, maxZ: -2.0, label: 'West Staircase' },
      { minX: -55.6, maxX: -51.8, minZ: -7.2, maxZ: -2.0, label: 'East Staircase' },
    ],
    gator_bar: [
      { minX: 114.0, maxX: 121.6, minZ: -5.4, maxZ: -3.7, label: 'Bayou Bar Counter' },
      { minX: 122.5, maxX: 125.9, minZ: -0.1, maxZ: 2.1, label: 'Swamp Pool Table' },
    ],
    airport_terminal: [
      { minX: -129.4, maxX: -119.6, minZ: -7.2, maxZ: -5.2, label: 'Check-In Desk' },
      { minX: -117.6, maxX: -112.0, minZ: 1.5, maxZ: 6.1, label: 'Baggage Carousel' },
    ],
    vice_mall: [
      { minX: -195.8, maxX: -189.2, minZ: -9.8, maxZ: 7.5, label: 'West Mall Shops' },
      { minX: -170.8, maxX: -164.2, minZ: -9.8, maxZ: 7.5, label: 'East Mall Shops' },
      { minX: -182.8, maxX: -177.2, minZ: -2.8, maxZ: 2.8, label: 'Mall Atrium Fountain' },
    ],
  };

  const interiorSpots: Record<Exclude<InteriorId, null>, InteractiveSpot[]> = {
    malibu: [
      {
        id: 'spot_malibu_bar',
        kind: 'chai',
        name: 'Malibu Neon Bar',
        actionLabel: 'Tropical Mocktail ($30)',
        x: 7.2,
        z: -0.5,
        cost: 30,
        rewardRespect: 25,
        staminaBoost: 100,
      },
      {
        id: 'spot_malibu_casino',
        kind: 'casino',
        name: 'Malibu Teen Patti & Neon Slots Lounge',
        actionLabel: 'Play Teen Patti, Slots & Club Lounge',
        x: -6.8,
        z: -2.0,
        cost: 0,
        rewardRespect: 25,
        staminaBoost: 0,
      },
      {
        id: 'spot_malibu_dance',
        kind: 'dance',
        name: 'Malibu Neon Dance Floor',
        actionLabel: 'Dance Rhythm Challenge ($800)',
        x: 0,
        z: -1.5,
        cost: 0,
        rewardRespect: 150,
        staminaBoost: 0,
      },
      {
        id: 'spot_malibu_exit',
        kind: 'interior_exit',
        name: 'Malibu Club Exit',
        actionLabel: 'Exit to Starfish Street',
        x: 0,
        z: 10.6,
        cost: 0,
        rewardRespect: 0,
        staminaBoost: 0,
      },
    ],
    bank: [
      {
        id: 'spot_bank_vault',
        kind: 'heist',
        name: 'Titanium Vault Terminal',
        actionLabel: 'Crack Bank Vault ($18,500)',
        x: 63.4,
        z: -7.8,
        cost: 0,
        rewardRespect: 200,
        staminaBoost: 0,
      },
      {
        id: 'spot_bank_exit',
        kind: 'interior_exit',
        name: 'Reserve Bank Exit',
        actionLabel: 'Exit to Downtown Street',
        x: 60,
        z: 12.6,
        cost: 0,
        rewardRespect: 0,
        staminaBoost: 0,
      },
    ],
    mansion: [
      {
        id: 'spot_mansion_lounge',
        kind: 'mansion_lounge',
        name: 'Vercetti Espresso & Estate Safe',
        actionLabel: 'Espresso Recharge (+100 HP & Stamina)',
        x: -51.6,
        z: 1.5,
        cost: 0,
        rewardRespect: 30,
        staminaBoost: 100,
      },
      {
        id: 'spot_mansion_exit',
        kind: 'interior_exit',
        name: 'Vercetti Mansion Exit',
        actionLabel: 'Exit to Starfish Estate Steps',
        x: -60,
        z: 11.4,
        cost: 0,
        rewardRespect: 0,
        staminaBoost: 0,
      },
    ],
    gator_bar: [
      {
        id: 'spot_gator_drinks',
        kind: 'dhaba',
        name: 'Bayou Cold Brews & Gator Bites',
        actionLabel: 'Swamp Special ($25)',
        x: 117.8,
        z: -2.4,
        cost: 25,
        rewardRespect: 25,
        staminaBoost: 100,
      },
      {
        id: 'spot_gator_exit',
        kind: 'interior_exit',
        name: 'Gator Bar Exit',
        actionLabel: 'Exit to Grassrivers Dock',
        x: 120,
        z: 6.4,
        cost: 0,
        rewardRespect: 0,
        staminaBoost: 0,
      },
    ],
    airport_terminal: [
      {
        id: 'spot_airport_dutyfree',
        kind: 'medical',
        name: 'Duty-Free Pharmacy & Supplies',
        actionLabel: 'Buy Flight First-Aid Kit ($60)',
        x: -124.5,
        z: -4.2,
        cost: 60,
        rewardRespect: 25,
        staminaBoost: 100,
      },
      {
        id: 'spot_airport_exit',
        kind: 'interior_exit',
        name: 'Terminal Exit',
        actionLabel: 'Exit to Escobar Runway',
        x: -120,
        z: 8.4,
        cost: 0,
        rewardRespect: 0,
        staminaBoost: 0,
      },
    ],
    vice_mall: [
      {
        id: 'spot_mall_food',
        kind: 'dhaba',
        name: 'Mall Food Court & Smoothie Bar',
        actionLabel: 'Vice Burger Combo ($25)',
        x: -175.0,
        z: -4.5,
        cost: 25,
        rewardRespect: 25,
        staminaBoost: 100,
      },
      {
        id: 'spot_mall_arms',
        kind: 'arms',
        name: 'Bunch of Tools / Hardware Stall',
        actionLabel: 'Open Vice Armory Bench',
        x: -185.0,
        z: -4.5,
        cost: 0,
        rewardRespect: 20,
        staminaBoost: 0,
      },
      {
        id: 'spot_mall_casino',
        kind: 'casino',
        name: 'Vice Mall Arcade & Teen Patti Lounge',
        actionLabel: 'Play Teen Patti & Neon Slots',
        x: -180.0,
        z: -6.2,
        cost: 0,
        rewardRespect: 20,
        staminaBoost: 0,
      },
      {
        id: 'spot_mall_exit',
        kind: 'interior_exit',
        name: 'Vice Mall Main Entrance',
        actionLabel: 'Exit to North Point',
        x: -180,
        z: 10.6,
        cost: 0,
        rewardRespect: 0,
        staminaBoost: 0,
      },
    ],
  };

  return {
    colliders,
    vehicles,
    stashes,
    rampages,
    lootDrops,
    npcs,
    shopkeepers,
    spots,
    turfs,
    trafficSignals,
    destructibleProps,
    stuntRamps,
    speedTraps,
    policeRoadblocks,
    raceRivals,
    coastGuardBoat,
    properties,
    radarDish: escobarHub.radarDish,
    lighthouseBeacon: southKeysHub.beaconBeam,
    gpsDots,
    boats,
    oceanMesh,
    oceanDryMask,
    oceanMat,
    oceanFoamStrip,
    fountainWater,
    ferrisWheel: ferrisPier.wheel,
    sidewalkMat,
    roadMaterials,
    puddleMat,
    nightPointLights,
    celestialOrb,
    celestialMat,
    landmarks,
    chapters: CHAPTER_MISSIONS,
    hotelEmissiveMat,
    glassTowerMat,
    storeBulbMat,
    streetLampMat,
    missionBeaconGroup,
    waypointBeaconGroup,
    jobBeaconGroup,
    raceBeaconGroup,
    raceCheckpoints: RACE_CHECKPOINTS,
    boatRaceBeaconGroup,
    waterRaceCheckpoints: WATER_RACE_CHECKPOINTS,
    shootingRangeBooth: {
      x: 9.0,
      z: 55.5,
      targets: shootingRangeBooth.targets,
    },
    gasStations,
    alligators,
    marineLife,
    ziplines,
    malibuInterior,
    bankInterior,
    mansionInterior,
    gatorBarInterior,
    airportTerminalInterior,
    viceMallInterior,
    interiorColliders,
    interiorSpots,
    metroTrain: metro.trainGroup,
    treasureChest,
    getDistrictAt,
    getSurfaceHeight,
  };
}
