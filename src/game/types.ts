export type GamePhase = 'title' | 'playing' | 'paused' | 'finale_choice' | 'ending';

export type ProtagonistId = 'jason' | 'lucia';

export type TimeOfDay = 'dawn' | 'day' | 'golden' | 'night';

export type WeatherType = 'clear' | 'rain' | 'storm';

export type CameraMode = 'chase' | 'wide' | 'hood' | 'cockpit';

export type VehicleKind =
  | 'pegassi'
  | 'cheetah'
  | 'convertible'
  | 'truck'
  | 'patrol'
  | 'swat_van'
  | 'ambulance'
  | 'firetruck'
  | 'rhino'
  | 'pizza_boy'
  | 'golf_caddy'
  | 'rickshaw'
  | 'bike'
  | 'boat'
  | 'jetski'
  | 'airboat'
  | 'helicopter'
  | 'seaplane'
  | 'fighter_jet'
  | 'submarine'
  | 'monster_truck'
  | 'mafia_suv'
  | 'desi_truck'
  | 'superbike'
  | 'kaali_peeli'
  | 'thar_4x4'
  | 'bullet_350'
  | 'scorpio_police'
  | 'tractor';

export type WeaponId =
  | 'fists'
  | 'bat'
  | 'katana'
  | 'chainsaw'
  | 'pistol'
  | 'katta'
  | 'taser'
  | 'smg'
  | 'shotgun'
  | 'rifle'
  | 'sniper'
  | 'minigun'
  | 'flamethrower'
  | 'rpg'
  | 'stinger'
  | 'grenade'
  | 'sticky_c4'
  | 'molotov';

export type GameMode = 'story' | 'sandbox';

export type GraphicsQuality = 'low' | 'high' | 'ultra_8k';

export type LootPickupKind =
  | 'cash'
  | 'ammo'
  | 'medkit'
  | 'vest'
  | 'repair_nitro'
  | 'shotgun'
  | 'rifle'
  | 'katana'
  | 'smg'
  | 'sniper'
  | 'rpg'
  | 'grenade'
  | 'chainsaw'
  | 'minigun'
  | 'katta'
  | 'taser'
  | 'flamethrower'
  | 'stinger'
  | 'sticky_c4'
  | 'molotov';

export interface WeaponAttachmentFlags {
  suppressor: boolean;
  extMag: boolean;
  redDot: boolean;
  goldFinish: boolean;
}

export type InventoryItemId = 'chai' | 'lassi' | 'medkit' | 'vest' | 'disguise';

export type OutfitId = 'vice' | 'kurta' | 'tactical' | 'neon';

export type HairStyleId = 'default' | 'blonde' | 'crimson' | 'fade';

export type SideJobKind =
  | 'taxi'
  | 'delivery'
  | 'pizza'
  | 'vigilante'
  | 'paramedic'
  | 'firefighter'
  | 'express_dabba'
  | 'kisan_harvest'
  | 'highway_cargo';

export type ActiveLifestyleModal =
  | 'safehouse'
  | 'barber'
  | 'garage'
  | 'heist'
  | 'arms'
  | 'sunshine'
  | 'casino'
  | null;

export type NpcBehaviorArchetype =
  | 'walker'
  | 'jogger'
  | 'influencer'
  | 'shopper'
  | 'dancer'
  | 'tourist'
  | 'bouncer'
  | 'gang'
  | 'police';

export type InteriorId =
  | 'malibu'
  | 'bank'
  | 'mansion'
  | 'gator_bar'
  | 'airport_terminal'
  | 'vice_mall'
  | null;

export type RadioStationId =
  | 'off'
  | 'flash_fm'
  | 'fever_105'
  | 'vice_rock'
  | 'desi_mirchi'
  | 'punjabi_bass';

export interface WeaponSlotInfo {
  id: WeaponId;
  name: string;
  shortName: string;
  unlocked: boolean;
  ammo: number; // current mag
  maxMag: number;
  reserveAmmo: number;
  damage: number;
  fireRate: number; // seconds between attacks
  range: number;
  isMelee: boolean;
}

export interface InventoryItemState {
  id: InventoryItemId;
  name: string;
  shortName: string;
  effectLabel: string;
  count: number;
}

