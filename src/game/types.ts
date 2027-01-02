export type GamePhase = 'title' | 'playing' | 'paused' | 'finale_choice' | 'ending';

export type ProtagonistId = 'jason' | 'lucia';

export type TimeOfDay = 'dawn' | 'day' | 'golden' | 'night';

export type WeatherType = 'clear' | 'rain' | 'storm';

export type CameraMode = 'chase' | 'wide' | 'hood' | 'cockpit' | 'cinematic';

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
  | 'tractor'
  | 'jetpack'
  | 'bmx'
  | 'lowrider'
  | 'harvester'
  | 'quad_bike'
  | 'freight_train'
  | 'double_decker'
  | 'jcb_excavator'
  | 'road_roller';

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

export type OutfitId = 'vice' | 'kurta' | 'tactical' | 'neon' | 'warrior';

export type HairStyleId = 'default' | 'blonde' | 'crimson' | 'fade';

export type BeardStyleId = 'none' | 'stubble' | 'goatee' | 'full_beard' | 'handlebar';

export type TattooId = 'none' | 'grove_dragon' | 'trident_arm' | 'tribal_sleeve' | 'gang_crown';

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
  | 'punjabi_bass'
  | 'my_playlist';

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

export type EmoteId = 'wave' | 'celebrate' | 'flex' | 'dance' | 'power' | 'salute';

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

export type StateBiomeId =
  | 'main'
  | 'kashmir'
  | 'ladakh'
  | 'rajasthan'
  | 'goa'
  | 'kerala'
  | 'northeast'
  | 'varanasi'
  | 'mumbai'
  | 'punjab'
  | 'kolkata'
  | 'hyderabad';

export type TurnSignalMode = 'off' | 'left' | 'right' | 'hazard';

export interface TrunkStashState {
  open: boolean;
  vehicleName: string;
  ammoMags: number;
  medkits: number;
  vests: number;
  chai: number;
}

export interface CabRideHudState {
  phase: 'arriving' | 'riding';
  vehicleLabel: string;
  destLabel: string;
  distanceM: number;
  hurry: boolean;
  fare: number;
}

export interface FishingHudState {
  phase: 'casting' | 'waiting' | 'bite' | 'reel' | 'caught';
  progressPct: number;
  timerPct: number;
  fishName: string;
  rewardCash: number;
  prompt: string;
}

export interface DroneHudState {
  active: boolean;
  altitudeM: number;
  distanceM: number;
  maxRangeM: number;
  batteryPct: number;
  empCooldownSec: number;
  visionMode?: 'normal' | 'thermal' | 'nv';
  taggedCount?: number;
}

export type AirportFlightPhase =
  | 'going_to_airport'
  | 'checkin_queue'
  | 'boarding_tarmac'
  | 'taxi_takeoff'
  | 'cruising_clouds'
  | 'landing'
  | 'deboarding';

export type PlaneViewMode = 'cabin' | 'wing' | 'cockpit' | 'outside';

export type PlaneControlAction =
  | 'gear'
  | 'flaps'
  | 'lights'
  | 'seatbelt'
  | 'door'
  | 'throttle'
  | 'announce';

export interface AirportFlightHudState {
  flightNumber: string;
  fromStateId: string;
  fromCode: string;
  fromCity: string;
  toStateId: string;
  toCode: string;
  toCity: string;
  toLandmark: string;
  toBiomeLabel: string;
  gate: string;
  seat: string;
  phase: AirportFlightPhase;
  statusText: string;
  announcement: string;
  distanceToAirportM: number;
  boardedCount: number;
  totalPassengers: number;
  progressPct: number;
  canSkip: boolean;
  canCabToAirport: boolean;
  canCancel: boolean;
  fadeAlpha: number;
  viewMode: PlaneViewMode;
  isInsideView: boolean;
  isInspectingParked: boolean;
  canToggleView: boolean;
  speedKts?: number;
  altitudeFt?: number;
  gearDown?: boolean;
  flapsDeg?: 0 | 15 | 30;
  spoilersUp?: boolean;
  seatbeltOn?: boolean;
  lightsOn?: boolean;
  doorOpen?: boolean;
  throttleLevel?: 0 | 1 | 2;
}

export type RailwayJourneyPhase =
  | 'going_to_station'
  | 'ticket_queue'
  | 'boarding_platform'
  | 'departing'
  | 'cruising_tracks'
  | 'arriving'
  | 'deboarding';

