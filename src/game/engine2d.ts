// Pure HTML5 2D Canvas Open-World Engine for Bharat Grand Open-World VI.
// Runs smoothly on any PC or phone without WebGL2 / 3D GPU hardware.
import { gameAudio } from './audio';
import {
  ACHIEVEMENTS_CATALOG,
  ALL_LEONIDA_DISTRICTS,
  CHAPTER_MISSIONS,
  FINALE_CHOICES,
  INDIA_STATES_DATA,
  RACE_CHECKPOINTS,
  SPRAY_TAG_SPOTS,
  VEHICLE_SPECS,
  WATER_RACE_CHECKPOINTS,
} from './data';
import type { LeonidaEngine } from './engine';
import { render2dItemIcons } from './icons2d';
import { drawLobby2DScene, type Lobby2DState } from './lobby2dRenderer';
import {
  createStarterInventory,
  createStarterWeapons,
  DEFAULT_LOBBY_PAINT_HEX,
  SAVE_STORAGE_KEY,
  SHARED_CUSTOM_MAP_HUD,
  type LobbyCameraPreset,
  type LobbySpawnId,
} from './starterData';
import type {
  AchievementDef,
  ActionPopup,
  ActiveLifestyleModal,
  AudioMixerSettings,
  BeardStyleId,
  CameraMode,
  CareerStats,
  ChapterMissionDef,
  EmoteId,
  FinaleChoice,
  GameMode,
  GamePhase,
  GraphicsQuality,
  Gta6InteriorId,
  GymExerciseId,
  GymHudState,
  GymMiniGameHudState,
  HairStyleId,
  HudSnapshot,
  InteractiveSpot,
  InventoryItemId,
  InventoryItemState,
  MinimapBlip,
  MissionMedal,
  OutfitId,
  PhotoModeState,
  PhysiqueTier,
  PlayerSkills,
  PropertyState,
  ProtagonistId,
  RadioStationId,
  SideJobKind,
  SideJobState,
  StateBiomeId,
  TattooId,
  TimeOfDay,
  TransitMode,
  TurfZoneState,
  VehicleKind,
  WeaponAttachmentFlags,
  WeaponId,
  WeaponSlotInfo,
  WeatherType,
} from './types';
import { getStateInfo, getStateTravelMeta, GYM_STATIONS, YOGA_POSE_NAMES } from './uiMeta';
import {
  AIR_KINDS,
  BUILDINGS_2D,
  drawWorld2D,
  isWater2D,
  LANDMARKS_2D,
  POLICE_KINDS,
  ROAD_XS,
  ROAD_ZS,
  WATER_KINDS,
  WORLD_BOUNDS,
  type FloatingText2D,
  type Particle2D,
  type Ped2D,
  type Skid2D,
  type Tracer2D,
  type Vehicle2D,
} from './world2dRenderer';

const PAINT_PALETTE = ['#f43f5e', '#22d3ee', '#fbbf24', '#10b981', '#a855f7', '#18181b', '#f8fafc', '#fb923c', '#3b82f6'];
const RADIO_CYCLE: RadioStationId[] = ['off', 'desi_mirchi', 'punjabi_bass', 'flash_fm', 'fever_105', 'vice_rock'];
const CAMERA_CYCLE: CameraMode[] = ['chase', 'wide', 'hood', 'cinematic'];
const CIV_SHIRTS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#f8fafc', '#14b8a6', '#fb923c'];
const CIV_PANTS = ['#1e293b', '#334155', '#0f172a', '#475569', '#292524'];
const SKINS = ['#c68642', '#d29c76', '#8d5524', '#e0ac69', '#b57b50'];

const SPAWN_COORDS: Record<LobbySpawnId, { x: number; z: number; heading: number }> = {
  ocean_drive: { x: 76, z: 10, heading: Math.PI },
  central_park: { x: 0, z: 24, heading: Math.PI },
  starfish: { x: 200, z: 8, heading: Math.PI },
  airfield: { x: -130, z: 28, heading: Math.PI },
  custom_map: { x: 76, z: 10, heading: Math.PI },
};

