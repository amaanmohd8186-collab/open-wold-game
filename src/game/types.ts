export type GamePhase = 'title' | 'playing' | 'paused' | 'finale_choice' | 'ending';

export type ProtagonistId = 'jason' | 'lucia';

export type TimeOfDay = 'dawn' | 'day' | 'golden' | 'night';

export type WeatherType = 'clear' | 'rain' | 'storm';

export type CameraMode = 'chase' | 'wide' | 'hood';

export type VehicleKind =
  | 'pegassi'
  | 'convertible'
  | 'truck'
  | 'patrol'
  | 'rickshaw'
  | 'bike'
  | 'boat'
  | 'jetski'
  | 'airboat'
  | 'helicopter'
  | 'seaplane';

export type WeaponId =
  | 'fists'
  | 'bat'
  | 'katana'
  | 'pistol'
  | 'smg'
  | 'shotgun'
  | 'rifle'
  | 'sniper'
  | 'rpg'
  | 'grenade';

export type GameMode = 'story' | 'sandbox';

export type GraphicsQuality = 'low' | 'high';

export interface WeaponAttachmentFlags {
  suppressor: boolean;
  extMag: boolean;
  redDot: boolean;
  goldFinish: boolean;
}

export type InventoryItemId = 'chai' | 'lassi' | 'medkit' | 'vest' | 'disguise';

export type OutfitId = 'vice' | 'kurta' | 'tactical' | 'neon';

export type HairStyleId = 'default' | 'blonde' | 'crimson' | 'fade';

export type SideJobKind = 'taxi' | 'delivery';

export type ActiveLifestyleModal = 'safehouse' | 'barber' | 'garage' | 'heist' | 'arms' | null;

export type InteriorId = 'malibu' | 'bank' | 'mansion' | 'gator_bar' | 'airport_terminal' | null;

export type RadioStationId = 'off' | 'flash_fm' | 'fever_105' | 'vice_rock';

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
    | 'malibu'
    | 'mansion'
    | 'mansion_lounge'
    | 'gator_bar'
    | 'airport_terminal'
    | 'ferris'
    | 'pay_n_spray'
    | 'street_race'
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

export interface HudSnapshot {
  phase: GamePhase;
  protagonist: ProtagonistId;
  mode: 'foot' | 'driving';
  isSwimming: boolean;
  isRidingFerris: boolean;
  isParachuting: boolean;
  parachuteOpen: boolean;
  vehicleName: string | null;
  vehicleKind: VehicleKind | null;
  vehicleHp: number | null; // 0..100 when driving
  policeChopperActive: boolean;
  activeInterior: InteriorId;
  radioStation: RadioStationId;
  speedKmh: number;
  health: number; // 0..100
  armor: number; // 0..100
  hunger: number; // 0..100
  cash: number;
  respect: number;
  kills: number;
  fitnessLevel: number;
  stamina: number; // 0..100
  wantedStars: number; // 0..5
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
  currentVehicleMod: { colorIndex: number; turbo: boolean; neon: boolean } | null;
  activeMission: {
    id: string;
    chapterNum: number;
    chapterName: string;
    title: string;
    objective: string;
    timeLeft: number;
    step: number;
    totalSteps: number;
  } | null;
  completedChapters: number[];
  storyBanner: {
    speaker: string;
    title: string;
    subtitle: string;
    tone: 'sunset' | 'neon' | 'alert';
  } | null;
  stashesCollected: number;
  totalStashes: number;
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
  selectedEnding: FinaleChoice | null;
}
