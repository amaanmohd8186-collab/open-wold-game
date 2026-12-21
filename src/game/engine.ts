import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { AirportFlightSystem } from './airportSystem';
import { gameAudio } from './audio';
import { CityLifeExtrasController } from './cityLifeExtras';
import { CricketShotKind, RealCricketMatchController } from './cricket';
import { CustomMapSystem, DEFAULT_CUSTOM_MAP_HUD } from './customMapSystem';
import {
  appendCharacterTextureFiles,
  deleteCharacterAsset,
  deleteMapAsset,
  deletePlaylistAssets,
  deleteVehicleAsset,
  loadAllVehicleAssets,
  loadCharacterAsset,
  loadMapAsset,
  loadPlaylistAssets,
  saveCharacterAsset,
  saveMapAsset,
  savePlaylistAssets,
  saveVehicleAsset,
  storedBlobsToFiles,
  updateCharacterSettings,
  updateMapSettings,
  updateVehicleFlipped,
} from './customStorage';
import { FunExtrasController } from './funSystems';
import {
  LoadedCustomVehicle,
  LoadedGlbCharacter,
  loadCustomGlbCharacter,
  loadCustomVehicleMesh,
} from './glbLoader';
import { Gta6Atmosphere } from './gta6Atmosphere';
import { CurvedHighwaySystem } from './curvedHighwaySystem';
import {
  FIGHT_CLUB_DOOR,
  GTA6_INTERIOR_Y,
  GYM_DOOR,
  Gta6Interiors,
  HOSPITAL_DOOR,
  MEGA_GARAGE_DOOR,
  PENTHOUSE_DOOR,
  POLICE_HQ_DOOR,
  SALON_DOOR,
  SHOWROOM_CARS,
  SHOWROOM_DOOR,
  STADIUM_DOOR,
  SUPERMART_DOOR,
} from './gta6Interiors';
import {
  FIGHT_CX,
  FIGHT_CZ,
  FIGHT_OPPONENTS,
  FIGHT_RING_Y,
  SALON_CX,
  SALON_CZ,
  STADIUM_CX,
  STADIUM_CZ,
} from './extraVenues';
import {
  GYM_ROOM_CX,
  GYM_ROOM_CZ,
  GYM_STATION_MAP,
  resetCharacterGymPose,
  toGymMachineHud,
  YOGA_POSE_NAMES,
} from './gymInterior';
import { Gta6PoliceAndWorld } from './gta6PoliceAndWorld';
import { renderUltra3dItemIcons } from './itemIconRenderer';
import {
  DEFAULT_LOBBY_PAINT_HEX,
  LOBBY_STAGE_CENTER,
  LOBBY_STAGE_Y,
  LOBBY_STARTER_KINDS,
  LobbyCameraPreset,
  LobbyShowcaseStage,
  LobbySpawnId,
} from './lobbyStage';
import { MapRealismUpgrade } from './mapRealismUpgrade';
import { getStationMeta, RailwayTrainSystem } from './railwaySystem';
import { RealismAnimationController } from './realismAnimations';
import { CityMotionExtras, RoofLadderDef } from './cityMotionExtras';
import { HighwayRealismSystem } from './highwayRealism';
import { isCoastalState, MAIN_BUS_ANCHOR, MAIN_CRUISE_ANCHOR, TransitTravelSystem } from './transitSystem';
import { VehicleCockpitRig } from './vehicleCockpit';
import { VoiceAnnouncer } from './voiceAnnouncer';
import { WorldMotionRealism } from './worldMotionRealism';
import {
  AMAR_JAWAN_POS,
  getHonourTitle,
  OperationTrishulSystem,
} from './operationTrishul';
import { NextGenRealismSystem } from './nextGenRealism';
import { NextGenWorldFX } from './nextGenWorldFX';
import { CharacterGTA4Motion } from './characterGTA4';
import { GTA4WorldPack } from './gta4WorldPack';
import { MapLifePack } from './mapLifePack';
import { PBRPolishSystem } from './pbrPolish';
import { IndiaLife3DPack } from './indiaLife3DPack';
import { SpaceMoonSystem } from './spaceMoonSystem';
import { BharatUpgradesSystem, type ProPackUiState } from './bharatUpgradesSystem';
import {
  Ultra3DAnimationsSystem,
  type DesiEmoteId,
  type Ultra3DUiState,
} from './ultra3DAnimations';
import {
  LANTERN_SOUK_ANCHOR,
  SoukAndMosqueFX,
} from './soukAndMosqueFX';
import {
  AsiaAndGymSystem,
  GYM_ARENA_ANCHOR,
  type AsiaEventId,
  type AsiaGymUiState,
  type GymDifficulty,
  type GymEventId,
} from './asiaAndGymSystem';
import {
  ISRO_OFFICE_ANCHOR,
  ISROOfficeSystem,
  type ISROOfficeUiState,
} from './isroOfficeSystem';
import {
  MELA_PARK_ANCHOR,
  MelaJhulaPark,
  type MelaParkUiState,
  type MelaRideId,
} from './melaJhulaPark';
import {
  INDIA_SPOTS,
  RealIndiaAndNpcPack,
  type IndiaSpotKey,
  type RealIndiaUiState,
} from './realIndiaPack';
import {
  REALISM_SPOTS,
  RealIndiaRealismPack,
  type RealismSpotKey,
  type RealismUpgradeUiState,
} from './realIndiaRealismPack';
import {
  buildChapterCutscene,
  buildStateArrivalCutscene,
  buildStateMissionCutscene,
  CutsceneController,
} from './cutsceneSystem';
import {
  BIOME_PLAYABLE_HALF,
  getStateInfo,
  getStateTravelMeta,
  MAIN_AIRPORT_ANCHOR,
  MAIN_RAILWAY_ANCHOR,
  StateWorldManager,
} from './stateWorlds';
import {
  ACHIEVEMENTS_CATALOG,
  ALL_LEONIDA_DISTRICTS,
  BEARD_STYLES,
  CHAPTER_MISSIONS,
  DRIVING_SCHOOL_GATES,
  FLIGHT_SCHOOL_GATES,
  INDIA_STATES_DATA,
  TATTOO_STYLES,
  VEHICLE_SPECS,
} from './data';
import { findRegionalItemById } from './indiaRegionalCatalog';
import {
  CharacterRig,
  createDynamicSpikeStripRig,
  createK9DogMesh,
  createLootPickupMesh,
  createNpcCharacter,
  createPoliceChopper,
  createProtagonistCharacter,
  createVehicleMesh,
  K9DogRig,
  PoliceChopperRig,
  VehicleRig,
} from './models';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  AchievementDef,
  ActionPopup,
  ActiveHeistHudState,
  ActiveLifestyleModal,
  AudioMixerSettings,
  BeardStyleId,
  CameraMode,
  CareerStats,
  ChapterMissionDef,
  CustomMapSettings,
  EmoteId,
  FinaleChoice,
  GameMode,
  GamePhase,
  GraphicsQuality,
  Gta6InteriorId,
  GymMiniGameHudState,
  PhysiqueTier,
  GymExerciseId,
  HairStyleId,
  HeistApproach,
  HeistCrewSelection,
  HeistStage,
  HeistTargetId,
  HornStyleId,
  HudSnapshot,
  InteractiveSpot,
  InteriorId,
  InventoryItemId,
  InventoryItemState,
  MetroViewMode,
  MinimapBlip,
  MissionMedal,
  OutfitId,
  PhotoModeState,
  PlaneControlAction,
  PlayerSkills,
  ProtagonistId,
  RadioStationId,
  RegionalBagEntry,
  RideableKind,
  RimStyleId,
  SideJobKind,
  SideJobState,
  SocialPost,
  SuspensionMode,
  TattooId,
  TimeOfDay,
  TintLevel,
  TrainControlAction,
  TransitControlAction,
  TransitMode,
  TurfZoneState,
  TurnSignalMode,
  VehicleKind,
  WeaponAttachmentFlags,
  WeaponId,
  WeaponSlotInfo,
  WeatherType,
  WorldEventKind,
  WorldEventState,
} from './types';
import {
  buildLeonidaWorld,
  BuiltWorld,
  ColliderBox,
  FINALE_CHOICES,
  WorldNpc,
  WorldTrailer,
  WorldVehicle,
  WorldZipline,
} from './world';

// Module-scope reusable scratch objects (lazily initialized on first use to prevent TDZ)
let _camPos: THREE.Vector3;
let _camTarget: THREE.Vector3;
let _camDesired: THREE.Vector3;
let _dummyMatrix: THREE.Matrix4;
let _dummyPos: THREE.Vector3;
let _dummyScale: THREE.Vector3;
let _dummyQuat: THREE.Quaternion;
let _bulletDir: THREE.Vector3;
let _bulletUp: THREE.Vector3;
let _skyColor: THREE.Color;
let _skyColorB: THREE.Color;
let _keyColor: THREE.Color;
let _keyColorB: THREE.Color;
let _hemiSky: THREE.Color;
let _hemiSkyB: THREE.Color;
let _hemiGround: THREE.Color;
let _hemiGroundB: THREE.Color;
let _rimColor: THREE.Color;
let _rimColorB: THREE.Color;
let _stormSky: THREE.Color;
let _flashSky: THREE.Color;
let _rainQuat: THREE.Quaternion;
let _charColorBase: THREE.Color;
let _charColorTarget: THREE.Color;
let _mudTintColor: THREE.Color;

function ensureScratchObjects() {
  if (_camPos) return;
  _camPos = new THREE.Vector3();
  _camTarget = new THREE.Vector3();
  _camDesired = new THREE.Vector3();
  _dummyMatrix = new THREE.Matrix4();
  _dummyPos = new THREE.Vector3();
  _dummyScale = new THREE.Vector3();
  _dummyQuat = new THREE.Quaternion();
  _bulletDir = new THREE.Vector3();
  _bulletUp = new THREE.Vector3(0, 1, 0);
  _skyColor = new THREE.Color();
  _skyColorB = new THREE.Color();
  _keyColor = new THREE.Color();
  _keyColorB = new THREE.Color();
  _hemiSky = new THREE.Color();
  _hemiSkyB = new THREE.Color();
  _hemiGround = new THREE.Color();
  _hemiGroundB = new THREE.Color();
  _rimColor = new THREE.Color();
  _rimColorB = new THREE.Color();
  _stormSky = new THREE.Color(0x1f2937);
  _flashSky = new THREE.Color(0xdbeafe);
  _rainQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0, -0.12));
  _charColorBase = new THREE.Color();
  _charColorTarget = new THREE.Color();
  _mudTintColor = new THREE.Color(0x5c4033);
}


interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

interface BulletTracer {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  fromPlayer: boolean;
  damage: number;
  canHeadshot?: boolean;
}

interface ExplosiveProjectile {
  active: boolean;
  kind: 'grenade' | 'rpg' | 'stinger' | 'molotov';
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  mesh: THREE.Group;
  targetVehicle?: WorldVehicle | null;
  targetChopper?: boolean;
}

const SAVE_STORAGE_KEY = 'leonida_vi_save_v1';

interface DayNightKeyframe {
  hour: number;
  skyHex: number;
  fogDensity: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  emissivePower: number;
  bulbPower: number;
  headlights: number;
}

const DAY_NIGHT_KEYFRAMES: DayNightKeyframe[] = [
  {
    hour: 0,
    skyHex: 0x070c1b,
    fogDensity: 0.00082,
    keyColor: 0x94a3b8,
    keyIntensity: 0.68,
    hemiSky: 0x1e293b,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.48,
    rimColor: 0xec4899,
    rimIntensity: 0.38,
    emissivePower: 0.72,
    bulbPower: 0.92,
    headlights: 1.75,
  },
  {
    hour: 5.0,
    skyHex: 0x161c36,
    fogDensity: 0.00075,
    keyColor: 0xb4b8e8,
    keyIntensity: 0.72,
    hemiSky: 0x3b4275,
    hemiGround: 0x1e1b2e,
    hemiIntensity: 0.52,
    rimColor: 0xf472b6,
    rimIntensity: 0.35,
    emissivePower: 0.62,
    bulbPower: 0.78,
    headlights: 1.45,
  },
  {
    hour: 6.5,
    skyHex: 0xf4a29e,
    fogDensity: 0.00062,
    keyColor: 0xffc6b3,
    keyIntensity: 1.55,
    hemiSky: 0xa5d8ff,
    hemiGround: 0x7c5a52,
    hemiIntensity: 0.68,
    rimColor: 0xfbbf24,
    rimIntensity: 0.32,
    emissivePower: 0.25,
    bulbPower: 0.38,
    headlights: 0.4,
  },
  {
    hour: 9.5,
    skyHex: 0x7dd3fc,
    fogDensity: 0.00042,
    keyColor: 0xfff5dc,
    keyIntensity: 1.95,
    hemiSky: 0xbae6fd,
    hemiGround: 0x8b735b,
    hemiIntensity: 0.76,
    rimColor: 0x93c5fd,
    rimIntensity: 0.25,
    emissivePower: 0.09,
    bulbPower: 0.14,
    headlights: 0.0,
  },
  {
    hour: 13.0,
    skyHex: 0x52b6f5,
    fogDensity: 0.00038,
    keyColor: 0xfffbeb,
    keyIntensity: 2.1,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x9c8266,
    hemiIntensity: 0.8,
    rimColor: 0xbae6fd,
    rimIntensity: 0.24,
    emissivePower: 0.08,
    bulbPower: 0.12,
    headlights: 0.0,
  },
  {
    hour: 17.5,
    skyHex: 0xf0936d,
    fogDensity: 0.00056,
    keyColor: 0xffcf87,
    keyIntensity: 1.85,
    hemiSky: 0x99d5f5,
    hemiGround: 0x946b54,
    hemiIntensity: 0.72,
    rimColor: 0xf472b6,
    rimIntensity: 0.34,
    emissivePower: 0.24,
    bulbPower: 0.45,
    headlights: 0.25,
  },
  {
    hour: 19.25,
    skyHex: 0x3b2d5e,
    fogDensity: 0.0007,
    keyColor: 0xe879f9,
    keyIntensity: 0.92,
    hemiSky: 0x4c1d95,
    hemiGround: 0x241935,
    hemiIntensity: 0.56,
    rimColor: 0x22d3ee,
    rimIntensity: 0.38,
    emissivePower: 0.58,
    bulbPower: 0.75,
    headlights: 1.35,
  },
  {
    hour: 21.5,
    skyHex: 0x0b1224,
    fogDensity: 0.00078,
    keyColor: 0xa5b4fc,
    keyIntensity: 0.76,
    hemiSky: 0x312e81,
    hemiGround: 0x1e1b2e,
    hemiIntensity: 0.52,
    rimColor: 0xf43f5e,
    rimIntensity: 0.4,
    emissivePower: 0.68,
    bulbPower: 0.88,
    headlights: 1.65,
  },
  {
    hour: 24.0,
    skyHex: 0x070c1b,
    fogDensity: 0.00082,
    keyColor: 0x94a3b8,
    keyIntensity: 0.68,
    hemiSky: 0x1e293b,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.48,
    rimColor: 0xec4899,
    rimIntensity: 0.38,
    emissivePower: 0.72,
    bulbPower: 0.92,
    headlights: 1.75,
  },
];

const TIME_JUMP_HOURS: Record<TimeOfDay, number> = {
  dawn: 6.5,
  day: 12.5,
  golden: 17.5,
  night: 22.0,
};

const VEHICLE_MOD_COLORS = [0xf43f5e, 0x22d3ee, 0xfbbf24, 0x10b981, 0x18181b, 0xf8fafc];

const OUTFIT_PALETTES: Record<
  ProtagonistId,
  Record<OutfitId, { top: number; inner: number; pants: number }>
> = {
  jason: {
    vice: { top: 0x15181e, inner: 0xf1f5f9, pants: 0x283d5a },
    kurta: { top: 0xfef3c7, inner: 0xd97706, pants: 0xf8fafc },
    tactical: { top: 0x18181b, inner: 0x334155, pants: 0x0f172a },
    neon: { top: 0x0284c7, inner: 0xfde047, pants: 0x1e293b },
    warrior: { top: 0xd29c76, inner: 0xd29c76, pants: 0x15181e },
  },
  lucia: {
    vice: { top: 0x2c332d, inner: 0x18181b, pants: 0x434b35 },
    kurta: { top: 0xf59e0b, inner: 0x7c2d12, pants: 0xf8fafc },
    tactical: { top: 0x18181b, inner: 0x475569, pants: 0x0f172a },
    neon: { top: 0x9333ea, inner: 0x22d3ee, pants: 0x1e1b4b },
    warrior: { top: 0x15171c, inner: 0x15171c, pants: 0x262d2c },
  },
};

const HAIR_COLORS: Record<ProtagonistId, Record<HairStyleId, number>> = {
  jason: {
    default: 0x4a3424,
    blonde: 0xd9a441,
    crimson: 0x7f1d1d,
    fade: 0x18181b,
  },
  lucia: {
    default: 0x1c1412,
    blonde: 0xc29248,
    crimson: 0x881337,
    fade: 0x09090b,
  },
};

const SIDE_JOB_POINTS = [
  { label: 'Ocean Drive Hotel', x: 72, z: -18 },
  { label: 'Pegassi Tower Steps', x: 0, z: -41 },
  { label: 'Sharma Kirana Chowk', x: 19, z: 44 },
  { label: "Brian's Marina Pier", x: 86, z: 54 },
  { label: 'Little Cuba Safehouse', x: -44, z: 54 },
  { label: 'Central Chai Tapri', x: 18, z: 28 },
];

function createInitialWeapons(): WeaponSlotInfo[] {
  return [
    {
      id: 'fists',
      name: 'Street Brawl',
      shortName: 'Fists',
      unlocked: true,
      ammo: 0,
      maxMag: 0,
      reserveAmmo: 0,
      damage: 25,
      fireRate: 0.34,
      range: 2.5,
      isMelee: true,
    },
    {
      id: 'bat',
      name: 'Desi Cricket Bat',
      shortName: 'Bat',
      unlocked: true,
      ammo: 0,
      maxMag: 0,
      reserveAmmo: 0,
      damage: 48,
      fireRate: 0.44,
      range: 2.9,
      isMelee: true,
    },
    {
      id: 'katana',
      name: 'Neon Cyber Katana',
      shortName: 'Katana',
      unlocked: false,
      ammo: 0,
      maxMag: 0,
      reserveAmmo: 0,
      damage: 82,
      fireRate: 0.3,
      range: 3.3,
      isMelee: true,
    },
    {
      id: 'chainsaw',
      name: 'Vice Street Chainsaw',
      shortName: 'Saw',
      unlocked: false,
      ammo: 0,
      maxMag: 0,
      reserveAmmo: 0,
      damage: 98,
      fireRate: 0.2,
      range: 3.1,
      isMelee: true,
    },
    {
      id: 'pistol',
      name: 'Vice 9mm Pistol',
      shortName: '9mm',
      unlocked: true,
      ammo: 12,
      maxMag: 12,
      reserveAmmo: 84,
      damage: 38,
      fireRate: 0.24,
      range: 44,
      isMelee: false,
    },
    {
      id: 'smg',
      name: 'Tec-9 Micro SMG',
      shortName: 'SMG',
      unlocked: false,
      ammo: 32,
      maxMag: 32,
      reserveAmmo: 128,
      damage: 24,
      fireRate: 0.085,
      range: 38,
      isMelee: false,
    },
    {
      id: 'shotgun',
      name: 'Pump Shotgun',
      shortName: 'Shotgun',
      unlocked: false,
      ammo: 6,
      maxMag: 6,
      reserveAmmo: 18,
      damage: 84,
      fireRate: 0.72,
      range: 22,
      isMelee: false,
    },
    {
      id: 'rifle',
      name: 'AK-47 Carbine',
      shortName: 'AK-47',
      unlocked: false,
      ammo: 30,
      maxMag: 30,
      reserveAmmo: 90,
      damage: 34,
      fireRate: 0.115,
      range: 54,
      isMelee: false,
    },
    {
      id: 'sniper',
      name: 'Longshot 50 Sniper',
      shortName: 'Sniper',
      unlocked: false,
      ammo: 5,
      maxMag: 5,
      reserveAmmo: 20,
      damage: 145,
      fireRate: 0.92,
      range: 135,
      isMelee: false,
    },
    {
      id: 'minigun',
      name: 'V8 Vulcan Minigun',
      shortName: 'Minigun',
      unlocked: false,
      ammo: 200,
      maxMag: 200,
      reserveAmmo: 400,
      damage: 28,
      fireRate: 0.055,
      range: 64,
      isMelee: false,
    },
    {
      id: 'rpg',
      name: 'RPG-7 Launcher',
      shortName: 'RPG',
      unlocked: false,
      ammo: 1,
      maxMag: 1,
      reserveAmmo: 4,
      damage: 220,
      fireRate: 1.35,
      range: 100,
      isMelee: false,
    },
    {
      id: 'grenade',
      name: 'Frag Grenade',
      shortName: 'Frag',
      unlocked: false,
      ammo: 3,
      maxMag: 3,
      reserveAmmo: 6,
      damage: 175,
      fireRate: 0.72,
      range: 30,
      isMelee: false,
    },
    {
      id: 'katta',
      name: 'Desi Sawed-Off Katta',
      shortName: 'Katta',
      unlocked: false,
      ammo: 2,
      maxMag: 2,
      reserveAmmo: 16,
      damage: 120,
      fireRate: 0.65,
      range: 18,
      isMelee: false,
    },
    {
      id: 'taser',
      name: 'Shock Stun Taser',
      shortName: 'Taser',
      unlocked: false,
      ammo: 8,
      maxMag: 8,
      reserveAmmo: 24,
      damage: 10,
      fireRate: 0.48,
      range: 16,
      isMelee: false,
    },
    {
      id: 'flamethrower',
      name: 'Inferno Flamethrower',
      shortName: 'Flame',
      unlocked: false,
      ammo: 100,
      maxMag: 100,
      reserveAmmo: 200,
      damage: 22,
      fireRate: 0.09,
      range: 13,
      isMelee: false,
    },
    {
      id: 'stinger',
      name: 'Stinger Homing Launcher',
      shortName: 'Stinger',
      unlocked: false,
      ammo: 1,
      maxMag: 1,
      reserveAmmo: 5,
      damage: 250,
      fireRate: 1.45,
      range: 130,
      isMelee: false,
    },
    {
      id: 'sticky_c4',
      name: 'Remote Sticky C4',
      shortName: 'C4',
      unlocked: false,
      ammo: 4,
      maxMag: 4,
      reserveAmmo: 8,
      damage: 240,
      fireRate: 0.52,
      range: 22,
      isMelee: false,
    },
    {
      id: 'molotov',
      name: 'Molotov Cocktail',
      shortName: 'Molotov',
      unlocked: false,
      ammo: 3,
      maxMag: 3,
      reserveAmmo: 6,
      damage: 95,
      fireRate: 0.68,
      range: 26,
      isMelee: false,
    },
  ];
}

function createInitialInventory(): InventoryItemState[] {
  return [
    {
      id: 'chai',
      name: 'Masala Chai',
      shortName: 'Chai',
      effectLabel: '+15 HP · +40 Stam',
      count: 1,
    },
    {
      id: 'lassi',
      name: 'Cold Lassi & Snacks',
      shortName: 'Lassi',
      effectLabel: '+35 HP · +100 Stam',
      count: 1,
    },
    {
      id: 'medkit',
      name: 'First Aid Medkit',
      shortName: 'Medkit',
      effectLabel: '+75 HP',
      count: 1,
    },
    {
      id: 'vest',
      name: 'Kevlar Armor Vest',
      shortName: 'Vest',
      effectLabel: '+100 Armor',
      count: 0,
    },
    {
      id: 'disguise',
      name: 'Street Kurta Disguise',
      shortName: 'Kurta',
      effectLabel: '-2 Wanted Stars',
      count: 0,
    },
  ];
}

export class LeonidaEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private world: BuiltWorld;
  private rigs: Record<ProtagonistId, CharacterRig>;
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private isSoftwareGl: boolean;

  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private elapsed = 0;
  private hudEmitTimer = 0;
  private frameCounter = 0;
  private avgFrameMs = 16.6;
  private adaptiveDprScale = 1.0;
  private fpsAdjustCooldown = 2.0;
  private throttledShadows = false;
  private readonly _topLightIdx = new Int16Array(4);
  private readonly _topLightD2 = new Float64Array(4);
  private playerHeadlightSpot: THREE.SpotLight;
  private chopperSpotlight: THREE.SpotLight;
  private nightPoolLights: THREE.PointLight[] = [];
  private interiorPoolLights: THREE.PointLight[] = [];
  private movingGroundVehicles: WorldVehicle[] = [];

  // Game state
  private phase: GamePhase = 'title';
  private protagonist: ProtagonistId = 'jason';
  private gameTimeHours = 18.75;
  private dayCycleAuto = true;
  private weather: WeatherType = 'clear';
  private weatherAuto = true;
  private weatherAutoTimer = 55;
  private wetness = 0;
  private lightningFlash = 0;
  private lightningTimer = 6;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private sunOffsetX = -85;
  private sunOffsetY = 65;
  private sunOffsetZ = 55;
  private cameraMode: CameraMode = 'chase';
  private health = 100;
  private maxHealth = 100;
  private armor = 50;
  private hunger = 100;
  private cash = 4500;
  private respect = 150;
  private kills = 0;
  private fitnessLevel = 1;
  private stamina = 100;
  private spotCooldown = 0;
  private workoutTimer = 0;
  private readonly workoutDuration = 3.2;
  private activeGymStation: GymExerciseId | null = null;
  private gymLastRep = 0;
  private gymSetsCompleted = 0;
  private gymStationGraceTimer = 0;
  private workoutPump = 0;
  private gymHudEmitAccum = 0;
  private gymMiniGame: {
    mode: 'yoga' | 'hiit';
    cursorPct: number;
    dir: 1 | -1;
    zoneStartPct: number;
    zoneEndPct: number;
    combo: number;
    hits: number;
    score: number;
    energyPct: number;
    speedKmh: number;
    inclinePct: number;
    intensity: number;
    feedback: string | null;
    feedbackTone: 'gold' | 'emerald' | 'rose' | null;
    feedbackTimer: number;
  } | null = null;
  private salonChair: 'barber' | 'tattoo' | null = null;
  private salonChairGrace = 0;
  private garageSelectedSlot = 0;
  private fightState = {
    active: false,
    surface: 'boxing' as 'boxing' | 'akhaada',
    round: 1,
    playerHp: 100,
    enemyHp: 90,
    stamina: 100,
    combo: 0,
    wins: 0,
    blocking: false,
    blockTimer: 0,
    playerAnim: 'idle' as 'idle' | 'jab' | 'heavy' | 'block' | 'dodge' | 'hurt' | 'ko' | 'win',
    playerAnimT: 0,
    playerAnimDur: 0.3,
    dodgeDir: 1,
    dodgeIframes: 0,
    enemyAnim: 'idle' as 'idle' | 'windup' | 'strike' | 'hurt' | 'ko' | 'win',
    enemyAnimT: 0,
    enemyAnimDur: 0.35,
    enemyCooldown: 1.5,
    windupTimer: 0,
    result: null as 'win' | 'loss' | 'champion' | null,
    hudAccum: 0,
  };
  private footballState = {
    active: false,
    kicksTaken: 0,
    maxKicks: 5,
    playerGoals: 0,
    aiGoals: 0,
    powerPct: 55,
    powerDir: 1 as 1 | -1,
    phase: 'aim' as 'aim' | 'flight' | 'result' | 'done',
    flightT: 0,
    targetDir: 0 as -1 | 0 | 1,
    shotPower: 0.72,
    keeperDive: 0 as -1 | 0 | 1,
    resultTimer: 0,
    isGoal: false,
    lastCall: null as string | null,
    lastTone: null as 'gold' | 'emerald' | 'rose' | null,
    kickT: 0,
    hudAccum: 0,
  };
  private receiveTimer = 0;
  private receiveHeading = 0;
  private cameraYawOffset = 0;
  private cameraPitchOffset = 0.08;
  private wantedStars = 0;
  private wantedCooldown = 0;
  private driftCombo = 0;
  private hitstopTimer = 0;
  private cameraShake = 0;
  private selectedEnding: FinaleChoice | null = null;
  private tankCooldown = 0;
  private minigunSpinAngle = 0;
  private slowMoTimer = 0;
  private activeStuntRampIdx = -1;
  private activeRampage: {
    id: string;
    name: string;
    weapon: WeaponId;
    kills: number;
    targetKills: number;
    timeLeft: number;
  } | null = null;
  private importExportTargets: VehicleKind[] = ['cheetah', 'pegassi', 'convertible', 'truck'];
  private importExportDelivered: VehicleKind[] = [];
  private vigilanteNpcId: string | null = null;

  // Lifestyle, Appearance, Side Jobs, Turfs & Custom GLB State
  private activeOutfit: Record<ProtagonistId, OutfitId> = { jason: 'vice', lucia: 'vice' };
  private activeHair: Record<ProtagonistId, HairStyleId> = { jason: 'default', lucia: 'default' };
  private sunglassesOn: Record<ProtagonistId, boolean> = { jason: true, lucia: false };
  private maskOn: Record<ProtagonistId, boolean> = { jason: false, lucia: false };
  private customGlb: Record<ProtagonistId, LoadedGlbCharacter | null> = { jason: null, lucia: null };
  private customGlbName: Record<ProtagonistId, string | null> = { jason: null, lucia: null };
  private customGlbScale: Record<ProtagonistId, number> = { jason: 1, lucia: 1 };
  private customGlbArmRelax: Record<ProtagonistId, number> = { jason: 0, lucia: 0 };
  private customGlbMeta: Record<
    ProtagonistId,
    { modeLabel: string; hasTexture: boolean; format: string } | null
  > = { jason: null, lucia: null };
  private customVehicles = new Map<VehicleKind, LoadedCustomVehicle>();
  private activeModal: ActiveLifestyleModal = null;
  private activeJob: SideJobState | null = null;
  private turfIncomeTimer = 25;
  private heistCooldown = 0;
  private extraPatrolTimer = 0;
  private policeChopper: PoliceChopperRig;
  private chopperActive = false;
  private chopperX = 0;
  private chopperY = 28;
  private chopperZ = 0;
  private chopperFireTimer = 1.4;
  private smokeSpawnTimer = 0;
  private activeInterior: InteriorId = null;
  private radioStation: RadioStationId = 'off';
  private savedCarStation: RadioStationId = 'flash_fm';
  private vaultDoorAngle = 0;
  private vehiclePuncturedTimer = 0;
  private nitroWhooshCooldown = 0;
  private policeScannerTimer = 4.5;
  private nitroFuel = 100;
  private nitroActive = false;
  private npcChatter: { speaker: string; line: string } | null = null;
  private npcChatterTimer = 0;
  private pendingEmpireCash = 0;
  private superJumpCheat = false;
  private lowGravityCheat = false;
  private isTouchDevice = false;
  private contextLost = false;
  private contextLostTimer: number | null = null;
  private onFatalContextLoss?: () => void;
  private freefallTimer = 0;
  private plantedC4: Array<{ x: number; y: number; z: number; mesh: THREE.Group }> = [];
  private molotovFires: Array<{ x: number; y: number; z: number; timer: number; tickTimer: number }> = [];

  // Weapons, Tactical Actions, Lobby & Career State
  private weapons: WeaponSlotInfo[] = createInitialWeapons();
  private equippedWeapon: WeaponId = 'pistol';
  private weaponMods: WeaponAttachmentFlags = {
    suppressor: false,
    extMag: false,
    redDot: false,
    goldFinish: false,
  };
  private inventory: InventoryItemState[] = createInitialInventory();
  private fireCooldown = 0;
  private reloadTimer = 0;
  private attackAnimTimer = 0;
  private muzzleFlashTimer = 0;
  private firingHeld = false;
  private isAiming = false;
  private isCrouching = false;
  private dodgeTimer = 0;
  private dodgeDirX = 0;
  private dodgeDirZ = 0;
  private gunfireAlertTimer = 0;
  private dynamicLootCounter = 0;
  private gameMode: GameMode = 'story';
  private graphicsQuality: GraphicsQuality = 'ultra_8k';
  private lobbyStarterVehicle: VehicleKind = 'pegassi';
  private partnerMode: 'follow' | 'hold' = 'follow';
  private partnerX = 2.4;
  private partnerZ = 26.8;
  private partnerHeading = 0;
  private partnerWalkCycle = 0;
  private partnerAttackCooldown = 0.8;
  private autoSaveTimer = 10;
  private gatorBiteCooldown = 0;
  private explosivePool: ExplosiveProjectile[] = [];
  private explosiveCursor = 0;
  private outcomeState: { kind: 'wasted' | 'busted'; timer: number; subtitle: string } | null = null;
  private isRidingMetro = false;
  private metroRideTimer = 0;
  private metroAngle = 0;
  private metroSpeed = 0.24;
  private metroDwellTimer = 0;
  private metroLastStop = -1;
  private metroDoorAnim = 0;
  private metroStrapSwing = 0;
  private metroViewMode: MetroViewMode = 'cabin';
  private metroNextStation = 'East Central';
  private slideTimer = 0;
  private slideDirX = 0;
  private slideDirZ = 0;
  private activeLadder: RoofLadderDef | null = null;
  private ladderY = 0;
  private ladderStepAccum = 0;
  private mantleDeck: { minX: number; maxX: number; minZ: number; maxZ: number; y: number } | null = null;
  private smoothHeadYaw = 0;
  private lastBumpOffsetY = 0;
  private lastBumpPitch = 0;
  private yachtCooldown = 0;
  private atmCooldowns: Record<string, number> = {};
  private storeRobCooldowns: Record<string, number> = {};
  private robberyActive: { spotId: string; shopName: string; progress: number } | null = null;
  private boxingState: { tier: number; npcId: string; fighterName: string; bet: number; prize: number } | null = null;
  private boxingTier = 1;
  private dualWield = false;
  private weaponWheelOpen = false;
  private keyQHoldStart = 0;
  private keyQHandledAsWheel = false;
  private sharpshooterBonus = false;
  private hydraulicTiltTimer = 0;
  private hydraulicTiltSide = 1;
  private activeBoatRace: {
    checkpoint: number;
    totalCheckpoints: number;
    timeLeft: number;
    prize: number;
  } | null = null;

  // Next-Gen Gameplay, UI, Map, Character & Tool Extensions
  private festivalMode = false;
  private festivalFireworkTimer = 0.6;
  private patangCooldown = 0;
  private autoDrs = true;
  private squadActive = false;
  private railCrossingClosed = false;
  private railHornPlayed = false;
  private cricketController!: RealCricketMatchController;
  private mainWorldGroup!: THREE.Group;
  private mainGetSurfaceHeight!: (x: number, z: number) => number;
  private mainVehicles: WorldVehicle[] = [];
  private mainNpcs: WorldNpc[] = [];
  private stateWorlds!: StateWorldManager;
  private airportSystem!: AirportFlightSystem;
  private railwaySystem!: RailwayTrainSystem;
  private funExtras!: FunExtrasController;
  private voiceAnnouncer!: VoiceAnnouncer;
  private gta6Atmosphere!: Gta6Atmosphere;
  private gta6World!: Gta6PoliceAndWorld;
  private gta6Interiors!: Gta6Interiors;
  private transitSystem!: TransitTravelSystem;
  private mapRealism!: MapRealismUpgrade;
  private curvedHighways!: CurvedHighwaySystem;
  private vehicleCockpit!: VehicleCockpitRig;
  private highwayRealism!: HighwayRealismSystem;
  private cityMotion!: CityMotionExtras;
  private worldMotionRealism!: WorldMotionRealism;
  private trishul!: OperationTrishulSystem;
  private nextGenRealism: NextGenRealismSystem | null = null;
  private nextGenWorldFX: NextGenWorldFX | null = null;
  private camCornerLean = 0;
  private characterGTA4 = new CharacterGTA4Motion();
  private gta4World: GTA4WorldPack | null = null;
  private mapLifePack: MapLifePack | null = null;
  private pbrPolish = new PBRPolishSystem();
  private indiaLifePack: IndiaLife3DPack | null = null;
  private bharatProPack: BharatUpgradesSystem | null = null;
  private ultra3DAnim: Ultra3DAnimationsSystem | null = null;
  private soukMosqueFx: SoukAndMosqueFX | null = null;
  private asiaGym: AsiaAndGymSystem | null = null;
  private isroOffice: ISROOfficeSystem | null = null;
  private melaPark: MelaJhulaPark | null = null;
  private realIndia: RealIndiaAndNpcPack | null = null;
  private realismPack: RealIndiaRealismPack | null = null;
  private spaceSystem = new SpaceMoonSystem();
  private musicalHornIdx = 0;
  private postcardCount = 0;
  private regionalBag: RegionalBagEntry[] = [];
  private regionalCollectedIds = new Set<string>();
  private currentCityName: string | null = null;
  private upiPayment: HudSnapshot['upiPayment'] = null;
  private upiTimer = 0;
  private cutscenes!: CutsceneController;
  private honour = 0;
  private incomingCall: { id: string; caller: string; role: string; line: string } | null = null;
  private incomingCallTimer = 0;
  private pendingTacticalChoice: HudSnapshot['tacticalChoice'] = null;
  private completedStateChallenges = new Set<string>();
  private lastHornX = 0;
  private lastHornZ = 0;
  private lastHornTimer = 0;
  private stateTrafficBumpCooldown = 0;
  private activeBorderWarning: string | null = null;
  private borderAlertCooldown = 0;
  private cockpitHiddenBody: THREE.Object3D | null = null;
  private prevVehicleSpeed = 0;
  private policeTipCooldown = 0;
  private mapRealismColliders: ColliderBox[] = [];
  private customMapSystem!: CustomMapSystem;
  private lobbyStage!: LobbyShowcaseStage;
  private lobbyPaintHex: number | null = DEFAULT_LOBBY_PAINT_HEX;
  private lobbyNeonOn = true;
  private lobbySpoilerOn = false;
  private lobbyHiddenVehicles = new Set<WorldVehicle>();
  private lobbyHiddenNpcs = new Set<WorldNpc>();
  private lobbySpawnedStarter: WorldVehicle | null = null;
  private item3dIcons: Record<string, string> = {};
  private activeGta6Interior: Gta6InteriorId = null;
  private gta6ReturnPos = { x: 0, z: 0, heading: 0 };
  private supermartRobActive = false;
  private supermartRobTimer = 0;
  private supermartRobCooldown = 0;
  private releaseFlashAlpha = 0;
  private openHeistPlannerSignal = 0;
  private lastShotPoint: { x: number; z: number } | null = null;
  private prevStuntFlag = false;
  private readonly _sunDirScratch = new THREE.Vector3(0.4, 0.7, 0.3);
  private plannedHeist: {
    targetId: HeistTargetId;
    targetName: string;
    approach: HeistApproach;
    crew: HeistCrewSelection;
    grossTake: number;
    crewCutPct: number;
    netTake: number;
    stage: HeistStage;
    vaultX: number;
    vaultZ: number;
    escapeX: number;
    escapeZ: number;
    breachTimer: number;
    breachDur: number;
    hacking: boolean;
    guardsSpawned: boolean;
  } | null = null;
  private isRidingGondola = false;
  private openMapSignal = 0;
  private realismAnim!: RealismAnimationController;
  private readonly _doorAnimOut = { x: 0, y: 0, z: 0, heading: 0 };
  private isInCover = false;
  private coverNormalX = 0;
  private coverNormalZ = 1;
  private isSitting = false;
  private sitBenchX = 0;
  private sitBenchZ = 0;
  private sitBenchHeading = 0;
  private carriedNpc: WorldNpc | null = null;
  private refuelState: {
    vehicle: WorldVehicle;
    timer: number;
    dur: number;
    tickAccum: number;
    stationName: string;
  } | null = null;
  private carWashTimer = 0;
  private carWashVehicle: WorldVehicle | null = null;
  private carWashSfxCooldown = 0;
  private crashFlashAlpha = 0;
  private sipTimer = 0;
  private usingPhone = false;
  private fistBumpTimer = 0;
  private idleLifeTimer = 0;
  private skidStopTimer = 0;
  private prevFootSpeed = 0;
  private lastFootStepSign = 1;
  private tireTrackTimer = 0;
  private breathTimer = 0;
  private meleeComboStep = 0;
  private meleeComboResetTimer = 0;
  private recoilKick = 0;
  private reloadClickPlayed = false;
  private nearbyContextPrompt: string | null = null;
  private pendingEnterWasOccupied = false;
  private readonly _biomeScratchVec = new THREE.Vector3();
  private readonly _biomeScratchCol = new THREE.Color();
  private attachedTrailer: WorldTrailer | null = null;
  private hotwireState: {
    vehicleId: string;
    vehicleName: string;
    stage: number;
    totalStages: number;
    cursorPct: number;
    cursorDir: number;
    targetStart: number;
    targetWidth: number;
    timeLeft: number;
    alarmCooldown: number;
  } | null = null;
  private dhabaShiftState: {
    customerName: string;
    orderId: 'chai' | 'paratha' | 'lassi' | 'samosa';
    orderLabel: string;
    patience: number;
    maxPatience: number;
    served: number;
    goal: number;
    combo: number;
    earnings: number;
    timeLeft: number;
  } | null = null;
  private rallyTriathlonState: {
    kind: 'chiliad_rally' | 'triathlon';
    title: string;
    stageLabel: string;
    checkpoint: number;
    totalCheckpoints: number;
    timeLeft: number;
    prize: number;
    checkpoints: Array<{ x: number; z: number; label: string; stage: string }>;
  } | null = null;
  private sniperContractState: {
    targetName: string;
    district: string;
    timeLeft: number;
    rewardCash: number;
    sniperBonus: number;
    targetX: number;
    targetZ: number;
    targetNpcId: string;
  } | null = null;
  private bossAmbushState: { bossNpcId: string; driverSuvId: string } | null = null;
  private bossAmbushCooldown = 48;
  private dynamicSpikeStrips: Array<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    heading: number;
    timer: number;
    mesh: THREE.Group;
  }> = [];
  private spikeDeployCooldown = 14;
  private muscle = 35;
  private fat = 20;
  private beardStyle: Record<ProtagonistId, BeardStyleId> = { jason: 'stubble', lucia: 'none' };
  private tattooStyle: Record<ProtagonistId, TattooId> = { jason: 'none', lucia: 'none' };
  private superBmxCheat = false;
  private area69AlertCooldown = 0;
  private schoolMedals: Record<'driving' | 'flight', MissionMedal | null> = { driving: null, flight: null };
  private lowriderBattle: {
    score: number;
    targetScore: number;
    timeLeft: number;
    targetKey: 'up' | 'down' | 'left' | 'right';
    prize: number;
  } | null = null;
  private basketballState: {
    shotsLeft: number;
    points: number;
    meterPct: number;
    meterDir: number;
    prize: number;
  } | null = null;
  private burglaryState: {
    cratesLeft: number;
    totalCrates: number;
    noisePct: number;
    timeLeft: number;
    cashLooted: number;
  } | null = null;
  private schoolState: {
    kind: 'driving' | 'flight';
    title: string;
    gateIndex: number;
    totalGates: number;
    timeLeft: number;
    targetX: number;
    targetY: number;
    targetZ: number;
  } | null = null;
  private missionMedals: Record<number, MissionMedal> = {};
  private lastFailedChapterId: string | null = null;
  private activeWorldEvent: WorldEventState | null = null;
  private worldEventSpawnTimer = 26;
  private damageIndicator: { angleRad: number; intensity: number; timer: number } | null = null;
  private hitFlashTimer = 0;
  private actionPopups: ActionPopup[] = [];
  private popupTimers: Map<number, number> = new Map();
  private popupNextId = 1;
  private hudMinimal = false;
  private discoveredDistricts = new Set<string>(['Delhi NCR (India Gate)']);
  private activeIndianStateOverride: { name: string; x: number; z: number } | null = null;
  private vipSirenOn = false;
  private specialMeter = 100;
  private specialActiveTimer = 0;
  private skills: PlayerSkills = { stamina: 24, strength: 20, driving: 28, shooting: 22 };
  private k9Active = false;
  private k9Rig!: K9DogRig;
  private k9X = -1.6;
  private k9Z = 27.2;
  private k9Heading = 0;
  private k9WalkCycle = 0;
  private k9AttackCooldown = 0;
  private activeEmote: EmoteId | null = null;
  private emoteTimer = 0;
  private photoMode: PhotoModeState = {
    active: false,
    fov: 50,
    filter: 'normal',
    hideUi: false,
    yaw: 0.45,
    pitch: 0.22,
    heightOffset: 1.65,
    orbitDist: 6.4,
  };
  private careerStats: CareerStats = {
    distanceKm: 0,
    cashEarned: 0,
    shotsFired: 0,
    stuntsCleared: 0,
    eventsCleared: 0,
    goldMedals: 0,
    maxSpeedKmh: 0,
  };
  private achievements: AchievementDef[] = ACHIEVEMENTS_CATALOG.map((a) => ({
    ...a,
    unlocked: false,
  }));
  private prevTrackX = 0;
  private prevTrackZ = 25;
  private shootingRangeState: {
    hits: number;
    targetGoal: number;
    timeLeft: number;
  } | null = null;
  private danceMiniGame: {
    score: number;
    combo: number;
    timeLeft: number;
    targetDir: 'up' | 'down' | 'left' | 'right';
    beatTimer: number;
    beatPeriod: number;
  } | null = null;
  private skySwitchTransition: {
    timer: number;
    duration: number;
    fromX: number;
    fromY: number;
    fromZ: number;
    toX: number;
    toY: number;
    toZ: number;
  } | null = null;

  // Player on-foot state
  private playerX = 0;
  private playerY = 0;
  private playerZ = 28;
  private playerVx = 0;
  private playerVz = 0;
  private playerVy = 0;
  private playerHeading = 0;
  private playerTurnLean = 0;
  private playerLandSquat = 0;
  private playerGrounded = true;
  private isSwimming = false;
  private isDiving = false;
  private diveDepth = 0;
  private oxygen = 100;
  private sharkBiteCooldown = 0;
  private gasStationServiceCooldown = 0;
  private fuelAlertCooldown = 0;
  private isParachuting = false;
  private parachuteOpen = false;
  private activeZipline: { line: WorldZipline; reverse: boolean; progress: number } | null = null;
  private followers = 1420;
  private socialFeed: SocialPost[] = [
    {
      id: 'init_1',
      author: 'OceanDriveVibes',
      handle: '@oceandrive_vi',
      caption: 'Sunset neon lights hitting different on Ocean Drive tonight! Watch out for Pegassi racers.',
      likes: 8420,
      tag: 'VICE NIGHTS',
      timeStr: '17:02',
    },
    {
      id: 'init_2',
      author: 'ViceBayDiver',
      handle: '@reef_hunter',
      caption: 'Spotted reef sharks and a sunken pirate chest near Vice Bay coral beds! Bring oxygen!',
      likes: 5190,
      tag: 'VICE BAY',
      timeStr: '16:45',
    },
  ];
  private swimSplashTimer = 0;
  private walkCycle = 0;
  private bikeEjectTimer = 0;
  private bikeEjectVx = 0;
  private bikeEjectVz = 0;
  private charWetness = 0;
  private mudLevel = 0;
  private blinkTimer = 2.6;
  private blinkCloseTimer = 0;
  private ponytailSpringPitch = 0;
  private ponytailSpringVel = 0;
  private clothSpringPitch = 0;
  private clothSpringVel = 0;
  private playerRagdollTimer = 0;
  private playerRagdollVx = 0;
  private playerRagdollVz = 0;
  private playerRagdollSpin = 0;
  private vaultTimer = 0;
  private vaultStartX = 0;
  private vaultStartZ = 0;
  private vaultEndX = 0;
  private vaultEndZ = 0;
  private vaultBaseY = 0;
  private vaultPeakY = 0;

  // Driving & Ride state
  private currentVehicle: WorldVehicle | null = null;
  private isDrifting = false;
  private isRidingFerris = false;
  private ferrisRideTimer = 0;
  private vehicleAirTime = 0;
  private payNSprayCooldown = 0;

  // Lights, stunts, seatbelt, cameras, trunk, road GPS, street life & RC drone
  private cityExtras!: CityLifeExtrasController;
  private turnSignal: TurnSignalMode = 'off';
  private blinkerTimer = 0;
  private blinkerOn = false;
  private reverseBeepTimer = 0;
  private lastGearIndex = 0;
  private backfireTimer = 0;
  private isBurnout = false;
  private isWheelie = false;
  private wheelieDuration = 0;
  private wheelieRewarded = false;
  private isStoppie = false;
  private seatbeltOn = false;
  private lookBehind = false;
  private killCam: { timer: number; duration: number; x: number; y: number; z: number; yaw: number } | null = null;
  private cinematicCamTimer = 0;
  private cinematicCamIdx = 0;
  private openTrunkVehicle: WorldVehicle | null = null;
  private trunkStashCounts = { ammoMags: 2, medkits: 1, vests: 1, chai: 1 };
  private gpsRoute: Array<{ x: number; z: number }> = [];
  private gpsTurnHint: string | null = null;
  private gpsCacheX = 99999;
  private gpsCacheZ = 99999;
  private gpsCacheTx = 99999;
  private gpsCacheTz = 99999;
  private gpsCacheBiome = '__init__';
  private echallanFlashAlpha = 0;
  private echallanCooldown = 0;
  private templeBellTimer = 10;
  private petDogTimer = 0;
  private baraatNearby = false;
  private wasVehicleAirborne = false;
  private rearWheelSpin = 0;
  private virtualWheelie = false;
  private droneYawInput = 0;
  private activeRace: {
    title: string;
    checkpoint: number;
    totalCheckpoints: number;
    timeLeft: number;
    position: number;
    totalRacers: number;
  } | null = null;

  // 8-Mission Progression
  private nextChapterIndex = 0;
  private completedChapters = new Set<number>();
  private activeMission: {
    def: ChapterMissionDef;
    step: number;
    timeLeft: number;
    spawnedStepEnemies: boolean;
  } | null = null;
  private storyBanner: HudSnapshot['storyBanner'] = null;
  private bannerTimer = 0;
  private customWaypoint: { x: number; z: number } | null = null;

  // Pooled InstancedMesh particles (64 particles)
  private particlePool: Particle[] = [];
  private particleInstanced: THREE.InstancedMesh;
  private particleSpawnCursor = 0;

  // Pooled InstancedMesh bullet tracers (32 bullets)
  private bulletPool: BulletTracer[] = [];
  private bulletInstanced: THREE.InstancedMesh;
  private bulletCursor = 0;

  // Tropical Rain Streaks (360 instanced drops)
  private rainInstanced: THREE.InstancedMesh;
  private rainDrops: Array<{ x: number; y: number; z: number; speed: number }> = [];

  // Pooled Drift Tire Skid Marks (240 decals)
  private skidInstanced: THREE.InstancedMesh;
  private skidMarks: Array<{ active: boolean; x: number; y: number; z: number; heading: number; life: number }> = [];
  private skidCursor = 0;
  private skidSpawnTimer = 0;

  // Pooled Brass Bullet Shell Casings (24 instances)
  private shellInstanced: THREE.InstancedMesh;
  private shellPool: Array<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    rx: number;
    ry: number;
    life: number;
  }> = [];
  private shellCursor = 0;

  // Input state
  private heldKeys = new Set<string>();
  private resizeObserver: ResizeObserver | null = null;
  private virtualInput = {
    stickX: 0,
    stickY: 0,
    gas: false,
    brake: false,
    action: false,
    nitro: false,
    ascend: false,
    descend: false,
  };

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onFatalContextLoss?: () => void,
  ) {
    ensureScratchObjects();
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onFatalContextLoss = onFatalContextLoss;


    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches);

    const contextTiers: WebGLContextAttributes[] = [
      {
        antialias: true,
        alpha: false,
        depth: true,
        stencil: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      },
      {
        antialias: false,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      },
      {
        antialias: false,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: false,
        preserveDrawingBuffer: false,
      },
    ];

    let createdRenderer: THREE.WebGLRenderer | null = null;
    let usedLowTier = false;
    let creationReason = '';

    for (let i = 0; i < contextTiers.length; i++) {
      const attrs = contextTiers[i];
      const canvas = document.createElement('canvas');
      let tierReason = '';
      const onCreationError = (ev: Event) => {
        const msg = (ev as { statusMessage?: string }).statusMessage;
        if (msg) tierReason = msg;
      };
      canvas.addEventListener('webglcontextcreationerror', onCreationError);
      let gl: WebGL2RenderingContext | null = null;
      try {
        gl = canvas.getContext('webgl2', attrs);
      } catch (err) {
        tierReason = err instanceof Error ? err.message : '';
      }
      canvas.removeEventListener('webglcontextcreationerror', onCreationError);

      if (!gl || gl.isContextLost()) {
        if (tierReason) creationReason = tierReason;
        continue;
      }

      try {
        createdRenderer = new THREE.WebGLRenderer({
          canvas,
          context: gl,
          antialias: Boolean(attrs.antialias),
          alpha: false,
          depth: true,
          stencil: Boolean(attrs.stencil),
          powerPreference: attrs.powerPreference ?? 'default',
          failIfMajorPerformanceCaveat: false,
        });
        usedLowTier = i > 0;
        break;
      } catch (err) {
        if (err instanceof Error && err.message) creationReason = err.message;
        try {
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {
          // Ignore cleanup errors on rejected context
        }
      }
    }

    if (!createdRenderer) {
      const detail = creationReason ? ` (${creationReason.slice(0, 120)})` : '';
      throw new Error(
        `3D graphics (WebGL2) could not start on this browser or graphics driver${detail}. Turn on Hardware Acceleration in browser settings, close other 3D tabs, or open the game on a WebGL2-capable browser/device.`,
      );
    }

    this.renderer = createdRenderer;
    this.isSoftwareGl = (() => {
      try {
        const gl = this.renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) ?? '');
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Direct3D9|D3D9Ex|vs_3_0/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.setPixelRatio(this.computeTargetDpr());
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.replaceChildren(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      58,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.5,
      480,
    );

    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environmentIntensity = 0.34;
      pmremGenerator.dispose();
    } catch {
      // Skip PMREM environment lighting on constrained WebGL2 drivers
    }

    this.hemiLight = new THREE.HemisphereLight(0x99d5f5, 0x946b54, 1.0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffcf87, 2.75);
    this.keyLight.position.set(-85, 65, 55);
    this.keyLight.castShadow = !this.isSoftwareGl;
    const shadowRes = this.isSoftwareGl ? 512 : usedLowTier ? 1024 : 2048;
    this.keyLight.shadow.mapSize.width = shadowRes;
    this.keyLight.shadow.mapSize.height = shadowRes;
    const d = 62;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 10;
    this.keyLight.shadow.camera.far = 195;
    this.keyLight.shadow.radius = 2.4;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight, this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0xf472b6, 0.55);
    this.rimLight.position.set(70, 42, -80);
    this.scene.add(this.rimLight);

    // Fixed always-visible scene light pool (intensity=0 when unused -> zero runtime shader recompilation)
    this.playerHeadlightSpot = new THREE.SpotLight(0xfff0d4, 0, 46, Math.PI / 4, 0.45, 1.5);
    this.scene.add(this.playerHeadlightSpot, this.playerHeadlightSpot.target);

    this.chopperSpotlight = new THREE.SpotLight(0xe0f2fe, 0, 85, Math.PI / 5, 0.45, 1.1);
    this.scene.add(this.chopperSpotlight, this.chopperSpotlight.target);

    for (let i = 0; i < 4; i++) {
      const pt = new THREE.PointLight(0xffffff, 0, 42, 1.5);
      this.scene.add(pt);
      this.nightPoolLights.push(pt);
    }
    for (let i = 0; i < 3; i++) {
      const pt = new THREE.PointLight(0xffffff, 0, 34, 1.3);
      this.scene.add(pt);
      this.interiorPoolLights.push(pt);
    }

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.mainWorldGroup = new THREE.Group();
    this.scene.add(this.mainWorldGroup);
    this.world = buildLeonidaWorld(this.mainWorldGroup, this.textures);
    const baseColliderCount = this.world.colliders.length;
    this.mapRealism = new MapRealismUpgrade(this.textures, this.world.colliders);
    this.mainWorldGroup.add(this.mapRealism.group);
    this.curvedHighways = new CurvedHighwaySystem(
      this.textures,
      this.world.colliders,
      this.renderer.capabilities.getMaxAnisotropy(),
    );
    this.mainWorldGroup.add(this.curvedHighways.group);
    this.mapRealismColliders = this.world.colliders.slice(baseColliderCount);
    // Keep sun/moon celestial orb in root scene so it remains visible inside dedicated biome worlds
    this.scene.add(this.world.celestialOrb);
    this.mainGetSurfaceHeight = this.world.getSurfaceHeight;
    this.mainVehicles = this.world.vehicles;
    this.mainNpcs = this.world.npcs;
    this.world.spots.push(
      {
        id: 'spot_air_bharat_gate1',
        kind: 'biome_airport',
        name: 'Air Bharat Gate 1 · Check-In',
        actionLabel: 'Board / Book State Flight',
        x: MAIN_AIRPORT_ANCHOR.checkInX,
        z: MAIN_AIRPORT_ANCHOR.checkInZ,
        cost: 0,
        rewardRespect: 15,
        staminaBoost: 0,
      },
      {
        id: 'spot_bharat_railway_pf1',
        kind: 'biome_railway',
        name: 'Bharat Railway Jn · PF 1',
        actionLabel: 'Board / Book Vande Bharat Train',
        x: MAIN_RAILWAY_ANCHOR.ticketX,
        z: MAIN_RAILWAY_ANCHOR.ticketZ,
        cost: 0,
        rewardRespect: 15,
        staminaBoost: 0,
      },
      {
        id: 'spot_gta6_showroom',
        kind: 'gta6_showroom',
        name: 'Bharat Luxury Motors',
        actionLabel: 'Enter Car Showroom',
        x: SHOWROOM_DOOR.x,
        z: SHOWROOM_DOOR.z,
        cost: 0,
        rewardRespect: 10,
        staminaBoost: 0,
      },
      {
        id: 'spot_gta6_supermart',
        kind: 'gta6_supermart',
        name: 'DesiMart 24x7',
        actionLabel: 'Enter 24x7 Supermart',
        x: SUPERMART_DOOR.x,
        z: SUPERMART_DOOR.z,
        cost: 0,
        rewardRespect: 5,
        staminaBoost: 0,
      },
      {
        id: 'spot_gta6_penthouse',
        kind: 'gta6_penthouse',
        name: 'Sea-View Penthouse',
        actionLabel: 'Enter Penthouse Suite',
        x: PENTHOUSE_DOOR.x,
        z: PENTHOUSE_DOOR.z,
        cost: 0,
        rewardRespect: 15,
        staminaBoost: 0,
      },
      {
        id: 'spot_gta6_hospital',
        kind: 'gta6_hospital',
        name: 'City General Hospital',
        actionLabel: 'Enter City Hospital',
        x: HOSPITAL_DOOR.x,
        z: HOSPITAL_DOOR.z,
        cost: 0,
        rewardRespect: 5,
        staminaBoost: 0,
      },
      {
        id: 'spot_gta6_police_hq',
        kind: 'gta6_police_hq',
        name: 'Bharat Police HQ',
        actionLabel: 'Enter Police HQ',
        x: POLICE_HQ_DOOR.x,
        z: POLICE_HQ_DOOR.z,
        cost: 0,
        rewardRespect: 10,
        staminaBoost: 0,
      },
      {
        id: 'spot_transit_bus',
        kind: 'transit_bus',
        name: 'ISBT Volvo Bus Stand',
        actionLabel: 'Board / Book Volvo AC Bus',
        x: MAIN_BUS_ANCHOR.x - 4.0,
        z: MAIN_BUS_ANCHOR.z,
        cost: 0,
        rewardRespect: 10,
        staminaBoost: 0,
      },
      {
        id: 'spot_transit_cruise',
        kind: 'transit_cruise',
        name: 'Bharat Sea Port · Jetty 1',
        actionLabel: 'Board / Book Luxury Cruise',
        x: MAIN_CRUISE_ANCHOR.x,
        z: MAIN_CRUISE_ANCHOR.z,
        cost: 0,
        rewardRespect: 15,
        staminaBoost: 0,
      },
    );
    this.world.landmarks.push(
      { name: 'Luxury Car Showroom', x: SHOWROOM_DOOR.x, z: SHOWROOM_DOOR.z },
      { name: 'DesiMart 24x7', x: SUPERMART_DOOR.x, z: SUPERMART_DOOR.z },
      { name: 'Sea-View Penthouse', x: PENTHOUSE_DOOR.x, z: PENTHOUSE_DOOR.z },
      { name: 'City General Hospital', x: HOSPITAL_DOOR.x, z: HOSPITAL_DOOR.z },
      { name: 'Bharat Police HQ', x: POLICE_HQ_DOOR.x, z: POLICE_HQ_DOOR.z },
      { name: 'ISBT Volvo Bus Stand', x: MAIN_BUS_ANCHOR.x, z: MAIN_BUS_ANCHOR.z },
      { name: 'Bharat Sea Port Cruise', x: MAIN_CRUISE_ANCHOR.x, z: MAIN_CRUISE_ANCHOR.z },
    );
    this.stateWorlds = new StateWorldManager(this.scene, this.textures);
    this.customMapSystem = new CustomMapSystem(this.scene, this.textures);
    this.world.getSurfaceHeight = (x: number, z: number) => {
      if (this.activeGta6Interior) return GTA6_INTERIOR_Y;
      if (this.stateWorlds?.active) return this.stateWorlds.active.getHeight(x, z);
      const isReplacing = Boolean(this.customMapSystem?.isActive() && this.customMapSystem.isReplacingCity());
      if (isReplacing) {
        return this.customMapSystem.getHeight(x, z);
      }
      let mainH = this.mainGetSurfaceHeight(x, z);
      if (!this.activeInterior && this.curvedHighways) {
        const ch = this.curvedHighways.getHeightAt(x, z);
        if (ch !== null && ch > mainH) mainH = ch;
      }
      if (!this.activeInterior && !this.currentVehicle && Math.hypot(x - this.playerX, z - this.playerZ) < 1.35) {
        const curActorY = this.activeLadder ? this.ladderY : (this.activeRig?.group.position.y ?? 0);
        const deckY = this.cityMotion?.getDeckHeight(x, z) ?? null;
        if (
          deckY !== null &&
          deckY > mainH &&
          (curActorY >= deckY - 2.2 || this.activeLadder !== null || this.vaultTimer > 0)
        ) {
          mainH = deckY;
        }
        const md = this.mantleDeck;
        if (
          md &&
          x >= md.minX &&
          x <= md.maxX &&
          z >= md.minZ &&
          z <= md.maxZ &&
          md.y > mainH &&
          (curActorY >= md.y - 2.6 || this.vaultTimer > 0)
        ) {
          mainH = md.y;
        }
      }
      if (this.customMapSystem?.isActive()) {
        const cmH = this.customMapSystem.getHeightIfHit(x, z);
        return cmH !== null ? Math.max(mainH, cmH) : mainH;
      }
      return mainH;
    };
    this.airportSystem = new AirportFlightSystem(this.scene, this.textures, {
      onSwapWorld: (destStateId) => {
        this.applyStateWorldSwap(destStateId);
      },
      onArriveComplete: (destStateId, spawnX, spawnZ, heading) => {
        this.handleFlightArrival(destStateId, spawnX, spawnZ, heading);
        this.voiceAnnouncer?.announceAirport(getStateTravelMeta(destStateId).cityLabel, 'landed');
      },
      onSmokePuff: (x, y, z) => {
        this.spawnBurst(x, y, z, 10, 0xf1f5f9, 4.2);
      },
      onAnnouncement: (speaker, title, subtitle) => {
        this.showBanner(speaker, subtitle, 'neon', title);
        this.voiceAnnouncer?.speak(subtitle, { category: 'airport', priority: 'normal', preferHindi: false });
      },
      onChime: () => {
        gameAudio.playAirportChime();
      },
      onSecurityBeep: () => {
        gameAudio.playSecurityBeep();
      },
      onJetRoar: (dur) => {
        gameAudio.playJetTakeoff(dur);
      },
      onPlayerWalk: (moving, stepDt) => {
        this.animateCustomGlbWalker(moving, stepDt);
      },
      onSeatbeltChime: (fasten) => {
        gameAudio.playSeatbeltChime(fasten);
      },
      onGearClunk: () => {
        gameAudio.playGearClunk();
      },
      onTouchdown: () => {
        gameAudio.playTouchdownScreech();
      },
      onVoiceAnnouncement: (text, priority = 'normal') => {
        this.voiceAnnouncer?.speak(text, {
          category: 'airport',
          priority,
          preferHindi: false,
          rate: 0.96,
          cooldownMs: priority === 'high' ? 800 : 2800,
        });
      },
    });
    this.railwaySystem = new RailwayTrainSystem(this.scene, this.textures, {
      onSwapWorld: (destStateId) => {
        this.applyStateWorldSwap(destStateId);
      },
      onArriveComplete: (destStateId, spawnX, spawnZ, heading) => {
        this.handleTrainArrival(destStateId, spawnX, spawnZ, heading);
        this.voiceAnnouncer?.announceStation(getStateTravelMeta(destStateId).cityLabel, 'arrived');
      },
      onSteamPuff: (x, y, z) => {
        this.spawnBurst(x, y, z, 8, 0xf1f5f9, 3.6);
      },
      onAnnouncement: (speaker, title, subtitle) => {
        this.showBanner(speaker, subtitle, 'sunset', title);
        this.voiceAnnouncer?.speak(subtitle, { category: 'station', priority: 'normal', preferHindi: true });
      },
      onChime: () => {
        gameAudio.playAirportChime();
      },
      onTicketBeep: () => {
        gameAudio.playSecurityBeep();
      },
      onTrainHorn: () => {
        gameAudio.playTrainHorn();
      },
      onTrainWhistle: () => {
        gameAudio.playTrainWhistle();
      },
      onTrainChug: (vol) => {
        gameAudio.playTrainChug(vol);
      },
      onPlayerWalk: (moving, stepDt) => {
        this.animateCustomGlbWalker(moving, stepDt);
      },
      onBrakeHiss: (dur) => {
        gameAudio.playBrakeHiss(dur);
      },
      onDoorBeep: () => {
        gameAudio.playDoorBeep();
      },
      onCrossingBell: () => {
        gameAudio.playRailCrossingBell();
      },
      onPantoSpark: () => {
        gameAudio.playPantographSpark();
      },
      onVoiceAnnouncement: (text, priority = 'normal') => {
        this.voiceAnnouncer?.speak(text, {
          category: 'station',
          priority,
          preferHindi: true,
          rate: 0.97,
          cooldownMs: priority === 'high' ? 800 : 2800,
        });
      },
    });
    this.voiceAnnouncer = new VoiceAnnouncer();
    this.voiceAnnouncer.setGlobalMuted(gameAudio.isMuted());
    this.gta6Atmosphere = new Gta6Atmosphere(this.scene);
    this.gta6Interiors = new Gta6Interiors(
      this.scene,
      this.textures,
      (kind) => VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.convertible,
    );
    this.mainWorldGroup.add(this.gta6Interiors.exteriorPortals);
    this.vehicleCockpit = new VehicleCockpitRig(this.scene);
    this.gta6World = new Gta6PoliceAndWorld(this.scene, this.textures, {
      onSmoke: (x, y, z, dark) => this.spawnBurst(x, y, z, 3, dark ? 0x1e293b : 0xcbd5e1, 2.2),
      onSpark: (x, y, z) => this.spawnBurst(x, y, z, 5, 0xfef08a, 4.4),
      onFire: (x, y, z) => this.spawnBurst(x, y, z, 4, 0xf97316, 3.2),
      onDebrisBurst: (x, y, z, colorHex) => this.spawnBurst(x, y, z, 8, colorHex, 4.6),
      onSpikeHit: () => {
        this.vehiclePuncturedTimer = 7.5;
        gameAudio.playImpact(0.9);
        this.voiceAnnouncer?.announcePolice('spikes');
        this.showBanner('Tyres Punctured!', 'Police spike strip hit — speed reduced!', 'alert');
      },
      onRoadblockSpawned: (distM) => {
        this.voiceAnnouncer?.announcePolice('roadblock');
        this.pushPopup(`Police Roadblock ${distM}m ahead!`, 'alert');
      },
      onWitnessStarted: () => {
        this.voiceAnnouncer?.announcePolice('witness');
        this.pushPopup('Witness calling 100! Stop them!', 'alert');
      },
      onWitnessReported: () => {
        this.raiseWanted(1);
        this.pushPopup('Witness reported you! +1 Star', 'alert');
      },
      onWitnessCancelled: (reason) => {
        this.respect += 25;
        if (reason === 'intimidated') this.voiceAnnouncer?.announceNpc('intimidate');
        this.pushPopup('Witness silenced! +25 Respect', 'respect');
      },
      onPropSmashed: (cash, respect) => {
        this.cash += cash;
        this.respect += respect;
      },
      onNpcFilmedStunt: (followers) => {
        this.followers += followers;
        this.voiceAnnouncer?.announceNpc('film');
        this.pushPopup(`NPCs filmed your stunt! +${followers} Followers`, 'cyan');
      },
      onEventStarted: (kind, title, subtitle) => {
        this.showBanner(title, subtitle, kind === 'snatcher' ? 'alert' : 'neon', 'Street Event');
        this.voiceAnnouncer?.announceEvent(
          kind === 'snatcher'
            ? 'Bachao! Chor mera purse le kar bhaag raha hai!'
            : kind === 'breakdown'
              ? 'Bhai, gaadi kharab ho gayi hai, thodi madad kar do!'
              : 'V I P convoy aage se guzar raha hai!',
        );
      },
      onEventCompleted: (_kind, title, cash, respect, followers) => {
        this.cash += cash;
        this.respect += respect;
        this.followers += followers;
        gameAudio.playMissionComplete();
        this.pushPopup(`${title} +$${cash} · +${followers} Followers`, 'gold');
        this.showBanner(title, `Reward: +$${cash.toLocaleString()} · +${respect} Respect`, 'neon');
      },
      onEventExpired: (title) => {
        this.pushPopup(title, 'alert');
      },
      onPopup: (text, tone) => this.pushPopup(text, tone),
    });
    this.transitSystem = new TransitTravelSystem(this.scene, this.textures, {
      onSwapWorld: (destStateId) => {
        this.applyStateWorldSwap(destStateId);
      },
      onArriveComplete: (destStateId, spawnX, spawnZ, heading) => {
        this.handleTransitArrival(destStateId, spawnX, spawnZ, heading);
      },
      onAnnouncement: (speaker, title, subtitle) => {
        this.showBanner(title, subtitle, 'neon', speaker);
      },
      onVoice: (mode, destLabel, phase) => {
        this.voiceAnnouncer?.announceTransit(mode, destLabel, phase);
      },
      onTicketBeep: () => {
        gameAudio.playSecurityBeep();
      },
      onHorn: (mode) => {
        if (mode === 'cruise') gameAudio.playShipHorn();
        else gameAudio.playHorn('double_decker', 'truck_air');
      },
      onPlayerWalk: (moving, stepDt) => {
        this.animateCustomGlbWalker(moving, stepDt);
      },
      onBrakeHiss: () => {
        gameAudio.playBrakeHiss(0.55);
      },
      onDoorBeep: () => {
        gameAudio.playDoorBeep();
      },
      onVoiceAnnouncement: (text, priority = 'normal') => {
        this.voiceAnnouncer?.speak(text, {
          category: 'transit',
          priority,
          preferHindi: false,
          rate: 0.96,
          cooldownMs: 800,
        });
      },
    });
    this.highwayRealism = new HighwayRealismSystem(this.mainWorldGroup, this.scene);
    const steamOrigins: Array<{ x: number; y: number; z: number }> = [
      { x: -20, y: 1.5, z: 23 },
      { x: -101, y: 2.2, z: -44 },
      { x: -20, y: 1.4, z: 24.2 },
    ];
    for (const sp of this.world.spots) {
      if (sp.kind === 'dhaba') {
        steamOrigins.push({ x: sp.x, y: 1.65, z: sp.z });
      }
    }
    this.cityMotion = new CityMotionExtras(
      this.mainWorldGroup,
      this.world.viceMallInterior,
      this.scene,
      this.world.portCranes,
      steamOrigins,
    );
    this.worldMotionRealism = new WorldMotionRealism(this.mainWorldGroup, this.scene, this.textures);
    this.trishul = new OperationTrishulSystem(this.mainWorldGroup, this.scene, this.textures);
    this.nextGenRealism = new NextGenRealismSystem({
      renderer: this.renderer,
      scene: this.scene,
      worldGroup: this.mainWorldGroup,
      oceanMesh: this.world.oceanMesh,
      isSoftwareGl: this.isSoftwareGl,
      getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
    });
    this.nextGenWorldFX = new NextGenWorldFX({
      worldGroup: this.mainWorldGroup,
      getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
    });
    this.gta4World = new GTA4WorldPack({
      worldGroup: this.mainWorldGroup,
      getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
    });
    this.mapLifePack = new MapLifePack({
      worldGroup: this.mainWorldGroup,
      getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
    });
    this.indiaLifePack = new IndiaLife3DPack({
      worldGroup: this.mainWorldGroup,
      getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
    });
    this.bharatProPack = new BharatUpgradesSystem(this.mainWorldGroup, {
      getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
      onAddCash: (amount, reason) => {
        this.cash += Math.round(amount);
        this.careerStats.cashEarned += Math.round(amount);
        gameAudio.playCheckpoint();
        this.showBanner(reason, `+₹${Math.round(amount).toLocaleString()} credited`, 'neon');
        this.emitHud();
      },
      onSpendCash: (amount, reason) => {
        if (this.cash < amount && this.gameMode !== 'sandbox') return false;
        if (this.gameMode !== 'sandbox') this.cash -= Math.round(amount);
        gameAudio.playCheckpoint();
        this.showBanner(reason, `-₹${Math.round(amount).toLocaleString()} paid`, 'sunset');
        this.emitHud();
        return true;
      },
      onSpeakHindi: (text) => {
        this.voiceAnnouncer.speak(text, { category: 'pro_pack', priority: 'high', preferHindi: true, cooldownMs: 800 });
      },
      onBanner: (title, subtitle, tone) => this.showBanner(title, subtitle, tone),
      onForceStorm: () => this.setWeather('storm'),
    });
    this.ultra3DAnim = new Ultra3DAnimationsSystem(this.mainWorldGroup, (x, z) =>
      this.world.getSurfaceHeight(x, z),
    );
    this.soukMosqueFx = new SoukAndMosqueFX(
      this.mainWorldGroup,
      (x, z) => this.world.getSurfaceHeight(x, z),
      this.world.fountainWater ?? null,
    );
    this.asiaGym = new AsiaAndGymSystem(
      this.mainWorldGroup,
      (x, z) => this.world.getSurfaceHeight(x, z),
      {
        onAddCash: (amount) => {
          this.cash += amount;
          this.emitHud();
        },
        onSpeakHindi: (text) => {
          this.voiceAnnouncer.speak(text, {
            category: 'asia_gym',
            priority: 'high',
            preferHindi: true,
            cooldownMs: 700,
          });
        },
        onBanner: (title, subtitle, tone) => this.showBanner(title, subtitle, tone),
        onRewardStrength: (amount) => {
          this.skills.strength = Math.min(100, this.skills.strength + amount);
          this.fitnessLevel = Math.min(10, Math.floor(this.skills.strength / 10) + 1);
          this.emitHud();
        },
      },
    );
    this.isroOffice = new ISROOfficeSystem(
      this.mainWorldGroup,
      (x, z) => this.world.getSurfaceHeight(x, z),
    );
    this.melaPark = new MelaJhulaPark(
      this.mainWorldGroup,
      (x, z) => this.world.getSurfaceHeight(x, z),
    );
    this.realIndia = new RealIndiaAndNpcPack(
      this.mainWorldGroup,
      (x, z) => this.world.getSurfaceHeight(x, z),
      {
        onAddCash: (amount) => {
          this.cash = Math.max(0, this.cash + amount);
          this.emitHud();
        },
        onHealPlayer: (hp, stamina) => {
          this.health = Math.min(this.maxHealth, this.health + hp);
          this.stamina = Math.min(100, this.stamina + stamina);
          this.emitHud();
        },
        onSpeakHindi: (text) => {
          this.voiceAnnouncer.speak(text, {
            category: 'real_india',
            priority: 'high',
            preferHindi: true,
            cooldownMs: 700,
          });
        },
        onBanner: (title, subtitle, tone) => this.showBanner(title, subtitle, tone),
        onRefuelActive: (maxFuel) => {
          if (this.currentVehicle) {
            this.currentVehicle.fuel = maxFuel;
            this.currentVehicle.dirtLevel = 0;
          }
        },
      },
    );
    this.realismPack = new RealIndiaRealismPack(
      this.mainWorldGroup,
      (x, z) => this.world.getSurfaceHeight(x, z),
      {
        onAddCash: (amount) => {
          this.cash = Math.max(0, this.cash + amount);
          this.emitHud();
        },
        onHealPlayer: (hp, stamina) => {
          this.health = Math.min(this.maxHealth, this.health + hp);
          this.stamina = Math.min(100, this.stamina + stamina);
          this.emitHud();
        },
        onSpeakHindi: (text) => {
          this.voiceAnnouncer.speak(text, {
            category: 'real_india',
            priority: 'high',
            preferHindi: true,
            cooldownMs: 700,
          });
        },
        onBanner: (title, subtitle, tone) => this.showBanner(title, subtitle, tone),
        onRepairAndWashActive: () => {
          if (this.currentVehicle) {
            this.currentVehicle.hp = this.currentVehicle.maxHp;
            this.currentVehicle.wrecked = false;
            this.currentVehicle.dirtLevel = 0;
            this.emitHud();
          }
        },
      },
    );
    try {
      const saved = JSON.parse(localStorage.getItem('bharat_postcards') || '[]');
      this.postcardCount = Array.isArray(saved) ? saved.length : 0;
    } catch {
      this.postcardCount = 0;
    }
    try {
      const savedBag = JSON.parse(localStorage.getItem('bharat_regional_jhola') || '[]');
      if (Array.isArray(savedBag)) this.regionalBag = savedBag;
      const savedIds = JSON.parse(localStorage.getItem('bharat_regional_collected') || '[]');
      if (Array.isArray(savedIds)) {
        for (const id of savedIds) if (typeof id === 'string') this.regionalCollectedIds.add(id);
      }
    } catch {
      // ignore storage errors
    }
    this.cutscenes = new CutsceneController({
      onSpeak: (text, preferHindi) => {
        this.voiceAnnouncer?.speak(text, { category: 'cutscene', priority: 'high', preferHindi, cooldownMs: 250 });
      },
      onStopSpeak: () => this.voiceAnnouncer?.stop(),
      onChange: () => this.emitHud(),
      onFinish: () => {
        this.heldKeys.clear();
        this.emitHud();
      },
    });
    this.funExtras = new FunExtrasController(
      this.scene,
      {
        onGrappleFire: () => gameAudio.playGrappleFire(),
        onFireworkLaunch: () => gameAudio.playFireworkLaunch(),
        onFireworkBoom: () => gameAudio.playFireworkBoom(),
        onHoofStep: () => gameAudio.playHoofStep(),
        onBurnerFlame: () => gameAudio.playBurnerFlame(),
        onTrickBonus: (label, cash, respect) => {
          this.cash += cash;
          this.respect += respect;
          gameAudio.playCheckpoint();
          this.pushPopup(`${label} (+$${cash} · +${respect} Rep)`, 'gold');
          this.emitHud();
        },
        onPopup: (msg, tone) => {
          this.pushPopup(msg, tone);
          this.emitHud();
        },
      },
      this.mainGetSurfaceHeight,
    );
    this.realismAnim = new RealismAnimationController(this.scene);
    this.cityExtras = new CityLifeExtrasController(this.scene, this.mainWorldGroup, this.textures);
    this.lobbyStage = new LobbyShowcaseStage(
      this.scene,
      this.textures,
      this.renderer.capabilities.getMaxAnisotropy(),
    );

    // Build both ultra-sculpted protagonists (Major Arjun Rathore & Agent Kavya Nair)
    const jasonRig = createProtagonistCharacter('jason', this.textures);
    const luciaRig = createProtagonistCharacter('lucia', this.textures);
    jasonRig.group.position.set(this.playerX + 1.4, 0, this.playerZ - 0.6);
    luciaRig.group.position.set(this.playerX, 0, this.playerZ);
    jasonRig.group.visible = false;
    luciaRig.group.visible = true;
    this.scene.add(jasonRig.group, luciaRig.group);
    this.rigs = { jason: jasonRig, lucia: luciaRig };
    this.syncEquippedWeaponMesh();
    try {
      this.item3dIcons = renderUltra3dItemIcons(this.renderer, this.scene.environment, {
        textures: this.textures,
        vehicleSpecs: VEHICLE_SPECS,
        isSoftwareGl: this.isSoftwareGl,
      });
    } catch {
      this.item3dIcons = {};
    }
    void this.restoreSavedCustomAssets();

    this.policeChopper = createPoliceChopper();
    this.policeChopper.group.visible = false;
    this.scene.add(this.policeChopper.group);

    this.k9Rig = createK9DogMesh(this.textures);
    this.k9Rig.group.visible = false;
    this.scene.add(this.k9Rig.group);

    // Pooled Dynamic Police Spike Strips (3 live deployable road stingers)
    for (let i = 0; i < 3; i++) {
      const stripMesh = createDynamicSpikeStripRig();
      this.scene.add(stripMesh);
      this.dynamicSpikeStrips.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        heading: 0,
        timer: 0,
        mesh: stripMesh,
      });
    }

    // Real 3D Playable Gully Cricket Controller
    this.cricketController = new RealCricketMatchController(this.scene, {
      onBatHit: (power) => {
        gameAudio.playCricketBatHit(power);
        this.cameraShake = Math.max(this.cameraShake, power > 0.7 ? 0.22 : 0.1);
      },
      onStumpsHit: () => {
        gameAudio.playCricketStumpsHit();
        this.cameraShake = Math.max(this.cameraShake, 0.35);
      },
      onWicketCatch: () => {
        gameAudio.playImpact(0.8);
      },
      onBurst: (x, y, z, count, colorHex, speed) => {
        this.spawnBurst(x, y, z, count, colorHex, speed);
      },
      onBanner: (title, subtitle, tone) => {
        this.showBanner(title, subtitle, tone);
      },
      onMatchEnd: (won, runs, targetRuns, prize) => {
        this.syncEquippedWeaponMesh();
        if (won) {
          this.cash += prize;
          this.respect += 160;
          this.unlockAchievement('cricket_star');
          gameAudio.playMissionComplete();
          this.pushSocialPost(
            this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
            this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
            `Won the Gully Cricket Championship chasing ${runs}/${targetRuns} with real boundary sixes!`,
            'GULLY CRICKET',
            220,
          );
          this.showBanner('GULLY CRICKET CHAMPION!', `Chased ${runs}/${targetRuns} runs! +$${prize.toLocaleString()} & +160 Respect!`, 'neon');
          this.saveCareer();
        } else {
          this.showBanner('Cricket Match Over', `Finished ${runs}/${targetRuns} runs. Step back to the crease for a rematch!`, 'alert');
        }
        this.emitHud();
      },
    });

    // Pooled Particles
    const pGeo = new THREE.SphereGeometry(0.32, 6, 6);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    this.particleInstanced = new THREE.InstancedMesh(pGeo, pMat, 64);
    this.particleInstanced.frustumCulled = false;
    this.particleInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 64; i++) {
      this.particlePool.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 0,
        color: new THREE.Color(0xffffff),
      });
      _dummyMatrix.makeScale(0, 0, 0);
      this.particleInstanced.setMatrixAt(i, _dummyMatrix);
      this.particleInstanced.setColorAt(i, new THREE.Color(0xffffff));
    }
    this.scene.add(this.particleInstanced);

    // Pooled Glowing Bullet Tracers
    const bGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6);
    const bMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    this.bulletInstanced = new THREE.InstancedMesh(bGeo, bMat, 32);
    this.bulletInstanced.frustumCulled = false;
    this.bulletInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 32; i++) {
      this.bulletPool.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.6,
        fromPlayer: true,
        damage: 30,
      });
      _dummyMatrix.makeScale(0, 0, 0);
      this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
    }
    this.scene.add(this.bulletInstanced);

    // Tropical Rain Streaks (360 instanced drops around player/camera)
    const rainCount = 360;
    const rGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.15, 4);
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xcbeafe,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.rainInstanced = new THREE.InstancedMesh(rGeo, rMat, rainCount);
    this.rainInstanced.frustumCulled = false;
    this.rainInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < rainCount; i++) {
      this.rainDrops.push({
        x: (Math.random() - 0.5) * 64,
        y: Math.random() * 30,
        z: (Math.random() - 0.5) * 64,
        speed: 28 + Math.random() * 14,
      });
      _dummyMatrix.makeScale(0, 0, 0);
      this.rainInstanced.setMatrixAt(i, _dummyMatrix);
    }
    this.scene.add(this.rainInstanced);

    // Pooled Drift Tire Skid Marks (240 decals)
    const maxSkids = 240;
    const skidGeo = new THREE.PlaneGeometry(0.32, 0.96);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: 0x090d16,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.skidInstanced = new THREE.InstancedMesh(skidGeo, skidMat, maxSkids);
    this.skidInstanced.frustumCulled = false;
    this.skidInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < maxSkids; i++) {
      this.skidMarks.push({ active: false, x: 0, y: -50, z: 0, heading: 0, life: 0 });
      _dummyMatrix.makeScale(0, 0, 0);
      this.skidInstanced.setMatrixAt(i, _dummyMatrix);
    }
    this.scene.add(this.skidInstanced);

    // Pooled Spinning Brass Shell Casings (24 instances)
    const shellGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.085, 6);
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.9,
      roughness: 0.22,
    });
    this.shellInstanced = new THREE.InstancedMesh(shellGeo, shellMat, 24);
    this.shellInstanced.frustumCulled = false;
    this.shellInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 24; i++) {
      this.shellPool.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        life: 0,
      });
      _dummyMatrix.makeScale(0, 0, 0);
      this.shellInstanced.setMatrixAt(i, _dummyMatrix);
    }
    this.scene.add(this.shellInstanced);

    // Pooled Thrown Grenades, Molotovs, RPG & Stinger Rockets (12 reusable meshes)
    const fragGeo = new THREE.SphereGeometry(0.14, 8, 8);
    const fragMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.45, metalness: 0.4 });
    const rocketGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.48, 8);
    rocketGeo.rotateX(Math.PI / 2);
    const rocketMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xf97316,
      emissiveIntensity: 0.9,
    });
    const molotovGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.26, 8);
    const molotovMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xf97316,
      emissiveIntensity: 1.1,
    });
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const fragMesh = new THREE.Mesh(fragGeo, fragMat);
      const rocketMesh = new THREE.Mesh(rocketGeo, rocketMat);
      const molotovMesh = new THREE.Mesh(molotovGeo, molotovMat);
      rocketMesh.visible = false;
      molotovMesh.visible = false;
      g.add(fragMesh, rocketMesh, molotovMesh);
      g.userData.fragMesh = fragMesh;
      g.userData.rocketMesh = rocketMesh;
      g.userData.molotovMesh = molotovMesh;
      g.visible = false;
      this.scene.add(g);
      this.explosivePool.push({
        active: false,
        kind: 'grenade',
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        fuse: 0,
        mesh: g,
      });
    }

    this.scene.background = new THREE.Color(0xf0936d);
    this.scene.fog = new THREE.FogExp2(0xf0936d, 0.00056);
    this.updateDayNightLighting();
    this.syncMissionBeacons();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
      try {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const dpr = this.computeTargetDpr();
        const composer = new EffectComposer(this.renderer);
        composer.setPixelRatio(dpr);
        composer.setSize(w, h);
        composer.addPass(new RenderPass(this.scene, this.camera));
        const bloomScale = this.isTouchDevice || this.graphicsQuality === 'high' ? 0.5 : 1.0;
        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(Math.max(1, Math.floor(w * bloomScale)), Math.max(1, Math.floor(h * bloomScale))),
          0.18,
          0.34,
          0.92,
        );
        bloomPass.enabled = this.shouldUseBloom();
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
        this.composer = composer;
        this.bloomPass = bloomPass;
      } catch {
        this.composer = null;
        this.bloomPass = null;
      }
    }

    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    this.renderer.domElement.addEventListener('pointerdown', this.handleCanvasPointerDown);
    this.renderer.domElement.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('pointerup', this.handleGlobalPointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.lastTimestamp = performance.now();
    this.syncAppearanceExtras();
    this.applyOutfitVisuals('jason');
    this.applyOutfitVisuals('lucia');
    this.applyBodyMorph();
    this.positionLobbyShowcase();
    this.emitHud();
    this.scheduleNextFrame();
  }

  private get activeRig(): CharacterRig {
    return this.rigs[this.protagonist];
  }

  private getWeaponSpec(id: WeaponId): WeaponSlotInfo {
    return this.weapons.find((w) => w.id === id) ?? this.weapons[0];
  }

  private syncEquippedWeaponMesh(): void {
    const muzzleOffsets: Partial<Record<WeaponId, [number, number]>> = {
      pistol: [0.026, 0.31],
      smg: [0.03, 0.41],
      shotgun: [0.045, 0.79],
      rifle: [0.038, 0.71],
      sniper: [0.038, 0.98],
      minigun: [0.03, 0.88],
      rpg: [0.04, 0.9],
      katta: [0.035, 0.48],
      taser: [0.028, 0.32],
      flamethrower: [0.04, 0.84],
      stinger: [0.04, 0.98],
      sticky_c4: [0.02, 0.25],
      molotov: [0.02, 0.28],
    };
    const [my, mz] = muzzleOffsets[this.equippedWeapon] ?? [0.03, 0.32];
    const hasLootBag = this.heistCooldown > 0 || this.cash >= 15000;

    for (const pid of ['jason', 'lucia'] as const) {
      const rig = this.rigs[pid];
      const isActive = pid === this.protagonist;
      if (rig.vestMesh) rig.vestMesh.visible = this.armor > 0;
      if (rig.duffelBag) rig.duffelBag.visible = isActive && hasLootBag;
      if (rig.holsteredPistolMesh) {
        rig.holsteredPistolMesh.visible =
          this.equippedWeapon !== 'pistol' && this.equippedWeapon !== 'katta';
      }
      if (rig.backWeaponGroup) {
        const hasHeavy = this.weapons.some(
          (w) => w.unlocked && (w.id === 'rifle' || w.id === 'shotgun' || w.id === 'sniper'),
        );
        const holdingHeavy =
          this.equippedWeapon === 'rifle' ||
          this.equippedWeapon === 'shotgun' ||
          this.equippedWeapon === 'sniper' ||
          this.equippedWeapon === 'rpg' ||
          this.equippedWeapon === 'minigun';
        rig.backWeaponGroup.visible =
          isActive && hasHeavy && !holdingHeavy && !hasLootBag && !this.isSwimming;
      }
      if (rig.muzzleFlash) {
        rig.muzzleFlash.position.set(0, my, mz + (this.weaponMods.suppressor ? 0.1 : 0));
      }
      if (rig.leftMuzzleFlash) {
        rig.leftMuzzleFlash.position.set(0, my, mz + (this.weaponMods.suppressor ? 0.1 : 0));
      }
      const canDualNow =
        isActive &&
        this.dualWield &&
        (this.equippedWeapon === 'pistol' || this.equippedWeapon === 'smg') &&
        this.workoutTimer <= 0 &&
        this.phase === 'playing';
      if (rig.leftDualWeapons) {
        for (const [lwid, lwMesh] of Object.entries(rig.leftDualWeapons)) {
          if (!lwMesh) continue;
          lwMesh.visible = canDualNow && lwid === this.equippedWeapon;
          if (lwMesh.visible) {
            lwMesh.traverse((child) => {
              if (child.userData.isSuppressor) child.visible = this.weaponMods.suppressor;
              else if (child.userData.isRedDot) child.visible = this.weaponMods.redDot;
              if (child instanceof THREE.Mesh) {
                const mat = child.material as THREE.MeshStandardMaterial;
                if (mat?.userData?.isWeaponMetal) {
                  mat.color.setHex(this.weaponMods.goldFinish ? 0xfacc15 : 0x1e293b);
                  mat.metalness = this.weaponMods.goldFinish ? 0.94 : 0.85;
                }
              }
            });
          }
        }
      }
      if (!rig.weapons) continue;
      for (const [wid, mesh] of Object.entries(rig.weapons)) {
        if (!mesh) continue;
        const cricketBatActive = this.cricketController?.active && isActive;
        const show =
          (cricketBatActive && wid === 'bat') ||
          (!cricketBatActive && isActive && wid === this.equippedWeapon && this.workoutTimer <= 0) ||
          (!isActive && wid === 'pistol' && this.phase === 'playing');
        mesh.visible = show;
        if (isActive && show) {
          mesh.traverse((child) => {
            if (child.userData.isSuppressor) {
              child.visible = this.weaponMods.suppressor;
            } else if (child.userData.isRedDot) {
              child.visible = this.weaponMods.redDot;
            }
            if (child instanceof THREE.Mesh) {
              const mat = child.material as THREE.MeshStandardMaterial;
              if (mat?.userData?.isWeaponMetal) {
                mat.color.setHex(this.weaponMods.goldFinish ? 0xfacc15 : 0x1e293b);
                mat.metalness = this.weaponMods.goldFinish ? 0.94 : 0.85;
              }
            }
          });
        }
      }
    }
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    if (this.contextLostTimer !== null) window.clearTimeout(this.contextLostTimer);
    this.contextLostTimer = window.setTimeout(() => {
      if (this.contextLost && !this.disposed) {
        this.saveCareer();
        this.onFatalContextLoss?.();
      }
    }, 1800);
  };

  private handleContextRestored = () => {
    this.contextLost = false;
    if (this.contextLostTimer !== null) {
      window.clearTimeout(this.contextLostTimer);
      this.contextLostTimer = null;
    }
    this.lastTimestamp = performance.now();
    this.handleResize();
    if (!this.isSoftwareGl) {
      try {
        this.renderer.compile(this.scene, this.camera);
      } catch {
        // Ignore recompile errors on partial context restore
      }
    }
  };

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private computeTargetDpr(): number {
    if (this.isSoftwareGl || this.graphicsQuality === 'low') return 1;
    const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const base =
      this.graphicsQuality === 'high'
        ? Math.min(raw, this.isTouchDevice ? 1.25 : 1.5)
        : Math.min(Math.max(raw, 1.25), this.isTouchDevice ? 1.6 : 2.0);
    return Math.max(0.72, Number((base * this.adaptiveDprScale).toFixed(2)));
  }

  private applyTargetDpr(): void {
    const dpr = this.computeTargetDpr();
    this.renderer.setPixelRatio(dpr);
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
    }
  }

  private shouldUseBloom(): boolean {
    if (this.isSoftwareGl || this.graphicsQuality === 'low') return false;
    if (this.isTouchDevice && this.graphicsQuality === 'high') return false;
    return true;
  }

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const dpr = this.computeTargetDpr();
    this.renderer.setPixelRatio(dpr);
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(w, h);
      const bloomScale = this.isTouchDevice || this.graphicsQuality === 'high' ? 0.5 : 1.0;
      this.bloomPass?.setSize(Math.max(1, Math.floor(w * bloomScale)), Math.max(1, Math.floor(h * bloomScale)));
    }
  };

  private handleBlur = () => {
    this.heldKeys.clear();
    this.firingHeld = false;
    this.isAiming = false;
    this.virtualInput.stickX = 0;
    this.virtualInput.stickY = 0;
    this.virtualInput.gas = false;
    this.virtualInput.brake = false;
    this.virtualInput.action = false;
    this.virtualInput.nitro = false;
    this.virtualInput.ascend = false;
    this.virtualInput.descend = false;
  };

  private handleCanvasPointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing' || e.pointerType === 'touch') return;
    if (this.cricketController.active && e.button === 0) {
      this.swingCricketBat('drive');
      return;
    }
    if (e.button === 2) {
      this.setAiming(true);
      return;
    }
    if (e.button === 0) {
      this.setFiring(true);
    }
  };

  private handleGlobalPointerUp = (e?: PointerEvent) => {
    if (!e || e.button === 0) {
      this.firingHeld = false;
    }
    if (!e || e.button === 2) {
      this.isAiming = false;
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'F1'].includes(code)) {
      e.preventDefault();
    }
    if (this.cutscenes?.isActive()) {
      if (code === 'Space' || code === 'Enter') {
        this.cutscenes.advanceOrSkip();
        return;
      }
      if (code === 'Escape') {
        this.cutscenes.skipAll();
        return;
      }
    }

    if (code === 'Escape') {
      if (this.airportSystem?.isInspectingParked()) {
        this.exitParkedPlane();
        return;
      }
      if (this.railwaySystem?.isInspectingParked()) {
        this.exitParkedTrain();
        return;
      }
      if (this.activeGta6Interior === 'iron_gym' && this.activeGymStation) {
        this.exitGymStation();
        return;
      }
      if (this.salonChair || this.fightState.active || this.footballState.active) {
        this.resetVenueActivities(false);
        return;
      }
      if (this.photoMode.active) {
        this.togglePhotoMode(false);
        return;
      }
      if (this.cityExtras?.isDroneActive()) {
        this.cityExtras.recallDrone();
        this.emitHud();
        return;
      }
      if (this.cityExtras?.isFishing()) {
        this.cityExtras.cancelFishing();
        this.emitHud();
        return;
      }
      if (this.openTrunkVehicle) {
        this.closeTrunk();
        return;
      }
      if (this.phase === 'playing') this.setPhase('paused');
      else if (this.phase === 'paused') this.setPhase('playing');
      return;
    }

    if (e.shiftKey && code === 'KeyP' && (this.phase === 'playing' || this.photoMode.active)) {
      this.togglePhotoMode();
      return;
    }

    if (this.phase === 'title') {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (code === 'Enter' || code === 'Space') this.startGame();
      return;
    }

    if (this.phase !== 'playing' || this.outcomeState) return;

    const isFresh = !this.heldKeys.has(code);
    this.heldKeys.add(code);

    if (isFresh) {
      if (this.hotwireState) {
        if (code === 'Space') {
          this.triggerHotwireAttempt();
          return;
        }
        if (code === 'KeyF' || code === 'KeyE') {
          this.cancelHotwire();
          return;
        }
      }
      if (this.cricketController.active) {
        if (code === 'ArrowLeft' || code === 'KeyA') {
          this.adjustCricketAim(-0.22);
          return;
        }
        if (code === 'ArrowRight' || code === 'KeyD') {
          this.adjustCricketAim(0.22);
          return;
        }
        if (code === 'Space') {
          this.swingCricketBat('loft');
          return;
        }
        if (code === 'KeyJ') {
          this.swingCricketBat('drive');
          return;
        }
        if (code === 'ShiftLeft' || code === 'ShiftRight') {
          this.swingCricketBat('defend');
          return;
        }
        if (code === 'KeyE') {
          this.stopGullyCricket();
          return;
        }
      }
      if (this.dhabaShiftState) {
        if (code === 'Digit1') {
          this.serveDhabaOrder('chai');
          return;
        }
        if (code === 'Digit2') {
          this.serveDhabaOrder('paratha');
          return;
        }
        if (code === 'Digit3') {
          this.serveDhabaOrder('lassi');
          return;
        }
        if (code === 'Digit4') {
          this.serveDhabaOrder('samosa');
          return;
        }
      }
      if (this.lowriderBattle) {
        if (code === 'ArrowUp' || code === 'KeyW') {
          this.handleLowriderInput('up');
          return;
        }
        if (code === 'ArrowDown' || code === 'KeyS') {
          this.handleLowriderInput('down');
          return;
        }
        if (code === 'ArrowLeft' || code === 'KeyA') {
          this.handleLowriderInput('left');
          return;
        }
        if (code === 'ArrowRight' || code === 'KeyD') {
          this.handleLowriderInput('right');
          return;
        }
      }
      if (this.danceMiniGame) {
        if (code === 'ArrowUp' || code === 'KeyW') {
          this.handleDanceInput('up');
          return;
        }
        if (code === 'ArrowDown' || code === 'KeyS') {
          this.handleDanceInput('down');
          return;
        }
        if (code === 'ArrowLeft' || code === 'KeyA') {
          this.handleDanceInput('left');
          return;
        }
        if (code === 'ArrowRight' || code === 'KeyD') {
          this.handleDanceInput('right');
          return;
        }
      }
      if (this.cityExtras?.isDroneActive()) {
        if (code === 'KeyF') {
          this.triggerDroneEmp();
          return;
        }
        if (code === 'Tab' || code === 'Semicolon') {
          this.toggleDrone(false);
          return;
        }
      }
      if (this.cityExtras?.isFishing()) {
        if (code === 'Space' || code === 'KeyE') {
          this.fishingAction();
          return;
        }
        if (code === 'KeyF') {
          this.cancelFishing();
          return;
        }
      }
      if (code === 'KeyF') {
        if (this.activeGta6Interior === 'iron_gym' && this.activeGymStation) {
          this.exitGymStation();
        } else if (this.salonChair || this.fightState.active || this.footballState.active) {
          this.resetVenueActivities(false);
        } else {
          this.toggleEnterExitVehicle();
        }
      }
      else if (code === 'KeyE') this.interactWithNearbySpot();
      else if (code === 'Tab') this.switchProtagonist();
      else if (code === 'KeyH' && e.shiftKey) this.toggleHudMinimal();
      else if (code === 'KeyH') {
        if (!this.tryToggleTrailerHitch()) this.honkHorn();
      }
      else if (code === 'KeyC') this.cycleCameraMode();
      else if (code === 'KeyM') this.toggleMute();
      else if (code === 'KeyB' && e.shiftKey) this.toggleK9Companion();
      else if (code === 'KeyB') this.cycleRadioStation();
      else if (code === 'KeyL') this.triggerHydraulics();
      else if (code === 'BracketLeft') this.setTurnSignal(this.turnSignal === 'left' ? 'off' : 'left');
      else if (code === 'BracketRight') this.setTurnSignal(this.turnSignal === 'right' ? 'off' : 'right');
      else if (code === 'Backslash') this.setTurnSignal(this.turnSignal === 'hazard' ? 'off' : 'hazard');
      else if (code === 'Period') this.toggleSeatbelt();
      else if (code === 'Backquote' || code === 'Comma') this.setLookBehind(true);
      else if (code === 'Semicolon') this.toggleDrone();
      else if (code === 'KeyZ') {
        if (!e.shiftKey && !this.currentVehicle && (this.isInCover || this.findNearestCover(1.85))) {
          this.toggleCover();
        } else {
          this.toggleDualWield();
        }
      }
      else if (code === 'KeyR') {
        if (this.equippedWeapon === 'sticky_c4' && this.plantedC4.length > 0) {
          this.detonateStickyC4();
        } else {
          this.reloadWeapon();
        }
      }
      else if (code === 'KeyQ') {
        this.keyQHoldStart = performance.now();
        this.keyQHandledAsWheel = false;
      }
      else if (code === 'KeyX' || code === 'ControlLeft') this.toggleCrouch();
      else if (code === 'KeyV') {
        if (this.currentVehicle) this.toggleVipSiren();
        else this.triggerDodgeRoll();
      }
      else if (code === 'KeyG') this.togglePartnerMode();
      else if (code === 'KeyT') this.activateSpecialSkill();
      else if (code === 'Digit1') this.selectWeapon('fists');
      else if (code === 'Digit2') this.selectWeapon('bat');
      else if (code === 'Digit3') this.selectWeapon('katana');
      else if (code === 'Digit4') this.selectWeapon('chainsaw');
      else if (code === 'Digit5') this.selectWeapon('pistol');
      else if (code === 'Digit6') this.selectWeapon('smg');
      else if (code === 'Digit7') this.selectWeapon('shotgun');
      else if (code === 'Digit8') this.selectWeapon('rifle');
      else if (code === 'Digit9') this.selectWeapon('sniper');
      else if (code === 'Digit0') this.selectWeapon('minigun');
      else if (code === 'Minus') this.selectWeapon('rpg');
      else if (code === 'Equal') this.selectWeapon('grenade');
      else if (code === 'KeyY') this.useInventoryItem('chai');
      else if (code === 'KeyU') this.useInventoryItem('lassi');
      else if (code === 'KeyI') this.useInventoryItem('medkit');
      else if (code === 'KeyO') this.useInventoryItem('vest');
      else if (code === 'KeyK') this.useInventoryItem('disguise');
      else if (code === 'KeyJ') this.setFiring(true);
      else if (code === 'Space' && this.basketballState) this.shootBasketball();
      else if (code === 'Space' && !this.currentVehicle && this.isSitting) {
        this.isSitting = false;
        this.emitHud();
      }
      else if (code === 'Space' && !this.currentVehicle && this.isAiming) {
        this.triggerDodgeRoll();
      }
      else if (code === 'Quote') this.fireGrapple();
      else if (code === 'Slash') this.triggerFestivalAction();
      else if (code === 'Space' && e.shiftKey && this.isParachuting) {
        this.toggleWingsuit();
      }
      else if (code === 'Space' && (!this.currentVehicle || this.currentVehicle.spec.kind === 'bmx')) {
        this.triggerJump();
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
    if (e.code === 'Backquote' || e.code === 'Comma') {
      this.setLookBehind(false);
    }
    if (e.code === 'KeyJ') {
      this.firingHeld = false;
    } else if (e.code === 'KeyQ' && this.phase === 'playing' && !this.outcomeState) {
      if (!this.keyQHandledAsWheel) {
        this.cycleWeapon();
      } else if (this.weaponWheelOpen) {
        this.setWeaponWheelOpen(false);
      }
    }
  };

  private hideLobbyWeapons(): void {
    for (const pid of ['jason', 'lucia'] as const) {
      const r = this.rigs[pid];
      if (r.weapons) {
        for (const mesh of Object.values(r.weapons)) {
          if (mesh) mesh.visible = false;
        }
      }
      if (r.leftDualWeapons) {
        for (const mesh of Object.values(r.leftDualWeapons)) {
          if (mesh) mesh.visible = false;
        }
      }
    }
  }

  private hideTrafficNearLobby(): void {
    const cx = LOBBY_STAGE_CENTER.x;
    const cz = LOBBY_STAGE_CENTER.z;
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      if (Math.hypot(v.x - cx, v.z - cz) < 18.5) {
        if (v.rig.group.visible) {
          v.rig.group.visible = false;
          this.lobbyHiddenVehicles.add(v);
        }
      } else if (this.lobbyHiddenVehicles.has(v)) {
        this.lobbyHiddenVehicles.delete(v);
        if (!v.wrecked) v.rig.group.visible = true;
      }
    }
    for (let i = 0; i < this.world.npcs.length; i++) {
      const n = this.world.npcs[i];
      if (Math.hypot(n.x - cx, n.z - cz) < 14.5) {
        if (n.rig.group.visible) {
          n.rig.group.visible = false;
          this.lobbyHiddenNpcs.add(n);
        }
      } else if (this.lobbyHiddenNpcs.has(n)) {
        this.lobbyHiddenNpcs.delete(n);
        n.rig.group.visible = true;
      }
    }
  }

  private restoreTrafficNearLobby(): void {
    for (const v of this.lobbyHiddenVehicles) {
      v.rig.group.visible = true;
    }
    this.lobbyHiddenVehicles.clear();
    for (const n of this.lobbyHiddenNpcs) {
      n.rig.group.visible = true;
    }
    this.lobbyHiddenNpcs.clear();
    if (this.mainWorldGroup) {
      this.mainWorldGroup.visible =
        !this.stateWorlds?.active &&
        !this.activeGta6Interior &&
        !(Boolean(this.customMapSystem?.isActive()) && Boolean(this.customMapSystem?.isReplacingCity()));
    }
  }

  private positionLobbyShowcase(snap = true): void {
    this.rigs.lucia.group.visible = true;
    this.rigs.jason.group.visible = true;
    this.hideLobbyWeapons();
    if (this.mainWorldGroup) this.mainWorldGroup.visible = false;
    if (this.rainInstanced) this.rainInstanced.visible = false;
    if (!LOBBY_STARTER_KINDS.includes(this.lobbyStarterVehicle)) {
      this.lobbyStarterVehicle = 'pegassi';
    }
    this.lobbyStage?.setVisible(true);
    this.lobbyStage?.setVehicle(
      this.lobbyStarterVehicle,
      this.lobbyPaintHex,
      this.lobbyNeonOn,
      this.lobbySpoilerOn,
      (kind, rig) => this.applyCustomVehicleToRigDirect(kind, rig),
      !snap,
    );
    if (snap) {
      this.lobbyStage?.snapProtagonists(this.protagonist, this.rigs);
    }
    this.hideTrafficNearLobby();
    this.updateDayNightLighting();
  }

  public hasSavedCareer(): boolean {
    try {
      return Boolean(window.localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      return false;
    }
  }

  public saveCareer(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    try {
      const payload = {
        protagonist: this.protagonist,
        gameMode: this.gameMode,
        maxHealth: this.maxHealth,
        cash: this.cash,
        respect: this.respect,
        honour: this.honour,
        kills: this.kills,
        fitnessLevel: this.fitnessLevel,
        armor: this.armor,
        activeOutfit: this.activeOutfit,
        activeHair: this.activeHair,
        sunglassesOn: this.sunglassesOn,
        weaponMods: this.weaponMods,
        unlockedWeapons: this.weapons.filter((w) => w.unlocked).map((w) => w.id),
        completedChapters: Array.from(this.completedChapters),
        completedStateChallenges: Array.from(this.completedStateChallenges),
        ownedProperties: this.world.properties.filter((p) => p.owned).map((p) => p.id),
        capturedTurfs: this.world.turfs.filter((t) => t.captured).map((t) => t.id),
        importExportDelivered: this.importExportDelivered,
        completedStunts: this.world.stuntRamps.filter((r) => r.completed).map((r) => r.name),
        completedRampages: this.world.rampages.filter((r) => r.completed).map((r) => r.id),
        pendingEmpireCash: this.pendingEmpireCash,
        missionMedals: this.missionMedals,
        discoveredDistricts: Array.from(this.discoveredDistricts),
        skills: this.skills,
        careerStats: this.careerStats,
        unlockedAchievements: this.achievements.filter((a) => a.unlocked).map((a) => a.id),
        k9Active: this.k9Active,
        muscle: this.muscle,
        fat: this.fat,
        beardStyle: this.beardStyle,
        tattooStyle: this.tattooStyle,
        schoolMedals: this.schoolMedals,
        paintedTags: this.world.sprayTags.filter((t) => t.painted).map((t) => t.id),
      };
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  public continueSavedCareer(): void {
    gameAudio.init();
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.protagonist === 'jason' || data.protagonist === 'lucia') {
          this.protagonist = data.protagonist;
        }
        if (data.gameMode === 'story' || data.gameMode === 'sandbox') {
          this.gameMode = data.gameMode;
        }
        if (typeof data.maxHealth === 'number') {
          this.maxHealth = THREE.MathUtils.clamp(data.maxHealth, 100, 150);
          this.health = this.maxHealth;
        }
        if (typeof data.cash === 'number') this.cash = data.cash;
        if (typeof data.pendingEmpireCash === 'number') this.pendingEmpireCash = data.pendingEmpireCash;
        if (typeof data.respect === 'number') this.respect = data.respect;
        if (typeof data.kills === 'number') this.kills = data.kills;
        if (typeof data.fitnessLevel === 'number') this.fitnessLevel = data.fitnessLevel;
        if (typeof data.armor === 'number') this.armor = data.armor;
        if (data.weaponMods) {
          this.weaponMods = { ...this.weaponMods, ...data.weaponMods };
        }
        if (Array.isArray(data.unlockedWeapons)) {
          for (const w of this.weapons) {
            if (data.unlockedWeapons.includes(w.id)) w.unlocked = true;
          }
        }
        if (Array.isArray(data.completedChapters)) {
          this.completedChapters = new Set(data.completedChapters);
        }
        if (data.missionMedals && typeof data.missionMedals === 'object') {
          this.missionMedals = { ...data.missionMedals };
        }
        if (Array.isArray(data.discoveredDistricts)) {
          this.discoveredDistricts = new Set(data.discoveredDistricts);
        }
        if (Array.isArray(data.completedStateChallenges)) {
          this.completedStateChallenges = new Set(data.completedStateChallenges);
        }
        if (data.skills && typeof data.skills === 'object') {
          this.skills = { ...this.skills, ...data.skills };
        }
        if (data.careerStats && typeof data.careerStats === 'object') {
          this.careerStats = { ...this.careerStats, ...data.careerStats };
        }
        if (Array.isArray(data.unlockedAchievements)) {
          for (const a of this.achievements) {
            if (data.unlockedAchievements.includes(a.id)) a.unlocked = true;
          }
        }
        if (typeof data.k9Active === 'boolean') {
          this.k9Active = data.k9Active;
          this.k9Rig.group.visible = this.k9Active;
        }
        if (Array.isArray(data.ownedProperties)) {
          for (const p of this.world.properties) {
            p.owned = data.ownedProperties.includes(p.id);
          }
        }
        if (Array.isArray(data.capturedTurfs)) {
          for (const t of this.world.turfs) {
            if (data.capturedTurfs.includes(t.id)) {
              t.captured = true;
              t.ringMat.color.setHex(0x10b981);
            }
          }
        }
        if (Array.isArray(data.importExportDelivered)) {
          this.importExportDelivered = data.importExportDelivered.filter((k: VehicleKind) =>
            this.importExportTargets.includes(k),
          );
        }
        if (Array.isArray(data.completedStunts)) {
          for (const r of this.world.stuntRamps) {
            if (data.completedStunts.includes(r.name)) r.completed = true;
          }
        }
        if (Array.isArray(data.completedRampages)) {
          for (const rp of this.world.rampages) {
            if (data.completedRampages.includes(rp.id)) {
              rp.completed = true;
              rp.mesh.visible = false;
            }
          }
        }
        if (data.activeOutfit) this.activeOutfit = { ...this.activeOutfit, ...data.activeOutfit };
        if (data.activeHair) this.activeHair = { ...this.activeHair, ...data.activeHair };
        if (data.sunglassesOn) this.sunglassesOn = { ...this.sunglassesOn, ...data.sunglassesOn };
        if (typeof data.muscle === 'number') this.muscle = THREE.MathUtils.clamp(data.muscle, 0, 100);
        if (typeof data.honour === 'number') this.honour = THREE.MathUtils.clamp(data.honour, -100, 100);
        if (typeof data.fat === 'number') this.fat = THREE.MathUtils.clamp(data.fat, 0, 100);
        if (data.beardStyle) this.beardStyle = { ...this.beardStyle, ...data.beardStyle };
        if (data.tattooStyle) this.tattooStyle = { ...this.tattooStyle, ...data.tattooStyle };
        if (data.schoolMedals) this.schoolMedals = { ...this.schoolMedals, ...data.schoolMedals };
        if (Array.isArray(data.paintedTags)) {
          for (const tag of this.world.sprayTags) {
            tag.painted = data.paintedTags.includes(tag.id);
            tag.rivalMesh.visible = !tag.painted;
            tag.groveMesh.visible = tag.painted;
          }
        }
      }
    } catch {
      // Fallback cleanly to current state
    }
    this.startGame(this.protagonist);
    this.showBanner('Career Loaded!', 'Welcome back to Ocean Drive · Vice City!', 'neon');
  }

  public setGameMode(mode: GameMode): void {
    this.gameMode = mode;
    if (mode === 'sandbox') {
      this.cash = Math.max(this.cash, 50000);
      for (const w of this.weapons) {
        w.unlocked = true;
        if (!w.isMelee) {
          w.ammo = w.maxMag;
          w.reserveAmmo = Math.max(w.reserveAmmo, w.maxMag * 5);
        }
      }
      this.armor = 100;
    }
    this.syncEquippedWeaponMesh();
    if (this.phase === 'title') this.hideLobbyWeapons();
    this.emitHud();
  }

  public setNitroControl(pressed: boolean): void {
    this.virtualInput.nitro = pressed;
  }

  public openCasinoModal(): void {
    gameAudio.init();
    this.activeModal = 'casino';
    this.emitHud();
  }

  public applyCasinoOutcome(
    netCashDelta: number,
    respectDelta: number,
    title: string,
    subtitle: string,
  ): void {
    gameAudio.init();
    this.cash = Math.max(0, this.cash + netCashDelta);
    this.respect += respectDelta;
    if (netCashDelta > 0) {
      gameAudio.playCasinoWin();
      this.spawnBurst(this.playerX, 1.5, this.playerZ, 16, 0xfacc15, 5.4);
      this.showBanner(title, subtitle, 'neon');
    } else {
      gameAudio.playImpact(0.35);
      this.showBanner(title, subtitle, netCashDelta < 0 ? 'alert' : 'sunset');
    }
    this.saveCareer();
    this.emitHud();
  }

  public collectEmpireIncome(): void {
    gameAudio.init();
    if (this.pendingEmpireCash <= 0) {
      this.showBanner('Empire Safe Empty', 'Buy properties or capture Gang Turfs to earn passive cash!', 'sunset');
      this.emitHud();
      return;
    }
    const collected = this.pendingEmpireCash;
    this.pendingEmpireCash = 0;
    this.cash += collected;
    this.respect += 35;
    gameAudio.playStashPickup();
    this.spawnBurst(this.playerX, 1.4, this.playerZ, 18, 0x34d399, 5.2);
    this.showBanner('Empire Vault Collected!', `+$${collected.toLocaleString()} added to wallet · +35 Respect`, 'neon');
    this.saveCareer();
    this.emitHud();
  }

  private emitNpcChatter(speaker: string, line: string, duration = 3.2): void {
    this.npcChatter = { speaker, line };
    this.npcChatterTimer = duration;
  }

  public executeCheatCode(rawCode: string): void {
    gameAudio.init();
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) return;

    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;

    if (code === 'PANZER') {
      const tank = this.world.vehicles.find((v) => v.spec.kind === 'rhino');
      if (tank) {
        tank.wrecked = false;
        tank.hp = tank.maxHp;
        tank.speed = 0;
        tank.x = THREE.MathUtils.clamp(px + 5.5, -260, 275);
        tank.z = THREE.MathUtils.clamp(pz + 3.5, -195, 210);
        tank.y = this.world.getSurfaceHeight(tank.x, tank.z);
        tank.rig.paintMat.color.setHex(tank.baseColor);
        tank.rig.group.position.set(tank.x, tank.y, tank.z);
        this.spawnBurst(tank.x, tank.y + 1.4, tank.z, 18, 0xfacc15, 6.2);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: PANZER ACTIVATED!', 'Rhino Battle Tank dropped right beside you!', 'neon');
      }
    } else if (code === 'DESIRIDE') {
      const ride =
        this.world.vehicles.find((v) => v.spec.kind === 'rickshaw' && !v.isTraffic) ??
        this.world.vehicles.find((v) => v.spec.kind === 'pegassi' && !v.isTraffic);
      if (ride) {
        ride.wrecked = false;
        ride.hp = ride.maxHp;
        ride.turbo = true;
        ride.neon = true;
        if (ride.rig.neonStrip) ride.rig.neonStrip.visible = true;
        ride.x = THREE.MathUtils.clamp(px + 4.2, -260, 275);
        ride.z = THREE.MathUtils.clamp(pz + 2.5, -195, 210);
        ride.y = this.world.getSurfaceHeight(ride.x, ride.z);
        ride.speed = 0;
        ride.rig.group.position.set(ride.x, ride.y, ride.z);
        this.nitroFuel = 100;
        this.spawnBurst(ride.x, ride.y + 1.0, ride.z, 16, 0x22d3ee, 5.2);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: DESI RIDE!', `Turbo + Neon ${ride.spec.name} delivered with 100% NOS!`, 'neon');
      }
    } else if (code === 'DRONE') {
      this.toggleDrone(true);
      gameAudio.playCheatUnlock();
    } else if (code === 'DIWALI') {
      this.toggleDiwaliMode(!this.funExtras?.isDiwaliActive());
      gameAudio.playCheatUnlock();
    } else if (code === 'HOLI') {
      this.toggleHoliMode(!this.funExtras?.isHoliActive());
      gameAudio.playCheatUnlock();
    } else if (code === 'HORSE') {
      this.spawnFunRide('horse');
      gameAudio.playCheatUnlock();
    } else if (code === 'CAMEL') {
      this.spawnFunRide('camel');
      gameAudio.playCheatUnlock();
    } else if (code === 'SKATE') {
      this.spawnFunRide('skateboard');
      gameAudio.playCheatUnlock();
    } else if (code === 'HOVER') {
      this.spawnFunRide('hoverboard');
      gameAudio.playCheatUnlock();
    } else if (code === 'DOUBLEDECKER') {
      this.spawnDoubleDeckerBus();
      gameAudio.playCheatUnlock();
    } else if (code === 'LEAVEMEALONE') {
      this.wantedStars = 0;
      this.wantedCooldown = 0;
      gameAudio.playCheatUnlock();
      this.showBanner('CHEAT: LEAVEMEALONE', 'Police Heat cleared across Leonida!', 'neon');
    } else if (code === 'HESOYAM') {
      this.cash += 2500;
      this.health = this.maxHealth;
      this.armor = 100;
      this.stamina = 100;
      this.nitroFuel = 100;
      if (this.currentVehicle) {
        this.currentVehicle.hp = this.currentVehicle.maxHp;
        this.currentVehicle.wrecked = false;
        this.currentVehicle.hoodPopped = 0;
        this.vehiclePuncturedTimer = 0;
        this.gta6World?.notifyVehicleRepaired(this.currentVehicle.id);
      }
      gameAudio.playCheatUnlock();
      this.spawnBurst(px, 1.3, pz, 18, 0x34d399, 5.0);
      this.showBanner('CHEAT: HESOYAM!', '+$2,500 · Full HP, 100 Armor & Vehicle Repaired!', 'neon');
    } else if (code === 'NUTTERTOOLS') {
      for (const w of this.weapons) {
        w.unlocked = true;
        if (!w.isMelee) {
          w.ammo = w.maxMag;
          w.reserveAmmo = Math.max(w.reserveAmmo, w.maxMag * 6);
        }
      }
      this.syncEquippedWeaponMesh();
      gameAudio.playCheatUnlock();
      this.showBanner('CHEAT: NUTTERTOOLS!', 'All 18 Heavy Weapons & Max Ammo unlocked!', 'neon');
    } else if (code === 'FIGHTERJET') {
      const jet = this.world.vehicles.find((v) => v.spec.kind === 'fighter_jet');
      if (jet) {
        jet.wrecked = false;
        jet.hp = jet.maxHp;
        jet.speed = 0;
        jet.x = THREE.MathUtils.clamp(px + 6.5, -260, 275);
        jet.z = THREE.MathUtils.clamp(pz + 3.5, -195, 210);
        jet.y = this.world.getSurfaceHeight(jet.x, jet.z);
        jet.rig.paintMat.color.setHex(jet.baseColor);
        jet.rig.group.position.set(jet.x, jet.y, jet.z);
        this.spawnBurst(jet.x, jet.y + 1.5, jet.z, 18, 0x38bdf8, 6.2);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: FIGHTERJET!', 'Tejas Supersonic Fighter Jet dropped nearby!', 'neon');
      }
    } else if (code === 'SUBMARINE') {
      const sub = this.world.vehicles.find((v) => v.spec.kind === 'submarine');
      if (sub) {
        sub.wrecked = false;
        sub.hp = sub.maxHp;
        sub.speed = 0;
        sub.x = 124;
        sub.z = 66;
        sub.y = -0.25;
        sub.rig.group.position.set(sub.x, sub.y, sub.z);
        this.spawnBurst(sub.x, 0.5, sub.z, 14, 0x22d3ee, 5.2);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: SUBMARINE!', 'Kraken Deep-Sea Sub ready at Marina Docks (124, 66)!', 'neon');
      }
    } else if (code === 'MONSTER') {
      const mt = this.world.vehicles.find((v) => v.spec.kind === 'monster_truck');
      if (mt) {
        mt.wrecked = false;
        mt.hp = mt.maxHp;
        mt.speed = 0;
        mt.x = THREE.MathUtils.clamp(px + 5.5, -260, 275);
        mt.z = THREE.MathUtils.clamp(pz + 3.5, -195, 210);
        mt.y = this.world.getSurfaceHeight(mt.x, mt.z);
        mt.rig.paintMat.color.setHex(mt.baseColor);
        mt.rig.group.position.set(mt.x, mt.y, mt.z);
        this.spawnBurst(mt.x, mt.y + 1.5, mt.z, 18, 0xf97316, 6.2);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: MONSTER TRUCK!', 'Dabangg Crusher dropped beside you — crush cars!', 'neon');
      }
    } else if (code === 'ROCKETMAN') {
      const jp = this.world.vehicles.find((v) => v.spec.kind === 'jetpack');
      if (jp) {
        jp.wrecked = false;
        jp.hp = jp.maxHp;
        jp.speed = 0;
        jp.x = THREE.MathUtils.clamp(px + 2.8, -260, 275);
        jp.z = THREE.MathUtils.clamp(pz + 2.2, -195, 210);
        jp.y = this.world.getSurfaceHeight(jp.x, jp.z);
        jp.rig.group.position.set(jp.x, jp.y, jp.z);
        this.spawnBurst(jp.x, jp.y + 1.2, jp.z, 16, 0x22d3ee, 5.2);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: ROCKETMAN!', 'Area 69 Thruster Jetpack dropped right beside you!', 'neon');
      }
    } else if (code === 'BUFFMEUP') {
      this.muscle = 100;
      this.fat = 0;
      this.skills.strength = Math.max(this.skills.strength, 85);
      this.applyBodyMorph();
      this.checkAchievements();
      gameAudio.playCheatUnlock();
      this.spawnBurst(px, 1.4, pz, 18, 0xf97316, 5.2);
      this.showBanner('CHEAT: BUFFMEUP!', '100% Ripped Muscle · 0% Fat · Super Punch Unlocked!', 'sunset');
    } else if (code === 'BTCDBCB') {
      this.fat = 100;
      this.applyBodyMorph();
      gameAudio.playCheatUnlock();
      this.spawnBurst(px, 1.2, pz, 14, 0xfacc15, 4.4);
      this.showBanner('CHEAT: BTCDBCB!', 'Max Fat Stat activated — hit Iron Gym or BMX to burn it!', 'sunset');
    } else if (code === 'BMXBIKE' || code === 'CYCLE') {
      const bmx = this.world.vehicles.find((v) => v.spec.kind === 'bmx');
      if (bmx) {
        bmx.wrecked = false;
        bmx.hp = bmx.maxHp;
        bmx.speed = 0;
        bmx.x = THREE.MathUtils.clamp(px + 2.8, -260, 275);
        bmx.z = THREE.MathUtils.clamp(pz + 2.0, -195, 210);
        bmx.y = this.world.getSurfaceHeight(bmx.x, bmx.z);
        bmx.rig.group.position.set(bmx.x, bmx.y, bmx.z);
        this.spawnBurst(bmx.x, bmx.y + 0.8, bmx.z, 12, 0x22c55e, 4.5);
        gameAudio.playCheatUnlock();
        this.showBanner(`CHEAT: ${code}!`, 'Hero Ranger Gear Cycle dropped beside you!', 'neon');
      }
    } else if (code === 'CJPHONEHOME') {
      this.superBmxCheat = !this.superBmxCheat;
      gameAudio.playCheatUnlock();
      this.showBanner(
        `CHEAT: CJPHONEHOME ${this.superBmxCheat ? 'ON' : 'OFF'}`,
        this.superBmxCheat ? 'Mega BMX Bunny-Hops enabled — press SPACE on BMX!' : 'Standard BMX hop height restored.',
        'neon',
      );
    } else if (code === 'AGBDLCID') {
      const harv = this.world.vehicles.find((v) => v.spec.kind === 'harvester');
      if (harv) {
        harv.wrecked = false;
        harv.hp = harv.maxHp;
        harv.speed = 0;
        harv.x = THREE.MathUtils.clamp(px + 6.5, -260, 275);
        harv.z = THREE.MathUtils.clamp(pz + 3.5, -195, 210);
        harv.y = this.world.getSurfaceHeight(harv.x, harv.z);
        harv.rig.group.position.set(harv.x, harv.y, harv.z);
        this.spawnBurst(harv.x, harv.y + 1.5, harv.z, 16, 0x84cc16, 5.5);
        gameAudio.playCheatUnlock();
        this.showBanner('CHEAT: AGBDLCID!', 'Swades Combine Harvester dropped beside you!', 'neon');
      }
    } else if (code === 'SUPERJUMP') {
      this.superJumpCheat = !this.superJumpCheat;
      gameAudio.playCheatUnlock();
      this.showBanner(
        `CHEAT: SUPER JUMP ${this.superJumpCheat ? 'ON' : 'OFF'}`,
        this.superJumpCheat ? 'Rooftop-high street leaps enabled!' : 'Normal jump physics restored.',
        'neon',
      );
    } else if (code === 'MOONWALK') {
      this.lowGravityCheat = !this.lowGravityCheat;
      gameAudio.playCheatUnlock();
      this.showBanner(
        `CHEAT: MOON GRAVITY ${this.lowGravityCheat ? 'ON' : 'OFF'}`,
        this.lowGravityCheat ? 'Low-gravity hangtime active!' : 'Standard gravity restored.',
        'neon',
      );
    } else if (code === 'FULLNOS') {
      this.nitroFuel = 100;
      this.respect += 50;
      gameAudio.playCheatUnlock();
      this.showBanner('CHEAT: FULL NOS!', 'Nitro tank 100% charged (+50 Respect)!', 'neon');
    } else if (code === 'SHOWROOM') {
      this.enterGta6Interior('showroom');
    } else if (code === 'SUPERMART' || code === 'MART') {
      this.enterGta6Interior('supermart');
    } else if (code === 'PENTHOUSE') {
      this.enterGta6Interior('penthouse');
    } else if (code === 'GYM' || code === 'IRONGYM') {
      this.enterGta6Interior('iron_gym');
    } else if (code === 'SALON' || code === 'BARBER' || code === 'INK') {
      this.enterGta6Interior('salon');
    } else if (code === 'FIGHT' || code === 'DANGAL' || code === 'AKHAADA') {
      this.enterGta6Interior('fight_club');
    } else if (code === 'GARAGE' || code === 'MEGAGARAGE') {
      this.enterGta6Interior('mega_garage');
    } else if (code === 'STADIUM' || code === 'FOOTBALL') {
      this.enterGta6Interior('stadium');
    } else if (code === 'EVENT') {
      this.triggerRandomStreetEvent();
    } else if (code === 'HEIST') {
      this.openHeistPlanner();
    } else if (code === 'BUS') {
      this.travelByTransit(this.stateWorlds.activeStateId === 'maharashtra' ? 'delhi' : 'maharashtra', 'bus', true);
    } else if (code === 'CRUISE') {
      this.travelByTransit(this.stateWorlds.activeStateId === 'goa' ? 'maharashtra' : 'goa', 'cruise', true);
    } else {
      this.showBanner('Invalid Cheat Code', 'Try SHOWROOM, PENTHOUSE, HEIST, EVENT, BUS, CRUISE, HESOYAM', 'alert');
    }
    this.emitHud();
  }

  public setGraphicsQuality(q: GraphicsQuality): void {
    this.graphicsQuality = q;
    this.adaptiveDprScale = 1.0;
    this.throttledShadows = false;
    this.fpsAdjustCooldown = 2.0;
    const isLow = q === 'low' || this.isSoftwareGl;
    const dpr = this.computeTargetDpr();
    this.renderer.shadowMap.enabled = !isLow;
    this.renderer.shadowMap.autoUpdate = true;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setPixelRatio(dpr);
    this.scene.environmentIntensity = q === 'ultra_8k' ? 0.34 : q === 'high' ? 0.26 : 0.18;
    const targetShadow = q === 'ultra_8k' ? 2048 : 1024;
    if (this.keyLight.shadow.mapSize.width !== targetShadow) {
      this.keyLight.shadow.mapSize.set(targetShadow, targetShadow);
      this.keyLight.shadow.map?.dispose();
      this.keyLight.shadow.map = null;
    }
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const bloomScale = this.isTouchDevice || this.graphicsQuality === 'high' ? 0.5 : 1.0;
      this.bloomPass?.setSize(Math.max(1, Math.floor(w * bloomScale)), Math.max(1, Math.floor(h * bloomScale)));
    }
    if (this.bloomPass) {
      this.bloomPass.enabled = this.shouldUseBloom();
    }
    this.emitHud();
  }

  public setMasterVolume(vol: number): void {
    gameAudio.setVolume(vol);
    this.emitHud();
  }

  public setLobbyStarterVehicle(kind: VehicleKind): void {
    if (!LOBBY_STARTER_KINDS.includes(kind)) return;
    this.lobbyStarterVehicle = kind;
    this.lobbyStage?.setVehicle(
      kind,
      this.lobbyPaintHex,
      this.lobbyNeonOn,
      this.lobbySpoilerOn,
      (k, rig) => this.applyCustomVehicleToRigDirect(k, rig),
      true,
    );
    gameAudio.playDoorClunk();
    this.emitHud();
  }

  public setLobbyCameraPreset(preset: LobbyCameraPreset): void {
    this.lobbyStage?.setPreset(preset, false);
  }

  public orbitLobbyCamera(deltaYaw: number, deltaPitch: number): void {
    if (this.phase !== 'title') return;
    this.lobbyStage?.addOrbit(deltaYaw, deltaPitch);
  }

  public zoomLobbyCamera(delta: number): void {
    if (this.phase !== 'title') return;
    this.lobbyStage?.addZoom(delta);
  }

  public setLobbyVehicleStyle(paintHex: number | null, neonOn: boolean, spoilerOn: boolean): void {
    this.lobbyPaintHex = paintHex;
    this.lobbyNeonOn = neonOn;
    this.lobbySpoilerOn = spoilerOn;
    this.lobbyStage?.setVehicleStyle(paintHex, neonOn, spoilerOn);
  }

  public playLobbyEmote(emote: EmoteId): void {
    if (this.phase !== 'title') return;
    this.lobbyStage?.playEmote(emote, this.protagonist);
  }

  private placeStyledStarterVehicle(vx: number, vz: number, heading: number): void {
    const kind = this.lobbyStarterVehicle;
    const baseSpec = VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.convertible;
    let target = this.world.vehicles.find(
      (v) => v.spec.kind === kind && !v.isTraffic && !v.isPatrol && !v.wrecked,
    );
    if (!target) {
      if (this.lobbySpawnedStarter) {
        const prev = this.lobbySpawnedStarter;
        const idx = this.mainVehicles.indexOf(prev);
        if (idx >= 0) this.mainVehicles.splice(idx, 1);
        const wIdx = this.world.vehicles.indexOf(prev);
        if (wIdx >= 0) this.world.vehicles.splice(wIdx, 1);
        prev.rig.group.parent?.remove(prev.rig.group);
        this.lobbySpawnedStarter = null;
      }
      const spec = { ...baseSpec };
      const rig = createVehicleMesh(spec, this.textures, false);
      this.scene.add(rig.group);
      const gy = this.world.getSurfaceHeight(vx, vz);
      target = {
        id: `lobby_starter_${kind}`,
        spec,
        rig,
        x: vx,
        y: gy,
        z: vz,
        heading,
        speed: 0,
        vy: 0,
        vx: 0,
        vz: 0,
        steerAngle: 0,
        wheelSpin: 0,
        rotorSpin: 0,
        isTraffic: false,
        isPatrol: false,
        modColorIndex: 0,
        turbo: false,
        neon: false,
        spoiler: false,
        truckArt: false,
        rimStyle: 'alloy',
        suspensionMode: 'stock',
        windowTint: 'clear',
        hornStyle: 'stock',
        hp: 100,
        maxHp: 100,
        fuel: 100,
        maxFuel: 100,
        suspY: 0,
        suspVy: 0,
        deformPitch: 0,
        flipRoll: 0,
        waterSinkProgress: 0,
        headlightBroken: false,
        wrecked: false,
        wreckTimer: 0,
        spawnX: vx,
        spawnZ: vz,
        spawnHeading: heading,
        baseColor: spec.primaryColor,
        dirtLevel: 0,
        hoodPopped: 0,
        trunkOpen: false,
        trunkAngle: 0,
      };
      this.applyCustomVehicleToRig(target);
      if (!this.customMapSystem?.isReplacingCity()) {
        this.mainVehicles.push(target);
      }
      this.world.vehicles.push(target);
      this.lobbySpawnedStarter = target;
    }

    const gy = this.world.getSurfaceHeight(vx, vz);
    target.x = vx;
    target.y = gy;
    target.z = vz;
    target.heading = heading;
    target.speed = 0;
    target.vx = 0;
    target.vy = 0;
    target.vz = 0;
    target.rig.group.visible = true;
    target.rig.group.position.set(vx, gy, vz);
    target.rig.group.rotation.set(0, heading, 0);

    const appliedHex = this.lobbyPaintHex !== null ? this.lobbyPaintHex : target.spec.primaryColor;
    target.baseColor = appliedHex;
    target.dirtLevel = 0;
    if (this.lobbyPaintHex !== null) {
      const cIdx = VEHICLE_MOD_COLORS.indexOf(this.lobbyPaintHex);
      if (cIdx >= 0) target.modColorIndex = cIdx;
    }
    target.rig.paintMat.color.setHex(appliedHex);
    target.rig.paintMat.roughness = target.spec.kind === 'rickshaw' ? 0.32 : 0.14;
    target.neon = this.lobbyNeonOn;
    if (target.rig.neonStrip) target.rig.neonStrip.visible = this.lobbyNeonOn;
    target.rig.neonMat?.color.setHex(this.lobbyPaintHex !== null ? this.lobbyPaintHex : 0x22d3ee);
    target.spoiler = this.lobbySpoilerOn;
    if (target.rig.spoilerMesh) target.rig.spoilerMesh.visible = this.lobbySpoilerOn;
  }

  public startGame(who?: ProtagonistId, spawnId: LobbySpawnId = 'ocean_drive'): void {
    gameAudio.init();
    if (who) {
      this.protagonist = who;
    }
    if (this.gameMode === 'sandbox') {
      this.cash = Math.max(this.cash, 50000);
      for (const w of this.weapons) {
        w.unlocked = true;
        if (!w.isMelee) {
          w.ammo = w.maxMag;
          w.reserveAmmo = Math.max(w.reserveAmmo, w.maxMag * 5);
        }
      }
      this.armor = 100;
    }

    this.currentVehicle = null;
    this.lobbyStage?.setVisible(false);
    this.lobbyStage?.resetRigPoses(this.rigs);
    this.restoreTrafficNearLobby();

    const useCustomMapSpawn =
      Boolean(this.customMapSystem?.isActive()) &&
      (spawnId === 'custom_map' || Boolean(this.customMapSystem?.isReplacingCity()));

    const spawnLabels: Record<LobbySpawnId, string> = {
      ocean_drive: 'Ocean Drive',
      central_park: 'Central Park',
      starfish: 'Starfish Island',
      airfield: 'Vice Airfield',
      custom_map: 'Custom 3D Map',
    };

    if (useCustomMapSpawn) {
      this.phase = 'playing';
      this.teleportToCustomMap();
      this.placeStyledStarterVehicle(this.playerX + 4.8, this.playerZ - 1.5, Math.PI * 0.75);
    } else {
      const spawns: Record<
        Exclude<LobbySpawnId, 'custom_map'>,
        { x: number; z: number; heading: number; carDx: number; carDz: number }
      > = {
        ocean_drive: { x: 72.5, z: -9.5, heading: -Math.PI / 2, carDx: 4.0, carDz: -0.5 },
        central_park: { x: 0, z: 28, heading: 0, carDx: 4.6, carDz: 0 },
        starfish: { x: 202, z: 0, heading: Math.PI / 2, carDx: 0, carDz: 4.6 },
        airfield: { x: -128, z: 22, heading: 0, carDx: 5.0, carDz: 0 },
      };
      const key = spawnId === 'custom_map' ? 'ocean_drive' : spawnId;
      const sp = spawns[key];
      const safe = this.resolveCollisions(sp.x, sp.z, 0.7, this.world.colliders, false);
      const gy = this.world.getSurfaceHeight(safe.x, safe.z);
      this.playerX = safe.x;
      this.playerZ = safe.z;
      this.playerY = 0;
      this.playerHeading = sp.heading;
      this.partnerX = safe.x;
      this.partnerZ = safe.z - 2.4;
      this.partnerHeading = sp.heading;
      const activeRig = this.rigs[this.protagonist];
      const partnerRig = this.rigs[this.protagonist === 'jason' ? 'lucia' : 'jason'];
      activeRig.group.position.set(this.playerX, gy, this.playerZ);
      activeRig.group.rotation.y = this.playerHeading;
      activeRig.group.visible = true;
      partnerRig.group.position.set(this.partnerX, this.world.getSurfaceHeight(this.partnerX, this.partnerZ), this.partnerZ);
      partnerRig.group.rotation.y = this.partnerHeading;
      partnerRig.group.visible = true;
      this.placeStyledStarterVehicle(safe.x + sp.carDx, safe.z + sp.carDz, Math.PI * 0.88);
      this.phase = 'playing';
    }

    this.updateWorldLodAndCulling(true);
    this.syncEquippedWeaponMesh();
    this.applyOutfitVisuals('jason');
    this.applyOutfitVisuals('lucia');
    this.applyBodyMorph();
    this.syncAppearanceExtras();
    this.updateDayNightLighting();
    this.saveCareer();
    const locLabel = spawnLabels[useCustomMapSpawn ? 'custom_map' : spawnId];
    this.showBanner(
      `${this.protagonist === 'lucia' ? 'Agent Kavya Nair' : 'Major Arjun Rathore'} · ${locLabel}`,
      this.gameMode === 'sandbox'
        ? 'FREE-ROAM SANDBOX · All Weapons Unlocked · Your custom ride is parked nearby!'
        : 'Your customized ride is parked nearby · Right-Click Aim · E Shop/Interior · F Drive',
      'sunset',
    );
    this.emitHud();
  }

  public setPhase(phase: GamePhase): void {
    const prev = this.phase;
    this.phase = phase;
    if (phase !== 'playing') {
      this.heldKeys.clear();
      this.firingHeld = false;
      this.isAiming = false;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    if (phase === 'title') {
      this.restoreCockpitHidden();
      this.lobbyPaintHex = DEFAULT_LOBBY_PAINT_HEX;
      this.lobbyNeonOn = true;
      this.lobbySpoilerOn = false;
      this.lobbyStage?.resetRigPoses(this.rigs);
      this.lobbyStage?.setPreset('duo', true);
      this.positionLobbyShowcase(true);
    } else if (prev === 'title') {
      this.lobbyStage?.setVisible(false);
      this.lobbyStage?.resetRigPoses(this.rigs);
      this.restoreTrafficNearLobby();
      this.syncEquippedWeaponMesh();
      this.updateDayNightLighting();
    }
    this.emitHud();
  }

  public switchProtagonist(target?: ProtagonistId): void {
    const next: ProtagonistId = target ?? (this.protagonist === 'jason' ? 'lucia' : 'jason');
    if (next === this.protagonist) return;
    const prevChute = this.rigs[this.protagonist].parachuteGroup;
    if (prevChute) prevChute.visible = false;
    if (this.phase === 'title') {
      this.protagonist = next;
      this.syncEquippedWeaponMesh();
      this.applyBodyMorph();
      this.syncAppearanceExtras();
      this.positionLobbyShowcase(false);
      this.emitHud();
      return;
    }
    const oldX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const oldY = this.currentVehicle ? this.currentVehicle.y + 1.4 : this.playerY + 1.55;
    const oldZ = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.protagonist = next;
    const rig = this.rigs[next];
    this.playerX = this.partnerX;
    this.playerZ = this.partnerZ;
    this.partnerX = oldX;
    this.partnerZ = oldZ;
    rig.group.position.set(this.playerX, this.playerY, this.playerZ);
    rig.group.rotation.y = this.playerHeading;
    rig.group.visible = !this.currentVehicle;
    if (rig.parachuteGroup) rig.parachuteGroup.visible = this.isParachuting && this.parachuteOpen;
    this.syncEquippedWeaponMesh();
    this.applyBodyMorph();
    this.syncAppearanceExtras();
    if (!this.activeInterior && !this.currentVehicle) {
      this.skySwitchTransition = {
        timer: 0,
        duration: 1.05,
        fromX: oldX,
        fromY: oldY,
        fromZ: oldZ,
        toX: this.playerX,
        toY: this.playerY + 1.55,
        toZ: this.playerZ,
      };
      gameAudio.playWhooshZoom();
    }
    this.spawnBurst(this.playerX, 1.0, this.playerZ, 10, next === 'lucia' ? 0xf43f5e : 0x22d3ee, 4.2);
    this.showBanner(
      next === 'jason' ? 'Switched to Major Arjun Rathore' : 'Switched to Agent Kavya Nair',
      next === 'jason'
        ? 'Para SF Squad Lead · Operation Trishul Commander'
        : 'Special Ops Intel · Cyber & Tactical Specialist',
      'sunset',
    );
    this.emitHud();
  }

  public setAiming(aiming: boolean): void {
    this.isAiming = aiming;
    this.emitHud();
  }

  public toggleCrouch(): void {
    if (this.phase !== 'playing' || this.currentVehicle || this.isSwimming || this.isParachuting) return;
    if (
      !this.isCrouching &&
      this.playerGrounded &&
      this.slideTimer <= 0 &&
      !this.activeLadder &&
      this.vaultTimer <= 0 &&
      this.dodgeTimer <= 0 &&
      !this.carriedNpc &&
      !this.refuelState &&
      !this.realismAnim?.doorAnim &&
      Math.hypot(this.playerVx, this.playerVz) > 10.2 &&
      this.stamina >= 12
    ) {
      gameAudio.init();
      this.isInCover = false;
      this.isSitting = false;
      this.stamina = Math.max(0, this.stamina - 12);
      this.slideTimer = 0.56;
      this.slideDirX = Math.sin(this.playerHeading);
      this.slideDirZ = Math.cos(this.playerHeading);
      gameAudio.playSlideSwoosh();
      const gY = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.spawnBurst(this.playerX, gY + 0.18, this.playerZ, 8, 0xd6d3d1, 2.8);
      this.emitHud();
      return;
    }
    this.isCrouching = !this.isCrouching;
    this.emitHud();
  }

  public triggerDodgeRoll(): void {
    gameAudio.init();
    if (
      this.phase !== 'playing' ||
      this.currentVehicle ||
      this.isSwimming ||
      this.isParachuting ||
      this.dodgeTimer > 0 ||
      this.carriedNpc ||
      this.refuelState ||
      this.realismAnim?.doorAnim ||
      this.stamina < 18
    ) {
      return;
    }
    this.isInCover = false;
    this.isSitting = false;
    this.stamina = Math.max(0, this.stamina - 18);
    this.dodgeTimer = 0.42;
    this.isCrouching = false;
    this.dodgeDirX = Math.sin(this.playerHeading);
    this.dodgeDirZ = Math.cos(this.playerHeading);
    gameAudio.playJump();
    this.spawnBurst(this.playerX, 0.4, this.playerZ, 8, 0xe2e8f0, 3.2);
    this.emitHud();
  }

  public setUsingPhone(open: boolean): void {
    this.usingPhone = open;
  }

  public toggleCover(): void {
    if (
      this.phase !== 'playing' ||
      this.currentVehicle ||
      this.isSwimming ||
      this.isParachuting ||
      this.isSitting ||
      this.carriedNpc ||
      this.refuelState ||
      this.realismAnim?.doorAnim
    ) {
      return;
    }
    if (this.isInCover) {
      this.isInCover = false;
      this.emitHud();
      return;
    }
    const found = this.findNearestCover(1.95);
    if (!found) return;
    this.isInCover = true;
    this.isCrouching = false;
    this.coverNormalX = found.nx;
    this.coverNormalZ = found.nz;
    this.playerX = found.x;
    this.playerZ = found.z;
    this.playerHeading = Math.atan2(found.nx, found.nz);
    gameAudio.playFootstepSkid();
    this.emitHud();
  }

  private getStaticCollidersAt(x: number, z: number, radius: number): ColliderBox[] {
    if (this.activeInterior) return this.world.interiorColliders[this.activeInterior];
    if (this.stateWorlds?.active) return this.stateWorlds.active.colliders;
    if (this.customMapSystem?.isReplacingCity()) return [];
    return this.world.queryColliders(x, z, radius);
  }

  private findNearestCover(
    radius: number,
  ): { x: number; z: number; nx: number; nz: number } | null {
    const px = this.playerX;
    const pz = this.playerZ;
    const py = this.activeInterior ? -40 : this.world.getSurfaceHeight(px, pz);
    let bestDistSq = radius * radius;
    let bestNx = 0;
    let bestNz = 1;
    let bestSnapX = px;
    let bestSnapZ = pz;
    let found = false;

    const testList = (list: ColliderBox[]) => {
      for (const c of list) {
        if (c.minY !== undefined && py < c.minY) continue;
        if (c.maxY !== undefined && c.maxY - py < 0.72) continue;
        if (c.maxY !== undefined && py > c.maxY) continue;
        const cx = THREE.MathUtils.clamp(px, c.minX, c.maxX);
        const cz = THREE.MathUtils.clamp(pz, c.minZ, c.maxZ);
        const dx = px - cx;
        const dz = pz - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.0004 && d2 < bestDistSq) {
          const d = Math.sqrt(d2);
          bestDistSq = d2;
          bestNx = dx / d;
          bestNz = dz / d;
          bestSnapX = cx + bestNx * 0.78;
          bestSnapZ = cz + bestNz * 0.78;
          found = true;
        }
      }
    };

    testList(this.getStaticCollidersAt(px, pz, radius + 1.5));
    if (!this.activeInterior && this.airportSystem) {
      testList(this.airportSystem.getParkedColliders());
    }
    if (!this.activeInterior && this.railwaySystem) {
      testList(this.railwaySystem.getParkedColliders());
    }

    if (!this.activeInterior) {
      for (const veh of this.world.vehicles) {
        if (Math.abs(veh.speed) > 2.2 || Math.abs(veh.y - py) > 1.6) continue;
        const sinH = Math.sin(veh.heading);
        const cosH = Math.cos(veh.heading);
        const hw = veh.spec.width * 0.48;
        const hl = veh.spec.length * 0.48;
        const dx = px - veh.x;
        const dz = pz - veh.z;
        const lr = dx * cosH - dz * sinH;
        const lf = dx * sinH + dz * cosH;
        const cr = THREE.MathUtils.clamp(lr, -hw, hw);
        const cf = THREE.MathUtils.clamp(lf, -hl, hl);
        const dr = lr - cr;
        const df = lf - cf;
        const d2 = dr * dr + df * df;
        if (d2 > 0.0004 && d2 < bestDistSq) {
          const d = Math.sqrt(d2);
          const nr = dr / d;
          const nf = df / d;
          bestDistSq = d2;
          bestNx = nr * cosH + nf * sinH;
          bestNz = -nr * sinH + nf * cosH;
          bestSnapX = veh.x + cr * cosH + cf * sinH + bestNx * 0.78;
          bestSnapZ = veh.z - cr * sinH + cf * cosH + bestNz * 0.78;
          found = true;
        }
      }
    }

    return found ? { x: bestSnapX, z: bestSnapZ, nx: bestNx, nz: bestNz } : null;
  }

  private findSafeVehicleExit(
    v: WorldVehicle,
    allowWater: boolean,
  ): { x: number; z: number; isDriverSide: boolean } {
    const h = v.heading;
    const fx = Math.sin(h);
    const fz = Math.cos(h);
    const rx = Math.cos(h);
    const rz = -Math.sin(h);
    const halfW = v.spec.width * 0.48;
    const halfL = v.spec.length * 0.48;
    const groundY = this.world.getSurfaceHeight(v.x, v.z);
    const sideDist = halfW + 1.18;
    const endDist = halfL + 1.28;
    const candidates: Array<[number, number, boolean]> = [
      [v.x - rx * sideDist, v.z - rz * sideDist, true],
      [v.x + rx * sideDist, v.z + rz * sideDist, false],
      [v.x - fx * endDist, v.z - fz * endDist, false],
      [v.x + fx * endDist, v.z + fz * endDist, false],
    ];

    let bestX = candidates[0][0];
    let bestZ = candidates[0][1];
    let bestDriver = true;
    let bestPen = Infinity;

    for (const [cx, cz, isDriverSide] of candidates) {
      const col = this.resolveCollisions(cx, cz, 0.68, this.world.colliders, true, groundY, allowWater);
      const vehPush = this.resolveCircleVsVehicleObb(col.x, col.z, 0.62, v.x, v.z, h, halfW, halfL);
      const pen = Math.hypot(col.x - cx, col.z - cz) + (vehPush.hit ? Math.hypot(vehPush.x - col.x, vehPush.z - col.z) : 0);
      const slopeBad =
        !allowWater && this.isWaterAt(vehPush.x, vehPush.z)
          ? 20
          : Math.abs(this.world.getSurfaceHeight(vehPush.x, vehPush.z) - groundY) > 1.8
            ? 8
            : 0;
      const score = pen + slopeBad;
      if (score < bestPen) {
        bestPen = score;
        bestX = vehPush.x;
        bestZ = vehPush.z;
        bestDriver = isDriverSide;
      }
      if (score < 0.35) {
        return { x: vehPush.x, z: vehPush.z, isDriverSide };
      }
    }
    const finalCol = this.resolveCollisions(bestX, bestZ, 0.68, this.world.colliders, true, groundY, allowWater);
    return { x: finalCol.x, z: finalCol.z, isDriverSide: bestDriver };
  }

  private startCarWash(v: WorldVehicle, playBanner: boolean): void {
    this.carWashTimer = 3.5;
    this.carWashVehicle = v;
    this.carWashSfxCooldown = 0;
    this.gta6World?.notifyVehicleRepaired(v.id);
    gameAudio.playCarWashSpray();
    this.spawnBurst(v.x, v.y + 1.5, v.z, 16, 0x38bdf8, 4.6);
    this.spawnBurst(v.x, v.y + 1.8, v.z, 14, 0xf8fafc, 3.8);
    if (playBanner) {
      this.showBanner('Auto Car Wash', `${v.spec.name} sparkling clean & waxed!`, 'neon');
    }
  }

  private dropCarriedNpc(revive: boolean): void {
    const npc = this.carriedNpc;
    if (!npc) return;
    this.carriedNpc = null;
    const fx = Math.sin(this.playerHeading);
    const fz = Math.cos(this.playerHeading);
    const groundY = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
    const spot = this.resolveCollisions(
      this.playerX + fx * 1.15,
      this.playerZ + fz * 1.15,
      0.62,
      this.world.colliders,
      true,
      groundY,
      false,
    );
    npc.x = spot.x;
    npc.z = spot.z;
    npc.ragdollActive = false;
    npc.rig.bodyPivot.position.set(0, 0, 0);
    npc.rig.bodyPivot.rotation.set(0, 0, 0);
    npc.rig.group.rotation.set(0, this.playerHeading + Math.PI, 0);
    const ny = this.activeInterior ? -40 : this.world.getSurfaceHeight(npc.x, npc.z);
    npc.rig.group.position.set(npc.x, ny, npc.z);
    if (revive) {
      npc.hp = npc.maxHp;
      npc.downedTimer = 0;
      npc.state = 'walking';
      npc.reactionState = 'none';
      npc.reactionTimer = 0;
      if (npc.role === 'civilian' || npc.isAlly) {
        this.respect += 25;
        gameAudio.playCheckpoint();
        this.spawnBurst(npc.x, ny + 1.1, npc.z, 10, 0x34d399, 3.6);
        this.showBanner('Citizen Rescued!', '+25 Respect · Back on their feet!', 'neon');
      } else {
        gameAudio.playDoorClunk();
      }
    }
  }

  private isBenchIntact(propId: string): boolean {
    const p = this.world.destructibleProps.find((dp) => dp.id === propId);
    return !p || p.intact;
  }

  private findRefuelCandidate(): { vehicle: WorldVehicle; stationName: string; pumpX: number; pumpZ: number } | null {
    if (this.activeInterior || this.stateWorlds?.active || this.currentVehicle) return null;
    for (const st of this.world.gasStations) {
      for (const pump of st.pumps) {
        if (!pump.intact) continue;
        if (Math.hypot(this.playerX - pump.x, this.playerZ - pump.z) > 2.8) continue;
        let bestVeh: WorldVehicle | null = null;
        let bestD = 7.5;
        for (const v of this.world.vehicles) {
          if (v.wrecked || Math.abs(v.speed) > 1.2 || v.fuel >= v.maxFuel - 1) continue;
          const d = Math.hypot(v.x - pump.x, v.z - pump.z);
          if (d < bestD) {
            bestD = d;
            bestVeh = v;
          }
        }
        if (bestVeh) {
          return { vehicle: bestVeh, stationName: st.name, pumpX: pump.x, pumpZ: pump.z };
        }
      }
    }
    return null;
  }

  private updateNearbyContextPrompt(): void {
    if (
      this.phase !== 'playing' ||
      this.currentVehicle ||
      this.isSwimming ||
      this.isParachuting ||
      this.isSitting ||
      this.carriedNpc ||
      this.refuelState ||
      this.realismAnim?.doorAnim ||
      this.workoutTimer > 0 ||
      this.activeZipline ||
      this.isRidingMetro ||
      this.isRidingGondola ||
      this.isRidingFerris ||
      this.cityExtras?.isDroneActive() ||
      this.cityExtras?.isFishing() ||
      this.cityExtras?.isRidingCab()
    ) {
      this.nearbyContextPrompt = null;
      return;
    }
    const refuel = this.findRefuelCandidate();
    if (refuel) {
      this.nearbyContextPrompt = `Refuel ${refuel.vehicle.spec.name}`;
      return;
    }
    const trunkVeh = this.findNearbyTrunkVehicle();
    if (trunkVeh) {
      this.nearbyContextPrompt = trunkVeh.trunkOpen ? 'Close Trunk' : 'Open Trunk (Stash)';
      return;
    }
    if (!this.activeInterior && !this.stateWorlds?.active) {
      if (this.trishul?.isNearAmarJawanSalute(this.playerX, this.playerZ, true)) {
        this.nearbyContextPrompt = 'Salute Amar Jawan Jyoti (+Honour)';
        return;
      }
      for (const b of this.world.benches) {
        if (!this.isBenchIntact(b.propId)) continue;
        if (Math.hypot(this.playerX - b.x, this.playerZ - b.z) < 2.2) {
          this.nearbyContextPrompt = 'Sit on Bench';
          return;
        }
      }
      if (this.cityExtras?.isPlayerNearBaraat(this.playerX, this.playerZ)) {
        this.nearbyContextPrompt = 'Join Baraat Dance';
        return;
      }
      if ((this.cityExtras?.findNearbyDog(this.playerX, this.playerZ) ?? -1) >= 0) {
        this.nearbyContextPrompt = 'Pet Street Dog';
        return;
      }
    }
    for (const npc of this.world.npcs) {
      if (npc.state === 'downed' && !npc.ragdollActive && Math.hypot(this.playerX - npc.x, this.playerZ - npc.z) < 2.6) {
        this.nearbyContextPrompt = npc.role === 'civilian' || npc.isAlly ? 'Carry & Rescue Person' : 'Carry Downed Body';
        return;
      }
    }
    if (
      !this.activeInterior &&
      this.fistBumpTimer <= 0 &&
      Math.hypot(this.playerX - this.partnerX, this.playerZ - this.partnerZ) < 2.6
    ) {
      const partnerName = this.protagonist === 'jason' ? 'Kavya' : 'Arjun';
      this.nearbyContextPrompt = `Fist-Bump ${partnerName}`;
      return;
    }
    if (
      !this.activeInterior &&
      !this.funExtras?.getActiveRide() &&
      !this.funExtras?.isBalloonActive() &&
      !this.funExtras?.isRopewayActive()
    ) {
      const funPrompt = this.funExtras?.getNearbyPrompt(this.playerX, this.playerZ);
      if (funPrompt) {
        this.nearbyContextPrompt = funPrompt;
        return;
      }
    }
    if (this.activeLadder) {
      this.nearbyContextPrompt = 'Let Go of Ladder';
      return;
    }
    if (!this.activeInterior && !this.activeGta6Interior && this.stateWorlds?.active && !this.currentVehicle) {
      const extraInt = this.stateWorlds.active.extras.findNearbyInteractive(this.playerX, this.playerZ);
      if (extraInt) {
        this.nearbyContextPrompt = extraInt.label;
        return;
      }
    }
    if (
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      !this.customMapSystem?.isReplacingCity() &&
      this.cityMotion
    ) {
      const actorY = this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
      const lad = this.cityMotion.findNearbyLadder(this.playerX, actorY, this.playerZ);
      if (lad) {
        this.nearbyContextPrompt = lad.label;
        return;
      }
    }
    if (
      !this.activeInterior &&
      this.cityExtras?.canFishAt(this.playerX, this.playerZ, this.playerHeading, (x, z) => this.isWaterAt(x, z))
    ) {
      this.nearbyContextPrompt = 'Go Fishing';
      return;
    }
    this.nearbyContextPrompt = null;
  }

  public togglePartnerMode(): void {
    this.partnerMode = this.partnerMode === 'follow' ? 'hold' : 'follow';
    const partnerName = this.protagonist === 'jason' ? 'Lucia' : 'Jason';
    this.showBanner(
      `${partnerName} AI Partner`,
      this.partnerMode === 'follow'
        ? `${partnerName} is following & covering your six!`
        : `${partnerName} is holding current position.`,
      'neon',
    );
    this.emitHud();
  }

  public buyWeaponOrAmmo(id: WeaponId): void {
    gameAudio.init();
    const w = this.weapons.find((x) => x.id === id);
    if (!w) return;
    const priceTable: Record<WeaponId, number> = {
      fists: 0,
      bat: 0,
      katana: 450,
      chainsaw: 900,
      pistol: 80,
      smg: 650,
      shotgun: 850,
      rifle: 1400,
      sniper: 2400,
      minigun: 6500,
      rpg: 4200,
      grenade: 550,
      katta: 420,
      taser: 380,
      flamethrower: 3200,
      stinger: 5400,
      sticky_c4: 1800,
      molotov: 480,
    };
    const cost = this.gameMode === 'sandbox' ? 0 : w.unlocked ? Math.max(80, Math.round(priceTable[id] * 0.25)) : priceTable[id];
    if (this.cash < cost) {
      this.showBanner('Bhai Arms & Armor', `Need $${cost.toLocaleString()} for ${w.name}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    w.unlocked = true;
    if (!w.isMelee) {
      w.ammo = w.maxMag;
      w.reserveAmmo += Math.max(w.maxMag * 2, 12);
    }
    this.equippedWeapon = id;
    this.syncEquippedWeaponMesh();
    this.saveCareer();
    gameAudio.playCheckpoint();
    this.triggerUpiPayment('Bhai Arms & Armor', w.name, cost);
    this.spawnBurst(this.playerX, 1.3, this.playerZ, 12, 0xf43f5e, 4.4);
    this.showBanner('Bhai Arms & Armor', `${w.name} Ready (-$${cost.toLocaleString()})`, 'neon');
    this.emitHud();
  }

  public buyWeaponAttachment(mod: keyof WeaponAttachmentFlags): void {
    gameAudio.init();
    const prices: Record<keyof WeaponAttachmentFlags, number> = {
      suppressor: 600,
      extMag: 750,
      redDot: 500,
      goldFinish: 1500,
    };
    if (this.weaponMods[mod]) {
      if (mod === 'goldFinish' || mod === 'suppressor' || mod === 'redDot') {
        this.weaponMods[mod] = !this.weaponMods[mod];
        this.syncEquippedWeaponMesh();
        this.emitHud();
      }
      return;
    }
    const cost = this.gameMode === 'sandbox' ? 0 : prices[mod];
    if (this.cash < cost) {
      this.showBanner('Tactical Mod Bench', `Need $${cost.toLocaleString()} for ${mod}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    this.weaponMods[mod] = true;
    if (mod === 'extMag') {
      for (const w of this.weapons) {
        if (!w.isMelee && w.id !== 'rpg') {
          w.maxMag = Math.ceil(w.maxMag * 1.5);
          w.ammo = w.maxMag;
        }
      }
    }
    this.syncEquippedWeaponMesh();
    this.saveCareer();
    gameAudio.playCheckpoint();
    this.showBanner('Weapon Mod Fitted!', `${mod.toUpperCase()} installed across your arsenal!`, 'neon');
    this.emitHud();
  }

  public buyGearPack(pack: 'armor' | 'medkit'): void {
    gameAudio.init();
    const cost = this.gameMode === 'sandbox' ? 0 : pack === 'armor' ? 350 : 200;
    if (this.cash < cost) {
      this.showBanner('Bhai Arms & Armor', `Need $${cost} for ${pack}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    if (pack === 'armor') {
      this.armor = 100;
      const it = this.inventory.find((x) => x.id === 'vest');
      if (it) it.count += 1;
    } else {
      this.health = this.maxHealth;
      const it = this.inventory.find((x) => x.id === 'medkit');
      if (it) it.count += 1;
    }
    this.syncEquippedWeaponMesh();
    gameAudio.playStashPickup();
    this.triggerUpiPayment('Bhai Arms & Armor', pack === 'armor' ? 'Kevlar Armor Vest' : 'First Aid Medkit', cost);
    this.emitHud();
  }

  public selectWeapon(id: WeaponId): void {
    const slot = this.weapons.find((w) => w.id === id);
    if (!slot || !slot.unlocked) {
      this.showBanner('Weapon Locked', 'Visit Bhai Arms & Armor or pick up weapon crates!', 'alert');
      this.emitHud();
      return;
    }
    this.equippedWeapon = id;
    this.reloadTimer = 0;
    this.syncEquippedWeaponMesh();
    this.emitHud();
  }

  public setWeaponWheelOpen(open: boolean): void {
    if (this.phase !== 'playing' || this.outcomeState) {
      this.weaponWheelOpen = false;
      return;
    }
    this.weaponWheelOpen = open;
    this.emitHud();
  }

  public toggleDualWield(): void {
    gameAudio.init();
    if (this.phase !== 'playing') return;
    if (this.equippedWeapon !== 'pistol' && this.equippedWeapon !== 'smg') {
      const hasSmg = this.weapons.find((w) => w.id === 'smg')?.unlocked;
      this.equippedWeapon = hasSmg ? 'smg' : 'pistol';
    }
    this.dualWield = !this.dualWield;
    this.syncEquippedWeaponMesh();
    gameAudio.playReload();
    this.showBanner(
      this.dualWield ? 'AKIMBO DUAL-WIELD ON!' : 'Single-Hand Stance',
      this.dualWield
        ? `Twin ${this.equippedWeapon.toUpperCase()} equipped! Press [Z] to toggle.`
        : 'Returned to single sidearm grip.',
      'neon',
    );
    this.emitHud();
  }

  public triggerHydraulics(): void {
    gameAudio.init();
    const v = this.currentVehicle;
    if (!v || this.phase !== 'playing') return;
    const k = v.spec.kind;
    if (
      k === 'boat' ||
      k === 'jetski' ||
      k === 'airboat' ||
      k === 'submarine' ||
      k === 'helicopter' ||
      k === 'seaplane' ||
      k === 'fighter_jet' ||
      k === 'jetpack' ||
      k === 'bmx' ||
      k === 'bike' ||
      k === 'superbike'
    ) {
      return;
    }
    v.suspVy = k === 'lowrider' ? 4.25 : 2.85;
    this.hydraulicTiltTimer = 0.45;
    this.hydraulicTiltSide *= -1;
    gameAudio.playHydraulics();
    this.spawnBurst(v.x, v.y + 0.25, v.z, 6, 0x22d3ee, 3.0);
    this.emitHud();
  }

  public handleDanceInput(dir: 'up' | 'down' | 'left' | 'right'): void {
    gameAudio.init();
    if (!this.danceMiniGame) return;
    const hit = dir === this.danceMiniGame.targetDir;
    if (hit) {
      this.danceMiniGame.combo += 1;
      const pts = 10 + Math.min(20, this.danceMiniGame.combo * 2);
      this.danceMiniGame.score += pts;
      gameAudio.playDanceBeat(true);
      this.spawnBurst(this.playerX, -38.7, this.playerZ, 8, 0xf43f5e, 3.8);
      const dirs: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'down', 'left', 'right'];
      const nextChoices = dirs.filter((d) => d !== dir);
      this.danceMiniGame.targetDir = nextChoices[Math.floor(Math.random() * nextChoices.length)];
      this.danceMiniGame.beatTimer = 0;
    } else {
      this.danceMiniGame.combo = 0;
      gameAudio.playDanceBeat(false);
    }
    this.emitHud();
  }

  public cycleWeapon(): void {
    const unlocked = this.weapons.filter((w) => w.unlocked);
    if (unlocked.length === 0) return;
    const idx = unlocked.findIndex((w) => w.id === this.equippedWeapon);
    const next = unlocked[(idx + 1) % unlocked.length];
    this.selectWeapon(next.id);
  }

  public setFiring(firing: boolean): void {
    gameAudio.init();
    this.firingHeld = firing;
    if (firing && this.fireCooldown <= 0) {
      this.performPlayerAttack();
    }
  }

  public reloadWeapon(): void {
    gameAudio.init();
    const w = this.getWeaponSpec(this.equippedWeapon);
    if (w.isMelee || this.reloadTimer > 0 || w.ammo >= w.maxMag || w.reserveAmmo <= 0) return;
    this.reloadTimer = 0.85;
    this.reloadClickPlayed = false;
    gameAudio.playReload();
    if (!this.currentVehicle) {
      const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.nextGenRealism?.dropEmptyMagazine(this.playerX, floorY + 1.15, this.playerZ, this.playerHeading);
    }
    this.emitHud();
  }

  public useInventoryItem(id: InventoryItemId): void {
    gameAudio.init();
    if (this.phase !== 'playing') return;
    const item = this.inventory.find((it) => it.id === id);
    if (!item || item.count <= 0) {
      this.showBanner('Bag Empty', `Buy more ${id.toUpperCase()} at city shops!`, 'alert');
      this.emitHud();
      return;
    }
    item.count -= 1;
    if (id === 'chai') {
      this.health = Math.min(this.maxHealth, this.health + 15);
      this.stamina = Math.min(100, this.stamina + 40);
      this.hunger = Math.min(100, this.hunger + 25);
      gameAudio.playStashPickup();
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      this.spawnBurst(this.playerX, 1.3, this.playerZ, 8, 0xfde047, 3.6);
      this.showBanner('Drank Masala Chai', '+15 HP · +40 Stam · +25 Hunger', 'sunset');
    } else if (id === 'lassi') {
      this.health = Math.min(this.maxHealth, this.health + 35);
      this.stamina = 100;
      this.hunger = Math.min(100, this.hunger + 65);
      gameAudio.playStashPickup();
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      this.spawnBurst(this.playerX, 1.3, this.playerZ, 10, 0x22c55e, 4.0);
      this.showBanner('Cold Lassi & Snacks', '+35 HP · +65 Hunger · Full Stamina', 'neon');
    } else if (id === 'medkit') {
      this.health = Math.min(this.maxHealth, this.health + 75);
      gameAudio.playCheckpoint();
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      this.spawnBurst(this.playerX, 1.3, this.playerZ, 14, 0x38bdf8, 4.4);
      this.showBanner('First Aid Medkit Applied', '+75 Health restored!', 'neon');
    } else if (id === 'vest') {
      this.armor = 100;
      gameAudio.playDoorClunk();
      this.spawnBurst(this.playerX, 1.3, this.playerZ, 12, 0x3b82f6, 4.2);
      this.showBanner('Kevlar Vest Equipped', 'Armor restored to 100%!', 'neon');
    } else if (id === 'disguise') {
      this.wantedStars = Math.max(0, this.wantedStars - 2);
      gameAudio.playCheckpoint();
      this.spawnBurst(this.playerX, 1.3, this.playerZ, 12, 0xf43f5e, 4.5);
      this.showBanner('Street Kurta Disguise', 'Police heat dropped by 2 Wanted Stars!', 'sunset');
    }
    this.emitHud();
  }

  public cycleRadioStation(): void {
    gameAudio.init();
    const hasCustom = gameAudio.getPlaylistInfo().count > 0;
    const order: RadioStationId[] = hasCustom
      ? ['off', 'flash_fm', 'fever_105', 'vice_rock', 'desi_mirchi', 'punjabi_bass', 'my_playlist']
      : ['off', 'flash_fm', 'fever_105', 'vice_rock', 'desi_mirchi', 'punjabi_bass'];
    const curIdx = order.indexOf(this.radioStation);
    const next = order[(curIdx + 1) % order.length];
    this.radioStation = next;
    if (next !== 'off') {
      this.savedCarStation = next;
    }
    gameAudio.setRadioStation(next);
    const track = gameAudio.getPlaylistInfo().trackName;
    const labels: Record<RadioStationId, string> = {
      off: 'Car Radio · OFF',
      flash_fm: 'FLASH FM · 80s Vice Synthpop',
      fever_105: 'FEVER 105 · Neon Club Disco',
      vice_rock: 'V-ROCK · Sunset Drive Rock',
      desi_mirchi: 'DESI MIRCHI FM · Bollywood & Bhangra Beats',
      punjabi_bass: 'PUNJABI BASS FM · Heavy Dhol & Desi Trap',
      my_playlist: track ? `MY PLAYLIST · ${track}` : 'MY PLAYLIST · Own MP3 Radio',
    };
    this.showBanner('Vice FM Tuner', labels[next], next === 'off' ? 'sunset' : 'neon');
    this.emitHud();
  }

  // --- Lifestyle, Appearance, Garage, Bank Heist, Side Jobs & GLB Loader ---

  public closeLifestyleModal(): void {
    this.activeModal = null;
    this.emitHud();
  }

  public sleepAtSafehouse(): void {
    gameAudio.init();
    this.gameTimeHours = (this.gameTimeHours + 8) % 24;
    this.updateDayNightLighting();
    this.health = this.maxHealth;
    this.stamina = 100;
    this.hunger = 100;
    this.wantedStars = 0;
    this.wantedCooldown = 0;
    this.activeModal = null;
    gameAudio.playCheckpoint();
    this.spawnBurst(this.playerX, 1.4, this.playerZ, 14, 0x10b981, 4.5);
    this.showBanner('Rested at Safehouse', '8 Hours Passed · Full HP, Hunger & Zero Wanted!', 'neon');
    this.emitHud();
  }

  private applyOutfitVisuals(pid: ProtagonistId): void {
    const outfit = this.activeOutfit[pid];
    const pal = OUTFIT_PALETTES[pid][outfit] ?? OUTFIT_PALETTES[pid].vice;
    const rig = this.rigs[pid];
    if (!rig) return;
    rig.topMat?.color.setHex(pal.top);
    rig.innerShirtMat?.color.setHex(pal.inner);
    rig.pantsMat?.color.setHex(pal.pants);
    rig.baseTopColor = pal.top;
    rig.basePantsColor = pal.pants;

    const mm = rig.muscleMorph;
    if (pid === 'jason') {
      const isWarrior = outfit === 'warrior';
      const isLeather = outfit === 'vice';
      const torsoMat = isWarrior ? rig.skinMat : rig.topMat;
      if (torsoMat) {
        if (rig.torsoMesh) rig.torsoMesh.material = torsoMat;
        if (mm) {
          mm.leftDeltoid.material = torsoMat;
          mm.rightDeltoid.material = torsoMat;
          if (mm.pecMeshes) for (const m of mm.pecMeshes) m.material = torsoMat;
          if (mm.trapMeshes) for (const m of mm.trapMeshes) m.material = torsoMat;
          if (mm.latMeshes) for (const m of mm.latMeshes) m.material = torsoMat;
        }
      }
      if (rig.topMat) {
        rig.topMat.roughness = isLeather ? 0.36 : 0.72;
        rig.topMat.metalness = isLeather ? 0.16 : 0.05;
      }
      if (rig.chestDetail) rig.chestDetail.visible = !isWarrior;
      if (rig.clothHemPivot) rig.clothHemPivot.visible = !isWarrior;
      if (mm) {
        if (mm.leftSleeve) mm.leftSleeve.visible = !isWarrior;
        if (mm.rightSleeve) mm.rightSleeve.visible = !isWarrior;
        if (mm.jacketLapelsGroup) mm.jacketLapelsGroup.visible = isLeather;
        if (mm.warriorStrapMeshes) {
          for (const strap of mm.warriorStrapMeshes) strap.visible = isWarrior;
        }
        if (mm.abMeshes) {
          for (const ab of mm.abMeshes) ab.material = mm.definitionShadeMat;
        }
        mm.definitionShadeMat.color.setHex(isWarrior ? 0x6b3e26 : 0x241d19);
      }
      if (rig.sunglassesGroup) {
        rig.sunglassesGroup.visible = this.sunglassesOn.jason;
      }
    } else if (pid === 'lucia') {
      const isWarrior = outfit === 'warrior';
      const isVice = outfit === 'vice';
      if (rig.shoeUpperMat) {
        const shoeHex = isWarrior ? 0xf1f5f9 : 0x1b1d1e;
        rig.shoeUpperMat.color.setHex(shoeHex);
        rig.baseShoeColor = shoeHex;
      }
      if (mm?.shoeSoleMat) {
        mm.shoeSoleMat.color.setHex(isWarrior ? 0xdc2626 : 0x111315);
      }
      if (mm?.luciaChestEmblem) {
        mm.luciaChestEmblem.visible = isWarrior || isVice;
      }
    }
  }

  public setOutfit(outfit: OutfitId): void {
    const pid = this.protagonist;
    this.activeOutfit[pid] = outfit;
    if (pid === 'jason' && outfit === 'warrior') {
      this.sunglassesOn.jason = false;
      if (this.beardStyle.jason === 'none' || this.beardStyle.jason === 'stubble') {
        this.beardStyle.jason = 'full_beard';
      }
    }
    this.applyOutfitVisuals(pid);
    this.syncAppearanceExtras();
    this.applyBodyMorph();
    const rig = this.rigs[pid];
    const burstColor =
      outfit === 'warrior' ? (pid === 'lucia' ? 0xa855f7 : 0xf59e0b) : OUTFIT_PALETTES[pid][outfit].top;
    const bx = this.phase === 'title' ? rig.group.position.x : this.playerX;
    const by = this.phase === 'title' ? rig.group.position.y + 1.15 : 1.3;
    const bz = this.phase === 'title' ? rig.group.position.z : this.playerZ;
    gameAudio.playDoorClunk();
    this.spawnBurst(bx, by, bz, outfit === 'warrior' ? 16 : 10, burstColor, 4.0);
    this.emitHud();
  }

  public setHairStyle(hair: HairStyleId): void {
    const pid = this.protagonist;
    this.activeHair[pid] = hair;
    const rig = this.rigs[pid];
    rig.hairMat?.color.setHex(HAIR_COLORS[pid][hair]);
    gameAudio.playDoorClunk();
    this.emitHud();
  }

  public toggleSunglasses(): void {
    const pid = this.protagonist;
    this.sunglassesOn[pid] = !this.sunglassesOn[pid];
    const rig = this.rigs[pid];
    if (rig.sunglassesGroup) {
      rig.sunglassesGroup.visible = this.sunglassesOn[pid];
    }
    gameAudio.playDoorClunk();
    this.emitHud();
  }

  public toggleHeistMask(force?: boolean): void {
    const pid = this.protagonist;
    this.maskOn[pid] = force !== undefined ? force : !this.maskOn[pid];
    const rig = this.rigs[pid];
    if (rig.maskGroup) {
      rig.maskGroup.visible = this.maskOn[pid];
    }
    gameAudio.playDoorClunk();
    this.spawnBurst(this.playerX, 1.5, this.playerZ, 8, 0x22d3ee, 3.2);
    this.emitHud();
  }

  private getPhysiqueDefinition(): number {
    const m = THREE.MathUtils.clamp(this.muscle / 100, 0, 1);
    const f = THREE.MathUtils.clamp(this.fat / 100, 0, 1);
    const p = this.workoutPump * 0.25;
    return THREE.MathUtils.clamp(m * 1.15 * (1 - f * 0.8) - 0.1 + p, 0, 1);
  }

  private getPhysiqueTier(): PhysiqueTier {
    const m = this.muscle;
    const def = this.getPhysiqueDefinition() * 100;
    if (m >= 90 && def >= 72) return 'Beast';
    if (m >= 76 && def >= 58) return 'Shredded';
    if (m >= 62) return 'Muscular';
    if (m >= 46) return 'Athletic';
    if (m >= 28) return 'Fit';
    return 'Lean';
  }

  private applyBodyMorph(): void {
    const m = THREE.MathUtils.clamp(this.muscle / 100, 0, 1);
    const f = THREE.MathUtils.clamp(this.fat / 100, 0, 1);
    const pump = this.workoutPump * 0.14;
    const baseEffM = THREE.MathUtils.clamp(m + pump, 0, 1.14);
    const baseDef = this.getPhysiqueDefinition();

    for (const pid of ['jason', 'lucia'] as ProtagonistId[]) {
      const rig = this.rigs[pid];
      if (!rig) continue;
      const mm = rig.muscleMorph;
      const isJ = mm ? mm.isJason : pid === 'jason';
      const isJasonWarrior = isJ && this.activeOutfit.jason === 'warrior';
      const effM = isJasonWarrior ? Math.max(baseEffM, 0.96) : baseEffM;
      const def = isJasonWarrior ? Math.max(baseDef, 0.88) : baseDef;

      // Preserve true base Lathe proportions (1.22, 1, 0.78) so workouts build a dramatic V-taper
      if (rig.torsoMesh) {
        const tx = 1.22 * (0.9 + effM * (isJ ? 0.44 : 0.3) + f * 0.28);
        const ty = 1.0 + effM * (isJ ? 0.065 : 0.04);
        const tz = 0.78 * (0.9 + effM * (isJ ? 0.38 : 0.26) + f * 0.44);
        rig.torsoMesh.scale.set(tx, ty, tz);
      }
      if (rig.pelvisMesh) {
        const px = 1.16 * (0.94 + effM * 0.14 + f * 0.38);
        const pz = 0.78 * (0.94 + effM * 0.12 + f * 0.44);
        rig.pelvisMesh.scale.set(px, 1, pz);
      }
      if (rig.chestDetail) {
        rig.chestDetail.scale.set(
          0.92 * (0.9 + effM * (isJ ? 0.48 : 0.34) + f * 0.22),
          1 + effM * 0.1,
          0.72 * (0.9 + effM * (isJ ? 0.46 : 0.3) + f * 0.28),
        );
      }

      if (mm) {
        if (mm.midriffMesh) {
          mm.midriffMesh.scale.set(
            1.16 * (0.96 - effM * 0.05 + f * 0.34),
            1,
            0.76 * (0.96 - effM * 0.06 + f * 0.4),
          );
        }
        // Widen shoulder & hip pivots so muscular arms and thighs never clip inside the torso
        const shoulderX = mm.baseShoulderX + effM * (isJ ? 0.095 : 0.058) + f * 0.032;
        rig.leftShoulder.position.x = -shoulderX;
        rig.rightShoulder.position.x = shoulderX;
        const thighX = mm.baseThighX + effM * 0.022 + f * 0.018;
        rig.leftThigh.position.x = -thighX;
        rig.rightThigh.position.x = thighX;

        const deltXZ = 0.88 + effM * (isJ ? 0.62 : 0.44) + f * 0.14;
        const deltY = 0.9 + effM * (isJ ? 0.46 : 0.32);
        mm.leftDeltoid.scale.set(deltXZ, deltY, deltXZ * 0.94);
        mm.rightDeltoid.scale.set(deltXZ, deltY, deltXZ * 0.94);

        const armS = 0.88 + effM * (isJ ? 0.66 : 0.44) + f * 0.24;
        mm.leftUpperArm.scale.set(armS, 1, armS * 0.95);
        mm.rightUpperArm.scale.set(armS, 1, armS * 0.95);
        if (mm.leftSleeve && mm.rightSleeve) {
          const slvS = 0.92 + effM * 0.58 + f * 0.22;
          const slvY = isJ && this.activeOutfit.jason === 'vice' ? 1.85 : 1;
          mm.leftSleeve.scale.set(slvS, slvY, slvS * 0.96);
          mm.rightSleeve.scale.set(slvS, slvY, slvS * 0.96);
        }

        const foreS = 0.9 + effM * (isJ ? 0.48 : 0.32) + f * 0.18;
        mm.leftForearm.scale.set(foreS, 1, foreS * 0.96);
        mm.rightForearm.scale.set(foreS, 1, foreS * 0.96);

        const thighS = 0.9 + effM * (isJ ? 0.46 : 0.38) + f * 0.26;
        mm.leftThighMesh.scale.set(0.95 * thighS, 1, 1.05 * thighS);
        mm.rightThighMesh.scale.set(0.95 * thighS, 1, 1.05 * thighS);

        const calfS = 0.9 + effM * (isJ ? 0.42 : 0.34) + f * 0.2;
        mm.leftCalfMesh.scale.set(calfS, 1, calfS * 1.04);
        mm.rightCalfMesh.scale.set(calfS, 1, calfS * 1.04);

        // Emergent sculpted muscle definition caps (pecs, traps, lats, abs, biceps, triceps, quads)
        const showMass = effM > 0.3;
        const massAmt = THREE.MathUtils.clamp((effM - 0.3) / 0.8, 0, 1);
        const defAmt = THREE.MathUtils.clamp(def, 0, 1);

        mm.pecsGroup.visible = showMass;
        if (showMass) {
          const ps = 0.65 + massAmt * 0.72 + defAmt * 0.22;
          mm.pecsGroup.scale.set(ps, 0.75 + massAmt * 0.45, 0.55 + massAmt * 0.92 + defAmt * 0.25);
        }
        mm.trapsGroup.visible = effM > 0.36;
        if (mm.trapsGroup.visible) {
          const ts = 0.6 + massAmt * 0.85;
          mm.trapsGroup.scale.set(ts, 0.55 + massAmt * 0.95, 0.75 + massAmt * 0.55);
        }
        mm.latsGroup.visible = effM > 0.34;
        if (mm.latsGroup.visible) {
          mm.latsGroup.scale.set(0.6 + massAmt * 0.88, 0.82 + massAmt * 0.32, 0.68 + massAmt * 0.55);
        }

        const showArmsDef = defAmt > 0.22 || effM > 0.46;
        mm.leftBicepPeak.visible = showArmsDef;
        mm.rightBicepPeak.visible = showArmsDef;
        mm.leftTricepPeak.visible = showArmsDef;
        mm.rightTricepPeak.visible = showArmsDef;
        if (showArmsDef) {
          const bp = 0.58 + massAmt * 0.85 + defAmt * 0.42;
          mm.leftBicepPeak.scale.set(0.92 * bp, 1.38 * (0.9 + massAmt * 0.28), 0.85 * bp * 1.15);
          mm.rightBicepPeak.scale.set(0.92 * bp, 1.38 * (0.9 + massAmt * 0.28), 0.85 * bp * 1.15);
          mm.leftTricepPeak.scale.set(0.88 * bp, 1.42 * (0.9 + massAmt * 0.25), 0.78 * bp * 1.1);
          mm.rightTricepPeak.scale.set(0.88 * bp, 1.42 * (0.9 + massAmt * 0.25), 0.78 * bp * 1.1);
        }

        const showQuads = effM > 0.42;
        mm.leftQuadSweep.visible = showQuads;
        mm.rightQuadSweep.visible = showQuads;
        if (showQuads) {
          const qp = 0.68 + massAmt * 0.68 + defAmt * 0.25;
          mm.leftQuadSweep.scale.set(0.82 * qp, 1.85, 0.72 * qp * 1.15);
          mm.rightQuadSweep.scale.set(0.82 * qp, 1.85, 0.72 * qp * 1.15);
        }

        mm.absGroup.visible = defAmt > 0.34;
        if (mm.absGroup.visible) {
          const abS = 0.72 + defAmt * 0.52;
          mm.absGroup.scale.set(abS * (1 + massAmt * 0.16), 0.92 + massAmt * 0.14, 0.5 + defAmt * 0.95);
        }
        const baseShadeOp = defAmt > 0.34 ? THREE.MathUtils.clamp((defAmt - 0.34) * 0.72, 0, 0.46) : 0;
        mm.definitionShadeMat.opacity = isJasonWarrior ? Math.max(baseShadeOp, 0.54) : baseShadeOp;
        if (rig.skinMat) {
          rig.skinMat.roughness = THREE.MathUtils.clamp(0.68 - defAmt * 0.16 - this.workoutPump * 0.1, 0.42, 0.72);
        }
      } else if (rig.muscleScaleNodes) {
        const limbS = 1 + effM * 0.32 + f * 0.14;
        for (const node of rig.muscleScaleNodes) {
          node.scale.set(limbS, 1, limbS);
        }
      }
    }
  }

  private syncAppearanceExtras(): void {
    for (const pid of ['jason', 'lucia'] as ProtagonistId[]) {
      const rig = this.rigs[pid];
      if (!rig) continue;
      if (rig.hairMat) {
        const hCol = HAIR_COLORS[pid][this.activeHair[pid]];
        if (hCol !== undefined) rig.hairMat.color.setHex(hCol);
      }
      if (rig.sunglassesGroup) {
        rig.sunglassesGroup.visible = this.sunglassesOn[pid];
      }
      const bId = this.beardStyle[pid];
      if (rig.beardGroups) {
        for (const [key, grp] of Object.entries(rig.beardGroups)) {
          if (grp) grp.visible = key === bId;
        }
      }
      const tId = this.tattooStyle[pid];
      if (rig.tattooGroups) {
        for (const [key, grp] of Object.entries(rig.tattooGroups)) {
          if (!grp) continue;
          const active = key === tId;
          grp.visible = active;
          const parts = grp.userData?.parts as THREE.Object3D[] | undefined;
          if (parts) {
            for (const p of parts) p.visible = active;
          }
        }
      }
    }
  }

  public setBeardStyle(id: BeardStyleId): void {
    gameAudio.init();
    const spec = BEARD_STYLES.find((b) => b.id === id);
    if (!spec) return;
    const inLobby = this.phase === 'title';
    const cost = inLobby || this.gameMode === 'sandbox' ? 0 : spec.cost;
    if (this.cash < cost) {
      this.showBanner('Desi Barber & Cuts', `Need $${cost} for ${spec.label}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    this.beardStyle[this.protagonist] = id;
    this.syncAppearanceExtras();
    gameAudio.playDoorClunk();
    const rig = this.rigs[this.protagonist];
    const bx = inLobby ? rig.group.position.x : this.playerX;
    const by = inLobby ? rig.group.position.y + 1.55 : 1.65;
    const bz = inLobby ? rig.group.position.z : this.playerZ;
    this.spawnBurst(bx, by, bz, 8, 0xfacc15, 3.2);
    if (!inLobby) {
      this.showBanner('Fresh Beard Trim!', `${spec.label} styled (-$${cost})`, 'neon');
      this.saveCareer();
    }
    this.emitHud();
  }

  public setTattooStyle(id: TattooId): void {
    gameAudio.init();
    const spec = TATTOO_STYLES.find((t) => t.id === id);
    if (!spec) return;
    const inLobby = this.phase === 'title';
    const cost = inLobby || this.gameMode === 'sandbox' ? 0 : spec.cost;
    if (this.cash < cost) {
      this.showBanner('Grove Tattoo Ink', `Need $${cost} for ${spec.label}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    this.tattooStyle[this.protagonist] = id;
    if (!inLobby) this.respect += 25;
    this.syncAppearanceExtras();
    gameAudio.playCheckpoint();
    const rig = this.rigs[this.protagonist];
    const bx = inLobby ? rig.group.position.x : this.playerX;
    const by = inLobby ? rig.group.position.y + 1.2 : 1.35;
    const bz = inLobby ? rig.group.position.z : this.playerZ;
    this.spawnBurst(bx, by, bz, 10, 0x22c55e, 3.6);
    if (!inLobby) {
      this.showBanner('Fresh Ink Applied!', `${spec.label} inked (+25 Respect)`, 'sunset');
      this.saveCareer();
    }
    this.emitHud();
  }

  public recruitGroveHomie(): void {
    gameAudio.init();
    const activeAllies = this.world.npcs.filter((n) => n.isAlly && n.state !== 'downed').length;
    if (activeAllies >= 3) {
      this.showBanner('Grove Squad Full (3/3)', 'Three armed Grove Homies already ride with you!', 'sunset');
      this.emitHud();
      return;
    }
    const cost = this.gameMode === 'sandbox' ? 0 : 150;
    if (this.cash < cost) {
      this.showBanner('Recruit Grove Homie', 'Need $150 Respect stipend to recruit!', 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    const idx = activeAllies;
    const ang = idx * 2.1 + 0.6;
    const sx = THREE.MathUtils.clamp(this.playerX + Math.cos(ang) * 2.6, -265, 285);
    const sz = THREE.MathUtils.clamp(this.playerZ + Math.sin(ang) * 2.6, -200, 215);
    const rig = createNpcCharacter(0x16a34a, 0x111827, 0x8d5524, false, this.textures, idx === 0 ? 'smg' : 'pistol', 'gang', 0x15803d);
    rig.group.position.set(sx, this.world.getSurfaceHeight(sx, sz), sz);
    this.scene.add(rig.group);
    this.world.npcs.push({
      id: `grove_homie_${Date.now()}_${idx}`,
      role: 'gang',
      archetype: 'gang',
      rig,
      x: sx,
      z: sz,
      homeX: sx,
      homeZ: sz,
      heading: this.playerHeading,
      lookYaw: 0,
      walkCycle: 0,
      speed: 3.8,
      hp: 165,
      maxHp: 165,
      state: 'walking',
      reactionState: 'none',
      reactionTimer: 0,
      chatterCooldown: 3,
      weapon: idx === 0 ? 'smg' : 'pistol',
      downedTimer: 0,
      attackCooldown: 0.45,
      missionEnemy: false,
      isAlly: true,
      waypoints: [{ x: sx, z: sz }],
      wpIndex: 0,
      pauseTimer: 0,
    });
    this.unlockAchievement('grove_king');
    gameAudio.playMissionStart();
    this.spawnBurst(sx, 1.3, sz, 14, 0x22c55e, 4.6);
    this.showBanner(`Grove Street Homie Recruited (${activeAllies + 1}/3)!`, 'Green Bandana OG backs you up in gunfights & Turf Wars!', 'neon');
    this.emitHud();
  }

  public handleLowriderInput(dir: 'up' | 'down' | 'left' | 'right'): void {
    gameAudio.init();
    if (!this.lowriderBattle) return;
    if (this.currentVehicle) {
      this.currentVehicle.suspVy = 3.8;
      this.hydraulicTiltTimer = 0.4;
      this.hydraulicTiltSide = dir === 'left' ? -1 : 1;
      gameAudio.playHydraulics();
    }
    const dirs: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'down', 'left', 'right'];
    if (dir === this.lowriderBattle.targetKey) {
      this.lowriderBattle.score += 120;
      gameAudio.playDanceBeat(true);
      this.spawnBurst(this.playerX, 1.2, this.playerZ, 10, 0x22c55e, 4.4);
      const nextChoices = dirs.filter((d) => d !== dir);
      this.lowriderBattle.targetKey = nextChoices[Math.floor(Math.random() * nextChoices.length)];
    } else {
      gameAudio.playDanceBeat(false);
    }
    this.emitHud();
  }

  public shootBasketball(): void {
    gameAudio.init();
    if (!this.basketballState) return;
    const bs = this.basketballState;
    bs.shotsLeft -= 1;
    const diff = Math.abs(bs.meterPct - 50);
    const madeShot = diff <= 14;
    if (madeShot) {
      const pts = diff <= 6 ? 3 : 2;
      bs.points += pts;
      gameAudio.playCheckpoint();
      this.spawnBurst(-136, 3.6, 102, 16, 0xf97316, 5.2);
      this.pushPopup(pts === 3 ? 'SWISH! +3 PTS!' : 'BUCKET! +2 PTS!', 'gold');
    } else {
      gameAudio.playImpact(0.35);
      this.pushPopup('RIM OUT! Aim for center!', 'alert');
    }
    if (bs.shotsLeft <= 0) {
      const totalPts = bs.points;
      const prize = totalPts >= 8 ? bs.prize : totalPts >= 4 ? Math.round(bs.prize * 0.5) : 0;
      this.basketballState = null;
      if (prize > 0) {
        this.cash += prize;
        this.respect += 95;
        gameAudio.playMissionComplete();
        this.showBanner('GROVE HOOPS WINNER!', `Scored ${totalPts} pts! +$${prize} · +95 Respect`, 'sunset');
      } else {
        this.showBanner('Court Practice Over', `Scored ${totalPts} pts — hit center zone for +$${bs.prize}!`, 'alert');
      }
      this.saveCareer();
    }
    this.emitHud();
  }

  public startSchoolChallenge(kind: 'driving' | 'flight'): void {
    gameAudio.init();
    this.spotCooldown = 1.2;
    const gates = kind === 'driving' ? DRIVING_SCHOOL_GATES : FLIGHT_SCHOOL_GATES;
    if (kind === 'driving') {
      const car =
        this.currentVehicle &&
        this.currentVehicle.spec.kind !== 'helicopter' &&
        this.currentVehicle.spec.kind !== 'fighter_jet' &&
        this.currentVehicle.spec.kind !== 'seaplane' &&
        this.currentVehicle.spec.kind !== 'boat'
          ? this.currentVehicle
          : this.world.vehicles.find((v) => !v.wrecked && (v.spec.kind === 'pegassi' || v.spec.kind === 'cheetah' || v.spec.kind === 'lowrider'));
      if (car) {
        car.x = -124;
        car.z = 44;
        car.y = this.world.getSurfaceHeight(-124, 44);
        car.heading = Math.PI / 2;
        car.speed = 0;
        this.currentVehicle = car;
        this.activeRig.group.visible = car.spec.kind === 'convertible';
      }
    } else {
      const plane =
        this.currentVehicle &&
        (this.currentVehicle.spec.kind === 'helicopter' ||
          this.currentVehicle.spec.kind === 'seaplane' ||
          this.currentVehicle.spec.kind === 'fighter_jet' ||
          this.currentVehicle.spec.kind === 'jetpack')
          ? this.currentVehicle
          : this.world.vehicles.find((v) => !v.wrecked && (v.spec.kind === 'helicopter' || v.spec.kind === 'seaplane'));
      if (plane) {
        plane.x = -124;
        plane.z = 44;
        plane.y = this.world.getSurfaceHeight(-124, 44) + 1.2;
        plane.heading = Math.PI;
        plane.speed = 0;
        this.currentVehicle = plane;
        this.activeRig.group.visible = plane.spec.kind === 'helicopter' || plane.spec.kind === 'jetpack';
      }
    }
    const g0 = gates[0];
    this.schoolState = {
      kind,
      title: kind === 'driving' ? 'San Andreas Driving School' : 'Verdant Flight School',
      gateIndex: 0,
      totalGates: gates.length,
      timeLeft: kind === 'driving' ? 68 : 95,
      targetX: g0.x,
      targetY: g0.y,
      targetZ: g0.z,
    };
    this.world.schoolGateRing.position.set(g0.x, g0.y, g0.z);
    this.world.schoolGateRing.visible = true;
    gameAudio.playMissionStart();
    this.showBanner(
      this.schoolState.title,
      `Clear all ${gates.length} glowing checkpoints before timer ends for Gold Medal + $2,500!`,
      'neon',
    );
    this.emitHud();
  }

  public cancelSchool(): void {
    this.schoolState = null;
    this.world.schoolGateRing.visible = false;
    this.emitHud();
  }

  private getGarageTargetVehicle(): WorldVehicle | null {
    return this.currentVehicle ?? this.findNearestDrivableVehicle(10);
  }

  public applyVehicleMod(
    action: 'color' | 'turbo' | 'neon' | 'spoiler' | 'rim' | 'suspension' | 'tint' | 'horn' | 'truck_art',
  ): void {
    gameAudio.init();
    const v = this.getGarageTargetVehicle();
    if (!v) {
      this.showBanner('No Vehicle Nearby', 'Drive or park a car/bike near Vice Mod Garage!', 'alert');
      this.emitHud();
      return;
    }
    if (action === 'color') {
      const cost = 150;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for custom paint!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      v.modColorIndex = (v.modColorIndex + 1) % VEHICLE_MOD_COLORS.length;
      const hex = VEHICLE_MOD_COLORS[v.modColorIndex];
      v.baseColor = hex;
      v.dirtLevel = 0;
      v.rig.paintMat.color.setHex(hex);
      v.rig.paintMat.roughness = v.spec.kind === 'rickshaw' ? 0.32 : 0.14;
      v.rig.neonMat?.color.setHex(hex);
      this.showBanner('Custom Paint Applied', `${v.spec.name} resprayed (-$150)`, 'neon');
    } else if (action === 'turbo') {
      if (v.turbo) return;
      const cost = 650;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Twin Turbo tune!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      v.turbo = true;
      this.showBanner('Twin Turbo Installed', '+28% Top Speed & Acceleration (-$650)', 'sunset');
    } else if (action === 'neon') {
      const cost = v.neon ? 0 : 300;
      if (cost > 0 && this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Neon Underglow!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      v.neon = !v.neon;
      if (v.rig.neonStrip) {
        v.rig.neonStrip.visible = v.neon;
      }
      this.showBanner('Neon Underglow', v.neon ? 'Underglow switched ON!' : 'Underglow switched OFF', 'neon');
    } else if (action === 'spoiler') {
      const cost = v.spoiler ? 0 : 280;
      if (cost > 0 && this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for GT Carbon Wing!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      v.spoiler = !v.spoiler;
      if (v.rig.spoilerMesh) {
        v.rig.spoilerMesh.visible = v.spoiler;
      }
      this.showBanner('Aero Wing Kit', v.spoiler ? 'GT Carbon Spoiler Mounted!' : 'Spoiler Removed', 'neon');
    } else if (action === 'rim') {
      const cost = 220;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Custom Rims!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      const rims: RimStyleId[] = ['alloy', 'gold', 'matte_black', 'chrome'];
      v.rimStyle = rims[(rims.indexOf(v.rimStyle) + 1) % rims.length];
      if (v.rig.rimMat) {
        if (v.rimStyle === 'gold') {
          v.rig.rimMat.color.setHex(0xfacc15);
          v.rig.rimMat.metalness = 0.96;
          v.rig.rimMat.roughness = 0.14;
        } else if (v.rimStyle === 'matte_black') {
          v.rig.rimMat.color.setHex(0x18181b);
          v.rig.rimMat.metalness = 0.35;
          v.rig.rimMat.roughness = 0.72;
        } else if (v.rimStyle === 'chrome') {
          v.rig.rimMat.color.setHex(0xf8fafc);
          v.rig.rimMat.metalness = 1.0;
          v.rig.rimMat.roughness = 0.06;
        } else {
          v.rig.rimMat.color.setHex(0xdbeafe);
          v.rig.rimMat.metalness = 0.9;
          v.rig.rimMat.roughness = 0.18;
        }
      }
      this.showBanner('Wheel Package', `Fitted ${v.rimStyle.replace('_', ' ').toUpperCase()} rims (-$220)`, 'sunset');
    } else if (action === 'suspension') {
      const cost = 240;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Ride Height Tune!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      const modes: SuspensionMode[] = ['stock', 'lowered', 'lifted'];
      v.suspensionMode = modes[(modes.indexOf(v.suspensionMode) + 1) % modes.length];
      gameAudio.playHydraulics();
      this.showBanner('Stance Tuned', `Suspension set to ${v.suspensionMode.toUpperCase()} (-$240)`, 'neon');
    } else if (action === 'tint') {
      const cost = 180;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Window Tint!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      const tints: TintLevel[] = ['clear', 'smoke', 'limo'];
      v.windowTint = tints[(tints.indexOf(v.windowTint) + 1) % tints.length];
      if (v.rig.glassMat) {
        v.rig.glassMat.opacity = v.windowTint === 'limo' ? 0.92 : v.windowTint === 'smoke' ? 0.48 : 0.24;
        v.rig.glassMat.color.setHex(
          v.windowTint === 'limo' ? 0x030712 : v.windowTint === 'smoke' ? 0x0f1f33 : 0x93c5fd,
        );
      }
      this.showBanner('Window Tint', `${v.windowTint.toUpperCase()} glass applied (-$180)`, 'neon');
    } else if (action === 'horn') {
      const cost = 120;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Custom Horn!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      const horns: HornStyleId[] = ['stock', 'la_cucaracha', 'truck_air', 'siren_chirp', 'nagin_tune', 'dhoom_horn'];
      v.hornStyle = horns[(horns.indexOf(v.hornStyle) + 1) % horns.length];
      gameAudio.playHorn(v.spec.kind, v.hornStyle);
      this.showBanner('Custom Horn Fitted', `Horn: ${v.hornStyle.replace('_', ' ').toUpperCase()}`, 'sunset');
    } else if (action === 'truck_art') {
      const cost = 200;
      if (this.cash < cost && this.gameMode !== 'sandbox') {
        this.showBanner('Vice Mod Garage', `Need $${cost} for Desi Truck Art kit!`, 'alert');
        this.emitHud();
        return;
      }
      if (this.gameMode !== 'sandbox') this.cash -= cost;
      v.truckArt = !v.truckArt;
      if (v.rig.truckArtGroup) {
        v.rig.truckArtGroup.visible = v.truckArt;
      }
      this.showBanner('Truck Art Upgrade', v.truckArt ? 'Marigold mala & "HORN OK PLEASE" plaque fitted! (-$200)' : 'Truck Art kit removed', 'neon');
    }
    v.hp = v.maxHp;
    v.wrecked = false;
    gameAudio.playCheckpoint();
    this.spawnBurst(v.x, v.y + 1.0, v.z, 12, 0xfbbf24, 4.5);
    this.emitHud();
  }

  private pushPopup(text: string, tone: ActionPopup['tone'] = 'cyan'): void {
    const id = this.popupNextId++;
    this.actionPopups.unshift({ id, text, tone });
    this.popupTimers.set(id, 2.5);
    if (this.actionPopups.length > 4) {
      const removed = this.actionPopups.pop();
      if (removed) this.popupTimers.delete(removed.id);
    }
  }

  private awardCash(amount: number, label?: string): void {
    if (amount <= 0) return;
    this.cash += amount;
    this.careerStats.cashEarned += amount;
    if (label) {
      this.pushPopup(`+$${amount.toLocaleString()} ${label}`, 'cash');
    }
    this.checkAchievements();
  }

  private unlockAchievement(id: string): void {
    const ach = this.achievements.find((a) => a.id === id);
    if (!ach || ach.unlocked) return;
    ach.unlocked = true;
    this.respect += 100;
    gameAudio.playStashPickup();
    this.pushPopup(`TROPHY: ${ach.title}`, 'gold');
    this.showBanner(`Achievement Unlocked: ${ach.title}`, `${ach.desc} (+100 Respect)`, 'sunset');
  }

  private checkAchievements(): void {
    if (this.kills >= 10) this.unlockAchievement('first_blood');
    if (this.completedChapters.size >= 5) this.unlockAchievement('story_hero');
    if (this.careerStats.goldMedals >= 1) this.unlockAchievement('gold_ace');
    if (this.careerStats.cashEarned >= 100000 || this.cash >= 100000) this.unlockAchievement('high_roller');
    if (this.careerStats.maxSpeedKmh >= 220) this.unlockAchievement('speed_demon');
    if (this.discoveredDistricts.size >= 6) this.unlockAchievement('explorer');
    if (this.discoveredDistricts.size >= 18) {
      const had = this.achievements.find((a) => a.id === 'bharat_yatri')?.unlocked;
      this.unlockAchievement('bharat_yatri');
      if (!had) {
        this.cash += 25000;
        this.pushPopup('+$25,000 Bharat Yatri Bonus!', 'gold');
      }
    }
    if (this.discoveredDistricts.size >= INDIA_STATES_DATA.length) {
      const had = this.achievements.find((a) => a.id === 'bharat_ratna')?.unlocked;
      this.unlockAchievement('bharat_ratna');
      if (!had) {
        this.cash += 100000;
        this.pushPopup('+$100,000 ALL-INDIA CHAMPION!', 'gold');
      }
    }
    if (this.discoveredDistricts.has('Swades Kisan Gaon (3D Village)')) {
      this.unlockAchievement('village_pioneer');
    }
    if (this.careerStats.stuntsCleared >= 3) this.unlockAchievement('stunt_king');
    if (this.careerStats.eventsCleared >= 2) this.unlockAchievement('event_hunter');
    if (this.muscle >= 85) this.unlockAchievement('mr_olympia');
    if (this.world.sprayTags.filter((t) => t.painted).length >= 6) this.unlockAchievement('tagger_pro');
    if (this.world.npcs.some((n) => n.isAlly && n.state !== 'downed')) this.unlockAchievement('grove_king');
  }

  public toggleHudMinimal(): void {
    this.hudMinimal = !this.hudMinimal;
    this.pushPopup(this.hudMinimal ? 'Minimal Clean HUD ON' : 'Full Tactical HUD ON', 'cyan');
    this.emitHud();
  }

  public activateSpecialSkill(): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.outcomeState) return;
    if (this.specialActiveTimer > 0) return;
    if (this.specialMeter < 45) {
      this.pushPopup('Special Charging (Need 45%)', 'alert');
      this.emitHud();
      return;
    }
    this.specialMeter = Math.max(0, this.specialMeter - 55);
    this.specialActiveTimer = 6.5;
    gameAudio.playSpecialActivation();
    if (this.protagonist === 'lucia') {
      const w = this.getWeaponSpec(this.equippedWeapon);
      if (!w.isMelee) w.ammo = w.maxMag;
      this.pushPopup('DEADEYE ADRENALINE!', 'alert');
      this.showBanner('Lucia · Deadeye Adrenaline', 'Bullet-time precision · +65% Gun Damage · Instant Reload!', 'neon');
    } else {
      this.pushPopup('APEX WHEELMAN!', 'cyan');
      this.showBanner('Jason · Apex Wheelman', 'High-grip focus · Slow-mo handling · +15% Top Speed!', 'sunset');
    }
    this.emitHud();
  }

  public triggerEmote(emote: EmoteId): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.currentVehicle) return;
    this.activeEmote = emote;
    this.emoteTimer = 2.6;
    const labels: Record<EmoteId, string> = {
      wave: 'Street Wave',
      celebrate: 'Victory Cheer',
      flex: 'Akhaada Flex',
      dance: 'Marine Drive Groove',
      power: this.protagonist === 'lucia' ? 'Shadow Burst' : 'Golden Rage',
      salute: 'Jai Hind Salute',
    };
    if (emote === 'power') {
      const auraColor = this.protagonist === 'lucia' ? 0xa855f7 : 0xf59e0b;
      const gy = this.activeRig.group.position.y;
      this.spawnBurst(this.playerX, gy + 1.0, this.playerZ, 24, auraColor, 6.4);
    }
    this.pushPopup(labels[emote], emote === 'salute' ? 'gold' : 'cyan');
    if (emote === 'salute') {
      gameAudio.playBugleSalute();
    } else {
      gameAudio.playCheckpoint();
    }
    this.emitHud();
  }

  public toggleK9Companion(): void {
    gameAudio.init();
    this.k9Active = !this.k9Active;
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.k9X = THREE.MathUtils.clamp(px - Math.cos(this.playerHeading) * 1.4, -172, 290);
    this.k9Z = THREE.MathUtils.clamp(pz + Math.sin(this.playerHeading) * 1.4, -145, 220);
    this.k9Rig.group.position.set(this.k9X, this.world.getSurfaceHeight(this.k9X, this.k9Z), this.k9Z);
    this.k9Rig.group.visible = this.k9Active && !this.activeInterior && !this.currentVehicle;
    gameAudio.playDogBark();
    if (this.k9Active) {
      this.unlockAchievement('k9_squad');
      this.pushPopup('K9 Rex Deployed!', 'cyan');
      this.showBanner('K9 Companion Rex Active', 'Rex follows your flank and tackles hostile gang threats!', 'neon');
    } else {
      this.pushPopup('K9 Rex Rested', 'cyan');
    }
    this.emitHud();
  }

  public retryLastMission(): void {
    if (!this.lastFailedChapterId) return;
    const id = this.lastFailedChapterId;
    this.lastFailedChapterId = null;
    this.setPhase('playing');
    this.selectChapterById(id);
  }

  public fastTravelTo(x: number, z: number, label: string, cost = 150): void {
    gameAudio.init();
    if (this.airportSystem?.isCinematicActive()) return;
    if (this.activeMission || this.activeRace || this.activeBoatRace) {
      this.showBanner('Fast Travel Locked', 'Finish or clear your active mission/race before fast traveling!', 'alert');
      this.emitHud();
      return;
    }
    const fee = this.gameMode === 'sandbox' ? 0 : cost;
    if (this.cash < fee) {
      this.showBanner('Fast Travel', `Need $${fee} for Vice Helicopter Taxi!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= fee;
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    if (this.stateWorlds?.active) {
      this.applyStateWorldSwap('delhi');
    }
    this.isRidingGondola = false;
    this.activeInterior = null;
    this.isSwimming = false;
    this.isParachuting = false;
    this.parachuteOpen = false;
    const tx = THREE.MathUtils.clamp(x, -168, 285);
    const tz = THREE.MathUtils.clamp(z, -142, 215);
    const safe = this.resolveCollisions(tx, tz, 0.7, this.world.colliders, false);
    this.playerX = safe.x;
    this.playerZ = safe.z;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerGrounded = true;
    const groundY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, groundY, this.playerZ);
    this.partnerX = this.playerX + 1.5;
    this.partnerZ = this.playerZ - 1.2;
    this.k9X = this.playerX - 1.5;
    this.k9Z = this.playerZ - 1.0;
    this.prevTrackX = this.playerX;
    this.prevTrackZ = this.playerZ;
    this.activeModal = null;
    gameAudio.playWhooshZoom();
    this.spawnBurst(this.playerX, groundY + 1.1, this.playerZ, 14, 0x22d3ee, 5.5);
    this.pushPopup(`Arrived: ${label}`, 'cyan');
    this.showBanner('Fast Travel Complete', `Dropped off at ${label}${fee > 0 ? ` (-$${fee})` : ''}`, 'neon');
    this.emitHud();
  }

  private applyStateWorldSwap(destStateId: string): void {
    const built = this.stateWorlds.activateState(destStateId);
    if (built) {
      this.mainWorldGroup.visible = false;
      this.customMapSystem?.setVisible(false);
      this.world.vehicles = built.vehicles;
      this.world.npcs = [];
      this.camera.far = 760;
      this.camera.updateProjectionMatrix();
    } else {
      this.customMapSystem?.setVisible(true);
      const replacing = Boolean(this.customMapSystem?.isReplacingCity());
      this.mainWorldGroup.visible = !replacing;
      this.world.vehicles = replacing ? this.customMapSystem.getVehicles() : this.mainVehicles;
      this.world.npcs = replacing ? [] : this.mainNpcs;
      if (!replacing) this.updateWorldLodAndCulling(true);
      if (!this.customMapSystem?.isActive() && this.camera.far !== 480) {
        this.camera.far = 480;
        this.camera.updateProjectionMatrix();
      }
    }
    this.airportSystem.setAnchor(this.stateWorlds.getAnchor(), destStateId);
    this.railwaySystem?.setAnchor(this.stateWorlds.getRailwayAnchor(), destStateId);
    this.transitSystem?.setWorldContext(
      !built && !this.customMapSystem?.isReplacingCity(),
      this.activeInterior !== null || this.activeGta6Interior !== null,
    );
    this.gta6World?.clearRoadblocks();
    this.gta6World?.clearWitness();
    this.gta6World?.clearStreetEvent();
    this.funExtras?.syncBiome(built ? built.biome : 'main', (x, z) => this.world.getSurfaceHeight(x, z));
    for (const v of this.world.vehicles) {
      this.applyCustomVehicleToRig(v);
    }
    // Toggle auto winter parka/scarf on both protagonists for snowy biomes (Kashmir/Ladakh)
    const isCold = Boolean(built?.isCold);
    if (this.rigs.jason.winterCoatGroup) this.rigs.jason.winterCoatGroup.visible = isCold;
    if (this.rigs.lucia.winterCoatGroup) this.rigs.lucia.winterCoatGroup.visible = isCold;
    this.realismAnim?.clearPools();
    this.worldMotionRealism?.clearPools();
    this.trishul?.clearRedAlert();
    this.cutscenes?.skipAll();
    this.activeBorderWarning = null;
    this.borderAlertCooldown = 0;
    this.realismAnim?.cancelDoorAnim();
    this.cityExtras?.cancelAllActivities();
    this.openTrunkVehicle = null;
    this.killCam = null;
    this.gpsCacheBiome = '__dirty__';
    this.isInCover = false;
    this.isSitting = false;
    this.refuelState = null;
    this.carriedNpc = null;
    this.carWashTimer = 0;
    this.carWashVehicle = null;
    this.currentCityName = null;
    this.updateDayNightLighting();
  }

  private handleFlightArrival(destStateId: string, spawnX: number, spawnZ: number, heading: number): void {
    const state = getStateInfo(destStateId);
    const meta = getStateTravelMeta(destStateId);
    this.playerX = spawnX;
    this.playerZ = spawnZ;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerHeading = heading;
    this.playerGrounded = true;
    const groundY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, groundY, this.playerZ);
    this.partnerX = this.playerX + 1.6;
    this.partnerZ = this.playerZ + 1.1;
    this.k9X = this.playerX - 1.4;
    this.k9Z = this.playerZ + 1.2;
    this.prevTrackX = this.playerX;
    this.prevTrackZ = this.playerZ;
    this.customWaypoint = null;
    this.activeIndianStateOverride = { name: state.name, x: this.playerX, z: this.playerZ };
    if (!this.discoveredDistricts.has(state.name)) {
      this.discoveredDistricts.add(state.name);
      this.respect += 150;
      this.pushPopup(`State Discovered: ${state.shortName} (+150 Respect)`, 'gold');
      this.checkAchievements();
      if (meta.biome !== 'main') {
        this.cutscenes?.start(
          buildStateArrivalCutscene(
            state.name,
            meta.cityLabel,
            state.landmark,
            meta.tempC,
            meta.weatherLabel,
            Boolean(this.stateWorlds?.active?.isCold),
            this.playerX,
            groundY,
            this.playerZ,
            heading,
            'Air Bharat Flight',
          ),
        );
      }
    } else {
      if (state.id === 'village') this.unlockAchievement('village_pioneer');
      this.pushPopup(`Arrived in ${meta.cityLabel} (${meta.iata})`, 'cyan');
    }
    this.showBanner(
      `Welcome to ${meta.cityLabel}`,
      `${state.landmark} · ${meta.tempC}°C ${meta.weatherLabel}`,
      'sunset',
      `${meta.iata} · ${state.name}`,
    );
    this.emitHud();
  }

  public travelToIndiaState(stateId: string, startAtGate = false): void {
    gameAudio.init();
    const state = INDIA_STATES_DATA.find((s) => s.id === stateId);
    if (!state) return;
    if (this.airportSystem.isCinematicActive() || this.railwaySystem?.isCinematicActive()) return;
    if (this.activeMission || this.activeRace || this.activeBoatRace) {
      this.showBanner('Flight Locked', 'Complete or exit your active mission/race before flying between states!', 'alert');
      this.emitHud();
      return;
    }
    const curMeta = getStateTravelMeta(this.stateWorlds.activeStateId);
    const destMeta = getStateTravelMeta(stateId);
    // If both are inside the main Bharat city map and user requested direct gate jump to a specific spot, fly when switching biome or different IATA/state
    if (this.stateWorlds.activeStateId === stateId) {
      if (curMeta.biome === 'main') {
        const tx = THREE.MathUtils.clamp(state.worldX, -168, 285);
        const tz = THREE.MathUtils.clamp(state.worldZ, -142, 215);
        this.setCustomWaypoint(tx, tz);
        this.pushPopup(`Already in ${destMeta.cityLabel} — waypoint set!`, 'cyan');
      } else {
        this.pushPopup(`You are already exploring ${destMeta.cityLabel}!`, 'cyan');
      }
      this.emitHud();
      return;
    }

    if (this.currentVehicle && startAtGate) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      this.attachedTrailer = null;
      this.vipSirenOn = false;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.activeInterior = null;
    this.isSwimming = false;
    this.isParachuting = false;
    this.parachuteOpen = false;
    this.isRidingGondola = false;
    this.activeModal = null;

    this.railwaySystem?.cancelTicket();
    this.funExtras?.cancelAll();
    this.airportSystem.setAnchor(this.stateWorlds.getAnchor(), this.stateWorlds.activeStateId);
    this.airportSystem.bookFlight(this.stateWorlds.activeStateId, stateId, startAtGate);
    if (!startAtGate) {
      const gate = this.airportSystem.getGateCheckInPos();
      this.setCustomWaypoint(gate.x, gate.z);
      this.pushPopup(`Ticket booked: ${curMeta.iata} → ${destMeta.iata}`, 'gold');
    } else {
      this.customWaypoint = null;
      this.activeRig.group.visible = true;
    }
    this.emitHud();
  }

  public cabToAirportGate(): void {
    gameAudio.init();
    if (this.airportSystem.getPhase() !== 'going_to_airport') return;
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      this.attachedTrailer = null;
      this.vipSirenOn = false;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.activeInterior = null;
    this.isSwimming = false;
    this.isRidingGondola = false;
    const gate = this.airportSystem.getGateCheckInPos();
    this.playerX = gate.x;
    this.playerZ = gate.z + 1.5;
    this.playerY = 0;
    this.customWaypoint = null;
    this.activeRig.group.visible = true;
    this.airportSystem.beginBoardingIfReady();
    this.emitHud();
  }

  public skipAirportFlight(): void {
    gameAudio.init();
    this.airportSystem.skipToLanding();
    this.emitHud();
  }

  public cycleAirportViewMode(): void {
    gameAudio.init();
    if (!this.airportSystem?.isCinematicActive()) return;
    const mode = this.airportSystem.cycleViewMode();
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    const label =
      mode === 'cabin'
        ? 'Window Seat'
        : mode === 'wing'
          ? 'Wing View'
          : mode === 'cockpit'
            ? 'Pilot Cockpit'
            : 'Outside View';
    this.pushPopup(`Plane View: ${label}`, 'cyan');
    this.emitHud();
  }

  public triggerAirportControl(action: PlaneControlAction): void {
    gameAudio.init();
    const feedback = this.airportSystem?.triggerControl(action);
    if (feedback) {
      this.pushPopup(feedback, 'cyan');
    }
    this.emitHud();
  }

  public exitParkedPlane(): void {
    if (!this.airportSystem?.isInspectingParked()) return;
    const exit = this.airportSystem.exitParkedPlane();
    this.playerX = exit.x;
    this.playerZ = exit.z;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerHeading = exit.heading;
    this.playerGrounded = true;
    const groundY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
    this.activeRig.group.position.set(this.playerX, groundY, this.playerZ);
    this.activeRig.group.visible = true;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    if (this.camera && this.camera.near !== 0.5) {
      this.camera.near = 0.5;
      this.camera.updateProjectionMatrix();
    }
    this.emitHud();
  }

  public cancelAirportFlight(): void {
    gameAudio.init();
    this.airportSystem.cancelTicket();
    this.customWaypoint = null;
    this.pushPopup('Flight ticket cancelled', 'alert');
    this.emitHud();
  }

  private handleTrainArrival(destStateId: string, spawnX: number, spawnZ: number, heading: number): void {
    const state = getStateInfo(destStateId);
    const meta = getStateTravelMeta(destStateId);
    const stn = getStationMeta(destStateId);
    this.playerX = spawnX;
    this.playerZ = spawnZ;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerHeading = heading;
    this.playerGrounded = true;
    const groundY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, groundY, this.playerZ);
    this.partnerX = this.playerX + 1.6;
    this.partnerZ = this.playerZ + 1.1;
    this.k9X = this.playerX - 1.4;
    this.k9Z = this.playerZ + 1.2;
    this.prevTrackX = this.playerX;
    this.prevTrackZ = this.playerZ;
    this.customWaypoint = null;
    this.activeIndianStateOverride = { name: state.name, x: this.playerX, z: this.playerZ };
    if (!this.discoveredDistricts.has(state.name)) {
      this.discoveredDistricts.add(state.name);
      this.respect += 150;
      this.pushPopup(`State Discovered: ${state.shortName} (+150 Respect)`, 'gold');
      this.checkAchievements();
      if (meta.biome !== 'main') {
        this.cutscenes?.start(
          buildStateArrivalCutscene(
            state.name,
            meta.cityLabel,
            state.landmark,
            meta.tempC,
            meta.weatherLabel,
            Boolean(this.stateWorlds?.active?.isCold),
            this.playerX,
            groundY,
            this.playerZ,
            heading,
            'Vande Bharat Express',
          ),
        );
      }
    } else {
      this.pushPopup(`Arrived at ${stn.name} (${stn.code})`, 'cyan');
    }
    this.showBanner(
      `Welcome to ${stn.name}`,
      `${state.landmark} · ${meta.tempC}°C ${meta.weatherLabel}`,
      'sunset',
      `${stn.code} · Vande Bharat Express`,
    );
    this.emitHud();
  }

  public travelByTrain(stateId: string, startAtStation = false): void {
    gameAudio.init();
    const state = INDIA_STATES_DATA.find((s) => s.id === stateId);
    if (!state) return;
    if (this.railwaySystem?.isCinematicActive() || this.airportSystem.isCinematicActive()) return;
    if (this.activeMission || this.activeRace || this.activeBoatRace) {
      this.showBanner('Train Locked', 'Complete or exit your active mission/race before boarding a train!', 'alert');
      this.emitHud();
      return;
    }
    const curMeta = getStateTravelMeta(this.stateWorlds.activeStateId);
    const destMeta = getStateTravelMeta(stateId);
    if (this.stateWorlds.activeStateId === stateId) {
      this.pushPopup(`You are already in ${destMeta.cityLabel}!`, 'cyan');
      this.emitHud();
      return;
    }
    if (this.currentVehicle && startAtStation) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      this.attachedTrailer = null;
      this.vipSirenOn = false;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.activeInterior = null;
    this.isSwimming = false;
    this.isParachuting = false;
    this.parachuteOpen = false;
    this.isRidingGondola = false;
    this.activeModal = null;
    this.airportSystem.cancelTicket();
    this.funExtras?.cancelAll();

    this.railwaySystem.setAnchor(this.stateWorlds.getRailwayAnchor(), this.stateWorlds.activeStateId);
    this.railwaySystem.bookTicket(this.stateWorlds.activeStateId, stateId, startAtStation);
    const fromStn = getStationMeta(this.stateWorlds.activeStateId);
    const toStn = getStationMeta(stateId);
    if (!startAtStation) {
      const counter = this.railwaySystem.getTicketCounterPos();
      this.setCustomWaypoint(counter.x, counter.z);
      this.pushPopup(`Train booked: ${fromStn.code} → ${toStn.code}`, 'gold');
    } else {
      this.customWaypoint = null;
      this.activeRig.group.visible = true;
    }
    if (curMeta.biome === 'main' && !startAtStation) {
      this.showBanner('Vande Bharat Ticket Booked', `Head to Bharat Railway Jn (PF 1) for ${toStn.name}`, 'sunset');
    }
    this.emitHud();
  }

  public autoToRailwayStation(): void {
    gameAudio.init();
    if (this.railwaySystem?.getPhase() !== 'going_to_station') return;
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      this.attachedTrailer = null;
      this.vipSirenOn = false;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.activeInterior = null;
    this.isSwimming = false;
    this.isRidingGondola = false;
    this.funExtras?.cancelAll();
    const counter = this.railwaySystem.getTicketCounterPos();
    this.playerX = counter.x;
    this.playerZ = counter.z + 1.2;
    this.playerY = 0;
    this.customWaypoint = null;
    this.activeRig.group.visible = true;
    this.railwaySystem.beginBoardingIfReady();
    this.emitHud();
  }

  public skipRailwayJourney(): void {
    gameAudio.init();
    this.railwaySystem?.skipToArrival();
    this.emitHud();
  }

  public cycleRailwayViewMode(): void {
    gameAudio.init();
    if (!this.railwaySystem?.isCinematicActive()) return;
    const mode = this.railwaySystem.cycleViewMode();
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    const label =
      mode === 'cabin'
        ? 'Window Seat'
        : mode === 'window'
          ? 'Window View'
          : mode === 'cab'
            ? 'Driver Cab'
            : 'Outside View';
    this.pushPopup(`Train View: ${label}`, 'gold');
    this.emitHud();
  }

  public triggerRailwayControl(action: TrainControlAction): void {
    gameAudio.init();
    const feedback = this.railwaySystem?.triggerControl(action);
    if (feedback) {
      this.pushPopup(feedback, 'gold');
    }
    this.emitHud();
  }

  public exitParkedTrain(): void {
    if (!this.railwaySystem?.isInspectingParked()) return;
    const exit = this.railwaySystem.exitParkedTrain();
    this.playerX = exit.x;
    this.playerZ = exit.z;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerHeading = exit.heading;
    this.playerGrounded = true;
    const groundY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
    this.activeRig.group.position.set(this.playerX, groundY, this.playerZ);
    this.activeRig.group.visible = true;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    if (this.camera && this.camera.near !== 0.5) {
      this.camera.near = 0.5;
      this.camera.updateProjectionMatrix();
    }
    this.emitHud();
  }

  public cancelRailwayJourney(): void {
    gameAudio.init();
    this.railwaySystem?.cancelTicket();
    this.customWaypoint = null;
    this.pushPopup('Train ticket cancelled', 'alert');
    this.emitHud();
  }

  public toggleVipSiren(): void {
    gameAudio.init();
    if (!this.currentVehicle) {
      this.vipSirenOn = false;
      this.pushPopup('Enter a vehicle first for VIP Lal Batti!', 'alert');
      this.emitHud();
      return;
    }
    this.vipSirenOn = !this.vipSirenOn;
    if (this.vipSirenOn) {
      gameAudio.playHorn(this.currentVehicle.spec.kind, 'siren_chirp');
      this.pushPopup('VIP LAL BATTI ON — Traffic Yields!', 'gold');
      this.showBanner('VIP Z+ Security Escort', 'Lal Batti flashing! Ahead vehicles clear the lane for your convoy.', 'sunset');
    } else {
      this.pushPopup('VIP Lal Batti OFF', 'cyan');
    }
    this.emitHud();
  }

  public togglePhotoMode(force?: boolean): void {
    gameAudio.init();
    const next = force !== undefined ? force : !this.photoMode.active;
    if (next) {
      if (this.phase === 'title') return;
      this.photoMode = {
        ...this.photoMode,
        active: true,
        hideUi: false,
        yaw: (this.currentVehicle ? this.currentVehicle.heading : this.playerHeading) + 0.5,
      };
      this.phase = 'paused';
      this.heldKeys.clear();
      this.firingHeld = false;
      gameAudio.updateDrivingAudio(false, 0, false);
      this.unlockAchievement('shutterbug');
    } else {
      this.photoMode = { ...this.photoMode, active: false, hideUi: false };
      this.phase = 'playing';
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
    }
    this.emitHud();
  }

  public updatePhotoMode(patch: Partial<PhotoModeState>): void {
    this.photoMode = { ...this.photoMode, ...patch };
    if (patch.fov !== undefined) {
      this.camera.fov = THREE.MathUtils.clamp(patch.fov, 22, 90);
      this.camera.updateProjectionMatrix();
    }
    this.emitHud();
  }

  public capturePhotoScreenshot(): string | null {
    try {
      if (this.composer && this.bloomPass?.enabled) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      return this.renderer.domElement.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  public setAudioMixer(patch: Partial<AudioMixerSettings>): void {
    gameAudio.init();
    gameAudio.setAudioMixer(patch);
    this.emitHud();
  }

  public spawnGarageVehicle(kind: 'pegassi' | 'bike' | 'rickshaw' | 'truck'): void {
    gameAudio.init();
    const target = this.world.vehicles.find((veh) => veh.spec.kind === kind && !veh.isTraffic && !veh.isPatrol);
    if (!target) return;
    if (this.currentVehicle === target) {
      this.activeModal = null;
      this.emitHud();
      return;
    }
    target.x = -44;
    target.z = 52;
    target.y = this.world.getSurfaceHeight(target.x, target.z);
    target.speed = 0;
    target.vx = 0;
    target.vz = 0;
    target.wrecked = false;
    target.hp = target.maxHp;
    target.rig.paintMat.color.setHex(target.baseColor);
    target.heading = Math.PI / 2;
    target.rig.group.position.set(target.x, target.y, target.z);
    target.rig.group.rotation.y = target.heading;
    target.rig.bodyTilt.rotation.set(0, 0, 0);
    this.activeModal = null;
    gameAudio.playDoorClunk();
    this.spawnBurst(target.x, target.y + 1.0, target.z, 12, 0x22d3ee, 4.2);
    this.showBanner('Safehouse Garage', `${target.spec.name} repaired & delivered outside!`, 'neon');
    this.emitHud();
  }

  public spawnSunshineVehicle(kind: VehicleKind): void {
    gameAudio.init();
    const target = this.world.vehicles.find((veh) => veh.spec.kind === kind && !veh.isTraffic && !veh.isPatrol);
    if (!target) {
      this.showBanner('Sunshine Autos', 'Showroom model is currently out on the streets!', 'alert');
      this.emitHud();
      return;
    }
    if (this.currentVehicle === target) {
      this.activeModal = null;
      this.emitHud();
      return;
    }
    target.x = -92.5;
    target.z = -58;
    target.y = this.world.getSurfaceHeight(target.x, target.z);
    target.speed = 0;
    target.vx = 0;
    target.vz = 0;
    target.wrecked = false;
    target.hp = target.maxHp;
    target.heading = Math.PI / 2;
    target.rig.group.position.set(target.x, target.y, target.z);
    target.rig.group.rotation.y = target.heading;
    target.rig.bodyTilt.rotation.set(0, 0, 0);
    this.activeModal = null;
    gameAudio.playDoorClunk();
    this.spawnBurst(target.x, target.y + 1.0, target.z, 14, 0x22d3ee, 4.5);
    this.showBanner('Sunshine Autos', `${target.spec.name} pulled onto the forecourt!`, 'neon');
    this.emitHud();
  }

  public deliverImportExportVehicle(veh?: WorldVehicle | null): boolean {
    gameAudio.init();
    const candidate = veh ?? this.currentVehicle ?? this.findNearestDrivableVehicle(10);
    if (!candidate) {
      this.showBanner('Import/Export Bay', 'Park one of the wanted cars at Sunshine Autos bay (-92.5, -64)!', 'alert');
      this.emitHud();
      return false;
    }
    const kind = candidate.spec.kind;
    if (!this.importExportTargets.includes(kind)) {
      this.showBanner('Wrong Vehicle', `${candidate.spec.name} is not on the Import/Export wishlist.`, 'alert');
      this.emitHud();
      return false;
    }
    if (this.importExportDelivered.includes(kind)) {
      this.showBanner('Already Delivered', `${candidate.spec.name} already checked off!`, 'sunset');
      this.emitHud();
      return false;
    }
    this.importExportDelivered.push(kind);
    let bonus = 3500;
    let subtitle = `${candidate.spec.name} logged (${this.importExportDelivered.length}/${this.importExportTargets.length}) · +$3,500`;
    if (this.importExportDelivered.length >= this.importExportTargets.length) {
      bonus += 10000;
      subtitle = 'ALL 4 IMPORTS DELIVERED! +$13,500 Vice Collector Bonus!';
    }
    this.cash += bonus;
    this.respect += 250;
    if (this.currentVehicle === candidate) {
      this.toggleEnterExitVehicle();
    }
    candidate.x = candidate.spawnX;
    candidate.z = candidate.spawnZ;
    candidate.y = this.world.getSurfaceHeight(candidate.spawnX, candidate.spawnZ);
    candidate.speed = 0;
    candidate.heading = candidate.spawnHeading;
    candidate.rig.group.position.set(candidate.x, candidate.y, candidate.z);
    candidate.rig.group.rotation.y = candidate.heading;
    this.activeModal = null;
    gameAudio.playMissionComplete();
    this.spawnBurst(-92.5, 1.5, -64, 22, 0xfacc15, 6.2);
    this.showBanner('Sunshine Import/Export!', subtitle, 'neon');
    this.saveCareer();
    this.emitHud();
    return true;
  }

  public startBankHeist(): void {
    gameAudio.init();
    if (this.heistCooldown > 0) {
      this.showBanner('Vault Lockdown', `Reserve Bank resets in ${Math.ceil(this.heistCooldown)}s`, 'alert');
      this.emitHud();
      return;
    }
    this.activeModal = null;
    this.maskOn[this.protagonist] = true;
    if (this.activeRig.maskGroup) {
      this.activeRig.maskGroup.visible = true;
    }
    const loot = 18500;
    this.cash += loot;
    this.respect += 300;
    this.heistCooldown = 90;
    this.raiseWanted(4);
    this.gunfireAlertTimer = 4.0;
    this.spawnBankSecurityGuards();
    gameAudio.playMissionStart();
    if (this.activeInterior === 'bank') {
      this.spawnBurst(60, -38.5, -10.5, 24, 0x34d399, 6.2);
    } else {
      this.spawnBurst(-19, 1.5, -31, 20, 0x34d399, 6.2);
    }
    this.pushSocialPost(
      this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
      this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
      `Just hit Leonida Reserve Bank for $${loot.toLocaleString()}! 4-star chopper chase live across Downtown!`,
      'VAULT HEIST',
      650,
    );
    this.showBanner('Leonida Reserve Heist!', `Gas Mask On · +$${loot.toLocaleString()} Looted! 4-Star Alert — Escape!`, 'alert');
    this.emitHud();
  }

  private spawnBankSecurityGuards(): void {
    for (let i = 0; i < 3; i++) {
      const gx = -24 + i * 5;
      const gz = -36;
      const rig = createNpcCharacter(0x1d4ed8, 0x0f172a, 0xb97d56, false, this.textures, 'pistol', 'police');
      rig.group.position.set(gx, 0, gz);
      this.scene.add(rig.group);
      this.world.npcs.push({
        id: `bank_cop_${Date.now()}_${i}`,
        role: 'police',
        archetype: 'police',
        rig,
        x: gx,
        z: gz,
        homeX: gx,
        homeZ: gz,
        heading: 0,
        lookYaw: 0,
        walkCycle: 0,
        speed: 2.9,
        hp: 95,
        maxHp: 95,
        state: 'fighting',
        reactionState: 'none',
        reactionTimer: 0,
        chatterCooldown: 4,
        weapon: 'pistol',
        downedTimer: 0,
        attackCooldown: 0.7 + i * 0.2,
        waypoints: [{ x: gx, z: gz }],
        wpIndex: 0,
        pauseTimer: 0,
      });
    }
  }

  public startSideJob(kind: SideJobKind): void {
    gameAudio.init();
    this.vigilanteNpcId = null;

    if (kind === 'vigilante') {
      const pt = SIDE_JOB_POINTS[Math.floor(Math.random() * SIDE_JOB_POINTS.length)];
      const rig = createNpcCharacter(0xdc2626, 0x111827, 0xb47b56, false, this.textures, 'rifle', 'gang');
      rig.group.position.set(pt.x, this.world.getSurfaceHeight(pt.x, pt.z), pt.z);
      this.scene.add(rig.group);
      const vId = `vigilante_target_${Date.now()}`;
      this.world.npcs.push({
        id: vId,
        role: 'gang',
        archetype: 'gang',
        rig,
        x: pt.x,
        z: pt.z,
        homeX: pt.x,
        homeZ: pt.z,
        heading: 0,
        lookYaw: 0,
        walkCycle: 0,
        speed: 3.1,
        hp: 150,
        maxHp: 150,
        state: 'fighting',
        reactionState: 'none',
        reactionTimer: 0,
        chatterCooldown: 4,
        weapon: 'rifle',
        downedTimer: 0,
        attackCooldown: 0.75,
        missionEnemy: true,
        waypoints: [{ x: pt.x, z: pt.z }],
        wpIndex: 0,
        pauseTimer: 0,
      });
      this.vigilanteNpcId = vId;
      this.activeJob = {
        kind: 'vigilante',
        title: 'Vigilante Most Wanted',
        targetLabel: `Eliminate armed fugitive near ${pt.label}`,
        targetX: pt.x,
        targetZ: pt.z,
        rewardCash: 1600,
        timeLeft: 95,
        stage: 'pickup',
      };
      this.world.jobBeaconGroup.position.set(pt.x, 0, pt.z);
      this.world.jobBeaconGroup.visible = true;
      gameAudio.playMissionStart();
      this.showBanner(this.activeJob.title, this.activeJob.targetLabel, 'alert');
      this.emitHud();
      return;
    }

    const p1 = SIDE_JOB_POINTS[Math.floor(Math.random() * SIDE_JOB_POINTS.length)];
    if (kind === 'firefighter') {
      this.activeJob = {
        kind: 'firefighter',
        title: 'Vice Fire Rescue',
        targetLabel: `Blast Firetruck Water Cannon at fire near ${p1.label}!`,
        targetX: p1.x,
        targetZ: p1.z,
        rewardCash: 1400,
        timeLeft: 95,
        stage: 'dropoff',
      };
      this.world.jobBeaconGroup.position.set(p1.x, 0, p1.z);
      this.world.jobBeaconGroup.visible = true;
      gameAudio.playMissionStart();
      this.showBanner(this.activeJob.title, this.activeJob.targetLabel, 'alert');
      this.emitHud();
      return;
    }

    let title = 'Auto / Cab Passenger';
    let targetLabel = `Pick up passenger at ${p1.label}`;
    let rewardCash = 750;
    let timeLeft = 75;
    if (kind === 'delivery') {
      title = 'Kirana Express Delivery';
      targetLabel = `Collect parcel at ${p1.label}`;
      rewardCash = 600;
    } else if (kind === 'pizza') {
      title = 'Well Stacked Pizza Run';
      targetLabel = `Grab hot pizzas near ${p1.label} (+$450 on Pizza Boy!)`;
      rewardCash = 750;
      timeLeft = 80;
    } else if (kind === 'paramedic') {
      title = 'Paramedic Trauma Rescue';
      targetLabel = `Stabilize patient at ${p1.label} -> City Medical (+25 Max HP!)`;
      rewardCash = 1200;
      timeLeft = 95;
    } else if (kind === 'express_dabba') {
      title = 'Mumbai Express Dabba Run';
      targetLabel = `Deliver tiffin box to ${p1.label}`;
      rewardCash = 950;
      timeLeft = 65;
    } else if (kind === 'kisan_harvest') {
      title = 'Gaon Tractor Kisan Harvest';
      targetLabel = 'Collect fresh Sarson & Wheat sacks from Gaon Khet (+$700 in Tractor!)';
      rewardCash = 1400;
      timeLeft = 95;
    } else if (kind === 'highway_cargo') {
      title = 'All-India Highway Truck Cargo';
      targetLabel = 'Pick up Interstate Freight at Gujarat Port (+$900 in Desi Truck!)';
      rewardCash = 2200;
      timeLeft = 115;
    }

    const startX = kind === 'kisan_harvest' ? -153 : kind === 'highway_cargo' ? 84 : p1.x;
    const startZ = kind === 'kisan_harvest' ? -136 : kind === 'highway_cargo' ? 134 : p1.z;

    this.activeJob = {
      kind,
      title,
      targetLabel,
      targetX: startX,
      targetZ: startZ,
      rewardCash,
      timeLeft,
      stage: 'pickup',
    };
    this.world.jobBeaconGroup.position.set(startX, 0, startZ);
    this.world.jobBeaconGroup.visible = true;
    gameAudio.playMissionStart();
    this.showBanner(this.activeJob.title, this.activeJob.targetLabel, 'sunset');
    this.emitHud();
  }

  public callPhoneContact(contact: 'brian' | 'cal' | 'kallu' | 'verma' | 'squad'): void {
    gameAudio.init();
    if (contact === 'brian') {
      const target = this.world.vehicles.find((v) => v.spec.kind === 'bike' && !v.isTraffic);
      if (target) {
        target.x = THREE.MathUtils.clamp(this.playerX + 3.5, -165, 275);
        target.z = THREE.MathUtils.clamp(this.playerZ + 2.5, -140, 210);
        target.y = this.world.getSurfaceHeight(target.x, target.z);
        target.speed = 0;
        target.rig.group.position.set(target.x, target.y, target.z);
        this.spawnBurst(target.x, target.y + 1.0, target.z, 10, 0x22d3ee, 4.0);
        this.showBanner('Brian Heer', '"Sent my Nagasaki Bullet Bike right next to you!"', 'neon');
      }
    } else if (contact === 'cal') {
      if (this.wantedStars === 0) {
        this.showBanner('Cal Hampton', '"Scanners are clean right now — no police heat!"', 'sunset');
      } else if (this.cash < 150) {
        this.showBanner('Cal Hampton', '"Need $150 to spoof police scanners!"', 'alert');
      } else {
        this.cash -= 150;
        this.wantedStars = Math.max(0, this.wantedStars - 2);
        this.showBanner('Cal Hampton', '"Police dispatch jammed! -2 Wanted Stars (-$150)"', 'neon');
      }
    } else if (contact === 'kallu') {
      if (this.cash < 200) {
        this.showBanner('Kallu Arms', '"Need $200 for emergency ammo & armor drop!"', 'alert');
      } else {
        this.cash -= 200;
        this.armor = Math.min(100, this.armor + 50);
        for (const w of this.weapons) {
          if (!w.isMelee && w.unlocked) w.reserveAmmo += w.maxMag * 2;
        }
        this.showBanner('Kallu Arms Drop', '+50 Armor & +2 Mags delivered (-$200)', 'neon');
      }
    } else if (contact === 'verma') {
      if (this.cash < 100) {
        this.showBanner('Dr. Verma', '"Need $100 for emergency ambulance kit!"', 'alert');
      } else {
        this.cash -= 100;
        this.health = Math.min(this.maxHealth, this.health + 55);
        this.hunger = Math.min(100, this.hunger + 30);
        this.showBanner('Dr. Verma', '+55 Health & Energy restored (-$100)', 'neon');
      }
    } else if (contact === 'squad') {
      this.callBhaicharaSquad();
      return;
    }
    gameAudio.playCheckpoint();
    this.emitHud();
  }

  public buyProperty(id: string): void {
    gameAudio.init();
    const prop = this.world.properties.find((p) => p.id === id);
    if (!prop || prop.owned) return;
    if (this.cash < prop.cost) {
      this.showBanner('Insufficient Funds', `Need $${prop.cost.toLocaleString()} to purchase ${prop.name}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= prop.cost;
    prop.owned = true;
    this.respect += 120;
    gameAudio.playMissionComplete();
    this.spawnBurst(this.playerX, 1.4, this.playerZ, 18, 0xfacc15, 5.2);
    this.showBanner(
      `Property Acquired: ${prop.name}`,
      `Generating +$${prop.incomePerCycle.toLocaleString()} passive income every 25s! (+120 Respect)`,
      'neon',
    );
    this.emitHud();
  }


  private getOceanWaveAt(x: number, z: number): number {
    const amp = this.world.oceanWaveUniforms.uAmp.value;
    const t = this.world.oceanWaveUniforms.uTime.value;
    const lx = x - 352;
    const ly = -z;
    const baseWave = Math.sin(lx * 0.08 + t) * amp + Math.cos(ly * 0.065 + t * 0.85) * (amp * 0.72);
    const fxWave = NextGenWorldFX.getWaveHeightAt(x, z, this.elapsed, this.weather === 'storm');
    const maxCap = this.weather === 'storm' ? 0.52 : 0.32;
    return THREE.MathUtils.clamp(baseWave * 0.6 + fxWave * 0.55, -maxCap, maxCap);
  }

  private isDirtOrSandAt(x: number, z: number): boolean {
    if (this.stateWorlds?.active) return this.stateWorlds.active.isDirtOrSand(x, z);
    if (x >= 80 && x <= 108 && Math.abs(z) < 105) return true;
    if (x <= -96 && z <= -80) return true;
    if (x < -34 && z > -34 && z < 34) return true;
    if (x > 250 && Math.abs(z) < 75) return true;
    if (Math.hypot(x + 220, z + 176) < 52) return true;
    return false;
  }

  private shatterDestructibleProp(
    prop: BuiltWorld['destructibleProps'][number],
    hitterX: number,
    hitterZ: number,
    hitterVx: number,
    hitterVz: number,
    byPlayer = true,
  ): void {
    if (!prop.intact) return;
    if (prop.kind === 'barrel') {
      this.explodeFuelBarrel(prop, byPlayer);
      return;
    }
    prop.intact = false;
    prop.respawnTimer = 26;
    const dx = prop.x - hitterX;
    const dz = prop.z - hitterZ;
    const len = Math.hypot(dx, dz) || 1;
    const spd = Math.max(6, Math.min(22, Math.hypot(hitterVx, hitterVz) * 0.78));
    prop.vx = (dx / len) * spd * 0.65 + hitterVx * 0.35;
    prop.vz = (dz / len) * spd * 0.65 + hitterVz * 0.35;
    prop.vy = prop.kind === 'hydrant' ? 6.2 : 3.8;
    prop.spinX = (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 3.0);
    prop.spinZ = (Math.random() > 0.5 ? 1 : -1) * (4.0 + Math.random() * 3.0);
    if (prop.kind === 'hydrant') {
      prop.sprayTimer = 4.2;
      this.spawnBurst(prop.x, 0.5, prop.z, 12, 0x7dd3fc, 5.5);
    } else if (prop.kind === 'lamp') {
      this.spawnBurst(prop.x, 2.2, prop.z, 12, 0xfbbf24, 5.2);
    } else if (prop.kind === 'cone') {
      this.spawnBurst(prop.x, 0.4, prop.z, 7, 0xf97316, 4.0);
    } else if (prop.kind === 'barrier') {
      this.spawnBurst(prop.x, 0.5, prop.z, 10, 0xcbd5e1, 4.6);
    } else {
      this.spawnBurst(prop.x, 0.7, prop.z, 9, 0xb45309, 4.2);
    }
    gameAudio.playImpact(0.5);
  }

  private triggerBikeEjection(v: WorldVehicle, impactSpd: number): void {
    if (this.currentVehicle !== v) return;
    const launch = Math.min(24, Math.max(12, impactSpd * 0.85));
    const sinH = Math.sin(v.heading);
    const cosH = Math.cos(v.heading);
    const floorY = this.world.getSurfaceHeight(v.x, v.z);
    this.currentVehicle = null;
    v.speed *= 0.22;
    this.vehicleAirTime = 0;
    if (v.rig.exhaustFlames) v.rig.exhaustFlames.visible = false;
    this.playerX = THREE.MathUtils.clamp(v.x + sinH * 1.4, -278, 308);
    this.playerZ = THREE.MathUtils.clamp(v.z + cosH * 1.4, -218, 228);
    this.playerY = Math.max(0.6, v.y - floorY + 0.8);
    this.bikeEjectVx = sinH * launch;
    this.bikeEjectVz = cosH * launch;
    this.playerVx = this.bikeEjectVx;
    this.playerVz = this.bikeEjectVz;
    this.playerVy = Math.min(9.5, 5.4 + impactSpd * 0.14);
    this.playerGrounded = false;
    this.bikeEjectTimer = 1.15;
    this.playerHeading = v.heading;
    this.activeRig.group.visible = true;
    this.driftCombo = 0;
    this.radioStation = 'off';
    gameAudio.setRadioStation('off');
    gameAudio.updateDrivingAudio(false, 0, false);
    this.syncEquippedWeaponMesh();
    this.damagePlayer(Math.min(28, Math.round(impactSpd * 0.65)));
    const isTwoWheeler =
      v.spec.kind === 'bike' ||
      v.spec.kind === 'superbike' ||
      v.spec.kind === 'bullet_350' ||
      v.spec.kind === 'bmx' ||
      v.spec.kind === 'quad_bike' ||
      v.spec.kind === 'pizza_boy';
    this.showBanner(
      isTwoWheeler ? 'BIKE CRASH EJECTION!' : 'WINDSHIELD EJECTION!',
      isTwoWheeler ? 'Thrown clear off the bike — tuck & roll!' : 'No seatbelt! Press [.] to buckle up next time!',
      'alert',
    );
    this.emitHud();
  }

  public async loadCustomGlbForActive(input: File | File[], targetPid?: ProtagonistId, skipSave = false): Promise<void> {
    try {
      const pid = targetPid ?? this.protagonist;
      const files = Array.isArray(input) ? input : [input];
      const loaded = await loadCustomGlbCharacter(files);
      const rig = this.rigs[pid];
      if (!rig.customGlbHolder) return;

      if (this.customGlb[pid]) {
        rig.customGlbHolder.remove(this.customGlb[pid]!.root);
        this.customGlb[pid]!.dispose();
      }
      this.customGlb[pid] = loaded;
      this.customGlbName[pid] = loaded.fileName;
      const st = loaded.getSettings();
      this.customGlbScale[pid] = st.scale;
      this.customGlbArmRelax[pid] = st.armRelax;
      rig.customGlbHolder.add(loaded.root);
      rig.customGlbHolder.visible = true;
      rig.bodyPivot.visible = false;
      const modeLabel =
        loaded.animationMode === 'embedded_clips'
          ? 'Embedded Clips'
          : loaded.animationMode === 'rigged_bones'
            ? 'Bone Rig'
            : loaded.animationMode === 'auto_rigged'
              ? 'Auto-Rigged Skeleton'
              : 'Smooth Glide';
      this.customGlbMeta[pid] = {
        modeLabel,
        hasTexture: loaded.hasTexture,
        format: loaded.format,
      };
      if (!skipSave) {
        this.spawnBurst(this.playerX, 1.4, this.playerZ, 14, 0x22d3ee, 4.5);
        const saveRes = await saveCharacterAsset(pid, files, st);
        const saveNote = saveRes.ok
          ? ' · Auto-saved'
          : saveRes.tooLarge
            ? ' · Too large to auto-save'
            : saveRes.quotaExceeded
              ? ' · Storage full (not saved)'
              : '';
        const texNote =
          loaded.format === 'obj' && !loaded.hasTexture
            ? ' · Tap + Texture or pick .mtl + .png for colors'
            : '';
        this.showBanner(
          `3D Character Loaded (.${loaded.format.toUpperCase()})!`,
          `${loaded.fileName} on ${pid === 'lucia' ? 'Lucia' : 'Jason'} · ${modeLabel}${texNote}${saveNote}`,
          'neon',
        );
      }
      this.emitHud();
    } catch {
      if (!skipSave) {
        this.showBanner('3D Character Load Failed', 'Please choose a valid .glb, .gltf, .fbx, or .obj character file.', 'alert');
        this.emitHud();
      }
    }
  }

  public flipCustomGlbFacing(): void {
    const pid = this.protagonist;
    const loaded = this.customGlb[pid];
    if (!loaded) return;
    const flipped = loaded.flipFacing();
    void updateCharacterSettings(pid, { flipped });
    this.showBanner('Character Flipped 180°', 'Facing direction and joint bend direction updated.', 'neon');
    this.emitHud();
  }

  public setCustomGlbScale(scale: number): void {
    const pid = this.protagonist;
    const clamped = Math.max(0.65, Math.min(1.45, scale));
    this.customGlbScale[pid] = clamped;
    const loaded = this.customGlb[pid];
    if (loaded) {
      loaded.setScale(clamped);
      void updateCharacterSettings(pid, { scale: clamped });
    }
    this.emitHud();
  }

  public setCustomGlbArmRelax(offset: number): void {
    const pid = this.protagonist;
    const clamped = Math.max(-0.35, Math.min(0.55, offset));
    this.customGlbArmRelax[pid] = clamped;
    const loaded = this.customGlb[pid];
    if (loaded) {
      loaded.setArmRelaxOffset(clamped);
      void updateCharacterSettings(pid, { armRelax: clamped });
    }
    this.emitHud();
  }

  public async applyCustomGlbTexture(input: File | File[]): Promise<void> {
    const pid = this.protagonist;
    const loaded = this.customGlb[pid];
    if (!loaded) return;
    try {
      const files = Array.isArray(input) ? input : [input];
      const ok = await loaded.applyTextureFiles(files);
      if (ok) {
        if (this.customGlbMeta[pid]) {
          this.customGlbMeta[pid] = { ...this.customGlbMeta[pid]!, hasTexture: true };
        }
        void appendCharacterTextureFiles(pid, files);
        this.showBanner('Texture Applied!', 'Custom colors/material updated & saved on your 3D character.', 'neon');
        this.emitHud();
      } else {
        this.showBanner('No Texture Found', 'Pick a .png, .jpg, .webp, or .mtl file.', 'alert');
      }
    } catch {
      this.showBanner('Texture Load Failed', 'Please choose a valid .png, .jpg, .webp, or .mtl file.', 'alert');
    }
  }

  public clearCustomGlbForActive(): void {
    const pid = this.protagonist;
    const rig = this.rigs[pid];
    if (this.customGlb[pid] && rig.customGlbHolder) {
      rig.customGlbHolder.remove(this.customGlb[pid]!.root);
      this.customGlb[pid]!.dispose();
    }
    this.customGlb[pid] = null;
    this.customGlbName[pid] = null;
    this.customGlbMeta[pid] = null;
    this.customGlbScale[pid] = 1;
    this.customGlbArmRelax[pid] = 0;
    void deleteCharacterAsset(pid);
    if (rig.customGlbHolder) rig.customGlbHolder.visible = false;
    rig.bodyPivot.visible = true;
    this.emitHud();
  }

  public setTimeOfDay(tod: TimeOfDay): void {
    this.gameTimeHours = this.phase === 'title' && tod === 'golden' ? 18.75 : TIME_JUMP_HOURS[tod];
    this.updateDayNightLighting();
    this.emitHud();
  }

  public setDayCycleAuto(auto: boolean): void {
    this.dayCycleAuto = auto;
    this.emitHud();
  }

  public cycleWeather(): void {
    gameAudio.init();
    const order: WeatherType[] = ['clear', 'rain', 'storm'];
    const next = order[(order.indexOf(this.weather) + 1) % order.length];
    this.weather = next;
    this.weatherAuto = false;
    this.updateDayNightLighting();
    const labels: Record<WeatherType, string> = {
      clear: 'Clear Tropical Sky — Sunshine & Ocean Breeze',
      rain: 'Tropical Monsoon — Wet Asphalt & Neon Puddle Reflections',
      storm: 'Vice Thunderstorm — Heavy Downpour & Lightning!',
    };
    this.showBanner('Weather Update', labels[next], next === 'storm' ? 'alert' : 'neon');
    this.emitHud();
  }

  public setWeather(w: WeatherType): void {
    this.weather = w;
    this.weatherAuto = false;
    this.updateDayNightLighting();
    this.emitHud();
  }

  public setWeatherAuto(auto: boolean): void {
    this.weatherAuto = auto;
    this.emitHud();
  }

  public cycleCameraMode(): void {
    if (this.airportSystem?.isCinematicActive()) {
      this.cycleAirportViewMode();
      return;
    }
    if (this.railwaySystem?.isCinematicActive()) {
      this.cycleRailwayViewMode();
      return;
    }
    if (this.transitSystem?.isCinematicActive()) {
      this.cycleTransitViewMode();
      return;
    }
    if (this.isRidingMetro) {
      this.cycleMetroViewMode();
      return;
    }
    const order: CameraMode[] = ['chase', 'cockpit', 'hood', 'wide', 'cinematic'];
    const idx = order.indexOf(this.cameraMode);
    this.cameraMode = order[(idx + 1) % order.length];
    this.cinematicCamTimer = 0;
    if (this.cameraMode === 'cockpit') {
      this.cameraYawOffset = 0;
      this.cameraPitchOffset = 0;
    }
    if (this.currentVehicle) {
      const k = this.currentVehicle.spec.kind;
      this.activeRig.group.visible =
        this.cameraMode !== 'cockpit' &&
        k !== 'submarine' &&
        k !== 'rhino' &&
        k !== 'fighter_jet';
    }
    this.emitHud();
  }

  public toggleInteriorCamera(): void {
    if (this.airportSystem?.isCinematicActive()) {
      this.cycleAirportViewMode();
      return;
    }
    if (this.railwaySystem?.isCinematicActive()) {
      this.cycleRailwayViewMode();
      return;
    }
    if (this.transitSystem?.isCinematicActive()) {
      this.cycleTransitViewMode();
      return;
    }
    if (this.isRidingMetro) {
      this.cycleMetroViewMode();
      return;
    }
    this.cameraMode = this.cameraMode === 'cockpit' ? 'chase' : 'cockpit';
    this.cinematicCamTimer = 0;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    if (this.currentVehicle) {
      const k = this.currentVehicle.spec.kind;
      this.activeRig.group.visible =
        this.cameraMode !== 'cockpit' &&
        k !== 'submarine' &&
        k !== 'rhino' &&
        k !== 'fighter_jet';
    }
    this.emitHud();
  }

  public toggleMute(): void {
    gameAudio.setMuted(!gameAudio.isMuted());
    this.voiceAnnouncer?.setGlobalMuted(gameAudio.isMuted());
    this.emitHud();
  }

  public selectChapterById(id: string): void {
    const idx = this.world.chapters.findIndex((m) => m.id === id);
    if (idx === -1) return;
    this.nextChapterIndex = idx;
    const def = this.world.chapters[idx];
    this.startChapterMission(def);
  }

  public setCustomWaypoint(x: number, z: number): void {
    gameAudio.init();
    this.customWaypoint = { x, z };
    this.syncMissionBeacons();
    gameAudio.playCheckpoint();
    this.showBanner(
      'GPS Waypoint Locked',
      `Follow the glowing cyan GPS trail to (${Math.round(x)}, ${Math.round(z)})!`,
      'neon',
    );
    this.emitHud();
  }

  public clearCustomWaypoint(): void {
    this.customWaypoint = null;
    this.syncMissionBeacons();
    this.emitHud();
  }

  private clearMissionEnemies(): void {
    for (let i = this.world.npcs.length - 1; i >= 0; i--) {
      if (this.world.npcs[i].missionEnemy) {
        this.scene.remove(this.world.npcs[i].rig.group);
        this.world.npcs.splice(i, 1);
      }
    }
  }

  private spawnMissionEnemies(cx: number, cz: number, count: number): void {
    const weaponsCycle: WeaponId[] = ['pistol', 'bat', 'shotgun', 'rifle'];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const dist = 4.2 + (i % 2) * 2.2;
      const ex = THREE.MathUtils.clamp(cx + Math.cos(ang) * dist, -90, 90);
      const ez = THREE.MathUtils.clamp(cz + Math.sin(ang) * dist, -90, 90);
      const wId = weaponsCycle[i % weaponsCycle.length];
      const rig = createNpcCharacter(
        0x991b1b,
        0x111827,
        0xb47b56,
        false,
        this.textures,
        wId !== 'fists' ? wId : undefined,
        'gang',
      );
      rig.group.position.set(ex, 0, ez);
      this.scene.add(rig.group);
      this.world.npcs.push({
        id: `mission_enemy_${Date.now()}_${i}`,
        role: 'gang',
        archetype: 'gang',
        rig,
        x: ex,
        z: ez,
        homeX: ex,
        homeZ: ez,
        heading: Math.atan2(this.playerX - ex, this.playerZ - ez),
        lookYaw: 0,
        walkCycle: i * 0.6,
        speed: 3.1,
        hp: 85,
        maxHp: 85,
        state: 'fighting',
        reactionState: 'none',
        reactionTimer: 0,
        chatterCooldown: 4,
        weapon: wId,
        downedTimer: 0,
        attackCooldown: 0.6 + i * 0.25,
        missionEnemy: true,
        waypoints: [{ x: ex, z: ez }],
        wpIndex: 0,
        pauseTimer: 0,
      });
    }
  }

  private startChapterMission(def: ChapterMissionDef): void {
    this.clearMissionEnemies();
    if (def.recommendedProtagonist !== this.protagonist) {
      this.switchProtagonist(def.recommendedProtagonist);
    }
    this.activeMission = {
      def,
      step: 0,
      timeLeft: def.timeLimit,
      spawnedStepEnemies: false,
    };
    const firstWp = def.waypoints[0];
    if (firstWp.enemyCount && firstWp.enemyCount > 0) {
      this.spawnMissionEnemies(firstWp.x, firstWp.z, firstWp.enemyCount);
      this.activeMission.spawnedStepEnemies = true;
    }
    if (def.triggerWanted) {
      this.wantedStars = Math.max(this.wantedStars, def.triggerWanted);
      this.wantedCooldown = 22;
    }
    this.syncMissionBeacons();
    gameAudio.playMissionStart();
    this.showBanner(
      `Ch. ${def.chapterNum}: ${def.chapterName}`,
      `${def.speaker}: "${def.briefing}"`,
      'neon',
    );
    const cpX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const cpZ = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const cpY = this.world.getSurfaceHeight(cpX, cpZ);
    this.cutscenes?.start(
      buildChapterCutscene(
        def,
        cpX,
        cpY,
        cpZ,
        this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
        this.currentVehicle ? this.currentVehicle.heading : this.playerHeading,
        firstWp.x,
        this.world.getSurfaceHeight(firstWp.x, firstWp.z),
        firstWp.z,
      ),
    );
    this.emitHud();
  }

  public skipCutscene(): void {
    this.cutscenes?.advanceOrSkip();
  }

  private computeCompletionStats(): NonNullable<HudSnapshot['completion']> {
    const storyDone = Math.min(CHAPTER_MISSIONS.length, this.completedChapters.size);
    const stateNames = new Set(INDIA_STATES_DATA.map((s) => s.name));
    let statesDone = 0;
    for (const d of this.discoveredDistricts) {
      if (stateNames.has(d)) statesDone += 1;
    }
    const propsDone = this.world.properties.filter((p) => p.owned).length;
    const propsTotal = Math.max(1, this.world.properties.length);
    const achDone = this.achievements.filter((a) => a.unlocked).length;
    const achTotal = Math.max(1, this.achievements.length);
    const turfsDone = this.world.turfs.filter((t) => t.captured).length;
    const turfsTotal = Math.max(1, this.world.turfs.length);
    const stuntsDone = this.world.stuntRamps.filter((r) => r.completed).length;
    const stuntsTotal = Math.max(1, this.world.stuntRamps.length);
    const weaponsDone = this.weapons.filter((w) => w.unlocked).length;
    const weaponsTotal = Math.max(1, this.weapons.length);
    const stateChalDone = Math.min(12, this.completedStateChallenges.size);
    const items = [
      { label: 'Story Chapters', done: storyDone, total: CHAPTER_MISSIONS.length },
      { label: 'Indian States Visited', done: statesDone, total: INDIA_STATES_DATA.length },
      { label: 'State Challenges & Dispatches', done: stateChalDone, total: 12 },
      { label: 'Properties Owned', done: propsDone, total: propsTotal },
      { label: 'Turfs Captured', done: turfsDone, total: turfsTotal },
      { label: 'Stunt Jumps', done: stuntsDone, total: stuntsTotal },
      { label: 'Weapons Unlocked', done: weaponsDone, total: weaponsTotal },
      { label: 'Achievements', done: achDone, total: achTotal },
    ];
    const sumRatio = items.reduce((acc, it) => acc + (it.total > 0 ? Math.min(1, it.done / it.total) : 0), 0);
    return { percent: Math.round((sumRatio / items.length) * 100), items };
  }

  private adjustHonour(delta: number): void {
    this.honour = THREE.MathUtils.clamp(Math.round(this.honour + delta), -100, 100);
  }

  private handleRedAlertTriggered(zoneName: string, reason: 'shot' | 'trespass'): void {
    this.wantedStars = 5;
    this.wantedCooldown = 48;
    this.chopperActive = true;
    if (reason === 'shot') {
      this.adjustHonour(-25);
    } else {
      this.adjustHonour(-12);
    }
    gameAudio.playRedAlertSiren();
    this.cameraShake = Math.max(this.cameraShake, 0.42);
    this.pushPopup(
      reason === 'shot' ? 'RED ALERT! -25 Honour' : 'BASE BREACHED! -12 Honour',
      'alert',
    );
    this.showBanner(
      'RED ALERT · 5-STAR DEFENCE RESPONSE',
      reason === 'shot'
        ? `Firing at ${zoneName}! NSG Black Cats, Gunship & Army SUV deployed!`
        : `Unauthorized entry into ${zoneName}! Z-Plus Army force inbound!`,
      'alert',
    );
    this.voiceAnnouncer?.speak(
      reason === 'shot'
        ? `Red Alert! ${zoneName} par firing! Z-Plus NSG commandos aur Army deployed!`
        : `Red Alert! Restricted Army base breach! Turant area chhodo!`,
      { category: 'redalert', priority: 'high', preferHindi: true, cooldownMs: 1200 },
    );
    this.emitHud();
  }

  public dismissIncomingCall(): void {
    this.incomingCall = null;
    this.incomingCallTimer = 0;
    this.emitHud();
  }

  public resolveTacticalChoice(pick: 'honor' | 'rogue'): void {
    const choice = this.pendingTacticalChoice;
    if (!choice) return;
    const opt = pick === 'honor' ? choice.honorOption : choice.rogueOption;
    this.pendingTacticalChoice = null;
    this.adjustHonour(opt.honourDelta);
    if (opt.respectDelta) this.respect += opt.respectDelta;
    if (opt.cashDelta > 0) this.awardCash(opt.cashDelta, pick === 'honor' ? 'HQ Bonus' : 'Rogue Cut');
    gameAudio.playCheckpoint();
    this.pushPopup(
      `${opt.honourDelta >= 0 ? '+' : ''}${opt.honourDelta} Honour · ${getHonourTitle(this.honour)}`,
      opt.honourDelta >= 0 ? 'gold' : 'alert',
    );
    this.showBanner(
      pick === 'honor' ? 'Honour Path Chosen' : 'Rogue Path Chosen',
      opt.reply,
      pick === 'honor' ? 'neon' : 'sunset',
    );
    this.saveCareer();
    this.emitHud();
  }

  public chooseFinale(choiceId: 'empire' | 'family' | 'ghost'): void {
    const choice = FINALE_CHOICES.find((c) => c.id === choiceId);
    if (!choice) return;
    if (choiceId === 'empire') {
      this.cash += 250000;
      this.respect += 600;
      this.adjustHonour(-40);
    } else if (choiceId === 'ghost') {
      this.wantedStars = 0;
      this.wantedCooldown = 0;
      this.trishul?.clearRedAlert();
      this.respect += 1200;
      this.adjustHonour(35);
    } else {
      this.wantedStars = 0;
      this.wantedCooldown = 0;
      this.trishul?.clearRedAlert();
      this.respect += 1500;
      this.adjustHonour(50);
    }
    this.selectedEnding = choice;
    this.phase = 'ending';
    gameAudio.playMissionComplete();
    this.saveCareer();
    this.emitHud();
  }

  public setAnalogStick(x: number, y: number): void {
    this.virtualInput.stickX = THREE.MathUtils.clamp(x, -1, 1);
    this.virtualInput.stickY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public addCameraOrbit(deltaYaw: number, deltaPitch: number): void {
    if (this.cityExtras?.isDroneActive()) {
      this.droneYawInput += deltaYaw * 12;
      return;
    }
    const isCockpit = Boolean(this.currentVehicle && this.cameraMode === 'cockpit');
    const isInsideTransit = Boolean(
      this.airportSystem?.isInsideCamera() || this.railwaySystem?.isInsideCamera(),
    );
    this.cameraYawOffset += deltaYaw;
    if (isCockpit) {
      this.cameraYawOffset = THREE.MathUtils.clamp(this.cameraYawOffset, -2.55, 2.55);
    }
    if (isCockpit || isInsideTransit) {
      this.cameraPitchOffset = THREE.MathUtils.clamp(this.cameraPitchOffset + deltaPitch, -0.5, 0.55);
    } else {
      this.cameraPitchOffset = THREE.MathUtils.clamp(this.cameraPitchOffset + deltaPitch, -0.22, 0.45);
    }
  }

  public setVirtualControl(key: 'gas' | 'brake' | 'action', pressed: boolean): void {
    this.virtualInput[key] = pressed;
  }

  public setFlightControl(dir: 'ascend' | 'descend', pressed: boolean): void {
    this.virtualInput[dir] = pressed;
  }

  public triggerJump(): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.isRidingFerris) return;
    if (this.currentVehicle) {
      if (this.currentVehicle.spec.kind === 'bmx') {
        const v = this.currentVehicle;
        const groundY = this.world.getSurfaceHeight(v.x, v.z);
        if (v.y <= groundY + 0.16) {
          v.vy = this.superBmxCheat ? 17.5 : 10.2;
          v.y = groundY + 0.18;
          gameAudio.playJump();
          this.spawnBurst(v.x, groundY + 0.25, v.z, this.superBmxCheat ? 14 : 6, 0x22c55e, 4.0);
        }
      }
      return;
    }
    if (this.funExtras?.getActiveRide()) {
      if (this.funExtras.triggerRideJump()) gameAudio.playJump();
      return;
    }
    if (this.isParachuting) {
      if (!this.parachuteOpen) {
        this.funExtras?.toggleWingsuit(false);
        this.parachuteOpen = true;
        this.playerVy = Math.max(this.playerVy, -4.8);
        if (this.activeRig.parachuteGroup) {
          this.activeRig.parachuteGroup.visible = true;
        }
        gameAudio.playJump();
        this.spawnBurst(this.playerX, this.playerY + 1.8, this.playerZ, 12, 0x22d3ee, 4.5);
        this.showBanner(
          'Parachute Deployed!',
          'Steer with WASD / Stick to glide across Vice City and land safely!',
          'neon',
        );
        this.emitHud();
      }
      return;
    }
    if (this.isSwimming) {
      if (!this.playerGrounded) return;
      this.playerVy = 6.6;
      this.playerGrounded = false;
      gameAudio.playJump();
      this.spawnBurst(this.playerX, 0.12, this.playerZ, 8, 0xe0f2fe, 3.2);
      return;
    }
    if (this.activeGta6Interior === 'iron_gym' && this.activeGymStation) {
      if (this.gymMiniGame && this.workoutTimer > 0) {
        this.triggerGymMiniGamePulse();
      } else {
        this.exitGymStation();
      }
      return;
    }
    if (this.salonChair) {
      this.exitSalonChair();
      return;
    }
    if (this.activeLadder) {
      const curY = this.ladderY;
      this.activeLadder = null;
      const gY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.playerY = Math.max(0, curY - gY);
      this.playerVy = 2.6;
      this.playerGrounded = this.playerY <= 0.05;
      this.emitHud();
      return;
    }
    if (this.isSitting) {
      this.isSitting = false;
      this.emitHud();
      return;
    }
    if (
      !this.playerGrounded ||
      this.vaultTimer > 0 ||
      this.playerRagdollTimer > 0 ||
      this.carriedNpc ||
      this.refuelState ||
      this.realismAnim?.doorAnim
    ) {
      return;
    }
    if (this.slideTimer > 0) this.slideTimer = 0;
    this.isInCover = false;

    // Parkour Vaulting & Ledge Climb Pull-Up (up to 2.25m, including state biomes)
    if (!this.activeInterior) {
      const fwdX = Math.sin(this.playerHeading);
      const fwdZ = Math.cos(this.playerHeading);
      const curGround = this.world.getSurfaceHeight(this.playerX, this.playerZ);
      const vaultCols = this.stateWorlds?.active ? this.stateWorlds.active.colliders : this.world.colliders;
      let vaultObstacleTop = 0;
      let vaultDist = 0;

      for (const d of [1.15, 1.55]) {
        const px = this.playerX + fwdX * d;
        const pz = this.playerZ + fwdZ * d;
        for (const c of vaultCols) {
          if (px >= c.minX - 0.35 && px <= c.maxX + 0.35 && pz >= c.minZ - 0.35 && pz <= c.maxZ + 0.35) {
            const boxTop = c.maxY ?? 2.4;
            const relTop = boxTop - curGround;
            if (relTop >= 0.42 && relTop <= 2.25) {
              vaultObstacleTop = Math.max(vaultObstacleTop, boxTop);
              vaultDist = d;
            } else if (relTop > 2.25) {
              vaultObstacleTop = -1;
              break;
            }
          }
        }
        if (vaultObstacleTop < 0) break;
      }

      if (vaultObstacleTop <= 0) {
        for (const veh of this.world.vehicles) {
          if (Math.abs(veh.speed) > 3.2 || Math.abs(veh.y - curGround) > 0.8) continue;
          if (veh.spec.kind === 'helicopter' || veh.spec.kind === 'fighter_jet' || veh.spec.kind === 'seaplane') continue;
          const distV = Math.hypot(this.playerX + fwdX * 1.4 - veh.x, this.playerZ + fwdZ * 1.4 - veh.z);
          if (distV < Math.max(veh.spec.width, veh.spec.length) * 0.56) {
            vaultObstacleTop = curGround + 1.15;
            vaultDist = 1.65;
            break;
          }
        }
      }

      if (vaultObstacleTop > 0 && vaultDist > 0) {
        const landDist = vaultDist + 1.55;
        const endX = this.playerX + fwdX * landDist;
        const endZ = this.playerZ + fwdZ * landDist;
        const endClear = this.resolveCollisions(endX, endZ, 0.52, vaultCols, true, curGround, true);
        if (Math.hypot(endClear.x - endX, endClear.z - endZ) < 0.45) {
          this.vaultTimer = 0.42;
          this.vaultStartX = this.playerX;
          this.vaultStartZ = this.playerZ;
          this.vaultEndX = endX;
          this.vaultEndZ = endZ;
          this.vaultBaseY = curGround;
          this.vaultPeakY = vaultObstacleTop + 0.32;
          gameAudio.playJump();
          this.spawnBurst(this.playerX + fwdX * 0.9, curGround + 0.45, this.playerZ + fwdZ * 0.9, 5, 0x38bdf8, 2.2);
          return;
        }
      }
    }

    this.playerVy = this.superJumpCheat ? 14.8 : 8.4;
    this.playerGrounded = false;
    gameAudio.playJump();
    this.spawnBurst(this.playerX, 0.2, this.playerZ, this.superJumpCheat ? 12 : 6, 0x22d3ee, this.superJumpCheat ? 4.2 : 2.5);
  }

  public honkHorn(): void {
    gameAudio.init();
    if (!this.currentVehicle) return;
    const v = this.currentVehicle;
    gameAudio.playHorn(v.spec.kind, v.hornStyle);
    this.lastHornX = v.x;
    this.lastHornZ = v.z;
    this.lastHornTimer = 2.8;
    this.stateWorlds?.active?.extras.notifyHorn(v.x, v.z);
    this.cityExtras?.scarePigeonsNear(v.x, v.z, 22);
    this.gta4World?.scatterBirdsAt(v.x, v.z, 28);
    const hornLines = [
      'Arre bhai side toh dekh ke chala!',
      'Oye! Horn baja diya toh kya road kharid li?',
      'Watch the paint, superstar!',
      'Chacha side ho jao, rocket aa raha hai!',
    ];
    let spoke = false;
    for (const npc of this.world.npcs) {
      if (npc.state === 'downed' || npc.state === 'fighting') continue;
      if (Math.hypot(npc.x - v.x, npc.z - v.z) < 12) {
        npc.pauseTimer = 0.6;
        if (npc.role === 'civilian') {
          npc.reactionState = 'startled';
          npc.reactionTimer = 1.4;
          if (!spoke && npc.chatterCooldown <= 0) {
            spoke = true;
            npc.chatterCooldown = 7;
            this.emitNpcChatter(
              npc.archetype === 'tourist' ? 'Beach Tourist' : 'Street Local',
              hornLines[Math.floor(Math.random() * hornLines.length)],
            );
          }
        }
      }
    }
  }

  private getTimeOfDayBand(): TimeOfDay {
    const h = this.gameTimeHours;
    if (h >= 5.0 && h < 8.5) return 'dawn';
    if (h >= 8.5 && h < 16.5) return 'day';
    if (h >= 16.5 && h < 19.5) return 'golden';
    return 'night';
  }

  private formatGameClock(): string {
    const wrapped = ((this.gameTimeHours % 24) + 24) % 24;
    const hrs = Math.floor(wrapped);
    const mins = Math.floor((wrapped - hrs) * 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  private updateDayNightLighting(): void {
    const h = ((this.gameTimeHours % 24) + 24) % 24;
    let kfA = DAY_NIGHT_KEYFRAMES[0];
    let kfB = DAY_NIGHT_KEYFRAMES[DAY_NIGHT_KEYFRAMES.length - 1];
    for (let i = 0; i < DAY_NIGHT_KEYFRAMES.length - 1; i++) {
      if (h >= DAY_NIGHT_KEYFRAMES[i].hour && h <= DAY_NIGHT_KEYFRAMES[i + 1].hour) {
        kfA = DAY_NIGHT_KEYFRAMES[i];
        kfB = DAY_NIGHT_KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, kfB.hour - kfA.hour);
    const rawT = THREE.MathUtils.clamp((h - kfA.hour) / span, 0, 1);
    const t = rawT * rawT * (3 - 2 * rawT);

    const overcastFactor = this.weather === 'storm' ? 0.62 : this.weather === 'rain' ? 0.36 : 0;
    const flashBoost = Math.min(1, this.lightningFlash * 0.72);

    _skyColor.setHex(kfA.skyHex).lerp(_skyColorB.setHex(kfB.skyHex), t);
    if (overcastFactor > 0) _skyColor.lerp(_stormSky, overcastFactor);
    if (flashBoost > 0) _skyColor.lerp(_flashSky, flashBoost * 0.55);

    _keyColor.setHex(kfA.keyColor).lerp(_keyColorB.setHex(kfB.keyColor), t);
    _hemiSky.setHex(kfA.hemiSky).lerp(_hemiSkyB.setHex(kfB.hemiSky), t);
    _hemiGround.setHex(kfA.hemiGround).lerp(_hemiGroundB.setHex(kfB.hemiGround), t);
    _rimColor.setHex(kfA.rimColor).lerp(_rimColorB.setHex(kfB.rimColor), t);

    const activeBiome = this.stateWorlds?.active;
    const isCruise =
      this.airportSystem?.getPhase() === 'cruising_clouds' ||
      this.railwaySystem?.getPhase() === 'cruising_tracks' ||
      Boolean(this.transitSystem?.isCruising());
    const dayWeight = h >= 6 && h <= 18.5 ? 0.84 : 0.22;
    if (isCruise) {
      _skyColor.lerp(this._biomeScratchCol.setHex(0x60a5fa), 0.78);
      _hemiSky.lerp(this._biomeScratchCol.setHex(0xe0f2fe), 0.75);
    } else if (activeBiome) {
      const atm = activeBiome.atmosphere;
      _skyColor.lerp(this._biomeScratchCol.setHex(atm.skyHex), dayWeight);
      _hemiSky.lerp(this._biomeScratchCol.setHex(atm.hemiSkyHex), dayWeight);
      _hemiGround.lerp(this._biomeScratchCol.setHex(atm.hemiGroundHex), dayWeight);
      _keyColor.lerp(this._biomeScratchCol.setHex(atm.sunTintHex), dayWeight * 0.65);
    }

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_skyColor);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      if (activeBiome && !isCruise) {
        this.scene.fog.color.copy(_skyColor).lerp(this._biomeScratchCol.setHex(activeBiome.atmosphere.fogHex), dayWeight * 0.5);
        this.scene.fog.density = activeBiome.atmosphere.fogDensity * 0.72;
      } else {
        this.scene.fog.color.copy(_skyColor);
        this.scene.fog.density = isCruise
          ? 0.0014
          : THREE.MathUtils.lerp(kfA.fogDensity, kfB.fogDensity, t) * (1 + overcastFactor * 0.35);
      }
    }

    const outdoorScale = this.activeInterior !== null ? 0 : 1;
    const hNight = h >= 19.5 || h < 5.5 ? 1 : 0;
    if (this.scene.environmentIntensity !== undefined) {
      const qualityEnvScale =
        this.graphicsQuality === 'ultra_8k' ? 1.0 : this.graphicsQuality === 'high' ? 0.85 : 0.65;
      const baseEnv = THREE.MathUtils.lerp(0.24, 0.145, hNight) * qualityEnvScale;
      this.scene.environmentIntensity =
        this.activeInterior !== null ? 0.08 : baseEnv + this.wetness * 0.16;
    }

    this.keyLight.color.copy(_keyColor);
    this.keyLight.intensity =
      (THREE.MathUtils.lerp(kfA.keyIntensity, kfB.keyIntensity, t) * (1 - overcastFactor * 0.45) +
        this.lightningFlash * 2.0) *
      outdoorScale;
    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGround);
    const rawHemi =
      THREE.MathUtils.lerp(kfA.hemiIntensity, kfB.hemiIntensity, t) * (1 - overcastFactor * 0.18) +
      this.lightningFlash * 0.5;
    this.hemiLight.intensity = (hNight ? Math.max(0.42, rawHemi) : rawHemi) * outdoorScale;
    this.rimLight.color.copy(_rimColor);
    this.rimLight.intensity = THREE.MathUtils.lerp(kfA.rimIntensity, kfB.rimIntensity, t) * outdoorScale;
    if (this.phase === 'title') {
      const isNight = h >= 19.6 || h < 5.2;
      const isDay = h >= 8.5 && h < 16.2;
      const isDawn = h >= 5.2 && h < 8.5;
      if (isNight) {
        this.keyLight.color.setHex(0x9fb8ff);
        this.keyLight.intensity = 1.18 * (1 - overcastFactor * 0.25);
        this.hemiLight.color.setHex(0x4f64a0);
        this.hemiLight.groundColor.setHex(0x2a1f1b);
        this.hemiLight.intensity = 0.88;
        this.rimLight.color.setHex(0xf5b851);
        this.rimLight.intensity = 0.92;
      } else if (isDay) {
        this.keyLight.color.setHex(0xfff5e4);
        this.keyLight.intensity = 2.05 * (1 - overcastFactor * 0.35);
        this.hemiLight.color.setHex(0x9ed0ff);
        this.hemiLight.groundColor.setHex(0x8a7560);
        this.hemiLight.intensity = 1.08;
        this.rimLight.color.setHex(0xfff1d6);
        this.rimLight.intensity = 0.62;
      } else if (isDawn) {
        this.keyLight.color.setHex(0xffc99e);
        this.keyLight.intensity = 1.85 * (1 - overcastFactor * 0.3);
        this.hemiLight.color.setHex(0xffd6c2);
        this.hemiLight.groundColor.setHex(0x5e443a);
        this.hemiLight.intensity = 1.0;
        this.rimLight.color.setHex(0xffb074);
        this.rimLight.intensity = 0.8;
      } else {
        this.keyLight.color.setHex(0xffd6a0);
        this.keyLight.intensity = 2.08 * (1 - overcastFactor * 0.28);
        this.hemiLight.color.setHex(0xffd1a3);
        this.hemiLight.groundColor.setHex(0x634838);
        this.hemiLight.intensity = 1.14;
        this.rimLight.color.setHex(0xffe2a8);
        this.rimLight.intensity = 0.96;
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.density = 0.00016;
      }
      if (this.scene.environment) {
        this.scene.environmentIntensity = Math.max(this.scene.environmentIntensity, 0.46);
      }
    }
    if (this.activeGta6Interior) {
      this.keyLight.intensity = Math.max(this.keyLight.intensity, 1.15);
      this.hemiLight.intensity = Math.max(this.hemiLight.intensity, 1.1);
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.density = 0.0006;
      }
    }

    const isDayArc = h >= 6.0 && h <= 18.5;
    if (isDayArc) {
      const sunFrac = (h - 6.0) / 12.5;
      const angle = sunFrac * Math.PI;
      this.sunOffsetX = Math.cos(angle) * 115;
      this.sunOffsetY = Math.max(24, Math.sin(angle) * 112);
      this.sunOffsetZ = -42 + sunFrac * 96;
    } else {
      const nightHours = h > 18.5 ? h - 18.5 : h + 5.5;
      const moonFrac = nightHours / 11.5;
      const angle = moonFrac * Math.PI;
      this.sunOffsetX = Math.cos(angle) * 70;
      this.sunOffsetY = Math.max(58, Math.sin(angle) * 100);
      this.sunOffsetZ = -46;
    }

    // Horizon Sun/Moon Celestial Disc
    this.world.celestialOrb.position.set(
      this.sunOffsetX * 2.1,
      Math.max(18, this.sunOffsetY * 0.92),
      this.sunOffsetZ - 145,
    );
    this.world.celestialOrb.visible =
      this.phase !== 'title' && this.weather !== 'storm' && this.activeInterior === null;
    this.world.celestialMat.color.setHex(
      isDayArc ? (h < 8 || h > 16.5 ? 0xfdba74 : 0xfff3c4) : 0xdbeafe,
    );
    const orbScale = isDayArc ? 1.15 : 0.85;
    this.world.celestialOrb.scale.setScalar(orbScale);

    const emissivePower = THREE.MathUtils.lerp(kfA.emissivePower, kfB.emissivePower, t);
    const bulbPower = THREE.MathUtils.lerp(kfA.bulbPower, kfB.bulbPower, t);
    const headlights = THREE.MathUtils.lerp(kfA.headlights, kfB.headlights, t);

    const weatherGlowBoost = this.weather === 'storm' ? 0.25 : this.weather === 'rain' ? 0.12 : 0;
    this.world.hotelEmissiveMat.emissiveIntensity = emissivePower + weatherGlowBoost * 0.4;
    this.world.glassTowerMat.emissiveIntensity = emissivePower + weatherGlowBoost * 0.35;
    this.world.storeBulbMat.emissiveIntensity = bulbPower + weatherGlowBoost * 0.35;
    this.world.streetLampMat.emissiveIntensity = bulbPower * 0.85 + weatherGlowBoost * 0.35;
    for (const v of this.world.vehicles) {
      const broken = v.wrecked || v.headlightBroken;
      const hlIntensity =
        broken || this.activeInterior !== null ? 0 : Math.max(headlights, this.wetness * 1.45);
      v.rig.headlightMat.emissiveIntensity = broken ? 0.06 : 0.9;
      if (v.rig.headlightBeamGroup && v.rig.headlightBeamMat) {
        const beamAlpha = broken ? 0 : THREE.MathUtils.clamp((hlIntensity / 3.8) * 0.1, 0, 0.1);
        v.rig.headlightBeamGroup.visible = beamAlpha > 0.012;
        v.rig.headlightBeamMat.opacity = beamAlpha;
      }
    }

    if (
      this.currentVehicle &&
      !this.currentVehicle.wrecked &&
      !this.currentVehicle.headlightBroken &&
      this.activeInterior === null
    ) {
      const cv = this.currentVehicle;
      const hlIntensity = Math.max(headlights, this.wetness * 1.45);
      const fwdX = Math.sin(cv.heading);
      const fwdZ = Math.cos(cv.heading);
      const frontDist = cv.spec.length * 0.45;
      this.playerHeadlightSpot.position.set(cv.x + fwdX * frontDist, cv.y + 0.72, cv.z + fwdZ * frontDist);
      this.playerHeadlightSpot.target.position.set(cv.x + fwdX * 18, cv.y + 0.12, cv.z + fwdZ * 18);
      this.playerHeadlightSpot.intensity = hlIntensity * 1.85;
    } else {
      this.playerHeadlightSpot.intensity = 0;
    }

    const nightWeight =
      h >= 19.5 || h < 5.5
        ? 1.0
        : h >= 17.0
          ? (h - 17.0) / 2.5
          : h < 8.0
            ? 1.0 - (h - 5.5) / 2.5
            : 0.08;
    const poolStrength =
      outdoorScale *
      Math.max(nightWeight, this.weather === 'storm' ? 0.55 : this.weather === 'rain' ? 0.35 : 0);
    const spots = this.world.nightLightSpots;
    if (poolStrength <= 0.02 || this.activeInterior !== null) {
      for (let i = 0; i < this.nightPoolLights.length; i++) {
        this.nightPoolLights[i].intensity = 0;
      }
    } else {
      const lpx = this.currentVehicle ? this.currentVehicle.x : this.playerX;
      const lpz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
      const maxLights = this.nightPoolLights.length;
      let count = 0;
      let maxSlotIdx = 0;
      let maxSlotD2 = -1;
      const maxRangeSq = 92 * 92;

      for (let i = 0; i < spots.length; i++) {
        const np = spots[i];
        const dx = np.x - lpx;
        const dz = np.z - lpz;
        const d2 = dx * dx + dz * dz;
        if (d2 > maxRangeSq) continue;
        if (count < maxLights) {
          this._topLightIdx[count] = i;
          this._topLightD2[count] = d2;
          if (d2 > maxSlotD2) {
            maxSlotD2 = d2;
            maxSlotIdx = count;
          }
          count++;
        } else if (d2 < maxSlotD2) {
          this._topLightIdx[maxSlotIdx] = i;
          this._topLightD2[maxSlotIdx] = d2;
          maxSlotD2 = -1;
          for (let k = 0; k < maxLights; k++) {
            if (this._topLightD2[k] > maxSlotD2) {
              maxSlotD2 = this._topLightD2[k];
              maxSlotIdx = k;
            }
          }
        }
      }
      for (let k = 0; k < maxLights; k++) {
        const pt = this.nightPoolLights[k];
        if (k >= count) {
          pt.intensity = 0;
          continue;
        }
        const np = spots[this._topLightIdx[k]];
        const d2 = this._topLightD2[k];
        const fade = d2 > 72 * 72 ? Math.max(0, 1 - (Math.sqrt(d2) - 72) / 20) : 1;
        pt.position.set(np.x, np.y, np.z);
        pt.color.setHex(np.colorHex);
        pt.distance = np.distance;
        pt.intensity = np.baseIntensity * poolStrength * fade;
      }
    }
    if (this.bloomPass) {
      this.bloomPass.strength = 0.14 + nightWeight * 0.12 + this.wetness * 0.04;
    }
  }

  private showBanner(
    speaker: string,
    subtitle: string,
    tone: 'sunset' | 'neon' | 'alert',
    titleOverride?: string,
  ): void {
    this.storyBanner = {
      speaker,
      title: titleOverride ?? speaker,
      subtitle,
      tone,
    };
    this.bannerTimer = 4.8;
  }

  private syncMissionBeacons(): void {
    if (this.activeMission) {
      this.world.missionBeaconGroup.visible = false;
      const wp = this.activeMission.def.waypoints[this.activeMission.step];
      const tx = this.customWaypoint ? this.customWaypoint.x : wp.x;
      const tz = this.customWaypoint ? this.customWaypoint.z : wp.z;
      this.world.waypointBeaconGroup.position.set(tx, this.world.getSurfaceHeight(tx, tz), tz);
      this.world.waypointBeaconGroup.visible = true;
    } else {
      if (this.customWaypoint) {
        this.world.waypointBeaconGroup.position.set(
          this.customWaypoint.x,
          this.world.getSurfaceHeight(this.customWaypoint.x, this.customWaypoint.z),
          this.customWaypoint.z,
        );
        this.world.waypointBeaconGroup.visible = true;
      } else {
        this.world.waypointBeaconGroup.visible = false;
      }
      const nextDef = this.world.chapters[this.nextChapterIndex % this.world.chapters.length];
      this.world.missionBeaconGroup.position.set(nextDef.startPos.x, 0, nextDef.startPos.z);
      this.world.missionBeaconGroup.visible = true;
    }
  }

  private findNearestDrivableVehicle(maxDist = 5.6): WorldVehicle | null {
    let best: WorldVehicle | null = null;
    let bestDist = maxDist * maxDist;
    for (const v of this.world.vehicles) {
      if (v.wrecked) continue;
      const dx = v.x - this.playerX;
      const dz = v.z - this.playerZ;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDist) {
        bestDist = d2;
        best = v;
      }
    }
    return best;
  }

  private findNearestInteractiveSpot(maxDist = 6.2): InteractiveSpot | null {
    if (this.activeGta6Interior) return null;
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const list = this.activeInterior
      ? this.world.interiorSpots[this.activeInterior]
      : this.stateWorlds?.active
        ? this.stateWorlds.active.spots
        : this.world.spots;
    let best: InteractiveSpot | null = null;
    let bestDist = maxDist * maxDist;
    for (const spot of list) {
      const dx = spot.x - px;
      const dz = spot.z - pz;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDist) {
        bestDist = d2;
        best = spot;
      }
    }
    return best;
  }

  private findAimTargetNpc(maxRange: number, coneCos: number): WorldNpc | null {
    const dirX = Math.sin(this.playerHeading);
    const dirZ = Math.cos(this.playerHeading);
    let best: WorldNpc | null = null;
    let bestScore = Infinity;

    for (const npc of this.world.npcs) {
      if (npc.state === 'downed' || npc.isAlly) continue;
      const dx = npc.x - this.playerX;
      const dz = npc.z - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist > maxRange || dist < 0.05) continue;
      const dot = (dx / dist) * dirX + (dz / dist) * dirZ;
      if (dot >= coneCos) {
        const score = dist * (1.4 - dot);
        if (score < bestScore) {
          bestScore = score;
          best = npc;
        }
      }
    }
    return best;
  }

  private findStealthTargetNpc(): WorldNpc | null {
    if (
      !this.isCrouching ||
      this.currentVehicle ||
      this.isSwimming ||
      this.isParachuting ||
      this.isRidingFerris ||
      this.isRidingMetro ||
      this.outcomeState
    ) {
      return null;
    }
    const fwdX = Math.sin(this.playerHeading);
    const fwdZ = Math.cos(this.playerHeading);
    let best: WorldNpc | null = null;
    let bestDist = 2.65;
    for (const npc of this.world.npcs) {
      if (npc.state === 'downed' || npc.state === 'fighting') continue;
      if (this.boxingState && npc.id === this.boxingState.npcId) continue;
      const dx = npc.x - this.playerX;
      const dz = npc.z - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist > bestDist || dist < 0.15) continue;
      const facingDot = (dx / dist) * fwdX + (dz / dist) * fwdZ;
      const npcFwdX = Math.sin(npc.heading);
      const npcFwdZ = Math.cos(npc.heading);
      const behindDot = fwdX * npcFwdX + fwdZ * npcFwdZ;
      if (facingDot > 0.35 && behindDot > 0.05) {
        bestDist = dist;
        best = npc;
      }
    }
    return best;
  }

  private spawnExplosiveProjectile(
    kind: 'grenade' | 'rpg' | 'stinger' | 'molotov',
    x: number,
    y: number,
    z: number,
    heading: number,
    targetVehicle?: WorldVehicle | null,
    targetChopper = false,
  ): void {
    const p = this.explosivePool[this.explosiveCursor];
    this.explosiveCursor = (this.explosiveCursor + 1) % this.explosivePool.length;
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.z = z;
    p.targetVehicle = targetVehicle ?? null;
    p.targetChopper = targetChopper;
    const isRocket = kind === 'rpg' || kind === 'stinger';
    const speed = kind === 'stinger' ? 46 : kind === 'rpg' ? 42 : kind === 'molotov' ? 18.5 : 16.5;
    p.vx = Math.sin(heading) * speed;
    p.vz = Math.cos(heading) * speed;
    p.vy = isRocket ? 0.6 : 6.4;
    p.fuse = isRocket ? 4.2 : kind === 'molotov' ? 2.4 : 1.55;
    const fm = p.mesh.userData.fragMesh as THREE.Mesh | undefined;
    const rm = p.mesh.userData.rocketMesh as THREE.Mesh | undefined;
    const mm = p.mesh.userData.molotovMesh as THREE.Mesh | undefined;
    if (fm) fm.visible = kind === 'grenade';
    if (rm) rm.visible = isRocket;
    if (mm) mm.visible = kind === 'molotov';
    p.mesh.position.set(x, y, z);
    p.mesh.rotation.set(0, heading, 0);
    p.mesh.visible = true;
  }

  public detonateStickyC4(): void {
    if (this.plantedC4.length === 0) return;
    gameAudio.init();
    const list = [...this.plantedC4];
    this.plantedC4 = [];
    for (const c4 of list) {
      this.scene.remove(c4.mesh);
      this.detonateAreaExplosion(c4.x, c4.y, c4.z, 11.5, 240, true);
    }
    this.showBanner('C4 DETONATED!', `${list.length} Sticky Charge${list.length > 1 ? 's' : ''} blown sky high!`, 'alert');
    this.emitHud();
  }

  private detonateAreaExplosion(
    x: number,
    y: number,
    z: number,
    radius: number,
    damage: number,
    byPlayer: boolean,
  ): void {
    gameAudio.playExplosion();
    gameAudio.playShockwaveBoom();
    this.trishul?.spawnShockwave(x, y, z, Math.max(0.9, radius / 8.5));
    this.nextGenRealism?.blastPropsAt(x, y, z, Math.max(7.5, radius * 1.15), 18);
    this.nextGenWorldFX?.spawnBlastCrater(x, z, Math.max(2.6, radius * 0.45));
    this.gunfireAlertTimer = Math.max(this.gunfireAlertTimer, 7.5);
    this.gta4World?.scatterBirdsAt(x, z, 42);
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const dPlayer = Math.hypot(px - x, pz - z);
    if (dPlayer < 60) {
      this.cameraShake = Math.max(this.cameraShake, Math.max(0.28, 1.25 - dPlayer * 0.018));
    }
    this.spawnBurst(x, y + 0.8, z, 22, 0xf97316, 10.5);
    this.spawnBurst(x, y + 1.4, z, 14, 0xfef08a, 7.8);
    this.spawnBurst(x, y + 2.0, z, 10, 0x334155, 5.2);

    if (dPlayer < radius * 1.15) {
      const pDist = Math.max(0.5, dPlayer);
      if (!this.currentVehicle) {
        const pushFactor = (1 - dPlayer / (radius * 1.15)) * 12;
        const kx = ((px - x) / pDist) * pushFactor;
        const kz = ((pz - z) / pDist) * pushFactor;
        this.playerVx += kx;
        this.playerVz += kz;
        if (pushFactor > 3.6) {
          this.playerRagdollTimer = Math.max(this.playerRagdollTimer, 1.35);
          this.playerRagdollVx = kx * 1.35;
          this.playerRagdollVz = kz * 1.35;
          this.playerRagdollSpin = (Math.random() > 0.5 ? 1 : -1) * 8.5;
        }
        if (this.playerGrounded && pushFactor > 4.5) {
          this.playerVy = Math.max(this.playerVy, 4.8);
          this.playerGrounded = false;
        }
      }
      if (dPlayer < radius * 0.72) {
        this.damagePlayer(Math.round((1 - dPlayer / (radius * 0.72)) * 42));
      }
    }
    for (const npc of this.world.npcs) {
      if (npc.state === 'downed' || npc.isAlly) continue;
      const nd = Math.hypot(npc.x - x, npc.z - z);
      if (nd < radius) {
        this.damageNpc(npc, damage * (1 - (nd / radius) * 0.4), Math.atan2(npc.x - x, npc.z - z), byPlayer, true);
      }
    }
    for (const v of this.world.vehicles) {
      if (v.wrecked) continue;
      const vd = Math.hypot(v.x - x, v.z - z);
      if (vd < radius * 1.25) {
        const safeVd = Math.max(0.8, vd);
        const blastShare = (1 - vd / (radius * 1.25)) / Math.sqrt(Math.max(0.45, v.spec.mass / 1200));
        const nx = (v.x - x) / safeVd;
        const nz = (v.z - z) / safeVd;
        if (v.spec.kind !== 'freight_train') {
          v.vx += nx * blastShare * 18;
          v.vz += nz * blastShare * 18;
          v.speed += (nx * Math.sin(v.heading) + nz * Math.cos(v.heading)) * blastShare * 14;
          v.vy = Math.max(v.vy, blastShare * 5.2);
          v.suspVy -= blastShare * 4.5;
          v.flipRoll += (Math.random() > 0.5 ? 1 : -1) * blastShare * 0.38;
        }
        if (vd < radius) {
          this.damageVehicle(v, damage * 0.72 * (1 - (vd / radius) * 0.45), byPlayer);
        }
      }
    }
    for (const prop of this.world.destructibleProps) {
      if (!prop.intact) continue;
      const pd = Math.hypot(prop.x - x, prop.z - z);
      if (pd < radius * 0.95) {
        const safePd = Math.max(0.6, pd);
        const imp = 16 * (1 - pd / (radius * 0.95));
        this.shatterDestructibleProp(
          prop,
          x,
          z,
          ((prop.x - x) / safePd) * imp,
          ((prop.z - z) / safePd) * imp,
          byPlayer,
        );
      }
    }
    for (const st of this.world.gasStations) {
      for (const pump of st.pumps) {
        if (!pump.intact) continue;
        if (Math.hypot(pump.x - x, pump.z - z) < radius * 0.85) {
          this.explodeGasPump(pump, byPlayer);
        }
      }
    }
    if (byPlayer && !this.weaponMods.suppressor) {
      this.raiseWanted(1);
    }
  }

  private explodeGasPump(
    pump: BuiltWorld['gasStations'][number]['pumps'][number],
    byPlayer: boolean,
  ): void {
    if (!pump.intact) return;
    pump.intact = false;
    pump.respawnTimer = 40;
    pump.mesh.visible = false;
    this.detonateAreaExplosion(pump.x, 1.0, pump.z, 11.5, 190, byPlayer);
    this.showBanner('RON Gas Pump Exploded!', 'Massive fuel fireball! Watch the blast wave!', 'alert');
  }

  private performPlayerAttack(): void {
    if (
      this.phase !== 'playing' ||
      this.workoutTimer > 0 ||
      this.isRidingFerris ||
      this.reloadTimer > 0 ||
      this.isSwimming ||
      this.isParachuting
    ) {
      return;
    }

    // Rhino Tank 120mm Cannon & Firetruck High-Pressure Water Cannon
    const inVehicle = this.currentVehicle !== null;
    if (inVehicle) {
      const veh = this.currentVehicle!;
      const kind = veh.spec.kind;
      if (kind === 'rhino') {
        if (this.tankCooldown > 0) return;
        this.tankCooldown = 1.1;
        this.fireCooldown = 0.35;
        const turretYaw = veh.heading + (veh.rig.mainRotor?.rotation.y ?? 0);
        const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(veh.x, veh.z);
        gameAudio.playTankCannon();
        this.cameraShake = Math.max(this.cameraShake, 0.48);
        this.gunfireAlertTimer = 3.0;
        const mx = veh.x + Math.sin(turretYaw) * 4.4;
        const mz = veh.z + Math.cos(turretYaw) * 4.4;
        this.spawnExplosiveProjectile('rpg', mx, floorY + 1.85, mz, turretYaw);
        this.spawnBurst(mx, floorY + 1.85, mz, 14, 0xfbbf24, 6.2);
        this.emitHud();
        return;
      }
      if (kind === 'firetruck') {
        this.fireCooldown = 0.09;
        const turretYaw = veh.heading;
        const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(veh.x, veh.z);
        gameAudio.playWaterSpray();
        const wx = veh.x + Math.sin(turretYaw) * 3.6;
        const wz = veh.z + Math.cos(turretYaw) * 3.6;
        const jetDirX = Math.sin(turretYaw);
        const jetDirZ = Math.cos(turretYaw);
        for (let step = 0; step < 3; step++) {
          this.spawnBurst(
            wx + jetDirX * (2.5 + step * 3.8),
            floorY + 2.2 - step * 0.25,
            wz + jetDirZ * (2.5 + step * 3.8),
            4,
            0xbae6fd,
            5.8,
          );
        }
        // High-Pressure Water Jet Physics: Extinguish Fires, Cool Cars, Ragdoll NPCs & Scatter Props
        const checkBeamHit = (tx: number, tz: number, beamRadius: number) => {
          const rx = tx - wx;
          const rz = tz - wz;
          const proj = rx * jetDirX + rz * jetDirZ;
          if (proj < -0.5 || proj > 16.5) return false;
          const perp = Math.abs(rx * jetDirZ - rz * jetDirX);
          return perp < beamRadius;
        };
        for (let fi = this.molotovFires.length - 1; fi >= 0; fi--) {
          const mf = this.molotovFires[fi];
          if (checkBeamHit(mf.x, mf.z, 4.2)) {
            this.spawnBurst(mf.x, mf.y + 0.6, mf.z, 12, 0xe2e8f0, 4.5);
            this.molotovFires.splice(fi, 1);
            this.cash += 75;
            this.pushPopup('Fire Extinguished! +$75', 'cyan');
          }
        }
        for (const otherV of this.world.vehicles) {
          if (otherV === veh || otherV.wrecked) continue;
          if (otherV.hp < otherV.maxHp * 0.65 && checkBeamHit(otherV.x, otherV.z, 3.6)) {
            otherV.hp = Math.min(otherV.maxHp, otherV.hp + 18);
            this.spawnBurst(otherV.x, otherV.y + 1.1, otherV.z, 5, 0xe0f2fe, 3.8);
          }
        }
        for (const npc of this.world.npcs) {
          if (npc.state === 'downed' || npc.isAlly) continue;
          if (checkBeamHit(npc.x, npc.z, 2.5)) {
            this.damageNpc(npc, 26, turretYaw, true, true);
          }
        }
        for (const prop of this.world.destructibleProps) {
          if (prop.intact && checkBeamHit(prop.x, prop.z, 2.4)) {
            this.shatterDestructibleProp(prop, veh.x, veh.z, jetDirX * 13, jetDirZ * 13, true);
          }
        }
        if (
          this.activeJob?.kind === 'firefighter' &&
          Math.hypot(veh.x - this.activeJob.targetX, veh.z - this.activeJob.targetZ) < 19
        ) {
          this.completeSideJobSuccess();
        }
        this.emitHud();
        return;
      }

      if (kind === 'fighter_jet') {
        if (this.tankCooldown > 0) return;
        this.tankCooldown = 0.55;
        this.fireCooldown = 0.25;
        const aimYaw = veh.heading;
        gameAudio.playRocketLaunch();
        this.cameraShake = Math.max(this.cameraShake, 0.28);
        this.gunfireAlertTimer = 3.0;
        const mx = veh.x + Math.sin(aimYaw) * 5.2;
        const mz = veh.z + Math.cos(aimYaw) * 5.2;
        this.spawnExplosiveProjectile('rpg', mx, Math.max(veh.y + 0.5, 1.5), mz, aimYaw);
        this.spawnBurst(mx, veh.y + 0.5, mz, 10, 0x38bdf8, 5.2);
        this.emitHud();
        return;
      }

      const canDriveBy =
        kind !== 'helicopter' &&
        kind !== 'seaplane' &&
        kind !== 'submarine' &&
        (this.equippedWeapon === 'pistol' ||
          this.equippedWeapon === 'katta' ||
          this.equippedWeapon === 'taser' ||
          this.equippedWeapon === 'smg' ||
          this.equippedWeapon === 'grenade' ||
          this.equippedWeapon === 'sticky_c4' ||
          this.equippedWeapon === 'molotov');
      if (!canDriveBy) return;
    }

    const w = this.getWeaponSpec(this.equippedWeapon);
    if (!w.unlocked) return;

    if (!w.isMelee) {
      if (w.ammo <= 0) {
        if (w.id === 'sticky_c4' && this.plantedC4.length > 0) {
          this.detonateStickyC4();
          return;
        }
        if (w.reserveAmmo > 0) {
          this.reloadWeapon();
        } else {
          this.showBanner('Out of Ammo', 'Visit Bhai Arms & Armor or pick up green Ammo Crates!', 'alert');
          this.firingHeld = false;
        }
        return;
      }
      w.ammo -= 1;
    }

    this.fireCooldown = w.fireRate;
    this.attackAnimTimer = Math.min(0.28, w.fireRate * 0.9);
    if (!w.isMelee && w.id !== 'grenade' && w.id !== 'sticky_c4' && w.id !== 'molotov') {
      this.recoilKick = 1;
    }

    const originX = inVehicle ? this.currentVehicle!.x : this.playerX;
    const originZ = inVehicle ? this.currentVehicle!.z : this.playerZ;
    let aimYaw = inVehicle
      ? Math.atan2(_camTarget.x - this.camera.position.x, _camTarget.z - this.camera.position.z)
      : this.isAiming
        ? Math.atan2(_camTarget.x - this.camera.position.x, _camTarget.z - this.camera.position.z)
        : this.playerHeading;

    const aimAssistNpc = this.findAimTargetNpc(w.range, w.isMelee ? 0.25 : 0.72);
    if (aimAssistNpc && !inVehicle) {
      aimYaw = Math.atan2(aimAssistNpc.x - this.playerX, aimAssistNpc.z - this.playerZ);
      this.playerHeading = aimYaw;
    } else if (this.isAiming && !inVehicle) {
      this.playerHeading = aimYaw;
    }

    if (w.isMelee) {
      const stealthTarget = this.findStealthTargetNpc();
      if (stealthTarget) {
        this.attackAnimTimer = 0.28;
        gameAudio.playStealthThud();
        this.damageNpc(stealthTarget, 999, aimYaw, true, false, true);
        this.respect += 35;
        this.spawnBurst(stealthTarget.x, 1.15, stealthTarget.z, 7, 0x22d3ee, 3.0);
        this.showBanner('SILENT STEALTH TAKEDOWN!', '+35 Respect · Zero gunfire noise!', 'neon');
        this.emitHud();
        return;
      }
      this.meleeComboStep = this.meleeComboResetTimer > 0 ? (this.meleeComboStep % 3) + 1 : 1;
      this.meleeComboResetTimer = 0.85;
      this.attackAnimTimer = 0.28;
      const comboMult = this.meleeComboStep === 3 ? 1.55 : this.meleeComboStep === 2 ? 1.2 : 1.0;
      if (this.meleeComboStep === 3 && this.playerGrounded && !this.isSwimming) {
        this.playerVy = 3.2;
        this.playerGrounded = false;
      }
      if (w.id === 'chainsaw') gameAudio.playChainsawBuzz();
      else if (w.id === 'katana') gameAudio.playKatanaSlash();
      else if (w.id === 'bat') gameAudio.playBatHit();
      else gameAudio.playPunch();
      const hitNpc = this.findAimTargetNpc(w.range, 0.2);
      if (hitNpc) {
        const dmg = Math.round((w.damage + (this.fitnessLevel - 1) * 7) * comboMult);
        this.damageNpc(hitNpc, dmg, aimYaw, true);
        if (w.id === 'chainsaw') {
          this.spawnBurst(hitNpc.x, 1.2, hitNpc.z, 8, 0xf97316, 4.2);
        } else if (this.meleeComboStep === 3) {
          this.spawnBurst(hitNpc.x, 1.35, hitNpc.z, 10, 0xfacc15, 4.6);
        }
      } else {
        this.spawnBurst(
          this.playerX + Math.sin(aimYaw) * 1.1,
          1.2,
          this.playerZ + Math.cos(aimYaw) * 1.1,
          this.meleeComboStep === 3 ? 7 : 4,
          w.id === 'chainsaw' ? 0xf97316 : w.id === 'katana' ? 0x22d3ee : this.meleeComboStep === 3 ? 0xfacc15 : 0xf8fafc,
          2.2,
        );
      }
    } else if (w.id === 'taser') {
      gameAudio.playTaser();
      const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(originX, originZ);
      for (let step = 1; step <= 4; step++) {
        this.spawnBurst(
          originX + Math.sin(aimYaw) * (step * 2.8),
          floorY + 1.25,
          originZ + Math.cos(aimYaw) * (step * 2.8),
          3,
          0x22d3ee,
          3.4,
        );
      }
      const target = this.findAimTargetNpc(w.range, 0.58);
      if (target) {
        target.stunnedTimer = 6.0;
        target.state = 'walking';
        target.reactionState = 'none';
        target.rig.group.rotation.x = -Math.PI / 2;
        target.rig.group.position.y = this.world.getSurfaceHeight(target.x, target.z) + 0.22;
        this.spawnBurst(target.x, 0.9, target.z, 12, 0x38bdf8, 5.2);
        this.showBanner('TASER SHOCK!', 'Target neutralized non-lethally for 6 seconds!', 'neon');
      }
    } else if (w.id === 'flamethrower') {
      gameAudio.playFlamethrower();
      this.gunfireAlertTimer = 1.4;
      const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(originX, originZ);
      const fwdX = Math.sin(aimYaw);
      const fwdZ = Math.cos(aimYaw);
      for (let s = 1; s <= 4; s++) {
        this.spawnBurst(
          originX + fwdX * (s * 2.5),
          floorY + 1.25,
          originZ + fwdZ * (s * 2.5),
          3,
          s % 2 === 0 ? 0xf97316 : 0xfacc15,
          4.2,
        );
      }
      for (const npc of this.world.npcs) {
        if (npc.state === 'downed') continue;
        const dx = npc.x - originX;
        const dz = npc.z - originZ;
        const d = Math.hypot(dx, dz);
        if (d < w.range && d > 0.2 && (dx / d) * fwdX + (dz / d) * fwdZ > 0.65) {
          this.damageNpc(npc, w.damage, aimYaw, true);
        }
      }
      for (const v of this.world.vehicles) {
        if (v === this.currentVehicle || v.wrecked) continue;
        const dx = v.x - originX;
        const dz = v.z - originZ;
        const d = Math.hypot(dx, dz);
        if (d < w.range && d > 0.2 && (dx / d) * fwdX + (dz / d) * fwdZ > 0.65) {
          this.damageVehicle(v, w.damage * 0.85, true);
        }
      }
      for (const prop of this.world.destructibleProps) {
        if (prop.intact && prop.kind === 'barrel' && Math.hypot(prop.x - originX, prop.z - originZ) < w.range) {
          this.explodeFuelBarrel(prop, true);
        }
      }
    } else if (w.id === 'sticky_c4') {
      gameAudio.playC4Beep();
      const dropX = THREE.MathUtils.clamp(originX + Math.sin(aimYaw) * 2.8, -168, 285);
      const dropZ = THREE.MathUtils.clamp(originZ + Math.cos(aimYaw) * 2.8, -142, 215);
      const dropY = (this.activeInterior ? -40 : this.world.getSurfaceHeight(dropX, dropZ)) + 0.14;
      const g = new THREE.Group();
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.12, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
      );
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      );
      led.position.y = 0.08;
      g.add(pack, led);
      g.position.set(dropX, dropY, dropZ);
      this.scene.add(g);
      this.plantedC4.push({ x: dropX, y: dropY, z: dropZ, mesh: g });
      this.showBanner('C4 Satchel Planted!', `Press [R] or BOOM button to detonate (${this.plantedC4.length} armed)`, 'neon');
    } else if (w.id === 'rpg' || w.id === 'grenade' || w.id === 'stinger' || w.id === 'molotov') {
      if (w.id === 'rpg' || w.id === 'stinger') {
        gameAudio.playRocketLaunch();
        this.cameraShake = Math.max(this.cameraShake, 0.34);
        this.gunfireAlertTimer = 2.0;
      } else {
        gameAudio.playJump();
      }
      const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(originX, originZ);
      let lockVeh: WorldVehicle | null = null;
      let lockChopper = false;
      if (w.id === 'stinger') {
        if (this.chopperActive && Math.hypot(this.chopperX - originX, this.chopperZ - originZ) < 115) {
          lockChopper = true;
        } else {
          let bestDist = 85;
          for (const v of this.world.vehicles) {
            if (v === this.currentVehicle || v.wrecked) continue;
            const d = Math.hypot(v.x - originX, v.z - originZ);
            if (d < bestDist) {
              bestDist = d;
              lockVeh = v;
            }
          }
        }
      }
      this.spawnExplosiveProjectile(
        w.id,
        originX + Math.sin(aimYaw) * 0.95,
        floorY + 1.45,
        originZ + Math.cos(aimYaw) * 0.95,
        aimYaw,
        lockVeh,
        lockChopper,
      );
    } else {
      const silenced =
        this.weaponMods.suppressor &&
        (w.id === 'pistol' || w.id === 'smg' || w.id === 'rifle' || w.id === 'sniper');
      if (!silenced) {
        this.gunfireAlertTimer = 1.6;
      }
      this.muzzleFlashTimer = silenced ? 0.03 : 0.06;
      this.cameraShake = Math.max(
        this.cameraShake,
        w.id === 'shotgun' || w.id === 'katta' || w.id === 'sniper'
          ? 0.26
          : w.id === 'minigun'
            ? 0.1
            : w.id === 'smg'
              ? 0.08
              : 0.12,
      );
      this.cameraPitchOffset = THREE.MathUtils.clamp(
        this.cameraPitchOffset + (w.id === 'shotgun' || w.id === 'katta' || w.id === 'sniper' ? 0.022 : 0.008),
        -0.22,
        0.45,
      );
      gameAudio.playGunshot(
        silenced
          ? 'suppressed'
          : w.id === 'katta'
            ? 'shotgun'
            : (w.id as 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'sniper' | 'minigun'),
      );

      const pellets = w.id === 'katta' ? 8 : w.id === 'shotgun' ? 5 : 1;
      const redDotTight = this.weaponMods.redDot ? 0.55 : 1.0;
      const spread =
        (w.id === 'katta'
          ? 0.22
          : w.id === 'shotgun'
            ? 0.14
            : w.id === 'smg'
              ? 0.048
              : w.id === 'minigun'
                ? 0.038
                : w.id === 'rifle'
                  ? 0.026
                  : w.id === 'sniper'
                    ? 0.002
                    : 0.018) * redDotTight;
      const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(originX, originZ);
      const startX = originX + Math.sin(aimYaw) * 0.85;
      const startY = floorY + (this.isCrouching ? 1.05 : 1.38);
      const startZ = originZ + Math.cos(aimYaw) * 0.85;
      const bSpeed = w.id === 'sniper' ? 128 : w.id === 'minigun' ? 92 : 82;
      const sharpMul = this.sharpshooterBonus ? 1.15 : 1.0;
      const skillMul = 1 + (this.skills.shooting / 100) * 0.25;
      const deadeyeMul = this.specialActiveTimer > 0 && this.protagonist === 'lucia' ? 1.65 : 1.0;
      this.careerStats.shotsFired += 1;
      this.cityExtras?.scarePigeonsNear(originX, originZ, 32);
      if (this.trishul) {
        const tracerLen = Math.min(w.range, 62);
        this.trishul.spawnTracer(
          startX,
          startY,
          startZ,
          startX + Math.sin(aimYaw) * tracerLen,
          startY,
          startZ + Math.cos(aimYaw) * tracerLen,
          w.id === 'sniper' ? 0x38bdf8 : 0xfef08a,
        );
        if (!this.activeInterior && !this.activeGta6Interior) {
          const isMainCity = !this.stateWorlds?.active && !this.customMapSystem?.isReplacingCity();
          const activeBiome = this.stateWorlds?.active?.biome ?? 'main';
          const alertRes = this.trishul.notifyPlayerShot(
            originX,
            originZ,
            isMainCity,
            activeBiome,
            (gx, gz) => this.world.getSurfaceHeight(gx, gz),
          );
          if (alertRes.triggered) {
            this.handleRedAlertTriggered(alertRes.zoneName, 'shot');
          }
        }
      }

      for (let p = 0; p < pellets; p++) {
        const yaw = aimYaw + (Math.random() - 0.5) * spread * 2;
        this.spawnBullet(
          startX,
          startY,
          startZ,
          yaw,
          bSpeed,
          (w.damage * sharpMul * skillMul * deadeyeMul) / pellets,
          true,
          w.range / bSpeed,
          0,
          this.isAiming || w.id === 'sniper',
        );
      }

      if (!inVehicle && this.dualWield && (w.id === 'pistol' || w.id === 'smg') && w.ammo > 0) {
        w.ammo -= 1;
        const leftYaw = aimYaw + (Math.random() - 0.5) * spread * 1.8;
        const offX = -Math.cos(aimYaw) * 0.24;
        const offZ = Math.sin(aimYaw) * 0.24;
        this.spawnBullet(
          startX + offX,
          startY,
          startZ + offZ,
          leftYaw,
          bSpeed,
          w.damage * sharpMul * 0.9,
          true,
          w.range / bSpeed,
          0,
          this.isAiming,
        );
        this.spawnBurst(startX + offX, startY, startZ + offZ, silenced ? 2 : 3, 0xfef08a, 2.8);
      }

      this.spawnShellCasing(
        originX + Math.sin(aimYaw) * 0.35,
        floorY + 1.32,
        originZ + Math.cos(aimYaw) * 0.35,
        aimYaw,
      );
      this.spawnBurst(startX, startY, startZ, silenced ? 2 : 4, 0xfef08a, 3.0);
      this.nextGenRealism?.triggerWeaponShot(startX, startY, startZ, aimYaw, silenced);
      this.gta4World?.scatterBirdsAt(startX, startZ, 34);
      gameAudio.playCityGunEcho(silenced);
      gameAudio.playShellClink();
    }
    this.emitHud();
  }

  private spawnShellCasing(x: number, y: number, z: number, heading: number): void {
    const sh = this.shellPool[this.shellCursor];
    this.shellCursor = (this.shellCursor + 1) % this.shellPool.length;
    const rightX = -Math.cos(heading);
    const rightZ = Math.sin(heading);
    sh.active = true;
    sh.x = x + rightX * 0.24;
    sh.y = y;
    sh.z = z + rightZ * 0.24;
    sh.vx = rightX * (2.2 + Math.random() * 1.4) - Math.sin(heading) * 0.6;
    sh.vy = 2.5 + Math.random() * 1.3;
    sh.vz = rightZ * (2.2 + Math.random() * 1.4) - Math.cos(heading) * 0.6;
    sh.rx = Math.random() * Math.PI;
    sh.ry = Math.random() * Math.PI;
    sh.life = 1.65;
  }

  private spawnBullet(
    x: number,
    y: number,
    z: number,
    heading: number,
    speed: number,
    damage: number,
    fromPlayer: boolean,
    maxLife = 0.65,
    vy = 0,
    canHeadshot = false,
  ): void {
    const b = this.bulletPool[this.bulletCursor];
    this.bulletCursor = (this.bulletCursor + 1) % this.bulletPool.length;
    b.active = true;
    b.x = x;
    b.y = y;
    b.z = z;
    const horizSpeed = vy !== 0 ? Math.sqrt(Math.max(1, speed * speed - vy * vy)) : speed;
    b.vx = Math.sin(heading) * horizSpeed;
    b.vy = vy;
    b.vz = Math.cos(heading) * horizSpeed;
    b.life = 0;
    b.maxLife = maxLife;
    b.fromPlayer = fromPlayer;
    b.damage = damage;
    b.canHeadshot = canHeadshot;
  }

  private spawnDynamicLoot(
    kind: 'cash' | 'ammo' | 'medkit' | 'vest',
    x: number,
    z: number,
    amount: number,
  ): void {
    const mesh = createLootPickupMesh(kind);
    mesh.position.set(x, 0.7, z);
    this.scene.add(mesh);
    this.dynamicLootCounter += 1;
    this.world.lootDrops.push({
      id: `dyn_loot_${this.dynamicLootCounter}`,
      kind,
      x,
      z,
      amount,
      collected: false,
      mesh,
    });
  }

  private damageNpc(
    npc: WorldNpc,
    damage: number,
    hitHeading: number,
    byPlayer: boolean,
    hitByVehicle = false,
    silentStealth = false,
  ): void {
    if (npc.state === 'downed') return;
    npc.hp -= damage;
    npc.x = THREE.MathUtils.clamp(npc.x + Math.sin(hitHeading) * 0.55, -270, 290);
    npc.z = THREE.MathUtils.clamp(npc.z + Math.cos(hitHeading) * 0.55, -210, 220);
    npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
    npc.rig.bodyPivot.scale.set(1.14, 0.88, 1.14);

    if (!silentStealth) {
      this.spawnBurst(npc.x, 1.25, npc.z, 9, 0xf43f5e, 4.8);
      gameAudio.playImpact(0.7);
      if (byPlayer && npc.role === 'civilian') {
        const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
        const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
        this.gta6World?.notifyCrime(
          px,
          pz,
          this.wantedStars,
          this.world.npcs,
          !this.stateWorlds?.active,
          this.activeInterior !== null || this.activeGta6Interior !== null,
        );
      }
    }

    if (npc.hp <= 0) {
      npc.hp = 0;
      npc.state = 'downed';
      npc.downedTimer = npc.missionEnemy ? 9999 : 18;
      if (npc.rig.umbrellaGroup) npc.rig.umbrellaGroup.visible = false;
      if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;

      if (!silentStealth && (hitByVehicle || damage >= 65)) {
        const launchSpd = hitByVehicle ? 12.5 + Math.random() * 5.5 : 7.5 + Math.random() * 3.5;
        npc.ragdollActive = true;
        npc.ragdollY = 0.48;
        npc.ragdollVx = Math.sin(hitHeading) * launchSpd;
        npc.ragdollVz = Math.cos(hitHeading) * launchSpd;
        npc.ragdollVy = hitByVehicle ? 8.2 + Math.random() * 4.4 : 5.2 + Math.random() * 2.8;
        npc.ragdollSpinX = (Math.random() > 0.5 ? 1 : -1) * (9 + Math.random() * 6);
        npc.ragdollSpinZ = (Math.random() - 0.5) * 11;
      } else {
        npc.ragdollActive = false;
        npc.rig.group.rotation.x = -Math.PI / 2;
        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z) + 0.22, npc.z);
      }
      npc.rig.shadow.visible = false;

      if (byPlayer) {
        if (this.boxingState && npc.id === this.boxingState.npcId) {
          const won = this.boxingState;
          this.boxingState = null;
          this.boxingTier = Math.min(3, this.boxingTier + 1);
          this.cash += won.prize;
          this.respect += 120;
          npc.downedTimer = 4;
          gameAudio.playBoxingBell();
          gameAudio.playMissionComplete();
          this.spawnBurst(npc.x, 1.8, npc.z, 22, 0xfacc15, 6.2);
          this.pushSocialPost(
            this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
            this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
            `KO'd ${won.fighterName} inside the Chor Bazaar Fight Ring for $${won.prize.toLocaleString()}! Who wants Round ${this.boxingTier}?`,
            'KNOCKOUT CHAMPION',
            260,
          );
          this.showBanner(
            `KNOCKOUT! ROUND ${won.tier} WON!`,
            `Defeated ${won.fighterName} · +$${won.prize.toLocaleString()} Prize · +120 Respect!`,
            'sunset',
          );
          this.saveCareer();
          this.emitHud();
          return;
        }

        this.kills += 1;
        this.respect += npc.role === 'gang' ? 40 : 10;
        this.specialMeter = Math.min(100, this.specialMeter + 12);
        this.skills.shooting = Math.min(100, Number((this.skills.shooting + 0.65).toFixed(1)));
        if (this.getWeaponSpec(this.equippedWeapon).isMelee) {
          this.skills.strength = Math.min(100, Number((this.skills.strength + 0.9).toFixed(1)));
        }
        this.pushPopup(npc.role === 'gang' ? '+40 Respect · Takedown' : '+10 Respect', 'respect');
        if (
          this.activeWorldEvent &&
          (this.activeWorldEvent.kind === 'turf_raid' || this.activeWorldEvent.kind === 'armored_van') &&
          npc.role === 'gang'
        ) {
          this.activeWorldEvent.progress += 1;
        }
        this.checkAchievements();
        if (this.vigilanteNpcId === npc.id && this.activeJob?.kind === 'vigilante') {
          this.vigilanteNpcId = null;
          this.completeSideJobSuccess();
        }
        let triggerDramaticKill = false;
        if (this.sniperContractState && npc.id === this.sniperContractState.targetNpcId) {
          triggerDramaticKill = true;
          const sc = this.sniperContractState;
          this.sniperContractState = null;
          const distShot = Math.hypot((this.currentVehicle ? this.currentVehicle.x : this.playerX) - npc.x, (this.currentVehicle ? this.currentVehicle.z : this.playerZ) - npc.z);
          const gotBonus = this.equippedWeapon === 'sniper' || distShot >= 32;
          const payout = sc.rewardCash + (gotBonus ? sc.sniperBonus : 0);
          this.cash += payout;
          this.respect += 190;
          gameAudio.playMissionComplete();
          this.spawnBurst(npc.x, 1.5, npc.z, 20, 0x38bdf8, 6.2);
          this.showBanner(
            'CONTRACT TARGET ELIMINATED!',
            `${sc.targetName} neutralized! +$${payout.toLocaleString()}${gotBonus ? ' (Incl. Long-Shot Sniper Bonus!)' : ''} & +190 Respect!`,
            'neon',
          );
          this.saveCareer();
        }
        if (this.bossAmbushState && npc.id === this.bossAmbushState.bossNpcId) {
          triggerDramaticKill = true;
          this.bossAmbushState = null;
          this.cash += 1500;
          this.respect += 140;
          gameAudio.playCasinoWin();
          this.spawnBurst(npc.x, 1.5, npc.z, 22, 0xfacc15, 6.4);
          this.showBanner('RIVAL GANG BOSS DEFEATED!', 'Ambush crushed! +$1,500 Bounty & +140 Respect!', 'sunset');
          this.saveCareer();
        }
        if (!triggerDramaticKill && npc.missionEnemy) {
          let remaining = 0;
          for (let mi = 0; mi < this.world.npcs.length; mi++) {
            if (this.world.npcs[mi].missionEnemy && this.world.npcs[mi].state !== 'downed') remaining += 1;
          }
          if (remaining === 0) triggerDramaticKill = true;
        }
        if (
          !triggerDramaticKill &&
          !hitByVehicle &&
          !this.currentVehicle &&
          (this.equippedWeapon === 'sniper' ||
            (this.getWeaponSpec(this.equippedWeapon).isMelee && this.meleeComboStep >= 2))
        ) {
          triggerDramaticKill = true;
        }
        if (triggerDramaticKill && !this.outcomeState && !this.cityExtras?.isDroneActive()) {
          this.killCam = {
            timer: 1.05,
            duration: 1.05,
            x: npc.x,
            y: this.world.getSurfaceHeight(npc.x, npc.z) + 1.15,
            z: npc.z,
            yaw: hitHeading + 0.9,
          };
          this.slowMoTimer = Math.max(this.slowMoTimer, 1.05);
        }
        if (this.activeRampage) {
          this.activeRampage.kills += 1;
          if (this.activeRampage.kills >= this.activeRampage.targetKills) {
            const doneRp = this.world.rampages.find((r) => r.id === this.activeRampage?.id);
            if (doneRp) {
              doneRp.completed = true;
              doneRp.active = false;
            }
            const title = this.activeRampage.name;
            this.activeRampage = null;
            this.cash += 2500;
            this.respect += 250;
            gameAudio.playMissionComplete();
            this.spawnBurst(npc.x, 1.5, npc.z, 20, 0xfacc15, 6.2);
            this.showBanner('RAMPAGE PASSED!', `${title} Cleared! +$2,500 · +250 Respect!`, 'neon');
            this.saveCareer();
          }
        }
        if (npc.missionEnemy) {
          this.adjustHonour(3);
          this.slowMoTimer = Math.max(this.slowMoTimer, 0.36);
        } else if (npc.role === 'civilian') {
          this.adjustHonour(-10);
        } else if (npc.role === 'gang') {
          this.adjustHonour(1);
        }
        if (!silentStealth) {
          if (npc.role === 'police') this.raiseWanted(2);
          else if (npc.role === 'civilian') this.raiseWanted(1);
          else if (Math.random() < 0.35) this.raiseWanted(1);
        }

        const roll = Math.random();
        if (roll < 0.55) {
          this.spawnDynamicLoot('cash', npc.x + 0.4, npc.z, 150 + Math.floor(Math.random() * 200));
        } else if (roll < 0.85) {
          this.spawnDynamicLoot('ammo', npc.x + 0.4, npc.z, 16);
        } else {
          this.spawnDynamicLoot('medkit', npc.x + 0.4, npc.z, 1);
        }
      }
      this.emitHud();
    } else if (byPlayer) {
      if (npc.role === 'civilian') {
        npc.state = 'fleeing';
        npc.pauseTimer = 0;
      } else {
        npc.state = 'fighting';
        npc.pauseTimer = 0;
      }
      if (!silentStealth && npc.role === 'police') this.raiseWanted(1);
    }
  }

  private triggerOutcome(kind: 'wasted' | 'busted', subtitle: string): void {
    if (this.outcomeState || this.phase !== 'playing') return;
    this.outcomeState = { kind, timer: 2.4, subtitle };
    this.heldKeys.clear();
    this.firingHeld = false;
    this.isAiming = false;
    this.robberyActive = null;
    this.trishul?.clearRedAlert();
    this.cityExtras?.cancelAllActivities();
    this.openTrunkVehicle = null;
    this.killCam = null;
    if (this.isRidingMetro) {
      this.isRidingMetro = false;
      this.metroRideTimer = 0;
    }
    if (this.currentVehicle) {
      this.currentVehicle.speed *= 0.25;
    }
    gameAudio.updateDrivingAudio(false, 0, false);
    gameAudio.playOutcomeSting(kind === 'busted');
    this.emitHud();
  }

  private finalizeOutcomeRespawn(): void {
    const out = this.outcomeState;
    if (!out) return;
    const isBusted = out.kind === 'busted';
    this.outcomeState = null;

    this.health = this.maxHealth;
    this.stamina = 100;
    this.wantedStars = 0;
    this.wantedCooldown = 0;
    this.cash = Math.max(0, this.cash - (isBusted ? 500 : 250));
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    if (this.activeMission) {
      this.lastFailedChapterId = this.activeMission.def.id;
      this.activeMission = null;
      this.clearMissionEnemies();
      this.syncMissionBeacons();
    }
    if (this.boxingState) {
      const bNpc = this.world.npcs.find((n) => n.id === this.boxingState?.npcId);
      if (bNpc) {
        bNpc.state = 'downed';
        bNpc.downedTimer = 2;
      }
      this.boxingState = null;
    }
    this.activeInterior = null;
    this.isSwimming = false;
    this.isParachuting = false;
    this.parachuteOpen = false;
    if (this.activeRig.parachuteGroup) this.activeRig.parachuteGroup.visible = false;
    if (this.activeRace) {
      this.activeRace = null;
      this.world.raceBeaconGroup.visible = false;
      for (const r of this.world.raceRivals) r.rig.group.visible = false;
    }
    if (this.activeBoatRace) {
      this.activeBoatRace = null;
      this.world.boatRaceBeaconGroup.visible = false;
    }
    this.shootingRangeState = null;
    this.danceMiniGame = null;
    this.weaponWheelOpen = false;
    this.skySwitchTransition = null;
    this.vehiclePuncturedTimer = 0;
    this.bikeEjectTimer = 0;
    this.playerRagdollTimer = 0;
    this.vaultTimer = 0;
    this.slideTimer = 0;
    this.activeLadder = null;
    this.mantleDeck = null;
    this.smoothHeadYaw = 0;
    this.charWetness = 0;
    this.mudLevel = 0;
    this.isRidingFerris = false;
    this.ferrisRideTimer = 0;
    this.isRidingGondola = false;
    this.isRidingMetro = false;
    this.metroRideTimer = 0;
    this.vehicleAirTime = 0;
    this.radioStation = 'off';
    gameAudio.setRadioStation('off');
    if (this.stateWorlds?.active) {
      const anc = this.stateWorlds.active.anchor;
      this.playerX = anc.arrivalSpawnX;
      this.playerZ = anc.arrivalSpawnZ;
      this.playerHeading = anc.arrivalHeading;
    } else if (isBusted) {
      this.playerX = -12;
      this.playerZ = -26;
      this.playerHeading = 0;
    } else {
      this.playerX = -46;
      this.playerZ = 19;
      this.playerHeading = 0;
    }
    this.playerY = 0;
    this.activeRig.group.visible = true;
    this.activeRig.shadow.visible = true;
    this.activeRig.shadow.position.y = 0.03;
    this.activeRig.bodyPivot.rotation.set(0, 0, 0);
    this.activeRig.group.position.set(this.playerX, 0, this.playerZ);
    this.showBanner(
      isBusted ? 'Released on Leonida Bail' : 'Knocked Out — City Medical',
      isBusted
        ? 'Paid $500 Police Bail — stay sharp when wanted heat rises!'
        : 'Dr. Verma patched you up ($250 bill). Watch enemy crossfire!',
      'alert',
    );
    this.emitHud();
  }

  private damagePlayer(amount: number, sourceX?: number, sourceZ?: number): void {
    if (this.phase !== 'playing' || this.outcomeState) return;
    if (this.dodgeTimer > 0.08) return;
    if (this.isInCover && !this.isAiming && !this.firingHeld) {
      amount *= 0.65;
    }
    let remaining = amount;
    if (this.armor > 0) {
      const absorbed = Math.min(this.armor, remaining * 0.72);
      this.armor = Math.max(0, this.armor - absorbed);
      remaining -= absorbed;
    }
    this.health = Math.max(0, this.health - remaining);
    this.cameraShake = Math.max(this.cameraShake, 0.32);
    this.hitFlashTimer = 0.28;
    if (!this.currentVehicle && !this.isSwimming) {
      this.characterGTA4.triggerHitImpulse(
        this.playerHeading,
        sourceX,
        sourceZ,
        this.playerX,
        this.playerZ,
        Math.min(1.8, Math.max(0.55, amount / 14)),
      );
    }
    if (!this.currentVehicle && amount >= 22 && this.playerRagdollTimer <= 0 && !this.isSwimming) {
      this.playerRagdollTimer = 1.15;
      const dx = sourceX !== undefined ? this.playerX - sourceX : -Math.sin(this.playerHeading);
      const dz = sourceZ !== undefined ? this.playerZ - sourceZ : -Math.cos(this.playerHeading);
      const dLen = Math.hypot(dx, dz) || 1;
      this.playerRagdollVx = (dx / dLen) * 8.5;
      this.playerRagdollVz = (dz / dLen) * 8.5;
      this.playerRagdollSpin = (Math.random() > 0.5 ? 1 : -1) * 7.2;
      this.playerVy = Math.max(this.playerVy, 3.6);
      this.playerGrounded = false;
    }
    if (sourceX !== undefined && sourceZ !== undefined) {
      const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
      const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
      const worldAngle = Math.atan2(sourceX - px, sourceZ - pz);
      const camYaw = Math.atan2(_camTarget.x - this.camera.position.x, _camTarget.z - this.camera.position.z);
      this.damageIndicator = {
        angleRad: worldAngle - camYaw,
        intensity: Math.min(1, Math.max(0.35, amount / 24)),
        timer: 1.25,
      };
    } else if (!this.damageIndicator) {
      this.damageIndicator = { angleRad: Math.PI, intensity: 0.65, timer: 0.9 };
    }
    gameAudio.playImpact(0.65);

    if (this.health <= 0) {
      this.triggerOutcome('wasted', 'Critical trauma — Airlifted to City Medical (-$250)');
    }
  }

  private explodeFuelBarrel(
    prop: BuiltWorld['destructibleProps'][number],
    byPlayer: boolean,
  ): void {
    if (!prop.intact) return;
    prop.intact = false;
    prop.respawnTimer = 32;
    prop.mesh.visible = false;
    this.detonateAreaExplosion(prop.x, 0.9, prop.z, 9.5, 175, byPlayer);
  }

  private damageVehicle(v: WorldVehicle, amount: number, byPlayer = false): void {
    if (v.wrecked || amount <= 0) return;
    const armorFactor = v.spec.kind === 'mafia_suv' && v === this.currentVehicle ? 0.32 : 1.0;
    const finalDmg = amount * armorFactor;
    const prevRatio = v.hp / v.maxHp;
    v.hp = Math.max(0, v.hp - finalDmg);
    const newRatio = v.hp / v.maxHp;

    v.suspVy -= Math.min(3.8, finalDmg * 0.085);
    v.deformPitch = Math.min(0.085, v.deformPitch + finalDmg * 0.0014);
    if (finalDmg >= 7.5) {
      const glassPieces = newRatio < 0.7 ? 5 : 2;
      this.nextGenRealism?.spawnCrashDebris(
        v.x + Math.sin(v.heading) * (v.spec.length * 0.35),
        v.y + 0.55,
        v.z + Math.cos(v.heading) * (v.spec.length * 0.35),
        Math.min(14, Math.round(finalDmg * 0.45) + 4),
        v.vx,
        v.vz,
        glassPieces,
      );
      if (finalDmg >= 14) {
        this.nextGenWorldFX?.detachVehiclePart(v.x, v.y, v.z, v.vx, v.vz, false);
        gameAudio.playMetalCrunch(Math.min(1, finalDmg / 28));
      }
      if (finalDmg >= 12) {
        gameAudio.playGlassShatter(Math.min(1, finalDmg / 26));
      }
      if (v === this.currentVehicle && finalDmg >= 20 && Math.abs(v.speed) > 18) {
        this.cameraShake = Math.max(this.cameraShake, 0.72);
        v.steerAngle += (Math.random() > 0.5 ? 1 : -1) * 0.28;
        this.damagePlayer(Math.min(18, finalDmg * 0.36), v.x + Math.sin(v.heading) * 3, v.z + Math.cos(v.heading) * 3);
      }
    }
    if (newRatio < 0.42) {
      v.headlightBroken = true;
    }

    if (byPlayer && v.isPatrol) {
      this.raiseWanted(1);
    }
    if (v === this.currentVehicle && prevRatio >= 0.32 && newRatio < 0.32 && newRatio > 0) {
      this.showBanner('Engine On Fire!', 'Bail out (Press F) or hit RON Gas / Mod Garage!', 'alert');
    }
    if (v.hp <= 0) {
      this.explodeVehicle(v, byPlayer);
    }
  }

  private explodeVehicle(v: WorldVehicle, byPlayer = false): void {
    if (v.wrecked) return;
    // Mark wrecked before chain-blast checks so recursive blasts cannot loop
    v.wrecked = true;
    v.hp = 0;
    v.wreckTimer = 18;
    v.speed = 0;
    v.vx = 0;
    v.vz = 0;
    v.isTraffic = false;
    v.rig.paintMat.color.setHex(0x1f2937);
    if (v.rig.neonStrip) {
      v.rig.neonStrip.visible = false;
    }
    if (v.rig.headlightBeamGroup) {
      v.rig.headlightBeamGroup.visible = false;
    }
    if (v === this.currentVehicle) {
      this.playerHeadlightSpot.intensity = 0;
    }

    gameAudio.playExplosion();
    gameAudio.playShockwaveBoom();
    this.trishul?.spawnShockwave(v.x, v.y + 0.3, v.z, 1.35);
    this.nextGenRealism?.blastPropsAt(v.x, v.y + 0.35, v.z, 11.5, 22);
    this.nextGenWorldFX?.spawnBlastCrater(v.x, v.z, 4.2);
    this.nextGenWorldFX?.detachVehiclePart(v.x, v.y, v.z, v.vx, v.vz, true);
    this.gunfireAlertTimer = Math.max(this.gunfireAlertTimer, 8.0);
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const distToPlayer = Math.hypot(v.x - px, v.z - pz);
    if (distToPlayer < 52) {
      this.cameraShake = Math.max(this.cameraShake, Math.max(0.25, 1.15 - distToPlayer * 0.02));
    }

    this.spawnBurst(v.x, v.y + 1.0, v.z, 20, 0xf97316, 9.5);
    this.spawnBurst(v.x, v.y + 1.5, v.z, 12, 0xfef08a, 7.2);
    this.spawnBurst(v.x, v.y + 2.0, v.z, 10, 0x334155, 5.2);

    if (this.currentVehicle === v) {
      this.toggleEnterExitVehicle();
      this.showBanner('Vehicle Exploded!', 'Ejected from burning wreck!', 'alert');
      this.damagePlayer(45);
    } else if (distToPlayer < 8.5) {
      this.damagePlayer(Math.round((1 - distToPlayer / 8.5) * 38));
    }

    for (const npc of this.world.npcs) {
      if (npc.state === 'downed') continue;
      const nd = Math.hypot(npc.x - v.x, npc.z - v.z);
      if (nd < 8.5) {
        this.damageNpc(npc, 130, Math.atan2(npc.x - v.x, npc.z - v.z), byPlayer);
      }
    }

    for (const other of this.world.vehicles) {
      if (other === v || other.wrecked) continue;
      const od = Math.hypot(other.x - v.x, other.z - v.z);
      if (od < 7.5) {
        this.damageVehicle(other, (1 - od / 7.5) * 90, byPlayer);
      }
    }

    if (byPlayer) {
      this.raiseWanted(1);
    }
  }

  public pushSocialPost(
    author: string,
    handle: string,
    caption: string,
    tag: string,
    followerGain: number,
  ): void {
    this.followers += followerGain;
    const post: SocialPost = {
      id: `post_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      author,
      handle,
      caption,
      likes: 350 + Math.floor(Math.random() * 4800),
      tag,
      timeStr: this.formatGameClock(),
    };
    this.socialFeed = [post, ...this.socialFeed].slice(0, 12);
  }

  public postPlayerSocialReel(): void {
    gameAudio.init();
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const dist = this.world.getDistrictAt(px, pz);
    const whoName = this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair';
    const handle = this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya';
    const gain = 120 + Math.floor(Math.random() * 180);
    const caption = this.currentVehicle
      ? `Cruising through ${dist} in my ${this.currentVehicle.spec.name}! Leonida doesn't sleep.`
      : this.isSwimming
        ? `Diving deep in ${dist} — spotting sharks and coral reefs!`
        : `Checking in live from ${dist}! Vice City energy on 100.`;
    this.pushSocialPost(whoName, handle, caption, 'LIVE CHECK-IN', gain);
    this.respect += 15;
    gameAudio.playStashPickup();
    this.showBanner('Posted to Leonida Reels!', `+${gain} New Followers · +15 Respect!`, 'neon');
    this.emitHud();
  }

  private findNearestZipline(maxDist = 4.6): { line: WorldZipline; reverse: boolean } | null {
    if (this.currentVehicle || this.activeInterior !== null || this.isRidingFerris || this.activeZipline) {
      return null;
    }
    let best: { line: WorldZipline; reverse: boolean } | null = null;
    let bestD = maxDist;
    for (const zl of this.world.ziplines) {
      const d1 = Math.hypot(this.playerX - zl.x1, this.playerZ - zl.z1);
      if (d1 < bestD) {
        bestD = d1;
        best = { line: zl, reverse: false };
      }
      const d2 = Math.hypot(this.playerX - zl.x2, this.playerZ - zl.z2);
      if (d2 < bestD) {
        bestD = d2;
        best = { line: zl, reverse: true };
      }
    }
    return best;
  }

  public interactWithNearbySpot(): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.outcomeState || this.spotCooldown > 0 || this.workoutTimer > 0) return;
    if (this.airportSystem?.isInspectingParked()) {
      this.exitParkedPlane();
      this.spotCooldown = 0.45;
      return;
    }
    if (this.railwaySystem?.isInspectingParked()) {
      this.exitParkedTrain();
      this.spotCooldown = 0.45;
      return;
    }
    if (this.refuelState || this.realismAnim?.doorAnim || this.cityExtras?.isDroneActive()) return;
    if (this.activeLadder) {
      const curY = this.ladderY;
      this.activeLadder = null;
      const gY = this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.playerY = Math.max(0, curY - gY);
      this.playerGrounded = this.playerY <= 0.05;
      this.spotCooldown = 0.35;
      this.emitHud();
      return;
    }
    if (this.cityExtras?.isFishing()) {
      this.fishingAction();
      return;
    }
    if (
      !this.currentVehicle &&
      !this.isRidingMetro &&
      !this.isRidingFerris &&
      !this.isRidingGondola &&
      !this.isSitting &&
      !this.carriedNpc &&
      !this.activeGta6Interior
    ) {
      if (this.airportSystem?.isNearParkedPlane(this.playerX, this.playerZ) && this.airportSystem.enterParkedPlane()) {
        this.activeRig.group.visible = false;
        this.cameraYawOffset = 0;
        this.cameraPitchOffset = 0;
        this.spotCooldown = 0.45;
        this.pushPopup('Inside Air Bharat A320 · Drag to look around', 'cyan');
        this.emitHud();
        return;
      }
      if (this.railwaySystem?.isNearParkedTrain(this.playerX, this.playerZ) && this.railwaySystem.enterParkedTrain()) {
        this.activeRig.group.visible = false;
        this.cameraYawOffset = 0;
        this.cameraPitchOffset = 0;
        this.spotCooldown = 0.45;
        this.pushPopup('Inside Vande Bharat · Drag to look around', 'gold');
        this.emitHud();
        return;
      }
      if (
        !this.activeInterior &&
        !this.activeGta6Interior &&
        this.stateWorlds?.active &&
        !this.isSwimming &&
        !this.isParachuting
      ) {
        const extraRes = this.stateWorlds.active.extras.triggerNearbyInteractive(this.playerX, this.playerZ);
        if (extraRes) {
          this.respect += 15;
          this.health = Math.min(this.maxHealth, this.health + 10);
          gameAudio.playPrayerWheelChime(extraRes.isBell);
          this.pushPopup(extraRes.message, 'gold');
          this.spotCooldown = 0.6;
          this.emitHud();
          return;
        }
      }
      if (
        !this.activeInterior &&
        !this.activeGta6Interior &&
        !this.stateWorlds?.active &&
        !this.customMapSystem?.isReplacingCity() &&
        this.trishul?.isNearAmarJawanSalute(this.playerX, this.playerZ, true)
      ) {
        if (this.trishul.triggerMemorialSalute()) {
          this.playerHeading = Math.atan2(AMAR_JAWAN_POS.x - this.playerX, AMAR_JAWAN_POS.z - this.playerZ);
          this.activeEmote = 'salute';
          this.emoteTimer = 2.9;
          this.adjustHonour(15);
          this.respect += 100;
          this.stamina = 100;
          gameAudio.playBugleSalute();
          this.spawnBurst(AMAR_JAWAN_POS.x, 1.9, AMAR_JAWAN_POS.z + 0.44, 18, 0xfde047, 5.2);
          this.pushPopup('Jai Hind! +15 Honour · +100 Respect', 'gold');
          this.showBanner(
            'Amar Jawan Jyoti · Salute Returned',
            `Honour Guards returned your salute! Rank: ${getHonourTitle(this.honour)} (${this.honour >= 0 ? '+' : ''}${this.honour})`,
            'sunset',
          );
          this.saveCareer();
        } else {
          this.pushPopup('Salute cooldown — moment of silence', 'cyan');
        }
        this.spotCooldown = 0.65;
        this.emitHud();
        return;
      }
      if (
        !this.activeInterior &&
        !this.stateWorlds?.active &&
        !this.customMapSystem?.isReplacingCity() &&
        !this.isSwimming &&
        !this.isParachuting &&
        this.cityMotion
      ) {
        const curY = this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
        const lad = this.cityMotion.findNearbyLadder(this.playerX, curY, this.playerZ);
        if (lad) {
          this.activeLadder = lad;
          this.ladderY = THREE.MathUtils.clamp(curY, lad.baseY, lad.topY - 0.35);
          this.ladderStepAccum = 0;
          this.playerX = lad.x;
          this.playerZ = lad.z;
          this.playerY = 0;
          this.playerVx = 0;
          this.playerVz = 0;
          this.playerVy = 0;
          this.playerHeading = lad.facingHeading;
          this.isCrouching = false;
          this.slideTimer = 0;
          this.spotCooldown = 0.35;
          gameAudio.playLadderStep();
          this.emitHud();
          return;
        }
      }
    }
    if (this.activeGta6Interior) {
      if (this.activeGta6Interior === 'iron_gym') {
        if (this.gymMiniGame && this.workoutTimer > 0) {
          this.triggerGymMiniGamePulse();
          return;
        }
        if (this.activeGymStation) {
          this.startGymExercise(this.activeGymStation, true);
          this.spotCooldown = 0.4;
          return;
        }
        const nearSt = this.gta6Interiors.gym.findNearbyStation(this.playerX, this.playerZ);
        if (nearSt) {
          this.startGymExercise(nearSt.id, true);
          this.spotCooldown = 0.4;
          return;
        }
      } else if (this.activeGta6Interior === 'salon') {
        if (this.salonChair) {
          this.exitSalonChair();
          return;
        }
        const nearChair = this.gta6Interiors.venues.salon.findNearbyChair(this.playerX, this.playerZ);
        if (nearChair) {
          this.salonSitChair(nearChair);
          return;
        }
      } else if (this.activeGta6Interior === 'mega_garage') {
        const nearSlot = this.gta6Interiors.venues.megaGarage.findNearbySlot(this.playerX, this.playerZ);
        if (nearSlot) {
          this.megaGarageDriveOut(nearSlot.slot);
          return;
        }
      } else if (this.activeGta6Interior === 'fight_club' && !this.fightState.active) {
        if (Math.hypot(this.playerX - FIGHT_CX, this.playerZ - FIGHT_CZ) < 6.8) {
          this.fightClubStart(false);
          return;
        }
      } else if (this.activeGta6Interior === 'stadium' && !this.footballState.active) {
        this.stadiumStartFootball();
        return;
      }
      const r = this.gta6Interiors.getRoomSpec(this.activeGta6Interior);
      if (Math.abs(this.playerZ - (r.cz + r.halfD)) < 2.6) {
        this.exitGta6Interior();
        return;
      }
    }
    const gpx = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const gpz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    if (this.gta6World?.intimidateWitness(gpx, gpz)) {
      this.spotCooldown = 0.5;
      this.emitHud();
      return;
    }
    if (this.gta6World?.interactStreetEvent(gpx, gpz)) {
      this.spotCooldown = 0.5;
      this.emitHud();
      return;
    }
    if (this.isSitting) {
      this.isSitting = false;
      this.spotCooldown = 0.35;
      this.emitHud();
      return;
    }
    if (this.carriedNpc) {
      this.dropCarriedNpc(true);
      this.spotCooldown = 0.45;
      this.emitHud();
      return;
    }
    if (this.isRidingGondola) {
      this.isRidingGondola = false;
      this.playerX = 10;
      this.playerZ = -48;
      this.playerY = 0;
      this.activeRig.group.visible = true;
      this.spotCooldown = 0.6;
      this.emitHud();
      return;
    }
    if (this.isRidingFerris) {
      this.exitFerrisRide();
      return;
    }
    if (this.funExtras?.isRopewayActive()) {
      this.exitFunRide();
      return;
    }
    if (this.funExtras?.getActiveRide() || this.funExtras?.isBalloonActive() || this.funExtras?.isRopewayActive()) {
      this.exitFunRide();
      return;
    }
    if (this.isRidingMetro) {
      this.exitMetroRide();
      return;
    }
    const zip = this.stateWorlds?.active ? null : this.findNearestZipline(4.8);
    if (zip) {
      this.activeZipline = { line: zip.line, reverse: zip.reverse, progress: 0 };
      this.spotCooldown = 0.7;
      this.isCrouching = false;
      this.isSwimming = false;
      this.isDiving = false;
      this.playerGrounded = true;
      zip.line.rig.trolleyGroup.visible = true;
      gameAudio.playJump();
      this.showBanner('Skyline Zip-Line!', `Gliding across ${zip.line.label}!`, 'neon');
      this.emitHud();
      return;
    }
    const spot = this.findNearestInteractiveSpot(6.5);
    if (!spot) {
      if (!this.currentVehicle && !this.isSwimming && !this.isParachuting && !this.activeInterior) {
        if (this.funExtras?.tryInteract(this.playerX, this.playerZ, (x, z) => this.world.getSurfaceHeight(x, z))) {
          this.spotCooldown = 0.45;
          this.isCrouching = false;
          this.isInCover = false;
          gameAudio.playJump();
          this.emitHud();
          return;
        }
      }
      if (!this.currentVehicle && !this.isSwimming && !this.isParachuting) {
        // (a) Animated Petrol Pump Refueling
        const refuel = this.findRefuelCandidate();
        if (refuel) {
          this.isInCover = false;
          this.playerVx = 0;
          this.playerVz = 0;
          this.playerHeading = Math.atan2(refuel.vehicle.x - this.playerX, refuel.vehicle.z - this.playerZ);
          this.refuelState = {
            vehicle: refuel.vehicle,
            timer: 0,
            dur: 2.4,
            tickAccum: 0,
            stationName: refuel.stationName,
          };
          gameAudio.playFuelTick();
          this.spotCooldown = 0.5;
          this.emitHud();
          return;
        }
        // (b) Sit on Intact Park Bench
        if (!this.activeInterior && !this.stateWorlds?.active) {
          for (const b of this.world.benches) {
            if (!this.isBenchIntact(b.propId)) continue;
            if (Math.hypot(this.playerX - b.x, this.playerZ - b.z) < 2.2) {
              this.isInCover = false;
              this.isCrouching = false;
              this.isSitting = true;
              this.sitBenchX = b.x;
              this.sitBenchZ = b.z;
              this.sitBenchHeading = b.heading;
              this.playerX = b.x;
              this.playerZ = b.z;
              this.playerVx = 0;
              this.playerVz = 0;
              this.playerHeading = b.heading;
              this.spotCooldown = 0.4;
              this.emitHud();
              return;
            }
          }
        }
        // (c) Carry / Rescue Downed NPC
        for (const npc of this.world.npcs) {
          if (npc.state === 'downed' && !npc.ragdollActive && Math.hypot(this.playerX - npc.x, this.playerZ - npc.z) < 2.6) {
            this.isInCover = false;
            this.isCrouching = false;
            this.carriedNpc = npc;
            npc.downedTimer = Math.max(npc.downedTimer, 20);
            npc.rig.group.rotation.x = 0;
            gameAudio.playDoorClunk();
            this.spotCooldown = 0.45;
            this.emitHud();
            return;
          }
        }
        // (d) Partner Fist-Bump
        if (
          !this.activeInterior &&
          this.fistBumpTimer <= 0 &&
          Math.hypot(this.playerX - this.partnerX, this.playerZ - this.partnerZ) < 2.6
        ) {
          this.isInCover = false;
          this.fistBumpTimer = 0.9;
          this.playerHeading = Math.atan2(this.partnerX - this.playerX, this.partnerZ - this.playerZ);
          this.partnerHeading = Math.atan2(this.playerX - this.partnerX, this.playerZ - this.partnerZ);
          this.respect += 10;
          gameAudio.playFistBump();
          const midX = (this.playerX + this.partnerX) * 0.5;
          const midZ = (this.playerZ + this.partnerZ) * 0.5;
          const gy = this.world.getSurfaceHeight(midX, midZ);
          this.spawnBurst(midX, gy + 1.25, midZ, 10, 0xfacc15, 3.4);
          const partnerName = this.protagonist === 'jason' ? 'Lucia' : 'Jason';
          this.showBanner(`Fist-Bump · ${partnerName}!`, '+10 Respect · Crew bond strong!', 'sunset');
          this.spotCooldown = 0.9;
          this.emitHud();
          return;
        }
        // (e) Open / Close Animated Car Trunk (Diggi Stash)
        const trunkVeh = this.findNearbyTrunkVehicle();
        if (trunkVeh) {
          const nextOpen = !trunkVeh.trunkOpen;
          if (this.openTrunkVehicle && this.openTrunkVehicle !== trunkVeh) {
            this.openTrunkVehicle.trunkOpen = false;
          }
          trunkVeh.trunkOpen = nextOpen;
          this.openTrunkVehicle = nextOpen ? trunkVeh : null;
          gameAudio.playDoorClunk();
          this.spotCooldown = 0.4;
          this.emitHud();
          return;
        }
        // (f) Join Shaadi Baraat Dance
        if (!this.activeInterior && !this.stateWorlds?.active && this.cityExtras?.isPlayerNearBaraat(this.playerX, this.playerZ)) {
          const danceRes = this.cityExtras.triggerBaraatDance();
          if (danceRes.started) {
            this.isInCover = false;
            this.respect += 15;
            this.cash += 100;
            gameAudio.playDholBeat(true, 0.8);
            const gy = this.world.getSurfaceHeight(this.playerX, this.playerZ);
            this.spawnBurst(this.playerX, gy + 1.5, this.playerZ, 14, 0xf97316, 4.5);
            this.spawnBurst(this.playerX, gy + 1.7, this.playerZ, 12, 0xfacc15, 4.2);
            this.pushPopup('Baraat Dance! +$100 · +15 Respect', 'gold');
          } else if (danceRes.cooldownLeft) {
            this.pushPopup(`Catch breath · ${danceRes.cooldownLeft}s`, 'cyan');
          }
          this.spotCooldown = 0.5;
          this.emitHud();
          return;
        }
        // (g) Pet Friendly Street Dog
        if (!this.activeInterior && !this.stateWorlds?.active) {
          const dogIdx = this.cityExtras?.findNearbyDog(this.playerX, this.playerZ) ?? -1;
          if (dogIdx >= 0) {
            const dogPos = this.cityExtras.petDog(dogIdx);
            if (dogPos) {
              this.isInCover = false;
              this.petDogTimer = 1.45;
              this.playerVx = 0;
              this.playerVz = 0;
              this.playerHeading = Math.atan2(dogPos.x - this.playerX, dogPos.z - this.playerZ);
              this.respect += 10;
              this.health = Math.min(this.maxHealth, this.health + 5);
              gameAudio.playDogBark();
              const gy = this.world.getSurfaceHeight(dogPos.x, dogPos.z);
              this.spawnBurst(dogPos.x, gy + 0.85, dogPos.z, 10, 0xfde047, 3.2);
              this.pushPopup('Good Boy! +10 Respect · +5 HP', 'respect');
              this.spotCooldown = 0.6;
              this.emitHud();
              return;
            }
          }
        }
        // (h) Go Fishing near water edge
        if (!this.activeInterior) {
          const fishPt = this.cityExtras?.canFishAt(this.playerX, this.playerZ, this.playerHeading, (x, z) => this.isWaterAt(x, z));
          if (fishPt) {
            this.isInCover = false;
            this.isCrouching = false;
            this.playerVx = 0;
            this.playerVz = 0;
            this.playerHeading = Math.atan2(fishPt.x - this.playerX, fishPt.z - this.playerZ);
            const biome = this.stateWorlds?.active ? this.stateWorlds.active.biome : 'main';
            this.cityExtras.startFishing(fishPt.x, fishPt.z, biome);
            gameAudio.playWaterSplash(0.45);
            this.spotCooldown = 0.45;
            this.emitHud();
            return;
          }
        }
      }
      return;
    }

    if (spot.cost > this.cash) {
      this.showBanner(spot.name, `Need $${spot.cost} cash for this!`, 'alert');
      this.emitHud();
      return;
    }

    if (spot.kind === 'safehouse') {
      this.refillTrunkStash(true);
      this.activeModal = 'safehouse';
      this.emitHud();
      return;
    }
    if (spot.kind === 'barber') {
      this.enterGta6Interior('salon');
      return;
    }
    if (spot.kind === 'garage') {
      if (!this.currentVehicle) {
        this.enterGta6Interior('mega_garage');
      } else {
        this.activeModal = 'garage';
        this.emitHud();
      }
      return;
    }
    if (spot.kind === 'sunshine') {
      this.activeModal = 'sunshine';
      this.emitHud();
      return;
    }
    if (spot.kind === 'malibu') {
      this.enterInterior('malibu');
      return;
    }
    if (spot.kind === 'mansion') {
      this.enterInterior('mansion');
      return;
    }
    if (spot.kind === 'gator_bar') {
      this.enterInterior('gator_bar');
      return;
    }
    if (spot.kind === 'biome_airport') {
      this.spotCooldown = 0.8;
      if (this.airportSystem.getPhase() === 'going_to_airport') {
        this.cabToAirportGate();
      } else {
        this.openMapSignal += 1;
        this.emitHud();
      }
      return;
    }
    if (spot.kind === 'biome_railway') {
      this.spotCooldown = 0.8;
      if (this.railwaySystem?.getPhase() === 'going_to_station') {
        this.autoToRailwayStation();
      } else {
        this.openMapSignal += 1;
        this.emitHud();
      }
      return;
    }
    if (
      spot.kind === 'gta6_showroom' ||
      spot.kind === 'gta6_supermart' ||
      spot.kind === 'gta6_penthouse' ||
      spot.kind === 'gta6_hospital' ||
      spot.kind === 'gta6_police_hq'
    ) {
      this.spotCooldown = 0.7;
      const id =
        spot.kind === 'gta6_showroom'
          ? 'showroom'
          : spot.kind === 'gta6_supermart'
            ? 'supermart'
            : spot.kind === 'gta6_penthouse'
              ? 'penthouse'
              : spot.kind === 'gta6_hospital'
                ? 'hospital'
                : 'police_hq';
      this.enterGta6Interior(id);
      return;
    }
    if (spot.kind === 'transit_bus' || spot.kind === 'transit_cruise') {
      this.spotCooldown = 0.8;
      if (this.transitSystem?.getPhase() === 'going_to_hub') {
        this.autoToTransitHub();
      } else {
        this.openMapSignal += 1;
        this.emitHud();
      }
      return;
    }
    if (spot.kind === 'biome_stall') {
      this.spotCooldown = 1.6;
      this.health = this.maxHealth;
      this.stamina = 100;
      this.hunger = 100;
      this.respect += spot.rewardRespect;
      gameAudio.playStashPickup();
      this.triggerUpiPayment(spot.name, 'Local Special Refreshment', Math.max(40, spot.cost || 40));
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      const gy = this.world.getSurfaceHeight(spot.x, spot.z);
      this.spawnBurst(spot.x, gy + 1.3, spot.z, 14, 0xfbbf24, 4.4);
      this.showBanner(
        spot.name,
        this.stateWorlds.active?.stallMessage ?? 'Refreshed! +100% HP & Stamina',
        'sunset',
      );
      this.emitHud();
      return;
    }
    if (spot.kind === 'regional_shop') {
      this.spotCooldown = 0.9;
      if (spot.regionalItemId) {
        this.buyRegionalItem(spot.regionalItemId);
      }
      return;
    }
    if (spot.kind === 'biome_gondola') {
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
      }
      this.isRidingGondola = true;
      this.spotCooldown = 0.7;
      this.pushPopup('Riding Gulmarg Gondola — Press E or F to exit', 'cyan');
      this.emitHud();
      return;
    }
    if (spot.kind === 'biome_mission') {
      this.spotCooldown = 0.8;
      const slot: 0 | 1 = spot.id === 'biome_mission_2' ? 1 : 0;
      if (this.stateWorlds.startMission(slot)) {
        const m = this.stateWorlds.missionState;
        if (m) {
          this.setCustomWaypoint(m.targetX, m.targetZ);
          gameAudio.playMissionStart();
          this.showBanner(m.title, `Reach all ${m.totalCheckpoints} checkpoints before time runs out!`, 'neon');
          const spX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
          const spZ = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
          this.cutscenes?.start(
            buildStateMissionCutscene(
              m.title,
              this.stateWorlds.active?.stateInfo.name ?? 'India',
              m.rewardCash,
              m.totalCheckpoints,
              spX,
              this.world.getSurfaceHeight(spX, spZ),
              spZ,
              m.targetX,
              this.world.getSurfaceHeight(m.targetX, m.targetZ),
              m.targetZ,
            ),
          );
        }
        this.emitHud();
      }
      return;
    }
    if (spot.kind === 'airport_terminal') {
      if (this.airportSystem.getPhase() === 'going_to_airport') {
        this.cabToAirportGate();
        return;
      }
      this.enterInterior('airport_terminal');
      return;
    }
    if (spot.kind === 'vice_mall') {
      this.enterInterior('vice_mall');
      return;
    }
    if (spot.kind === 'mansion_lounge') {
      this.spotCooldown = 1.6;
      this.health = this.maxHealth;
      this.stamina = 100;
      this.hunger = 100;
      this.respect += spot.rewardRespect;
      gameAudio.playStashPickup();
      this.spawnBurst(spot.x, 1.3, spot.z, 14, 0xfbbf24, 4.6);
      this.showBanner(
        'Vercetti Estate Lounge',
        'Fresh Espresso & Safe Check (+100% HP, Stamina & Hunger · +30 Respect)',
        'sunset',
      );
      this.emitHud();
      return;
    }
    if (spot.kind === 'interior_exit') {
      this.exitInterior();
      return;
    }
    if (spot.kind === 'ferris') {
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.activeRig.group.visible = true;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
      }
      this.isRidingFerris = true;
      this.ferrisRideTimer = 0;
      this.spotCooldown = 0.7;
      this.playerVx = 0;
      this.playerVz = 0;
      this.playerVy = 0;
      this.playerGrounded = true;
      this.isSwimming = false;
      this.activeRig.bodyPivot.rotation.set(0, 0, 0);
      gameAudio.playDoorClunk();
      this.showBanner(
        'Del Perro Neon Ferris Wheel',
        'Panoramic Vice Bay skyline! Press E or F anytime to step off.',
        'neon',
      );
      this.emitHud();
      return;
    }
    if (spot.kind === 'pay_n_spray') {
      const targetVeh = this.currentVehicle ?? this.findNearestDrivableVehicle(8.5);
      if (!targetVeh) {
        this.showBanner("Pay 'n' Spray", 'Drive a car or bike under the gantry for $150 Respray & Heat Clear!', 'alert');
        this.emitHud();
        return;
      }
      this.refillTrunkStash(true);
      this.triggerPayNSpray(targetVeh);
      return;
    }
    if (spot.kind === 'street_race') {
      this.startStreetRace();
      return;
    }
    if (spot.kind === 'heist') {
      if (this.activeInterior === null) {
        this.enterInterior('bank');
      } else {
        this.activeModal = 'heist';
        this.emitHud();
      }
      return;
    }
    if (spot.kind === 'arms') {
      this.refillTrunkStash(true);
      this.activeModal = 'arms';
      this.emitHud();
      return;
    }
    if (spot.kind === 'casino') {
      this.activeModal = 'casino';
      this.emitHud();
      return;
    }
    if (spot.kind === 'metro_station') {
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
      }
      this.isRidingMetro = true;
      this.metroRideTimer = 0;
      this.metroViewMode = 'cabin';
      this.cameraYawOffset = 0;
      this.cameraPitchOffset = 0;
      this.spotCooldown = 0.7;
      this.isCrouching = false;
      this.isSwimming = false;
      this.isParachuting = false;
      this.playerVx = 0;
      this.playerVz = 0;
      this.playerVy = 0;
      this.activeRig.group.visible = false;
      this.activeRig.shadow.visible = false;
      gameAudio.playDoorClunk();
      gameAudio.playCheckpoint();
      this.showBanner(
        spot.name,
        'Boarded Vice Elevated Metro! Scenic skyline ride · Press E or F to hop off at nearest station.',
        'neon',
      );
      this.emitHud();
      return;
    }
    if (spot.kind === 'yacht_heist') {
      if (this.yachtCooldown > 0) {
        this.showBanner(
          'Yacht Safe Locked',
          `Superyacht vault resets in ${Math.ceil(this.yachtCooldown)}s`,
          'alert',
        );
        this.emitHud();
        return;
      }
      const yachtLoot = 12500;
      this.spotCooldown = 1.2;
      this.yachtCooldown = 95;
      this.cash += yachtLoot;
      this.respect += spot.rewardRespect;
      this.raiseWanted(3);
      gameAudio.playCashRegister();
      this.spawnBurst(spot.x, 2.8, spot.z, 24, 0xfacc15, 6.2);
      this.pushSocialPost(
        this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
        this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
        `Cracked the Vice Bay Superyacht vault for $${yachtLoot.toLocaleString()}! Jetski getaway live!`,
        'YACHT HEIST',
        420,
      );
      this.showBanner(
        'SUPERYACHT VAULT CRACKED!',
        `+$${yachtLoot.toLocaleString()} Gold Bullions · +${spot.rewardRespect} Respect · 3-Star Coast Guard Alert!`,
        'neon',
      );
      this.saveCareer();
      this.emitHud();
      return;
    }
    if (spot.kind === 'atm') {
      const cd = this.atmCooldowns[spot.id] ?? 0;
      if (cd > 0) {
        this.showBanner(
          spot.name,
          `Security reboot active (${Math.ceil(cd)}s remaining)`,
          'alert',
        );
        this.emitHud();
        return;
      }
      const payout = 850 + Math.floor(Math.random() * 551);
      this.atmCooldowns[spot.id] = 60;
      this.spotCooldown = 1.0;
      this.cash += payout;
      this.respect += spot.rewardRespect;
      this.raiseWanted(1);
      gameAudio.playCashRegister();
      this.spawnBurst(spot.x, 1.35, spot.z, 14, 0x22c55e, 4.6);
      this.showBanner(
        `${spot.name} Hacked!`,
        `+$${payout.toLocaleString()} Cash Skimmed · +${spot.rewardRespect} Respect · +1 Wanted Star`,
        'sunset',
      );
      this.emitHud();
      return;
    }
    if (spot.kind === 'boxing') {
      this.startBoxingMatch();
      return;
    }
    if (spot.kind === 'boat_race') {
      this.startBoatRace();
      return;
    }
    if (spot.kind === 'shooting_range') {
      this.startShootingRange();
      return;
    }
    if (spot.kind === 'dance') {
      this.startDanceMiniGame();
      return;
    }
    if (spot.kind === 'gully_cricket') {
      this.startGullyCricket();
      return;
    }
    if (spot.kind === 'dhaba_shift') {
      this.startDhabaShift();
      return;
    }
    if (spot.kind === 'chiliad_rally') {
      this.startRallyOrTriathlon('chiliad_rally');
      return;
    }
    if (spot.kind === 'triathlon') {
      this.startRallyOrTriathlon('triathlon');
      return;
    }
    if (spot.kind === 'kisan_job') {
      this.spotCooldown = 1.1;
      this.startSideJob('kisan_harvest');
      return;
    }
    if (spot.kind === 'cargo_job') {
      this.spotCooldown = 1.1;
      this.startSideJob('highway_cargo');
      return;
    }
    if (spot.kind === 'patang') {
      this.spotCooldown = 1.4;
      if (this.patangCooldown > 0) {
        this.pushPopup('Wind settling... try Patangbaazi in a moment!', 'cyan');
        return;
      }
      this.patangCooldown = 8;
      this.cash += 350;
      this.respect += spot.rewardRespect;
      this.stamina = Math.min(100, this.stamina + spot.staminaBoost);
      this.activeEmote = 'celebrate';
      this.emoteTimer = 2.4;
      const kiteColors = [0xf43f5e, 0xfacc15, 0x22d3ee, 0x34d399, 0xf97316];
      for (let k = 0; k < kiteColors.length; k++) {
        this.spawnBurst(
          spot.x + (k - 2) * 3.5,
          12 + (k % 3) * 4,
          spot.z - 4 - k * 2.2,
          12,
          kiteColors[k],
          6.8,
        );
      }
      gameAudio.playCheckpoint();
      this.unlockAchievement('patang_master');
      this.pushPopup('Kai Po Che! +$350 · +45 Respect', 'gold');
      this.showBanner('Patangbaazi Kai Po Che!', 'Colorful Patang kites soared over Swades Kisan Gaon!', 'sunset');
      this.emitHud();
      return;
    }
    if (spot.kind === 'eat_cluckin') {
      this.spotCooldown = 1.1;
      this.cash -= spot.cost;
      this.respect += spot.rewardRespect;
      this.health = this.maxHealth;
      this.hunger = 100;
      this.fat = Math.min(100, this.fat + 14);
      this.applyBodyMorph();
      gameAudio.playStashPickup();
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      this.spawnBurst(spot.x, 1.3, spot.z, 12, 0xfacc15, 4.4);
      this.showBanner("Cluckin' Bell Feast!", `100% Health & Hunger! (+14 Fat — work it off at Akhaada Gym!)`, 'sunset');
      this.saveCareer();
      this.emitHud();
      return;
    }
    if (spot.kind === 'tattoo') {
      this.spotCooldown = 0.6;
      this.enterGta6Interior('salon');
      return;
    }
    if (spot.kind === 'recruit_homie') {
      this.spotCooldown = 0.9;
      this.recruitGroveHomie();
      return;
    }
    if (spot.kind === 'spray_tag') {
      this.spotCooldown = 1.0;
      let nearestTag = null;
      let bestDist = 14;
      for (const tag of this.world.sprayTags) {
        if (tag.painted) continue;
        const d = Math.hypot(tag.x - this.playerX, tag.z - this.playerZ);
        if (d < bestDist) {
          bestDist = d;
          nearestTag = tag;
        }
      }
      if (!nearestTag) {
        this.showBanner('Tag Already Grove Green!', 'Find other rival tags across Grove, Akhaada, Ocean Drive & Chiliad!', 'sunset');
        this.emitHud();
        return;
      }
      nearestTag.painted = true;
      nearestTag.rivalMesh.visible = false;
      nearestTag.groveMesh.visible = true;
      const done = this.world.sprayTags.filter((t) => t.painted).length;
      const total = this.world.sprayTags.length;
      const bonus = done === total ? 5000 : 250;
      this.cash += bonus;
      this.respect += 85;
      this.activeEmote = 'celebrate';
      this.emoteTimer = 1.4;
      gameAudio.playSprayPaint();
      this.spawnBurst(nearestTag.x, 1.6, nearestTag.z, 16, 0x22c55e, 5.2);
      this.checkAchievements();
      this.showBanner(
        done === total ? 'ALL 12 GROVE TAGS SPRAYED!' : `Grove Tag Sprayed (${done}/${total})!`,
        done === total ? `+$5,000 Grove Street Master Bonus · +85 Respect!` : `${nearestTag.name} tagged Emerald Green (+$250 · +85 Respect)`,
        'neon',
      );
      this.saveCareer();
      this.emitHud();
      return;
    }
    if (spot.kind === 'lowrider_meet') {
      this.spotCooldown = 1.0;
      if (!this.currentVehicle) {
        const lr = this.world.vehicles.find((v) => !v.wrecked && v.spec.kind === 'lowrider');
        if (lr) {
          lr.x = -148;
          lr.z = 92;
          lr.y = this.world.getSurfaceHeight(-148, 92);
          lr.heading = 0;
          lr.speed = 0;
          this.currentVehicle = lr;
          this.activeRig.group.visible = false;
        }
      }
      this.lowriderBattle = {
        score: 0,
        targetScore: 720,
        timeLeft: 22,
        targetKey: 'up',
        prize: 1500,
      };
      gameAudio.playHydraulics();
      this.showBanner('Lowrider Hydraulics Contest!', 'Press W/A/S/D or Arrow Prompts to bounce to the beat ($1,500 Prize)!', 'neon');
      this.emitHud();
      return;
    }
    if (spot.kind === 'basketball') {
      this.spotCooldown = 1.0;
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.activeRig.group.visible = true;
        this.currentVehicle = null;
      }
      this.playerX = -139;
      this.playerZ = 102;
      this.playerHeading = Math.PI / 2;
      this.basketballState = {
        shotsLeft: 5,
        points: 0,
        meterPct: 10,
        meterDir: 1,
        prize: 500,
      };
      gameAudio.playMissionStart();
      this.showBanner('Grove Street Hoops Challenge!', 'Press SPACE when the Shot Meter hits the glowing center sweet-spot!', 'sunset');
      this.emitHud();
      return;
    }
    if (spot.kind === 'burglary') {
      this.spotCooldown = 1.2;
      if (this.burglaryState) {
        this.showBanner('Burglary Already Active!', 'Grab the glowing loot crates quietly (crouch/walk) before Noise hits 100%!', 'alert');
        this.emitHud();
        return;
      }
      for (const c of this.world.burglaryCrates) {
        c.collected = false;
        c.mesh.visible = true;
      }
      this.burglaryState = {
        cratesLeft: this.world.burglaryCrates.length,
        totalCrates: this.world.burglaryCrates.length,
        noisePct: 0,
        timeLeft: 75,
        cashLooted: 0,
      };
      gameAudio.playMissionStart();
      this.showBanner('Night Stealth Burglary Started!', 'Move slowly or crouch [X] to collect 5 crates! Sprinting raises Noise!', 'neon');
      this.emitHud();
      return;
    }
    if (spot.kind === 'school') {
      this.spotCooldown = 1.0;
      const isAir =
        this.currentVehicle &&
        (this.currentVehicle.spec.kind === 'helicopter' ||
          this.currentVehicle.spec.kind === 'seaplane' ||
          this.currentVehicle.spec.kind === 'fighter_jet' ||
          this.currentVehicle.spec.kind === 'jetpack');
      this.startSchoolChallenge(isAir ? 'flight' : 'driving');
      return;
    }

    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.activeRig.group.visible = true;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }

    const sk = this.world.shopkeepers.find((s) => s.spotId === spot.id);

    if (spot.kind === 'gym') {
      this.spotCooldown = 0.7;
      this.enterGta6Interior('iron_gym');
      return;
    }

    this.spotCooldown = 1.1;
    this.cash -= spot.cost;
    this.respect += spot.rewardRespect;
    this.stamina = Math.min(100, this.stamina + spot.staminaBoost);
    if (spot.cost > 0 && (spot.kind === 'chai' || spot.kind === 'kirana' || spot.kind === 'dhaba' || spot.kind === 'medical')) {
      this.triggerUpiPayment(sk ? sk.name : spot.name, spot.kind === 'chai' ? 'Masala Chai & Snacks' : spot.kind === 'medical' ? 'First Aid Medkit' : 'Thandi Lassi & Food', spot.cost);
    }

    if (sk) {
      sk.interactTimer = 1.5;
      this.receiveTimer = 1.1;
      this.receiveHeading = Math.atan2(sk.x - this.playerX, sk.z - this.playerZ);
    }

    const addItem = (id: InventoryItemId, qty = 1) => {
      const it = this.inventory.find((x) => x.id === id);
      if (it) it.count += qty;
    };

    if (spot.kind === 'chai') {
      addItem('chai', 1);
      this.health = Math.min(this.maxHealth, this.health + 15);
      this.hunger = Math.min(100, this.hunger + 30);
      gameAudio.playStashPickup();
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      this.spawnBurst(spot.x, 1.2, spot.z, 12, 0xfde047, 4.2);
      this.showBanner(
        sk ? sk.name : spot.name,
        `"Garama-garam Masala Chai!" (+1 Chai in Bag · +30 Hunger)`,
        'sunset',
      );
    } else if (spot.kind === 'kirana' || spot.kind === 'dhaba') {
      addItem('lassi', 1);
      this.health = Math.min(this.maxHealth, this.health + 30);
      this.hunger = Math.min(100, this.hunger + 65);
      gameAudio.playStashPickup();
      if (!this.currentVehicle) {
        this.sipTimer = 2.1;
        gameAudio.playSipDrink();
      }
      this.spawnBurst(spot.x, 1.2, spot.z, 12, 0x22c55e, 4.4);
      this.showBanner(
        sk ? sk.name : spot.name,
        `"Ye lo thandi Lassi & snacks!" (+1 Lassi · +65 Hunger)`,
        'neon',
      );
    } else if (spot.kind === 'medical') {
      addItem('medkit', 1);
      this.health = this.maxHealth;
      gameAudio.playStashPickup();
      this.spawnBurst(spot.x, 1.2, spot.z, 14, 0x38bdf8, 4.8);
      this.showBanner(
        sk ? sk.name : spot.name,
        `"Full Health + 1 Medkit in Bag!" (Ready for combat)`,
        'neon',
      );
    } else if (spot.kind === 'garments') {
      addItem('disguise', 1);
      if (this.wantedStars > 0) this.wantedStars = Math.max(0, this.wantedStars - 1);
      gameAudio.playCheckpoint();
      this.spawnBurst(spot.x, 1.2, spot.z, 14, 0xf43f5e, 5.0);
      this.showBanner(
        sk ? sk.name : spot.name,
        `"Ek number Kurta fit!" (-1 Wanted · +1 Disguise in Bag)`,
        'neon',
      );
    }

    this.emitHud();
  }

  private exitFerrisRide(): void {
    if (!this.isRidingFerris) return;
    this.isRidingFerris = false;
    this.ferrisRideTimer = 0;
    this.spotCooldown = 0.7;
    this.playerX = 125.5;
    this.playerZ = -22;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerGrounded = true;
    this.playerHeading = -Math.PI / 2;
    const rig = this.activeRig;
    rig.group.visible = true;
    rig.shadow.visible = true;
    rig.group.position.set(this.playerX, 1.2, this.playerZ);
    rig.group.rotation.y = this.playerHeading;
    rig.leftThigh.rotation.x = 0;
    rig.rightThigh.rotation.x = 0;
    rig.leftShin.rotation.x = 0;
    rig.rightShin.rotation.x = 0;
    rig.leftShoulder.rotation.x = 0;
    rig.rightShoulder.rotation.x = 0;
    rig.leftForearm.rotation.x = 0;
    rig.rightForearm.rotation.x = 0;
    gameAudio.playDoorClunk();
    this.emitHud();
  }

  private exitMetroRide(): void {
    if (!this.isRidingMetro) return;
    this.isRidingMetro = false;
    this.metroRideTimer = 0;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    this.restoreCockpitHidden();
    this.spotCooldown = 0.7;
    const toEast = this.playerX >= 0;
    this.playerX = toEast ? 59.5 : -59.5;
    this.playerZ = 0;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerGrounded = true;
    this.playerHeading = toEast ? -Math.PI / 2 : Math.PI / 2;
    const rig = this.activeRig;
    rig.group.visible = true;
    rig.shadow.visible = true;
    rig.group.position.set(this.playerX, 0, this.playerZ);
    rig.group.rotation.y = this.playerHeading;
    gameAudio.playDoorClunk();
    this.showBanner(
      toEast ? 'East Central Metro Station' : 'Wynwood West Metro Station',
      'Disembarked safely from the Vice Elevated Metro!',
      'neon',
    );
    this.emitHud();
  }

  private startBoxingMatch(): void {
    if (this.boxingState) {
      this.showBanner('Bout Already Underway!', 'Knock out your opponent inside the Chor Bazaar Ring!', 'alert');
      this.emitHud();
      return;
    }
    const bet = 200;
    if (this.cash < bet) {
      this.showBanner('Chor Bazaar Fight Ring', 'Need $200 entry bet to step into the ring!', 'alert');
      this.emitHud();
      return;
    }
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.activeRig.group.visible = true;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.cash -= bet;
    this.spotCooldown = 0.8;
    const tier = this.boxingTier;
    const names = ['Raju "Knuckles"', 'Daku "Ironjaw"', 'Billa "The Tank"'];
    const fighterName = names[(tier - 1) % names.length];
    const fighterHp = 115 + (tier - 1) * 55;
    const prize = 1500 + (tier - 1) * 700;

    this.playerX = -58;
    this.playerZ = 21.6;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerGrounded = true;
    this.isCrouching = false;
    this.playerHeading = 0;
    this.selectWeapon('fists');
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ), this.playerZ);

    const npcId = `boxer_t${tier}_${Date.now()}`;
    const shirtCols = [0xef4444, 0xf97316, 0xa855f7];
    const rig = createNpcCharacter(
      shirtCols[(tier - 1) % shirtCols.length],
      0x111827,
      0xb67c56,
      false,
      this.textures,
      'fists',
      'gang',
    );
    rig.group.position.set(-58, this.world.getSurfaceHeight(-58, 26.4), 26.4);
    this.scene.add(rig.group);
    this.world.npcs.push({
      id: npcId,
      role: 'gang',
      archetype: 'gang',
      rig,
      x: -58,
      z: 26.4,
      homeX: -58,
      homeZ: 26.4,
      heading: Math.PI,
      lookYaw: Math.PI,
      walkCycle: 0,
      speed: 2.95 + tier * 0.25,
      hp: fighterHp,
      maxHp: fighterHp,
      state: 'fighting',
      reactionState: 'none',
      reactionTimer: 0,
      chatterCooldown: 10,
      weapon: 'fists',
      downedTimer: 0,
      attackCooldown: 0.75,
      waypoints: [{ x: -58, z: 26.4 }],
      wpIndex: 0,
      pauseTimer: 0,
    });
    this.boxingState = { tier, npcId, fighterName, bet, prize };
    gameAudio.playBoxingBell();
    this.spawnBurst(-58, 1.5, 24, 16, 0xfacc15, 5.2);
    this.showBanner(
      `ROUND ${tier} · DING DING!`,
      `${fighterName} challenges you! Land punches (LMB) to win $${prize.toLocaleString()}!`,
      'sunset',
    );
    this.emitHud();
  }

  public toggleEnterExitVehicle(): void {
    gameAudio.init();
    if (this.outcomeState) return;
    if (this.airportSystem?.isCinematicActive()) return;
    if (this.realismAnim?.doorAnim) return;
    this.isSitting = false;
    this.isInCover = false;
    if (this.refuelState) this.refuelState = null;
    if (this.cityExtras?.isDroneActive()) {
      this.cityExtras.recallDrone();
      this.emitHud();
      return;
    }
    if (this.cityExtras?.isFishing()) {
      this.cityExtras.cancelFishing();
      this.emitHud();
      return;
    }
    if (this.cityExtras?.isCabActive()) {
      this.cancelCabRide();
      return;
    }
    if (this.openTrunkVehicle) {
      this.openTrunkVehicle.trunkOpen = false;
      this.openTrunkVehicle = null;
    }
    if (this.carriedNpc) {
      this.dropCarriedNpc(true);
      this.emitHud();
      return;
    }
    if (this.isRidingGondola) {
      this.isRidingGondola = false;
      this.playerX = 10;
      this.playerZ = -48;
      this.playerY = 0;
      this.activeRig.group.visible = true;
      this.emitHud();
      return;
    }
    if (this.isRidingFerris) {
      this.exitFerrisRide();
      return;
    }
    if (this.funExtras?.getActiveRide() || this.funExtras?.isBalloonActive() || this.funExtras?.isRopewayActive()) {
      this.exitFunRide();
      return;
    }
    if (this.isRidingMetro) {
      this.exitMetroRide();
      return;
    }
    if (this.currentVehicle) {
      const v = this.currentVehicle;
      const preSpeed = Math.abs(v.speed);
      v.speed *= 0.4;
      this.vehicleAirTime = 0;
      this.isBurnout = false;
      this.isWheelie = false;
      this.wheelieDuration = 0;
      this.wheelieRewarded = false;
      this.isStoppie = false;
      this.turnSignal = 'off';
      this.lookBehind = false;
      if (v.rig.indicatorLeftMat) v.rig.indicatorLeftMat.emissiveIntensity = 0.05;
      if (v.rig.indicatorRightMat) v.rig.indicatorRightMat.emissiveIntensity = 0.05;
      if (v.rig.reverseLightMat) v.rig.reverseLightMat.emissiveIntensity = 0.05;
      if (v.rig.exhaustFlames) v.rig.exhaustFlames.visible = false;
      if (
        v.spec.kind === 'boat' ||
        v.spec.kind === 'jetski' ||
        v.spec.kind === 'airboat' ||
        v.spec.kind === 'submarine'
      ) {
        const safeExit = this.findSafeVehicleExit(v, true);
        this.playerX = safeExit.x;
        this.playerZ = safeExit.z;
        this.playerY = 0;
        this.playerGrounded = true;
        this.isSwimming = this.isWaterAt(safeExit.x, safeExit.z);
        if (this.isSwimming) {
          this.spawnBurst(safeExit.x, 0.15, safeExit.z, 12, 0xe0f2fe, 4.0);
        }
      } else {
        const exitX = v.x - Math.cos(v.heading) * 2.5;
        const exitZ = v.z + Math.sin(v.heading) * 2.5;
        const exitGroundY = this.isWaterAt(exitX, exitZ) ? 0 : this.world.getSurfaceHeight(exitX, exitZ);
        if (
          (v.spec.kind === 'helicopter' || v.spec.kind === 'seaplane' || v.spec.kind === 'fighter_jet') &&
          v.y > exitGroundY + 3.5
        ) {
          this.playerX = exitX;
          this.playerZ = exitZ;
          this.playerY = v.y - exitGroundY;
          this.playerVx = v.vx * 0.65;
          this.playerVz = v.vz * 0.65;
          this.playerVy = -2.0;
          this.playerGrounded = false;
          this.isSwimming = false;
          this.isParachuting = true;
          this.parachuteOpen = false;
          this.freefallTimer = 0;
          if (this.activeRig.parachuteGroup) {
            this.activeRig.parachuteGroup.visible = false;
          }
          this.playerHeading = v.heading;
          this.activeRig.group.visible = true;
          this.currentVehicle = null;
          this.driftCombo = 0;
          this.radioStation = 'off';
          gameAudio.setRadioStation('off');
          this.syncEquippedWeaponMesh();
          gameAudio.playDoorClunk();
          gameAudio.updateDrivingAudio(false, 0, false);
          this.showBanner(
            'Skydiving Freefall!',
            'Parachute auto-opens near ground — or press SPACE early!',
            'neon',
          );
          this.emitHud();
          return;
        }
        const safeExit = this.findSafeVehicleExit(v, true);
        const safeY = this.world.getSurfaceHeight(safeExit.x, safeExit.z);
        if (
          preSpeed < 12 &&
          v.rig.driverDoorPivot &&
          safeExit.isDriverSide &&
          !this.isWaterAt(safeExit.x, safeExit.z) &&
          Math.abs(v.y - safeY) < 1.2
        ) {
          v.speed = 0;
          v.vx = 0;
          v.vz = 0;
          this.currentVehicle = null;
          this.driftCombo = 0;
          this.radioStation = 'off';
          gameAudio.setRadioStation('off');
          gameAudio.updateDrivingAudio(false, 0, false);
          gameAudio.playDoorClunk();
          this.realismAnim.startDoorAnim(
            'exit',
            v,
            v.x,
            v.y,
            v.z,
            v.heading,
            safeExit.x,
            safeY,
            safeExit.z,
          );
          this.emitHud();
          return;
        }
        this.playerX = safeExit.x;
        this.playerZ = safeExit.z;
        this.playerY = 0;
        this.playerGrounded = true;
        this.isSwimming = this.isWaterAt(this.playerX, this.playerZ);
      }
      this.playerHeading = v.heading;
      this.activeRig.group.visible = true;
      this.currentVehicle = null;
      this.driftCombo = 0;
      this.radioStation = 'off';
      gameAudio.setRadioStation('off');
      this.syncEquippedWeaponMesh();
      gameAudio.playDoorClunk();
      gameAudio.updateDrivingAudio(false, 0, false);
      this.emitHud();
      return;
    }

    if (this.activeInterior) return;

    if (this.hotwireState) {
      this.cancelHotwire();
      return;
    }
    const nearest = this.findNearestDrivableVehicle(this.isSwimming ? 7.4 : 6.5);
    if (nearest) {
      const wasOccupied = nearest.isTraffic || (nearest.isPatrol && Math.abs(nearest.speed) > 1.0);
      const lockedKinds: VehicleKind[] = ['pegassi', 'cheetah', 'convertible', 'lowrider', 'patrol', 'scorpio_police', 'swat_van', 'mafia_suv'];
      const requiresHotwire =
        !wasOccupied &&
        this.gameMode === 'story' &&
        !nearest.id.startsWith('garage_') &&
        !nearest.id.startsWith('sunshine_') &&
        lockedKinds.includes(nearest.spec.kind);
      if (requiresHotwire) {
        this.hotwireState = {
          vehicleId: nearest.id,
          vehicleName: nearest.spec.name,
          stage: 1,
          totalStages: 2,
          cursorPct: 10,
          cursorDir: 1,
          targetStart: 36,
          targetWidth: 26,
          timeLeft: 9.0,
          alarmCooldown: 0,
        };
        this.playerX = nearest.x - Math.cos(nearest.heading) * 1.9;
        this.playerZ = nearest.z + Math.sin(nearest.heading) * 1.9;
        this.playerHeading = Math.atan2(nearest.x - this.playerX, nearest.z - this.playerZ);
        gameAudio.playCarAlarmChirp();
        for (const n of this.world.npcs) {
          if (n.role === 'police' && Math.hypot(n.x - nearest.x, n.z - nearest.z) < 35) {
            this.raiseWanted(1);
            break;
          }
        }
        this.showBanner('CAR ALARM TRIGGERED!', `Hotwire ${nearest.spec.name} — tap SPACE when the needle hits GREEN!`, 'alert');
        this.emitHud();
        return;
      }

      if (nearest.rig.driverDoorPivot && !this.isSwimming && Math.abs(nearest.speed) < 12) {
        this.pendingEnterWasOccupied = wasOccupied;
        nearest.isTraffic = false;
        nearest.speed = 0;
        nearest.vx = 0;
        nearest.vz = 0;
        const startY = this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
        gameAudio.playDoorClunk();
        this.realismAnim.startDoorAnim(
          'enter',
          nearest,
          this.playerX,
          startY,
          this.playerZ,
          this.playerHeading,
          nearest.x,
          nearest.y,
          nearest.z,
        );
        this.emitHud();
        return;
      }
      this.completeEnterVehicle(nearest, wasOccupied);
    }
  }

  private completeEnterVehicle(nearest: WorldVehicle, wasOccupied: boolean): void {
      nearest.isTraffic = false;
      nearest.speed = 0;
      this.currentVehicle = nearest;
      this.vehicleAirTime = 0;
      this.vehiclePuncturedTimer = 0;
      this.seatbeltOn = false;
      this.turnSignal = 'off';
      this.isBurnout = false;
      this.isWheelie = false;
      this.wheelieDuration = 0;
      this.wheelieRewarded = false;
      this.isStoppie = false;
      this.wasVehicleAirborne = false;
      this.rearWheelSpin = nearest.wheelSpin;
      nearest.trunkOpen = false;
      if (this.openTrunkVehicle === nearest) this.openTrunkVehicle = null;
      this.isSwimming = false;
      this.activeRig.shadow.visible = true;
      this.activeRig.bodyPivot.rotation.set(0, 0, 0);
      const kind = nearest.spec.kind;
      if (kind === 'jetpack') {
        this.unlockAchievement('jetpack_ace');
      }
      this.activeRig.group.visible =
        this.cameraMode !== 'cockpit' &&
        kind !== 'submarine' &&
        kind !== 'rhino' &&
        kind !== 'fighter_jet';

      if (wasOccupied && this.world.npcs.length < 95) {
        const isCop = nearest.isPatrol;
        const rawSideX = nearest.x + Math.cos(nearest.heading) * 2.1;
        const rawSideZ = nearest.z - Math.sin(nearest.heading) * 2.1;
        const safeDriver = this.resolveCollisions(
          rawSideX,
          rawSideZ,
          0.5,
          this.world.colliders,
          true,
          this.world.getSurfaceHeight(nearest.x, nearest.z),
          true,
        );
        const driverRig = createNpcCharacter(
          isCop ? 0x1d4ed8 : 0x334155,
          isCop ? 0x0f172a : 0x1e293b,
          0xc28a68,
          false,
          this.textures,
          isCop ? 'pistol' : 'fists',
          isCop ? 'police' : 'civilian',
        );
        const dY = this.world.getSurfaceHeight(safeDriver.x, safeDriver.z);
        driverRig.group.position.set(safeDriver.x, dY, safeDriver.z);
        this.scene.add(driverRig.group);
        this.world.npcs.push({
          id: `jacked_driver_${Date.now()}`,
          role: isCop ? 'police' : 'civilian',
          archetype: isCop ? 'police' : 'walker',
          rig: driverRig,
          x: safeDriver.x,
          z: safeDriver.z,
          homeX: safeDriver.x,
          homeZ: safeDriver.z,
          heading: nearest.heading + Math.PI * 0.5,
          lookYaw: nearest.heading + Math.PI * 0.5,
          walkCycle: 0,
          speed: 3.1,
          hp: isCop ? 90 : 75,
          maxHp: isCop ? 90 : 75,
          state: isCop || Math.random() < 0.35 ? 'fighting' : 'fleeing',
          reactionState: 'none',
          reactionTimer: 0,
          chatterCooldown: 6,
          weapon: isCop ? 'pistol' : 'fists',
          downedTimer: 0,
          attackCooldown: 0.9,
          waypoints: [{ x: safeDriver.x, z: safeDriver.z }],
          wpIndex: 0,
          pauseTimer: 0,
        });
        this.raiseWanted(isCop ? 2 : 1);
        this.respect += 20;
        this.spawnBurst(safeDriver.x, dY + 1.0, safeDriver.z, 8, 0xfbbf24, 3.8);
        this.emitNpcChatter(
          isCop ? 'State Patrol' : 'Driver',
          isCop ? 'Officer carjacked! All units converge!' : 'Oye! My ride! Catch this carjacker!',
        );
      }

      this.radioStation = this.savedCarStation;
      gameAudio.setRadioStation(this.radioStation);
      gameAudio.playDoorClunk();
      this.showBanner(
        nearest.spec.name,
        kind === 'fighter_jet'
          ? 'Tejas Supersonic Jet · Space Climb · Shift Dive · LMB Missiles · F Eject Skydive!'
          : kind === 'submarine'
            ? 'Kraken Submarine · Space Surface · Shift Dive Underwater · Explore Shipwreck!'
            : kind === 'monster_truck'
              ? 'Dabangg Monster Truck · Smash & Crush Cars on Impact!'
              : kind === 'mafia_suv'
                ? 'Armored Mafia SUV · 68% Bullet & Explosion Resistance!'
                : kind === 'superbike'
                  ? 'Hayabusa 1300RR · Hold W/NOS for Wheelie Launch!'
                  : kind === 'rhino'
                    ? '120mm Battle Tank · Aim Mouse & LMB Fire Cannon · Crush Traffic!'
                    : kind === 'firetruck'
                      ? 'Vice Fire Truck · LMB High-Pressure Water Cannon · Open Phone for Fire Rescue!'
                      : kind === 'ambulance'
                        ? 'Vice Rescue Ambulance · Open Phone -> Paramedic Job for +Max HP!'
                        : kind === 'seaplane'
                          ? 'Amphibious Flight · Space Climb · Shift Dive · F Eject Skydive!'
                          : kind === 'helicopter'
                            ? 'Skyline Flight · Space Ascend · Shift Descend · F Eject Skydive!'
                            : kind === 'boat' || kind === 'jetski' || kind === 'airboat'
                              ? 'Sailing Atlantic Vice Bay · Press F to Dive/Exit · B for Radio'
                              : kind === 'convertible'
                                ? 'Open-Top Cruise · Space Drift · H Horn · B Radio'
                                : 'Cruising Vice City · Space Drift · H Horn · B Radio',
        kind === 'helicopter' || kind === 'seaplane' || kind === 'fighter_jet' || kind === 'submarine' || kind === 'rhino'
          ? 'neon'
          : 'sunset',
      );
      this.emitHud();
  }

  private enterInterior(id: Exclude<InteriorId, null>): void {
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.activeRig.group.visible = true;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.activeInterior = id;
    this.cityExtras?.cancelAllActivities();
    if (this.openTrunkVehicle) {
      this.openTrunkVehicle.trunkOpen = false;
      this.openTrunkVehicle = null;
    }
    this.world.malibuInterior.group.visible = id === 'malibu';
    this.world.bankInterior.group.visible = id === 'bank';
    this.world.mansionInterior.group.visible = id === 'mansion';
    this.world.gatorBarInterior.visible = id === 'gator_bar';
    this.world.airportTerminalInterior.visible = id === 'airport_terminal';
    this.world.viceMallInterior.visible = id === 'vice_mall';
    this.isSwimming = false;
    this.isCrouching = false;
    this.isParachuting = false;
    this.parachuteOpen = false;
    if (this.activeRig.parachuteGroup) this.activeRig.parachuteGroup.visible = false;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerY = 0;
    this.playerGrounded = true;
    this.spotCooldown = 0.65;
    gameAudio.playDoorClunk();

    if (id === 'malibu') {
      this.playerX = 0;
      this.playerZ = 9.0;
      this.playerHeading = Math.PI;
      gameAudio.setRadioStation('fever_105');
      this.camera.position.set(0, -37.2, 11.4);
      this.showBanner(
        'Malibu Neon Club',
        'Starfish VIP Nightlife · Order drinks at Bar or hit the dance floor!',
        'neon',
      );
    } else if (id === 'bank') {
      this.playerX = 60;
      this.playerZ = 10.6;
      this.playerHeading = Math.PI;
      gameAudio.setRadioStation('off');
      this.camera.position.set(60, -37.2, 12.6);
      this.showBanner(
        'Leonida Reserve Bank',
        'Walk to the Titanium Vault Terminal (Press E) to breach the vault!',
        'sunset',
      );
    } else if (id === 'gator_bar') {
      this.playerX = 120;
      this.playerZ = 5.4;
      this.playerHeading = Math.PI;
      gameAudio.setRadioStation('vice_rock');
      this.camera.position.set(120, -37.2, 7.6);
      this.showBanner(
        'Grassrivers Gator Bar',
        'Swamp Roadhouse · Cold brews, pool table & gator trophies!',
        'sunset',
      );
    } else if (id === 'airport_terminal') {
      this.playerX = -120;
      this.playerZ = 7.4;
      this.playerHeading = Math.PI;
      gameAudio.setRadioStation('off');
      this.camera.position.set(-120, -37.2, 9.6);
      this.showBanner(
        'Escobar Intl Terminal',
        'Leonida Flight Lounge · Duty-Free supplies & departure board!',
        'neon',
      );
    } else if (id === 'vice_mall') {
      this.playerX = -180;
      this.playerZ = 8.4;
      this.playerHeading = Math.PI;
      gameAudio.setRadioStation('flash_fm');
      this.camera.position.set(-180, -37.2, 10.6);
      this.showBanner(
        'North Point Vice Mall',
        '80s Atrium Promenade · Food Court snacks, Tool Shop & neon escalators!',
        'neon',
      );
    } else {
      this.playerX = -60;
      this.playerZ = 9.4;
      this.playerHeading = Math.PI;
      gameAudio.setRadioStation('off');
      this.camera.position.set(-60, -37.2, 11.4);
      this.showBanner(
        'Vercetti Estate Mansion',
        'Starfish Grand Hall · Recharge at the Espresso Lounge on your right!',
        'sunset',
      );
    }
    this.activeRig.group.position.set(this.playerX, -40, this.playerZ);
    this.activeRig.group.rotation.y = this.playerHeading;
    this.updateWorldLodAndCulling(true);
    this.emitHud();
  }

  private exitInterior(): void {
    const prev = this.activeInterior;
    if (!prev) return;
    this.activeInterior = null;
    this.world.malibuInterior.group.visible = false;
    this.world.bankInterior.group.visible = false;
    this.world.mansionInterior.group.visible = false;
    this.world.gatorBarInterior.visible = false;
    this.world.airportTerminalInterior.visible = false;
    this.world.viceMallInterior.visible = false;
    for (let i = 0; i < this.interiorPoolLights.length; i++) {
      this.interiorPoolLights[i].intensity = 0;
    }
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerVy = 0;
    this.playerY = 0;
    this.playerGrounded = true;
    this.spotCooldown = 0.65;
    gameAudio.playDoorClunk();
    gameAudio.setRadioStation(this.radioStation);

    if (prev === 'malibu') {
      this.playerX = 214;
      this.playerZ = 44.0;
      this.playerHeading = Math.PI;
      this.camera.position.set(214, 3.8, 37.0);
    } else if (prev === 'bank') {
      this.playerX = -19;
      this.playerZ = -34.2;
      this.playerHeading = Math.PI;
      this.camera.position.set(-19, 3.8, -41.0);
    } else if (prev === 'gator_bar') {
      this.playerX = -68;
      this.playerZ = 150.5;
      this.playerHeading = Math.PI;
      this.camera.position.set(-68, 3.8, 144.0);
    } else if (prev === 'airport_terminal') {
      this.playerX = -145;
      this.playerZ = -2.5;
      this.playerHeading = Math.PI / 2;
      this.camera.position.set(-138, 3.8, -2.5);
    } else if (prev === 'vice_mall') {
      this.playerX = 104;
      this.playerZ = -86.5;
      this.playerHeading = 0;
      this.camera.position.set(104, 3.8, -80.0);
    } else {
      this.playerX = 227.5;
      this.playerZ = -14;
      this.playerHeading = -Math.PI / 2;
      this.camera.position.set(220, 3.8, -14);
    }
    this.partnerX = this.playerX + 1.8;
    this.partnerZ = this.playerZ;
    this.activeRig.group.position.set(this.playerX, 0, this.playerZ);
    this.activeRig.group.rotation.y = this.playerHeading;
    this.updateWorldLodAndCulling(true);
    this.emitHud();
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    colorHex: number,
    speed = 4.5,
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particlePool[this.particleSpawnCursor];
      this.particleSpawnCursor = (this.particleSpawnCursor + 1) % this.particlePool.length;
      const angle = Math.random() * Math.PI * 2;
      const up = 1.5 + Math.random() * speed;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.6;
      p.y = y;
      p.z = z + (Math.random() - 0.5) * 0.6;
      p.vx = Math.cos(angle) * speed * (0.4 + Math.random() * 0.6);
      p.vy = up;
      p.vz = Math.sin(angle) * speed * (0.4 + Math.random() * 0.6);
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.35;
      p.size = 0.42 + Math.random() * 0.42;
      p.color.setHex(colorHex);
    }
  }

  private isWaterAt(x: number, z: number): boolean {
    if (this.activeInterior !== null || this.activeGta6Interior !== null) return false;
    if (this.stateWorlds?.active) return this.stateWorlds.active.isWater(x, z);
    if (this.customMapSystem?.isReplacingCity()) return false;
    if (this.world.getSurfaceHeight(x, z) > 0.2) return false;
    // Vice Port Container Docks, South Keys Island, Sunshine Autos, North Point Mall & Leaf Links Golf Island are dry land
    if (x >= -116 && x <= -90 && z >= -76 && z <= -52) return false;
    if (x >= 90 && x <= 126 && z >= -124 && z <= -82) return false;
    if (x >= 122 && x <= 146 && z >= -119 && z <= -109) return false;
    if (x >= 142 && x <= 204 && z >= -146 && z <= -88) return false;
    if (x >= 51 && x <= 120 && z >= 95 && z <= 163) return false;
    if (x >= 142 && x <= 236 && z >= 156 && z <= 216) return false;
    if (x >= 131 && x <= 147 && z >= 184 && z <= 192) return false;
    // Grassrivers Swamp Water (z 97..209, x -126..44) except 3 marsh dirt islands
    if (z >= 97 && z <= 209 && x >= -126 && x <= 44) {
      const onGatorIsland = x >= -81 && x <= -55 && z >= 138 && z <= 166;
      const onSouthIsland = x >= -32 && x <= -4 && z >= 162 && z <= 186;
      const onEastSandbar = x >= 11 && x <= 33 && z >= 123 && z <= 145;
      if (onGatorIsland || onSouthIsland || onEastSandbar) return false;
      return true;
    }
    if (x <= 97.5) return false;
    if (x >= 174.5 && x <= 281.5 && z >= -75.5 && z <= 75.5) return false;
    return true;
  }

  private resolveCircleVsVehicleObb(
    cx: number,
    cz: number,
    radius: number,
    vx: number,
    vz: number,
    vHeading: number,
    halfW: number,
    halfL: number,
  ): { x: number; z: number; hit: boolean } {
    const bound = radius + halfW + halfL;
    const dx = cx - vx;
    const dz = cz - vz;
    if (Math.abs(dx) > bound || Math.abs(dz) > bound) {
      return { x: cx, z: cz, hit: false };
    }
    const sinH = Math.sin(vHeading);
    const cosH = Math.cos(vHeading);
    // Vehicle basis: right = (cosH, -sinH), fwd = (sinH, cosH)
    const localR = dx * cosH - dz * sinH;
    const localF = dx * sinH + dz * cosH;
    const clR = THREE.MathUtils.clamp(localR, -halfW, halfW);
    const clF = THREE.MathUtils.clamp(localF, -halfL, halfL);
    const dr = localR - clR;
    const df = localF - clF;
    const d2 = dr * dr + df * df;
    if (d2 >= radius * radius) {
      return { x: cx, z: cz, hit: false };
    }
    let pushR = 0;
    let pushF = 0;
    if (d2 > 0.00001) {
      const dist = Math.sqrt(d2);
      const push = radius - dist;
      pushR = (dr / dist) * push;
      pushF = (df / dist) * push;
    } else {
      const penR = halfW - Math.abs(localR) + radius;
      const penF = halfL - Math.abs(localF) + radius;
      if (penR < penF) {
        pushR = localR >= 0 ? penR : -penR;
      } else {
        pushF = localF >= 0 ? penF : -penF;
      }
    }
    return {
      x: cx + pushR * cosH + pushF * sinH,
      z: cz - pushR * sinH + pushF * cosH,
      hit: true,
    };
  }

  private resolveVehicleObbVsVehicleObb(
    ax: number,
    az: number,
    aHeading: number,
    aHalfW: number,
    aHalfL: number,
    bx: number,
    bz: number,
    bHeading: number,
    bHalfW: number,
    bHalfL: number,
  ): { pushX: number; pushZ: number; hit: boolean } {
    const maxR = aHalfW + aHalfL + bHalfW + bHalfL;
    const dx = ax - bx;
    const dz = az - bz;
    if (dx * dx + dz * dz > maxR * maxR) {
      return { pushX: 0, pushZ: 0, hit: false };
    }
    const sinA = Math.sin(aHeading);
    const cosA = Math.cos(aHeading);
    const sinB = Math.sin(bHeading);
    const cosB = Math.cos(bHeading);

    // Axes: 0=A.right, 1=A.fwd, 2=B.right, 3=B.fwd
    const axesX = [cosA, sinA, cosB, sinB];
    const axesZ = [-sinA, cosA, -sinB, cosB];

    let minOverlap = Infinity;
    let bestNx = 0;
    let bestNz = 0;

    for (let i = 0; i < 4; i++) {
      const ux = axesX[i];
      const uz = axesZ[i];
      const rA =
        aHalfW * Math.abs(cosA * ux - sinA * uz) +
        aHalfL * Math.abs(sinA * ux + cosA * uz);
      const rB =
        bHalfW * Math.abs(cosB * ux - sinB * uz) +
        bHalfL * Math.abs(sinB * ux + cosB * uz);
      const centerDist = dx * ux + dz * uz;
      const overlap = rA + rB - Math.abs(centerDist);
      if (overlap <= 0) {
        return { pushX: 0, pushZ: 0, hit: false };
      }
      if (overlap < minOverlap) {
        minOverlap = overlap;
        const sign = centerDist >= 0 ? 1 : -1;
        bestNx = ux * sign;
        bestNz = uz * sign;
      }
    }
    return {
      pushX: bestNx * minOverlap,
      pushZ: bestNz * minOverlap,
      hit: minOverlap > 0.0005,
    };
  }

  private resolveVehicleObbVsColliders(
    x: number,
    z: number,
    heading: number,
    halfW: number,
    halfL: number,
    colliders: ColliderBox[],
    regionClamp = true,
    prevGroundY = 0,
    allowWater = false,
  ): { x: number; z: number; hit: boolean; hitNx: number; hitNz: number } {
    const edgeRadius = Math.min(halfW, halfL) * 0.92;
    const base = this.resolveCollisions(x, z, edgeRadius, [], regionClamp, prevGroundY, allowWater);
    let nx = base.x;
    let nz = base.z;
    let hit = base.hit;
    let sumNx = 0;
    let sumNz = 0;

    const sinH = Math.sin(heading);
    const cosH = Math.cos(heading);
    // Vehicle basis: right = (cosH, -sinH), fwd = (sinH, cosH)
    const boundR = Math.hypot(halfW, halfL);
    const extentX = halfW * Math.abs(cosH) + halfL * Math.abs(sinH);
    const extentZ = halfW * Math.abs(sinH) + halfL * Math.abs(cosH);

    const replacingCity =
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      Boolean(this.customMapSystem?.isReplacingCity());
    let activeColliders = colliders;
    if (this.activeInterior) {
      activeColliders = this.world.interiorColliders[this.activeInterior];
    } else if (replacingCity && colliders === this.world.colliders) {
      activeColliders = [];
    } else if (this.stateWorlds?.active && colliders === this.world.colliders) {
      activeColliders = this.stateWorlds.active.colliders;
    } else if (colliders === this.world.colliders) {
      activeColliders = this.world.queryColliders(nx, nz, boundR + 2.5);
    }
    const airportCols = !this.activeInterior && !replacingCity && colliders.length > 0 && this.airportSystem
      ? this.airportSystem.getParkedColliders()
      : null;
    const railCols = !this.activeInterior && !replacingCity && colliders.length > 0 && this.railwaySystem
      ? this.railwaySystem.getParkedColliders()
      : null;
    const realismCols =
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      !replacingCity &&
      colliders === this.world.colliders &&
      this.mapRealismColliders.length > 0
        ? this.mapRealismColliders
        : null;

    const resolveBoxList = (list: ColliderBox[]): boolean => {
      let passHit = false;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c.minY !== undefined && prevGroundY < c.minY) continue;
        if (c.maxY !== undefined && prevGroundY > c.maxY) continue;
        const bx = (c.minX + c.maxX) * 0.5;
        const bz = (c.minZ + c.maxZ) * 0.5;
        const bHalfX = (c.maxX - c.minX) * 0.5;
        const bHalfZ = (c.maxZ - c.minZ) * 0.5;
        const dx = nx - bx;
        const dz = nz - bz;
        if (Math.abs(dx) > bHalfX + boundR || Math.abs(dz) > bHalfZ + boundR) continue;

        // 4-axis SAT: X, Z, V.right, V.fwd
        let minOverlap = Infinity;
        let bestNx = 0;
        let bestNz = 0;

        const overX = extentX + bHalfX - Math.abs(dx);
        if (overX <= 0) continue;
        if (overX < minOverlap) {
          minOverlap = overX;
          bestNx = dx >= 0 ? 1 : -1;
          bestNz = 0;
        }

        const overZ = extentZ + bHalfZ - Math.abs(dz);
        if (overZ <= 0) continue;
        if (overZ < minOverlap) {
          minOverlap = overZ;
          bestNx = 0;
          bestNz = dz >= 0 ? 1 : -1;
        }

        const projR = dx * cosH - dz * sinH;
        const boxRadR = bHalfX * Math.abs(cosH) + bHalfZ * Math.abs(sinH);
        const overR = halfW + boxRadR - Math.abs(projR);
        if (overR <= 0) continue;
        if (overR < minOverlap) {
          minOverlap = overR;
          const s = projR >= 0 ? 1 : -1;
          bestNx = cosH * s;
          bestNz = -sinH * s;
        }

        const projF = dx * sinH + dz * cosH;
        const boxRadF = bHalfX * Math.abs(sinH) + bHalfZ * Math.abs(cosH);
        const overF = halfL + boxRadF - Math.abs(projF);
        if (overF <= 0) continue;
        if (overF < minOverlap) {
          minOverlap = overF;
          const s = projF >= 0 ? 1 : -1;
          bestNx = sinH * s;
          bestNz = cosH * s;
        }

        if (minOverlap > 0.0002) {
          nx += bestNx * minOverlap;
          nz += bestNz * minOverlap;
          sumNx += bestNx;
          sumNz += bestNz;
          hit = true;
          passHit = true;
        }
      }
      return passHit;
    };

    for (let pass = 0; pass < 3; pass++) {
      let any = resolveBoxList(activeColliders);
      if (airportCols && airportCols.length > 0) {
        any = resolveBoxList(airportCols) || any;
      }
      if (railCols && railCols.length > 0) {
        any = resolveBoxList(railCols) || any;
      }
      if (realismCols) {
        any = resolveBoxList(realismCols) || any;
      }
      if (!any) break;
    }

    const nLen = Math.hypot(sumNx, sumNz);
    return {
      x: nx,
      z: nz,
      hit,
      hitNx: nLen > 0.001 ? sumNx / nLen : 0,
      hitNz: nLen > 0.001 ? sumNz / nLen : 0,
    };
  }

  private resolveCollisions(
    x: number,
    z: number,
    radius: number,
    colliders: ColliderBox[],
    regionClamp = true,
    prevGroundY = 0,
    allowWater = false,
  ): { x: number; z: number; hit: boolean } {
    let nx = x;
    let nz = z;
    let hit = false;

    if (this.activeGta6Interior) {
      const r = this.gta6Interiors.getRoomSpec(this.activeGta6Interior);
      const clampedX = THREE.MathUtils.clamp(nx, r.cx - r.halfW + radius, r.cx + r.halfW - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, r.cz - r.halfD + radius, r.cz + r.halfD - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = r.colliders;
      regionClamp = false;
    } else if (this.activeInterior === 'malibu') {
      const clampedX = THREE.MathUtils.clamp(nx, -13.0 + radius, 13.0 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -11.0 + radius, 11.2 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = this.world.interiorColliders.malibu;
      regionClamp = false;
    } else if (this.activeInterior === 'bank') {
      const minZ = this.heistCooldown > 0 ? -13.1 + radius : -8.8 + radius;
      const clampedX = THREE.MathUtils.clamp(nx, 47.8 + radius, 72.2 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, minZ, 13.2 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = this.world.interiorColliders.bank;
      regionClamp = false;
    } else if (this.activeInterior === 'mansion') {
      const clampedX = THREE.MathUtils.clamp(nx, -73.0 + radius, -47.0 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -12.0 + radius, 12.2 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = this.world.interiorColliders.mansion;
      regionClamp = false;
    } else if (this.activeInterior === 'gator_bar') {
      const clampedX = THREE.MathUtils.clamp(nx, 111.5 + radius, 128.5 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -6.5 + radius, 6.8 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = this.world.interiorColliders.gator_bar;
      regionClamp = false;
    } else if (this.activeInterior === 'airport_terminal') {
      const clampedX = THREE.MathUtils.clamp(nx, -131.5 + radius, -108.5 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -8.5 + radius, 8.8 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = this.world.interiorColliders.airport_terminal;
      regionClamp = false;
    } else if (this.activeInterior === 'vice_mall') {
      const clampedX = THREE.MathUtils.clamp(nx, -197.0 + radius, -163.0 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -12.5 + radius, 12.5 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      colliders = this.world.interiorColliders.vice_mall;
      regionClamp = false;
    }

    if (this.stateWorlds?.active && !this.activeInterior && regionClamp) {
      const tp = this.stateWorlds.active.extras.resolveTrafficPush(nx, nz, radius);
      if (tp.hit) {
        nx = tp.x;
        nz = tp.z;
        hit = true;
        if (this.stateTrafficBumpCooldown <= 0) {
          this.stateTrafficBumpCooldown = 0.65;
          gameAudio.playImpact(tp.hitPolice ? 0.62 : 0.42);
          this.cameraShake = Math.max(this.cameraShake, tp.hitPolice ? 0.24 : 0.14);
          if (tp.hitPolice || Math.abs(this.currentVehicle?.speed ?? 0) > 10.5) {
            this.raiseWanted(1);
          }
        }
      }
      const clampedX = THREE.MathUtils.clamp(nx, -BIOME_PLAYABLE_HALF + radius, BIOME_PLAYABLE_HALF - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -BIOME_PLAYABLE_HALF + radius, BIOME_PLAYABLE_HALF - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      regionClamp = false;
    } else if (!this.activeInterior && !this.activeGta6Interior && !this.customMapSystem?.isReplacingCity() && regionClamp && this.trishul) {
      const tp = this.trishul.resolveColliderPush(nx, nz, radius, true);
      if (tp.hit) {
        nx = tp.x;
        nz = tp.z;
        hit = true;
      }
    } else if (
      !this.activeInterior &&
      !this.activeGta6Interior &&
      this.customMapSystem?.isReplacingCity() &&
      regionClamp
    ) {
      const b = this.customMapSystem.getBounds();
      const pad = radius + 1;
      const clampedX =
        b.maxX - b.minX > pad * 2 ? THREE.MathUtils.clamp(nx, b.minX + pad, b.maxX - pad) : (b.minX + b.maxX) * 0.5;
      const clampedZ =
        b.maxZ - b.minZ > pad * 2 ? THREE.MathUtils.clamp(nz, b.minZ + pad, b.maxZ - pad) : (b.minZ + b.maxZ) * 0.5;
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;
      regionClamp = false;
    }

    if (regionClamp && allowWater) {
      const clampedX = THREE.MathUtils.clamp(nx, -275 + radius, 308 - radius);
      const clampedZ = THREE.MathUtils.clamp(nz, -205 + radius, 222 - radius);
      if (clampedX !== nx || clampedZ !== nz) hit = true;
      nx = clampedX;
      nz = clampedZ;

      const nextGroundY = this.world.getSurfaceHeight(nx, nz);
      if (nextGroundY - prevGroundY > 1.75) {
        if (nz >= 82 && nz <= 94 && nx >= -76 && nx <= 76) {
          nz = prevGroundY < 1.5 && z < 83 ? 82.8 - radius : nz;
          nx = prevGroundY < 1.5 ? THREE.MathUtils.clamp(nx, -76, 76) : nx;
          if (this.world.getSurfaceHeight(nx, nz) - prevGroundY > 1.75) {
            nz = 82.6 - radius;
          }
        }
        hit = true;
      }
    } else if (regionClamp) {
      let onCurvedSkyway = false;
      if (
        !this.activeInterior &&
        !this.activeGta6Interior &&
        !this.stateWorlds?.active &&
        !this.customMapSystem?.isReplacingCity() &&
        this.curvedHighways
      ) {
        const gr = this.curvedHighways.resolveGuardrails(nx, nz, prevGroundY, radius);
        if (gr.hit) {
          nx = gr.x;
          nz = gr.z;
          hit = true;
          onCurvedSkyway = true;
        } else if (prevGroundY >= 1.2 && this.curvedHighways.getHeightAt(nx, nz, prevGroundY) !== null) {
          onCurvedSkyway = true;
        }
      }
      // Valid walkable/drivable land, bridges, piers, Grassrivers boardwalks, Vicewood Hills/Tunnel, Sunshine Autos, Mall, Golf, Vice Port, Swades Gaon, Chiliad, Area 69 & Grove Street
      const regions: Array<[number, number, number, number]> = [
        [-94 + radius, 93 - radius, -94 + radius, 94 - radius], // Mainland
        [-78 + radius, 78 - radius, -122 + radius, -82], // Vicewood Hills Switchback & Express Tunnel
        [-116 + radius, -90, -76 + radius, -52 - radius], // Sunshine Autos Forecourt
        [-168 + radius, -90, -84 + radius, -48 - radius], // Bharat Railway Junction Plaza
        [-172 + radius, -90, -148 + radius, -80], // Swades Kisan Gaon
        [-276 + radius, -164, -230 + radius, -122], // Mount Chiliad Trail & Peak
        [-192 + radius, -138, -162 + radius, -108], // Chiliad Dirt Connector
        [-266 + radius, -168, -30 + radius, 70 - radius], // Area 69 & East Gate Road
        [-190 + radius, -126, 70 + radius, 146 - radius], // Grove Street Mohalla & Connector
        [90, 126 - radius, -124 + radius, -82], // North Point Vice Mall
        [122, 146, -119 + radius, -109 - radius], // Leaf Links Timber Bridge
        [142 + radius, 204 - radius, -146 + radius, -88 - radius], // Leaf Links Golf Island
        [-169 + radius, -92, -47 + radius, 75 - radius], // Escobar Runway & Airfield Apron
        [179 + radius, 277 - radius, -71 + radius, 71 - radius], // Starfish Island
        [83, 189, -59.2 + radius, -48.8 - radius], // North Sea Bridge
        [83, 189, 30.8 + radius, 41.2 - radius], // South Sea Bridge
        [92, 146 - radius, -26.8 + radius, -17.2 - radius], // Ferris Pier
        [92, 124 - radius, 52.6 + radius, 63.4 - radius], // Marina Pier
        [-3.1 + radius, 3.1 - radius, 92, 155 - radius], // Grassrivers South Boardwalk
        [-70 + radius, 3.1 - radius, 148.9 + radius, 155.1 - radius], // Grassrivers West Boardwalk
        [-81 + radius, -55 - radius, 138 + radius, 166 - radius], // Gator Shack Island
        [-32 + radius, -4 - radius, 162 + radius, 186 - radius], // South Swamp Island
        [11 + radius, 33 - radius, 123 + radius, 145 - radius], // East Swamp Sandbar
        [52 + radius, 118 - radius, 93, 162 - radius], // Vice Port Docks
        [182.5 + radius, 193.5 - radius, 61, 167], // Overseas Keys Sea Bridge
        [144 + radius, 234 - radius, 158 + radius, 214 - radius], // South Keys Island
        [131 + radius, 147 - radius, 184 + radius, 192 - radius], // South Keys Boat Dock
      ];

      let insideAny = onCurvedSkyway;
      for (const [minX, maxX, minZ, maxZ] of regions) {
        if (nx >= minX && nx <= maxX && nz >= minZ && nz <= maxZ) {
          insideAny = true;
          break;
        }
      }

      if (!insideAny) {
        let bestX = nx;
        let bestZ = nz;
        let bestDistSq = Infinity;
        for (const [minX, maxX, minZ, maxZ] of regions) {
          const cx = THREE.MathUtils.clamp(nx, minX, maxX);
          const cz = THREE.MathUtils.clamp(nz, minZ, maxZ);
          const d2 = (nx - cx) * (nx - cx) + (nz - cz) * (nz - cz);
          if (d2 < bestDistSq) {
            bestDistSq = d2;
            bestX = cx;
            bestZ = cz;
          }
        }
        nx = bestX;
        nz = bestZ;
        hit = bestDistSq > 0.0004;
      }

      // Prevent walking/driving straight into elevated Flyover/Bridge side walls from ground level
      const nextGroundY = this.world.getSurfaceHeight(nx, nz);
      if (nextGroundY - prevGroundY > 1.75) {
        if (nz >= 82 && nz <= 94 && nx >= -76 && nx <= 76) {
          nz = prevGroundY < 1.5 && z < 83 ? 82.8 - radius : nz;
          nx = prevGroundY < 1.5 ? THREE.MathUtils.clamp(nx, -76, 76) : nx;
          if (this.world.getSurfaceHeight(nx, nz) - prevGroundY > 1.75) {
            nz = 82.6 - radius;
          }
        }
        hit = true;
      }
    }

    const replacingCity =
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      Boolean(this.customMapSystem?.isReplacingCity());
    const activeColliders = replacingCity
      ? []
      : !this.activeInterior && this.stateWorlds?.active && colliders === this.world.colliders
        ? this.stateWorlds.active.colliders
        : !this.activeInterior && colliders === this.world.colliders
          ? this.world.queryColliders(nx, nz, radius + 2.5)
          : colliders;
    const airportCols =
      !this.activeInterior && !replacingCity && colliders.length > 0 && this.airportSystem
        ? this.airportSystem.getParkedColliders()
        : null;
    const railCols =
      !this.activeInterior && !this.activeGta6Interior && !replacingCity && colliders.length > 0 && this.railwaySystem
        ? this.railwaySystem.getParkedColliders()
        : null;
    const transitCols =
      !this.activeInterior && !this.activeGta6Interior && !replacingCity && colliders.length > 0 && this.transitSystem
        ? this.transitSystem.getParkedColliders()
        : null;
    const roadblockCols =
      !this.activeInterior && !this.activeGta6Interior && !replacingCity && colliders.length > 0 && this.gta6World
        ? this.gta6World.getRoadblockColliders()
        : null;
    const realismCols =
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      !replacingCity &&
      colliders === this.world.colliders &&
      this.mapRealismColliders.length > 0
        ? this.mapRealismColliders
        : null;

    const onLadderDeck =
      prevGroundY >= 3.0 &&
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      this.cityMotion !== undefined &&
      (() => {
        const d = this.cityMotion.getDeckHeight(this.playerX, this.playerZ);
        return d !== null && prevGroundY >= d - 0.15;
      })();

    const pushCircleList = (list: ColliderBox[]): boolean => {
      let passHit = false;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c.minY !== undefined && prevGroundY < c.minY) continue;
        if (c.maxY !== undefined && prevGroundY > c.maxY) continue;
        if (c.maxY === undefined && onLadderDeck) continue;
        const closestX = THREE.MathUtils.clamp(nx, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(nz, c.minZ, c.maxZ);
        const dx = nx - closestX;
        const dz = nz - closestZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < radius * radius) {
          hit = true;
          passHit = true;
          const dist = Math.sqrt(d2);
          if (dist > 0.0001) {
            const push = radius - dist;
            nx += (dx / dist) * push;
            nz += (dz / dist) * push;
          } else {
            const leftPen = Math.abs(nx - c.minX);
            const rightPen = Math.abs(c.maxX - nx);
            const topPen = Math.abs(nz - c.minZ);
            const botPen = Math.abs(c.maxZ - nz);
            const m = Math.min(leftPen, rightPen, topPen, botPen);
            if (m === leftPen) nx = c.minX - radius;
            else if (m === rightPen) nx = c.maxX + radius;
            else if (m === topPen) nz = c.minZ - radius;
            else nz = c.maxZ + radius;
          }
        }
      }
      return passHit;
    };

    for (let pass = 0; pass < 3; pass++) {
      let any = pushCircleList(activeColliders);
      if (airportCols && airportCols.length > 0) {
        any = pushCircleList(airportCols) || any;
      }
      if (railCols && railCols.length > 0) {
        any = pushCircleList(railCols) || any;
      }
      if (transitCols && transitCols.length > 0) {
        any = pushCircleList(transitCols) || any;
      }
      if (roadblockCols && roadblockCols.length > 0) {
        any = pushCircleList(roadblockCols) || any;
      }
      if (realismCols) {
        any = pushCircleList(realismCols) || any;
      }
      if (!any) break;
    }
    if (
      !this.activeInterior &&
      !this.activeGta6Interior &&
      !this.stateWorlds?.active &&
      this.customMapSystem?.isActive()
    ) {
      const cm = this.customMapSystem.resolveHorizontal(nx, nz, radius, prevGroundY);
      nx = cm.x;
      nz = cm.z;
      if (cm.hit) hit = true;
    }
    return { x: nx, z: nz, hit };
  }

  private updateSimulation(dt: number): void {
    this.elapsed += dt;
    if (
      this.mainWorldGroup.visible &&
      !this.stateWorlds?.active &&
      !this.activeInterior &&
      !this.activeGta6Interior
    ) {
      this.mapRealism?.update(dt, this.elapsed);
      this.curvedHighways?.update(this.gameTimeHours);
    }
    if (this.policeTipCooldown > 0) {
      this.policeTipCooldown = Math.max(0, this.policeTipCooldown - dt);
    }
    const hintYNow = this.currentVehicle ? this.currentVehicle.y : this.activeRig.group.position.y;
    this.curvedHighways?.setQueryY(hintYNow);
    if (this.customMapSystem?.isActive()) {
      this.customMapSystem.setHintY(hintYNow);
    }

    if (this.dayCycleAuto && this.phase === 'playing') {
      this.gameTimeHours = (this.gameTimeHours + dt * 0.14) % 24;
    }

    // Dynamic Tropical Weather Auto-Cycle + Wetness + Lightning
    if (this.weatherAuto && this.phase === 'playing') {
      this.weatherAutoTimer -= dt;
      if (this.weatherAutoTimer <= 0) {
        const order: WeatherType[] = ['clear', 'rain', 'storm', 'clear'];
        const nextIdx = (order.indexOf(this.weather) + 1) % order.length;
        this.weather = order[nextIdx];
        this.weatherAutoTimer = this.weather === 'clear' ? 58 : 38;
      }
    }

    const targetWet = this.weather === 'clear' ? 0 : 1;
    if (Math.abs(this.wetness - targetWet) > 0.002) {
      const rate = targetWet > this.wetness ? 0.42 : 0.22;
      this.wetness = THREE.MathUtils.lerp(this.wetness, targetWet, Math.min(1, dt * rate));
      const roadRough = THREE.MathUtils.lerp(0.85, 0.16, this.wetness);
      const roadMetal = THREE.MathUtils.lerp(0.06, 0.56, this.wetness);
      const roadEnv = 1.0 + this.wetness * 1.15;
      for (const rm of this.world.roadMaterials) {
        rm.roughness = roadRough;
        rm.metalness = roadMetal;
        rm.envMapIntensity = roadEnv;
      }
      this.world.sidewalkMat.roughness = THREE.MathUtils.lerp(0.85, 0.28, this.wetness);
      this.world.sidewalkMat.envMapIntensity = 0.85 + this.wetness * 0.6;
      this.world.puddleMat.opacity = this.wetness * 0.62;
      this.world.puddleMat.envMapIntensity = 1.2 + this.wetness * 1.3;
    }

    const rainInt =
      this.phase === 'paused' ? 0 : this.weather === 'storm' ? 1.0 : this.weather === 'rain' ? 0.52 : 0;
    gameAudio.setRainAmbience(rainInt);
    const ambBiome = this.stateWorlds?.active ?? null;
    const ambX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const ambCruising =
      this.airportSystem?.getPhase() === 'cruising_clouds' ||
      this.railwaySystem?.getPhase() === 'cruising_tracks' ||
      Boolean(this.transitSystem?.isCruising());
    gameAudio.updateWorldAmbience(dt, {
      active: this.phase === 'playing' && !ambCruising && !this.cutscenes?.isActive(),
      indoors: this.activeInterior !== null || this.activeGta6Interior !== null,
      isNight: this.gameTimeHours < 5.6 || this.gameTimeHours >= 19.2,
      isCold: Boolean(ambBiome?.isCold),
      isCoastal: Boolean(
        ambBiome?.biome === 'goa' ||
          ambBiome?.biome === 'mumbai' ||
          ambBiome?.biome === 'kerala' ||
          (!ambBiome && ambX > 76),
      ),
      isMainCity: !ambBiome && !this.customMapSystem?.isReplacingCity(),
      isSpiritual: Boolean(ambBiome?.biome === 'ladakh' || ambBiome?.biome === 'varanasi' || ambBiome?.biome === 'kashmir'),
      rainIntensity: rainInt,
      elapsed: this.elapsed,
    });

    if (this.weather === 'storm' && this.phase !== 'paused') {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.lightningTimer = 5.5 + Math.random() * 8.5;
        this.cameraShake = Math.max(this.cameraShake, 0.24);
        gameAudio.playThunder();
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.6);
    }
    this.updateDayNightLighting();
    this.updateRain(dt);
    this.updateOceanWaves(dt);

    if (this.spotCooldown > 0) this.spotCooldown = Math.max(0, this.spotCooldown - dt);
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.tankCooldown > 0) this.tankCooldown = Math.max(0, this.tankCooldown - dt);
    if (this.attackAnimTimer > 0) this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
    if (this.gunfireAlertTimer > 0) this.gunfireAlertTimer = Math.max(0, this.gunfireAlertTimer - dt);
    if (this.heistCooldown > 0) this.heistCooldown = Math.max(0, this.heistCooldown - dt);
    if (this.yachtCooldown > 0) this.yachtCooldown = Math.max(0, this.yachtCooldown - dt);
    for (const key of Object.keys(this.atmCooldowns)) {
      if (this.atmCooldowns[key] > 0) {
        this.atmCooldowns[key] = Math.max(0, this.atmCooldowns[key] - dt);
      }
    }
    for (const key of Object.keys(this.storeRobCooldowns)) {
      if (this.storeRobCooldowns[key] > 0) {
        this.storeRobCooldowns[key] = Math.max(0, this.storeRobCooldowns[key] - dt);
      }
    }
    if (this.extraPatrolTimer > 0) this.extraPatrolTimer = Math.max(0, this.extraPatrolTimer - dt);
    if (this.payNSprayCooldown > 0) this.payNSprayCooldown = Math.max(0, this.payNSprayCooldown - dt);
    if (this.vehiclePuncturedTimer > 0) {
      this.vehiclePuncturedTimer = Math.max(0, this.vehiclePuncturedTimer - dt);
    }
    if (this.nitroWhooshCooldown > 0) {
      this.nitroWhooshCooldown = Math.max(0, this.nitroWhooshCooldown - dt);
    }
    if (this.wantedStars >= 2 && this.phase === 'playing') {
      this.policeScannerTimer -= dt;
      if (this.policeScannerTimer <= 0) {
        this.policeScannerTimer = 8.5 + Math.random() * 5.0;
        gameAudio.playPoliceScanner();
      }
    }

    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
      if (this.activeRig.muzzleFlash) {
        this.activeRig.muzzleFlash.visible = this.muzzleFlashTimer > 0;
      }
      if (this.activeRig.leftMuzzleFlash) {
        this.activeRig.leftMuzzleFlash.visible =
          this.muzzleFlashTimer > 0 &&
          this.dualWield &&
          (this.equippedWeapon === 'pistol' || this.equippedWeapon === 'smg');
      }
    }

    if (this.reloadTimer > 0) {
      this.reloadTimer = Math.max(0, this.reloadTimer - dt);
      if (this.reloadTimer <= 0.36 && !this.reloadClickPlayed) {
        this.reloadClickPlayed = true;
        gameAudio.playReloadClick();
      }
      if (this.reloadTimer <= 0) {
        const w = this.getWeaponSpec(this.equippedWeapon);
        const needed = w.maxMag - w.ammo;
        const load = Math.min(needed, w.reserveAmmo);
        w.ammo += load;
        w.reserveAmmo -= load;
      }
    }

    if (this.crashFlashAlpha > 0) {
      this.crashFlashAlpha = Math.max(0, this.crashFlashAlpha - dt * 1.15);
    }
    if (this.upiTimer > 0 && this.upiPayment) {
      this.upiTimer = Math.max(0, this.upiTimer - dt);
      if (this.upiPayment.status === 'scanning' && this.upiTimer <= 1.75) {
        this.upiPayment = { ...this.upiPayment, status: 'paid' };
        gameAudio.playUpiSuccess();
        this.emitHud();
      } else if (this.upiTimer <= 0) {
        this.upiPayment = null;
        this.emitHud();
      }
    }
    if (this.sipTimer > 0) {
      this.sipTimer = Math.max(0, this.sipTimer - dt);
      if (!this.currentVehicle && Math.random() < 0.08) {
        const gy = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
        this.spawnBurst(
          this.playerX + Math.sin(this.playerHeading) * 0.25,
          gy + this.playerY + 1.48,
          this.playerZ + Math.cos(this.playerHeading) * 0.25,
          1,
          0xf8fafc,
          0.9,
        );
      }
    }
    if (this.fistBumpTimer > 0) this.fistBumpTimer = Math.max(0, this.fistBumpTimer - dt);
    if (this.recoilKick > 0) this.recoilKick = Math.max(0, this.recoilKick - dt * 8.5);
    if (this.skidStopTimer > 0) this.skidStopTimer = Math.max(0, this.skidStopTimer - dt);
    if (this.meleeComboResetTimer > 0) {
      this.meleeComboResetTimer = Math.max(0, this.meleeComboResetTimer - dt);
      if (this.meleeComboResetTimer <= 0) this.meleeComboStep = 0;
    }
    if (this.carWashSfxCooldown > 0) {
      this.carWashSfxCooldown = Math.max(0, this.carWashSfxCooldown - dt);
    }
    if (
      !this.activeInterior &&
      !this.stateWorlds?.active &&
      this.currentVehicle &&
      !this.currentVehicle.wrecked &&
      (this.currentVehicle.dirtLevel ?? 0) > 0.25 &&
      this.carWashTimer <= 0 &&
      Math.hypot(this.currentVehicle.x - 50, this.currentVehicle.z - 38) < 4.6
    ) {
      this.startCarWash(this.currentVehicle, true);
    }
    if (this.carWashTimer > 0) {
      this.carWashTimer = Math.max(0, this.carWashTimer - dt);
      const rollers = this.world.carWashRollers;
      if (rollers[0]) rollers[0].rotation.y += dt * 11.5;
      if (rollers[1]) rollers[1].rotation.y -= dt * 11.5;
      if (rollers[2]) rollers[2].rotation.x += dt * 11.5;
      if (this.carWashSfxCooldown <= 0 && this.carWashTimer > 0.6) {
        this.carWashSfxCooldown = 0.72;
        gameAudio.playCarWashSpray();
      }
      if (Math.random() < 0.45) {
        this.spawnBurst(
          50 + (Math.random() - 0.5) * 4.5,
          1.4 + Math.random() * 1.4,
          38 + (Math.random() - 0.5) * 4.5,
          2,
          Math.random() < 0.55 ? 0xf8fafc : 0x38bdf8,
          2.6,
        );
      }
      if (this.carWashVehicle && !this.carWashVehicle.wrecked) {
        const cv = this.carWashVehicle;
        cv.dirtLevel = Math.max(0, (cv.dirtLevel ?? 0) - dt * 0.45);
        cv.hoodPopped = 0;
        if (cv.dirtLevel <= 0.01) {
          cv.dirtLevel = 0;
          cv.rig.paintMat.color.setHex(cv.baseColor);
          cv.rig.paintMat.roughness = cv.spec.kind === 'rickshaw' ? 0.32 : 0.14;
        }
      }
      if (this.carWashTimer <= 0) this.carWashVehicle = null;
    }

    if (this.firingHeld && this.fireCooldown <= 0 && this.phase === 'playing') {
      this.performPlayerAttack();
    }

    if (this.equippedWeapon === 'minigun' && (this.firingHeld || this.attackAnimTimer > 0)) {
      this.minigunSpinAngle += dt * 28;
      const mg = this.activeRig.weapons?.minigun;
      mg?.traverse((ch) => {
        if (ch.userData.isMinigunBarrels) ch.rotation.z = this.minigunSpinAngle;
      });
    }

    if (this.patangCooldown > 0) {
      this.patangCooldown = Math.max(0, this.patangCooldown - dt);
    }
    if (this.festivalMode && this.phase === 'playing') {
      this.festivalFireworkTimer -= dt;
      if (this.festivalFireworkTimer <= 0) {
        this.festivalFireworkTimer = 1.9 + Math.random() * 1.8;
        const fColors = [0xf97316, 0xfacc15, 0x22d3ee, 0x34d399, 0xf43f5e];
        const fCol = fColors[Math.floor(Math.random() * fColors.length)];
        const baseX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
        const baseZ = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
        const fx = baseX + (Math.random() - 0.5) * 70;
        const fy = 26 + Math.random() * 18;
        const fz = baseZ + (Math.random() - 0.5) * 70;
        this.spawnBurst(fx, fy, fz, 18, fCol, 9.2);
        gameAudio.playCheckpoint();
      }
    }

    const waveAmp = this.weather === 'storm' ? 0.28 : 0.16;
    for (const b of this.world.boats) {
      b.group.position.y = b.baseY + Math.sin(this.elapsed * 1.45 + b.phase) * waveAmp;
      b.group.rotation.z = Math.sin(this.elapsed * 1.15 + b.phase) * (this.weather === 'storm' ? 0.065 : 0.035);
    }
    this.world.oceanFoamStrip.position.x = 101.6 + Math.sin(this.elapsed * 1.45) * 0.85;
    (this.world.oceanFoamStrip.material as THREE.MeshBasicMaterial).opacity =
      0.42 + Math.sin(this.elapsed * 1.45) * 0.18;
    this.world.fountainWater.position.y = 0.56 + Math.sin(this.elapsed * 3.1) * 0.025;
    this.world.ferrisWheel.rotation.z += dt * 0.26;
    this.world.radarDish.rotation.y += dt * 1.35;
    this.world.area69RadarDish.rotation.y += dt * 1.15;
    this.world.lighthouseBeacon.rotation.y += dt * 0.9;
    if (this.world.schoolGateRing.visible) {
      this.world.schoolGateRing.rotation.z += dt * 1.9;
    }
    if (this.area69AlertCooldown > 0) this.area69AlertCooldown = Math.max(0, this.area69AlertCooldown - dt);
    if (this.phase === 'playing' && !this.activeInterior && !this.stateWorlds?.active) {
      const pX69 = this.currentVehicle ? this.currentVehicle.x : this.playerX;
      const pZ69 = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
      if (pX69 >= -262 && pX69 <= -184 && pZ69 >= -26 && pZ69 <= 66 && this.area69AlertCooldown <= 0) {
        this.area69AlertCooldown = 14;
        if (this.wantedStars < 5) {
          this.wantedStars = 5;
          this.wantedCooldown = 18;
          gameAudio.playPoliceScanner();
          this.showBanner(
            'RESTRICTED AREA 69 BREACHED!',
            '5-STAR MILITARY ALERT! Grab the Black Project Jetpack & escape!',
            'alert',
          );
        }
      }
    }

    // Living Bharat World Animations: Amar Jawan Jyoti Flame, Tiranga Flags, Aarti Diyas & Soaring Birds
    const flamePulse = 0.9 + Math.sin(this.elapsed * 14) * 0.18 + Math.cos(this.elapsed * 23) * 0.1;
    this.world.indiaGateFlame.scale.set(0.95, flamePulse, 0.95);
    for (const wf of this.world.wavingFlags) {
      wf.cloth.rotation.y = Math.sin(this.elapsed * 4.2 + wf.phase) * 0.24;
      wf.cloth.rotation.z = Math.cos(this.elapsed * 3.1 + wf.phase) * 0.06;
    }
    for (const dm of this.world.diyaMeshes) {
      dm.mesh.position.y = dm.baseY + Math.sin(this.elapsed * 2.4 + dm.phase) * 0.04;
      dm.mesh.rotation.y += dt * 0.8;
    }
    for (const sb of this.world.soaringBirds) {
      const ang = this.elapsed * sb.speed + sb.phase;
      sb.group.position.x = sb.cx + Math.cos(ang) * sb.radius;
      sb.group.position.z = sb.cz + Math.sin(ang) * sb.radius;
      sb.group.position.y = sb.baseY + Math.sin(ang * 2.0) * 1.1;
      sb.group.rotation.y = -ang;
      const flap = Math.sin(this.elapsed * 8.5 + sb.phase) * 0.42;
      sb.leftWing.rotation.z = flap;
      sb.rightWing.rotation.z = -flap;
    }

    // Animated 3-car walk-in Elevated Metro Rail Train looping around Mainland ring (radius 58)
    const TWO_PI = Math.PI * 2;
    const stopAngles = [0, Math.PI];
    const stopNames = ['East Central', 'Wynwood West'];
    const prevMetroSpeed = this.metroSpeed;
    if (this.metroDwellTimer > 0) {
      this.metroDwellTimer = Math.max(0, this.metroDwellTimer - dt);
      this.metroSpeed = 0;
      const wantOpen = this.metroDwellTimer > 0.65 ? 0.58 : 0;
      this.metroDoorAnim += (wantOpen - this.metroDoorAnim) * (1 - Math.exp(-8 * dt));
      if (this.metroDwellTimer <= 0) {
        const nextIdx = (this.metroLastStop + 1) % 2;
        this.metroNextStation = stopNames[nextIdx];
        if (this.isRidingMetro) {
          gameAudio.playDoorBeep();
          this.voiceAnnouncer?.speak(
            `Kripya dhyan dein, darwaze band ho rahe hain. Agla station ${this.metroNextStation}.`,
            { category: 'metro', priority: 'normal', preferHindi: true, rate: 0.98, cooldownMs: 1200 },
          );
        }
      }
    } else {
      let targetSpd = 0.24;
      const normA = ((this.metroAngle % TWO_PI) + TWO_PI) % TWO_PI;
      for (let si = 0; si < 2; si++) {
        let diff = stopAngles[si] - normA;
        if (diff < 0) diff += TWO_PI;
        if (diff < 0.025 && si !== this.metroLastStop) {
          this.metroLastStop = si;
          this.metroNextStation = stopNames[si];
          this.metroDwellTimer = 3.6;
          targetSpd = 0;
          if (this.isRidingMetro) {
            gameAudio.playDoorBeep();
            gameAudio.playBrakeHiss(0.42);
            this.voiceAnnouncer?.speak(
              `${stopNames[si]} Metro Station. Darwaze khul rahe hain. Doors opening on the platform side.`,
              { category: 'metro', priority: 'normal', preferHindi: true, rate: 0.97, cooldownMs: 1200 },
            );
          }
          break;
        }
        if (diff < 0.22 && si !== this.metroLastStop) {
          targetSpd = Math.min(targetSpd, Math.max(0.04, (diff / 0.22) * 0.24));
        }
        if (diff > 0.35 && diff < Math.PI && si === this.metroLastStop) {
          this.metroLastStop = -1;
        }
      }
      this.metroSpeed += (targetSpd - this.metroSpeed) * (1 - Math.exp(-3.5 * dt));
      this.metroAngle = (this.metroAngle + this.metroSpeed * dt) % TWO_PI;
      this.metroDoorAnim += (0 - this.metroDoorAnim) * (1 - Math.exp(-10 * dt));
      const nextIdx = normA > 0.05 && normA <= Math.PI + 0.05 ? 1 : 0;
      this.metroNextStation = stopNames[nextIdx];
    }
    const mx = Math.cos(this.metroAngle) * 58;
    const mz = Math.sin(this.metroAngle) * 58;
    const mHeading = Math.atan2(-Math.sin(this.metroAngle), Math.cos(this.metroAngle));
    this.world.metroTrain.position.set(mx, 0, mz);
    this.world.metroTrain.rotation.y = mHeading;
    const metroRig = this.world.metroTrain.userData?.metroRig as
      | {
          doors: Array<{ mesh: THREE.Mesh; baseZ: number; dir: number }>;
          straps: THREE.Group[];
          doorLedMat: THREE.MeshBasicMaterial;
        }
      | undefined;
    if (metroRig) {
      for (let i = 0; i < metroRig.doors.length; i++) {
        const d = metroRig.doors[i];
        d.mesh.position.z = d.baseZ + d.dir * this.metroDoorAnim;
      }
      const metroAccel = THREE.MathUtils.clamp((this.metroSpeed - prevMetroSpeed) / Math.max(dt, 0.016), -0.4, 0.4);
      const swayTarget = -metroAccel * 0.65 + (this.metroSpeed > 0.02 ? Math.sin(this.elapsed * 3.8) * 0.045 : 0);
      this.metroStrapSwing += (swayTarget - this.metroStrapSwing) * (1 - Math.exp(-6.5 * dt));
      for (let i = 0; i < metroRig.straps.length; i++) {
        metroRig.straps[i].rotation.x = this.metroStrapSwing;
      }
      if (this.metroDwellTimer > 0.65) {
        metroRig.doorLedMat.color.setHex(0x10b981);
      } else if (this.metroDwellTimer > 0) {
        metroRig.doorLedMat.color.setHex(Math.floor(this.elapsed * 8) % 2 === 0 ? 0xf59e0b : 0x451a03);
      } else {
        metroRig.doorLedMat.color.setHex(0xef4444);
      }
    }

    // Cycle 4-way city traffic signals across all 18 intersections (16s loop with All-Red clearance)
    const sigT = this.elapsed % 16;
    const nsGreen = sigT < 6.2;
    const nsAmber = sigT >= 6.2 && sigT < 7.5;
    const nsRed = sigT >= 7.5;
    const ewGreen = sigT >= 8.0 && sigT < 14.2;
    const ewAmber = sigT >= 14.2 && sigT < 15.5;
    const ewRed = sigT < 8.0 || sigT >= 15.5;
    const sigLit = this.gameTimeHours >= 18.0 || this.gameTimeHours < 6.5 || this.weather !== 'clear' ? 3.4 : 2.6;
    for (const sig of this.world.trafficSignals) {
      sig.rig.nsGreen.emissiveIntensity = nsGreen ? sigLit : 0.08;
      sig.rig.nsAmber.emissiveIntensity = nsAmber ? sigLit : 0.08;
      sig.rig.nsRed.emissiveIntensity = nsRed ? sigLit : 0.08;
      sig.rig.ewGreen.emissiveIntensity = ewGreen ? sigLit : 0.08;
      sig.rig.ewAmber.emissiveIntensity = ewAmber ? sigLit : 0.08;
      sig.rig.ewRed.emissiveIntensity = ewRed ? sigLit : 0.08;
    }

    if (this.world.missionBeaconGroup.visible) {
      this.world.missionBeaconGroup.rotation.y += dt * 1.6;
    }
    if (this.world.waypointBeaconGroup.visible) {
      this.world.waypointBeaconGroup.rotation.y += dt * 2.1;
    }
    if (this.world.jobBeaconGroup.visible) {
      this.world.jobBeaconGroup.rotation.y += dt * 2.3;
    }
    if (this.world.raceBeaconGroup.visible) {
      this.world.raceBeaconGroup.rotation.y += dt * 2.6;
    }
    if (this.world.boatRaceBeaconGroup.visible) {
      this.world.boatRaceBeaconGroup.rotation.y += dt * 2.1;
      this.world.boatRaceBeaconGroup.position.y = Math.sin(this.elapsed * 2.2) * 0.14;
    }
    const booth = this.world.shootingRangeBooth;
    for (let i = 0; i < booth.targets.length; i++) {
      const t = booth.targets[i];
      const baseX = (i - 1) * 1.45;
      t.position.x = baseX + Math.sin(this.elapsed * (1.8 + i * 0.55) + i * 1.3) * 0.65;
    }
    for (const s of this.world.stashes) {
      if (!s.collected) {
        s.mesh.rotation.y += dt * 1.8;
        s.mesh.position.y = 1.4 + Math.sin(this.elapsed * 2.4 + s.x) * 0.25;
      }
    }
    for (const rp of this.world.rampages) {
      if (!rp.completed && !rp.active) {
        rp.mesh.rotation.y += dt * 2.2;
        rp.mesh.position.y = 1.45 + Math.sin(this.elapsed * 2.8 + rp.x) * 0.22;
      }
    }
    for (const ld of this.world.lootDrops) {
      if (!ld.collected) {
        ld.mesh.rotation.y += dt * 2.0;
        ld.mesh.position.y = 0.72 + Math.sin(this.elapsed * 3.0 + ld.x) * 0.12;
      }
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.storyBanner = null;
    }
    if (this.npcChatterTimer > 0) {
      this.npcChatterTimer -= dt;
      if (this.npcChatterTimer <= 0) this.npcChatter = null;
    }
    if (this.damageIndicator) {
      this.damageIndicator.timer -= dt;
      if (this.damageIndicator.timer <= 0) this.damageIndicator = null;
    }
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    }
    if (this.emoteTimer > 0) {
      this.emoteTimer -= dt;
      if (this.emoteTimer <= 0) this.activeEmote = null;
    }
    if (this.specialActiveTimer > 0) {
      this.specialActiveTimer = Math.max(0, this.specialActiveTimer - dt);
    } else if (this.phase === 'playing') {
      this.specialMeter = Math.min(100, this.specialMeter + dt * 2.2);
    }
    for (let pi = this.actionPopups.length - 1; pi >= 0; pi--) {
      const pid = this.actionPopups[pi].id;
      const t = (this.popupTimers.get(pid) ?? 0) - dt;
      if (t <= 0) {
        this.popupTimers.delete(pid);
        this.actionPopups.splice(pi, 1);
      } else {
        this.popupTimers.set(pid, t);
      }
    }

    // Wet-weather clothing sheen & hit-flash tint
    const pRig = this.activeRig;
    const clothRough = THREE.MathUtils.lerp(0.82, 0.24, this.wetness);
    const flashOn = this.hitFlashTimer > 0;
    for (const mat of [pRig.topMat, pRig.innerShirtMat, pRig.pantsMat]) {
      if (!mat) continue;
      mat.roughness = clothRough;
      if (flashOn) {
        mat.emissive.setHex(0xf43f5e);
        mat.emissiveIntensity = 0.45;
      } else if (mat.emissiveIntensity > 0) {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    }

    const inBiome = Boolean(this.stateWorlds?.active);
    this.updateWorldLodAndCulling();
    if (!inBiome) {
      this.updateTrafficAndPatrols(dt);
      this.updateCoastGuard(dt);
      this.updatePoliceChopper(dt);
      this.updateInteriors(dt);
      this.updateDestructibleProps(dt);
      this.updatePoliceRoadblocks(dt);
      this.updateDynamicSpikeStrips(dt);
      this.updateRaceRivals(dt);
      this.cricketController.update(dt);
      if (this.phase === 'playing') {
        this.updateHotwire(dt);
        this.updateDhabaShift(dt);
        this.updateBossAmbushSpawner(dt);
      }
      this.updateNpcs(dt);
      this.updateShopkeepers(dt);
    } else {
      const bpx = this.currentVehicle ? this.currentVehicle.x : this.playerX;
      const bpz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
      this.stateWorlds.update(
        dt,
        bpx,
        bpz,
        (idx, total) => {
          gameAudio.playStashPickup();
          const m = this.stateWorlds.missionState;
          if (m) this.setCustomWaypoint(m.targetX, m.targetZ);
          this.pushPopup(`Checkpoint ${idx}/${total}`, 'cyan');
        },
        (reward, title) => {
          this.cash += reward;
          this.respect += 200;
          this.customWaypoint = null;
          this.completedStateChallenges.add(`${this.stateWorlds.activeStateId}:${title}`);
          gameAudio.playCashRegister();
          this.showBanner('Challenge Complete', `${title} · +$${reward.toLocaleString()}`, 'sunset');
          this.saveCareer();
          this.emitHud();
        },
        (title) => {
          this.customWaypoint = null;
          this.showBanner('Time Up', `${title} failed — try again at the beacon!`, 'alert');
          this.emitHud();
        },
        this.gameTimeHours < 6 || this.gameTimeHours >= 18.5,
        this.wantedStars,
        () => this.triggerOutcome('busted', 'State Highway Patrol apprehended you ($500 Bail)'),
      );
      const activeCity = this.stateWorlds.getCityAt(bpx, bpz);
      if (activeCity && activeCity.name !== this.currentCityName) {
        this.currentCityName = activeCity.name;
        this.showBanner(
          `${activeCity.name} · ${this.stateWorlds.active?.stateInfo.shortName ?? ''}`,
          `${activeCity.tagline} · ${activeCity.specialty}`,
          'sunset',
        );
        this.voiceAnnouncer?.speak(
          `${activeCity.name} mein swagat hai! Yahan ka ${activeCity.specialty} zaroor dekhein.`,
          { priority: 'normal', preferHindi: true, cooldownMs: 5500 },
        );
        this.emitHud();
      } else if (!activeCity && this.currentCityName) {
        this.currentCityName = null;
        this.emitHud();
      }
    }
    this.updateBullets(dt);
    this.updateExplosiveProjectilesAndHazards(dt);
    this.updateShellCasings(dt);

    if (this.phase === 'title') {
      this.hideTrafficNearLobby();
      this.lobbyStage?.update(
        dt,
        this.elapsed,
        this.camera,
        this.protagonist,
        this.rigs,
        this.customGlb,
        this.gameTimeHours,
        this.weather,
      );
      this.keyLight.position.set(
        LOBBY_STAGE_CENTER.x + 28,
        LOBBY_STAGE_Y + 34,
        LOBBY_STAGE_CENTER.z + 32,
      );
      this.keyLight.target.position.set(LOBBY_STAGE_CENTER.x, LOBBY_STAGE_Y + 0.8, LOBBY_STAGE_CENTER.z);
      this.keyLight.target.updateMatrixWorld();
      this.updateParticles(dt);
      return;
    }


    if (this.lastHornTimer > 0) this.lastHornTimer = Math.max(0, this.lastHornTimer - dt);
    if (this.stateTrafficBumpCooldown > 0) this.stateTrafficBumpCooldown = Math.max(0, this.stateTrafficBumpCooldown - dt);
    if (this.phase !== 'playing') return;

    if (this.cutscenes?.isActive()) {
      this.cutscenes.update(dt);
      this.updateCamera(dt);
      this.updateParticles(dt);
      return;
    }

    if (this.outcomeState) {
      this.updateCamera(dt);
      this.updateParticles(dt);
      return;
    }

    // Real-time Air Bharat Airport & NPC Boarding Flight System
    const apX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const apZ = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.airportSystem.update(dt, apX, apZ, this.activeRig, this._biomeScratchVec);
    if (this.airportSystem.isCinematicActive()) {
      const ph = this.airportSystem.getPhase();
      if (ph === 'checkin_queue' || ph === 'boarding_tarmac' || ph === 'deboarding') {
        this.playerX = this._biomeScratchVec.x;
        this.playerZ = this._biomeScratchVec.z;
      }
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
      }
      this.updateCamera(dt);
      this.keyLight.position.set(
        this.camera.position.x + this.sunOffsetX,
        this.sunOffsetY,
        this.camera.position.z + this.sunOffsetZ,
      );
      this.keyLight.target.position.set(this.camera.position.x, 0, this.camera.position.z);
      this.updateParticles(dt);
      return;
    }

    // Real-time Indian Railway (Vande Bharat Express) System
    this.railwaySystem?.update(dt, apX, apZ, this.activeRig, this._biomeScratchVec, this.weather !== 'clear');
    if (this.railwaySystem?.isCinematicActive()) {
      const ph = this.railwaySystem.getPhase();
      if (ph === 'ticket_queue' || ph === 'boarding_platform' || ph === 'deboarding') {
        this.playerX = this._biomeScratchVec.x;
        this.playerZ = this._biomeScratchVec.z;
      }
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
      }
      this.updateCamera(dt);
      this.keyLight.position.set(
        this.camera.position.x + this.sunOffsetX,
        this.sunOffsetY,
        this.camera.position.z + this.sunOffsetZ,
      );
      this.keyLight.target.position.set(this.camera.position.x, 0, this.camera.position.z);
      this.updateParticles(dt);
      return;
    }

    // Real-time Volvo AC Bus & Sagarika Luxury Cruise Ship Transit System
    if (
      this.transitSystem?.update(
        dt,
        apX,
        apZ,
        this.activeRig,
        this._biomeScratchVec,
        this.weather === 'rain' || this.weather === 'storm',
      )
    ) {
      const tph = this.transitSystem.getPhase();
      if (tph === 'ticket_queue' || tph === 'boarding' || tph === 'deboarding') {
        this.playerX = this._biomeScratchVec.x;
        this.playerZ = this._biomeScratchVec.z;
        this.activeRig.group.position.set(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ), this.playerZ);
      }
      if (this.currentVehicle) {
        this.currentVehicle.speed = 0;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
      }
      this.updateCamera(dt);
      this.keyLight.position.set(
        this.camera.position.x + this.sunOffsetX,
        this.camera.position.y + 48,
        this.camera.position.z + this.sunOffsetZ,
      );
      this.keyLight.target.position.set(this.camera.position.x, this.camera.position.y - 4, this.camera.position.z);
      this.updateParticles(dt);
      return;
    }

    // GTA 6 Atmosphere, Smart Police/Witness, Destructible Props, Walkable Interiors & Planned Heist
    if (this.releaseFlashAlpha > 0) {
      this.releaseFlashAlpha = Math.max(0, this.releaseFlashAlpha - dt * 1.45);
    }
    const isMainOutdoor = !this.stateWorlds?.active && this.activeInterior === null && this.activeGta6Interior === null;
    const veh = this.currentVehicle;
    const speedKmhNow = veh ? Math.abs(veh.speed) * 3.6 : 0;
    const stuntNow = Boolean(
      this.nitroActive || this.isWheelie || this.isDrifting || this.driftCombo > 1 || (!this.playerGrounded && this.playerVy > 3.2),
    );
    const stuntPulse = stuntNow && !this.prevStuntFlag;
    this.prevStuntFlag = stuntNow;

    this._sunDirScratch.set(this.sunOffsetX, this.sunOffsetY, this.sunOffsetZ - 80).normalize();
    this.gta6Atmosphere?.update({
      dt,
      elapsed: this.elapsed,
      timeOfDay: this.gameTimeHours,
      weather: this.weather,
      cameraPos: this.camera.position,
      sunDir: this._sunDirScratch,
      isMainCity: !this.stateWorlds?.active && !this.customMapSystem?.isReplacingCity(),
      isIndoors:
        this.activeInterior !== null ||
        (this.activeGta6Interior !== null &&
          this.activeGta6Interior !== 'penthouse' &&
          this.activeGta6Interior !== 'stadium'),
      isCruising:
        this.airportSystem?.getPhase() === 'cruising_clouds' ||
        this.railwaySystem?.getPhase() === 'cruising_tracks' ||
        Boolean(this.transitSystem?.isCruising()),
      playerX: apX,
      playerY: veh ? veh.y : this.world.getSurfaceHeight(apX, apZ) + this.playerY,
      playerZ: apZ,
      playerHeading: veh ? veh.heading : this.playerHeading,
      isDriving: Boolean(veh),
      headlightsIntact: Boolean(veh && !veh.headlightBroken),
      speedKmh: speedKmhNow,
      nitroActive: this.nitroActive,
      isSoftwareGl: this.isSoftwareGl,
      onPuddleSplash: (sx, sz) => {
        this.spawnBurst(sx, 0.25, sz, 7, 0xe0f2fe, 3.8);
        gameAudio.playWaterSplash(0.35);
      },
    });
    this.gta6World?.update({
      dt,
      elapsed: this.elapsed,
      isPlaying: this.phase === 'playing',
      isMainCity: !this.stateWorlds?.active,
      isIndoors: this.activeInterior !== null || this.activeGta6Interior !== null,
      isCinematic:
        Boolean(this.airportSystem?.isCinematicActive()) ||
        Boolean(this.railwaySystem?.isCinematicActive()) ||
        Boolean(this.transitSystem?.isCinematicActive()),
      weather: this.weather,
      wantedStars: this.wantedStars,
      playerX: apX,
      playerY: veh ? veh.y : this.world.getSurfaceHeight(apX, apZ) + this.playerY,
      playerZ: apZ,
      playerHeading: veh ? veh.heading : this.playerHeading,
      isDriving: Boolean(veh),
      isSprinting: !veh && Math.hypot(this.playerVx, this.playerVz) > 5.8,
      isAttacking: this.attackAnimTimer > 0.05,
      speedKmh: speedKmhNow,
      vehiclePunctured: this.vehiclePuncturedTimer > 0,
      currentVehicle: veh,
      vehicles: isMainOutdoor ? this.world.vehicles : [],
      npcs: isMainOutdoor ? this.world.npcs : [],
      hasActiveMission: Boolean(this.activeMission || this.activeRace || this.plannedHeist),
      stuntPulse,
      shotPoint: this.lastShotPoint,
    });
    this.lastShotPoint = null;
    const isRainingNow = this.weather === 'rain' || this.weather === 'storm';
    const isNightOrDuskNow = this.gameTimeHours >= 17.5 || this.gameTimeHours < 6.5;
    if (this.highwayRealism) {
      const isBrakingNow = Boolean(
        veh &&
          (((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) && veh.speed > 1.5) ||
            this.heldKeys.has('Space') ||
            this.virtualInput.brake),
      );
      const hrOut = this.highwayRealism.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: isMainOutdoor && !this.customMapSystem?.isReplacingCity(),
        isRaining: isRainingNow,
        isStorm: this.weather === 'storm',
        currentVehicle: veh,
        isBraking: isBrakingNow,
        vehicles: isMainOutdoor ? this.world.vehicles : [],
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
        onFastagScan: (fee) => {
          this.cash = Math.max(0, this.cash - fee);
          gameAudio.playFastagBeep();
          this.pushPopup(`FASTag Scanned · Lane Open (-$${fee})`, 'cyan');
        },
        onSpeedBreakerHit: (intensity) => {
          gameAudio.playBumpThump(intensity);
          this.cameraShake = Math.max(this.cameraShake, 0.16 * intensity);
        },
      });
      this.lastBumpOffsetY = veh ? hrOut.bumpOffsetY : 0;
      this.lastBumpPitch = veh ? hrOut.bumpPitch : 0;
    } else {
      this.lastBumpOffsetY = 0;
      this.lastBumpPitch = 0;
    }
    if (this.cityMotion) {
      const isRotorAircraft = Boolean(veh && (veh.spec.kind === 'helicopter' || veh.spec.kind === 'fighter_jet'));
      const acX = veh ? veh.x : apX;
      const acZ = veh ? veh.z : apZ;
      const acGround = isRotorAircraft ? Math.max(0, this.world.getSurfaceHeight(acX, acZ)) : 0;
      const washIntensity = this.cityMotion.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: isMainOutdoor && !this.customMapSystem?.isReplacingCity(),
        isInMall: this.activeInterior === 'vice_mall',
        isNightOrDusk: isNightOrDuskNow,
        isRaining: isRainingNow,
        aircraftX: acX,
        aircraftY: veh ? veh.y : 0,
        aircraftZ: acZ,
        aircraftAltitude: isRotorAircraft && veh ? Math.max(0, veh.y - acGround) : 99,
        isRotorAircraft,
        isOverWater: isRotorAircraft && this.isWaterAt(acX, acZ),
      });
      if (washIntensity > 0.05) {
        this.cameraShake = Math.max(this.cameraShake, washIntensity * 0.055);
      }
    }
    const activeBiomeNow = this.stateWorlds?.active ?? null;
    if (this.worldMotionRealism) {
      const apGroundY = this.world.getSurfaceHeight(apX, apZ);
      this.worldMotionRealism.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: isMainOutdoor && !this.customMapSystem?.isReplacingCity(),
        isIndoors:
          this.activeInterior !== null ||
          (this.activeGta6Interior !== null &&
            this.activeGta6Interior !== 'penthouse' &&
            this.activeGta6Interior !== 'stadium'),
        isColdBiome: Boolean(activeBiomeNow?.isCold),
        isSnowyOrSandySurface: Boolean(
          this.isDirtOrSandAt(apX, apZ) ||
            activeBiomeNow?.biome === 'ladakh' ||
            activeBiomeNow?.biome === 'kashmir' ||
            activeBiomeNow?.biome === 'rajasthan' ||
            activeBiomeNow?.biome === 'goa',
        ),
        timeOfDayHours: this.gameTimeHours,
        weather: this.weather,
        playerX: apX,
        playerY: veh ? veh.y : apGroundY + this.playerY,
        playerZ: apZ,
        playerHeading: veh ? veh.heading : this.playerHeading,
        playerSpeed: veh ? Math.abs(veh.speed) : Math.hypot(this.playerVx, this.playerVz),
        isDriving: Boolean(veh),
        isGrounded: veh ? Math.abs(veh.y - apGroundY) < 0.85 : this.playerGrounded,
        isSwimming: this.isSwimming,
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
        coldNpcAnchors: activeBiomeNow?.extras.coldNpcAnchors,
        waterfallMistOrigins: activeBiomeNow?.extras.waterfallMistOrigins,
      });
    }
    if (this.trishul) {
      const tIsMain = isMainOutdoor && !this.customMapSystem?.isReplacingCity();
      const tIsIndoors =
        this.activeInterior !== null ||
        (this.activeGta6Interior !== null &&
          this.activeGta6Interior !== 'penthouse' &&
          this.activeGta6Interior !== 'stadium');
      const tGroundY = this.world.getSurfaceHeight(apX, apZ);
      this.trishul.update({
        dt,
        elapsed: this.elapsed,
        isMainCity: tIsMain,
        isIndoors: tIsIndoors,
        activeBiome: activeBiomeNow?.biome ?? 'main',
        playerX: apX,
        playerY: veh ? veh.y : tGroundY + this.playerY,
        playerZ: apZ,
        activeOutfit: this.activeOutfit[this.protagonist],
        wantedStars: this.wantedStars,
        isOutcomeActive: this.outcomeState !== null || this.phase !== 'playing',
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
        onTriggerRedAlert: (zoneName, reason) => this.handleRedAlertTriggered(zoneName, reason),
        onCountdownWarn: (zoneName, secondsLeft) => {
          gameAudio.playCheckpoint();
          if (secondsLeft === 5) {
            this.voiceAnnouncer?.speak(
              `Warning! ${zoneName} restricted defence area hai! Paanch second me bahar niklo!`,
              { category: 'trespass', priority: 'high', preferHindi: true, cooldownMs: 4000 },
            );
          }
        },
        onDamagePlayer: (amount, sx, sz) => this.damagePlayer(amount, sx, sz),
        onSirenPulse: () => gameAudio.playRedAlertSiren(),
      });
    }
    if (this.nextGenRealism) {
      const ngMain = isMainOutdoor && !this.customMapSystem?.isReplacingCity();
      const ngIndoors =
        this.activeInterior !== null ||
        (this.activeGta6Interior !== null &&
          this.activeGta6Interior !== 'penthouse' &&
          this.activeGta6Interior !== 'stadium');
      const ngGround = this.world.getSurfaceHeight(apX, apZ);
      const vk = veh?.spec.kind;
      const ngAir = Boolean(vk && (vk === 'helicopter' || vk === 'seaplane' || vk === 'fighter_jet' || vk === 'jetpack'));
      const ngWater = Boolean(vk && (vk === 'boat' || vk === 'jetski' || vk === 'airboat' || vk === 'submarine'));
      const ngAlt = veh ? Math.max(0, veh.y - Math.max(0, this.world.getSurfaceHeight(veh.x, veh.z))) : 0;
      this.nextGenRealism.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: ngMain,
        isIndoors: ngIndoors,
        gameTimeHours: this.gameTimeHours,
        weather: this.weather,
        playerX: apX,
        playerY: veh ? veh.y : ngGround + this.playerY,
        playerZ: apZ,
        playerHeading: veh ? veh.heading : this.playerHeading,
        playerSpeed: veh ? Math.abs(veh.speed) : Math.hypot(this.playerVx, this.playerVz),
        playerGrounded: veh ? ngAlt < 0.75 : this.playerGrounded,
        playerRagdollActive: this.playerRagdollTimer > 0,
        playerRig: this.activeRig,
        vehicle: veh
          ? {
              x: veh.x,
              y: veh.y,
              z: veh.z,
              vx: veh.vx,
              vz: veh.vz,
              heading: veh.heading,
              speed: veh.speed,
              steerAngle: veh.steerAngle,
              isBraking: Boolean(
                ((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) && veh.speed > 1.5) ||
                  this.heldKeys.has('Space') ||
                  this.virtualInput.brake,
              ),
              isAirCraft: ngAir,
              isWaterCraft: ngWater,
              isAirborne: ngAlt > 0.75,
              isHelicopter: vk === 'helicopter',
              altitude: ngAlt,
              width: veh.spec.width,
              length: veh.spec.length,
              rig: veh.rig,
            }
          : null,
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
      });
      this.nextGenWorldFX?.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: ngMain,
        isIndoors: ngIndoors,
        gameTimeHours: this.gameTimeHours,
        weather: this.weather,
        playerX: apX,
        playerZ: apZ,
        hemiLight: this.hemiLight,
        vehicle: veh
          ? {
              x: veh.x,
              y: veh.y,
              z: veh.z,
              speed: veh.speed,
              steerAngle: veh.steerAngle,
              hpRatio: veh.hp / Math.max(1, veh.maxHp),
              isAirCraft: ngAir,
              isWaterCraft: ngWater,
              rig: veh.rig,
            }
          : null,
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
      });
      this.bharatProPack?.update(
        dt,
        apX,
        veh ? veh.y : ngGround + this.playerY,
        apZ,
        veh ? veh.heading : this.playerHeading,
        this.weather,
        veh ?? null,
        this.world.vehicles,
      );
      const isSnowRegion = Boolean(this.stateWorlds.active?.isCold);
      const isVehBraking = Boolean(
        veh &&
          (((this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) && veh.speed > 1.5) ||
            this.heldKeys.has('Space') ||
            this.virtualInput.brake),
      );
      this.ultra3DAnim?.update({
        dt,
        playerX: apX,
        playerY: veh ? veh.y : ngGround + this.playerY,
        playerZ: apZ,
        gameTimeHours: this.gameTimeHours,
        weather: this.weather,
        isSnowRegion,
        activeVehicle: veh ?? null,
        isBraking: isVehBraking,
        nitroActive: Boolean(this.nitroActive),
        playerRig: this.activeRig ?? null,
      });
      this.soukMosqueFx?.update({
        dt,
        gameTimeHours: this.gameTimeHours,
        weather: this.weather,
        isMainOutdoor: ngMain,
      });
      this.asiaGym?.update({
        dt,
        playerX: apX,
        playerZ: apZ,
        isMainOutdoor: ngMain,
      });
      this.isroOffice?.update({
        dt,
        isMainOutdoor: ngMain,
      });
      this.melaPark?.update({
        dt,
        isMainOutdoor: ngMain,
      });
      this.realIndia?.update({
        dt,
        playerX: apX,
        playerZ: apZ,
        activeVehicle: veh ?? null,
        weather: this.weather,
        gameTimeHours: this.gameTimeHours,
        isMainOutdoor: ngMain,
      });
      this.realismPack?.update({
        dt,
        playerX: apX,
        playerZ: apZ,
        activeVehicle: veh ?? null,
        weather: this.weather,
        gameTimeHours: this.gameTimeHours,
        isMainOutdoor: ngMain,
      });
      this.gta4World?.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: ngMain,
        isIndoors: ngIndoors,
        gameTimeHours: this.gameTimeHours,
        weather: this.weather,
        playerX: apX,
        playerZ: apZ,
        scene: this.scene,
        renderer: this.renderer,
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
      });
      this.pbrPolish.applyToCharacter(this.activeRig);
      if (veh) this.pbrPolish.applyToVehicle(veh.rig);
      this.mapLifePack?.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: ngMain,
        isIndoors: ngIndoors,
        isNight: this.gameTimeHours >= 19.6 || this.gameTimeHours < 5.0,
        playerX: apX,
        playerY: veh ? veh.y : this.playerY,
        playerZ: apZ,
        vehicleSpeed: veh ? veh.speed : 0,
        inVehicle: Boolean(veh),
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
        onSpark: (sx, sy, sz) => {
          this.spawnBurst(sx, sy, sz, 14, 0xfef08a, 5.2);
          gameAudio.playMetalCrunch(0.7);
          this.cameraShake = Math.max(this.cameraShake, 0.35);
        },
        onCarWash: () => {
          if (this.currentVehicle) {
            this.currentVehicle.hp = Math.min(this.currentVehicle.maxHp, this.currentVehicle.hp + 25);
          }
          gameAudio.playCarWashSpray();
          this.spawnBurst(apX, (veh ? veh.y : 0) + 1.4, apZ, 18, 0xbae6fd, 3.8);
          this.showBanner('Sparkle Car Wash!', 'Vehicle Cleaned & Shine Restored (+25 HP)', 'neon');
          this.voiceAnnouncer?.speak('Gaadi bilkul chamak gayi hai! Safe drive karein.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 3500,
          });
        },
        onTreasure: (amount, label) => {
          this.cash += amount;
          this.respect += 30;
          gameAudio.playStashPickup();
          this.spawnBurst(apX, this.world.getSurfaceHeight(apX, apZ) + 1.1, apZ, 16, 0xfacc15, 4.8);
          this.showBanner(label, `+$${amount.toLocaleString()} · +30 Respect`, 'sunset');
          this.voiceAnnouncer?.speak('Shabash! Chhupa hua khazana mil gaya!', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 2500,
          });
        },
        onAtmWithdraw: (amount) => {
          this.cash += amount;
          gameAudio.playUpiSuccess();
          this.spawnBurst(apX, this.world.getSurfaceHeight(apX, apZ) + 1.3, apZ, 12, 0x38bdf8, 3.8);
          this.triggerUpiPayment('Bharat Bank ATM', 'Instant Cash Withdrawal', amount);
          this.showBanner('ATM Cash Withdrawn!', `+₹${amount} added to your wallet`, 'neon');
          this.voiceAnnouncer?.speak('ATM se paanch sau rupaye nikal gaye.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 2500,
          });
          try {
            const key = 'bharat_daily_atm';
            const count = Number(localStorage.getItem(key) || '0') + 1;
            localStorage.setItem(key, String(count));
          } catch {
            // ignore storage quota errors
          }
        },
        onDeliveryBonus: (amount) => {
          this.cash += amount;
          this.respect += 20;
          gameAudio.playUpiSuccess();
          this.spawnBurst(apX, this.world.getSurfaceHeight(apX, apZ) + 1.2, apZ, 14, 0xfb923c, 4.2);
          this.triggerUpiPayment('BharatExpress Delivery', 'Parcel Pickup & Tip Bonus', amount);
          this.showBanner('Rapid Delivery Bonus!', `+₹${amount} earned · +20 Respect`, 'sunset');
          this.voiceAnnouncer?.speak('Delivery complete! Bharat UPI par tip aa gayi.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 2500,
          });
          try {
            const key = 'bharat_daily_deliveries';
            const count = Number(localStorage.getItem(key) || '0') + 1;
            localStorage.setItem(key, String(count));
          } catch {
            // ignore storage quota errors
          }
        },
        onSpeedCameraFlash: (sx, sy, sz, speedVal) => {
          const kmh = Math.round(speedVal * 4.4);
          this.echallanFlashAlpha = 0.85;
          this.echallanCooldown = Math.max(this.echallanCooldown, 14);
          this.spawnBurst(sx, sy, sz, 10, 0xffffff, 4.6);
          if (this.cash >= 100) this.cash -= 100;
          gameAudio.playCheckpoint();
          this.showBanner('SPEED CAMERA FLASH!', `E-Challan Issued · ${kmh} KM/H (-₹100)`, 'alert');
          this.voiceAnnouncer?.speak('Dhyan se! Speed camera se E-Challan kat gaya hai.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 4000,
          });
        },
      });
      this.indiaLifePack?.update({
        dt,
        elapsed: this.elapsed,
        isMainOutdoor: ngMain,
        isIndoors: ngIndoors,
        isNight: this.gameTimeHours >= 19.6 || this.gameTimeHours < 5.0,
        weather: this.weather,
        playerX: apX,
        playerY: veh ? veh.y : this.playerY,
        playerZ: apZ,
        vehicleSpeed: veh ? veh.speed : 0,
        inVehicle: Boolean(veh),
        isPunctured: this.vehiclePuncturedTimer > 0,
        getSurfaceHeight: (x, z) => this.world.getSurfaceHeight(x, z),
        onWaterSplash: (sx, sy, sz) => {
          this.spawnBurst(sx, sy, sz, 10, 0xbae6fd, 3.6);
        },
        onNakabandiFine: (fine) => {
          if (this.cash >= fine) this.cash -= fine;
          gameAudio.playUpiSuccess();
          this.triggerUpiPayment('Bharat Traffic Police', 'Nakabandi Clearance Fine', fine);
          this.showBanner('Nakabandi Clear!', `Checking Done · -₹${fine} BharatUPI`, 'neon');
          this.voiceAnnouncer?.speak('Checking complete. Bharat UPI se fine clear ho gaya.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 4000,
          });
        },
        onNakabandiSmash: (sx, sy, sz) => {
          this.spawnBurst(sx, sy, sz, 16, 0xf97316, 5.4);
          gameAudio.playMetalCrunch(0.95);
          this.cameraShake = Math.max(this.cameraShake, 0.45);
          this.raiseWanted(1);
          this.showBanner('NAKABANDI BROKEN!', 'Police Chase Started (+1 Wanted Star)', 'alert');
          this.voiceAnnouncer?.speak('Arey! Nakabandi tod di! Police peeche lag gayi hai!', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 4000,
          });
        },
        onPunctureRepair: (cost) => {
          if (this.vehiclePuncturedTimer > 0 || this.currentVehicle) {
            this.vehiclePuncturedTimer = 0;
            if (this.currentVehicle) {
              this.currentVehicle.hp = Math.min(this.currentVehicle.maxHp, this.currentVehicle.hp + 35);
            }
            if (this.cash >= cost) this.cash -= cost;
            gameAudio.playPunctureRepair();
            this.triggerUpiPayment('Raju Tyre Puncture', 'Jack Repair & Air Fill', cost);
            this.showBanner('Tyre Repaired!', `Jack Service Complete · -₹${cost} UPI`, 'sunset');
            this.voiceAnnouncer?.speak('Puncture ban gaya bhai! Gaadi ready hai.', {
              priority: 'high',
              preferHindi: true,
              cooldownMs: 4000,
            });
          }
        },
        onChaiBreak: (cost) => {
          this.health = Math.min(this.maxHealth, this.health + 20);
          if (this.cash >= cost) this.cash -= cost;
          this.sipTimer = 2.4;
          gameAudio.playUpiSuccess();
          this.triggerUpiPayment('Sharma Chai Tapri', 'Cutting Chai Break', cost);
          this.showBanner('Garam Cutting Chai!', '+20 HP Restored · -₹20 BharatUPI', 'sunset');
          this.voiceAnnouncer?.speak('Wah! Garam cutting chai pi kar maza aa gaya!', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 4000,
          });
        },
        onEnterLaunchpad: () => {
          this.showBanner('VIKRAM-VI LAUNCHPAD', 'Click Rocket button to launch to Moon & Solar System!', 'neon');
          this.voiceAnnouncer?.speak('Vikram six launchpad ready hai! Rocket dabakar chaand par jayein.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 5000,
          });
        },
      });
    }
    if (this.incomingCallTimer > 0) {
      this.incomingCallTimer = Math.max(0, this.incomingCallTimer - dt);
      if (this.incomingCallTimer <= 0) {
        this.incomingCall = null;
      }
    }
    if (this.borderAlertCooldown > 0) {
      this.borderAlertCooldown = Math.max(0, this.borderAlertCooldown - dt);
    }
    const nextBorderWarn =
      activeBiomeNow &&
      this.phase === 'playing' &&
      !this.airportSystem?.isCinematicActive() &&
      !this.railwaySystem?.isCinematicActive()
        ? activeBiomeNow.extras.getBorderWarning(apX, apZ)
        : null;
    if (nextBorderWarn && !this.activeBorderWarning && this.borderAlertCooldown <= 0) {
      gameAudio.playBorderAlert();
      this.borderAlertCooldown = 3.0;
    }
    this.activeBorderWarning = nextBorderWarn;
    this.gta6Interiors?.update(dt, this.elapsed);
    this.updateSupermartRobbery(dt);
    this.updatePlannedHeist(dt);

    this.funExtras?.updateAmbient(dt, apX, apZ, (x, z) => this.world.getSurfaceHeight(x, z));

    this.autoSaveTimer -= dt;
    if (this.autoSaveTimer <= 0) {
      this.autoSaveTimer = 12;
      this.saveCareer();
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticles(dt);
      return;
    }

    if (this.boxingState) {
      const boxer = this.world.npcs.find((n) => n.id === this.boxingState?.npcId);
      if (boxer && boxer.state !== 'downed') {
        boxer.x = THREE.MathUtils.clamp(boxer.x, -62.2, -53.8);
        boxer.z = THREE.MathUtils.clamp(boxer.z, 19.8, 28.2);
        boxer.rig.group.position.set(boxer.x, this.world.getSurfaceHeight(boxer.x, boxer.z), boxer.z);
      }
      if (Math.hypot(this.playerX - (-58), this.playerZ - 24) > 7.5 || this.currentVehicle) {
        if (boxer) {
          boxer.state = 'downed';
          boxer.downedTimer = 2;
        }
        this.boxingState = null;
        this.showBanner('Left the Ring!', 'Chor Bazaar fight forfeited — step back to start a new bout.', 'alert');
      }
    }

    const keyFwd = this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp');
    const keyBack = this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown');
    const keyLeft = this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft');
    const keyRight = this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight');
    const sprintOrDrift =
      this.heldKeys.has('ShiftLeft') ||
      this.heldKeys.has('ShiftRight') ||
      this.heldKeys.has('Space') ||
      this.virtualInput.action;

    if (this.workoutPump > 0) {
      this.workoutPump = Math.max(0, this.workoutPump - dt / 48);
      if (this.frameCounter % 20 === 0) this.applyBodyMorph();
    }

    if (this.activeGta6Interior === 'fight_club' && this.gta6Interiors) {
      this.updateFightClub(dt);
    } else if (this.activeGta6Interior === 'stadium' && this.gta6Interiors) {
      this.updateStadiumFootball(dt);
    }

    if (this.workoutTimer > 0 || (this.activeGta6Interior === 'iron_gym' && this.activeGymStation)) {
      this.updateGymWorkout(dt);
    } else if (this.activeGta6Interior === 'salon' && this.salonChair && this.gta6Interiors) {
      this.updateSalonSeated(dt);
    } else if (this.activeGta6Interior === 'fight_club' && this.fightState.active) {
      // Fight bout controls player pose directly in ring
    } else if (this.activeGta6Interior === 'stadium' && this.footballState.active) {
      // Penalty shootout controls player pose directly at penalty spot
    } else if (this.activeZipline) {
      this.updateZiplining(dt);
    } else if (this.isRidingMetro) {
      this.updateMetroRide(dt);
    } else if (this.isRidingGondola) {
      if (this.stateWorlds.getGondolaPassengerPos(this._biomeScratchVec)) {
        this.playerX = this._biomeScratchVec.x;
        this.playerZ = this._biomeScratchVec.z;
        this.activeRig.group.visible = false;
      } else {
        this.isRidingGondola = false;
        this.activeRig.group.visible = true;
      }
    } else if (this.isRidingFerris) {
      this.updateFerrisRide(dt);
    } else if (this.funExtras?.isGrappling()) {
      const absY = this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
      const gRes = this.funExtras.updateGrapple(dt, this.playerX, absY, this.playerZ, this._biomeScratchVec);
      this.playerX = this._biomeScratchVec.x;
      this.playerZ = this._biomeScratchVec.z;
      const gGround = this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.playerY = Math.max(0, this._biomeScratchVec.y - gGround);
      this.playerHeading = gRes.heading;
      this.activeRig.group.position.copy(this._biomeScratchVec);
      this.activeRig.group.rotation.y = this.playerHeading;
      if (gRes.finished) {
        if (this.playerY > 5.5) {
          this.isParachuting = true;
          this.parachuteOpen = false;
          this.freefallTimer = 0;
          this.playerGrounded = false;
        } else {
          this.playerGrounded = this.playerY <= 0.15;
          this.playerVy = 2.2;
        }
        this.emitHud();
      }
    } else if (this.funExtras?.isBalloonActive()) {
      const bFwd = (keyFwd ? 1 : 0) - (keyBack ? 1 : 0) !== 0 ? (keyFwd ? 1 : 0) - (keyBack ? 1 : 0) : this.virtualInput.stickY;
      const bRight = (keyRight ? 1 : 0) - (keyLeft ? 1 : 0) !== 0 ? (keyRight ? 1 : 0) - (keyLeft ? 1 : 0) : this.virtualInput.stickX;
      const ascend = this.heldKeys.has('Space') || this.virtualInput.ascend;
      const descend =
        this.heldKeys.has('ShiftLeft') ||
        this.heldKeys.has('ShiftRight') ||
        this.heldKeys.has('ControlLeft') ||
        this.virtualInput.descend;
      const camYaw = Math.atan2(this.camera.position.x - this.playerX, this.camera.position.z - this.playerZ);
      const bRes = this.funExtras.updateBalloon(
        dt,
        bFwd,
        bRight,
        ascend,
        descend,
        camYaw,
        this.activeRig,
        (x, z) => this.world.getSurfaceHeight(x, z),
      );
      if (bRes) {
        this.playerX = bRes.x;
        this.playerZ = bRes.z;
        this.playerY = Math.max(0, bRes.absY - this.world.getSurfaceHeight(bRes.x, bRes.z));
        this.activeRig.group.visible = true;
        this.customGlb[this.protagonist]?.updatePose(dt, {
          moving: false,
          sprint: false,
          grounded: true,
          swimming: false,
          crouch: false,
          speedFactor: 0,
          cycle: 0,
          elapsed: this.elapsed,
          wetness: this.charWetness,
        });
      }
    } else if (this.funExtras?.isRopewayActive()) {
      if (this.funExtras.getRopewayPassengerPos(this._biomeScratchVec)) {
        this.playerX = this._biomeScratchVec.x;
        this.playerZ = this._biomeScratchVec.z;
        this.playerY = Math.max(0, this._biomeScratchVec.y - this.world.getSurfaceHeight(this.playerX, this.playerZ));
        this.activeRig.group.visible = false;
      }
    } else if (this.funExtras?.getActiveRide()) {
      const rThrottle = (keyFwd ? 1 : 0) - (keyBack ? 1 : 0) !== 0 ? (keyFwd ? 1 : 0) - (keyBack ? 1 : 0) : this.virtualInput.stickY;
      const rSteer = (keyLeft ? 1 : 0) - (keyRight ? 1 : 0) !== 0 ? (keyLeft ? 1 : 0) - (keyRight ? 1 : 0) : -this.virtualInput.stickX;
      const rSprint = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.virtualInput.action;
      const rRes = this.funExtras.updateActiveRide(
        dt,
        rThrottle,
        rSteer,
        rSprint,
        this.activeRig,
        (x, z) => this.world.getSurfaceHeight(x, z),
        (x, z) => this.isWaterAt(x, z),
        (x, z, rad, absY) => this.resolveCollisions(x, z, rad, this.world.colliders, true, absY, true),
      );
      if (rRes) {
        this.playerX = rRes.x;
        this.playerZ = rRes.z;
        this.playerHeading = rRes.heading;
        this.playerY = Math.max(0, rRes.absY - this.world.getSurfaceHeight(rRes.x, rRes.z));
        this.customGlb[this.protagonist]?.updatePose(dt, {
          moving: false,
          sprint: rSprint,
          grounded: true,
          swimming: false,
          crouch: false,
          seated: !rRes.isBoard,
          standingBoard: rRes.isBoard,
          speedFactor: rRes.speed / 16,
          cycle: this.elapsed * 4,
          elapsed: this.elapsed,
          wetness: this.charWetness,
        });
      }
    } else if (this.realismAnim?.doorAnim) {
      const animVeh = this.realismAnim.doorAnim.vehicle;
      const done = this.realismAnim.updateDoorAnim(dt, this.activeRig, this._doorAnimOut);
      this.playerX = this._doorAnimOut.x;
      this.playerZ = this._doorAnimOut.z;
      this.playerHeading = this._doorAnimOut.heading;
      if (done === 'enter') {
        this.completeEnterVehicle(animVeh, this.pendingEnterWasOccupied);
      } else if (done === 'exit') {
        this.playerY = 0;
        this.playerVx = 0;
        this.playerVz = 0;
        this.playerVy = 0;
        this.playerGrounded = true;
        this.playerHeading = animVeh.heading;
        this.isSwimming = this.isWaterAt(this.playerX, this.playerZ);
        this.activeRig.group.visible = true;
        this.syncEquippedWeaponMesh();
        gameAudio.playDoorClunk();
        this.emitHud();
      }
    } else if (this.refuelState) {
      const rf = this.refuelState;
      rf.timer += dt;
      rf.tickAccum += dt;
      rf.vehicle.fuel = Math.min(rf.vehicle.maxFuel, rf.vehicle.fuel + (rf.vehicle.maxFuel / rf.dur) * dt);
      this.playerHeading = Math.atan2(rf.vehicle.x - this.playerX, rf.vehicle.z - this.playerZ);
      const gy = this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.activeRig.group.position.set(this.playerX, gy, this.playerZ);
      this.activeRig.group.rotation.y = this.playerHeading;
      if (rf.tickAccum >= 0.28) {
        rf.tickAccum = 0;
        gameAudio.playFuelTick();
      }
      if (rf.timer >= rf.dur) {
        rf.vehicle.fuel = rf.vehicle.maxFuel;
        this.nitroFuel = Math.max(this.nitroFuel, 100);
        gameAudio.playStashPickup();
        this.spawnBurst(rf.vehicle.x, rf.vehicle.y + 1.0, rf.vehicle.z, 12, 0xfbbf24, 3.8);
        this.showBanner(`${rf.stationName} · Tank Full!`, `${rf.vehicle.spec.name} refueled to 100%`, 'neon');
        this.refuelState = null;
        this.emitHud();
      }
    } else if (this.cityExtras?.isDroneActive()) {
      const dFwd = (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') ? 1 : 0) - (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') ? 1 : 0) || this.virtualInput.stickY;
      const dRight = (this.heldKeys.has('KeyD') ? 1 : 0) - (this.heldKeys.has('KeyA') ? 1 : 0) || this.virtualInput.stickX;
      const dUp =
        (this.heldKeys.has('Space') || this.virtualInput.ascend ? 1 : 0) -
        (this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.virtualInput.descend ? 1 : 0);
      const dYawKey =
        (this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyQ') ? 1 : 0) -
        (this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyE') ? 1 : 0);
      const dYaw = dYawKey + this.droneYawInput * 3.5;
      this.droneYawInput = 0;
      const dRes = this.cityExtras.updateDrone(
        Math.max(dt, 0.008),
        dFwd,
        dRight,
        dUp,
        dYaw,
        this.playerX,
        this.playerZ,
        (x, z) => this.world.getSurfaceHeight(x, z),
        this.camera,
      );
      if (dRes.autoRecalled) {
        this.showBanner('RC Drone Recalled', 'Battery depleted — recharged in backpack.', 'neon');
        this.emitHud();
      }
    } else if (this.cityExtras?.isRidingCab()) {
      this.playerVx = 0;
      this.playerVz = 0;
      this.customGlb[this.protagonist]?.updatePose(dt, {
        moving: false,
        sprint: false,
        grounded: true,
        swimming: false,
        crouch: false,
        seated: true,
        speedFactor: 0,
        cycle: 0,
        elapsed: this.elapsed,
        wetness: this.charWetness,
      });
    } else if (this.cityExtras?.isFishing()) {
      this.playerVx = 0;
      this.playerVz = 0;
      this.customGlb[this.protagonist]?.updatePose(dt, {
        moving: false,
        sprint: false,
        grounded: true,
        swimming: false,
        crouch: false,
        speedFactor: 0,
        cycle: 0,
        elapsed: this.elapsed,
        wetness: this.charWetness,
      });
    } else if (this.currentVehicle) {
      this.stamina = Math.min(100, this.stamina + 24 * dt);
      let accelInput =
        (keyFwd ? 1 : 0) - (keyBack ? 1 : 0) !== 0
          ? (keyFwd ? 1 : 0) - (keyBack ? 1 : 0)
          : this.virtualInput.gas || this.virtualInput.brake
            ? (this.virtualInput.gas ? 1 : 0) - (this.virtualInput.brake ? 1 : 0)
            : this.virtualInput.stickY;
      let steerInput =
        (keyLeft ? 1 : 0) - (keyRight ? 1 : 0) !== 0
          ? (keyLeft ? 1 : 0) - (keyRight ? 1 : 0)
          : -this.virtualInput.stickX;
      let handbrakeInput = sprintOrDrift;
      if (Math.abs(accelInput) < 0.05 && Math.abs(steerInput) < 0.05 && !handbrakeInput) {
        const aiDrive = this.realIndia?.computeChauffeurInputs(
          this.currentVehicle,
          this.customWaypoint,
          dt,
        );
        if (aiDrive) {
          accelInput = aiDrive.accelInput;
          steerInput = aiDrive.steerInput;
          handbrakeInput = aiDrive.handbrake;
        }
      }
      this.updateDriving(dt, accelInput, steerInput, handbrakeInput);
    } else {
      const moveFwd = this.danceMiniGame
        ? 0
        : (keyFwd ? 1 : 0) - (keyBack ? 1 : 0) !== 0
          ? (keyFwd ? 1 : 0) - (keyBack ? 1 : 0)
          : this.virtualInput.stickY;
      const moveRight = this.danceMiniGame
        ? 0
        : (keyRight ? 1 : 0) - (keyLeft ? 1 : 0) !== 0
          ? (keyRight ? 1 : 0) - (keyLeft ? 1 : 0)
          : this.virtualInput.stickX;
      const stickMag = Math.hypot(this.virtualInput.stickX, this.virtualInput.stickY);
      if (this.isParachuting) {
        this.updateParachuting(dt, moveFwd, moveRight);
      } else {
        this.updateOnFoot(dt, moveFwd, moveRight, sprintOrDrift || stickMag > 0.85);
      }
    }

    this.updateCharacterRealism(dt);
    this.updateRealismSystems(dt, inBiome);
    this.updatePartnerAi(dt);
    this.updateK9Companion(dt);
    if (!inBiome) this.updateWorldEvents(dt);
    this.updateObjectivesAndWanted(dt);
    if (!inBiome) this.updateSpeedTraps(dt);
    this.updateGpsRoute();
    this.updateCamera(dt);
    this.bharatProPack?.applyCameraOverride(this.camera);
    this.updateParticles(dt);
    this.updateSkidMarks(dt);

    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const movedStep = Math.hypot(px - this.prevTrackX, pz - this.prevTrackZ);
    if (movedStep > 0.05 && movedStep < 25) {
      this.careerStats.distanceKm += movedStep / 1000;
    }
    this.prevTrackX = px;
    this.prevTrackZ = pz;
    if (!this.activeInterior) {
      let distName = this.world.getDistrictAt(px, pz);
      if (this.activeIndianStateOverride) {
        if (Math.hypot(px - this.activeIndianStateOverride.x, pz - this.activeIndianStateOverride.z) <= 26) {
          distName = this.activeIndianStateOverride.name;
        } else {
          this.activeIndianStateOverride = null;
        }
      }
      if (!this.discoveredDistricts.has(distName)) {
        this.discoveredDistricts.add(distName);
        this.respect += 150;
        this.pushPopup(`Discovered: ${distName} (+150 Respect)`, 'gold');
        this.checkAchievements();
      }
    }
    this.keyLight.position.set(px + this.sunOffsetX, this.sunOffsetY, pz + this.sunOffsetZ);
    this.keyLight.target.position.set(px, 0, pz);
  }

  private updateRealismSystems(dt: number, inBiome: boolean): void {
    const isCold = Boolean(this.stateWorlds?.active?.isCold);
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;

    // Full-body procedural realism overlay when on foot
    const onFootFree =
      !this.currentVehicle &&
      !this.realismAnim.doorAnim &&
      this.workoutTimer <= 0 &&
      !this.activeZipline &&
      !this.isRidingMetro &&
      !this.isRidingGondola &&
      !this.isRidingFerris &&
      !this.cityExtras?.isDroneActive() &&
      !this.cityExtras?.isFishing() &&
      !this.cityExtras?.isRidingCab() &&
      this.playerRagdollTimer <= 0 &&
      this.bikeEjectTimer <= 0;

    if (onFootFree && this.activeRig) {
      const w = this.getWeaponSpec(this.equippedWeapon);
      const groundY = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      const isVaultClimb = this.vaultTimer > 0 && this.vaultPeakY - this.vaultBaseY > 1.35;
      this.realismAnim.applyFullBodyOverlay(
        this.activeRig,
        {
          isInCover: this.isInCover,
          coverNormalX: this.coverNormalX,
          coverNormalZ: this.coverNormalZ,
          isAiming: this.isAiming,
          isFiring: this.firingHeld || this.attackAnimTimer > 0,
          dodgeTimer: this.dodgeTimer,
          dodgeDuration: 0.42,
          isVaultClimb,
          vaultProgress: isVaultClimb ? 1 - this.vaultTimer / 0.42 : 0,
          meleeTimer: w.isMelee ? this.attackAnimTimer : 0,
          meleeComboStep: this.meleeComboStep,
          reloadTimer: this.reloadTimer,
          reloadDuration: 0.85,
          recoilKick: this.recoilKick,
          sipTimer: this.sipTimer,
          usingPhone: this.usingPhone,
          isRefueling: Boolean(this.refuelState),
          refuelTimer: this.refuelState?.timer ?? 0,
          isSitting: this.isSitting,
          skidStopTimer: this.skidStopTimer,
          idleLifeTimer: this.idleLifeTimer,
          isRaining: !this.activeInterior && !inBiome && this.weather !== 'clear',
          isCarryingNpc: Boolean(this.carriedNpc),
          carriedNpc: this.carriedNpc,
          playerX: this.playerX,
          playerY: groundY + this.playerY,
          playerZ: this.playerZ,
          playerHeading: this.playerHeading,
          fistBumpTimer: this.fistBumpTimer,
          isMoving: Math.hypot(this.playerVx, this.playerVz) > 0.45,
          isSwimming: this.isSwimming,
          isParachuting: this.isParachuting,
          hasRangedWeapon: !w.isMelee,
          simTime: this.elapsed,
        },
        dt,
      );
    }

    // Keep vehicle dirt tint & popped hood rattle updated for nearby vehicles
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      if ((v.dirtLevel ?? 0) <= 0.005 && (v.hoodPopped ?? 0) <= 0.01) continue;
      const dx = v.x - px;
      const dz = v.z - pz;
      if (dx * dx + dz * dz > 70 * 70) continue;
      this.realismAnim.updateVehicleWearAndCrash(v, this.elapsed, isCold);
    }

    // Cold breath vapor in snowy biomes (Kashmir / Ladakh)
    if (isCold && !this.activeInterior) {
      this.breathTimer -= dt;
      if (this.breathTimer <= 0) {
        this.breathTimer = 2.6;
        if (!this.currentVehicle && !this.isSwimming) {
          const gy = this.world.getSurfaceHeight(this.playerX, this.playerZ);
          this.realismAnim.spawnBreath(this.playerX, gy + this.playerY, this.playerZ, this.playerHeading);
        }
        const bNpcs = this.stateWorlds.active?.npcs;
        if (bNpcs) {
          for (let i = 0; i < bNpcs.length; i++) {
            const bn = bNpcs[i];
            if (Math.hypot(bn.x - px, bn.z - pz) < 28) {
              this.realismAnim.spawnBreath(bn.x, this.world.getSurfaceHeight(bn.x, bn.z), bn.z, bn.heading);
            }
          }
        }
      }
    }

    if (this.echallanFlashAlpha > 0) this.echallanFlashAlpha = Math.max(0, this.echallanFlashAlpha - dt * 1.9);
    if (this.echallanCooldown > 0) this.echallanCooldown = Math.max(0, this.echallanCooldown - dt);
    if (this.backfireTimer > 0) this.backfireTimer = Math.max(0, this.backfireTimer - dt);
    if (this.petDogTimer > 0) this.petDogTimer = Math.max(0, this.petDogTimer - dt);

    // Smoothly animate hinged car trunks (positive X opens -Z lid upward)
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      const tp = v.rig.trunkPivot;
      if (!tp) continue;
      const target = v.trunkOpen ? 1.05 : 0;
      const cur = v.trunkAngle ?? 0;
      if (Math.abs(target - cur) > 0.004) {
        const next = cur + (target - cur) * (1 - Math.exp(-9.5 * dt));
        v.trunkAngle = next;
        tp.rotation.x = next;
      }
    }
    if (this.openTrunkVehicle && !this.currentVehicle) {
      const tv = this.openTrunkVehicle;
      if (Math.hypot(this.playerX - tv.x, this.playerZ - tv.z) > 6.5 || tv.wrecked) {
        tv.trunkOpen = false;
        this.openTrunkVehicle = null;
      }
    }

    // Street life (Shaadi Baraat, flocking pigeons, friendly street dogs)
    if (this.cityExtras) {
      const sl = this.cityExtras.updateStreetLife(
        dt,
        px,
        pz,
        inBiome,
        this.activeInterior !== null,
        (x, z) => this.world.getSurfaceHeight(x, z),
      );
      this.baraatNearby = sl.baraatNearby;
      if (sl.dholBeat) {
        gameAudio.playDholBeat(sl.dholBeat.accent, sl.dholBeat.volume);
      }
      if (!this.currentVehicle && !this.activeInterior && (sl.baraatPushX !== 0 || sl.baraatPushZ !== 0)) {
        this.playerX += sl.baraatPushX;
        this.playerZ += sl.baraatPushZ;
      }
      if (onFootFree && this.activeRig) {
        if (sl.isBaraatDancing) {
          const b = this.elapsed * 9.5;
          this.activeRig.leftShoulder.rotation.set(Math.cos(b) * 0.3, 0, 2.35 + Math.sin(b) * 0.45);
          this.activeRig.rightShoulder.rotation.set(-Math.cos(b) * 0.3, 0, -2.35 - Math.sin(b) * 0.45);
          this.activeRig.bodyPivot.rotation.z = Math.sin(b * 0.5) * 0.14;
        } else if (this.petDogTimer > 0) {
          this.activeRig.bodyPivot.rotation.x = 0.52;
          this.activeRig.rightShoulder.rotation.set(-0.95 + Math.sin(this.elapsed * 11) * 0.16, 0.1, -0.15);
          this.activeRig.rightForearm.rotation.x = -0.35;
        }
      }

      // Fishing mini-game update
      if (this.cityExtras.isFishing() && this.activeRig) {
        const gy = this.world.getSurfaceHeight(this.playerX, this.playerZ);
        const wl = this.stateWorlds?.active ? this.stateWorlds.active.waterLevel : 0;
        const holdReel = this.heldKeys.has('Space') || this.heldKeys.has('KeyE') || this.virtualInput.action;
        const fRes = this.cityExtras.updateFishing(dt, this.activeRig, this.playerX, gy, this.playerZ, holdReel, wl);
        if (fRes.splashIntensity > 0) gameAudio.playWaterSplash(fRes.splashIntensity);
        if (fRes.caught) {
          this.cash += fRes.caught.rewardCash;
          this.careerStats.cashEarned += fRes.caught.rewardCash;
          this.respect += 20;
          this.hunger = Math.min(100, this.hunger + 25);
          gameAudio.playStashPickup();
          this.showBanner(
            `CAUGHT: ${fRes.caught.fishName.toUpperCase()}!`,
            `+$${fRes.caught.rewardCash} · +20 Respect · +25 Hunger restored!`,
            'neon',
          );
          this.emitHud();
        } else if (fRes.escaped) {
          this.pushPopup('The fish slipped off the hook!', 'alert');
          this.emitHud();
        }
      }

      // Passenger Cab / Auto ride update
      if (this.cityExtras.isCabActive() && this.activeRig) {
        const cRes = this.cityExtras.updateCabRide(
          dt,
          this.playerX,
          this.playerZ,
          this.activeRig,
          (x, z) => (this.isWaterAt(x, z) ? 0.1 : this.world.getSurfaceHeight(x, z)),
          this.activeInterior !== null,
        );
        if (cRes.honked) {
          gameAudio.playHorn('rickshaw', 'stock');
          this.pushPopup('Your cab has arrived — hopping in!', 'cyan');
        }
        if (cRes.boarded) {
          gameAudio.playDoorClunk();
          this.syncEquippedWeaponMesh();
        }
        if (cRes.ridingPos) {
          this.playerX = cRes.ridingPos.x;
          this.playerZ = cRes.ridingPos.z;
          this.playerY = 0;
          this.playerHeading = cRes.ridingPos.heading;
        }
        if (cRes.arrived) {
          this.playerX = cRes.arrived.x;
          this.playerZ = cRes.arrived.z;
          this.playerY = 0;
          this.playerGrounded = true;
          this.cash = Math.max(0, this.cash - cRes.arrived.fare);
          gameAudio.playDoorClunk();
          this.showBanner('Arrived Safely!', `Dropped at ${cRes.arrived.destLabel} (-$${cRes.arrived.fare} fare)`, 'neon');
          this.emitHud();
        }
      }

      // Ambient Kashi temple bell in Agra-Varanasi biome
      if (this.stateWorlds?.active?.biome === 'varanasi' && !this.activeInterior) {
        this.templeBellTimer -= dt;
        if (this.templeBellTimer <= 0) {
          this.templeBellTimer = 11 + Math.random() * 7;
          gameAudio.playTempleBell(0.32);
        }
      }
    }

    this.realismAnim.updatePools(dt);
    if ((this.frameCounter & 3) === 0) {
      this.updateNearbyContextPrompt();
    }
  }

  private updateRain(dt: number): void {
    if (this.phase === 'title' || this.activeInterior !== null || this.stateWorlds?.active || this.weather === 'clear') {
      this.rainInstanced.visible = false;
      return;
    }
    const activeDrops = this.weather === 'storm' ? this.rainDrops.length : 210;
    this.rainInstanced.visible = true;
    this.rainInstanced.count = activeDrops;
    const centerX = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const centerZ = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const baseY = this.currentVehicle ? this.currentVehicle.y : this.playerY;
    const speedMult = this.weather === 'storm' ? 1.32 : 1.0;
    const scaleY = this.weather === 'storm' ? 1.25 : 0.95;

    for (let i = 0; i < activeDrops; i++) {
      const d = this.rainDrops[i];
      d.y -= d.speed * speedMult * dt;
      d.x -= 2.8 * speedMult * dt;
      if (d.y < 0) {
        d.y = 26 + Math.random() * 8;
        d.x = (Math.random() - 0.5) * 62;
        d.z = (Math.random() - 0.5) * 62;
      }
      _dummyPos.set(centerX + d.x, baseY + d.y, centerZ + d.z);
      _dummyScale.set(1, scaleY, 1);
      _dummyMatrix.compose(_dummyPos, _rainQuat, _dummyScale);
      this.rainInstanced.setMatrixAt(i, _dummyMatrix);
    }
    this.rainInstanced.instanceMatrix.needsUpdate = true;
  }

  private updateOceanWaves(_dt: number): void {
    const speedFactor = this.weather === 'storm' ? 1.45 : 1.0;
    this.textures.oceanWater.offset.x = (this.elapsed * 0.015 * speedFactor) % 1;
    this.textures.oceanWater.offset.y = (this.elapsed * 0.022 * speedFactor) % 1;
    this.textures.oceanNormal.offset.x = (-this.elapsed * 0.02 * speedFactor) % 1;
    this.textures.oceanNormal.offset.y = (this.elapsed * 0.028 * speedFactor) % 1;

    this.world.oceanWaveUniforms.uAmp.value =
      this.weather === 'storm' ? 0.24 : this.weather === 'rain' ? 0.18 : 0.14;
    this.world.oceanWaveUniforms.uTime.value =
      this.elapsed * (this.weather === 'storm' ? 2.1 : 1.45);
  }

  private updateBullets(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < this.bulletPool.length; i++) {
      const b = this.bulletPool[i];
      if (!b.active) continue;
      anyChanged = true;
      b.life += dt;
      if (b.life >= b.maxLife) {
        b.active = false;
        _dummyScale.set(0, 0, 0);
        _dummyPos.set(0, -50, 0);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
        continue;
      }

      b.vy -= 5.8 * dt;
      const nextX = b.x + b.vx * dt;
      const nextY = b.y + b.vy * dt;
      const nextZ = b.z + b.vz * dt;
      const floorY = this.activeInterior !== null ? -40 : this.world.getSurfaceHeight(nextX, nextZ);

      if (nextY < floorY + 0.1) {
        this.spawnBurst(nextX, nextY + 0.15, nextZ, 3, 0xfef08a, 2.6);
        b.active = false;
        _dummyScale.set(0, 0, 0);
        _dummyPos.set(0, -50, 0);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
        continue;
      }

      // Hit building or interior wall (only below rooftop level)
      const activeColliders = this.activeInterior
        ? this.world.interiorColliders[this.activeInterior]
        : this.world.colliders;
      const wallCol =
        this.activeInterior !== null || nextY < 16
          ? this.resolveCollisions(nextX, nextZ, 0.16, activeColliders, false)
          : { x: nextX, z: nextZ, hit: false };
      if (wallCol.hit) {
        this.spawnBurst(wallCol.x, nextY, wallCol.z, 4, 0xfef08a, 3.0);
        this.lastShotPoint = { x: wallCol.x, z: wallCol.z };
        b.active = false;
        _dummyScale.set(0, 0, 0);
        _dummyPos.set(0, -50, 0);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
        continue;
      }

      b.x = nextX;
      b.y = nextY;
      b.z = nextZ;

      if (b.fromPlayer) {
        let hitSomething = false;
        for (const npc of this.world.npcs) {
          if (npc.state === 'downed' || npc.isAlly) continue;
          if (Math.hypot(npc.x - b.x, npc.z - b.z) < 0.95) {
            const headshot = Boolean(b.canHeadshot) && Math.random() < 0.38;
            const dealt = headshot ? b.damage * 2 : b.damage;
            if (headshot) {
              this.spawnBurst(npc.x, 1.75, npc.z, 8, 0xfacc15, 5.2);
            }
            this.damageNpc(npc, dealt, Math.atan2(b.vx, b.vz), true);
            hitSomething = true;
            break;
          }
        }
        if (!hitSomething) {
          for (const st of this.world.gasStations) {
            for (const pump of st.pumps) {
              if (!pump.intact) continue;
              if (Math.hypot(pump.x - b.x, pump.z - b.z) < 1.25) {
                this.explodeGasPump(pump, true);
                hitSomething = true;
                break;
              }
            }
            if (hitSomething) break;
          }
        }
        if (!hitSomething && this.activeInterior === null) {
          for (const prop of this.world.destructibleProps) {
            if (!prop.intact) continue;
            if (Math.hypot(prop.x - b.x, prop.z - b.z) < prop.radius + 0.65 && b.y < 3.4) {
              this.shatterDestructibleProp(prop, b.x - b.vx * 0.05, b.z - b.vz * 0.05, b.vx * 0.14, b.vz * 0.14, true);
              hitSomething = true;
              break;
            }
          }
        }
        if (!hitSomething) {
          for (const v of this.world.vehicles) {
            if (v === this.currentVehicle) continue;
            if (Math.hypot(v.x - b.x, v.z - b.z) < 1.85) {
              this.spawnBurst(b.x, b.y, b.z, 6, 0xfbbf24, 4.2);
              this.nextGenWorldFX?.spawnBulletMark(b.x, b.z);
              gameAudio.playImpact(0.35);
              gameAudio.playRicochet();
              this.damageVehicle(v, b.damage * 0.68, true);
              hitSomething = true;
              break;
            }
          }
        }
        if (!hitSomething && this.activeInterior === null) {
          const booth = this.world.shootingRangeBooth;
          for (const tgt of booth.targets) {
            const tx = booth.x + tgt.position.x;
            const tz = booth.z + tgt.position.z;
            if (Math.hypot(tx - b.x, tz - b.z) < 0.78 && Math.abs(1.48 - b.y) < 1.15) {
              gameAudio.playRangeHit();
              this.spawnBurst(tx, 1.5, tz, 9, 0xfacc15, 4.5);
              if (this.shootingRangeState) {
                this.shootingRangeState.hits += 1;
              }
              hitSomething = true;
              break;
            }
          }
        }
        if (hitSomething) {
          b.active = false;
          _dummyScale.set(0, 0, 0);
          _dummyPos.set(0, -50, 0);
          _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
          this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
          continue;
        }
      } else {
        const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
        const py = this.currentVehicle ? this.currentVehicle.y : this.playerY;
        const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
        const hitHeightOk = b.vy === 0 || Math.abs(py + 1.1 - b.y) < 2.6;
        if (hitHeightOk && Math.hypot(px - b.x, pz - b.z) < (this.currentVehicle ? 2.0 : 0.9)) {
          if (this.currentVehicle) {
            this.damageVehicle(this.currentVehicle, b.damage * 0.52);
            this.damagePlayer(b.damage * 0.35, b.x - b.vx, b.z - b.vz);
          } else {
            this.damagePlayer(b.damage, b.x - b.vx, b.z - b.vz);
          }
          this.spawnBurst(b.x, b.y, b.z, 6, 0xf43f5e, 3.8);
          this.nextGenWorldFX?.spawnBulletMark(b.x, b.z);
          b.active = false;
          _dummyScale.set(0, 0, 0);
          _dummyPos.set(0, -50, 0);
          _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
          this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
          continue;
        }
      }

      _bulletDir.set(b.vx, b.vy, b.vz).normalize();
      _dummyQuat.setFromUnitVectors(_bulletUp, _bulletDir);
      _dummyPos.set(b.x, b.y, b.z);
      _dummyScale.set(1, 1, 1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      this.bulletInstanced.setMatrixAt(i, _dummyMatrix);
    }

    if (anyChanged) {
      this.bulletInstanced.instanceMatrix.needsUpdate = true;
    }
  }

  private updateExplosiveProjectilesAndHazards(dt: number): void {
    // 1. Update Grenades, Molotovs, RPG & Homing Stinger Missiles
    for (const p of this.explosivePool) {
      if (!p.active) continue;
      p.fuse -= dt;
      if (p.kind === 'grenade' || p.kind === 'molotov') {
        p.vy -= 18 * dt;
      } else if (p.kind === 'rpg') {
        p.vy -= 2.2 * dt;
      } else if (p.kind === 'stinger') {
        let tx = 0;
        let ty = 0;
        let tz = 0;
        let hasTarget = false;
        if (p.targetChopper && this.chopperActive) {
          tx = this.chopperX;
          ty = this.chopperY;
          tz = this.chopperZ;
          hasTarget = true;
        } else if (p.targetVehicle && !p.targetVehicle.wrecked) {
          tx = p.targetVehicle.x;
          ty = p.targetVehicle.y + 1.0;
          tz = p.targetVehicle.z;
          hasTarget = true;
        }
        if (hasTarget) {
          const dx = tx - p.x;
          const dy = ty - p.y;
          const dz = tz - p.z;
          const dist = Math.hypot(dx, dy, dz) || 1;
          const spd = 48;
          const steer = 1 - Math.exp(-8.5 * dt);
          p.vx += ((dx / dist) * spd - p.vx) * steer;
          p.vy += ((dy / dist) * spd - p.vy) * steer;
          p.vz += ((dz / dist) * spd - p.vz) * steer;
          p.mesh.rotation.y = Math.atan2(p.vx, p.vz);
        }
      }
      const nextX = p.x + p.vx * dt;
      const nextY = p.y + p.vy * dt;
      const nextZ = p.z + p.vz * dt;
      const groundY = this.activeInterior ? -40 : this.world.getSurfaceHeight(nextX, nextZ);
      const wallCol =
        nextY < 16
          ? this.resolveCollisions(nextX, nextZ, 0.25, this.world.colliders, false)
          : { x: nextX, z: nextZ, hit: false };

      if (p.kind === 'rpg' || p.kind === 'stinger') {
        if (Math.random() < 0.75) {
          this.spawnBurst(p.x, p.y, p.z, 1, p.kind === 'stinger' ? 0x38bdf8 : 0xe2e8f0, 1.5);
        }
        let hitTarget = wallCol.hit || nextY <= groundY + 0.15 || p.fuse <= 0;
        if (!hitTarget && p.kind === 'stinger' && p.targetChopper && this.chopperActive) {
          if (Math.hypot(this.chopperX - nextX, this.chopperY - nextY, this.chopperZ - nextZ) < 4.5) {
            hitTarget = true;
            this.wantedCooldown = 2;
            this.chopperActive = false;
            this.policeChopper.group.visible = false;
            this.chopperSpotlight.intensity = 0;
            this.respect += 200;
            this.showBanner('POLICE CHOPPER SHOT DOWN!', 'Direct Stinger Homing Hit! +200 Respect', 'neon');
          }
        }
        if (!hitTarget) {
          for (const npc of this.world.npcs) {
            if (npc.state !== 'downed' && Math.hypot(npc.x - nextX, npc.z - nextZ) < 1.3) {
              hitTarget = true;
              break;
            }
          }
        }
        if (!hitTarget) {
          for (const v of this.world.vehicles) {
            if (v !== this.currentVehicle && !v.wrecked && Math.hypot(v.x - nextX, v.z - nextZ) < 2.4) {
              hitTarget = true;
              break;
            }
          }
        }
        if (hitTarget) {
          p.active = false;
          p.mesh.visible = false;
          this.detonateAreaExplosion(
            nextX,
            Math.max(groundY + 0.4, nextY),
            nextZ,
            p.kind === 'stinger' ? 12.5 : 11.0,
            p.kind === 'stinger' ? 250 : 220,
            true,
          );
          continue;
        }
        p.x = nextX;
        p.y = nextY;
        p.z = nextZ;
      } else if (p.kind === 'molotov') {
        p.x = nextX;
        p.y = nextY;
        p.z = nextZ;
        p.mesh.rotation.x += dt * 11;
        if (wallCol.hit || p.y <= groundY + 0.14 || p.fuse <= 0) {
          p.active = false;
          p.mesh.visible = false;
          const fy = Math.max(groundY + 0.1, p.y);
          gameAudio.playFlamethrower();
          this.spawnBurst(p.x, fy + 0.3, p.z, 18, 0xf97316, 6.2);
          this.molotovFires.push({ x: p.x, y: fy, z: p.z, timer: 8.0, tickTimer: 0 });
          continue;
        }
      } else {
        if (wallCol.hit) {
          p.vx *= -0.45;
          p.vz *= -0.45;
        } else {
          p.x = nextX;
          p.z = nextZ;
        }
        p.y = nextY;
        if (p.y <= groundY + 0.14) {
          p.y = groundY + 0.14;
          p.vy = Math.abs(p.vy) > 1.8 ? -p.vy * 0.42 : 0;
          p.vx *= 0.65;
          p.vz *= 0.65;
        }
        p.mesh.rotation.x += dt * 9;
        if (p.fuse <= 0) {
          p.active = false;
          p.mesh.visible = false;
          this.detonateAreaExplosion(p.x, p.y, p.z, 9.5, 175, true);
          continue;
        }
      }
      p.mesh.position.set(p.x, p.y, p.z);
    }

    // 1b. Update Active Molotov Fire Pools
    for (let i = this.molotovFires.length - 1; i >= 0; i--) {
      const f = this.molotovFires[i];
      f.timer -= dt;
      f.tickTimer -= dt;
      if (Math.random() < 0.45) {
        this.spawnBurst(f.x + (Math.random() - 0.5) * 3.2, f.y + 0.35, f.z + (Math.random() - 0.5) * 3.2, 1, 0xf97316, 4.2);
      }
      if (f.tickTimer <= 0) {
        f.tickTimer = 0.45;
        for (const npc of this.world.npcs) {
          if (npc.state !== 'downed' && Math.hypot(npc.x - f.x, npc.z - f.z) < 4.2) {
            this.damageNpc(npc, 22, 0, true);
          }
        }
        for (const v of this.world.vehicles) {
          if (!v.wrecked && Math.hypot(v.x - f.x, v.z - f.z) < 4.5) {
            this.damageVehicle(v, 18, true);
          }
        }
        for (const prop of this.world.destructibleProps) {
          if (prop.intact && prop.kind === 'barrel' && Math.hypot(prop.x - f.x, prop.z - f.z) < 4.5) {
            this.explodeFuelBarrel(prop, true);
          }
        }
      }
      if (f.timer <= 0) {
        this.molotovFires.splice(i, 1);
      }
    }

    // 2. RON Gas Station Pump Respawns & Vehicle Ram Explosions
    for (const st of this.world.gasStations) {
      for (const pump of st.pumps) {
        if (!pump.intact) {
          pump.respawnTimer -= dt;
          if (pump.respawnTimer <= 0) {
            pump.intact = true;
            pump.mesh.visible = true;
          }
          continue;
        }
        for (const v of this.world.vehicles) {
          if (v.wrecked || Math.abs(v.speed) < 8) continue;
          if (Math.hypot(v.x - pump.x, v.z - pump.z) < 2.15) {
            this.explodeGasPump(pump, v === this.currentVehicle);
            break;
          }
        }
      }
    }

    // 3. Grassrivers Swamp Alligators Patrol & Swim Attack
    if (this.gatorBiteCooldown > 0) this.gatorBiteCooldown = Math.max(0, this.gatorBiteCooldown - dt);
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    for (const gator of this.world.alligators) {
      gator.angle += gator.speed * dt;
      gator.x = gator.centerX + Math.cos(gator.angle) * gator.radius;
      gator.z = gator.centerZ + Math.sin(gator.angle) * gator.radius;
      const heading = Math.atan2(-Math.sin(gator.angle), Math.cos(gator.angle));
      gator.rig.group.position.set(gator.x, -0.04 + Math.sin(this.elapsed * 2.2 + gator.angle) * 0.04, gator.z);
      gator.rig.group.rotation.y = heading;
      gator.rig.tail.rotation.y = Math.sin(this.elapsed * 3.8 + gator.angle) * 0.28;
      if (gator.snapTimer > 0) {
        gator.snapTimer -= dt;
        gator.rig.jaw.rotation.x = -0.35 * Math.abs(Math.sin(this.elapsed * 14));
      } else {
        gator.rig.jaw.rotation.x = -0.06;
      }

      if (
        this.phase === 'playing' &&
        !this.currentVehicle &&
        this.isSwimming &&
        this.gatorBiteCooldown <= 0 &&
        Math.hypot(px - gator.x, pz - gator.z) < 2.8
      ) {
        gator.snapTimer = 0.85;
        this.gatorBiteCooldown = 1.45;
        this.damagePlayer(18);
        this.spawnBurst(px, 0.25, pz, 10, 0xf43f5e, 4.2);
        this.showBanner('Grassrivers Alligator Bite!', 'Swim fast to the wooden boardwalk (-18 HP)!', 'alert');
      }
    }

    // 4. Vice Bay Underwater Marine Wildlife (Patrolling Sharks & Leaping Dolphins)
    if (this.sharkBiteCooldown > 0) this.sharkBiteCooldown = Math.max(0, this.sharkBiteCooldown - dt);
    for (const m of this.world.marineLife) {
      m.angle += m.speed * dt;
      m.x = m.centerX + Math.cos(m.angle) * m.radius;
      m.z = m.centerZ + Math.sin(m.angle) * m.radius;
      const heading = Math.atan2(-Math.sin(m.angle), Math.cos(m.angle));
      const breachWave =
        m.kind === 'dolphin'
          ? Math.max(-0.35, Math.sin(this.elapsed * 1.45 + m.phase)) * 1.35
          : Math.sin(this.elapsed * 1.8 + m.phase) * 0.25;
      m.y = m.baseY + breachWave;
      m.rig.group.position.set(m.x, m.y, m.z);
      m.rig.group.rotation.y = heading;
      if (m.kind === 'dolphin') {
        m.rig.group.rotation.x = -Math.cos(this.elapsed * 1.45 + m.phase) * 0.35;
        m.rig.tail.rotation.x = Math.sin(this.elapsed * 6.5 + m.phase) * 0.32;
      } else {
        m.rig.tail.rotation.y = Math.sin(this.elapsed * 5.2 + m.phase) * 0.34;
        if (
          this.phase === 'playing' &&
          !this.currentVehicle &&
          this.isSwimming &&
          this.sharkBiteCooldown <= 0 &&
          Math.hypot(px - m.x, pz - m.z) < 3.4 &&
          Math.abs(-this.diveDepth - 0.58 - m.y) < 2.2
        ) {
          this.sharkBiteCooldown = 2.0;
          this.damagePlayer(14);
          this.spawnBurst(px, m.y + 0.4, pz, 10, 0xf43f5e, 4.0);
          this.showBanner('Vice Bay Shark Attack!', 'Swim toward shore or board a boat (-14 HP)!', 'alert');
        }
      }
    }

    // 5. RON Gas Station Drive-Thru Auto Refuel, Repair & Express Car Wash
    if (this.gasStationServiceCooldown > 0) {
      this.gasStationServiceCooldown = Math.max(0, this.gasStationServiceCooldown - dt);
    }
    if (
      this.phase === 'playing' &&
      this.currentVehicle &&
      this.gasStationServiceCooldown <= 0 &&
      Math.abs(this.currentVehicle.speed) < 9.5
    ) {
      const cv = this.currentVehicle;
      const needsService =
        cv.fuel < 96 ||
        cv.hp < cv.maxHp ||
        cv.deformPitch > 0.005 ||
        cv.headlightBroken ||
        (cv.dirtLevel ?? 0) > 0.1 ||
        (cv.hoodPopped ?? 0) > 0.05 ||
        this.vehiclePuncturedTimer > 0;
      if (needsService) {
        for (const st of this.world.gasStations) {
          if (Math.hypot(cv.x - st.x, cv.z - st.z) < 8.5) {
            this.gasStationServiceCooldown = 5.5;
            const fee = this.cash >= 45 ? 45 : 0;
            this.cash = Math.max(0, this.cash - fee);
            cv.fuel = cv.maxFuel;
            cv.hp = cv.maxHp;
            cv.deformPitch = 0;
            cv.flipRoll = 0;
            cv.waterSinkProgress = 0;
            cv.headlightBroken = false;
            cv.dirtLevel = 0;
            cv.hoodPopped = 0;
            cv.rig.paintMat.color.setHex(cv.baseColor);
            cv.rig.paintMat.roughness = cv.spec.kind === 'rickshaw' ? 0.32 : 0.14;
            this.nitroFuel = 100;
            this.vehiclePuncturedTimer = 0;
            this.gta6World?.notifyVehicleRepaired(cv.id);
            gameAudio.playDoorClunk();
            gameAudio.playStashPickup();
            this.spawnBurst(cv.x, cv.y + 1.2, cv.z, 18, 0x38bdf8, 5.0);
            this.showBanner(
              `${st.name} · Refuel & Wash`,
              `100% Petrol, Car Wash & Engine Tune${fee > 0 ? ` (-$${fee})` : ' (Free)'}!`,
              'neon',
            );
            break;
          }
        }
      }
    }
  }

  private updateZiplining(dt: number): void {
    const zip = this.activeZipline;
    if (!zip) return;
    const { line, reverse } = zip;
    const distSpan = Math.hypot(line.x2 - line.x1, line.z2 - line.z1) || 1;
    const speed = 22.5;
    zip.progress = Math.min(1, zip.progress + (speed / distSpan) * dt);
    const t = reverse ? 1 - zip.progress : zip.progress;
    const omt = 1 - t;

    const midX = (line.x1 + line.x2) * 0.5;
    const midY = Math.max(line.y1, line.y2) + 8.5;
    const midZ = (line.z1 + line.z2) * 0.5;
    const sx = line.x1;
    const sy = line.y1 + 3.9;
    const sz = line.z1;
    const ex = line.x2;
    const ey = line.y2 + 3.9;
    const ez = line.z2;

    const cx = omt * omt * sx + 2 * omt * t * midX + t * t * ex;
    const cy = omt * omt * sy + 2 * omt * t * midY + t * t * ey;
    const cz = omt * omt * sz + 2 * omt * t * midZ + t * t * ez;

    const dirX = reverse ? line.x1 - line.x2 : line.x2 - line.x1;
    const dirZ = reverse ? line.z1 - line.z2 : line.z2 - line.z1;
    this.playerHeading = Math.atan2(dirX, dirZ);
    this.playerX = cx;
    this.playerZ = cz;
    this.playerY = Math.max(0, cy - 1.95 - this.world.getSurfaceHeight(cx, cz));

    line.rig.trolleyGroup.position.set(cx, cy, cz);
    line.rig.trolleyGroup.rotation.y = this.playerHeading;

    const rig = this.activeRig;
    rig.group.visible = true;
    rig.group.position.set(cx, cy - 1.95, cz);
    rig.group.rotation.y = this.playerHeading;
    rig.bodyPivot.rotation.set(0.18, 0, Math.sin(this.elapsed * 5) * 0.06);
    rig.leftShoulder.rotation.set(-2.65, 0, 0.12);
    rig.rightShoulder.rotation.set(-2.65, 0, -0.12);
    rig.leftForearm.rotation.x = -0.35;
    rig.rightForearm.rotation.x = -0.35;
    rig.leftThigh.rotation.x = 0.22 + Math.sin(this.elapsed * 6) * 0.14;
    rig.rightThigh.rotation.x = 0.22 - Math.sin(this.elapsed * 6) * 0.14;
    rig.shadow.visible = false;

    if (Math.random() < 0.45) {
      this.spawnBurst(cx, cy + 0.08, cz, 1, 0xfacc15, 2.2);
    }

    if (zip.progress >= 1) {
      line.rig.trolleyGroup.visible = false;
      this.activeZipline = null;
      const landX = reverse ? line.x1 : line.x2;
      const landZ = reverse ? line.z1 : line.z2;
      this.playerX = landX;
      this.playerZ = landZ;
      this.playerY = 0;
      this.playerVy = 0;
      this.playerGrounded = true;
      rig.bodyPivot.rotation.set(0, 0, 0);
      rig.shadow.visible = true;
      this.respect += 50;
      this.pushSocialPost(
        this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
        this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
        `Just rode the ${line.label} at 80 km/h! Best skyline view in Leonida.`,
        'SKYLINE STUNT',
        180,
      );
      if (this.partnerMode === 'follow' && !this.isWaterAt(landX, landZ)) {
        this.partnerX = landX - 1.5;
        this.partnerZ = landZ - 1.5;
      }
      gameAudio.playCheckpoint();
      this.spawnBurst(landX, this.world.getSurfaceHeight(landX, landZ) + 0.5, landZ, 12, 0x22d3ee, 4.2);
      this.showBanner('Zip-Line Complete!', '+50 Respect · +180 Leonida Reels Followers!', 'neon');
      this.emitHud();
    }
  }

  private updatePartnerAi(dt: number): void {
    const partnerId: ProtagonistId = this.protagonist === 'jason' ? 'lucia' : 'jason';
    const rig = this.rigs[partnerId];
    if (this.phase !== 'playing' || this.activeInterior !== null) {
      rig.group.visible = false;
      return;
    }

    if (this.partnerAttackCooldown > 0) {
      this.partnerAttackCooldown = Math.max(0, this.partnerAttackCooldown - dt);
    }
    if (rig.muzzleFlash && this.partnerAttackCooldown < 0.72) {
      rig.muzzleFlash.visible = false;
    }

    // Look for hostile NPC near partner or player
    const searchX = this.currentVehicle ? this.currentVehicle.x : this.partnerX;
    const searchZ = this.currentVehicle ? this.currentVehicle.z : this.partnerZ;
    let targetNpc: WorldNpc | null = null;
    let bestNpcDist = 28;
    for (const npc of this.world.npcs) {
      if (npc.state !== 'fighting' || npc.isAlly) continue;
      const d = Math.hypot(npc.x - searchX, npc.z - searchZ);
      if (d < bestNpcDist) {
        bestNpcDist = d;
        targetNpc = npc;
      }
    }

    if (this.currentVehicle !== null) {
      const v = this.currentVehicle;
      const vk = v.spec.kind;
      const openSeat =
        vk === 'convertible' ||
        vk === 'rickshaw' ||
        vk === 'golf_caddy' ||
        vk === 'bike' ||
        vk === 'pizza_boy' ||
        vk === 'boat' ||
        vk === 'airboat' ||
        vk === 'helicopter';

      if (!openSeat) {
        rig.group.visible = false;
        this.partnerX = v.x;
        this.partnerZ = v.z;
      } else {
        rig.group.visible = true;
        const rightX = Math.cos(v.heading);
        const rightZ = -Math.sin(v.heading);
        const sinH = Math.sin(v.heading);
        const cosH = Math.cos(v.heading);
        const seatSide = vk === 'bike' || vk === 'pizza_boy' ? 0 : vk === 'rickshaw' ? 0.28 : 0.42;
        const seatBack = vk === 'bike' || vk === 'pizza_boy' ? -0.58 : vk === 'rickshaw' ? -0.45 : vk === 'helicopter' ? 0.45 : -0.14;
        const seatY = vk === 'helicopter' ? 0.88 : vk === 'airboat' ? 0.82 : vk === 'boat' ? 0.56 : vk === 'golf_caddy' ? 0.48 : 0.32;
        this.partnerX = v.x + rightX * seatSide + sinH * seatBack;
        this.partnerZ = v.z + rightZ * seatSide + cosH * seatBack;
        this.partnerHeading = v.heading;
        rig.group.position.set(this.partnerX, v.y + seatY, this.partnerZ);
        rig.group.rotation.y = v.heading;
        rig.leftThigh.rotation.x = -0.82;
        rig.rightThigh.rotation.x = -0.82;
        rig.leftShin.rotation.x = 0.85;
        rig.rightShin.rotation.x = 0.85;
        if (!targetNpc) {
          rig.leftShoulder.rotation.set(-0.35, 0, 0);
          rig.rightShoulder.rotation.set(-0.35, 0, 0);
        }
      }

      // Co-op Drive-By: Partner lays down suppressing bursts on hostiles while you drive!
      if (targetNpc && this.partnerAttackCooldown <= 0) {
        this.partnerAttackCooldown = 0.68;
        const shotHeading = Math.atan2(targetNpc.x - this.partnerX, targetNpc.z - this.partnerZ);
        if (openSeat) {
          rig.rightShoulder.rotation.set(-1.3, 0.12, 0);
          rig.rightForearm.rotation.x = -0.2;
          if (rig.muzzleFlash) rig.muzzleFlash.visible = true;
        }
        gameAudio.playGunshot('smg');
        const floorY = this.world.getSurfaceHeight(this.partnerX, this.partnerZ);
        this.spawnBullet(
          this.partnerX + Math.sin(shotHeading) * 0.9,
          Math.max(floorY, v.y) + 1.28,
          this.partnerZ + Math.cos(shotHeading) * 0.9,
          shotHeading + (Math.random() - 0.5) * 0.08,
          78,
          24,
          true,
          0.6,
        );
      }
      return;
    }

    rig.group.visible = true;

    const followTargetX = this.playerX - Math.cos(this.playerHeading) * 2.1 - Math.sin(this.playerHeading) * 1.4;
    const followTargetZ = this.playerZ + Math.sin(this.playerHeading) * 2.1 - Math.cos(this.playerHeading) * 1.4;
    const distToSlot = Math.hypot(followTargetX - this.partnerX, followTargetZ - this.partnerZ);

    if (this.partnerMode === 'follow' && !this.activeZipline && distToSlot > 32 && !this.isWaterAt(this.playerX, this.playerZ)) {
      this.partnerX = followTargetX;
      this.partnerZ = followTargetZ;
    }

    let moving = false;
    if (this.partnerMode === 'follow' && distToSlot > 1.8) {
      const spd = distToSlot > 7.5 ? 9.5 : 6.2;
      const dx = followTargetX - this.partnerX;
      const dz = followTargetZ - this.partnerZ;
      const nx = this.partnerX + (dx / distToSlot) * spd * dt;
      const nz = this.partnerZ + (dz / distToSlot) * spd * dt;
      const col = this.resolveCollisions(nx, nz, 0.58, this.world.colliders, true, 0, true);
      this.partnerX = col.x;
      this.partnerZ = col.z;
      this.partnerHeading = Math.atan2(dx, dz);
      this.partnerWalkCycle += dt * spd * 1.3;
      moving = true;
    }

    if (targetNpc) {
      this.partnerHeading = Math.atan2(targetNpc.x - this.partnerX, targetNpc.z - this.partnerZ);
      rig.rightShoulder.rotation.set(-1.34, 0.08, 0);
      rig.rightForearm.rotation.x = -0.22;
      rig.handGripPivot?.rotation.set(Math.PI / 2, 0, 0);
      rig.leftShoulder.rotation.set(-1.12, 0.45, 0.2);
      rig.leftForearm.rotation.x = -0.6;
      if (this.partnerAttackCooldown <= 0) {
        this.partnerAttackCooldown = 0.82;
        if (rig.muzzleFlash) rig.muzzleFlash.visible = true;
        gameAudio.playGunshot('pistol');
        const floorY = this.world.getSurfaceHeight(this.partnerX, this.partnerZ);
        this.spawnBullet(
          this.partnerX + Math.sin(this.partnerHeading) * 0.7,
          floorY + 1.36,
          this.partnerZ + Math.cos(this.partnerHeading) * 0.7,
          this.partnerHeading + (Math.random() - 0.5) * 0.06,
          75,
          28,
          true,
          0.6,
        );
      }
    } else if (moving) {
      const s = Math.sin(this.partnerWalkCycle);
      rig.leftThigh.rotation.x = s * 0.55;
      rig.rightThigh.rotation.x = -s * 0.55;
      rig.leftShin.rotation.x = Math.max(0.05, -s * 0.5);
      rig.rightShin.rotation.x = Math.max(0.05, s * 0.5);
      rig.leftShoulder.rotation.set(-s * 0.45, 0, 0);
      rig.rightShoulder.rotation.set(-0.35, 0.1, -0.1);
      rig.leftForearm.rotation.x = -0.35;
      rig.rightForearm.rotation.x = -0.55;
      rig.handGripPivot?.rotation.set(Math.PI * 0.35, 0.15, 0);
    } else {
      const damp = 1 - Math.exp(-10 * dt);
      rig.leftThigh.rotation.x *= 1 - damp;
      rig.rightThigh.rotation.x *= 1 - damp;
      rig.leftShin.rotation.x *= 1 - damp;
      rig.rightShin.rotation.x *= 1 - damp;
      rig.leftShoulder.rotation.set(0, 0, 0);
      rig.rightShoulder.rotation.set(-0.28, 0.08, -0.08);
      rig.leftForearm.rotation.x = -0.2;
      rig.rightForearm.rotation.x = -0.45;
      rig.handGripPivot?.rotation.set(Math.PI * 0.35, 0.12, 0);
    }

    if (this.fistBumpTimer > 0) {
      const p = 1 - Math.min(1, this.fistBumpTimer / 0.9);
      const extend = Math.sin(p * Math.PI);
      const bounce = p > 0.42 && p < 0.62 ? Math.sin(((p - 0.42) / 0.2) * Math.PI) * 0.22 : 0;
      this.partnerHeading = Math.atan2(this.playerX - this.partnerX, this.playerZ - this.partnerZ);
      rig.rightShoulder.rotation.set(-1.42 * extend + bounce, 0, -0.12 * extend);
      rig.rightForearm.rotation.x = -0.18 * extend - bounce;
    }

    const inWater = this.isWaterAt(this.partnerX, this.partnerZ);
    const floorY = inWater ? -0.52 : this.world.getSurfaceHeight(this.partnerX, this.partnerZ);
    rig.group.position.set(this.partnerX, floorY, this.partnerZ);
    rig.group.rotation.y = this.partnerHeading;
  }

  private updateCharacterRealism(dt: number): void {
    const rig = this.activeRig;
    if (!rig) return;
    const pid = this.protagonist;
    if (rig.winterCoatGroup) {
      rig.winterCoatGroup.visible = Boolean(this.stateWorlds?.active?.isCold);
    }

    // 1. Auto Biker Helmet & Slung Weapon Visibility
    if (rig.helmetGroup) {
      const kind = this.currentVehicle?.spec.kind;
      const isMoto =
        kind === 'bike' || kind === 'superbike' || kind === 'quad_bike' || kind === 'pizza_boy';
      rig.helmetGroup.visible = Boolean(this.currentVehicle && isMoto && !this.maskOn[pid]);
      if (rig.sunglassesGroup) {
        rig.sunglassesGroup.visible = this.sunglassesOn[pid] && !rig.helmetGroup.visible;
      }
    }
    if (rig.holsteredPistolMesh) {
      rig.holsteredPistolMesh.visible =
        this.equippedWeapon !== 'pistol' && this.equippedWeapon !== 'katta';
    }
    if (rig.backWeaponGroup) {
      const hasHeavy = this.weapons.some(
        (w) => w.unlocked && (w.id === 'rifle' || w.id === 'shotgun' || w.id === 'sniper'),
      );
      const holdingHeavy =
        this.equippedWeapon === 'rifle' ||
        this.equippedWeapon === 'shotgun' ||
        this.equippedWeapon === 'sniper' ||
        this.equippedWeapon === 'rpg' ||
        this.equippedWeapon === 'minigun';
      rig.backWeaponGroup.visible =
        hasHeavy && !holdingHeavy && !(this.heistCooldown > 0 || this.cash >= 15000) && !this.isSwimming;
    }

    // 2. Wet Skin/Clothes & Off-Road Mud Accumulation
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const onDirtOrGrass = this.activeInterior === null && this.isDirtOrSandAt(px, pz);
    const inRainOutdoor = this.activeInterior === null && this.weather !== 'clear';
    const roofProtection =
      this.currentVehicle &&
      !['bike', 'superbike', 'quad_bike', 'bmx', 'pizza_boy', 'convertible', 'jetski', 'boat', 'airboat'].includes(
        this.currentVehicle.spec.kind,
      );

    if (this.isSwimming) {
      this.charWetness = Math.min(1, this.charWetness + 2.4 * dt);
      this.mudLevel = Math.max(0, this.mudLevel - 1.5 * dt);
    } else if (inRainOutdoor && !roofProtection) {
      this.charWetness = Math.min(1, this.charWetness + (this.weather === 'storm' ? 0.42 : 0.24) * dt);
      this.mudLevel = Math.max(0, this.mudLevel - 0.18 * dt);
    } else {
      this.charWetness = Math.max(0, this.charWetness - 0.08 * dt);
    }

    const movingOnFootOrOpen =
      (!this.currentVehicle && Math.hypot(this.playerVx, this.playerVz) > 0.6 && !this.isSwimming) ||
      (this.currentVehicle &&
        ['bike', 'superbike', 'quad_bike', 'bmx', 'tractor'].includes(this.currentVehicle.spec.kind) &&
        Math.abs(this.currentVehicle.speed) > 2);
    if (movingOnFootOrOpen && onDirtOrGrass && !this.isSwimming) {
      this.mudLevel = Math.min(1, this.mudLevel + 0.14 * dt);
    } else if (!this.isSwimming) {
      this.mudLevel = Math.max(0, this.mudLevel - 0.025 * dt);
    }

    const hpScuff = this.health < 45 ? ((45 - this.health) / 45) * 0.25 : 0;
    if (rig.skinMat && rig.baseSkinColor !== undefined) {
      rig.skinMat.roughness = THREE.MathUtils.lerp(0.54, 0.17, this.charWetness);
      rig.skinMat.envMapIntensity = 1.0 + this.charWetness * 0.75;
      _charColorBase.setHex(rig.baseSkinColor);
      if (this.hitFlashTimer > 0) {
        _charColorTarget.setHex(0xef4444);
        _charColorBase.lerp(_charColorTarget, 0.22);
      } else if (this.mudLevel > 0.05) {
        _charColorBase.lerp(_mudTintColor, this.mudLevel * 0.22);
      }
      rig.skinMat.color.copy(_charColorBase);
    }
    if (rig.topMat && rig.baseTopColor !== undefined && !(this.protagonist === 'jason' && this.activeOutfit.jason === 'warrior')) {
      const baseTopRough = this.protagonist === 'jason' && this.activeOutfit.jason === 'vice' ? 0.36 : 0.72;
      rig.topMat.roughness = THREE.MathUtils.lerp(baseTopRough, 0.24, this.charWetness);
      _charColorBase.setHex(rig.baseTopColor);
      if (this.charWetness > 0.02) _charColorBase.multiplyScalar(1 - this.charWetness * 0.26);
      if (this.mudLevel > 0.02 || hpScuff > 0) {
        _charColorBase.lerp(_mudTintColor, Math.min(0.65, this.mudLevel * 0.32 + hpScuff));
      }
      rig.topMat.color.copy(_charColorBase);
    }
    if (rig.pantsMat && rig.basePantsColor !== undefined) {
      rig.pantsMat.roughness = THREE.MathUtils.lerp(0.78, 0.3, this.charWetness);
      _charColorBase.setHex(rig.basePantsColor);
      if (this.charWetness > 0.02) _charColorBase.multiplyScalar(1 - this.charWetness * 0.28);
      if (this.mudLevel > 0.02 || hpScuff > 0) {
        _charColorBase.lerp(_mudTintColor, Math.min(0.72, this.mudLevel * 0.56 + hpScuff));
      }
      rig.pantsMat.color.copy(_charColorBase);
    }
    if (rig.shoeUpperMat && rig.baseShoeColor !== undefined) {
      _charColorBase.setHex(rig.baseShoeColor);
      if (this.mudLevel > 0.02) _charColorBase.lerp(_mudTintColor, this.mudLevel * 0.68);
      rig.shoeUpperMat.color.copy(_charColorBase);
    }

    // 3. Facial Expressions & Natural Blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkCloseTimer = 0.14;
      this.blinkTimer = 2.4 + Math.random() * 2.8;
    }
    if (this.blinkCloseTimer > 0) this.blinkCloseTimer = Math.max(0, this.blinkCloseTimer - dt);
    const eyelidX = this.blinkCloseTimer > 0 ? 0.08 : this.hitFlashTimer > 0 ? -0.35 : -1.05;
    if (rig.leftEyelid && rig.rightEyelid) {
      rig.leftEyelid.rotation.x = THREE.MathUtils.damp(rig.leftEyelid.rotation.x, eyelidX, 24, dt);
      rig.rightEyelid.rotation.x = THREE.MathUtils.damp(rig.rightEyelid.rotation.x, eyelidX, 24, dt);
    }
    const angryFocus = this.isAiming || this.firingHeld || this.wantedStars > 0 || this.health < 40;
    const hurtGrimace = this.hitFlashTimer > 0 || this.playerRagdollTimer > 0;
    if (rig.leftBrow && rig.rightBrow) {
      const targetZ = hurtGrimace ? -0.22 : angryFocus ? 0.28 : 0.08;
      const targetY = hurtGrimace ? 0.238 : angryFocus ? 0.226 : 0.232;
      rig.leftBrow.rotation.z = THREE.MathUtils.damp(rig.leftBrow.rotation.z, targetZ, 14, dt);
      rig.rightBrow.rotation.z = THREE.MathUtils.damp(rig.rightBrow.rotation.z, -targetZ, 14, dt);
      rig.leftBrow.position.y = THREE.MathUtils.damp(rig.leftBrow.position.y, targetY, 14, dt);
      rig.rightBrow.position.y = THREE.MathUtils.damp(rig.rightBrow.position.y, targetY, 14, dt);
    }
    if (rig.lipsMesh) {
      const hypeSmile = Boolean(
        this.activeEmote ||
          this.danceMiniGame ||
          (this.cricketController.active && this.cricketController.phase === 'ball_result'),
      );
      const sx = hurtGrimace ? 1.24 : hypeSmile ? 1.18 : 1.0;
      const sy = hurtGrimace ? 0.7 : hypeSmile ? 1.38 : 1.0;
      rig.lipsMesh.scale.x = THREE.MathUtils.damp(rig.lipsMesh.scale.x, sx, 14, dt);
      rig.lipsMesh.scale.y = THREE.MathUtils.damp(rig.lipsMesh.scale.y, sy, 14, dt);
    }

    // 4. Second-Order Hair Ponytail & Cloth Hem Spring Physics
    const horzSpeed = this.currentVehicle
      ? Math.abs(this.currentVehicle.speed)
      : Math.hypot(this.playerVx, this.playerVz);
    const windBias = THREE.MathUtils.clamp(horzSpeed / 26, 0, 1.15);
    const vertLift = THREE.MathUtils.clamp(-this.playerVy * 0.06, -0.45, 0.55);
    const hairTarget = -0.06 - windBias * 0.72 + vertLift + Math.sin(this.elapsed * (4.5 + windBias * 8)) * (0.04 + windBias * 0.09);
    const hairAcc = (hairTarget - this.ponytailSpringPitch) * 68 - this.ponytailSpringVel * 8.5;
    this.ponytailSpringVel += hairAcc * dt;
    this.ponytailSpringPitch = THREE.MathUtils.clamp(this.ponytailSpringPitch + this.ponytailSpringVel * dt, -1.25, 0.55);

    const clothTarget = windBias * 0.44 + Math.max(0, -this.playerVy * 0.04) + Math.sin(this.elapsed * 9 + 1) * (0.02 + windBias * 0.08);
    const clothAcc = (clothTarget - this.clothSpringPitch) * 58 - this.clothSpringVel * 9.0;
    this.clothSpringVel += clothAcc * dt;
    this.clothSpringPitch = THREE.MathUtils.clamp(this.clothSpringPitch + this.clothSpringVel * dt, -0.25, 0.72);

    if (rig.ponytail) {
      rig.ponytail.rotation.x = this.ponytailSpringPitch;
      rig.ponytail.rotation.z = Math.sin(this.walkCycle || this.elapsed * 2.2) * (0.08 + windBias * 0.14);
      if (rig.ponytailTip) {
        rig.ponytailTip.rotation.x = this.ponytailSpringPitch * 0.65 - this.ponytailSpringVel * 0.04;
      }
    }
    if (rig.clothHemPivot) {
      rig.clothHemPivot.rotation.x = this.clothSpringPitch;
    }
  }

  private updateOnFoot(dt: number, moveFwd: number, moveRight: number, sprint: boolean): void {
    const rig = this.activeRig;

    if (this.mantleDeck && this.vaultTimer <= 0 && !this.activeLadder) {
      const md = this.mantleDeck;
      const curY = rig.group.position.y;
      if (
        this.playerX < md.minX - 0.5 ||
        this.playerX > md.maxX + 0.5 ||
        this.playerZ < md.minZ - 0.5 ||
        this.playerZ > md.maxZ + 0.5 ||
        curY < md.y - 1.2
      ) {
        this.mantleDeck = null;
      }
    }

    // Climbable Vertical Roof Access Ladders
    if (this.activeLadder) {
      const lad = this.activeLadder;
      const climbInput = Math.abs(moveFwd) > 0.08 ? moveFwd : 0;
      const climbDelta = climbInput * 4.2 * dt;
      this.ladderY = THREE.MathUtils.clamp(this.ladderY + climbDelta, lad.baseY, lad.topY);
      this.playerX = lad.x;
      this.playerZ = lad.z;
      this.playerY = 0;
      this.playerVx = 0;
      this.playerVz = 0;
      this.playerVy = 0;
      this.playerHeading = lad.facingHeading;
      this.playerGrounded = true;
      rig.group.position.set(lad.x, this.ladderY, lad.z);
      rig.group.rotation.y = lad.facingHeading;
      rig.bodyPivot.rotation.set(0.08, 0, 0);
      rig.hipGroup.position.y = 0.92;
      const phase = this.ladderY * 5.2;
      const swing = Math.sin(phase);
      rig.leftShoulder.rotation.set(-2.35 + swing * 0.55, 0, -0.16);
      rig.rightShoulder.rotation.set(-2.35 - swing * 0.55, 0, 0.16);
      rig.leftForearm.rotation.x = -0.45 - swing * 0.25;
      rig.rightForearm.rotation.x = -0.45 + swing * 0.25;
      rig.leftThigh.rotation.x = -0.62 - swing * 0.42;
      rig.rightThigh.rotation.x = -0.62 + swing * 0.42;
      rig.leftShin.rotation.x = 0.72 + swing * 0.28;
      rig.rightShin.rotation.x = 0.72 - swing * 0.28;
      rig.shadow.position.y = Math.max(-18, lad.baseY - this.ladderY + 0.025);
      if (Math.abs(climbDelta) > 0.001) {
        this.ladderStepAccum += Math.abs(climbDelta);
        if (this.ladderStepAccum >= 0.42) {
          this.ladderStepAccum -= 0.42;
          gameAudio.playLadderStep();
        }
      }
      if (this.ladderY >= lad.topY - 0.15 && climbInput > 0.05) {
        this.playerX = lad.exitX;
        this.playerZ = lad.exitZ;
        this.playerY = 0;
        rig.group.position.set(lad.exitX, lad.topY, lad.exitZ);
        this.activeLadder = null;
        gameAudio.playJump();
        this.emitHud();
      } else if (this.ladderY <= lad.baseY + 0.04 && climbInput < -0.15) {
        this.activeLadder = null;
        this.emitHud();
      }
      return;
    }

    // Smooth 1-Handed Parkour Vaulting & Ledge-Mantle Pull-Up
    if (this.vaultTimer > 0) {
      this.vaultTimer = Math.max(0, this.vaultTimer - dt);
      const t = 1 - this.vaultTimer / 0.42;
      this.playerX = THREE.MathUtils.lerp(this.vaultStartX, this.vaultEndX, t);
      this.playerZ = THREE.MathUtils.lerp(this.vaultStartZ, this.vaultEndZ, t);
      const endGroundY = this.mantleDeck ? this.mantleDeck.y : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      const arcY = Math.sin(t * Math.PI) * Math.max(0.45, this.vaultPeakY - Math.max(this.vaultBaseY, endGroundY));
      const curFloorY = THREE.MathUtils.lerp(this.vaultBaseY, endGroundY, t);
      rig.group.position.set(this.playerX, curFloorY + arcY, this.playerZ);
      rig.group.rotation.y = this.playerHeading;
      rig.bodyPivot.rotation.set(0.38 * Math.sin(t * Math.PI), 0, -0.35 * Math.sin(t * Math.PI));
      rig.leftShoulder.rotation.set(-1.35, 0, -0.45);
      rig.leftForearm.rotation.x = -0.22;
      rig.rightShoulder.rotation.set(0.45, 0, 0.25);
      rig.leftThigh.rotation.x = -0.85 * Math.sin(t * Math.PI);
      rig.rightThigh.rotation.x = 0.35 * Math.sin(t * Math.PI);
      rig.leftShin.rotation.x = 0.85;
      rig.rightShin.rotation.x = 0.65;
      rig.shadow.position.y = 0.025 - arcY;
      this.playerY = 0;
      this.playerVy = 0;
      this.playerGrounded = true;
      return;
    }

    // Tactical Sprint-Slide (X / Ctrl while sprinting)
    if (this.slideTimer > 0) {
      this.slideTimer = Math.max(0, this.slideTimer - dt);
      const frac = this.slideTimer / 0.56;
      const slideSpd = 14.5 * frac;
      const floorNow = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      const nextSlide = this.resolveCollisions(
        this.playerX + this.slideDirX * slideSpd * dt,
        this.playerZ + this.slideDirZ * slideSpd * dt,
        0.52,
        this.world.colliders,
        true,
        floorNow,
        true,
      );
      this.playerX = nextSlide.x;
      this.playerZ = nextSlide.z;
      this.playerVx = this.slideDirX * slideSpd;
      this.playerVz = this.slideDirZ * slideSpd;
      const floorAfter = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      rig.group.position.set(this.playerX, floorAfter, this.playerZ);
      rig.group.rotation.y = this.playerHeading;
      rig.hipGroup.position.y = THREE.MathUtils.lerp(0.88, 0.36, Math.min(1, frac * 1.45));
      rig.bodyPivot.rotation.set(-0.88 * Math.min(1, frac * 1.4), 0.14, 0.12);
      rig.leftThigh.rotation.x = -1.25;
      rig.leftShin.rotation.x = 0.12;
      rig.rightThigh.rotation.x = -0.35;
      rig.rightShin.rotation.x = 1.45;
      rig.leftShoulder.rotation.set(0.55, 0, -0.42);
      rig.rightShoulder.rotation.set(-0.45, 0, 0.35);
      rig.shadow.position.y = 0.025;
      if (frac > 0.25 && Math.random() < 0.45) {
        this.spawnBurst(this.playerX, floorAfter + 0.12, this.playerZ, 1, 0xd6d3d1, 1.4);
      }
      if (nextSlide.hit || this.slideTimer <= 0) {
        this.slideTimer = 0;
        this.emitHud();
      }
      return;
    }

    // Euphoria-Style Ragdoll Tumble & Smooth Get-Up Recovery
    if (this.playerRagdollTimer > 0) {
      this.playerRagdollTimer = Math.max(0, this.playerRagdollTimer - dt);
      const decay = Math.exp(-3.4 * dt);
      this.playerRagdollVx *= decay;
      this.playerRagdollVz *= decay;
      const nextRag = this.resolveCollisions(
        this.playerX + this.playerRagdollVx * dt,
        this.playerZ + this.playerRagdollVz * dt,
        0.62,
        this.world.colliders,
        true,
        this.world.getSurfaceHeight(this.playerX, this.playerZ),
        true,
      );
      this.playerX = nextRag.x;
      this.playerZ = nextRag.z;
      if (!this.playerGrounded) {
        this.playerVy -= 22 * dt;
        this.playerY += this.playerVy * dt;
        if (this.playerY <= 0) {
          this.playerY = 0;
          this.playerVy = 0;
          this.playerGrounded = true;
          this.spawnBurst(this.playerX, 0.15, this.playerZ, 6, 0xcbd5e1, 2.2);
        }
      }
      const floorY = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      rig.group.position.set(this.playerX, floorY + this.playerY, this.playerZ);
      if (this.playerRagdollTimer > 0.38) {
        rig.bodyPivot.rotation.x += this.playerRagdollSpin * dt;
        rig.bodyPivot.rotation.z = Math.sin(this.elapsed * 14) * 0.42;
        rig.hipGroup.position.y = 0.56;
        rig.leftShoulder.rotation.set(-0.85 + Math.sin(this.elapsed * 16) * 0.45, 0, -0.48);
        rig.rightShoulder.rotation.set(-0.65 - Math.sin(this.elapsed * 16) * 0.45, 0, 0.48);
        rig.leftThigh.rotation.x = Math.sin(this.elapsed * 12) * 0.52;
        rig.rightThigh.rotation.x = -Math.sin(this.elapsed * 12) * 0.52;
      } else {
        const rec = 1 - Math.exp(-10 * dt);
        rig.bodyPivot.rotation.x *= 1 - rec;
        rig.bodyPivot.rotation.z *= 1 - rec;
        rig.hipGroup.position.y += (0.92 - rig.hipGroup.position.y) * rec;
        rig.leftShoulder.rotation.x *= 1 - rec;
        rig.rightShoulder.rotation.x *= 1 - rec;
        rig.leftThigh.rotation.x *= 1 - rec;
        rig.rightThigh.rotation.x *= 1 - rec;
      }
      rig.shadow.position.y = 0.025 - this.playerY;
      return;
    }

    const inputMag = Math.min(1, Math.hypot(moveFwd, moveRight));
    const inWaterNow = this.isWaterAt(this.playerX, this.playerZ);
    const swimming = inWaterNow && this.playerY <= 0.12;
    this.isSwimming = swimming;
    if (swimming) this.isCrouching = false;

    if (this.isSitting) {
      if (inputMag > 0.35) {
        this.isSitting = false;
      } else {
        this.playerX = this.sitBenchX;
        this.playerZ = this.sitBenchZ;
        this.playerVx = 0;
        this.playerVz = 0;
        this.playerHeading = this.sitBenchHeading;
      }
    }

    const canSprint =
      sprint && !this.isAiming && !this.isCrouching && !this.isInCover && !this.carriedNpc && !this.isSitting && this.stamina > 3;
    const maxSprintSpeed = swimming
      ? 11.2
      : 15.5 + Math.min(4.5, (this.fitnessLevel - 1) * 0.45);
    const walkBaseSpeed = swimming ? 7.2 : this.isInCover ? 3.8 : this.isCrouching ? 5.0 : this.isAiming ? 5.8 : 9.5;
    const carryMult = this.carriedNpc ? 0.68 : 1.0;
    const targetSpeed = this.isSitting
      ? 0
      : (canSprint ? maxSprintSpeed : walkBaseSpeed) * carryMult * (inputMag > 0.08 ? inputMag : 0);

    if (canSprint && inputMag > 0.08) {
      const staminaSkillRed = 1 - (this.skills.stamina / 100) * 0.35;
      const drainRate = ((swimming ? 10 : 14) / (1 + (this.fitnessLevel - 1) * 0.18)) * staminaSkillRed;
      this.stamina = Math.max(0, this.stamina - drainRate * dt);
      this.hunger = Math.max(0, this.hunger - 0.28 * dt);
      this.skills.stamina = Math.min(100, Number((this.skills.stamina + dt * 0.65).toFixed(1)));
    } else {
      const hungerFactor = this.hunger > 15 ? 1 : 0.35;
      const recoverRate = (16 + (this.fitnessLevel - 1) * 2) * hungerFactor;
      this.stamina = Math.min(100, this.stamina + recoverRate * dt);
      this.hunger = Math.max(0, this.hunger - 0.08 * dt);
    }

    const viewFwdX = _camTarget.x - this.camera.position.x;
    const viewFwdZ = _camTarget.z - this.camera.position.z;
    const viewLen = Math.hypot(viewFwdX, viewFwdZ) || 1;
    const fx = viewFwdX / viewLen;
    const fz = viewFwdZ / viewLen;
    const rx = -fz;
    const rz = fx;

    let wantVx = 0;
    let wantVz = 0;
    if (this.bikeEjectTimer > 0) {
      this.bikeEjectTimer = Math.max(0, this.bikeEjectTimer - dt);
      const decay = Math.exp((this.playerGrounded ? -4.2 : -0.6) * dt);
      this.bikeEjectVx *= decay;
      this.bikeEjectVz *= decay;
      wantVx = this.bikeEjectVx;
      wantVz = this.bikeEjectVz;
    } else if (this.dodgeTimer > 0) {
      this.dodgeTimer = Math.max(0, this.dodgeTimer - dt);
      wantVx = this.dodgeDirX * 13.5;
      wantVz = this.dodgeDirZ * 13.5;
    } else if (inputMag > 0.08 && !this.isSitting) {
      const rawX = fx * moveFwd + rx * moveRight;
      const rawZ = fz * moveFwd + rz * moveRight;
      const mag = Math.hypot(rawX, rawZ) || 1;
      wantVx = (rawX / mag) * targetSpeed;
      wantVz = (rawZ / mag) * targetSpeed;
      if (this.isInCover) {
        if (sprint) {
          this.isInCover = false;
        } else {
          // Strafe smoothly along the cover wall tangent
          const tx = -this.coverNormalZ;
          const tz = this.coverNormalX;
          const along = wantVx * tx + wantVz * tz;
          wantVx = tx * along;
          wantVz = tz * along;
        }
      }
    }

    if (
      !swimming &&
      this.playerGrounded &&
      !this.isInCover &&
      !this.isSitting &&
      !this.carriedNpc &&
      this.dodgeTimer <= 0 &&
      this.bikeEjectTimer <= 0 &&
      this.skidStopTimer <= 0 &&
      this.prevFootSpeed > 10.5 &&
      (inputMag < 0.08 || wantVx * this.playerVx + wantVz * this.playerVz < -18)
    ) {
      this.skidStopTimer = 0.32;
      gameAudio.playFootstepSkid();
      const sgy = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
      this.spawnBurst(this.playerX, sgy + 0.12, this.playerZ, 5, 0xd6d3d1, 2.2);
    }

    const accelRate = this.bikeEjectTimer > 0 ? 16 : this.dodgeTimer > 0 ? 18 : swimming ? 6.5 : inputMag > 0.08 ? 11.5 : 10.5;
    const velBlend = 1 - Math.exp(-accelRate * dt);
    this.playerVx += (wantVx - this.playerVx) * velBlend;
    this.playerVz += (wantVz - this.playerVz) * velBlend;
    const actualSpeed = Math.hypot(this.playerVx, this.playerVz);
    const moving = actualSpeed > 0.45;

    let turnDelta = 0;
    if (this.isAiming && !swimming && this.dodgeTimer <= 0 && this.bikeEjectTimer <= 0) {
      const aimHeading = Math.atan2(fx, fz);
      let diff = aimHeading - this.playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerHeading += diff * (1 - Math.exp(-16 * dt));
      if (moving) this.walkCycle += dt * (actualSpeed * 1.2);
    } else if (moving && this.dodgeTimer <= 0 && this.bikeEjectTimer <= 0) {
      const targetHeading = Math.atan2(this.playerVx, this.playerVz);
      let diff = targetHeading - this.playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      turnDelta = diff;
      this.playerHeading += diff * (1 - Math.exp(-(swimming ? 8 : 13) * dt));
      this.walkCycle += dt * (actualSpeed * (swimming ? 1.1 : 1.25));
    } else {
      this.walkCycle = 0;
    }

    const targetLean = THREE.MathUtils.clamp(-turnDelta * 0.32, -0.22, 0.22) * Math.min(1, actualSpeed / 7);
    this.playerTurnLean += (targetLean - this.playerTurnLean) * (1 - Math.exp(-10 * dt));
    const sprintFrac = THREE.MathUtils.clamp((actualSpeed - 5.5) / 6.5, 0, 1);
    const targetFwdLean =
      this.dodgeTimer > 0
        ? (1 - this.dodgeTimer / 0.42) * Math.PI * 2
        : swimming
          ? moving
            ? 1.04
            : 0.14
          : this.isCrouching
            ? 0.26
            : moving
              ? 0.05 + sprintFrac * 0.14
              : 0;
    rig.bodyPivot.rotation.z = this.bikeEjectTimer > 0 ? 0.38 : this.playerTurnLean;
    if (this.bikeEjectTimer > 0) {
      rig.bodyPivot.rotation.x += 9.5 * dt;
    } else if (this.dodgeTimer > 0) {
      rig.bodyPivot.rotation.x = targetFwdLean;
    } else {
      rig.bodyPivot.rotation.x += (targetFwdLean - rig.bodyPivot.rotation.x) * (1 - Math.exp(-10 * dt));
    }

    if (!this.playerGrounded) {
      this.playerVy -= (this.lowGravityCheat ? 9.5 : 22) * dt;
      this.playerY += this.playerVy * dt;
      // Jumping from tall rooftops triggers Skydiving + Auto-Deploying Parachute!
      if (!this.activeInterior && this.playerVy < -10.5 && this.playerY > 8.5) {
        this.isParachuting = true;
        this.parachuteOpen = false;
        this.freefallTimer = 0;
        this.showBanner('Rooftop Skydiving!', 'Parachute auto-opens before landing — or press SPACE!', 'neon');
        return;
      }
      // Airborne Ledge-Mantle onto walls/crates/low roofs (0.85m - 3.2m tall)
      if (
        !this.activeInterior &&
        !this.activeGta6Interior &&
        this.vaultTimer <= 0 &&
        this.playerVy < 3.5 &&
        this.playerVy > -6.5
      ) {
        const fwdX = Math.sin(this.playerHeading);
        const fwdZ = Math.cos(this.playerHeading);
        const baseG = this.world.getSurfaceHeight(this.playerX, this.playerZ);
        const actorY = baseG + this.playerY;
        const px = this.playerX + fwdX * 0.85;
        const pz = this.playerZ + fwdZ * 0.85;
        const mantleCols = this.stateWorlds?.active
          ? this.stateWorlds.active.colliders
          : this.world.queryColliders(px, pz, 1.5);
        for (let i = 0; i < mantleCols.length; i++) {
          const c = mantleCols[i];
          if (c.maxY === undefined) continue;
          if (px < c.minX - 0.18 || px > c.maxX + 0.18 || pz < c.minZ - 0.18 || pz > c.maxZ + 0.18) continue;
          const boxTop = c.maxY;
          const relG = boxTop - baseG;
          if (relG >= 0.85 && relG <= 3.2 && boxTop >= actorY + 0.25 && boxTop <= actorY + 1.85) {
            this.mantleDeck = {
              minX: c.minX - 0.15,
              maxX: c.maxX + 0.15,
              minZ: c.minZ - 0.15,
              maxZ: c.maxZ + 0.15,
              y: boxTop + 0.04,
            };
            this.vaultTimer = 0.42;
            this.vaultStartX = this.playerX;
            this.vaultStartZ = this.playerZ;
            this.vaultEndX = THREE.MathUtils.clamp(this.playerX + fwdX * 0.95, c.minX + 0.15, c.maxX - 0.15);
            this.vaultEndZ = THREE.MathUtils.clamp(this.playerZ + fwdZ * 0.95, c.minZ + 0.15, c.maxZ - 0.15);
            this.vaultBaseY = actorY;
            this.vaultPeakY = boxTop + 0.42;
            this.playerVy = 0;
            gameAudio.playJump();
            return;
          }
        }
      }
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVy = 0;
        this.playerGrounded = true;
        this.playerLandSquat = 0.16;
        rig.bodyPivot.scale.set(1.1, 0.88, 1.1);
        this.spawnBurst(
          this.playerX,
          0.08,
          this.playerZ,
          inWaterNow ? 10 : 5,
          inWaterNow ? 0xe0f2fe : 0xcbd5e1,
          inWaterNow ? 3.2 : 1.8,
        );
      }
    }
    this.playerLandSquat *= Math.exp(-12 * dt);

    const recover = 1 - Math.exp(-12 * dt);
    rig.bodyPivot.scale.x += (1 - rig.bodyPivot.scale.x) * recover;
    rig.bodyPivot.scale.y += (1 - rig.bodyPivot.scale.y) * recover;
    rig.bodyPivot.scale.z += (1 - rig.bodyPivot.scale.z) * recover;

    this.curvedHighways?.setQueryY(this.activeRig.group.position.y);
    const curGroundY = this.activeInterior ? -40 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
    const totalDx = this.playerVx * dt;
    const totalDz = this.playerVz * dt;
    const moveDist = Math.hypot(totalDx, totalDz);
    const steps = moveDist > 0.35 ? Math.min(6, Math.ceil(moveDist / 0.35)) : 1;
    const stepDx = totalDx / steps;
    const stepDz = totalDz / steps;
    let res = { x: this.playerX, z: this.playerZ, hit: false };
    const inBiomeOutdoor = Boolean(this.stateWorlds?.active && !this.activeInterior);
    for (let s = 0; s < steps; s++) {
      const prevX = res.x;
      const prevZ = res.z;
      const stepG = this.activeInterior ? -40 : this.world.getSurfaceHeight(prevX, prevZ);
      let candX = prevX + stepDx;
      let candZ = prevZ + stepDz;
      if (inBiomeOutdoor && this.playerGrounded) {
        if (this.world.getSurfaceHeight(candX, prevZ) - stepG > 1.35) candX = prevX;
        if (this.world.getSurfaceHeight(prevX, candZ) - stepG > 1.35) candZ = prevZ;
      }
      const stepRes = this.resolveCollisions(
        candX,
        candZ,
        0.68,
        this.world.colliders,
        true,
        stepG,
        this.activeInterior === null,
      );
      res = stepRes;
    }
    let pushedByEntity = false;
    if (this.activeInterior === null) {
      for (const veh of this.world.vehicles) {
        if (Math.abs(veh.y - curGroundY) > 1.8) continue;
        const halfW = veh.spec.width * 0.46;
        const halfL = veh.spec.length * 0.46;
        const vCol = this.resolveCircleVsVehicleObb(res.x, res.z, 0.56, veh.x, veh.z, veh.heading, halfW, halfL);
        if (vCol.hit) {
          res.x = vCol.x;
          res.z = vCol.z;
          pushedByEntity = true;
        }
      }
    }
    // Player-vs-NPC circle separation (main world & active biome)
    const minNpcDist = 1.02;
    for (let i = 0; i < this.world.npcs.length; i++) {
      const npc = this.world.npcs[i];
      if (npc.state === 'downed' || npc === this.carriedNpc) continue;
      const dx = res.x - npc.x;
      const dz = res.z - npc.z;
      if (Math.abs(dx) > minNpcDist || Math.abs(dz) > minNpcDist) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 > 0.0001 && d2 < minNpcDist * minNpcDist) {
        const d = Math.sqrt(d2);
        const push = minNpcDist - d;
        res.x += (dx / d) * push;
        res.z += (dz / d) * push;
        pushedByEntity = true;
      }
    }
    const biomeNpcs = this.stateWorlds?.active?.npcs;
    if (biomeNpcs) {
      for (let i = 0; i < biomeNpcs.length; i++) {
        const bn = biomeNpcs[i];
        const dx = res.x - bn.x;
        const dz = res.z - bn.z;
        if (Math.abs(dx) > minNpcDist || Math.abs(dz) > minNpcDist) continue;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.0001 && d2 < minNpcDist * minNpcDist) {
          const d = Math.sqrt(d2);
          const push = minNpcDist - d;
          res.x += (dx / d) * push;
          res.z += (dz / d) * push;
          pushedByEntity = true;
        }
      }
    }
    if (pushedByEntity) {
      res = this.resolveCollisions(
        res.x,
        res.z,
        0.68,
        this.world.colliders,
        true,
        curGroundY,
        this.activeInterior === null,
      );
    }
    this.playerX = res.x;
    this.playerZ = res.z;

    if (this.isInCover) {
      const cCheck = this.findNearestCover(2.15);
      if (!cCheck || swimming || this.isParachuting) {
        this.isInCover = false;
      } else {
        this.coverNormalX = cCheck.nx;
        this.coverNormalZ = cCheck.nz;
        if (!this.isAiming && !this.firingHeld) {
          const targetH = Math.atan2(cCheck.nx, cCheck.nz);
          let diff = targetH - this.playerHeading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.playerHeading += diff * (1 - Math.exp(-12 * dt));
        }
      }
    }

    this.prevFootSpeed = actualSpeed;
    if (
      !moving &&
      !swimming &&
      !this.isAiming &&
      !this.firingHeld &&
      !this.isInCover &&
      !this.isSitting &&
      !this.activeEmote &&
      !this.danceMiniGame &&
      this.attackAnimTimer <= 0 &&
      this.reloadTimer <= 0 &&
      this.sipTimer <= 0 &&
      !this.carriedNpc
    ) {
      this.idleLifeTimer += dt;
    } else {
      this.idleLifeTimer = 0;
    }

    if (moving && !swimming && this.playerGrounded && !this.activeInterior && this.dodgeTimer <= 0) {
      const stepSign = Math.sin(this.walkCycle) >= 0 ? 1 : -1;
      if (stepSign !== this.lastFootStepSign) {
        this.lastFootStepSign = stepSign;
        const isCold = Boolean(this.stateWorlds?.active?.isCold);
        const onDirt = this.isDirtOrSandAt(this.playerX, this.playerZ) || this.stateWorlds?.active?.biome === 'rajasthan' || this.stateWorlds?.active?.biome === 'goa';
        const wetRain = !this.stateWorlds?.active && this.weather !== 'clear';
        gameAudio.playSurfaceFootstep(wetRain ? 'water' : onDirt ? 'dirt' : 'asphalt');
        if (isCold || onDirt || wetRain) {
          const tint = isCold ? 0x94a3b8 : onDirt ? 0x6b4f35 : 0x334155;
          this.realismAnim.spawnFootprint(
            this.playerX,
            this.world.getSurfaceHeight(this.playerX, this.playerZ),
            this.playerZ,
            this.playerHeading,
            stepSign > 0,
            tint,
          );
        }
      }
    }
    const isNowInWater = this.isWaterAt(this.playerX, this.playerZ);
    this.isSwimming = isNowInWater && this.playerY <= 0.12;
    if (this.isSwimming) {
      const diveDownHeld =
        this.heldKeys.has('ControlLeft') || this.heldKeys.has('KeyX') || this.isCrouching;
      const riseHeld = this.heldKeys.has('Space');
      if (riseHeld) {
        this.isCrouching = false;
        this.diveDepth = Math.max(0, this.diveDepth - 3.2 * dt);
      } else if (diveDownHeld) {
        this.diveDepth = Math.min(4.1, this.diveDepth + 2.4 * dt);
      }
      this.isDiving = this.diveDepth > 0.35;
      if (this.isDiving) {
        this.oxygen = Math.max(0, this.oxygen - 5.2 * dt);
        if (Math.random() < 0.25) {
          this.spawnBurst(this.playerX, -0.25 - this.diveDepth, this.playerZ, 1, 0xe0f2fe, 1.4);
        }
        if (this.oxygen <= 0) {
          this.damagePlayer(6.5 * dt);
        }
      } else {
        this.oxygen = Math.min(100, this.oxygen + 24 * dt);
      }
    } else {
      this.isDiving = false;
      this.diveDepth = 0;
      this.oxygen = Math.min(100, this.oxygen + 28 * dt);
    }

    const surfaceFloorY = this.activeInterior
      ? -40
      : this.isSwimming
        ? -1.16 - this.diveDepth + Math.sin(this.elapsed * 3.1) * 0.045
        : this.world.getSurfaceHeight(this.playerX, this.playerZ);

    rig.group.position.set(this.playerX, this.playerY + surfaceFloorY, this.playerZ);
    rig.group.rotation.y = this.playerHeading;
    rig.shadow.visible = !this.isSwimming;

    if (this.isSwimming && moving && !this.isDiving) {
      this.swimSplashTimer -= dt;
      if (this.swimSplashTimer <= 0) {
        this.swimSplashTimer = canSprint ? 0.12 : 0.22;
        this.spawnBurst(this.playerX, -0.14, this.playerZ, 2, 0xe0f2fe, 2.2);
      }
    }

    if (this.cricketController.active) {
      this.playerX = -100.4;
      this.playerZ = 8;
      this.playerY = 0;
      this.playerVx = 0;
      this.playerVz = 0;
      this.playerHeading = -Math.PI / 2;
      this.walkCycle = 0;
      rig.group.position.set(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ), this.playerZ);
      rig.group.rotation.y = this.playerHeading;
      rig.shadow.visible = true;
      const swingT = this.cricketController.batSwingTimer;
      const swingArc = swingT > 0 ? Math.sin((1 - swingT / 0.34) * Math.PI) : 0;
      rig.leftThigh.rotation.x = -0.18;
      rig.rightThigh.rotation.x = 0.14;
      rig.leftShin.rotation.x = 0.22;
      rig.rightShin.rotation.x = 0.18;
      rig.hipGroup.rotation.y = -0.35 + swingArc * 1.15;
      rig.hipGroup.position.y = 0.88;
      rig.rightShoulder.rotation.set(-0.55 - swingArc * 1.65, 0.22 - swingArc * 0.55, 0);
      rig.rightForearm.rotation.x = -0.68 + swingArc * 0.4;
      rig.leftShoulder.rotation.set(-0.62 - swingArc * 1.15, 0.35, 0.16);
      rig.leftForearm.rotation.x = -0.58;
      rig.handGripPivot?.rotation.set(Math.PI * 0.36, 0, 0);
      this.customGlb[this.protagonist]?.updatePose(dt, {
        moving: false,
        sprint: false,
        grounded: true,
        swimming: false,
        crouch: false,
        speedFactor: 0,
        cycle: 0,
        elapsed: this.elapsed,
        weaponId: 'bat',
        aiming: false,
        attackAnim: swingT,
        wetness: this.charWetness,
      });
      return;
    }

    const glb = this.customGlb[this.protagonist];
    if (glb) {
      glb.updatePose(dt, {
        moving,
        sprint: canSprint,
        grounded: this.playerGrounded,
        swimming: this.isSwimming,
        crouch: this.isCrouching,
        speedFactor: actualSpeed / 9.5,
        cycle: this.walkCycle,
        turnLean: this.playerTurnLean,
        elapsed: this.elapsed,
        weaponId: this.equippedWeapon,
        aiming: this.isAiming || this.firingHeld,
        attackAnim: this.attackAnimTimer,
        wetness: this.charWetness,
        hitFlash: this.hitFlashTimer,
        dodgeProgress: this.dodgeTimer > 0 ? 1 - this.dodgeTimer / 0.42 : 0,
        landSquat: this.playerLandSquat,
        emote: this.activeEmote,
        emoteTime: this.elapsed,
        wingsuit: this.funExtras?.isWingsuitActive(),
      });
    }

    const holdingGun = !this.getWeaponSpec(this.equippedWeapon).isMelee;
    const isTwoHanded =
      this.equippedWeapon === 'shotgun' ||
      this.equippedWeapon === 'rifle' ||
      this.equippedWeapon === 'sniper' ||
      this.equippedWeapon === 'rpg' ||
      this.equippedWeapon === 'minigun';
    const poseDamp = 1 - Math.exp(-14 * dt);

    // Reset arm side offsets unless overridden by gun pose
    rig.leftShoulder.rotation.y = 0;
    rig.leftShoulder.rotation.z = 0;
    rig.rightShoulder.rotation.y = 0;
    rig.rightShoulder.rotation.z = 0;
    rig.handGripPivot?.rotation.set(Math.PI / 2, 0, 0);

    if (this.isSwimming) {
      if (moving) {
        const stroke = this.walkCycle * 1.15;
        rig.leftShoulder.rotation.x = -1.42 + Math.sin(stroke) * 1.3;
        rig.rightShoulder.rotation.x = -1.42 - Math.sin(stroke) * 1.3;
        rig.leftForearm.rotation.x = -0.32;
        rig.rightForearm.rotation.x = -0.32;
        rig.leftThigh.rotation.x = Math.sin(stroke * 1.8) * 0.35;
        rig.rightThigh.rotation.x = -Math.sin(stroke * 1.8) * 0.35;
        rig.leftShin.rotation.x = 0.22;
        rig.rightShin.rotation.x = 0.22;
      } else {
        const tread = this.elapsed * 3.2;
        rig.leftShoulder.rotation.x = -0.35 + Math.sin(tread) * 0.28;
        rig.rightShoulder.rotation.x = -0.35 - Math.sin(tread) * 0.28;
        rig.leftForearm.rotation.x = -0.45;
        rig.rightForearm.rotation.x = -0.45;
        rig.leftThigh.rotation.x = Math.sin(tread) * 0.16;
        rig.rightThigh.rotation.x = -Math.sin(tread) * 0.16;
      }
      rig.hipGroup.position.y = 0.92;
      rig.hipGroup.rotation.y *= 1 - poseDamp;
    } else if (!this.playerGrounded) {
      rig.leftThigh.rotation.x += (-0.38 - rig.leftThigh.rotation.x) * poseDamp;
      rig.rightThigh.rotation.x += (0.22 - rig.rightThigh.rotation.x) * poseDamp;
      rig.leftShin.rotation.x += (0.72 - rig.leftShin.rotation.x) * poseDamp;
      rig.rightShin.rotation.x += (0.35 - rig.rightShin.rotation.x) * poseDamp;
      rig.leftShoulder.rotation.x += (-0.75 - rig.leftShoulder.rotation.x) * poseDamp;
      if (!holdingGun && this.attackAnimTimer <= 0) {
        rig.rightShoulder.rotation.x += (-0.65 - rig.rightShoulder.rotation.x) * poseDamp;
      }
      rig.hipGroup.position.y = 0.92;
      rig.hipGroup.rotation.y *= 1 - poseDamp;
    } else if (moving) {
      const s = Math.sin(this.walkCycle);
      const stride = (this.isCrouching ? 0.24 : 0.34) + sprintFrac * 0.42;
      rig.leftThigh.rotation.x = (this.isCrouching ? -0.58 : 0) + s * stride;
      rig.rightThigh.rotation.x = (this.isCrouching ? -0.58 : 0) - s * stride;
      rig.leftShin.rotation.x = Math.max(0.06, -s * stride * 0.98 + (this.isCrouching ? 0.72 : 0.14));
      rig.rightShin.rotation.x = Math.max(0.06, s * stride * 0.98 + (this.isCrouching ? 0.72 : 0.14));

      rig.leftShoulder.rotation.x = -s * stride * 0.78;
      rig.leftForearm.rotation.x = -0.35 - sprintFrac * 0.42 - Math.max(0, -s * 0.35);

      if (!holdingGun && this.attackAnimTimer <= 0) {
        rig.rightShoulder.rotation.x = s * stride * 0.78;
        rig.rightForearm.rotation.x = -0.35 - sprintFrac * 0.42 - Math.max(0, s * 0.35);
      }

      rig.hipGroup.rotation.y = s * (0.09 + sprintFrac * 0.08);
      rig.headGroup.rotation.y = -s * 0.08;
      rig.hipGroup.position.y =
        (this.isCrouching ? 0.68 : 0.92) +
        Math.abs(Math.cos(this.walkCycle)) * (0.03 + sprintFrac * 0.025) -
        this.playerLandSquat;
      if (rig.ponytail) {
        rig.ponytail.rotation.x = -0.18 - sprintFrac * 0.25 + Math.abs(s) * 0.22;
        rig.ponytail.rotation.z = Math.cos(this.walkCycle) * 0.18;
      }
    } else {
      const idleBreath = Math.sin(this.elapsed * 2.1) * 0.012;
      const damp = 1 - Math.exp(-11 * dt);
      if (this.isCrouching) {
        rig.leftThigh.rotation.x += (-0.72 - rig.leftThigh.rotation.x) * damp;
        rig.rightThigh.rotation.x += (-0.64 - rig.rightThigh.rotation.x) * damp;
        rig.leftShin.rotation.x += (0.95 - rig.leftShin.rotation.x) * damp;
        rig.rightShin.rotation.x += (0.85 - rig.rightShin.rotation.x) * damp;
      } else {
        rig.leftThigh.rotation.x *= 1 - damp;
        rig.rightThigh.rotation.x *= 1 - damp;
        rig.leftShin.rotation.x += (0.04 - rig.leftShin.rotation.x) * damp;
        rig.rightShin.rotation.x += (0.04 - rig.rightShin.rotation.x) * damp;
      }
      rig.leftShoulder.rotation.x *= 1 - damp;
      rig.leftForearm.rotation.x += (-0.16 - rig.leftForearm.rotation.x) * damp;
      if (!holdingGun && this.attackAnimTimer <= 0) {
        rig.rightShoulder.rotation.x *= 1 - damp;
        rig.rightForearm.rotation.x += (-0.16 - rig.rightForearm.rotation.x) * damp;
      }
      rig.hipGroup.rotation.y += (Math.sin(this.elapsed * 0.9) * 0.03 - rig.hipGroup.rotation.y) * damp;
      rig.headGroup.rotation.y += (Math.sin(this.elapsed * 0.65) * 0.18 - rig.headGroup.rotation.y) * damp;
      rig.hipGroup.position.y = (this.isCrouching ? 0.68 : 0.92) + idleBreath - this.playerLandSquat;
      if (rig.ponytail) {
        rig.ponytail.rotation.x += (-0.06 - rig.ponytail.rotation.x) * damp;
        rig.ponytail.rotation.z *= 1 - damp;
      }
      if (this.receiveTimer > 0) {
        this.receiveTimer = Math.max(0, this.receiveTimer - dt);
        const reach = Math.sin((this.receiveTimer / 1.1) * Math.PI);
        rig.rightShoulder.rotation.x = -reach * 1.1;
        rig.rightForearm.rotation.x = -0.35;
        let diff = this.receiveHeading - this.playerHeading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.playerHeading += diff * (1 - Math.exp(-10 * dt));
        rig.group.rotation.y = this.playerHeading;
      }
    }

    // Realistic Gun Holding, Dual-Wield Akimbo, Two-Handed Grip, Emotes & Club Dance Stance
    if (!this.isSwimming && this.receiveTimer <= 0) {
      if (this.activeEmote && !moving && !this.isAiming && !this.firingHeld) {
        const t = this.elapsed * 7.2;
        if (this.activeEmote === 'wave') {
          rig.rightShoulder.rotation.set(-2.55, 0, Math.sin(t) * 0.42);
          rig.rightForearm.rotation.x = -0.35;
        } else if (this.activeEmote === 'celebrate') {
          rig.leftShoulder.rotation.set(-2.65, 0, -0.3 + Math.sin(t) * 0.25);
          rig.rightShoulder.rotation.set(-2.65, 0, 0.3 - Math.sin(t) * 0.25);
          rig.hipGroup.position.y = 0.92 + Math.abs(Math.sin(t * 0.6)) * 0.12;
        } else if (this.activeEmote === 'flex') {
          rig.leftShoulder.rotation.set(-1.45, 0.2, -0.9);
          rig.rightShoulder.rotation.set(-1.45, -0.2, 0.9);
          rig.leftForearm.rotation.x = -1.65;
          rig.rightForearm.rotation.x = -1.65;
        } else if (this.activeEmote === 'dance') {
          const beat = Math.sin(this.elapsed * 8.2);
          rig.hipGroup.position.y = 0.92 + Math.abs(Math.cos(this.elapsed * 4.1)) * 0.12;
          rig.hipGroup.rotation.y = beat * 0.35;
          rig.leftShoulder.rotation.set(-1.35 + beat * 0.55, 0.25, -0.35);
          rig.rightShoulder.rotation.set(-1.35 - beat * 0.55, -0.25, 0.35);
        } else if (this.activeEmote === 'power') {
          const pulse = Math.sin(this.elapsed * 14);
          if (this.protagonist === 'lucia') {
            rig.hipGroup.position.y = 0.72;
            rig.leftThigh.rotation.set(-0.62, 0, 0.34);
            rig.rightThigh.rotation.set(-0.62, 0, -0.34);
            rig.leftShin.rotation.x = 0.78;
            rig.rightShin.rotation.x = 0.78;
            rig.leftShoulder.rotation.set(-0.55, 0.35, -0.95);
            rig.rightShoulder.rotation.set(-0.35, -0.35, 1.05);
            rig.leftForearm.rotation.x = -0.65;
            rig.rightForearm.rotation.x = -0.45;
          } else {
            rig.hipGroup.position.y = 0.88;
            rig.leftShoulder.rotation.set(-0.85, 0.42, -0.62 - pulse * 0.05);
            rig.rightShoulder.rotation.set(-0.85, -0.42, 0.62 + pulse * 0.05);
            rig.leftForearm.rotation.x = -1.45;
            rig.rightForearm.rotation.x = -1.45;
          }
        } else if (this.activeEmote === 'salute') {
          rig.hipGroup.position.y = 0.94;
          rig.rightShoulder.rotation.set(-2.22, -0.35, 0.52);
          rig.rightForearm.rotation.set(-1.35, 0, -0.25);
          rig.leftShoulder.rotation.set(0.05, 0, -0.08);
          rig.leftForearm.rotation.set(-0.08, 0, 0);
        }
      } else if (this.danceMiniGame) {
        const beat = Math.sin(this.elapsed * 7.8);
        const hop = Math.abs(Math.cos(this.elapsed * 3.9)) * 0.12;
        rig.hipGroup.position.y = 0.92 + hop;
        rig.hipGroup.rotation.y = beat * 0.32;
        rig.leftShoulder.rotation.set(-1.35 + beat * 0.55, 0.25, -0.35);
        rig.rightShoulder.rotation.set(-1.35 - beat * 0.55, -0.25, 0.35);
        rig.leftForearm.rotation.x = -0.75 + beat * 0.3;
        rig.rightForearm.rotation.x = -0.75 - beat * 0.3;
        rig.leftThigh.rotation.x = -0.22 + beat * 0.25;
        rig.rightThigh.rotation.x = -0.22 - beat * 0.25;
      } else if (holdingGun) {
        const activeCombatStance = this.isAiming || this.firingHeld || this.attackAnimTimer > 0;
        const isDualNow = this.dualWield && (this.equippedWeapon === 'pistol' || this.equippedWeapon === 'smg');
        if (this.equippedWeapon === 'rpg') {
          const kick = this.attackAnimTimer > 0 ? Math.sin((this.attackAnimTimer / 0.28) * Math.PI) * 0.18 : 0;
          rig.rightShoulder.rotation.set(-1.68 - kick, 0.06, 0);
          rig.rightForearm.rotation.x = -0.35;
          rig.handGripPivot?.rotation.set(Math.PI * 0.62, 0, 0);
          rig.leftShoulder.rotation.set(-1.38, 0.38, 0.16);
          rig.leftForearm.rotation.x = -0.58;
        } else if (activeCombatStance) {
          const kick =
            this.attackAnimTimer > 0
              ? Math.sin((this.attackAnimTimer / 0.24) * Math.PI) * (this.equippedWeapon === 'shotgun' ? 0.28 : 0.16)
              : 0;
          rig.rightShoulder.rotation.set(-1.34 - kick, 0.08, 0);
          rig.rightForearm.rotation.x = -0.22;
          rig.handGripPivot?.rotation.set(Math.PI / 2, 0, 0);
          if (isDualNow) {
            rig.leftShoulder.rotation.set(-1.34 - kick, -0.08, 0);
            rig.leftForearm.rotation.x = -0.22;
            rig.leftHandGripPivot?.rotation.set(Math.PI / 2, 0, 0);
          } else if (isTwoHanded || this.isAiming) {
            rig.leftShoulder.rotation.set(-1.12, 0.48, 0.22);
            rig.leftForearm.rotation.x = -0.62;
          }
          if (this.attackAnimTimer > 0 && !isDualNow) {
            rig.hipGroup.rotation.y = -0.14;
          }
        } else {
          // Natural Low-Ready Tactical Carry (barrel angled slightly down across chest/front, NEVER pointing at sky)
          rig.rightShoulder.rotation.set(isTwoHanded ? -0.58 : -0.44, isTwoHanded ? 0.34 : 0.1, -0.14);
          rig.rightForearm.rotation.x = isTwoHanded ? -0.78 : -0.62;
          rig.handGripPivot?.rotation.set(isTwoHanded ? Math.PI * 0.42 : Math.PI * 0.36, isTwoHanded ? 0.44 : 0.16, 0);
          if (isDualNow) {
            rig.leftShoulder.rotation.set(-0.44, -0.1, 0.14);
            rig.leftForearm.rotation.x = -0.62;
            rig.leftHandGripPivot?.rotation.set(Math.PI * 0.36, -0.16, 0);
          } else if (isTwoHanded) {
            rig.leftShoulder.rotation.set(-0.54, 0.56, 0.12);
            rig.leftForearm.rotation.x = -0.92;
          }
        }
      } else if (this.attackAnimTimer > 0) {
        const swing = Math.sin((this.attackAnimTimer / 0.28) * Math.PI);
        rig.rightShoulder.rotation.set(-0.45 - swing * 1.45, swing * 0.35, 0);
        rig.rightForearm.rotation.x = -0.55 + swing * 0.35;
        rig.handGripPivot?.rotation.set(Math.PI * 0.34, 0, 0);
        rig.hipGroup.rotation.y = swing * 0.48;
      } else if (this.equippedWeapon === 'bat' || this.equippedWeapon === 'katana' || this.equippedWeapon === 'chainsaw') {
        rig.rightShoulder.rotation.set(this.equippedWeapon === 'chainsaw' ? -0.62 : -0.36, 0.14, -0.08);
        rig.rightForearm.rotation.x = this.equippedWeapon === 'chainsaw' ? -0.78 : -0.54;
        rig.handGripPivot?.rotation.set(Math.PI * 0.38, 0, 0);
        if (this.equippedWeapon === 'chainsaw' || this.equippedWeapon === 'katana' || this.equippedWeapon === 'bat') {
          rig.leftShoulder.rotation.set(-0.48, 0.42, 0.14);
          rig.leftForearm.rotation.x = -0.68;
        }
      }
    }

    // Foot IK & Terrain Slope Adaptation (samples left/right feet & bends uphill knee on slopes/Chiliad/ramps)
    if (!this.isSwimming && this.playerGrounded && !this.activeInterior && !this.activeEmote && !this.danceMiniGame) {
      const cosH = Math.cos(this.playerHeading);
      const sinH = Math.sin(this.playerHeading);
      const hLeft = this.world.getSurfaceHeight(this.playerX - cosH * 0.16, this.playerZ + sinH * 0.16);
      const hRight = this.world.getSurfaceHeight(this.playerX + cosH * 0.16, this.playerZ - sinH * 0.16);
      const hFwd = this.world.getSurfaceHeight(this.playerX + sinH * 0.25, this.playerZ + cosH * 0.25);
      const hBack = this.world.getSurfaceHeight(this.playerX - sinH * 0.25, this.playerZ - cosH * 0.25);
      const sideDiff = THREE.MathUtils.clamp(hLeft - hRight, -0.35, 0.35);
      const slopeDiff = Math.max(Math.abs(sideDiff), Math.abs(hFwd - hBack) * 0.55);
      if (slopeDiff > 0.03) {
        const drop = Math.min(0.16, slopeDiff * 0.55);
        rig.hipGroup.position.y -= drop;
        const kneeBend = Math.min(0.58, Math.abs(sideDiff) * 1.9);
        if (sideDiff > 0.03) {
          rig.leftThigh.rotation.x -= kneeBend * 0.65;
          rig.leftShin.rotation.x += kneeBend;
          rig.hipGroup.rotation.z = THREE.MathUtils.damp(rig.hipGroup.rotation.z, -sideDiff * 0.35, 12, dt);
        } else if (sideDiff < -0.03) {
          rig.rightThigh.rotation.x -= kneeBend * 0.65;
          rig.rightShin.rotation.x += kneeBend;
          rig.hipGroup.rotation.z = THREE.MathUtils.damp(rig.hipGroup.rotation.z, -sideDiff * 0.35, 12, dt);
        } else {
          rig.hipGroup.rotation.z = THREE.MathUtils.damp(rig.hipGroup.rotation.z, 0, 12, dt);
        }
      } else {
        rig.hipGroup.rotation.z = THREE.MathUtils.damp(rig.hipGroup.rotation.z, 0, 12, dt);
      }
    } else {
      rig.hipGroup.rotation.z = THREE.MathUtils.damp(rig.hipGroup.rotation.z, 0, 12, dt);
    }

    // GTA 4 Weighty Motion Physics (momentum lean, stop dip, injured limp, hit stagger, breathing, rain hunch)
    this.characterGTA4.update({
      dt,
      elapsed: this.elapsed,
      rig,
      heading: this.playerHeading,
      speed: actualSpeed,
      maxRunSpeed: 11.2,
      moving,
      grounded: this.playerGrounded,
      swimming: this.isSwimming,
      sitting: this.isSitting,
      crouching: this.isCrouching,
      aiming: this.isAiming,
      holdingGun,
      ragdollActive: this.playerRagdollTimer > 0,
      emoteActive: Boolean(this.activeEmote || this.danceMiniGame),
      healthRatio: THREE.MathUtils.clamp(this.health / 100, 0, 1),
      staminaRatio: THREE.MathUtils.clamp(this.stamina / 100, 0, 1),
      weather: this.weather,
      indoors: this.activeInterior !== null || this.activeGta6Interior !== null,
      walkCycle: this.walkCycle,
    });

    // Realistic 3D Eating / Drinking Animation (raises cup/item repeatedly to mouth with head tilt)
    if (this.sipTimer > 0 && !this.isSwimming && !this.isSitting) {
      if (rig.drinkCupMesh) rig.drinkCupMesh.visible = true;
      const sipWave = Math.max(0, Math.sin(this.elapsed * 5.2));
      rig.rightShoulder.rotation.set(-1.38 - sipWave * 0.28, -0.22, -0.18);
      rig.rightForearm.rotation.set(-1.05 - sipWave * 0.32, 0, 0);
      rig.headGroup.rotation.x = -0.06 - sipWave * 0.2;
    } else if (rig.drinkCupMesh && rig.drinkCupMesh.visible) {
      rig.drinkCupMesh.visible = false;
    }

    // Subtle natural head-turn toward nearest NPC or moving vehicle when free on foot
    if (
      !this.isAiming &&
      !this.firingHeld &&
      !this.activeEmote &&
      !this.danceMiniGame &&
      !this.isSwimming &&
      !this.isSitting
    ) {
      let focusX: number | null = null;
      let focusZ: number | null = null;
      let bestDistSq = 81; // 9m for NPCs
      for (let i = 0; i < this.world.npcs.length; i++) {
        const n = this.world.npcs[i];
        if (n.state === 'downed') continue;
        const dx = n.x - this.playerX;
        const dz = n.z - this.playerZ;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.6 && d2 < bestDistSq) {
          bestDistSq = d2;
          focusX = n.x;
          focusZ = n.z;
        }
      }
      if (focusX === null) {
        let bestVehSq = 144; // 12m for moving vehicles
        for (let i = 0; i < this.world.vehicles.length; i++) {
          const v = this.world.vehicles[i];
          if (Math.abs(v.speed) < 3.5) continue;
          const dx = v.x - this.playerX;
          const dz = v.z - this.playerZ;
          const d2 = dx * dx + dz * dz;
          if (d2 > 2 && d2 < bestVehSq) {
            bestVehSq = d2;
            focusX = v.x;
            focusZ = v.z;
          }
        }
      }
      let targetYaw = 0;
      if (focusX !== null && focusZ !== null) {
        let rel = Math.atan2(focusX - this.playerX, focusZ - this.playerZ) - this.playerHeading;
        while (rel > Math.PI) rel -= Math.PI * 2;
        while (rel < -Math.PI) rel += Math.PI * 2;
        if (Math.abs(rel) < 1.35) {
          targetYaw = THREE.MathUtils.clamp(rel, -0.68, 0.68);
        }
      }
      this.smoothHeadYaw = THREE.MathUtils.damp(this.smoothHeadYaw, targetYaw, 5.5, dt);
      if (Math.abs(this.smoothHeadYaw) > 0.008) {
        rig.headGroup.rotation.y = THREE.MathUtils.clamp(
          rig.headGroup.rotation.y * 0.4 + this.smoothHeadYaw * 0.6,
          -0.72,
          0.72,
        );
      }
    }

    rig.shadow.position.y = 0.025 - this.playerY;
  }

  private updateGymWorkout(dt: number): void {
    const rig = this.activeRig;
    if (this.activeGta6Interior === 'iron_gym' && this.activeGymStation && this.gta6Interiors) {
      const st = GYM_STATION_MAP[this.activeGymStation];
      this.playerX = GYM_ROOM_CX + st.anchorX;
      this.playerZ = GYM_ROOM_CZ + st.anchorZ;
      this.playerY = st.anchorY;
      this.playerVx = 0;
      this.playerVz = 0;
      this.playerHeading = st.anchorHeading;

      if (this.gymStationGraceTimer > 0) {
        this.gymStationGraceTimer = Math.max(0, this.gymStationGraceTimer - dt);
      }

      if (this.workoutTimer <= 0) {
        const moveStick = Math.hypot(this.virtualInput.stickX, this.virtualInput.stickY) > 0.52;
        const moveKeys =
          this.heldKeys.has('KeyW') ||
          this.heldKeys.has('KeyS') ||
          this.heldKeys.has('KeyA') ||
          this.heldKeys.has('KeyD') ||
          this.heldKeys.has('ArrowUp') ||
          this.heldKeys.has('ArrowDown') ||
          this.heldKeys.has('ArrowLeft') ||
          this.heldKeys.has('ArrowRight');
        if (this.gymStationGraceTimer <= 0 && (moveStick || moveKeys)) {
          this.exitGymStation();
          return;
        }
        this.gta6Interiors.gym.applyWorkoutPose(rig, this.activeGymStation, 0, false, this.elapsed);
        return;
      }

      const dur = Math.max(1.0, st.durationSec);
      this.workoutTimer = Math.max(0, this.workoutTimer - dt);
      const progress = THREE.MathUtils.clamp(1 - this.workoutTimer / dur, 0, 1);
      const repNow = Math.min(st.repsTarget, Math.floor(progress * st.repsTarget));
      if (repNow > this.gymLastRep) {
        this.gymLastRep = repNow;
        if (st.id === 'punching_bag') {
          gameAudio.playPunch();
          this.spawnBurst(
            GYM_ROOM_CX + st.localX,
            GTA6_INTERIOR_Y + 1.35,
            GYM_ROOM_CZ + st.localZ,
            8,
            0xf97316,
            3.6,
          );
        } else if (st.id === 'treadmill' || st.id === 'spin_bike') {
          gameAudio.playHoofStep();
        } else {
          gameAudio.playReloadClick();
        }
        this.emitHud();
      }

      // Advance active stamina mini-game (Yoga Breath / HIIT Sprint)
      let intensity = 1;
      const mg = this.gymMiniGame;
      if (mg) {
        if (mg.feedbackTimer > 0) {
          mg.feedbackTimer = Math.max(0, mg.feedbackTimer - dt);
          if (mg.feedbackTimer <= 0) {
            mg.feedback = null;
            mg.feedbackTone = null;
          }
        }
        if (mg.mode === 'yoga') {
          mg.cursorPct = (Math.sin(this.elapsed * 2.15) * 0.5 + 0.5) * 100;
          mg.intensity = 1 + Math.min(0.6, mg.combo * 0.12);
          intensity = mg.intensity;
        } else {
          const sweepSpeed = 68 + Math.min(72, mg.combo * 9);
          mg.cursorPct += mg.dir * sweepSpeed * dt;
          if (mg.cursorPct >= 98) {
            mg.cursorPct = 98;
            mg.dir = -1;
          } else if (mg.cursorPct <= 2) {
            mg.cursorPct = 2;
            mg.dir = 1;
          }
          mg.intensity = Math.max(0.85, mg.intensity - dt * 0.16);
          mg.speedKmh = Number((10.5 + (mg.intensity - 0.85) * 11.5).toFixed(1));
          mg.inclinePct = Math.round(4 + (mg.intensity - 0.85) * 10.5);
          intensity = mg.intensity;
        }
        this.gymHudEmitAccum += dt;
        if (this.gymHudEmitAccum >= 0.06) {
          this.gymHudEmitAccum = 0;
          this.emitHud();
        }
      }

      this.gta6Interiors.gym.applyWorkoutPose(rig, this.activeGymStation, progress, true, this.elapsed, intensity);

      if (this.workoutTimer <= 0) {
        const prevTier = this.getPhysiqueTier();
        const mgScore = mg ? mg.score : 0;
        const mgMult = mg ? 1 + Math.min(0.85, mgScore / 130) : 1;
        const mgBonusCash = mg && mg.hits >= 3 ? Math.round(80 + mgScore * 1.8) : 0;
        this.gymMiniGame = null;
        this.gta6Interiors.gym.resetMachineParts(this.activeGymStation);
        this.gymStationGraceTimer = 0.5;
        this.gymSetsCompleted += 1;
        this.fitnessLevel += 1;
        this.workoutPump = Math.min(1, this.workoutPump + 0.42);
        const mGain = Math.round(st.muscleGain * mgMult);
        const fBurn = Math.round(st.fatBurn * mgMult);
        const rGain = Math.round(st.respectGain * mgMult);
        this.muscle = Math.min(100, this.muscle + mGain);
        this.fat = Math.max(0, this.fat - fBurn);
        this.skills.strength = Math.min(100, Number((this.skills.strength + st.strengthGain * mgMult).toFixed(1)));
        this.skills.stamina = Math.min(100, Number((this.skills.stamina + st.staminaSkillGain * mgMult).toFixed(1)));
        if (mgBonusCash > 0) this.cash += mgBonusCash;
        this.applyBodyMorph();
        this.respect += rGain;
        this.stamina = 100;
        this.health = Math.min(this.maxHealth, this.health + 24);
        const nextTier = this.getPhysiqueTier();
        gameAudio.playCheckpoint();
        this.spawnBurst(
          GYM_ROOM_CX + st.anchorX,
          GTA6_INTERIOR_Y + 1.35,
          GYM_ROOM_CZ + st.anchorZ,
          20,
          nextTier !== prevTier ? 0xfacc15 : 0xf97316,
          5.6,
        );
        this.checkAchievements();
        const cashTag = mgBonusCash > 0 ? ` · +$${mgBonusCash} Bonus` : '';
        const tierTag = nextTier !== prevTier ? ` · NEW PHYSIQUE: ${nextTier.toUpperCase()}!` : '';
        this.showBanner(
          `${st.name} Complete!`,
          `+${mGain} Muscle · -${fBurn} Fat · +${rGain} Respect${cashTag}${tierTag}`,
          nextTier !== prevTier ? 'neon' : 'sunset',
          'Iron Gym · Akhaada',
        );
        this.emitHud();
      }
      return;
    }

    this.workoutTimer = Math.max(0, this.workoutTimer - dt);
    const progress = 1 - this.workoutTimer / this.workoutDuration;
    const cycle = progress * Math.PI * 6;
    const curl = (Math.sin(cycle - Math.PI / 2) + 1) * 0.5;
    const squat = (Math.sin(cycle * 0.5) + 1) * 0.5;

    rig.group.position.set(this.playerX, 0, this.playerZ);
    rig.group.rotation.y = this.playerHeading;

    rig.leftShoulder.rotation.x = -0.35 - curl * 1.95;
    rig.rightShoulder.rotation.x = -0.35 - curl * 1.95;
    rig.leftForearm.rotation.x = -0.55 - curl * 1.15;
    rig.rightForearm.rotation.x = -0.55 - curl * 1.15;

    rig.leftThigh.rotation.x = -squat * 0.42;
    rig.rightThigh.rotation.x = -squat * 0.42;
    rig.leftShin.rotation.x = squat * 0.78;
    rig.rightShin.rotation.x = squat * 0.78;
    rig.hipGroup.position.y = 0.92 - squat * 0.14;

    if (this.workoutTimer <= 0) {
      resetCharacterGymPose(rig);
      this.syncEquippedWeaponMesh();
      this.fitnessLevel += 1;
      this.muscle = Math.min(100, this.muscle + 15);
      this.fat = Math.max(0, this.fat - 10);
      this.skills.strength = Math.min(100, Number((this.skills.strength + 4).toFixed(1)));
      this.applyBodyMorph();
      this.respect += 45;
      this.stamina = 100;
      this.health = Math.min(this.maxHealth, this.health + 20);
      gameAudio.playCheckpoint();
      this.spawnBurst(this.playerX, 1.3, this.playerZ, 18, 0xf97316, 5.8);
      this.checkAchievements();
      this.emitHud();
    }
  }

  private triggerPayNSpray(targetVehicle: WorldVehicle): void {
    if (
      targetVehicle.spec.kind === 'boat' ||
      targetVehicle.spec.kind === 'jetski' ||
      targetVehicle.spec.kind === 'helicopter' ||
      targetVehicle.spec.kind === 'seaplane'
    ) {
      this.showBanner("Pay 'n' Spray", 'Drive a car or bike under the neon spray gantry!', 'alert');
      this.payNSprayCooldown = 3.0;
      return;
    }
    if (this.cash < 150) {
      this.showBanner("Pay 'n' Spray", 'Need $150 for Respray, Hull Repair & Heat Clear!', 'alert');
      this.payNSprayCooldown = 3.5;
      this.emitHud();
      return;
    }
    this.payNSprayCooldown = 4.8;
    this.spotCooldown = 1.4;
    this.vehiclePuncturedTimer = 0;
    this.cash -= 150;
    this.respect += 20;
    const step = 1 + Math.floor(Math.random() * (VEHICLE_MOD_COLORS.length - 1));
    const nextIdx = (targetVehicle.modColorIndex + step) % VEHICLE_MOD_COLORS.length;
    targetVehicle.modColorIndex = nextIdx;
    const hex = VEHICLE_MOD_COLORS[nextIdx];
    targetVehicle.baseColor = hex;
    targetVehicle.dirtLevel = 0;
    targetVehicle.hoodPopped = 0;
    targetVehicle.rig.paintMat.color.setHex(hex);
    targetVehicle.rig.paintMat.roughness = targetVehicle.spec.kind === 'rickshaw' ? 0.32 : 0.14;
    targetVehicle.rig.neonMat?.color.setHex(hex);
    targetVehicle.hp = targetVehicle.maxHp;
    targetVehicle.fuel = targetVehicle.maxFuel;
    targetVehicle.deformPitch = 0;
    targetVehicle.flipRoll = 0;
    targetVehicle.waterSinkProgress = 0;
    targetVehicle.headlightBroken = false;
    targetVehicle.wrecked = false;
    const clearedStars = this.wantedStars;
    this.wantedStars = 0;
    this.wantedCooldown = 0;
    gameAudio.playDoorClunk();
    gameAudio.playStashPickup();
    this.startCarWash(targetVehicle, false);
    this.spawnBurst(targetVehicle.x, targetVehicle.y + 1.2, targetVehicle.z, 18, 0x22d3ee, 5.2);
    this.spawnBurst(targetVehicle.x, targetVehicle.y + 1.4, targetVehicle.z, 12, 0xf43f5e, 4.6);
    this.showBanner(
      "Pay 'n' Spray Complete!",
      clearedStars > 0
        ? `Tires & Hull Repaired · Fresh Respray · ${clearedStars}-Star Heat Cleared (-$150)`
        : 'Tires & Hull Repaired · Fresh Respray Applied (-$150 · +20 Respect)',
      'neon',
    );
    this.emitHud();
  }

  private startStreetRace(): void {
    this.spotCooldown = 1.4;
    const cps = this.world.raceCheckpoints;
    const first = cps[0];
    this.activeRace = {
      title: 'Vice Midnight Sprint',
      checkpoint: 0,
      totalCheckpoints: cps.length,
      timeLeft: 72,
      position: 1,
      totalRacers: 1 + this.world.raceRivals.length,
    };
    const gridOffsets: Array<[number, number]> = [
      [-3.0, -4.5],
      [3.0, -4.5],
      [-3.0, -9.5],
    ];
    this.world.raceRivals.forEach((r, idx) => {
      const [ox, oz] = gridOffsets[idx] ?? [0, -6];
      r.x = 76 + ox;
      r.z = -64 + oz;
      r.y = 0;
      r.heading = 0;
      r.speed = 8;
      r.checkpointIndex = 0;
      r.finished = false;
      r.rig.group.position.set(r.x, 0, r.z);
      r.rig.group.rotation.y = 0;
      r.rig.group.visible = true;
    });
    const firstGroundY = this.world.getSurfaceHeight(first.x, first.z);
    this.world.raceBeaconGroup.position.set(first.x, firstGroundY, first.z);
    this.world.raceBeaconGroup.visible = true;
    gameAudio.playMissionStart();
    this.spawnBurst(76, 1.5, -64, 16, 0x38bdf8, 5.5);
    this.showBanner(
      'Vice Midnight Sprint Started!',
      `Beat 3 AI Rivals across ${cps.length} checkpoints (${first.label}) · $4,500 1st Prize!`,
      'neon',
    );
    this.emitHud();
  }

  private startBoatRace(): void {
    this.spotCooldown = 1.4;
    const cps = this.world.waterRaceCheckpoints;
    const first = cps[0];
    // Auto-mount nearest watercraft if currently on foot so player drops cleanly onto Vice Bay!
    if (
      !this.currentVehicle ||
      (this.currentVehicle.spec.kind !== 'boat' &&
        this.currentVehicle.spec.kind !== 'jetski' &&
        this.currentVehicle.spec.kind !== 'airboat')
    ) {
      const watercraft =
        this.world.vehicles.find(
          (v) =>
            !v.wrecked &&
            (v.spec.kind === 'jetski' || v.spec.kind === 'boat' || v.spec.kind === 'airboat'),
        ) ?? null;
      if (watercraft) {
        watercraft.x = 120;
        watercraft.z = 64;
        watercraft.y = -0.12;
        watercraft.heading = Math.atan2(first.x - 120, first.z - 64);
        watercraft.speed = 6;
        watercraft.vx = Math.sin(watercraft.heading) * 6;
        watercraft.vz = Math.cos(watercraft.heading) * 6;
        this.currentVehicle = watercraft;
        this.activeRig.group.visible = true;
        this.isSwimming = false;
      }
    }
    this.activeBoatRace = {
      checkpoint: 0,
      totalCheckpoints: cps.length,
      timeLeft: 65,
      prize: 3800,
    };
    this.world.boatRaceBeaconGroup.position.set(first.x, 0, first.z);
    this.world.boatRaceBeaconGroup.visible = true;
    gameAudio.playMissionStart();
    this.spawnBurst(first.x, 1.2, first.z, 16, 0x22d3ee, 5.2);
    this.showBanner(
      'Vice Bay Water Time Trial!',
      `Hit all ${cps.length} glowing Vice Bay buoys before time runs out · $3,800 Prize!`,
      'neon',
    );
    this.emitHud();
  }

  private startShootingRange(): void {
    this.spotCooldown = 1.4;
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.activeRig.group.visible = true;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    const pistol = this.getWeaponSpec('pistol');
    pistol.unlocked = true;
    pistol.ammo = pistol.maxMag;
    pistol.reserveAmmo = Math.max(pistol.reserveAmmo, pistol.maxMag * 6);
    if (this.getWeaponSpec(this.equippedWeapon).isMelee) {
      this.equippedWeapon = 'pistol';
      this.syncEquippedWeaponMesh();
    }
    this.playerX = 9.0;
    this.playerZ = 48.8;
    this.playerHeading = 0;
    this.shootingRangeState = {
      hits: 0,
      targetGoal: 8,
      timeLeft: 25,
    };
    gameAudio.playMissionStart();
    this.showBanner(
      'Ammu-Range Target Challenge!',
      'Shoot 8 moving red/white bullseye targets in 25s! (+15% Damage Sharpshooter Reward)',
      'neon',
    );
    this.emitHud();
  }

  private startDanceMiniGame(): void {
    this.spotCooldown = 1.4;
    if (this.radioStation === 'off') {
      this.radioStation = 'fever_105';
      gameAudio.setRadioStation('fever_105');
    }
    this.playerX = 0;
    this.playerZ = -1.5;
    this.playerHeading = Math.PI;
    this.danceMiniGame = {
      score: 0,
      combo: 0,
      timeLeft: 20,
      targetDir: 'right',
      beatTimer: 0,
      beatPeriod: 1.15,
    };
    gameAudio.playDanceBeat(true);
    this.showBanner(
      'Malibu Neon Dance Floor!',
      'Match the beat arrows (W/A/S/D or Arrows) before timer ends for up to $800 + Followers!',
      'neon',
    );
    this.emitHud();
  }

  private updateParachuting(dt: number, moveFwd: number, moveRight: number): void {
    const rig = this.activeRig;
    const inputMag = Math.min(1, Math.hypot(moveFwd, moveRight));

    const viewFwdX = _camTarget.x - this.camera.position.x;
    const viewFwdZ = _camTarget.z - this.camera.position.z;
    const viewLen = Math.hypot(viewFwdX, viewFwdZ) || 1;
    const fx = viewFwdX / viewLen;
    const fz = viewFwdZ / viewLen;
    const rx = -fz;
    const rz = fx;

    const wingOn = Boolean(this.funExtras?.isWingsuitActive() && !this.parachuteOpen);
    const glideSpeed = this.parachuteOpen ? 14.5 : wingOn ? 30 : 9.2;
    let wantVx = this.parachuteOpen
      ? Math.sin(this.playerHeading) * 6.5
      : wingOn
        ? Math.sin(this.playerHeading) * 18
        : 0;
    let wantVz = this.parachuteOpen
      ? Math.cos(this.playerHeading) * 6.5
      : wingOn
        ? Math.cos(this.playerHeading) * 18
        : 0;
    if (inputMag > 0.08) {
      const rawX = fx * moveFwd + rx * moveRight;
      const rawZ = fz * moveFwd + rz * moveRight;
      const mag = Math.hypot(rawX, rawZ) || 1;
      wantVx = (rawX / mag) * glideSpeed * Math.max(0.55, inputMag);
      wantVz = (rawZ / mag) * glideSpeed * Math.max(0.55, inputMag);
    }

    const blend = 1 - Math.exp(-(this.parachuteOpen ? 4.2 : wingOn ? 3.8 : 2.6) * dt);
    this.playerVx += (wantVx - this.playerVx) * blend;
    this.playerVz += (wantVz - this.playerVz) * blend;

    const horizSpeed = Math.hypot(this.playerVx, this.playerVz);
    let turnDelta = 0;
    if (horizSpeed > 0.5) {
      const targetHeading = Math.atan2(this.playerVx, this.playerVz);
      let diff = targetHeading - this.playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      turnDelta = diff;
      this.playerHeading += diff * (1 - Math.exp(-6.5 * dt));
    }

    if (this.parachuteOpen) {
      this.playerVy += (-4.8 - this.playerVy) * (1 - Math.exp(-5.0 * dt));
    } else if (wingOn) {
      this.playerVy += (-3.2 - this.playerVy) * (1 - Math.exp(-4.5 * dt));
      if (this.playerY <= 7) {
        this.funExtras?.toggleWingsuit(false);
        this.parachuteOpen = true;
        this.playerVy = Math.max(this.playerVy, -4.8);
        if (rig.parachuteGroup) rig.parachuteGroup.visible = true;
        gameAudio.playJump();
        this.emitHud();
      }
    } else {
      this.freefallTimer += dt;
      this.playerVy = Math.max(-15.5, this.playerVy - 13.5 * dt);
      // Auto-deploy parachute in freefall before landing or after 1.8s hangtime!
      if (this.playerY <= 15 || this.freefallTimer >= 1.8) {
        this.parachuteOpen = true;
        this.playerVy = Math.max(this.playerVy, -4.8);
        if (rig.parachuteGroup) {
          rig.parachuteGroup.visible = true;
        }
        gameAudio.playJump();
        this.spawnBurst(this.playerX, this.playerY + 1.8, this.playerZ, 12, 0x22d3ee, 4.5);
        this.showBanner(
          'Parachute Auto-Deployed!',
          'Steer with WASD / Stick for a smooth touchdown!',
          'neon',
        );
      }
    }

    const curSurface = this.isWaterAt(this.playerX, this.playerZ)
      ? 0
      : this.world.getSurfaceHeight(this.playerX, this.playerZ);
    const absY = curSurface + this.playerY + this.playerVy * dt;

    const nextX = THREE.MathUtils.clamp(this.playerX + this.playerVx * dt, -172, 300);
    const nextZ = THREE.MathUtils.clamp(this.playerZ + this.playerVz * dt, -116, 214);
    const res =
      absY < 15
        ? this.resolveCollisions(nextX, nextZ, 0.68, this.world.colliders, true, Math.max(0, absY), true)
        : { x: nextX, z: nextZ, hit: false };
    this.playerX = res.x;
    this.playerZ = res.z;

    const inWaterNow = this.isWaterAt(this.playerX, this.playerZ);
    const nextSurface = inWaterNow ? 0 : this.world.getSurfaceHeight(this.playerX, this.playerZ);
    this.playerY = absY - nextSurface;

    if (rig.parachuteGroup) {
      rig.parachuteGroup.visible = this.parachuteOpen;
      if (this.parachuteOpen) {
        rig.parachuteGroup.rotation.z = THREE.MathUtils.clamp(-turnDelta * 0.28, -0.22, 0.22);
        rig.parachuteGroup.rotation.x = Math.sin(this.elapsed * 2.4) * 0.04;
      }
    }

    const poseDamp = 1 - Math.exp(-10 * dt);
    if (this.parachuteOpen) {
      rig.bodyPivot.rotation.x += (0.14 - rig.bodyPivot.rotation.x) * poseDamp;
      rig.bodyPivot.rotation.z +=
        (THREE.MathUtils.clamp(-turnDelta * 0.35, -0.28, 0.28) - rig.bodyPivot.rotation.z) * poseDamp;
      rig.leftShoulder.rotation.x += (-2.25 - rig.leftShoulder.rotation.x) * poseDamp;
      rig.rightShoulder.rotation.x += (-2.25 - rig.rightShoulder.rotation.x) * poseDamp;
      rig.leftForearm.rotation.x += (-0.45 - rig.leftForearm.rotation.x) * poseDamp;
      rig.rightForearm.rotation.x += (-0.45 - rig.rightForearm.rotation.x) * poseDamp;
      rig.leftThigh.rotation.x += (-0.28 - rig.leftThigh.rotation.x) * poseDamp;
      rig.rightThigh.rotation.x += (0.14 - rig.rightThigh.rotation.x) * poseDamp;
      rig.leftShin.rotation.x += (0.45 - rig.leftShin.rotation.x) * poseDamp;
      rig.rightShin.rotation.x += (0.32 - rig.rightShin.rotation.x) * poseDamp;
    } else {
      const flutter = Math.sin(this.elapsed * 16) * 0.14;
      rig.bodyPivot.rotation.x += (0.95 - rig.bodyPivot.rotation.x) * poseDamp;
      rig.bodyPivot.rotation.z +=
        (THREE.MathUtils.clamp(-turnDelta * 0.45, -0.35, 0.35) - rig.bodyPivot.rotation.z) * poseDamp;
      rig.leftShoulder.rotation.x += ((-1.65 + flutter) - rig.leftShoulder.rotation.x) * poseDamp;
      rig.rightShoulder.rotation.x += ((-1.65 - flutter) - rig.rightShoulder.rotation.x) * poseDamp;
      rig.leftForearm.rotation.x += (-0.2 - rig.leftForearm.rotation.x) * poseDamp;
      rig.rightForearm.rotation.x += (-0.2 - rig.rightForearm.rotation.x) * poseDamp;
      rig.leftThigh.rotation.x += (0.25 + flutter * 0.6 - rig.leftThigh.rotation.x) * poseDamp;
      rig.rightThigh.rotation.x += (0.25 - flutter * 0.6 - rig.rightThigh.rotation.x) * poseDamp;
      rig.leftShin.rotation.x += (0.55 - rig.leftShin.rotation.x) * poseDamp;
      rig.rightShin.rotation.x += (0.55 - rig.rightShin.rotation.x) * poseDamp;
    }

    this.funExtras?.syncWingsuitTransform(
      this.playerX,
      absY,
      this.playerZ,
      this.playerHeading,
      THREE.MathUtils.clamp(turnDelta, -1, 1),
    );
    this.customGlb[this.protagonist]?.updatePose(dt, {
      moving: false,
      sprint: false,
      grounded: false,
      swimming: false,
      crouch: false,
      speedFactor: horizSpeed / 12,
      cycle: this.elapsed * 2,
      elapsed: this.elapsed,
      wingsuit: wingOn,
      wetness: this.charWetness,
    });

    if (this.playerY <= 0.1) {
      const hadOpenChute = this.parachuteOpen || wingOn;
      this.funExtras?.toggleWingsuit(false);
      this.isParachuting = false;
      this.parachuteOpen = false;
      this.freefallTimer = 0;
      if (rig.parachuteGroup) rig.parachuteGroup.visible = false;
      this.playerY = 0;
      this.playerVy = 0;
      this.playerGrounded = true;
      this.isSwimming = inWaterNow;
      rig.bodyPivot.rotation.set(0, 0, 0);
      rig.shadow.position.y = 0.03;
      this.spawnBurst(
        this.playerX,
        0.18,
        this.playerZ,
        inWaterNow ? 16 : 10,
        inWaterNow ? 0xe0f2fe : 0x22d3ee,
        inWaterNow ? 4.8 : 3.2,
      );
      if (!hadOpenChute && !inWaterNow) {
        this.damagePlayer(38);
        this.showBanner('Hard Freefall Impact!', 'Deploy Parachute earlier next jump (-38 HP)!', 'alert');
      } else {
        this.showBanner(
          inWaterNow ? 'Vice Bay Splashdown!' : 'Smooth Parachute Touchdown!',
          inWaterNow ? 'Landed in Vice Bay — swimming!' : 'Clean landing on Vice City turf!',
          'neon',
        );
      }
      this.emitHud();
      return;
    }

    rig.group.position.set(this.playerX, nextSurface + this.playerY, this.playerZ);
    rig.group.rotation.y = this.playerHeading;
    rig.shadow.visible = !inWaterNow && this.playerY < 28;
    rig.shadow.position.y = -this.playerY + 0.03;
  }

  private updateDriving(
    dt: number,
    accelInput: number,
    steerInput: number,
    handbrake: boolean,
  ): void {
    const v = this.currentVehicle!;
    const spec = v.spec;
    const isBoat = spec.kind === 'boat';
    const isJetski = spec.kind === 'jetski';
    const isAirboat = spec.kind === 'airboat';
    const isSubmarine = spec.kind === 'submarine';
    const isWaterCraft = isBoat || isJetski || isAirboat || isSubmarine;
    const isBmx = spec.kind === 'bmx';
    const isQuad = spec.kind === 'quad_bike';
    const isJetpack = spec.kind === 'jetpack';
    const isHarvester = spec.kind === 'harvester';
    const isFreight = spec.kind === 'freight_train';
    const isBike = spec.kind === 'bike' || spec.kind === 'superbike' || spec.kind === 'bullet_350' || isBmx;
    const isHeli = spec.kind === 'helicopter';
    const isSeaplane = spec.kind === 'seaplane';
    const isJet = spec.kind === 'fighter_jet';
    const isAirCraft = isHeli || isSeaplane || isJet || isJetpack;
    const isCabrio = spec.kind === 'convertible' || spec.kind === 'lowrider';
    const isElectric = spec.kind === 'golf_caddy' || spec.kind === 'submarine' || isBmx;
    const punctured = !isWaterCraft && !isAirCraft && this.vehiclePuncturedTimer > 0;
    if (!isElectric) {
      const burnRate = (0.06 + Math.abs(accelInput) * 0.34 + (this.nitroActive ? 0.3 : 0)) * dt;
      v.fuel = Math.max(0, v.fuel - burnRate);
    }
    if (this.fuelAlertCooldown > 0) this.fuelAlertCooldown = Math.max(0, this.fuelAlertCooldown - dt);
    if (v.fuel <= 0 && !isElectric && this.fuelAlertCooldown <= 0) {
      this.fuelAlertCooldown = 9.0;
      this.showBanner('Out of Petrol!', 'Limp mode active — drive to any RON Gas Station to refuel!', 'alert');
    }
    const fuelMul = v.fuel <= 0 && !isElectric ? 0.26 : 1.0;

    const nitroWanted = (this.heldKeys.has('KeyN') || this.virtualInput.nitro) && accelInput >= 0 && !punctured && v.fuel > 0;
    this.nitroActive = nitroWanted && this.nitroFuel > 2;
    if (this.nitroActive) {
      this.nitroFuel = Math.max(0, this.nitroFuel - 28 * dt);
    } else {
      this.nitroFuel = Math.min(100, this.nitroFuel + 9.5 * dt);
    }
    const jasonWheelmanActive = this.specialActiveTimer > 0 && this.protagonist === 'jason';
    const drivingSkillMul = 1 + (this.skills.driving / 100) * 0.12;
    const accelMul = (v.turbo ? 1.28 : 1.0) * (this.nitroActive ? 1.55 : 1.0) * (punctured ? 0.65 : 1.0) * (jasonWheelmanActive ? 1.22 : 1.0) * drivingSkillMul * fuelMul;
    const waterDrag = !isAirCraft && !isWaterCraft ? (this.indiaLifePack?.getWaterDragFactor() ?? 1.0) : 1.0;
    const maxSpd = spec.maxSpeed * (v.turbo ? 1.25 : 1.0) * (this.nitroActive ? 1.28 : 1.0) * (punctured ? 0.56 : 1.0) * (jasonWheelmanActive ? 1.15 : 1.0) * fuelMul * waterDrag;

    const isWheelieBike = isBike || spec.kind === 'pizza_boy';
    const shiftHeld = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') || this.virtualWheelie;
    const rawGas = this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') || this.virtualInput.gas;
    const rawBrake = this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') || this.virtualInput.brake;
    const rawSpace = this.heldKeys.has('Space');
    const isCarLike =
      !isWaterCraft &&
      !isAirCraft &&
      !isBike &&
      !isQuad &&
      spec.kind !== 'pizza_boy' &&
      spec.kind !== 'rickshaw' &&
      spec.kind !== 'rhino' &&
      !isFreight;
    this.isBurnout = isCarLike && rawGas && (rawBrake || rawSpace) && Math.abs(v.speed) < 7.5 && v.fuel > 0;

    if (this.isBurnout) {
      v.speed *= Math.exp(-10 * dt);
      this.rearWheelSpin += 46 * dt;
      const sinH = Math.sin(v.heading);
      const cosH = Math.cos(v.heading);
      const rearDist = spec.length * 0.32;
      const rx = v.x - sinH * rearDist;
      const rz = v.z - cosH * rearDist;
      const track = spec.width * 0.42;
      if (Math.random() < 0.72) {
        this.spawnBurst(rx - cosH * track, v.y + 0.22, rz + sinH * track, 1, 0xe2e8f0, 1.8);
        this.spawnBurst(rx + cosH * track, v.y + 0.22, rz - sinH * track, 1, 0xcbd5e1, 1.8);
      }
      this.skidSpawnTimer -= dt;
      if (this.skidSpawnTimer <= 0) {
        this.skidSpawnTimer = 0.055;
        this.spawnSkidMark(rx - cosH * track, v.y + 0.032, rz + sinH * track, v.heading);
        this.spawnSkidMark(rx + cosH * track, v.y + 0.032, rz - sinH * track, v.heading);
      }
      if (this.backfireTimer <= 0 && Math.random() < 0.08) {
        this.backfireTimer = 0.22;
        gameAudio.playBackfirePop();
      }
    } else if (accelInput > 0.05) {
      v.speed += spec.acceleration * accelMul * accelInput * dt;
    } else if (accelInput < -0.05) {
      v.speed += (v.speed > 0 ? spec.acceleration * 1.45 : spec.acceleration * 0.7) * accelInput * dt;
    } else {
      v.speed *= Math.exp((isAirCraft ? -1.1 : isWaterCraft ? -1.2 : -2.2) * dt);
    }

    const effectiveHandbrake = handbrake && !(isWheelieBike && shiftHeld && accelInput > 0.2);
    if (effectiveHandbrake && !isWaterCraft && !isAirCraft && !this.isBurnout) v.speed *= Math.exp(-1.5 * dt);
    v.speed = THREE.MathUtils.clamp(v.speed, -maxSpd * 0.42, maxSpd);
    const liveKmh = Math.round(Math.abs(v.speed) * 4.4);
    const gearIdx =
      v.speed < -0.6 ? -1 : liveKmh < 4 ? 0 : liveKmh < 35 ? 1 : liveKmh < 72 ? 2 : liveKmh < 115 ? 3 : liveKmh < 160 ? 4 : liveKmh < 205 ? 5 : 6;
    if (gearIdx !== this.lastGearIndex) {
      if (!isElectric && !isWaterCraft && !isAirCraft && Math.abs(v.speed) > 10 && (gearIdx >= 2 || gearIdx < this.lastGearIndex)) {
        this.backfireTimer = 0.2;
        gameAudio.playBackfirePop();
      }
      this.lastGearIndex = gearIdx;
    }
    if (liveKmh > this.careerStats.maxSpeedKmh) {
      this.careerStats.maxSpeedKmh = liveKmh;
      if (liveKmh >= 220) this.unlockAchievement('speed_demon');
    }
    if (liveKmh > 65) {
      this.skills.driving = Math.min(100, Number((this.skills.driving + dt * 0.35).toFixed(1)));
      if (this.activeWorldEvent?.kind === 'drift_blitz' && this.isDrifting) {
        this.activeWorldEvent.progress += Math.round(dt * 120);
      }
    }

    const speedFactor = isAirCraft ? 1.0 : Math.min(1, Math.abs(v.speed) / 6.5);
    const dirSign = isAirCraft || v.speed >= -0.2 ? 1 : -1;
    const steerRate = spec.turnSpeed * (handbrake && !isAirCraft ? 1.35 : 1.0) * speedFactor * dirSign;
    v.heading += steerInput * steerRate * dt;

    const targetVx = Math.sin(v.heading) * v.speed;
    const targetVz = Math.cos(v.heading) * v.speed;
    const isOffRoader =
      spec.kind === 'tractor' ||
      spec.kind === 'harvester' ||
      spec.kind === 'quad_bike' ||
      spec.kind === 'thar_4x4' ||
      spec.kind === 'monster_truck' ||
      spec.kind === 'desi_truck';
    const onDirtOrSand = !isAirCraft && !isWaterCraft && this.isDirtOrSandAt(v.x, v.z);
    const surfaceGrip = onDirtOrSand ? (isOffRoader ? 0.92 : 0.72) : 1.0;
    const biomeGrip = this.stateWorlds?.active ? this.stateWorlds.active.gripMultiplier : 1.0;
    const weatherGrip =
      !isAirCraft && !isWaterCraft
        ? (this.weather === 'storm' ? 0.58 : this.weather === 'rain' ? 0.72 : 1.0) * surfaceGrip * biomeGrip
        : 1.0;
    const lateralGrip =
      (isAirCraft ? 3.2 : isWaterCraft ? 2.6 : punctured ? 3.5 : handbrake ? 3.2 : 8.5) * weatherGrip * (jasonWheelmanActive ? 1.45 : 1.0);
    const blend = 1 - Math.exp(-lateralGrip * dt);
    v.vx += (targetVx - v.vx) * blend;
    v.vz += (targetVz - v.vz) * blend;

    const curGroundYForDrift = !isWaterCraft && !isAirCraft ? this.world.getSurfaceHeight(v.x, v.z) : 0;
    const slipAngle = Math.abs(v.vx * Math.cos(v.heading) - v.vz * Math.sin(v.heading));
    this.isDrifting =
      !isWaterCraft &&
      !isAirCraft &&
      v.y <= curGroundYForDrift + 0.25 &&
      (handbrake || slipAngle > 4.2) &&
      Math.abs(v.speed) > 9;
    if (this.isDrifting) {
      this.driftCombo += Math.round(dt * 120);
      if (Math.random() < 0.45) {
        this.spawnBurst(
          v.x - Math.sin(v.heading) * 1.5,
          0.25,
          v.z - Math.cos(v.heading) * 1.5,
          1,
          0xe2e8f0,
          1.4,
        );
      }
      this.skidSpawnTimer -= dt;
      if (this.skidSpawnTimer <= 0) {
        this.skidSpawnTimer = 0.042;
        const sinH = Math.sin(v.heading);
        const cosH = Math.cos(v.heading);
        const rearDist = spec.length * 0.31;
        const rx = v.x - sinH * rearDist;
        const rz = v.z - cosH * rearDist;
        const markY = v.y + 0.032;
        if (isBike) {
          this.spawnSkidMark(rx, markY, rz, v.heading);
        } else {
          const track = spec.width * 0.45;
          this.spawnSkidMark(rx - cosH * track, markY, rz + sinH * track, v.heading);
          this.spawnSkidMark(rx + cosH * track, markY, rz - sinH * track, v.heading);
        }
      }
    } else {
      this.driftCombo = Math.max(0, this.driftCombo - Math.round(dt * 80));
    }

    if (punctured && Math.abs(v.speed) > 8 && Math.random() < 0.35) {
      this.spawnBurst(v.x, v.y + 0.2, v.z, 1, 0xfacc15, 2.8);
    }

    let nx = v.x + v.vx * dt;
    let nz = v.z + v.vz * dt;
    if (isAirCraft) {
      const ascendHeld = this.heldKeys.has('Space') || this.virtualInput.ascend;
      const descendHeld =
        this.heldKeys.has('ShiftLeft') ||
        this.heldKeys.has('ShiftRight') ||
        this.virtualInput.descend;
      if ((isSeaplane || isJet) && ascendHeld && v.speed < 22) {
        v.speed += (isJet ? 38 : 24) * dt;
      }
      const floorY = this.isWaterAt(v.x, v.z) ? -0.08 : this.world.getSurfaceHeight(v.x, v.z);
      const isFlyingHigh = v.y > floorY + 0.6;
      if ((isSeaplane || isJet) && isFlyingHigh && v.speed < 16 && accelInput >= 0) {
        v.speed = THREE.MathUtils.lerp(v.speed, isJet ? 28 : 14, dt * 2.5);
      }
      const targetVy = ascendHeld ? (isJet ? 22 : isJetpack ? 12.5 : isSeaplane ? 15 : 16) : descendHeld ? (isJet ? -18 : isJetpack ? -11 : -14) : 0;
      v.vy += (targetVy - v.vy) * (1 - Math.exp(-5.5 * dt));
      v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, floorY, isJet ? 110 : isJetpack ? 64 : 84);

      nx = THREE.MathUtils.clamp(nx, -285, 315);
      nz = THREE.MathUtils.clamp(nz, -225, 235);
      if (v.y < floorY + 14) {
        const res = this.resolveCollisions(nx, nz, isJet ? 2.6 : isSeaplane ? 2.5 : isJetpack ? 0.95 : 2.2, this.world.colliders, false);
        nx = THREE.MathUtils.clamp(res.x, -285, 315);
        nz = THREE.MathUtils.clamp(res.z, -225, 235);
      }
      v.x = nx;
      v.z = nz;

      const rotorSpeed = 14 + Math.abs(v.speed) * 0.42 + (ascendHeld ? 8 : 0) + (v.y > floorY + 0.2 ? 6 : 0);
      v.rotorSpin += dt * rotorSpeed;
      if (isHeli) {
        if (v.rig.mainRotor) v.rig.mainRotor.rotation.y = v.rotorSpin;
        if (v.rig.tailRotor) v.rig.tailRotor.rotation.x = v.rotorSpin * 1.85;
      } else if (!isJetpack) {
        if (v.rig.mainRotor) v.rig.mainRotor.rotation.z = v.rotorSpin * 1.4;
        if (v.y <= floorY + 0.35 && this.isWaterAt(v.x, v.z) && Math.abs(v.speed) > 4 && Math.random() < 0.45) {
          this.spawnBurst(v.x - Math.sin(v.heading) * 2.5, 0.12, v.z - Math.cos(v.heading) * 2.5, 1, 0xe0f2fe, 2.2);
        }
      }
      if (isJetpack && (ascendHeld || v.y > floorY + 0.3 || Math.abs(v.speed) > 2) && Math.random() < 0.65) {
        this.spawnBurst(v.x - Math.sin(v.heading) * 0.42, v.y + 0.55, v.z - Math.cos(v.heading) * 0.42, 1, 0xf97316, 2.5);
      }
      if (isJet && (accelInput > 0.2 || this.nitroActive) && Math.random() < 0.5) {
        this.spawnBurst(v.x - Math.sin(v.heading) * 3.8, v.y + 0.6, v.z - Math.cos(v.heading) * 3.8, 1, 0x38bdf8, 3.0);
        if (this.nitroWhooshCooldown <= 0) {
          this.nitroWhooshCooldown = 2.4;
          gameAudio.playAfterburner();
        }
      }
      if ((isHeli || isJetpack) && v.y < floorY + 7.5) {
        const downwashStrength = 1 - THREE.MathUtils.clamp((v.y - floorY) / 7.5, 0, 1);
        const overWater = this.isWaterAt(v.x, v.z);
        if (Math.random() < 0.35 + downwashStrength * 0.45) {
          const ang = Math.random() * Math.PI * 2;
          const r = (isJetpack ? 1.2 : 2.6) + Math.random() * 2.2;
          this.spawnBurst(
            v.x + Math.cos(ang) * r,
            floorY + 0.16,
            v.z + Math.sin(ang) * r,
            1,
            overWater ? 0xe0f2fe : 0xd6b07a,
            1.9 + downwashStrength * 1.8,
          );
        }
        if (downwashStrength > 0.35) {
          for (const prop of this.world.destructibleProps) {
            if (prop.intact && prop.kind === 'cone' && Math.hypot(prop.x - v.x, prop.z - v.z) < 5.5) {
              const pd = Math.max(0.5, Math.hypot(prop.x - v.x, prop.z - v.z));
              this.shatterDestructibleProp(
                prop,
                v.x,
                v.z,
                ((prop.x - v.x) / pd) * 9,
                ((prop.z - v.z) / pd) * 9,
                true,
              );
            }
          }
        }
      }
      v.rig.shadow.position.y = floorY + 0.03 - v.y;
    } else if (isWaterCraft) {
      nx = THREE.MathUtils.clamp(nx, isAirboat ? -124 : 102, 335);
      nz = THREE.MathUtils.clamp(nz, -135, 222);

      const pushOutBox = (minX: number, maxX: number, minZ: number, maxZ: number, damp: number) => {
        if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) {
          const dL = Math.abs(nx - minX);
          const dR = Math.abs(maxX - nx);
          const dT = Math.abs(nz - minZ);
          const dB = Math.abs(maxZ - nz);
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) nx = minX;
          else if (m === dR) nx = maxX;
          else if (m === dT) nz = minZ;
          else nz = maxZ;
          v.speed *= damp;
        }
      };

      if (isAirboat) {
        pushOutBox(-94.5, 92.5, -94.5, 94.5, 0.45);
        pushOutBox(90, 126, -124, -82, 0.45);
        pushOutBox(142, 204, -146, -88, 0.45);
        pushOutBox(51, 119, 94.5, 162.5, 0.45);
        pushOutBox(177, 279, -73, 73, 0.45);
        pushOutBox(143, 235, 157, 215, 0.45);
        const swampRes = this.resolveVehicleObbVsColliders(
          nx,
          nz,
          v.heading,
          spec.width * 0.48,
          spec.length * 0.48,
          this.world.colliders,
          false,
        );
        nx = swampRes.x;
        nz = swampRes.z;
        v.rotorSpin += dt * (11 + Math.abs(v.speed) * 0.72);
        if (v.rig.mainRotor) v.rig.mainRotor.rotation.z = v.rotorSpin;
      } else {
        pushOutBox(90, 126, -124, -82, 0.45);
        pushOutBox(142, 204, -146, -88, 0.45);
        pushOutBox(175, 281, -75, 75, 0.45);
        pushOutBox(51, 120, 94, 163, 0.45);
        pushOutBox(143, 235, 157, 215, 0.45);
      }

      if (isSubmarine) {
        const ascendHeld = this.heldKeys.has('Space') || this.virtualInput.ascend;
        const descendHeld =
          this.heldKeys.has('ShiftLeft') ||
          this.heldKeys.has('ShiftRight') ||
          this.virtualInput.descend;
        const targetVy = ascendHeld ? 3.2 : descendHeld ? -3.2 : 0;
        v.vy += (targetVy - v.vy) * (1 - Math.exp(-4.5 * dt));
        v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, -4.8, 0.05);
        v.rotorSpin += dt * (8 + Math.abs(v.speed) * 1.1);
        if (v.rig.mainRotor) v.rig.mainRotor.rotation.z = v.rotorSpin;
      }

      v.x = nx;
      v.z = nz;
      if (Math.abs(v.speed) > 3.5 && Math.random() < 0.48) {
        this.spawnBurst(
          v.x - Math.sin(v.heading) * (isJetski ? 1.5 : 3.0),
          Math.max(0.15, v.y + 0.3),
          v.z - Math.cos(v.heading) * (isJetski ? 1.5 : 3.0),
          1,
          isAirboat ? 0xa7f3d0 : 0xe0f2fe,
          2.0,
        );
      }
    } else {
      this.curvedHighways?.setQueryY(v.y);
      const curGroundY = this.world.getSurfaceHeight(v.x, v.z);
      const vHalfW = spec.width * 0.48;
      const vHalfL = spec.length * 0.48;
      const stepDist = Math.hypot(nx - v.x, nz - v.z);
      const substeps = stepDist > 0.65 ? Math.min(8, Math.ceil(stepDist / 0.65)) : 1;
      const totalStepX = (nx - v.x) / substeps;
      const totalStepZ = (nz - v.z) / substeps;
      const inBiomeDrive = Boolean(this.stateWorlds?.active);
      let res = { x: v.x, z: v.z, hit: false, hitNx: 0, hitNz: 0 };
      let lastHitNx = 0;
      let lastHitNz = 0;
      for (let s = 1; s <= substeps; s++) {
        const prevX = res.x;
        const prevZ = res.z;
        const stepGroundY = this.world.getSurfaceHeight(prevX, prevZ);
        let tx = prevX + totalStepX;
        let tz = prevZ + totalStepZ;
        if (inBiomeDrive && !isWaterCraft && !isAirCraft) {
          if (this.isWaterAt(tx, tz) || this.world.getSurfaceHeight(tx, tz) - stepGroundY > 1.35) {
            if (this.isWaterAt(tx, prevZ) || this.world.getSurfaceHeight(tx, prevZ) - stepGroundY > 1.35) {
              tx = prevX;
              res.hit = true;
            }
            if (this.isWaterAt(prevX, tz) || this.world.getSurfaceHeight(prevX, tz) - stepGroundY > 1.35) {
              tz = prevZ;
              res.hit = true;
            }
          }
        }
        const stepRes = this.resolveVehicleObbVsColliders(
          tx,
          tz,
          v.heading,
          vHalfW,
          vHalfL,
          this.world.colliders,
          true,
          stepGroundY,
        );
        res.x = stepRes.x;
        res.z = stepRes.z;
        if (stepRes.hit) {
          res.hit = true;
          if (stepRes.hitNx !== 0 || stepRes.hitNz !== 0) {
            lastHitNx = stepRes.hitNx;
            lastHitNz = stepRes.hitNz;
          }
          const spdAbs = Math.abs(v.speed);
          const fwdDot =
            spdAbs > 0.5 && (lastHitNx !== 0 || lastHitNz !== 0)
              ? (Math.sin(v.heading) * lastHitNx + Math.cos(v.heading) * lastHitNz) * Math.sign(v.speed)
              : -1;
          if (fwdDot > -0.68 && spdAbs < 22) {
            // Smooth glancing wall slide
            continue;
          }
          break;
        }
      }
      if (res.hit && Math.abs(v.speed) > 10) {
        const impactSpd = Math.abs(v.speed);
        const headOnDot =
          lastHitNx !== 0 || lastHitNz !== 0
            ? Math.abs(Math.sin(v.heading) * lastHitNx + Math.cos(v.heading) * lastHitNz)
            : 1;
        if (headOnDot < 0.68 && impactSpd < 22) {
          // Glancing wall scrape: slide along wall instead of dead stop bounce
          const tanX = -lastHitNz;
          const tanZ = lastHitNx;
          const proj = v.vx * tanX + v.vz * tanZ;
          v.vx = tanX * proj * 0.88;
          v.vz = tanZ * proj * 0.88;
          v.speed *= 0.86;
          this.spawnBurst(res.x, curGroundY + 0.7, res.z, 3, 0xfbbf24, 3.2);
        } else {
          this.cameraShake = Math.min(0.85, impactSpd * 0.025);
          this.hitstopTimer = 0.04;
          gameAudio.playImpact(impactSpd / maxSpd);
          v.speed *= -0.32;
          v.vx *= -0.32;
          v.vz *= -0.32;
          v.suspVy = Math.max(-4.5, v.suspVy - impactSpd * 0.14);
          if (spec.kind !== 'rhino' && !isFreight && impactSpd > 19) {
            v.flipRoll += (Math.random() > 0.5 ? 1 : -1) * Math.min(0.85, impactSpd * 0.026);
          }
          if (impactSpd > 14) {
            v.hoodPopped = Math.min(1, (v.hoodPopped ?? 0) + 0.75);
            this.crashFlashAlpha = Math.max(this.crashFlashAlpha, Math.min(0.85, (impactSpd - 11) * 0.045));
            this.spawnBurst(
              res.x + Math.sin(v.heading) * vHalfL * 0.7,
              curGroundY + 1.05,
              res.z + Math.cos(v.heading) * vHalfL * 0.7,
              6,
              0x334155,
              2.8,
            );
          }
          this.spawnBurst(res.x, curGroundY + 0.8, res.z, 8, 0xfbbf24, 5.5);
          this.damageVehicle(v, impactSpd * (this.seatbeltOn ? 0.63 : 1.15));
          if ((isBike || isQuad || spec.kind === 'pizza_boy') && impactSpd > 20) {
            this.triggerBikeEjection(v, impactSpd);
            return;
          }
          if (
            !isBike &&
            !isQuad &&
            spec.kind !== 'pizza_boy' &&
            spec.kind !== 'rhino' &&
            !isFreight &&
            !isJet &&
            !isSubmarine &&
            !this.seatbeltOn &&
            impactSpd > 25
          ) {
            this.triggerBikeEjection(v, impactSpd * 0.9);
            return;
          }
        }
      } else if (res.hit) {
        v.speed *= 0.65;
      }

      if (Math.abs(v.speed) > 8.5) {
        const sinH = Math.sin(v.heading);
        const cosH = Math.cos(v.heading);
        for (const npc of this.world.npcs) {
          if (npc.state === 'downed') continue;
          const dx = npc.x - res.x;
          const dz = npc.z - res.z;
          const localR = dx * cosH - dz * sinH;
          const localF = dx * sinH + dz * cosH;
          if (Math.abs(localR) < vHalfW + 0.42 && Math.abs(localF) < vHalfL + 0.42) {
            this.damageNpc(npc, 110, v.heading, true, true);
          }
        }
      }

      let hitOtherCar = false;
      for (const other of this.world.vehicles) {
        if (other === v || other.spec.kind === 'boat' || other.spec.kind === 'jetski' || other.spec.kind === 'airboat' || other.spec.kind === 'submarine' || other.spec.kind === 'helicopter' || other.spec.kind === 'seaplane' || other.spec.kind === 'fighter_jet') continue;
        if (Math.abs(other.y - curGroundY) > 2.2) continue;
        const obbCol = this.resolveVehicleObbVsVehicleObb(
          res.x,
          res.z,
          v.heading,
          vHalfW,
          vHalfL,
          other.x,
          other.z,
          other.heading,
          other.spec.width * 0.48,
          other.spec.length * 0.48,
        );
        if (obbCol.hit) {
          hitOtherCar = true;
          const massA = Math.max(120, spec.mass);
          const massB = Math.max(120, other.spec.mass);
          const totalMass = massA + massB;
          const shareA = massB / totalMass;
          const shareB = massA / totalMass;
          const impactSpd = Math.abs(v.speed);

          res.x += obbCol.pushX * Math.max(0.18, shareA);
          res.z += obbCol.pushZ * Math.max(0.18, shareA);
          const otherCol = this.resolveVehicleObbVsColliders(
            other.x - obbCol.pushX * Math.max(0.25, shareB * 1.15),
            other.z - obbCol.pushZ * Math.max(0.25, shareB * 1.15),
            other.heading,
            other.spec.width * 0.48,
            other.spec.length * 0.48,
            this.world.colliders,
            true,
            other.y,
          );
          other.x = otherCol.x;
          other.z = otherCol.z;
          const relVx = Math.sin(v.heading) * v.speed;
          const relVz = Math.cos(v.heading) * v.speed;
          other.vx += relVx * shareB * 0.85;
          other.vz += relVz * shareB * 0.85;
          other.speed = THREE.MathUtils.clamp(
            other.speed * 0.35 + (relVx * Math.sin(other.heading) + relVz * Math.cos(other.heading)) * shareB * 0.8,
            -22,
            26,
          );
          other.suspVy -= Math.min(4.2, impactSpd * shareB * 0.18);
          other.flipRoll += (Math.random() > 0.5 ? 1 : -1) * Math.min(0.65, impactSpd * shareB * 0.024);
          other.rig.group.position.set(other.x, other.y, other.z);

          if (spec.kind === 'monster_truck' && impactSpd > 6) {
            this.cameraShake = 0.48;
            gameAudio.playImpact(0.95);
            v.speed *= 0.92;
            this.spawnBurst(other.x, other.y + 0.9, other.z, 8, 0xfbbf24, 4.8);
            this.raiseWanted(1);
            this.damageVehicle(other, 165, true);
          } else if (impactSpd > 13.5) {
            this.cameraShake = 0.45;
            gameAudio.playImpact(0.8);
            this.spawnBurst(other.x, other.y + 0.8, other.z, 6, 0xfbbf24, 4.2);
            if (impactSpd > 14) {
              v.hoodPopped = Math.min(1, (v.hoodPopped ?? 0) + 0.75);
              other.hoodPopped = Math.min(1, (other.hoodPopped ?? 0) + 0.65);
              this.crashFlashAlpha = Math.max(this.crashFlashAlpha, Math.min(0.85, (impactSpd - 11) * 0.045));
              this.spawnBurst(
                res.x + Math.sin(v.heading) * vHalfL * 0.7,
                curGroundY + 1.05,
                res.z + Math.cos(v.heading) * vHalfL * 0.7,
                5,
                0x334155,
                2.6,
              );
            }
            if (spec.kind === 'rhino' || isFreight || isHarvester) {
              v.speed *= 0.94;
              this.raiseWanted(1);
              this.damageVehicle(other, 145, true);
            } else {
              v.speed *= THREE.MathUtils.clamp(0.88 - shareA * 0.55, 0.32, 0.92);
              this.raiseWanted(1);
              this.damageVehicle(other, Math.round(impactSpd * shareB * 1.9), true);
              this.damageVehicle(v, Math.round(impactSpd * shareA * 1.4 * (this.seatbeltOn ? 0.55 : 1.0)));
            }
            if ((isBike || isQuad || spec.kind === 'pizza_boy') && impactSpd > 19) {
              this.triggerBikeEjection(v, impactSpd);
              return;
            }
            if (
              !isBike &&
              !isQuad &&
              spec.kind !== 'pizza_boy' &&
              spec.kind !== 'rhino' &&
              !isFreight &&
              !isJet &&
              !isSubmarine &&
              !this.seatbeltOn &&
              impactSpd > 25
            ) {
              this.triggerBikeEjection(v, impactSpd * 0.9);
              return;
            }
          } else {
            v.speed *= THREE.MathUtils.clamp(0.94 - shareA * 0.35, 0.55, 0.96);
          }
        }
      }
      if (hitOtherCar) {
        const postWall = this.resolveVehicleObbVsColliders(
          res.x,
          res.z,
          v.heading,
          vHalfW,
          vHalfL,
          this.world.colliders,
          true,
          curGroundY,
        );
        res.x = postWall.x;
        res.z = postWall.z;
      }
      if (isHarvester && v.rig.mainRotor) {
        v.rig.mainRotor.rotation.x += dt * (2.5 + Math.abs(v.speed) * 0.45);
        if (Math.abs(v.speed) > 4 && Math.random() < 0.35) {
          this.spawnBurst(v.x + Math.sin(v.heading) * 3.1, v.y + 0.6, v.z + Math.cos(v.heading) * 3.1, 1, 0xfacc15, 2.4);
        }
      }
      if (isBmx && Math.abs(v.speed) > 3) {
        if (this.fat > 0) {
          this.fat = Math.max(0, this.fat - dt * 1.1);
          if (this.frameCounter % 30 === 0) this.applyBodyMorph();
        }
        this.stamina = Math.max(20, this.stamina - dt * 2.2);
      }

      if (spec.kind === 'rhino' && v.rig.mainRotor) {
        const aimWorldYaw = Math.atan2(_camTarget.x - this.camera.position.x, _camTarget.z - this.camera.position.z);
        let targetLocal = aimWorldYaw - v.heading;
        while (targetLocal > Math.PI) targetLocal -= Math.PI * 2;
        while (targetLocal < -Math.PI) targetLocal += Math.PI * 2;
        let curTurret = v.rig.mainRotor.rotation.y;
        let tDiff = targetLocal - curTurret;
        while (tDiff > Math.PI) tDiff -= Math.PI * 2;
        while (tDiff < -Math.PI) tDiff += Math.PI * 2;
        v.rig.mainRotor.rotation.y = curTurret + tDiff * (1 - Math.exp(-5 * dt));
      }

      v.x = res.x;
      v.z = res.z;
      const nextGroundY = this.world.getSurfaceHeight(v.x, v.z);
      if (curGroundY > 0.55 && nextGroundY < curGroundY - 0.45 && Math.abs(v.speed) > 10 && v.vy <= 0.1) {
        v.vy = Math.min(13.5, Math.abs(v.speed) * 0.36);
        this.spawnBurst(v.x, curGroundY + 0.2, v.z, 10, 0x22d3ee, 5.2);
        const rampIdx = this.world.stuntRamps.findIndex((sr) => Math.hypot(v.x - sr.x, v.z - sr.z) < 9.5);
        if (rampIdx >= 0) {
          this.activeStuntRampIdx = rampIdx;
          this.slowMoTimer = 1.65;
        }
      }
      if (v.y > nextGroundY || v.vy > 0) {
        v.vy -= 21 * dt;
        v.y += v.vy * dt;
        if (v.y <= nextGroundY) {
          v.y = nextGroundY;
          this.slowMoTimer = 0;
          if (this.vehicleAirTime > 0.54) {
            const ramp = this.activeStuntRampIdx >= 0 ? this.world.stuntRamps[this.activeStuntRampIdx] : null;
            this.activeStuntRampIdx = -1;
            if (ramp && !ramp.completed) {
              ramp.completed = true;
              const doneStunts = this.world.stuntRamps.filter((r) => r.completed).length;
              this.careerStats.stuntsCleared = doneStunts;
              this.awardCash(1250, 'Stunt Bonus');
              this.respect += 150;
              this.cameraShake = Math.max(this.cameraShake, 0.45);
              gameAudio.playMissionComplete();
              this.spawnBurst(v.x, nextGroundY + 0.4, v.z, 20, 0xfacc15, 7.0);
              this.pushSocialPost(
                this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
                this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
                `Cleared ${ramp.name} airborne in a ${spec.name}! (${doneStunts}/${this.world.stuntRamps.length})`,
                'UNIQUE STUNT',
                340,
              );
              this.showBanner(
                `UNIQUE STUNT BONUS (${doneStunts}/${this.world.stuntRamps.length})`,
                `${ramp.name} · +$1,250 · +150 Respect!`,
                'neon',
              );
              this.saveCareer();
              this.checkAchievements();
            } else {
              const bonus = Math.min(950, 250 + Math.round(this.vehicleAirTime * 320));
              const rep = Math.min(120, 45 + Math.round(this.vehicleAirTime * 45));
              this.cash += bonus;
              this.respect += rep;
              this.cameraShake = Math.max(this.cameraShake, 0.38);
              gameAudio.playCheckpoint();
              this.spawnBurst(v.x, nextGroundY + 0.3, v.z, 14, 0xfacc15, 6.2);
              this.showBanner(
                'STUNT JUMP COMPLETED!',
                `Airtime ${this.vehicleAirTime.toFixed(1)}s · +$${bonus} · +${rep} Respect`,
                'neon',
              );
            }
            v.suspVy = Math.max(-4.8, v.vy * 0.28);
          } else if (v.vy < -5) {
            v.suspVy = Math.max(-3.6, v.vy * 0.25);
            this.cameraShake = Math.max(this.cameraShake, 0.18);
            this.spawnBurst(v.x, nextGroundY + 0.2, v.z, 6, 0xe2e8f0, 3.2);
          }
          this.activeStuntRampIdx = -1;
          v.vy = 0;
          this.vehicleAirTime = 0;
        } else if (v.y > nextGroundY + 0.35) {
          this.vehicleAirTime += dt;
        }
      } else {
        v.y = nextGroundY;
        v.vy = 0;
        this.vehicleAirTime = 0;
      }
      if (this.isWaterAt(v.x, v.z) && v.y <= 0.08 && !isFreight) {
        const sinkRate = spec.kind === 'thar_4x4' || spec.kind === 'monster_truck' ? 0.16 : 0.34;
        v.waterSinkProgress = Math.min(1, v.waterSinkProgress + dt * sinkRate);
        v.speed *= Math.exp(-3.6 * dt);
        v.vx *= Math.exp(-3.6 * dt);
        v.vz *= Math.exp(-3.6 * dt);
        if (Math.random() < 0.55) {
          this.spawnBurst(v.x + (Math.random() - 0.5) * 1.2, 0.12, v.z + (Math.random() - 0.5) * 1.2, 1, 0xe0f2fe, 2.2);
        }
        v.y = -v.waterSinkProgress * 1.65;
        if (v.waterSinkProgress >= 0.78) {
          v.hp = Math.min(v.hp, 15);
          this.toggleEnterExitVehicle();
          this.showBanner('VEHICLE FLOODED & SUNK!', 'Engine drowned in deep water — swimming to shore!', 'alert');
          return;
        }
      } else {
        v.waterSinkProgress = Math.max(0, v.waterSinkProgress - dt * 0.5);
      }

      v.rig.shadow.position.y = nextGroundY + 0.03 - v.y;
      if (this.payNSprayCooldown <= 0 && Math.hypot(v.x - 50, v.z - 38) < 4.5) {
        this.triggerPayNSpray(v);
      }
      if (
        this.spotCooldown <= 0 &&
        Math.hypot(v.x - -92.5, v.z - -64) < 5.5 &&
        this.importExportTargets.includes(v.spec.kind) &&
        !this.importExportDelivered.includes(v.spec.kind)
      ) {
        this.spotCooldown = 2.0;
        this.deliverImportExportVehicle(v);
      }
    }

    this.playerX = v.x;
    this.playerZ = v.z;
    this.playerHeading = v.heading;

    const sinH = Math.sin(v.heading);
    const cosH = Math.cos(v.heading);
    let wavePitch = 0;
    let waveRoll = 0;
    let slopePitch = 0;
    let slopeRoll = 0;

    if (isWaterCraft && !isSubmarine) {
      const halfL = Math.max(1.2, spec.length * 0.44);
      const halfW = Math.max(0.8, spec.width * 0.44);
      const wCenter = this.getOceanWaveAt(v.x, v.z);
      const wFwd = this.getOceanWaveAt(v.x + sinH * halfL, v.z + cosH * halfL);
      const wBack = this.getOceanWaveAt(v.x - sinH * halfL, v.z - cosH * halfL);
      const wLeft = this.getOceanWaveAt(v.x + cosH * halfW, v.z - sinH * halfW);
      const wRight = this.getOceanWaveAt(v.x - cosH * halfW, v.z + sinH * halfW);
      wavePitch = THREE.MathUtils.clamp(-Math.atan2(wFwd - wBack, halfL * 2), -0.22, 0.22);
      waveRoll = THREE.MathUtils.clamp(Math.atan2(wLeft - wRight, halfW * 2), -0.22, 0.22);
      v.y = -0.14 + wCenter;
    }

    const vehicleBaseY = isAirCraft
      ? v.y
      : isSubmarine
        ? v.y
        : isWaterCraft
          ? v.y
          : v.y;
    v.rig.group.position.set(v.x, vehicleBaseY, v.z);
    v.rig.group.rotation.y = v.heading;
    const isAirborne = !isAirCraft && !isWaterCraft && v.y > this.world.getSurfaceHeight(v.x, v.z) + 0.35;
    if (isAirborne && !this.wasVehicleAirborne && Math.abs(v.speed) > 28 && !isAirCraft) {
      this.slowMoTimer = Math.max(this.slowMoTimer, 0.85);
    }
    this.wasVehicleAirborne = isAirborne;

    if (!isAirCraft && !isWaterCraft && !isAirborne && v.waterSinkProgress <= 0.05) {
      const wheelBaseHalf = Math.max(1.0, spec.length * 0.42);
      const trackHalf = Math.max(0.65, spec.width * 0.42);
      const hFwd = this.world.getSurfaceHeight(v.x + sinH * wheelBaseHalf, v.z + cosH * wheelBaseHalf);
      const hBack = this.world.getSurfaceHeight(v.x - sinH * wheelBaseHalf, v.z - cosH * wheelBaseHalf);
      const hLeft = this.world.getSurfaceHeight(v.x + cosH * trackHalf, v.z - sinH * trackHalf);
      const hRight = this.world.getSurfaceHeight(v.x - cosH * trackHalf, v.z + sinH * trackHalf);
      slopePitch = THREE.MathUtils.clamp(-Math.atan2(hFwd - hBack, wheelBaseHalf * 2), -0.58, 0.58);
      slopeRoll = THREE.MathUtils.clamp(Math.atan2(hLeft - hRight, trackHalf * 2), -0.45, 0.45);
    }

    if (isAirborne && Math.abs(steerInput) > 0.4 && Math.abs(v.speed) > 16) {
      v.flipRoll += -steerInput * 1.45 * dt;
    } else {
      v.flipRoll *= Math.exp(-5.5 * dt);
      if (Math.abs(v.flipRoll) < 0.004) v.flipRoll = 0;
    }

    // GTA 6 4-Wheel Suspension Spring-Damper + Road Micro-Bump Physics
    if (!isAirCraft && !isWaterCraft && !isAirborne) {
      const roadMicroBump =
        Math.abs(v.speed) > 4 ? Math.sin(this.elapsed * (10 + Math.abs(v.speed) * 0.7)) * 0.012 : 0;
      const rideBias = v.suspensionMode === 'lowered' ? -0.11 : v.suspensionMode === 'lifted' ? 0.22 : 0;
      const suspAccel = -72 * (v.suspY - roadMicroBump) - 11.2 * v.suspVy;
      v.suspVy += suspAccel * dt;
      v.suspY = THREE.MathUtils.clamp(v.suspY + v.suspVy * dt, -0.18, 0.14);
      v.rig.bodyTilt.position.y = v.suspY + rideBias;
    } else {
      const rideBias = v.suspensionMode === 'lowered' ? -0.11 : v.suspensionMode === 'lifted' ? 0.22 : 0;
      v.suspY *= Math.exp(-8 * dt);
      v.suspVy *= Math.exp(-8 * dt);
      v.rig.bodyTilt.position.y = v.suspY + rideBias;
    }

    if (this.hydraulicTiltTimer > 0) {
      this.hydraulicTiltTimer = Math.max(0, this.hydraulicTiltTimer - dt);
    }
    const hydRoll =
      this.hydraulicTiltTimer > 0
        ? Math.sin((this.hydraulicTiltTimer / 0.45) * Math.PI * 2) * 0.11 * this.hydraulicTiltSide
        : 0;
    const hydPitch =
      this.hydraulicTiltTimer > 0
        ? Math.sin((this.hydraulicTiltTimer / 0.45) * Math.PI) * -0.09
        : 0;

    const targetRoll =
      (isAirCraft
        ? -steerInput * (isJet ? 0.42 : 0.24)
        : -steerInput * Math.min(isBike || isJetski || spec.kind === 'pizza_boy' ? 0.36 : 0.165, Math.abs(v.speed) * (isBike || isJetski || spec.kind === 'pizza_boy' ? 0.012 : 0.0052)) +
          (punctured ? Math.sin(this.elapsed * 26) * 0.05 : 0)) +
      hydRoll +
      waveRoll +
      slopeRoll +
      v.flipRoll;
    this.isWheelie = isWheelieBike && !isAirborne && shiftHeld && (accelInput > 0.25 || this.nitroActive) && v.speed > 5.5;
    this.isStoppie = isWheelieBike && !isAirborne && !this.isWheelie && rawBrake && rawSpace && v.speed > 10;
    if (this.isWheelie) {
      this.wheelieDuration += dt;
      v.rig.bodyTilt.position.y += 0.14;
      if (this.wheelieDuration > 1.1 && Math.random() < 0.28) {
        this.spawnBurst(v.x - sinH * 1.05, v.y + 0.14, v.z - cosH * 1.05, 1, 0xfacc15, 2.8);
      }
      if (this.wheelieDuration >= 2.5 && !this.wheelieRewarded) {
        this.wheelieRewarded = true;
        this.cash += 150;
        this.respect += 40;
        this.careerStats.stuntsCleared += 1;
        gameAudio.playStashPickup();
        this.showBanner('STUNT: WHEELIE MASTER!', 'Balanced for 2.5s+ · +$150 · +40 Respect!', 'sunset');
      }
    } else {
      this.wheelieDuration = 0;
      this.wheelieRewarded = false;
    }
    if (this.isStoppie) {
      v.rig.bodyTilt.position.y += 0.1;
    }
    const wheeliePitch = this.isWheelie
      ? -0.52
      : this.isStoppie
        ? 0.38
        : isWheelieBike && this.nitroActive && Math.abs(v.speed) > 10
          ? -0.24
          : 0;
    const brakeDive = !isAirCraft && !isWaterCraft && accelInput < -0.05 && v.speed > 2.5 ? 0.095 : 0;
    const sinkPitch = v.waterSinkProgress > 0 ? v.waterSinkProgress * 0.28 : 0;
    const targetPitch =
      (isHeli
        ? (v.speed / maxSpd) * 0.18 + accelInput * 0.08
        : isSeaplane || isJet
          ? THREE.MathUtils.clamp(-v.vy * 0.032, -0.35, 0.28)
          : isSubmarine
            ? THREE.MathUtils.clamp(-v.vy * 0.08, -0.28, 0.28)
            : isAirborne
              ? THREE.MathUtils.clamp(-v.vy * 0.036, -0.32, 0.26)
              : wheeliePitch !== 0
                ? wheeliePitch
                : -accelInput * (isWaterCraft ? 0.068 : 0.052) + brakeDive) +
      v.deformPitch +
      hydPitch +
      wavePitch +
      slopePitch +
      sinkPitch +
      (!isAirCraft && !isWaterCraft ? this.lastBumpPitch : 0);
    v.rig.bodyTilt.rotation.z += (targetRoll - v.rig.bodyTilt.rotation.z) * (1 - Math.exp(-10 * dt));
    v.rig.bodyTilt.rotation.x += (targetPitch - v.rig.bodyTilt.rotation.x) * (1 - Math.exp(-10 * dt));
    if (!isAirCraft && !isWaterCraft && Math.abs(this.lastBumpOffsetY) > 0.001) {
      v.rig.bodyTilt.position.y += this.lastBumpOffsetY * 0.45;
    }

    // Part 12: Active NOS / Turbo Nitro Exhaust Flames, Off-Road Dust Trails, Rain Tyre Spray & Boat Wake
    const flameHot =
      this.nitroActive ||
      this.isBurnout ||
      this.backfireTimer > 0 ||
      Math.abs(v.speed) > maxSpd * 0.72 ||
      (v.turbo && Math.abs(v.speed) > 16);
    if (v.rig.exhaustOuterMat) {
      v.rig.exhaustOuterMat.color.setHex(this.nitroActive ? 0x22d3ee : 0xf97316);
    }
    if (v.rig.exhaustFlames) {
      v.rig.exhaustFlames.visible = flameHot;
      if (flameHot) {
        const baseScale = this.nitroActive ? 1.65 : this.backfireTimer > 0 ? 1.45 : this.isBurnout ? 1.2 : 0.85;
        const pulse = baseScale + Math.sin(this.elapsed * 42) * 0.26;
        v.rig.exhaustFlames.scale.set(this.nitroActive ? 1.25 : 1, this.nitroActive ? 1.25 : 1, pulse);
      }
    }
    const rearX = v.x - Math.sin(v.heading) * (spec.length * 0.48);
    const rearZ = v.z - Math.cos(v.heading) * (spec.length * 0.48);
    if (this.nitroActive && Math.random() < 0.45 && !isAirCraft) {
      this.spawnBurst(rearX, v.y + 0.35, rearZ, 1, 0x38bdf8, 2.6);
    }
    if (isWaterCraft && !isSubmarine && Math.abs(v.speed) > 8 && Math.random() < 0.55) {
      this.spawnBurst(rearX, 0.15, rearZ, 2, 0xe0f2fe, 2.2);
    } else if (!isAirCraft && !isWaterCraft && !isAirborne && Math.abs(v.speed) > 9) {
      if (onDirtOrSand && Math.random() < 0.46) {
        this.spawnBurst(rearX, v.y + 0.18, rearZ, 2, 0xd6b07a, 2.4);
      } else if (this.weather !== 'clear' && Math.abs(v.speed) > 12 && Math.random() < 0.52) {
        this.spawnBurst(rearX, v.y + 0.22, rearZ, 2, 0xcbd5e1, 2.4);
      }
    }
    if (
      !isAirCraft &&
      !isWaterCraft &&
      !isAirborne &&
      (this.isBurnout || (rawSpace && Math.abs(v.speed) > 4.5) || (Math.abs(steerInput) > 0.55 && Math.abs(v.speed) > 14))
    ) {
      const rwOff = spec.width * 0.36;
      const cosR = Math.cos(v.heading);
      const sinR = Math.sin(v.heading);
      this.gta4World?.spawnSkidmark(rearX - cosR * rwOff, rearZ + sinR * rwOff, v.heading, 0.9 + Math.min(1.1, Math.abs(v.speed) * 0.04));
      this.gta4World?.spawnSkidmark(rearX + cosR * rwOff, rearZ - sinR * rwOff, v.heading, 0.9 + Math.min(1.1, Math.abs(v.speed) * 0.04));
    }
    if (!isAirCraft && !isWaterCraft && !isAirborne && Math.abs(v.speed) > 2.5) {
      const isCold = Boolean(this.stateWorlds?.active?.isCold);
      const onSoft = onDirtOrSand || this.stateWorlds?.active?.biome === 'rajasthan' || this.stateWorlds?.active?.biome === 'goa';
      const inRain = !this.stateWorlds?.active && this.weather !== 'clear';
      if (isCold || onSoft || inRain) {
        if (!v.wrecked) {
          v.dirtLevel = Math.min(1, (v.dirtLevel ?? 0) + dt * Math.min(0.055, Math.abs(v.speed) * 0.0024));
        }
        this.tireTrackTimer -= dt;
        if (this.tireTrackTimer <= 0) {
          this.tireTrackTimer = 0.065;
          const tint = isCold ? 0x94a3b8 : onSoft ? 0x6b4f35 : 0x1e293b;
          const trackHalfW = isBike || isBmx || spec.kind === 'pizza_boy' ? 0 : spec.width * 0.36;
          this.realismAnim.spawnTireTrack(v.x, v.y, v.z, v.heading, trackHalfW, spec.length * 0.34, tint);
        }
      }
    }
    if (v.hp < v.maxHp * 0.25 && Math.random() < 0.32) {
      this.spawnBurst(v.x + Math.sin(v.heading) * 1.2, v.y + 0.9, v.z + Math.cos(v.heading) * 1.2, 1, 0xfacc15, 3.0);
    }
    if (flameHot && (accelInput > 0.2 || this.nitroActive) && this.nitroWhooshCooldown <= 0 && !isAirCraft) {
      this.nitroWhooshCooldown = this.nitroActive ? 1.4 : 2.6;
      gameAudio.playNitroWhoosh();
    }

    // Keep protagonist seated visibly on Bike, Superbike, BMX, Quad Bike, Jetpack, Pizza Boy, Golf Caddy, Speedboat, Jet Ski, Airboat, Open-Top Convertible, or Helicopter Cockpit
    if (isBike || isQuad || isJetpack || (isWaterCraft && !isSubmarine) || isCabrio || isHeli || spec.kind === 'pizza_boy' || spec.kind === 'golf_caddy') {
      const rig = this.activeRig;
      rig.group.visible = this.cameraMode !== 'cockpit';
      if (isJetpack) {
        rig.group.position.set(v.x, vehicleBaseY + 0.08, v.z);
        rig.group.rotation.y = v.heading;
        rig.leftThigh.rotation.x = -0.18 + Math.sin(this.elapsed * 5) * 0.06;
        rig.rightThigh.rotation.x = 0.14 - Math.sin(this.elapsed * 5) * 0.06;
        rig.leftShin.rotation.x = 0.25;
        rig.rightShin.rotation.x = 0.25;
        rig.leftShoulder.rotation.x = -0.75;
        rig.rightShoulder.rotation.x = -0.75;
        rig.leftForearm.rotation.x = -0.55;
        rig.rightForearm.rotation.x = -0.55;
      } else {
        const fwdSeatOffset = isHeli ? 0.65 : isAirboat ? 0.25 : isCabrio ? -0.15 : isJetski ? -0.18 : spec.kind === 'golf_caddy' ? -0.12 : 0;
        const seatY = isHeli ? 0.88 : isAirboat ? 0.82 : spec.kind === 'golf_caddy' ? 0.48 : isCabrio ? 0.32 : isJetski ? 0.62 : isBoat ? 0.58 : isBmx ? 0.38 : isQuad ? 0.45 : 0.32;
        rig.group.position.set(
          v.x + Math.sin(v.heading) * fwdSeatOffset,
          vehicleBaseY + seatY,
          v.z + Math.cos(v.heading) * fwdSeatOffset,
        );
        rig.group.rotation.y = v.heading;
        const pedalOsc = isBmx && Math.abs(v.speed) > 0.6 ? Math.sin(this.elapsed * Math.abs(v.speed) * 1.4) * 0.45 : 0;
        rig.leftThigh.rotation.x = -0.82 + pedalOsc;
        rig.rightThigh.rotation.x = -0.82 - pedalOsc;
        rig.leftShin.rotation.x = 0.85;
        rig.rightShin.rotation.x = 0.85;
        // Steering wheel / handlebar hands follow steerAngle dynamically + bike body lean
        const steer = THREE.MathUtils.clamp(v.steerAngle * 1.45, -0.58, 0.58);
        rig.leftShoulder.rotation.set(-1.02 + steer * 0.32, 0.06, -steer * 0.14);
        rig.rightShoulder.rotation.set(-1.02 - steer * 0.32, -0.06, -steer * 0.14);
        rig.leftForearm.rotation.x = -0.35 - steer * 0.18;
        rig.rightForearm.rotation.x = -0.35 + steer * 0.18;
        rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, steer * 0.45, 10, dt);
        rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
          rig.bodyPivot.rotation.z,
          isBike ? targetRoll * 0.85 : targetRoll * 0.25,
          10,
          dt,
        );
        const riderLeanX = this.isWheelie ? -0.32 : this.isStoppie ? 0.28 : 0;
        rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, riderLeanX, 10, dt);
      }
      if (v.rig.steeringWheel) {
        v.rig.steeringWheel.rotation.z = -v.steerAngle * 2.6;
      }
    } else {
      this.realismAnim.applySeatedDriverPose(this.activeRig, v, dt, this.cameraMode === 'cockpit');
    }
    this.customGlb[this.protagonist]?.updatePose(dt, {
      moving: false,
      sprint: false,
      grounded: true,
      swimming: false,
      crouch: false,
      seated: true,
      speedFactor: 0,
      cycle: 0,
      elapsed: this.elapsed,
      weaponId: this.equippedWeapon,
      steerAngle: v.steerAngle,
      wetness: this.charWetness,
    });

    // Articulated Tractor Trolley & Truck Freight Trailer Kinematics
    if (this.attachedTrailer && this.attachedTrailer.attachedToVehicleId === v.id) {
      const tr = this.attachedTrailer;
      const towHitchX = v.x - Math.sin(v.heading) * (spec.length * 0.54);
      const towHitchZ = v.z - Math.cos(v.heading) * (spec.length * 0.54);
      let newHeading = Math.atan2(towHitchX - tr.x, towHitchZ - tr.z);
      let hDiff = newHeading - tr.heading;
      while (hDiff > Math.PI) hDiff -= Math.PI * 2;
      while (hDiff < -Math.PI) hDiff += Math.PI * 2;
      if (v.speed < -0.5) {
        newHeading = tr.heading + hDiff * 0.35;
      }
      tr.heading = newHeading;
      tr.x = towHitchX - Math.sin(tr.heading) * tr.rig.hitchPointLocalZ;
      tr.z = towHitchZ - Math.cos(tr.heading) * tr.rig.hitchPointLocalZ;
      tr.y = this.world.getSurfaceHeight(tr.x, tr.z);
      tr.rig.group.position.set(tr.x, tr.y, tr.z);
      tr.rig.group.rotation.y = tr.heading;
      for (const wg of tr.rig.wheels) {
        if (wg.children[0]) wg.children[0].rotation.x += (v.speed / 0.52) * dt;
      }
    }

    v.steerAngle += (steerInput * 0.42 - v.steerAngle) * (1 - Math.exp(-12 * dt));
    v.wheelSpin += (v.speed / 0.38) * dt;
    if (!this.isBurnout) this.rearWheelSpin = v.wheelSpin;
    v.rig.frontLeftWheel.rotation.y = v.steerAngle;
    v.rig.frontRightWheel.rotation.y = v.steerAngle;
    if (v.rig.frontLeftWheel.children[0]) v.rig.frontLeftWheel.children[0].rotation.x = v.wheelSpin;
    if (v.rig.frontRightWheel.children[0]) v.rig.frontRightWheel.children[0].rotation.x = v.wheelSpin;
    if (v.rig.rearLeftWheel.children[0]) v.rig.rearLeftWheel.children[0].rotation.x = this.rearWheelSpin;
    if (v.rig.rearRightWheel.children[0]) v.rig.rearRightWheel.children[0].rotation.x = this.rearWheelSpin;

    v.rig.taillightMat.emissiveIntensity = accelInput < -0.05 || handbrake ? 2.6 : 0.75;

    // Amber turn indicators, hazard flashers & white reverse lights
    const autoLeft = this.turnSignal === 'off' && steerInput > 0.62 && v.speed > 4.5;
    const autoRight = this.turnSignal === 'off' && steerInput < -0.62 && v.speed > 4.5;
    const anyBlink = this.turnSignal !== 'off' || autoLeft || autoRight;
    if (anyBlink) {
      this.blinkerTimer += dt;
      if (this.blinkerTimer >= 0.38) {
        this.blinkerTimer -= 0.38;
        this.blinkerOn = !this.blinkerOn;
        if (this.turnSignal !== 'off') gameAudio.playBlinkerTick(this.blinkerOn);
      }
    } else {
      this.blinkerTimer = 0;
      this.blinkerOn = false;
    }
    const leftLit = this.blinkerOn && (this.turnSignal === 'left' || this.turnSignal === 'hazard' || autoLeft);
    const rightLit = this.blinkerOn && (this.turnSignal === 'right' || this.turnSignal === 'hazard' || autoRight);
    if (v.rig.indicatorLeftMat) v.rig.indicatorLeftMat.emissiveIntensity = leftLit ? 2.9 : 0.05;
    if (v.rig.indicatorRightMat) v.rig.indicatorRightMat.emissiveIntensity = rightLit ? 2.9 : 0.05;
    const reversing = v.speed < -0.6 && !isAirCraft && !isWaterCraft;
    if (v.rig.reverseLightMat) v.rig.reverseLightMat.emissiveIntensity = reversing ? 2.7 : 0.05;
    if (reversing) {
      this.reverseBeepTimer -= dt;
      if (this.reverseBeepTimer <= 0) {
        this.reverseBeepTimer = 0.62;
        gameAudio.playReverseBeep();
      }
    } else {
      this.reverseBeepTimer = 0;
    }

    // Red-light e-challan camera check on main city intersections
    if (!this.stateWorlds?.active && v.y < 2.2 && !isAirCraft && !isWaterCraft && !v.isPatrol && Math.abs(v.speed) > 18 && this.echallanCooldown <= 0) {
      const sigT = this.elapsed % 16;
      const absCos = Math.abs(cosH);
      const absSin = Math.abs(sinH);
      for (let i = 0; i < this.world.trafficSignals.length; i++) {
        const sig = this.world.trafficSignals[i];
        const dx = v.x - sig.x;
        const dz = v.z - sig.z;
        if (dx * dx + dz * dz < 5.2 * 5.2) {
          const ranRed = (absCos > 0.72 && sigT >= 7.6) || (absSin > 0.72 && sigT > 0.4 && (sigT < 7.8 || sigT >= 15.6));
          if (ranRed) {
            this.echallanCooldown = 25;
            this.echallanFlashAlpha = 0.85;
            this.cash = Math.max(0, this.cash - 100);
            this.pushPopup('E-CHALLAN: -$100 (Red Light!)', 'alert');
            break;
          }
        }
      }
    }

    if (v.spec.kind === 'bmx') {
      gameAudio.updateDrivingAudio(false, 0, this.isDrifting);
    } else {
      gameAudio.updateDrivingAudio(
        true,
        this.isBurnout ? 0.92 : isAirCraft ? Math.max(0.45, Math.abs(v.speed) / maxSpd) : Math.abs(v.speed) / maxSpd,
        this.isDrifting || this.isBurnout,
      );
    }
  }

  private raiseWanted(amount: number): void {
    const prev = this.wantedStars;
    this.wantedStars = Math.min(6, this.wantedStars + amount);
    this.wantedCooldown = 14;
    if (prev === 0 && this.wantedStars > 0) {
      this.voiceAnnouncer?.announcePolice('dispatch');
    }
    if (prev < 4 && this.wantedStars >= 4) {
      this.showBanner(
        '4-STAR SWAT ENFORCER ALERT!',
        'Armored LCPD SWAT Vans & Tactical Squad deployed across Leonida!',
        'alert',
      );
    }
    if (prev < 6 && this.wantedStars === 6) {
      this.showBanner(
        '6-STAR MILITARY ALERT!',
        'National Guard & Army Rhino Tanks mobilized across Vice City!',
        'alert',
      );
    }
  }

  private updateWorldLodAndCulling(force = false): void {
    if (this.stateWorlds?.active) return;
    if (!force && this.frameCounter % 3 !== 0) return;
    const px = this.phase === 'title' ? 74 : this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.phase === 'title' ? -10 : this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const inInterior = this.activeInterior !== null;

    const cullable = this.world.cullableProps;
    for (let i = 0; i < cullable.length; i++) {
      const cp = cullable[i];
      if (inInterior) {
        cp.obj.visible = false;
      } else {
        const dx = cp.x - px;
        const dz = cp.z - pz;
        cp.obj.visible = dx * dx + dz * dz <= cp.maxDistSq;
      }
    }

    const dProps = this.world.destructibleProps;
    for (let i = 0; i < dProps.length; i++) {
      const prop = dProps[i];
      if (prop.kind === 'barrel' && !prop.intact) {
        prop.mesh.visible = false;
      } else if (inInterior) {
        prop.mesh.visible = false;
      } else {
        const dx = prop.x - px;
        const dz = prop.z - pz;
        prop.mesh.visible = dx * dx + dz * dz <= 185 * 185;
      }
    }

    const vehicles = this.world.vehicles;
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const dx = v.x - px;
      const dz = v.z - pz;
      const d2 = dx * dx + dz * dz;
      if (v === this.currentVehicle) {
        v.rig.group.visible = true;
      } else if (inInterior) {
        v.rig.group.visible = false;
      } else if (
        v.spec.kind === 'helicopter' ||
        v.spec.kind === 'fighter_jet' ||
        v.spec.kind === 'seaplane' ||
        (v.isPatrol && this.wantedStars > 0)
      ) {
        v.rig.group.visible = true;
      } else {
        v.rig.group.visible = d2 <= 225 * 225;
      }
      if (v.rig.group.visible) {
        const nearShadow = v === this.currentVehicle || d2 <= 65 * 65;
        if (v.rig.group.userData._nearShadow !== nearShadow) {
          v.rig.group.userData._nearShadow = nearShadow;
          v.rig.group.traverse((ch) => {
            if (ch instanceof THREE.Mesh && ch !== v.rig.shadow) {
              if (nearShadow && ch.userData._origCastShadow === undefined) {
                ch.userData._origCastShadow = ch.castShadow;
              }
              ch.castShadow = nearShadow ? Boolean(ch.userData._origCastShadow) : false;
            }
          });
        }
      }
    }

    const npcs = this.world.npcs;
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      const dx = npc.x - px;
      const dz = npc.z - pz;
      const d2 = dx * dx + dz * dz;
      if (inInterior) {
        npc.rig.group.visible = false;
      } else if (
        npc.missionEnemy ||
        (npc.role === 'police' && this.wantedStars > 0) ||
        this.boxingState?.npcId === npc.id
      ) {
        npc.rig.group.visible = true;
      } else {
        npc.rig.group.visible = d2 <= 145 * 145;
      }
      if (npc.rig.group.visible) {
        const nearShadow = d2 <= 45 * 45;
        if (npc.rig.group.userData._nearShadow !== nearShadow) {
          npc.rig.group.userData._nearShadow = nearShadow;
          npc.rig.group.traverse((ch) => {
            if (ch instanceof THREE.Mesh && ch !== npc.rig.shadow) {
              if (nearShadow && ch.userData._origCastShadow === undefined) {
                ch.userData._origCastShadow = ch.castShadow;
              }
              ch.castShadow = nearShadow ? Boolean(ch.userData._origCastShadow) : false;
            }
          });
        }
      }
    }
  }

  private updateTrafficAndPatrols(dt: number): void {
    this.curvedHighways?.setQueryY(0);
    const flash = Math.sin(this.elapsed * 14) > 0;
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;

    // Spawn backup police officers on 3-5 Stars & Army Soldiers at 6 Stars
    if (this.wantedStars >= 3 && this.extraPatrolTimer <= 0 && this.phase === 'playing') {
      const isArmy = this.wantedStars >= 6;
      const activeCops = this.world.npcs.filter((n) => n.role === 'police' && n.state !== 'downed').length;
      if (activeCops < this.wantedStars + 2) {
        const ang = Math.random() * Math.PI * 2;
        const onStarfish = px > 165;
        const sx = onStarfish
          ? THREE.MathUtils.clamp(px + Math.cos(ang) * 24, 182, 272)
          : THREE.MathUtils.clamp(px + Math.cos(ang) * 26, -90, 90);
        const sz = onStarfish
          ? THREE.MathUtils.clamp(pz + Math.sin(ang) * 24, -68, 68)
          : THREE.MathUtils.clamp(pz + Math.sin(ang) * 26, -90, 90);
        const rig = createNpcCharacter(
          isArmy ? 0x3f6212 : 0x1d4ed8,
          isArmy ? 0x365314 : 0x0f172a,
          0xb97d56,
          false,
          this.textures,
          'rifle',
          'police',
        );
        rig.group.position.set(sx, 0, sz);
        this.scene.add(rig.group);
        this.world.npcs.push({
          id: `${isArmy ? 'army' : 'swat'}_${Date.now()}`,
          role: 'police',
          archetype: 'police',
          rig,
          x: sx,
          z: sz,
          homeX: sx,
          homeZ: sz,
          heading: 0,
          lookYaw: 0,
          walkCycle: 0,
          speed: isArmy ? 3.25 : 3.0,
          hp: isArmy ? 145 : 110,
          maxHp: isArmy ? 145 : 110,
          state: 'fighting',
          reactionState: 'none',
          reactionTimer: 0,
          chatterCooldown: 4,
          weapon: 'rifle',
          downedTimer: 0,
          attackCooldown: isArmy ? 0.65 : 0.9,
          waypoints: [{ x: sx, z: sz }],
          wpIndex: 0,
          pauseTimer: 0,
        });
      }
      this.extraPatrolTimer = isArmy ? 5.0 : 7.5;
    }

    this.smokeSpawnTimer += dt;
    const emitSmoke = this.smokeSpawnTimer >= 0.11;
    if (emitSmoke) {
      this.smokeSpawnTimer = 0;
    }

    for (const v of this.world.vehicles) {
      if (v.wrecked) {
        if (emitSmoke && Math.random() < 0.6) {
          this.spawnBurst(v.x, v.y + 1.0, v.z, 1, 0x334155, 2.2);
        }
        v.wreckTimer -= dt;
        if (v.wreckTimer <= 0 && v !== this.currentVehicle) {
          v.wrecked = false;
          v.hp = v.maxHp;
          v.fuel = v.maxFuel;
          v.suspY = 0;
          v.suspVy = 0;
          v.deformPitch = 0;
          v.flipRoll = 0;
          v.waterSinkProgress = 0;
          v.headlightBroken = false;
          v.speed = 0;
          v.vx = 0;
          v.vz = 0;
          v.x = v.spawnX;
          v.z = v.spawnZ;
          v.y = this.world.getSurfaceHeight(v.spawnX, v.spawnZ);
          v.heading = v.spawnHeading;
          v.rig.paintMat.color.setHex(v.baseColor);
          v.modColorIndex = 0;
          v.turbo = false;
          v.neon = false;
          if (v.rig.neonStrip) v.rig.neonStrip.visible = false;
          if (v.trafficLaneAxis) v.isTraffic = true;
          v.rig.group.position.set(v.x, v.y, v.z);
          v.rig.group.rotation.y = v.heading;
          v.rig.bodyTilt.position.y = 0;
          v.rig.bodyTilt.rotation.set(0, 0, 0);
        }
        continue;
      }

      if (emitSmoke && v.hp < v.maxHp * 0.6) {
        const hx = v.x + Math.sin(v.heading) * 1.35;
        const hz = v.z + Math.cos(v.heading) * 1.35;
        const onFire = v.hp < v.maxHp * 0.32;
        this.spawnBurst(hx, v.y + 0.95, hz, 1, onFire ? 0xf97316 : 0x64748b, onFire ? 3.2 : 2.0);
        if (onFire) {
          this.spawnBurst(hx, v.y + 1.25, hz, 1, 0x334155, 2.5);
        }
      }

      if (v === this.currentVehicle) continue;

      if (v.spec.kind === 'helicopter') {
        const floorY = this.world.getSurfaceHeight(v.x, v.z);
        if (v.y > floorY + 0.01) {
          v.y = Math.max(floorY, v.y - 6.5 * dt);
          v.rig.group.position.y = v.y;
          v.rig.shadow.position.y = floorY + 0.03 - v.y;
        }
        if (v.rotorSpin > 0.05) {
          v.rotorSpin += dt * (v.y > floorY + 0.05 ? 10 : 3);
          if (v.y <= floorY + 0.05) v.rotorSpin *= Math.exp(-1.5 * dt);
          if (v.rig.mainRotor) v.rig.mainRotor.rotation.y = v.rotorSpin;
          if (v.rig.tailRotor) v.rig.tailRotor.rotation.x = v.rotorSpin * 1.6;
        }
      }

      if (v.isPatrol && v.rig.beaconLeftMat && v.rig.beaconRightMat) {
        const activeSiren = v.spec.kind === 'swat_van' ? this.wantedStars >= 4 : this.wantedStars > 0;
        if (activeSiren) {
          v.rig.beaconLeftMat.emissiveIntensity = flash ? 2.8 : 0.25;
          v.rig.beaconRightMat.emissiveIntensity = flash ? 0.25 : 2.8;
        } else {
          v.rig.beaconLeftMat.emissiveIntensity = 0.55;
          v.rig.beaconRightMat.emissiveIntensity = 0.55;
        }
      }

      const patrolActive =
        v.isPatrol &&
        this.phase === 'playing' &&
        !this.outcomeState &&
        (v.spec.kind === 'swat_van' ? this.wantedStars >= 4 : this.wantedStars > 0);
      if (patrolActive) {
        const dx = this.playerX - v.x;
        const dz = this.playerZ - v.z;
        const dist = Math.hypot(dx, dz);
        const targetH = Math.atan2(dx, dz);
        let diff = targetH - v.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        v.heading += diff * (1 - Math.exp(-3.5 * dt));
        const chaseSpeed = (v.spec.kind === 'swat_van' ? 15.5 : 14) + this.wantedStars * 2.4;
        const nx = v.x + Math.sin(v.heading) * chaseSpeed * dt;
        const nz = v.z + Math.cos(v.heading) * chaseSpeed * dt;
        const col = this.resolveVehicleObbVsColliders(
          nx,
          nz,
          v.heading,
          v.spec.width * 0.48,
          v.spec.length * 0.48,
          this.world.colliders,
          true,
          v.y,
        );
        v.x = col.x;
        v.z = col.z;
        if (this.currentVehicle && this.currentVehicle !== v && Math.abs(this.currentVehicle.y - v.y) < 2.2) {
          const pObb = this.resolveVehicleObbVsVehicleObb(
            v.x,
            v.z,
            v.heading,
            v.spec.width * 0.48,
            v.spec.length * 0.48,
            this.currentVehicle.x,
            this.currentVehicle.z,
            this.currentVehicle.heading,
            this.currentVehicle.spec.width * 0.48,
            this.currentVehicle.spec.length * 0.48,
          );
          if (pObb.hit) {
            const pCol = this.resolveVehicleObbVsColliders(
              v.x + pObb.pushX,
              v.z + pObb.pushZ,
              v.heading,
              v.spec.width * 0.48,
              v.spec.length * 0.48,
              this.world.colliders,
              true,
              v.y,
            );
            v.x = pCol.x;
            v.z = pCol.z;
          }
        }
        v.y = this.world.getSurfaceHeight(v.x, v.z);
        v.rig.group.position.set(v.x, v.y, v.z);
        v.rig.group.rotation.y = v.heading;
        v.wheelSpin += chaseSpeed * dt * 2.2;
        if (dist < (v.spec.kind === 'swat_van' ? 3.8 : 3.4) && !this.currentVehicle && !this.isRidingFerris && !this.isRidingMetro) {
          this.triggerOutcome(
            'busted',
            v.spec.kind === 'swat_van'
              ? 'LCPD SWAT Enforcer boxed you in ($500 Bail)'
              : 'State Patrol apprehended you ($500 Bail)',
          );
        }
        continue;
      }

      if ((v.isTraffic || v.isPatrol) && v.trafficLaneAxis && v.trafficDir) {
        const vdx = v.x - px;
        const vdz = v.z - pz;
        const vd2 = vdx * vdx + vdz * vdz;
        // Real-life traffic braking: obey Red/Amber traffic lights & vehicles/pedestrians ahead
        let blocked = false;
        const fwdX = Math.sin(v.heading);
        const fwdZ = Math.cos(v.heading);
        const dpLen = Math.sqrt(vd2);
        if (this.vipSirenOn && this.currentVehicle && dpLen < 22) {
          blocked = true;
        }
        if (dpLen < 7.5 && dpLen > 0.1 && ((-vdx) / dpLen) * fwdX + ((-vdz) / dpLen) * fwdZ > 0.72) {
          blocked = true;
        }
        // Check traffic signal stop line
        if (!blocked) {
          const sigT = this.elapsed % 16;
          const isNsGreen = sigT < 6.2;
          const isEwGreen = sigT >= 8.0 && sigT < 14.2;
          for (const sig of this.world.trafficSignals) {
            const dx = sig.x - v.x;
            const dz = sig.z - v.z;
            if (v.trafficLaneAxis === 'z' && Math.abs(v.x - sig.x) < 6.8) {
              const ahead = dz * v.trafficDir;
              if (ahead > 6.8 && ahead < 15.0 && !isNsGreen) {
                blocked = true;
                break;
              }
            } else if (v.trafficLaneAxis === 'x' && Math.abs(v.z - sig.z) < 6.8) {
              const ahead = dx * v.trafficDir;
              if (ahead > 6.8 && ahead < 15.0 && !isEwGreen) {
                blocked = true;
                break;
              }
            }
          }
        }
        if (!blocked && this.gta4World?.isRedSignalAhead(v.x, v.z, v.heading)) {
          blocked = true;
        }
        if (!blocked) {
          for (const other of this.world.vehicles) {
            if (other === v) continue;
            const ox = other.x - v.x;
            const oz = other.z - v.z;
            if (Math.abs(ox) > 8 || Math.abs(oz) > 8) continue;
            const od = Math.hypot(ox, oz);
            if (od < 7.8 && od > 0.1 && (ox / od) * fwdX + (oz / od) * fwdZ > 0.8) {
              blocked = true;
              break;
            }
          }
        }
        if (!blocked && vd2 < 140 * 140) {
          for (const npc of this.world.npcs) {
            if (npc.state === 'downed') continue;
            const nxNpc = npc.x - v.x;
            const nzNpc = npc.z - v.z;
            if (Math.abs(nxNpc) > 6 || Math.abs(nzNpc) > 6) continue;
            const nd = Math.hypot(nxNpc, nzNpc);
            if (nd < 5.8 && nd > 0.1 && (nxNpc / nd) * fwdX + (nzNpc / nd) * fwdZ > 0.85) {
              blocked = true;
              break;
            }
          }
        }

        // Smooth acceleration & braking momentum + horn-yield right-of-way
        const hornYield =
          this.lastHornTimer > 0 &&
          !v.isPatrol &&
          Math.hypot(v.x - this.lastHornX, v.z - this.lastHornZ) < 24;
        const targetCruise = blocked ? 0 : hornYield ? 3.4 : 9.8;
        const accelBlend = 1 - Math.exp((blocked ? -7.5 : -3.2) * dt);
        v.speed += (targetCruise - v.speed) * accelBlend;
        v.rig.taillightMat.emissiveIntensity = blocked || hornYield || v.speed < 2.5 ? 2.4 : 0.7;

        const minBound = v.trafficMin ?? -84;
        const maxBound = v.trafficMax ?? 84;
        let nextTx = v.x;
        let nextTz = v.z;
        if (v.trafficLaneAxis === 'z') {
          nextTz += v.speed * v.trafficDir * dt;
          if (nextTz > maxBound) nextTz = minBound;
          if (nextTz < minBound) nextTz = maxBound;
          v.heading = v.trafficDir > 0 ? 0 : Math.PI;
        } else {
          nextTx += v.speed * v.trafficDir * dt;
          if (nextTx > maxBound) nextTx = minBound;
          if (nextTx < minBound) nextTx = maxBound;
          v.heading = v.trafficDir > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        // Prevent AI traffic from clipping into player's vehicle when player stops across their lane
        if (this.currentVehicle && this.currentVehicle !== v && Math.abs(this.currentVehicle.y - v.y) < 2.2) {
          const obb = this.resolveVehicleObbVsVehicleObb(
            nextTx,
            nextTz,
            v.heading,
            v.spec.width * 0.48,
            v.spec.length * 0.48,
            this.currentVehicle.x,
            this.currentVehicle.z,
            this.currentVehicle.heading,
            this.currentVehicle.spec.width * 0.48,
            this.currentVehicle.spec.length * 0.48,
          );
          if (obb.hit) {
            nextTx += obb.pushX;
            nextTz += obb.pushZ;
            v.speed = 0;
          }
        }
        // Fallback traffic-vs-traffic OBB separation + gentle lane re-align
        for (const other of this.world.vehicles) {
          if (other === v || other === this.currentVehicle || Math.abs(other.x - nextTx) > 6 || Math.abs(other.z - nextTz) > 6) continue;
          if (Math.abs(other.y - v.y) > 2.2) continue;
          const tObb = this.resolveVehicleObbVsVehicleObb(
            nextTx,
            nextTz,
            v.heading,
            v.spec.width * 0.46,
            v.spec.length * 0.46,
            other.x,
            other.z,
            other.heading,
            other.spec.width * 0.46,
            other.spec.length * 0.46,
          );
          if (tObb.hit) {
            nextTx += tObb.pushX * 0.5;
            nextTz += tObb.pushZ * 0.5;
            v.speed *= 0.4;
          }
        }
        if (v.trafficLaneCoord !== undefined) {
          const yieldShift = hornYield ? (v.trafficDir > 0 ? 1.45 : -1.45) : 0;
          const align = 1 - Math.exp((hornYield ? -3.4 : -1.8) * dt);
          if (v.trafficLaneAxis === 'z') nextTx += (v.trafficLaneCoord + yieldShift - nextTx) * align;
          else nextTz += (v.trafficLaneCoord + yieldShift - nextTz) * align;
        }
        v.x = nextTx;
        v.z = nextTz;
        v.y = this.world.getSurfaceHeight(v.x, v.z);
        v.rig.group.position.set(v.x, v.y, v.z);
        v.rig.group.rotation.y = v.heading;
        if (vd2 <= 115 * 115) {
          v.wheelSpin += v.speed * dt * 2.4;
          if (v.rig.frontLeftWheel.children[0]) v.rig.frontLeftWheel.children[0].rotation.x = v.wheelSpin;
          if (v.rig.frontRightWheel.children[0]) v.rig.frontRightWheel.children[0].rotation.x = v.wheelSpin;
          if (v.rig.rearLeftWheel.children[0]) v.rig.rearLeftWheel.children[0].rotation.x = v.wheelSpin;
          if (v.rig.rearRightWheel.children[0]) v.rig.rearRightWheel.children[0].rotation.x = v.wheelSpin;
        }
      }
    }
  }

  private updatePoliceChopper(dt: number): void {
    const shouldChase = this.wantedStars >= 4 && this.phase === 'playing';
    if (!shouldChase) {
      if (this.chopperActive) {
        this.chopperActive = false;
        this.policeChopper.group.visible = false;
        this.chopperSpotlight.intensity = 0;
      }
      return;
    }

    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const groundY = this.world.getSurfaceHeight(px, pz);

    if (!this.chopperActive) {
      this.chopperActive = true;
      this.chopperX = px - 42;
      this.chopperZ = pz - 28;
      this.chopperY = groundY + 28;
      this.chopperFireTimer = 1.6;
      this.policeChopper.group.visible = true;
      this.showBanner('4-Star Heat · Air Patrol', 'Police Chopper deployed with overhead searchlight!', 'alert');
    }

    const orbitAngle = this.elapsed * 0.42;
    const targetX = px + Math.cos(orbitAngle) * 19;
    const targetZ = pz + Math.sin(orbitAngle) * 19;
    const targetY = groundY + 25 + Math.sin(this.elapsed * 1.1) * 1.6;
    const lerp = 1 - Math.exp(-2.2 * dt);
    this.chopperX += (targetX - this.chopperX) * lerp;
    this.chopperY += (targetY - this.chopperY) * lerp;
    this.chopperZ += (targetZ - this.chopperZ) * lerp;

    const aimHeading = Math.atan2(px - this.chopperX, pz - this.chopperZ);
    this.policeChopper.group.position.set(this.chopperX, this.chopperY, this.chopperZ);
    this.policeChopper.group.rotation.y = aimHeading;

    this.policeChopper.mainRotor.rotation.y += dt * 19;
    this.policeChopper.tailRotor.rotation.x += dt * 28;

    const strobe = Math.sin(this.elapsed * 16) > 0;
    this.policeChopper.beaconLeftMat.emissiveIntensity = strobe ? 3.2 : 0.2;
    this.policeChopper.beaconRightMat.emissiveIntensity = strobe ? 0.2 : 3.2;

    // Sweep searchlight cone and pooled SpotLight across player position
    const tod = this.getTimeOfDayBand();
    const isDarkSky = tod === 'night' || tod === 'dawn';
    this.chopperSpotlight.position.set(this.chopperX, this.chopperY - 1.1, this.chopperZ);
    this.chopperSpotlight.intensity = isDarkSky ? 24 : 9.5;
    this.policeChopper.beamMat.opacity = isDarkSky ? 0.34 : 0.14;
    const sweepX = px + Math.sin(this.elapsed * 2.1) * 3.4;
    const sweepZ = pz + Math.cos(this.elapsed * 1.7) * 3.4;
    this.policeChopper.beamGroup.lookAt(sweepX, groundY, sweepZ);
    this.chopperSpotlight.target.position.set(sweepX, groundY, sweepZ);

    // Periodic downward gunfire at 4-5 stars (paused indoors)
    this.chopperFireTimer -= dt;
    if (this.chopperFireTimer <= 0 && this.activeInterior === null) {
      this.chopperFireTimer = this.wantedStars >= 5 ? 0.85 : 1.25;
      const spreadX = px + (Math.random() - 0.5) * 2.4;
      const spreadZ = pz + (Math.random() - 0.5) * 2.4;
      const dx = spreadX - this.chopperX;
      const dy = groundY + 1.0 - (this.chopperY + 0.6);
      const dz = spreadZ - this.chopperZ;
      const dist = Math.hypot(dx, dy, dz) || 1;
      const bulletSpeed = 58;
      const vy = (dy / dist) * bulletSpeed;
      const shotHeading = Math.atan2(dx, dz);
      this.spawnBullet(this.chopperX, this.chopperY + 0.6, this.chopperZ, shotHeading, bulletSpeed, 14, false, 1.2, vy);
    }
  }

  private updateInteriors(dt: number): void {
    const interior = this.activeInterior;
    const pl0 = this.interiorPoolLights[0];
    const pl1 = this.interiorPoolLights[1];
    const pl2 = this.interiorPoolLights[2];

    if (!interior) {
      pl0.intensity = 0;
      pl1.intensity = 0;
      pl2.intensity = 0;
      return;
    }

    if (interior === 'malibu') {
      const club = this.world.malibuInterior;
      club.discoBall.rotation.y += dt * 1.45;
      const beat = (Math.sin(this.elapsed * 8.2) + 1) * 0.5;
      pl0.position.set(-5, -35.2, -3);
      pl0.color.setHex(0xf43f5e);
      pl0.distance = 26;
      pl0.intensity = 6.5 + beat * 5.5;
      pl1.position.set(5, -35.2, -3);
      pl1.color.setHex(0x22d3ee);
      pl1.distance = 26;
      pl1.intensity = 6.5 + (1 - beat) * 5.5;
      pl2.position.set(0, -34.5, 4);
      pl2.color.setHex(0xfde68a);
      pl2.distance = 26;
      pl2.intensity = 3.5;

      for (let i = 0; i < club.danceMats.length; i++) {
        club.danceMats[i].emissiveIntensity =
          0.32 + ((Math.sin(this.elapsed * 6.5 + i * 0.7) + 1) * 0.5) * 0.55;
      }
      for (let i = 0; i < club.dancers.length; i++) {
        const d = club.dancers[i];
        const groove = Math.sin(this.elapsed * 6.2 + i * 1.5);
        d.hipGroup.position.y = 0.9 + Math.abs(groove) * 0.08;
        d.leftShoulder.rotation.x = -0.75 + groove * 0.55;
        d.rightShoulder.rotation.x = -0.75 - groove * 0.55;
        d.leftForearm.rotation.x = -0.9;
        d.rightForearm.rotation.x = -0.9;
        d.headGroup.rotation.y = Math.sin(this.elapsed * 3.1 + i) * 0.28;
      }
    } else if (interior === 'bank') {
      const bank = this.world.bankInterior;
      const targetDoorAngle = this.heistCooldown > 0 ? -Math.PI * 0.65 : 0;
      this.vaultDoorAngle += (targetDoorAngle - this.vaultDoorAngle) * (1 - Math.exp(-3.4 * dt));
      bank.vaultDoorPivot.rotation.y = this.vaultDoorAngle;

      const alarmActive = this.heistCooldown > 0 && this.wantedStars > 0;
      const alarmFlash = alarmActive && Math.sin(this.elapsed * 14) > 0;
      bank.alarmBeaconMat.emissiveIntensity = alarmFlash ? 2.4 : 0.25;

      pl0.position.set(60, -34.2, -7.2);
      pl0.color.setHex(alarmFlash ? 0xef4444 : 0xe2e8f0);
      pl0.distance = 28;
      pl0.intensity = alarmFlash ? 14 : 4.2;
      pl1.position.set(54, -34.0, 2);
      pl1.color.setHex(0xf8fafc);
      pl1.distance = 28;
      pl1.intensity = 5.0;
      pl2.position.set(66, -34.0, 2);
      pl2.color.setHex(0xf8fafc);
      pl2.distance = 28;
      pl2.intensity = 5.0;
    } else if (interior === 'mansion') {
      this.world.mansionInterior.chandelierA.rotation.y += dt * 0.22;
      this.world.mansionInterior.chandelierB.rotation.y -= dt * 0.18;
      pl0.position.set(-60, -33.5, 0);
      pl0.color.setHex(0xfef08a);
      pl0.distance = 32;
      pl0.intensity = 7.2;
      pl1.position.set(-66, -34.0, 4);
      pl1.color.setHex(0xfde68a);
      pl1.distance = 28;
      pl1.intensity = 4.8;
      pl2.position.set(-54, -34.0, 4);
      pl2.color.setHex(0xfde68a);
      pl2.distance = 28;
      pl2.intensity = 4.8;
    } else if (interior === 'gator_bar') {
      pl0.position.set(120, -35.8, -2);
      pl0.color.setHex(0xf59e0b);
      pl0.distance = 24;
      pl0.intensity = 6.2;
      pl1.position.set(116, -36.2, 2);
      pl1.color.setHex(0x22c55e);
      pl1.distance = 20;
      pl1.intensity = 4.2;
      pl2.position.set(124, -36.2, 1);
      pl2.color.setHex(0xfbbf24);
      pl2.distance = 20;
      pl2.intensity = 3.8;
    } else if (interior === 'airport_terminal') {
      pl0.position.set(-120, -34.2, 0);
      pl0.color.setHex(0xe0f2fe);
      pl0.distance = 32;
      pl0.intensity = 7.5;
      pl1.position.set(-126, -34.8, 3);
      pl1.color.setHex(0xf8fafc);
      pl1.distance = 28;
      pl1.intensity = 5.0;
      pl2.position.set(-114, -34.8, 3);
      pl2.color.setHex(0xf8fafc);
      pl2.distance = 28;
      pl2.intensity = 5.0;
    } else {
      pl0.position.set(-180, -33.6, 0);
      pl0.color.setHex(0xf472b6);
      pl0.distance = 34;
      pl0.intensity = 6.5;
      pl1.position.set(-188, -34.2, 2);
      pl1.color.setHex(0x22d3ee);
      pl1.distance = 30;
      pl1.intensity = 5.5;
      pl2.position.set(-172, -34.2, 2);
      pl2.color.setHex(0xfef08a);
      pl2.distance = 30;
      pl2.intensity = 5.5;
    }
  }

  private updateDestructibleProps(dt: number): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const pMeleeActive = !this.currentVehicle && this.activeInterior === null && this.attackAnimTimer > 0.12;

    this.movingGroundVehicles.length = 0;
    if (this.activeInterior === null) {
      for (let i = 0; i < this.world.vehicles.length; i++) {
        const v = this.world.vehicles[i];
        if (!v.wrecked && v.spec.kind !== 'boat' && v.spec.kind !== 'helicopter' && v.y <= 1.2 && Math.abs(v.speed) >= 4.5) {
          this.movingGroundVehicles.push(v);
        }
      }
    }

    for (const prop of this.world.destructibleProps) {
      if (prop.intact) {
        if (this.activeInterior !== null) continue;
        const pdx = prop.x - px;
        const pdz = prop.z - pz;
        if (pdx * pdx + pdz * pdz > 145 * 145) continue;

        let hitterX = 0;
        let hitterZ = 0;
        let hitterVx = 0;
        let hitterVz = 0;
        let hitRad = 0;
        let hitTriggered = false;

        if (pMeleeActive) {
          const d = Math.hypot(px - prop.x, pz - prop.z);
          if (d < prop.radius + 1.65) {
            hitterX = px;
            hitterZ = pz;
            hitterVx = Math.sin(this.playerHeading) * 7.5;
            hitterVz = Math.cos(this.playerHeading) * 7.5;
            hitTriggered = true;
          }
        }

        if (!hitTriggered && this.movingGroundVehicles.length > 0) {
          for (let i = 0; i < this.movingGroundVehicles.length; i++) {
            const v = this.movingGroundVehicles[i];
            if (Math.abs(prop.x - v.x) > 4 || Math.abs(prop.z - v.z) > 4) continue;
            hitRad = prop.radius + (v.spec.kind === 'bike' ? 0.8 : 1.45);
            const dx = prop.x - v.x;
            const dz = prop.z - v.z;
            if (dx * dx + dz * dz < hitRad * hitRad) {
              hitterX = v.x;
              hitterZ = v.z;
              hitterVx = Math.sin(v.heading) * Math.abs(v.speed);
              hitterVz = Math.cos(v.heading) * Math.abs(v.speed);
              hitTriggered = true;
              if (v === this.currentVehicle) {
                this.cameraShake = Math.max(this.cameraShake, 0.16);
              }
              break;
            }
          }
        }

        if (hitTriggered) {
          this.shatterDestructibleProp(prop, hitterX, hitterZ, hitterVx, hitterVz, true);
        }
      } else {
        if (prop.sprayTimer > 0) {
          prop.sprayTimer -= dt;
          if (Math.random() < 0.7) {
            const p = this.particlePool[this.particleSpawnCursor];
            this.particleSpawnCursor = (this.particleSpawnCursor + 1) % this.particlePool.length;
            p.active = true;
            p.x = prop.x + (Math.random() - 0.5) * 0.25;
            p.y = 0.22;
            p.z = prop.z + (Math.random() - 0.5) * 0.25;
            p.vx = (Math.random() - 0.5) * 1.6;
            p.vy = 7.2 + Math.random() * 3.4;
            p.vz = (Math.random() - 0.5) * 1.6;
            p.life = 0;
            p.maxLife = 0.75 + Math.random() * 0.25;
            p.size = 0.44 + Math.random() * 0.28;
            p.color.setHex(Math.random() > 0.4 ? 0x7dd3fc : 0xe0f2fe);
          }
        }

        if (prop.mesh.position.y > 0.14 || prop.vy > 0) {
          prop.vy -= 18 * dt;
          prop.mesh.position.x += prop.vx * dt;
          prop.mesh.position.z += prop.vz * dt;
          prop.mesh.position.y = Math.max(0.14, prop.mesh.position.y + prop.vy * dt);
          prop.mesh.rotation.x += prop.spinX * dt;
          prop.mesh.rotation.z += prop.spinZ * dt;
          const damp = Math.exp(-3.8 * dt);
          prop.vx *= damp;
          prop.vz *= damp;
        } else {
          prop.vx *= Math.exp(-6 * dt);
          prop.vz *= Math.exp(-6 * dt);
          prop.mesh.position.x += prop.vx * dt;
          prop.mesh.position.z += prop.vz * dt;
        }

        prop.respawnTimer -= dt;
        if (prop.respawnTimer <= 0 && Math.hypot(px - prop.x, pz - prop.z) > 14) {
          prop.intact = true;
          prop.sprayTimer = 0;
          prop.vx = 0;
          prop.vy = 0;
          prop.vz = 0;
          prop.mesh.position.set(prop.x, prop.kind === 'bench' ? 0.04 : 0, prop.z);
          prop.mesh.rotation.set(0, prop.baseRotY, 0);
        }
      }
    }
  }

  private updateFerrisRide(dt: number): void {
    const theta = this.world.ferrisWheel.rotation.z;
    const gx = 130 + Math.cos(theta) * 10.5;
    const gy = 14.2 + Math.sin(theta) * 10.5 - 0.35;
    const gz = -22;
    this.playerX = gx;
    this.playerZ = gz;
    this.playerY = 0;
    this.playerHeading = -Math.PI / 2;
    const rig = this.activeRig;
    rig.group.visible = true;
    rig.shadow.visible = false;
    rig.group.position.set(gx, gy, gz);
    rig.group.rotation.y = this.playerHeading;
    rig.bodyPivot.rotation.set(0, 0, 0);
    rig.leftThigh.rotation.x = -0.78;
    rig.rightThigh.rotation.x = -0.78;
    rig.leftShin.rotation.x = 0.82;
    rig.rightShin.rotation.x = 0.82;
    rig.leftShoulder.rotation.x = -0.35;
    rig.rightShoulder.rotation.x = -0.35;
    rig.leftForearm.rotation.x = -0.25;
    rig.rightForearm.rotation.x = -0.25;

    this.stamina = Math.min(100, this.stamina + 14 * dt);
    const prevTimer = this.ferrisRideTimer;
    this.ferrisRideTimer += dt;
    if (Math.floor(this.ferrisRideTimer / 12) > Math.floor(prevTimer / 12)) {
      this.respect += 25;
      this.stamina = Math.min(100, this.stamina + 25);
      gameAudio.playStashPickup();
      this.showBanner('Skyline Ferris Loop!', '+25 Respect & +25 Stamina from Vice Bay view!', 'neon');
    }
  }

  private updateMetroRide(dt: number): void {
    const trainPos = this.world.metroTrain.position;
    this.playerX = trainPos.x;
    this.playerZ = trainPos.z;
    this.playerY = 0;
    this.playerHeading = this.world.metroTrain.rotation.y;
    const rig = this.activeRig;
    rig.group.visible = false;
    rig.shadow.visible = false;
    this.stamina = Math.min(100, this.stamina + 16 * dt);
    const prevTimer = this.metroRideTimer;
    this.metroRideTimer += dt;
    if (Math.floor(this.metroRideTimer / 14) > Math.floor(prevTimer / 14)) {
      this.respect += 15;
      gameAudio.playStashPickup();
      this.showBanner('Vice Elevated Metro Cruise', '+15 Respect · Skyline View · Press E or F to Hop Off', 'neon');
    }
  }

  private updatePoliceRoadblocks(dt: number): void {
    const deployActive = this.wantedStars >= 3 && this.activeInterior === null && this.phase === 'playing';
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const flash = Math.sin(this.elapsed * 16) > 0;

    if (!deployActive) {
      for (const rb of this.world.policeRoadblocks) {
        if (rb.active || rb.smashed) {
          rb.active = false;
          rb.smashed = false;
          rb.respawnTimer = 0;
          rb.rig.group.visible = false;
          for (const p of rb.pieces) {
            p.mesh.position.set(p.baseX, 0, 0);
            p.mesh.rotation.set(0, 0, 0);
            p.vx = 0;
            p.vy = 0;
            p.vz = 0;
          }
        }
      }
      return;
    }

    const sorted = [...this.world.policeRoadblocks].sort(
      (a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz),
    );
    const allowedIds = new Set(sorted.slice(0, 2).map((r) => r.id));

    for (const rb of this.world.policeRoadblocks) {
      const distPlayer = Math.hypot(rb.x - px, rb.z - pz);
      if (!rb.active) {
        if (allowedIds.has(rb.id) && distPlayer > 16) {
          rb.active = true;
          rb.smashed = false;
          rb.rig.group.visible = true;
          for (const p of rb.pieces) {
            p.mesh.position.set(p.baseX, 0, 0);
            p.mesh.rotation.set(0, 0, 0);
          }
        } else {
          continue;
        }
      } else if (!allowedIds.has(rb.id) && distPlayer > 85) {
        rb.active = false;
        rb.rig.group.visible = false;
        continue;
      }

      rb.rig.lightLeftMat.emissiveIntensity = flash ? 3.1 : 0.25;
      rb.rig.lightRightMat.emissiveIntensity = flash ? 0.25 : 3.1;
      rb.rig.spikeStrip.visible = rb.active && !rb.smashed;

      if (!rb.smashed) {
        const sx = rb.x + Math.sin(rb.rotY) * 2.35;
        const sz = rb.z + Math.cos(rb.rotY) * 2.35;
        const rbY = this.world.getSurfaceHeight(rb.x, rb.z);

        // Part 10: Check Player Tire Spike Strip Hit
        if (
          this.currentVehicle &&
          this.vehiclePuncturedTimer <= 0 &&
          this.currentVehicle.spec.kind !== 'boat' &&
          this.currentVehicle.spec.kind !== 'jetski' &&
          this.currentVehicle.spec.kind !== 'helicopter' &&
          this.currentVehicle.spec.kind !== 'seaplane' &&
          Math.abs(this.currentVehicle.y - rbY) < 1.4 &&
          Math.hypot(this.currentVehicle.x - sx, this.currentVehicle.z - sz) < 3.6
        ) {
          this.vehiclePuncturedTimer = 4.8;
          this.cameraShake = Math.max(this.cameraShake, 0.42);
          gameAudio.playSpikePop();
          this.spawnBurst(sx, rbY + 0.35, sz, 12, 0xfacc15, 5.2);
          this.damageVehicle(this.currentVehicle, 16);
          this.showBanner('Tires Punctured by Spike Strip!', 'Speed halved for 4.8s (or repair at Pay \'n\' Spray)!', 'alert');
        }

        for (const v of this.world.vehicles) {
          if (
            v.wrecked ||
            v.spec.kind === 'boat' ||
            v.spec.kind === 'jetski' ||
            v.spec.kind === 'helicopter' ||
            v.spec.kind === 'seaplane'
          ) {
            continue;
          }
          if (Math.abs(v.speed) < 4.5) continue;
          if (Math.abs(v.y - rbY) > 1.8) continue;
          if (Math.hypot(v.x - rb.x, v.z - rb.z) < 4.0) {
            rb.smashed = true;
            rb.respawnTimer = 22;
            const fwdX = Math.sin(v.heading);
            const fwdZ = Math.cos(v.heading);
            const impactSpeed = Math.max(8, Math.min(20, Math.abs(v.speed) * 0.72));
            for (const p of rb.pieces) {
              p.vx = fwdX * impactSpeed + (Math.random() - 0.5) * 7.5;
              p.vz = fwdZ * impactSpeed + (Math.random() - 0.5) * 7.5;
              p.vy = 4.2 + Math.random() * 3.4;
              p.spinX = (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 3);
              p.spinZ = (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 3);
            }
            gameAudio.playImpact(0.75);
            this.spawnBurst(rb.x, rbY + 0.9, rb.z, 14, 0xfacc15, 5.8);
            if (v === this.currentVehicle) {
              v.speed *= v.spec.kind === 'rhino' ? 0.98 : 0.84;
              this.cameraShake = Math.max(this.cameraShake, 0.35);
              this.respect += 35;
              this.showBanner('LCPD Roadblock Smashed!', '+35 Respect · Keep moving!', 'alert');
            }
            break;
          }
        }
      } else {
        for (const p of rb.pieces) {
          if (p.mesh.position.y > 0.05 || p.vy > 0) {
            p.vy -= 18 * dt;
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.z += p.vz * dt;
            p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
            p.mesh.rotation.x += p.spinX * dt;
            p.mesh.rotation.z += p.spinZ * dt;
            const damp = Math.exp(-3.4 * dt);
            p.vx *= damp;
            p.vz *= damp;
          }
        }
        rb.respawnTimer -= dt;
        if (rb.respawnTimer <= 0 && distPlayer > 22) {
          rb.smashed = false;
          for (const p of rb.pieces) {
            p.mesh.position.set(p.baseX, 0, 0);
            p.mesh.rotation.set(0, 0, 0);
            p.vx = 0;
            p.vy = 0;
            p.vz = 0;
          }
        }
      }
    }
  }

  private updateRaceRivals(dt: number): void {
    if (!this.activeRace) {
      for (const r of this.world.raceRivals) {
        if (r.rig.group.visible) r.rig.group.visible = false;
      }
      return;
    }

    const cps = this.world.raceCheckpoints;
    for (const r of this.world.raceRivals) {
      if (r.finished) {
        r.speed *= Math.exp(-3 * dt);
      } else {
        const cp = cps[r.checkpointIndex];
        const dx = cp.x - r.x;
        const dz = cp.z - r.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 6.4) {
          r.checkpointIndex += 1;
          if (r.checkpointIndex >= cps.length) {
            r.finished = true;
          }
        } else {
          const targetH = Math.atan2(dx, dz);
          let diff = targetH - r.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          r.heading += diff * (1 - Math.exp(-5.2 * dt));
          const cornerSlow = Math.abs(diff) > 0.55 ? 0.62 : 1.0;
          const desiredSpd = r.maxSpeed * cornerSlow;
          r.speed += (desiredSpd - r.speed) * (1 - Math.exp(-3.2 * dt));
        }
      }

      r.x += Math.sin(r.heading) * r.speed * dt;
      r.z += Math.cos(r.heading) * r.speed * dt;
      r.y = this.world.getSurfaceHeight(r.x, r.z);
      r.rig.group.position.set(r.x, r.y, r.z);
      r.rig.group.rotation.y = r.heading;
      r.wheelSpin += (r.speed / 0.38) * dt;
      if (r.rig.frontLeftWheel.children[0]) r.rig.frontLeftWheel.children[0].rotation.x = r.wheelSpin;
      if (r.rig.frontRightWheel.children[0]) r.rig.frontRightWheel.children[0].rotation.x = r.wheelSpin;
      if (r.rig.rearLeftWheel.children[0]) r.rig.rearLeftWheel.children[0].rotation.x = r.wheelSpin;
      if (r.rig.rearRightWheel.children[0]) r.rig.rearRightWheel.children[0].rotation.x = r.wheelSpin;
      if (r.rig.exhaustFlames) r.rig.exhaustFlames.visible = r.speed > r.maxSpeed * 0.68;
    }

    // Compute live player ranking among 4 racers
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const pCp = cps[this.activeRace.checkpoint] ?? cps[cps.length - 1];
    const pScore = this.activeRace.checkpoint * 10000 - Math.hypot(px - pCp.x, pz - pCp.z);
    let rank = 1;
    for (const r of this.world.raceRivals) {
      const rScore = r.finished
        ? cps.length * 10000 + 500
        : r.checkpointIndex * 10000 -
          Math.hypot(r.x - (cps[r.checkpointIndex]?.x ?? 0), r.z - (cps[r.checkpointIndex]?.z ?? 0));
      if (rScore > pScore) rank += 1;
    }
    this.activeRace.position = rank;
  }

  private updateCoastGuard(dt: number): void {
    const cg = this.world.coastGuardBoat;
    cg.phase += dt;
    const strobe = Math.sin(this.elapsed * 16) > 0;
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const chasingPlayer =
      this.wantedStars >= 2 &&
      this.phase === 'playing' &&
      this.activeInterior === null &&
      px > 105 &&
      px < 180;

    cg.leftLightMat.emissiveIntensity = chasingPlayer ? (strobe ? 3.2 : 0.25) : 0.7;
    cg.rightLightMat.emissiveIntensity = chasingPlayer ? (strobe ? 0.25 : 3.2) : 0.7;

    let targetX = 144 + Math.cos(cg.phase * 0.24) * 18;
    let targetZ = 4 + Math.sin(cg.phase * 0.32) * 28;
    let spd = 9.5;
    if (chasingPlayer) {
      targetX = THREE.MathUtils.clamp(px, 110, 170);
      targetZ = THREE.MathUtils.clamp(pz, -75, 75);
      spd = 17 + this.wantedStars * 2.1;
    }

    const dx = targetX - cg.x;
    const dz = targetZ - cg.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 1.5) {
      const targetH = Math.atan2(dx, dz);
      let diff = targetH - cg.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      cg.heading += diff * (1 - Math.exp(-3.4 * dt));
      cg.x = THREE.MathUtils.clamp(cg.x + Math.sin(cg.heading) * spd * dt, 108, 173);
      cg.z = THREE.MathUtils.clamp(cg.z + Math.cos(cg.heading) * spd * dt, -85, 85);
    }
    cg.group.position.set(cg.x, -0.12 + Math.sin(this.elapsed * 2.1) * 0.14, cg.z);
    cg.group.rotation.y = cg.heading;

    if (chasingPlayer && dist < 38) {
      cg.fireCooldown -= dt;
      if (cg.fireCooldown <= 0) {
        cg.fireCooldown = 1.55;
        const shotH = Math.atan2(px - cg.x, pz - cg.z) + (Math.random() - 0.5) * 0.12;
        this.spawnBullet(cg.x, 1.45, cg.z, shotH, 54, 9, false, 0.85);
      }
    }
  }

  private updateNpcs(dt: number): void {
    this.curvedHighways?.setQueryY(0);
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const playerSpeed = this.currentVehicle ? Math.abs(this.currentVehicle.speed) : 0;
    const aimFwdX = Math.sin(this.playerHeading);
    const aimFwdZ = Math.cos(this.playerHeading);
    const playerAimingGun =
      this.isAiming && !this.currentVehicle && !this.getWeaponSpec(this.equippedWeapon).isMelee;

    const idleChatterLines = [
      'Aaj Ocean Drive pe full vibe hai boss!',
      'Desi Mirchi FM suna kya? Mast beat baj rahi hai!',
      'Malibu Club ke bahar VIP line lagi hai.',
      'Bhai Vice City mein naya don kaun banega?',
      'Chai Tapri ki cutting chai try kar!',
    ];
    const filmingLines = [
      'YO! Recording this for Leonida Reels right now!',
      'Viral video ban gaya bhai! Crazy scene!',
      'No way, camera on! Look at this madness!',
    ];

    for (let npcIdx = 0; npcIdx < this.world.npcs.length; npcIdx++) {
      const npc = this.world.npcs[npcIdx];
      if (npc === this.carriedNpc) continue;
      const dxToPlayer = px - npc.x;
      const dzToPlayer = pz - npc.z;
      const distSqToPlayer = dxToPlayer * dxToPlayer + dzToPlayer * dzToPlayer;

      if (!npc.missionEnemy && npc.state !== 'downed' && npc.state !== 'fighting' && distSqToPlayer > 110 * 110) {
        continue;
      }
      const isStaggered =
        !npc.missionEnemy &&
        npc.state !== 'downed' &&
        npc.state !== 'fighting' &&
        distSqToPlayer > 55 * 55;
      if (isStaggered && (npcIdx + this.frameCounter) % 3 !== 0) {
        continue;
      }
      const stepDt = isStaggered ? dt * 3 : dt;

      // Smooth elastic recovery after hit
      const rec = 1 - Math.exp(-10 * stepDt);
      npc.rig.bodyPivot.scale.x += (1 - npc.rig.bodyPivot.scale.x) * rec;
      npc.rig.bodyPivot.scale.y += (1 - npc.rig.bodyPivot.scale.y) * rec;
      npc.rig.bodyPivot.scale.z += (1 - npc.rig.bodyPivot.scale.z) * rec;

      if (npc.chatterCooldown > 0) npc.chatterCooldown = Math.max(0, npc.chatterCooldown - stepDt);
      if (npc.reactionTimer > 0) {
        npc.reactionTimer = Math.max(0, npc.reactionTimer - stepDt);
        if (npc.reactionTimer <= 0) {
          npc.reactionState = 'none';
          if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;
        }
      }

      if (npc.state === 'downed') {
        if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;
        if (npc.rig.umbrellaGroup) npc.rig.umbrellaGroup.visible = false;
        if (npc.ragdollActive) {
          npc.ragdollVx = (npc.ragdollVx ?? 0) * Math.exp(-1.6 * stepDt);
          npc.ragdollVz = (npc.ragdollVz ?? 0) * Math.exp(-1.6 * stepDt);
          npc.ragdollVy = (npc.ragdollVy ?? 0) - 22 * stepDt;
          npc.x = THREE.MathUtils.clamp(npc.x + npc.ragdollVx * stepDt, -270, 290);
          npc.z = THREE.MathUtils.clamp(npc.z + npc.ragdollVz * stepDt, -210, 220);
          npc.ragdollY = (npc.ragdollY ?? 0.3) + npc.ragdollVy * stepDt;
          const groundY = this.world.getSurfaceHeight(npc.x, npc.z);
          if (npc.ragdollY <= groundY + 0.22) {
            npc.ragdollY = groundY + 0.22;
            if (Math.abs(npc.ragdollVy) > 3.2) {
              npc.ragdollVy = -npc.ragdollVy * 0.32;
              npc.ragdollVx *= 0.62;
              npc.ragdollVz *= 0.62;
              this.spawnBurst(npc.x, groundY + 0.2, npc.z, 4, 0xcbd5e1, 2.2);
            } else {
              npc.ragdollVy = 0;
              if (Math.hypot(npc.ragdollVx, npc.ragdollVz) < 0.45) {
                npc.ragdollActive = false;
                npc.rig.group.rotation.set(-Math.PI / 2, npc.heading, 0);
              }
            }
          }
          if (npc.ragdollActive) {
            npc.rig.group.rotation.x += (npc.ragdollSpinX ?? 8) * stepDt;
            npc.rig.group.rotation.z += (npc.ragdollSpinZ ?? 4) * stepDt;
          }
          npc.rig.group.position.set(npc.x, npc.ragdollY, npc.z);
        }
        npc.downedTimer -= stepDt;
        if (npc.downedTimer <= 0 && !npc.missionEnemy && !npc.isAlly) {
          npc.hp = npc.maxHp;
          npc.x = npc.homeX;
          npc.z = npc.homeZ;
          npc.state = 'walking';
          npc.reactionState = 'none';
          npc.ragdollActive = false;
          npc.rig.group.rotation.set(0, npc.heading, 0);
          npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
          npc.rig.shadow.visible = true;
        }
        continue;
      }

      if (npc.attackCooldown > 0) {
        npc.attackCooldown = Math.max(0, npc.attackCooldown - stepDt);
      }
      if (npc.rig.muzzleFlash && npc.attackCooldown < 0.55) {
        npc.rig.muzzleFlash.visible = false;
      }

      const distToPlayer = Math.sqrt(distSqToPlayer);

      if (npc.isAlly) {
        let hostile: WorldNpc | null = null;
        let bestH = 28;
        for (const cand of this.world.npcs) {
          if (cand.isAlly || cand.state === 'downed') continue;
          if (cand.role === 'gang' || cand.missionEnemy || (cand.role === 'police' && this.wantedStars > 0)) {
            const hd = Math.hypot(cand.x - npc.x, cand.z - npc.z);
            if (hd < bestH) {
              bestH = hd;
              hostile = cand;
            }
          }
        }
        if (hostile) {
          const hx = hostile.x - npc.x;
          const hz = hostile.z - npc.z;
          npc.heading = Math.atan2(hx, hz);
          if (bestH > 10) {
            const step = npc.speed * 1.3 * stepDt;
            const col = this.resolveCollisions(npc.x + (hx / bestH) * step, npc.z + (hz / bestH) * step, 0.55, this.world.colliders);
            npc.x = col.x;
            npc.z = col.z;
            npc.walkCycle += stepDt * 10;
            const s = Math.sin(npc.walkCycle);
            npc.rig.leftThigh.rotation.x = s * 0.55;
            npc.rig.rightThigh.rotation.x = -s * 0.55;
          }
          npc.rig.rightShoulder.rotation.set(-1.32, 0.08, 0);
          npc.rig.rightForearm.rotation.x = -0.24;
          if (npc.attackCooldown <= 0 && bestH < 28) {
            npc.attackCooldown = npc.weapon === 'smg' ? 0.35 : 0.72;
            if (npc.rig.muzzleFlash) npc.rig.muzzleFlash.visible = true;
            gameAudio.playGunshot(npc.weapon === 'smg' ? 'smg' : 'pistol');
            this.spawnBullet(npc.x + Math.sin(npc.heading) * 0.7, 1.35, npc.z + Math.cos(npc.heading) * 0.7, npc.heading, 58, 22, true, 0.65);
          }
        } else {
          if (distToPlayer > 28) {
            npc.x = THREE.MathUtils.clamp(px - Math.cos(this.playerHeading) * 2.5, -270, 290);
            npc.z = THREE.MathUtils.clamp(pz + Math.sin(this.playerHeading) * 2.5, -210, 220);
          } else if (distToPlayer > 3.2) {
            const step = (distToPlayer > 8 ? 8.2 : npc.speed * 1.2) * stepDt;
            const col = this.resolveCollisions(npc.x + (dxToPlayer / distToPlayer) * step, npc.z + (dzToPlayer / distToPlayer) * step, 0.55, this.world.colliders);
            npc.x = col.x;
            npc.z = col.z;
            npc.heading = Math.atan2(dxToPlayer, dzToPlayer);
            npc.walkCycle += stepDt * 10;
            const s = Math.sin(npc.walkCycle);
            npc.rig.leftThigh.rotation.x = s * 0.55;
            npc.rig.rightThigh.rotation.x = -s * 0.55;
            npc.rig.rightShoulder.rotation.set(-s * 0.35, 0, 0);
          } else {
            npc.rig.leftThigh.rotation.x = 0;
            npc.rig.rightThigh.rotation.x = 0;
            npc.rig.rightShoulder.rotation.set(0, 0, 0);
          }
        }
        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
        npc.rig.group.rotation.y = npc.heading;
        continue;
      }

      if (npc.stunnedTimer && npc.stunnedTimer > 0) {
        npc.stunnedTimer -= stepDt;
        npc.rig.group.rotation.x = -Math.PI / 2;
        npc.rig.group.rotation.z = Math.sin(this.elapsed * 32) * 0.06;
        if (Math.random() < 0.14) {
          this.spawnBurst(npc.x, 0.45, npc.z, 1, 0x38bdf8, 2.4);
        }
        if (npc.stunnedTimer <= 0) {
          npc.stunnedTimer = 0;
          npc.rig.group.rotation.set(0, npc.heading, 0);
          npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
        }
        continue;
      }

      if (!npc.missionEnemy && distToPlayer > 95) {
        continue;
      }

      // State transitions based on real-life threats & police response
      if (npc.role === 'police' && this.wantedStars > 0 && distToPlayer < 40 && this.phase === 'playing') {
        npc.state = 'fighting';
        npc.reactionState = 'none';
      } else if (npc.role === 'gang' && !npc.isAlly && (npc.missionEnemy || (this.gunfireAlertTimer > 0 && distToPlayer < 22))) {
        npc.state = 'fighting';
        npc.reactionState = 'none';
      } else if (npc.role === 'civilian' && this.gunfireAlertTimer > 0 && distToPlayer < 26) {
        // GTA 6 Signature: Influencers & Tourists pull out phones and film nearby chaos before running!
        if ((npc.archetype === 'influencer' || npc.archetype === 'tourist') && distToPlayer > 7.5) {
          if (npc.reactionState !== 'filming') {
            npc.reactionState = 'filming';
            npc.reactionTimer = 4.2;
            if (npc.chatterCooldown <= 0) {
              npc.chatterCooldown = 9;
              const line = filmingLines[Math.floor(Math.random() * filmingLines.length)];
              this.emitNpcChatter(
                npc.archetype === 'influencer' ? 'Vice Influencer' : 'Tourist',
                line,
              );
              this.pushSocialPost(
                npc.archetype === 'influencer' ? 'ViceInfluencer_Live' : 'LeonidaWitness',
                npc.archetype === 'influencer' ? '@vice_live' : '@tourist_cam',
                `${line} Chaos near ${this.world.getDistrictAt(npc.x, npc.z)}!`,
                'BREAKING REEL',
                85,
              );
            }
          }
        } else {
          npc.state = 'fleeing';
          npc.reactionState = 'none';
        }
      } else if (npc.state === 'fleeing' && this.gunfireAlertTimer <= 0 && distToPlayer > 28) {
        npc.state = 'walking';
      } else if (npc.role === 'police' && this.wantedStars === 0 && npc.state === 'fighting') {
        npc.state = 'walking';
      }

      // Check Hands-Up surrender if player aims a gun directly at civilian within 9.5m
      if (npc.role === 'civilian' && npc.state !== 'fleeing' && playerAimingGun && distToPlayer < 9.5) {
        const dot =
          ((-dxToPlayer / (distToPlayer || 1)) * aimFwdX) +
          ((-dzToPlayer / (distToPlayer || 1)) * aimFwdZ);
        if (dot > 0.65) {
          if (npc.reactionState !== 'hands_up' && npc.chatterCooldown <= 0) {
            npc.chatterCooldown = 8;
            this.emitNpcChatter('Citizen', 'Whoa! Hands up! Mat maaro bhai, take anything!');
          }
          npc.reactionState = 'hands_up';
          npc.reactionTimer = 1.6;
        }
      }

      // Civilians whip out glowing phones to film supercars cruising slowly or drifting nearby
      if (
        npc.role === 'civilian' &&
        npc.state === 'walking' &&
        npc.reactionState === 'none' &&
        this.currentVehicle &&
        distToPlayer < 14 &&
        Math.random() < 0.015
      ) {
        const ck = this.currentVehicle.spec.kind;
        const cSpd = Math.abs(this.currentVehicle.speed);
        const isShowCar = ck === 'pegassi' || ck === 'cheetah' || ck === 'convertible';
        if (this.isDrifting || (isShowCar && cSpd > 1.5 && cSpd < 16)) {
          npc.reactionState = 'filming';
          npc.reactionTimer = 3.8;
        }
      }

      // Passive Hinglish/Vice chatter when strolling close to lively NPCs
      if (
        npc.role === 'civilian' &&
        npc.reactionState === 'none' &&
        npc.state === 'walking' &&
        distToPlayer < 4.5 &&
        !this.currentVehicle &&
        this.npcChatterTimer <= 0 &&
        npc.chatterCooldown <= 0 &&
        Math.random() < 0.012
      ) {
        npc.chatterCooldown = 14;
        const speakerLabel =
          npc.archetype === 'influencer'
            ? 'Influencer'
            : npc.archetype === 'jogger'
              ? 'Beach Jogger'
              : npc.archetype === 'dancer'
                ? 'Club Dancer'
                : npc.archetype === 'shopper'
                  ? 'Chowk Shopper'
                  : 'Vice Local';
        this.emitNpcChatter(
          speakerLabel,
          idleChatterLines[Math.floor(Math.random() * idleChatterLines.length)],
        );
      }

      // Fighting Behavior (Gang & Police shoot or swing back!)
      if (npc.state === 'fighting' && this.phase === 'playing') {
        if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;
        if (npc.rig.umbrellaGroup) npc.rig.umbrellaGroup.visible = false;
        const targetHeading = Math.atan2(dxToPlayer, dzToPlayer);
        let diff = targetHeading - npc.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.heading += diff * (1 - Math.exp(-9 * dt));

        const preferredDist = npc.weapon === 'bat' || npc.weapon === 'fists' ? 1.8 : 13.5;
        let moving = false;
        if (distToPlayer > preferredDist) {
          const step = npc.speed * 1.45 * dt;
          const col = this.resolveCollisions(
            npc.x + (dxToPlayer / (distToPlayer || 1)) * step,
            npc.z + (dzToPlayer / (distToPlayer || 1)) * step,
            0.65,
            this.world.colliders,
          );
          npc.x = col.x;
          npc.z = col.z;
          for (const veh of this.world.vehicles) {
            if (Math.abs(veh.x - npc.x) > 7 || Math.abs(veh.z - npc.z) > 7) continue;
            const vc = this.resolveCircleVsVehicleObb(npc.x, npc.z, 0.52, veh.x, veh.z, veh.heading, veh.spec.width * 0.46, veh.spec.length * 0.46);
            if (vc.hit) {
              npc.x = vc.x;
              npc.z = vc.z;
            }
          }
          moving = true;
          npc.walkCycle += dt * 10;
        }

        if (moving) {
          const s = Math.sin(npc.walkCycle);
          npc.rig.leftThigh.rotation.x = s * 0.55;
          npc.rig.rightThigh.rotation.x = -s * 0.55;
          npc.rig.leftShin.rotation.x = Math.max(0, -s * 0.5);
          npc.rig.rightShin.rotation.x = Math.max(0, s * 0.5);
        }

        const npcTwoHanded = npc.weapon === 'rifle' || npc.weapon === 'shotgun' || npc.weapon === 'smg' || npc.weapon === 'sniper';
        npc.rig.rightShoulder.rotation.set(-1.32, 0.08, 0);
        npc.rig.rightForearm.rotation.x = -0.24;
        npc.rig.handGripPivot?.rotation.set(Math.PI / 2, 0, 0);
        if (npcTwoHanded) {
          npc.rig.leftShoulder.rotation.set(-1.1, 0.46, 0.2);
          npc.rig.leftForearm.rotation.x = -0.62;
        } else {
          npc.rig.leftShoulder.rotation.set(0, 0, 0);
          npc.rig.leftForearm.rotation.x = -0.25;
        }
        if (npc.attackCooldown <= 0 && distToPlayer < (npc.weapon === 'bat' ? 2.6 : 32)) {
          if (npc.weapon === 'bat' || npc.weapon === 'fists') {
            npc.attackCooldown = 1.05;
            gameAudio.playBatHit();
            this.damagePlayer(11);
          } else {
            npc.attackCooldown = npc.role === 'police' ? 0.95 : 1.15;
            if (npc.rig.muzzleFlash) npc.rig.muzzleFlash.visible = true;
            gameAudio.playGunshot('pistol');
            const aimJitter = (Math.random() - 0.5) * 0.12;
            this.spawnBullet(
              npc.x + Math.sin(npc.heading) * 0.7,
              1.35,
              npc.z + Math.cos(npc.heading) * 0.7,
              npc.heading + aimJitter,
              52,
              npc.role === 'police' ? 9 : 8,
              false,
              0.7,
            );
          }
        }

        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
        npc.rig.group.rotation.y = npc.heading;
        continue;
      }

      // GTA 6 Hands-Up Surrender Pose
      if (npc.reactionState === 'hands_up') {
        if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;
        npc.heading = Math.atan2(dxToPlayer, dzToPlayer);
        npc.rig.leftThigh.rotation.x = 0;
        npc.rig.rightThigh.rotation.x = 0;
        npc.rig.leftShin.rotation.x = 0;
        npc.rig.rightShin.rotation.x = 0;
        npc.rig.leftShoulder.rotation.set(-2.7, 0, 0.25);
        npc.rig.rightShoulder.rotation.set(-2.7, 0, -0.25);
        npc.rig.leftForearm.rotation.x = -0.35;
        npc.rig.rightForearm.rotation.x = -0.35;
        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
        npc.rig.group.rotation.y = npc.heading;
        continue;
      }

      // Startled Jump-Back Reaction (triggered by nearby car horn!)
      if (npc.reactionState === 'startled') {
        if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;
        npc.heading = Math.atan2(dxToPlayer, dzToPlayer);
        const hop = Math.sin(Math.min(1, npc.reactionTimer / 1.4) * Math.PI * 2);
        const hopY = Math.max(0, hop) * 0.24;
        if (npc.reactionTimer > 0.95) {
          const backX = -dxToPlayer / (distToPlayer || 1);
          const backZ = -dzToPlayer / (distToPlayer || 1);
          const sCol = this.resolveCollisions(npc.x + backX * 2.2 * dt, npc.z + backZ * 2.2 * dt, 0.58, this.world.colliders);
          npc.x = sCol.x;
          npc.z = sCol.z;
        }
        npc.rig.leftShoulder.rotation.set(-2.35, 0, -0.35);
        npc.rig.rightShoulder.rotation.set(-2.35, 0, 0.35);
        npc.rig.leftForearm.rotation.x = -0.55;
        npc.rig.rightForearm.rotation.x = -0.55;
        npc.rig.leftThigh.rotation.x = -hopY * 1.4;
        npc.rig.rightThigh.rotation.x = -hopY * 1.4;
        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z) + hopY, npc.z);
        npc.rig.group.rotation.y = npc.heading;
        continue;
      }

      // GTA 6 Influencer / Tourist Filming Pose (Phone out, pointing toward player/chaos!)
      if (npc.reactionState === 'filming') {
        if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = true;
        npc.heading = Math.atan2(dxToPlayer, dzToPlayer);
        npc.rig.leftThigh.rotation.x = 0;
        npc.rig.rightThigh.rotation.x = 0;
        npc.rig.leftShoulder.rotation.set(-0.2, 0, 0);
        npc.rig.rightShoulder.rotation.set(-1.35, -0.1, 0);
        npc.rig.rightForearm.rotation.x = -0.55;
        npc.rig.headGroup.rotation.y = Math.sin(this.elapsed * 3.5) * 0.12;
        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
        npc.rig.group.rotation.y = npc.heading;
        continue;
      }

      // Fleeing Behavior (Civilians sprint away from gunfire!)
      if (npc.state === 'fleeing') {
        if (npc.rig.phoneMesh) npc.rig.phoneMesh.visible = false;
        const awayX = npc.x - px;
        const awayZ = npc.z - pz;
        const awayDist = Math.hypot(awayX, awayZ) || 1;
        const nx = awayX / awayDist;
        const nz = awayZ / awayDist;
        const panicWeave = Math.sin(this.elapsed * 4.5 + npc.walkCycle * 0.35) * 0.42;
        const moveX = nx - nz * panicWeave;
        const moveZ = nz + nx * panicWeave;
        const col = this.resolveCollisions(
          npc.x + moveX * 6.4 * dt,
          npc.z + moveZ * 6.4 * dt,
          0.65,
          this.world.colliders,
        );
        npc.x = col.x;
        npc.z = col.z;
        for (const veh of this.world.vehicles) {
          if (Math.abs(veh.x - npc.x) > 7 || Math.abs(veh.z - npc.z) > 7) continue;
          const vc = this.resolveCircleVsVehicleObb(npc.x, npc.z, 0.52, veh.x, veh.z, veh.heading, veh.spec.width * 0.46, veh.spec.length * 0.46);
          if (vc.hit) {
            npc.x = vc.x;
            npc.z = vc.z;
          }
        }
        npc.heading = Math.atan2(awayX, awayZ);
        npc.walkCycle += dt * 14;
        const s = Math.sin(npc.walkCycle);
        npc.rig.leftThigh.rotation.x = s * 0.72;
        npc.rig.rightThigh.rotation.x = -s * 0.72;
        npc.rig.leftShin.rotation.x = Math.max(0, -s * 0.65);
        npc.rig.rightShin.rotation.x = Math.max(0, s * 0.65);
        npc.rig.leftShoulder.rotation.set(-2.2 + s * 0.25, 0, 0);
        npc.rig.rightShoulder.rotation.set(-2.2 - s * 0.25, 0, 0);
        npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
        npc.rig.group.rotation.y = npc.heading;
        continue;
      }

      // Normal Realistic Sidewalk Behaviour + Archetype Flavor + Smart Rain Umbrellas
      if (npc.waypoints.length < 2) continue;
      if (npc.rig.phoneMesh) {
        npc.rig.phoneMesh.visible = npc.archetype === 'influencer' && npc.pauseTimer > 0;
      }
      const carryUmbrella =
        npc.role === 'civilian' &&
        (this.weather === 'rain' || this.weather === 'storm') &&
        !(npc.archetype === 'influencer' && npc.pauseTimer > 0);
      if (npc.rig.umbrellaGroup) {
        npc.rig.umbrellaGroup.visible = carryUmbrella;
      }

      if (this.currentVehicle && playerSpeed > 3.2 && distToPlayer < 7.2) {
        const vehFwdX = Math.sin(this.currentVehicle.heading);
        const vehFwdZ = Math.cos(this.currentVehicle.heading);
        const toNpcX = npc.x - px;
        const toNpcZ = npc.z - pz;
        const forwardDot = (toNpcX / (distToPlayer || 1)) * vehFwdX + (toNpcZ / (distToPlayer || 1)) * vehFwdZ;
        if (forwardDot > 0.35) {
          const rightDot = toNpcX * vehFwdZ - toNpcZ * vehFwdX;
          const sideSign = rightDot >= 0 ? 1 : -1;
          const dodgeX = vehFwdZ * sideSign;
          const dodgeZ = -vehFwdX * sideSign;
          const dCol = this.resolveCollisions(
            npc.x + dodgeX * 4.4 * dt,
            npc.z + dodgeZ * 4.4 * dt,
            0.55,
            this.world.colliders,
          );
          npc.x = dCol.x;
          npc.z = dCol.z;
          npc.heading = Math.atan2(px - npc.x, pz - npc.z);
          npc.rig.leftShoulder.rotation.set(-2.1, 0, 0);
          npc.rig.rightShoulder.rotation.set(-2.1, 0, 0);
          npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
          npc.rig.group.rotation.y = npc.heading;
          continue;
        }
      }

      const sigT = this.elapsed % 16;
      const isNsGreen = sigT < 6.2;
      const isEwGreen = sigT >= 8.0 && sigT < 14.2;
      let waitingAtCrosswalk = false;
      for (const sig of this.world.trafficSignals) {
        const sdx = npc.x - sig.x;
        const sdz = npc.z - sig.z;
        if (Math.abs(sdx) < 9.5 && Math.abs(sdz) < 9.5) {
          const nearCurbNs = Math.abs(sdx) > 5.8 && Math.abs(sdx) < 8.4 && Math.abs(sdz) < 5.5;
          const nearCurbEw = Math.abs(sdz) > 5.8 && Math.abs(sdz) < 8.4 && Math.abs(sdx) < 5.5;
          if ((nearCurbNs && isNsGreen) || (nearCurbEw && isEwGreen)) {
            waitingAtCrosswalk = true;
            break;
          }
        }
      }

      if (waitingAtCrosswalk || (distToPlayer < 4.2 && (this.currentVehicle || playerSpeed > 1))) {
        npc.pauseTimer = Math.max(npc.pauseTimer, 0.45);
      }

      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= stepDt;
        const damp = 1 - Math.exp(-10 * stepDt);
        npc.rig.leftThigh.rotation.x *= 1 - damp;
        npc.rig.rightThigh.rotation.x *= 1 - damp;
        npc.rig.leftShin.rotation.x *= 1 - damp;
        npc.rig.rightShin.rotation.x *= 1 - damp;
        if (npc.archetype === 'dancer') {
          const groove = Math.sin(this.elapsed * 6.5 + npc.homeX);
          npc.rig.hipGroup.position.y = 0.88 + Math.abs(groove) * 0.045;
          npc.rig.hipGroup.rotation.y = groove * 0.25;
          npc.rig.leftShoulder.rotation.set(-0.9 + groove * 0.45, 0, -0.2);
          npc.rig.rightShoulder.rotation.set(-0.9 - groove * 0.45, 0, 0.2);
          npc.rig.leftForearm.rotation.x = -0.8;
          npc.rig.rightForearm.rotation.x = -0.8;
        } else if (npc.archetype === 'influencer') {
          // Casual selfie check while paused
          npc.rig.leftShoulder.rotation.set(0, 0, 0);
          npc.rig.rightShoulder.rotation.set(-1.3, -0.15, 0);
          npc.rig.rightForearm.rotation.x = -0.6;
        } else {
          npc.rig.leftShoulder.rotation.set(0, 0, 0);
          if (carryUmbrella) {
            npc.rig.rightShoulder.rotation.set(-0.78, 0, -0.08);
            npc.rig.rightForearm.rotation.x = -0.75;
          } else {
            npc.rig.rightShoulder.rotation.set(0, 0, 0);
          }
        }
        npc.rig.headGroup.rotation.y = Math.sin(this.elapsed * 2.1 + npc.homeX) * 0.48;
        continue;
      }

      const target = npc.waypoints[npc.wpIndex];
      const dx = target.x - npc.x;
      const dz = target.z - npc.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.85) {
        npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
        npc.pauseTimer =
          npc.archetype === 'jogger'
            ? 0.2
            : npc.archetype === 'dancer'
              ? 2.8 + Math.random() * 1.8
              : 0.8 + Math.random() * 1.6;
        continue;
      }

      const vx = (dx / dist) * npc.speed;
      const vz = (dz / dist) * npc.speed;
      const col = this.resolveCollisions(npc.x + vx * stepDt, npc.z + vz * stepDt, 0.58, this.world.colliders);
      npc.x = col.x;
      npc.z = col.z;
      let npcPushed = false;
      for (const veh of this.world.vehicles) {
        if (veh.spec.kind === 'boat' || veh.spec.kind === 'jetski' || veh.spec.kind === 'airboat' || veh.spec.kind === 'helicopter' || veh.spec.kind === 'seaplane') continue;
        if (Math.abs(veh.x - npc.x) > 8 || Math.abs(veh.z - npc.z) > 8) continue;
        const vCol = this.resolveCircleVsVehicleObb(
          npc.x,
          npc.z,
          0.52,
          veh.x,
          veh.z,
          veh.heading,
          veh.spec.width * 0.46,
          veh.spec.length * 0.46,
        );
        if (vCol.hit) {
          npc.x = vCol.x;
          npc.z = vCol.z;
          npcPushed = true;
        }
      }
      for (let j = npcIdx + 1; j < this.world.npcs.length; j++) {
        const other = this.world.npcs[j];
        if (other.state === 'downed' || other === this.carriedNpc) continue;
        const sdx = npc.x - other.x;
        const sdz = npc.z - other.z;
        if (Math.abs(sdx) > 0.86 || Math.abs(sdz) > 0.86) continue;
        const sd2 = sdx * sdx + sdz * sdz;
        if (sd2 > 0.0001 && sd2 < 0.86 * 0.86) {
          const sd = Math.sqrt(sd2);
          const halfPush = (0.86 - sd) * 0.5;
          npc.x += (sdx / sd) * halfPush;
          npc.z += (sdz / sd) * halfPush;
          other.x -= (sdx / sd) * halfPush;
          other.z -= (sdz / sd) * halfPush;
          npcPushed = true;
        }
      }
      if (npcPushed) {
        const finalNpc = this.resolveCollisions(npc.x, npc.z, 0.58, this.world.colliders);
        npc.x = finalNpc.x;
        npc.z = finalNpc.z;
      }

      const targetHeading = Math.atan2(dx, dz);
      let diff = targetHeading - npc.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      npc.heading += diff * (1 - Math.exp(-8 * stepDt));

      const isJogger = npc.archetype === 'jogger';
      npc.walkCycle += stepDt * npc.speed * (isJogger ? 2.9 : 3.4);
      const s = Math.sin(npc.walkCycle);
      const legAmp = isJogger ? 0.65 : 0.44;
      npc.rig.leftThigh.rotation.x = s * legAmp;
      npc.rig.rightThigh.rotation.x = -s * legAmp;
      npc.rig.leftShin.rotation.x = Math.max(0.05, -s * legAmp + 0.1);
      npc.rig.rightShin.rotation.x = Math.max(0.05, s * legAmp + 0.1);
      npc.rig.leftShoulder.rotation.set(-s * (isJogger ? 0.65 : 0.34), 0, 0);
      npc.rig.leftForearm.rotation.x = isJogger ? -1.15 : -0.25 - Math.max(0, -s * 0.25);
      if (carryUmbrella) {
        npc.rig.rightShoulder.rotation.set(-0.78, 0, -0.08);
        npc.rig.rightForearm.rotation.x = -0.75;
      } else {
        npc.rig.rightShoulder.rotation.set(s * (isJogger ? 0.65 : 0.34), 0, 0);
        npc.rig.rightForearm.rotation.x = isJogger ? -1.15 : -0.25 - Math.max(0, s * 0.25);
      }
      npc.rig.handGripPivot?.rotation.set(Math.PI * 0.36, 0.15, 0);
      npc.rig.hipGroup.rotation.y = s * 0.08;
      npc.rig.headGroup.rotation.y = Math.sin(this.elapsed * 0.9 + npc.homeZ) * 0.16;
      npc.rig.hipGroup.position.y = 0.9 + Math.abs(Math.cos(npc.walkCycle)) * (isJogger ? 0.045 : 0.025);

      npc.rig.group.position.set(npc.x, this.world.getSurfaceHeight(npc.x, npc.z), npc.z);
      npc.rig.group.rotation.y = npc.heading;
    }
  }

  private updateShopkeepers(dt: number): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const aimFwdX = Math.sin(this.playerHeading);
    const aimFwdZ = Math.cos(this.playerHeading);
    const aimingGun =
      this.phase === 'playing' &&
      !this.outcomeState &&
      !this.currentVehicle &&
      this.isAiming &&
      !this.getWeaponSpec(this.equippedWeapon).isMelee;
    let activeRobShopId: string | null = null;

    for (const sk of this.world.shopkeepers) {
      const dx = px - sk.x;
      const dz = pz - sk.z;
      const dist = Math.hypot(dx, dz);

      const targetHeading = dist < 9.5 ? Math.atan2(dx, dz) : sk.baseHeading;
      let diff = targetHeading - sk.rig.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      sk.rig.group.rotation.y += diff * (1 - Math.exp(-6 * dt));

      const idleSway = Math.sin(this.elapsed * 2.1 + sk.x) * 0.015;
      sk.rig.hipGroup.position.y = 0.9 + idleSway;

      const robbable =
        sk.spotId === 'spot_chai' ||
        sk.spotId === 'spot_kirana' ||
        sk.spotId === 'spot_dhaba' ||
        sk.spotId === 'spot_medical' ||
        sk.spotId === 'spot_garments';
      const skCooldown = this.storeRobCooldowns[sk.spotId] ?? 0;
      const aimDot = dist > 0.2 ? ((-dx / dist) * aimFwdX + (-dz / dist) * aimFwdZ) : 0;

      if (robbable && aimingGun && skCooldown <= 0 && dist < 8.5 && aimDot > 0.7) {
        activeRobShopId = sk.spotId;
        if (sk.handItem) sk.handItem.visible = false;
        sk.rig.leftShoulder.rotation.set(-2.65, 0, 0.25);
        sk.rig.rightShoulder.rotation.set(-2.65, 0, -0.25);
        sk.rig.leftForearm.rotation.x = -0.35;
        sk.rig.rightForearm.rotation.x = -0.35;
        const nextProg =
          this.robberyActive && this.robberyActive.spotId === sk.spotId
            ? this.robberyActive.progress + dt / 2.65
            : dt / 2.65;
        if (nextProg >= 1.0) {
          const payout = 1400 + Math.floor(Math.random() * 801);
          this.cash += payout;
          this.respect += 75;
          this.raiseWanted(2);
          this.storeRobCooldowns[sk.spotId] = 75;
          this.robberyActive = null;
          gameAudio.playCashRegister();
          this.spawnBurst(sk.x, 1.35, sk.z, 18, 0x22c55e, 5.2);
          this.pushSocialPost(
            'LeonidaDispatch',
            '@lcpd_alerts',
            `24/7 Hold-up reported at ${sk.name}! Armed suspect fled with $${payout.toLocaleString()}!`,
            'STORE ROBBERY',
            190,
          );
          this.showBanner(
            `${sk.name} HELD UP!`,
            `+$${payout.toLocaleString()} Register Cash · +75 Respect · 2-Star Police Alert!`,
            'alert',
          );
          this.emitHud();
        } else {
          this.robberyActive = { spotId: sk.spotId, shopName: sk.name, progress: nextProg };
        }
        continue;
      }

      if (sk.interactTimer > 0) {
        sk.interactTimer = Math.max(0, sk.interactTimer - dt);
        if (sk.spotId === 'spot_gym') {
          const cheer = Math.abs(Math.sin(this.elapsed * 6.5));
          sk.rig.leftShoulder.rotation.x = -0.6 - cheer * 1.4;
          sk.rig.rightShoulder.rotation.x = -0.6 - cheer * 1.4;
          sk.rig.leftForearm.rotation.x = -0.8;
          sk.rig.rightForearm.rotation.x = -0.8;
        } else {
          if (sk.handItem) sk.handItem.visible = true;
          const arc = Math.sin((sk.interactTimer / 1.5) * Math.PI);
          sk.rig.rightShoulder.rotation.x = -arc * 1.3;
          sk.rig.rightForearm.rotation.x = -0.25;
        }
      } else {
        if (sk.handItem) sk.handItem.visible = false;
        const damp = 1 - Math.exp(-8 * dt);
        sk.rig.leftShoulder.rotation.x *= 1 - damp;
        sk.rig.rightShoulder.rotation.x *= 1 - damp;
        sk.rig.leftForearm.rotation.x += (-0.18 - sk.rig.leftForearm.rotation.x) * damp;
        sk.rig.rightForearm.rotation.x += (-0.18 - sk.rig.rightForearm.rotation.x) * damp;
      }
    }

    if (!activeRobShopId && this.robberyActive) {
      this.robberyActive = null;
    }
  }

  private getRemainingMissionEnemies(): number {
    let count = 0;
    for (const npc of this.world.npcs) {
      if (npc.missionEnemy && npc.state !== 'downed') count += 1;
    }
    return count;
  }

  private completeSideJobSuccess(): void {
    if (!this.activeJob) return;
    const job = this.activeJob;
    let earned = job.rewardCash;
    let extraNote = '+75 Respect';
    if (job.kind === 'pizza' && this.currentVehicle?.spec.kind === 'pizza_boy') {
      earned += 450;
      extraNote = '+$450 Pizza Boy Speed Tip · +75 Respect';
    } else if (job.kind === 'kisan_harvest') {
      const trailerBonus = this.attachedTrailer ? Math.round(earned * 0.5) : 0;
      earned += trailerBonus;
      if (this.currentVehicle?.spec.kind === 'tractor') {
        earned += 700;
        extraNote = `+$700 Tractor Bonus${trailerBonus > 0 ? ` + $${trailerBonus} Trolley Hitch` : ''} · +110 Respect`;
      } else {
        extraNote = `Gaon Harvest Delivered${trailerBonus > 0 ? ` (+$${trailerBonus} Trailer Bonus)` : ''} · +110 Respect`;
      }
      this.respect += 35;
      this.unlockAchievement('gaon_kisan_job');
    } else if (job.kind === 'highway_cargo') {
      const trailerBonus = this.attachedTrailer ? Math.round(earned * 0.5) : 0;
      earned += trailerBonus;
      if (this.currentVehicle?.spec.kind === 'desi_truck') {
        earned += 900;
        extraNote = `+$900 Desi Truck Bonus${trailerBonus > 0 ? ` + $${trailerBonus} Trailer Hitch` : ''} · +140 Respect`;
      } else {
        extraNote = `Interstate Freight Delivered${trailerBonus > 0 ? ` (+$${trailerBonus} Trailer Bonus)` : ''} · +140 Respect`;
      }
      this.respect += 65;
      this.unlockAchievement('gaon_kisan_job');
    } else if (job.kind === 'paramedic') {
      if (this.maxHealth < 150) {
        this.maxHealth = Math.min(150, this.maxHealth + 25);
        this.health = this.maxHealth;
        extraNote = `Max Health permanently raised to ${this.maxHealth}!`;
      } else {
        this.health = this.maxHealth;
        extraNote = 'Full Medical Recovery + Bonus!';
      }
    }
    this.cash += earned;
    this.respect += 75;
    this.activeJob = null;
    this.world.jobBeaconGroup.visible = false;
    gameAudio.playMissionComplete();
    this.spawnBurst(this.playerX, 1.4, this.playerZ, 18, 0xfacc15, 5.6);
    this.showBanner(`${job.title} Complete!`, `+$${earned.toLocaleString()} · ${extraNote}`, 'sunset');
    this.saveCareer();
  }

  private updateObjectivesAndWanted(dt: number): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;

    // Collectible Jade Tiki Statues (Hidden Packages w/ Weapon Milestones!)
    for (const s of this.world.stashes) {
      if (s.collected) continue;
      if (Math.hypot(px - s.x, pz - s.z) < 3.2) {
        s.collected = true;
        s.mesh.visible = false;
        this.cash += 1200;
        this.respect += 80;
        const tikiTotal = this.world.stashes.filter((x) => x.collected).length;
        gameAudio.playStashPickup();
        this.spawnBurst(s.x, 1.5, s.z, 14, 0x10b981, 6.2);
        if (tikiTotal === 3 || tikiTotal === 6 || tikiTotal === 10) {
          const giftId: WeaponId = tikiTotal === 3 ? 'shotgun' : tikiTotal === 6 ? 'chainsaw' : 'minigun';
          const gw = this.weapons.find((x) => x.id === giftId);
          if (gw) {
            gw.unlocked = true;
            if (!gw.isMelee) gw.reserveAmmo += gw.maxMag * 2;
          }
          if (tikiTotal === 10) this.cash += 5000;
          this.showBanner(
            `Jade Tiki Milestone (${tikiTotal}/${this.world.stashes.length})!`,
            `Unlocked ${gw?.name ?? giftId.toUpperCase()} at Safehouse + +$1,200!`,
            'neon',
          );
          this.saveCareer();
        } else {
          this.showBanner(
            `Jade Tiki Collected (${tikiTotal}/${this.world.stashes.length})`,
            '+$1,200 · +80 Respect · Unlock Weapons at 3, 6 & 10!',
            'neon',
          );
        }
      }
    }

    // Sunken Shipwreck $5,000 Underwater Treasure Chest (142, 92)
    const chest = this.world.treasureChest;
    if (chest && !chest.collected) {
      chest.mesh.rotation.y += dt * 1.1;
      if (Math.hypot(px - chest.x, pz - chest.z) < 6.5) {
        const chestReward = 5000;
        chest.collected = true;
        chest.mesh.visible = false;
        this.cash += chestReward;
        this.respect += 300;
        this.pushSocialPost(
          this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
          this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
          `Dove past Vice Bay sharks and pulled $${chestReward.toLocaleString()} pirate gold from the sunken wreck!`,
          'DEEP SEA LOOT',
          340,
        );
        gameAudio.playMissionComplete();
        this.spawnBurst(chest.x, -3.2, chest.z, 24, 0xfacc15, 7.2);
        this.showBanner(
          'SUNKEN SHIPWRECK TREASURE FOUND!',
          `+$${chestReward.toLocaleString()} Pirate Gold & +300 Respect!`,
          'neon',
        );
        this.saveCareer();
      }
    }

    // Crimson Rampage Skull Pickups
    for (const rp of this.world.rampages) {
      if (rp.completed || rp.active || this.activeRampage) continue;
      if (Math.hypot(px - rp.x, pz - rp.z) < 3.2) {
        rp.active = true;
        rp.mesh.visible = false;
        const rw = this.weapons.find((x) => x.id === rp.weapon);
        if (rw) {
          rw.unlocked = true;
          if (!rw.isMelee) {
            rw.ammo = rw.maxMag;
            rw.reserveAmmo += rw.maxMag * 3;
          }
          this.selectWeapon(rp.weapon);
        }
        this.activeRampage = {
          id: rp.id,
          name: rp.name,
          weapon: rp.weapon,
          kills: 0,
          targetKills: rp.targetKills,
          timeLeft: 45,
        };
        gameAudio.playMissionStart();
        this.spawnBurst(rp.x, 1.4, rp.z, 18, 0xf43f5e, 6.0);
        this.showBanner(
          `RAMPAGE: ${rp.name}!`,
          `Drop ${rp.targetKills} targets in 45s using ${rw?.name ?? rp.weapon}! ($2,500 Reward)`,
          'alert',
        );
      }
    }

    if (this.activeRampage) {
      this.activeRampage.timeLeft -= dt;
      if (this.activeRampage.timeLeft <= 0) {
        const failed = this.world.rampages.find((r) => r.id === this.activeRampage?.id);
        if (failed) {
          failed.active = false;
          failed.mesh.visible = true;
        }
        this.showBanner('Rampage Failed!', 'Skull respawned on street — try again!', 'alert');
        this.activeRampage = null;
      }
    }

    // Collectible World Loot Drops (Weapons, Armor, Medkits, Ammo & Cash)
    for (const ld of this.world.lootDrops) {
      if (ld.collected) continue;
      if (Math.hypot(px - ld.x, pz - ld.z) < 2.2) {
        ld.collected = true;
        ld.mesh.visible = false;
        gameAudio.playStashPickup();
        if (ld.kind === 'cash') {
          this.cash += ld.amount;
          this.spawnBurst(ld.x, 0.9, ld.z, 10, 0x22c55e, 4.0);
          this.showBanner('Cash Picked Up', `+$${ld.amount}`, 'sunset');
        } else if (ld.kind === 'ammo') {
          for (const w of this.weapons) {
            if (!w.isMelee) w.reserveAmmo += ld.amount;
          }
          this.spawnBurst(ld.x, 0.9, ld.z, 10, 0xfacc15, 4.0);
          this.showBanner('Ammo Crate Collected', `+${ld.amount} rounds for all guns`, 'neon');
        } else if (ld.kind === 'medkit') {
          const item = this.inventory.find((i) => i.id === 'medkit');
          if (item) item.count += 1;
          this.health = Math.min(this.maxHealth, this.health + 25);
          this.spawnBurst(ld.x, 0.9, ld.z, 10, 0x38bdf8, 4.0);
          this.showBanner('Medkit Picked Up', '+25 HP & +1 Medkit in Bag', 'neon');
        } else if (ld.kind === 'vest') {
          this.armor = Math.min(100, this.armor + ld.amount);
          this.syncEquippedWeaponMesh();
          this.spawnBurst(ld.x, 0.9, ld.z, 10, 0x3b82f6, 4.0);
          this.showBanner('Armor Vest Picked Up', `+${ld.amount} Kevlar Armor`, 'neon');
        } else if (ld.kind === 'repair_nitro') {
          this.nitroFuel = 100;
          this.armor = Math.min(100, this.armor + 15);
          if (this.currentVehicle) {
            this.currentVehicle.hp = this.currentVehicle.maxHp;
            this.vehiclePuncturedTimer = 0;
          }
          this.spawnBurst(ld.x, 0.9, ld.z, 14, 0x22d3ee, 5.2);
          this.showBanner('Nitro + Repair Kit!', '100% NOS Refilled, Vehicle Repaired & +15 Armor!', 'neon');
        } else if (
          ld.kind === 'shotgun' ||
          ld.kind === 'rifle' ||
          ld.kind === 'katana' ||
          ld.kind === 'smg' ||
          ld.kind === 'sniper' ||
          ld.kind === 'rpg' ||
          ld.kind === 'grenade' ||
          ld.kind === 'chainsaw' ||
          ld.kind === 'minigun' ||
          ld.kind === 'katta' ||
          ld.kind === 'taser' ||
          ld.kind === 'flamethrower' ||
          ld.kind === 'stinger' ||
          ld.kind === 'sticky_c4' ||
          ld.kind === 'molotov'
        ) {
          const w = this.weapons.find((x) => x.id === ld.kind);
          if (w) {
            w.unlocked = true;
            if (!w.isMelee) {
              w.reserveAmmo += ld.amount;
              w.ammo = w.maxMag;
            }
            this.selectWeapon(ld.kind);
          }
          this.spawnBurst(ld.x, 0.9, ld.z, 14, 0xf43f5e, 5.0);
          this.showBanner(
            `${w ? w.name : ld.kind.toUpperCase()} Unlocked!`,
            w && w.isMelee ? 'Equipped weapon!' : `Equipped with full mag + ${ld.amount} reserve ammo`,
            'neon',
          );
        }
      }
    }

    if (this.wantedStars > 0) {
      this.wantedCooldown -= dt;
      if (this.wantedCooldown <= 0) {
        this.wantedStars = Math.max(0, this.wantedStars - 1);
        this.wantedCooldown = this.wantedStars > 0 ? 10 : 0;
      }
    }

    // 3-Wave San Andreas Gang Turf Capture & Passive Income
    let capturedCount = 0;
    for (const turf of this.world.turfs) {
      if (turf.captured) {
        capturedCount += 1;
        continue;
      }
      let turfEnemies = 0;
      for (const npc of this.world.npcs) {
        if (npc.role === 'gang' && !npc.isAlly && npc.state !== 'downed') {
          if (Math.hypot(npc.x - turf.x, npc.z - turf.z) <= turf.radius + 8) {
            turfEnemies += 1;
          }
        }
      }
      if (Math.hypot(px - turf.x, pz - turf.z) < turf.radius && turfEnemies === 0) {
        if (turf.wave < turf.maxWaves) {
          turf.wave += 1;
          const waveCount = 3 + turf.wave;
          for (let w = 0; w < waveCount; w++) {
            const ang = (w / waveCount) * Math.PI * 2 + 0.4;
            const ex = turf.x + Math.cos(ang) * (turf.radius * 0.72);
            const ez = turf.z + Math.sin(ang) * (turf.radius * 0.72);
            const wId: WeaponId = turf.wave >= 3 ? 'smg' : 'pistol';
            const rig = createNpcCharacter(0x9333ea, 0x111827, 0xb47b56, false, this.textures, wId, 'gang', 0x7e22ce);
            rig.group.position.set(ex, this.world.getSurfaceHeight(ex, ez), ez);
            this.scene.add(rig.group);
            this.world.npcs.push({
              id: `turf_wave_${turf.id}_${turf.wave}_${w}_${Date.now()}`,
              role: 'gang',
              archetype: 'gang',
              rig,
              x: ex,
              z: ez,
              homeX: ex,
              homeZ: ez,
              heading: Math.atan2(px - ex, pz - ez),
              lookYaw: 0,
              walkCycle: 0,
              speed: 3.3 + turf.wave * 0.25,
              hp: 75 + turf.wave * 20,
              maxHp: 75 + turf.wave * 20,
              state: 'fighting',
              reactionState: 'none',
              reactionTimer: 0,
              chatterCooldown: 5,
              weapon: wId,
              downedTimer: 0,
              attackCooldown: 0.65,
              missionEnemy: false,
              waypoints: [{ x: ex, z: ez }],
              wpIndex: 0,
              pauseTimer: 0,
            });
          }
          gameAudio.playMissionStart();
          this.spawnBurst(turf.x, 1.5, turf.z, 16, 0xa855f7, 5.5);
          this.showBanner(
            `${turf.name} · WAVE ${turf.wave}/${turf.maxWaves}!`,
            `${waveCount} Ballas/Rival Gangsters incoming! Defend the turf!`,
            'alert',
          );
        } else {
          turf.captured = true;
          turf.ringMat.color.setHex(0x10b981);
          this.cash += 2500;
          this.respect += 250;
          gameAudio.playMissionComplete();
          this.spawnBurst(turf.x, 1.5, turf.z, 20, 0x10b981, 6.0);
          this.showBanner(`${turf.name} Captured!`, '+$2,500 Bonus + $500 passive income every 25s', 'neon');
        }
      }
    }
    const ownedPropertiesCount = this.world.properties.filter((p) => p.owned).length;
    const propertyIncome = this.world.properties.reduce((sum, p) => sum + (p.owned ? p.incomePerCycle : 0), 0);
    const totalPassive = capturedCount * 500 + propertyIncome;
    if (totalPassive > 0) {
      this.turfIncomeTimer -= dt;
      if (this.turfIncomeTimer <= 0) {
        this.turfIncomeTimer = 25;
        this.pendingEmpireCash += totalPassive;
        this.showBanner(
          'Empire Vault Ready!',
          `+$${totalPassive.toLocaleString()} banked (${capturedCount} turfs · ${ownedPropertiesCount} businesses) — Collect in Phone!`,
          'sunset',
        );
      }
    }

    // Lowrider Hydraulics Contest Update
    if (this.lowriderBattle) {
      this.lowriderBattle.timeLeft -= dt;
      if (this.lowriderBattle.timeLeft <= 0) {
        const { score, targetScore, prize } = this.lowriderBattle;
        this.lowriderBattle = null;
        if (score >= targetScore) {
          this.cash += prize;
          this.respect += 160;
          this.unlockAchievement('lowrider_champ');
          gameAudio.playMissionComplete();
          this.showBanner('LOWRIDER BOUNCE KING!', `Score ${score}/${targetScore} · +$${prize} · +160 Respect!`, 'sunset');
          this.saveCareer();
        } else {
          this.showBanner('Hydraulics Battle Ended', `Scored ${score}/${targetScore} — hit W/A/S/D prompts faster next time!`, 'alert');
        }
      }
    }

    // Grove Street Basketball Update
    if (this.basketballState) {
      this.basketballState.meterPct += this.basketballState.meterDir * dt * 135;
      if (this.basketballState.meterPct >= 100) {
        this.basketballState.meterPct = 100;
        this.basketballState.meterDir = -1;
      } else if (this.basketballState.meterPct <= 0) {
        this.basketballState.meterPct = 0;
        this.basketballState.meterDir = 1;
      }
      if (Math.hypot(px - -139, pz - 102) > 12 || this.currentVehicle) {
        this.basketballState = null;
        this.showBanner('Left Basketball Court', 'Hoops round ended.', 'alert');
      }
    }

    // Night Stealth Burglary Update
    if (this.burglaryState) {
      this.burglaryState.timeLeft -= dt;
      const moveSpd = Math.hypot(this.playerVx, this.playerVz);
      if (this.currentVehicle || (moveSpd > 6.2 && !this.isCrouching)) {
        this.burglaryState.noisePct = Math.min(100, this.burglaryState.noisePct + dt * (this.currentVehicle ? 38 : 24));
      } else {
        this.burglaryState.noisePct = Math.max(0, this.burglaryState.noisePct - dt * 12);
      }
      for (const crate of this.world.burglaryCrates) {
        if (crate.collected) continue;
        crate.mesh.rotation.y += dt * 1.4;
        if (Math.hypot(px - crate.x, pz - crate.z) < 2.2) {
          crate.collected = true;
          crate.mesh.visible = false;
          this.burglaryState.cratesLeft -= 1;
          this.burglaryState.cashLooted += 350;
          this.cash += 350;
          gameAudio.playStashPickup();
          this.spawnBurst(crate.x, 1.0, crate.z, 12, 0xfacc15, 4.4);
          this.pushPopup(`Looted +$350 (${this.burglaryState.cratesLeft} crates left)`, 'gold');
        }
      }
      if (this.burglaryState.cratesLeft <= 0) {
        const bonus = 1800;
        this.cash += bonus;
        this.respect += 180;
        this.burglaryState = null;
        gameAudio.playMissionComplete();
        this.showBanner('SILENT BURGLARY CLEARED!', `All 5 crates looted quietly! +$1,800 Stealth Bonus · +180 Respect!`, 'neon');
        this.saveCareer();
      } else if (this.burglaryState.noisePct >= 100 || this.burglaryState.timeLeft <= 0) {
        const bustedNoise = this.burglaryState.noisePct >= 100;
        this.burglaryState = null;
        if (bustedNoise) this.raiseWanted(3);
        this.showBanner(
          bustedNoise ? 'ALARM TRIPPED!' : 'Burglary Time Up!',
          bustedNoise ? 'Too much noise — Police alerted (+3 Stars)!' : 'Escaped before sunrise!',
          'alert',
        );
      }
    }

    // Driving & Flight School Gates Update
    if (this.schoolState) {
      this.schoolState.timeLeft -= dt;
      const gates = this.schoolState.kind === 'driving' ? DRIVING_SCHOOL_GATES : FLIGHT_SCHOOL_GATES;
      const curGate = gates[this.schoolState.gateIndex];
      const pyAbs = this.currentVehicle ? this.currentVehicle.y : this.playerY;
      const hitDist = this.schoolState.kind === 'driving' ? 6.2 : 9.0;
      const heightOk = this.schoolState.kind === 'driving' || Math.abs(pyAbs - curGate.y) < 10.5;
      if (curGate && heightOk && Math.hypot(px - curGate.x, pz - curGate.z) < hitDist) {
        this.spawnBurst(curGate.x, curGate.y, curGate.z, 16, 0x22d3ee, 5.2);
        this.schoolState.gateIndex += 1;
        if (this.schoolState.gateIndex >= gates.length) {
          const left = this.schoolState.timeLeft;
          const kind = this.schoolState.kind;
          const medal: MissionMedal = left >= 28 ? 'gold' : left >= 12 ? 'silver' : 'bronze';
          const prize = medal === 'gold' ? 2500 : medal === 'silver' ? 1500 : 800;
          this.schoolMedals[kind] = medal;
          this.cash += prize;
          this.respect += 220;
          this.schoolState = null;
          this.world.schoolGateRing.visible = false;
          this.unlockAchievement('school_ace');
          gameAudio.playMissionComplete();
          this.showBanner(
            `${kind === 'driving' ? 'DRIVING' : 'FLIGHT'} SCHOOL ${medal.toUpperCase()} MEDAL!`,
            `All ${gates.length} gates cleared! +$${prize.toLocaleString()} · +220 Respect`,
            'sunset',
          );
          this.saveCareer();
        } else {
          const nextG = gates[this.schoolState.gateIndex];
          this.schoolState.targetX = nextG.x;
          this.schoolState.targetY = nextG.y;
          this.schoolState.targetZ = nextG.z;
          this.world.schoolGateRing.position.set(nextG.x, nextG.y, nextG.z);
          gameAudio.playCheckpoint();
        }
      } else if (this.schoolState.timeLeft <= 0) {
        this.schoolState = null;
        this.world.schoolGateRing.visible = false;
        this.showBanner('School Trial Time Up!', 'Try again from Escobar Airport School or Phone!', 'alert');
      }
    }

    // Side Jobs (Taxi / Delivery / Pizza / Paramedic / Firefighter / Vigilante)
    if (this.activeJob) {
      this.activeJob.timeLeft -= dt;
      if (this.activeJob.kind === 'firefighter' && Math.random() < 0.45) {
        this.spawnBurst(this.activeJob.targetX, 0.9, this.activeJob.targetZ, 1, 0xf97316, 4.2);
      }
      if (this.activeJob.timeLeft <= 0) {
        this.showBanner('Side Job Expired', 'Time ran out — open Phone to start another job!', 'alert');
        this.activeJob = null;
        this.vigilanteNpcId = null;
        this.world.jobBeaconGroup.visible = false;
      } else if (
        this.activeJob.kind !== 'vigilante' &&
        Math.hypot(px - this.activeJob.targetX, pz - this.activeJob.targetZ) < 6.2
      ) {
        if (this.activeJob.stage === 'pickup') {
          const drop =
            this.activeJob.kind === 'paramedic'
              ? { label: 'City Medical Hospital', x: -46, z: 19 }
              : this.activeJob.kind === 'kisan_harvest'
                ? { label: 'Bharat Highway Dhaba & Mandi', x: -94, z: -42 }
                : this.activeJob.kind === 'highway_cargo'
                  ? { label: 'Agra Taj Mahal Depot (UP)', x: 214, z: -14 }
                  : SIDE_JOB_POINTS.find(
                      (pt) => Math.hypot(pt.x - this.activeJob!.targetX, pt.z - this.activeJob!.targetZ) > 25,
                    ) ?? SIDE_JOB_POINTS[0];
          this.activeJob.stage = 'dropoff';
          this.activeJob.targetX = drop.x;
          this.activeJob.targetZ = drop.z;
          this.activeJob.targetLabel =
            this.activeJob.kind === 'paramedic'
              ? 'Rush patient to City Medical Hospital!'
              : this.activeJob.kind === 'taxi'
                ? `Drop passenger at ${drop.label}`
                : this.activeJob.kind === 'kisan_harvest'
                  ? `Deliver Gaon harvest sacks to ${drop.label}`
                  : this.activeJob.kind === 'highway_cargo'
                    ? `Haul Interstate Freight to ${drop.label}`
                    : `Deliver parcel to ${drop.label}`;
          this.activeJob.timeLeft += this.activeJob.kind === 'highway_cargo' ? 65 : 35;
          this.world.jobBeaconGroup.position.set(drop.x, 0, drop.z);
          gameAudio.playCheckpoint();
          this.showBanner(this.activeJob.title, this.activeJob.targetLabel, 'neon');
        } else {
          this.completeSideJobSuccess();
        }
      }
    }

    // Mount Chiliad Off-Road Rally & Vice Beach Ironman Triathlon
    if (this.rallyTriathlonState) {
      this.rallyTriathlonState.timeLeft -= dt;
      if (this.rallyTriathlonState.timeLeft <= 0) {
        const title = this.rallyTriathlonState.title;
        this.rallyTriathlonState = null;
        this.world.raceBeaconGroup.visible = false;
        this.showBanner(`${title} Time Up!`, 'Return to start line to try again!', 'alert');
      } else {
        const cp = this.rallyTriathlonState.checkpoints[this.rallyTriathlonState.checkpoint];
        if (cp && Math.hypot(px - cp.x, pz - cp.z) < 7.2) {
          this.spawnBurst(cp.x, this.world.getSurfaceHeight(cp.x, cp.z) + 1.4, cp.z, 18, 0xfacc15, 5.8);
          this.rallyTriathlonState.checkpoint += 1;
          if (this.rallyTriathlonState.checkpoint >= this.rallyTriathlonState.totalCheckpoints) {
            const prize = this.rallyTriathlonState.prize;
            const kind = this.rallyTriathlonState.kind;
            const title = this.rallyTriathlonState.title;
            this.rallyTriathlonState = null;
            this.world.raceBeaconGroup.visible = false;
            this.cash += prize;
            this.respect += kind === 'triathlon' ? 300 : 250;
            if (kind === 'triathlon') {
              this.skills.stamina = Math.min(100, Number((this.skills.stamina + 8).toFixed(1)));
            } else {
              this.skills.driving = Math.min(100, Number((this.skills.driving + 6).toFixed(1)));
            }
            gameAudio.playMissionComplete();
            this.pushSocialPost(
              this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
              this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
              `Conquered ${title}! Claimed $${prize.toLocaleString()} trophy!`,
              kind === 'triathlon' ? 'IRONMAN' : 'CHILIAD RALLY',
              280,
            );
            this.showBanner(`${title.toUpperCase()} WON!`, `+$${prize.toLocaleString()} Prize & +${kind === 'triathlon' ? 300 : 250} Respect!`, 'sunset');
            this.saveCareer();
          } else {
            const nextCp = this.rallyTriathlonState.checkpoints[this.rallyTriathlonState.checkpoint];
            this.rallyTriathlonState.stageLabel = nextCp.stage;
            this.rallyTriathlonState.timeLeft += 12;
            this.world.raceBeaconGroup.position.set(nextCp.x, this.world.getSurfaceHeight(nextCp.x, nextCp.z), nextCp.z);
            gameAudio.playCheckpoint();
            this.showBanner(
              `${this.rallyTriathlonState.stageLabel} (${this.rallyTriathlonState.checkpoint}/${this.rallyTriathlonState.totalCheckpoints})`,
              `Next: ${nextCp.label}`,
              'neon',
            );
          }
        }
      }
    }

    // Sniper Assassination Contract Timeout
    if (this.sniperContractState) {
      this.sniperContractState.timeLeft -= dt;
      if (this.sniperContractState.timeLeft <= 0) {
        const tgt = this.world.npcs.find((n) => n.id === this.sniperContractState?.targetNpcId);
        if (tgt) {
          tgt.state = 'downed';
          tgt.downedTimer = 1;
        }
        this.showBanner('Contract Expired!', `${this.sniperContractState.targetName} escaped in an armored chopper.`, 'alert');
        this.sniperContractState = null;
      }
    }

    // Vice Midnight Sprint 7-Checkpoint Circuit Race
    if (this.activeRace) {
      this.activeRace.timeLeft -= dt;
      if (this.activeRace.timeLeft <= 0) {
        this.showBanner('Street Race Failed', 'Time expired! Return to Ocean Drive Start Arch to retry.', 'alert');
        this.activeRace = null;
        this.world.raceBeaconGroup.visible = false;
        for (const r of this.world.raceRivals) r.rig.group.visible = false;
      } else {
        const cp = this.world.raceCheckpoints[this.activeRace.checkpoint];
        if (Math.hypot(px - cp.x, pz - cp.z) < 6.8) {
          this.spawnBurst(cp.x, this.world.getSurfaceHeight(cp.x, cp.z) + 1.4, cp.z, 16, 0x38bdf8, 5.8);
          this.activeRace.checkpoint += 1;
          if (this.activeRace.checkpoint >= this.activeRace.totalCheckpoints) {
            const rank = this.activeRace.position;
            const prizes = [4500, 2200, 1000, 500];
            const reps = [350, 180, 90, 40];
            const reward = prizes[rank - 1] ?? 500;
            const rep = reps[rank - 1] ?? 40;
            const suffix = rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : '4th';
            this.cash += reward;
            this.respect += rep;
            this.activeRace = null;
            this.world.raceBeaconGroup.visible = false;
            for (const r of this.world.raceRivals) r.rig.group.visible = false;
            gameAudio.playMissionComplete();
            this.showBanner(
              rank === 1 ? 'VICE SPRINT CHAMPION!' : `FINISHED ${suffix.toUpperCase()} PLACE!`,
              `Finished ${suffix}/4 in Vice Midnight Sprint · +$${reward.toLocaleString()} & +${rep} Respect!`,
              rank === 1 ? 'sunset' : 'neon',
            );
          } else {
            const nextCp = this.world.raceCheckpoints[this.activeRace.checkpoint];
            this.activeRace.timeLeft += 10;
            this.world.raceBeaconGroup.position.set(
              nextCp.x,
              this.world.getSurfaceHeight(nextCp.x, nextCp.z),
              nextCp.z,
            );
            gameAudio.playCheckpoint();
            this.showBanner(
              `Checkpoint ${this.activeRace.checkpoint}/${this.activeRace.totalCheckpoints} (#${this.activeRace.position}/4)`,
              `Next: ${nextCp.label}`,
              'neon',
            );
          }
        }
      }
    }

    // Vice Bay Water Time Trial
    if (this.activeBoatRace) {
      this.activeBoatRace.timeLeft -= dt;
      if (this.activeBoatRace.timeLeft <= 0) {
        this.activeBoatRace = null;
        this.world.boatRaceBeaconGroup.visible = false;
        this.showBanner('Water Time Trial Ended', 'Return to Marina Pier to retry the Vice Bay run!', 'alert');
      } else {
        const wcp = this.world.waterRaceCheckpoints[this.activeBoatRace.checkpoint];
        if (wcp && Math.hypot(px - wcp.x, pz - wcp.z) < 7.6) {
          this.spawnBurst(wcp.x, 1.0, wcp.z, 18, 0x22d3ee, 5.4);
          this.activeBoatRace.checkpoint += 1;
          if (this.activeBoatRace.checkpoint >= this.activeBoatRace.totalCheckpoints) {
            const prize = this.activeBoatRace.prize;
            this.cash += prize;
            this.respect += 250;
            this.activeBoatRace = null;
            this.world.boatRaceBeaconGroup.visible = false;
            gameAudio.playMissionComplete();
            this.pushSocialPost(
              this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
              this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
              `Smashed the Vice Bay Water Time Trial course for $${prize.toLocaleString()}!`,
              'VICE BAY',
              310,
            );
            this.showBanner(
              'VICE BAY TIME TRIAL CLEARED!',
              `+$${prize.toLocaleString()} Cash · +250 Respect · Marina Dock Legend!`,
              'sunset',
            );
            this.saveCareer();
          } else {
            const nextWcp = this.world.waterRaceCheckpoints[this.activeBoatRace.checkpoint];
            this.activeBoatRace.timeLeft += 8;
            this.world.boatRaceBeaconGroup.position.set(nextWcp.x, 0, nextWcp.z);
            gameAudio.playCheckpoint();
            this.showBanner(
              `Buoy ${this.activeBoatRace.checkpoint}/${this.activeBoatRace.totalCheckpoints} Cleared!`,
              `Next: ${nextWcp.label}`,
              'neon',
            );
          }
        }
      }
    }

    // Ammu-Range Shooting Range Challenge
    if (this.shootingRangeState) {
      this.shootingRangeState.timeLeft -= dt;
      if (this.shootingRangeState.timeLeft <= 0) {
        const { hits, targetGoal } = this.shootingRangeState;
        this.shootingRangeState = null;
        if (hits >= targetGoal) {
          this.cash += 1200;
          this.respect += 100;
          this.sharpshooterBonus = true;
          gameAudio.playMissionComplete();
          this.showBanner(
            'SHARPSHOOTER CERTIFIED!',
            `${hits} Targets Hit! +$1,200 · +100 Respect · +15% Permanent Bullet Damage!`,
            'sunset',
          );
          this.saveCareer();
        } else {
          this.showBanner(
            'Range Time Up!',
            `Hit ${hits}/${targetGoal} targets — step back to try again!`,
            'alert',
          );
        }
      } else if (Math.hypot(px - 9.0, pz - 48.8) > 10) {
        this.shootingRangeState = null;
        this.showBanner('Left Shooting Range', 'Ammu-Range round canceled.', 'alert');
      }
    }

    // Malibu Club Rhythm Dance Floor Mini-Game
    if (this.danceMiniGame) {
      this.danceMiniGame.timeLeft -= dt;
      this.danceMiniGame.beatTimer += dt;
      if (this.danceMiniGame.beatTimer >= this.danceMiniGame.beatPeriod) {
        this.danceMiniGame.beatTimer = 0;
        const dirs: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'down', 'left', 'right'];
        this.danceMiniGame.targetDir = dirs[Math.floor(Math.random() * dirs.length)];
      }
      if (this.danceMiniGame.timeLeft <= 0) {
        const sc = this.danceMiniGame.score;
        this.danceMiniGame = null;
        const cashPrize = Math.min(800, 180 + Math.round(sc * 4));
        const folGain = 120 + Math.round(sc * 1.2);
        this.cash += cashPrize;
        this.respect += 150;
        this.followers += folGain;
        gameAudio.playMissionComplete();
        this.pushSocialPost(
          this.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair',
          this.protagonist === 'jason' ? '@major_arjun' : '@agent_kavya',
          `Owned the Malibu Club neon dance floor! ${sc} pts — crowd went wild!`,
          'MALIBU CLUB',
          folGain,
        );
        this.showBanner(
          'MALIBU DANCE CROWN!',
          `Score ${sc} · +$${cashPrize} · +150 Respect · +${folGain} Followers!`,
          'sunset',
        );
      } else if (this.activeInterior !== 'malibu') {
        this.danceMiniGame = null;
      }
    }

    if (this.activeMission) {
      this.activeMission.timeLeft -= dt;
      if (this.activeMission.timeLeft <= 0) {
        this.lastFailedChapterId = this.activeMission.def.id;
        this.showBanner('Score Blown', 'Out of time — use Pause -> Retry Last Mission or pick again!', 'alert');
        this.activeMission = null;
        this.clearMissionEnemies();
        this.syncMissionBeacons();
        return;
      }

      const wp = this.activeMission.def.waypoints[this.activeMission.step];
      const enemiesLeft = this.getRemainingMissionEnemies();
      const combatStepDone =
        wp.enemyCount && wp.enemyCount > 0 ? this.activeMission.spawnedStepEnemies && enemiesLeft === 0 : false;
      const reachedPoint = (!wp.enemyCount || wp.enemyCount === 0) && Math.hypot(px - wp.x, pz - wp.z) < 6.0;

      if (combatStepDone || reachedPoint) {
        this.spawnBurst(px, 1.5, pz, 18, 0x22d3ee, 7.5);
        this.activeMission.step += 1;
        this.activeMission.spawnedStepEnemies = false;

        if (this.activeMission.step >= this.activeMission.def.waypoints.length) {
          const def = this.activeMission.def;
          const timeLeftRatio = this.activeMission.timeLeft / Math.max(1, def.timeLimit);
          const medal: MissionMedal =
            timeLeftRatio >= 0.45 ? 'gold' : timeLeftRatio >= 0.2 ? 'silver' : 'bronze';
          const prevMedal = this.missionMedals[def.chapterNum];
          if (!prevMedal || (medal === 'gold' && prevMedal !== 'gold') || (medal === 'silver' && prevMedal === 'bronze')) {
            this.missionMedals[def.chapterNum] = medal;
          }
          if (medal === 'gold' && prevMedal !== 'gold') {
            this.careerStats.goldMedals += 1;
          }
          const medalBonus = medal === 'gold' ? Math.round(def.rewardCash * 0.35) : medal === 'silver' ? Math.round(def.rewardCash * 0.15) : 0;
          this.awardCash(def.rewardCash + medalBonus, `${medal.toUpperCase()} Clear`);
          this.respect += def.rewardRespect;
          this.wantedStars = 0;
          this.wantedCooldown = 0;
          this.lastFailedChapterId = null;
          this.completedChapters.add(def.chapterNum);
          this.clearMissionEnemies();
          gameAudio.playMissionComplete();
          this.activeMission = null;
          this.nextChapterIndex = (this.nextChapterIndex + 1) % this.world.chapters.length;
          this.syncMissionBeacons();
          this.checkAchievements();

          if (def.chapterNum === this.world.chapters.length) {
            this.adjustHonour(12);
            this.phase = 'finale_choice';
            this.heldKeys.clear();
            this.firingHeld = false;
            gameAudio.updateDrivingAudio(false, 0, false);
          } else {
            this.adjustHonour(8);
            this.showBanner(
              `Chapter ${def.chapterNum} Complete · ${medal.toUpperCase()} MEDAL`,
              `${def.completionQuote} (+$${(def.rewardCash + medalBonus).toLocaleString()})`,
              'sunset',
            );
            if (def.tacticalChoice) {
              this.pendingTacticalChoice = def.tacticalChoice;
              this.heldKeys.clear();
              this.firingHeld = false;
            }
            if (def.phoneCall) {
              this.incomingCall = {
                id: `call_${def.id}_${Date.now()}`,
                caller: def.phoneCall.caller,
                role: def.phoneCall.role,
                line: def.phoneCall.line,
              };
              this.incomingCallTimer = 8.0;
              gameAudio.playPhoneRing();
              this.voiceAnnouncer?.speak(def.phoneCall.line, {
                category: 'phonecall',
                priority: 'normal',
                preferHindi: true,
                cooldownMs: 800,
              });
            }
            this.saveCareer();
          }
          this.emitHud();
        } else {
          gameAudio.playCheckpoint();
          const nextWp = this.activeMission.def.waypoints[this.activeMission.step];
          if (nextWp.enemyCount && nextWp.enemyCount > 0) {
            this.spawnMissionEnemies(nextWp.x, nextWp.z, nextWp.enemyCount);
            this.activeMission.spawnedStepEnemies = true;
          }
          this.syncMissionBeacons();
          this.showBanner(
            this.activeMission.def.chapterName,
            nextWp.dialogue ?? nextWp.label,
            'neon',
          );
        }
      }
    } else {
      const def = this.world.chapters[this.nextChapterIndex % this.world.chapters.length];
      if (Math.hypot(px - def.startPos.x, pz - def.startPos.z) < 4.8) {
        this.startChapterMission(def);
      }
    }

    if (this.customWaypoint && Math.hypot(px - this.customWaypoint.x, pz - this.customWaypoint.z) < 8.5) {
      this.customWaypoint = null;
      this.syncMissionBeacons();
      gameAudio.playCheckpoint();
      this.spawnBurst(px, this.world.getSurfaceHeight(px, pz) + 1.4, pz, 14, 0x22d3ee, 5.2);
      this.showBanner('GPS Destination Reached', 'Arrived at your pinned map waypoint!', 'neon');
    }
  }

  private updateSpeedTraps(dt: number): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const speedKmh = this.currentVehicle ? Math.round(Math.abs(this.currentVehicle.speed) * 4.4) : 0;

    for (const trap of this.world.speedTraps) {
      if (trap.cooldown > 0) trap.cooldown = Math.max(0, trap.cooldown - dt);
      if (trap.flashTimer > 0) {
        trap.flashTimer = Math.max(0, trap.flashTimer - dt);
        trap.flashMat.color.setHex(trap.flashTimer > 0 ? 0xffffff : 0x1e293b);
      }
      if (
        this.currentVehicle &&
        this.phase === 'playing' &&
        trap.cooldown <= 0 &&
        speedKmh >= trap.minKmh &&
        Math.hypot(px - trap.x, pz - trap.z) < 8.5
      ) {
        trap.cooldown = 18;
        trap.flashTimer = 0.28;
        trap.flashMat.color.setHex(0xffffff);
        const firstClear = !trap.cleared;
        trap.cleared = true;
        const reward = firstClear ? trap.rewardCash : Math.round(trap.rewardCash * 0.25);
        this.cash += reward;
        this.respect += firstClear ? 80 : 20;
        gameAudio.playSpeedCameraFlash();
        this.spawnBurst(trap.x, 4.4, trap.z, 14, 0xffffff, 5.2);
        this.showBanner(
          firstClear ? `SPEED TRAP RECORDED · ${speedKmh} KM/H!` : `SPEED CAM FLASH · ${speedKmh} KM/H`,
          `${trap.label} (Min ${trap.minKmh} km/h) · +$${reward.toLocaleString()}`,
          'neon',
        );
      }
    }
  }

  private updateGpsRoute(): void {
    const dots = this.world.gpsDots;
    if (this.activeInterior !== null) {
      dots.count = 0;
      return;
    }

    let target: { x: number; z: number } | null = this.customWaypoint;
    if (!target && this.activeMission) {
      const wp = this.activeMission.def.waypoints[this.activeMission.step];
      if (wp) target = { x: wp.x, z: wp.z };
    } else if (!target && this.activeRace) {
      const cp = this.world.raceCheckpoints[this.activeRace.checkpoint];
      if (cp) target = { x: cp.x, z: cp.z };
    } else if (!target && this.activeBoatRace) {
      const wcp = this.world.waterRaceCheckpoints[this.activeBoatRace.checkpoint];
      if (wcp) target = { x: wcp.x, z: wcp.z };
    } else if (!target && this.activeJob) {
      target = { x: this.activeJob.targetX, z: this.activeJob.targetZ };
    }

    if (!target) {
      dots.count = 0;
      this.gpsRoute = [];
      this.gpsTurnHint = null;
      return;
    }

    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const biomeKey = this.stateWorlds?.active ? this.stateWorlds.active.biome : 'main';
    const needRecompute =
      this.gpsRoute.length < 2 ||
      biomeKey !== this.gpsCacheBiome ||
      Math.hypot(target.x - this.gpsCacheTx, target.z - this.gpsCacheTz) > 2.2 ||
      Math.hypot(px - this.gpsCacheX, pz - this.gpsCacheZ) > 18;
    if (needRecompute && this.cityExtras) {
      const routeRes = this.cityExtras.computeRoadRoute(px, pz, target.x, target.z, biomeKey !== 'main');
      this.gpsRoute = routeRes.points;
      this.gpsCacheX = px;
      this.gpsCacheZ = pz;
      this.gpsCacheTx = target.x;
      this.gpsCacheTz = target.z;
      this.gpsCacheBiome = biomeKey;
    } else if (this.gpsRoute.length >= 2) {
      this.gpsRoute[0].x = px;
      this.gpsRoute[0].z = pz;
      while (
        this.gpsRoute.length > 2 &&
        Math.hypot(this.gpsRoute[1].x - px, this.gpsRoute[1].z - pz) < 7.5
      ) {
        this.gpsRoute.splice(1, 1);
      }
    }
    this.gpsTurnHint = this.cityExtras ? this.cityExtras.computeTurnHint(this.gpsRoute, px, pz) : null;
    const pathPts = this.gpsRoute.length >= 2 ? this.gpsRoute : [{ x: px, z: pz }, target];

    let dotIdx = 0;
    const maxDots = 56;
    const stepSpacing = 4.6;
    const pulsePhase = this.elapsed * 4.5;

    for (let s = 0; s < pathPts.length - 1 && dotIdx < maxDots; s++) {
      const ax = pathPts[s].x;
      const az = pathPts[s].z;
      const bx = pathPts[s + 1].x;
      const bz = pathPts[s + 1].z;
      const segLen = Math.hypot(bx - ax, bz - az);
      if (segLen < 1) continue;
      const steps = Math.max(1, Math.floor(segLen / stepSpacing));
      const yaw = Math.atan2(bx - ax, bz - az);

      for (let k = 1; k <= steps && dotIdx < maxDots; k++) {
        const t = k / steps;
        const gx = ax + (bx - ax) * t;
        const gz = az + (bz - az) * t;
        const gy = (this.isWaterAt(gx, gz) ? 0.08 : this.world.getSurfaceHeight(gx, gz)) + 0.16;
        const sc = 0.82 + Math.sin(pulsePhase - dotIdx * 0.45) * 0.24;
        _dummyPos.set(gx, gy, gz);
        _dummyQuat.setFromAxisAngle(_bulletUp, yaw);
        _dummyScale.set(sc, sc, sc);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        dots.setMatrixAt(dotIdx, _dummyMatrix);
        dotIdx += 1;
      }
    }
    dots.count = dotIdx;
    dots.instanceMatrix.needsUpdate = true;
  }

  private updateK9Companion(dt: number): void {
    if (!this.k9Active || this.phase !== 'playing') {
      this.k9Rig.group.visible = false;
      return;
    }
    if (this.activeInterior !== null || this.currentVehicle !== null) {
      this.k9Rig.group.visible = false;
      return;
    }
    this.k9Rig.group.visible = true;
    if (this.k9AttackCooldown > 0) {
      this.k9AttackCooldown = Math.max(0, this.k9AttackCooldown - dt);
    }

    // Look for nearby hostile enemy to assist player
    let hostileTarget: WorldNpc | null = null;
    let bestDist = 18;
    for (const npc of this.world.npcs) {
      if (npc.state === 'downed' || npc.isAlly) continue;
      if (npc.role === 'gang' || npc.missionEnemy || npc.state === 'fighting') {
        const d = Math.hypot(npc.x - this.playerX, npc.z - this.playerZ);
        if (d < bestDist) {
          bestDist = d;
          hostileTarget = npc;
        }
      }
    }

    const goalX = hostileTarget
      ? hostileTarget.x
      : this.playerX - Math.cos(this.playerHeading) * 1.45 - Math.sin(this.playerHeading) * 0.9;
    const goalZ = hostileTarget
      ? hostileTarget.z
      : this.playerZ + Math.sin(this.playerHeading) * 1.45 - Math.cos(this.playerHeading) * 0.9;

    const dx = goalX - this.k9X;
    const dz = goalZ - this.k9Z;
    const dist = Math.hypot(dx, dz);
    if (dist > 34) {
      this.k9X = goalX;
      this.k9Z = goalZ;
    } else if (dist > (hostileTarget ? 1.15 : 0.65)) {
      const spd = hostileTarget ? 12.2 : dist > 5 ? 11.5 : 7.2;
      this.k9X = THREE.MathUtils.clamp(this.k9X + (dx / dist) * spd * dt, -270, 290);
      this.k9Z = THREE.MathUtils.clamp(this.k9Z + (dz / dist) * spd * dt, -210, 220);
      this.k9Heading = Math.atan2(dx, dz);
      this.k9WalkCycle += dt * spd * 1.8;
      const swing = Math.sin(this.k9WalkCycle) * 0.55;
      this.k9Rig.legFL.rotation.x = swing;
      this.k9Rig.legBR.rotation.x = swing;
      this.k9Rig.legFR.rotation.x = -swing;
      this.k9Rig.legBL.rotation.x = -swing;
    } else {
      this.k9Rig.legFL.rotation.x *= 0.85;
      this.k9Rig.legFR.rotation.x *= 0.85;
      this.k9Rig.legBL.rotation.x *= 0.85;
      this.k9Rig.legBR.rotation.x *= 0.85;
      if (hostileTarget && this.k9AttackCooldown <= 0) {
        this.k9AttackCooldown = 1.05;
        gameAudio.playDogBark();
        this.damageNpc(hostileTarget, 26, this.k9Heading, true);
        this.k9Rig.headGroup.rotation.x = 0.25;
      }
    }

    this.k9Rig.headGroup.rotation.x *= Math.exp(-8 * dt);
    this.k9Rig.tailGroup.rotation.z = Math.sin(this.elapsed * 9.5) * 0.35;
    const groundY = this.world.getSurfaceHeight(this.k9X, this.k9Z);
    this.k9Rig.group.position.set(this.k9X, groundY, this.k9Z);
    this.k9Rig.group.rotation.y = this.k9Heading;
  }

  private updateWorldEvents(dt: number): void {
    if (this.phase !== 'playing' || this.activeInterior !== null) return;
    if (this.activeWorldEvent) {
      this.activeWorldEvent.timeLeft -= dt;
      const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
      const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
      if (
        this.activeWorldEvent.kind === 'armored_van' &&
        Math.hypot(px - this.activeWorldEvent.x, pz - this.activeWorldEvent.z) < 8.5
      ) {
        this.activeWorldEvent.progress += Math.round(dt * 30);
      }
      if (this.activeWorldEvent.progress >= this.activeWorldEvent.targetProgress) {
        const ev = this.activeWorldEvent;
        this.activeWorldEvent = null;
        this.worldEventSpawnTimer = 42;
        this.careerStats.eventsCleared += 1;
        this.awardCash(ev.rewardCash, 'World Event');
        this.respect += 250;
        gameAudio.playMissionComplete();
        this.spawnBurst(px, 1.5, pz, 22, 0xfacc15, 6.8);
        this.showBanner(`World Event Cleared: ${ev.title}`, `+$${ev.rewardCash.toLocaleString()} · +250 Respect!`, 'sunset');
        this.checkAchievements();
        this.emitHud();
      } else if (this.activeWorldEvent.timeLeft <= 0) {
        this.activeWorldEvent = null;
        this.worldEventSpawnTimer = 38;
      }
      return;
    }

    if (this.activeMission || this.activeRace || this.activeJob) return;
    this.worldEventSpawnTimer -= dt;
    if (this.worldEventSpawnTimer <= 0) {
      this.worldEventSpawnTimer = 55;
      const events: Array<{
        kind: WorldEventKind;
        title: string;
        subtitle: string;
        x: number;
        z: number;
        rewardCash: number;
        targetProgress: number;
        timeLeft: number;
      }> = [
        {
          kind: 'armored_van',
          title: 'Armored Cash Drop',
          subtitle: 'Reach the Vice Plaza drop zone & hold for 4s!',
          x: 18,
          z: -12,
          rewardCash: 4500,
          targetProgress: 100,
          timeLeft: 75,
        },
        {
          kind: 'drift_blitz',
          title: 'Ocean Beach Drift Blitz',
          subtitle: 'Rack up 500 drift points anywhere in Leonida!',
          x: 68,
          z: 18,
          rewardCash: 3800,
          targetProgress: 500,
          timeLeft: 65,
        },
        {
          kind: 'turf_raid',
          title: 'Syndicate Street Raid',
          subtitle: 'Take down 3 rival gang members on patrol!',
          x: -36,
          z: 34,
          rewardCash: 5200,
          targetProgress: 3,
          timeLeft: 80,
        },
      ];
      const pick = events[Math.floor(Math.random() * events.length)];
      this.activeWorldEvent = {
        id: `ev_${Date.now()}`,
        kind: pick.kind,
        title: pick.title,
        subtitle: pick.subtitle,
        x: pick.x,
        z: pick.z,
        timeLeft: pick.timeLeft,
        rewardCash: pick.rewardCash,
        targetProgress: pick.targetProgress,
        progress: 0,
      };
      this.pushPopup(`EVENT: ${pick.title}`, 'gold');
      this.showBanner(`Dynamic Event: ${pick.title}`, pick.subtitle, 'neon');
    }
  }

  private restoreCockpitHidden(): void {
    if (this.cockpitHiddenBody) {
      this.cockpitHiddenBody.visible = true;
      this.cockpitHiddenBody = null;
    }
    if (this.vehicleCockpit) {
      this.vehicleCockpit.root.visible = false;
    }
    const insideTransit = Boolean(
      this.airportSystem?.isInsideCamera() ||
        this.railwaySystem?.isInsideCamera() ||
        this.transitSystem?.getHudState()?.isInsideView ||
        (this.isRidingMetro && this.metroViewMode !== 'outside'),
    );
    if (this.camera && !insideTransit && this.camera.near !== 0.5) {
      this.camera.near = 0.5;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateCamera(dt: number): void {
    const wantCockpit = Boolean(
      this.phase === 'playing' &&
        this.currentVehicle &&
        this.cameraMode === 'cockpit' &&
        !this.photoMode.active &&
        !this.activeInterior &&
        !this.activeGta6Interior &&
        !this.isRidingMetro &&
        !this.isRidingFerris &&
        !this.airportSystem?.isCinematicActive() &&
        !this.railwaySystem?.isCinematicActive() &&
        !this.transitSystem?.isCinematicActive(),
    );
    if (!wantCockpit) {
      this.restoreCockpitHidden();
    }
    this.curvedHighways?.setQueryY(this.currentVehicle ? this.currentVehicle.y : this.activeRig.group.position.y);
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const isAirCraft =
      this.currentVehicle?.spec.kind === 'helicopter' ||
      this.currentVehicle?.spec.kind === 'seaplane' ||
      this.currentVehicle?.spec.kind === 'fighter_jet';
    const baseFloor = this.activeInterior ? -40 : this.world.getSurfaceHeight(px, pz);
    const py = this.currentVehicle
      ? this.currentVehicle.y + (isAirCraft ? 2.2 : 1.1)
      : this.playerY + baseFloor + 1.55;
    const heading = this.currentVehicle ? this.currentVehicle.heading : this.playerHeading;

    if (this.photoMode.active) {
      const pm = this.photoMode;
      const dist = pm.orbitDist;
      _camDesired.set(
        px - Math.sin(pm.yaw) * dist,
        Math.max(1.2, py + pm.heightOffset + Math.sin(pm.pitch) * dist * 0.65),
        pz - Math.cos(pm.yaw) * dist,
      );
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-12 * Math.max(dt, 0.016)));
      _camTarget.set(px, py + pm.heightOffset * 0.45, pz);
      if (Math.abs(this.camera.fov - pm.fov) > 0.1) {
        this.camera.fov = pm.fov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.lookAt(_camTarget);
      return;
    }

    if (
      this.cutscenes?.applyCamera(
        this.camera,
        Math.max(dt, 0.016),
        (x, z) => (this.activeInterior ? -40 : this.world.getSurfaceHeight(x, z)),
      )
    ) {
      return;
    }

    if (
      this.airportSystem?.applyCamera(
        this.camera,
        Math.max(dt, 0.016),
        this.cameraYawOffset,
        this.cameraPitchOffset,
      )
    ) {
      return;
    }

    if (
      this.railwaySystem?.applyCamera(
        this.camera,
        Math.max(dt, 0.016),
        this.cameraYawOffset,
        this.cameraPitchOffset,
      )
    ) {
      return;
    }

    if (
      this.transitSystem?.updateCamera(
        this.camera,
        Math.max(dt, 0.016),
        this.cameraYawOffset,
        this.cameraPitchOffset,
      )
    ) {
      return;
    }

    if (this.activeGta6Interior) {
      const r = this.gta6Interiors.getRoomSpec(this.activeGta6Interior);
      if (this.activeGta6Interior === 'iron_gym' && this.activeGymStation) {
        const st = GYM_STATION_MAP[this.activeGymStation];
        const yaw = st.cameraYaw + this.cameraYawOffset;
        const dist = st.cameraDist;
        const ax = GYM_ROOM_CX + st.anchorX;
        const az = GYM_ROOM_CZ + st.anchorZ;
        const desiredX = THREE.MathUtils.clamp(
          ax + Math.sin(yaw) * dist,
          r.cx - r.halfW + 0.45,
          r.cx + r.halfW - 0.45,
        );
        const desiredZ = THREE.MathUtils.clamp(
          az + Math.cos(yaw) * dist,
          r.cz - r.halfD + 0.45,
          r.cz + r.halfD - 0.45,
        );
        const desiredY = THREE.MathUtils.clamp(
          GTA6_INTERIOR_Y + st.cameraHeight + this.cameraPitchOffset * 1.4,
          GTA6_INTERIOR_Y + 0.9,
          GTA6_INTERIOR_Y + 4.9,
        );
        _camDesired.set(desiredX, desiredY, desiredZ);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-8.5 * Math.max(dt, 0.016)));
        _camTarget.set(ax, GTA6_INTERIOR_Y + st.lookY, az);
        this.camera.lookAt(_camTarget);
        return;
      }
      if (this.activeGta6Interior === 'salon' && this.salonChair) {
        const pose = this.gta6Interiors.venues.salon.applySeatedPose(this.activeRig, this.salonChair, this.elapsed);
        const yaw = Math.PI + this.cameraYawOffset;
        const dist = 2.05;
        _camDesired.set(
          pose.ax + Math.sin(yaw) * dist,
          THREE.MathUtils.clamp(GTA6_INTERIOR_Y + 1.48 + this.cameraPitchOffset * 0.9, GTA6_INTERIOR_Y + 0.9, GTA6_INTERIOR_Y + 2.6),
          pose.az + Math.cos(yaw) * dist,
        );
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-9 * Math.max(dt, 0.016)));
        _camTarget.set(pose.ax, GTA6_INTERIOR_Y + pose.lookY, pose.az);
        this.camera.lookAt(_camTarget);
        return;
      }
      if (this.activeGta6Interior === 'fight_club' && this.fightState.active) {
        const yaw = this.cameraYawOffset;
        _camDesired.set(
          FIGHT_CX + Math.sin(yaw) * 4.9,
          GTA6_INTERIOR_Y + FIGHT_RING_Y + 2.05,
          FIGHT_CZ + Math.cos(yaw) * 4.9,
        );
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-8 * Math.max(dt, 0.016)));
        _camTarget.set(FIGHT_CX, GTA6_INTERIOR_Y + FIGHT_RING_Y + 1.15, FIGHT_CZ);
        this.camera.lookAt(_camTarget);
        return;
      }
      if (this.activeGta6Interior === 'stadium' && this.footballState.active) {
        _camDesired.set(STADIUM_CX + this.cameraYawOffset * 1.4, GTA6_INTERIOR_Y + 2.35, STADIUM_CZ - 7.6);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-8 * Math.max(dt, 0.016)));
        _camTarget.set(STADIUM_CX, GTA6_INTERIOR_Y + 1.35, STADIUM_CZ - 21.4);
        this.camera.lookAt(_camTarget);
        return;
      }
      const yaw = this.playerHeading + this.cameraYawOffset;
      const dist =
        this.activeGta6Interior === 'stadium'
          ? 7.2
          : this.activeGta6Interior === 'mega_garage'
            ? 5.8
            : this.activeGta6Interior === 'iron_gym'
              ? 5.2
              : 4.6;
      const camH =
        this.activeGta6Interior === 'stadium'
          ? 3.35
          : this.activeGta6Interior === 'mega_garage'
            ? 2.85
            : this.activeGta6Interior === 'iron_gym'
              ? 2.55
              : 2.35;
      const desiredX = THREE.MathUtils.clamp(this.playerX - Math.sin(yaw) * dist, r.cx - r.halfW + 0.5, r.cx + r.halfW - 0.5);
      const desiredZ = THREE.MathUtils.clamp(this.playerZ - Math.cos(yaw) * dist, r.cz - r.halfD + 0.5, r.cz + r.halfD - 0.5);
      _camDesired.set(desiredX, GTA6_INTERIOR_Y + camH, desiredZ);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-10 * Math.max(dt, 0.016)));
      _camTarget.set(this.playerX, GTA6_INTERIOR_Y + 1.45, this.playerZ);
      this.camera.lookAt(_camTarget);
      return;
    }

    if (this.cityExtras?.isDroneActive()) {
      return;
    }

    if (this.funExtras?.isBalloonActive()) {
      const absY = this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
      const yaw = this.cameraYawOffset;
      _camDesired.set(
        this.playerX + Math.sin(yaw) * 17.5,
        absY + 6.8,
        this.playerZ + Math.cos(yaw) * 17.5,
      );
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.0 * dt));
      _camTarget.set(this.playerX, absY + 3.2, this.playerZ);
      this.camera.lookAt(_camTarget);
      return;
    }

    if (this.funExtras?.isRopewayActive() && this.funExtras.getRopewayPassengerPos(this._biomeScratchVec)) {
      _camDesired.set(
        this._biomeScratchVec.x - 11,
        this._biomeScratchVec.y + 4.5,
        this._biomeScratchVec.z + 12,
      );
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
      _camTarget.set(this._biomeScratchVec.x, this._biomeScratchVec.y, this._biomeScratchVec.z);
      this.camera.lookAt(_camTarget);
      return;
    }

    if (this.killCam) {
      const kc = this.killCam;
      const p = 1 - kc.timer / kc.duration;
      const orb = kc.yaw + p * 0.85;
      _camDesired.set(kc.x + Math.sin(orb) * 3.1, kc.y + 0.75 + p * 0.35, kc.z + Math.cos(orb) * 3.1);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-10 * Math.max(dt, 0.016)));
      _camTarget.set(kc.x, kc.y, kc.z);
      if (Math.abs(this.camera.fov - 40) > 0.2) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 40, 0.25);
        this.camera.updateProjectionMatrix();
      }
      this.camera.lookAt(_camTarget);
      return;
    }

    if (this.isRidingGondola && this.stateWorlds.getGondolaPassengerPos(this._biomeScratchVec)) {
      _camDesired.set(
        this._biomeScratchVec.x - 10.5,
        this._biomeScratchVec.y + 4.8,
        this._biomeScratchVec.z + 11.5,
      );
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
      _camTarget.set(this._biomeScratchVec.x + 8, this._biomeScratchVec.y - 2.5, this._biomeScratchVec.z - 6);
      this.camera.lookAt(_camTarget);
      return;
    }

    if (this.skySwitchTransition) {
      this.skySwitchTransition.timer += Math.max(dt, 0.016);
      const t = Math.min(1, this.skySwitchTransition.timer / this.skySwitchTransition.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const arch = Math.sin(t * Math.PI);
      const lx = THREE.MathUtils.lerp(this.skySwitchTransition.fromX, this.skySwitchTransition.toX, ease);
      const lz = THREE.MathUtils.lerp(this.skySwitchTransition.fromZ, this.skySwitchTransition.toZ, ease);
      const skyY = THREE.MathUtils.lerp(this.skySwitchTransition.fromY, this.skySwitchTransition.toY, ease) + 4.5 + arch * 62;
      this.camera.position.set(lx, skyY, lz + (1 - arch) * 6.5);
      _camTarget.set(lx, this.skySwitchTransition.toY * ease + this.skySwitchTransition.fromY * (1 - ease), lz);
      this.camera.lookAt(_camTarget);
      if (t >= 1) {
        this.skySwitchTransition = null;
      }
      return;
    } else if (this.outcomeState) {
      const orbit = (2.4 - this.outcomeState.timer) * 0.72 + heading;
      _camDesired.set(
        px + Math.sin(orbit) * 5.6,
        py + 3.4 + (2.4 - this.outcomeState.timer) * 1.2,
        pz + Math.cos(orbit) * 5.6,
      );
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
      _camTarget.set(px, py + 0.5, pz);
    } else if (this.cricketController.active) {
      if (this.cricketController.phase === 'shot_live') {
        _camDesired.set(-95.8, 3.2, 8.6);
        _camTarget.set(
          THREE.MathUtils.lerp(-106, this.cricketController.ballWorldX, 0.72),
          Math.max(0.8, this.cricketController.ballWorldY * 0.6),
          THREE.MathUtils.lerp(8.0, this.cricketController.ballWorldZ, 0.72),
        );
      } else {
        _camDesired.set(-95.4, 2.7, 8.4 + this.cricketController.shotAim * 0.45);
        _camTarget.set(-107.2, 1.05, 8.0 - this.cricketController.shotAim * 2.2);
      }
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-9 * dt));
    } else if (this.isRidingMetro) {
      const mh = this.world.metroTrain.rotation.y;
      const mx = this.world.metroTrain.position.x;
      const mz = this.world.metroTrain.position.z;
      const fwdX = Math.sin(mh);
      const fwdZ = Math.cos(mh);
      const rightX = Math.cos(mh);
      const rightZ = -Math.sin(mh);
      if (this.metroViewMode === 'cabin') {
        if (this.camera.near !== 0.08) {
          this.camera.near = 0.08;
          this.camera.updateProjectionMatrix();
        }
        const cx = mx + rightX * 0.35 - fwdX * 0.9;
        const cz = mz + rightZ * 0.35 - fwdZ * 0.9;
        const cy = 11.42;
        this.camera.position.set(cx, cy, cz);
        const lookYaw = mh + THREE.MathUtils.clamp(this.cameraYawOffset, -2.4, 2.4);
        const lookPitch = THREE.MathUtils.clamp(this.cameraPitchOffset, -0.55, 0.55);
        _camTarget.set(
          cx + Math.sin(lookYaw) * Math.cos(lookPitch) * 12,
          cy + Math.sin(lookPitch) * 12,
          cz + Math.cos(lookYaw) * Math.cos(lookPitch) * 12,
        );
      } else if (this.metroViewMode === 'cab') {
        if (this.camera.near !== 0.08) {
          this.camera.near = 0.08;
          this.camera.updateProjectionMatrix();
        }
        const cx = mx + fwdX * 8.6;
        const cz = mz + fwdZ * 8.6;
        const cy = 11.45;
        this.camera.position.set(cx, cy, cz);
        const lookYaw = mh + THREE.MathUtils.clamp(this.cameraYawOffset, -1.25, 1.25);
        const lookPitch = THREE.MathUtils.clamp(this.cameraPitchOffset, -0.35, 0.35);
        _camTarget.set(
          cx + Math.sin(lookYaw) * Math.cos(lookPitch) * 24,
          cy + Math.sin(lookPitch) * 24 - 0.6,
          cz + Math.cos(lookYaw) * Math.cos(lookPitch) * 24,
        );
      } else {
        _camDesired.set(mx - fwdX * 14.5, 14.2, mz - fwdZ * 14.5);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-6.5 * dt));
        _camTarget.set(mx + fwdX * 8, 11.3, mz + fwdZ * 8);
      }
    } else if (this.isRidingFerris) {
      const theta = this.world.ferrisWheel.rotation.z;
      const gx = 130 + Math.cos(theta) * 10.5;
      const gy = 14.2 + Math.sin(theta) * 10.5;
      const gz = -22;
      _camDesired.set(gx - 8.5, Math.max(4.5, gy + 2.2), gz + 11.5);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
      _camTarget.set(gx - 3.5, gy + 0.6, gz - 1.5);
    } else if (this.currentVehicle && this.cameraMode === 'cockpit') {
      const lookYaw =
        heading + (this.lookBehind ? Math.PI : THREE.MathUtils.clamp(this.cameraYawOffset, -2.55, 2.55));
      const vk = this.currentVehicle.spec.kind;
      const eyeHeight = isAirCraft
        ? 2.15
        : vk === 'bmx'
          ? 1.42
          : vk === 'bike' || vk === 'superbike' || vk === 'bullet_350' || vk === 'pizza_boy' || vk === 'jetski'
            ? 1.52
            : vk === 'rickshaw'
              ? 1.56
              : 1.38;
      const eyeY = this.currentVehicle.y + eyeHeight;
      const fwdOff = 0.18;
      _camDesired.set(px + Math.sin(heading) * fwdOff, eyeY, pz + Math.cos(heading) * fwdOff);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-36 * Math.max(dt, 0.016)));
      _camTarget.set(
        px + Math.sin(lookYaw) * 26,
        eyeY - 0.12 + this.cameraPitchOffset * 10.5,
        pz + Math.cos(lookYaw) * 26,
      );
    } else if (this.currentVehicle && this.cameraMode === 'hood') {
      const rearFlip = this.lookBehind ? Math.PI : 0;
      const hAng = heading + rearFlip;
      _camDesired.set(px + Math.sin(heading) * (this.lookBehind ? -1.4 : 0.4), py + 0.85, pz + Math.cos(heading) * (this.lookBehind ? -1.4 : 0.4));
      _camTarget.set(px + Math.sin(hAng) * 18, py + 0.4, pz + Math.cos(hAng) * 18);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-18 * dt));
    } else if (this.cameraMode === 'cinematic' && !this.activeInterior) {
      this.cinematicCamTimer += Math.max(dt, 0.016);
      if (this.cinematicCamTimer >= 4.5) {
        this.cinematicCamTimer = 0;
        this.cinematicCamIdx = (this.cinematicCamIdx + 1) % 4;
      }
      const sinH = Math.sin(heading);
      const cosH = Math.cos(heading);
      if (this.cinematicCamIdx === 0) {
        // Low front wheel angle
        _camDesired.set(px + sinH * 4.8 + cosH * 2.3, Math.max(baseFloor + 0.75, py - 0.15), pz + cosH * 4.8 - sinH * 2.3);
      } else if (this.cinematicCamIdx === 1) {
        // High helicopter orbit
        const orb = this.elapsed * 0.45 + heading;
        _camDesired.set(px + Math.sin(orb) * 16.5, py + 11.5, pz + Math.cos(orb) * 16.5);
      } else if (this.cinematicCamIdx === 2) {
        // Side road fly-by
        _camDesired.set(px + cosH * 8.5 + sinH * (2 - this.cinematicCamTimer * 1.4), py + 2.1, pz - sinH * 8.5 + cosH * (2 - this.cinematicCamTimer * 1.4));
      } else {
        // Low dramatic rear 3/4
        _camDesired.set(px - sinH * 6.2 - cosH * 2.6, Math.max(baseFloor + 0.9, py + 0.35), pz - cosH * 6.2 + sinH * 2.6);
      }
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-5.5 * dt));
      _camTarget.set(px, py + 0.45, pz);
    } else {
      const isScoped = this.isAiming && this.equippedWeapon === 'sniper' && !this.currentVehicle;
      const dist = this.activeInterior
        ? 5.0
        : this.currentVehicle
          ? isAirCraft
            ? this.cameraMode === 'wide'
              ? 18.5
              : 14.5
            : this.cameraMode === 'wide'
              ? 14.5
              : 10.2
          : this.isParachuting
            ? this.parachuteOpen
              ? 11.4
              : 9.2
            : isScoped
              ? 2.2
              : this.isAiming
                ? 4.1
                : this.cameraMode === 'wide'
                  ? 10.5
                  : 7.4;
      const height = this.activeInterior
        ? 2.2
        : this.currentVehicle
          ? isAirCraft
            ? this.cameraMode === 'wide'
              ? 7.5
              : 5.5
            : this.cameraMode === 'wide'
              ? 6.2
              : 4.3
          : this.isParachuting
            ? this.parachuteOpen
              ? 5.2
              : 4.2
            : isScoped
              ? 0.45
              : this.isAiming
                ? 1.15
                : 3.4;

      const baseAngle = this.currentVehicle
        ? heading + this.cameraYawOffset * 0.25
        : this.cameraYawOffset;
      const angle = baseAngle + (this.lookBehind ? Math.PI : 0);
      const pitchLift = this.currentVehicle ? 0 : this.cameraPitchOffset * (this.activeInterior ? 2.6 : 5.2);
      const shoulderOffset = !this.currentVehicle && this.isAiming && !isScoped ? 0.65 : 0;
      _camDesired.set(
        px - Math.sin(angle) * dist + Math.cos(angle) * shoulderOffset,
        this.activeInterior
          ? THREE.MathUtils.clamp(py + height + pitchLift, -38.8, -32.8)
          : Math.max(
              this.customMapSystem?.isReplacingCity() ? this.customMapSystem.getBounds().minY - 2 : 1.4,
              py + height + pitchLift,
            ),
        pz - Math.cos(angle) * dist - Math.sin(angle) * shoulderOffset,
      );
      if (this.activeInterior === 'malibu') {
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, -12.6, 12.6);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, -10.8, 10.8);
      } else if (this.activeInterior === 'bank') {
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, 48.2, 71.8);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, -12.8, 12.8);
      } else if (this.activeInterior === 'mansion') {
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, -72.6, -47.4);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, -11.6, 11.8);
      } else if (this.activeInterior === 'gator_bar') {
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, 111.8, 128.2);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, -6.2, 6.4);
      } else if (this.activeInterior === 'airport_terminal') {
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, -131.2, -108.8);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, -8.2, 8.4);
      } else if (this.customMapSystem?.isReplacingCity() && !this.stateWorlds?.active) {
        const b = this.customMapSystem.getBounds();
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, b.minX - 24, b.maxX + 24);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, b.minZ - 24, b.maxZ + 24);
      } else {
        _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, -295, 325);
        _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, -245, 245);
      }

      if (this.currentVehicle && Math.abs(this.currentVehicle.speed) > 4) {
        this.cameraYawOffset *= Math.exp(-2.2 * dt);
      }

      const damp = 1 - Math.exp(-(this.currentVehicle ? 7.2 : this.isAiming ? 15 : 9.5) * dt);
      this.camera.position.lerp(_camDesired, damp);
      // Camera wall occlusion ray-march (5 samples) + terrain clearance clamp
      const camAnchorY = py + 0.6;
      const camDx = this.camera.position.x - px;
      const camDy = this.camera.position.y - camAnchorY;
      const camDz = this.camera.position.z - pz;
      const camSpan = Math.hypot(camDx, camDz);
      if (camSpan > 0.6) {
        const camCols = this.getStaticCollidersAt((px + this.camera.position.x) * 0.5, (pz + this.camera.position.z) * 0.5, camSpan * 0.6 + 2);
        const camAirCols =
          !this.activeInterior && !this.customMapSystem?.isReplacingCity() && this.airportSystem
            ? this.airportSystem.getParkedColliders()
            : null;
        let blockedT = 1.0;
        const checkCamBlocked = (sx: number, sy: number, sz: number, list: ColliderBox[]): boolean => {
          for (let i = 0; i < list.length; i++) {
            const c = list[i];
            if (sx >= c.minX - 0.3 && sx <= c.maxX + 0.3 && sz >= c.minZ - 0.3 && sz <= c.maxZ + 0.3) {
              const minY = c.minY ?? -2;
              const maxY = c.maxY ?? 18;
              if (sy >= minY && sy <= maxY + 0.25) return true;
            }
          }
          return false;
        };
        for (let s = 1; s <= 5; s++) {
          const t = s / 5;
          const sx = px + camDx * t;
          const sy = camAnchorY + camDy * t;
          const sz = pz + camDz * t;
          if (checkCamBlocked(sx, sy, sz, camCols) || (camAirCols && checkCamBlocked(sx, sy, sz, camAirCols))) {
            blockedT = Math.max(0.22, (s - 1) / 5);
            break;
          }
        }
        if (blockedT < 0.999) {
          this.camera.position.set(px + camDx * blockedT, camAnchorY + camDy * blockedT, pz + camDz * blockedT);
        }
      }
      if (!this.activeInterior) {
        const minCamY = this.world.getSurfaceHeight(this.camera.position.x, this.camera.position.z) + 0.55;
        if (this.camera.position.y < minCamY) {
          this.camera.position.y = minCamY;
        }
      }
      const lookAheadX = this.currentVehicle ? this.currentVehicle.vx * 0.1 : this.playerVx * 0.12;
      const lookAheadZ = this.currentVehicle ? this.currentVehicle.vz * 0.1 : this.playerVz * 0.12;
      const lookDist = isScoped ? 24 : this.isAiming ? 12 : 2.5;
      _camTarget.set(
        px + Math.sin(angle) * lookDist + lookAheadX,
        py + (isScoped ? 0.1 : 0.6),
        pz + Math.cos(angle) * lookDist + lookAheadZ,
      );
    }

    const footSpeed = Math.hypot(this.playerVx, this.playerVz);
    const isScopedFov = this.isAiming && this.equippedWeapon === 'sniper' && !this.currentVehicle;
    const targetFov = isScopedFov
      ? 24
      : this.isAiming && !this.currentVehicle
        ? 44
        : this.currentVehicle
          ? Math.min(76, 58 + (this.gta6Atmosphere?.getFovBoost() ?? Math.min(12, Math.abs(this.currentVehicle.speed) * 0.3)) + (this.nitroActive ? 5.5 : 0))
          : 56 + Math.min(5, Math.max(0, footSpeed - 6) * 0.65);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-9 * dt));
      this.camera.updateProjectionMatrix();
    }

    if (this.cameraShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.7;
      this.cameraShake *= Math.exp(-10 * dt);
    } else {
      this.cameraShake = 0;
    }

    this.camera.lookAt(_camTarget);
    const targetLean =
      this.currentVehicle && !wantCockpit
        ? THREE.MathUtils.clamp(
            -this.currentVehicle.steerAngle * Math.min(1, Math.abs(this.currentVehicle.speed) / 22) * 0.045,
            -0.042,
            0.042,
          )
        : 0;
    this.camCornerLean += (targetLean - this.camCornerLean) * (1 - Math.exp(-8.5 * dt));
    if (Math.abs(this.camCornerLean) > 0.0005) {
      this.camera.rotation.z += this.camCornerLean;
    }

    if (wantCockpit && this.currentVehicle && this.vehicleCockpit) {
      const cv = this.currentVehicle;
      if (this.camera.near !== 0.08) {
        this.camera.near = 0.08;
        this.camera.updateProjectionMatrix();
      }
      if (cv.rig.bodyTilt && this.cockpitHiddenBody !== cv.rig.bodyTilt) {
        if (this.cockpitHiddenBody) this.cockpitHiddenBody.visible = true;
        cv.rig.bodyTilt.visible = false;
        this.cockpitHiddenBody = cv.rig.bodyTilt;
      }
      if (this.activeRig.group.visible) this.activeRig.group.visible = false;
      const safeDt = Math.max(dt, 0.016);
      const speedKmh = Math.abs(cv.speed) * 4.4;
      const maxSpd = Math.max(12, cv.spec.maxSpeed || 28);
      const ratio = THREE.MathUtils.clamp(Math.abs(cv.speed) / maxSpd, 0, 1);
      const gearNum = cv.speed < -0.5 ? 0 : Math.min(6, Math.max(1, Math.ceil(ratio * 6)));
      const gear = cv.speed < -0.5 ? 'R' : Math.abs(cv.speed) < 0.4 ? 'N' : String(gearNum);
      const rpm =
        gearNum > 0
          ? THREE.MathUtils.clamp(((ratio * 6) % 1) * 0.65 + 0.25 + (this.nitroActive ? 0.15 : 0), 0.14, 1)
          : 0.18 + ratio * 0.4;
      const accelG = (cv.speed - this.prevVehicleSpeed) / (safeDt * 9.81);
      this.prevVehicleSpeed = cv.speed;
      const paintHex =
        cv.modColorIndex > 0 && VEHICLE_MOD_COLORS[cv.modColorIndex] !== undefined
          ? VEHICLE_MOD_COLORS[cv.modColorIndex]
          : (cv.baseColor ?? cv.spec.primaryColor ?? 0xf43f5e);
      const hNorm = ((this.gameTimeHours % 24) + 24) % 24;
      const hInt = Math.floor(hNorm);
      const mInt = Math.floor((hNorm - hInt) * 60);
      const timeStr = `${String(hInt).padStart(2, '0')}:${String(mInt).padStart(2, '0')}`;
      const isNightOrDusk = hNorm >= 17.2 || hNorm < 6.8;
      const radioLabel = this.radioStation === 'off' ? 'RADIO OFF' : this.radioStation.replace(/_/g, ' ').toUpperCase();
      const districtLabel = this.stateWorlds?.active
        ? this.stateWorlds.active.stateInfo.name
        : this.world.getDistrictAt(cv.x, cv.z);
      this.vehicleCockpit.update({
        dt: safeDt,
        elapsed: this.elapsed,
        visible: true,
        camera: this.camera,
        vehicleHeading: heading,
        kind: cv.spec.kind,
        paintHex,
        steerAngle: cv.steerAngle,
        speedKmh,
        rpm,
        gear,
        fuelPct: cv.maxFuel > 0 ? (cv.fuel / cv.maxFuel) * 100 : 100,
        nitroPct: this.nitroFuel,
        nitroActive: this.nitroActive,
        turnSignal: this.turnSignal,
        headlightsOn: isNightOrDusk && !cv.headlightBroken,
        isRaining: this.weather === 'rain' || this.weather === 'storm',
        isStorm: this.weather === 'storm',
        timeStr,
        radioLabel,
        districtLabel,
        altitudeM: Math.max(0, cv.y),
        accelG,
        isNightOrDusk,
        skinHex: this.activeRig.baseSkinColor ?? 0xc68642,
        sleeveHex: this.activeRig.baseTopColor ?? 0x1e293b,
        bumpOffsetY: this.lastBumpOffsetY,
      });
    } else {
      this.prevVehicleSpeed = this.currentVehicle ? this.currentVehicle.speed : 0;
    }
  }

  private updateParticles(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < this.particlePool.length; i++) {
      const p = this.particlePool[i];
      if (!p.active) continue;
      anyChanged = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummyScale.set(0, 0, 0);
        _dummyPos.set(0, -50, 0);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.particleInstanced.setMatrixAt(i, _dummyMatrix);
        continue;
      }
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += p.vz * dt;
      const ratio = 1 - p.life / p.maxLife;
      const s = p.size * ratio;
      _dummyPos.set(p.x, p.y, p.z);
      _dummyScale.set(s, s, s);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      this.particleInstanced.setMatrixAt(i, _dummyMatrix);
      this.particleInstanced.setColorAt(i, p.color);
    }
    if (anyChanged) {
      this.particleInstanced.instanceMatrix.needsUpdate = true;
      if (this.particleInstanced.instanceColor) {
        this.particleInstanced.instanceColor.needsUpdate = true;
      }
    }
  }

  private spawnSkidMark(x: number, y: number, z: number, heading: number): void {
    const s = this.skidMarks[this.skidCursor];
    this.skidCursor = (this.skidCursor + 1) % this.skidMarks.length;
    s.active = true;
    s.x = x;
    s.y = y;
    s.z = z;
    s.heading = heading;
    s.life = 11.0;
    _dummyPos.set(x, y, z);
    _dummyQuat.setFromAxisAngle(_bulletUp, heading);
    _dummyScale.set(1, 1, 1);
    _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
    this.skidInstanced.setMatrixAt((this.skidCursor + this.skidMarks.length - 1) % this.skidMarks.length, _dummyMatrix);
    this.skidInstanced.instanceMatrix.needsUpdate = true;
  }

  private updateSkidMarks(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < this.skidMarks.length; i++) {
      const s = this.skidMarks[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        _dummyScale.set(0, 0, 0);
        _dummyPos.set(0, -50, 0);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.skidInstanced.setMatrixAt(i, _dummyMatrix);
        anyChanged = true;
      } else if (s.life < 2.2) {
        const w = s.life / 2.2;
        _dummyPos.set(s.x, s.y, s.z);
        _dummyQuat.setFromAxisAngle(_bulletUp, s.heading);
        _dummyScale.set(w, 1, w);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.skidInstanced.setMatrixAt(i, _dummyMatrix);
        anyChanged = true;
      }
    }
    if (anyChanged) {
      this.skidInstanced.instanceMatrix.needsUpdate = true;
    }
  }

  private updateShellCasings(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < this.shellPool.length; i++) {
      const sh = this.shellPool[i];
      if (!sh.active) continue;
      anyChanged = true;
      sh.life -= dt;
      if (sh.life <= 0) {
        sh.active = false;
        _dummyScale.set(0, 0, 0);
        _dummyPos.set(0, -50, 0);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.shellInstanced.setMatrixAt(i, _dummyMatrix);
        continue;
      }
      const floorY = (this.activeInterior ? -40 : this.world.getSurfaceHeight(sh.x, sh.z)) + 0.03;
      sh.vy -= 18 * dt;
      sh.x += sh.vx * dt;
      sh.z += sh.vz * dt;
      sh.y += sh.vy * dt;
      if (sh.y <= floorY) {
        sh.y = floorY;
        sh.vy = Math.abs(sh.vy) > 1.2 ? -sh.vy * 0.35 : 0;
        sh.vx *= 0.68;
        sh.vz *= 0.68;
      }
      sh.rx += dt * 16;
      sh.ry += dt * 12;
      _dummyPos.set(sh.x, sh.y, sh.z);
      _dummyQuat.setFromAxisAngle(_bulletUp, sh.ry);
      _dummyScale.set(1, 1, 1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      this.shellInstanced.setMatrixAt(i, _dummyMatrix);
    }
    if (anyChanged) {
      this.shellInstanced.instanceMatrix.needsUpdate = true;
    }
  }

  public toggleFestivalMode(): void {
    this.festivalMode = !this.festivalMode;
    if (this.festivalMode) {
      this.festivalFireworkTimer = 0.25;
    }
    if (this.world.festivalLanternCluster) {
      this.world.festivalLanternCluster.group.visible = this.festivalMode;
    }
    this.showBanner(
      'Diwali Festival Mode',
      this.festivalMode
        ? 'Diwali lanterns & sky fireworks bursting across Bharat!'
        : 'Festival Mode OFF',
      'neon',
    );
    this.emitHud();
  }

  public toggleAutoDrs(): void {
    this.autoDrs = !this.autoDrs;
    if (!this.autoDrs) {
      this.adaptiveDprScale = 1.0;
      this.throttledShadows = false;
      this.renderer.shadowMap.autoUpdate = true;
      this.renderer.shadowMap.needsUpdate = true;
      this.applyTargetDpr();
    }
    this.showBanner('Auto FPS Lock', this.autoDrs ? 'Dynamic Resolution Scaling (DRS) Active for 60 FPS' : 'DRS Locked to 100%', 'sunset');
    this.emitHud();
  }

  public startGullyCricket(): void {
    gameAudio.init();
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.playerX = -100.4;
    this.playerZ = 8;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerHeading = -Math.PI / 2;
    this.cricketController.startMatch();
    this.syncEquippedWeaponMesh();
    gameAudio.playMissionStart();
    this.showBanner(
      'REAL 3D GULLY CRICKET!',
      'A/D: Aim Shot · SPACE: Sixer Loft · J / Click: Drive · SHIFT: Defend · E: Exit',
      'neon',
    );
    this.emitHud();
  }

  public stopGullyCricket(): void {
    if (!this.cricketController.active) return;
    this.cricketController.stopMatch();
    this.syncEquippedWeaponMesh();
    this.showBanner('Left Crease', 'Cricket match forfeited.', 'alert');
    this.emitHud();
  }

  public adjustCricketAim(delta: number): void {
    this.cricketController.adjustAim(delta);
    this.emitHud();
  }

  public setCricketAim(value: number): void {
    this.cricketController.setAim(value);
    this.emitHud();
  }

  public swingCricketBat(kind: CricketShotKind = 'loft'): void {
    gameAudio.init();
    this.cricketController.swingShot(kind);
    this.emitHud();
  }

  public tryToggleTrailerHitch(): boolean {
    if (!this.currentVehicle || this.phase !== 'playing') return false;
    const v = this.currentVehicle;
    if (this.attachedTrailer && this.attachedTrailer.attachedToVehicleId === v.id) {
      this.attachedTrailer.attachedToVehicleId = null;
      const releasedName = this.attachedTrailer.name;
      this.attachedTrailer = null;
      gameAudio.playDoorClunk();
      this.showBanner('Trailer Detached', `${releasedName} unhitched cleanly.`, 'sunset');
      this.emitHud();
      return true;
    }
    const hitchKinds: VehicleKind[] = ['tractor', 'harvester', 'desi_truck', 'truck', 'thar_4x4', 'monster_truck'];
    if (!hitchKinds.includes(v.spec.kind)) return false;

    const rearX = v.x - Math.sin(v.heading) * (v.spec.length * 0.54);
    const rearZ = v.z - Math.cos(v.heading) * (v.spec.length * 0.54);
    let best: WorldTrailer | null = null;
    let bestDist = 9.0;
    for (const tr of this.world.trailers) {
      const frontX = tr.x + Math.sin(tr.heading) * tr.rig.hitchPointLocalZ;
      const frontZ = tr.z + Math.cos(tr.heading) * tr.rig.hitchPointLocalZ;
      const d = Math.min(Math.hypot(rearX - frontX, rearZ - frontZ), Math.hypot(v.x - tr.x, v.z - tr.z));
      if (d < bestDist) {
        bestDist = d;
        best = tr;
      }
    }
    if (!best) return false;
    best.attachedToVehicleId = v.id;
    this.attachedTrailer = best;
    gameAudio.playDoorClunk();
    this.spawnBurst(rearX, v.y + 0.8, rearZ, 10, 0xfacc15, 4.2);
    this.showBanner('Trailer Hitched!', `${best.name} connected (+50% Cargo/Harvest Bonus!). Press [H] to detach.`, 'neon');
    this.emitHud();
    return true;
  }

  public triggerHotwireAttempt(): void {
    const hw = this.hotwireState;
    if (!hw) return;
    gameAudio.playHotwireSpark();
    const hit = hw.cursorPct >= hw.targetStart && hw.cursorPct <= hw.targetStart + hw.targetWidth;
    if (hit) {
      if (hw.stage < hw.totalStages) {
        hw.stage += 1;
        hw.targetStart = 20 + Math.random() * 52;
        hw.targetWidth = 22;
        hw.timeLeft += 3.5;
        this.pushPopup(`WIRE ${hw.stage - 1}/${hw.totalStages} SPLICED!`, 'cyan');
      } else {
        const veh = this.world.vehicles.find((v) => v.id === hw.vehicleId);
        this.hotwireState = null;
        if (veh) {
          veh.isTraffic = false;
          veh.speed = 0;
          veh.rig.headlightMat.emissiveIntensity = 1.6;
          this.currentVehicle = veh;
          this.vehicleAirTime = 0;
          this.vehiclePuncturedTimer = 0;
          this.isSwimming = false;
          this.radioStation = this.savedCarStation;
          gameAudio.setRadioStation(this.radioStation);
          const kind = veh.spec.kind;
          this.activeRig.group.visible =
            this.cameraMode !== 'cockpit' &&
            (kind === 'convertible' || kind === 'lowrider');
          this.respect += 45;
          gameAudio.playDoorClunk();
          this.spawnBurst(veh.x, veh.y + 1.0, veh.z, 12, 0x22d3ee, 4.5);
          this.showBanner('ENGINE HOTWIRED!', `${veh.spec.name} unlocked cleanly! +45 Respect`, 'neon');
        }
      }
    } else {
      hw.timeLeft = Math.max(0, hw.timeLeft - 2.4);
      gameAudio.playCarAlarmChirp();
      this.pushPopup('WRONG WIRE! -2.4s', 'alert');
    }
    this.emitHud();
  }

  public cancelHotwire(): void {
    if (!this.hotwireState) return;
    this.hotwireState = null;
    this.showBanner('Hotwire Aborted', 'Backed away from the locked vehicle.', 'alert');
    this.emitHud();
  }

  private updateHotwire(dt: number): void {
    const hw = this.hotwireState;
    if (!hw) return;
    hw.timeLeft -= dt;
    hw.alarmCooldown -= dt;
    hw.cursorPct += hw.cursorDir * (105 + hw.stage * 28) * dt;
    if (hw.cursorPct >= 98) {
      hw.cursorPct = 98;
      hw.cursorDir = -1;
    } else if (hw.cursorPct <= 2) {
      hw.cursorPct = 2;
      hw.cursorDir = 1;
    }
    const veh = this.world.vehicles.find((v) => v.id === hw.vehicleId);
    if (veh) {
      const flash = Math.sin(this.elapsed * 18) > 0;
      veh.rig.headlightMat.emissiveIntensity = flash ? 3.2 : 0.4;
    }
    if (hw.alarmCooldown <= 0) {
      hw.alarmCooldown = 2.0;
      gameAudio.playCarAlarmChirp();
    }
    if (hw.timeLeft <= 0) {
      this.hotwireState = null;
      this.raiseWanted(1);
      if (veh) veh.rig.headlightMat.emissiveIntensity = 1.6;
      this.showBanner('HOTWIRE FAILED!', 'Car alarm alerted Leonida Patrol! (+1 Wanted Star)', 'alert');
    }
  }

  public startDhabaShift(): void {
    gameAudio.init();
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    const orders: Array<{ id: 'chai' | 'paratha' | 'lassi' | 'samosa'; label: string }> = [
      { id: 'chai', label: 'Masala Kulhad Chai' },
      { id: 'paratha', label: 'Desi Ghee Aloo Paratha' },
      { id: 'lassi', label: 'Sweet Punjabi Lassi' },
      { id: 'samosa', label: 'Crispy Chutney Samosa' },
    ];
    const names = ['Trucker Balwinder', 'Highway Rider Riya', 'Bazaar Seth Ji', 'Kisan Harpreet'];
    const pick = orders[Math.floor(Math.random() * orders.length)];
    this.dhabaShiftState = {
      customerName: names[Math.floor(Math.random() * names.length)],
      orderId: pick.id,
      orderLabel: pick.label,
      patience: 10,
      maxPatience: 10,
      served: 0,
      goal: 6,
      combo: 0,
      earnings: 0,
      timeLeft: 48,
    };
    gameAudio.playMissionStart();
    this.showBanner('DHABA OWNER SHIFT STARTED!', 'Serve matching orders using [1-4] or HUD buttons!', 'sunset');
    this.emitHud();
  }

  public serveDhabaOrder(dishId: 'chai' | 'paratha' | 'lassi' | 'samosa'): void {
    const ds = this.dhabaShiftState;
    if (!ds) return;
    gameAudio.init();
    if (dishId === ds.orderId) {
      ds.combo = Math.min(5, ds.combo + 1);
      ds.served += 1;
      const tip = 160 + ds.combo * 45;
      ds.earnings += tip;
      this.cash += tip;
      gameAudio.playCashRegister();
      this.spawnBurst(-97.5, 1.5, -49.5, 10, 0x34d399, 4.4);
      this.pushPopup(`Order Served! +$${tip} (${ds.combo}x Combo)`, 'gold');
    } else {
      ds.combo = 0;
      ds.patience = Math.max(0, ds.patience - 3.5);
      gameAudio.playImpact(0.5);
      this.pushPopup('Wrong Dish! Customer upset!', 'alert');
    }

    if (ds.served >= ds.goal) {
      const bonus = 500;
      this.cash += bonus;
      this.respect += 110;
      const total = ds.earnings + bonus;
      this.dhabaShiftState = null;
      gameAudio.playMissionComplete();
      this.showBanner('DHABA RUSH COMPLETE!', `Served ${ds.goal} hungry travelers! Earned +$${total.toLocaleString()} & +110 Respect!`, 'neon');
      this.saveCareer();
      this.emitHud();
      return;
    }

    const orders: Array<{ id: 'chai' | 'paratha' | 'lassi' | 'samosa'; label: string }> = [
      { id: 'chai', label: 'Masala Kulhad Chai' },
      { id: 'paratha', label: 'Desi Ghee Aloo Paratha' },
      { id: 'lassi', label: 'Sweet Punjabi Lassi' },
      { id: 'samosa', label: 'Crispy Chutney Samosa' },
    ];
    const names = ['Trucker Balwinder', 'Highway Rider Riya', 'Bazaar Seth Ji', 'Kisan Harpreet', 'Tourist Kabir'];
    const next = orders[Math.floor(Math.random() * orders.length)];
    ds.orderId = next.id;
    ds.orderLabel = next.label;
    ds.customerName = names[Math.floor(Math.random() * names.length)];
    ds.patience = ds.maxPatience;
    this.emitHud();
  }

  private updateDhabaShift(dt: number): void {
    const ds = this.dhabaShiftState;
    if (!ds) return;
    ds.timeLeft -= dt;
    ds.patience -= dt;
    if (ds.patience <= 0) {
      ds.combo = 0;
      ds.patience = ds.maxPatience;
      const orders: Array<{ id: 'chai' | 'paratha' | 'lassi' | 'samosa'; label: string }> = [
        { id: 'chai', label: 'Masala Kulhad Chai' },
        { id: 'paratha', label: 'Desi Ghee Aloo Paratha' },
        { id: 'lassi', label: 'Sweet Punjabi Lassi' },
        { id: 'samosa', label: 'Crispy Chutney Samosa' },
      ];
      const next = orders[Math.floor(Math.random() * orders.length)];
      ds.orderId = next.id;
      ds.orderLabel = next.label;
      this.pushPopup('Customer walked out! Combo reset.', 'alert');
    }
    if (ds.timeLeft <= 0) {
      const earned = ds.earnings;
      const served = ds.served;
      this.dhabaShiftState = null;
      this.respect += served * 15;
      this.showBanner('Dhaba Shift Ended', `Served ${served} orders · Total Shift Earnings $${earned.toLocaleString()}!`, 'sunset');
    }
  }

  public startRallyOrTriathlon(kind: 'chiliad_rally' | 'triathlon'): void {
    gameAudio.init();
    if (this.activeRace) {
      this.activeRace = null;
      for (const r of this.world.raceRivals) r.rig.group.visible = false;
    }
    if (kind === 'chiliad_rally') {
      const cps = [
        { x: -168, z: -136, label: 'Foothill Dirt Switchback', stage: 'Hill Climb 1/7' },
        { x: -186, z: -152, label: 'Pine Ridge Ascent', stage: 'Hill Climb 2/7' },
        { x: -202, z: -164, label: 'Cliff Hairpin Turn', stage: 'Ridge Climb 3/7' },
        { x: -212, z: -172, label: 'West Summit Approach', stage: 'Steep Ridge 4/7' },
        { x: -217, z: -182, label: 'Snowline Loop', stage: 'Peak Ridge 5/7' },
        { x: -222, z: -179, label: 'Timber Shed Hairpin', stage: 'Final Climb 6/7' },
        { x: -220, z: -176, label: 'Mount Chiliad Summit Ramp!', stage: 'SUMMIT FINISH' },
      ];
      this.rallyTriathlonState = {
        kind: 'chiliad_rally',
        title: 'Mount Chiliad Off-Road Rally',
        stageLabel: cps[0].stage,
        checkpoint: 0,
        totalCheckpoints: cps.length,
        timeLeft: 95,
        prize: 2800,
        checkpoints: cps,
      };
      this.world.raceBeaconGroup.position.set(cps[0].x, this.world.getSurfaceHeight(cps[0].x, cps[0].z), cps[0].z);
      this.world.raceBeaconGroup.visible = true;
      gameAudio.playMissionStart();
      this.showBanner('MOUNT CHILIAD OFF-ROAD RALLY!', `Climb 7 mountain trail checkpoints to the Summit for $2,800!`, 'sunset');
    } else {
      const cps = [
        { x: 118, z: 12, label: 'Vice Surf Entry Buoy', stage: 'SWIM LEG 1/3' },
        { x: 142, z: -6, label: 'Outer Reef Sea Buoy', stage: 'SWIM LEG 2/3' },
        { x: 132, z: -28, label: 'Starfish Channel Turn', stage: 'SWIM LEG 3/3' },
        { x: 102, z: -36, label: 'Ocean Drive Beach Transition', stage: 'SPRINT LEG 1/2' },
        { x: 78, z: -12, label: 'Ocean Drive Palm Sprint', stage: 'SPRINT LEG 2/2' },
        { x: 68, z: 20, label: 'Beach Akhaada Gym Finish Line!', stage: 'IRONMAN FINISH' },
      ];
      this.rallyTriathlonState = {
        kind: 'triathlon',
        title: 'Vice Beach Ironman Triathlon',
        stageLabel: cps[0].stage,
        checkpoint: 0,
        totalCheckpoints: cps.length,
        timeLeft: 135,
        prize: 3200,
        checkpoints: cps,
      };
      this.world.raceBeaconGroup.position.set(cps[0].x, this.world.getSurfaceHeight(cps[0].x, cps[0].z), cps[0].z);
      this.world.raceBeaconGroup.visible = true;
      gameAudio.playMissionStart();
      this.showBanner('VICE BEACH IRONMAN TRIATHLON!', `Swim ocean buoys then sprint Ocean Drive for $3,200 + +8 Stamina!`, 'neon');
    }
    this.emitHud();
  }

  public startSniperContract(): void {
    gameAudio.init();
    if (this.sniperContractState) {
      this.showBanner('Active Contract', `Eliminate ${this.sniperContractState.targetName} in ${this.sniperContractState.district}!`, 'alert');
      this.emitHud();
      return;
    }
    const contracts = [
      { targetName: 'Don Mateo Vance', district: 'Starfish Island Compound', x: 234, z: -26 },
      { targetName: 'Cartel Chief Salazar', district: 'Vice Port Container Yard', x: 96, z: 148 },
      { targetName: 'Syndicate BrokerViktor', district: 'Escobar Hangar Apron', x: -134, z: -14 },
      { targetName: 'Kala Bhai Underboss', district: 'Downtown Plaza Terrace', x: -18, z: 18 },
    ];
    const pick = contracts[Math.floor(Math.random() * contracts.length)];
    const targetId = `sniper_vip_${Date.now()}`;
    const bossRig = createNpcCharacter(0xf43f5e, 0x0f172a, 0xc28a68, false, this.textures, 'rifle', 'gang');
    const by = this.world.getSurfaceHeight(pick.x, pick.z);
    bossRig.group.position.set(pick.x, by, pick.z);
    this.scene.add(bossRig.group);
    this.world.npcs.push({
      id: targetId,
      role: 'gang',
      archetype: 'gang',
      rig: bossRig,
      x: pick.x,
      z: pick.z,
      homeX: pick.x,
      homeZ: pick.z,
      heading: 0,
      lookYaw: 0,
      walkCycle: 0,
      speed: 2.9,
      hp: 180,
      maxHp: 180,
      state: 'fighting',
      reactionState: 'none',
      reactionTimer: 0,
      chatterCooldown: 8,
      weapon: 'rifle',
      downedTimer: 0,
      attackCooldown: 0.9,
      missionEnemy: true,
      waypoints: [{ x: pick.x, z: pick.z }, { x: pick.x + 5, z: pick.z + 4 }],
      wpIndex: 0,
      pauseTimer: 0,
    });
    for (let g = 0; g < 2; g++) {
      const gx = pick.x + (g === 0 ? -3.2 : 3.2);
      const gz = pick.z + 2.4;
      const gRig = createNpcCharacter(0x1e293b, 0x0f172a, 0xb87d56, false, this.textures, 'smg', 'gang');
      gRig.group.position.set(gx, this.world.getSurfaceHeight(gx, gz), gz);
      this.scene.add(gRig.group);
      this.world.npcs.push({
        id: `sniper_guard_${Date.now()}_${g}`,
        role: 'gang',
        archetype: 'bouncer',
        rig: gRig,
        x: gx,
        z: gz,
        homeX: gx,
        homeZ: gz,
        heading: 0,
        lookYaw: 0,
        walkCycle: 0,
        speed: 3.1,
        hp: 95,
        maxHp: 95,
        state: 'fighting',
        reactionState: 'none',
        reactionTimer: 0,
        chatterCooldown: 10,
        weapon: 'smg',
        downedTimer: 0,
        attackCooldown: 1.0,
        missionEnemy: true,
        waypoints: [{ x: gx, z: gz }],
        wpIndex: 0,
        pauseTimer: 0,
      });
    }
    this.sniperContractState = {
      targetName: pick.targetName,
      district: pick.district,
      timeLeft: 95,
      rewardCash: 2200,
      sniperBonus: 600,
      targetX: pick.x,
      targetZ: pick.z,
      targetNpcId: targetId,
    };
    // Grant Sniper Rifle clip if already unlocked so player can snipe cleanly
    const snp = this.weapons.find((w) => w.id === 'sniper');
    if (snp && !snp.unlocked) {
      snp.unlocked = true;
      snp.ammo = snp.maxMag;
      snp.reserveAmmo = 10;
    }
    gameAudio.playMissionStart();
    this.showBanner('ASSASSINATION CONTRACT!', `Eliminate ${pick.targetName} at ${pick.district} (+$600 Long-Shot Sniper Bonus)!`, 'alert');
    this.emitHud();
  }

  private updateBossAmbushSpawner(dt: number): void {
    if (this.bossAmbushState) {
      const alive = this.world.npcs.find((n) => n.id === this.bossAmbushState?.bossNpcId && n.state !== 'downed');
      if (!alive) this.bossAmbushState = null;
      return;
    }
    this.bossAmbushCooldown -= dt;
    if (this.bossAmbushCooldown > 0 || this.wantedStars < 3 || this.activeInterior !== null) return;
    if (this.cricketController.active || this.dhabaShiftState || this.hotwireState) return;
    if (this.world.npcs.length >= 90) return;

    this.bossAmbushCooldown = 75;
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    if (this.isWaterAt(px, pz)) return;

    const ang = Math.random() * Math.PI * 2;
    const bx = THREE.MathUtils.clamp(px + Math.cos(ang) * 26, -240, 270);
    const bz = THREE.MathUtils.clamp(pz + Math.sin(ang) * 26, -180, 200);
    if (this.isWaterAt(bx, bz)) return;

    const bossId = `gang_boss_ambush_${Date.now()}`;
    const bossRig = createNpcCharacter(0x991b1b, 0x090d16, 0xb87d56, false, this.textures, 'rifle', 'gang');
    bossRig.group.position.set(bx, this.world.getSurfaceHeight(bx, bz), bz);
    this.scene.add(bossRig.group);
    this.world.npcs.push({
      id: bossId,
      role: 'gang',
      archetype: 'gang',
      rig: bossRig,
      x: bx,
      z: bz,
      homeX: bx,
      homeZ: bz,
      heading: Math.atan2(px - bx, bz ? pz - bz : 1),
      lookYaw: 0,
      walkCycle: 0,
      speed: 3.4,
      hp: 260,
      maxHp: 260,
      state: 'fighting',
      reactionState: 'none',
      reactionTimer: 0,
      chatterCooldown: 6,
      weapon: 'rifle',
      downedTimer: 0,
      attackCooldown: 0.75,
      missionEnemy: true,
      waypoints: [{ x: px, z: pz }],
      wpIndex: 0,
      pauseTimer: 0,
    });
    for (let i = 0; i < 2; i++) {
      const gx = bx + (i === 0 ? -2.4 : 2.4);
      const gz = bz + 1.8;
      const gRig = createNpcCharacter(0x7c3aed, 0x111827, 0xb87d56, false, this.textures, 'smg', 'gang');
      gRig.group.position.set(gx, this.world.getSurfaceHeight(gx, gz), gz);
      this.scene.add(gRig.group);
      this.world.npcs.push({
        id: `boss_hench_${Date.now()}_${i}`,
        role: 'gang',
        archetype: 'gang',
        rig: gRig,
        x: gx,
        z: gz,
        homeX: gx,
        homeZ: gz,
        heading: 0,
        lookYaw: 0,
        walkCycle: 0,
        speed: 3.3,
        hp: 105,
        maxHp: 105,
        state: 'fighting',
        reactionState: 'none',
        reactionTimer: 0,
        chatterCooldown: 8,
        weapon: 'smg',
        downedTimer: 0,
        attackCooldown: 0.9,
        missionEnemy: true,
        waypoints: [{ x: px, z: pz }],
        wpIndex: 0,
        pauseTimer: 0,
      });
    }
    this.bossAmbushState = { bossNpcId: bossId, driverSuvId: '' };
    gameAudio.playPoliceScanner();
    this.emitNpcChatter('Rival Boss', 'Pack him up boys! Nobody moves in our district alive!');
    this.showBanner('RIVAL GANG BOSS AMBUSH!', 'Cartel Hit Squad & Boss arrived! Drop the Boss for +$1,500 Bounty!', 'alert');
  }

  private updateDynamicSpikeStrips(dt: number): void {
    const chaseActive =
      this.wantedStars >= 3 &&
      this.phase === 'playing' &&
      this.activeInterior === null &&
      this.currentVehicle !== null &&
      this.currentVehicle.spec.kind !== 'helicopter' &&
      this.currentVehicle.spec.kind !== 'seaplane' &&
      this.currentVehicle.spec.kind !== 'fighter_jet' &&
      this.currentVehicle.spec.kind !== 'boat' &&
      this.currentVehicle.spec.kind !== 'jetski' &&
      this.currentVehicle.spec.kind !== 'submarine';

    if (chaseActive && Math.abs(this.currentVehicle!.speed) > 9.5) {
      this.spikeDeployCooldown -= dt;
      if (this.spikeDeployCooldown <= 0) {
        this.spikeDeployCooldown = 14.5;
        const v = this.currentVehicle!;
        const sx = THREE.MathUtils.clamp(v.x + Math.sin(v.heading) * 24, -240, 270);
        const sz = THREE.MathUtils.clamp(v.z + Math.cos(v.heading) * 24, -180, 200);
        if (!this.isWaterAt(sx, sz)) {
          const slot = this.dynamicSpikeStrips.find((s) => !s.active) ?? this.dynamicSpikeStrips[0];
          const sy = this.world.getSurfaceHeight(sx, sz);
          slot.active = true;
          slot.x = sx;
          slot.y = sy;
          slot.z = sz;
          slot.heading = v.heading;
          slot.timer = 16;
          slot.mesh.position.set(sx, sy + 0.02, sz);
          slot.mesh.rotation.y = v.heading;
          slot.mesh.visible = true;
          gameAudio.playPoliceScanner();
          this.emitNpcChatter('State Patrol', 'Stinger Spike Strip deployed ahead of suspect!');
        }
      }
    }

    for (const s of this.dynamicSpikeStrips) {
      if (!s.active) continue;
      s.timer -= dt;
      if (
        this.currentVehicle &&
        this.vehiclePuncturedTimer <= 0 &&
        this.currentVehicle.spec.kind !== 'rhino' &&
        Math.abs(this.currentVehicle.y - s.y) < 1.5 &&
        Math.hypot(this.currentVehicle.x - s.x, this.currentVehicle.z - s.z) < 3.2
      ) {
        this.vehiclePuncturedTimer = 6.5;
        this.cameraShake = Math.max(this.cameraShake, 0.45);
        gameAudio.playSpikePop();
        this.spawnBurst(s.x, s.y + 0.35, s.z, 12, 0xfacc15, 5.4);
        this.damageVehicle(this.currentVehicle, 14);
        this.showBanner('TYRES SHREDDED BY SPIKE STRIP!', 'Patrol stinger burst your tyres for 6.5s!', 'alert');
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      if (s.timer <= 0) {
        s.active = false;
        s.mesh.visible = false;
      }
    }
  }

  public callBhaicharaSquad(): void {
    gameAudio.init();
    const cost = 350;
    if (this.cash < cost && this.gameMode !== 'sandbox') {
      this.showBanner('Bhaichara Squad', `Need $${cost} for Desi Squad backup call!`, 'alert');
      this.emitHud();
      return;
    }
    if (this.gameMode !== 'sandbox') this.cash -= cost;
    this.squadActive = true;
    this.unlockAchievement('bhaichara_squad');
    for (let i = 0; i < 2; i++) {
      const ang = (i / 2) * Math.PI * 2;
      const sx = this.playerX + Math.cos(ang) * 3.5;
      const sz = this.playerZ + Math.sin(ang) * 3.5;
      const rig = createNpcCharacter(0x0f172a, 0x1d4ed8, 0xb47b56, false, this.textures, 'rifle', 'gang');
      rig.group.position.set(sx, 0, sz);
      this.scene.add(rig.group);
      this.world.npcs.push({
        id: `bhaichara_squad_${Date.now()}_${i}`,
        role: 'gang',
        archetype: 'gang',
        rig,
        x: sx,
        z: sz,
        homeX: sx,
        homeZ: sz,
        heading: 0,
        lookYaw: 0,
        walkCycle: 0,
        speed: 3.4,
        hp: 160,
        maxHp: 160,
        state: 'walking',
        reactionState: 'none',
        reactionTimer: 0,
        chatterCooldown: 4,
        weapon: 'rifle',
        downedTimer: 0,
        attackCooldown: 0.6,
        missionEnemy: false,
        isAlly: true,
        waypoints: [{ x: sx, z: sz }],
        wpIndex: 0,
        pauseTimer: 0,
      });
    }
    gameAudio.playMissionStart();
    this.spawnBurst(this.playerX, 1.5, this.playerZ, 16, 0x22d3ee, 5.2);
    this.showBanner('Bhaichara Squad Deployed!', '2 armed Desi bodyguards arrived for backup (-$350)!', 'neon');
    this.emitHud();
  }

  private emitHud(): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const nearestCar =
      !this.currentVehicle && !this.isRidingFerris
        ? this.findNearestDrivableVehicle(this.isSwimming ? 7.2 : 5.6)
        : null;
    const nearbySpot: InteractiveSpot | null = this.isRidingMetro
      ? {
          id: 'spot_metro_exit',
          kind: 'metro_station',
          name: 'Vice Elevated Metro',
          actionLabel: 'Exit Vice Metro',
          x: px,
          z: pz,
          cost: 0,
          rewardRespect: 0,
          staminaBoost: 0,
        }
      : this.isRidingFerris
        ? {
            id: 'spot_ferris_exit',
            kind: 'ferris',
            name: 'Del Perro Neon Ferris Wheel',
            actionLabel: 'Exit Ferris Wheel',
            x: 126,
            z: -22,
            cost: 0,
            rewardRespect: 0,
            staminaBoost: 0,
          }
        : !this.currentVehicle && !this.activeGta6Interior && this.airportSystem?.isNearParkedPlane(px, pz)
          ? {
              id: 'spot_inspect_plane',
              kind: 'airport_terminal',
              name: 'Air Bharat A320',
              actionLabel: 'Look Inside Plane',
              x: px,
              z: pz,
              cost: 0,
              rewardRespect: 0,
              staminaBoost: 0,
            }
          : !this.currentVehicle && !this.activeGta6Interior && this.railwaySystem?.isNearParkedTrain(px, pz)
            ? {
                id: 'spot_inspect_train',
                kind: 'metro_station',
                name: 'Vande Bharat Express',
                actionLabel: 'Look Inside Train',
                x: px,
                z: pz,
                cost: 0,
                rewardRespect: 0,
                staminaBoost: 0,
              }
            : this.activeGta6Interior === 'iron_gym' && !this.activeGymStation && this.gta6Interiors
              ? (() => {
                  const st = this.gta6Interiors.gym.findNearbyStation(px, pz);
                  if (!st) return null;
                  const verb = st.posture === 'Seated' || st.posture === 'Lying' ? 'Sit & ' : 'Use ';
                  return {
                    id: `spot_gym_${st.id}`,
                    kind: 'gym' as const,
                    name: st.name,
                    actionLabel: `${verb}${st.name}`,
                    x: GYM_ROOM_CX + st.localX,
                    z: GYM_ROOM_CZ + st.localZ,
                    cost: 0,
                    rewardRespect: st.respectGain,
                    staminaBoost: 100,
                  };
                })()
              : this.findNearestInteractiveSpot(6.2);
    const nextDef = this.world.chapters[this.nextChapterIndex % this.world.chapters.length];
    const eqSpec = this.getWeaponSpec(this.equippedWeapon);
    const aimTarget = this.findAimTargetNpc(eqSpec.range, 0.72);
    const missionEnemiesLeft = this.getRemainingMissionEnemies();

    const blips: MinimapBlip[] = [];
    const activeSpots = this.stateWorlds?.active ? this.stateWorlds.active.spots : this.world.spots;
    for (const spot of activeSpots) {
      blips.push({
        x: spot.x,
        z: spot.z,
        type: spot.kind === 'gym' ? 'gym' : 'store',
      });
    }
    if (this.stateWorlds?.active) {
      for (const lm of this.stateWorlds.active.extras.landmarks) {
        blips.push({ x: lm.x, z: lm.z, type: 'mission' });
      }
    }
    for (const v of this.world.vehicles) {
      if (v === this.currentVehicle || v.wrecked) continue;
      blips.push({
        x: v.x,
        z: v.z,
        type: v.isPatrol ? 'patrol' : 'vehicle',
        heading: v.heading,
      });
    }
    if (this.chopperActive) {
      blips.push({
        x: this.chopperX,
        z: this.chopperZ,
        type: 'patrol',
      });
    }
    for (const npc of this.world.npcs) {
      if (npc.state === 'downed') continue;
      if (npc.isAlly) {
        blips.push({ x: npc.x, z: npc.z, type: 'ally' });
      } else if (npc.role === 'gang' || npc.missionEnemy) {
        blips.push({ x: npc.x, z: npc.z, type: 'enemy' });
      }
    }
    for (const s of this.world.stashes) {
      if (!s.collected) blips.push({ x: s.x, z: s.z, type: 'stash' });
    }
    for (const rp of this.world.rampages) {
      if (!rp.completed && !rp.active) blips.push({ x: rp.x, z: rp.z, type: 'rampage' });
    }
    for (const trap of this.world.speedTraps) {
      blips.push({ x: trap.x, z: trap.z, type: 'speedtrap' });
    }
    for (const turf of this.world.turfs) {
      if (!turf.captured) blips.push({ x: turf.x, z: turf.z, type: 'turf' });
    }
    if (this.activeJob) {
      blips.push({ x: this.activeJob.targetX, z: this.activeJob.targetZ, type: 'job' });
    }
    if (this.activeRace) {
      const cp = this.world.raceCheckpoints[this.activeRace.checkpoint];
      if (cp) {
        blips.push({ x: cp.x, z: cp.z, type: 'race' });
      }
    }
    if (this.rallyTriathlonState) {
      const cp = this.rallyTriathlonState.checkpoints[this.rallyTriathlonState.checkpoint];
      if (cp) blips.push({ x: cp.x, z: cp.z, type: 'race' });
    }
    if (this.sniperContractState) {
      blips.push({ x: this.sniperContractState.targetX, z: this.sniperContractState.targetZ, type: 'enemy' });
    }
    for (const st of this.world.gasStations) {
      blips.push({ x: st.x, z: st.z, type: 'gas_station' });
    }
    if (this.phase === 'playing' && this.activeInterior === null) {
      blips.push({ x: this.partnerX, z: this.partnerZ, type: 'ally' });
    }
    if (this.customWaypoint) {
      blips.push({ x: this.customWaypoint.x, z: this.customWaypoint.z, type: 'waypoint' });
    }
    if (this.activeWorldEvent) {
      blips.push({ x: this.activeWorldEvent.x, z: this.activeWorldEvent.z, type: 'rampage' });
    }
    if (this.activeMission) {
      const wp = this.activeMission.def.waypoints[this.activeMission.step];
      blips.push({ x: wp.x, z: wp.z, type: 'waypoint' });
    } else {
      blips.push({ x: nextDef.startPos.x, z: nextDef.startPos.z, type: 'mission' });
    }

    const turfs: TurfZoneState[] = this.world.turfs.map((t) => {
      let enemiesLeft = 0;
      if (!t.captured) {
        for (const npc of this.world.npcs) {
          if (npc.role === 'gang' && !npc.isAlly && npc.state !== 'downed' && Math.hypot(npc.x - t.x, npc.z - t.z) <= t.radius + 8) {
            enemiesLeft += 1;
          }
        }
      }
      return {
        id: t.id,
        name: t.name,
        x: t.x,
        z: t.z,
        radius: t.radius,
        captured: t.captured,
        enemiesLeft,
        wave: t.wave,
        maxWaves: t.maxWaves,
      };
    });

    const modVehicle = this.getGarageTargetVehicle();

    const mapPx =
      this.activeInterior === 'malibu'
        ? 214
        : this.activeInterior === 'bank'
          ? -19
          : this.activeInterior === 'mansion'
            ? 244
            : this.activeInterior === 'gator_bar'
              ? -68
              : this.activeInterior === 'airport_terminal'
                ? -142
                : this.activeInterior === 'vice_mall'
                  ? 104
                  : px;
    const mapPz =
      this.activeInterior === 'malibu'
        ? 46
        : this.activeInterior === 'bank'
          ? -32
          : this.activeInterior === 'mansion'
            ? -14
            : this.activeInterior === 'gator_bar'
              ? 152
              : this.activeInterior === 'airport_terminal'
                ? -2
                : this.activeInterior === 'vice_mall'
                  ? -100
                  : pz;
    const districtLabel =
      this.activeInterior === 'malibu'
          ? 'Malibu Club Interior'
          : this.activeInterior === 'bank'
            ? 'Reserve Bank Vault'
            : this.activeInterior === 'mansion'
              ? 'Vercetti Mansion Hall'
              : this.activeInterior === 'gator_bar'
                ? 'Grassrivers Gator Bar'
                : this.activeInterior === 'airport_terminal'
                  ? 'Escobar Intl Terminal'
                  : this.activeInterior === 'vice_mall'
                    ? 'North Point Vice Mall'
                    : this.stateWorlds?.active
                      ? this.stateWorlds.active.stateInfo.name
                      : this.activeIndianStateOverride &&
                          Math.hypot(px - this.activeIndianStateOverride.x, pz - this.activeIndianStateOverride.z) <= 26
                        ? this.activeIndianStateOverride.name
                        : this.world.getDistrictAt(px, pz);

    const nearbyZip = this.findNearestZipline(4.8);
    this.onHudUpdate({
      phase: this.phase,
      protagonist: this.protagonist,
      mode: this.currentVehicle ? 'driving' : 'foot',
      isSwimming: this.isSwimming,
      isDiving: this.isDiving,
      oxygen: Math.round(this.oxygen),
      isParachuting: this.isParachuting,
      parachuteOpen: this.parachuteOpen,
      isZiplining: this.activeZipline !== null,
      nearbyZiplineLabel: nearbyZip ? nearbyZip.line.label : null,
      isRidingFerris: this.isRidingFerris,
      isCrouching: this.isCrouching,
      isAiming: this.isAiming,
      isSniperScoped: this.isAiming && this.equippedWeapon === 'sniper' && !this.currentVehicle,
      partnerMode: this.partnerMode,
      vehicleName: this.currentVehicle ? this.currentVehicle.spec.name : null,
      vehicleKind: this.currentVehicle ? this.currentVehicle.spec.kind : null,
      vehicleHp: this.currentVehicle
        ? Math.max(0, Math.round((this.currentVehicle.hp / this.currentVehicle.maxHp) * 100))
        : null,
      vehicleFuel: this.currentVehicle ? Math.round(this.currentVehicle.fuel) : null,
      vehiclePunctured: this.vehiclePuncturedTimer > 0,
      speedKmh: this.currentVehicle ? Math.round(Math.abs(this.currentVehicle.speed) * 4.4) : 0,
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      armor: Math.round(this.armor),
      hunger: Math.round(this.hunger),
      cash: this.cash,
      respect: this.respect,
      kills: this.kills,
      fitnessLevel: this.fitnessLevel,
      stamina: Math.round(this.stamina),
      wantedStars: this.wantedStars,
      policeChopperActive: this.chopperActive,
      activeInterior: this.activeInterior,
      radioStation: this.radioStation,
      district: districtLabel,
      playerX: mapPx,
      playerZ: mapPz,
      playerHeading: this.currentVehicle ? this.currentVehicle.heading : this.playerHeading,
      nearbyVehicleName: nearestCar ? nearestCar.spec.name : null,
      nearbySpot,
      equippedWeapon: this.equippedWeapon,
      weapons: this.weapons.map((w) => ({ ...w })),
      weaponMods: { ...this.weaponMods },
      reloading: this.reloadTimer > 0,
      inventory: this.inventory.map((i) => ({ ...i })),
      aimTargetHostile: Boolean(aimTarget),
      missionEnemiesLeft,
      activeOutfit: { ...this.activeOutfit },
      activeHair: { ...this.activeHair },
      sunglassesOn: { ...this.sunglassesOn },
      maskOn: { ...this.maskOn },
      customGlbName: { ...this.customGlbName },
      customGlbMeta: { ...this.customGlbMeta },
      activeJob: this.activeJob ? { ...this.activeJob } : null,
      activeRace: this.activeRace ? { ...this.activeRace } : null,
      rampageActive: this.activeRampage
        ? {
            name: this.activeRampage.name,
            kills: this.activeRampage.kills,
            targetKills: this.activeRampage.targetKills,
            timeLeft: Math.ceil(this.activeRampage.timeLeft),
          }
        : null,
      importExportDelivered: [...this.importExportDelivered],
      importExportTargets: [...this.importExportTargets],
      uniqueStuntsCompleted: this.world.stuntRamps.filter((r) => r.completed).length,
      totalUniqueStunts: this.world.stuntRamps.length,
      turfs,
      properties: this.world.properties.map((p) => ({ ...p })),
      heistCooldownSec: Math.ceil(this.heistCooldown),
      activeModal: this.activeModal,
      currentVehicleMod: modVehicle
        ? {
            colorIndex: modVehicle.modColorIndex,
            turbo: modVehicle.turbo,
            neon: modVehicle.neon,
            spoiler: modVehicle.spoiler,
            truckArt: modVehicle.truckArt,
            rimStyle: modVehicle.rimStyle,
            suspensionMode: modVehicle.suspensionMode,
            windowTint: modVehicle.windowTint,
            hornStyle: modVehicle.hornStyle,
          }
        : null,
      festivalMode: this.festivalMode,
      autoDrs: this.autoDrs,
      squadActive: this.squadActive,
      railCrossingClosed: this.railCrossingClosed,
      vipSirenOn: this.vipSirenOn && Boolean(this.currentVehicle),
      gullyCricketState: this.cricketController.getHudState(),
      hotwireState: this.hotwireState
        ? {
            vehicleName: this.hotwireState.vehicleName,
            stage: this.hotwireState.stage,
            totalStages: this.hotwireState.totalStages,
            cursorPct: this.hotwireState.cursorPct,
            targetStart: this.hotwireState.targetStart,
            targetWidth: this.hotwireState.targetWidth,
            timeLeft: this.hotwireState.timeLeft,
          }
        : null,
      dhabaShiftState: this.dhabaShiftState
        ? {
            customerName: this.dhabaShiftState.customerName,
            orderId: this.dhabaShiftState.orderId,
            orderLabel: this.dhabaShiftState.orderLabel,
            patiencePct: Math.max(0, Math.round((this.dhabaShiftState.patience / this.dhabaShiftState.maxPatience) * 100)),
            served: this.dhabaShiftState.served,
            goal: this.dhabaShiftState.goal,
            combo: this.dhabaShiftState.combo,
            earnings: this.dhabaShiftState.earnings,
            timeLeft: this.dhabaShiftState.timeLeft,
          }
        : null,
      rallyTriathlonState: this.rallyTriathlonState
        ? {
            kind: this.rallyTriathlonState.kind,
            title: this.rallyTriathlonState.title,
            stageLabel: this.rallyTriathlonState.stageLabel,
            checkpoint: this.rallyTriathlonState.checkpoint,
            totalCheckpoints: this.rallyTriathlonState.totalCheckpoints,
            timeLeft: this.rallyTriathlonState.timeLeft,
            prize: this.rallyTriathlonState.prize,
          }
        : null,
      sniperContractState: this.sniperContractState
        ? {
            targetName: this.sniperContractState.targetName,
            district: this.sniperContractState.district,
            distanceM: Math.round(Math.hypot(px - this.sniperContractState.targetX, pz - this.sniperContractState.targetZ)),
            timeLeft: this.sniperContractState.timeLeft,
            rewardCash: this.sniperContractState.rewardCash,
            sniperBonus: this.sniperContractState.sniperBonus,
          }
        : null,
      bossAmbushActive: Boolean(this.bossAmbushState),
      attachedTrailerName: this.attachedTrailer ? this.attachedTrailer.name : null,
      nearbyTrailerName: (() => {
        if (!this.currentVehicle || this.attachedTrailer) return null;
        const hitchKinds: VehicleKind[] = ['tractor', 'harvester', 'desi_truck', 'truck', 'thar_4x4', 'monster_truck'];
        if (!hitchKinds.includes(this.currentVehicle.spec.kind)) return null;
        const v = this.currentVehicle;
        for (const tr of this.world.trailers) {
          if (Math.hypot(v.x - tr.x, v.z - tr.z) < 9.5) return tr.name;
        }
        return null;
      })(),
      muscle: Math.round(this.muscle),
      fat: Math.round(this.fat),
      beardStyle: { ...this.beardStyle },
      tattooStyle: { ...this.tattooStyle },
      sprayTagsPainted: this.world.sprayTags.filter((t) => t.painted).length,
      totalSprayTags: this.world.sprayTags.length,
      groveHomieCount: this.world.npcs.filter((n) => n.isAlly && n.state !== 'downed').length,
      schoolMedals: { ...this.schoolMedals },
      turfWarState: (() => {
        const activeTurf = turfs.find((t) => !t.captured && Math.hypot(px - t.x, pz - t.z) <= t.radius + 8);
        return activeTurf
          ? {
              turfName: activeTurf.name,
              wave: activeTurf.wave ?? 1,
              maxWaves: activeTurf.maxWaves ?? 3,
              enemiesLeft: activeTurf.enemiesLeft,
            }
          : null;
      })(),
      lowriderBattle: this.lowriderBattle ? { ...this.lowriderBattle } : null,
      basketballState: this.basketballState ? { ...this.basketballState } : null,
      burglaryState: this.burglaryState ? { ...this.burglaryState } : null,
      schoolState: this.schoolState ? { ...this.schoolState } : null,
      airportFlight: this.airportSystem ? this.airportSystem.getHudState(px, pz) : null,
      railwayJourney: this.railwaySystem ? this.railwaySystem.getHudState(px, pz) : null,
      funExtras: (() => {
        const pl = gameAudio.getPlaylistInfo();
        const ride = this.funExtras?.getActiveRide() ?? null;
        const targetKind = this.getTargetCustomVehicleKind();
        const customVeh = this.customVehicles.get(targetKind) ?? null;
        return {
          grappleActive: Boolean(this.funExtras?.isGrappling()),
          grappleCooldown: this.funExtras ? this.funExtras.getGrappleCooldown() : 0,
          wingsuitActive: Boolean(this.funExtras?.isWingsuitActive()),
          diwaliActive: Boolean(this.funExtras?.isDiwaliActive()),
          holiActive: Boolean(this.funExtras?.isHoliActive()),
          activeRide: ride ? ride.kind : null,
          activeRideLabel: ride ? ride.label : null,
          balloonActive: Boolean(this.funExtras?.isBalloonActive()),
          balloonAltM: this.funExtras ? Math.round(this.funExtras.getBalloonAltM((x, z) => this.world.getSurfaceHeight(x, z))) : 0,
          ropewayActive: Boolean(this.funExtras?.isRopewayActive()),
          nearbyFunPrompt: this.funExtras ? this.funExtras.getNearbyPrompt(px, pz) : null,
          playlistCount: pl.count,
          playlistTrackName: pl.trackName,
          playlistPlaying: pl.playing,
          customGlbScale: { ...this.customGlbScale },
          customGlbArmRelax: { ...this.customGlbArmRelax },
          customVehicleName: customVeh ? customVeh.fileName : null,
          customVehicleKind: customVeh ? targetKind : this.currentVehicle?.spec.kind ?? null,
          customMap: this.customMapSystem
            ? this.customMapSystem.getHudState()
            : { ...DEFAULT_CUSTOM_MAP_HUD, settings: { ...DEFAULT_CUSTOM_MAP_HUD.settings } },
        };
      })(),
      activeBiome: this.stateWorlds?.active ? this.stateWorlds.active.biome : 'main',
      activeStateId: this.stateWorlds?.activeStateId ?? 'delhi',
      biomeMission: this.stateWorlds?.missionState ? { ...this.stateWorlds.missionState } : null,
      isRidingGondola: this.isRidingGondola,
      openMapSignal: this.openMapSignal,
      isInCover: this.isInCover,
      isSitting: this.isSitting,
      isCarryingNpc: Boolean(this.carriedNpc),
      isRefueling: Boolean(this.refuelState),
      refuelPct: this.refuelState ? Math.min(100, (this.refuelState.timer / this.refuelState.dur) * 100) : 0,
      carWashActive: this.carWashTimer > 0,
      crashFlashAlpha: this.crashFlashAlpha,
      meleeComboStep: this.meleeComboStep,
      nearbyContextPrompt: this.nearbyContextPrompt,
      turnSignal: this.turnSignal,
      seatbeltOn: this.seatbeltOn,
      isReversing: Boolean(this.currentVehicle && this.currentVehicle.speed < -0.6),
      isBurnout: this.isBurnout,
      isWheelie: this.isWheelie,
      isStoppie: this.isStoppie,
      lookBehind: this.lookBehind,
      killCamActive: Boolean(this.killCam),
      trunkStash: this.openTrunkVehicle
        ? {
            open: true,
            vehicleName: this.openTrunkVehicle.spec.name,
            ...this.trunkStashCounts,
          }
        : null,
      gpsRoute: this.gpsRoute.length >= 2 ? this.gpsRoute.map((p) => ({ x: p.x, z: p.z })) : [],
      gpsTurnHint: this.gpsTurnHint,
      cabRide: this.cityExtras?.getCabHud() ?? null,
      fishingState: this.cityExtras?.getFishingHud() ?? null,
      droneState: this.cityExtras?.getDroneHud() ?? null,
      baraatNearby: this.baraatNearby,
      isBaraatDancing: Boolean(this.cityExtras && this.baraatNearby && this.activeRig && this.activeRig.leftShoulder.rotation.z > 1.8),
      echallanFlashAlpha: this.echallanFlashAlpha,
      transitJourney: this.transitSystem ? this.transitSystem.getHudState() : null,
      activeHeist: this.getActiveHeistHud(px, pz),
      gta6: (() => {
        const ctx = this.gta6Interiors
          ? this.gta6Interiors.getContext(this.playerX, this.playerZ)
          : {
              nearbyShowroomCar: null,
              supermartNearCounter: false,
              penthouseZone: null,
              hospitalZone: null,
              policeZone: null,
            };
        const slowOrFoot = !this.currentVehicle || Math.abs(this.currentVehicle.speed) * 3.6 < 12;
        const canSurrender =
          this.phase === 'playing' &&
          this.wantedStars >= 1 &&
          this.wantedStars <= 3 &&
          slowOrFoot &&
          !this.stateWorlds?.active;
        return {
          speedLineOpacity: this.gta6Atmosphere ? this.gta6Atmosphere.getSpeedLineOpacity() : 0,
          voiceMuted: this.voiceAnnouncer ? this.voiceAnnouncer.isMuted() : false,
          witness: this.gta6World ? this.gta6World.getWitnessHud(px, pz) : null,
          canSurrender,
          surrenderFine: this.wantedStars * 250,
          bribeCost: this.wantedStars * 400,
          roadblockAheadM: this.gta6World ? this.gta6World.getRoadblockAheadM() : null,
          nearbyNpcSocial: this.gta6World ? this.gta6World.getNearbyNpcSocial() : null,
          streetEvent: this.gta6World ? this.gta6World.getStreetEventHud(px, pz) : null,
          activeGta6Interior: this.activeGta6Interior,
          interiorLabel:
            this.activeGta6Interior && this.gta6Interiors
              ? this.gta6Interiors.getRoomSpec(this.activeGta6Interior).label
              : null,
          nearbyShowroomCar: ctx.nearbyShowroomCar,
          supermartNearCounter: ctx.supermartNearCounter,
          supermartRobPct: this.supermartRobActive ? Math.min(100, Math.round((this.supermartRobTimer / 4.0) * 100)) : 0,
          supermartRobCooldown: Math.ceil(this.supermartRobCooldown),
          penthouseZone: ctx.penthouseZone,
          penthouseTheme: this.gta6Interiors ? this.gta6Interiors.getPenthouseThemeLabel() : 'Royal Sunset',
          hospitalZone: ctx.hospitalZone,
          policeZone: ctx.policeZone,
          gym:
            this.activeGta6Interior === 'iron_gym' && this.gta6Interiors
              ? (() => {
                  const activeSt = this.activeGymStation ? GYM_STATION_MAP[this.activeGymStation] : null;
                  const nearSt = !activeSt ? this.gta6Interiors.gym.findNearbyStation(this.playerX, this.playerZ) : null;
                  const dur = activeSt ? Math.max(1, activeSt.durationSec) : 1;
                  const working = Boolean(activeSt && this.workoutTimer > 0);
                  const prog01 = working ? THREE.MathUtils.clamp(1 - this.workoutTimer / dur, 0, 1) : 0;
                  const pct = Math.min(100, Math.round(prog01 * 100));
                  const mg = this.gymMiniGame;
                  const miniGame: GymMiniGameHudState | null =
                    working && mg
                      ? {
                          mode: mg.mode,
                          cursorPct: Math.round(mg.cursorPct),
                          zoneStartPct: Math.round(mg.zoneStartPct),
                          zoneEndPct: Math.round(mg.zoneEndPct),
                          combo: mg.combo,
                          hits: mg.hits,
                          score: Math.round(mg.score),
                          energyPct: Math.round(mg.energyPct),
                          speedKmh: mg.speedKmh,
                          inclinePct: mg.inclinePct,
                          poseLabel: YOGA_POSE_NAMES[Math.min(3, Math.floor(prog01 * 4))],
                          feedback: mg.feedback,
                          feedbackTone: mg.feedbackTone,
                        }
                      : null;
                  return {
                    nearbyMachine: nearSt ? toGymMachineHud(nearSt) : null,
                    activeMachine: activeSt ? toGymMachineHud(activeSt) : null,
                    isWorkingOut: working,
                    currentRep: working ? this.gymLastRep : 0,
                    repsTarget: activeSt ? activeSt.repsTarget : 0,
                    progressPct: pct,
                    musclePct: Math.round(this.muscle),
                    fatPct: Math.round(this.fat),
                    definitionPct: Math.round(this.getPhysiqueDefinition() * 100),
                    physiqueTier: this.getPhysiqueTier(),
                    pumpActive: this.workoutPump > 0.12,
                    setsCompleted: this.gymSetsCompleted,
                    miniGame,
                  };
                })()
              : null,
          salon:
            this.activeGta6Interior === 'salon' && this.gta6Interiors
              ? {
                  chair: this.salonChair,
                  nearbyChair: this.salonChair
                    ? null
                    : this.gta6Interiors.venues.salon.findNearbyChair(this.playerX, this.playerZ),
                }
              : null,
          fightClub:
            this.activeGta6Interior === 'fight_club'
              ? (() => {
                  const opp = FIGHT_OPPONENTS[Math.min(FIGHT_OPPONENTS.length - 1, this.fightState.round - 1)];
                  return {
                    active: this.fightState.active,
                    surface: this.fightState.surface,
                    round: this.fightState.round,
                    maxRounds: FIGHT_OPPONENTS.length,
                    playerHp: Math.max(0, Math.round(this.fightState.playerHp)),
                    enemyHp: Math.max(0, Math.round(this.fightState.enemyHp)),
                    enemyName: opp.name,
                    enemyTelegraph: this.fightState.enemyAnim === 'windup',
                    blocking: this.fightState.blocking,
                    staminaPct: Math.round(this.fightState.stamina),
                    combo: this.fightState.combo,
                    result: this.fightState.result,
                    prizeCash: opp.prize,
                    wins: this.fightState.wins,
                  };
                })()
              : null,
          megaGarage:
            this.activeGta6Interior === 'mega_garage' && this.gta6Interiors
              ? (() => {
                  const near = this.gta6Interiors.venues.megaGarage.findNearbySlot(this.playerX, this.playerZ);
                  if (near) this.garageSelectedSlot = near.slot;
                  return {
                    nearbySlot: near,
                    selectedSlot: this.garageSelectedSlot,
                    slots: this.gta6Interiors.venues.megaGarage.getSlotsHud(),
                  };
                })()
              : null,
          stadium:
            this.activeGta6Interior === 'stadium'
              ? {
                  footballActive: this.footballState.active,
                  kicksTaken: this.footballState.kicksTaken,
                  maxKicks: this.footballState.maxKicks,
                  playerGoals: this.footballState.playerGoals,
                  aiGoals: this.footballState.aiGoals,
                  powerPct: Math.round(this.footballState.powerPct),
                  phase: this.footballState.phase,
                  lastCall: this.footballState.lastCall,
                  lastTone: this.footballState.lastTone,
                }
              : null,
          policeTipCooldown: this.policeTipCooldown,
          releaseFlashAlpha: this.releaseFlashAlpha,
          openHeistPlannerSignal: this.openHeistPlannerSignal,
        };
      })(),
      activeMission: this.activeMission
        ? {
            id: this.activeMission.def.id,
            chapterNum: this.activeMission.def.chapterNum,
            chapterName: this.activeMission.def.chapterName,
            title: this.activeMission.def.title,
            objective:
              missionEnemiesLeft > 0
                ? `${this.activeMission.def.waypoints[this.activeMission.step].label} (${missionEnemiesLeft} left)`
                : this.activeMission.def.waypoints[this.activeMission.step].label,
            timeLeft: Math.ceil(this.activeMission.timeLeft),
            step: this.activeMission.step + 1,
            totalSteps: this.activeMission.def.waypoints.length,
            archetype: this.activeMission.def.archetype ?? 'assault',
          }
        : null,
      completedChapters: Array.from(this.completedChapters),
      missionMedals: { ...this.missionMedals },
      lastFailedChapterId: this.lastFailedChapterId,
      activeWorldEvent: this.activeWorldEvent ? { ...this.activeWorldEvent } : null,
      damageIndicator: this.damageIndicator
        ? { angleRad: this.damageIndicator.angleRad, intensity: this.damageIndicator.intensity }
        : null,
      actionPopups: this.actionPopups.slice(0, 4),
      hudMinimal: this.hudMinimal,
      discoveredDistricts: Array.from(this.discoveredDistricts),
      totalDistricts: ALL_LEONIDA_DISTRICTS.length,
      specialMeter: Math.round(this.specialMeter),
      specialActive: this.specialActiveTimer > 0,
      skills: { ...this.skills },
      k9Active: this.k9Active,
      activeEmote: this.activeEmote,
      photoMode: { ...this.photoMode },
      careerStats: {
        ...this.careerStats,
        distanceKm: Number(this.careerStats.distanceKm.toFixed(2)),
      },
      achievements: this.achievements.map((a) => ({ ...a })),
      audioMixer: gameAudio.getAudioMixer(),
      vehicleGear: (() => {
        if (!this.currentVehicle) return 'N';
        const spd = this.currentVehicle.speed;
        if (spd < -0.6) return 'R';
        const kmh = Math.round(Math.abs(spd) * 4.4);
        if (kmh < 4) return 'N';
        if (kmh < 35) return '1';
        if (kmh < 72) return '2';
        if (kmh < 115) return '3';
        if (kmh < 160) return '4';
        if (kmh < 205) return '5';
        return '6';
      })(),
      vehicleRpm: (() => {
        if (!this.currentVehicle) return 0;
        const kmh = Math.round(Math.abs(this.currentVehicle.speed) * 4.4);
        if (kmh < 3) return 0.16;
        const gearSpan = 36;
        return Math.min(0.98, 0.28 + ((kmh % gearSpan) / gearSpan) * 0.7);
      })(),
      storyBanner: this.storyBanner,
      stashesCollected: this.world.stashes.filter((s) => s.collected).length,
      totalStashes: this.world.stashes.length,
      speedTrapsCleared: this.world.speedTraps.filter((t) => t.cleared).length,
      totalSpeedTraps: this.world.speedTraps.length,
      customWaypoint: this.customWaypoint ? { ...this.customWaypoint } : null,
      blips,
      landmarks: this.stateWorlds?.active ? this.stateWorlds.active.extras.landmarks : this.world.landmarks,
      gameTimeHours: this.gameTimeHours,
      gameTimeFormatted: this.formatGameClock(),
      dayCycleAuto: this.dayCycleAuto,
      weather: this.weather,
      weatherAuto: this.weatherAuto,
      timeOfDay: this.getTimeOfDayBand(),
      cameraMode: this.cameraMode,
      muted: gameAudio.isMuted(),
      masterVolume: gameAudio.getVolume(),
      graphicsQuality: this.graphicsQuality,
      gameMode: this.gameMode,
      hasSavedCareer: this.hasSavedCareer(),
      lobbyStarterVehicle: this.lobbyStarterVehicle,
      nitroFuel: Math.round(this.nitroFuel),
      nitroActive: this.nitroActive,
      npcChatter: this.npcChatter,
      pendingEmpireCash: this.pendingEmpireCash,
      cheatsActive: { superJump: this.superJumpCheat, lowGravity: this.lowGravityCheat },
      driftCombo: this.driftCombo,
      workoutActive: this.workoutTimer > 0,
      selectedEnding: this.selectedEnding,
      plantedC4Count: this.plantedC4.length,
      depthMeters:
        this.currentVehicle?.spec.kind === 'submarine'
          ? Math.max(0, Number((-this.currentVehicle.y).toFixed(1)))
          : this.isDiving
            ? Number(this.diveDepth.toFixed(1))
            : 0,
      followers: this.followers,
      socialFeed: this.socialFeed,
      outcomeOverlay: this.outcomeState
        ? { kind: this.outcomeState.kind, subtitle: this.outcomeState.subtitle }
        : null,
      isRidingMetro: this.isRidingMetro,
      metroViewMode: this.isRidingMetro ? this.metroViewMode : undefined,
      metroNextStation: this.isRidingMetro ? this.metroNextStation : undefined,
      metroStopped: this.isRidingMetro ? this.metroDwellTimer > 0 : undefined,
      isClimbingLadder: this.activeLadder !== null,
      isSliding: this.slideTimer > 0,
      borderWarning: this.phase === 'playing' ? this.activeBorderWarning : null,
      activeCutscene: this.phase === 'playing' ? (this.cutscenes?.getHudState() ?? null) : null,
      honour: this.honour,
      honourTitle: getHonourTitle(this.honour),
      redAlert: this.phase === 'playing' ? (this.trishul?.getRedAlertHud() ?? null) : null,
      incomingCall: this.phase === 'playing' ? this.incomingCall : null,
      tacticalChoice: this.phase === 'playing' ? this.pendingTacticalChoice : null,
      completion: this.computeCompletionStats(),
      vehicleSteerAngle: this.currentVehicle ? this.currentVehicle.steerAngle : 0,
      activeBoxingMatch: this.boxingState
        ? (() => {
            const boxer = this.world.npcs.find((n) => n.id === this.boxingState?.npcId);
            return {
              opponentName: this.boxingState.fighterName,
              level: this.boxingState.tier,
              opponentHp: boxer ? Math.round(boxer.hp) : 0,
              opponentMaxHp: boxer ? boxer.maxHp : 115,
              prize: this.boxingState.prize,
            };
          })()
        : null,
      robberyState: this.robberyActive
        ? {
            storeName: this.robberyActive.shopName,
            progressPct: Math.min(100, Math.round(this.robberyActive.progress * 100)),
          }
        : null,
      stealthTargetReady: Boolean(this.findStealthTargetNpc()),
      dualWield: this.dualWield,
      weaponWheelOpen: this.weaponWheelOpen,
      sharpshooterActive: this.sharpshooterBonus,
      activeBoatRace: this.activeBoatRace ? { ...this.activeBoatRace } : null,
      shootingRangeState: this.shootingRangeState ? { ...this.shootingRangeState } : null,
      danceMiniGame: this.danceMiniGame
        ? {
            score: this.danceMiniGame.score,
            combo: this.danceMiniGame.combo,
            timeLeft: this.danceMiniGame.timeLeft,
            targetDir: this.danceMiniGame.targetDir,
            beatProgress: Math.min(1, this.danceMiniGame.beatTimer / this.danceMiniGame.beatPeriod),
          }
        : null,
      upiPayment: this.upiPayment,
      spaceState: this.spaceSystem.getHudState(),
      postcardCount: this.postcardCount,
      currentCityName: this.currentCityName,
      regionalBag: this.regionalBag.map((e) => ({ ...e })),
      regionalCollectedIds: Array.from(this.regionalCollectedIds),
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext | null;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    if (this.contextLost) {
      this.frameId = window.setTimeout(this.tick, 250);
      return;
    }
    this.frameCounter += 1;
    const now = performance.now();
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const frameMsSample = Math.min(Math.max(rawDt * 1000, 4), 100);
    this.avgFrameMs = this.avgFrameMs * 0.92 + frameMsSample * 0.08;
    const rawClampedDt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (this.autoDrs && !this.isSoftwareGl && this.phase === 'playing') {
      this.fpsAdjustCooldown = Math.max(0, this.fpsAdjustCooldown - rawClampedDt);
      if (this.fpsAdjustCooldown <= 0) {
        if (this.avgFrameMs > 23.5) {
          if (this.renderer.shadowMap.enabled && !this.throttledShadows) {
            this.throttledShadows = true;
            this.renderer.shadowMap.autoUpdate = false;
          }
          if (this.adaptiveDprScale > 0.72) {
            this.adaptiveDprScale = Math.max(0.72, Number((this.adaptiveDprScale - 0.08).toFixed(2)));
            this.applyTargetDpr();
          }
          this.fpsAdjustCooldown = 2.0;
        } else if (this.avgFrameMs < 17.5) {
          if (this.throttledShadows) {
            this.throttledShadows = false;
            this.renderer.shadowMap.autoUpdate = true;
            this.renderer.shadowMap.needsUpdate = true;
          }
          if (this.adaptiveDprScale < 1.0) {
            this.adaptiveDprScale = Math.min(1.0, Number((this.adaptiveDprScale + 0.06).toFixed(2)));
            this.applyTargetDpr();
          }
          this.fpsAdjustCooldown = 2.5;
        }
      }
    }

    if (this.outcomeState) {
      this.outcomeState.timer = Math.max(0, this.outcomeState.timer - rawClampedDt);
      if (this.outcomeState.timer <= 0) {
        this.finalizeOutcomeRespawn();
      }
    }
    if (
      this.heldKeys.has('KeyQ') &&
      !this.keyQHandledAsWheel &&
      this.phase === 'playing' &&
      !this.outcomeState &&
      performance.now() - this.keyQHoldStart >= 200
    ) {
      this.keyQHandledAsWheel = true;
      this.setWeaponWheelOpen(true);
    }
    if (this.killCam) {
      this.killCam.timer = Math.max(0, this.killCam.timer - rawClampedDt);
      if (this.killCam.timer <= 0) this.killCam = null;
    }
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawClampedDt);
    }
    const specialSlowMo = this.specialActiveTimer > 0 && this.protagonist === 'lucia' ? 0.56 : 1.0;
    const timeScale = this.weaponWheelOpen
      ? 0.22
      : this.killCam
        ? 0.26
        : this.outcomeState
          ? 0.28
          : this.slowMoTimer > 0
            ? 0.45
            : specialSlowMo;
    const dt = rawClampedDt * timeScale;

    if (this.spaceSystem.isActive()) {
      const fwd =
        (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp') || this.virtualInput.gas ? 1 : 0) -
        (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') || this.virtualInput.brake ? 1 : 0);
      const right =
        (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') || this.virtualInput.stickX > 0.25 ? 1 : 0) -
        (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') || this.virtualInput.stickX < -0.25 ? 1 : 0);
      const jump = this.heldKeys.has('Space');
      this.spaceSystem.update(
        rawClampedDt,
        { fwd, right, jump },
        () => {
          this.voiceAnnouncer?.speak('Hum antariksh mein pahunch gaye! Poora Solar System dekhein ya chaand par land karein.', {
            priority: 'high',
            preferHindi: true,
            cooldownMs: 1500,
          });
          this.emitHud();
        },
        () => gameAudio.playMoonFootstep(),
      );
      this.spaceSystem.render(this.renderer);
      this.hudEmitTimer += rawClampedDt;
      if (this.hudEmitTimer >= 0.11) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
      this.scheduleNextFrame();
      return;
    }

    if (this.photoMode.active) {
      this.updateCamera(rawClampedDt);
    } else {
      this.updateSimulation(dt);
    }
    if (this.throttledShadows && this.renderer.shadowMap.enabled && (this.frameCounter & 1) === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.currentVehicle && this.cameraMode === 'cockpit' && this.vehicleCockpit?.root.visible) {
      this.vehicleCockpit.renderRearviewMirror(
        this.renderer,
        this.scene,
        this.currentVehicle.heading,
        this.currentVehicle.x,
        this.currentVehicle.y,
        this.currentVehicle.z,
        this.currentVehicle.rig.group,
        this.isSoftwareGl,
      );
    }
    const metroPose = this.realismPack?.getMetroCameraPose();
    const npcRidePose = this.realIndia?.getRidingNpcCameraPose();
    const melaPose = metroPose ?? npcRidePose ?? this.melaPark?.getRideCameraPose();
    if (melaPose) {
      this.camera.position.copy(melaPose.pos);
      this.camera.lookAt(melaPose.lookAt);
    }
    if (this.composer && this.bloomPass?.enabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    this.hudEmitTimer += rawClampedDt;
    if (this.hudEmitTimer >= 0.11) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }

    this.scheduleNextFrame();
  };

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    if (this.contextLostTimer !== null) {
      window.clearTimeout(this.contextLostTimer);
      this.contextLostTimer = null;
    }
    window.removeEventListener('resize', this.handleResize);
    this.resizeObserver?.disconnect();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.renderer.domElement.removeEventListener('pointerdown', this.handleCanvasPointerDown);
    this.renderer.domElement.removeEventListener('contextmenu', this.handleContextMenu);
    window.removeEventListener('pointerup', this.handleGlobalPointerUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    gameAudio.setRainAmbience(0);
    gameAudio.dispose();
    this.world.vehicles = this.mainVehicles;
    this.world.npcs = this.mainNpcs;
    this.stateWorlds?.dispose();
    this.airportSystem?.dispose();
    this.railwaySystem?.dispose();
    this.transitSystem?.dispose();
    this.gta6Atmosphere?.dispose();
    this.gta6World?.dispose();
    this.gta6Interiors?.dispose();
    this.mapRealism?.dispose();
    this.curvedHighways?.dispose();
    this.restoreCockpitHidden();
    this.vehicleCockpit?.dispose();
    this.highwayRealism?.dispose();
    this.cityMotion?.dispose();
    this.worldMotionRealism?.dispose();
    this.trishul?.dispose();
    this.nextGenRealism?.dispose();
    this.nextGenWorldFX?.dispose();
    this.gta4World?.dispose();
    this.mapLifePack?.dispose();
    this.pbrPolish.dispose();
    this.indiaLifePack?.dispose();
    this.bharatProPack?.dispose();
    this.ultra3DAnim?.dispose();
    this.soukMosqueFx?.dispose();
    this.asiaGym?.dispose();
    this.isroOffice?.dispose();
    this.melaPark?.dispose();
    this.realIndia?.dispose();
    this.realismPack?.dispose();
    this.spaceSystem.dispose();
    this.customMapSystem?.dispose();
    this.lobbyStage?.dispose();
    this.voiceAnnouncer?.dispose();
    this.funExtras?.dispose();
    for (const cv of this.customVehicles.values()) {
      cv.dispose();
    }
    this.customVehicles.clear();
    this.realismAnim?.dispose();
    this.cityExtras?.dispose();
    this.textures.dispose();
    this.composer?.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  private findNearbyTrunkVehicle(): WorldVehicle | null {
    if (this.currentVehicle || this.activeInterior) return null;
    let best: WorldVehicle | null = null;
    let bestD = 2.4;
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      if (v.wrecked || !v.rig.trunkPivot || Math.abs(v.speed) > 1.2) continue;
      const rearX = v.x - Math.sin(v.heading) * (v.spec.length * 0.52);
      const rearZ = v.z - Math.cos(v.heading) * (v.spec.length * 0.52);
      const d = Math.hypot(this.playerX - rearX, this.playerZ - rearZ);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  public setTurnSignal(mode: TurnSignalMode): void {
    gameAudio.init();
    if (!this.currentVehicle) return;
    this.turnSignal = mode;
    this.blinkerTimer = 0.38;
    this.blinkerOn = false;
    this.emitHud();
  }

  public toggleSeatbelt(): void {
    gameAudio.init();
    if (!this.currentVehicle) return;
    const k = this.currentVehicle.spec.kind;
    if (k === 'bike' || k === 'superbike' || k === 'bullet_350' || k === 'bmx' || k === 'pizza_boy' || k === 'quad_bike') return;
    this.seatbeltOn = !this.seatbeltOn;
    gameAudio.playBlinkerTick(this.seatbeltOn);
    this.pushPopup(this.seatbeltOn ? 'Seatbelt Buckled (-45% Crash DMG)' : 'Seatbelt Unbuckled', this.seatbeltOn ? 'respect' : 'alert');
    this.emitHud();
  }

  public setLookBehind(active: boolean): void {
    if (this.lookBehind === active) return;
    this.lookBehind = active;
    this.emitHud();
  }

  public setWheelieControl(pressed: boolean): void {
    this.virtualWheelie = pressed;
  }

  public claimTrunkItem(item: 'ammoMags' | 'medkits' | 'vests' | 'chai'): void {
    gameAudio.init();
    if (this.trunkStashCounts[item] <= 0) return;
    this.trunkStashCounts[item] -= 1;
    if (item === 'ammoMags') {
      for (const w of this.weapons) {
        if (w.unlocked && !w.isMelee) w.reserveAmmo += w.maxMag * 2;
      }
      this.pushPopup('Grabbed +2 Spare Ammo Mags', 'gold');
    } else if (item === 'medkits') {
      const it = this.inventory.find((x) => x.id === 'medkit');
      if (it) it.count += 1;
      this.pushPopup('Grabbed +1 Medkit', 'respect');
    } else if (item === 'vests') {
      const it = this.inventory.find((x) => x.id === 'vest');
      if (it) it.count += 1;
      this.pushPopup('Grabbed +1 Armor Vest', 'cyan');
    } else if (item === 'chai') {
      const it = this.inventory.find((x) => x.id === 'chai');
      if (it) it.count += 1;
      this.pushPopup('Grabbed +1 Masala Chai', 'gold');
    }
    gameAudio.playStashPickup();
    this.emitHud();
  }

  public closeTrunk(): void {
    if (this.openTrunkVehicle) {
      this.openTrunkVehicle.trunkOpen = false;
      this.openTrunkVehicle = null;
      gameAudio.playDoorClunk();
      this.emitHud();
    }
  }

  public refillTrunkStash(silent = false): void {
    const wasFull =
      this.trunkStashCounts.ammoMags >= 2 &&
      this.trunkStashCounts.medkits >= 1 &&
      this.trunkStashCounts.vests >= 1 &&
      this.trunkStashCounts.chai >= 1;
    this.trunkStashCounts = { ammoMags: 2, medkits: 1, vests: 1, chai: 1 };
    if (!silent && !wasFull) {
      gameAudio.playStashPickup();
      this.pushPopup('Car Trunk Stash Restocked!', 'cyan');
      this.emitHud();
    }
  }

  public bookCabRide(preferAuto = false): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.activeInterior || this.outcomeState) return;
    if (this.currentVehicle) {
      this.showBanner('Exit Vehicle First', 'Step out of your vehicle before calling a cab.', 'alert');
      this.emitHud();
      return;
    }
    if (this.cash < 40) {
      this.showBanner('Insufficient Cash', 'You need $40 for a passenger cab or auto ride.', 'alert');
      this.emitHud();
      return;
    }
    let destX = 0;
    let destZ = 0;
    let destLabel = 'City Landmark';
    if (this.customWaypoint) {
      destX = this.customWaypoint.x;
      destZ = this.customWaypoint.z;
      destLabel = 'Map Waypoint';
    } else if (this.activeMission) {
      const wp = this.activeMission.def.waypoints[this.activeMission.step];
      if (wp) {
        destX = wp.x;
        destZ = wp.z;
        destLabel = wp.label;
      }
    } else {
      const lms = this.world.landmarks;
      let picked = lms[0];
      let bestScore = Infinity;
      for (let i = 0; i < lms.length; i++) {
        const d = Math.hypot(lms[i].x - this.playerX, lms[i].z - this.playerZ);
        if (d > 42 && d < bestScore) {
          bestScore = d;
          picked = lms[i];
        }
      }
      if (picked) {
        destX = picked.x;
        destZ = picked.z;
        destLabel = picked.name;
      }
    }
    const inBiome = Boolean(this.stateWorlds?.active);
    this.cityExtras?.cancelFishing();
    this.cityExtras?.recallDrone();
    this.cityExtras?.startCabRide(
      this.playerX,
      this.playerZ,
      destX,
      destZ,
      destLabel,
      preferAuto,
      inBiome,
      (x, z) => (this.isWaterAt(x, z) ? 0.1 : this.world.getSurfaceHeight(x, z)),
      40,
    );
    this.pushPopup(`${preferAuto ? 'Desi Auto' : 'Kaali-Peeli Cab'} dispatched to you!`, 'cyan');
    this.emitHud();
  }

  public toggleCabHurry(): void {
    const hurry = this.cityExtras?.toggleCabHurry() ?? false;
    this.pushPopup(hurry ? 'Driver speeding up (2x)!' : 'Normal cab cruise speed', 'cyan');
    this.emitHud();
  }

  public skipCabRide(): void {
    const drop = this.cityExtras?.skipCabToDest();
    if (!drop) return;
    this.playerX = drop.x;
    this.playerZ = drop.z;
    this.playerY = 0;
    this.playerGrounded = true;
    this.cash = Math.max(0, this.cash - drop.fare);
    gameAudio.playDoorClunk();
    this.showBanner('Arrived Safely!', `Skipped straight to ${drop.destLabel} (-$${drop.fare})`, 'neon');
    this.emitHud();
  }

  public cancelCabRide(): void {
    if (!this.cityExtras?.isCabActive()) return;
    this.cityExtras.cancelCabRide();
    this.playerY = 0;
    this.playerGrounded = true;
    this.activeRig.group.visible = true;
    gameAudio.playDoorClunk();
    this.pushPopup('Cab ride cancelled', 'cyan');
    this.emitHud();
  }

  public fishingAction(): void {
    if (this.cityExtras?.handleFishingAction()) {
      gameAudio.playWaterSplash(0.6);
      this.emitHud();
    }
  }

  public cancelFishing(): void {
    if (!this.cityExtras?.isFishing()) return;
    this.cityExtras.cancelFishing();
    this.emitHud();
  }

  public toggleDrone(forceState?: boolean): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.outcomeState) return;
    const isActive = this.cityExtras?.isDroneActive() ?? false;
    const want = forceState !== undefined ? forceState : !isActive;
    if (!want) {
      this.cityExtras?.recallDrone();
      this.emitHud();
      return;
    }
    if (this.activeInterior) {
      this.pushPopup('Step outside to launch RC Drone', 'alert');
      this.emitHud();
      return;
    }
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const py = this.currentVehicle ? this.currentVehicle.y : this.world.getSurfaceHeight(px, pz) + this.playerY;
    const heading = this.currentVehicle ? this.currentVehicle.heading : this.playerHeading;
    this.cityExtras?.cancelFishing();
    this.cityExtras?.launchDrone(px, py, pz, heading);
    this.pushPopup('RC Recon Drone launched!', 'cyan');
    this.emitHud();
  }

  public triggerDroneEmp(): void {
    gameAudio.init();
    const pos = this.cityExtras?.triggerEmp();
    if (!pos) return;
    gameAudio.playDroneEmp();
    this.spawnBurst(pos.x, pos.y, pos.z, 22, 0x22d3ee, 8.5);
    this.cameraShake = 0.25;
    let stunned = 0;
    for (let i = 0; i < this.world.npcs.length; i++) {
      const n = this.world.npcs[i];
      if (n.state === 'downed' || n.isAlly) continue;
      if (Math.hypot(n.x - pos.x, n.z - pos.z) <= 14) {
        if (n.role === 'gang' || n.role === 'police') {
          this.damageNpc(n, 45, 0, true, false);
          stunned += 1;
        }
        n.pauseTimer = Math.max(n.pauseTimer, 4.5);
      }
    }
    let stalled = 0;
    for (let i = 0; i < this.world.vehicles.length; i++) {
      const v = this.world.vehicles[i];
      if (v === this.currentVehicle) continue;
      if (Math.hypot(v.x - pos.x, v.z - pos.z) <= 14) {
        v.speed = 0;
        v.vx = 0;
        v.vz = 0;
        stalled += 1;
      }
    }
    this.pushPopup(`EMP Pulse! ${stunned} stunned · ${stalled} stalled`, 'cyan');
    this.emitHud();
  }

  public snapDronePhoto(): void {
    gameAudio.init();
    const dataUrl = this.capturePhotoScreenshot();
    if (dataUrl) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `leonida-drone-${Date.now()}.png`;
      a.click();
    }
    this.postPlayerSocialReel();
  }

  private animateCustomGlbWalker(moving: boolean, dt: number): void {
    const glb = this.customGlb[this.protagonist];
    if (!glb) return;
    glb.updatePose(dt, {
      moving,
      sprint: false,
      grounded: true,
      swimming: false,
      crouch: false,
      speedFactor: moving ? 0.55 : 0,
      cycle: this.elapsed * 7.2,
      elapsed: this.elapsed,
      wetness: this.charWetness,
    });
  }

  private getTargetCustomVehicleKind(): VehicleKind {
    if (this.currentVehicle) return this.currentVehicle.spec.kind;
    let best: WorldVehicle | null = null;
    let bestD = 12;
    for (const v of this.world.vehicles) {
      if (v.wrecked) continue;
      const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best ? best.spec.kind : 'convertible';
  }

  private applyCustomVehicleToRigDirect(kind: VehicleKind, rig: VehicleRig): void {
    const bodyTilt = rig.bodyTilt;
    for (let i = bodyTilt.children.length - 1; i >= 0; i--) {
      if (bodyTilt.children[i].userData?._isCustomVehicle) {
        bodyTilt.remove(bodyTilt.children[i]);
      }
    }
    const tpl = this.customVehicles.get(kind);
    if (tpl) {
      for (const child of bodyTilt.children) {
        if (child.userData._origVisible === undefined) {
          child.userData._origVisible = child.visible;
        }
        child.visible = false;
      }
      const clone = tpl.group.clone(true);
      clone.userData._isCustomVehicle = true;
      bodyTilt.add(clone);
    } else {
      for (const child of bodyTilt.children) {
        if (child.userData._origVisible !== undefined) {
          child.visible = Boolean(child.userData._origVisible);
        }
      }
    }
  }

  private applyCustomVehicleToRig(v: WorldVehicle): void {
    this.applyCustomVehicleToRigDirect(v.spec.kind, v.rig);
  }

  private refreshCustomVehiclesOfKind(kind: VehicleKind): void {
    const seen = new Set<WorldVehicle>();
    for (const v of this.world.vehicles) {
      if (v.spec.kind === kind && !seen.has(v)) {
        seen.add(v);
        this.applyCustomVehicleToRig(v);
      }
    }
    for (const v of this.mainVehicles) {
      if (v.spec.kind === kind && !seen.has(v)) {
        seen.add(v);
        this.applyCustomVehicleToRig(v);
      }
    }
    this.lobbyStage?.refreshCustomVehicle(
      kind,
      this.lobbyPaintHex,
      this.lobbyNeonOn,
      this.lobbySpoilerOn,
      (k, rig) => this.applyCustomVehicleToRigDirect(k, rig),
    );
  }

  public async loadCustomVehicleForActive(input: File | File[]): Promise<void> {
    try {
      const files = Array.isArray(input) ? input : [input];
      const kind = this.getTargetCustomVehicleKind();
      const spec = VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.convertible;
      const targetHeight = kind === 'double_decker' ? 3.8 : kind === 'truck' || kind === 'desi_truck' ? 2.6 : 1.55;
      const loaded = await loadCustomVehicleMesh(files, spec.length, spec.width, targetHeight);
      const prev = this.customVehicles.get(kind);
      if (prev) prev.dispose();
      this.customVehicles.set(kind, loaded);
      this.refreshCustomVehiclesOfKind(kind);
      const saveRes = await saveVehicleAsset(kind, files, false);
      const note = saveRes.ok ? ' · Auto-saved' : saveRes.tooLarge ? ' · Too large to save' : '';
      this.showBanner('Custom 3D Vehicle Loaded!', `${loaded.fileName} applied to ${spec.name}${note}`, 'neon');
      this.emitHud();
    } catch {
      this.showBanner('Vehicle Load Failed', 'Pick a valid .glb, .gltf, .fbx, or .obj vehicle file.', 'alert');
      this.emitHud();
    }
  }

  public flipCustomVehicleFacing(): void {
    const kind = this.getTargetCustomVehicleKind();
    const tpl = this.customVehicles.get(kind);
    if (!tpl) return;
    const flipped = tpl.flipFacing();
    this.refreshCustomVehiclesOfKind(kind);
    void updateVehicleFlipped(kind, flipped);
    this.pushPopup('Custom vehicle flipped 180°', 'cyan');
    this.emitHud();
  }

  public clearCustomVehicleForActive(): void {
    const kind = this.getTargetCustomVehicleKind();
    const tpl = this.customVehicles.get(kind);
    if (!tpl) return;
    tpl.dispose();
    this.customVehicles.delete(kind);
    this.refreshCustomVehiclesOfKind(kind);
    void deleteVehicleAsset(kind);
    this.pushPopup('Restored original vehicle 3D model', 'cyan');
    this.emitHud();
  }

  private async restoreSavedCustomAssets(): Promise<void> {
    try {
      for (const pid of ['lucia', 'jason'] as ProtagonistId[]) {
        const saved = await loadCharacterAsset(pid);
        if (saved && saved.files.length > 0 && !this.disposed) {
          const files = storedBlobsToFiles(saved.files);
          await this.loadCustomGlbForActive(files, pid, true);
          const loaded = this.customGlb[pid];
          if (loaded) {
            loaded.setScale(saved.scale ?? 1);
            loaded.setArmRelaxOffset(saved.armRelax ?? 0);
            if (saved.flipped) loaded.flipFacing();
            const st = loaded.getSettings();
            this.customGlbScale[pid] = st.scale;
            this.customGlbArmRelax[pid] = st.armRelax;
          }
        }
      }
      const savedVehs = await loadAllVehicleAssets();
      for (const { kind, asset } of savedVehs) {
        if (this.disposed || asset.files.length === 0) continue;
        try {
          const spec = VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.convertible;
          const targetHeight = kind === 'double_decker' ? 3.8 : 1.65;
          const loaded = await loadCustomVehicleMesh(storedBlobsToFiles(asset.files), spec.length, spec.width, targetHeight);
          if (asset.flipped) loaded.setFlipped(true);
          this.customVehicles.set(kind, loaded);
          this.refreshCustomVehiclesOfKind(kind);
        } catch {
          // ignore corrupted entry
        }
      }
      const savedPl = await loadPlaylistAssets();
      if (savedPl && savedPl.tracks.length > 0 && !this.disposed) {
        gameAudio.setCustomPlaylist(storedBlobsToFiles(savedPl.tracks), false);
      }
      const savedMap = await loadMapAsset();
      if (savedMap && savedMap.files.length > 0 && !this.disposed) {
        await this.loadCustomMap(storedBlobsToFiles(savedMap.files), savedMap.settings, true);
      }
      if (!this.disposed) this.emitHud();
    } catch {
      // ignore IndexedDB errors
    }
  }

  public getItem3dIcons(): Record<string, string> {
    return this.item3dIcons;
  }

  private syncCustomMapWorldState(teleportIfReplacing: boolean): void {
    const active = Boolean(this.customMapSystem?.isActive());
    const replacing = Boolean(this.customMapSystem?.isReplacingCity());
    if (!this.stateWorlds?.active) {
      this.customMapSystem?.setVisible(active);
      this.mainWorldGroup.visible = !replacing;
      const nextVehicles = replacing ? this.customMapSystem.getVehicles() : this.mainVehicles;
      if (this.currentVehicle && !nextVehicles.includes(this.currentVehicle)) {
        this.currentVehicle.speed = 0;
        this.currentVehicle = null;
        gameAudio.updateDrivingAudio(false, 0, false);
        this.activeRig.group.visible = true;
      }
      this.world.vehicles = nextVehicles;
      this.world.npcs = replacing ? [] : this.mainNpcs;
      this.transitSystem?.setWorldContext(
        !replacing,
        this.activeInterior !== null || this.activeGta6Interior !== null,
      );
      if (!replacing) {
        this.updateWorldLodAndCulling(true);
      }
    }
    if (active) {
      const b = this.customMapSystem.getBounds();
      const span = Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ);
      this.camera.far = Math.min(1600, Math.max(480, span * 1.45));
      this.camera.updateProjectionMatrix();
    } else if (!this.stateWorlds?.active && this.camera.far !== 480) {
      this.camera.far = 480;
      this.camera.updateProjectionMatrix();
    }
    if (teleportIfReplacing && replacing && !this.stateWorlds?.active) {
      this.teleportToCustomMap();
    }
  }

  public async loadCustomMap(
    input: File | File[],
    initialSettings?: Partial<CustomMapSettings>,
    silentRestore = false,
  ): Promise<void> {
    if (!this.customMapSystem || this.disposed) return;
    if (!silentRestore && this.stateWorlds?.active) {
      this.applyStateWorldSwap('delhi');
    }
    if (!silentRestore && this.activeGta6Interior) {
      this.exitGta6Interior();
    }
    if (!silentRestore && this.activeInterior) {
      this.activeInterior = null;
    }
    const loadPromise = this.customMapSystem.loadFromFiles(input, initialSettings, (v) =>
      this.applyCustomVehicleToRig(v),
    );
    this.emitHud();
    const res = await loadPromise;
    if (this.disposed) return;
    if (!res.ok) {
      if (!silentRestore && res.error) {
        this.pushPopup(res.error.slice(0, 72), 'alert');
      }
      this.emitHud();
      return;
    }
    if (!silentRestore && res.files) {
      const saveRes = await saveMapAsset(res.files, this.customMapSystem.getSettings());
      this.customMapSystem.setSavedLocally(saveRes.ok);
    } else if (silentRestore) {
      this.customMapSystem.setSavedLocally(true);
    }
    this.syncCustomMapWorldState((!silentRestore || this.phase === 'playing') && this.phase !== 'title');
    if (this.phase === 'title') {
      this.positionLobbyShowcase(true);
    } else if (silentRestore && this.customMapSystem.isReplacingCity() && !this.stateWorlds?.active) {
      const b = this.customMapSystem.getBounds();
      this.customMapSystem.setHintY(b.spawnY + 1);
      this.playerX = b.spawnX;
      this.playerZ = b.spawnZ;
      this.playerY = 0;
      this.activeRig.group.position.set(b.spawnX, b.spawnY, b.spawnZ);
      this.partnerX = b.spawnX + 1.5;
      this.partnerZ = b.spawnZ - 1.2;
      this.k9X = b.spawnX - 1.5;
      this.k9Z = b.spawnZ - 1.0;
    }
    if (!silentRestore) {
      const hudState = this.customMapSystem.getHudState();
      const note = hudState.savedLocally ? 'Saved offline' : 'Session only';
      this.showBanner(
        'Custom 3D Map Loaded!',
        `${res.fileName} (${hudState.widthM}×${hudState.depthM}m) · ${note}`,
        'neon',
      );
    }
    this.emitHud();
  }

  public updateCustomMapSettings(patch: Partial<CustomMapSettings>): void {
    if (!this.customMapSystem?.isActive()) return;
    const prevReplacing = this.customMapSystem.isReplacingCity();
    this.customMapSystem.updateSettings(patch, (v) => this.applyCustomVehicleToRig(v));
    void updateMapSettings(this.customMapSystem.getSettings());
    const nowReplacing = this.customMapSystem.isReplacingCity();
    const transformChanged =
      patch.scale !== undefined ||
      patch.offsetX !== undefined ||
      patch.offsetY !== undefined ||
      patch.offsetZ !== undefined ||
      patch.rotationDeg !== undefined ||
      patch.flipZUp !== undefined;
    this.syncCustomMapWorldState(!prevReplacing && nowReplacing);
    if (transformChanged && nowReplacing && !this.stateWorlds?.active) {
      this.customMapSystem.setHintY(undefined);
      if (this.currentVehicle) {
        const gy = this.world.getSurfaceHeight(this.currentVehicle.x, this.currentVehicle.z);
        this.currentVehicle.y = gy;
        this.currentVehicle.vy = 0;
        this.customMapSystem.setHintY(gy);
      } else {
        const gy = this.world.getSurfaceHeight(this.playerX, this.playerZ);
        this.activeRig.group.position.y = gy + this.playerY;
        this.customMapSystem.setHintY(gy + this.playerY);
      }
    }
    this.emitHud();
  }

  public teleportToCustomMap(): void {
    if (!this.customMapSystem?.isActive()) return;
    if (this.stateWorlds?.active) {
      this.applyStateWorldSwap('delhi');
    }
    if (this.activeGta6Interior) {
      this.exitGta6Interior();
    }
    this.activeInterior = null;
    this.isRidingGondola = false;
    this.isSwimming = false;
    this.isParachuting = false;
    this.parachuteOpen = false;
    this.isInCover = false;
    this.isSitting = false;
    const b = this.customMapSystem.getBounds();
    this.customMapSystem.setHintY(b.spawnY + 1);
    if (this.currentVehicle) {
      this.currentVehicle.x = b.spawnX;
      this.currentVehicle.y = b.spawnY + 0.15;
      this.currentVehicle.z = b.spawnZ;
      this.currentVehicle.speed = 0;
      this.currentVehicle.vx = 0;
      this.currentVehicle.vy = 0;
      this.currentVehicle.vz = 0;
    } else {
      this.playerX = b.spawnX;
      this.playerZ = b.spawnZ;
      this.playerY = 0;
      this.playerVx = 0;
      this.playerVy = 0;
      this.playerVz = 0;
      this.playerGrounded = true;
      this.activeRig.group.visible = true;
      this.activeRig.group.position.set(b.spawnX, b.spawnY, b.spawnZ);
    }
    this.partnerX = b.spawnX + 1.5;
    this.partnerZ = b.spawnZ - 1.2;
    this.k9X = b.spawnX - 1.5;
    this.k9Z = b.spawnZ - 1.0;
    this.prevTrackX = b.spawnX;
    this.prevTrackZ = b.spawnZ;
    this.spawnBurst(b.spawnX, b.spawnY + 1.1, b.spawnZ, 12, 0x38bdf8, 5);
    this.pushPopup('Teleported to Custom 3D Map center', 'cyan');
    this.emitHud();
  }

  public clearCustomMap(): void {
    if (!this.customMapSystem) return;
    const wasReplacing = this.customMapSystem.isReplacingCity();
    this.customMapSystem.clear();
    void deleteMapAsset();
    this.syncCustomMapWorldState(false);
    if (wasReplacing && !this.stateWorlds?.active && !this.activeInterior && !this.activeGta6Interior) {
      const outOfCore =
        Math.abs(this.playerX) > 88 ||
        Math.abs(this.playerZ) > 88 ||
        this.isWaterAt(this.playerX, this.playerZ);
      const tx = outOfCore ? 0 : this.playerX;
      const tz = outOfCore ? 28 : this.playerZ;
      const safe = this.resolveCollisions(tx, tz, 0.7, this.world.colliders, false);
      this.playerX = safe.x;
      this.playerZ = safe.z;
      this.playerY = 0;
      this.playerVy = 0;
      this.playerGrounded = true;
      const gy = this.world.getSurfaceHeight(safe.x, safe.z);
      this.activeRig.group.visible = true;
      this.activeRig.group.position.set(safe.x, gy, safe.z);
      this.partnerX = safe.x + 1.5;
      this.partnerZ = safe.z - 1.2;
      this.k9X = safe.x - 1.5;
      this.k9Z = safe.z - 1.0;
    }
    this.pushPopup('Restored default 3D city map', 'cyan');
    this.emitHud();
  }

  public async uploadCustomPlaylist(input: File | File[]): Promise<void> {
    gameAudio.init();
    const files = (Array.isArray(input) ? input : [input]).filter(
      (f) => /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name) || f.type.startsWith('audio/'),
    );
    if (files.length === 0) {
      this.pushPopup('Pick .mp3, .wav, .m4a, or .ogg files', 'alert');
      this.emitHud();
      return;
    }
    gameAudio.setCustomPlaylist(files, true);
    this.radioStation = 'my_playlist';
    this.savedCarStation = 'my_playlist';
    const saveRes = await savePlaylistAssets(files);
    const note = saveRes.ok ? ' · Saved offline' : saveRes.tooLarge ? ' · Over 80MB (session only)' : '';
    this.showBanner('My MP3 Playlist Ready!', `${files.length} track(s) loaded on Car Radio${note}`, 'neon');
    this.emitHud();
  }

  public togglePlaylistPlayback(): void {
    gameAudio.init();
    if (gameAudio.getPlaylistInfo().count === 0) return;
    gameAudio.toggleCustomPlaylistPlayback();
    this.radioStation = gameAudio.getRadioStation();
    this.emitHud();
  }

  public nextPlaylistTrack(): void {
    gameAudio.init();
    gameAudio.nextCustomTrack();
    this.radioStation = gameAudio.getRadioStation();
    this.emitHud();
  }

  public prevPlaylistTrack(): void {
    gameAudio.init();
    gameAudio.prevCustomTrack();
    this.radioStation = gameAudio.getRadioStation();
    this.emitHud();
  }

  public clearCustomPlaylist(): void {
    gameAudio.clearCustomPlaylist();
    void deletePlaylistAssets();
    if (this.radioStation === 'my_playlist') {
      this.radioStation = 'off';
      gameAudio.setRadioStation('off');
    }
    this.pushPopup('Cleared MP3 playlist', 'cyan');
    this.emitHud();
  }

  public fireGrapple(): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.currentVehicle || this.activeInterior) return;
    if (this.airportSystem.isCinematicActive() || this.railwaySystem?.isCinematicActive()) return;
    const absY = this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
    const cols = this.stateWorlds?.active ? this.stateWorlds.active.colliders : this.world.queryColliders(this.playerX, this.playerZ, 56);
    if (this.funExtras?.startGrapple(this.playerX, absY, this.playerZ, this.playerHeading, cols, (x, z) => this.world.getSurfaceHeight(x, z))) {
      this.isCrouching = false;
      this.isInCover = false;
      this.isSitting = false;
      this.isParachuting = false;
      this.parachuteOpen = false;
      if (this.activeRig.parachuteGroup) this.activeRig.parachuteGroup.visible = false;
      this.emitHud();
    }
  }

  public toggleWingsuit(): void {
    gameAudio.init();
    if (this.phase !== 'playing' || this.currentVehicle || this.activeInterior) return;
    const currently = Boolean(this.funExtras?.isWingsuitActive());
    if (!currently && this.playerGrounded && this.playerY < 2.2) {
      // Launch player skyward gently from balloon/rooftop/ground when tapped so Wingsuit is instantly fun!
      this.playerY = 26;
      this.playerGrounded = false;
      this.isParachuting = true;
      this.parachuteOpen = false;
      this.freefallTimer = 0;
    } else if (!currently && !this.isParachuting) {
      this.isParachuting = true;
      this.parachuteOpen = false;
      this.freefallTimer = 0;
    }
    if (!currently && this.activeRig.parachuteGroup) {
      this.parachuteOpen = false;
      this.activeRig.parachuteGroup.visible = false;
    }
    this.funExtras?.toggleWingsuit(!currently);
    this.emitHud();
  }

  public toggleDiwaliMode(on?: boolean): void {
    gameAudio.init();
    const next = on !== undefined ? on : !this.funExtras?.isDiwaliActive();
    this.funExtras?.setDiwali(next);
    if (next) {
      this.gameTimeHours = 21.5;
      this.updateDayNightLighting();
      this.launchFireworkNow();
    }
    this.emitHud();
  }

  public toggleHoliMode(on?: boolean): void {
    gameAudio.init();
    const next = on !== undefined ? on : !this.funExtras?.isHoliActive();
    this.funExtras?.setHoli(next);
    if (next) {
      this.gameTimeHours = 11.5;
      this.updateDayNightLighting();
    }
    this.emitHud();
  }

  public launchFireworkNow(): void {
    gameAudio.init();
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const fx = Math.sin(this.playerHeading);
    const fz = Math.cos(this.playerHeading);
    const lx = px + fx * 6;
    const lz = pz + fz * 6;
    const ly = this.world.getSurfaceHeight(lx, lz);
    this.funExtras?.launchFirework(lx, ly, lz);
  }

  public throwGulalNow(): void {
    gameAudio.init();
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const py = this.world.getSurfaceHeight(px, pz) + this.playerY;
    this.funExtras?.throwGulal(px, py, pz, this.playerHeading, (x, z) => this.world.getSurfaceHeight(x, z), this.world.npcs);
  }

  public triggerFestivalAction(): void {
    if (this.funExtras?.isHoliActive()) {
      this.throwGulalNow();
    } else if (this.funExtras?.isDiwaliActive()) {
      this.launchFireworkNow();
    }
  }

  public spawnFunRide(kind: RideableKind): void {
    gameAudio.init();
    if (this.activeInterior) {
      this.pushPopup('Step outside to summon a ride', 'alert');
      this.emitHud();
      return;
    }
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.funExtras?.spawnRide(kind, px, pz, this.playerHeading, (x, z) => this.world.getSurfaceHeight(x, z));
    this.emitHud();
  }

  public exitFunRide(): void {
    const res = this.funExtras?.dismountRide((x, z) => this.world.getSurfaceHeight(x, z));
    if (!res) return;
    this.playerX = res.x;
    this.playerZ = res.z;
    this.playerY = res.y;
    this.activeRig.group.visible = true;
    this.activeRig.leftThigh.rotation.set(0, 0, 0);
    this.activeRig.rightThigh.rotation.set(0, 0, 0);
    this.activeRig.leftShin.rotation.set(0, 0, 0);
    this.activeRig.rightShin.rotation.set(0, 0, 0);
    if (res.highAlt) {
      this.isParachuting = true;
      this.parachuteOpen = false;
      this.freefallTimer = 0;
      this.playerGrounded = false;
    } else {
      this.playerGrounded = true;
      this.playerVy = 0;
    }
    this.emitHud();
  }

  public openBharatMap(): void {
    this.openMapSignal += 1;
    this.emitHud();
  }

  private spawnDoubleDeckerBus(): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    let bus = this.world.vehicles.find((v) => v.spec.kind === 'double_decker');
    const sx = px + 5.5;
    const sz = pz + 3.5;
    const sy = Math.max(0.05, this.world.getSurfaceHeight(sx, sz));
    if (!bus) {
      const spec = { ...VEHICLE_SPECS.double_decker };
      const rig = createVehicleMesh(spec, this.textures, false);
      rig.group.position.set(sx, sy, sz);
      rig.group.rotation.y = this.playerHeading;
      (this.stateWorlds.active ? this.stateWorlds.active.group : this.mainWorldGroup).add(rig.group);
      bus = {
        id: `cheat_best_${Date.now()}`,
        spec,
        rig,
        x: sx,
        y: sy,
        z: sz,
        heading: this.playerHeading,
        speed: 0,
        vy: 0,
        vx: 0,
        vz: 0,
        steerAngle: 0,
        wheelSpin: 0,
        rotorSpin: 0,
        isTraffic: false,
        isPatrol: false,
        modColorIndex: 0,
        turbo: false,
        neon: false,
        spoiler: false,
        truckArt: false,
        rimStyle: 'alloy',
        suspensionMode: 'stock',
        windowTint: 'clear',
        hornStyle: 'stock',
        hp: 180,
        maxHp: 180,
        fuel: 100,
        maxFuel: 100,
        suspY: 0,
        suspVy: 0,
        deformPitch: 0,
        flipRoll: 0,
        waterSinkProgress: 0,
        headlightBroken: false,
        wrecked: false,
        wreckTimer: 0,
        spawnX: sx,
        spawnZ: sz,
        spawnHeading: this.playerHeading,
        baseColor: spec.primaryColor,
      };
      this.world.vehicles.push(bus);
      this.applyCustomVehicleToRig(bus);
    } else {
      bus.wrecked = false;
      bus.hp = bus.maxHp;
      bus.speed = 0;
      bus.x = sx;
      bus.y = sy;
      bus.z = sz;
      bus.rig.group.position.set(sx, sy, sz);
    }
    this.spawnBurst(sx, sy + 1.5, sz, 16, 0xef4444, 5.2);
    this.showBanner('CHEAT: BEST DOUBLE-DECKER!', 'Red Mumbai 101 AC bus delivered right beside you!', 'sunset');
    this.emitHud();
  }

  // ==================== GTA 6 NEXT-GEN SYSTEMS ====================

  public toggleVoiceMuted(): void {
    gameAudio.init();
    this.voiceAnnouncer?.toggleMuted();
    this.emitHud();
  }

  public npcSocialAction(action: 'greet' | 'threaten' | 'rob'): void {
    gameAudio.init();
    if (!this.gta6World) return;
    const res = this.gta6World.performNpcSocial(action, this.playerX, this.playerZ);
    if (!res.ok) return;
    if (res.cash > 0) {
      this.cash += res.cash;
      gameAudio.playCashRegister();
      this.pushPopup(`Robbed +$${res.cash}`, 'cash');
    }
    if (res.respect > 0) this.respect += res.respect;
    if (res.followers > 0) this.followers += res.followers;
    if (action === 'greet') {
      this.pushPopup(`Namaste! +${res.respect} Rep · +${res.followers} Followers`, 'cyan');
    } else if (action === 'threaten') {
      this.pushPopup(`Citizen fled! +${res.respect} Rep`, 'respect');
    }
    this.voiceAnnouncer?.announceNpc(action);
    if (res.shouldWitness) {
      this.gta6World.notifyCrime(
        this.playerX,
        this.playerZ,
        this.wantedStars,
        this.world.npcs,
        !this.stateWorlds?.active,
        this.activeInterior !== null || this.activeGta6Interior !== null,
      );
    }
    this.emitHud();
  }

  public intimidateWitness(): void {
    gameAudio.init();
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    if (this.gta6World?.intimidateWitness(px, pz)) {
      this.emitHud();
    }
  }

  public surrenderToPolice(): void {
    gameAudio.init();
    if (this.wantedStars < 1 || this.wantedStars > 3) return;
    const fine = this.wantedStars * 250;
    this.cash = Math.max(0, this.cash - fine);
    this.wantedStars = 0;
    this.gta6World?.clearRoadblocks();
    this.gta6World?.clearWitness();
    this.currentVehicle = null;
    if (this.activeGymStation || this.workoutTimer > 0) {
      this.exitGymStation(true);
    }
    this.resetVenueActivities(true);
    this.activeGta6Interior = null;
    this.gta6Interiors?.exit();
    this.mainWorldGroup.visible = !this.stateWorlds?.active;
    this.playerX = -32;
    this.playerZ = -44;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ), this.playerZ);
    this.releaseFlashAlpha = 0.95;
    this.voiceAnnouncer?.announcePolice('surrender');
    this.showBanner('Released from Police HQ', `Surrendered peacefully · Fine paid: $${fine}`, 'sunset', 'Delhi Police HQ');
    this.emitHud();
  }

  public bribePolice(): void {
    gameAudio.init();
    if (this.wantedStars < 1 || this.wantedStars > 3) return;
    const cost = this.wantedStars * 400;
    if (this.cash < cost) {
      this.pushPopup(`Need $${cost} to bribe!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    this.wantedStars = 0;
    this.gta6World?.clearRoadblocks();
    this.gta6World?.clearWitness();
    gameAudio.playCashRegister();
    this.voiceAnnouncer?.announcePolice('bribe');
    this.showBanner('Police Bribed!', `Paid $${cost} — all wanted stars cleared!`, 'neon');
    this.emitHud();
  }

  public triggerRandomStreetEvent(): void {
    gameAudio.init();
    if (this.stateWorlds?.active || this.activeInterior || this.activeGta6Interior) {
      this.pushPopup('Go outdoors in main city for street events!', 'alert');
      this.emitHud();
      return;
    }
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.gta6World?.triggerStreetEvent(px, pz);
    this.emitHud();
  }

  public interactStreetEvent(): void {
    gameAudio.init();
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    if (this.gta6World?.interactStreetEvent(px, pz)) {
      this.emitHud();
    }
  }

  public enterGta6Interior(id: Exclude<Gta6InteriorId, null>): void {
    gameAudio.init();
    if (this.airportSystem?.isCinematicActive() || this.railwaySystem?.isCinematicActive() || this.transitSystem?.isCinematicActive()) {
      return;
    }
    if (this.stateWorlds?.active) {
      this.applyStateWorldSwap('delhi');
    }
    if (this.activeInterior) {
      this.exitInterior();
    }
    if (this.currentVehicle) {
      this.currentVehicle.speed = 0;
      this.currentVehicle = null;
      this.restoreCockpitHidden();
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    const door =
      id === 'showroom'
        ? SHOWROOM_DOOR
        : id === 'supermart'
          ? SUPERMART_DOOR
          : id === 'penthouse'
            ? PENTHOUSE_DOOR
            : id === 'hospital'
              ? HOSPITAL_DOOR
              : id === 'iron_gym'
                ? GYM_DOOR
                : id === 'salon'
                  ? SALON_DOOR
                  : id === 'fight_club'
                    ? FIGHT_CLUB_DOOR
                    : id === 'mega_garage'
                      ? MEGA_GARAGE_DOOR
                      : id === 'stadium'
                        ? STADIUM_DOOR
                        : POLICE_HQ_DOOR;
    this.gta6ReturnPos =
      id === 'iron_gym'
        ? { x: GYM_DOOR.x, z: GYM_DOOR.z - 1.4, heading: Math.PI }
        : id === 'salon'
          ? { x: SALON_DOOR.x + 2.6, z: SALON_DOOR.z, heading: Math.PI / 2 }
          : id === 'mega_garage'
            ? { x: MEGA_GARAGE_DOOR.x, z: MEGA_GARAGE_DOOR.z - 2.6, heading: Math.PI }
            : { x: door.x, z: door.z + 2.8, heading: 0 };
    if (this.activeGymStation || this.workoutTimer > 0) {
      this.exitGymStation(true);
    }
    this.resetVenueActivities(true);
    const spawn = this.gta6Interiors.enter(id);
    this.activeGta6Interior = id;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    this.mainWorldGroup.visible = false;
    this.transitSystem?.setWorldContext(true, true);
    this.playerX = spawn.x;
    this.playerZ = spawn.z;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerHeading = Math.PI;
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(spawn.x, spawn.y, spawn.z);
    this.camera.position.set(spawn.x, spawn.y + 2.6, spawn.z + 4.4);
    this.activeModal = null;
    gameAudio.playDoorClunk();
    this.updateDayNightLighting();
    const bannerSub =
      id === 'iron_gym'
        ? '16 Pro Stations · Yoga Mats & HIIT Treadmill Stamina Mini-Games!'
        : id === 'salon'
          ? 'Sit in the Barber or Tattoo chair for a live 3D makeover!'
          : id === 'fight_club'
            ? 'Step into the ring for a 3-round Akhaada Dangal tournament!'
            : id === 'mega_garage'
              ? 'Walk up to any of 6 showcase rides to Paint, Swap, or Drive Out!'
              : id === 'stadium'
                ? 'Play 3D Football Penalty Shootout or jump straight into Cricket!'
                : 'Walk around to interact · Tap Exit anytime';
    this.showBanner(
      spawn.label,
      bannerSub,
      id === 'iron_gym' || id === 'fight_club' || id === 'mega_garage' ? 'sunset' : 'neon',
    );
    this.emitHud();
  }

  public exitGta6Interior(): void {
    if (!this.activeGta6Interior) return;
    gameAudio.init();
    if (this.activeGymStation || this.workoutTimer > 0) {
      this.exitGymStation(true);
    }
    this.resetVenueActivities(true);
    this.activeGta6Interior = null;
    this.supermartRobActive = false;
    this.supermartRobTimer = 0;
    this.gta6Interiors?.exit();
    this.mainWorldGroup.visible = !this.stateWorlds?.active;
    this.transitSystem?.setWorldContext(!this.stateWorlds?.active, false);
    this.playerX = this.gta6ReturnPos.x;
    this.playerZ = this.gta6ReturnPos.z;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerHeading = this.gta6ReturnPos.heading;
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ), this.playerZ);
    gameAudio.playDoorClunk();
    this.updateDayNightLighting();
    this.emitHud();
  }

  public startGymExercise(id: GymExerciseId, startSet = true): void {
    gameAudio.init();
    if (this.activeGta6Interior !== 'iron_gym' || !this.gta6Interiors) return;
    const st = GYM_STATION_MAP[id];
    if (!st) return;
    if (this.activeGymStation && this.activeGymStation !== id) {
      this.gta6Interiors.gym.resetMachineParts(this.activeGymStation);
    }
    this.activeGymStation = id;
    this.gymStationGraceTimer = 0.55;
    this.gymLastRep = 0;
    this.isSitting = false;
    this.isCrouching = false;
    this.isAiming = false;
    this.firingHeld = false;
    this.activeEmote = null;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    this.playerX = GYM_ROOM_CX + st.anchorX;
    this.playerZ = GYM_ROOM_CZ + st.anchorZ;
    this.playerY = st.anchorY;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerHeading = st.anchorHeading;
    const rig = this.activeRig;
    if (rig.weapons) {
      for (const w of Object.values(rig.weapons)) {
        if (w) w.visible = false;
      }
    }
    if (rig.leftDualWeapons) {
      for (const w of Object.values(rig.leftDualWeapons)) {
        if (w) w.visible = false;
      }
    }
    this.workoutTimer = startSet ? st.durationSec : 0;
    this.gymMiniGame =
      startSet && st.miniGame
        ? {
            mode: st.miniGame,
            cursorPct: 50,
            dir: 1,
            zoneStartPct: st.miniGame === 'yoga' ? 36 : 40,
            zoneEndPct: st.miniGame === 'yoga' ? 64 : 60,
            combo: 0,
            hits: 0,
            score: 0,
            energyPct: 100,
            speedKmh: 12.0,
            inclinePct: 5,
            intensity: 1.0,
            feedback: null,
            feedbackTone: null,
            feedbackTimer: 0,
          }
        : null;
    this.gymHudEmitAccum = 0;
    this.gta6Interiors.gym.applyWorkoutPose(rig, id, 0, startSet, this.elapsed, 1);
    if (startSet) {
      gameAudio.playMissionStart();
      this.pushPopup(
        st.miniGame === 'yoga'
          ? 'Yoga Flow · Tap BREATHE in the green zone!'
          : st.miniGame === 'hiit'
            ? 'HIIT Sprint · Tap SURGE in the sweet spot!'
            : `${st.name} (${st.posture}) — ${st.repsTarget} reps!`,
        'gold',
      );
    } else {
      this.pushPopup(`Seated on ${st.name}`, 'cyan');
    }
    this.emitHud();
  }

  public triggerGymMiniGamePulse(): void {
    const mg = this.gymMiniGame;
    if (!mg || this.workoutTimer <= 0 || !this.activeGymStation) return;
    gameAudio.init();
    const st = GYM_STATION_MAP[this.activeGymStation];
    const center = (mg.zoneStartPct + mg.zoneEndPct) * 0.5;
    const halfSpan = (mg.zoneEndPct - mg.zoneStartPct) * 0.5;
    const dist = Math.abs(mg.cursorPct - center);
    const inZone = mg.cursorPct >= mg.zoneStartPct && mg.cursorPct <= mg.zoneEndPct;
    if (inZone && dist <= halfSpan * 0.45) {
      mg.combo += 1;
      mg.hits += 1;
      mg.score += 20 + Math.min(15, mg.combo * 3);
      mg.energyPct = Math.min(100, mg.energyPct + 14);
      mg.intensity = Math.min(1.85, mg.intensity + 0.28);
      mg.feedback = `PERFECT! x${mg.combo}`;
      mg.feedbackTone = 'gold';
      mg.feedbackTimer = 0.75;
      this.workoutPump = Math.min(1, this.workoutPump + 0.14);
      this.stamina = Math.min(100, this.stamina + 12);
      this.applyBodyMorph();
      gameAudio.playDanceBeat(true);
      this.spawnBurst(
        GYM_ROOM_CX + st.anchorX,
        GTA6_INTERIOR_Y + 1.35,
        GYM_ROOM_CZ + st.anchorZ,
        10,
        mg.mode === 'yoga' ? 0x34d399 : 0xfacc15,
        3.8,
      );
    } else if (inZone) {
      mg.combo += 1;
      mg.hits += 1;
      mg.score += 12 + Math.min(8, mg.combo * 2);
      mg.energyPct = Math.min(100, mg.energyPct + 7);
      mg.intensity = Math.min(1.8, mg.intensity + 0.16);
      mg.feedback = `GREAT! x${mg.combo}`;
      mg.feedbackTone = 'emerald';
      mg.feedbackTimer = 0.65;
      gameAudio.playDanceBeat(false);
    } else {
      mg.combo = 0;
      mg.energyPct = Math.max(15, mg.energyPct - 12);
      mg.intensity = Math.max(0.85, mg.intensity - 0.18);
      mg.feedback = 'MISS';
      mg.feedbackTone = 'rose';
      mg.feedbackTimer = 0.55;
      gameAudio.playImpact(0.28);
    }
    if (mg.mode === 'hiit' && inZone) {
      const width = Math.max(14, 22 - mg.combo);
      const nextCenter = 26 + ((mg.hits * 29 + Math.round(this.elapsed * 17)) % 48);
      mg.zoneStartPct = Math.max(12, nextCenter - width / 2);
      mg.zoneEndPct = Math.min(88, nextCenter + width / 2);
    }
    this.emitHud();
  }

  public stopGymSet(): void {
    if (!this.activeGymStation) return;
    this.workoutTimer = 0;
    this.gymLastRep = 0;
    this.gymMiniGame = null;
    this.gymStationGraceTimer = 0.45;
    this.gta6Interiors?.gym.resetMachineParts(this.activeGymStation);
    this.pushPopup('Set paused — resting on machine', 'cyan');
    this.emitHud();
  }

  public exitGymStation(silent = false): void {
    const prev = this.activeGymStation;
    this.activeGymStation = null;
    this.workoutTimer = 0;
    this.gymLastRep = 0;
    this.gymMiniGame = null;
    if (prev && this.gta6Interiors) {
      this.gta6Interiors.gym.resetMachineParts(prev);
      const st = GYM_STATION_MAP[prev];
      this.playerX = GYM_ROOM_CX + st.exitX;
      this.playerZ = GYM_ROOM_CZ + st.exitZ;
      this.playerY = 0;
      this.playerHeading = st.anchorHeading;
    }
    resetCharacterGymPose(this.activeRig);
    this.activeRig.group.position.set(
      this.playerX,
      this.activeGta6Interior ? GTA6_INTERIOR_Y : this.world.getSurfaceHeight(this.playerX, this.playerZ),
      this.playerZ,
    );
    this.syncEquippedWeaponMesh();
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    if (!silent) {
      this.emitHud();
    }
  }

  public buyGymProteinShake(): void {
    gameAudio.init();
    const cost = 30;
    if (this.cash < cost && this.gameMode !== 'sandbox') {
      this.pushPopup(`Need $${cost} for Protein Shake!`, 'alert');
      return;
    }
    if (this.gameMode !== 'sandbox') this.cash -= cost;
    this.stamina = 100;
    this.health = Math.min(this.maxHealth, this.health + 25);
    this.muscle = Math.min(100, this.muscle + 3);
    this.applyBodyMorph();
    gameAudio.playSipDrink();
    this.triggerUpiPayment('Iron Gym Bar', 'Whey Protein Shake', cost);
    if (!this.currentVehicle) this.sipTimer = 2.1;
    this.pushPopup('Whey Protein Shake! +25 HP · +3 Muscle', 'gold');
    this.emitHud();
  }

  private triggerUpiPayment(merchant: string, item: string, amount: number): void {
    const cleanId = merchant.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'bharat';
    this.upiPayment = {
      merchant,
      upiId: `${cleanId}@bharatupi`,
      amount: Math.max(10, Math.round(amount)),
      item,
      refNo: String(Math.floor(100000 + Math.random() * 899999)),
      status: 'scanning',
    };
    this.upiTimer = 2.45;
    this.emitHud();
  }

  private spawnOrMoveShowroomVehicle(kind: VehicleKind, x: number, z: number, enterImmediately: boolean): WorldVehicle {
    let veh = this.world.vehicles.find((v) => v.spec.kind === kind && !v.isTraffic && !v.isPatrol);
    const sy = Math.max(0.05, this.world.getSurfaceHeight(x, z));
    if (!veh) {
      const spec = { ...(VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.convertible) };
      const rig = createVehicleMesh(spec, this.textures, false);
      rig.group.position.set(x, sy, z);
      this.mainWorldGroup.add(rig.group);
      veh = {
        id: `showroom_${kind}_${Date.now()}`,
        spec,
        rig,
        x,
        y: sy,
        z,
        heading: 0,
        speed: 0,
        vy: 0,
        vx: 0,
        vz: 0,
        steerAngle: 0,
        wheelSpin: 0,
        rotorSpin: 0,
        isTraffic: false,
        isPatrol: false,
        modColorIndex: 0,
        turbo: true,
        neon: true,
        spoiler: false,
        truckArt: false,
        rimStyle: 'alloy',
        suspensionMode: 'stock',
        windowTint: 'clear',
        hornStyle: 'stock',
        hp: 150,
        maxHp: 150,
        fuel: 100,
        maxFuel: 100,
        suspY: 0,
        suspVy: 0,
        deformPitch: 0,
        flipRoll: 0,
        waterSinkProgress: 0,
        headlightBroken: false,
        wrecked: false,
        wreckTimer: 0,
        spawnX: x,
        spawnZ: z,
        spawnHeading: 0,
        baseColor: spec.primaryColor,
      };
      this.world.vehicles.push(veh);
      this.applyCustomVehicleToRig(veh);
    } else {
      veh.wrecked = false;
      veh.hp = veh.maxHp;
      veh.fuel = veh.maxFuel;
      veh.hoodPopped = 0;
      veh.speed = 0;
      veh.x = x;
      veh.y = sy;
      veh.z = z;
      veh.heading = 0;
      veh.rig.group.position.set(x, sy, z);
      veh.rig.group.rotation.y = 0;
    }
    this.gta6World?.notifyVehicleRepaired(veh.id);
    if (enterImmediately) {
      this.currentVehicle = veh;
      this.activeRig.group.visible = false;
      this.playerX = x;
      this.playerZ = z;
      this.playerHeading = 0;
    }
    return veh;
  }

  public showroomTestDrive(kind: VehicleKind): void {
    gameAudio.init();
    this.exitGta6Interior();
    const veh = this.spawnOrMoveShowroomVehicle(kind, SHOWROOM_DOOR.x, SHOWROOM_DOOR.z + 5.5, true);
    this.showBanner('Free Test Drive!', `Driving ${veh.spec.name} · Enjoy the ride!`, 'neon', 'Bharat Luxury Motors');
    this.emitHud();
  }

  public showroomBuy(kind: VehicleKind): void {
    gameAudio.init();
    const car = SHOWROOM_CARS.find((c) => c.kind === kind);
    const price = car?.price ?? 12000;
    if (this.cash < price) {
      this.pushPopup(`Need $${price.toLocaleString()}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= price;
    this.respect += 100;
    gameAudio.playCashRegister();
    this.exitGta6Interior();
    const veh = this.spawnOrMoveShowroomVehicle(kind, SHOWROOM_DOOR.x, SHOWROOM_DOOR.z + 5.5, true);
    this.saveCareer();
    this.showBanner('Vehicle Purchased!', `${veh.spec.name} is yours! (+100 Respect)`, 'sunset', 'Bharat Luxury Motors');
    this.emitHud();
  }

  public supermartBuy(item: 'chai' | 'lassi' | 'medkit'): void {
    gameAudio.init();
    const cost = item === 'chai' ? 40 : item === 'lassi' ? 60 : 250;
    if (this.cash < cost) {
      this.pushPopup(`Need $${cost}!`, 'alert');
      this.emitHud();
      return;
    }
    this.cash -= cost;
    const slot = this.inventory.find((x) => x.id === item);
    if (slot) slot.count += 1;
    if (item === 'chai') {
      this.stamina = 100;
      this.health = Math.min(this.maxHealth, this.health + 20);
    } else if (item === 'lassi') {
      this.hunger = 100;
      this.health = Math.min(this.maxHealth, this.health + 30);
    } else {
      this.health = this.maxHealth;
    }
    gameAudio.playCashRegister();
    this.pushPopup(`Bought ${item.toUpperCase()} (-$${cost})`, 'cash');
    this.emitHud();
  }

  public supermartRob(): void {
    gameAudio.init();
    if (this.activeGta6Interior !== 'supermart' || this.supermartRobActive) return;
    if (this.supermartRobCooldown > 0) {
      this.pushPopup(`Register empty! Wait ${Math.ceil(this.supermartRobCooldown)}s`, 'alert');
      this.emitHud();
      return;
    }
    this.supermartRobActive = true;
    this.supermartRobTimer = 0;
    this.gta6Interiors.setCashierHandsUp(true);
    this.voiceAnnouncer?.speak('Haath upar! Jaldi saara cash bag mein daalo!', { priority: 'high', preferHindi: true });
    this.emitHud();
  }

  private updateSupermartRobbery(dt: number): void {
    if (this.supermartRobCooldown > 0) {
      this.supermartRobCooldown = Math.max(0, this.supermartRobCooldown - dt);
    }
    if (!this.supermartRobActive) return;
    if (this.activeGta6Interior !== 'supermart') {
      this.supermartRobActive = false;
      this.supermartRobTimer = 0;
      return;
    }
    this.supermartRobTimer += dt;
    if (this.supermartRobTimer >= 4.0) {
      this.supermartRobActive = false;
      this.supermartRobTimer = 0;
      this.supermartRobCooldown = 75;
      this.cash += 1200;
      this.respect += 45;
      this.raiseWanted(2);
      gameAudio.playCashRegister();
      this.showBanner('Register Robbed!', '+$1,200 looted! Police alerted (+2 Stars)!', 'alert', 'DesiMart 24x7');
      this.emitHud();
    }
  }

  public penthouseAction(action: 'sit' | 'tv' | 'wardrobe' | 'sleep' | 'heal' | 'theme' | 'garage'): void {
    gameAudio.init();
    if (action === 'garage') {
      this.enterGta6Interior('mega_garage');
      return;
    }
    if (action === 'theme') {
      const label = this.gta6Interiors?.cyclePenthouseTheme() ?? 'Royal Sunset';
      gameAudio.playSprayPaint();
      this.pushPopup(`Penthouse Theme: ${label}`, 'gold');
      this.emitHud();
      return;
    }
    if (action === 'sit') {
      this.isSitting = !this.isSitting;
      this.stamina = 100;
      this.pushPopup(this.isSitting ? 'Relaxing on Sofa' : 'Stood up', 'cyan');
    } else if (action === 'tv') {
      this.cycleRadioStation();
      this.pushPopup('TV Channel & Radio switched', 'cyan');
    } else if (action === 'wardrobe') {
      const order: OutfitId[] = ['vice', 'warrior', 'kurta', 'tactical', 'neon'];
      const cur = this.activeOutfit[this.protagonist];
      const next = order[(order.indexOf(cur) + 1) % order.length];
      this.setOutfit(next);
      this.pushPopup(`Outfit: ${next.toUpperCase()}`, 'gold');
    } else if (action === 'sleep') {
      this.health = this.maxHealth;
      this.armor = 100;
      this.stamina = 100;
      this.hunger = 100;
      this.gameTimeHours = (this.gameTimeHours + 6) % 24;
      this.wantedStars = 0;
      this.releaseFlashAlpha = 0.85;
      this.saveCareer();
      this.updateDayNightLighting();
      this.showBanner('Saved & Rested', 'Full HP, Armor & Stamina · +6 hours passed', 'sunset', 'Sea-View Penthouse');
    } else {
      this.health = this.maxHealth;
      this.stamina = 100;
      gameAudio.playSipDrink();
      this.pushPopup('Refreshed at Penthouse Bar! Full HP', 'cash');
    }
    this.emitHud();
  }

  private resetVenueActivities(silent = true): void {
    const wasActive = Boolean(this.salonChair || this.fightState.active || this.footballState.active);
    this.salonChair = null;
    this.fightState.active = false;
    this.fightState.result = null;
    this.fightState.blocking = false;
    this.footballState.active = false;
    this.gymMiniGame = null;
    if (wasActive) {
      resetCharacterGymPose(this.activeRig);
      if (this.activeGta6Interior === 'salon') {
        this.playerX = SALON_CX;
        this.playerZ = SALON_CZ + 2.0;
      } else if (this.activeGta6Interior === 'fight_club') {
        this.playerX = FIGHT_CX;
        this.playerZ = FIGHT_CZ + 7.2;
      } else if (this.activeGta6Interior === 'stadium') {
        this.playerX = STADIUM_CX;
        this.playerZ = STADIUM_CZ + 4.0;
        this.gta6Interiors?.venues.stadium.resetFootballScene();
      }
      this.playerY = 0;
      this.activeRig.group.position.set(
        this.playerX,
        this.activeGta6Interior ? GTA6_INTERIOR_Y : this.world.getSurfaceHeight(this.playerX, this.playerZ),
        this.playerZ,
      );
      this.syncEquippedWeaponMesh();
      this.cameraYawOffset = 0;
      this.cameraPitchOffset = 0;
      if (!silent) this.emitHud();
    }
  }

  // --- Royal Cut & Ink Salon ---
  private updateSalonSeated(dt: number): void {
    if (!this.salonChair || !this.gta6Interiors) return;
    if (this.salonChairGrace > 0) this.salonChairGrace = Math.max(0, this.salonChairGrace - dt);
    const stick = Math.hypot(this.virtualInput.stickX, this.virtualInput.stickY) > 0.55;
    const keys =
      this.heldKeys.has('KeyW') ||
      this.heldKeys.has('KeyS') ||
      this.heldKeys.has('KeyA') ||
      this.heldKeys.has('KeyD');
    if (this.salonChairGrace <= 0 && (stick || keys)) {
      this.exitSalonChair();
      return;
    }
    this.gta6Interiors.venues.salon.applySeatedPose(this.activeRig, this.salonChair, this.elapsed);
  }

  public salonSitChair(chair: 'barber' | 'tattoo'): void {
    gameAudio.init();
    if (this.activeGta6Interior !== 'salon' || !this.gta6Interiors) return;
    this.salonChair = chair;
    this.salonChairGrace = 0.55;
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    const rig = this.activeRig;
    if (rig.weapons) for (const w of Object.values(rig.weapons)) if (w) w.visible = false;
    this.gta6Interiors.venues.salon.applySeatedPose(rig, chair, this.elapsed);
    this.pushPopup(chair === 'barber' ? 'Seated at Barber Chair' : 'Seated at Tattoo Chair', 'cyan');
    this.emitHud();
  }

  public exitSalonChair(): void {
    if (!this.salonChair) return;
    this.resetVenueActivities(false);
  }

  public salonCycleHair(): void {
    gameAudio.init();
    const order: HairStyleId[] = ['default', 'blonde', 'crimson', 'fade'];
    const cur = this.activeHair[this.protagonist];
    const next = order[(order.indexOf(cur) + 1) % order.length];
    this.setHairStyle(next);
    this.pushPopup(`Hair: ${next.toUpperCase()}`, 'gold');
  }

  public salonCycleBeard(): void {
    gameAudio.init();
    const cur = this.beardStyle[this.protagonist];
    const idx = BEARD_STYLES.findIndex((b) => b.id === cur);
    const next = BEARD_STYLES[(idx + 1) % BEARD_STYLES.length];
    this.setBeardStyle(next.id);
  }

  public salonCycleTattoo(): void {
    gameAudio.init();
    const cur = this.tattooStyle[this.protagonist];
    const idx = TATTOO_STYLES.findIndex((t) => t.id === cur);
    const next = TATTOO_STYLES[(idx + 1) % TATTOO_STYLES.length];
    this.setTattooStyle(next.id);
  }

  public salonOpenStudio(): void {
    gameAudio.init();
    this.activeModal = 'barber';
    this.emitHud();
  }

  // --- Akhaada Dangal Fight Club ---
  public fightClubToggleSurface(): void {
    gameAudio.init();
    this.fightState.surface = this.fightState.surface === 'boxing' ? 'akhaada' : 'boxing';
    this.gta6Interiors?.venues.fightClub.setSurface(this.fightState.surface);
    gameAudio.playDoorClunk();
    this.pushPopup(
      this.fightState.surface === 'akhaada' ? 'Mitti Akhaada Ring' : 'Pro Boxing Canvas',
      'gold',
    );
    this.emitHud();
  }

  public fightClubStart(nextRound = false): void {
    gameAudio.init();
    if (this.activeGta6Interior !== 'fight_club' || !this.gta6Interiors) return;
    const fs = this.fightState;
    fs.round = nextRound && fs.round < FIGHT_OPPONENTS.length ? fs.round + 1 : 1;
    const opp = FIGHT_OPPONENTS[fs.round - 1];
    fs.active = true;
    fs.playerHp = 100;
    fs.enemyHp = opp.maxHp;
    fs.stamina = 100;
    fs.combo = 0;
    fs.blocking = false;
    fs.blockTimer = 0;
    fs.playerAnim = 'idle';
    fs.playerAnimT = 0;
    fs.dodgeIframes = 0;
    fs.enemyAnim = 'idle';
    fs.enemyAnimT = 0;
    fs.enemyCooldown = 1.3;
    fs.windupTimer = 0;
    fs.result = null;
    fs.hudAccum = 0;
    this.cameraYawOffset = 0;
    if (this.activeRig.weapons) for (const w of Object.values(this.activeRig.weapons)) if (w) w.visible = false;
    this.gta6Interiors.venues.fightClub.setOpponent(fs.round - 1);
    gameAudio.playBoxingBell();
    this.showBanner(`ROUND ${fs.round}: vs ${opp.name}`, `Prize: $${opp.prize} · Watch for red telegraph & Block/Dodge!`, 'sunset', 'Akhaada Dangal');
    this.emitHud();
  }

  public fightClubStop(): void {
    this.resetVenueActivities(false);
  }

  public fightClubMove(move: 'jab' | 'heavy' | 'block' | 'dodge'): void {
    const fs = this.fightState;
    if (!fs.active || fs.result || this.activeGta6Interior !== 'fight_club') return;
    gameAudio.init();
    const strBonus = 1 + this.skills.strength * 0.005 + this.muscle * 0.003;
    if (move === 'block') {
      fs.blocking = true;
      fs.blockTimer = 0.72;
      fs.playerAnim = 'block';
      fs.playerAnimT = 0;
      fs.playerAnimDur = 0.72;
      fs.stamina = Math.min(100, fs.stamina + 10);
      this.emitHud();
      return;
    }
    if (move === 'dodge') {
      if (fs.stamina < 16) return;
      fs.stamina -= 16;
      fs.dodgeDir = fs.dodgeDir === 1 ? -1 : 1;
      fs.dodgeIframes = 0.55;
      fs.playerAnim = 'dodge';
      fs.playerAnimT = 0;
      fs.playerAnimDur = 0.42;
      gameAudio.playJump();
      this.emitHud();
      return;
    }
    const cost = move === 'heavy' ? 28 : 12;
    if (fs.stamina < cost) {
      this.pushPopup('Low Stamina! Block to recover', 'alert');
      return;
    }
    fs.stamina -= cost;
    fs.blocking = false;
    fs.playerAnim = move;
    fs.playerAnimT = 0;
    fs.playerAnimDur = move === 'heavy' ? 0.44 : 0.26;
    const baseDmg = move === 'heavy' ? 22 : 11;
    const dmg = Math.round(baseDmg * strBonus * (fs.enemyAnim === 'windup' ? 1.35 : 1));
    fs.enemyHp = Math.max(0, fs.enemyHp - dmg);
    fs.combo += 1;
    if (move === 'heavy' || fs.enemyAnim === 'windup') {
      fs.enemyAnim = 'hurt';
      fs.enemyAnimT = 0;
      fs.enemyAnimDur = 0.34;
      fs.windupTimer = 0;
    }
    gameAudio.playPunch();
    this.spawnBurst(FIGHT_CX + 0.8, GTA6_INTERIOR_Y + FIGHT_RING_Y + 1.35, FIGHT_CZ, move === 'heavy' ? 12 : 6, 0xfacc15, 4.2);
    if (fs.enemyHp <= 0) {
      const opp = FIGHT_OPPONENTS[fs.round - 1];
      fs.enemyAnim = 'ko';
      fs.playerAnim = 'win';
      fs.wins += 1;
      fs.result = fs.round >= FIGHT_OPPONENTS.length ? 'champion' : 'win';
      this.cash += opp.prize;
      this.respect += 85;
      this.skills.strength = Math.min(100, Number((this.skills.strength + 4.5).toFixed(1)));
      this.muscle = Math.min(100, this.muscle + 4);
      this.workoutPump = Math.min(1, this.workoutPump + 0.5);
      this.applyBodyMorph();
      gameAudio.playBoxingBell();
      gameAudio.playCasinoWin();
      this.saveCareer();
      this.showBanner(
        fs.result === 'champion' ? 'AKHAADA CHAMPION!' : `KNOCKOUT! ${opp.name} DOWN`,
        `Won $${opp.prize} · +85 Respect · +4.5 Strength!`,
        'neon',
        'Akhaada Dangal',
      );
    }
    this.emitHud();
  }

  private updateFightClub(dt: number): void {
    const fs = this.fightState;
    this.gta6Interiors.venues.fightClub.updateAmbient(dt, this.elapsed, fs.active && !fs.result);
    if (!fs.active) return;
    const opp = FIGHT_OPPONENTS[fs.round - 1];
    if (!fs.result) {
      fs.stamina = Math.min(100, fs.stamina + dt * (fs.blocking ? 22 : 14));
      if (fs.dodgeIframes > 0) fs.dodgeIframes = Math.max(0, fs.dodgeIframes - dt);
      if (fs.blockTimer > 0) {
        fs.blockTimer = Math.max(0, fs.blockTimer - dt);
        if (fs.blockTimer <= 0) fs.blocking = false;
      }
      if (fs.playerAnim !== 'idle') {
        fs.playerAnimT += dt / fs.playerAnimDur;
        if (fs.playerAnimT >= 1) {
          fs.playerAnim = fs.blocking ? 'block' : 'idle';
          fs.playerAnimT = 0;
        }
      }
      if (fs.enemyAnim === 'hurt' || fs.enemyAnim === 'strike') {
        fs.enemyAnimT += dt / fs.enemyAnimDur;
        if (fs.enemyAnimT >= 1) {
          fs.enemyAnim = 'idle';
          fs.enemyAnimT = 0;
        }
      } else if (fs.enemyAnim === 'windup') {
        fs.windupTimer -= dt;
        if (fs.windupTimer <= 0) {
          fs.enemyAnim = 'strike';
          fs.enemyAnimT = 0;
          fs.enemyAnimDur = 0.34;
          fs.enemyCooldown = opp.atkInterval * (0.85 + Math.random() * 0.3);
          if (fs.dodgeIframes > 0) {
            this.pushPopup('DODGED!', 'cyan');
          } else {
            const taken = fs.blocking ? Math.max(2, Math.round(opp.dmg * 0.2)) : opp.dmg;
            fs.playerHp = Math.max(0, fs.playerHp - taken);
            if (!fs.blocking) {
              fs.combo = 0;
              fs.playerAnim = 'hurt';
              fs.playerAnimT = 0;
              fs.playerAnimDur = 0.28;
            }
            gameAudio.playImpact(fs.blocking ? 0.35 : 0.8);
            if (fs.playerHp <= 0) {
              fs.playerAnim = 'ko';
              fs.enemyAnim = 'win';
              fs.result = 'loss';
              gameAudio.playBoxingBell();
              this.showBanner('KNOCKED OUT!', 'Train at Iron Gym for stronger punches & retry!', 'alert', 'Akhaada Dangal');
            }
          }
          this.emitHud();
        }
      } else {
        fs.enemyCooldown -= dt;
        if (fs.enemyCooldown <= 0) {
          fs.enemyAnim = 'windup';
          fs.windupTimer = 0.68;
          this.emitHud();
        }
      }
      fs.hudAccum += dt;
      if (fs.hudAccum >= 0.12) {
        fs.hudAccum = 0;
        this.emitHud();
      }
    }
    this.gta6Interiors.venues.fightClub.applyBoutPoses(this.activeRig, {
      active: true,
      elapsed: this.elapsed,
      playerAnim: fs.playerAnim,
      playerAnimT: fs.playerAnimT,
      dodgeDir: fs.dodgeDir,
      enemyAnim: fs.enemyAnim,
      enemyAnimT: fs.enemyAnimT,
    });
  }

  // --- Dream Mega Garage ---
  public megaGarageSelectSlot(slot: number): void {
    this.garageSelectedSlot = Math.max(0, Math.min(5, slot));
    this.emitHud();
  }

  public megaGaragePaint(slot?: number): void {
    gameAudio.init();
    const idx = slot ?? this.garageSelectedSlot;
    const updated = this.gta6Interiors?.venues.megaGarage.cycleSlotPaint(idx);
    if (updated) {
      gameAudio.playSprayPaint();
      this.pushPopup(`Repainted ${updated.name}`, 'gold');
      this.emitHud();
    }
  }

  public megaGarageSwap(slot?: number): void {
    gameAudio.init();
    const idx = slot ?? this.garageSelectedSlot;
    const updated = this.gta6Interiors?.venues.megaGarage.cycleSlotVehicle(idx);
    if (updated) {
      gameAudio.playDoorClunk();
      this.pushPopup(`Bay ${idx + 1}: ${updated.name}`, 'cyan');
      this.emitHud();
    }
  }

  public megaGarageDriveOut(slot?: number): void {
    gameAudio.init();
    const idx = slot ?? this.garageSelectedSlot;
    const slots = this.gta6Interiors?.venues.megaGarage.getSlotsHud() ?? [];
    const target = slots[idx];
    if (!target) return;
    this.exitGta6Interior();
    const veh = this.spawnOrMoveShowroomVehicle(target.kind, MEGA_GARAGE_DOOR.x, MEGA_GARAGE_DOOR.z - 5.2, true);
    if (veh.rig.paintMat) veh.rig.paintMat.color.set(target.colorHex);
    this.showBanner('Rolled Out!', `Driving ${veh.spec.name} from Mega Garage`, 'sunset', 'Dream Mega Garage');
    this.emitHud();
  }

  public megaGarageOpenMod(): void {
    gameAudio.init();
    this.activeModal = 'garage';
    this.emitHud();
  }

  // --- Bharat Grand Stadium (Football & Cricket) ---
  public stadiumStartFootball(): void {
    gameAudio.init();
    if (this.activeGta6Interior !== 'stadium' || !this.gta6Interiors) return;
    const st = this.footballState;
    st.active = true;
    st.kicksTaken = 0;
    st.playerGoals = 0;
    st.aiGoals = 0;
    st.powerPct = 55;
    st.powerDir = 1;
    st.phase = 'aim';
    st.flightT = 0;
    st.keeperDive = 0;
    st.kickT = 0;
    st.isGoal = false;
    st.lastCall = null;
    st.lastTone = null;
    this.cameraYawOffset = 0;
    if (this.activeRig.weapons) for (const w of Object.values(this.activeRig.weapons)) if (w) w.visible = false;
    this.gta6Interiors.venues.stadium.resetFootballScene();
    this.showBanner('PENALTY SHOOTOUT!', '5 Kicks · Pick LEFT / CENTER / RIGHT in the green power zone!', 'neon', 'Bharat Grand Stadium');
    this.emitHud();
  }

  public stadiumStopFootball(): void {
    this.resetVenueActivities(false);
  }

  public stadiumShootPenalty(dir: -1 | 0 | 1): void {
    const st = this.footballState;
    if (!st.active || st.phase !== 'aim') return;
    gameAudio.init();
    st.targetDir = dir;
    st.shotPower = st.powerPct / 100;
    const dives: Array<-1 | 0 | 1> = [-1, 0, 1];
    st.keeperDive = dives[Math.floor(Math.random() * 3)];
    st.phase = 'flight';
    st.flightT = 0;
    st.kickT = 0;
    gameAudio.playBatHit();
    this.emitHud();
  }

  public stadiumPlayCricket(): void {
    gameAudio.init();
    this.exitGta6Interior();
    this.startGullyCricket();
  }

  private updateStadiumFootball(dt: number): void {
    const st = this.footballState;
    const celebrating = st.active && st.phase === 'result' && st.isGoal;
    this.gta6Interiors.venues.stadium.updateAmbient(dt, this.elapsed, celebrating);
    if (!st.active) return;

    let bx = 0;
    let by = 0.24;
    let bz = -12.8;
    let spin = 0;
    let keeperT = 0;

    if (st.phase === 'aim') {
      st.powerPct += st.powerDir * 115 * dt;
      if (st.powerPct >= 98) {
        st.powerPct = 98;
        st.powerDir = -1;
      } else if (st.powerPct <= 15) {
        st.powerPct = 15;
        st.powerDir = 1;
      }
      st.hudAccum += dt;
      if (st.hudAccum >= 0.06) {
        st.hudAccum = 0;
        this.emitHud();
      }
    } else if (st.phase === 'flight') {
      st.flightT += dt * (1.25 + st.shotPower * 0.65);
      st.kickT = Math.min(1, st.kickT + dt * 3.8);
      const t = Math.min(1, st.flightT);
      bx = THREE.MathUtils.lerp(0, st.targetDir * (2.65 + (st.shotPower > 0.92 ? 1.15 : 0)), t);
      by = 0.24 + Math.sin(t * Math.PI) * (0.9 + st.shotPower * 1.45) + t * (st.shotPower * 0.75);
      bz = THREE.MathUtils.lerp(-12.8, -22.6, t);
      spin = dt * 16;
      keeperT = t;
      if (st.flightT >= 1) {
        const missedWide = st.shotPower > 0.92;
        const saved = !missedWide && st.keeperDive === st.targetDir;
        st.isGoal = !missedWide && !saved;
        st.kicksTaken += 1;
        if (st.isGoal) {
          st.playerGoals += 1;
          st.lastCall = 'GOAL!!';
          st.lastTone = 'emerald';
          gameAudio.playCasinoWin();
          this.spawnBurst(STADIUM_CX + bx, GTA6_INTERIOR_Y + 1.8, STADIUM_CZ - 22.0, 22, 0xfacc15, 6.2);
        } else {
          st.lastCall = missedWide ? 'OVER / WIDE!' : 'SAVED!';
          st.lastTone = 'rose';
          gameAudio.playImpact(0.5);
        }
        // AI shootout reply (58% score rate)
        if (Math.random() < 0.58) st.aiGoals += 1;
        st.phase = 'result';
        st.resultTimer = 1.45;
        this.emitHud();
      }
    } else if (st.phase === 'result') {
      st.resultTimer -= dt;
      keeperT = 1;
      bx = st.targetDir * (2.65 + (st.shotPower > 0.92 ? 1.15 : 0));
      by = 0.24;
      bz = st.isGoal ? -23.1 : -20.5;
      if (st.resultTimer <= 0) {
        if (st.kicksTaken >= st.maxKicks) {
          st.phase = 'done';
          const won = st.playerGoals > st.aiGoals;
          const draw = st.playerGoals === st.aiGoals;
          const reward = won ? 600 : draw ? 250 : 0;
          if (reward > 0) this.cash += reward;
          this.respect += won ? 120 : 40;
          this.skills.stamina = Math.min(100, Number((this.skills.stamina + 3.5).toFixed(1)));
          st.lastCall = won ? `VICTORY ${st.playerGoals}-${st.aiGoals}!` : draw ? `DRAW ${st.playerGoals}-${st.aiGoals}` : `LOST ${st.playerGoals}-${st.aiGoals}`;
          st.lastTone = won ? 'gold' : draw ? 'emerald' : 'rose';
          if (won) gameAudio.playCasinoWin();
          this.showBanner(
            won ? 'STADIUM CHAMPIONS!' : draw ? 'SHOOTOUT DRAW!' : 'FULL TIME',
            `Score: ${st.playerGoals} - ${st.aiGoals}${reward > 0 ? ` · +$${reward} Prize` : ''}`,
            won ? 'neon' : 'sunset',
            'Bharat Grand Stadium',
          );
          this.saveCareer();
        } else {
          st.phase = 'aim';
          st.keeperDive = 0;
          st.kickT = 0;
        }
        this.emitHud();
      }
    }

    this.gta6Interiors.venues.stadium.setFootballState({
      active: true,
      ballLocalX: bx,
      ballLocalY: by,
      ballLocalZ: bz,
      ballSpin: spin,
      keeperDive: st.keeperDive,
      keeperT,
      kickT: st.kickT,
      celebrating,
      elapsed: this.elapsed,
      playerRig: this.activeRig,
    });
  }

  public hospitalAction(action: 'heal' | 'medkit' | 'rest'): void {
    gameAudio.init();
    if (action === 'heal') {
      const cost = 150;
      if (this.cash < cost) {
        this.pushPopup(`Need $${cost}!`, 'alert');
      } else {
        this.cash -= cost;
        this.health = this.maxHealth;
        this.stamina = 100;
        this.hunger = 100;
        gameAudio.playCashRegister();
        this.pushPopup('Full Trauma Treatment! HP & Stamina 100%', 'cash');
      }
    } else if (action === 'medkit') {
      const cost = 200;
      if (this.cash < cost) {
        this.pushPopup(`Need $${cost}!`, 'alert');
      } else {
        this.cash -= cost;
        const slot = this.inventory.find((x) => x.id === 'medkit');
        if (slot) slot.count += 1;
        this.health = Math.min(this.maxHealth, this.health + 40);
        gameAudio.playCashRegister();
        this.pushPopup('Bought Medkit (-$200)', 'cash');
      }
    } else {
      this.health = this.maxHealth;
      this.stamina = 100;
      this.gameTimeHours = (this.gameTimeHours + 4) % 24;
      this.releaseFlashAlpha = 0.65;
      this.updateDayNightLighting();
      this.saveCareer();
      this.showBanner('Rested in ICU Ward', 'Full HP & Stamina · +4 hours passed', 'neon', 'City General Hospital');
    }
    this.emitHud();
  }

  public policeHqAction(action: 'bail' | 'armor' | 'ammo' | 'tipoff'): void {
    gameAudio.init();
    if (action === 'bail') {
      if (this.wantedStars <= 0) {
        this.pushPopup('Record already clean!', 'cyan');
      } else {
        const cost = this.wantedStars * 250;
        if (this.cash < cost) {
          this.pushPopup(`Need $${cost} bail!`, 'alert');
        } else {
          this.cash -= cost;
          this.wantedStars = 0;
          this.wantedCooldown = 0;
          gameAudio.playCashRegister();
          this.showBanner('Wanted Cleared!', `Paid $${cost} bail at Police HQ`, 'neon', 'Bharat Police HQ');
        }
      }
    } else if (action === 'armor') {
      const cost = 220;
      if (this.cash < cost) {
        this.pushPopup(`Need $${cost}!`, 'alert');
      } else {
        this.cash -= cost;
        this.armor = 100;
        gameAudio.playCashRegister();
        this.pushPopup('Kevlar Vest Equipped! Armor 100%', 'cash');
      }
    } else if (action === 'ammo') {
      const cost = 180;
      if (this.cash < cost) {
        this.pushPopup(`Need $${cost}!`, 'alert');
      } else {
        this.cash -= cost;
        for (const w of this.weapons) {
          if (!w.isMelee && w.unlocked) {
            w.ammo = w.maxMag;
            w.reserveAmmo += Math.max(w.maxMag * 2, 12);
          }
        }
        gameAudio.playCashRegister();
        this.pushPopup('Tactical Ammo Restocked! (-$180)', 'cash');
      }
    } else {
      if (this.policeTipCooldown > 0) {
        this.pushPopup(`Wait ${Math.ceil(this.policeTipCooldown)}s for new intel`, 'alert');
      } else {
        this.policeTipCooldown = 60;
        this.cash += 350;
        this.respect += 25;
        gameAudio.playCashRegister();
        this.showBanner('Intel Tip-Off Reward!', '+$350 & +25 Respect for precinct briefing', 'sunset', 'Bharat Police HQ');
      }
    }
    this.emitHud();
  }

  public travelByTransit(stateId: string, mode: TransitMode, startAtHub = false): void {
    gameAudio.init();
    const state = INDIA_STATES_DATA.find((s) => s.id === stateId);
    if (!state) return;
    if (mode === 'cruise' && !isCoastalState(stateId)) {
      this.pushPopup(`${state.shortName} is inland — use Volvo Bus or Train!`, 'alert');
      this.emitHud();
      return;
    }
    if (this.airportSystem?.isCinematicActive() || this.railwaySystem?.isCinematicActive() || this.transitSystem?.isCinematicActive()) {
      return;
    }
    if (this.activeGta6Interior) this.exitGta6Interior();
    if (this.activeInterior) this.exitInterior();
    if (this.stateWorlds.activeStateId === stateId) {
      this.pushPopup(`Already in ${state.shortName}!`, 'cyan');
      this.emitHud();
      return;
    }
    this.transitSystem.startJourney(mode, this.stateWorlds.activeStateId, stateId, !this.stateWorlds.active, startAtHub);
    this.emitHud();
  }

  public autoToTransitHub(): void {
    gameAudio.init();
    this.transitSystem?.autoToHub();
    this.emitHud();
  }

  public skipTransitJourney(): void {
    gameAudio.init();
    this.transitSystem?.skipToArrival();
    this.emitHud();
  }

  public cancelTransitJourney(): void {
    gameAudio.init();
    this.transitSystem?.cancel();
    this.emitHud();
  }

  public cycleTransitViewMode(): void {
    gameAudio.init();
    if (!this.transitSystem?.isCinematicActive()) return;
    const mode = this.transitSystem.cycleViewMode();
    const isCruise = this.transitSystem.getHudState()?.mode === 'cruise';
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    const label =
      mode === 'cabin'
        ? isCruise
          ? 'Lounge'
          : 'Sleeper Cabin'
        : mode === 'window'
          ? isCruise
            ? 'Sea Deck'
            : 'Window View'
          : mode === 'helm'
            ? isCruise
              ? 'Bridge Helm'
              : 'Driver Seat'
            : 'Outside View';
    this.pushPopup(`${isCruise ? 'Cruise' : 'Bus'} View: ${label}`, isCruise ? 'cyan' : 'gold');
    this.emitHud();
  }

  public triggerTransitControl(action: TransitControlAction): void {
    gameAudio.init();
    const feedback = this.transitSystem?.triggerControl(action);
    if (feedback) {
      const isCruise = this.transitSystem.getHudState()?.mode === 'cruise';
      this.pushPopup(feedback, isCruise ? 'cyan' : 'gold');
    }
    this.emitHud();
  }

  public cycleMetroViewMode(): void {
    gameAudio.init();
    if (!this.isRidingMetro) return;
    const order: MetroViewMode[] = ['cabin', 'cab', 'outside'];
    const idx = order.indexOf(this.metroViewMode);
    this.metroViewMode = order[(idx + 1) % order.length];
    this.cameraYawOffset = 0;
    this.cameraPitchOffset = 0;
    this.restoreCockpitHidden();
    const label =
      this.metroViewMode === 'cabin'
        ? 'Passenger Cabin'
        : this.metroViewMode === 'cab'
          ? 'Driver Cab'
          : 'Outside View';
    this.pushPopup(`Metro View: ${label}`, 'cyan');
    this.emitHud();
  }

  private handleTransitArrival(destStateId: string, spawnX: number, spawnZ: number, heading: number): void {
    const state = getStateInfo(destStateId);
    const meta = getStateTravelMeta(destStateId);
    this.playerX = spawnX;
    this.playerZ = spawnZ;
    this.playerY = 0;
    this.playerVx = 0;
    this.playerVz = 0;
    this.playerHeading = heading;
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(spawnX, this.world.getSurfaceHeight(spawnX, spawnZ), spawnZ);
    this.partnerX = spawnX + 1.6;
    this.partnerZ = spawnZ + 1.0;
    this.activeIndianStateOverride = { name: state.name, x: spawnX, z: spawnZ };
    if (!this.discoveredDistricts.has(state.name)) {
      this.discoveredDistricts.add(state.name);
      this.respect += 150;
    }
    this.transitSystem?.setWorldContext(!this.stateWorlds?.active, false);
    this.showBanner(`Welcome to ${meta.cityLabel}!`, `${state.landmark} · ${meta.tempC}°C ${meta.weatherLabel}`, 'neon');
    this.voiceAnnouncer?.speak(`${meta.cityLabel} mein aapka swagat hai!`, {
      priority: 'high',
      preferHindi: true,
      cooldownMs: 3000,
    });
    this.emitHud();
  }

  public openHeistPlanner(): void {
    gameAudio.init();
    this.activeModal = null;
    this.openHeistPlannerSignal += 1;
    this.emitHud();
  }

  public startPlannedHeist(targetId: HeistTargetId, approach: HeistApproach, crew: HeistCrewSelection): void {
    gameAudio.init();
    if (this.activeGta6Interior) this.exitGta6Interior();
    if (this.stateWorlds?.active) this.applyStateWorldSwap('delhi');
    const grossTake = targetId === 'rbi_vault' ? 45000 : 35000;
    const dCut = crew.driverId === 'vikram' ? 18 : 10;
    const hCut = crew.hackerId === 'kabir' ? 18 : 10;
    const gCut = crew.gunmanId === 'rana' ? 16 : 8;
    const crewCutPct = dCut + hCut + gCut;
    const netTake = Math.round(grossTake * (1 - crewCutPct / 100));
    const vaultX = targetId === 'rbi_vault' ? -19 : 34;
    const vaultZ = targetId === 'rbi_vault' ? -32 : -18;
    const escapeX = -46;
    const escapeZ = 54;
    this.plannedHeist = {
      targetId,
      targetName: targetId === 'rbi_vault' ? 'Reserve Bank Vault' : 'Zaveri Diamond Exchange',
      approach,
      crew,
      grossTake,
      crewCutPct,
      netTake,
      stage: 'stage_1_getaway',
      vaultX,
      vaultZ,
      escapeX,
      escapeZ,
      breachTimer: 0,
      breachDur: crew.hackerId === 'kabir' ? 2.5 : 4.2,
      hacking: false,
      guardsSpawned: false,
    };
    if (crew.gunmanId === 'rana') this.armor = 100;
    this.maskOn[this.protagonist] = true;
    if (this.activeRig.maskGroup) this.activeRig.maskGroup.visible = true;
    this.customWaypoint = { x: vaultX + 5, z: vaultZ + 8 };
    this.syncMissionBeacons();
    gameAudio.playMissionStart();
    this.voiceAnnouncer?.announceHeist(
      `Grand Heist shuru! ${this.plannedHeist.targetName} — pehle getaway car stage karo!`,
    );
    this.showBanner(
      `HEIST: ${this.plannedHeist.targetName}`,
      `Stage 1: Park getaway car near target or tap Auto-Stage`,
      'sunset',
      `${approach.toUpperCase()} · Net $${netTake.toLocaleString()}`,
    );
    this.emitHud();
  }

  public autoStageHeist(): void {
    if (!this.plannedHeist || this.plannedHeist.stage !== 'stage_1_getaway') return;
    gameAudio.init();
    const h = this.plannedHeist;
    const kind: VehicleKind = h.crew.driverId === 'vikram' ? 'mafia_suv' : 'pegassi';
    this.spawnOrMoveShowroomVehicle(kind, h.vaultX + 5, h.vaultZ + 8, false);
    this.playerX = h.vaultX;
    this.playerZ = h.vaultZ + 3.0;
    this.playerY = 0;
    this.currentVehicle = null;
    this.activeRig.group.visible = true;
    this.activeRig.group.position.set(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ), this.playerZ);
    this.partnerX = this.playerX + 1.6;
    this.partnerZ = this.playerZ + 0.8;
    h.stage = 'stage_2_breach';
    this.customWaypoint = { x: h.vaultX, z: h.vaultZ };
    this.syncMissionBeacons();
    this.voiceAnnouncer?.announceHeist('Getaway car ready hai! Ab vault ke paas jaakar breach karo!');
    this.showBanner('Stage 2: Vault Breach', h.approach === 'stealth' ? 'Tap Hack Vault silently!' : 'Tap Plant C4 to blast vault!', 'neon');
    this.emitHud();
  }

  public triggerHeistBreach(): void {
    const h = this.plannedHeist;
    if (!h || h.stage !== 'stage_2_breach' || h.hacking) return;
    gameAudio.init();
    if (h.approach === 'stealth') {
      h.hacking = true;
      h.breachTimer = 0;
      this.voiceAnnouncer?.announceHeist('Silent hack chal raha hai... thoda intezar karo!');
    } else {
      h.guardsSpawned = true;
      this.spawnBurst(h.vaultX, 1.8, h.vaultZ, 28, 0xf97316, 7.2);
      gameAudio.playFireworkBoom();
      this.raiseWanted(3);
      this.spawnMissionEnemies(h.vaultX, h.vaultZ + 6, 4);
      h.stage = 'stage_3_escape';
      this.customWaypoint = { x: h.escapeX, z: h.escapeZ };
      this.syncMissionBeacons();
      this.voiceAnnouncer?.announceHeist('Vault udd gaya! Paisa le kar safehouse bhaago!');
      this.showBanner('Stage 3: Escape!', `Loot secured! Race to drop-off for $${h.netTake.toLocaleString()}!`, 'alert');
    }
    this.emitHud();
  }

  public cancelPlannedHeist(): void {
    if (!this.plannedHeist) return;
    this.plannedHeist = null;
    this.customWaypoint = null;
    this.syncMissionBeacons();
    this.pushPopup('Heist aborted', 'alert');
    this.emitHud();
  }

  private updatePlannedHeist(dt: number): void {
    const h = this.plannedHeist;
    if (!h || this.phase !== 'playing') return;
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;

    if (h.stage === 'stage_1_getaway') {
      const d = Math.hypot(px - (h.vaultX + 5), pz - (h.vaultZ + 8));
      if (this.currentVehicle && d < 7.5) {
        h.stage = 'stage_2_breach';
        this.customWaypoint = { x: h.vaultX, z: h.vaultZ };
        this.syncMissionBeacons();
        this.showBanner('Stage 2: Vault Breach', 'Exit car and tap Hack / C4 at the vault!', 'neon');
      }
    } else if (h.stage === 'stage_2_breach' && h.hacking) {
      h.breachTimer += dt;
      if (h.breachTimer >= h.breachDur) {
        h.hacking = false;
        h.stage = 'stage_3_escape';
        this.raiseWanted(1);
        this.customWaypoint = { x: h.escapeX, z: h.escapeZ };
        this.syncMissionBeacons();
        gameAudio.playSecurityBeep();
        this.voiceAnnouncer?.announceHeist('Vault khul gaya! Chup-chaap drop-off par pahucho!');
        this.showBanner('Stage 3: Escape!', `Race to drop-off for $${h.netTake.toLocaleString()}!`, 'sunset');
      }
    } else if (h.stage === 'stage_3_escape') {
      const d = Math.hypot(px - h.escapeX, pz - h.escapeZ);
      if (d < 8.5) {
        const net = h.netTake;
        const name = h.targetName;
        this.cash += net;
        this.respect += 450;
        this.followers += 300;
        this.wantedStars = 0;
        this.plannedHeist = null;
        this.customWaypoint = null;
        this.syncMissionBeacons();
        this.saveCareer();
        gameAudio.playMissionComplete();
        this.spawnBurst(px, 1.8, pz, 28, 0x34d399, 6.5);
        this.voiceAnnouncer?.announceHeist(`Heist passed! Badhai ho, ${net} dollar aapke account mein aa gaye!`);
        this.showBanner('HEIST PASSED!', `${name} · Net Payout +$${net.toLocaleString()} · +450 Respect`, 'sunset', 'Lucia & Jason');
        this.emitHud();
      }
    }
  }

  private getActiveHeistHud(px: number, pz: number): ActiveHeistHudState | null {
    const h = this.plannedHeist;
    if (!h) return null;
    const tx = h.stage === 'stage_1_getaway' ? h.vaultX + 5 : h.stage === 'stage_2_breach' ? h.vaultX : h.escapeX;
    const tz = h.stage === 'stage_1_getaway' ? h.vaultZ + 8 : h.stage === 'stage_2_breach' ? h.vaultZ : h.escapeZ;
    const d = Math.hypot(px - tx, pz - tz);
    return {
      targetId: h.targetId,
      targetName: h.targetName,
      approach: h.approach,
      grossTake: h.grossTake,
      crewCutPct: h.crewCutPct,
      netTake: h.netTake,
      stage: h.stage,
      stageLabel:
        h.stage === 'stage_1_getaway'
          ? 'Stage 1/3 · Getaway'
          : h.stage === 'stage_2_breach'
            ? 'Stage 2/3 · Breach'
            : 'Stage 3/3 · Escape',
      objective:
        h.stage === 'stage_1_getaway'
          ? 'Park escape car at marker'
          : h.stage === 'stage_2_breach'
            ? h.hacking
              ? 'Hacking vault keypad...'
              : h.approach === 'stealth'
                ? 'Hack vault silently'
                : 'Plant C4 & grab loot'
            : 'Deliver loot to safehouse drop-off',
      targetX: tx,
      targetZ: tz,
      distanceM: Math.round(d),
      enemiesLeft: this.getRemainingMissionEnemies(),
      breachPct: h.hacking ? Math.min(100, Math.round((h.breachTimer / h.breachDur) * 100)) : 0,
      canAutoStage: h.stage === 'stage_1_getaway',
      canTriggerBreach: h.stage === 'stage_2_breach' && !h.hacking && d <= 12,
    };
  }

  public launchToSpace(): void {
    gameAudio.init();
    gameAudio.playSpaceRocketLiftoff();
    this.activeModal = null;
    this.spaceSystem.startLaunch();
    this.showBanner('VIKRAM-VI LIFTOFF!', '3... 2... 1... Blast Off into Space!', 'neon');
    this.voiceAnnouncer?.speak('Three, two, one... Liftoff! Rocket antariksh ki taraf badh raha hai!', {
      priority: 'high',
      preferHindi: true,
      cooldownMs: 1200,
    });
    this.emitHud();
  }

  public enterSolarSystem(): void {
    this.spaceSystem.enterSolarSystem();
    this.emitHud();
  }

  public landOnMoon(): void {
    gameAudio.init();
    gameAudio.playSpaceRocketLiftoff();
    this.spaceSystem.landOnMoon();
    this.showBanner('TOUCHDOWN ON CHAAND!', 'Explore craters in low gravity (0.16g)!', 'neon');
    this.voiceAnnouncer?.speak('Mubarak ho! Hum chaand par land kar chuke hain!', {
      priority: 'high',
      preferHindi: true,
      cooldownMs: 1200,
    });
    this.emitHud();
  }

  public focusSpaceBody(id: string): void {
    this.spaceSystem.focusBodyById(id);
    this.emitHud();
  }

  public plantMoonFlag(): void {
    if (this.spaceSystem.plantFlag()) {
      gameAudio.playFlagPlant();
      this.respect += 100;
      this.showBanner('TIRANGA ON THE MOON!', 'Jai Hind · +100 Respect', 'sunset');
      this.voiceAnnouncer?.speak('Chaand par Bharat ka Tiranga lehra gaya! Jai Hind!', {
        priority: 'high',
        preferHindi: true,
        cooldownMs: 1200,
      });
      this.emitHud();
    }
  }

  public returnFromSpaceToEarth(): void {
    this.spaceSystem.exitToEarth();
    this.showBanner('Welcome Back to Bharat!', 'Safe re-entry from space mission.', 'neon');
    this.voiceAnnouncer?.speak('Bharat mein wapsi mubarak ho!', {
      priority: 'high',
      preferHindi: true,
      cooldownMs: 1500,
    });
    this.emitHud();
  }

  public orbitSpaceCamera(dx: number, dy: number): void {
    this.spaceSystem.dragOrbit(dx, dy);
  }

  public zoomSpaceCamera(deltaY: number): void {
    this.spaceSystem.zoomOrbit(deltaY);
  }

  public cycleMusicalHorn(): void {
    gameAudio.init();
    const names = ['Nagin Brass Horn', 'Dhoom Airhorn', 'Baraat Dholki Horn', 'Highway Pressure Horn'];
    gameAudio.playDesiMusicalHorn(this.musicalHornIdx);
    this.showBanner(names[this.musicalHornIdx % names.length], 'Desi Pressure Horn Active', 'sunset');
    this.musicalHornIdx = (this.musicalHornIdx + 1) % names.length;
  }

  public takeMonumentPostcard(): void {
    gameAudio.init();
    try {
      if (this.spaceSystem.isActive()) {
        this.spaceSystem.render(this.renderer);
      } else if (this.composer && this.bloomPass?.enabled) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      const glCanvas = this.renderer.domElement;
      const out = document.createElement('canvas');
      out.width = 640;
      out.height = 380;
      const ctx = out.getContext('2d');
      if (ctx) {
        ctx.drawImage(glCanvas, 0, 0, out.width, out.height - 56);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, out.height - 56, out.width, 56);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, out.width - 6, out.height - 6);
        const spaceNow = this.spaceSystem.getHudState();
        const title = spaceNow
          ? spaceNow.bodyTitle
          : this.activeIndianStateOverride?.name || 'Bharat Grand Open-World VI';
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 22px system-ui, -apple-system, sans-serif';
        ctx.fillText(`POSTCARD · ${title.toUpperCase()}`, 18, out.height - 22, out.width - 170);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '700 14px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(new Date().toLocaleDateString('en-IN'), out.width - 18, out.height - 22);
        const dataUrl = out.toDataURL('image/jpeg', 0.78);
        const existing = JSON.parse(localStorage.getItem('bharat_postcards') || '[]');
        const list = Array.isArray(existing) ? existing : [];
        list.unshift({ id: Date.now(), title, url: dataUrl, date: new Date().toLocaleDateString('en-IN') });
        const trimmed = list.slice(0, 8);
        localStorage.setItem('bharat_postcards', JSON.stringify(trimmed));
        this.postcardCount = trimmed.length;
      }
      this.echallanFlashAlpha = 0.75;
      gameAudio.playUpiSuccess();
      this.showBanner('Postcard Saved!', 'Added to your local Postcard Album', 'neon');
      this.voiceAnnouncer?.speak('Shandar selfie! Postcard album mein save ho gayi hai.', {
        priority: 'high',
        preferHindi: true,
        cooldownMs: 2000,
      });
      this.emitHud();
    } catch {
      this.showBanner('Postcard Error', 'Could not capture frame right now.', 'alert');
    }
  }

  private saveRegionalInventory(): void {
    try {
      localStorage.setItem('bharat_regional_jhola', JSON.stringify(this.regionalBag));
      localStorage.setItem(
        'bharat_regional_collected',
        JSON.stringify(Array.from(this.regionalCollectedIds)),
      );
    } catch {
      // ignore storage quota errors
    }
  }

  public buyRegionalItem(itemId: string): void {
    const found = findRegionalItemById(itemId);
    if (!found) return;
    const { profile, item } = found;
    if (this.cash < item.price) {
      this.showBanner('Balance Low!', `Need ₹${item.price.toLocaleString()} for ${item.name}`, 'alert');
      return;
    }
    this.cash -= item.price;
    const firstTime = !this.regionalCollectedIds.has(item.id);
    this.regionalCollectedIds.add(item.id);
    const existing = this.regionalBag.find((b) => b.itemId === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.regionalBag.unshift({
        itemId: item.id,
        stateId: profile.stateId,
        name: item.name,
        city: item.city,
        category: item.category,
        effectLabel: item.effectLabel,
        qty: 1,
      });
    }
    this.respect += firstTime ? 160 : 75;
    if (item.category === 'food') {
      this.health = Math.min(this.maxHealth, this.health + 40);
      this.stamina = Math.min(100, this.stamina + 45);
      this.hunger = Math.min(100, this.hunger + 50);
      if (!this.currentVehicle) {
        this.sipTimer = 1.8;
        gameAudio.playSipDrink();
      }
    } else if (item.category === 'apparel') {
      this.armor = Math.min(100, this.armor + 35);
    }
    this.triggerUpiPayment(`${item.city} Haat`, item.name, item.price);
    gameAudio.playStashPickup();
    this.spawnBurst(this.playerX, this.world.getSurfaceHeight(this.playerX, this.playerZ) + 1.4, this.playerZ, 16, item.colorHex, 4.5);
    this.showBanner(
      `${item.name} Bought!`,
      `${item.city} · ${item.effectLabel}${firstTime ? ' · NEW GI ITEM!' : ''}`,
      'sunset',
    );
    this.voiceAnnouncer?.speak(`${item.city} ka asli ${item.name} Bharat UPI se kharid liya gaya!`, {
      priority: 'normal',
      preferHindi: true,
      cooldownMs: 2500,
    });
    this.saveRegionalInventory();
    this.saveCareer();
    this.emitHud();
  }

  public useRegionalItem(itemId: string): void {
    const idx = this.regionalBag.findIndex((b) => b.itemId === itemId);
    if (idx < 0) return;
    const entry = this.regionalBag[idx];
    const found = findRegionalItemById(itemId);
    if (entry.category === 'food') {
      this.health = this.maxHealth;
      this.stamina = 100;
      this.hunger = 100;
      if (!this.currentVehicle) this.sipTimer = 2.1;
      gameAudio.playSipDrink();
      this.pushPopup(`Enjoyed ${entry.name}! Full HP, Stamina & Hunger`, 'gold');
      entry.qty -= 1;
      if (entry.qty <= 0) this.regionalBag.splice(idx, 1);
    } else if (entry.category === 'apparel') {
      this.armor = Math.min(100, this.armor + 45);
      this.respect += 100;
      gameAudio.playUpiSuccess();
      this.showBanner(`Equipped ${entry.name}`, `${entry.city} Heritage Wear · +45 Armor`, 'sunset');
    } else {
      this.respect += 120;
      gameAudio.playStashPickup();
      this.showBanner(
        entry.name,
        found ? found.item.description : `${entry.city} Collector Piece`,
        'neon',
      );
    }
    this.saveRegionalInventory();
    this.emitHud();
  }

  public goToStateCity(cityX: number, cityZ: number, cityName: string): void {
    if (!this.stateWorlds.active) {
      this.setCustomWaypoint(cityX, cityZ);
      this.showBanner(`GPS Pinned: ${cityName}`, 'Travel to this state via Atlas to drive into the city!', 'neon');
      this.emitHud();
      return;
    }
    const zone = this.stateWorlds.active.multiCity?.cityZones.find((c) => c.name === cityName);
    const tx = zone ? zone.x : cityX;
    const tz = zone ? zone.z : cityZ;
    // Place just inside the approach side of the city plaza
    const len = Math.max(1, Math.hypot(tx, tz));
    const arriveX = tx - (tx / len) * 11;
    const arriveZ = tz - (tz / len) * 11;
    const gy = Math.max(0.05, this.world.getSurfaceHeight(arriveX, arriveZ));
    if (this.currentVehicle) {
      this.currentVehicle.x = arriveX;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = arriveZ;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(arriveX, gy, arriveZ);
    } else {
      this.playerX = arriveX;
      this.playerY = 0;
      this.playerZ = arriveZ;
      this.activeRig.group.position.set(arriveX, gy, arriveZ);
    }
    this.currentCityName = cityName;
    gameAudio.playCheckpoint();
    this.showBanner(`Arrived in ${cityName}`, zone ? `${zone.tagline} · ${zone.specialty}` : 'Explore local stalls!', 'sunset');
    this.emitHud();
  }

  public getProPackState(): ProPackUiState | null {
    return this.bharatProPack?.getUiState() ?? null;
  }

  public setCustomPlate(text: string): void {
    this.bharatProPack?.setCustomPlate(text);
  }

  public applyProWrap(hex: string): void {
    this.bharatProPack?.applyWrap(hex, this.currentVehicle ?? this.findNearestDrivableVehicle(10));
  }

  public applyProRim(hex: string): void {
    this.bharatProPack?.applyRimColor(hex, this.currentVehicle ?? this.findNearestDrivableVehicle(10));
  }

  public buyProBusiness(id: string): void {
    this.bharatProPack?.buyBusiness(id);
  }

  public startProStreetRace(): void {
    this.bharatProPack?.startStreetRace();
  }

  public stopProStreetRace(): void {
    this.bharatProPack?.stopStreetRace();
  }

  public toggleProConvoy(): void {
    const x = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const z = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    const h = this.currentVehicle ? this.currentVehicle.heading : this.playerHeading;
    this.bharatProPack?.toggleConvoy(x, z, h);
  }

  public toggleProTrafficSignals(): void {
    this.bharatProPack?.toggleTrafficSignals();
  }

  public triggerProMonsoonLightning(): void {
    const x = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const z = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.bharatProPack?.triggerMonsoonLightning(x, z);
  }

  public playProHindiCutscene(): void {
    const x = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const y = this.currentVehicle ? this.currentVehicle.y : this.world.getSurfaceHeight(this.playerX, this.playerZ) + this.playerY;
    const z = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.bharatProPack?.playHindiCutscene(x, y, z);
  }

  public stopProCutscene(): void {
    this.bharatProPack?.stopCutscene();
  }

  public getUltra3DState(): Ultra3DUiState | null {
    return this.ultra3DAnim?.getUiState() ?? null;
  }

  public triggerUltraPataka(): void {
    this.ultra3DAnim?.triggerPatakaBurst(this.currentVehicle ?? this.findNearestDrivableVehicle(10));
    gameAudio.playCheckpoint();
    this.showBanner('Pataka Exhaust Pop!', 'Backfire flame + shockwave ring fired!', 'sunset');
  }

  public triggerUltraEmote(emote: DesiEmoteId): void {
    this.ultra3DAnim?.triggerDesiEmote(emote);
    const labelMap: Record<DesiEmoteId, string> = {
      namaste: 'Namaste India',
      bhangra: 'Bhangra Beat Dance',
      salute: 'Jai Hind Salute',
      selfie: 'Golden Hour Selfie',
    };
    this.showBanner('Desi Emote', labelMap[emote], 'neon');
  }

  public toggleUltraLanterns(): void {
    this.ultra3DAnim?.toggleLanterns();
  }

  public toggleUltraFireworks(): void {
    this.ultra3DAnim?.toggleFireworks();
  }

  public toggleUltraSnow(): void {
    this.ultra3DAnim?.toggleSnow();
  }

  public toggleUltraBirds(): void {
    this.ultra3DAnim?.toggleBirds();
  }

  public toggleUltraOcean(): void {
    this.ultra3DAnim?.toggleOceanWaves();
  }

  public visitLanternSouk(): void {
    const { x, z, yaw } = LANTERN_SOUK_ANCHOR;
    const gy = this.world.getSurfaceHeight(x, z + 11);
    if (this.currentVehicle) {
      this.currentVehicle.x = x;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = z + 11;
      this.currentVehicle.heading = yaw;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(x, gy, z + 11);
    } else {
      this.playerX = x;
      this.playerY = 0;
      this.playerZ = z + 11;
      this.playerHeading = yaw;
      this.activeRig.group.position.set(x, gy, z + 11);
    }
    this.showBanner('Lantern Souk Alley', 'Volumetric dust motes & drifting raycast sunbeams', 'sunset');
    this.emitHud();
  }

  public getAsiaGymState(): AsiaGymUiState | null {
    return this.asiaGym?.getUiState() ?? null;
  }

  public visitGymArena(): void {
    const { x, z, yaw } = GYM_ARENA_ANCHOR;
    const targetZ = z + 8.5;
    const gy = this.world.getSurfaceHeight(x, targetZ);
    if (this.currentVehicle) {
      this.currentVehicle.x = x;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = targetZ;
      this.currentVehicle.heading = yaw;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(x, gy, targetZ);
    } else {
      this.playerX = x;
      this.playerY = 0;
      this.playerZ = targetZ;
      this.playerHeading = Math.PI;
      this.activeRig.group.position.set(x, gy, targetZ);
    }
    this.showBanner('Bharat Gym & Akhara Arena', 'Arm Wrestling, Bench, Deadlift, Bag & Pull-Ups!', 'sunset');
    this.emitHud();
  }

  public startGymEvent(id: GymEventId, difficulty: GymDifficulty = 'pehalwan'): void {
    this.asiaGym?.startGymEvent(id, difficulty);
    this.emitHud();
  }

  public triggerGymAction(): void {
    this.asiaGym?.triggerGymAction();
  }

  public stopGymEvent(): void {
    this.asiaGym?.stopGymEvent();
    this.emitHud();
  }

  public startAsiaEvent(eventId: AsiaEventId): void {
    this.asiaGym?.startAsiaEvent(eventId);
    this.emitHud();
  }

  public stopAsiaEvent(): void {
    this.asiaGym?.stopAsiaEvent();
    this.emitHud();
  }

  public getIsroOfficeState(): ISROOfficeUiState | null {
    return this.isroOffice?.getUiState() ?? null;
  }

  public visitIsroOffice(): void {
    const { x, z, yaw } = ISRO_OFFICE_ANCHOR;
    const targetZ = z + 10.5;
    const gy = this.world.getSurfaceHeight(x, targetZ);
    if (this.currentVehicle) {
      this.currentVehicle.x = x;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = targetZ;
      this.currentVehicle.heading = yaw;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(x, gy, targetZ);
    } else {
      this.playerX = x;
      this.playerY = 0;
      this.playerZ = targetZ;
      this.playerHeading = Math.PI;
      this.activeRig.group.position.set(x, gy, targetZ);
    }
    this.showBanner('ISRO HQ — Antariksh Bhavan', 'Mission Control Office & 3D Astronaut Lab', 'neon');
    this.emitHud();
  }

  public togglePlayerAstronautSuit(): boolean {
    const active = this.isroOffice?.togglePlayerAstronautSuit(this.activeRig?.group ?? null) ?? false;
    this.showBanner(
      active ? '3D Astronaut Suit ON' : 'Normal Outfit Restored',
      active ? 'Walking in full Gaganyaan 3D spacesuit' : 'Switched back from astronaut suit',
      'neon',
    );
    this.emitHud();
    return active;
  }

  public toggleIsroZeroGPause(): void {
    this.isroOffice?.toggleZeroGPause();
  }

  public cycleIsroControlMode(): void {
    this.isroOffice?.cycleControlMode();
  }

  public getMelaParkState(): MelaParkUiState | null {
    return this.melaPark?.getUiState() ?? null;
  }

  public visitMelaPark(): void {
    const { x, z, yaw } = MELA_PARK_ANCHOR;
    const targetZ = z + 26;
    const gy = this.world.getSurfaceHeight(x, targetZ);
    if (this.currentVehicle) {
      this.currentVehicle.x = x;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = targetZ;
      this.currentVehicle.heading = yaw;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(x, gy, targetZ);
    } else {
      this.playerX = x;
      this.playerY = 0;
      this.playerZ = targetZ;
      this.playerHeading = Math.PI;
      this.activeRig.group.position.set(x, gy, targetZ);
    }
    this.showBanner('Bharat Mela Jhula Park', 'Ferris Wheel, Pirate Ship, Coaster, Break Dance & Drop Tower!', 'neon');
    this.emitHud();
  }

  public setMelaRide(ride: MelaRideId | null): void {
    this.melaPark?.setRide(ride);
    if (ride) {
      this.showBanner('Mela Ride Active', 'Press Exit Ride anytime to step off!', 'sunset');
    }
    this.emitHud();
  }

  public cycleMelaSpeed(): void {
    this.melaPark?.cycleSpeedMode();
  }

  public popMelaBalloon(): void {
    const count = this.melaPark?.popNextBalloon() ?? 0;
    this.cash += 50;
    this.showBanner('Balloon Popped!', `+₹50 Prize • Total Pops: ${count}`, 'sunset');
    this.emitHud();
  }

  public triggerMelaBounce(): void {
    this.melaPark?.triggerTrampolineBounce();
    this.playerVy = Math.max(this.playerVy, 14);
    this.showBanner('Trampoline Jump!', 'Mega Mela Bounce Active', 'neon');
  }

  public getRealIndiaState(): RealIndiaUiState | null {
    return this.realIndia?.getUiState() ?? null;
  }

  public toggleNpcChauffeur(): boolean {
    const active = this.realIndia?.toggleChauffeur(this.currentVehicle ?? null) ?? false;
    this.emitHud();
    return active;
  }

  public cycleNpcChauffeurMode(): void {
    this.realIndia?.cycleChauffeurMode();
  }

  public boardNearestNpcVehicle(): void {
    const px = this.currentVehicle ? this.currentVehicle.x : this.playerX;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.playerZ;
    this.realIndia?.boardNearestNpcVehicle(px, pz);
    this.emitHud();
  }

  public visitIndiaSpot(key: IndiaSpotKey): void {
    const spot = INDIA_SPOTS[key];
    const targetZ = spot.z + 5.5;
    const gy = this.world.getSurfaceHeight(spot.x, targetZ);
    if (this.currentVehicle) {
      this.currentVehicle.x = spot.x;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = targetZ;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(spot.x, gy, targetZ);
    } else {
      this.playerX = spot.x;
      this.playerY = 0;
      this.playerZ = targetZ;
      this.playerHeading = Math.PI;
      this.activeRig.group.position.set(spot.x, gy, targetZ);
    }
    this.showBanner(spot.name, 'Authentic Indian Landmark & Street Life', 'sunset');
    this.emitHud();
  }

  public drinkCuttingChai(): void {
    this.realIndia?.drinkCuttingChai();
  }

  public toggleShaadiBaraat(): void {
    this.realIndia?.toggleBaraat();
  }

  public startlePigeons(): void {
    this.realIndia?.triggerPigeonsStartle();
  }

  public getRealismPackState(): RealismUpgradeUiState | null {
    return this.realismPack?.getUiState() ?? null;
  }

  public useBharatAtm(): void {
    this.realismPack?.useAtmCash();
    this.emitHud();
  }

  public healAtMohallaClinic(): void {
    this.realismPack?.healAtClinic();
    this.emitHud();
  }

  public ringMandirBell(): void {
    this.realismPack?.ringTempleBell();
  }

  public toggleBharatMetroRide(): void {
    this.realismPack?.toggleMetroRide();
    this.emitHud();
  }

  public startTiffinDelivery(): void {
    this.realismPack?.startTiffinDelivery();
    this.emitHud();
  }

  public cancelTiffinDelivery(): void {
    this.realismPack?.cancelTiffinDelivery();
    this.emitHud();
  }

  public visitRealismSpot(key: RealismSpotKey): void {
    const spot = REALISM_SPOTS[key];
    const targetZ = spot.z + 5.5;
    const gy = this.world.getSurfaceHeight(spot.x, targetZ);
    if (this.currentVehicle) {
      this.currentVehicle.x = spot.x;
      this.currentVehicle.y = gy;
      this.currentVehicle.z = targetZ;
      this.currentVehicle.speed = 0;
      this.currentVehicle.rig.group.position.set(spot.x, gy, targetZ);
    } else {
      this.playerX = spot.x;
      this.playerY = 0;
      this.playerZ = targetZ;
      this.playerHeading = Math.PI;
      this.activeRig.group.position.set(spot.x, gy, targetZ);
    }
    this.showBanner(spot.name, 'Street Realism Hub & Service Bay', 'sunset');
    this.emitHud();
  }
}
