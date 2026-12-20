import * as THREE from 'three';
import {
  addModernIndianSkylineRing,
  createModernIndianGlassTower,
  createModernIndianLuxuryResidency,
  enhancePegassiTowerIndian,
} from './indianModernBuildings';
import {
  AlligatorRig,
  BankInteriorRig,
  CharacterRig,
  createAirportTerminalInterior,
  createAlligatorMesh,
  createArea69Complex,
  createAtmMachineMesh,
  createBankVaultInterior,
  createBasketballProp,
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
  createEscobarTowerAndHangar,
  createExplosiveBarrelMesh,
  createFerrisWheelPier,
  createFestiveBunting,
  createFestivalLanternCluster,
  createFireHydrant,
  createGarageProps,
  createGasStation,
  createGatorBarInterior,
  createGatorShack,
  createGolfClubhouse,
  createGroveStreetCulDeSac,
  createGullyCricketPitch,
  createGymBuilding,
  createHandItemMesh,
  createHighwayDhabaBuilding,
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
  createMountChiliadPeak,
  createMountainTunnelShell,
  createNpcCharacter,
  createPalmTree,
  createParkBench,
  createPayNSprayArch,
  createPegassiTower,
  createPenitentiaryComplex,
  createPoliceRoadblock,
  createRaceStartArch,
  createRailwayPhatakAndTrain,
  createRampageSkullMesh,
  createSchoolGateRing,
  createSeaBridge,
  createSharkMesh,
  createShootingRangeBooth,
  createSouthKeysLighthouseAndTiki,
  createSpeedboat,
  createSpeedCameraGantry,
  createSprayTagProp,
  createStrayCowMesh,
  createStreetBillboard,
  createStreetKiosk,
  createStreetLamp,
  createStuntRamp,
  createSunkenShipwreckWithChest,
  createSunshineAutosBuilding,
  createSuperyachtMesh,
  createTrafficCone,
  createTrafficSignalGantry,
  createTrailerRig,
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
  RailwayPhatakAndTrainRig,
  TrafficSignalRig,
  TrailerRig,
  VehicleRig,
  ZiplineRig,
} from './models';
import { ProceduralTextureSet } from './textures';
import {
  ChapterMissionDef,
  FinaleChoice,
  HornStyleId,
  InteractiveSpot,
  InteriorId,
  LandmarkInfo,
  LootPickupKind,
  NpcBehaviorArchetype,
  PropertyState,
  VehicleSpec,
  WeaponId,
} from './types';
import {
  RACE_CHECKPOINTS,
  WATER_RACE_CHECKPOINTS,
  VEHICLE_SPECS,
  CHAPTER_MISSIONS,
  FINALE_CHOICES,
  SPRAY_TAG_SPOTS,
} from './data';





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
  spoiler: boolean;
  truckArt: boolean;
  rimStyle: 'alloy' | 'gold' | 'matte_black' | 'chrome';
  suspensionMode: 'stock' | 'lowered' | 'lifted';
  windowTint: 'clear' | 'smoke' | 'limo';
  hornStyle: HornStyleId;
  hp: number;
  maxHp: number;
  fuel: number;
  maxFuel: number;
  suspY: number;
  suspVy: number;
  deformPitch: number;
  flipRoll: number;
  waterSinkProgress: number;
  headlightBroken: boolean;
  wrecked: boolean;
  wreckTimer: number;
  spawnX: number;
  spawnZ: number;
  spawnHeading: number;
  baseColor: number;
  dirtLevel?: number;
  hoodPopped?: number;
  trunkOpen?: boolean;
  trunkAngle?: number;
}

export interface WorldTurf {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  captured: boolean;
  wave: number;
  maxWaves: number;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
}

export interface WorldSprayTag {
  id: string;
  name: string;
  x: number;
  z: number;
  painted: boolean;
  rivalMesh: THREE.Mesh;
  groveMesh: THREE.Mesh;
}

export interface WorldBurglaryCrate {
  id: string;
  x: number;
  z: number;
  collected: boolean;
  mesh: THREE.Group;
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
  reactionState: 'none' | 'filming' | 'hands_up' | 'startled';
  reactionTimer: number;
  chatterCooldown: number;
  weapon: WeaponId;
  downedTimer: number;
  stunnedTimer?: number;
  attackCooldown: number;
  missionEnemy?: boolean;
  isAlly?: boolean;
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

export interface WorldTrailer {
  id: string;
  kind: 'kisan_trolley' | 'cargo_trailer';
  name: string;
  rig: TrailerRig;
  x: number;
  y: number;
  z: number;
  heading: number;
  attachedToVehicleId: string | null;
}

export interface BuiltWorld {
  colliders: ColliderBox[];
  vehicles: WorldVehicle[];
  trailers: WorldTrailer[];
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
  oceanWaveUniforms: { uTime: { value: number }; uAmp: { value: number } };
  oceanMat: THREE.MeshStandardMaterial;
  oceanFoamStrip: THREE.Mesh;
  fountainWater: THREE.Mesh;
  ferrisWheel: THREE.Group;
  sidewalkMat: THREE.MeshStandardMaterial;
  roadMaterials: THREE.MeshStandardMaterial[];
  puddleMat: THREE.MeshStandardMaterial;
  nightLightSpots: Array<{ x: number; y: number; z: number; colorHex: number; distance: number; baseIntensity: number }>;
  cullableProps: Array<{ obj: THREE.Object3D; x: number; z: number; maxDistSq: number }>;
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
  expressRail: RailwayPhatakAndTrainRig;
  festivalLanternCluster: {
    group: THREE.Group;
    lanterns: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; baseY: number; phase: number }>;
  };
  strayCows: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; phase: number }>;
  treasureChest: { x: number; z: number; collected: boolean; mesh: THREE.Group };
  indiaGateFlame: THREE.Mesh;
  wavingFlags: Array<{ cloth: THREE.Group; phase: number }>;
  soaringBirds: Array<{
    group: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    cx: number;
    cz: number;
    radius: number;
    baseY: number;
    speed: number;
    phase: number;
  }>;
  diyaMeshes: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }>;
  area69RadarDish: THREE.Group;
  sprayTags: WorldSprayTag[];
  burglaryCrates: WorldBurglaryCrate[];
  schoolGateRing: THREE.Group;
  basketballProp: THREE.Group;
  benches: Array<{ x: number; z: number; heading: number; propId: string }>;
  carWashRollers: THREE.Object3D[];
  portCranes: THREE.Group[];
  getDistrictAt: (x: number, z: number) => string;
  getSurfaceHeight: (x: number, z: number) => number;
  queryColliders: (x: number, z: number, radius: number) => ColliderBox[];
}

export {
  RACE_CHECKPOINTS,
  WATER_RACE_CHECKPOINTS,
  VEHICLE_SPECS,
  CHAPTER_MISSIONS,
  FINALE_CHOICES,
} from './data';