export type TrainViewMode = 'cabin' | 'window' | 'cab' | 'outside';

export type TrainControlAction =
  | 'horn'
  | 'throttle'
  | 'wipers'
  | 'lights'
  | 'panto'
  | 'doors'
  | 'announce';

export interface RailwayJourneyHudState {
  trainNumber: string;
  trainName: string;
  fromStateId: string;
  fromCode: string;
  fromCity: string;
  toStateId: string;
  toCode: string;
  toCity: string;
  toLandmark: string;
  toBiomeLabel: string;
  platform: string;
  coachSeat: string;
  phase: RailwayJourneyPhase;
  statusText: string;
  announcement: string;
  distanceToStationM: number;
  boardedCount: number;
  totalPassengers: number;
  progressPct: number;
  canSkip: boolean;
  canAutoToStation: boolean;
  canCancel: boolean;
  fadeAlpha: number;
  viewMode: TrainViewMode;
  isInsideView: boolean;
  isInspectingParked: boolean;
  canToggleView: boolean;
  speedKmh?: number;
  signalAspect?: 'red' | 'yellow' | 'green';
  doorsOpen?: boolean;
  pantoUp?: boolean;
  wipersOn?: boolean;
  lightsOn?: boolean;
  crossingClosed?: boolean;
  throttleLevel?: 0 | 1 | 2;
}

export type TransitMode = 'bus' | 'cruise';

export type TransitViewMode = 'cabin' | 'window' | 'helm' | 'outside';

export type TransitControlAction = 'horn' | 'throttle' | 'lights' | 'doors' | 'wipers' | 'special' | 'announce';

export type MetroViewMode = 'cabin' | 'cab' | 'outside';

export type TransitJourneyPhase =
  | 'going_to_hub'
  | 'ticket_queue'
  | 'boarding'
  | 'departing'
  | 'cruising'
  | 'arriving'
  | 'deboarding';

export interface TransitJourneyHudState {
  mode: TransitMode;
  serviceCode: string;
  serviceName: string;
  hubLabel: string;
  fromStateId: string;
  fromCode: string;
  fromCity: string;
  toStateId: string;
  toCode: string;
  toCity: string;
  toLandmark: string;
  toBiomeLabel: string;
  bayLabel: string;
  seatLabel: string;
  phase: TransitJourneyPhase;
  statusText: string;
  announcement: string;
  distanceToHubM: number;
  boardedCount: number;
  totalPassengers: number;
  progressPct: number;
  canSkip: boolean;
  canAutoToHub: boolean;
  canCancel: boolean;
  fadeAlpha: number;
  viewMode?: TransitViewMode;
  isInsideView?: boolean;
  canToggleView?: boolean;
  speedKmh?: number;
  speedKnots?: number;
  throttleLevel?: 0 | 1 | 2;
  lightsOn?: boolean;
  wipersOn?: boolean;
  doorsOpen?: boolean;
  specialOn?: boolean;
}

export type Gta6InteriorId =
  | 'showroom'
  | 'supermart'
  | 'penthouse'
  | 'hospital'
  | 'police_hq'
  | 'iron_gym'
  | 'salon'
  | 'fight_club'
  | 'mega_garage'
  | 'stadium'
  | null;

export type PhysiqueTier = 'Lean' | 'Fit' | 'Athletic' | 'Muscular' | 'Shredded' | 'Beast';

export type GymExerciseId =
  | 'bench_press'
  | 'incline_press'
  | 'squat_rack'
  | 'deadlift'
  | 'bicep_curl'
  | 'shoulder_press'
  | 'lat_pulldown'
  | 'pec_deck'
  | 'leg_press'
  | 'pullup_bar'
  | 'treadmill'
  | 'hiit_treadmill'
  | 'spin_bike'
  | 'abs_crunch'
  | 'punching_bag'
  | 'yoga_mat';

export interface GymMachineHudInfo {
  id: GymExerciseId;
  name: string;
  muscleGroup: string;
  posture: 'Seated' | 'Lying' | 'Standing' | 'Running' | 'Hanging' | 'Yoga';
  repsTarget: number;
  muscleGain: number;
  fatBurn: number;
  miniGame?: 'yoga' | 'hiit';
}