export interface VehicleSpec {
  kind: VehicleKind;
  name: string;
  primaryColor: number;
  accentColor: number;
  maxSpeed: number;
  acceleration: number;
  turnSpeed: number;
  driftGrip: number;
  mass: number;
  length: number;
  width: number;
}

export type MissionArchetype =
  | 'assault'
  | 'convoy'
  | 'sniper'
  | 'smuggler'
  | 'intercept'
  | 'courier'
  | 'purge';

export type MissionMedal = 'gold' | 'silver' | 'bronze';

export type PhotoFilterId = 'normal' | 'neon_vice' | 'golden_sunset' | 'noir_bw';

export type HornStyleId =
  | 'stock'
  | 'la_cucaracha'
  | 'truck_air'
  | 'siren_chirp'
  | 'nagin_tune'
  | 'dhoom_horn';

export type RimStyleId = 'alloy' | 'gold' | 'matte_black' | 'chrome';

export type TintLevel = 'clear' | 'smoke' | 'limo';

export type SuspensionMode = 'stock' | 'lowered' | 'lifted';

export type EmoteId = 'wave' | 'celebrate' | 'flex' | 'dance';

export type WorldEventKind = 'armored_van' | 'drift_blitz' | 'turf_raid';

export interface WorldEventState {
  id: string;
  kind: WorldEventKind;
  title: string;
  subtitle: string;
  x: number;
  z: number;
  timeLeft: number;
  rewardCash: number;
  targetProgress: number;
  progress: number;
}

export interface ActionPopup {
  id: number;
  text: string;
  tone: 'cash' | 'respect' | 'alert' | 'gold' | 'cyan';
}

export interface PlayerSkills {
  stamina: number;
  strength: number;
  driving: number;
  shooting: number;
}

export interface CareerStats {
  distanceKm: number;
  cashEarned: number;
  shotsFired: number;
  stuntsCleared: number;
  eventsCleared: number;
  goldMedals: number;
  maxSpeedKmh: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  unlocked: boolean;
}

export type IndiaRegionId = 'North' | 'West' | 'Central' | 'East' | 'South' | 'North-East' | 'Islands';

export interface IndiaStateInfo {
  id: string;
  name: string;
  shortName: string;
  capital: string;
  landmark: string;
  region: IndiaRegionId;
  isUT?: boolean;
  mapX: number;
  mapY: number;
  worldX: number;
  worldZ: number;
  accentColor: string;
}

export interface AudioMixerSettings {
  sfx: number;
  radio: number;
  ambience: number;
  bassBoost: boolean;
}

export interface PhotoModeState {
  active: boolean;
  fov: number;
  filter: PhotoFilterId;
  hideUi: boolean;
  yaw: number;
  pitch: number;
  heightOffset: number;
  orbitDist: number;
}

export interface ChapterMissionDef {
  id: string;
  chapterNum: number;
  chapterName: string;
  title: string;
  district: string;
  speaker: string;
  briefing: string;
  completionQuote: string;
  recommendedProtagonist: ProtagonistId;
  rewardCash: number;
  rewardRespect: number;
  timeLimit: number;
  triggerWanted?: number;
  archetype?: MissionArchetype;
  startPos: { x: number; z: number };
  waypoints: Array<{
    x: number;
    z: number;
    label: string;
    dialogue?: string;
    enemyCount?: number;
  }>;
}

export interface InteractiveSpot {
  id: string;
  kind:
    | 'gym'
    | 'kirana'
    | 'chai'
    | 'medical'
    | 'garments'
    | 'arms'
    | 'dhaba'
    | 'safehouse'
    | 'barber'
    | 'garage'
    | 'heist'
    | 'sunshine'
    | 'malibu'
    | 'mansion'
    | 'mansion_lounge'
    | 'gator_bar'
    | 'airport_terminal'
    | 'vice_mall'
    | 'ferris'
    | 'pay_n_spray'
    | 'street_race'
    | 'casino'
    | 'atm'
    | 'boxing'
    | 'yacht_heist'
    | 'metro_station'
    | 'boat_race'
    | 'shooting_range'
    | 'dance'
    | 'gully_cricket'
    | 'kisan_job'
    | 'cargo_job'
    | 'patang'
    | 'interior_exit';
  name: string;
  actionLabel: string;
  x: number;
  z: number;
  cost: number;
  rewardRespect: number;
  staminaBoost: number;
}

