import { useCallback, useEffect, useRef, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { FinaleModal } from './components/FinaleModal';
import { GameHUD } from './components/GameHUD';
import { RegionalBazaarHUD } from './components/RegionalBazaarHUD';
import { SpacePostcardHUD } from './components/SpacePostcardHUD';
import { BharatProPackHUD } from './components/BharatProPackHUD';
import { BharatEmpireHUD } from './components/BharatEmpireHUD';
import { AsiaGymHUD } from './components/AsiaGymHUD';
import { StoryOverlay } from './components/StoryOverlay';
import { PauseModal } from './components/PauseModal';
import { PHOTO_FILTER_CSS, PhotoModeOverlay } from './components/PhotoModeOverlay';
import type { User } from 'firebase/auth';
import { CloudLeaderboardModal, type CloudModalTab } from './components/CloudLeaderboardModal';
import { CarModGarageModal } from './components/CarModGarageModal';
import { DailyMissionsModal } from './components/DailyMissionsModal';
import { InstallAppBadge } from './components/InstallAppButton';
import type { CarModConfig } from './game/carModGaragePack';
import type { DailyMissionsState } from './game/dailyMissionsPack';
import { StatsModal } from './components/StatsModal';
import { GunWorkbenchModal } from './components/GunWorkbenchModal';
import { TitleScreen } from './components/TitleScreen';
import { ACHIEVEMENTS_CATALOG, ALL_LEONIDA_DISTRICTS } from './game/data';
import { subscribeCloudAuth } from './game/cloudSync';
import type { VisionMode } from './game/bharatActionAndWeatherPack';
import type { LeonidaEngine } from './game/engine';
import { SHARED_CUSTOM_MAP_HUD, type LobbySpawnId } from './game/starterData';
import {
  AirdropKind,
  BeardStyleId,
  CustomMapSettings,
  Gta6InteriorId,
  GymExerciseId,
  HeistApproach,
  HeistCrewSelection,
  HeistTargetId,
  HudSnapshot,
  RideableKind,
  SquadOrderMode,
  TattooId,
  TransitControlAction,
  TransitMode,
  VehicleKind,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  protagonist: 'jason',
  mode: 'foot',
  isSwimming: false,
  isDiving: false,
  oxygen: 100,
  isParachuting: false,
  parachuteOpen: false,
  isRidingFerris: false,
  isZiplining: false,
  nearbyZiplineLabel: null,
  vehicleName: null,
  vehicleKind: null,
  vehicleHp: null,
  vehicleFuel: null,
  vehiclePunctured: false,
  policeChopperActive: false,
  activeInterior: null,
  radioStation: 'off',
  speedKmh: 0,
  health: 100,
  maxHealth: 100,
  armor: 50,
  hunger: 100,
  cash: 4500,
  respect: 150,
  kills: 0,
  fitnessLevel: 1,
  stamina: 100,
  wantedStars: 0,
  district: 'Delhi NCR (India Gate)',
  playerX: 0,
  playerZ: 28,
  playerHeading: 0,
  nearbyVehicleName: null,
  nearbySpot: null,
  equippedWeapon: 'pistol',
  weapons: [],
  reloading: false,
  inventory: [],
  aimTargetHostile: false,
  missionEnemiesLeft: 0,
  activeOutfit: { jason: 'vice', lucia: 'vice' },
  activeHair: { jason: 'default', lucia: 'default' },
  sunglassesOn: { jason: true, lucia: false },
  maskOn: { jason: false, lucia: false },
  customGlbName: { jason: null, lucia: null },
  customGlbMeta: { jason: null, lucia: null },
  activeJob: null,
  rampageActive: null,
  activeRace: null,
  turfs: [],
  properties: [],
  heistCooldownSec: 0,
  activeModal: null,
  currentVehicleMod: null,
  activeMission: null,
  completedChapters: [],
  missionMedals: {},
  lastFailedChapterId: null,
  activeWorldEvent: null,
  damageIndicator: null,
  actionPopups: [],
  hudMinimal: false,
  discoveredDistricts: ['Delhi NCR (India Gate)'],
  totalDistricts: ALL_LEONIDA_DISTRICTS.length,
  specialMeter: 100,
  specialActive: false,
  skills: { stamina: 20, strength: 20, driving: 20, shooting: 20 },
  k9Active: false,
  activeEmote: null,
  photoMode: {
    active: false,
    fov: 52,
    filter: 'normal',
    hideUi: false,
    yaw: 0.5,
    pitch: 0.25,
    heightOffset: 1.4,
    orbitDist: 6.2,
  },
  careerStats: {
    distanceKm: 0,
    cashEarned: 0,
    shotsFired: 0,
    stuntsCleared: 0,
    eventsCleared: 0,
    goldMedals: 0,
    maxSpeedKmh: 0,
  },
  achievements: ACHIEVEMENTS_CATALOG.map((a) => ({ ...a, unlocked: false })),
  audioMixer: { sfx: 1, radio: 0.85, ambience: 0.65, bassBoost: false },
  vehicleGear: 'N',
  vehicleRpm: 0,
  storyBanner: null,
  stashesCollected: 0,
  totalStashes: 12,
  uniqueStuntsCompleted: 0,
  totalUniqueStunts: 10,
  importExportDelivered: [],
  importExportTargets: ['cheetah', 'pegassi', 'convertible', 'truck'],
  speedTrapsCleared: 0,
  totalSpeedTraps: 5,
  customWaypoint: null,
  blips: [],
  landmarks: [],
  gameTimeHours: 18.75,
  gameTimeFormatted: '18:45',
  dayCycleAuto: true,
  weather: 'clear',
  weatherAuto: true,
  timeOfDay: 'golden',
  cameraMode: 'chase',
  muted: false,
  masterVolume: 0.85,
  graphicsQuality: 'ultra_8k',
  gameMode: 'story',
  hasSavedCareer: false,
  lobbyStarterVehicle: 'pegassi',
  isCrouching: false,
  isAiming: false,
  isSniperScoped: false,
  isRedDotAds: false,
  scopeZoom: 4,
  scopeRangeMeters: 0,
  scopeSwayX: 0,
  scopeSwayY: 0,
  scopeRecoil: 0,
  partnerMode: 'follow',
  weaponMods: {
    suppressor: false,
    extMag: false,
    redDot: false,
    goldFinish: false,
  },
  driftCombo: 0,
  workoutActive: false,
  selectedEnding: null,
  nitroFuel: 100,
  nitroActive: false,
  npcChatter: null,
  pendingEmpireCash: 0,
  cheatsActive: {
    superJump: false,
    lowGravity: false,
  },
  plantedC4Count: 0,
  depthMeters: 0,
  followers: 1420,
  socialFeed: [],
  outcomeOverlay: null,
  isRidingMetro: false,
  vehicleSteerAngle: 0,
  activeBoxingMatch: null,
  robberyState: null,
  stealthTargetReady: false,
  dualWield: false,
  weaponWheelOpen: false,
  sharpshooterActive: false,
  activeBoatRace: null,
  shootingRangeState: null,
  danceMiniGame: null,
  festivalMode: false,
  autoDrs: true,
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
  muscle: 35,
  fat: 20,
  beardStyle: { jason: 'stubble', lucia: 'none' },
  tattooStyle: { jason: 'none', lucia: 'none' },
  sprayTagsPainted: 0,
  totalSprayTags: 12,
  groveHomieCount: 0,
  schoolMedals: { driving: null, flight: null },
  turfWarState: null,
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
    diwaliActive: false,
    holiActive: false,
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
    customMap: { ...SHARED_CUSTOM_MAP_HUD, settings: { ...SHARED_CUSTOM_MAP_HUD.settings } },
  },
  activeBiome: 'main',
  activeStateId: 'delhi',
  biomeMission: null,
  isRidingGondola: false,
  openMapSignal: 0,
  isInCover: false,
  isSitting: false,
  isCarryingNpc: false,
  isRefueling: false,
  refuelPct: 0,
  carWashActive: false,
  crashFlashAlpha: 0,
  meleeComboStep: 0,
  nearbyContextPrompt: null,
  turnSignal: 'off',
  seatbeltOn: false,
  isReversing: false,
  isBurnout: false,
  isWheelie: false,
  isStoppie: false,
  lookBehind: false,
  killCamActive: false,
  trunkStash: null,
  gpsRoute: [],
  gpsTurnHint: null,
  cabRide: null,
  fishingState: null,
  droneState: null,
  baraatNearby: false,
  isBaraatDancing: false,
  echallanFlashAlpha: 0,
  transitJourney: null,
  activeHeist: null,
  gta6: {
    speedLineOpacity: 0,
    voiceMuted: false,
    witness: null,
    canSurrender: false,
    surrenderFine: 0,
    bribeCost: 0,
    roadblockAheadM: null,
    nearbyNpcSocial: null,
    streetEvent: null,
    activeGta6Interior: null,
    interiorLabel: null,
    nearbyShowroomCar: null,
    supermartNearCounter: false,
    supermartRobPct: 0,
    supermartRobCooldown: 0,
    penthouseZone: null,
    penthouseTheme: 'Royal Sunset',
    hospitalZone: null,
    policeZone: null,
    gym: null,
    salon: null,
    fightClub: null,
    megaGarage: null,
    stadium: null,
    policeTipCooldown: 0,
    releaseFlashAlpha: 0,
    openHeistPlannerSignal: 0,
  },
  gta6Realism: null,
  nextGenWorld: null,
  bonnieClyde: null,
};