export interface GymMiniGameHudState {
  mode: 'yoga' | 'hiit';
  cursorPct: number;
  zoneStartPct: number;
  zoneEndPct: number;
  combo: number;
  hits: number;
  score: number;
  energyPct: number;
  speedKmh: number;
  inclinePct: number;
  poseLabel: string;
  feedback: string | null;
  feedbackTone: 'gold' | 'emerald' | 'rose' | null;
}

export interface GymHudState {
  nearbyMachine: GymMachineHudInfo | null;
  activeMachine: GymMachineHudInfo | null;
  isWorkingOut: boolean;
  currentRep: number;
  repsTarget: number;
  progressPct: number;
  musclePct: number;
  fatPct: number;
  definitionPct: number;
  physiqueTier: PhysiqueTier;
  pumpActive: boolean;
  setsCompleted: number;
  miniGame: GymMiniGameHudState | null;
}

export interface SalonHudState {
  chair: 'barber' | 'tattoo' | null;
  nearbyChair: 'barber' | 'tattoo' | null;
}

export interface FightClubHudState {
  active: boolean;
  surface: 'boxing' | 'akhaada';
  round: number;
  maxRounds: number;
  playerHp: number;
  enemyHp: number;
  enemyName: string;
  enemyTelegraph: boolean;
  blocking: boolean;
  staminaPct: number;
  combo: number;
  result: 'win' | 'loss' | 'champion' | null;
  prizeCash: number;
  wins: number;
}

export interface MegaGarageSlotHud {
  slot: number;
  kind: VehicleKind;
  name: string;
  colorHex: string;
}

export interface MegaGarageHudState {
  nearbySlot: MegaGarageSlotHud | null;
  selectedSlot: number;
  slots: MegaGarageSlotHud[];
}

export interface StadiumHudState {
  footballActive: boolean;
  kicksTaken: number;
  maxKicks: number;
  playerGoals: number;
  aiGoals: number;
  powerPct: number;
  phase: 'aim' | 'flight' | 'result' | 'done';
  lastCall: string | null;
  lastTone: 'gold' | 'emerald' | 'rose' | null;
}

export interface ShowroomCarState {
  kind: VehicleKind;
  name: string;
  price: number;
  tagline: string;
}

export type HeistTargetId = 'rbi_vault' | 'zaveri_diamonds';
export type HeistApproach = 'stealth' | 'loud';
export type HeistStage = 'stage_1_getaway' | 'stage_2_breach' | 'stage_3_escape';

export interface HeistCrewSelection {
  driverId: 'raju' | 'vikram';
  hackerId: 'neha' | 'kabir';
  gunmanId: 'bunty' | 'rana';
}

export interface ActiveHeistHudState {
  targetId: HeistTargetId;
  targetName: string;
  approach: HeistApproach;
  grossTake: number;
  crewCutPct: number;
  netTake: number;
  stage: HeistStage;
  stageLabel: string;
  objective: string;
  targetX: number;
  targetZ: number;
  distanceM: number;
  enemiesLeft: number;
  breachPct: number; // 0..100 when hacking
  canAutoStage: boolean;
  canTriggerBreach: boolean;
}

export interface Gta6StreetEventHudState {
  kind: 'snatcher' | 'breakdown' | 'vip_convoy';
  title: string;
  subtitle: string;
  distanceM: number;
  timeLeft: number;
  rewardCash: number;
  canInteract: boolean;
  interactLabel: string;
}

export interface Gta6HudState {
  speedLineOpacity: number;
  voiceMuted: boolean;
  witness: {
    active: boolean;
    timeLeft: number;
    distanceM: number;
    canIntimidate: boolean;
  } | null;
  canSurrender: boolean;
  surrenderFine: number;
  bribeCost: number;
  roadblockAheadM: number | null;
  nearbyNpcSocial: {
    npcId: string;
    label: string;
  } | null;
  streetEvent: Gta6StreetEventHudState | null;
  activeGta6Interior: Gta6InteriorId;
  interiorLabel: string | null;
  nearbyShowroomCar: ShowroomCarState | null;
  supermartNearCounter: boolean;
  supermartRobPct: number; // 0..100 when robbing
  supermartRobCooldown: number;
  penthouseZone:
    | 'sofa'
    | 'tv'
    | 'wardrobe'
    | 'bed'
    | 'bar'
    | 'balcony'
    | 'war_table'
    | 'trophy_rack'
    | 'stock_desk'
    | null;
  penthouseTheme: string;
  hospitalZone: 'reception' | 'pharmacy' | 'bed' | null;
  policeZone: 'booking' | 'armory' | 'cells' | null;
  gym: GymHudState | null;
  salon: SalonHudState | null;
  fightClub: FightClubHudState | null;
  megaGarage: MegaGarageHudState | null;
  stadium: StadiumHudState | null;
  policeTipCooldown: number;
  releaseFlashAlpha: number;
  openHeistPlannerSignal: number;
}

