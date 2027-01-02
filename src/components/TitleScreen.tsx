import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Car,
  ChevronDown,
  Clock,
  CloudLightning,
  CloudRain,
  CloudSun,
  Eye,
  EyeOff,
  Film,
  Glasses,
  Map as MapIcon,
  Maximize2,
  Moon,
  Play,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Trophy,
  Upload,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { BEARD_STYLES, TATTOO_STYLES, VEHICLE_SPECS } from '../game/data';
import {
  DEFAULT_LOBBY_PAINT_HEX,
  LOBBY_PAINT_SWATCHES,
  LOBBY_STARTER_KINDS,
  LobbyCameraPreset,
  LobbySpawnId,
} from '../game/starterData';
import {
  BeardStyleId,
  EmoteId,
  GameMode,
  GraphicsQuality,
  HairStyleId,
  HudSnapshot,
  OutfitId,
  ProtagonistId,
  TattooId,
  TimeOfDay,
  VehicleKind,
  WeatherType,
} from '../game/types';
import { Item3dThumb } from './Item3dThumb';
import { Gta6IntroScreen } from './Gta6IntroScreen';

type LobbyTab = 'play' | 'hero' | 'garage' | 'world' | 'settings';

const SHOWCASE_VIDEO_SRC = '/assets/aistudio/3D_character_game_showcase_video_9e812ed4_5384a77e.mp4';

interface TitleScreenProps {
  hud: HudSnapshot;
  itemIcons?: Record<string, string>;
  onStart: (protagonist: ProtagonistId, spawnId: LobbySpawnId) => void;
  onContinueCareer: () => void;
  onSelectProtagonist: (who: ProtagonistId) => void;
  onSetGameMode: (mode: GameMode) => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onToggleSunglasses: () => void;
  onToggleHeistMask: () => void;
  onSetBeardStyle: (id: BeardStyleId) => void;
  onSetTattooStyle: (id: TattooId) => void;
  onSetStarterVehicle: (kind: VehicleKind) => void;
  onSetLobbyVehicleStyle: (paintHex: number | null, neonOn: boolean, spoilerOn: boolean) => void;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onSetWeather: (weather: WeatherType) => void;
  onSetLobbyCameraPreset: (preset: LobbyCameraPreset) => void;
  onOrbitLobbyCamera: (deltaYaw: number, deltaPitch: number) => void;
  onZoomLobbyCamera: (delta: number) => void;
  onPlayLobbyEmote: (emote: EmoteId) => void;
  onSetGraphicsQuality: (quality: GraphicsQuality) => void;
  onSetMasterVolume: (vol: number) => void;
  onToggleMute: () => void;
  onUploadGlb: (who: ProtagonistId, files: File | File[]) => void;
  onUploadCustomMap: (files: File | File[]) => void;
  cloudSignedIn?: boolean;
  onOpenCloudRanks?: (tab: 'cloud' | 'leaderboard' | 'stunt') => void;
  onSetIntroCoverActive?: (active: boolean) => void;
}

const OUTFITS: Array<{ id: OutfitId; label: string; swatch: string }> = [
  { id: 'vice', label: 'Signature', swatch: '#222730' },
  { id: 'warrior', label: 'Warrior', swatch: '#f59e0b' },
  { id: 'kurta', label: 'Desi', swatch: '#fbbf24' },
  { id: 'tactical', label: 'Ops', swatch: '#334155' },
  { id: 'neon', label: 'Neon', swatch: '#22d3ee' },
];

const HAIRSTYLES: Array<{ id: HairStyleId; label: string; swatch: string }> = [
  { id: 'default', label: 'Natural', swatch: '#3d281b' },
  { id: 'blonde', label: 'Blonde', swatch: '#d4a34a' },
  { id: 'crimson', label: 'Crimson', swatch: '#9f1239' },
  { id: 'fade', label: 'Jet', swatch: '#18181b' },
];

const EMOTES: Array<{ id: EmoteId; label: string }> = [
  { id: 'wave', label: 'Wave' },
  { id: 'celebrate', label: 'Cheer' },
  { id: 'flex', label: 'Flex' },
  { id: 'dance', label: 'Dance' },
  { id: 'power', label: 'Power Aura' },
  { id: 'salute', label: 'Jai Hind' },
];

const RIDE_LABELS: Partial<Record<VehicleKind, string>> = {
  pegassi: 'Pegassi Infernus VI',
  convertible: 'Vice Cabrio',
  cheetah: "Cheetah '86",
  thar_4x4: 'Thar 4x4',
  superbike: 'Superbike',
  bullet_350: 'Bullet 350',
  bmx: 'Hero Cycle',
  rickshaw: 'Desi Auto',
  truck: 'Rancher 4x4',
};

const SPAWN_OPTIONS: Array<{ id: LobbySpawnId; label: string }> = [
  { id: 'ocean_drive', label: 'Ocean Drive' },
  { id: 'central_park', label: 'Central Park' },
  { id: 'starfish', label: 'Starfish Island' },
  { id: 'airfield', label: 'Vice Airfield' },
];

const TIME_OPTIONS: Array<{ id: TimeOfDay; label: string }> = [
  { id: 'golden', label: 'Golden' },
  { id: 'night', label: 'Night' },
  { id: 'dawn', label: 'Dawn' },
  { id: 'day', label: 'Day' },
];

const WEATHER_OPTIONS: Array<{ id: WeatherType; label: string }> = [
  { id: 'clear', label: 'Clear' },
  { id: 'rain', label: 'Rain' },
  { id: 'storm', label: 'Storm' },
];

const TAB_CAMERA_MAP: Record<LobbyTab, LobbyCameraPreset> = {
  play: 'duo',
  hero: 'hero',
  garage: 'ride',
  world: 'wide',
  settings: 'duo',
};

const MENU_TABS: Array<{
  id: LobbyTab;
  num: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'play', num: '1.', label: 'PLAY', icon: Play },
  { id: 'hero', num: '2.', label: 'HERO', icon: User },
  { id: 'garage', num: '3.', label: 'GARAGE', icon: Car },
  { id: 'world', num: '4.', label: 'WORLD', icon: MapIcon },
  { id: 'settings', num: '5.', label: 'SETTINGS', icon: Settings },
];

const MAX_SHOWCASE_SPEED = 88;
const MAX_SHOWCASE_ACCEL = 62;
const MAX_SHOWCASE_TURN = 3.8;