function hexToCss(hex: number): string {
  return `#${(hex & 0xffffff).toString(16).padStart(6, '0')}`;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function formatClock(hours: number): string {
  const norm = ((hours % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function getPhysiqueTier(muscle: number, fat: number): PhysiqueTier {
  if (muscle >= 88 && fat <= 18) return 'Beast';
  if (muscle >= 76 && fat <= 22) return 'Shredded';
  if (muscle >= 60) return 'Muscular';
  if (muscle >= 44) return 'Athletic';
  if (fat <= 32) return 'Fit';
  return 'Lean';
}

function createInitialProperties(): PropertyState[] {
  return [
    { id: 'chai_tapri', name: 'Marine Drive Chai Tapri', district: 'Maharashtra (Mumbai Marine Drive)', cost: 5000, incomePerCycle: 650, owned: false, x: 76, z: -2 },
    { id: 'sunshine_autos', name: 'Sunshine Autos Showroom', district: 'Delhi NCR (India Gate)', cost: 18000, incomePerCycle: 1850, owned: false, x: 50, z: 54 },
    { id: 'iron_gym_prop', name: 'Iron Gym Akhaada', district: 'Delhi NCR (India Gate)', cost: 14000, incomePerCycle: 1400, owned: false, x: -34, z: 54 },
    { id: 'malibu_club', name: 'Malibu Club Goa', district: 'Goa (Calangute Coast)', cost: 35000, incomePerCycle: 3400, owned: false, x: 214, z: 54 },
    { id: 'bollywood_studio', name: 'Bollywood Film City', district: 'Delhi NCR (India Gate)', cost: 48000, incomePerCycle: 4600, owned: false, x: 6, z: 54 },
    { id: 'vercetti_mansion', name: 'Vercetti Royal Mansion', district: 'Uttar Pradesh (Taj Mahal)', cost: 85000, incomePerCycle: 8200, owned: false, x: 248, z: -14 },
  ];
}

function createInitialTurfs(): TurfZoneState[] {
  return [
    { id: 'turf_grove', name: 'Grove Mohalla', x: -136, z: 98, radius: 22, captured: false, enemiesLeft: 0, wave: 1, maxWaves: 2 },
    { id: 'turf_bazaar', name: 'Chandni Bazaar', x: -76, z: -2, radius: 22, captured: false, enemiesLeft: 0, wave: 1, maxWaves: 2 },
    { id: 'turf_docks', name: 'South Keys Port', x: 188, z: 148, radius: 24, captured: false, enemiesLeft: 0, wave: 1, maxWaves: 2 },
    { id: 'turf_gaon', name: 'Kisan Gaon Outskirts', x: -144, z: -120, radius: 24, captured: false, enemiesLeft: 0, wave: 1, maxWaves: 2 },
  ];
}

function createInteractiveSpots(): InteractiveSpot[] {
  const base: InteractiveSpot[] = [
    { id: 'spot_gym', kind: 'gym', name: 'Iron Gym', actionLabel: 'Enter Iron Gym', x: -24, z: 54, cost: 0, rewardRespect: 20, staminaBoost: 25 },
    { id: 'spot_chai', kind: 'chai', name: 'Chai Tapri', actionLabel: 'Buy Masala Chai ($15)', x: 82, z: -2, cost: 15, rewardRespect: 5, staminaBoost: 40 },
    { id: 'spot_dhaba', kind: 'dhaba', name: 'Punjabi Dhaba', actionLabel: 'Eat Thali ($40)', x: -64, z: -70, cost: 40, rewardRespect: 10, staminaBoost: 60 },
    { id: 'spot_medical', kind: 'medical', name: 'City Hospital', actionLabel: 'Full Heal ($80)', x: -24, z: 6, cost: 80, rewardRespect: 0, staminaBoost: 100 },
    { id: 'spot_kirana', kind: 'kirana', name: 'Supermart', actionLabel: 'Buy Snacks & Lassi ($60)', x: -64, z: 54, cost: 60, rewardRespect: 5, staminaBoost: 50 },
    { id: 'spot_arms', kind: 'arms', name: 'Arms Nation', actionLabel: 'Open Gun Shop', x: 6, z: 81, cost: 0, rewardRespect: 0, staminaBoost: 0 },
    { id: 'spot_safehouse', kind: 'safehouse', name: 'Safehouse', actionLabel: 'Open Safehouse', x: -36, z: 81, cost: 0, rewardRespect: 0, staminaBoost: 0 },
    { id: 'spot_barber', kind: 'barber', name: 'Barber & Ink', actionLabel: 'Open Style Studio', x: -76, z: 81, cost: 0, rewardRespect: 10, staminaBoost: 0 },
    { id: 'spot_garage', kind: 'garage', name: 'Mod Garage', actionLabel: 'Open Mod Garage', x: 50, z: 81, cost: 0, rewardRespect: 10, staminaBoost: 0 },
    { id: 'spot_paynspray', kind: 'pay_n_spray', name: 'Pay & Spray', actionLabel: 'Repair & Clear Wanted ($200)', x: 62, z: 78, cost: 200, rewardRespect: 10, staminaBoost: 0 },
    { id: 'spot_sunshine', kind: 'sunshine', name: 'Sunshine Autos', actionLabel: 'Open Showroom', x: 50, z: 44, cost: 0, rewardRespect: 15, staminaBoost: 0 },
    { id: 'spot_heist', kind: 'heist', name: 'RBI Central Bank', actionLabel: 'Open Bank Heist', x: 6, z: -23, cost: 0, rewardRespect: 120, staminaBoost: 0 },
    { id: 'spot_casino', kind: 'casino', name: 'Grand Casino', actionLabel: 'Play Casino', x: 6, z: -63, cost: 0, rewardRespect: 20, staminaBoost: 0 },
    { id: 'spot_race', kind: 'street_race', name: 'Street Race', actionLabel: 'Start Street Race', x: 76, z: 22, cost: 0, rewardRespect: 80, staminaBoost: 0 },
    { id: 'spot_boat_race', kind: 'boat_race', name: 'Bay Boat Race', actionLabel: 'Start Boat Race', x: 106, z: 68, cost: 0, rewardRespect: 80, staminaBoost: 0 },
    { id: 'spot_atm', kind: 'atm', name: 'Bharat ATM', actionLabel: 'Claim Daily Bonus', x: 26, z: -18, cost: 0, rewardRespect: 5, staminaBoost: 0 },
    { id: 'spot_airport', kind: 'biome_airport', name: 'Bharat Airport', actionLabel: 'Open Bharat Flight Map', x: -148, z: 24, cost: 0, rewardRespect: 0, staminaBoost: 0 },
    { id: 'spot_railway', kind: 'biome_railway', name: 'New Delhi Jn', actionLabel: 'Open Bharat Rail Map', x: -132, z: -60, cost: 0, rewardRespect: 0, staminaBoost: 0 },
  ];
  for (const tag of SPRAY_TAG_SPOTS) {
    base.push({
      id: tag.id,
      kind: 'spray_tag',
      name: tag.name,
      actionLabel: 'Spray Graffiti Tag',
      x: tag.x,
      z: tag.z,
      cost: 0,
      rewardRespect: 35,
      staminaBoost: 0,
    });
  }
  return base;
}

function getWeaponCost(id: WeaponId): number {
  const map: Partial<Record<WeaponId, number>> = {
    katana: 1200, chainsaw: 2400, pistol: 400, katta: 650, taser: 900, smg: 1800,
    shotgun: 2600, rifle: 4200, sniper: 6800, minigun: 15000, flamethrower: 9500,
    rpg: 12000, stinger: 14000, grenade: 1100, sticky_c4: 2200, molotov: 800,
  };
  return map[id] ?? 1000;
}

export class Bharat2DEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;
  private hudTimer = 0;
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;
  private nextEntityId = 1;
  private nextPopupId = 1;
  private cachedIcons: Record<string, string> | null = null;

  // Core game state
  private phase: GamePhase = 'title';
  private protagonist: ProtagonistId = 'jason';
  private gameMode: GameMode = 'story';
  private graphicsQuality: GraphicsQuality = 'high';
  private cameraMode: CameraMode = 'chase';
  private gameTimeHours = 18.75;
  private dayCycleAuto = true;
  private weather: WeatherType = 'clear';
  private weatherAuto = false;
  private lightningAlpha = 0;
  private muted = false;
  private masterVolume = 0.85;
  private audioMixer: AudioMixerSettings = { sfx: 1, radio: 0.85, ambience: 0.65, bassBoost: false };
  private radioStation: RadioStationId = 'off';
  private hasSavedCareer = false;
  private hudMinimal = false;
  private openMapSignal = 0;
  private activeBiome: StateBiomeId = 'main';
  private activeStateId = 'delhi';
  private district = 'Delhi NCR (India Gate)';
  private discoveredDistricts = new Set<string>(['Delhi NCR (India Gate)']);
  private customMapError: string | null = null;

  // Lobby state
  private lobbyStarterVehicle: VehicleKind = 'pegassi';
  private lobbyPaintHex: number | null = DEFAULT_LOBBY_PAINT_HEX;
  private lobbyNeonOn = true;
  private lobbySpoilerOn = false;
  private lobbyPreset: LobbyCameraPreset = 'duo';
  private lobbyOrbitYaw = 0;
  private lobbyOrbitPitch = 0;
  private lobbyZoom = 1;
  private activeEmote: EmoteId | null = null;
  private emoteTarget: ProtagonistId = 'jason';
  private emoteElapsed = 0;

  // Player state
  private px = 76;
  private pz = 10;
  private pHeading = Math.PI;
  private pStride = 0;
  private health = 100;
  private maxHealth = 100;
  private armor = 50;
  private hunger = 100;
  private stamina = 100;
  private cash = 4500;
  private respect = 150;
  private kills = 0;
  private fitnessLevel = 1;
  private muscle = 35;
  private fat = 20;
  private wantedStars = 0;
  private wantedCooldown = 0;
  private specialMeter = 100;
  private auraTimer = 0;
  private muzzleFlash = 0;
  private meleeSwing = 0;
  private crashFlashAlpha = 0;
  private isCrouching = false;
  private isSwimming = false;
  private partnerMode: 'follow' | 'hold' = 'follow';
  private partnerX = 78;
  private partnerZ = 12;
  private partnerHeading = Math.PI;
  private partnerStride = 0;
  private partnerFireCd = 0;
  private k9Active = false;
  private k9X = 74;
  private k9Z = 12;
  private k9Heading = 0;
  private drivingVehicle: Vehicle2D | null = null;
  private nitroFuel = 100;
  private nitroActive = false;
  private activeModal: ActiveLifestyleModal = null;
  private outcomeOverlay: { kind: 'wasted' | 'busted'; subtitle: string } | null = null;
  private outcomeTimer = 0;
  private selectedEnding: FinaleChoice | null = null;
  private customWaypoint: { x: number; z: number } | null = null;
  private festivalMode = false;
  private diwaliActive = false;
  private holiActive = false;
  private festivalTimer = 0;
  private empireTimer = 0;
  private pendingEmpireCash = 0;
  private heistCooldownSec = 0;
  private atmCooldownSec = 0;

  // Customization
  private activeOutfit: Record<ProtagonistId, OutfitId> = { jason: 'vice', lucia: 'vice' };
  private activeHair: Record<ProtagonistId, HairStyleId> = { jason: 'default', lucia: 'default' };
  private sunglassesOn: Record<ProtagonistId, boolean> = { jason: true, lucia: false };
  private maskOn: Record<ProtagonistId, boolean> = { jason: false, lucia: false };
  private beardStyle: Record<ProtagonistId, BeardStyleId> = { jason: 'stubble', lucia: 'none' };
  private tattooStyle: Record<ProtagonistId, TattooId> = { jason: 'none', lucia: 'none' };

  // Arsenal & inventory
  private weapons: WeaponSlotInfo[] = createStarterWeapons();
  private equippedWeapon: WeaponId = 'pistol';
  private weaponMods: WeaponAttachmentFlags = { suppressor: false, extMag: false, redDot: false, goldFinish: false };
  private fireCooldown = 0;
  private reloadTimer = 0;
  private inventory: InventoryItemState[] = createStarterInventory();

  // Progression
  private skills: PlayerSkills = { stamina: 20, strength: 20, driving: 20, shooting: 20 };
  private careerStats: CareerStats = { distanceKm: 0, cashEarned: 0, shotsFired: 0, stuntsCleared: 0, eventsCleared: 0, goldMedals: 0, maxSpeedKmh: 0 };
  private achievements: AchievementDef[] = ACHIEVEMENTS_CATALOG.map((a) => ({ ...a, unlocked: false }));
  private completedChapters = new Set<number>();
  private missionMedals: Record<number, MissionMedal> = {};
  private lastFailedChapterId: string | null = null;
  private properties: PropertyState[] = createInitialProperties();
  private turfs: TurfZoneState[] = createInitialTurfs();
  private paintedTags = new Set<string>();
  private importExportDelivered: VehicleKind[] = [];
  private importExportTargets: VehicleKind[] = ['cheetah', 'pegassi', 'convertible', 'truck'];
  private schoolMedals: Record<'driving' | 'flight', MissionMedal | null> = { driving: null, flight: null };

  // Active activities
  private activeMission: { def: ChapterMissionDef; step: number; timeLeft: number; spawnedStep: number } | null = null;
  private activeJob: SideJobState | null = null;
  private activeRace: { title: string; checkpoint: number; totalCheckpoints: number; timeLeft: number; isWater: boolean } | null = null;
  private activeTurfId: string | null = null;

  // Iron Gym 2D interior
  private gymActive = false;
  private gymX = 0;
  private gymZ = 9.5;
  private gymHeading = Math.PI;
  private gymStride = 0;
  private gymMachineId: GymExerciseId | null = null;
  private gymWorkingOut = false;
  private gymTimer = 0;
  private gymSets = 0;
  private gymMini: GymMiniGameHudState | null = null;
  private gymMiniDir = 1;

  // Entities & FX
  private vehicles: Vehicle2D[] = [];
  private peds: Ped2D[] = [];
  private spots: InteractiveSpot[] = createInteractiveSpots();
  private tracers: Tracer2D[] = [];
  private particles: Particle2D[] = [];
  private skids: Skid2D[] = [];
  private c4s: Array<{ x: number; z: number }> = [];
  private pickups: Array<{ x: number; z: number; kind: 'cash' | 'medkit' | 'ammo'; value: number }> = [];
  private floats: FloatingText2D[] = [];
  private actionPopups: ActionPopup[] = [];
  private storyBanner: { speaker: string; title: string; subtitle: string; tone: 'sunset' | 'neon' | 'alert'; timer: number } | null = null;
  private trainX = -200;

  // Camera
  private camX = 76;
  private camZ = 10;
  private camZoom = 14;
  private shakeMag = 0;
  private photoMode: PhotoModeState = { active: false, fov: 52, filter: 'normal', hideUi: false, yaw: 0, pitch: 0, heightOffset: 0, orbitDist: 6 };

  // Input state
  private keys = new Set<string>();
  private stickX = 0;
  private stickY = 0;
  private vGas = false;
  private vBrake = false;
  private firing = false;
  private pointerFiring = false;
  private mouseX = 0;
  private mouseY = 0;
  private mouseMovedRecently = 0;
  private aimTargetHostile = false;

  constructor(container: HTMLElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('HTML5 2D Canvas is not supported in this browser.');
    }
    this.canvas = canvas;
    this.ctx = ctx;
    container.innerHTML = '';
    container.appendChild(canvas);

    this.checkSavedCareer();
    this.loadSavedCareer(false);
    this.handleResize();
    this.bindEvents();
    this.lastTime = performance.now();
    this.emitHud();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private checkSavedCareer(): void {
    try {
      this.hasSavedCareer = Boolean(window.localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      this.hasSavedCareer = false;
    }
  }

  private loadSavedCareer(showBanner: boolean): boolean {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw) as Record<string, unknown>;
      if (d.protagonist === 'jason' || d.protagonist === 'lucia') this.protagonist = d.protagonist;
      if (d.gameMode === 'story' || d.gameMode === 'sandbox') this.gameMode = d.gameMode;
      if (typeof d.maxHealth === 'number') this.maxHealth = clamp(d.maxHealth, 100, 250);
      this.health = this.maxHealth;
      if (typeof d.cash === 'number') this.cash = Math.max(0, Math.round(d.cash));
      if (typeof d.respect === 'number') this.respect = Math.max(0, Math.round(d.respect));
      if (typeof d.kills === 'number') this.kills = Math.max(0, Math.round(d.kills));
      if (typeof d.fitnessLevel === 'number') this.fitnessLevel = Math.max(1, Math.round(d.fitnessLevel));
      if (typeof d.armor === 'number') this.armor = clamp(d.armor, 0, 100);
      if (typeof d.muscle === 'number') this.muscle = clamp(d.muscle, 0, 100);
      if (typeof d.fat === 'number') this.fat = clamp(d.fat, 0, 100);
      if (typeof d.pendingEmpireCash === 'number') this.pendingEmpireCash = Math.max(0, d.pendingEmpireCash);
      if (typeof d.k9Active === 'boolean') this.k9Active = d.k9Active;
      if (d.activeOutfit && typeof d.activeOutfit === 'object') this.activeOutfit = { ...this.activeOutfit, ...(d.activeOutfit as Record<ProtagonistId, OutfitId>) };
      if (d.activeHair && typeof d.activeHair === 'object') this.activeHair = { ...this.activeHair, ...(d.activeHair as Record<ProtagonistId, HairStyleId>) };
      if (d.sunglassesOn && typeof d.sunglassesOn === 'object') this.sunglassesOn = { ...this.sunglassesOn, ...(d.sunglassesOn as Record<ProtagonistId, boolean>) };
      if (d.beardStyle && typeof d.beardStyle === 'object') this.beardStyle = { ...this.beardStyle, ...(d.beardStyle as Record<ProtagonistId, BeardStyleId>) };
      if (d.tattooStyle && typeof d.tattooStyle === 'object') this.tattooStyle = { ...this.tattooStyle, ...(d.tattooStyle as Record<ProtagonistId, TattooId>) };
      if (d.weaponMods && typeof d.weaponMods === 'object') this.weaponMods = { ...this.weaponMods, ...(d.weaponMods as WeaponAttachmentFlags) };
      if (Array.isArray(d.unlockedWeapons)) {
        const set = new Set(d.unlockedWeapons as WeaponId[]);
        for (const w of this.weapons) if (set.has(w.id)) w.unlocked = true;
      }
      if (Array.isArray(d.completedChapters)) this.completedChapters = new Set(d.completedChapters as number[]);
      if (d.missionMedals && typeof d.missionMedals === 'object') this.missionMedals = { ...(d.missionMedals as Record<number, MissionMedal>) };
      if (Array.isArray(d.ownedProperties)) {
        const owned = new Set(d.ownedProperties as string[]);
        for (const p of this.properties) p.owned = owned.has(p.id);
      }
      if (Array.isArray(d.capturedTurfs)) {
        const cap = new Set(d.capturedTurfs as string[]);
        for (const t of this.turfs) t.captured = cap.has(t.id);
      }
      if (Array.isArray(d.paintedTags)) this.paintedTags = new Set(d.paintedTags as string[]);
      if (Array.isArray(d.discoveredDistricts)) {
        for (const dist of d.discoveredDistricts as string[]) this.discoveredDistricts.add(dist);
      }
      if (d.skills && typeof d.skills === 'object') this.skills = { ...this.skills, ...(d.skills as PlayerSkills) };
      if (d.careerStats && typeof d.careerStats === 'object') this.careerStats = { ...this.careerStats, ...(d.careerStats as CareerStats) };
      if (Array.isArray(d.unlockedAchievements)) {
        const un = new Set(d.unlockedAchievements as string[]);
        for (const a of this.achievements) if (un.has(a.id)) a.unlocked = true;
      }
      if (Array.isArray(d.importExportDelivered)) this.importExportDelivered = [...(d.importExportDelivered as VehicleKind[])];
      if (d.schoolMedals && typeof d.schoolMedals === 'object') this.schoolMedals = { ...this.schoolMedals, ...(d.schoolMedals as Record<'driving' | 'flight', MissionMedal | null>) };
      if (showBanner) this.showBanner('CAREER LOADED', 'Progress Synced', 'Your Bharat VI save works across both 2D and 3D modes.', 'neon');
      return true;
    } catch {
      return false;
    }
  }

  public saveCareer(): void {
    try {
      let existing: Record<string, unknown> = {};
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) {
        try { existing = JSON.parse(raw) as Record<string, unknown>; } catch { existing = {}; }
      }
      const payload = {
        ...existing,
        protagonist: this.protagonist,
        gameMode: this.gameMode,
        maxHealth: this.maxHealth,
        cash: Math.round(this.cash),
        respect: Math.round(this.respect),
        kills: this.kills,
        fitnessLevel: this.fitnessLevel,
        armor: Math.round(this.armor),
        activeOutfit: this.activeOutfit,
        activeHair: this.activeHair,
        sunglassesOn: this.sunglassesOn,
        weaponMods: this.weaponMods,
        unlockedWeapons: this.weapons.filter((w) => w.unlocked).map((w) => w.id),
        completedChapters: [...this.completedChapters],
        ownedProperties: this.properties.filter((p) => p.owned).map((p) => p.id),
        capturedTurfs: this.turfs.filter((t) => t.captured).map((t) => t.id),
        importExportDelivered: this.importExportDelivered,
        pendingEmpireCash: Math.round(this.pendingEmpireCash),
        missionMedals: this.missionMedals,
        discoveredDistricts: [...this.discoveredDistricts],
        skills: this.skills,
        careerStats: this.careerStats,
        unlockedAchievements: this.achievements.filter((a) => a.unlocked).map((a) => a.id),
        k9Active: this.k9Active,
        muscle: Math.round(this.muscle),
        fat: Math.round(this.fat),
        beardStyle: this.beardStyle,
        tattooStyle: this.tattooStyle,
        schoolMedals: this.schoolMedals,
        paintedTags: [...this.paintedTags],
      };
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      this.hasSavedCareer = true;
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.pushPopup('Game Saved', 'cyan');
      }
      this.emitHud();
    } catch {
      // ignore storage quota errors
    }
  }

  private handleResize = (): void => {
    const rect = this.container.getBoundingClientRect();
    this.viewW = Math.max(320, Math.floor(rect.width || window.innerWidth));
    this.viewH = Math.max(240, Math.floor(rect.height || window.innerHeight));
    this.dpr = this.graphicsQuality === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.viewW * this.dpr);
    this.canvas.height = Math.floor(this.viewH * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const code = e.code;
    this.keys.add(code);
    if (this.phase === 'playing') {
      if (code === 'KeyF') this.toggleEnterExitVehicle();
      else if (code === 'KeyE') {
        if (this.gymActive) {
          if (this.gymWorkingOut) this.stopGymSet();
          else if (this.gymZ > 10.6) this.exitGta6Interior();
          else {
            const near = this.findNearbyGymMachine();
            if (near) this.startGymExercise(near.id, true);
          }
        } else {
          this.interactWithNearbySpot();
        }
      } else if (code === 'KeyR') this.reloadWeapon();
      else if (code === 'KeyQ') this.cycleWeapon();
      else if (code === 'KeyT') this.activateSpecialSkill();
      else if (code === 'KeyH') this.honkHorn();
      else if (code === 'KeyC') this.cycleCameraMode();
      else if (code === 'KeyM') this.openBharatMap();
      else if (code === 'KeyG') this.togglePartnerMode();
      else if (code === 'KeyX') this.toggleCrouch();
      else if (code === 'Tab') { e.preventDefault(); this.switchProtagonist(); }
      else if (code === 'Escape' || code === 'KeyP') {
        if (this.activeModal) this.closeLifestyleModal();
        else if (this.photoMode.active) this.togglePhotoMode(false);
        else this.setPhase('paused');
      } else if (code === 'Space' && this.gymActive && this.gymWorkingOut && this.gymMini) {
        e.preventDefault();
        this.triggerGymMiniGamePulse();
      } else if (code.startsWith('Digit')) {
        const idx = Number(code.slice(5)) - 1;
        const unlocked = this.weapons.filter((w) => w.unlocked);
        if (idx >= 0 && idx < unlocked.length) this.selectWeapon(unlocked[idx].id);
      }
    } else if (this.phase === 'paused' && (code === 'Escape' || code === 'KeyP')) {
      this.setPhase('playing');
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.firing = false;
    this.pointerFiring = false;
    this.vGas = false;
    this.vBrake = false;
  };

  private onPointerMove = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
    if (e.pointerType === 'mouse') this.mouseMovedRecently = 3.5;
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'playing' || this.activeModal || this.photoMode.active || this.gymActive) return;
    if (e.pointerType === 'mouse' && e.button === 0) {
      gameAudio.init();
      this.pointerFiring = true;
      this.mouseMovedRecently = 4;
    }
  };

  private onPointerUp = (): void => {
    this.pointerFiring = false;
  };

  private bindEvents(): void {
    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(this.container);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    gameAudio.updateDrivingAudio(false, 0, false);
    gameAudio.setRainAmbience(0);
    gameAudio.dispose();
    if (this.canvas.parentElement === this.container) this.container.removeChild(this.canvas);
  }

  private createVehicle(kind: VehicleKind, x: number, z: number, heading: number, opts?: { color?: string; isTraffic?: boolean; isPolice?: boolean; laneAxis?: 'x' | 'z'; laneDir?: 1 | -1; laneCoord?: number; neon?: boolean; spoiler?: boolean }): Vehicle2D {
    const spec = VEHICLE_SPECS[kind] ?? VEHICLE_SPECS.pegassi;
    return {
      id: this.nextEntityId++,
      kind,
      name: spec.name,
      x,
      z,
      vx: 0,
      vz: 0,
      speed: 0,
      heading,
      steer: 0,
      hp: kind === 'rhino' ? 400 : 100,
      maxHp: kind === 'rhino' ? 400 : 100,
      fuel: 100,
      color: opts?.color ?? hexToCss(spec.primaryColor),
      accent: hexToCss(spec.accentColor),
      colorIndex: 0,
      turbo: false,
      neon: Boolean(opts?.neon),
      spoiler: Boolean(opts?.spoiler),
      truckArt: kind === 'desi_truck',
      length: spec.length,
      width: spec.width,
      isTraffic: Boolean(opts?.isTraffic),
      isPolice: Boolean(opts?.isPolice || POLICE_KINDS.has(kind)),
      laneAxis: opts?.laneAxis,
      laneDir: opts?.laneDir,
      laneCoord: opts?.laneCoord,
      sirenOn: false,
      occupant: opts?.isTraffic ? 'traffic' : 'none',
    };
  }

  private populateWorld(): void {
    this.vehicles = [];
    this.peds = [];
    this.tracers = [];
    this.particles = [];
    this.skids = [];
    this.c4s = [];
    this.pickups = [];
    this.floats = [];

    // Starter vehicle right beside player
    const starterColor = this.lobbyPaintHex !== null ? hexToCss(this.lobbyPaintHex) : undefined;
    this.vehicles.push(this.createVehicle(this.lobbyStarterVehicle, this.px + 4.2, this.pz, this.pHeading, {
      color: starterColor,
      neon: this.lobbyNeonOn,
      spoiler: this.lobbySpoilerOn,
    }));

    // Parked iconic vehicles across Bharat
    const parked: Array<[VehicleKind, number, number, number]> = [
      ['thar_4x4', 6, 26, Math.PI],
      ['bullet_350', -10, 22, 0],
      ['rickshaw', 26, 18, Math.PI / 2],
      ['bmx', -18, 48, 0],
      ['cheetah', 52, 42, Math.PI],
      ['kaali_peeli', 72, -10, 0],
      ['superbike', 202, 22, Math.PI],
      ['convertible', 206, 48, 0],
      ['desi_truck', -56, -64, 0],
      ['tractor', -132, -106, Math.PI / 2],
      ['double_decker', 26, -42, 0],
      ['patrol', 58, -64, Math.PI],
      ['scorpio_police', 46, -64, Math.PI],
      ['ambulance', -22, 12, 0],
      ['helicopter', -120, 44, 0],
      ['fighter_jet', -133, 6, Math.PI],
      ['seaplane', 112, -12, 0],
      ['boat', 108, 60, Math.PI / 2],
      ['jetski', 106, 48, Math.PI / 2],
      ['rhino', -160, -148, 0],
      ['lowrider', -134, 94, 0],
      ['mafia_suv', 238, -2, Math.PI],
    ];
    for (const [kind, x, z, h] of parked) {
      this.vehicles.push(this.createVehicle(kind, x, z, h));
    }

    // Ambient lane-following traffic
    const trafficKinds: VehicleKind[] = ['kaali_peeli', 'rickshaw', 'thar_4x4', 'convertible', 'bullet_350', 'truck', 'cheetah', 'mafia_suv', 'desi_truck', 'pizza_boy'];
    for (let i = 0; i < 14; i++) {
      const axis = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const kind = trafficKinds[i % trafficKinds.length];
      if (axis === 'x') {
        const rz = ROAD_ZS[i % ROAD_ZS.length];
        const x = -80 + i * 18;
        this.vehicles.push(this.createVehicle(kind, x, rz + dir * 2.4, dir > 0 ? Math.PI / 2 : -Math.PI / 2, { isTraffic: true, laneAxis: 'x', laneDir: dir, laneCoord: rz + dir * 2.4 }));
      } else {
        const rx = ROAD_XS[i % (ROAD_XS.length - 1)];
        const z = -90 + i * 16;
        this.vehicles.push(this.createVehicle(kind, rx - dir * 2.4, z, dir > 0 ? 0 : Math.PI, { isTraffic: true, laneAxis: 'z', laneDir: dir, laneCoord: rx - dir * 2.4 }));
      }
    }

    // Ambient pedestrians
    for (let i = 0; i < 24; i++) {
      const x = -90 + ((i * 37) % 190);
      const z = -95 + ((i * 53) % 195);
      if (isWater2D(x, z)) continue;
      this.spawnPed('civ', x, z, 'ambient');
    }
  }

  private spawnPed(role: Ped2D['role'], x: number, z: number, source: Ped2D['source'] = 'ambient'): Ped2D {
    const idx = this.nextEntityId++;
    const p: Ped2D = {
      id: idx,
      x,
      z,
      vx: 0,
      vz: 0,
      heading: Math.random() * Math.PI * 2,
      hp: role === 'police' ? 95 : role === 'enemy' ? 85 : 50,
      maxHp: role === 'police' ? 95 : role === 'enemy' ? 85 : 50,
      role,
      shirt: role === 'police' ? '#1d4ed8' : role === 'enemy' ? '#b91c1c' : role === 'ally' ? '#16a34a' : CIV_SHIRTS[idx % CIV_SHIRTS.length],
      pants: role === 'police' ? '#172554' : CIV_PANTS[idx % CIV_PANTS.length],
      hair: '#18181b',
      skin: SKINS[idx % SKINS.length],
      stride: Math.random() * 6,
      fireCd: 0.7 + Math.random() * 0.8,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 2 + Math.random() * 3,
      stunTimer: 0,
      fleeTimer: 0,
      source,
    };
    this.peds.push(p);
    return p;
  }

  public startGame(who?: ProtagonistId, spawnId: LobbySpawnId = 'ocean_drive'): void {
    gameAudio.init();
    if (who) this.protagonist = who;
    const sp = SPAWN_COORDS[spawnId] ?? SPAWN_COORDS.ocean_drive;
    this.px = sp.x;
    this.pz = sp.z;
    this.pHeading = sp.heading;
    this.partnerX = this.px + 2.2;
    this.partnerZ = this.pz + 1.8;
    this.k9X = this.px - 2.0;
    this.k9Z = this.pz + 1.6;
    this.drivingVehicle = null;
    this.gymActive = false;
    this.activeModal = null;
    this.outcomeOverlay = null;
    this.wantedStars = 0;
    this.health = this.maxHealth;
    this.stamina = 100;
    this.hunger = 100;
    if (this.gameMode === 'sandbox') {
      for (const w of this.weapons) { w.unlocked = true; w.ammo = w.maxMag; w.reserveAmmo = Math.max(w.reserveAmmo, w.maxMag * 6); }
      this.cash = Math.max(this.cash, 250000);
    }
    this.populateWorld();
    this.camX = this.px;
    this.camZ = this.pz;
    this.phase = 'playing';
    this.updateDistrict();
    this.showBanner('BHARAT VI · 2D MODE', 'Welcome to Incredible India', 'WASD Move/Drive · F Ride · E Interact · Click Shoot · M Map', 'sunset');
    this.emitHud();
  }

  public continueSavedCareer(): void {
    this.loadSavedCareer(false);
    this.startGame(this.protagonist, 'ocean_drive');
    this.showBanner('WELCOME BACK', 'Career Resumed', `Cash $${this.cash.toLocaleString()} · Respect ${this.respect}`, 'neon');
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    if (phase !== 'playing') {
      this.firing = false;
      this.pointerFiring = false;
      gameAudio.updateDrivingAudio(false, 0, false);
    }
    this.emitHud();
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    if (this.phase === 'title') {
      if (this.activeEmote) {
        this.emoteElapsed += dt;
        if (this.emoteElapsed > 2.6) this.activeEmote = null;
      }
      const lobbyState: Lobby2DState = {
        elapsed: this.elapsed,
        gameTimeHours: this.gameTimeHours,
        weather: this.weather,
        selected: this.protagonist,
        preset: this.lobbyPreset,
        orbitYaw: this.lobbyOrbitYaw,
        orbitPitch: this.lobbyOrbitPitch,
        zoom: this.lobbyZoom,
        activeOutfit: this.activeOutfit,
        activeHair: this.activeHair,
        sunglassesOn: this.sunglassesOn,
        maskOn: this.maskOn,
        beardStyle: this.beardStyle,
        vehicleKind: this.lobbyStarterVehicle,
        paintHex: this.lobbyPaintHex,
        neonOn: this.lobbyNeonOn,
        spoilerOn: this.lobbySpoilerOn,
        activeEmote: this.activeEmote,
        emoteTarget: this.emoteTarget,
        emoteElapsed: this.emoteElapsed,
      };
      drawLobby2DScene(this.ctx, this.viewW, this.viewH, lobbyState);
    } else {
      if (this.phase === 'playing' && !this.photoMode.active && !this.activeModal) {
        this.updatePlaying(dt);
      }
      this.renderWorld();
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.09) {
      this.hudTimer = 0;
      this.emitHud();
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private resolveBuildingCollision(x: number, z: number, radius: number): { x: number; z: number; hit: boolean } {
    let rx = x;
    let rz = z;
    let hit = false;
    for (const b of BUILDINGS_2D) {
      if (b.solid === false) continue;
      const hw = b.w * 0.5 + radius;
      const hd = b.d * 0.5 + radius;
      const dx = rx - b.x;
      const dz = rz - b.z;
      if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
        hit = true;
        const ox = hw - Math.abs(dx);
        const oz = hd - Math.abs(dz);
        if (ox < oz) rx += dx >= 0 ? ox : -ox;
        else rz += dz >= 0 ? oz : -oz;
      }
    }
    return { x: clamp(rx, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX), z: clamp(rz, WORLD_BOUNDS.minZ, WORLD_BOUNDS.maxZ), hit };
  }

  private updatePlaying(dt: number): void {
    // Timers
    if (this.dayCycleAuto) this.gameTimeHours = (this.gameTimeHours + dt * 0.06) % 24;
    if (this.mouseMovedRecently > 0) this.mouseMovedRecently -= dt;
    if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 10);
    if (this.meleeSwing > 0) this.meleeSwing = Math.max(0, this.meleeSwing - dt * 5);
    if (this.auraTimer > 0) this.auraTimer = Math.max(0, this.auraTimer - dt);
    if (this.crashFlashAlpha > 0) this.crashFlashAlpha = Math.max(0, this.crashFlashAlpha - dt * 2.5);
    if (this.lightningAlpha > 0) this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.2);
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.heistCooldownSec > 0) this.heistCooldownSec = Math.max(0, this.heistCooldownSec - dt);
    if (this.atmCooldownSec > 0) this.atmCooldownSec = Math.max(0, this.atmCooldownSec - dt);
    if (this.shakeMag > 0) this.shakeMag = Math.max(0, this.shakeMag - dt * 22);
    this.specialMeter = Math.min(100, this.specialMeter + dt * 5.5);
    this.hunger = Math.max(15, this.hunger - dt * 0.12);

    if (this.weather === 'storm' && Math.random() < dt * 0.12) {
      this.lightningAlpha = 1;
      gameAudio.playThunder();
    }
    gameAudio.setRainAmbience(this.weather === 'clear' ? 0 : this.weather === 'rain' ? 0.55 : 0.95);

    if (this.storyBanner) {
      this.storyBanner.timer -= dt;
      if (this.storyBanner.timer <= 0) this.storyBanner = null;
    }

    // Outcome overlay recovery (Wasted / Busted)
    if (this.outcomeOverlay) {
      this.outcomeTimer -= dt;
      if (this.outcomeTimer <= 0) {
        this.outcomeOverlay = null;
        this.drivingVehicle = null;
        this.gymActive = false;
        this.wantedStars = 0;
        this.health = this.maxHealth;
        this.px = -20;
        this.pz = 10;
        this.peds = this.peds.filter((p) => p.source !== 'wanted');
        this.emitHud();
      }
      return;
    }

    // Reload
    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        const w = this.getActiveWeapon();
        const need = this.getWeaponMaxMag(w) - w.ammo;
        const take = Math.min(need, w.reserveAmmo);
        w.ammo += take;
        w.reserveAmmo -= take;
      }
    }

    // Gym interior mode
    if (this.gymActive) {
      this.updateGym(dt);
      return;
    }

    // Live Vande Bharat train
    this.trainX += 26 * dt;
    if (this.trainX > 310) this.trainX = -290;

    // Passive empire income
    this.empireTimer += dt;
    if (this.empireTimer >= 25) {
      this.empireTimer = 0;
      const earn = this.properties.reduce((s, p) => s + (p.owned ? p.incomePerCycle : 0), 0);
      if (earn > 0) this.pendingEmpireCash += earn;
    }

    // Festival fireworks / holi bursts
    if (this.festivalMode || this.diwaliActive || this.holiActive) {
      this.festivalTimer += dt;
      if (this.festivalTimer >= 0.85) {
        this.festivalTimer = 0;
        if (this.holiActive) this.spawnBurst(this.px + (Math.random() - 0.5) * 18, this.pz + (Math.random() - 0.5) * 18, ['#ec4899', '#facc15', '#22d3ee', '#a855f7'][Math.floor(Math.random() * 4)], 10, 'confetti');
        else this.spawnBurst(this.px + (Math.random() - 0.5) * 28, this.pz + (Math.random() - 0.5) * 24, ['#f59e0b', '#f43f5e', '#22d3ee', '#a3e635'][Math.floor(Math.random() * 4)], 12, 'spark');
      }
    }

    const prevX = this.px;
    const prevZ = this.pz;

    if (this.drivingVehicle) {
      this.updateDriving(dt, this.drivingVehicle);
    } else {
      this.updateOnFoot(dt);
    }

    const moved = Math.hypot(this.px - prevX, this.pz - prevZ);
    this.careerStats.distanceKm += moved / 1000;
    this.updateDistrict();
    this.updateVehiclesAI(dt);
    this.updatePedsAI(dt);
    this.updatePartnerAndK9(dt);
    this.updateWanted(dt);
    this.updatePickups();
    this.updateMissionAndRace(dt);
    this.updateFx(dt);

    // Smooth spring camera with look-ahead & dynamic zoom
    const v = this.drivingVehicle;
    const spd = v ? Math.abs(v.speed) : 0;
    const lead = v ? clamp(spd * 0.22, 0, 12) : 0;
    const goalX = this.px + (v ? Math.sin(v.heading) * lead : 0);
    const goalZ = this.pz + (v ? Math.cos(v.heading) * lead : 0);
    const smooth = 1 - Math.exp(-7.5 * dt);
    this.camX += (goalX - this.camX) * smooth;
    this.camZ += (goalZ - this.camZ) * smooth;

    const baseScale = Math.min(this.viewW, this.viewH) / 720;
    const modeMul = this.cameraMode === 'wide' ? 0.78 : this.cameraMode === 'hood' ? 1.25 : this.cameraMode === 'cinematic' ? 0.9 : 1;
    const targetZoom = clamp((v ? (AIR_KINDS.has(v.kind) ? 7.2 : 12.2 - clamp(spd * 0.085, 0, 4.0)) : 15.2) * Math.max(0.72, baseScale) * modeMul, 5.5, 22);
    this.camZoom += (targetZoom - this.camZoom) * (1 - Math.exp(-4.5 * dt));

    this.checkAchievements();
  }

  private updateOnFoot(dt: number): void {
    let mx = this.stickX;
    let mz = this.stickY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) mz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) mz += 1;
    const len = Math.hypot(mx, mz);
    if (len > 1) { mx /= len; mz /= len; }

    this.isSwimming = isWater2D(this.px, this.pz);
    const sprint = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && len > 0.1 && this.stamina > 4 && !this.isCrouching;
    const speed = this.isSwimming ? 4.4 : this.isCrouching ? 4.0 : sprint ? 11.2 + this.skills.stamina * 0.02 : 7.0;
    if (sprint) this.stamina = Math.max(0, this.stamina - dt * 18);
    else this.stamina = Math.min(100, this.stamina + dt * 22);

    const res = this.resolveBuildingCollision(this.px + mx * speed * dt, this.pz + mz * speed * dt, 0.55);
    this.px = res.x;
    this.pz = res.z;
    if (len > 0.08) this.pStride += dt * speed * 1.45;

    // Aim direction: mouse cursor if used recently, else nearest hostile while firing, else movement direction
    const wantFire = this.firing || this.pointerFiring || this.keys.has('Space');
    const nearestHostile = this.findNearestHostile(this.px, this.pz, 36);
    if (this.mouseMovedRecently > 0) {
      const wx = this.camX + (this.mouseX - this.viewW * 0.5) / this.camZoom;
      const wz = this.camZ + (this.mouseY - this.viewH * 0.5) / this.camZoom;
      this.pHeading = Math.atan2(wx - this.px, wz - this.pz);
      this.aimTargetHostile = Boolean(nearestHostile && Math.hypot(nearestHostile.x - wx, nearestHostile.z - wz) < 3.2);
    } else if (wantFire && nearestHostile) {
      this.pHeading = Math.atan2(nearestHostile.x - this.px, nearestHostile.z - this.pz);
      this.aimTargetHostile = true;
    } else {
      if (len > 0.08) this.pHeading = Math.atan2(mx, mz);
      this.aimTargetHostile = false;
    }

    if (wantFire && !this.isSwimming) this.tryFireWeapon();
    gameAudio.updateDrivingAudio(false, 0, false);
  }

  private updateDriving(dt: number, v: Vehicle2D): void {
    const spec = VEHICLE_SPECS[v.kind] ?? VEHICLE_SPECS.pegassi;
    const isAir = AIR_KINDS.has(v.kind);
    const isWater = WATER_KINDS.has(v.kind);

    let throttle = (this.vGas || this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.vBrake || this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    let steer = (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) - (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0);
    if (Math.abs(this.stickX) > 0.1 || Math.abs(this.stickY) > 0.1) {
      throttle = -this.stickY;
      steer = -this.stickX;
    }

    const wantNitro = (this.nitroActive || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && throttle > 0 && this.nitroFuel > 2;
    const drift = this.keys.has('Space') && !isAir;
    const turboMul = v.turbo ? 1.24 : 1;
    const nitroMul = wantNitro ? 1.38 : 1;
    if (wantNitro) {
      this.nitroFuel = Math.max(0, this.nitroFuel - dt * 28);
      if (Math.random() < 0.6) {
        const bx = v.x - Math.sin(v.heading) * (v.length * 0.55);
        const bz = v.z - Math.cos(v.heading) * (v.length * 0.55);
        this.particles.push({ x: bx, z: bz, vx: -Math.sin(v.heading) * 6, vz: -Math.cos(v.heading) * 6, r: 0.42, color: '#38bdf8', life: 0.18, maxLife: 0.18, kind: 'fire' });
      }
    } else {
      this.nitroFuel = Math.min(100, this.nitroFuel + dt * 9);
    }

    const maxSpd = spec.maxSpeed * turboMul * nitroMul * (isAir ? 1.25 : 1);
    const accel = spec.acceleration * turboMul * nitroMul;
    if (throttle > 0) v.speed += accel * throttle * dt;
    else if (throttle < 0) v.speed += (v.speed > 1 ? accel * 1.4 : accel * 0.65) * throttle * dt;
    else v.speed *= Math.exp(-2.6 * dt);
    if (drift) v.speed *= Math.exp(-1.5 * dt);
    v.speed = clamp(v.speed, -maxSpd * 0.38, maxSpd);

    const turnFactor = isAir ? 1 : clamp(Math.abs(v.speed) / 6.5, 0.22, 1.05);
    const revSign = v.speed >= -0.2 ? 1 : -1;
    v.heading += steer * spec.turnSpeed * (drift ? 1.32 : 1) * turnFactor * revSign * dt;
    v.steer = steer;

    const nx = v.x + Math.sin(v.heading) * v.speed * dt;
    const nz = v.z + Math.cos(v.heading) * v.speed * dt;

    if (!isAir) {
      const inWaterNow = isWater2D(nx, nz);
      if (isWater && !inWaterNow) {
        v.speed *= -0.25;
      } else if (!isWater && inWaterNow) {
        v.speed *= 0.45;
      } else {
        const res = this.resolveBuildingCollision(nx, nz, Math.max(v.width, v.length) * 0.38);
        if (res.hit && Math.abs(v.speed) > 10) {
          this.shakeMag = Math.max(this.shakeMag, Math.min(9, Math.abs(v.speed) * 0.22));
          this.crashFlashAlpha = Math.min(0.45, Math.abs(v.speed) * 0.012);
          v.hp = Math.max(10, v.hp - Math.abs(v.speed) * 0.4);
          gameAudio.playImpact(Math.min(1, Math.abs(v.speed) / 28));
          v.speed *= -0.22;
        }
        v.x = res.x;
        v.z = res.z;
      }
    } else {
      v.x = clamp(nx, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX);
      v.z = clamp(nz, WORLD_BOUNDS.minZ, WORLD_BOUNDS.maxZ);
    }

    // Skidmarks when drifting at speed
    if (drift && Math.abs(v.speed) > 9 && !isWater) {
      const rx = Math.cos(v.heading) * (v.width * 0.38);
      const rz = -Math.sin(v.heading) * (v.width * 0.38);
      const ox = v.x - Math.sin(v.heading) * (v.length * 0.38);
      const oz = v.z - Math.cos(v.heading) * (v.length * 0.38);
      this.skids.push({ x1: ox + rx, z1: oz + rz, x2: ox + rx - Math.sin(v.heading) * 0.8, z2: oz + rz - Math.cos(v.heading) * 0.8, alpha: 0.38 });
      this.skids.push({ x1: ox - rx, z1: oz - rz, x2: ox - rx - Math.sin(v.heading) * 0.8, z2: oz - rz - Math.cos(v.heading) * 0.8, alpha: 0.38 });
      if (this.skids.length > 140) this.skids.splice(0, 2);
    }

    // Smoke when damaged
    if (v.hp < 40 && Math.random() < dt * 8) {
      this.particles.push({ x: v.x, z: v.z, vx: (Math.random() - 0.5) * 2, vz: -1.5, r: 0.65, color: '#64748b', life: 0.6, maxLife: 0.6, kind: 'smoke' });
    }

    // Roadkill hostiles at speed
    if (!isAir && Math.abs(v.speed) > 9) {
      for (const p of this.peds) {
        if (Math.hypot(p.x - v.x, p.z - v.z) < v.width * 0.65 + 0.45) {
          this.damagePed(p, 120, true);
        }
      }
    }

    this.px = v.x;
    this.pz = v.z;
    this.pHeading = v.heading;
    const kmh = Math.round(Math.abs(v.speed) * 5.2);
    if (kmh > this.careerStats.maxSpeedKmh) this.careerStats.maxSpeedKmh = kmh;
    gameAudio.updateDrivingAudio(true, Math.abs(v.speed) / Math.max(1, spec.maxSpeed), drift, v.kind);

    if (this.firing || this.pointerFiring) {
      this.tryFireWeapon();
    }
  }

  private updateVehiclesAI(dt: number): void {
    for (const v of this.vehicles) {
      if (v === this.drivingVehicle) continue;
      if (v.occupant === 'traffic' && v.laneAxis && v.laneDir && v.laneCoord !== undefined) {
        const cruise = 9.5;
        if (v.laneAxis === 'x') {
          v.x += v.laneDir * cruise * dt;
          v.z = v.laneCoord;
          v.heading = v.laneDir > 0 ? Math.PI / 2 : -Math.PI / 2;
          const xMax = Math.abs(v.laneCoord - -54) < 5 || Math.abs(v.laneCoord - 36) < 5 ? 232 : 78;
          if (v.x > xMax) v.x = -104;
          if (v.x < -104) v.x = xMax;
        } else {
          v.z += v.laneDir * cruise * dt;
          v.x = v.laneCoord;
          v.heading = v.laneDir > 0 ? 0 : Math.PI;
          if (v.z > 108) v.z = -108;
          if (v.z < -108) v.z = 108;
        }
      } else if (v.occupant === 'police' && this.wantedStars > 0) {
        const dx = this.px - v.x;
        const dz = this.pz - v.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 10) {
          v.heading = Math.atan2(dx, dz);
          const spd = Math.min(20 + this.wantedStars * 2.5, dist * 1.6);
          const res = this.resolveBuildingCollision(v.x + Math.sin(v.heading) * spd * dt, v.z + Math.cos(v.heading) * spd * dt, 1.4);
          if (!isWater2D(res.x, res.z)) { v.x = res.x; v.z = res.z; }
        }
        v.sirenOn = true;
      } else {
        v.speed *= Math.exp(-4 * dt);
      }
    }
  }

  private updatePedsAI(dt: number): void {
    for (let i = this.peds.length - 1; i >= 0; i--) {
      const p = this.peds[i];
      if (p.hp <= 0) {
        this.peds.splice(i, 1);
        continue;
      }
      if (p.stunTimer > 0) { p.stunTimer -= dt; continue; }

      const dx = this.px - p.x;
      const dz = this.pz - p.z;
      const dist = Math.hypot(dx, dz);

      if (p.role === 'enemy' || (p.role === 'police' && this.wantedStars > 0)) {
        if (dist < 42) {
          p.heading = Math.atan2(dx, dz);
          const desired = p.role === 'police' ? 9 : 11;
          if (dist > desired) {
            const spd = p.role === 'police' ? 5.6 : 5.1;
            const res = this.resolveBuildingCollision(p.x + (dx / dist) * spd * dt, p.z + (dz / dist) * spd * dt, 0.45);
            if (!isWater2D(res.x, res.z)) { p.x = res.x; p.z = res.z; p.stride += dt * 7; }
          }
          p.fireCd -= dt;
          if (p.fireCd <= 0 && dist < 28) {
            p.fireCd = p.role === 'police' ? 1.15 : 1.3;
            const spread = (Math.random() - 0.5) * 2.2;
            this.tracers.push({ x1: p.x, z1: p.z, x2: this.px + spread, z2: this.pz + spread, color: p.role === 'police' ? '#38bdf8' : '#fb923c', width: 0.14, life: 0.1, maxLife: 0.1 });
            if (Math.random() < (this.drivingVehicle ? 0.35 : 0.62)) {
              this.damagePlayer(p.role === 'police' ? 6 : 7, p.role === 'police');
            }
          }
          if (p.role === 'police') this.wantedCooldown = 16;
        }
      } else {
        // Civilian wander / flee
        if (p.fleeTimer > 0) {
          p.fleeTimer -= dt;
          const away = Math.atan2(p.x - this.px, p.z - this.pz);
          p.heading = away;
          const res = this.resolveBuildingCollision(p.x + Math.sin(away) * 6.2 * dt, p.z + Math.cos(away) * 6.2 * dt, 0.45);
          if (!isWater2D(res.x, res.z)) { p.x = res.x; p.z = res.z; p.stride += dt * 9; }
        } else {
          p.wanderTimer -= dt;
          if (p.wanderTimer <= 0) {
            p.wanderTimer = 2.5 + Math.random() * 4;
            p.wanderAngle += (Math.random() - 0.5) * 2.2;
          }
          const nx = p.x + Math.sin(p.wanderAngle) * 1.9 * dt;
          const nz = p.z + Math.cos(p.wanderAngle) * 1.9 * dt;
          if (!isWater2D(nx, nz)) {
            const res = this.resolveBuildingCollision(nx, nz, 0.45);
            p.x = res.x; p.z = res.z;
            if (res.hit) p.wanderAngle += Math.PI * 0.7;
          } else {
            p.wanderAngle += Math.PI;
          }
          p.heading = p.wanderAngle;
          p.stride += dt * 3.2;
        }
      }
    }
  }

  private updatePartnerAndK9(dt: number): void {
    if (!this.drivingVehicle && this.partnerMode === 'follow') {
      const dx = this.px - Math.cos(this.pHeading) * 2.4 - this.partnerX;
      const dz = this.pz + Math.sin(this.pHeading) * 2.4 - this.partnerZ;
      const d = Math.hypot(dx, dz);
      if (d > 26) {
        this.partnerX = this.px + 2; this.partnerZ = this.pz + 2;
      } else if (d > 1.2) {
        const spd = d > 6 ? 10 : 6.2;
        this.partnerX += (dx / d) * spd * dt;
        this.partnerZ += (dz / d) * spd * dt;
        this.partnerHeading = Math.atan2(dx, dz);
        this.partnerStride += dt * spd * 1.3;
      }
      this.partnerFireCd -= dt;
      if (this.partnerFireCd <= 0) {
        const tgt = this.findNearestHostile(this.partnerX, this.partnerZ, 24);
        if (tgt) {
          this.partnerFireCd = 0.9;
          this.partnerHeading = Math.atan2(tgt.x - this.partnerX, tgt.z - this.partnerZ);
          this.tracers.push({ x1: this.partnerX, z1: this.partnerZ, x2: tgt.x, z2: tgt.z, color: '#22d3ee', width: 0.14, life: 0.09, maxLife: 0.09 });
          this.damagePed(tgt, 26, false);
        }
      }
    }
    if (this.k9Active && !this.drivingVehicle) {
      const tgt = this.findNearestHostile(this.k9X, this.k9Z, 18);
      const gx = tgt ? tgt.x : this.px - 2.2;
      const gz = tgt ? tgt.z : this.pz + 1.8;
      const dx = gx - this.k9X;
      const dz = gz - this.k9Z;
      const d = Math.hypot(dx, dz);
      if (d > 24) { this.k9X = this.px - 2; this.k9Z = this.pz; }
      else if (d > 0.9) {
        this.k9X += (dx / d) * 10.5 * dt;
        this.k9Z += (dz / d) * 10.5 * dt;
        this.k9Heading = Math.atan2(dx, dz);
      } else if (tgt) {
        this.damagePed(tgt, 45 * dt, false);
      }
    }
  }

  private updateWanted(dt: number): void {
    if (this.wantedStars <= 0) return;
    this.wantedCooldown -= dt;
    if (this.wantedCooldown <= 0) {
      this.wantedStars = Math.max(0, this.wantedStars - 1);
      this.wantedCooldown = 14;
      if (this.wantedStars === 0) {
        this.pushPopup('Wanted Cleared!', 'cyan');
        this.peds = this.peds.filter((p) => p.source !== 'wanted');
        this.vehicles = this.vehicles.filter((v) => !(v.occupant === 'police' && v !== this.drivingVehicle));
      }
    }
    const maxCops = Math.min(8, this.wantedStars + 1);
    const activeCops = this.peds.filter((p) => p.source === 'wanted').length;
    if (activeCops < maxCops && Math.random() < dt * 0.45) {
      const ang = Math.random() * Math.PI * 2;
      const cx = clamp(this.px + Math.cos(ang) * 34, -220, 250);
      const cz = clamp(this.pz + Math.sin(ang) * 34, -190, 190);
      if (!isWater2D(cx, cz)) this.spawnPed('police', cx, cz, 'wanted');
    }
    const maxCars = this.wantedStars >= 2 ? Math.min(3, Math.floor(this.wantedStars / 2)) : 0;
    const activeCars = this.vehicles.filter((v) => v.occupant === 'police').length;
    if (activeCars < maxCars && Math.random() < dt * 0.25) {
      const ang = Math.random() * Math.PI * 2;
      const cx = clamp(this.px + Math.cos(ang) * 44, -210, 240);
      const cz = clamp(this.pz + Math.sin(ang) * 44, -180, 180);
      if (!isWater2D(cx, cz)) {
        const car = this.createVehicle(this.wantedStars >= 4 ? 'scorpio_police' : 'patrol', cx, cz, 0, { isPolice: true });
        car.occupant = 'police';
        car.sirenOn = true;
        this.vehicles.push(car);
      }
    }
  }

  private addWanted(stars: number): void {
    const next = clamp(Math.max(this.wantedStars, stars), 0, 6);
    if (next > this.wantedStars) gameAudio.playPoliceScanner();
    this.wantedStars = next;
    this.wantedCooldown = 18;
  }

  private getActiveWeapon(): WeaponSlotInfo {
    return this.weapons.find((w) => w.id === this.equippedWeapon) ?? this.weapons[0];
  }

  private getWeaponMaxMag(w: WeaponSlotInfo): number {
    return this.weaponMods.extMag && !w.isMelee ? Math.round(w.maxMag * 1.5) : w.maxMag;
  }

  private tryFireWeapon(): void {
    if (this.fireCooldown > 0 || this.reloadTimer > 0) return;
    const w = this.getActiveWeapon();
    if (!w.unlocked) return;
    if (!w.isMelee && w.ammo <= 0) {
      this.reloadWeapon();
      return;
    }

    this.fireCooldown = w.fireRate;
    const fx = Math.sin(this.pHeading);
    const fz = Math.cos(this.pHeading);
    const dmgMul = (this.weaponMods.goldFinish ? 1.15 : 1) * (1 + this.skills.shooting * 0.004);

    if (w.isMelee) {
      this.meleeSwing = 1;
      if (w.id === 'katana') gameAudio.playKatanaSlash();
      else if (w.id === 'chainsaw') gameAudio.playChainsawBuzz();
      else if (w.id === 'bat') gameAudio.playBatHit();
      else gameAudio.playPunch();
      for (const p of [...this.peds]) {
        if (Math.hypot(p.x - this.px, p.z - this.pz) <= w.range + 0.8) {
          this.damagePed(p, w.damage * dmgMul, true);
        }
      }
      return;
    }

    w.ammo = Math.max(0, w.ammo - 1);
    this.careerStats.shotsFired++;
    this.muzzleFlash = 1;

    // Alert nearby civilians to flee
    for (const p of this.peds) {
      if (p.role === 'civ' && Math.hypot(p.x - this.px, p.z - this.pz) < 22) p.fleeTimer = 5;
    }

    if (w.id === 'sticky_c4') {
      this.c4s.push({ x: this.px + fx * 2.5, z: this.pz + fz * 2.5 });
      gameAudio.playC4Beep();
      return;
    }

    if (w.id === 'rpg' || w.id === 'stinger' || w.id === 'grenade' || w.id === 'molotov') {
      gameAudio.playRocketLaunch();
      const tx = this.px + fx * Math.min(w.range, 22);
      const tz = this.pz + fz * Math.min(w.range, 22);
      this.tracers.push({ x1: this.px, z1: this.pz, x2: tx, z2: tz, color: '#fb923c', width: 0.36, life: 0.16, maxLife: 0.16 });
      this.triggerExplosion(tx, tz, w.id === 'molotov' ? 6.5 : 10, w.damage * dmgMul);
      return;
    }

    if (this.weaponMods.suppressor && (w.id === 'pistol' || w.id === 'smg' || w.id === 'rifle')) gameAudio.playGunshot('suppressed');
    else if (w.id === 'taser') gameAudio.playTaser();
    else if (w.id === 'flamethrower') gameAudio.playFlamethrower();
    else if (w.id === 'shotgun' || w.id === 'katta') gameAudio.playGunshot('shotgun');
    else if (w.id === 'sniper') gameAudio.playGunshot('sniper');
    else if (w.id === 'rifle') gameAudio.playGunshot('rifle');
    else if (w.id === 'smg') gameAudio.playGunshot('smg');
    else if (w.id === 'minigun') gameAudio.playGunshot('minigun');
    else gameAudio.playGunshot('pistol');

    const pellets = w.id === 'shotgun' ? 5 : w.id === 'katta' ? 4 : 1;
    const spreadRad = w.id === 'shotgun' ? 0.18 : w.id === 'katta' ? 0.24 : w.id === 'sniper' ? 0.005 : this.weaponMods.redDot ? 0.025 : 0.055;
    for (let k = 0; k < pellets; k++) {
      const ang = this.pHeading + (Math.random() - 0.5) * spreadRad;
      const dx = Math.sin(ang);
      const dz = Math.cos(ang);
      let endX = this.px + dx * w.range;
      let endZ = this.pz + dz * w.range;
      let bestDist = w.range;
      let hitPed: Ped2D | null = null;
      for (const p of this.peds) {
        const px = p.x - this.px;
        const pz = p.z - this.pz;
        const proj = px * dx + pz * dz;
        if (proj > 0 && proj < bestDist) {
          const perp = Math.abs(px * dz - pz * dx);
          if (perp < 1.05) {
            bestDist = proj;
            hitPed = p;
          }
        }
      }
      if (hitPed) {
        endX = hitPed.x;
        endZ = hitPed.z;
        if (w.id === 'taser') hitPed.stunTimer = 3.5;
        this.damagePed(hitPed, (w.damage / pellets) * dmgMul, true);
      }
      this.tracers.push({
        x1: this.px + dx * 0.7,
        z1: this.pz + dz * 0.7,
        x2: endX,
        z2: endZ,
        color: w.id === 'flamethrower' ? '#f97316' : w.id === 'taser' ? '#38bdf8' : w.id === 'sniper' ? '#fde047' : '#fef3c7',
        width: w.id === 'flamethrower' ? 0.55 : w.id === 'sniper' ? 0.22 : 0.14,
        life: 0.08,
        maxLife: 0.08,
      });
    }
    this.shakeMag = Math.max(this.shakeMag, w.id === 'sniper' ? 4 : w.id === 'shotgun' ? 3 : 1.1);
  }

  private triggerExplosion(x: number, z: number, radius: number, damage: number): void {
    gameAudio.playExplosion();
    this.shakeMag = Math.max(this.shakeMag, 12);
    this.particles.push({ x, z, vx: 0, vz: 0, r: radius * 0.75, color: '#fb923c', life: 0.42, maxLife: 0.42, kind: 'ring' });
    this.spawnBurst(x, z, '#facc15', 16, 'fire');
    for (const p of [...this.peds]) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d <= radius) this.damagePed(p, damage * (1 - d / (radius * 1.2)), true);
    }
    this.addWanted(2);
  }

  private damagePed(p: Ped2D, amount: number, byPlayer: boolean): void {
    if (p.hp <= 0) return;
    p.hp -= amount;
    this.spawnBurst(p.x, p.z, '#f43f5e', 4, 'spark');
    if (p.hp <= 0 && byPlayer) {
      this.kills++;
      this.skills.shooting = Math.min(100, this.skills.shooting + 0.5);
      const dropCash = p.role === 'enemy' ? 220 : p.role === 'police' ? 120 : 65;
      this.pickups.push({ x: p.x, z: p.z, kind: 'cash', value: dropCash });
      this.floats.push({ x: p.x, z: p.z - 1, text: 'KO!', color: '#fbbf24', life: 0.9, maxLife: 0.9 });
      if (p.role === 'police') this.addWanted(Math.min(6, this.wantedStars + 1));
      else if (p.role === 'civ') this.addWanted(1);
    }
  }

  private damagePlayer(amount: number, byPolice: boolean): void {
    if (this.outcomeOverlay) return;
    let rem = amount;
    if (this.armor > 0) {
      const absorb = Math.min(this.armor, rem * 0.7);
      this.armor -= absorb;
      rem -= absorb;
    }
    this.health -= rem;
    this.crashFlashAlpha = 0.32;
    if (this.health <= 0) {
      this.health = 0;
      const busted = byPolice && this.wantedStars > 0;
      this.outcomeOverlay = { kind: busted ? 'busted' : 'wasted', subtitle: busted ? 'Police took $250 bail · Released at HQ' : 'Hospital treated you · -$150 bill' };
      this.cash = Math.max(0, this.cash - (busted ? 250 : 150));
      this.outcomeTimer = 2.6;
      gameAudio.playOutcomeSting(busted);
      this.emitHud();
    }
  }

  private findNearestHostile(x: number, z: number, maxRange: number): Ped2D | null {
    let best: Ped2D | null = null;
    let bestD = maxRange;
    for (const p of this.peds) {
      if (p.role !== 'enemy' && !(p.role === 'police' && this.wantedStars > 0)) continue;
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  private updatePickups(): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (Math.hypot(pk.x - this.px, pk.z - this.pz) < (this.drivingVehicle ? 3.2 : 1.9)) {
        if (pk.kind === 'cash') {
          this.cash += pk.value;
          this.careerStats.cashEarned += pk.value;
          this.floats.push({ x: pk.x, z: pk.z - 0.8, text: `+$${pk.value}`, color: '#34d399', life: 1.0, maxLife: 1.0 });
        } else if (pk.kind === 'medkit') {
          this.health = Math.min(this.maxHealth, this.health + pk.value);
        }
        gameAudio.playStashPickup();
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateMissionAndRace(dt: number): void {
    // Story mission
    if (this.activeMission) {
      const m = this.activeMission;
      m.timeLeft -= dt;
      const wp = m.def.waypoints[m.step];
      if (m.spawnedStep !== m.step && wp?.enemyCount) {
        m.spawnedStep = m.step;
        for (let i = 0; i < Math.min(6, wp.enemyCount); i++) {
          const ang = (i * Math.PI * 2) / Math.min(6, wp.enemyCount);
          this.spawnPed('enemy', wp.x + Math.cos(ang) * 5, wp.z + Math.sin(ang) * 5, 'mission');
        }
      }
      const left = this.peds.filter((p) => p.source === 'mission').length;
      if (wp && Math.hypot(this.px - wp.x, this.pz - wp.z) < 7 && left === 0) {
        m.step++;
        gameAudio.playCheckpoint();
        if (m.step >= m.def.waypoints.length) {
          this.completedChapters.add(m.def.chapterNum);
          this.missionMedals[m.def.chapterNum] = m.timeLeft > m.def.timeLimit * 0.4 ? 'gold' : 'silver';
          if (this.missionMedals[m.def.chapterNum] === 'gold') this.careerStats.goldMedals++;
          this.cash += m.def.rewardCash;
          this.careerStats.cashEarned += m.def.rewardCash;
          this.respect += m.def.rewardRespect;
          gameAudio.playMissionComplete();
          this.showBanner('MISSION PASSED', m.def.title, `+$${m.def.rewardCash.toLocaleString()} · +${m.def.rewardRespect} Respect`, 'sunset');
          const wasFinale = m.def.chapterNum === 5;
          this.activeMission = null;
          this.saveCareer();
          if (wasFinale) this.phase = 'finale_choice';
        }
      } else if (m.timeLeft <= 0) {
        this.lastFailedChapterId = m.def.id;
        this.peds = this.peds.filter((p) => p.source !== 'mission');
        this.showBanner('MISSION FAILED', m.def.title, 'Time ran out. Retry anytime from Pause or Phone.', 'alert');
        this.activeMission = null;
      }
    }

    // Side job
    if (this.activeJob) {
      const j = this.activeJob;
      j.timeLeft -= dt;
      if (Math.hypot(this.px - j.targetX, this.pz - j.targetZ) < 6.5) {
        if (j.stage === 'pickup') {
          j.stage = 'dropoff';
          const dest = LANDMARKS_2D[Math.floor(Math.random() * LANDMARKS_2D.length)];
          j.targetX = dest.x;
          j.targetZ = dest.z;
          j.targetLabel = dest.name;
          j.timeLeft += 45;
          gameAudio.playCheckpoint();
          this.pushPopup(`Deliver to ${dest.name}`, 'gold');
        } else {
          this.cash += j.rewardCash;
          this.careerStats.cashEarned += j.rewardCash;
          this.respect += 45;
          gameAudio.playMissionComplete();
          this.pushPopup(`${j.title} +$${j.rewardCash}`, 'cash');
          this.activeJob = null;
        }
      } else if (j.timeLeft <= 0) {
        this.pushPopup('Side Job Expired', 'alert');
        this.activeJob = null;
      }
    }

    // Street / Boat Race
    if (this.activeRace) {
      const r = this.activeRace;
      r.timeLeft -= dt;
      const pts = r.isWater ? WATER_RACE_CHECKPOINTS : RACE_CHECKPOINTS;
      const cp = pts[r.checkpoint];
      if (cp && Math.hypot(this.px - cp.x, this.pz - cp.z) < 8.5) {
        r.checkpoint++;
        r.timeLeft += 14;
        gameAudio.playCheckpoint();
        if (r.checkpoint >= pts.length) {
          const prize = r.isWater ? 4500 : 5000;
          this.cash += prize;
          this.careerStats.cashEarned += prize;
          this.respect += 90;
          this.skills.driving = Math.min(100, this.skills.driving + 5);
          gameAudio.playMissionComplete();
          this.showBanner('1ST PLACE!', r.title, `Won $${prize.toLocaleString()}!`, 'neon');
          this.activeRace = null;
        }
      } else if (r.timeLeft <= 0) {
        this.pushPopup('Race Time Up', 'alert');
        this.activeRace = null;
      }
    }

    // Turf war check
    if (this.activeTurfId) {
      const t = this.turfs.find((z) => z.id === this.activeTurfId);
      const left = this.peds.filter((p) => p.source === 'turf').length;
      if (t) {
        t.enemiesLeft = left;
        if (left === 0) {
          t.captured = true;
          this.activeTurfId = null;
          this.cash += 3500;
          this.respect += 160;
          this.showBanner('TURF CAPTURED', t.name, '+$3,500 · +160 Respect', 'neon');
          this.saveCareer();
        }
      }
    } else if (!this.drivingVehicle) {
      for (const t of this.turfs) {
        if (!t.captured && Math.hypot(this.px - t.x, this.pz - t.z) < t.radius * 0.65) {
          this.activeTurfId = t.id;
          for (let i = 0; i < 4; i++) {
            const ang = (i * Math.PI * 2) / 4;
            this.spawnPed('enemy', t.x + Math.cos(ang) * 9, t.z + Math.sin(ang) * 9, 'turf');
          }
          t.enemiesLeft = 4;
          this.pushPopup(`Turf War: ${t.name}!`, 'alert');
          break;
        }
      }
    }
  }

  private updateFx(dt: number): void {
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].life -= dt;
      if (this.tracers[i].life <= 0) this.tracers.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      this.floats[i].life -= dt;
      this.floats[i].z -= dt * 1.4;
      if (this.floats[i].life <= 0) this.floats.splice(i, 1);
    }
  }

  private spawnBurst(x: number, z: number, color: string, count: number, kind: Particle2D['kind']): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 8;
      this.particles.push({ x, z, vx: Math.cos(a) * spd, vz: Math.sin(a) * spd, r: 0.28 + Math.random() * 0.28, color, life: 0.35 + Math.random() * 0.3, maxLife: 0.65, kind });
    }
  }

  private updateDistrict(): void {
    let best = INDIA_STATES_DATA[8];
    let bestD = Infinity;
    for (const st of INDIA_STATES_DATA) {
      const d = Math.hypot(st.worldX - this.px, st.worldZ - this.pz);
      if (d < bestD) { bestD = d; best = st; }
    }
    if (best.name !== this.district) {
      this.district = best.name;
      this.activeStateId = best.id;
      this.discoveredDistricts.add(best.name);
    }
  }

  private checkAchievements(): void {
    const unlock = (id: string) => {
      const a = this.achievements.find((x) => x.id === id);
      if (a && !a.unlocked) { a.unlocked = true; this.pushPopup(`Badge: ${a.title}`, 'gold'); }
    };
    if (this.kills >= 10) unlock('first_blood');
    if (this.completedChapters.size >= 5) unlock('story_hero');
    if (this.careerStats.goldMedals >= 1) unlock('gold_ace');
    if (this.careerStats.cashEarned >= 100000) unlock('high_roller');
    if (this.careerStats.maxSpeedKmh >= 220) unlock('speed_demon');
    if (this.discoveredDistricts.size >= 6) unlock('explorer');
    if (this.muscle >= 85) unlock('mr_olympia');
    if (this.paintedTags.size >= 6) unlock('tagger_pro');
  }

  // --- Iron Gym 2D Interior ---
  private findNearbyGymMachine() {
    for (const st of GYM_STATIONS) {
      if (Math.hypot(st.localX - this.gymX, st.localZ - this.gymZ) < 2.8) return st;
    }
    return null;
  }

  private updateGym(dt: number): void {
    if (!this.gymWorkingOut) {
      let mx = this.stickX;
      let mz = this.stickY;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) mz -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) mz += 1;
      const len = Math.hypot(mx, mz);
      if (len > 1) { mx /= len; mz /= len; }
      this.gymX = clamp(this.gymX + mx * 6.5 * dt, -14.6, 14.6);
      this.gymZ = clamp(this.gymZ + mz * 6.5 * dt, -10.8, 11.4);
      if (len > 0.1) { this.gymHeading = Math.atan2(mx, mz); this.gymStride += dt * 8; }
      return;
    }
    const st = GYM_STATIONS.find((s) => s.id === this.gymMachineId);
    if (!st) { this.gymWorkingOut = false; return; }
    this.gymTimer += dt;
    if (this.gymMini) {
      const spd = this.gymMini.mode === 'hiit' ? 92 : 62;
      this.gymMini.cursorPct += this.gymMiniDir * spd * dt;
      if (this.gymMini.cursorPct >= 98) { this.gymMini.cursorPct = 98; this.gymMiniDir = -1; }
      if (this.gymMini.cursorPct <= 2) { this.gymMini.cursorPct = 2; this.gymMiniDir = 1; }
      if (this.gymMini.mode === 'yoga') {
        this.gymMini.poseLabel = YOGA_POSE_NAMES[Math.floor(this.gymTimer / 2.8) % YOGA_POSE_NAMES.length];
      }
    }
    if (this.gymTimer >= st.durationSec) {
      const bonus = this.gymMini ? 1 + this.gymMini.hits * 0.12 : 1;
      this.muscle = clamp(this.muscle + st.muscleGain * 0.65 * bonus, 0, 100);
      this.fat = clamp(this.fat - st.fatBurn * 0.65 * bonus, 4, 100);
      this.skills.strength = Math.min(100, this.skills.strength + st.strengthGain);
      this.skills.stamina = Math.min(100, this.skills.stamina + st.staminaSkillGain);
      this.respect += st.respectGain;
      this.fitnessLevel++;
      this.gymSets++;
      this.gymWorkingOut = false;
      this.gymMini = null;
      this.pushPopup(`${st.name} Done! Muscle ${Math.round(this.muscle)}%`, 'gold');
      gameAudio.playCheckpoint();
    }
  }

  public enterGta6Interior(id: Exclude<Gta6InteriorId, null>): void {
    if (id === 'iron_gym') {
      this.drivingVehicle = null;
      this.gymActive = true;
      this.gymX = 0;
      this.gymZ = 9.0;
      this.gymMachineId = null;
      this.gymWorkingOut = false;
      this.gymMini = null;
      this.emitHud();
    } else {
      this.pushPopup('Full 3D interior available in 3D mode', 'cyan');
    }
  }

  public exitGta6Interior(): void {
    this.gymActive = false;
    this.gymWorkingOut = false;
    this.gymMachineId = null;
    this.gymMini = null;
    this.emitHud();
  }

  public startGymExercise(id: GymExerciseId, startSet = true): void {
    const st = GYM_STATIONS.find((s) => s.id === id);
    if (!st) return;
    this.gymMachineId = id;
    this.gymX = st.anchorX;
    this.gymZ = st.anchorZ;
    this.gymHeading = st.anchorHeading;
    if (startSet) {
      this.gymWorkingOut = true;
      this.gymTimer = 0;
      this.gymMini = st.miniGame
        ? {
            mode: st.miniGame,
            cursorPct: 10,
            zoneStartPct: 38,
            zoneEndPct: 62,
            combo: 0,
            hits: 0,
            score: 0,
            energyPct: 100,
            speedKmh: 16,
            inclinePct: 8,
            poseLabel: YOGA_POSE_NAMES[0],
            feedback: null,
            feedbackTone: null,
          }
        : null;
    }
    this.emitHud();
  }

  public triggerGymMiniGamePulse(): void {
    if (!this.gymMini) return;
    const hit = this.gymMini.cursorPct >= this.gymMini.zoneStartPct && this.gymMini.cursorPct <= this.gymMini.zoneEndPct;
    if (hit) {
      this.gymMini.hits++;
      this.gymMini.combo++;
      this.gymMini.score += 100 * this.gymMini.combo;
      this.gymMini.feedback = 'PERFECT!';
      this.gymMini.feedbackTone = 'emerald';
      gameAudio.playDanceBeat(true);
    } else {
      this.gymMini.combo = 0;
      this.gymMini.feedback = 'MISS';
      this.gymMini.feedbackTone = 'rose';
    }
    this.emitHud();
  }

  public stopGymSet(): void {
    this.gymWorkingOut = false;
    this.gymMini = null;
    this.emitHud();
  }

  public exitGymStation(): void {
    const st = GYM_STATIONS.find((s) => s.id === this.gymMachineId);
    if (st) { this.gymX = st.exitX; this.gymZ = st.exitZ; }
    this.gymWorkingOut = false;
    this.gymMachineId = null;
    this.gymMini = null;
    this.emitHud();
  }

  public buyGymProteinShake(): void {
    if (this.cash < 60) return;
    this.cash -= 60;
    this.health = this.maxHealth;
    this.stamina = 100;
    this.muscle = clamp(this.muscle + 4, 0, 100);
    gameAudio.playSipDrink();
    this.pushPopup('Protein Shake +4% Muscle', 'cash');
    this.emitHud();
  }

  // --- Player Interactions & Public Controls ---
  private findNearbyVehicle(): Vehicle2D | null {
    if (this.drivingVehicle) return null;
    let best: Vehicle2D | null = null;
    let bestD = 4.6;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (d < bestD) { bestD = d; best = v; }
    }
    return best;
  }

  private findNearbySpot(): InteractiveSpot | null {
    let best: InteractiveSpot | null = null;
    let bestD = 4.5;
    for (const sp of this.spots) {
      if (sp.kind === 'spray_tag' && this.paintedTags.has(sp.id)) continue;
      const d = Math.hypot(sp.x - this.px, sp.z - this.pz);
      if (d < bestD) { bestD = d; best = sp; }
    }
    return best;
  }

  public toggleEnterExitVehicle(): void {
    if (this.gymActive) return;
    if (this.drivingVehicle) {
      const v = this.drivingVehicle;
      v.occupant = 'none';
      v.speed *= 0.25;
      this.px = v.x - Math.cos(v.heading) * (v.width * 0.8 + 0.9);
      this.pz = v.z + Math.sin(v.heading) * (v.width * 0.8 + 0.9);
      this.drivingVehicle = null;
      gameAudio.playDoorClunk();
      this.emitHud();
      return;
    }
    const near = this.findNearbyVehicle();
    if (!near) return;
    if (near.occupant === 'traffic' || near.occupant === 'police') {
      this.addWanted(near.isPolice ? 2 : 1);
    }
    near.occupant = 'player';
    this.drivingVehicle = near;
    this.px = near.x;
    this.pz = near.z;
    gameAudio.playDoorClunk();
    this.emitHud();
  }

  public interactWithNearbySpot(): void {
    const sp = this.findNearbySpot();
    if (!sp) return;
    if (sp.kind === 'gym') { this.enterGta6Interior('iron_gym'); return; }
    if (sp.kind === 'arms' || sp.kind === 'safehouse' || sp.kind === 'barber' || sp.kind === 'garage' || sp.kind === 'heist' || sp.kind === 'sunshine' || sp.kind === 'casino') {
      this.activeModal = sp.kind;
      this.emitHud();
      return;
    }
    if (sp.kind === 'biome_airport' || sp.kind === 'biome_railway') {
      this.openBharatMap();
      return;
    }
    if (sp.kind === 'pay_n_spray') {
      if (this.cash < sp.cost) { this.pushPopup('Need $200', 'alert'); return; }
      this.cash -= sp.cost;
      if (this.drivingVehicle) {
        this.drivingVehicle.hp = this.drivingVehicle.maxHp;
        this.drivingVehicle.colorIndex = (this.drivingVehicle.colorIndex + 1) % PAINT_PALETTE.length;
        this.drivingVehicle.color = PAINT_PALETTE[this.drivingVehicle.colorIndex];
      }
      this.wantedStars = 0;
      this.peds = this.peds.filter((p) => p.source !== 'wanted');
      gameAudio.playSprayPaint();
      this.pushPopup('Repainted & Wanted Cleared!', 'cyan');
    } else if (sp.kind === 'street_race' || sp.kind === 'boat_race') {
      const isWater = sp.kind === 'boat_race';
      const pts = isWater ? WATER_RACE_CHECKPOINTS : RACE_CHECKPOINTS;
      this.activeRace = { title: isWater ? 'Vice Bay Boat Race' : 'Bharat Grand Prix', checkpoint: 0, totalCheckpoints: pts.length, timeLeft: 32, isWater };
      gameAudio.playMissionStart();
      this.pushPopup(`${this.activeRace.title} Started!`, 'gold');
    } else if (sp.kind === 'atm') {
      if (this.atmCooldownSec > 0) { this.pushPopup(`Wait ${Math.ceil(this.atmCooldownSec)}s`, 'alert'); return; }
      this.atmCooldownSec = 60;
      this.cash += 1500;
      this.careerStats.cashEarned += 1500;
      gameAudio.playCashRegister();
      this.pushPopup('ATM Bonus +$1,500', 'cash');
    } else if (sp.kind === 'spray_tag') {
      this.paintedTags.add(sp.id);
      this.respect += 35;
      this.cash += 250;
      gameAudio.playSprayPaint();
      this.pushPopup(`Tag ${this.paintedTags.size}/${SPRAY_TAG_SPOTS.length}`, 'gold');
    } else {
      if (this.cash < sp.cost) { this.pushPopup(`Need $${sp.cost}`, 'alert'); return; }
      this.cash -= sp.cost;
      this.health = this.maxHealth;
      this.hunger = 100;
      this.stamina = 100;
      this.respect += sp.rewardRespect;
      gameAudio.playSipDrink();
      this.pushPopup(`${sp.name}: Refreshed!`, 'cash');
    }
    this.emitHud();
  }

  public getItem3dIcons(): Record<string, string> {
    if (!this.cachedIcons) this.cachedIcons = render2dItemIcons();
    return this.cachedIcons;
  }

  public switchProtagonist(target?: ProtagonistId): void {
    this.protagonist = target ?? (this.protagonist === 'jason' ? 'lucia' : 'jason');
    this.emitHud();
  }
  public setGameMode(mode: GameMode): void { this.gameMode = mode; this.emitHud(); }
  public setOutfit(outfit: OutfitId): void { this.activeOutfit = { ...this.activeOutfit, [this.protagonist]: outfit }; this.emitHud(); }
  public setHairStyle(hair: HairStyleId): void { this.activeHair = { ...this.activeHair, [this.protagonist]: hair }; this.emitHud(); }
  public toggleSunglasses(): void { this.sunglassesOn = { ...this.sunglassesOn, [this.protagonist]: !this.sunglassesOn[this.protagonist] }; this.emitHud(); }
  public toggleHeistMask(): void { this.maskOn = { ...this.maskOn, [this.protagonist]: !this.maskOn[this.protagonist] }; this.emitHud(); }
  public setBeardStyle(id: BeardStyleId): void { this.beardStyle = { ...this.beardStyle, [this.protagonist]: id }; this.emitHud(); }
  public setTattooStyle(id: TattooId): void { this.tattooStyle = { ...this.tattooStyle, [this.protagonist]: id }; this.emitHud(); }
  public setLobbyStarterVehicle(kind: VehicleKind): void { this.lobbyStarterVehicle = kind; this.emitHud(); }
  public setLobbyVehicleStyle(paintHex: number | null, neonOn: boolean, spoilerOn: boolean): void {
    this.lobbyPaintHex = paintHex; this.lobbyNeonOn = neonOn; this.lobbySpoilerOn = spoilerOn;
  }
  public setLobbyCameraPreset(preset: LobbyCameraPreset): void { this.lobbyPreset = preset; this.lobbyOrbitYaw = 0; this.lobbyOrbitPitch = 0; this.lobbyZoom = 1; }
  public orbitLobbyCamera(dy: number, dp: number): void {
    this.lobbyOrbitYaw = clamp(this.lobbyOrbitYaw + dy, -0.8, 0.8);
    this.lobbyOrbitPitch = clamp(this.lobbyOrbitPitch + dp, -0.35, 0.45);
  }
  public zoomLobbyCamera(delta: number): void { this.lobbyZoom = clamp(this.lobbyZoom - delta * 0.08, 0.72, 1.45); }
  public playLobbyEmote(emote: EmoteId): void {
    this.activeEmote = emote; this.emoteTarget = this.protagonist; this.emoteElapsed = 0;
    if (emote === 'power') gameAudio.playSpecialActivation();
  }
  public setTimeOfDay(tod: TimeOfDay): void {
    this.dayCycleAuto = false;
    this.gameTimeHours = tod === 'dawn' ? 6.2 : tod === 'day' ? 12.5 : tod === 'golden' ? 18.75 : 22.5;
    this.emitHud();
  }
  public setDayCycleAuto(auto: boolean): void { this.dayCycleAuto = auto; this.emitHud(); }
  public setWeather(w: WeatherType): void { this.weather = w; this.emitHud(); }
  public cycleWeather(): void {
    const order: WeatherType[] = ['clear', 'rain', 'storm'];
    this.weather = order[(order.indexOf(this.weather) + 1) % order.length];
    this.emitHud();
  }
  public cycleCameraMode(): void {
    this.cameraMode = CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(this.cameraMode) + 1) % CAMERA_CYCLE.length];
    this.emitHud();
  }
  public cycleRadioStation(): void {
    this.radioStation = RADIO_CYCLE[(RADIO_CYCLE.indexOf(this.radioStation) + 1) % RADIO_CYCLE.length];
    gameAudio.init();
    gameAudio.setRadioStation(this.radioStation);
    this.emitHud();
  }
  public toggleMute(): void { this.muted = !this.muted; gameAudio.setMuted(this.muted); this.emitHud(); }
  public setMasterVolume(vol: number): void { this.masterVolume = clamp(vol, 0, 1); gameAudio.setVolume(this.masterVolume); this.emitHud(); }
  public setAudioMixer(patch: Partial<AudioMixerSettings>): void { this.audioMixer = { ...this.audioMixer, ...patch }; gameAudio.setAudioMixer(patch); this.emitHud(); }
  public setGraphicsQuality(q: GraphicsQuality): void { this.graphicsQuality = q; this.handleResize(); this.emitHud(); }
  public setAnalogStick(x: number, y: number): void { this.stickX = clamp(x, -1, 1); this.stickY = clamp(y, -1, 1); }
  public setVirtualControl(key: 'gas' | 'brake' | 'action', pressed: boolean): void {
    if (key === 'gas') this.vGas = pressed;
    else if (key === 'brake') this.vBrake = pressed;
    else if (key === 'action' && pressed) this.interactWithNearbySpot();
  }
  public setFiring(firing: boolean): void { this.firing = firing; }
  public setNitroControl(pressed: boolean): void { this.nitroActive = pressed; if (pressed && this.drivingVehicle) gameAudio.playNitroWhoosh(); }
  public toggleCrouch(): void { this.isCrouching = !this.isCrouching; this.emitHud(); }
  public togglePartnerMode(): void { this.partnerMode = this.partnerMode === 'follow' ? 'hold' : 'follow'; this.emitHud(); }
  public toggleHudMinimal(): void { this.hudMinimal = !this.hudMinimal; this.emitHud(); }
  public toggleK9Companion(): void {
    this.k9Active = !this.k9Active;
    if (this.k9Active) { this.k9X = this.px - 2; this.k9Z = this.pz + 1.5; gameAudio.playDogBark(); }
    this.emitHud();
  }
  public honkHorn(): void { gameAudio.playHorn(this.drivingVehicle?.kind ?? 'pegassi'); }
  public selectWeapon(id: WeaponId): void {
    const w = this.weapons.find((x) => x.id === id);
    if (w?.unlocked) { this.equippedWeapon = id; this.reloadTimer = 0; this.emitHud(); }
  }
  public cycleWeapon(): void {
    const un = this.weapons.filter((w) => w.unlocked);
    const idx = un.findIndex((w) => w.id === this.equippedWeapon);
    this.equippedWeapon = un[(idx + 1) % un.length].id;
    this.reloadTimer = 0;
    this.emitHud();
  }
  public reloadWeapon(): void {
    const w = this.getActiveWeapon();
    if (w.isMelee || w.ammo >= this.getWeaponMaxMag(w) || w.reserveAmmo <= 0 || this.reloadTimer > 0) return;
    this.reloadTimer = 0.9;
    gameAudio.playReload();
  }
  public useInventoryItem(id: InventoryItemId): void {
    const item = this.inventory.find((i) => i.id === id);
    if (!item || item.count <= 0) return;
    item.count--;
    if (id === 'chai') { this.health = Math.min(this.maxHealth, this.health + 15); this.stamina = Math.min(100, this.stamina + 40); }
    else if (id === 'lassi') { this.health = Math.min(this.maxHealth, this.health + 35); this.stamina = 100; this.hunger = 100; }
    else if (id === 'medkit') this.health = Math.min(this.maxHealth, this.health + 75);
    else if (id === 'vest') this.armor = 100;
    else if (id === 'disguise') this.wantedStars = Math.max(0, this.wantedStars - 2);
    gameAudio.playSipDrink();
    this.emitHud();
  }
  public activateSpecialSkill(): void {
    if (this.specialMeter < 50) return;
    this.specialMeter = 0;
    this.auraTimer = 1.4;
    this.shakeMag = 10;
    gameAudio.playSpecialActivation();
    const col = this.protagonist === 'lucia' ? '#a855f7' : '#f59e0b';
    this.spawnBurst(this.px, this.pz, col, 22, 'spark');
    for (const p of [...this.peds]) {
      const d = Math.hypot(p.x - this.px, p.z - this.pz);
      if (d < 14 && (p.role === 'enemy' || p.role === 'police')) {
        this.damagePed(p, 110, true);
      }
    }
    this.pushPopup('POWER AURA!', 'gold');
    this.emitHud();
  }
  public triggerEmote(emote: EmoteId): void {
    if (emote === 'power') this.activateSpecialSkill();
    else { this.activeEmote = emote; this.emoteElapsed = 0; this.pushPopup(emote.toUpperCase(), 'cyan'); }
  }
  public detonateStickyC4(): void {
    if (this.c4s.length === 0) return;
    const list = [...this.c4s];
    this.c4s = [];
    for (const c of list) this.triggerExplosion(c.x, c.z, 11, 240);
  }
  public closeLifestyleModal(): void { this.activeModal = null; this.emitHud(); }
  public openCasinoModal(): void { this.activeModal = 'casino'; this.emitHud(); }
  public applyCasinoOutcome(netCashDelta: number, respectDelta: number, title: string, subtitle: string): void {
    this.cash = Math.max(0, this.cash + netCashDelta);
    if (netCashDelta > 0) { this.careerStats.cashEarned += netCashDelta; gameAudio.playCasinoWin(); }
    this.respect = Math.max(0, this.respect + respectDelta);
    this.showBanner('CASINO', title, subtitle, netCashDelta >= 0 ? 'sunset' : 'alert');
    this.emitHud();
  }
  public sleepAtSafehouse(): void {
    this.health = this.maxHealth;
    this.stamina = 100;
    this.hunger = 100;
    this.wantedStars = 0;
    this.gameTimeHours = (this.gameTimeHours + 6) % 24;
    this.activeModal = null;
    this.saveCareer();
    this.pushPopup('Rested & Saved', 'cyan');
  }
  public buyWeaponOrAmmo(id: WeaponId): void {
    const w = this.weapons.find((x) => x.id === id);
    if (!w) return;
    const cost = w.unlocked ? 220 : getWeaponCost(id);
    if (this.cash < cost) { this.pushPopup(`Need $${cost}`, 'alert'); return; }
    this.cash -= cost;
    if (!w.unlocked) { w.unlocked = true; w.ammo = this.getWeaponMaxMag(w); w.reserveAmmo = w.maxMag * 4; }
    else { w.reserveAmmo += w.maxMag * 3; }
    this.equippedWeapon = id;
    gameAudio.playCashRegister();
    this.emitHud();
  }
  public buyWeaponAttachment(mod: keyof WeaponAttachmentFlags): void {
    if (this.weaponMods[mod]) return;
    const cost = mod === 'goldFinish' ? 3500 : 1200;
    if (this.cash < cost) { this.pushPopup(`Need $${cost}`, 'alert'); return; }
    this.cash -= cost;
    this.weaponMods = { ...this.weaponMods, [mod]: true };
    gameAudio.playCashRegister();
    this.emitHud();
  }
  public buyGearPack(pack: 'armor' | 'medkit'): void {
    const cost = pack === 'armor' ? 400 : 250;
    if (this.cash < cost) return;
    this.cash -= cost;
    if (pack === 'armor') this.armor = 100;
    else {
      this.health = this.maxHealth;
      const mk = this.inventory.find((i) => i.id === 'medkit');
      if (mk) mk.count++;
    }
    gameAudio.playCashRegister();
    this.emitHud();
  }
  public applyVehicleMod(action: 'color' | 'turbo' | 'neon' | 'spoiler' | 'rim' | 'suspension' | 'tint' | 'horn' | 'truck_art'): void {
    const v = this.drivingVehicle ?? this.vehicles.find((x) => Math.hypot(x.x - this.px, x.z - this.pz) < 12);
    if (!v) { this.pushPopup('Bring a vehicle near garage', 'alert'); return; }
    if (action === 'color') { v.colorIndex = (v.colorIndex + 1) % PAINT_PALETTE.length; v.color = PAINT_PALETTE[v.colorIndex]; }
    else if (action === 'turbo') v.turbo = !v.turbo;
    else if (action === 'neon') v.neon = !v.neon;
    else if (action === 'spoiler') v.spoiler = !v.spoiler;
    else if (action === 'truck_art') v.truckArt = !v.truckArt;
    gameAudio.playSprayPaint();
    this.emitHud();
  }
  public spawnGarageVehicle(kind: VehicleKind): void {
    const sx = this.px + Math.sin(this.pHeading) * 4.5;
    const sz = this.pz + Math.cos(this.pHeading) * 4.5;
    const car = this.createVehicle(kind, sx, sz, this.pHeading);
    this.vehicles.push(car);
    this.activeModal = null;
    this.pushPopup(`Delivered ${car.name}`, 'cyan');
    this.emitHud();
  }
  public spawnSunshineVehicle(kind: VehicleKind): void { this.spawnGarageVehicle(kind); }
  public deliverImportExportVehicle(): void {
    if (!this.drivingVehicle) { this.pushPopup('Drive target car here', 'alert'); return; }
    const k = this.drivingVehicle.kind;
    if (this.importExportTargets.includes(k) && !this.importExportDelivered.includes(k)) {
      this.importExportDelivered.push(k);
      this.cash += 8500;
      this.careerStats.cashEarned += 8500;
      gameAudio.playMissionComplete();
      this.pushPopup('Export Bonus +$8,500', 'cash');
      this.emitHud();
    }
  }
  public startBankHeist(): void {
    if (this.heistCooldownSec > 0) { this.pushPopup(`Cooldown ${Math.ceil(this.heistCooldownSec)}s`, 'alert'); return; }
    this.activeModal = null;
    this.heistCooldownSec = 90;
    const take = 18000;
    this.cash += take;
    this.careerStats.cashEarned += take;
    this.respect += 140;
    this.addWanted(3);
    gameAudio.playExplosion();
    this.showBanner('RBI HEIST', 'Vault Cracked!', `+$${take.toLocaleString()} · Escape the 3-Star police chase!`, 'alert');
    this.emitHud();
  }
  public selectChapterById(id: string): void {
    const def = CHAPTER_MISSIONS.find((c) => c.id === id);
    if (!def) return;
    this.peds = this.peds.filter((p) => p.source !== 'mission');
    this.activeMission = { def, step: 0, timeLeft: def.timeLimit, spawnedStep: -1 };
    gameAudio.playMissionStart();
    this.showBanner(`CHAPTER ${def.chapterNum}`, def.title, def.briefing, 'sunset');
    this.emitHud();
  }
  public retryLastMission(): void {
    if (this.lastFailedChapterId) { this.selectChapterById(this.lastFailedChapterId); this.setPhase('playing'); }
  }
  public startSideJob(kind: SideJobKind): void {
    const spot = LANDMARKS_2D[Math.floor(Math.random() * LANDMARKS_2D.length)];
    const reward = kind === 'highway_cargo' ? 2800 : kind === 'vigilante' ? 2400 : 1400;
    this.activeJob = { kind, title: kind.replace('_', ' ').toUpperCase(), targetLabel: spot.name, targetX: spot.x, targetZ: spot.z, rewardCash: reward, timeLeft: 65, stage: 'pickup' };
    gameAudio.playMissionStart();
    this.pushPopup(`Head to ${spot.name}`, 'gold');
    this.emitHud();
  }
  public buyProperty(id: string): void {
    const p = this.properties.find((x) => x.id === id);
    if (!p || p.owned || this.cash < p.cost) return;
    this.cash -= p.cost;
    p.owned = true;
    this.respect += 120;
    gameAudio.playCashRegister();
    this.pushPopup(`Owned ${p.name}!`, 'gold');
    this.saveCareer();
  }
  public collectEmpireIncome(): void {
    if (this.pendingEmpireCash <= 0) return;
    const amt = Math.round(this.pendingEmpireCash);
    this.cash += amt;
    this.careerStats.cashEarned += amt;
    this.pendingEmpireCash = 0;
    gameAudio.playCashRegister();
    this.pushPopup(`Collected +$${amt.toLocaleString()}`, 'cash');
    this.emitHud();
  }
  public callPhoneContact(contact: 'brian' | 'cal' | 'kallu' | 'verma' | 'squad'): void {
    if (contact === 'verma') { this.wantedStars = 0; this.peds = this.peds.filter((p) => p.source !== 'wanted'); this.pushPopup('Inspector cleared Wanted!', 'cyan'); }
    else if (contact === 'kallu') { this.spawnGarageVehicle('pegassi'); }
    else if (contact === 'cal') { for (const w of this.weapons) if (w.unlocked && !w.isMelee) w.reserveAmmo += w.maxMag * 2; this.pushPopup('Ammo dropped!', 'gold'); }
    else if (contact === 'squad') { this.spawnGarageVehicle('thar_4x4'); }
    else { this.cash += 500; this.pushPopup('Brian wired +$500', 'cash'); }
    this.emitHud();
  }
  public setCustomWaypoint(x: number, z: number): void { this.customWaypoint = { x, z }; this.emitHud(); }
  public clearCustomWaypoint(): void { this.customWaypoint = null; this.emitHud(); }
  public openBharatMap(): void { this.openMapSignal++; this.emitHud(); }
  public fastTravelTo(x: number, z: number, label: string, cost = 0): void {
    if (cost > 0 && this.cash < cost) { this.pushPopup(`Need $${cost}`, 'alert'); return; }
    this.cash -= cost;
    this.gymActive = false;
    this.px = x; this.pz = z;
    if (this.drivingVehicle) { this.drivingVehicle.x = x; this.drivingVehicle.z = z; this.drivingVehicle.speed = 0; }
    this.partnerX = x + 2; this.partnerZ = z + 2;
    this.camX = x; this.camZ = z;
    this.updateDistrict();
    this.showBanner('ARRIVED', label, `Welcome to ${label}`, 'neon');
    this.emitHud();
  }
  public travelToIndiaState(stateId: string): void {
    const info = getStateInfo(stateId);
    const meta = getStateTravelMeta(stateId);
    this.activeBiome = meta.biome;
    this.activeStateId = info.id;
    gameAudio.playAirportChime();
    this.fastTravelTo(info.worldX, info.worldZ, info.name, 0);
  }
  public travelByTrain(stateId: string): void {
    gameAudio.playTrainHorn();
    this.travelToIndiaState(stateId);
  }
  public travelByTransit(stateId: string, _mode: TransitMode): void {
    this.travelToIndiaState(stateId);
  }
  public executeCheatCode(raw: string): void {
    const code = raw.trim().toUpperCase();
    if (code === 'HESOYAM') { this.health = this.maxHealth; this.armor = 100; this.cash += 250000; if (this.drivingVehicle) this.drivingVehicle.hp = this.drivingVehicle.maxHp; }
    else if (code === 'AEZAKMI') { this.wantedStars = 0; this.peds = this.peds.filter((p) => p.source !== 'wanted'); }
    else if (code === 'FULLCLIP') { for (const w of this.weapons) { w.unlocked = true; w.ammo = this.getWeaponMaxMag(w); w.reserveAmmo = 999; } }
    else if (code === 'TURBO') { this.spawnGarageVehicle('fighter_jet'); }
    else if (code === 'PAISA') { this.cash += 100000; }
    else { this.pushPopup(`Unknown cheat: ${code}`, 'alert'); return; }
    gameAudio.playCheatUnlock();
    this.pushPopup(`CHEAT ACTIVATED: ${code}`, 'gold');
    this.emitHud();
  }
  public chooseFinale(id: 'empire' | 'family'): void {
    const ch = FINALE_CHOICES.find((c) => c.id === id) ?? FINALE_CHOICES[0];
    this.selectedEnding = ch;
    if (id === 'empire') this.cash += 250000;
    else { this.wantedStars = 0; this.respect += 1000; }
    this.phase = 'ending';
    this.saveCareer();
  }
  public toggleFestivalMode(): void { this.festivalMode = !this.festivalMode; this.emitHud(); }
  public toggleDiwaliMode(): void { this.diwaliActive = !this.diwaliActive; if (this.diwaliActive) this.setTimeOfDay('night'); this.emitHud(); }
  public toggleHoliMode(): void { this.holiActive = !this.holiActive; this.emitHud(); }
  public launchFireworkNow(): void {
    gameAudio.playFireworkBoom();
    this.spawnBurst(this.px + (Math.random() - 0.5) * 14, this.pz + (Math.random() - 0.5) * 14, '#facc15', 18, 'spark');
  }
  public throwGulalNow(): void {
    this.spawnBurst(this.px + Math.sin(this.pHeading) * 4, this.pz + Math.cos(this.pHeading) * 4, '#ec4899', 16, 'confetti');
  }
  public togglePhotoMode(active: boolean): void { this.photoMode = { ...this.photoMode, active }; this.emitHud(); }
  public updatePhotoMode(patch: Partial<PhotoModeState>): void { this.photoMode = { ...this.photoMode, ...patch }; this.emitHud(); }
  public capturePhotoScreenshot(): string | null {
    try { return this.canvas.toDataURL('image/png'); } catch { return null; }
  }
  public async loadCustomGlbForActive(): Promise<void> {
    this.customMapError = 'Custom 3D .GLB characters require 3D WebGL mode.';
    this.showBanner('2D MODE', '3D WebGL Required', 'Switch to 3D mode in Settings to import custom .GLB models.', 'neon');
    this.emitHud();
  }
  public async loadCustomVehicleForActive(): Promise<void> {
    await this.loadCustomGlbForActive();
  }
  public async loadCustomMap(): Promise<void> {
    this.customMapError = 'Custom 3D maps require 3D WebGL mode (switch in Settings).';
    this.showBanner('2D MODE', '3D WebGL Required', 'Custom 3D maps work in 3D WebGL mode.', 'neon');
    this.emitHud();
  }

  private showBanner(speaker: string, title: string, subtitle: string, tone: 'sunset' | 'neon' | 'alert'): void {
    this.storyBanner = { speaker, title, subtitle, tone, timer: 4.5 };
  }
  private pushPopup(text: string, tone: ActionPopup['tone']): void {
    this.actionPopups = [...this.actionPopups.slice(-3), { id: this.nextPopupId++, text, tone }];
    window.setTimeout(() => {
      this.actionPopups = this.actionPopups.slice(1);
    }, 2600);
  }

  private getTargetMarker(): { x: number; z: number; label: string; color: string } | null {
    if (this.activeRace) {
      const pts = this.activeRace.isWater ? WATER_RACE_CHECKPOINTS : RACE_CHECKPOINTS;
      const cp = pts[this.activeRace.checkpoint];
      if (cp) return { x: cp.x, z: cp.z, label: cp.label, color: '#facc15' };
    }
    if (this.activeMission) {
      const wp = this.activeMission.def.waypoints[this.activeMission.step];
      if (wp) return { x: wp.x, z: wp.z, label: wp.label, color: '#f43f5e' };
    }
    if (this.activeJob) {
      return { x: this.activeJob.targetX, z: this.activeJob.targetZ, label: this.activeJob.targetLabel, color: '#22d3ee' };
    }
    if (this.customWaypoint) {
      return { x: this.customWaypoint.x, z: this.customWaypoint.z, label: 'Waypoint', color: '#a855f7' };
    }
    return null;
  }

  private renderWorld(): void {
    const partnerId: ProtagonistId = this.protagonist === 'jason' ? 'lucia' : 'jason';
    const nearGym = this.gymActive ? this.findNearbyGymMachine() : null;
    const tgt = this.getTargetMarker();
    drawWorld2D(this.ctx, this.viewW, this.viewH, {
      elapsed: this.elapsed,
      camX: this.camX,
      camZ: this.camZ,
      zoom: this.camZoom,
      shakeX: (Math.random() - 0.5) * this.shakeMag,
      shakeY: (Math.random() - 0.5) * this.shakeMag,
      gameTimeHours: this.gameTimeHours,
      weather: this.weather,
      lightningAlpha: this.lightningAlpha,
      biome: this.activeBiome,
      lowQuality: this.graphicsQuality === 'low',
      trainX: this.trainX,
      player: {
        x: this.px,
        z: this.pz,
        heading: this.pHeading,
        protagonist: this.protagonist,
        outfit: this.activeOutfit[this.protagonist],
        hair: this.activeHair[this.protagonist],
        sunglasses: this.sunglassesOn[this.protagonist],
        mask: this.maskOn[this.protagonist],
        stride: this.pStride,
        muscle: this.muscle,
        inVehicle: Boolean(this.drivingVehicle),
        muzzleFlash: this.muzzleFlash,
        auraTimer: this.auraTimer,
        meleeSwing: this.meleeSwing,
        isSwimming: this.isSwimming,
      },
      partner: {
        x: this.partnerX,
        z: this.partnerZ,
        heading: this.partnerHeading,
        protagonist: partnerId,
        outfit: this.activeOutfit[partnerId],
        hair: this.activeHair[partnerId],
        stride: this.partnerStride,
        visible: !this.drivingVehicle,
      },
      k9: { x: this.k9X, z: this.k9Z, heading: this.k9Heading, visible: this.k9Active && !this.drivingVehicle },
      vehicles: this.vehicles,
      peds: this.peds,
      spots: this.spots,
      paintedTags: this.paintedTags,
      tracers: this.tracers,
      particles: this.particles,
      skids: this.skids,
      c4s: this.c4s,
      pickups: this.pickups,
      floats: this.floats,
      targetMarker: tgt,
      secondaryMarker: this.customWaypoint && tgt && (tgt.x !== this.customWaypoint.x || tgt.z !== this.customWaypoint.z) ? { x: this.customWaypoint.x, z: this.customWaypoint.z, color: '#a855f7' } : null,
      aimScreen: this.mouseMovedRecently > 0 ? { x: this.mouseX, y: this.mouseY, hostile: this.aimTargetHostile } : null,
      gymInterior: {
        active: this.gymActive,
        localX: this.gymX,
        localZ: this.gymZ,
        heading: this.gymHeading,
        stride: this.gymStride,
        activeMachineId: this.gymMachineId,
        nearbyMachineId: nearGym?.id ?? null,
        workingOut: this.gymWorkingOut,
      },
    });
  }

  private buildGymHud(): GymHudState | null {
    if (!this.gymActive) return null;
    const near = this.findNearbyGymMachine();
    const act = GYM_STATIONS.find((s) => s.id === this.gymMachineId) ?? null;
    const pct = act && this.gymWorkingOut ? clamp((this.gymTimer / act.durationSec) * 100, 0, 100) : 0;
    return {
      nearbyMachine: near,
      activeMachine: act,
      isWorkingOut: this.gymWorkingOut,
      currentRep: act ? Math.floor((pct / 100) * act.repsTarget) : 0,
      repsTarget: act?.repsTarget ?? 6,
      progressPct: pct,
      musclePct: Math.round(this.muscle),
      fatPct: Math.round(this.fat),
      definitionPct: Math.round(clamp(this.muscle - this.fat * 0.5, 0, 100)),
      physiqueTier: getPhysiqueTier(this.muscle, this.fat),
      pumpActive: this.gymSets > 0,
      setsCompleted: this.gymSets,
      miniGame: this.gymMini ? { ...this.gymMini } : null,
    };
  }

  private emitHud(): void {
    const v = this.drivingVehicle;
    const speedKmh = v ? Math.round(Math.abs(v.speed) * 5.2) : 0;
    const hr = ((this.gameTimeHours % 24) + 24) % 24;
    const timeOfDay: TimeOfDay = hr >= 5 && hr < 8 ? 'dawn' : hr >= 8 && hr < 16.5 ? 'day' : hr >= 16.5 && hr < 19.5 ? 'golden' : 'night';
    const blips: MinimapBlip[] = [];
    for (const veh of this.vehicles) {
      if (veh === v || veh.occupant === 'traffic') continue;
      blips.push({ x: veh.x, z: veh.z, type: veh.isPolice ? 'patrol' : 'vehicle', heading: veh.heading });
    }
    for (const p of this.peds) {
      if (p.role === 'enemy' || (p.role === 'police' && this.wantedStars > 0)) blips.push({ x: p.x, z: p.z, type: p.role === 'police' ? 'patrol' : 'enemy' });
    }
    for (const sp of this.spots) {
      if (sp.kind === 'spray_tag') continue;
      blips.push({ x: sp.x, z: sp.z, type: sp.kind === 'gym' ? 'gym' : sp.kind === 'street_race' || sp.kind === 'boat_race' ? 'race' : 'store' });
    }
    const tgt = this.getTargetMarker();
    if (tgt) blips.push({ x: tgt.x, z: tgt.z, type: this.activeRace ? 'race' : this.activeMission ? 'mission' : this.activeJob ? 'job' : 'waypoint' });

    const nearVeh = this.findNearbyVehicle();
    const nearSpot = this.gymActive ? null : this.findNearbySpot();
    const turf = this.activeTurfId ? this.turfs.find((t) => t.id === this.activeTurfId) : null;

    const snap: HudSnapshot = {
      phase: this.phase,
      protagonist: this.protagonist,
      mode: v ? 'driving' : 'foot',
      isSwimming: this.isSwimming,
      isDiving: false,
      oxygen: 100,
      isRidingFerris: false,
      isParachuting: false,
      parachuteOpen: false,
      isZiplining: false,
      nearbyZiplineLabel: null,
      vehicleName: v?.name ?? null,
      vehicleKind: v?.kind ?? null,
      vehicleHp: v ? Math.round((v.hp / v.maxHp) * 100) : null,
      vehicleFuel: v ? Math.round(v.fuel) : null,
      nitroFuel: Math.round(this.nitroFuel),
      nitroActive: this.nitroActive,
      policeChopperActive: this.wantedStars >= 4,
      activeInterior: null,
      radioStation: this.radioStation,
      speedKmh,
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      armor: Math.round(this.armor),
      hunger: Math.round(this.hunger),
      cash: Math.round(this.cash),
      respect: Math.round(this.respect),
      kills: this.kills,
      fitnessLevel: this.fitnessLevel,
      stamina: Math.round(this.stamina),
      wantedStars: this.wantedStars,
      district: this.district,
      playerX: this.px,
      playerZ: this.pz,
      playerHeading: this.pHeading,
      nearbyVehicleName: nearVeh?.name ?? null,
      nearbySpot: nearSpot,
      equippedWeapon: this.equippedWeapon,
      weapons: this.weapons.map((w) => ({ ...w, maxMag: this.getWeaponMaxMag(w) })),
      reloading: this.reloadTimer > 0,
      inventory: this.inventory.map((i) => ({ ...i })),
      aimTargetHostile: this.aimTargetHostile,
      missionEnemiesLeft: this.peds.filter((p) => p.source === 'mission').length,
      activeOutfit: { ...this.activeOutfit },
      activeHair: { ...this.activeHair },
      sunglassesOn: { ...this.sunglassesOn },
      maskOn: { ...this.maskOn },
      customGlbName: { jason: null, lucia: null },
      customGlbMeta: { jason: null, lucia: null },
      activeJob: this.activeJob ? { ...this.activeJob } : null,
      rampageActive: null,
      activeRace: this.activeRace && !this.activeRace.isWater ? { title: this.activeRace.title, checkpoint: this.activeRace.checkpoint + 1, totalCheckpoints: this.activeRace.totalCheckpoints, timeLeft: this.activeRace.timeLeft, position: 1, totalRacers: 4 } : null,
      vehiclePunctured: false,
      turfs: this.turfs.map((t) => ({ ...t })),
      properties: this.properties.map((p) => ({ ...p })),
      heistCooldownSec: Math.ceil(this.heistCooldownSec),
      activeModal: this.activeModal,
      currentVehicleMod: v ? { colorIndex: v.colorIndex, turbo: v.turbo, neon: v.neon, spoiler: v.spoiler, rimStyle: 'alloy', suspensionMode: 'stock', windowTint: 'smoke', hornStyle: 'stock', truckArt: v.truckArt } : null,
      activeMission: this.activeMission ? { id: this.activeMission.def.id, chapterNum: this.activeMission.def.chapterNum, chapterName: this.activeMission.def.chapterName, title: this.activeMission.def.title, objective: this.activeMission.def.waypoints[this.activeMission.step]?.label ?? 'Complete objective', timeLeft: Math.ceil(this.activeMission.timeLeft), step: this.activeMission.step + 1, totalSteps: this.activeMission.def.waypoints.length, archetype: this.activeMission.def.archetype ?? 'assault' } : null,
      completedChapters: [...this.completedChapters],
      missionMedals: { ...this.missionMedals },
      lastFailedChapterId: this.lastFailedChapterId,
      activeWorldEvent: null,
      damageIndicator: null,
      actionPopups: this.actionPopups,
      hudMinimal: this.hudMinimal,
      discoveredDistricts: [...this.discoveredDistricts],
      totalDistricts: ALL_LEONIDA_DISTRICTS.length,
      specialMeter: Math.round(this.specialMeter),
      specialActive: this.auraTimer > 0,
      skills: { ...this.skills },
      k9Active: this.k9Active,
      activeEmote: this.activeEmote,
      photoMode: { ...this.photoMode },
      careerStats: { ...this.careerStats },
      achievements: this.achievements.map((a) => ({ ...a })),
      audioMixer: { ...this.audioMixer },
      vehicleGear: !v ? 'N' : v.speed < -0.5 ? 'R' : speedKmh < 35 ? '1' : speedKmh < 75 ? '2' : speedKmh < 120 ? '3' : speedKmh < 170 ? '4' : '5',
      vehicleRpm: v ? clamp((speedKmh % 48) / 48, 0.15, 1) : 0,
      storyBanner: this.storyBanner ? { speaker: this.storyBanner.speaker, title: this.storyBanner.title, subtitle: this.storyBanner.subtitle, tone: this.storyBanner.tone } : null,
      stashesCollected: 0,
      totalStashes: 12,
      uniqueStuntsCompleted: 0,
      totalUniqueStunts: 10,
      importExportDelivered: [...this.importExportDelivered],
      importExportTargets: [...this.importExportTargets],
      speedTrapsCleared: 0,
      totalSpeedTraps: 5,
      customWaypoint: this.customWaypoint ? { ...this.customWaypoint } : null,
      blips,
      landmarks: LANDMARKS_2D,
      gameTimeHours: this.gameTimeHours,
      gameTimeFormatted: formatClock(this.gameTimeHours),
      dayCycleAuto: this.dayCycleAuto,
      timeOfDay,
      weather: this.weather,
      weatherAuto: this.weatherAuto,
      cameraMode: this.cameraMode,
      muted: this.muted,
      masterVolume: this.masterVolume,
      graphicsQuality: this.graphicsQuality,
      gameMode: this.gameMode,
      hasSavedCareer: this.hasSavedCareer,
      lobbyStarterVehicle: this.lobbyStarterVehicle,
      isCrouching: this.isCrouching,
      isAiming: this.mouseMovedRecently > 0,
      isSniperScoped: false,
      partnerMode: this.partnerMode,
      weaponMods: { ...this.weaponMods },
      driftCombo: 0,
      workoutActive: this.gymWorkingOut,
      npcChatter: null,
      pendingEmpireCash: Math.round(this.pendingEmpireCash),
      cheatsActive: { superJump: false, lowGravity: false },
      plantedC4Count: this.c4s.length,
      depthMeters: 0,
      followers: 1420 + this.respect * 3,
      socialFeed: [],
      selectedEnding: this.selectedEnding,
      outcomeOverlay: this.outcomeOverlay,
      isRidingMetro: false,
      vehicleSteerAngle: v?.steer ?? 0,
      activeBoxingMatch: null,
      robberyState: null,
      stealthTargetReady: false,
      dualWield: false,
      weaponWheelOpen: false,
      sharpshooterActive: false,
      activeBoatRace: this.activeRace?.isWater ? { checkpoint: this.activeRace.checkpoint + 1, totalCheckpoints: this.activeRace.totalCheckpoints, timeLeft: this.activeRace.timeLeft, prize: 4500 } : null,
      shootingRangeState: null,
      danceMiniGame: null,
      festivalMode: this.festivalMode,
      autoDrs: false,
      squadActive: false,
      railCrossingClosed: false,
      vipSirenOn: false,
      gullyCricketState: null,
      hotwireState: null,
      dhabaShiftState: null,
      rallyTriathlonState: null,
      sniperContractState: null,
      bossAmbushActive: false,
      attachedTrailerName: null,
      nearbyTrailerName: null,
      muscle: Math.round(this.muscle),
      fat: Math.round(this.fat),
      beardStyle: { ...this.beardStyle },
      tattooStyle: { ...this.tattooStyle },
      sprayTagsPainted: this.paintedTags.size,
      totalSprayTags: SPRAY_TAG_SPOTS.length,
      groveHomieCount: 0,
      schoolMedals: { ...this.schoolMedals },
      turfWarState: turf ? { turfName: turf.name, wave: turf.wave ?? 1, maxWaves: turf.maxWaves ?? 1, enemiesLeft: turf.enemiesLeft } : null,
      lowriderBattle: null,
      basketballState: null,
      burglaryState: null,
      schoolState: null,
      airportFlight: null,
      railwayJourney: null,
      funExtras: {
        grappleActive: false,
        grappleCooldown: 0,
        wingsuitActive: false,
        diwaliActive: this.diwaliActive,
        holiActive: this.holiActive,
        activeRide: null,
        activeRideLabel: null,
        balloonActive: false,
        balloonAltM: 0,
        ropewayActive: false,
        nearbyFunPrompt: null,
        playlistCount: 0,
        playlistTrackName: null,
        playlistPlaying: false,
        customGlbScale: { jason: 1, lucia: 1 },
        customGlbArmRelax: { jason: 0, lucia: 0 },
        customVehicleName: null,
        customVehicleKind: null,
        customMap: { ...SHARED_CUSTOM_MAP_HUD, settings: { ...SHARED_CUSTOM_MAP_HUD.settings }, error: this.customMapError },
      },
      activeBiome: this.activeBiome,
      activeStateId: this.activeStateId,
      biomeMission: null,
      isRidingGondola: false,
      openMapSignal: this.openMapSignal,
      isInCover: false,
      isSitting: false,
      isCarryingNpc: false,
      isRefueling: false,
      refuelPct: 0,
      carWashActive: false,
      crashFlashAlpha: this.crashFlashAlpha,
      meleeComboStep: 0,
      nearbyContextPrompt: nearSpot ? `${nearSpot.name} · ${nearSpot.actionLabel}` : nearVeh ? `Press F to drive ${nearVeh.name}` : null,
      turnSignal: 'off',
      seatbeltOn: false,
      isReversing: Boolean(v && v.speed < -0.5),
      isBurnout: false,
      isWheelie: false,
      isStoppie: false,
      lookBehind: false,
      killCamActive: false,
      trunkStash: null,
      gpsRoute: tgt ? [{ x: this.px, z: this.pz }, { x: tgt.x, z: tgt.z }] : [],
      gpsTurnHint: tgt ? `${tgt.label} · ${Math.round(Math.hypot(tgt.x - this.px, tgt.z - this.pz))}m` : null,
      cabRide: null,
      fishingState: null,
      droneState: null,
      baraatNearby: false,
      isBaraatDancing: false,
      echallanFlashAlpha: 0,
      transitJourney: null,
      activeHeist: null,
      gta6: {
        speedLineOpacity: v && speedKmh > 140 ? clamp((speedKmh - 140) / 140, 0, 0.45) : 0,
        voiceMuted: true,
        witness: null,
        canSurrender: false,
        surrenderFine: 0,
        bribeCost: 0,
        roadblockAheadM: null,
        nearbyNpcSocial: null,
        streetEvent: null,
        activeGta6Interior: this.gymActive ? 'iron_gym' : null,
        interiorLabel: this.gymActive ? 'Iron Gym · Bharat Fitness' : null,
        nearbyShowroomCar: null,
        supermartNearCounter: false,
        supermartRobPct: 0,
        supermartRobCooldown: 0,
        penthouseZone: null,
        penthouseTheme: 'Royal Sunset',
        hospitalZone: null,
        policeZone: null,
        gym: this.buildGymHud(),
        salon: null,
        fightClub: null,
        megaGarage: null,
        stadium: null,
        policeTipCooldown: 0,
        releaseFlashAlpha: 0,
        openHeistPlannerSignal: 0,
      },
    };
    this.onHudUpdate(snap);
  }
}

export function create2DEngineHandle(
  container: HTMLElement,
  onHudUpdate: (snap: HudSnapshot) => void,
): LeonidaEngine {
  const instance = new Bharat2DEngine(container, onHudUpdate);
  const noop = () => undefined;
  return new Proxy(instance as unknown as Record<string, unknown>, {
    get(target, prop, receiver) {
      if (prop === 'then') return undefined;
      if (typeof prop === 'string' && prop in target) {
        const val = Reflect.get(target, prop, receiver);
        return typeof val === 'function' ? val.bind(target) : val;
      }
      return typeof prop === 'string' ? noop : undefined;
    },
  }) as unknown as LeonidaEngine;
}