export type RideableKind = 'horse' | 'camel' | 'skateboard' | 'hoverboard';

export interface CustomMapSettings {
  scale: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  rotationDeg: number;
  flipZUp: boolean;
  hideDefaultCity: boolean;
  autoCollision: boolean;
}

export interface CustomMapHudState {
  active: boolean;
  loading: boolean;
  fileName: string | null;
  meshCount: number;
  triangleCount: number;
  widthM: number;
  depthM: number;
  settings: CustomMapSettings;
  error: string | null;
  savedLocally: boolean;
}

export interface FunExtrasHudState {
  grappleActive: boolean;
  grappleCooldown: number;
  wingsuitActive: boolean;
  diwaliActive: boolean;
  holiActive: boolean;
  activeRide: RideableKind | null;
  activeRideLabel: string | null;
  balloonActive: boolean;
  balloonAltM: number;
  ropewayActive: boolean;
  nearbyFunPrompt: string | null;
  playlistCount: number;
  playlistTrackName: string | null;
  playlistPlaying: boolean;
  customGlbScale: Record<ProtagonistId, number>;
  customGlbArmRelax: Record<ProtagonistId, number>;
  customVehicleName: string | null;
  customVehicleKind: VehicleKind | null;
  customMap: CustomMapHudState;
}

export interface BiomeMissionHudState {
  title: string;
  checkpoint: number;
  totalCheckpoints: number;
  timeLeft: number;
  rewardCash: number;
  targetX: number;
  targetZ: number;
}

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

export interface ChapterTacticalOption {
  label: string;
  desc: string;
  honourDelta: number;
  respectDelta: number;
  cashDelta: number;
  trustDelta?: number;
  reply: string;
}

export interface ChapterTacticalChoice {
  id: string;
  title: string;
  prompt: string;
  honorOption: ChapterTacticalOption;
  rogueOption: ChapterTacticalOption;
}

export interface ChapterPhoneCall {
  caller: string;
  role: string;
  line: string;
}

export interface ChapterVillainBossDef {
  name: string;
  title: string;
  quote: string;
  bountyCash: number;
  hp: number;
  armorShield?: boolean;
  weapon: WeaponId;
  shirtColor?: number;
}

export interface ChapterDualSwitchPromptDef {
  target: ProtagonistId;
  roleLabel: string;
  hint: string;
  vantagePos?: { x: number; z: number };
}

export type BollywoodSetPieceKind = 'konkan_train_heist' | 'marine_chopper_chase';