export interface TurfZoneState {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  captured: boolean;
  enemiesLeft: number;
}

export interface PropertyState {
  id: string;
  name: string;
  district: string;
  cost: number;
  incomePerCycle: number;
  owned: boolean;
  x?: number;
  z?: number;
}

export interface SideJobState {
  kind: SideJobKind;
  title: string;
  targetLabel: string;
  targetX: number;
  targetZ: number;
  rewardCash: number;
  timeLeft: number;
  stage: 'pickup' | 'dropoff';
}

export interface MinimapBlip {
  x: number;
  z: number;
  type:
    | 'vehicle'
    | 'patrol'
    | 'mission'
    | 'waypoint'
    | 'stash'
    | 'gym'
    | 'store'
    | 'enemy'
    | 'turf'
    | 'job'
    | 'race'
    | 'speedtrap'
    | 'gas_station'
    | 'rampage'
    | 'ally';
  heading?: number;
}

export interface LandmarkInfo {
  name: string;
  x: number;
  z: number;
}

export interface FinaleChoice {
  id: 'empire' | 'family';
  title: string;
  subtitle: string;
  endingTitle: string;
  endingSummary: string;
}

export interface SocialPost {
  id: string;
  author: string;
  handle: string;
  caption: string;
  likes: number;
  tag: string;
  timeStr: string;
}