function renderTimeIcon(tod: TimeOfDay, cls = 'h-3.5 w-3.5') {
  if (tod === 'dawn') return <Sunrise className={`${cls} text-[#fdba74]`} />;
  if (tod === 'day') return <Sun className={`${cls} text-[#fde047]`} />;
  if (tod === 'golden') return <Sunset className={`${cls} text-[#f5b851]`} />;
  return <Moon className={`${cls} text-[#93c5fd]`} />;
}

function SpawnPreviewArt({ spawnId }: { spawnId: LobbySpawnId }) {
  if (spawnId === 'central_park') {
    return (
      <svg viewBox="0 0 96 76" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="spParkSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
        </defs>
        <rect width="96" height="76" fill="url(#spParkSky)" />
        <rect x="10" y="24" width="14" height="32" fill="#475569" />
        <rect x="28" y="16" width="18" height="40" fill="#334155" />
        <rect x="52" y="22" width="14" height="34" fill="#475569" />
        <rect x="70" y="28" width="16" height="28" fill="#1e293b" />
        <rect y="50" width="96" height="26" fill="#16a34a" />
        <circle cx="24" cy="52" r="9" fill="#15803d" />
        <circle cx="68" cy="50" r="10" fill="#166534" />
        <path d="M0 70 Q48 56 96 72 L96 76 L0 76 Z" fill="#cbd5e1" opacity="0.8" />
      </svg>
    );
  }
  if (spawnId === 'starfish') {
    return (
      <svg viewBox="0 0 96 76" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="spStarSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>
        </defs>
        <rect width="96" height="76" fill="url(#spStarSky)" />
        <circle cx="72" cy="24" r="11" fill="#fffbeb" opacity="0.9" />
        <rect y="44" width="96" height="32" fill="#0e7490" />
        <path d="M12 52 Q48 34 86 52 Z" fill="#15803d" />
        <rect x="34" y="34" width="28" height="14" rx="1" fill="#fef3c7" />
        <rect x="44" y="28" width="10" height="8" fill="#f59e0b" />
        <rect y="56" width="96" height="4" fill="#fde68a" opacity="0.35" />
      </svg>
    );
  }
  if (spawnId === 'airfield') {
    return (
      <svg viewBox="0 0 96 76" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="spAirSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
        </defs>
        <rect width="96" height="76" fill="url(#spAirSky)" />
        <rect y="44" width="96" height="32" fill="#334155" />
        <polygon points="22,76 44,44 52,44 74,76" fill="#0f172a" />
        <line x1="48" y1="47" x2="48" y2="73" stroke="#facc15" strokeWidth="2" strokeDasharray="4 3" />
        <rect x="10" y="30" width="20" height="14" fill="#64748b" />
        <rect x="68" y="20" width="8" height="24" fill="#94a3b8" />
        <rect x="64" y="18" width="16" height="6" fill="#e2e8f0" />
      </svg>
    );
  }
  // Ocean Drive default (bright turquoise bay + palms + white cruiser, matching reference)
  return (
    <svg viewBox="0 0 96 76" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="spOceanSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="70%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="spOceanSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect width="96" height="76" fill="url(#spOceanSky)" />
      <circle cx="52" cy="19" r="10" fill="#ffffff" opacity="0.88" />
      <ellipse cx="26" cy="24" rx="14" ry="5" fill="#ffffff" opacity="0.72" />
      <ellipse cx="76" cy="20" rx="12" ry="4" fill="#ffffff" opacity="0.65" />
      <rect y="39" width="96" height="37" fill="url(#spOceanSea)" />
      <path d="M0 39 L16 33 L24 39 Z" fill="#0f766e" />
      <path d="M74 39 L86 30 L96 36 L96 39 Z" fill="#0f766e" />
      {/* Coastal cruiser silhouette */}
      <polygon points="18,54 58,54 66,47 22,47" fill="#f8fafc" />
      <rect x="28" y="42" width="18" height="6" rx="1" fill="#e2e8f0" />
      <rect x="33" y="43.5" width="9" height="2.5" fill="#0f172a" />
      <path d="M12 58 Q48 52 84 59" stroke="#e0f2fe" strokeWidth="1.6" fill="none" opacity="0.75" />
      <path d="M62 76 Q74 60 96 63 L96 76 Z" fill="#fde68a" />
    </svg>
  );
}

function BharatWordmark() {
  return (
    <div className="pointer-events-none flex flex-col items-center">
      <svg
        viewBox="0 0 360 72"
        className="h-[34px] w-auto overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.88)] sm:h-[46px] md:h-[52px] [@media(max-height:480px)]:h-[24px]"
        aria-label="BHARAT"
      >
        <defs>
          <linearGradient id="bharatChrome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="42%" stopColor="#edf1f7" />
            <stop offset="68%" stopColor="#b8c1cf" />
            <stop offset="100%" stopColor="#7c8594" />
          </linearGradient>
          <linearGradient id="bharatSaffron" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>
        </defs>
        {/* Main metallic chrome BHARAT title */}
        <text
          x="180"
          y="58"
          textAnchor="middle"
          className="font-display"
          fontSize="66"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="3"
          fill="url(#bharatChrome)"
          stroke="#0f172a"
          strokeWidth="2.4"
          paintOrder="stroke"
        >
          BHARAT
        </text>
        {/* Signature saffron diagonal flash accent across the leading B */}
        <polygon points="32,12 58,12 40,56 26,56" fill="url(#bharatSaffron)" opacity="0.92" />
        <polygon points="24,38 56,28 52,35 22,45" fill="#fde68a" opacity="0.88" />
      </svg>
      <div className="font-display -mt-1 flex items-baseline gap-1 text-[10px] leading-none font-extrabold tracking-[0.14em] text-[#f1f5f9] uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.92)] sm:text-[13px] md:text-[14px] [@media(max-height:480px)]:mt-0 [@media(max-height:480px)]:text-[9.5px]">
        <span>GRAND OPEN-WORLD</span>
        <span className="bg-gradient-to-b from-[#fef08a] via-[#f5b851] to-[#c2781a] bg-clip-text pr-0.5 text-[12px] font-black italic text-transparent sm:text-[15px] md:text-[17px] [@media(max-height:480px)]:text-[11px]">
          VI
        </span>
      </div>
    </div>
  );
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hud,
  itemIcons,
  onStart,
  onContinueCareer,
  onSelectProtagonist,
  onSetGameMode,
  onSetOutfit,
  onSetHairStyle,
  onToggleSunglasses,
  onToggleHeistMask,
  onSetBeardStyle,
  onSetTattooStyle,
  onSetStarterVehicle,
  onSetLobbyVehicleStyle,
  onSetTimeOfDay,
  onSetWeather,
  onSetLobbyCameraPreset,
  onOrbitLobbyCamera,
  onZoomLobbyCamera,
  onPlayLobbyEmote,
  onSetGraphicsQuality,
  onSetMasterVolume,
  onToggleMute,
  onUploadGlb,
  onUploadCustomMap,
  cloudSignedIn,
  onOpenCloudRanks,
  onSetIntroCoverActive,
}) => {
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<LobbyTab>('play');
  const [spawnId, setSpawnId] = useState<LobbySpawnId>('ocean_drive');
  const [cameraPreset, setCameraPreset] = useState<LobbyCameraPreset>('duo');
  const [paintHex, setPaintHex] = useState<number | null>(DEFAULT_LOBBY_PAINT_HEX);
  const [neonOn, setNeonOn] = useState(true);
  const [spoilerOn, setSpoilerOn] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    onSetIntroCoverActive?.(showIntro);
  }, [showIntro, onSetIntroCoverActive]);

  useEffect(() => {
    if (!launching) return;
    const t = window.setTimeout(() => setLaunching(false), 3000);
    return () => window.clearTimeout(t);
  }, [launching]);

  const charFileRef = useRef<HTMLInputElement | null>(null);
  const mapFileRef = useRef<HTMLInputElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = useRef<number | null>(null);

  const selected = hud.protagonist;
  const activeOutfit = hud.activeOutfit[selected];
  const activeHair = hud.activeHair[selected];
  const shadesOn = hud.sunglassesOn[selected];
  const maskOn = hud.maskOn[selected];
  const activeBeard = hud.beardStyle[selected];
  const activeTattoo = hud.tattooStyle[selected];
  const customCharName = hud.customGlbName[selected];
  const customMap = hud.funExtras.customMap;

  const activeRideKind = LOBBY_STARTER_KINDS.includes(hud.lobbyStarterVehicle)
    ? hud.lobbyStarterVehicle
    : 'pegassi';
  const activeRideSpec = VEHICLE_SPECS[activeRideKind] ?? VEHICLE_SPECS.pegassi;
  const activeRideName = RIDE_LABELS[activeRideKind] ?? activeRideSpec.name;
  const speedPct = Math.min(100, Math.round((activeRideSpec.maxSpeed / MAX_SHOWCASE_SPEED) * 100));
  const accelPct = Math.min(100, Math.round((activeRideSpec.acceleration / MAX_SHOWCASE_ACCEL) * 100));
  const handlingPct = Math.min(100, Math.round((activeRideSpec.turnSpeed / MAX_SHOWCASE_TURN) * 100));
  const topKmh = Math.round(activeRideSpec.maxSpeed * 4.4);

  const applyCameraPreset = useCallback(
    (next: LobbyCameraPreset) => {
      setCameraPreset(next);
      onSetLobbyCameraPreset(next);
    },
    [onSetLobbyCameraPreset],
  );

  const handleSelectTab = useCallback(
    (tab: LobbyTab) => {
      setActiveTab(tab);
      applyCameraPreset(TAB_CAMERA_MAP[tab]);
    },
    [applyCameraPreset],
  );

  const handleCycleTime = useCallback(() => {
    const idx = TIME_OPTIONS.findIndex((t) => t.id === hud.timeOfDay);
    const next = TIME_OPTIONS[(idx + 1) % TIME_OPTIONS.length];
    onSetTimeOfDay(next.id);
  }, [hud.timeOfDay, onSetTimeOfDay]);

  const handleToggleRain = useCallback(() => {
    onSetWeather(hud.weather === 'clear' ? 'rain' : hud.weather === 'rain' ? 'storm' : 'clear');
  }, [hud.weather, onSetWeather]);

  const handleSetClearSun = useCallback(() => {
    if (hud.weather !== 'clear') {
      onSetWeather('clear');
    } else {
      onSetTimeOfDay(hud.timeOfDay === 'golden' ? 'day' : 'golden');
    }
  }, [hud.timeOfDay, hud.weather, onSetTimeOfDay, onSetWeather]);

  const handleCycleSpawn = useCallback(() => {
    const ids: LobbySpawnId[] = SPAWN_OPTIONS.map((s) => s.id);
    if (customMap.active) ids.push('custom_map');
    const idx = ids.indexOf(spawnId);
    setSpawnId(ids[(idx + 1) % ids.length]);
  }, [customMap.active, spawnId]);

  const updateVehicleStyle = useCallback(
    (nextPaint: number | null, nextNeon: boolean, nextSpoiler: boolean) => {
      setPaintHex(nextPaint);
      setNeonOn(nextNeon);
      setSpoilerOn(nextSpoiler);
      onSetLobbyVehicleStyle(nextPaint, nextNeon, nextSpoiler);
    },
    [onSetLobbyVehicleStyle],
  );

  const handleActivateWarrior = useCallback(() => {
    setVideoOpen(false);
    setActiveTab('hero');
    applyCameraPreset('hero');
    onSetOutfit('warrior');
    onPlayLobbyEmote('power');
  }, [applyCameraPreset, onPlayLobbyEmote, onSetOutfit]);

  useEffect(() => {
    if (showIntro) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Escape' && videoOpen) {
        setVideoOpen(false);
      } else if (e.code === 'KeyH') {
        setUiHidden((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [videoOpen, showIntro]);

  // Direct pointer drag-to-orbit & two-finger pinch zoom on open 3D terrace
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchDistRef.current !== null) {
        onZoomLobbyCamera((pinchDistRef.current - dist) * 0.025);
      }
      pinchDistRef.current = dist;
      return;
    }

    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      onOrbitLobbyCamera(-dx * 0.0072, dy * 0.0044);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchDistRef.current = null;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    onZoomLobbyCamera(e.deltaY * 0.0042);
  };

  const handleCharFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) onUploadGlb(selected, list);
    e.target.value = '';
  };

  const handleMapFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) onUploadCustomMap(list);
    e.target.value = '';
  };

  const activeSpawnLabel =
    spawnId === 'custom_map'
      ? customMap.fileName || 'Custom Map'
      : SPAWN_OPTIONS.find((s) => s.id === spawnId)?.label ?? 'Ocean Drive';
  const weatherLabel = WEATHER_OPTIONS.find((w) => w.id === hud.weather)?.label ?? 'Clear';

  const handleLaunchPlay = useCallback(() => {
    if (launching) return;
    setLaunching(true);
    onSetIntroCoverActive?.(false);
    onStart(selected, spawnId);
  }, [launching, onSetIntroCoverActive, onStart, selected, spawnId]);

  const handleLaunchContinue = useCallback(() => {
    if (launching || !hud.hasSavedCareer) return;
    setLaunching(true);
    onSetIntroCoverActive?.(false);
    onContinueCareer();
  }, [hud.hasSavedCareer, launching, onContinueCareer, onSetIntroCoverActive]);

  if (showIntro) {
    return (
      <Gta6IntroScreen
        worldLoadPct={hud.worldLoadPct ?? 100}
        hasCareerSave={hud.hasSavedCareer}
        muted={hud.muted}
        onToggleMute={onToggleMute}
        onPlay={handleLaunchPlay}
        onContinue={handleLaunchContinue}
        onOpenLobby={() => {
          onSetIntroCoverActive?.(false);
          setShowIntro(false);
        }}
      />
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none">
      {/* Hidden file pickers for custom 3D hero & map */}
      <input
        ref={charFileRef}
        type="file"
        multiple
        accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
        onChange={handleCharFile}
        className="hidden"
      />
      <input
        ref={mapFileRef}
        type="file"
        multiple
        accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
        onChange={handleMapFile}
        className="hidden"
      />

      {/* Full-bleed interactive drag-to-orbit & pinch-zoom backdrop */}
      <div
        role="presentation"
        aria-label="Drag to orbit lobby camera"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className="pointer-events-auto absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Hide-UI restore button */}
      {uiHidden && (
        <button
          type="button"
          onClick={() => setUiHidden(false)}
          className="pointer-events-auto absolute right-4 bottom-[max(0.85rem,env(safe-area-inset-bottom))] flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md border border-[#f5b851]/55 bg-[#14181f]/86 px-3.5 text-xs font-semibold whitespace-nowrap text-[#f8fafc] shadow-lg transition-colors hover:border-[#f5b851] active:scale-[0.97]"
        >
          <Eye className="h-4 w-4 text-[#f5b851]" />
          <span>Show Lobby</span>
        </button>
      )}

      {/* Top-left Camera Preset Card */}
      {!uiHidden && (
        <aside className="pointer-events-auto absolute top-[max(0.5rem,env(safe-area-inset-top))] left-[max(0.6rem,env(safe-area-inset-left))] w-[132px] rounded-md border border-white/18 bg-[#1c2026]/82 px-2.5 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.42)] sm:top-[max(1rem,env(safe-area-inset-top))] sm:left-5 sm:w-[164px] sm:px-3 sm:py-2.5 [@media(max-height:480px)]:top-2 [@media(max-height:480px)]:w-[126px] [@media(max-height:480px)]:py-1.5">
          <label
            htmlFor="lobby-camera-preset"
            className="block text-[8px] font-bold tracking-[0.14em] text-white/68 uppercase sm:text-[9px]"
          >
            CAMERA PRESET:
          </label>
          <div className="relative mt-0.5 flex items-center border-b border-white/14 pb-1 sm:mt-1 sm:pb-1.5">
            <select
              id="lobby-camera-preset"
              value={cameraPreset}
              onChange={(e) => applyCameraPreset(e.target.value as LobbyCameraPreset)}
              className="w-full cursor-pointer appearance-none bg-transparent pr-5 text-xs font-semibold text-white outline-none sm:text-[13px]"
            >
              <option value="duo" className="bg-[#14181f] text-white">
                Duo
              </option>
              <option value="hero" className="bg-[#14181f] text-white">
                Hero
              </option>
              <option value="ride" className="bg-[#14181f] text-white">
                Ride
              </option>
              <option value="wide" className="bg-[#14181f] text-white">
                Wide
              </option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-white/75" />
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1 sm:mt-2">
            {(
              [
                { id: 'hero', label: 'Hero', icon: User },
                { id: 'ride', label: 'Ride', icon: Car },
                { id: 'wide', label: 'Wide', icon: Maximize2 },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = cameraPreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyCameraPreset(id)}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded py-1 transition-colors active:scale-[0.96] ${
                    active
                      ? 'bg-[#f5b851]/20 text-[#f5b851]'
                      : 'text-white/82 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="text-[9px] leading-none font-medium sm:text-[10px]">{label}</span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Top-right Atmosphere & Utility Icon Strip */}
      {!uiHidden && (
        <div className="pointer-events-auto absolute top-[max(0.45rem,env(safe-area-inset-top))] right-[max(0.6rem,env(safe-area-inset-right))] z-30 flex items-center gap-1 sm:top-4 sm:right-5 sm:gap-1.5 [@media(max-height:480px)]:top-1.5 [@media(max-height:480px)]:gap-1">
          <button
            type="button"
            onClick={handleToggleRain}
            aria-label={`Weather: ${weatherLabel}`}
            title={`Weather: ${weatherLabel}`}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition-colors active:scale-[0.95] sm:h-9 sm:w-9 ${
              hud.weather !== 'clear'
                ? 'border-[#f5b851]/70 bg-[#14181f]/75 text-[#f5b851]'
                : 'border-transparent bg-[#14181f]/24 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] hover:border-white/30 hover:bg-[#14181f]/55'
            }`}
          >
            {hud.weather === 'storm' ? (
              <CloudLightning className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            ) : (
              <CloudRain className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleSetClearSun}
            aria-label="Toggle sunny sky"
            title="Clear / Golden Sky"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition-colors active:scale-[0.95] sm:h-9 sm:w-9 ${
              hud.weather === 'clear' && hud.timeOfDay === 'day'
                ? 'border-[#f5b851]/70 bg-[#14181f]/75 text-[#fde047]'
                : 'border-transparent bg-[#14181f]/24 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] hover:border-white/30 hover:bg-[#14181f]/55'
            }`}
          >
            <CloudSun className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
          </button>
          <button
            type="button"
            onClick={handleCycleTime}
            aria-label={`Time of day (${hud.gameTimeFormatted})`}
            title={`Cycle Time (${hud.gameTimeFormatted})`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-[#14181f]/24 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] transition-colors hover:border-white/30 hover:bg-[#14181f]/55 active:scale-[0.95] sm:h-9 sm:w-9"
          >
            <Clock className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
          </button>
          <div className="mx-0.5 h-4 w-px bg-white/30" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setShowIntro(true)}
            aria-label="Open intro screen"
            title="Intro Screen"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-[#14181f]/28 text-white/92 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] transition-colors hover:border-white/30 hover:bg-[#14181f]/60 active:scale-[0.95] sm:h-9 sm:w-9"
          >
            <Film className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
          </button>
          <button
            type="button"
            onClick={() => setUiHidden(true)}
            aria-label="Hide lobby UI"
            title="Hide UI (H)"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-[#14181f]/28 text-white/92 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] transition-colors hover:border-white/30 hover:bg-[#14181f]/60 active:scale-[0.95] sm:h-9 sm:w-9"
          >
            <EyeOff className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenCloudRanks?.('leaderboard')}
            aria-label="Cloud Save & Global Ranks"
            title={cloudSignedIn ? 'Cloud Synced · Global Ranks' : 'Cloud Save · Ranks · Stunt Park'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition-colors active:scale-[0.95] sm:h-9 sm:w-9 ${
              cloudSignedIn
                ? 'border-emerald-400/60 bg-[#14181f]/75 text-emerald-300'
                : 'border-transparent bg-[#14181f]/28 text-[#f5b851] drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] hover:border-white/30 hover:bg-[#14181f]/60'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            title={hud.muted ? 'Unmute' : 'Mute'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-[#14181f]/28 text-white/92 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] transition-colors hover:border-white/30 hover:bg-[#14181f]/60 active:scale-[0.95] sm:h-9 sm:w-9"
          >
            {hud.muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#fb7185] sm:h-4 sm:w-4" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </button>
        </div>
      )}

      {/* Center-Right Tilted Floating BHARAT VI Menu Panel */}
      {!uiHidden && (
        <section
          aria-label="Bharat Grand Open-World VI Menu"
          className="pointer-events-auto absolute inset-x-3 top-[116px] sm:inset-x-auto sm:top-[6.5%] sm:right-[7%] sm:w-[min(56vw,600px)] sm:[transform:perspective(1400px)_rotateY(-6deg)_rotateX(1deg)] md:top-[7.5%] md:right-[10.5%] md:w-[min(52vw,610px)] lg:top-[8.5%] lg:right-[13.5%] [@media(max-height:480px)]:inset-x-auto [@media(max-height:480px)]:top-[44px] [@media(max-height:480px)]:right-[3%] [@media(max-height:480px)]:w-[min(64vw,510px)] [@media(max-height:480px)]:[transform:none]"
        >
          {/* Outer double-rim holographic hairline frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[4px] rounded-[11px] border border-white/22 shadow-[0_0_24px_rgba(255,220,165,0.12)]"
          />

          {/* Main translucent smoky slate card */}
          <div className="relative rounded-[8px] border border-white/30 bg-gradient-to-b from-[#1c212b]/80 via-[#151a23]/84 to-[#12161f]/86 px-2.5 pt-2 pb-4 shadow-[0_18px_46px_rgba(0,0,0,0.48)] sm:px-4 sm:pt-3 sm:pb-6 [@media(max-height:480px)]:px-2.5 [@media(max-height:480px)]:pt-1.5 [@media(max-height:480px)]:pb-3.5">
            {/* Overlapping top-center chrome BHARAT VI wordmark (sits cleanly inside card below icon bar on compact landscape) */}
            <div className="-mt-9 flex justify-center sm:-mt-12 md:-mt-14 [@media(max-height:480px)]:mt-0">
              <BharatWordmark />
            </div>

            <p className="font-display mt-1 text-center text-[9px] font-bold tracking-[0.22em] text-[#f5b851] uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] sm:mt-1.5 sm:text-[11px] [@media(max-height:480px)]:mt-0.5 [@media(max-height:480px)]:text-[8px]">
              INCREDIBLE INDIA
            </p>

            {/* 5 Numbered Icon Tile Tabs */}
            <nav
              aria-label="Lobby sections"
              className="mt-2 grid grid-cols-5 gap-1 sm:mt-3 sm:gap-2 [@media(max-height:480px)]:mt-1.5 [@media(max-height:480px)]:gap-1"
            >
              {MENU_TABS.map(({ id, num, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    aria-pressed={active}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[5px] border py-1.5 transition-all active:scale-[0.97] sm:gap-1 sm:py-2.5 [@media(max-height:480px)]:py-1 ${
                      active
                        ? 'border-[#f5b851] bg-gradient-to-b from-[#f5b851]/28 via-[#f5b851]/10 to-[#14181f]/55 text-white shadow-[0_0_16px_rgba(245,184,81,0.34),inset_0_1px_0_rgba(255,236,184,0.45)]'
                        : 'border-white/20 bg-white/[0.04] text-white/88 hover:border-white/38 hover:bg-white/[0.09] hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 sm:h-5 sm:w-5 [@media(max-height:480px)]:h-3 [@media(max-height:480px)]:w-3 ${
                        active ? 'text-[#fde68a]' : 'text-white/90'
                      }`}
                    />
                    <span className="font-display text-[8px] leading-none font-bold tracking-[0.06em] whitespace-nowrap uppercase sm:text-[10.5px] [@media(max-height:480px)]:text-[7.5px]">
                      {num} {label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Tab 1: PLAY */}
            {activeTab === 'play' && (
              <div className="mt-2 sm:mt-3 [@media(max-height:480px)]:mt-1.5">
                <div className="grid grid-cols-3 gap-1.5 sm:mx-auto sm:max-w-[88%] sm:gap-2">
                  <button
                    type="button"
                    onClick={() => onSetGameMode('story')}
                    className={`font-display cursor-pointer rounded-[4px] border py-1 text-[8.5px] font-bold tracking-[0.09em] whitespace-nowrap uppercase transition-colors active:scale-[0.97] sm:py-1.5 sm:text-[10px] [@media(max-height:480px)]:py-0.5 [@media(max-height:480px)]:text-[8px] ${
                      hud.gameMode === 'story'
                        ? 'border-[#f5b851]/85 bg-[#f5b851]/18 text-white shadow-[0_0_10px_rgba(245,184,81,0.22)]'
                        : 'border-white/20 bg-[#10141c]/65 text-white/82 hover:border-white/38'
                    }`}
                  >
                    STORY MODE
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetGameMode('sandbox')}
                    className={`font-display cursor-pointer rounded-[4px] border py-1 text-[8.5px] font-bold tracking-[0.09em] whitespace-nowrap uppercase transition-colors active:scale-[0.97] sm:py-1.5 sm:text-[10px] [@media(max-height:480px)]:py-0.5 [@media(max-height:480px)]:text-[8px] ${
                      hud.gameMode === 'sandbox'
                        ? 'border-[#f5b851]/85 bg-[#f5b851]/18 text-white shadow-[0_0_10px_rgba(245,184,81,0.22)]'
                        : 'border-white/20 bg-[#10141c]/65 text-white/82 hover:border-white/38'
                    }`}
                  >
                    SANDBOX MODE
                  </button>
                  <button
                    type="button"
                    onClick={handleLaunchContinue}
                    disabled={!hud.hasSavedCareer || launching}
                    className={`font-display rounded-[4px] border py-1 text-[8.5px] font-bold tracking-[0.09em] whitespace-nowrap uppercase transition-colors sm:py-1.5 sm:text-[10px] [@media(max-height:480px)]:py-0.5 [@media(max-height:480px)]:text-[8px] ${
                      hud.hasSavedCareer && !launching
                        ? 'cursor-pointer border-white/25 bg-[#10141c]/65 text-white/90 hover:border-[#f5b851]/70 active:scale-[0.97]'
                        : 'cursor-not-allowed border-white/12 bg-[#10141c]/40 text-white/38'
                    }`}
                  >
                    LOAD GAME
                  </button>
                </div>

                {/* Spawn Location & Starter Vehicle side-by-side preview cards */}
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-2.5 sm:gap-2.5 [@media(max-height:480px)]:mt-1.5">
                  <button
                    type="button"
                    onClick={handleCycleSpawn}
                    title="Click to switch spawn location"
                    className="group flex cursor-pointer items-center gap-2 rounded-[5px] border border-white/20 bg-[#0e1219]/72 p-1.5 text-left transition-colors hover:border-[#f5b851]/65 sm:gap-2.5 sm:p-2 [@media(max-height:480px)]:p-1"
                  >
                    <div className="h-[46px] w-[54px] shrink-0 overflow-hidden rounded-[4px] border border-white/18 bg-[#0b1524] sm:h-[68px] sm:w-[82px] [@media(max-height:480px)]:h-[38px] [@media(max-height:480px)]:w-[46px]">
                      <SpawnPreviewArt spawnId={spawnId} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-[7.5px] font-bold tracking-[0.12em] text-[#f5b851] uppercase sm:text-[9px]">
                        SPAWN LOCATION
                      </div>
                      <div className="truncate text-[11px] leading-tight font-semibold text-white sm:text-[13px] [@media(max-height:480px)]:text-[10px]">
                        {activeSpawnLabel}
                      </div>
                      <div className="font-mono-num mt-0.5 text-[8.5px] leading-snug text-white/80 tabular-nums sm:text-[10px] [@media(max-height:480px)]:text-[8px]">
                        Live Time: {hud.gameTimeFormatted}
                      </div>
                      <div className="text-[8.5px] leading-snug text-white/78 sm:text-[10px] [@media(max-height:480px)]:text-[8px]">
                        Weather: {weatherLabel}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectTab('garage')}
                    title="Click to customize starter vehicle"
                    className="group flex cursor-pointer items-center justify-between gap-1.5 overflow-hidden rounded-[5px] border border-white/20 bg-[#0e1219]/72 p-1.5 text-left transition-colors hover:border-[#f5b851]/65 sm:p-2 [@media(max-height:480px)]:p-1"
                  >
                    <div className="min-w-0 flex-1 self-start">
                      <div className="font-display text-[7.5px] font-bold tracking-[0.12em] text-[#f5b851] uppercase sm:text-[9px]">
                        STARTER VEHICLE
                      </div>
                      <div className="truncate text-[11px] leading-tight font-semibold text-white sm:text-[13px] [@media(max-height:480px)]:text-[10px]">
                        {activeRideName}
                      </div>
                      <div className="font-mono-num mt-1 hidden text-[9.5px] text-white/62 tabular-nums sm:block [@media(max-height:480px)]:hidden">
                        {topKmh} km/h · Tap to tune
                      </div>
                    </div>
                    <div className="relative flex h-[46px] w-[58px] shrink-0 items-center justify-center rounded-[4px] bg-gradient-to-b from-white/[0.04] to-[#f5b851]/[0.1] sm:h-[68px] sm:w-[88px] [@media(max-height:480px)]:h-[38px] [@media(max-height:480px)]:w-[50px]">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute right-1 bottom-1 left-1 h-2 rounded-full border border-[#f5b851]/35 bg-[#f5b851]/12"
                      />
                      <Item3dThumb
                        id={`veh_${activeRideKind}`}
                        icons={itemIcons}
                        label={activeRideName}
                        size="md"
                      />
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: HERO */}
            {activeTab === 'hero' && (
              <div className="mt-2 flex max-h-[30dvh] flex-col gap-1.5 overflow-y-auto pr-0.5 sm:mt-2.5 sm:max-h-[195px] sm:gap-2 [@media(max-height:480px)]:max-h-[106px]">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    {(['jason', 'lucia'] as const).map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onSelectProtagonist(pid)}
                        className={`font-display cursor-pointer rounded-[4px] border px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] uppercase transition-colors ${
                          selected === pid
                            ? 'border-[#f5b851] bg-[#f5b851]/22 text-white'
                            : 'border-white/18 bg-[#0f131b]/75 text-white/75 hover:border-white/35'
                        }`}
                      >
                        {pid}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={onToggleSunglasses}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-semibold ${
                        shadesOn
                          ? 'border-[#f5b851]/80 bg-[#f5b851]/18 text-white'
                          : 'border-white/16 bg-[#0f131b]/75 text-white/75'
                      }`}
                    >
                      <Glasses className="h-3 w-3" />
                      <span>Shades</span>
                    </button>
                    <button
                      type="button"
                      onClick={onToggleHeistMask}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-semibold ${
                        maskOn
                          ? 'border-[#f97316] bg-[#f97316]/20 text-white'
                          : 'border-white/16 bg-[#0f131b]/75 text-white/75'
                      }`}
                    >
                      <Shield className="h-3 w-3" />
                      <span>Mask</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setVideoOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-[#a855f7]/65 bg-[#3b1d5e]/55 px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-[#f3e8ff] transition-colors hover:border-[#c084fc] hover:bg-[#4c2478]/70"
                    >
                      <Film className="h-3 w-3 text-[#d8b4fe]" />
                      <span>Showcase Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => charFileRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-[#f5b851]/50 bg-[#2a2217]/80 px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-[#fef3c7] transition-colors hover:border-[#f5b851]"
                    >
                      <Upload className="h-3 w-3" />
                      <span className="max-w-[96px] truncate">
                        {customCharName || 'Import 3D Model'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Outfits & Hair */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Outfit
                    </span>
                    {OUTFITS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => onSetOutfit(o.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                          activeOutfit === o.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : o.id === 'warrior'
                              ? 'border-[#f59e0b]/40 bg-[#2a1f12]/70 text-[#fde68a] hover:border-[#f59e0b]'
                              : 'border-white/15 bg-[#0f131b]/70 text-white/78 hover:border-white/30'
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: o.swatch }}
                        />
                        <span>{o.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Hair
                    </span>
                    {HAIRSTYLES.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => onSetHairStyle(h.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                          activeHair === h.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/15 bg-[#0f131b]/70 text-white/78'
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full border border-white/25"
                          style={{ backgroundColor: h.swatch }}
                        />
                        <span>{h.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Beard, Tattoo & Poses */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {selected === 'jason' && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                        Beard
                      </span>
                      {BEARD_STYLES.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => onSetBeardStyle(b.id)}
                          className={`cursor-pointer rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                            activeBeard === b.id
                              ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                              : 'border-white/15 bg-[#0f131b]/70 text-white/78'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Tattoo
                    </span>
                    {TATTOO_STYLES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSetTattooStyle(t.id)}
                        className={`cursor-pointer rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                          activeTattoo === t.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/15 bg-[#0f131b]/70 text-white/78'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Pose
                    </span>
                    {EMOTES.map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => onPlayLobbyEmote(em.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap active:scale-[0.96] ${
                          em.id === 'power'
                            ? selected === 'lucia'
                              ? 'border-[#a855f7] bg-[#a855f7]/24 text-[#f3e8ff] hover:bg-[#a855f7]/35'
                              : 'border-[#f59e0b] bg-[#f59e0b]/24 text-[#fef3c7] hover:bg-[#f59e0b]/35'
                            : 'border-white/16 bg-[#0f131b]/70 text-white/82 hover:border-[#f5b851]/60'
                        }`}
                      >
                        {em.id === 'power' && <Zap className="h-2.5 w-2.5" />}
                        <span>{em.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Skin
                    </span>
                    {(
                      [
                        { id: 'natural', label: 'Natural PBR' },
                        { id: 'matte', label: 'Soft Matte' },
                        { id: 'studio_glow', label: 'Studio Glow' },
                      ] as const
                    ).map((sf) => (
                      <button
                        key={sf.id}
                        type="button"
                        onClick={() =>
                          window.dispatchEvent(
                            new CustomEvent('bharat:set_skin_finish', { detail: { finish: sf.id } }),
                          )
                        }
                        className="cursor-pointer rounded-[4px] border border-amber-300/35 bg-[#0f131b]/75 px-2 py-0.5 text-[10px] font-semibold text-amber-100 whitespace-nowrap hover:border-amber-300 hover:bg-amber-500/20"
                      >
                        {sf.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: GARAGE */}
            {activeTab === 'garage' && (
              <div className="mt-2 flex max-h-[30dvh] flex-col gap-2 overflow-y-auto pr-0.5 sm:mt-2.5 sm:max-h-[195px] [@media(max-height:480px)]:max-h-[106px]">
                <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                  {LOBBY_STARTER_KINDS.map((kind) => {
                    const label = RIDE_LABELS[kind] ?? VEHICLE_SPECS[kind]?.name ?? kind;
                    const active = activeRideKind === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => onSetStarterVehicle(kind)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border px-2 py-1 text-[10px] font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/16 bg-[#0f131b]/75 text-white/80 hover:border-white/32'
                        }`}
                      >
                        <Item3dThumb id={`veh_${kind}`} icons={itemIcons} label={label} size="xs" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Paint
                    </span>
                    {LOBBY_PAINT_SWATCHES.map((sw) => (
                      <button
                        key={sw.label}
                        type="button"
                        aria-label={`Paint ${sw.label}`}
                        title={sw.label}
                        onClick={() => updateVehicleStyle(sw.hex, neonOn, spoilerOn)}
                        className={`h-5 w-5 cursor-pointer rounded-full border-2 transition-transform active:scale-90 sm:h-6 sm:w-6 ${
                          paintHex === sw.hex ? 'scale-110 border-[#fde68a]' : 'border-white/25'
                        }`}
                        style={{ background: sw.css }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateVehicleStyle(paintHex, !neonOn, spoilerOn)}
                      className={`cursor-pointer rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold ${
                        neonOn
                          ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                          : 'border-white/16 bg-[#0f131b]/75 text-white/65'
                      }`}
                    >
                      Neon {neonOn ? 'On' : 'Off'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateVehicleStyle(paintHex, neonOn, !spoilerOn)}
                      className={`cursor-pointer rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold ${
                        spoilerOn
                          ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                          : 'border-white/16 bg-[#0f131b]/75 text-white/65'
                      }`}
                    >
                      Spoiler {spoilerOn ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>

                <div className="font-mono-num grid grid-cols-3 gap-2.5 text-[9.5px] tabular-nums">
                  <div>
                    <div className="flex justify-between text-white/82">
                      <span>Speed</span>
                      <span className="text-[#f5b851]">{topKmh} km/h</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/12">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#f97316] to-[#fde047]"
                        style={{ width: `${speedPct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-white/82">
                      <span>Accel</span>
                      <span>{accelPct}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/12">
                      <div
                        className="h-full rounded-full bg-[#38bdf8]"
                        style={{ width: `${accelPct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-white/82">
                      <span>Handling</span>
                      <span>{handlingPct}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/12">
                      <div
                        className="h-full rounded-full bg-[#34d399]"
                        style={{ width: `${handlingPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: WORLD */}
            {activeTab === 'world' && (
              <div className="mt-2 flex max-h-[30dvh] flex-col gap-2 overflow-y-auto pr-0.5 sm:mt-2.5 sm:max-h-[195px] [@media(max-height:480px)]:max-h-[106px]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Time
                    </span>
                    {TIME_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSetTimeOfDay(t.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-semibold ${
                          hud.timeOfDay === t.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/16 bg-[#0f131b]/75 text-white/80'
                        }`}
                      >
                        {renderTimeIcon(t.id, 'h-3 w-3')}
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Weather
                    </span>
                    {WEATHER_OPTIONS.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onSetWeather(w.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-semibold ${
                          hud.weather === w.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/16 bg-[#0f131b]/75 text-white/80'
                        }`}
                      >
                        {w.id === 'clear' && <Sun className="h-3 w-3 text-[#fde047]" />}
                        {w.id === 'rain' && <CloudRain className="h-3 w-3 text-[#38bdf8]" />}
                        {w.id === 'storm' && <CloudLightning className="h-3 w-3 text-[#c084fc]" />}
                        <span>{w.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9px] font-bold tracking-wider text-white/55 uppercase">
                      Spawn
                    </span>
                    {SPAWN_OPTIONS.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setSpawnId(sp.id)}
                        className={`cursor-pointer rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold ${
                          spawnId === sp.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/16 bg-[#0f131b]/75 text-white/78'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                    {customMap.active && (
                      <button
                        type="button"
                        onClick={() => setSpawnId('custom_map')}
                        className={`cursor-pointer rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold ${
                          spawnId === 'custom_map'
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/16 bg-[#0f131b]/75 text-white/78'
                        }`}
                      >
                        Custom Map
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => mapFileRef.current?.click()}
                    disabled={customMap.loading}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#f5b851]/55 bg-[#2a2217]/82 px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap text-[#fef3c7] hover:border-[#f5b851] disabled:opacity-60"
                  >
                    <Upload className="h-3 w-3" />
                    <span>
                      {customMap.loading
                        ? 'Loading 3D Map...'
                        : customMap.active
                          ? 'Replace Custom Map'
                          : 'Import Custom 3D Map'}
                    </span>
                  </button>
                </div>

                {(customMap.active || customMap.error) && (
                  <div className="font-mono-num text-[9.5px] tabular-nums">
                    {customMap.active && customMap.fileName && (
                      <span className="text-white/72">
                        {customMap.fileName} ({customMap.widthM}×{customMap.depthM}m)
                      </span>
                    )}
                    {customMap.error && <span className="text-[#fb7185]">{customMap.error}</span>}
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: SETTINGS */}
            {activeTab === 'settings' && (
              <div className="mt-2 flex max-h-[30dvh] flex-col gap-2 overflow-y-auto pr-0.5 sm:mt-2.5 sm:max-h-[195px] [@media(max-height:480px)]:max-h-[106px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#f5b851]" />
                    <span className="text-[9px] font-bold tracking-wider text-white/60 uppercase">
                      Graphics
                    </span>
                    {(
                      [
                        { id: 'ultra_8k', label: '8K Ultra' },
                        { id: 'high', label: '4K High' },
                        { id: 'low', label: 'Low' },
                      ] as const
                    ).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onSetGraphicsQuality(q.id)}
                        className={`cursor-pointer rounded-[4px] border px-2 py-1 text-[10px] font-semibold ${
                          hud.graphicsQuality === q.id
                            ? 'border-[#f5b851] bg-[#f5b851]/20 text-white'
                            : 'border-white/16 bg-[#0f131b]/75 text-white/80'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex min-w-[165px] flex-1 items-center gap-2 sm:max-w-[230px]">
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#f5b851]" />
                    <span className="text-[9px] font-bold tracking-wider text-white/60 uppercase">
                      Vol
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      aria-label="Master Volume"
                      value={Math.round(hud.masterVolume * 100)}
                      onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                      className="h-1.5 flex-1 cursor-pointer accent-[#f5b851]"
                    />
                    <span className="font-mono-num w-8 text-right text-[10px] text-white/85 tabular-nums">
                      {hud.muted ? 'Off' : `${Math.round(hud.masterVolume * 100)}%`}
                    </span>
                  </div>
                </div>
                <p className="text-[9.5px] leading-snug text-white/62">
                  Drag to orbit · Scroll/Pinch to zoom · WASD Move · Shift Sprint · Space Jump · F
                  Drive · E Enter · H Hide UI
                </p>
              </div>
            )}
          </div>

          {/* Centered glowing PLAY NOW CTA overlapping bottom edge */}
          <div className="relative -mt-3.5 flex justify-center sm:-mt-4 [@media(max-height:480px)]:-mt-3">
            <button
              type="button"
              disabled={launching}
              onClick={handleLaunchPlay}
              className="font-display cursor-pointer rounded-[7px] border border-[#f5b851] bg-gradient-to-b from-[#2f271e] via-[#1d1b1d] to-[#131316] px-7 py-1.5 text-[11px] font-extrabold tracking-[0.14em] text-white uppercase shadow-[0_0_22px_rgba(245,184,81,0.45),inset_0_1px_0_rgba(255,232,175,0.5)] transition-all hover:border-[#fde68a] hover:brightness-115 active:scale-[0.97] disabled:opacity-75 sm:px-10 sm:py-2 sm:text-[13px] [@media(max-height:480px)]:px-6 [@media(max-height:480px)]:py-1 [@media(max-height:480px)]:text-[10px]"
            >
              {launching ? 'LAUNCHING...' : 'PLAY NOW'}
            </button>
          </div>
        </section>
      )}

      {/* Character Showcase Video Modal */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Character Showcase Video"
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-3"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="w-[min(92vw,680px)] overflow-hidden rounded-lg border border-[#f5b851]/45 bg-[#12161f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/12 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-[#f5b851]" />
                <span className="font-display text-xs font-bold tracking-[0.12em] text-white uppercase">
                  Hero Showcase Video
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close showcase video"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-black">
              <video
                src={SHOWCASE_VIDEO_SRC}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[62dvh] w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/12 px-3.5 py-2">
              <span className="text-[11px] text-white/70">
                Try the in-game Warrior look + Power Aura, or import a custom .GLB mesh.
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleActivateWarrior}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#f5b851] bg-[#f5b851]/20 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#f5b851]/32"
                >
                  <Zap className="h-3.5 w-3.5 text-[#fde68a]" />
                  <span>Try Warrior Aura</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoOpen(false);
                    charFileRef.current?.click();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/25 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-white/45"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import .GLB</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