export function buildLeonidaWorld(
  scene: THREE.Object3D,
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
  const cullableProps: Array<{ obj: THREE.Object3D; x: number; z: number; maxDistSq: number }> = [];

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

  // 1. Mainland & Beach Terrain (sculpted so eastern Atlantic ocean & Grassrivers swamp dip cleanly into deep seabed!)
  const mainlandGeo = new THREE.PlaneGeometry(900, 900, 90, 90);
  const mlPos = mainlandGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < mlPos.count; i++) {
    const wx = mlPos.getX(i);
    const wz = -mlPos.getY(i);
    const inSwamp = wx >= -124 && wx <= 42 && wz >= 99 && wz <= 207;
    if (inSwamp) {
      mlPos.setZ(i, -1.95);
    } else if (wx > 98.5) {
      const t = Math.min(1, (wx - 98.5) / 8.0);
      mlPos.setZ(i, -1.95 * t);
    }
  }
  mlPos.needsUpdate = true;
  mainlandGeo.computeVertexNormals();
  const mainland = new THREE.Mesh(
    mainlandGeo,
    new THREE.MeshStandardMaterial({
      map: textures.beachSand,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  mainland.rotation.x = -Math.PI / 2;
  mainland.position.y = -0.2;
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

  // 2. Atlantic Turquoise Ocean + Land-Masked GPU Vertex Waves & Sunlit Crest Highlights
  const oceanGeo = new THREE.PlaneGeometry(760, 1000, 60, 76);
  const oceanPos = oceanGeo.attributes.position as THREE.BufferAttribute;
  const oceanDryMaskAttr = new Float32Array(oceanPos.count);
  for (let i = 0; i < oceanPos.count; i++) {
    const wx = 380 + oceanPos.getX(i);
    const wz = -oceanPos.getY(i);
    const onDryLand =
      (wx < 98.5 && wz > -126 && wz < 98) || // Mainland & Vicewood
      (wx < 98.5 && wz <= -126) || // North Vicewood & Chiliad hills
      (wx < 45 && wz >= 97 && wz <= 212) || // Grassrivers Bayou (uses dedicated swampWater)
      (wx >= 86 && wx <= 130 && wz >= -128 && wz <= -78) || // North Point Mall
      (wx >= 138 && wx <= 208 && wz >= -150 && wz <= -84) || // Leaf Links Golf Island
      (wx >= 48 && wx <= 122 && wz >= 92 && wz <= 166) || // Vice Port Terminal
      (wx >= 174 && wx <= 282 && wz >= -76 && wz <= 76) || // Starfish Island
      (wx >= 140 && wx <= 238 && wz >= 154 && wz <= 218); // South Keys Island
    if (onDryLand) {
      oceanDryMaskAttr[i] = 1;
      oceanPos.setZ(i, -1.65);
    }
  }
  oceanGeo.setAttribute('aDryMask', new THREE.BufferAttribute(oceanDryMaskAttr, 1));
  oceanPos.needsUpdate = true;
  oceanGeo.computeVertexNormals();

  const oceanWaveUniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.14 },
  };
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    map: textures.oceanWater,
    normalMap: textures.oceanNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    emissive: 0x0369a1,
    emissiveIntensity: 0.22,
    roughness: 0.1,
    metalness: 0.45,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.9,
  });
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanWaveUniforms.uTime;
    shader.uniforms.uAmp = oceanWaveUniforms.uAmp;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aDryMask;
        uniform float uTime;
        uniform float uAmp;
        varying float vWaveCrest;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vWaveCrest = 0.0;
        if (aDryMask > 0.5) {
          transformed.z = -1.65;
        } else {
          float wave = sin(transformed.x * 0.08 + uTime) * uAmp + cos(transformed.y * 0.065 + uTime * 0.85) * (uAmp * 0.72);
          transformed.z = min(0.24, wave);
          vWaveCrest = clamp((wave / max(0.05, uAmp)) * 0.5 + 0.5, 0.0, 1.0);
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vWaveCrest;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 deepWater = vec3(0.02, 0.25, 0.44);
        vec3 crestTurquoise = vec3(0.14, 0.72, 0.88);
        vec3 foamTint = vec3(0.82, 0.95, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb * 0.65 + deepWater * 0.35, crestTurquoise, smoothstep(0.35, 0.85, vWaveCrest) * 0.55);
        diffuseColor.rgb = mix(diffuseColor.rgb, foamTint, smoothstep(0.86, 1.0, vWaveCrest) * 0.35);`,
      );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(380, -0.22, 0);
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  const oceanFoamStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 210),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  );
  oceanFoamStrip.rotation.x = -Math.PI / 2;
  oceanFoamStrip.position.set(101.4, -0.15, 0);
  scene.add(oceanFoamStrip);

  // 3. Realistic PBR Road Grid + Deduplicated Material Cache + Curbs + Intersections
  const roadMaterials: THREE.MeshStandardMaterial[] = [];
  const roadMatByRep = new Map<number, THREE.MeshStandardMaterial>();
  const getRoadMat = (repY: number) => {
    const cached = roadMatByRep.get(repY);
    if (cached) return cached;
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
      roughness: 0.64,
      metalness: 0.16,
      envMapIntensity: 1.18,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    roadMatByRep.set(repY, mat);
    roadMaterials.push(mat);
    return mat;
  };
  const makeRoad = (x: number, z: number, len: number, width: number, horizontal: boolean) => {
    const repY = Math.max(1, Math.round(len / 14));
    const mat = getRoadMat(repY);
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
  const swampWaterMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    normalMap: textures.oceanNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    emissive: 0x042f2e,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.42,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.9,
  });
  const swampWater = new THREE.Mesh(new THREE.PlaneGeometry(168, 114), swampWaterMat);
  swampWater.rotation.x = -Math.PI / 2;
  swampWater.position.set(-42, -0.24, 154);
  swampWater.receiveShadow = true;
  scene.add(swampWater);

  const marshDirtMat = new THREE.MeshStandardMaterial({
    color: 0x4d412c,
    normalMap: textures.grassNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.94,
  });
  const marshMossMat = new THREE.MeshStandardMaterial({
    color: 0x3f5e36,
    map: textures.parkGrass,
    normalMap: textures.grassNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.92,
  });
  for (const [mx, mz, mw, md] of [
    [-68, 152, 26, 28],
    [-18, 174, 28, 24],
    [22, 134, 22, 22],
  ]) {
    const baseIslet = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.44, 16), marshDirtMat);
    baseIslet.scale.set(mw, 1, md);
    baseIslet.position.set(mx, -0.02, mz);
    baseIslet.receiveShadow = true;
    const mossCap = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.45, 0.16, 14), marshMossMat);
    mossCap.scale.set(mw, 1, md);
    mossCap.position.set(mx, 0.14, mz);
    mossCap.receiveShadow = true;
    scene.add(baseIslet, mossCap);
  }

  // Wooden Boardwalk connecting South Mainland (0, 93) -> Grassrivers Gator Shack (-68, 152)
  const boardwalkMat = new THREE.MeshStandardMaterial({
    map: textures.woodDeck,
    normalMap: textures.woodDeckNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.86,
  });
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
    cullableProps.push({ obj: cypress, x: cx, z: cz, maxDistSq: 195 * 195 });
    colliders.push({ minX: cx - 0.85, maxX: cx + 0.85, minZ: cz - 0.85, maxZ: cz + 0.85, label: 'Cypress Tree' });
  }

  // GTA 6 Map Expansion: Vice Port Container Terminal & Harbor Cranes (x = 52..118, z = 96..162)
  const portSlab = new THREE.Mesh(new THREE.BoxGeometry(66, 0.4, 66), sidewalkMat);
  portSlab.position.set(85, -0.2, 129);
  portSlab.receiveShadow = true;
  scene.add(portSlab);
  makeRoad(76, 124, 68, 14, false); // Ocean Drive South Port Extension
  makeRoad(96, 134, 40, 12, true); // Pier Crane Loading Lane

  const portCranes: THREE.Group[] = [];
  for (const [px, pz, col] of [
    [106, 114, 0xe11d48],
    [106, 148, 0xf59e0b],
  ]) {
    const crane = createVicePortCrane(col);
    crane.position.set(px, 0, pz);
    crane.rotation.y = -Math.PI / 2;
    scene.add(crane);
    portCranes.push(crane);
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
  const containerFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.68 });
  const containerBarMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.85 });
  const containerMats = containerColors.map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        normalMap: textures.corrugatedNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.5,
        metalness: 0.42,
      }),
  );
  containerStacks.forEach(([bx, bz, tiers, rot], idx) => {
    for (let t = 0; t < tiers; t++) {
      const cw = rot ? 7.2 : 3.2;
      const cd = rot ? 3.2 : 7.2;
      const cy = 1.4 + t * 2.82;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(cw, 2.8, cd),
        containerMats[(idx + t) % containerMats.length],
      );
      box.position.set(bx, cy, bz);
      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);
      // Corner steel casting posts & top/bottom rails
      const hxw = cw * 0.5 - 0.1;
      const hzd = cd * 0.5 - 0.1;
      for (const sx of [-hxw, hxw]) {
        for (const sz of [-hzd, hzd]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.84, 0.24), containerFrameMat);
          post.position.set(bx + sx, cy, bz + sz);
          scene.add(post);
        }
      }
      // Vertical steel locking bars on front cargo door
      for (const off of [-0.55, 0.55]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.45, 6), containerBarMat);
        if (rot) bar.position.set(bx + cw * 0.5 + 0.04, cy, bz + off);
        else bar.position.set(bx + off, cy, bz + cd * 0.5 + 0.04);
        scene.add(bar);
      }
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
    cullableProps.push({ obj: p, x: kx, z: kz, maxDistSq: 225 * 225 });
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
  const muralFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.78 });
  for (const [mx, mz, col, label] of [
    [-66.5, -14, 0xf43f5e, 'WYNWOOD ART'],
    [-66.5, 14, 0x22d3ee, 'NEON DISTRICT'],
    [-46.5, -12, 0xa855f7, 'VICE CULTURE'],
    [-46.5, 12, 0xfacc15, 'STREET STUDIO'],
  ] as Array<[number, number, number, string]>) {
    const muralGroup = new THREE.Group();
    muralGroup.position.set(mx, 2.5, mz);
    const backing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.35, 3.6), muralFrameMat);
    const hexStr = `#${col.toString(16).padStart(6, '0')}`;
    const artTex = textures.createShopSignTexture(label, 'LEONIDA WALLS', '#0f172a', hexStr);
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 3.8, 3.1),
      new THREE.MeshStandardMaterial({ map: artTex, emissiveMap: artTex, emissive: col, emissiveIntensity: 0.65, roughness: 0.25 }),
    );
    const neonMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.5, roughness: 0.15 });
    for (const sy of [-2.08, 2.08]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.65, 8), neonMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0.14, sy, 0);
      muralGroup.add(tube);
    }
    muralGroup.add(backing, face);
    scene.add(muralGroup);
  }

  // Bharat NH Expressway Overhead Highway Sign Gantries
  const gantrySpecs: Array<[number, number, number, number, string, string]> = [
    [-38, 0, -76, Math.PI / 2, 'NH-44 DELHI · KASHMIR', 'TAJ EXPRESSWAY · CHANDIGARH'],
    [-95, 0, 38, Math.PI / 2, 'IGI INTL AIRPORT · BENGALURU', 'RUNWAY · TEJAS HANGAR'],
    [76, 0, 88, 0, 'GUJARAT PORT · STATUE OF UNITY', 'KERALA BACKWATERS · SOUTH'],
    [188, 0, 66, 0, 'KONKAN COASTAL EXPRESSWAY', 'GOA · HYDERABAD · ANDAMAN'],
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
    new THREE.MeshStandardMaterial({
      map: textures.parkGrass,
      normalMap: textures.grassNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.86,
    }),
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
  const pennantShape = new THREE.Shape();
  pennantShape.moveTo(0, -0.26);
  pennantShape.quadraticCurveTo(0.48, -0.18, 0.96, 0.02);
  pennantShape.quadraticCurveTo(0.48, 0.22, 0, 0.28);
  pennantShape.closePath();
  const flagBanner = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pennantShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }),
  );
  flagBanner.position.set(190.02, 2.52, -106.015);
  scene.add(puttingGreen, flagPole, flagBanner);

  for (const [gx, gz] of [
    [148, -140], [186, -138], [198, -124], [196, -94], [152, -96],
  ]) {
    const p = createPalmTree(textures, 0.94);
    p.position.set(gx, 0, gz);
    scene.add(p);
    cullableProps.push({ obj: p, x: gx, z: gz, maxDistSq: 225 * 225 });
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
  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.06,
    metalness: 0.88,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const makeOrganicPuddleGeo = (seed: number): THREE.ShapeGeometry => {
    const pts: THREE.Vector2[] = [];
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r =
        0.78 +
        0.16 * Math.sin(a * 2 + seed * 1.7) +
        0.11 * Math.cos(a * 3 - seed * 2.3) +
        0.07 * Math.sin(a * 5 + seed * 0.9);
      pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    const shape = new THREE.Shape(pts);
    const geo = new THREE.ShapeGeometry(shape, 12);
    geo.rotateX(-Math.PI / 2);
    return geo;
  };
  const puddleGeos = [0, 1, 2, 3].map((s) => makeOrganicPuddleGeo(s + 1.3));
  const puddleSpots: Array<[number, number, number, number, number]> = [
    [77, 14, 2.9, 2.1, 0.4],
    [75, 48, 3.5, 2.0, -0.35],
    [38, 37, 3.0, 2.0, 0.7],
    [-38, 37, 3.1, 2.1, -0.5],
    [-38, -38, 3.2, 2.3, 0.25],
    [38, -38, 3.4, 1.9, 1.1],
    [-76, 10, 3.0, 2.2, -0.8],
    [12, -38, 2.7, 1.8, 0.15],
  ];
  for (let i = 0; i < puddleSpots.length; i++) {
    const [px, pz, sx, sz, ry] = puddleSpots[i];
    const puddle = new THREE.Mesh(puddleGeos[i % puddleGeos.length], puddleMat);
    puddle.scale.set(sx, 1, sz);
    puddle.rotation.y = ry;
    puddle.position.set(px, 0.052, pz);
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
    [-38, -76],
    [38, -76],
    [-38, 76],
    [38, 76],
    [-76, -76],
    [76, -76],
    [-76, 76],
    [76, 76],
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
    [-76, -38],
    [-76, 38],
    [0, -38],
    [0, 38],
    [-38, -76],
    [38, -76],
    [-38, 76],
    [38, 76],
    [-76, -76],
    [76, -76],
    [-76, 76],
    [76, 76],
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
    new THREE.MeshStandardMaterial({
      map: textures.parkGrass,
      normalMap: textures.grassNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.88,
    }),
  );
  centralPark.rotation.x = -Math.PI / 2;
  centralPark.position.set(0, 0.032, 0);
  centralPark.receiveShadow = true;
  scene.add(centralPark);

  const parkPathMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkTile,
    normalMap: textures.sidewalkNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.78,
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
  const benches: Array<{ x: number; z: number; heading: number; propId: string }> = [];
  for (const [bx, bz, brot] of benchConfigs) {
    const bench = createParkBench();
    bench.position.set(bx, 0.04, bz);
    bench.rotation.y = brot;
    scene.add(bench);
    const propId = `prop_bench_${destructibleProps.length}`;
    benches.push({ x: bx, z: bz, heading: brot, propId });
    destructibleProps.push({
      id: propId,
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

  const hedgeMats = [
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x228b4d, roughness: 0.78 }),
  ];
  const planterStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd6cfc4,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.74,
  });
  const mulchMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.96 });
  const bloomMats = [
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.55 }),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.55 }),
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.55 }),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 }),
  ];
  const planterProfile = [
    new THREE.Vector2(1.12, 0),
    new THREE.Vector2(1.38, 0),
    new THREE.Vector2(1.42, 0.24),
    new THREE.Vector2(1.48, 0.34),
    new THREE.Vector2(1.36, 0.4),
    new THREE.Vector2(1.14, 0.36),
    new THREE.Vector2(1.1, 0.16),
  ];
  const planterGeo = new THREE.LatheGeometry(planterProfile, 20);
  const shrubCoords: Array<[number, number]> = [
    [-14, -14], [14, -14], [-14, 14], [14, 14],
    [-9.5, 9.5], [9.5, 9.5], [-9.5, -9.5], [9.5, -9.5],
  ];
  shrubCoords.forEach(([hx, hz], idx) => {
    const bed = new THREE.Group();
    bed.position.set(hx, 0.03, hz);
    const rim = new THREE.Mesh(planterGeo, planterStoneMat);
    rim.castShadow = true;
    rim.receiveShadow = true;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.28, 16), mulchMat);
    soil.position.y = 0.14;
    bed.add(rim, soil);
    // Layered organic multi-lobe flowering bush
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.78, 0, 0.72],
      [0.54, 0.56, 0.26, 0.5],
      [-0.52, 0.58, 0.22, 0.48],
      [0.14, 0.56, -0.52, 0.48],
      [-0.3, 0.54, -0.44, 0.44],
      [0.08, 1.12, -0.05, 0.42],
    ];
    puffs.forEach(([px, py, pz, pr], pi) => {
      const lobe = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 1), hedgeMats[(idx + pi) % hedgeMats.length]);
      lobe.position.set(px, py, pz);
      lobe.scale.set(1.12, 0.84 + (pi % 2) * 0.14, 1.06);
      lobe.rotation.set(pi * 0.4, idx * 0.7 + pi, pi * 0.2);
      lobe.castShadow = true;
      bed.add(lobe);
    });
    const bMat = bloomMats[idx % bloomMats.length];
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2 + idx * 0.5;
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), bMat);
      fl.position.set(Math.cos(a) * (0.52 + (f % 2) * 0.24), 0.72 + (f % 3) * 0.16, Math.sin(a) * (0.52 + (f % 2) * 0.24));
      bed.add(fl);
    }
    scene.add(bed);
    colliders.push({ minX: hx - 1.45, maxX: hx + 1.45, minZ: hz - 1.45, maxZ: hz + 1.45, label: 'Park Planter' });
  });

  // Central Fountain Monument — Sculpted LatheGeometry Multi-Tier Marble Basin & Bronze Finial
  const fountainStoneMat = new THREE.MeshStandardMaterial({
    color: 0xe9e3d9,
    normalMap: textures.concreteWallNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.42,
    metalness: 0.06,
  });
  const fountainBronzeMat = new THREE.MeshStandardMaterial({ color: 0x92623a, roughness: 0.3, metalness: 0.86 });
  const basinProfile = [
    new THREE.Vector2(4.65, 0),
    new THREE.Vector2(6.05, 0),
    new THREE.Vector2(6.05, 0.26),
    new THREE.Vector2(5.65, 0.34),
    new THREE.Vector2(5.48, 0.88),
    new THREE.Vector2(5.78, 1.04),
    new THREE.Vector2(5.78, 1.2),
    new THREE.Vector2(4.92, 1.2),
    new THREE.Vector2(4.78, 0.92),
    new THREE.Vector2(4.72, 0.25),
    new THREE.Vector2(0.01, 0.25),
  ];
  const fountainBase = new THREE.Mesh(new THREE.LatheGeometry(basinProfile, 36), fountainStoneMat);
  fountainBase.castShadow = true;
  fountainBase.receiveShadow = true;
  const fountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(4.86, 4.86, 0.14, 32),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
      normalMap: textures.oceanNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.08,
      metalness: 0.65,
    }),
  );
  fountainWater.position.set(0, 0.96, 0);
  const spireProfile = [
    new THREE.Vector2(0.01, 0.25),
    new THREE.Vector2(1.45, 0.25),
    new THREE.Vector2(1.25, 0.72),
    new THREE.Vector2(0.72, 1.15),
    new THREE.Vector2(0.95, 1.52),
    new THREE.Vector2(0.58, 1.98),
    new THREE.Vector2(0.76, 2.28),
    new THREE.Vector2(2.35, 2.55),
    new THREE.Vector2(2.48, 2.82),
    new THREE.Vector2(2.12, 2.82),
    new THREE.Vector2(1.75, 2.58),
    new THREE.Vector2(0.42, 2.58),
    new THREE.Vector2(0.52, 3.25),
    new THREE.Vector2(1.28, 3.55),
    new THREE.Vector2(1.36, 3.74),
    new THREE.Vector2(1.05, 3.74),
    new THREE.Vector2(0.28, 3.62),
    new THREE.Vector2(0.18, 4.18),
    new THREE.Vector2(0.01, 4.35),
  ];
  const fountainSpire = new THREE.Mesh(new THREE.LatheGeometry(spireProfile, 28), fountainStoneMat);
  fountainSpire.castShadow = true;
  const upperWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.08, 2.08, 0.08, 24),
    fountainWater.material,
  );
  upperWater.position.y = 2.72;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), fountainBronzeMat);
  finial.position.y = 4.42;
  scene.add(fountainBase, fountainWater, fountainSpire, upperWater, finial);
  colliders.push({ minX: -6, maxX: 6, minZ: -6, maxZ: 6, label: 'Vice Plaza Fountain' });

  // 4. Downtown & Bharat Icon / Pegassi Tower (North Center: 0, 0, -57)
  const pegassiTower = createPegassiTower(textures, glassTowerMat);
  enhancePegassiTowerIndian(pegassiTower, textures);
  pegassiTower.position.set(0, 0, -57);
  scene.add(pegassiTower);
  colliders.push({ minX: -12, maxX: 12, minZ: -69, maxZ: -45, label: 'Pegassi Tower' });

  // Surrounding Modern Contemporary Indian Glass Skyscrapers (Cyber City / BKC / Bengaluru Style)
  const towerSpots: Array<[number, number, number, number, number, number, number]> = [
    [-22, -57, 14, 14, 38, 0x22d3ee, 0],
    [22, -57, 14, 14, 42, 0xf97316, 1],
    [57, -57, 15, 15, 36, 0xfbbf24, 2],
  ];
  for (const [tx, tz, tw, td, th, neonHex, styleIdx] of towerSpots) {
    const tGroup = createModernIndianGlassTower(tw, td, th, neonHex, styleIdx, textures, glassTowerMat);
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

  // 5. Modern Indian Luxury Residencies (East Strip — staggered glass balconies & teakwood louvers)
  const hotelSpecs = [
    { x: 57, z: -19, w: 14, d: 16, h: 18, neon: 0x38bdf8, style: 0 },
    { x: 57, z: 19, w: 14, d: 16, h: 15, neon: 0xf97316, style: 1 },
    { x: 57, z: 57, w: 14, d: 14, h: 14, neon: 0xfbbf24, style: 2 },
  ];
  for (const h of hotelSpecs) {
    const hotel = createModernIndianLuxuryResidency(h.w, h.d, h.h, h.neon, h.style, textures, hotelEmissiveMat);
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
    actionLabel: 'Enter Iron Gym (All Machines)',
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

  // South-West Modern Indian Safehouse Builder Floor + Interactive Entrance
  const safehouseBlock = createModernIndianLuxuryResidency(14, 14, 10.5, 0x10b981, 3, textures, hotelEmissiveMat);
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

  // Animated spinning foam car-wash brushes mounted under the Pay 'n' Spray gantry
  const carWashGroup = new THREE.Group();
  carWashGroup.position.set(50, 0, 38);
  carWashGroup.rotation.y = Math.PI / 2;
  const carWashRollers: THREE.Object3D[] = [];
  const rollerCyanMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.72, metalness: 0.08 });
  const rollerPinkMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.72, metalness: 0.08 });
  const rollerCoreMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.65 });
  const bristleRingGeo = new THREE.CylinderGeometry(0.68, 0.62, 0.36, 10);
  const vertCoreGeo = new THREE.CylinderGeometry(0.14, 0.14, 3.85, 8);
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const sx = sideIdx === 0 ? -4.35 : 4.35;
    const roller = new THREE.Group();
    roller.position.set(sx, 2.25, 0.45);
    roller.add(new THREE.Mesh(vertCoreGeo, rollerCoreMat));
    for (let r = 0; r < 6; r++) {
      const seg = new THREE.Mesh(bristleRingGeo, (r + sideIdx) % 2 === 0 ? rollerCyanMat : rollerPinkMat);
      seg.position.y = -1.25 + r * 0.5;
      seg.rotation.y = r * 0.45;
      roller.add(seg);
    }
    carWashGroup.add(roller);
    carWashRollers.push(roller);
  }
  const topRoller = new THREE.Group();
  topRoller.position.set(0, 3.92, -0.45);
  const topCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.6, 8), rollerCoreMat);
  topCore.rotation.z = Math.PI / 2;
  topRoller.add(topCore);
  for (let r = 0; r < 8; r++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.68, 10), r % 2 === 0 ? rollerPinkMat : rollerCyanMat);
    seg.rotation.z = Math.PI / 2;
    seg.position.x = -3.0 + r * 0.86;
    seg.rotation.x = r * 0.4;
    topRoller.add(seg);
  }
  carWashGroup.add(topRoller);
  carWashRollers.push(topRoller);
  scene.add(carWashGroup);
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
    cullableProps.push({ obj: palm, x: px, z: pz, maxDistSq: 225 * 225 });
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
    } = {},
  ) => {
    const spec = VEHICLE_SPECS[specKey];
    const rig = createVehicleMesh(spec, textures, false);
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
      spoiler: spec.kind === 'pegassi' || spec.kind === 'cheetah',
      truckArt: false,
      rimStyle: 'alloy',
      suspensionMode: 'stock',
      windowTint: 'clear',
      hornStyle: 'stock',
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
      flipRoll: 0,
      waterSinkProgress: 0,
      headlightBroken: false,
      spawnX: x,
      spawnZ: z,
      spawnHeading: heading,
      baseColor: rig.paintMat.color.getHex(),
    });
  };

  // Hero Parked Rides + Sports Bikes + Auto-Rickshaws + Speedboat + Flyable Helicopters + Vice City Specials
  spawnVehicle('plaza_pegassi', 'pegassi', 14, 32, -Math.PI / 2);
  spawnVehicle('plaza_cabrio', 'convertible', -14, 32, Math.PI / 2);
  spawnVehicle('plaza_bike', 'bike', -6, 32, 0);
  spawnVehicle('ocean_bike', 'bike', 81, -8, 0);
  spawnVehicle('plaza_rickshaw', 'rickshaw', 8, 32, 0);
  spawnVehicle('kirana_rickshaw', 'rickshaw', 25, 43, -Math.PI / 2);
  spawnVehicle('keys_truck', 'truck', 58, 44, 0);
  spawnVehicle('ocean_pegassi', 'pegassi', 81, 14, 0);
  spawnVehicle('prison_truck', 'truck', -52, -38, Math.PI / 2);
  spawnVehicle('downtown_patrol', 'patrol', 38, -28, Math.PI);
  spawnVehicle('marina_boat', 'boat', 118, 46, 0.25);
  spawnVehicle('marina_jetski', 'jetski', 114, 65, 0.35);
  spawnVehicle('bay_jetski', 'jetski', 162, 22, -Math.PI / 2);
  spawnVehicle('downtown_chopper', 'helicopter', 28, -44, Math.PI);
  spawnVehicle('beach_chopper', 'helicopter', 97, -44, -Math.PI / 2);
  spawnVehicle('escobar_seaplane', 'seaplane', -108, 14, Math.PI / 2);
  spawnVehicle('bay_seaplane', 'seaplane', 146, -24, Math.PI / 2);
  spawnVehicle('airboat_swamp', 'airboat', -18, 126, Math.PI);
  spawnVehicle('airboat_gator', 'airboat', -50, 174, Math.PI / 2);
  spawnVehicle('vice_cheetah', 'cheetah', 72, -48, 0);
  spawnVehicle('medical_ambulance', 'ambulance', -43, 28, Math.PI);
  spawnVehicle('vice_firetruck', 'firetruck', -28, 44, Math.PI / 2);
  spawnVehicle('army_rhino_tank', 'rhino', -118, -32, Math.PI / 2);
  spawnVehicle('ocean_pizza_boy', 'pizza_boy', 66, 18, 0);
  spawnVehicle('plaza_pizza_boy', 'pizza_boy', 24, 34, -Math.PI / 2);
  spawnVehicle('golf_caddy_1', 'golf_caddy', 162, -120, 0);
  spawnVehicle('golf_caddy_2', 'golf_caddy', 172, -112, -Math.PI / 2);

  // Part 2: Starfish Island Fleet + Vice Port + South Keys Fleet
  spawnVehicle('starfish_pegassi', 'pegassi', 222, -20, -Math.PI / 2);
  spawnVehicle('starfish_cabrio', 'convertible', 202, 42, Math.PI);
  spawnVehicle('starfish_bike', 'bike', 225, 42, Math.PI);
  spawnVehicle('starfish_chopper', 'helicopter', 254, 16, -Math.PI / 2);
  spawnVehicle('starfish_boat', 'boat', 162, 10, -Math.PI / 2);
  spawnVehicle('port_truck', 'truck', 84, 144, 0);
  spawnVehicle('keys_cabrio', 'convertible', 198, 193, -Math.PI / 2);
  spawnVehicle('keys_boat', 'boat', 132, 184, -Math.PI / 2);
  spawnVehicle('keys_jetski', 'jetski', 140, 198, -Math.PI / 2);

  // 6 New Special Vehicles: Tejas Jet, Submarine, Monster Truck, Mafia Scorpio SUV, Desi Highway Truck, Superbike
  spawnVehicle('escobar_fighter_jet', 'fighter_jet', -108, -12, Math.PI / 2);
  spawnVehicle('marina_submarine', 'submarine', 124, 66, Math.PI / 2);
  spawnVehicle('north_monster_truck', 'monster_truck', -54, -72, 0);
  spawnVehicle('starfish_mafia_suv', 'mafia_suv', 212, -26, -Math.PI / 2);
  spawnVehicle('highway_desi_truck', 'desi_truck', 82, -32, 0);
  spawnVehicle('plaza_superbike', 'superbike', 18, 22, -Math.PI / 2);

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
  spawnVehicle('yacht_jetski', 'jetski', 232.5, 116, -Math.PI / 2);

  // Next-Level India Vehicles Fleet (Kaali-Peeli Taxi, Thar 4x4, Royal Bullet 350, Bharat Police Scorpio, Heavy Tractor)
  spawnVehicle('india_kaali_peeli_1', 'kaali_peeli', 32, 32, Math.PI / 2);
  spawnVehicle('traffic_kaali_peeli', 'kaali_peeli', -35, -18, Math.PI, { isTraffic: true, axis: 'z', laneCoord: -35, dir: -1 });
  spawnVehicle('india_thar_1', 'thar_4x4', -92, -46, 0);
  spawnVehicle('india_thar_2', 'thar_4x4', 194, 24, -Math.PI / 2);
  spawnVehicle('india_bullet_1', 'bullet_350', -28, 48, Math.PI);
  spawnVehicle('india_bullet_2', 'bullet_350', -94, 14, Math.PI / 2);
  spawnVehicle('india_scorpio_police', 'scorpio_police', 34, -44, -Math.PI / 2);
  spawnVehicle('patrol_scorpio', 'scorpio_police', 73, 12, 0, { isPatrol: true, axis: 'z', laneCoord: 73, dir: 1 });
  spawnVehicle('india_tractor_1', 'tractor', -92, -34, Math.PI / 2);
  spawnVehicle('india_tractor_2', 'tractor', 84, 98, 0);
  // Real 3D Indian Village (Swades Kisan Gaon) Farm & Desi Fleet
  spawnVehicle('village_tractor', 'tractor', -144, -117, Math.PI / 2);
  spawnVehicle('village_harvester', 'harvester', -154, -130, 0);
  spawnVehicle('village_desi_truck', 'desi_truck', -108, -106, Math.PI);
  spawnVehicle('village_bullet', 'bullet_350', -132, -101, 0);
  spawnVehicle('village_rickshaw', 'rickshaw', -126, -115, -Math.PI / 2);

  // Rideable Modern Indian Hero Ranger Gear Cycles across the city & village
  spawnVehicle('hero_cycle_park', 'bmx', 5.5, 28.5, 0);
  spawnVehicle('hero_cycle_ocean', 'bmx', 79.5, 5.0, 0);
  spawnVehicle('hero_cycle_chowk', 'bmx', 13.0, 46.0, Math.PI);
  spawnVehicle('hero_cycle_village', 'bmx', -128, -108, 0);

  // Articulated Tractor Trolleys & Freight Trailers (Hitchable with [H])
  const trailers: WorldTrailer[] = [];
  const spawnTrailer = (
    id: string,
    kind: 'kisan_trolley' | 'cargo_trailer',
    name: string,
    x: number,
    z: number,
    heading: number,
  ) => {
    const rig = createTrailerRig(kind, textures);
    const ty = getSurfaceHeight(x, z);
    rig.group.position.set(x, ty, z);
    rig.group.rotation.y = heading;
    scene.add(rig.group);
    trailers.push({ id, kind, name, rig, x, y: ty, z, heading, attachedToVehicleId: null });
  };
  spawnTrailer('trailer_gaon_trolley', 'kisan_trolley', 'Gaon Kisan Trolley', -149.2, -117, Math.PI / 2);
  spawnTrailer('trailer_dhaba_trolley', 'kisan_trolley', 'Highway Kisan Trolley', -97.5, -34, Math.PI / 2);
  spawnTrailer('trailer_highway_cargo', 'cargo_trailer', 'Bharat Freight Trailer', 82, -39.5, 0);
  spawnTrailer('trailer_port_cargo', 'cargo_trailer', 'Vice Port Container Trailer', 84, 136, 0);

  // San Andreas Expansion Fleet (Grove Street, Mount Chiliad, Area 69 & Freight Rail)
  spawnVehicle('grove_lowrider', 'lowrider', -158, 102, Math.PI / 2);
  spawnVehicle('grove_bmx', 'bmx', -150, 110, 0);
  spawnVehicle('grove_jetpack', 'jetpack', -164, 106, Math.PI / 2);
  spawnVehicle('chiliad_quad', 'quad_bike', -174, -148, -2.35);
  spawnVehicle('chiliad_bmx', 'bmx', -222, -171, Math.PI);
  spawnVehicle('area69_jetpack', 'jetpack', -218, 22, Math.PI / 2);
  spawnVehicle('area69_rhino', 'rhino', -202, 34, Math.PI / 2);
  spawnVehicle('area69_jet', 'fighter_jet', -206, 2, Math.PI / 2);
  spawnVehicle('port_freight_train', 'freight_train', 82, 74, 0);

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
    // Swades Kisan Gaon (3D Indian Village) Villagers & Farmers
    { role: 'civilian', archetype: 'walker', shirt: 0xf8fafc, pants: 0xf8fafc, skin: 0xb47b56, kurta: true, speed: 1.75, weapon: 'fists', waypoints: [{ x: -154, z: -112 }, { x: -114, z: -112 }] },
    { role: 'civilian', archetype: 'walker', shirt: 0xfacc15, pants: 0x334155, skin: 0xc68b65, kurta: true, speed: 1.8, weapon: 'fists', waypoints: [{ x: -136, z: -134 }, { x: -136, z: -90 }] },
    { role: 'civilian', archetype: 'shopper', shirt: 0xf97316, pants: 0xfef3c7, skin: 0xa66e4c, kurta: true, speed: 1.7, weapon: 'fists', waypoints: [{ x: -124, z: -102 }, { x: -148, z: -102 }] },
    // Area 69 Armed Military Patrol Guards
    { role: 'police', archetype: 'police', shirt: 0x365314, pants: 0x1e293b, skin: 0xb47b56, kurta: false, speed: 2.5, weapon: 'rifle', waypoints: [{ x: -195, z: 10 }, { x: -195, z: 32 }] },
    { role: 'police', archetype: 'police', shirt: 0x365314, pants: 0x1e293b, skin: 0xc68b65, kurta: false, speed: 2.4, weapon: 'rifle', waypoints: [{ x: -222, z: -4 }, { x: -222, z: 36 }] },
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

  // 11B. Capturable Gang Turf Zones (Little Cuba Docks, Marina Keys, Starfish Malibu & Grove Street)
  const turfDefs = [
    { id: 'turf_little_cuba', name: 'Little Cuba Docks', x: -39, z: 54, radius: 14 },
    { id: 'turf_marina', name: 'Marina Keys Turf', x: 86, z: 56, radius: 14 },
    { id: 'turf_starfish', name: 'Malibu Club Turf', x: 214, z: 42, radius: 14 },
    { id: 'turf_grove_street', name: 'Grove Street Mohalla', x: -156, z: 112, radius: 15 },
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
      wave: 1,
      maxWaves: 3,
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

  // Beveled 3D floating directional GPS chevron prism (tip points along +Z after rotateX)
  const gpsShape = new THREE.Shape();
  gpsShape.moveTo(0, -0.78);
  gpsShape.lineTo(0.66, 0.44);
  gpsShape.lineTo(0.42, 0.58);
  gpsShape.lineTo(0, -0.14);
  gpsShape.lineTo(-0.42, 0.58);
  gpsShape.lineTo(-0.66, 0.44);
  gpsShape.closePath();
  const gpsGeo = new THREE.ExtrudeGeometry(gpsShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  gpsGeo.rotateX(-Math.PI / 2);
  const gpsMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.25,
    roughness: 0.18,
    metalness: 0.55,
    transparent: true,
    opacity: 0.92,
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

  // Next-Level India Landmarks: Bharat Highway Dhaba, Gully Cricket Maidan, Live Express Railway & Phatak, Stray Cows & Festival Sky Lanterns
  const dhabaApron = new THREE.Mesh(new THREE.BoxGeometry(20, 0.36, 18), sidewalkMat);
  dhabaApron.position.set(-103, -0.2, -44);
  dhabaApron.receiveShadow = true;
  scene.add(dhabaApron);
  const highwayDhaba = createHighwayDhabaBuilding(textures, storeBulbMat, storeBulbMat);
  highwayDhaba.position.set(-105, 0, -44);
  highwayDhaba.rotation.y = Math.PI / 2;
  scene.add(highwayDhaba);
  colliders.push({ minX: -110.5, maxX: -101, minZ: -50, maxZ: -38, label: 'Bharat Highway Dhaba' });
  spots.push({
    id: 'spot_highway_dhaba',
    kind: 'dhaba',
    name: 'Bharat Highway Dhaba',
    actionLabel: 'Aloo Paratha & Kulhad Chai ($30)',
    x: -97.5,
    z: -44,
    cost: 30,
    rewardRespect: 35,
    staminaBoost: 100,
  });
  spots.push({
    id: 'spot_dhaba_shift',
    kind: 'dhaba_shift',
    name: 'Dhaba Owner Serve Counter',
    actionLabel: 'Run Dhaba Chef Shift ($1,200+ Tips)',
    x: -97.5,
    z: -49.5,
    cost: 0,
    rewardRespect: 80,
    staminaBoost: 0,
  });
  spots.push({
    id: 'spot_chiliad_rally',
    kind: 'chiliad_rally',
    name: 'Mount Chiliad Off-Road Trailhead',
    actionLabel: 'Start Chiliad Summit Rally ($2,800)',
    x: -158,
    z: -126,
    cost: 0,
    rewardRespect: 150,
    staminaBoost: 0,
  });
  spots.push({
    id: 'spot_beach_triathlon',
    kind: 'triathlon',
    name: 'Vice Beach Ironman Triathlon',
    actionLabel: 'Start Swim + Sprint Triathlon ($3,200)',
    x: 103.5,
    z: 20,
    cost: 0,
    rewardRespect: 180,
    staminaBoost: 0,
  });

  const gullyCricketPitch = createGullyCricketPitch(textures);
  gullyCricketPitch.position.set(-105, 0.02, 8);
  gullyCricketPitch.rotation.y = Math.PI / 2;
  scene.add(gullyCricketPitch);
  spots.push({
    id: 'spot_gully_cricket',
    kind: 'gully_cricket',
    name: 'Gully Cricket Maidan',
    actionLabel: 'Play Gully Cricket ($1,500 Prize)',
    x: -96,
    z: 8,
    cost: 0,
    rewardRespect: 90,
    staminaBoost: 0,
  });

  const expressRail = createRailwayPhatakAndTrain(textures);
  expressRail.group.position.set(-1, 0, 81.5);
  scene.add(expressRail.group);

  const cowSpots: Array<[number, number, number]> = [
    [30, 46, 0.4],
    [12, 46, -0.6],
    [-96, -38, 1.2],
    [-32, 62, 0.8],
    [-26, 18, -1.1],
    [88, 22, -2.0],
    [-152, -96, 0.5],
    [-160, -104, -0.8],
    [-148, -124, 1.4],
  ];
  const strayCows = cowSpots.map(([cx, cz, rot], idx) => {
    const cow = createStrayCowMesh(idx);
    cow.position.set(cx, 0, cz);
    cow.rotation.y = rot;
    scene.add(cow);
    cullableProps.push({ obj: cow, x: cx, z: cz, maxDistSq: 170 * 170 });
    return { mesh: cow, baseX: cx, baseZ: cz, phase: idx * 1.4 };
  });

  const festivalLanternCluster = createFestivalLanternCluster(28);
  scene.add(festivalLanternCluster.group);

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

  // Iconic 3D Incredible India Monuments (lightweight static MeshStandardMaterial batches, zero shadows/lights overhead)
  const buildIndianMonuments = () => {
    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.78 });
    const darkSandstoneMat = new THREE.MeshStandardMaterial({ color: 0xa6663c, roughness: 0.82 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.05 });
    const goldFinialMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 });
    const pinkHawaMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.72 });
    const bronzeStatueMat = new THREE.MeshStandardMaterial({ color: 0x9a5b32, roughness: 0.48, metalness: 0.55 });
    const himalayaRockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });

    // 1. India Gate Arch (Delhi NCR Central Plaza at x=0, z=-22)
    const indiaGate = new THREE.Group();
    const igLeft = new THREE.Mesh(new THREE.BoxGeometry(2.2, 10.5, 2.6), sandstoneMat);
    igLeft.position.set(-3.1, 5.25, 0);
    const igRight = new THREE.Mesh(new THREE.BoxGeometry(2.2, 10.5, 2.6), sandstoneMat);
    igRight.position.set(3.1, 5.25, 0);
    const igTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.2, 2.8), sandstoneMat);
    igTop.position.set(0, 11.4, 0);
    const igCrown = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.0, 3.2), darkSandstoneMat);
    igCrown.position.set(0, 13.4, 0);
    const igBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 0.8, 10), darkSandstoneMat);
    igBowl.position.set(0, 14.3, 0);
    const igFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.1, 8),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 1.4 }),
    );
    igFlame.position.set(0, 15.1, 0);
    indiaGate.add(igLeft, igRight, igTop, igCrown, igBowl, igFlame);
    indiaGate.position.set(0, 0, -22);
    scene.add(indiaGate);
    colliders.push(
      { minX: -4.2, maxX: -2.0, minZ: -23.3, maxZ: -20.7, label: 'India Gate Pillar' },
      { minX: 2.0, maxX: 4.2, minZ: -23.3, maxZ: -20.7, label: 'India Gate Pillar' },
    );

    // 2. Taj Mahal Marble Dome & 4 Minarets (Uttar Pradesh Sector at x=244, z=-30)
    const taj = new THREE.Group();
    const tajPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.4, 11.5), marbleMat);
    tajPlinth.position.y = 0.7;
    const tajBody = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.4, 7.0), marbleMat);
    tajBody.position.y = 4.1;
    const tajDome = new THREE.Mesh(new THREE.SphereGeometry(2.7, 14, 12), marbleMat);
    tajDome.scale.set(1, 1.18, 1);
    tajDome.position.y = 8.4;
    const tajFinial = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.6, 8), goldFinialMat);
    tajFinial.position.y = 12.1;
    taj.add(tajPlinth, tajBody, tajDome, tajFinial);
    const minarGeo = new THREE.CylinderGeometry(0.32, 0.46, 8.2, 8);
    const minarCapGeo = new THREE.SphereGeometry(0.42, 8, 8);
    for (const [mx, mz] of [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]]) {
      const m = new THREE.Mesh(minarGeo, marbleMat);
      m.position.set(mx, 5.4, mz);
      const cap = new THREE.Mesh(minarCapGeo, marbleMat);
      cap.position.set(mx, 9.7, mz);
      taj.add(m, cap);
    }
    taj.position.set(244, 0, -30);
    scene.add(taj);
    colliders.push({ minX: 238.2, maxX: 249.8, minZ: -35.8, maxZ: -24.2, label: 'Taj Mahal Plinth' });

    // 3. Hawa Mahal Pink Palace Facade (Rajasthan West Bazaar at x=-63, z=20)
    const hawa = new THREE.Group();
    const hw1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.5, 9.4), pinkHawaMat);
    hw1.position.y = 2.75;
    const hw2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.2, 6.8), pinkHawaMat);
    hw2.position.y = 7.4;
    const hw3 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.0, 4.2), sandstoneMat);
    hw3.position.y = 10.8;
    const hwCrown = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 2.0), goldFinialMat);
    hwCrown.position.y = 12.7;
    hawa.add(hw1, hw2, hw3, hwCrown);
    hawa.position.set(-63, 0, 20);
    scene.add(hawa);
    colliders.push({ minX: -64.2, maxX: -61.8, minZ: 15.2, maxZ: 24.8, label: 'Hawa Mahal' });

    // 4. Charminar Four-Minar Gate (Telangana South Keys at x=172, z=188)
    const charminar = new THREE.Group();
    const cmBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.4, 5.6), sandstoneMat);
    cmBase.position.y = 2.7;
    charminar.add(cmBase);
    for (const [cx, cz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 9.8, 8), marbleMat);
      tower.position.set(cx, 4.9, cz);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), goldFinialMat);
      dome.position.set(cx, 10.0, cz);
      charminar.add(tower, dome);
    }
    charminar.position.set(172, 0, 188);
    scene.add(charminar);
    colliders.push({ minX: 169.1, maxX: 174.9, minZ: 185.1, maxZ: 190.9, label: 'Charminar Monument' });

    // 5. Statue of Unity Bronze Monument (Gujarat Port Waterfront at x=82, z=152)
    const sou = new THREE.Group();
    const souBase = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.6, 3.4, 10), darkSandstoneMat);
    souBase.position.y = 1.7;
    const souTorso = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 12.8, 10), bronzeStatueMat);
    souTorso.position.y = 9.8;
    const souHead = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 10), bronzeStatueMat);
    souHead.position.y = 17.0;
    sou.add(souBase, souTorso, souHead);
    sou.position.set(82, 0, 152);
    scene.add(sou);
    colliders.push({ minX: 78.6, maxX: 85.4, minZ: 148.6, maxZ: 155.4, label: 'Statue of Unity' });

    // 6. Himalayan Snow Peaks along North J&K / Ladakh / Himachal Ridge (z = -134)
    for (const [px, pz, rad, h] of [
      [-58, -135, 16, 26],
      [-18, -137, 19, 34],
      [28, -136, 21, 38],
      [70, -134, 15, 25],
    ]) {
      const peak = new THREE.Group();
      const baseRock = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), himalayaRockMat);
      baseRock.position.y = h * 0.5;
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.44, h * 0.45, 7), snowCapMat);
      snowCap.position.y = h * 0.78;
      peak.add(baseRock, snowCap);
      peak.position.set(px, 0, pz);
      scene.add(peak);
    }

    // 7. Punjab Golden Temple (Harmandir Sahib) + Sacred Sarovar Pool (x=112, z=-138)
    const sarovarWaterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.16,
      metalness: 0.42,
    });
    const goldenTemple = new THREE.Group();
    const gtCourtyard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.35, 22), marbleMat);
    gtCourtyard.position.y = 0.17;
    const gtPool = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.14, 16.5), sarovarWaterMat);
    gtPool.position.y = 0.32;
    const gtBridge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.32, 7.6), marbleMat);
    gtBridge.position.set(0, 0.44, 5.4);
    const gtPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.7, 6.4), marbleMat);
    gtPlinth.position.y = 0.65;
    const gtSanctum = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 4.6), goldFinialMat);
    gtSanctum.position.y = 2.8;
    const gtDome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 12), goldFinialMat);
    gtDome.scale.set(1, 1.25, 1);
    gtDome.position.y = 5.4;
    const gtKalash = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.2, 8), goldFinialMat);
    gtKalash.position.y = 7.4;
    goldenTemple.add(gtCourtyard, gtPool, gtBridge, gtPlinth, gtSanctum, gtDome, gtKalash);
    for (const [cx, cz] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) {
      const chhatri = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), goldFinialMat);
      chhatri.position.set(cx, 4.9, cz);
      goldenTemple.add(chhatri);
    }
    goldenTemple.position.set(112, 0, -138);
    scene.add(goldenTemple);
    colliders.push({ minX: 108.8, maxX: 115.2, minZ: -141.2, maxZ: -134.8, label: 'Golden Temple Sanctum' });

    // 8. Maharashtra Gateway of India Triumphal Arch (Mumbai Promenade at x=96, z=0)
    const gateway = new THREE.Group();
    const gwDeck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.32, 12), sandstoneMat);
    gwDeck.position.y = 0.16;
    const gwLeft = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.6, 2.2), sandstoneMat);
    gwLeft.position.set(0, 3.8, -3.5);
    const gwRight = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.6, 2.2), sandstoneMat);
    gwRight.position.set(0, 3.8, 3.5);
    const gwLint = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 9.6), darkSandstoneMat);
    gwLint.position.set(0, 8.6, 0);
    const gwDome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), darkSandstoneMat);
    gwDome.position.set(0, 10.6, 0);
    gateway.add(gwDeck, gwLeft, gwRight, gwLint, gwDome);
    for (const [tx, tz] of [[-1.3, -4.2], [1.3, -4.2], [-1.3, 4.2], [1.3, 4.2]]) {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.2, 8), goldFinialMat);
      turret.position.set(tx, 10.8, tz);
      gateway.add(turret);
    }
    gateway.position.set(96, 0, 0);
    scene.add(gateway);
    colliders.push(
      { minX: 94.3, maxX: 97.7, minZ: -4.6, maxZ: -2.4, label: 'Gateway of India Pier' },
      { minX: 94.3, maxX: 97.7, minZ: 2.4, maxZ: 4.6, label: 'Gateway of India Pier' },
    );

    // 9. West Bengal Howrah Bridge Steel Cantilever Truss (over North Sea Bridge x=136, z=-54)
    const steelBridgeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.38, metalness: 0.72 });
    const howrah = new THREE.Group();
    for (const tx of [-16, 16]) {
      for (const tz of [-6.4, 6.4]) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 15.5, 1.1), steelBridgeMat);
        pylon.position.set(tx, 8.6, tz);
        howrah.add(pylon);
      }
      const crossTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 14.0), steelBridgeMat);
      crossTop.position.set(tx, 16.0, 0);
      howrah.add(crossTop);
    }
    for (const tz of [-6.4, 6.4]) {
      const topChord = new THREE.Mesh(new THREE.BoxGeometry(33, 0.65, 0.65), steelBridgeMat);
      topChord.position.set(0, 16.0, tz);
      const midDiagL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 18.5, 0.45), steelBridgeMat);
      midDiagL.position.set(-8.5, 9.6, tz);
      midDiagL.rotation.z = -0.64;
      const midDiagR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 18.5, 0.45), steelBridgeMat);
      midDiagR.position.set(8.5, 9.6, tz);
      midDiagR.rotation.z = 0.64;
      howrah.add(topChord, midDiagL, midDiagR);
    }
    howrah.position.set(136, 0, -54);
    scene.add(howrah);

    // 10. Uttar Pradesh Varanasi Ganga Ghat & Temple Spires (Starfish Riverfront x=180, z=-22)
    const ghatGroup = new THREE.Group();
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55 + s * 0.45, 16), sandstoneMat);
      step.position.set(-2.4 + s * 1.4, (0.55 + s * 0.45) * 0.5, 0);
      ghatGroup.add(step);
    }
    for (const sz of [-5.2, 5.2]) {
      const shrineBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), darkSandstoneMat);
      shrineBase.position.set(2.4, 2.4, sz);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.45, 4.2, 8), goldFinialMat);
      spire.position.set(2.4, 6.1, sz);
      ghatGroup.add(shrineBase, spire);
    }
    ghatGroup.position.set(181, 0, -22);
    scene.add(ghatGroup);

    // 11. North-East Meghalaya Tea Terraces & Waterfall (NE Fairway Cliff at x=194, z=-138)
    const teaGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
    const waterFallMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const meghaGroup = new THREE.Group();
    const cliff = new THREE.Mesh(new THREE.ConeGeometry(7.2, 13.5, 7), himalayaRockMat);
    cliff.position.y = 6.75;
    const cascade = new THREE.Mesh(new THREE.BoxGeometry(2.2, 11.5, 1.1), waterFallMat);
    cascade.position.set(0, 5.7, 3.2);
    cascade.rotation.x = 0.18;
    const splashPool = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.16, 16), sarovarWaterMat);
    splashPool.position.set(0, 0.1, 4.6);
    const terrace1 = new THREE.Mesh(new THREE.BoxGeometry(10, 1.1, 4.2), teaGreenMat);
    terrace1.position.set(-7.5, 0.55, 1.5);
    const terrace2 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.8, 3.6), teaGreenMat);
    terrace2.position.set(-7.5, 1.2, -1.8);
    meghaGroup.add(cliff, cascade, splashPool, terrace1, terrace2);
    meghaGroup.position.set(194, 0, -138);
    scene.add(meghaGroup);

    return igFlame;
  };
  const indiaGateFlame = buildIndianMonuments();

  // Animated Waving 3D Tiranga Flags, Floating Aarti Diyas & Soaring Indian Birds
  const wavingFlags: Array<{ cloth: THREE.Group; phase: number }> = [];
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.25 });
  const saffronMat = new THREE.MeshStandardMaterial({ color: 0xff9933, roughness: 0.72, side: THREE.DoubleSide });
  const whiteFlagMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, side: THREE.DoubleSide });
  const greenFlagMat = new THREE.MeshStandardMaterial({ color: 0x138808, roughness: 0.72, side: THREE.DoubleSide });
  const chakraMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 });

  const addTirangaFlag = (fx: number, fz: number, height = 7.4, phase = 0) => {
    const fg = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, height, 8), poleMat);
    pole.position.y = height * 0.5;
    const cloth = new THREE.Group();
    cloth.position.set(0, height - 0.65, 0);
    const topBand = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 0.05), saffronMat);
    topBand.position.set(0.95, 0.38, 0);
    const midBand = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 0.05), whiteFlagMat);
    midBand.position.set(0.95, 0, 0);
    const botBand = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 0.05), greenFlagMat);
    botBand.position.set(0.95, -0.38, 0);
    const chakra = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), chakraMat);
    chakra.rotation.x = Math.PI / 2;
    chakra.position.set(0.95, 0, 0);
    cloth.add(topBand, midBand, botBand, chakra);
    fg.add(pole, cloth);
    fg.position.set(fx, 0, fz);
    scene.add(fg);
    wavingFlags.push({ cloth, phase });
  };
  addTirangaFlag(6.2, -22, 9.2, 0.2); // India Gate Delhi
  addTirangaFlag(-139, -109, 7.2, 1.4); // Swades Kisan Gaon Panchayat
  addTirangaFlag(112, -126, 7.6, 2.5); // Punjab Golden Temple Entrance
  addTirangaFlag(92, 5.2, 8.2, 3.6); // Mumbai Gateway of India

  const diyaMeshes: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];
  const diyaMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf97316,
    emissiveIntensity: 1.8,
    roughness: 0.35,
  });
  for (let d = 0; d < 8; d++) {
    const isSarovar = d < 4;
    const dx = isSarovar ? 106 + (d % 2) * 12 : 176.2 + (d % 2) * 1.4;
    const dz = isSarovar ? -143 + Math.floor(d / 2) * 10 : -28 + (d - 4) * 3.8;
    const dy = isSarovar ? 0.42 : 0.18;
    const diya = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.22, 8), diyaMat);
    diya.position.set(dx, dy, dz);
    scene.add(diya);
    diyaMeshes.push({ mesh: diya, baseY: dy, phase: d * 1.1 });
  }

  const soaringBirds: Array<{
    group: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    cx: number;
    cz: number;
    radius: number;
    baseY: number;
    speed: number;
    phase: number;
  }> = [];
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const birdConfigs = [
    { cx: 0, cz: -14, radius: 22, baseY: 26, speed: 0.46, phase: 0 },
    { cx: 6, cz: -20, radius: 26, baseY: 29, speed: 0.41, phase: 2.1 },
    { cx: -136, cz: -112, radius: 20, baseY: 22, speed: 0.52, phase: 1.0 },
    { cx: -132, cz: -108, radius: 24, baseY: 25, speed: 0.45, phase: 3.4 },
    { cx: 214, cz: -24, radius: 25, baseY: 27, speed: 0.42, phase: 4.5 },
    { cx: 96, cz: 0, radius: 22, baseY: 24, speed: 0.48, phase: 5.2 },
  ];
  for (const bc of birdConfigs) {
    const bg = new THREE.Group();
    const bBody = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 5), birdMat);
    bBody.rotation.x = Math.PI / 2;
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.26), birdMat);
    leftWing.position.set(-0.38, 0.04, 0);
    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.26), birdMat);
    rightWing.position.set(0.38, 0.04, 0);
    bg.add(bBody, leftWing, rightWing);
    bg.position.set(bc.cx + bc.radius, bc.baseY, bc.cz);
    scene.add(bg);
    soaringBirds.push({ group: bg, leftWing, rightWing, ...bc });
  }

  // 7. Real-Type 3D Desi Indian Village ("Swades Kisan Gaon" in North-West x: -172..-98, z: -146..-80)
  const buildDesiIndianVillage = () => {
    const meadowMat = new THREE.MeshStandardMaterial({ map: textures.parkGrass, roughness: 0.9 });
    const khetDirtMat = new THREE.MeshStandardMaterial({ color: 0x6b4c2e, roughness: 0.94 });
    const kachhaRoadMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.92 });
    const mudWallMat = new THREE.MeshStandardMaterial({ color: 0xf1e5cf, roughness: 0.88 });
    const mudDadoMat = new THREE.MeshStandardMaterial({ color: 0x9c5736, roughness: 0.9 });
    const thatchMat = new THREE.MeshStandardMaterial({ color: 0xc99646, roughness: 0.94 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x784b26, roughness: 0.88 });
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.92 });
    const wheatMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.86 });
    const sarsonMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.84 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const peepalBarkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
    const peepalLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
    const diyaGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
    });

    // Lush Village Farmland Ground
    const villageMeadow = new THREE.Mesh(new THREE.BoxGeometry(72, 0.36, 66), meadowMat);
    villageMeadow.position.set(-136, -0.18, -114);
    villageMeadow.receiveShadow = true;
    scene.add(villageMeadow);

    // Kaccha Mitti Dirt Roads linking Sunshine Autos (-101, -64) -> Village Center (-136, -112)
    const addDirtRoad = (x: number, z: number, w: number, l: number) => {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(w, l), kachhaRoadMat);
      r.rotation.x = -Math.PI / 2;
      r.position.set(x, 0.024, z);
      r.receiveShadow = true;
      scene.add(r);
    };
    addDirtRoad(-101, -101, 8, 76); // Connector North from Sunshine Autos
    addDirtRoad(-134, -112, 68, 8); // East-West Main Gaon Lane
    addDirtRoad(-136, -114, 7.5, 58); // North-South Gaon Lane

    // 6 Authentic Mud & Thatch Village Huts (Jhopdi / Kisan Homes)
    const hutConfigs: Array<[number, number, number]> = [
      [-154, -96, 0],
      [-120, -96, 0],
      [-154, -126, Math.PI],
      [-120, -126, Math.PI],
      [-162, -112, Math.PI / 2],
      [-114, -119, -Math.PI / 2],
    ];
    hutConfigs.forEach(([hx, hz, rot], idx) => {
      const hut = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 5.4), mudDadoMat);
      base.position.y = 0.22;
      const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.7, 4.8), mudWallMat);
      body.position.y = 1.78;
      body.castShadow = true;
      body.receiveShadow = true;
      const dado = new THREE.Mesh(new THREE.BoxGeometry(6.26, 0.8, 4.86), mudDadoMat);
      dado.position.y = 0.85;
      // Sloped 4-sided Thatch Roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.1, 2.35, 4), thatchMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 4.25;
      roof.castShadow = true;
      // Front Wooden Verandah Pillars & Cozy Door Lantern
      for (const vx of [-2.4, 2.4]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 6), bambooMat);
        post.position.set(vx, 1.5, 2.7);
        hut.add(post);
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 0.12), bambooMat);
      door.position.set(0, 1.4, 2.42);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), diyaGlowMat);
      lantern.position.set(0.9, 2.2, 2.55);
      // Charpai woven cot outside every alternate hut
      if (idx % 2 === 0) {
        const cot = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.95), bambooMat);
        cot.position.set(-1.6, 0.44, 3.0);
        hut.add(cot);
      }
      hut.add(base, body, dado, roof, door, lantern);
      hut.position.set(hx, 0, hz);
      hut.rotation.y = rot;
      scene.add(hut);
      const hw = Math.abs(Math.sin(rot)) > 0.5 ? 3.2 : 3.6;
      const hd = Math.abs(Math.sin(rot)) > 0.5 ? 3.6 : 3.2;
      colliders.push({ minX: hx - hw, maxX: hx + hw, minZ: hz - hd, maxZ: hz + hd, label: 'Gaon Mitti Hut' });
    });

    // Sacred Peepal Tree & Stone Chaupal Chabutra at Village Chowk (-143, -104)
    const chaupal = new THREE.Group();
    const chabutra = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.9, 0.65, 8), mudDadoMat);
    chabutra.position.y = 0.32;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 4.6, 8), peepalBarkMat);
    trunk.position.y = 2.6;
    const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(3.6, 10, 8), peepalLeafMat);
    canopy1.position.set(0, 5.9, 0);
    const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(2.5, 8, 8), peepalLeafMat);
    canopy2.position.set(-1.8, 5.2, 1.1);
    const canopy3 = new THREE.Mesh(new THREE.SphereGeometry(2.4, 8, 8), peepalLeafMat);
    canopy3.position.set(1.9, 5.1, -0.9);
    chaupal.add(chabutra, trunk, canopy1, canopy2, canopy3);
    chaupal.position.set(-143, 0, -104);
    scene.add(chaupal);
    colliders.push({ minX: -146.6, maxX: -139.4, minZ: -107.6, maxZ: -100.4, label: 'Peepal Chaupal' });

    // Village Kuan (Stone Well) & Red Cast-Iron Handpump at (-128, -104)
    const wellGroup = new THREE.Group();
    const wellWall = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 1.05, 12), stoneMat);
    wellWall.position.y = 0.52;
    const wellWater = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.22, 0.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15, metalness: 0.4 }),
    );
    wellWater.position.y = 0.78;
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.16), bambooMat);
    postL.position.set(-1.35, 1.5, 0);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.16), bambooMat);
    postR.position.set(1.35, 1.5, 0);
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 0.18), bambooMat);
    crossBeam.position.set(0, 2.55, 0);
    const pumpBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 1.35, 8),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.5 }),
    );
    pumpBody.position.set(2.4, 0.68, 0.4);
    wellGroup.add(wellWall, wellWater, postL, postR, crossBeam, pumpBody);
    wellGroup.position.set(-128, 0, -104);
    scene.add(wellGroup);
    colliders.push({ minX: -129.8, maxX: -126.2, minZ: -105.8, maxZ: -102.2, label: 'Village Well (Kuan)' });

    // Golden Sarson (Mustard) & Green Wheat Khet (Crop Fields) + Desi Scarecrow
    const addCropField = (fx: number, fz: number, w: number, d: number, isMustard: boolean) => {
      const soil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), khetDirtMat);
      soil.position.set(fx, 0.05, fz);
      scene.add(soil);
      const cropMat = isMustard ? sarsonMat : wheatMat;
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        const rz = fz - d * 0.38 + (r / (rows - 1)) * (d * 0.76);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(w - 1.4, 0.68, 1.15), cropMat);
        strip.position.set(fx, 0.42, rz);
        scene.add(strip);
      }
      // Bamboo corner fence posts
      for (const [cx, cz] of [
        [fx - w / 2, fz - d / 2],
        [fx + w / 2, fz - d / 2],
        [fx - w / 2, fz + d / 2],
        [fx + w / 2, fz + d / 2],
      ]) {
        const fpost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 6), bambooMat);
        fpost.position.set(cx, 0.6, cz);
        scene.add(fpost);
      }
    };
    addCropField(-153, -138, 18, 13, true); // Sarson Mustard Khet
    addCropField(-118, -138, 19, 13, false); // Green Wheat Khet

    // Desi Putla (Scarecrow) standing guard in Mustard Field
    const putla = new THREE.Group();
    const pStick = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), bambooMat);
    pStick.position.y = 1.1;
    const pArms = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 6), bambooMat);
    pArms.rotation.z = Math.PI / 2;
    pArms.position.y = 1.65;
    const pKurta = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.3), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
    pKurta.position.y = 1.45;
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mudWallMat);
    pHead.position.y = 2.05;
    const pHat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.25, 8), hayMat);
    pHat.position.y = 2.28;
    putla.add(pStick, pArms, pKurta, pHead, pHat);
    putla.position.set(-153, 0, -138);
    scene.add(putla);

    // Open-Sided Gaushala Shed & Hay Bales at (-158, -90)
    const gaushala = new THREE.Group();
    const gsRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.3, 6.2), thatchMat);
    gsRoof.position.y = 3.2;
    gsRoof.rotation.x = 0.08;
    gaushala.add(gsRoof);
    for (const [px, pz] of [[-4.1, -2.6], [4.1, -2.6], [-4.1, 2.6], [4.1, 2.6]]) {
      const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 6), bambooMat);
      gp.position.set(px, 1.6, pz);
      gaushala.add(gp);
    }
    for (const [bx, bz] of [[-2.4, -1.0], [-1.0, -1.2], [2.4, 1.2]]) {
      const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.2, 10), hayMat);
      bale.rotation.z = Math.PI / 2;
      bale.position.set(bx, 0.65, bz);
      gaushala.add(bale);
    }
    gaushala.position.set(-158, 0, -88);
    scene.add(gaushala);

    // Village Panchayat Signboard & Chai Tapri Interactive Spot
    const signBoard = createHighwaySignGantry('SWADES KISAN GAON · BHARAT VILLAGE', 'KHET · GAUSHALA · CHAUPAL · 5G PANCHAYAT', textures);
    signBoard.position.set(-101, 0, -80);
    scene.add(signBoard);

    // Modern Real-India Village Upgrades ("Aaj Ka Gaon": Pucca House + Water Tank + DTH Dish + 5G Tower + Solar Lights + Panchayat School)
    const puccaBrickMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
    const cementPlasterMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
    const blackTankMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.2 });
    const solarMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.25,
    });
    const solarLedMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 1.2,
    });
    const towerRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const towerWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

    // A. Modern Pucca Brick-Cement House with Rooftop Black Water Tank & Satellite DTH Dish at (-144, -89)
    const puccaHouse = new THREE.Group();
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 5.2), cementPlasterMat);
    pBody.position.y = 1.6;
    pBody.castShadow = true;
    pBody.receiveShadow = true;
    const pBrickTrim = new THREE.Mesh(new THREE.BoxGeometry(6.9, 1.0, 5.3), puccaBrickMat);
    pBrickTrim.position.y = 0.5;
    const pParapet = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.55, 5.4), puccaBrickMat);
    pParapet.position.y = 3.45;
    const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.25, 12), blackTankMat);
    waterTank.position.set(-1.8, 4.35, -1.0);
    const dishMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), stoneMat);
    dishMast.position.set(2.1, 4.1, 1.2);
    const dishCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 10), cementPlasterMat);
    dishCone.rotation.x = Math.PI * 0.62;
    dishCone.position.set(2.1, 4.48, 1.28);
    const pDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.14), bambooMat);
    pDoor.position.set(0, 1.05, 2.64);
    puccaHouse.add(pBody, pBrickTrim, pParapet, waterTank, dishMast, dishCone, pDoor);
    puccaHouse.position.set(-144, 0, -89);
    scene.add(puccaHouse);
    colliders.push({ minX: -147.6, maxX: -140.4, minZ: -91.8, maxZ: -86.2, label: 'Pucca Village Home' });

    // B. Gram Panchayat & Sarkari School Bhavan at (-123, -89)
    const panchayat = new THREE.Group();
    const paWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.3, 5.0), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.82 }));
    paWall.position.y = 1.65;
    paWall.castShadow = true;
    paWall.receiveShadow = true;
    const paBand = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.45, 5.1), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 }));
    paBand.position.y = 2.95;
    const paGreenBand = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.45, 5.1), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }));
    paGreenBand.position.y = 0.35;
    const paBoard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 0.18), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }));
    paBoard.position.set(0, 2.35, -2.55);
    panchayat.add(paWall, paBand, paGreenBand, paBoard);
    panchayat.position.set(-123, 0, -89);
    scene.add(panchayat);
    colliders.push({ minX: -127.1, maxX: -118.9, minZ: -91.7, maxZ: -86.3, label: 'Gram Panchayat Bhavan' });

    // C. 5G Telecom Tower (Red & White Lattice Mast) at (-165, -124)
    const tower = new THREE.Group();
    for (let seg = 0; seg < 6; seg++) {
      const rBot = 1.15 - seg * 0.14;
      const rTop = 1.15 - (seg + 1) * 0.14;
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, 2.4, 4),
        seg % 2 === 0 ? towerRedMat : towerWhiteMat,
      );
      segMesh.position.y = 1.2 + seg * 2.4;
      tower.add(segMesh);
    }
    const antennaRing = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.8, 8), cementPlasterMat);
    antennaRing.position.y = 14.9;
    const beaconTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.0 }),
    );
    beaconTip.position.y = 15.8;
    tower.add(antennaRing, beaconTip);
    tower.position.set(-165, 0, -124);
    scene.add(tower);
    colliders.push({ minX: -166.4, maxX: -163.6, minZ: -125.4, maxZ: -122.6, label: '5G Village Tower' });

    // D. Solar LED Street Lights along Village Roads
    for (const [lx, lz] of [
      [-140, -117],
      [-131, -106],
      [-120, -117],
      [-131, -93],
    ]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 4.4, 6), stoneMat);
      pole.position.set(lx, 2.2, lz);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.62), solarMat);
      panel.position.set(lx, 4.55, lz);
      panel.rotation.x = 0.3;
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.25), solarLedMat);
      bulb.position.set(lx, 4.25, lz + 0.35);
      scene.add(pole, panel, bulb);
    }

    spots.push(
      {
        id: 'spot_village_chai',
        kind: 'chai',
        name: 'Gaon Chai Tapri & Chaupal',
        actionLabel: 'Drink Village Kulhad Chai ($10)',
        x: -133,
        z: -107,
        cost: 10,
        rewardRespect: 25,
        staminaBoost: 45,
      },
      {
        id: 'spot_gaon_kisan',
        kind: 'kisan_job',
        name: 'Kisan Mandi Harvest Board',
        actionLabel: 'Start Tractor Kisan Harvest ($1,400)',
        x: -146,
        z: -129,
        cost: 0,
        rewardRespect: 90,
        staminaBoost: 0,
      },
      {
        id: 'spot_patang',
        kind: 'patang',
        name: 'Gaon Patangbaazi Ground',
        actionLabel: 'Fly Colorful Patang Kites (+$350)',
        x: -130,
        z: -98,
        cost: 0,
        rewardRespect: 45,
        staminaBoost: 20,
      },
    );
  };
  buildDesiIndianVillage();

  spots.push({
    id: 'spot_highway_cargo',
    kind: 'cargo_job',
    name: 'Gujarat Port Freight Hub',
    actionLabel: 'Start All-India Truck Cargo ($2,200)',
    x: 72,
    z: 134,
    cost: 0,
    rewardRespect: 120,
    staminaBoost: 0,
  });

  // 7Z. San Andreas Map Expansion: Mount Chiliad, Area 69 Military Base, Grove Street Mohalla, Spray Tags, Burglary & Driving/Flight School
  const chiliadMesh = createMountChiliadPeak(textures);
  chiliadMesh.position.set(-220, 0, -176);
  scene.add(chiliadMesh);
  // Dirt connector road between Gaon (-154, -126) and Mount Chiliad Trailhead (-182, -148)
  const chiliadLink = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 42),
    new THREE.MeshStandardMaterial({ color: 0x926842, roughness: 0.94 }),
  );
  chiliadLink.rotation.x = -Math.PI / 2;
  chiliadLink.rotation.z = 0.72;
  chiliadLink.position.set(-168, 0.025, -138);
  chiliadLink.receiveShadow = true;
  scene.add(chiliadLink);

  const area69 = createArea69Complex(textures);
  area69.group.position.set(-222, 0, 20);
  scene.add(area69.group);
  // Asphalt connector between Escobar West (-168, 20) and Area 69 East Gate (-182, 20)
  const a69Road = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.12, 12),
    new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.88 }),
  );
  a69Road.position.set(-174, -0.02, 20);
  a69Road.receiveShadow = true;
  scene.add(a69Road);
  colliders.push(
    { minX: -263.5, maxX: -180.5, minZ: -28.6, maxZ: -27.4, label: 'Area 69 North Fence' },
    { minX: -263.5, maxX: -180.5, minZ: 67.4, maxZ: 68.6, label: 'Area 69 South Fence' },
    { minX: -263.6, maxX: -262.4, minZ: -28.5, maxZ: 68.5, label: 'Area 69 West Fence' },
    { minX: -181.6, maxX: -180.4, minZ: -28.5, maxZ: 12.0, label: 'Area 69 East Fence N' },
    { minX: -181.6, maxX: -180.4, minZ: 28.0, maxZ: 68.5, label: 'Area 69 East Fence S' },
    { minX: -247, maxX: -225, minZ: -5, maxZ: 21, label: 'Area 69 Black Project Hangar' },
    { minX: -242.5, maxX: -233.5, minZ: 37.5, maxZ: 46.5, label: 'Area 69 Control Tower' },
  );

  const groveHood = createGroveStreetCulDeSac(textures);
  groveHood.position.set(-156, 0, 112);
  scene.add(groveHood);
  // Asphalt connector road linking city south avenue (-96, 76) -> Grove Street stem (-156, 76)
  const groveConnector = new THREE.Mesh(
    new THREE.BoxGeometry(66, 0.14, 10.5),
    new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.88 }),
  );
  groveConnector.position.set(-126, -0.02, 76);
  groveConnector.receiveShadow = true;
  scene.add(groveConnector);
  colliders.push(
    { minX: -177.5, maxX: -168.5, minZ: 121.5, maxZ: 130.5, label: 'CJ Home' },
    { minX: -160.5, maxX: -151.5, minZ: 130.0, maxZ: 138.0, label: 'Grove HQ' },
    { minX: -143.5, maxX: -134.5, minZ: 121.5, maxZ: 130.5, label: 'Sweet House' },
    { minX: -178.5, maxX: -169.5, minZ: 101.5, maxZ: 110.5, label: 'Ryder Yard' },
    { minX: -138.5, maxX: -129.5, minZ: 82.2, maxZ: 89.8, label: "Cluckin' Bell" },
  );

  // Interactive Grove Street, Tattoo, Burglary & Driving/Flight School Spots
  spots.push(
    {
      id: 'spot_basketball',
      kind: 'basketball',
      name: 'Grove Street Basketball Court',
      actionLabel: 'Shoot Hoops ($600 Prize)',
      x: -140,
      z: 100,
      cost: 0,
      rewardRespect: 65,
      staminaBoost: 15,
    },
    {
      id: 'spot_eat_cluckin',
      kind: 'eat_cluckin',
      name: "Cluckin' Bell Desi Burger",
      actionLabel: 'Eat Cluckin Combo ($25 · +HP & +Fat)',
      x: -134,
      z: 91.5,
      cost: 25,
      rewardRespect: 15,
      staminaBoost: 45,
    },
    {
      id: 'spot_lowrider_meet',
      kind: 'lowrider_meet',
      name: 'Grove Lowrider Hydraulics Contest',
      actionLabel: 'Lowrider Bounce Contest ($1,200)',
      x: -147,
      z: 108,
      cost: 0,
      rewardRespect: 95,
      staminaBoost: 0,
    },
    {
      id: 'spot_burglary',
      kind: 'burglary',
      name: 'Night House Burglary Van Spot',
      actionLabel: 'Start Stealth Burglary Loot ($1,800+)',
      x: -174,
      z: 119,
      cost: 0,
      rewardRespect: 110,
      staminaBoost: 0,
    },
    {
      id: 'spot_tattoo',
      kind: 'tattoo',
      name: 'Grove Ink & Beard Parlor',
      actionLabel: '3D Tattoos & Beard Styles',
      x: -146,
      z: 118,
      cost: 0,
      rewardRespect: 25,
      staminaBoost: 0,
    },
    {
      id: 'spot_recruit_homie',
      kind: 'recruit_homie',
      name: 'Grove Street Homies Bench',
      actionLabel: 'Recruit Grove Street Homie (Free)',
      x: -162,
      z: 114,
      cost: 0,
      rewardRespect: 40,
      staminaBoost: 0,
    },
    {
      id: 'spot_driving_school',
      kind: 'school',
      name: 'San Andreas Driving & Flight School',
      actionLabel: 'Start Driving / Flight School Test',
      x: -118,
      z: 44,
      cost: 0,
      rewardRespect: 140,
      staminaBoost: 0,
    },
  );

  // 12 Spray Graffiti Tags (Ballas purple -> Grove green)
  const sprayTags: WorldSprayTag[] = SPRAY_TAG_SPOTS.map((st) => {
    const tagProp = createSprayTagProp(textures, st.name);
    tagProp.group.position.set(st.x, 0, st.z);
    tagProp.group.rotation.y = st.rotY;
    scene.add(tagProp.group);
    spots.push({
      id: `spot_${st.id}`,
      kind: 'spray_tag',
      name: `Spray Tag: ${st.name}`,
      actionLabel: 'Spray Grove Green Tag (+$350)',
      x: st.x + Math.sin(st.rotY) * 1.5,
      z: st.z + Math.cos(st.rotY) * 1.5,
      cost: 0,
      rewardRespect: 45,
      staminaBoost: 0,
    });
    return {
      id: st.id,
      name: st.name,
      x: st.x,
      z: st.z,
      painted: false,
      rivalMesh: tagProp.rivalMesh,
      groveMesh: tagProp.groveMesh,
    };
  });

  // 5 Stealth Burglary Loot Crates (visible during active Burglary)
  const burglaryCrates: WorldBurglaryCrate[] = [
    [-178, 134],
    [-166, 136],
    [-144, 136],
    [-133, 116],
    [-181, 116],
  ].map(([bx, bz], i) => {
    const crateMesh = createLootPickupMesh('cash');
    crateMesh.position.set(bx, 0.65, bz);
    crateMesh.visible = false;
    scene.add(crateMesh);
    return { id: `burglary_crate_${i}`, x: bx, z: bz, collected: false, mesh: crateMesh };
  });

  const schoolGateRing = createSchoolGateRing();
  scene.add(schoolGateRing);

  const basketballProp = createBasketballProp();
  scene.add(basketballProp);

  // 2 Friendly Grove Street Green Bandana Homies patrolling Grove Hood
  for (const [hi, hx, hz] of [
    [0, -160, 115],
    [1, -152, 117],
  ] as Array<[number, number, number]>) {
    const homieRig = createNpcCharacter(0x166534, 0x1e293b, 0xb47b56, false, textures, 'smg', 'gang', 0x16a34a);
    homieRig.group.position.set(hx, 0, hz);
    scene.add(homieRig.group);
    npcs.push({
      id: `grove_homie_${hi}`,
      role: 'gang',
      archetype: 'gang',
      rig: homieRig,
      x: hx,
      z: hz,
      homeX: hx,
      homeZ: hz,
      heading: 0,
      lookYaw: 0,
      walkCycle: hi,
      speed: 2.8,
      hp: 160,
      maxHp: 160,
      state: 'walking',
      reactionState: 'none',
      reactionTimer: 0,
      chatterCooldown: 2,
      weapon: 'smg',
      downedTimer: 0,
      attackCooldown: 0.35,
      isAlly: true,
      waypoints: [
        { x: hx, z: hz },
        { x: -156, z: 106 },
      ],
      wpIndex: 1,
      pauseTimer: 0,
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
    { name: 'Desi Village (Swades Gaon)', x: -136, z: -112 },
    { name: 'India Gate (Delhi NCR)', x: 0, z: -22 },
    { name: 'Taj Mahal (Agra / UP)', x: 244, z: -30 },
    { name: 'Varanasi Ganga Ghat (UP)', x: 181, z: -22 },
    { name: 'Gateway & Marine Drive (Mumbai)', x: 96, z: 0 },
    { name: 'Hawa Mahal (Jaipur / RJ)', x: -63, z: 20 },
    { name: 'Golden Temple (Amritsar / PB)', x: 112, z: -124 },
    { name: 'Howrah Bridge (Kolkata / WB)', x: 136, z: -54 },
    { name: 'Meghalaya Tea Falls (NE)', x: 194, z: -138 },
    { name: 'Statue of Unity (Gujarat)', x: 82, z: 152 },
    { name: 'Charminar (Hyderabad / TS)', x: 172, z: 188 },
    { name: 'Dal Lake & Himalayas (J&K)', x: -18, z: -114 },
    { name: 'Pangong Lake (Ladakh)', x: 34, z: -116 },
    { name: 'Alleppey Backwaters (Kerala)', x: -44, z: 148 },
    { name: 'Calangute Coast (Goa)', x: 224, z: 48 },
    { name: 'Bengaluru Tech Hub (KA)', x: -124, z: 16 },
    { name: 'Marina Beach (Chennai / TN)', x: 94, z: 58 },
    { name: 'Port Blair Island (Andaman)', x: 204, z: 190 },
    { name: 'Bollywood Studio', x: -96, z: -24 },
    { name: 'Bharat Dhaba', x: -98, z: -44 },
    { name: 'Gully Cricket Pitch', x: -96, z: 8 },
    { name: 'Rail Phatak Express', x: 76, z: 81.5 },
    { name: 'Chor Bazaar Ring', x: -58, z: 24 },
    { name: 'East Metro Station', x: 60, z: 0 },
    { name: 'West Metro Station', x: -60, z: 0 },
    { name: 'Highway Toll Plaza', x: 76, z: -38 },
    { name: 'Lakshadweep Reef', x: 142, z: 92 },
    { name: 'Chandigarh Rock Garden', x: 172, z: -117 },
    { name: 'Mod Garage & Paint', x: 19, z: -25 },
    { name: 'Reserve Bank Heist', x: -19, z: -25 },
    { name: 'Akhaada Iron Gym', x: -19, z: 57 },
    { name: 'Bhai Arms & Armor', x: 0, z: 57 },
    { name: 'Safehouse Villa', x: -57, z: 57 },
    { name: 'Grove Street Mohalla', x: -156, z: 112 },
    { name: 'Mount Chiliad Peak', x: -220, z: -176 },
    { name: 'Area 69 Military Base', x: -222, z: 20 },
    { name: 'Driving & Flight School', x: -118, z: 44 },
  ];

  function getDistrictAt(x: number, z: number): string {
    if (Math.hypot(x - -220, z - -176) <= 56) return 'Mount Chiliad Peak';
    if (x >= -266 && x <= -180 && z >= -30 && z <= 70) return 'Area 69 Restricted Base';
    if (x >= -190 && x <= -127 && z >= 74 && z <= 146) return 'Grove Street (Desi Mohalla)';
    if (x <= -96 && z <= -80) return 'Swades Kisan Gaon (3D Village)';
    if (x >= 142 && x <= 206 && z >= -146 && z <= -88) return 'Chandigarh (UT)';
    if (x >= 122 && x < 144 && z >= -120 && z <= -108) return 'Assam (Guwahati)';
    if (x >= 90 && x <= 126 && z >= -124 && z <= -82) return 'Punjab (Amritsar)';
    if (x <= -90 && z >= -76 && z <= -52) return 'Jharkhand (Ranchi)';
    if (z >= 156 && x >= 182 && x <= 238) return 'Andaman & Nicobar (UT)';
    if (z >= 156 && x >= 140 && x < 182) return 'Telangana (Hyderabad)';
    if (x >= 180 && x <= 196 && z > 66 && z < 162) return 'Puducherry (French Colony UT)';
    if (z >= 96 && x >= 50 && x <= 122) return 'Gujarat (Statue of Unity)';
    if (z >= 96 && x >= -130 && x <= 48) return 'Kerala (Alleppey Backwaters)';
    if (x < -94) return 'Karnataka (Bengaluru Hub)';
    if (x >= 176 && z >= -74 && z <= 74) {
      if (z < 12) return 'Uttar Pradesh (Taj Mahal)';
      return 'Goa (Calangute Coast)';
    }
    if (x > 92 && x < 179 && z >= -62 && z <= -46) return 'West Bengal (Kolkata)';
    if (x > 92 && x < 179 && z >= 28 && z <= 44) return 'Puducherry (French Colony UT)';
    if (x > 102 && z > -36 && z < -8) return 'Odisha (Puri & Konark)';
    if (z >= 82 && x >= -78 && x <= 78) return 'Andhra Pradesh (Vizag)';
    if (z < -92) {
      if (x < -40) return 'Himachal Pradesh (Shimla & Manali)';
      if (x < 10) return 'Jammu & Kashmir (Srinagar)';
      if (x < 50) return 'Ladakh (Pangong & Leh)';
      return 'Uttarakhand (Rishikesh)';
    }
    if (x > 102) return 'Lakshadweep Islands (UT)';
    if (x > 65 && z > 36) return 'Tamil Nadu (Chennai Marina)';
    if (x > 62) return 'Maharashtra (Mumbai Marine Drive)';
    if (x < -34 && z < -34) return 'Haryana (Gurugram CyberHub)';
    if (z < -34) return 'Haryana (Gurugram CyberHub)';
    if (x < -34 && z > -32 && z < 32) return 'Rajasthan (Jaipur & Thar)';
    if (z > 40 && x > -32 && x < 32) return 'Madhya Pradesh (Bhopal)';
    if (x < -34) return 'Bihar (Patna & Nalanda)';
    return 'Delhi NCR (India Gate)';
  }

  function getSurfaceHeight(x: number, z: number): number {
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
    // Mount Chiliad Peak Cone (-220, -176): flat plateau radius 8 at y=26, sloping to y=0 at radius 52
    const cdist = Math.hypot(x - -220, z - -176);
    if (cdist < 52) {
      if (cdist <= 8) return 26;
      return 26 * (1 - (cdist - 8) / 44);
    }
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
  }

  for (const v of vehicles) {
    if (!['boat', 'jetski', 'airboat', 'submarine'].includes(v.spec.kind)) {
      const sy = getSurfaceHeight(v.x, v.z);
      if (sy > 0) {
        v.y = sy;
        v.rig.group.position.y = sy;
      }
    }
  }

  const nightLightSpots: Array<{
    x: number;
    y: number;
    z: number;
    colorHex: number;
    distance: number;
    baseIntensity: number;
  }> = [];
  const addNightPool = (
    lx: number,
    ly: number,
    lz: number,
    colorHex: number,
    distance: number,
    baseIntensity: number,
  ) => {
    nightLightSpots.push({ x: lx, y: ly, z: lz, colorHex, distance, baseIntensity });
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
  const flareCanvas = document.createElement('canvas');
  flareCanvas.width = 256;
  flareCanvas.height = 256;
  const fCtx = flareCanvas.getContext('2d');
  if (fCtx) {
    const g = fCtx.createRadialGradient(128, 128, 6, 128, 128, 128);
    g.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
    g.addColorStop(0.18, 'rgba(253, 224, 148, 0.72)');
    g.addColorStop(0.45, 'rgba(251, 146, 60, 0.28)');
    g.addColorStop(1, 'rgba(251, 146, 60, 0)');
    fCtx.fillStyle = g;
    fCtx.fillRect(0, 0, 256, 256);
    // Subtle anamorphic golden sun-streak crossbar
    const ag = fCtx.createLinearGradient(0, 128, 256, 128);
    ag.addColorStop(0, 'rgba(253, 230, 138, 0)');
    ag.addColorStop(0.5, 'rgba(254, 243, 199, 0.45)');
    ag.addColorStop(1, 'rgba(253, 230, 138, 0)');
    fCtx.fillStyle = ag;
    fCtx.fillRect(0, 120, 256, 16);
  }
  const flareTex = new THREE.CanvasTexture(flareCanvas);
  flareTex.colorSpace = THREE.SRGBColorSpace;
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flareTex,
      color: 0xffd79a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  sunHalo.scale.set(118, 118, 1);
  celestialOrb.add(sunHalo);
  scene.add(celestialOrb);

  // Part 4 + Part 6 + Vice Mall: Underground Enterable Interiors Studio (y = -40, hidden when outdoors!)
  const malibuInterior = createMalibuClubInterior(textures);
  malibuInterior.group.position.set(0, -40, 0);
  malibuInterior.group.visible = false;
  scene.add(malibuInterior.group);

  const bankInterior = createBankVaultInterior(textures);
  bankInterior.group.position.set(60, -40, 0);
  bankInterior.group.visible = false;
  scene.add(bankInterior.group);

  const mansionInterior = createMansionInterior(textures);
  mansionInterior.group.position.set(-60, -40, 0);
  mansionInterior.group.visible = false;
  scene.add(mansionInterior.group);

  const gatorBarInterior = createGatorBarInterior(textures);
  gatorBarInterior.position.set(120, -40, 0);
  gatorBarInterior.visible = false;
  scene.add(gatorBarInterior);

  const airportTerminalInterior = createAirportTerminalInterior(textures);
  airportTerminalInterior.position.set(-120, -40, 0);
  airportTerminalInterior.visible = false;
  scene.add(airportTerminalInterior);

  const viceMallInterior = createViceMallInterior(textures);
  viceMallInterior.position.set(-180, -40, 0);
  viceMallInterior.visible = false;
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

  addModernIndianSkylineRing(scene, textures, glassTowerMat, hotelEmissiveMat, colliders);

  const CELL_SIZE = 32;
  const colliderGrid = new Map<number, ColliderBox[]>();
  const encodeCell = (cx: number, cz: number) => ((cx + 512) << 12) | (cz + 512);
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const minCx = Math.floor(c.minX / CELL_SIZE);
    const maxCx = Math.floor(c.maxX / CELL_SIZE);
    const minCz = Math.floor(c.minZ / CELL_SIZE);
    const maxCz = Math.floor(c.maxZ / CELL_SIZE);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = encodeCell(cx, cz);
        let bucket = colliderGrid.get(key);
        if (!bucket) {
          bucket = [];
          colliderGrid.set(key, bucket);
        }
        bucket.push(c);
      }
    }
  }
  const queryScratchPool: ColliderBox[][] = [[], [], [], []];
  let queryScratchCursor = 0;
  const querySeen = new Set<ColliderBox>();
  function queryColliders(x: number, z: number, radius: number): ColliderBox[] {
    const out = queryScratchPool[queryScratchCursor];
    queryScratchCursor = (queryScratchCursor + 1) & 3;
    out.length = 0;
    querySeen.clear();
    const minCx = Math.floor((x - radius) / CELL_SIZE);
    const maxCx = Math.floor((x + radius) / CELL_SIZE);
    const minCz = Math.floor((z - radius) / CELL_SIZE);
    const maxCz = Math.floor((z + radius) / CELL_SIZE);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const bucket = colliderGrid.get(encodeCell(cx, cz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const col = bucket[i];
          if (!querySeen.has(col)) {
            querySeen.add(col);
            out.push(col);
          }
        }
      }
    }
    return out;
  }

  // Freeze static world matrices so Three.js skips thousands of redundant transform updates per frame
  const dynamicRoots = new Set<THREE.Object3D>([
    coastGuardBoat.group,
    escobarHub.radarDish,
    southKeysHub.beaconBeam,
    gpsDots,
    oceanFoamStrip,
    fountainWater,
    ferrisPier.wheel,
    celestialOrb,
    missionBeaconGroup,
    waypointBeaconGroup,
    jobBeaconGroup,
    raceBeaconGroup,
    boatRaceBeaconGroup,
    metro.trainGroup,
    expressRail.group,
    festivalLanternCluster.group,
    treasureChest.mesh,
    malibuInterior.group,
    bankInterior.group,
    mansionInterior.group,
    gatorBarInterior,
    airportTerminalInterior,
    viceMallInterior,
    indiaGateFlame,
    area69.radarDish,
    schoolGateRing,
    basketballProp,
  ]);
  for (const st of sprayTags) {
    dynamicRoots.add(st.rivalMesh);
    dynamicRoots.add(st.groveMesh);
  }
  for (const bc of burglaryCrates) dynamicRoots.add(bc.mesh);
  for (const f of wavingFlags) dynamicRoots.add(f.cloth);
  for (const b of soaringBirds) dynamicRoots.add(b.group);
  for (const d of diyaMeshes) dynamicRoots.add(d.mesh);
  for (const v of vehicles) dynamicRoots.add(v.rig.group);
  for (const tr of trailers) dynamicRoots.add(tr.rig.group);
  for (const r of raceRivals) dynamicRoots.add(r.rig.group);
  for (const n of npcs) dynamicRoots.add(n.rig.group);
  for (const s of shopkeepers) dynamicRoots.add(s.rig.group);
  for (const g of alligators) dynamicRoots.add(g.rig.group);
  for (const m of marineLife) dynamicRoots.add(m.rig.group);
  for (const c of strayCows) dynamicRoots.add(c.mesh);
  for (const st of stashes) dynamicRoots.add(st.mesh);
  for (const rm of rampages) dynamicRoots.add(rm.mesh);
  for (const ld of lootDrops) dynamicRoots.add(ld.mesh);
  for (const dp of destructibleProps) dynamicRoots.add(dp.mesh);
  for (const rb of policeRoadblocks) dynamicRoots.add(rb.rig.group);
  for (const b of boats) dynamicRoots.add(b.group);
  for (const t of shootingRangeBooth.targets) dynamicRoots.add(t);
  for (const tf of turfs) dynamicRoots.add(tf.ringMesh);
  for (const gs of gasStations) {
    for (const p of gs.pumps) dynamicRoots.add(p.mesh);
  }
  dynamicRoots.add(carWashGroup);
  const freezeStaticBranch = (obj: THREE.Object3D) => {
    if (dynamicRoots.has(obj)) {
      obj.updateMatrixWorld(true);
      return;
    }
    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
    for (let i = 0; i < obj.children.length; i++) {
      freezeStaticBranch(obj.children[i]);
    }
  };
  for (let i = 0; i < scene.children.length; i++) {
    freezeStaticBranch(scene.children[i]);
  }
  scene.updateMatrixWorld(true);

  return {
    colliders,
    vehicles,
    trailers,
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
    oceanWaveUniforms,
    oceanMat,
    oceanFoamStrip,
    fountainWater,
    ferrisWheel: ferrisPier.wheel,
    sidewalkMat,
    roadMaterials,
    puddleMat,
    nightLightSpots,
    cullableProps,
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
    expressRail,
    festivalLanternCluster,
    strayCows,
    treasureChest,
    indiaGateFlame,
    wavingFlags,
    soaringBirds,
    diyaMeshes,
    area69RadarDish: area69.radarDish,
    sprayTags,
    burglaryCrates,
    schoolGateRing,
    basketballProp,
    benches,
    carWashRollers,
    portCranes,
    getDistrictAt,
    getSurfaceHeight,
    queryColliders,
  };
}