export interface RealWorldRoadSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  isDirt: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  protagonist: ProtagonistId;
  mode: 'foot' | 'driving';
  isSwimming: boolean;
  isDiving: boolean;
  oxygen: number; // 0..100
  isRidingFerris: boolean;
  isParachuting: boolean;
  parachuteOpen: boolean;
  isZiplining: boolean;
  nearbyZiplineLabel: string | null;
  vehicleName: string | null;
  vehicleKind: VehicleKind | null;
  vehicleHp: number | null; // 0..100 when driving
  vehicleFuel: number | null; // 0..100 when driving
  nitroFuel: number; // 0..100
  nitroActive: boolean;
  policeChopperActive: boolean;
  activeInterior: InteriorId;
  radioStation: RadioStationId;
  speedKmh: number;
  health: number; // 0..maxHealth
  maxHealth: number;
  armor: number; // 0..100
  hunger: number; // 0..100
  cash: number;
  respect: number;
  kills: number;
  fitnessLevel: number;
  stamina: number; // 0..100
  wantedStars: number; // 0..6
  district: string;
  playerX: number;
  playerZ: number;
  playerHeading: number;
  nearbyVehicleName: string | null;
  nearbySpot: InteractiveSpot | null;
  equippedWeapon: WeaponId;
  weapons: WeaponSlotInfo[];
  reloading: boolean;
  inventory: InventoryItemState[];
  aimTargetHostile: boolean;
  missionEnemiesLeft: number;
  activeOutfit: Record<ProtagonistId, OutfitId>;
  activeHair: Record<ProtagonistId, HairStyleId>;
  sunglassesOn: Record<ProtagonistId, boolean>;
  maskOn: Record<ProtagonistId, boolean>;
  customGlbName: Record<ProtagonistId, string | null>;
  activeJob: SideJobState | null;
  rampageActive: {
    name: string;
    kills: number;
    targetKills: number;
    timeLeft: number;
  } | null;
  activeRace: {
    title: string;
    checkpoint: number;
    totalCheckpoints: number;
    timeLeft: number;
    position: number;
    totalRacers: number;
  } | null;
  vehiclePunctured: boolean;
  turfs: TurfZoneState[];
  properties: PropertyState[];
  heistCooldownSec: number;
  activeModal: ActiveLifestyleModal;
  currentVehicleMod: {
    colorIndex: number;
    turbo: boolean;
    neon: boolean;
    spoiler: boolean;
    rimStyle: RimStyleId;
    suspensionMode: SuspensionMode;
    windowTint: TintLevel;
    hornStyle: HornStyleId;
    truckArt: boolean;
  } | null;
  activeMission: {
    id: string;
    chapterNum: number;
    chapterName: string;
    title: string;
    objective: string;
    timeLeft: number;
    step: number;
    totalSteps: number;
    archetype: MissionArchetype;
  } | null;
  completedChapters: number[];
  missionMedals: Record<number, MissionMedal>;
  lastFailedChapterId: string | null;
  activeWorldEvent: WorldEventState | null;
  damageIndicator: { angleRad: number; intensity: number } | null;
  actionPopups: ActionPopup[];
  hudMinimal: boolean;
  discoveredDistricts: string[];
  totalDistricts: number;
  specialMeter: number;
  specialActive: boolean;
  skills: PlayerSkills;
  k9Active: boolean;
  activeEmote: EmoteId | null;
  photoMode: PhotoModeState;
  careerStats: CareerStats;
  achievements: AchievementDef[];
  audioMixer: AudioMixerSettings;
  vehicleGear: string;
  vehicleRpm: number;
  storyBanner: {
    speaker: string;
    title: string;
    subtitle: string;
    tone: 'sunset' | 'neon' | 'alert';
  } | null;
  stashesCollected: number;
  totalStashes: number;
  uniqueStuntsCompleted: number;
  totalUniqueStunts: number;
  importExportDelivered: VehicleKind[];
  importExportTargets: VehicleKind[];
  speedTrapsCleared: number;
  totalSpeedTraps: number;
  customWaypoint: { x: number; z: number } | null;
  blips: MinimapBlip[];
  landmarks: LandmarkInfo[];
  gameTimeHours: number; // 0..24 continuous clock
  gameTimeFormatted: string; // e.g. "17:42"
  dayCycleAuto: boolean;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  weatherAuto: boolean;
  cameraMode: CameraMode;
  muted: boolean;
  masterVolume: number;
  graphicsQuality: GraphicsQuality;
  gameMode: GameMode;
  hasSavedCareer: boolean;
  lobbyStarterVehicle: VehicleKind;
  isCrouching: boolean;
  isAiming: boolean;
  isSniperScoped: boolean;
  partnerMode: 'follow' | 'hold';
  weaponMods: WeaponAttachmentFlags;
  driftCombo: number;
  workoutActive: boolean;
  npcChatter: { speaker: string; line: string } | null;
  pendingEmpireCash: number;
  cheatsActive: { superJump: boolean; lowGravity: boolean };
  plantedC4Count: number;
  depthMeters: number;
  followers: number;
  socialFeed: SocialPost[];
  selectedEnding: FinaleChoice | null;
  outcomeOverlay: { kind: 'wasted' | 'busted'; subtitle: string } | null;
  isRidingMetro: boolean;
  vehicleSteerAngle: number;
  activeBoxingMatch: {
    opponentName: string;
    level: number;
    opponentHp: number;
    opponentMaxHp: number;
    prize: number;
  } | null;
  robberyState: { storeName: string; progressPct: number } | null;
  stealthTargetReady: boolean;
  dualWield: boolean;
  weaponWheelOpen: boolean;
  sharpshooterActive: boolean;
  activeBoatRace: {
    checkpoint: number;
    totalCheckpoints: number;
    timeLeft: number;
    prize: number;
  } | null;
  shootingRangeState: {
    hits: number;
    targetGoal: number;
    timeLeft: number;
  } | null;
  danceMiniGame: {
    score: number;
    combo: number;
    timeLeft: number;
    targetDir: 'up' | 'down' | 'left' | 'right';
    beatProgress: number;
  } | null;
  festivalMode: boolean;
  autoDrs: boolean;
  squadActive: boolean;
  railCrossingClosed: boolean;
  vipSirenOn: boolean;
  realIndiaSync: boolean;
  istTimeFormatted: string;
  realWeatherInfo: {
    placeName: string;
    lat: number;
    lng: number;
    tempC: number;
    windKmh: number;
    condition: string;
    weatherType: WeatherType;
  } | null;
  realWorldMode: boolean;
  realWorldPlaceName: string | null;
  realWorldLoading: boolean;
  realWorldRoads: RealWorldRoadSegment[];
  gullyCricketState: {
    ballsLeft: number;
    runs: number;
    targetRuns: number;
    prize: number;
  } | null;
}