const checkPortraitMobile = () => {
  if (typeof window === 'undefined') return false;
  const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  return isTouch && window.innerHeight > window.innerWidth;
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<LeonidaEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [itemIcons, setItemIcons] = useState<Record<string, string>>({});
  const [webglError, setWebglError] = useState<string | null>(null);
  const pendingLaunchRef = useRef<
    null | { type: 'start'; who?: 'jason' | 'lucia'; spawnId?: LobbySpawnId } | { type: 'continue' }
  >(null);
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(checkPortraitMobile);
  const [portraitDismissed, setPortraitDismissed] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [bazaarOpen, setBazaarOpen] = useState(false);
  const [workbenchOpen, setWorkbenchOpen] = useState(false);
  const [cloudModal, setCloudModal] = useState<{ open: boolean; tab: CloudModalTab }>({
    open: false,
    tab: 'leaderboard',
  });
  const [carModsOpen, setCarModsOpen] = useState(false);
  const [carModCfg, setCarModCfg] = useState<CarModConfig>({
    paintHex: null,
    underglowHex: null,
    rimFinish: 'stock',
    exhaustFlameHex: 0x38bdf8,
    exhaustTone: 'stock',
    rideHeightOffset: 0,
    plateText: 'DL 01 VI 0001',
    plateStyle: 'private',
    livery: 'none',
  });
  const [recState, setRecState] = useState<{ active: boolean; sec: number }>({ active: false, sec: 0 });
  const [dailyOpen, setDailyOpen] = useState(false);
  const [dailyState, setDailyState] = useState<DailyMissionsState | null>(null);
  const [voiceState, setVoiceState] = useState<{ active: boolean; muted: boolean; error: string | null }>({
    active: false,
    muted: false,
    error: null,
  });
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [visionMode, setVisionMode] = useState<VisionMode>('normal');
  const [underwaterFx, setUnderwaterFx] = useState(false);

  const requestLandscapeFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement == null && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked outside user gesture or on iOS WebKit
    }
    try {
      const orientation = screen.orientation as unknown as {
        lock?: (mode: string) => Promise<void>;
      };
      await orientation?.lock?.('landscape');
    } catch {
      // Orientation lock requires fullscreen on Android Chrome and is unsupported on desktop/iOS Safari
    }
  }, []);

  useEffect(() => {
    const onWorkbenchKey = (ev: KeyboardEvent) => {
      if (ev.code === 'KeyG' && ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
        ev.preventDefault();
        setWorkbenchOpen((v) => !v);
      } else if (ev.code === 'Escape') {
        setWorkbenchOpen(false);
      }
    };
    window.addEventListener('keydown', onWorkbenchKey);
    return () => window.removeEventListener('keydown', onWorkbenchKey);
  }, []);

  useEffect(() => {
    const onVision = (ev: Event) => {
      const mode = (ev as CustomEvent<VisionMode>).detail;
      if (mode) setVisionMode(mode);
    };
    const onCycleVision = () => {
      const mode = engineRef.current?.cycleVisionMode?.();
      if (mode) setVisionMode(mode);
    };
    const onUnderwater = (ev: Event) => {
      setUnderwaterFx(Boolean((ev as CustomEvent<boolean>).detail));
    };
    const onOpenCloudModal = (ev: Event) => {
      const tab = (ev as CustomEvent<{ tab?: CloudModalTab }>).detail?.tab ?? 'leaderboard';
      setCloudModal({ open: true, tab });
    };
    const onTeleportStuntPark = () => {
      engineRef.current?.teleportToStuntArena();
    };
    const onStartStreetLeague = (ev: Event) => {
      const mode = (ev as CustomEvent<{ mode?: 'drag' | 'drift' }>).detail?.mode ?? 'drag';
      engineRef.current?.startStreetLeague(mode);
    };
    const onCancelStreetLeague = () => {
      engineRef.current?.cancelStreetLeague();
    };
    const onCinDirector = () => engineRef.current?.toggleDirectorMode();
    const onCinSlowMo = () => engineRef.current?.toggleDirectorSlowMo();
    const onCinNextAngle = () => engineRef.current?.nextDirectorAngle();
    const onCinGrade = () => engineRef.current?.cycleColorGrade();
    const onCinReplay = () => engineRef.current?.startReplay();
    const onCinStopReplay = () => engineRef.current?.stopReplay();
    const onSetSkinFinish = (ev: Event) => {
      const finish = (ev as CustomEvent<{ finish?: 'natural' | 'matte' | 'studio_glow' }>).detail?.finish ?? 'natural';
      engineRef.current?.setSkinFinish(finish);
    };
    const onOpenCarMods = () => {
      const current = engineRef.current?.getActiveCarMod();
      if (current) setCarModCfg(current);
      engineRef.current?.unlockSpatialAudio();
      setCarModsOpen(true);
    };
    const onToggleRecord = () => {
      const started = engineRef.current?.toggleRecordClip(
        (sec) => setRecState({ active: true, sec }),
        () => setRecState({ active: false, sec: 0 }),
      );
      if (!started) setRecState({ active: false, sec: 0 });
    };
    const onOpenDaily = () => {
      const st = engineRef.current?.getDailyMissions();
      if (st) setDailyState(st);
      setDailyOpen(true);
    };
    const onVoiceStatus = (ev: Event) => {
      const detail = (ev as CustomEvent<{ active: boolean; muted: boolean; error: string | null }>).detail;
      if (detail) setVoiceState(detail);
    };
    const onFirstGesture = () => engineRef.current?.unlockSpatialAudio();
    const unsubAuth = subscribeCloudAuth((u) => setCloudUser(u));
    window.addEventListener('bharat:vision_mode', onVision);
    window.addEventListener('bharat:cycle_vision', onCycleVision);
    window.addEventListener('bharat:underwater', onUnderwater);
    window.addEventListener('bharat:open_cloud_modal', onOpenCloudModal);
    window.addEventListener('bharat:teleport_stunt_park', onTeleportStuntPark);
    window.addEventListener('bharat:start_street_league', onStartStreetLeague);
    window.addEventListener('bharat:cancel_street_league', onCancelStreetLeague);
    window.addEventListener('bharat:cinematic_director', onCinDirector);
    window.addEventListener('bharat:cinematic_slowmo', onCinSlowMo);
    window.addEventListener('bharat:cinematic_next_angle', onCinNextAngle);
    window.addEventListener('bharat:cinematic_grade', onCinGrade);
    window.addEventListener('bharat:cinematic_replay', onCinReplay);
    window.addEventListener('bharat:cinematic_stop_replay', onCinStopReplay);
    window.addEventListener('bharat:set_skin_finish', onSetSkinFinish);
    window.addEventListener('bharat:open_car_mods', onOpenCarMods);
    window.addEventListener('bharat:toggle_record_clip', onToggleRecord);
    window.addEventListener('bharat:open_daily_missions', onOpenDaily);
    window.addEventListener('bharat:voice_status', onVoiceStatus);
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    return () => {
      unsubAuth();
      window.removeEventListener('bharat:vision_mode', onVision);
      window.removeEventListener('bharat:cycle_vision', onCycleVision);
      window.removeEventListener('bharat:underwater', onUnderwater);
      window.removeEventListener('bharat:open_cloud_modal', onOpenCloudModal);
      window.removeEventListener('bharat:teleport_stunt_park', onTeleportStuntPark);
      window.removeEventListener('bharat:start_street_league', onStartStreetLeague);
      window.removeEventListener('bharat:cancel_street_league', onCancelStreetLeague);
      window.removeEventListener('bharat:cinematic_director', onCinDirector);
      window.removeEventListener('bharat:cinematic_slowmo', onCinSlowMo);
      window.removeEventListener('bharat:cinematic_next_angle', onCinNextAngle);
      window.removeEventListener('bharat:cinematic_grade', onCinGrade);
      window.removeEventListener('bharat:cinematic_replay', onCinReplay);
      window.removeEventListener('bharat:cinematic_stop_replay', onCinStopReplay);
      window.removeEventListener('bharat:set_skin_finish', onSetSkinFinish);
      window.removeEventListener('bharat:open_car_mods', onOpenCarMods);
      window.removeEventListener('bharat:toggle_record_clip', onToggleRecord);
      window.removeEventListener('bharat:open_daily_missions', onOpenDaily);
      window.removeEventListener('bharat:voice_status', onVoiceStatus);
      window.removeEventListener('pointerdown', onFirstGesture);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const syncOrientation = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const portrait = checkPortraitMobile();
        setIsPortraitMobile(portrait);
        if (!portrait) {
          setPortraitDismissed(false);
        }
      });
    };
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
    };
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    let cancelled = false;
    let created: LeonidaEngine | null = null;
    let bootRaf = 0;
    setWebglError(null);

    const boot = async () => {
      try {
        const { LeonidaEngine: Engine3D } = await import('./game/engine');
        if (cancelled) return;
        created = new Engine3D(
          mount,
          (snapshot) => {
            if (!cancelled) setHud(snapshot);
          },
          () => {
            if (cancelled) return;
            setWebglError('WebGL2 3D context was lost or could not be initialized on this device.');
          },
        );

        if (cancelled) {
          created.dispose();
          return;
        }
        engineRef.current = created;
        setItemIcons(created.getItem3dIcons());
        const pending = pendingLaunchRef.current;
        if (pending) {
          pendingLaunchRef.current = null;
          if (pending.type === 'start') {
            created.startGame(pending.who, pending.spawnId);
          } else {
            created.continueSavedCareer();
          }
        }
      } catch (err) {
        if (cancelled) return;
        setWebglError(
          err instanceof Error ? err.message : 'Unable to initialize 3D WebGL engine.',
        );
      }
    };

    const onIconsBaked = (ev: Event) => {
      if (cancelled) return;
      const detail = (ev as CustomEvent<Record<string, string>>).detail;
      if (detail && typeof detail === 'object') {
        setItemIcons(detail);
      }
    };
    window.addEventListener('bharat:item_icons', onIconsBaked);

    // Yield 1 animation frame so title/portrait UI renders immediately before WebGL scene build
    bootRaf = requestAnimationFrame(() => {
      if (!cancelled) void boot();
    });

    return () => {
      cancelled = true;
      if (bootRaf) cancelAnimationFrame(bootRaf);
      window.removeEventListener('bharat:item_icons', onIconsBaked);
      if (created) {
        created.dispose();
      }
      engineRef.current = null;
    };
  }, []);

  const handleStartGame = (who?: 'jason' | 'lucia', spawnId?: LobbySpawnId) => {
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024) {
      void requestLandscapeFullscreen();
    }
    if (engineRef.current) {
      engineRef.current.startGame(who, spawnId);
    } else {
      pendingLaunchRef.current = { type: 'start', who, spawnId };
    }
  };

  const handleContinueCareer = () => {
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024) {
      void requestLandscapeFullscreen();
    }
    if (engineRef.current) {
      engineRef.current.continueSavedCareer();
    } else {
      pendingLaunchRef.current = { type: 'continue' };
    }
  };

  if (webglError) {
    return (
      <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#0b0e17] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-[#f43f5e]/35 bg-[#111827] p-7 shadow-xl">
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">Bharat VI</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">{webglError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 min-h-[44px] cursor-pointer rounded-xl bg-[#f43f5e] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white active:scale-[0.98]"
          >
            Reload Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-[100dvh] w-screen overflow-hidden bg-[#121524]"
      style={{
        background:
          'radial-gradient(ellipse at 50% 24%, #2d1f36 0%, #171a2b 48%, #0b0e17 100%)',
      }}
    >
      <div
        ref={canvasMountRef}
        className="h-full w-full"
        style={{
          filter: hud.photoMode.active
            ? PHOTO_FILTER_CSS[hud.photoMode.filter]
            : visionMode === 'night_vision'
              ? 'brightness(1.28) contrast(1.22) sepia(0.85) hue-rotate(68deg) saturate(2.15)'
              : visionMode === 'thermal'
                ? 'contrast(1.42) saturate(2.35) hue-rotate(185deg) brightness(1.06)'
                : 'none',
        }}
      />

      {!hud.photoMode.active && visionMode !== 'normal' && (
        <div
          className={`pointer-events-none fixed inset-0 z-10 border-4 ${
            visionMode === 'night_vision'
              ? 'border-emerald-400/35 bg-emerald-950/12'
              : 'border-cyan-400/40 bg-indigo-950/14'
          }`}
        />
      )}

      {!hud.photoMode.active && hud.phase === 'playing' && underwaterFx && (
        <div
          className="pointer-events-none fixed inset-0 z-[5] transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(14,116,144,0.16) 0%, rgba(8,47,73,0.46) 100%)',
          }}
        />
      )}

      {!hud.photoMode.active && hud.phase === 'playing' && hud.health > 0 && hud.health < 35 && (
        <div
          className="pointer-events-none fixed inset-0 z-[5] animate-pulse"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(220,38,38,0) 48%, rgba(185,28,28,0.48) 100%)',
          }}
        />
      )}

      {hud.phase === 'title' && (
        <TitleScreen
          hud={hud}
          itemIcons={itemIcons}
          onStart={handleStartGame}
          onContinueCareer={handleContinueCareer}
          onSelectProtagonist={(who) => engineRef.current?.switchProtagonist(who)}
          onSetGameMode={(mode) => engineRef.current?.setGameMode(mode)}
          onSetOutfit={(outfit) => engineRef.current?.setOutfit(outfit)}
          onSetHairStyle={(hair) => engineRef.current?.setHairStyle(hair)}
          onToggleSunglasses={() => engineRef.current?.toggleSunglasses()}
          onToggleHeistMask={() => engineRef.current?.toggleHeistMask()}
          onSetBeardStyle={(id) => engineRef.current?.setBeardStyle(id)}
          onSetTattooStyle={(id) => engineRef.current?.setTattooStyle(id)}
          onSetStarterVehicle={(kind) => engineRef.current?.setLobbyStarterVehicle(kind)}
          onSetLobbyVehicleStyle={(paintHex, neonOn, spoilerOn) =>
            engineRef.current?.setLobbyVehicleStyle(paintHex, neonOn, spoilerOn)
          }
          onSetTimeOfDay={(tod) => engineRef.current?.setTimeOfDay(tod)}
          onSetWeather={(w) => engineRef.current?.setWeather(w)}
          onSetLobbyCameraPreset={(preset) => engineRef.current?.setLobbyCameraPreset(preset)}
          onOrbitLobbyCamera={(dy, dp) => engineRef.current?.orbitLobbyCamera(dy, dp)}
          onZoomLobbyCamera={(delta) => engineRef.current?.zoomLobbyCamera(delta)}
          onPlayLobbyEmote={(emote) => engineRef.current?.playLobbyEmote(emote)}
          onSetGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onSetMasterVolume={(vol) => engineRef.current?.setMasterVolume(vol)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onUploadGlb={(who, files) => {
            engineRef.current?.switchProtagonist(who);
            void engineRef.current?.loadCustomGlbForActive(files);
          }}
          onUploadCustomMap={(files) => {
            void engineRef.current?.loadCustomMap(files);
          }}
          cloudSignedIn={Boolean(cloudUser)}
          onOpenCloudRanks={(tab) => setCloudModal({ open: true, tab })}
          onSetIntroCoverActive={(active) => engineRef.current?.setIntroCoverActive(active)}
        />
      )}

      {hud.phase === 'playing' && (!hud.spaceState || hud.spaceState.mode === 'none') && (
        <GameHUD
          hud={hud}
          itemIcons={itemIcons}
          onSetTimeOfDay={(tod) => engineRef.current?.setTimeOfDay(tod)}
          onSetDayCycleAuto={(auto) => engineRef.current?.setDayCycleAuto(auto)}
          onCycleWeather={() => engineRef.current?.cycleWeather()}
          onCycleCamera={() => engineRef.current?.cycleCameraMode()}
          onCycleScopeZoom={() => engineRef.current?.cycleScopeZoom()}
          onToggleInteriorCamera={() => engineRef.current?.toggleInteriorCamera()}
          onCycleRadio={() => engineRef.current?.cycleRadioStation()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onSelectChapter={(id) => engineRef.current?.selectChapterById(id)}
          onSwitchProtagonist={(target) => engineRef.current?.switchProtagonist(target)}
          onEnterExitVehicle={() => engineRef.current?.toggleEnterExitVehicle()}
          onInteractSpot={() => engineRef.current?.interactWithNearbySpot()}
          onPause={() => engineRef.current?.setPhase('paused')}
          onAnalogStick={(x, y) => engineRef.current?.setAnalogStick(x, y)}
          onCameraLook={(dy, dp) => engineRef.current?.addCameraOrbit(dy, dp)}
          onVirtualControl={(key, pressed) =>
            engineRef.current?.setVirtualControl(key, pressed)
          }
          onJump={() => engineRef.current?.triggerJump()}
          onHonk={() => engineRef.current?.honkHorn()}
          onSelectWeapon={(id) => engineRef.current?.selectWeapon(id)}
          onCycleWeapon={() => engineRef.current?.cycleWeapon()}
          onFire={(firing) => engineRef.current?.setFiring(firing)}
          onSetAiming={(aiming) => engineRef.current?.setAiming(aiming)}
          onToggleCrouch={() => engineRef.current?.toggleCrouch()}
          onDodgeRoll={() => engineRef.current?.triggerDodgeRoll()}
          onToggleCover={() => engineRef.current?.toggleCover()}
          onPhoneOpenChange={(open) => engineRef.current?.setUsingPhone(open)}
          onTogglePartnerMode={() => engineRef.current?.togglePartnerMode()}
          onReload={() => engineRef.current?.reloadWeapon()}
          onUseItem={(id) => engineRef.current?.useInventoryItem(id)}
          onRequestLandscapeFullscreen={() => {
            void requestLandscapeFullscreen();
          }}
          onCloseLifestyleModal={() => engineRef.current?.closeLifestyleModal()}
          onSleepAtSafehouse={() => engineRef.current?.sleepAtSafehouse()}
          onSetOutfit={(outfit) => engineRef.current?.setOutfit(outfit)}
          onSetHairStyle={(hair) => engineRef.current?.setHairStyle(hair)}
          onToggleSunglasses={() => engineRef.current?.toggleSunglasses()}
          onToggleHeistMask={() => engineRef.current?.toggleHeistMask()}
          onFlightControl={(dir, pressed) => engineRef.current?.setFlightControl(dir, pressed)}
          onApplyVehicleMod={(action) => engineRef.current?.applyVehicleMod(action)}
          onSpawnGarageVehicle={(kind) => engineRef.current?.spawnGarageVehicle(kind)}
          onSpawnSunshineVehicle={(kind) => engineRef.current?.spawnSunshineVehicle(kind)}
          onDeliverImportExport={() => engineRef.current?.deliverImportExportVehicle()}
          onStartBankHeist={() => engineRef.current?.startBankHeist()}
          onBuyWeaponOrAmmo={(id) => engineRef.current?.buyWeaponOrAmmo(id)}
          onBuyWeaponAttachment={(mod) => engineRef.current?.buyWeaponAttachment(mod)}
          onBuyGearPack={(pack) => engineRef.current?.buyGearPack(pack)}
          onStartSideJob={(kind) => engineRef.current?.startSideJob(kind)}
          onBuyProperty={(id) => engineRef.current?.buyProperty(id)}
          onCallPhoneContact={(contact) => engineRef.current?.callPhoneContact(contact)}
          onUploadGlb={(files) => {
            void engineRef.current?.loadCustomGlbForActive(files);
          }}
          onClearGlb={() => engineRef.current?.clearCustomGlbForActive()}
          onFlipGlbFacing={() => engineRef.current?.flipCustomGlbFacing()}
          onApplyGlbTexture={(files) => {
            void engineRef.current?.applyCustomGlbTexture(files);
          }}
          onSetWaypoint={(x, z) => engineRef.current?.setCustomWaypoint(x, z)}
          onClearWaypoint={() => engineRef.current?.clearCustomWaypoint()}
          onNitroControl={(pressed) => engineRef.current?.setNitroControl(pressed)}
          onOpenCasino={() => engineRef.current?.openCasinoModal()}
          onCasinoOutcome={(netCashDelta, respectDelta, title, subtitle) =>
            engineRef.current?.applyCasinoOutcome(netCashDelta, respectDelta, title, subtitle)
          }
          onCollectEmpireCash={() => engineRef.current?.collectEmpireIncome()}
          onExecuteCheat={(code) => engineRef.current?.executeCheatCode(code)}
          onDetonateC4={() => engineRef.current?.detonateStickyC4()}
          onPostSocialReel={() => engineRef.current?.postPlayerSocialReel()}
          onToggleWeaponWheel={(open) => engineRef.current?.setWeaponWheelOpen(open)}
          onToggleDualWield={() => engineRef.current?.toggleDualWield()}
          onTriggerHydraulics={() => engineRef.current?.triggerHydraulics()}
          onDanceInput={(dir) => engineRef.current?.handleDanceInput(dir)}
          onToggleHudMinimal={() => engineRef.current?.toggleHudMinimal()}
          onActivateSpecial={() => engineRef.current?.activateSpecialSkill()}
          onTriggerEmote={(emote) => engineRef.current?.triggerEmote(emote)}
          onToggleK9={() => engineRef.current?.toggleK9Companion()}
          onRetryLastMission={() => engineRef.current?.retryLastMission()}
          onFastTravel={(x, z, label, cost) => engineRef.current?.fastTravelTo(x, z, label, cost)}
          onOpenPhotoMode={() => engineRef.current?.togglePhotoMode(true)}
          onOpenStats={() => setStatsOpen(true)}
          onToggleAutoDrs={() => engineRef.current?.toggleAutoDrs()}
          onToggleFestivalMode={() => engineRef.current?.toggleFestivalMode()}
          onSwingCricketBat={(kind) => engineRef.current?.swingCricketBat(kind)}
          onAdjustCricketAim={(delta) => engineRef.current?.adjustCricketAim(delta)}
          onStopCricket={() => engineRef.current?.stopGullyCricket()}
          onToggleTrailerHitch={() => {
            engineRef.current?.tryToggleTrailerHitch();
          }}
          onHotwireAttempt={() => engineRef.current?.triggerHotwireAttempt()}
          onCancelHotwire={() => engineRef.current?.cancelHotwire()}
          onServeDhabaOrder={(dishId) => engineRef.current?.serveDhabaOrder(dishId)}
          onStartDhabaShift={() => engineRef.current?.startDhabaShift()}
          onStartRallyTriathlon={(kind) => engineRef.current?.startRallyOrTriathlon(kind)}
          onStartSniperContract={() => engineRef.current?.startSniperContract()}
          onTravelToIndiaState={(id, startAtGate) => engineRef.current?.travelToIndiaState(id, startAtGate)}
          onCabToAirportGate={() => engineRef.current?.cabToAirportGate()}
          onSkipAirportFlight={() => engineRef.current?.skipAirportFlight()}
          onCancelAirportFlight={() => engineRef.current?.cancelAirportFlight()}
          onCycleAirportView={() => engineRef.current?.cycleAirportViewMode()}
          onExitParkedPlane={() => engineRef.current?.exitParkedPlane()}
          onAirportControl={(action) => engineRef.current?.triggerAirportControl(action)}
          onToggleVipSiren={() => engineRef.current?.toggleVipSiren()}
          onSetBeardStyle={(id: BeardStyleId) => engineRef.current?.setBeardStyle(id)}
          onSetTattooStyle={(id: TattooId) => engineRef.current?.setTattooStyle(id)}
          onRecruitGroveHomie={() => engineRef.current?.recruitGroveHomie()}
          onLowriderInput={(dir) => engineRef.current?.handleLowriderInput(dir)}
          onShootBasketball={() => engineRef.current?.shootBasketball()}
          onStartSchoolChallenge={(kind) => engineRef.current?.startSchoolChallenge(kind)}
          onCancelSchool={() => engineRef.current?.cancelSchool()}
          onSetTurnSignal={(mode) => engineRef.current?.setTurnSignal(mode)}
          onToggleSeatbelt={() => engineRef.current?.toggleSeatbelt()}
          onLookBehind={(active) => engineRef.current?.setLookBehind(active)}
          onWheelieControl={(pressed) => engineRef.current?.setWheelieControl(pressed)}
          onClaimTrunkItem={(item) => engineRef.current?.claimTrunkItem(item)}
          onCloseTrunk={() => engineRef.current?.closeTrunk()}
          onRefillTrunkStash={() => engineRef.current?.refillTrunkStash()}
          onBookCabRide={(preferAuto) => engineRef.current?.bookCabRide(preferAuto)}
          onToggleCabHurry={() => engineRef.current?.toggleCabHurry()}
          onSkipCabRide={() => engineRef.current?.skipCabRide()}
          onCancelCabRide={() => engineRef.current?.cancelCabRide()}
          onFishingAction={() => engineRef.current?.fishingAction()}
          onCancelFishing={() => engineRef.current?.cancelFishing()}
          onToggleDrone={() => engineRef.current?.toggleDrone()}
          onDroneEmp={() => engineRef.current?.triggerDroneEmp()}
          onSnapDronePhoto={() => engineRef.current?.snapDronePhoto()}
          onCycleDroneVision={() => engineRef.current?.cycleDroneVision()}
          onToggleBulletTime={() => engineRef.current?.toggleBulletTime()}
          onOpenGunWorkbench={() => setWorkbenchOpen(true)}
          onPlayTrailer={() => engineRef.current?.playOpeningTrailer()}
          onToggleFestiveMode={() => engineRef.current?.toggleFestiveMode()}
          onTravelByTrain={(id, startAtStation) =>
            engineRef.current?.travelByTrain(id, startAtStation)
          }
          onAutoToRailwayStation={() => engineRef.current?.autoToRailwayStation()}
          onSkipRailwayJourney={() => engineRef.current?.skipRailwayJourney()}
          onCancelRailwayJourney={() => engineRef.current?.cancelRailwayJourney()}
          onCycleRailwayView={() => engineRef.current?.cycleRailwayViewMode()}
          onExitParkedTrain={() => engineRef.current?.exitParkedTrain()}
          onRailwayControl={(action) => engineRef.current?.triggerRailwayControl(action)}
          onSetCustomGlbScale={(scale) => engineRef.current?.setCustomGlbScale(scale)}
          onSetCustomGlbArmRelax={(offset) => engineRef.current?.setCustomGlbArmRelax(offset)}
          onUploadCustomVehicle={(files) => {
            void engineRef.current?.loadCustomVehicleForActive(files);
          }}
          onFlipCustomVehicleFacing={() => engineRef.current?.flipCustomVehicleFacing()}
          onClearCustomVehicle={() => engineRef.current?.clearCustomVehicleForActive()}
          onUploadCustomMap={(files) => {
            void engineRef.current?.loadCustomMap(files);
          }}
          onUpdateCustomMapSettings={(patch: Partial<CustomMapSettings>) =>
            engineRef.current?.updateCustomMapSettings(patch)
          }
          onTeleportToCustomMap={() => engineRef.current?.teleportToCustomMap()}
          onClearCustomMap={() => engineRef.current?.clearCustomMap()}
          onUploadCustomPlaylist={(files) => {
            void engineRef.current?.uploadCustomPlaylist(files);
          }}
          onTogglePlaylistPlayback={() => engineRef.current?.togglePlaylistPlayback()}
          onNextPlaylistTrack={() => engineRef.current?.nextPlaylistTrack()}
          onPrevPlaylistTrack={() => engineRef.current?.prevPlaylistTrack()}
          onClearCustomPlaylist={() => engineRef.current?.clearCustomPlaylist()}
          onFireGrapple={() => engineRef.current?.fireGrapple()}
          onToggleWingsuit={() => engineRef.current?.toggleWingsuit()}
          onToggleDiwaliMode={() => engineRef.current?.toggleDiwaliMode()}
          onToggleHoliMode={() => engineRef.current?.toggleHoliMode()}
          onLaunchFirework={() => engineRef.current?.launchFireworkNow()}
          onThrowGulal={() => engineRef.current?.throwGulalNow()}
          onSpawnFunRide={(kind: RideableKind) => engineRef.current?.spawnFunRide(kind)}
          onExitFunRide={() => engineRef.current?.exitFunRide()}
          onOpenBharatMap={() => engineRef.current?.openBharatMap()}
          onToggleVoiceMuted={() => engineRef.current?.toggleVoiceMuted()}
          onNpcSocialAction={(action) => engineRef.current?.npcSocialAction(action)}
          onIntimidateWitness={() => engineRef.current?.intimidateWitness()}
          onSurrenderToPolice={() => engineRef.current?.surrenderToPolice()}
          onBribePolice={() => engineRef.current?.bribePolice()}
          onTriggerRandomStreetEvent={() => engineRef.current?.triggerRandomStreetEvent()}
          onInteractStreetEvent={() => engineRef.current?.interactStreetEvent()}
          onEnterGta6Interior={(id: Exclude<Gta6InteriorId, null>) => engineRef.current?.enterGta6Interior(id)}
          onExitGta6Interior={() => engineRef.current?.exitGta6Interior()}
          onShowroomTestDrive={(kind: VehicleKind) => engineRef.current?.showroomTestDrive(kind)}
          onShowroomBuy={(kind: VehicleKind) => engineRef.current?.showroomBuy(kind)}
          onSupermartBuy={(item) => engineRef.current?.supermartBuy(item)}
          onSupermartRob={() => engineRef.current?.supermartRob()}
          onPenthouseAction={(action) => engineRef.current?.penthouseAction(action)}
          onBuyStock={(symbol, qty) => engineRef.current?.buyDalalStock(symbol, qty)}
          onSellStock={(symbol, qty) => engineRef.current?.sellDalalStock(symbol, qty)}
          onStartStockSabotage={(symbol) => engineRef.current?.startStockSabotage(symbol)}
          onLaunchVipMotorcade={() => engineRef.current?.launchVipMotorcade()}
          onTriggerNemesisAmbush={(id) => engineRef.current?.triggerNemesisAmbush(id)}
          onToggleSniperThermal={() => engineRef.current?.toggleSniperThermal()}
          onHospitalAction={(action) => engineRef.current?.hospitalAction(action)}
          onPoliceHqAction={(action) => engineRef.current?.policeHqAction(action)}
          onStartGymExercise={(id: GymExerciseId, startSet?: boolean) =>
            engineRef.current?.startGymExercise(id, startSet)
          }
          onTriggerGymMiniGame={() => engineRef.current?.triggerGymMiniGamePulse()}
          onStopGymSet={() => engineRef.current?.stopGymSet()}
          onExitGymStation={() => engineRef.current?.exitGymStation()}
          onBuyGymShake={() => engineRef.current?.buyGymProteinShake()}
          onSalonAction={(action) => {
            const eng = engineRef.current;
            if (!eng) return;
            if (action === 'barber' || action === 'tattoo') eng.salonSitChair(action);
            else if (action === 'stand') eng.exitSalonChair();
            else if (action === 'hair') eng.salonCycleHair();
            else if (action === 'beard') eng.salonCycleBeard();
            else if (action === 'ink') eng.salonCycleTattoo();
            else eng.salonOpenStudio();
          }}
          onFightClubAction={(action) => {
            const eng = engineRef.current;
            if (!eng) return;
            if (action === 'surface') eng.fightClubToggleSurface();
            else if (action === 'start') eng.fightClubStart(false);
            else if (action === 'next') eng.fightClubStart(true);
            else if (action === 'stop') eng.fightClubStop();
            else eng.fightClubMove(action);
          }}
          onMegaGarageAction={(action, slot) => {
            const eng = engineRef.current;
            if (!eng) return;
            if (action === 'select' && slot !== undefined) eng.megaGarageSelectSlot(slot);
            else if (action === 'paint') eng.megaGaragePaint(slot);
            else if (action === 'swap') eng.megaGarageSwap(slot);
            else if (action === 'drive') eng.megaGarageDriveOut(slot);
            else if (action === 'mod') eng.megaGarageOpenMod();
            else if (action === 'penthouse') eng.enterGta6Interior('penthouse');
          }}
          onStadiumAction={(action) => {
            const eng = engineRef.current;
            if (!eng) return;
            if (action === 'start_football') eng.stadiumStartFootball();
            else if (action === 'stop_football') eng.stadiumStopFootball();
            else if (action === 'shoot_left') eng.stadiumShootPenalty(-1);
            else if (action === 'shoot_center') eng.stadiumShootPenalty(0);
            else if (action === 'shoot_right') eng.stadiumShootPenalty(1);
            else eng.stadiumPlayCricket();
          }}
          onTravelByTransit={(stateId: string, mode: TransitMode, startAtHub?: boolean) =>
            engineRef.current?.travelByTransit(stateId, mode, startAtHub)
          }
          onAutoToTransitHub={() => engineRef.current?.autoToTransitHub()}
          onSkipTransitJourney={() => engineRef.current?.skipTransitJourney()}
          onSkipCutscene={() => engineRef.current?.skipCutscene?.()}
          onResolveTacticalChoice={(pick) => engineRef.current?.resolveTacticalChoice?.(pick)}
          onDismissIncomingCall={() => engineRef.current?.dismissIncomingCall?.()}
          onCancelTransitJourney={() => engineRef.current?.cancelTransitJourney()}
          onCycleTransitView={() => engineRef.current?.cycleTransitViewMode()}
          onTransitControl={(action: TransitControlAction) => engineRef.current?.triggerTransitControl(action)}
          onCycleMetroView={() => engineRef.current?.cycleMetroViewMode()}
          onOpenHeistPlanner={() => engineRef.current?.openHeistPlanner()}
          onStartPlannedHeist={(target: HeistTargetId, approach: HeistApproach, crew: HeistCrewSelection) =>
            engineRef.current?.startPlannedHeist(target, approach, crew)
          }
          onAutoStageHeist={() => engineRef.current?.autoStageHeist()}
          onTriggerHeistBreach={() => engineRef.current?.triggerHeistBreach()}
          onCancelPlannedHeist={() => engineRef.current?.cancelPlannedHeist()}
          onSetSquadOrder={(order: SquadOrderMode) => engineRef.current?.setSquadOrder(order)}
          onCycleCustomAmmo={() => engineRef.current?.cycleCustomAmmo()}
          onRequestAirdrop={(kind?: AirdropKind) => engineRef.current?.requestBlackMarketAirdrop(kind)}
          onTriggerPlateSwap={() => engineRef.current?.triggerPayNSprayPlateSwap()}
          onInteractNightclub={() => engineRef.current?.interactNightclubEmpire()}
          onTriggerClubRaid={() => engineRef.current?.triggerClubRaidTest()}
          onTriggerHarpoon={() => engineRef.current?.triggerUnderwaterHarpoon()}
          onTriggerWingsuitPad={() => engineRef.current?.triggerWingsuitLaunchPad()}
          onShowroomRestockAndPlate={() => engineRef.current?.showroomRestockAndPlate()}
          onCoopMissionSwitch={() => engineRef.current?.triggerCoopMissionSwitch()}
          onTriggerSetPieceAction={() => engineRef.current?.triggerStorySetPieceAction()}
          onSkipVillainIntro={() => engineRef.current?.skipVillainIntro()}
        />
      )}

      <SpacePostcardHUD
        hud={hud}
        onLaunchToSpace={() => (engineRef.current as LeonidaEngine | null)?.launchToSpace?.()}
        onEnterSolarSystem={() => (engineRef.current as LeonidaEngine | null)?.enterSolarSystem?.()}
        onLandOnMoon={() => (engineRef.current as LeonidaEngine | null)?.landOnMoon?.()}
        onFocusBody={(id) => (engineRef.current as LeonidaEngine | null)?.focusSpaceBody?.(id)}
        onPlantFlag={() => (engineRef.current as LeonidaEngine | null)?.plantMoonFlag?.()}
        onReturnToEarth={() => (engineRef.current as LeonidaEngine | null)?.returnFromSpaceToEarth?.()}
        onOrbitSpace={(dx, dy) => (engineRef.current as LeonidaEngine | null)?.orbitSpaceCamera?.(dx, dy)}
        onZoomSpace={(deltaY) => (engineRef.current as LeonidaEngine | null)?.zoomSpaceCamera?.(deltaY)}
        onCycleMusicalHorn={() => (engineRef.current as LeonidaEngine | null)?.cycleMusicalHorn?.()}
        onTakePostcard={() => (engineRef.current as LeonidaEngine | null)?.takeMonumentPostcard?.()}
        onOpenBazaar={() => setBazaarOpen(true)}
      />

      <RegionalBazaarHUD
        hud={hud}
        open={bazaarOpen}
        onClose={() => setBazaarOpen(false)}
        onBuyItem={(itemId) => (engineRef.current as LeonidaEngine | null)?.buyRegionalItem?.(itemId)}
        onUseItem={(itemId) => (engineRef.current as LeonidaEngine | null)?.useRegionalItem?.(itemId)}
        onGoToCity={(x, z, name) => (engineRef.current as LeonidaEngine | null)?.goToStateCity?.(x, z, name)}
        onPinCityGps={(x, z) => engineRef.current?.setCustomWaypoint(x, z)}
      />

      <BharatEmpireHUD
        hud={hud}
        onCollectVault={() => engineRef.current?.collectEmpireIncome()}
        onUpgradeBusiness={(id) => engineRef.current?.upgradeEmpireBusiness(id)}
        onCallSquad={() => engineRef.current?.callEmpireSquad()}
        onStartContract={(kind) => engineRef.current?.startEmpireContract(kind)}
        onTrackConvoy={() => engineRef.current?.trackArmoredConvoy()}
        onLaunchLanterns={() => engineRef.current?.launchSkyLanterns()}
        onSpawnMegaVehicle={(kind) => engineRef.current?.spawnMegaVehicle(kind)}
        onStartBoss={(bossId) => engineRef.current?.startBossArena(bossId)}
        onToggleMonsoon={() => engineRef.current?.toggleMonsoonFlood()}
        onToggleTrunkBass={() => engineRef.current?.toggleTrunkBass()}
        onCycleWrap={() => engineRef.current?.cycleVehicleWrap()}
        onDeployRamp={() => engineRef.current?.deployPortableRamp()}
        onQuickRepairArmor={() => engineRef.current?.quickRepairAndArmor()}
        onLaunchNightLeague={(mode) => engineRef.current?.launchNightLeague(mode)}
        onToggleKabaddi={() => engineRef.current?.toggleKabaddiMatch()}
        onStartCricket={() => engineRef.current?.startStreetCricketQuick()}
        onSpawnToy={(kind) => engineRef.current?.spawnHighTorqueToy(kind)}
      />

      <BharatProPackHUD
        visible={hud.phase === 'playing' && !hud.photoMode.active}
        getEngine={() => engineRef.current}
      />

      <AsiaGymHUD
        visible={hud.phase === 'playing' && !hud.photoMode.active}
        getEngine={() => engineRef.current}
      />

      <StoryOverlay
        visible={hud.phase === 'playing' && !hud.photoMode.active}
        getEngine={() => engineRef.current}
      />

      {hud.photoMode.active && (
        <PhotoModeOverlay
          hud={hud}
          onUpdatePhotoMode={(patch) => engineRef.current?.updatePhotoMode(patch)}
          onCaptureScreenshot={() => engineRef.current?.capturePhotoScreenshot() ?? null}
          onExitPhotoMode={() => engineRef.current?.togglePhotoMode(false)}
        />
      )}

      {hud.phase === 'paused' && !hud.photoMode.active && (
        <PauseModal
          hud={hud}
          onResume={() => engineRef.current?.setPhase('playing')}
          onReturnTitle={() => engineRef.current?.setPhase('title')}
          onSaveGame={() => engineRef.current?.saveCareer()}
          onSetGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onSetMasterVolume={(vol) => engineRef.current?.setMasterVolume(vol)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onSetAudioMixer={(patch) => engineRef.current?.setAudioMixer(patch)}
          onRetryLastMission={() => engineRef.current?.retryLastMission()}
          onOpenPhotoMode={() => engineRef.current?.togglePhotoMode(true)}
          onOpenStats={() => setStatsOpen(true)}
          onToggleAutoDrs={() => engineRef.current?.toggleAutoDrs()}
        />
      )}

      {statsOpen && <StatsModal hud={hud} onClose={() => setStatsOpen(false)} />}

      <CloudLeaderboardModal
        open={cloudModal.open}
        initialTab={cloudModal.tab}
        user={cloudUser}
        stuntState={hud.stuntChampionship}
        multiplayerState={hud.multiplayer ?? null}
        exportSnapshot={() => engineRef.current?.exportCareerSnapshot() ?? null}
        onApplyCloudCareer={(data) => engineRef.current?.applyCloudCareerData(data)}
        onLaunchStunt={(vehicleKind) => engineRef.current?.startStuntChampionship(vehicleKind)}
        onTeleportStuntPark={() => engineRef.current?.teleportToStuntArena()}
        onCreateRoom={(name) => engineRef.current?.createMultiplayerRoom(name)}
        onJoinRoom={(code, name) => engineRef.current?.joinMultiplayerRoom(code, name)}
        onLeaveRoom={() => engineRef.current?.leaveMultiplayerRoom()}
        onSendMultiplayerEvent={(kind) => engineRef.current?.sendMultiplayerEvent(kind)}
        onTeleportToPeer={(peerId) => engineRef.current?.teleportToMultiplayerPeer(peerId)}
        onStartCoopRace={(mode) => {
          setCloudModal((prev) => ({ ...prev, open: false }));
          engineRef.current?.startCoopRace(mode);
        }}
        voiceState={voiceState}
        onToggleVoice={() => void engineRef.current?.toggleVoiceChat()}
        onToggleVoiceMute={() => engineRef.current?.toggleVoiceMute()}
        onClose={() => setCloudModal((prev) => ({ ...prev, open: false }))}
      />

      <CarModGarageModal
        open={carModsOpen}
        vehicleName={hud.vehicleName || 'Drive a vehicle to mod'}
        config={carModCfg}
        onUpdate={(patch) => {
          const next = engineRef.current?.applyCarMod(patch);
          if (next) setCarModCfg(next);
        }}
        onClose={() => setCarModsOpen(false)}
      />

      <DailyMissionsModal
        open={dailyOpen}
        state={dailyState}
        onClaim={(id) => {
          const next = engineRef.current?.claimDailyMission(id);
          if (next) setDailyState(next);
        }}
        onClose={() => setDailyOpen(false)}
      />

      {hud.phase === 'title' && (
        <div className="fixed right-3 top-14 z-20 sm:top-auto sm:bottom-3">
          <InstallAppBadge />
        </div>
      )}

      {recState.active && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('bharat:toggle_record_clip'))}
          className="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-rose-400/70 bg-rose-950/90 px-3.5 py-1.5 font-mono text-xs font-bold text-rose-100 shadow-lg backdrop-blur-sm"
        >
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-400" />
          <span>REC {recState.sec.toFixed(1)}s / 8s · Stop</span>
        </button>
      )}

      {(hud.phase === 'finale_choice' || hud.phase === 'ending') && (
        <FinaleModal
          hud={hud}
          onSelectChoice={(id) => engineRef.current?.chooseFinale(id)}
          onContinueFreeRoam={() => engineRef.current?.setPhase('playing')}
        />
      )}

      <GunWorkbenchModal
        open={workbenchOpen && hud.phase === 'playing'}
        onClose={() => setWorkbenchOpen(false)}
        weapons={hud.weapons}
        equippedWeapon={hud.equippedWeapon}
        weaponMods={hud.weaponMods}
        cash={hud.cash}
        gameMode={hud.gameMode}
        onSelectWeapon={(id) => engineRef.current?.selectWeapon(id)}
        onBuyOrToggleMod={(mod) => engineRef.current?.buyWeaponAttachment(mod)}
      />

      {isPortraitMobile && !portraitDismissed && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0e17]/95 px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#22d3ee]/45 bg-[#111827] text-[#22d3ee] shadow-lg">
            <Smartphone className="h-8 w-8 -rotate-90 transition-transform" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold tracking-wide text-[#f8fafc]">
            Rotate Phone to Landscape
          </h2>
          <p className="mt-2 max-w-xs text-sm text-[#cbd5e1]/85">
            Free Fire style controls and full Vice City wide-view run best in horizontal landscape mode.
          </p>
          <button
            type="button"
            onClick={() => {
              setPortraitDismissed(true);
              void requestLandscapeFullscreen();
            }}
            className="mt-6 min-h-[48px] w-full max-w-xs cursor-pointer rounded-xl bg-[#f43f5e] px-6 py-3 text-sm font-semibold text-white shadow-lg active:scale-[0.98]"
          >
            Switch to Landscape Mode
          </button>
          <button
            type="button"
            onClick={() => setPortraitDismissed(true)}
            className="mt-3 min-h-[44px] px-4 text-xs font-medium text-[#94a3b8] underline underline-offset-4"
          >
            Continue in Portrait
          </button>
        </div>
      )}
    </div>
  );
}