export interface ChapterMissionDef {
  id: string;
  chapterNum: number;
  chapterName: string;
  actLabel?: string;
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
  phoneCall?: ChapterPhoneCall;
  tacticalChoice?: ChapterTacticalChoice;
  startPos: { x: number; z: number };
  waypoints: Array<{
    x: number;
    z: number;
    label: string;
    dialogue?: string;
    enemyCount?: number;
    switchPrompt?: ChapterDualSwitchPromptDef;
    villainIntro?: ChapterVillainBossDef;
    setPiece?: BollywoodSetPieceKind;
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
    | 'tattoo'
    | 'school'
    | 'basketball'
    | 'burglary'
    | 'lowrider_meet'
    | 'spray_tag'
    | 'eat_cluckin'
    | 'recruit_homie'
    | 'dhaba_shift'
    | 'chiliad_rally'
    | 'triathlon'
    | 'biome_airport'
    | 'biome_stall'
    | 'biome_gondola'
    | 'biome_mission'
    | 'biome_railway'
    | 'gta6_showroom'
    | 'gta6_supermart'
    | 'gta6_penthouse'
    | 'gta6_hospital'
    | 'gta6_police_hq'
    | 'transit_bus'
    | 'transit_cruise'
    | 'regional_shop'
    | 'interior_exit';
  name: string;
  actionLabel: string;
  x: number;
  z: number;
  cost: number;
  rewardRespect: number;
  staminaBoost: number;
  cityName?: string;
  regionalItemId?: string;
  stateId?: string;
}

export type RegionalItemCategory = 'food' | 'craft' | 'apparel' | 'souvenir';

export type RegionalArchStyle =
  | 'rajput'
  | 'mughal'
  | 'temple'
  | 'colonial'
  | 'himalayan'
  | 'bamboo'
  | 'coastal'
  | 'modern';

export interface RegionalCityDef {
  id: string;
  name: string;
  tagline: string;
  specialty: string;
  archStyle: RegionalArchStyle;
  accentHex: number;
  x: number;
  z: number;
}

export interface RegionalItemDef {
  id: string;
  name: string;
  city: string;
  category: RegionalItemCategory;
  price: number;
  effectLabel: string;
  description: string;
  colorHex: number;
}

export interface StateRegionalProfile {
  stateId: string;
  areaKm2: number;
  highwayCode: string;
  language: string;
  knownFor: string;
  cities: [RegionalCityDef, RegionalCityDef, RegionalCityDef, RegionalCityDef];
  items: RegionalItemDef[];
}

export interface RegionalBagEntry {
  itemId: string;
  stateId: string;
  name: string;
  city: string;
  category: RegionalItemCategory;
  effectLabel: string;
  qty: number;
}

export interface TurfZoneState {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  captured: boolean;
  enemiesLeft: number;
  wave?: number;
  maxWaves?: number;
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
  id: 'empire' | 'family' | 'ghost';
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
  customGlbMeta?: Record<
    ProtagonistId,
    { modeLabel: string; hasTexture: boolean; format: string } | null
  >;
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
  isRedDotAds?: boolean;
  scopeZoom?: number;
  scopeRangeMeters?: number;
  scopeSwayX?: number;
  scopeSwayY?: number;
  scopeRecoil?: number;
  weatherWetness?: number;
  partnerMode: SquadOrderMode;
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
  metroViewMode?: MetroViewMode;
  metroNextStation?: string;
  metroStopped?: boolean;
  isClimbingLadder?: boolean;
  isSliding?: boolean;
  borderWarning?: string | null;
  activeCutscene?: {
    title: string;
    speaker: string;
    role?: string;
    line: string;
    beatIndex: number;
    totalBeats: number;
    canSkip: boolean;
    isTrailer?: boolean;
    progress?: number;
    titleCard?: string;
    titleSub?: string;
  } | null;
  completion?: {
    percent: number;
    items: Array<{ label: string; done: number; total: number }>;
  };
  chaosCombo?: {
    multiplier: number;
    title: string;
    score: number;
    timer: number;
  } | null;
  bollywoodStunt?: {
    active: boolean;
    airTimeSec: number;
    distanceM: number;
    rating: string;
    rotationRoll: number;
  } | null;
  festiveCombatMode?: 'none' | 'gulal' | 'diwali';
  worldLoadPct?: number;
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
  gullyCricketState: {
    phase: 'ready' | 'bowler_runup' | 'ball_flight' | 'shot_live' | 'ball_result';
    ballsLeft: number;
    totalBalls: number;
    wicketsLeft: number;
    maxWickets: number;
    runs: number;
    targetRuns: number;
    prize: number;
    deliveryType: string;
    timingMeterPct: number;
    shotAim: number;
    lastBallText: string;
    canSwing: boolean;
  } | null;
  hotwireState: {
    vehicleName: string;
    stage: number;
    totalStages: number;
    cursorPct: number;
    targetStart: number;
    targetWidth: number;
    timeLeft: number;
  } | null;
  dhabaShiftState: {
    customerName: string;
    orderId: 'chai' | 'paratha' | 'lassi' | 'samosa';
    orderLabel: string;
    patiencePct: number;
    served: number;
    goal: number;
    combo: number;
    earnings: number;
    timeLeft: number;
  } | null;
  rallyTriathlonState: {
    kind: 'chiliad_rally' | 'triathlon';
    title: string;
    stageLabel: string;
    checkpoint: number;
    totalCheckpoints: number;
    timeLeft: number;
    prize: number;
  } | null;
  sniperContractState: {
    targetName: string;
    district: string;
    distanceM: number;
    timeLeft: number;
    rewardCash: number;
    sniperBonus: number;
  } | null;
  bossAmbushActive: boolean;
  attachedTrailerName: string | null;
  nearbyTrailerName: string | null;
  muscle: number; // 0..100
  fat: number; // 0..100
  beardStyle: Record<ProtagonistId, BeardStyleId>;
  tattooStyle: Record<ProtagonistId, TattooId>;
  sprayTagsPainted: number;
  totalSprayTags: number;
  groveHomieCount: number;
  schoolMedals: Record<'driving' | 'flight', MissionMedal | null>;
  turfWarState: {
    turfName: string;
    wave: number;
    maxWaves: number;
    enemiesLeft: number;
  } | null;
  lowriderBattle: {
    score: number;
    targetScore: number;
    timeLeft: number;
    targetKey: 'up' | 'down' | 'left' | 'right';
    prize: number;
  } | null;
  basketballState: {
    shotsLeft: number;
    points: number;
    meterPct: number;
    meterDir: number;
    prize: number;
  } | null;
  burglaryState: {
    cratesLeft: number;
    totalCrates: number;
    noisePct: number;
    timeLeft: number;
    cashLooted: number;
  } | null;
  schoolState: {
    kind: 'driving' | 'flight';
    title: string;
    gateIndex: number;
    totalGates: number;
    timeLeft: number;
    targetX: number;
    targetY: number;
    targetZ: number;
  } | null;
  airportFlight: AirportFlightHudState | null;
  railwayJourney: RailwayJourneyHudState | null;
  funExtras: FunExtrasHudState;
  activeBiome: StateBiomeId;
  activeStateId: string;
  biomeMission: BiomeMissionHudState | null;
  isRidingGondola: boolean;
  openMapSignal: number;
  isInCover: boolean;
  isSitting: boolean;
  isCarryingNpc: boolean;
  isRefueling: boolean;
  refuelPct: number;
  carWashActive: boolean;
  crashFlashAlpha: number;
  meleeComboStep: number;
  nearbyContextPrompt: string | null;
  turnSignal: TurnSignalMode;
  seatbeltOn: boolean;
  isReversing: boolean;
  isBurnout: boolean;
  isWheelie: boolean;
  isStoppie: boolean;
  lookBehind: boolean;
  killCamActive: boolean;
  bulletTimeActive?: boolean;
  focusMeter?: number;
  chestsCollected?: number;
  chestsTotal?: number;
  destructiblesBroken?: number;
  trunkStash: TrunkStashState | null;
  gpsRoute: Array<{ x: number; z: number }>;
  gpsTurnHint: string | null;
  cabRide: CabRideHudState | null;
  fishingState: FishingHudState | null;
  droneState: DroneHudState | null;
  baraatNearby: boolean;
  isBaraatDancing: boolean;
  echallanFlashAlpha: number;
  transitJourney: TransitJourneyHudState | null;
  activeHeist: ActiveHeistHudState | null;
  gta6: Gta6HudState;
  honour?: number;
  honourTitle?: string;
  redAlert?: {
    active: boolean;
    countdownSec: number | null;
    zoneName: string;
    message: string;
  } | null;
  incomingCall?: {
    id: string;
    caller: string;
    role: string;
    line: string;
  } | null;
  tacticalChoice?: ChapterTacticalChoice | null;
  upiPayment?: {
    merchant: string;
    upiId: string;
    amount: number;
    item: string;
    refNo: string;
    status: 'scanning' | 'paid';
  } | null;
  spaceState?: {
    mode: 'none' | 'launch' | 'solar_system' | 'moon';
    focusBody: string;
    bodyTitle: string;
    bodyFact: string;
    flagPlanted: boolean;
    launchProgress: number;
  } | null;
  postcardCount?: number;
  currentCityName?: string | null;
  regionalBag?: RegionalBagEntry[];
  regionalCollectedIds?: string[];
  stuntChampionship?: StuntChampionshipHudState | null;
  streetLeague?: {
    active: boolean;
    mode: 'drag' | 'drift';
    phase: 'countdown' | 'racing' | 'done';
    countdownSec: number;
    position: number;
    totalRacers: number;
    progressPct: number;
    driftScore: number;
    elapsedSec: number;
    bestDragSec: number;
    bestDriftScore: number;
    lastResult: string | null;
  } | null;
  multiplayer?: {
    connected: boolean;
    roomCode: string | null;
    selfId: string | null;
    peers: Array<{
      id: string;
      name: string;
      protagonist: 'jason' | 'lucia';
      x: number;
      y: number;
      z: number;
      heading: number;
      speedKmh: number;
      vehicleKind: string | null;
      stateId: string;
      updatedAt: number;
    }>;
    lastError: string | null;
    lastEvent: string | null;
  } | null;
  cinematic?: {
    directorMode: boolean;
    directorAngleLabel: string;
    directorSlowMo: boolean;
    hideHudInDirector: boolean;
    colorGrade:
      | 'standard'
      | 'teal_orange'
      | 'golden_mumbai'
      | 'neon_noir'
      | 'monsoon_moody'
      | 'vintage_grain';
    replayActive: boolean;
    replayProgressPct: number;
    replayAvailableSec: number;
  } | null;
  megaExpansion?: MegaExpansionHudState | null;
  nextGenAction?: NextGenActionHudState | null;
  gta6Realism?: Gta6RealismHudState | null;
  nextGenWorld?: NextGenWorldHudState | null;
  bonnieClyde?: BonnieClydeHudState | null;
}

export interface StuntChampionshipHudState {
  active: boolean;
  insideArena: boolean;
  mode: 'rickshaw' | 'thar_4x4' | 'free';
  ringsCleared: number;
  totalRings: number;
  bestJumpDistM: number;
  currentJumpDistM: number;
  bestTimeSec: number;
  runTimeSec: number;
  flipsTotal: number;
  lastBadge: string;
}

export interface MegaExpansionBusinessState {
  id: string;
  name: string;
  district: string;
  turfId: string;
  level: number;
  maxLevel: number;
  upgradeCost: number;
  baseIncome: number;
  currentIncome: number;
  unlocked: boolean;
}

export interface MegaExpansionHudState {
  contextPrompt: { label: string; keyHint: string; accent: 'gold' | 'cyan' | 'red' | 'green' } | null;
  baraatHijacked: boolean;
  baraatSpeedKmh: number;
  convoyActive: boolean;
  convoyHpPct: number;
  convoyLootReady: boolean;
  convoyDistM: number;
  trainChaseActive: boolean;
  trainLootCount: number;
  kiteActive: boolean;
  kiteTensionPct: number;
  kiteRivalProgressPct: number;
  kiteWindLabel: string;
  kitesCutTotal: number;
  skyLanternsActive: number;
  activeContract: {
    kind: 'food_delivery' | 'vip_taxi';
    title: string;
    targetLabel: string;
    timeLeftSec: number;
    distM: number;
    rewardCash: number;
    streak: number;
    damagePct: number;
  } | null;
  contractStreak: number;
  activeRaid: {
    turfId: string;
    turfName: string;
    timeLeftSec: number;
    enemiesLeft: number;
  } | null;
  squadCooldownSec: number;
  empireControlPct: number;
  businesses: MegaExpansionBusinessState[];
}

export interface NextGenActionHudState {
  activeBoss: {
    id: 'kaal_bhairav' | 'raja_viper' | 'don_vikram';
    name: string;
    title: string;
    arenaName: string;
    hp: number;
    maxHp: number;
    rewardCash: number;
    distM: number;
  } | null;
  bossesDefeated: string[];
  monsoonFloodDepthM: number;
  monsoonForced: boolean;
  chopperSpotlightLockPct: number;
  kabaddi: {
    active: boolean;
    nearCourt: boolean;
    phase: 'idle' | 'raiding' | 'returning';
    breathPct: number;
    score: number;
    bestScore: number;
    tagsThisRaid: number;
    defendersLeft: number;
  };
  trunkBassOn: boolean;
  activeLivery: string;
  portableRampCount: number;
}

export interface DalalXStockInfo {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  prevPrice: number;
  changePct: number;
  sharesOwned: number;
  avgBuyPrice: number;
  sabotageTargetLabel: string;
}

export interface NemesisLieutenantInfo {
  id: string;
  name: string;
  alias: string;
  district: string;
  trait: string;
  rank: number;
  status: 'active' | 'wounded' | 'eliminated';
  grudgeLevel: number;
  bountyCash: number;
  activeInWorld: boolean;
  hp: number;
  maxHp: number;
  distM: number;
}

export interface Gta6RealismHudState {
  stocks: DalalXStockInfo[];
  portfolioValue: number;
  totalStockProfit: number;
  activeSabotage: {
    symbol: string;
    targetName: string;
    distM: number;
    timeLeftSec: number;
    rewardCash: number;
  } | null;
  nemeses: NemesisLieutenantInfo[];
  activeNemesisVendetta: {
    name: string;
    alias: string;
    trait: string;
    hp: number;
    maxHp: number;
    distM: number;
    bountyCash: number;
  } | null;
  armyLockdown: {
    active: boolean;
    tankActive: boolean;
    tankDistM: number;
    jetIncomingSec: number | null;
    airstrikeWarning: boolean;
  };
  vipMotorcade: {
    active: boolean;
    hpPct: number;
    distM: number;
    briefcaseReady: boolean;
    rewardCash: number;
  };
  festivalCrowd: {
    active: boolean;
    name: string;
    distM: number;
    panicActive: boolean;
  };
  empStallSec: number;
  pitWarningSec: number;
  sniperThermalOn: boolean;
  rainLensActive: boolean;
  vehicleDamageParts: {
    frontBumperIntact: boolean;
    rearBumperIntact: boolean;
    leftDoorIntact: boolean;
    rightDoorIntact: boolean;
    hoodIntact: boolean;
    windshieldState: 'intact' | 'cracked' | 'shattered';
  } | null;
  penthouseTrophies: {
    bossesDefeated: number;
    nemesesEliminated: number;
    totalHonorScore: number;
  };
  openStocksSignal?: number;
}

export type SquadOrderMode = 'follow' | 'hold' | 'flank' | 'regroup';

export type CustomAmmoType = 'standard' | 'incendiary' | 'ap';

export type PlateStyleId = 'private' | 'ev' | 'commercial' | 'vip';

export type AirdropKind = 'supply' | 'armor' | 'getaway';

export interface NextGenWorldHudState {
  squadOrder: SquadOrderMode;
  ammoType: CustomAmmoType;
  ammoReserves: {
    incendiary: number;
    ap: number;
  };
  airdrop: {
    status: 'idle' | 'inbound' | 'landed' | 'cooldown';
    kind: AirdropKind;
    cooldownSec: number;
    distM: number;
    timerSec: number;
  };
  plateText: string;
  plateStyle: PlateStyleId;
  nearPayNSpray: boolean;
  nightclub: {
    owned: boolean;
    vaultCash: number;
    hypePct: number;
    raidActive: boolean;
    raidWave: number;
    raidEnemiesLeft: number;
    gateHpPct: number;
    nearClub: boolean;
    partyActive: boolean;
  };
  shipwreck: {
    nearWreck: boolean;
    underwater: boolean;
    oxygenPct: number;
    lockPct: number;
    vaultOpen: boolean;
    cutting: boolean;
    hazardWarning: string | null;
    sharkDistM: number | null;
    harpoonCooldownSec: number;
    bullionLooted: number;
  };
  akhada: {
    parryWindowActive: boolean;
    slowMoActive: boolean;
    finisherReady: boolean;
    tier: number;
    title: string;
    championWon: boolean;
  };
  breakingNews: {
    tag: string;
    headline: string;
    sub: string;
    urgency: 'breaking' | 'empire' | 'sport' | 'stunt';
  } | null;
  wingsuitCourse: {
    active: boolean;
    courseId: string;
    courseName: string;
    ringIndex: number;
    totalRings: number;
    elapsedSec: number;
    bestTimeSec: number | null;
    speedBoostSec: number;
    nearLaunchPad: string | null;
  };
  parkour: {
    hoodSlideReady: boolean;
    hoodSliding: boolean;
    stallsSmashed: number;
  };
  showroomActionsReady: boolean;
}

export type BondStateLabel =
  | 'Devoted Partners'
  | 'Growing Chemistry'
  | 'Strained Trust'
  | 'On the Brink';

export interface BonnieClydeHudState {
  bondTrust: number; // 0..100 shared Arjun <-> Kavya trust & romance meter
  bondLabel: BondStateLabel;
  betrayalCount: number;
  loyaltyCount: number;
  dualSwitchPrompt: {
    target: ProtagonistId;
    targetName: string;
    roleLabel: string;
    hint: string;
  } | null;
  villainIntroCard: {
    name: string;
    title: string;
    quote: string;
    bountyCash: number;
    timerSec: number;
  } | null;
  activeBoss: {
    name: string;
    title: string;
    hp: number;
    maxHp: number;
    phase: 1 | 2 | 3;
    armorPct: number;
    distM: number;
  } | null;
  setPiece: {
    kind: BollywoodSetPieceKind;
    title: string;
    phaseLabel: string;
    objective: string;
    progressPct: number;
    hullOrSafePct: number;
    timerSec: number;
    targetsLeft: number;
    actionLabel: string;
    actionReady: boolean;
  } | null;
}
