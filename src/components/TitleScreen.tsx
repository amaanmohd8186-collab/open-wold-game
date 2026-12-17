import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Car,
  CloudLightning,
  CloudRain,
  Compass,
  Eye,
  EyeOff,
  Glasses,
  Globe,
  MapPin,
  Moon,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Upload,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALL_LEONIDA_DISTRICTS, BEARD_STYLES, TATTOO_STYLES, VEHICLE_SPECS } from '../game/data';
import { Item3dThumb } from './Item3dThumb';
import {
  LOBBY_PAINT_SWATCHES,
  LOBBY_STARTER_KINDS,
  LobbyCameraPreset,
  LobbySpawnId,
} from '../game/lobbyStage';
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

type LobbyTab = 'play' | 'hero' | 'garage' | 'world' | 'settings';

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
}

const OUTFITS: Array<{ id: OutfitId; label: string; swatch: string }> = [
  { id: 'vice', label: 'Vice', swatch: '#f43f5e' },
  { id: 'kurta', label: 'Desi', swatch: '#f59e0b' },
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
];

const RIDE_LABELS: Partial<Record<VehicleKind, string>> = {
  convertible: 'Vice Cabrio',
  pegassi: 'Pegassi VI',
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
  { id: 'dawn', label: 'Dawn' },
  { id: 'day', label: 'Day' },
  { id: 'golden', label: 'Golden' },
  { id: 'night', label: 'Night' },
];

const WEATHER_OPTIONS: Array<{ id: WeatherType; label: string }> = [
  { id: 'clear', label: 'Clear' },
  { id: 'rain', label: 'Rain' },
  { id: 'storm', label: 'Storm' },
];

const CAMERA_ORDER: LobbyCameraPreset[] = ['duo', 'hero', 'ride', 'wide'];
const CAMERA_LABELS: Record<LobbyCameraPreset, string> = {
  duo: 'Duo',
  hero: 'Hero',
  ride: 'Ride',
  wide: 'Wide',
};

const TAB_CAMERA_MAP: Record<LobbyTab, LobbyCameraPreset> = {
  play: 'duo',
  hero: 'hero',
  garage: 'ride',
  world: 'wide',
  settings: 'duo',
};

const TAB_TITLES: Record<LobbyTab, string> = {
  play: 'Deployment',
  hero: 'Character & Style',
  garage: 'Showcase Garage',
  world: 'Atmosphere & Custom Map',
  settings: 'Graphics & Audio',
};

const DOCK_TABS: Array<{ id: LobbyTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'play', label: 'Play', icon: Compass },
  { id: 'hero', label: 'Hero', icon: User },
  { id: 'garage', label: 'Garage', icon: Car },
  { id: 'world', label: 'World', icon: Globe },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const MAX_SHOWCASE_SPEED = 88;
const MAX_SHOWCASE_ACCEL = 62;
const MAX_SHOWCASE_TURN = 3.8;

function renderTimeIcon(tod: TimeOfDay) {
  if (tod === 'dawn') return <Sunrise className="h-4 w-4 text-[#fdba74]" />;
  if (tod === 'day') return <Sun className="h-4 w-4 text-[#fde047]" />;
  if (tod === 'golden') return <Sunset className="h-4 w-4 text-[#fb7185]" />;
  return <Moon className="h-4 w-4 text-[#38bdf8]" />;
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
}) => {
  const [activeTab, setActiveTab] = useState<LobbyTab | null>(null);
  const [spawnId, setSpawnId] = useState<LobbySpawnId>('ocean_drive');
  const [cameraPreset, setCameraPreset] = useState<LobbyCameraPreset>('duo');
  const [paintHex, setPaintHex] = useState<number | null>(null);
  const [neonOn, setNeonOn] = useState(true);
  const [spoilerOn, setSpoilerOn] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);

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
    : 'convertible';
  const activeRideSpec = VEHICLE_SPECS[activeRideKind] ?? VEHICLE_SPECS.convertible;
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

  const handleToggleTab = useCallback(
    (tab: LobbyTab) => {
      setActiveTab((prev) => {
        if (prev === tab) {
          applyCameraPreset('duo');
          return null;
        }
        applyCameraPreset(TAB_CAMERA_MAP[tab]);
        return tab;
      });
    },
    [applyCameraPreset],
  );

  const handleCloseTray = useCallback(() => {
    setActiveTab(null);
    applyCameraPreset('duo');
  }, [applyCameraPreset]);

  const handleCycleCamera = useCallback(() => {
    const idx = CAMERA_ORDER.indexOf(cameraPreset);
    const next = CAMERA_ORDER[(idx + 1) % CAMERA_ORDER.length];
    applyCameraPreset(next);
  }, [applyCameraPreset, cameraPreset]);

  const handleCycleTime = useCallback(() => {
    const idx = TIME_OPTIONS.findIndex((t) => t.id === hud.timeOfDay);
    const next = TIME_OPTIONS[(idx + 1) % TIME_OPTIONS.length];
    onSetTimeOfDay(next.id);
  }, [hud.timeOfDay, onSetTimeOfDay]);

  const updateVehicleStyle = useCallback(
    (nextPaint: number | null, nextNeon: boolean, nextSpoiler: boolean) => {
      setPaintHex(nextPaint);
      setNeonOn(nextNeon);
      setSpoilerOn(nextSpoiler);
      onSetLobbyVehicleStyle(nextPaint, nextNeon, nextSpoiler);
    },
    [onSetLobbyVehicleStyle],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyH') {
        setUiHidden((v) => !v);
      } else if (e.code === 'Escape' && activeTab !== null) {
        handleCloseTray();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, handleCloseTray]);

  // Direct pointer drag-to-orbit & two-finger pinch zoom on open 3D viewport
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
        const delta = (pinchDistRef.current - dist) * 0.025;
        onZoomLobbyCamera(delta);
      }
      pinchDistRef.current = dist;
      if (!hasDragged) setHasDragged(true);
      return;
    }

    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      onOrbitLobbyCamera(-dx * 0.0072, dy * 0.0044);
      if (!hasDragged && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        setHasDragged(true);
      }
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
    if (!hasDragged) setHasDragged(true);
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

  const summaryParts = [
    hud.gameMode === 'sandbox' ? 'Sandbox' : 'Story',
    selected === 'lucia' ? 'Lucia' : 'Jason',
    `${hud.discoveredDistricts.length}/${ALL_LEONIDA_DISTRICTS.length} Zones`,
  ];
  if (customMap.active && customMap.fileName) {
    summaryParts.push(customMap.fileName);
  }

  const timeLabel = TIME_OPTIONS.find((t) => t.id === hud.timeOfDay)?.label ?? 'Golden';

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

      {/* Edge-only subtle gradient scrims (center 3D stage stays completely open) */}
      {!uiHidden && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#070a12]/82 via-[#070a12]/36 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070a12]/88 via-[#070a12]/36 to-transparent" />
        </>
      )}

      {/* Cinema / Hide-UI restore button */}
      {uiHidden && (
        <button
          type="button"
          onClick={() => setUiHidden(false)}
          className="pointer-events-auto absolute right-4 bottom-[max(0.9rem,env(safe-area-inset-bottom))] flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-[#090d16]/88 px-3.5 text-xs font-semibold whitespace-nowrap text-[#f8fafc] transition-colors hover:border-white/40 active:scale-[0.97]"
        >
          <Eye className="h-4 w-4 text-[#22d3ee]" />
          <span>Show Lobby</span>
        </button>
      )}

      {/* Minimal Top Bar */}
      {!uiHidden && (
        <header className="relative flex items-start justify-between gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {itemIcons?.emblem_leonida ? (
              <img
                src={itemIcons.emblem_leonida}
                alt=""
                aria-hidden="true"
                className="h-9 w-9 shrink-0 object-contain sm:h-11 sm:w-11"
                draggable={false}
              />
            ) : (
              <svg
                viewBox="0 0 48 48"
                className="h-8 w-8 shrink-0 sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <circle cx="24" cy="24" r="20" fill="none" stroke="#f43f5e" strokeWidth="2.4" />
                <circle cx="24" cy="24" r="14" fill="none" stroke="#22d3ee" strokeWidth="1.8" />
                <line x1="9" y1="27" x2="39" y2="27" stroke="#fbbf24" strokeWidth="2.2" />
                <line x1="13" y1="33" x2="35" y2="33" stroke="#f43f5e" strokeWidth="2" />
              </svg>
            )}
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <h1 className="font-display text-lg leading-none font-extrabold tracking-[0.14em] text-[#f8fafc] sm:text-2xl">
                  LEONIDA
                </h1>
                <span className="font-display bg-gradient-to-r from-[#fb7185] via-[#fbbf24] to-[#22d3ee] bg-clip-text pr-0.5 text-lg leading-none font-black italic text-transparent sm:text-2xl">
                  VI
                </span>
              </div>
              <p className="font-mono-num mt-1 truncate text-[11px] font-medium tracking-wide text-[#e2e8f0]/78 tabular-nums">
                {summaryParts.join(' · ')}
              </p>
            </div>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleCycleTime}
              aria-label={`Change time of day (${timeLabel})`}
              className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 bg-[#0b101c]/82 px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#e2e8f0] transition-colors hover:border-white/30 hover:text-white active:scale-[0.97] sm:min-h-[40px]"
            >
              {renderTimeIcon(hud.timeOfDay)}
              <span className="hidden sm:inline">{timeLabel}</span>
            </button>
            <button
              type="button"
              onClick={handleCycleCamera}
              aria-label={`Switch camera angle (${CAMERA_LABELS[cameraPreset]})`}
              className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 bg-[#0b101c]/82 px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#e2e8f0] transition-colors hover:border-white/30 hover:text-white active:scale-[0.97] sm:min-h-[40px]"
            >
              <Camera className="h-4 w-4 text-[#22d3ee]" />
              <span>{CAMERA_LABELS[cameraPreset]}</span>
            </button>
            <button
              type="button"
              onClick={() => setUiHidden(true)}
              aria-label="Hide lobby interface"
              title="Hide UI (H)"
              className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-white/14 bg-[#0b101c]/82 text-[#e2e8f0] transition-colors hover:border-white/30 hover:text-white active:scale-[0.97] sm:min-h-[40px] sm:min-w-[40px]"
            >
              <EyeOff className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-white/14 bg-[#0b101c]/82 text-[#e2e8f0] transition-colors hover:border-white/30 hover:text-white active:scale-[0.97] sm:min-h-[40px] sm:min-w-[40px]"
            >
              {hud.muted ? (
                <VolumeX className="h-4 w-4 text-[#fb7185]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#22d3ee]" />
              )}
            </button>
          </div>
        </header>
      )}

      {/* Bottom Dock Container */}
      {!uiHidden && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col">
          {/* Quiet one-time drag cue (vanishes on first drag or when tray opens) */}
          {!hasDragged && activeTab === null && (
            <div className="pointer-events-none mb-2 text-center text-[11px] font-semibold tracking-[0.18em] text-white/60 uppercase">
              Drag to orbit
            </div>
          )}

          {/* Unified Collapsible Bottom Dock */}
          <div className="pointer-events-auto w-full border-t border-white/12 bg-[#090d16]/94 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
            {/* Expandable Drawer Tray (collapsed by default) */}
            {activeTab !== null && (
              <div className="max-h-[38dvh] overflow-y-auto border-b border-white/10 px-3 py-2.5 sm:max-h-[34dvh] sm:px-6 sm:py-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold tracking-[0.14em] text-[#f8fafc] uppercase">
                    {TAB_TITLES[activeTab]}
                  </span>
                  <button
                    type="button"
                    onClick={handleCloseTray}
                    aria-label="Close panel"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* PLAY TAB */}
                {activeTab === 'play' && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#94a3b8]">Mode</span>
                      <div className="flex gap-1.5">
                        {(
                          [
                            { id: 'story', label: 'Story Mode' },
                            { id: 'sandbox', label: 'Sandbox' },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onSetGameMode(m.id)}
                            className={`min-h-[36px] cursor-pointer rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                              hud.gameMode === m.id
                                ? 'border-[#f43f5e] bg-[#f43f5e]/22 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1] hover:border-white/25'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#94a3b8]">Partner</span>
                      <div className="flex gap-1.5">
                        {(['lucia', 'jason'] as const).map((pid) => (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onSelectProtagonist(pid)}
                            className={`min-h-[36px] cursor-pointer rounded-lg border px-3 text-xs font-semibold whitespace-nowrap capitalize transition-colors ${
                              selected === pid
                                ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1] hover:border-white/25'
                            }`}
                          >
                            {pid}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-[#94a3b8]">
                        <MapPin className="h-3.5 w-3.5 text-[#fbbf24]" />
                        <span>Spawn</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SPAWN_OPTIONS.map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => setSpawnId(sp.id)}
                            className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                              spawnId === sp.id
                                ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1] hover:border-white/25'
                            }`}
                          >
                            {sp.label}
                          </button>
                        ))}
                        {customMap.active && (
                          <button
                            type="button"
                            onClick={() => setSpawnId('custom_map')}
                            className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                              spawnId === 'custom_map'
                                ? 'border-[#22d3ee] bg-[#22d3ee]/22 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1] hover:border-white/25'
                            }`}
                          >
                            Custom Map
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* HERO TAB */}
                {activeTab === 'hero' && (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <div className="flex gap-1.5">
                        {(['lucia', 'jason'] as const).map((pid) => (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onSelectProtagonist(pid)}
                            className={`min-h-[34px] cursor-pointer rounded-lg border px-3 text-xs font-semibold whitespace-nowrap capitalize ${
                              selected === pid
                                ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            {pid}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Shirt className="h-3.5 w-3.5 text-[#f43f5e]" />
                        {OUTFITS.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => onSetOutfit(o.id)}
                            className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                              activeOutfit === o.id
                                ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: o.swatch }}
                            />
                            <span>{o.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-[#94a3b8]">Hair</span>
                        {HAIRSTYLES.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => onSetHairStyle(h.id)}
                            className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                              activeHair === h.id
                                ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/25"
                              style={{ backgroundColor: h.swatch }}
                            />
                            <span>{h.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={onToggleSunglasses}
                          className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                            shadesOn
                              ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-white'
                              : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                          }`}
                        >
                          <Glasses className="h-3.5 w-3.5" />
                          <span>Shades</span>
                        </button>
                        <button
                          type="button"
                          onClick={onToggleHeistMask}
                          className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                            maskOn
                              ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                              : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                          }`}
                        >
                          <Shield className="h-3.5 w-3.5" />
                          <span>Mask</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {selected === 'jason' && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-[#94a3b8]">Beard</span>
                          {BEARD_STYLES.map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => onSetBeardStyle(b.id)}
                              className={`min-h-[32px] cursor-pointer rounded-lg border px-2 text-[11px] font-semibold whitespace-nowrap ${
                                activeBeard === b.id
                                  ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-white'
                                  : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                              }`}
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-[#94a3b8]">Tattoo</span>
                        {TATTOO_STYLES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onSetTattooStyle(t.id)}
                            className={`min-h-[32px] cursor-pointer rounded-lg border px-2 text-[11px] font-semibold whitespace-nowrap ${
                              activeTattoo === t.id
                                ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-[#94a3b8]">Pose</span>
                        {EMOTES.map((em) => (
                          <button
                            key={em.id}
                            type="button"
                            onClick={() => onPlayLobbyEmote(em.id)}
                            className="min-h-[32px] cursor-pointer rounded-lg border border-white/12 bg-[#141c2d] px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#e2e8f0] hover:border-[#fbbf24]/60 hover:text-white active:scale-[0.97]"
                          >
                            {em.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => charFileRef.current?.click()}
                        className="flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/35 bg-[#102030] px-3 text-[11px] font-semibold whitespace-nowrap text-[#cffafe] hover:border-[#22d3ee]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{customCharName ? `Model: ${customCharName}` : 'Import 3D Model'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* GARAGE TAB */}
                {activeTab === 'garage' && (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                      {LOBBY_STARTER_KINDS.map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => onSetStarterVehicle(kind)}
                          className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                            activeRideKind === kind
                              ? 'border-[#22d3ee] bg-[#22d3ee]/22 text-white'
                              : 'border-white/10 bg-[#121928] text-[#cbd5e1] hover:border-white/25'
                          }`}
                        >
                          <Item3dThumb
                            id={`veh_${kind}`}
                            icons={itemIcons}
                            label={RIDE_LABELS[kind] ?? VEHICLE_SPECS[kind]?.name ?? kind}
                            size="xs"
                          />
                          {RIDE_LABELS[kind] ?? VEHICLE_SPECS[kind]?.name ?? kind}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#94a3b8]">Paint</span>
                        <div className="flex items-center gap-1.5">
                          {LOBBY_PAINT_SWATCHES.map((sw) => {
                            const isSelected = paintHex === sw.hex;
                            return (
                              <button
                                key={sw.label}
                                type="button"
                                aria-label={`Paint ${sw.label}`}
                                title={sw.label}
                                onClick={() => updateVehicleStyle(sw.hex, neonOn, spoilerOn)}
                                className={`h-7 w-7 cursor-pointer rounded-full border-2 transition-transform active:scale-95 ${
                                  isSelected ? 'scale-110 border-white' : 'border-white/25'
                                }`}
                                style={{ background: sw.css }}
                              />
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => updateVehicleStyle(paintHex, !neonOn, spoilerOn)}
                          className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                            neonOn
                              ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                              : 'border-white/10 bg-[#121928] text-[#94a3b8]'
                          }`}
                        >
                          Neon {neonOn ? 'On' : 'Off'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateVehicleStyle(paintHex, neonOn, !spoilerOn)}
                          className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                            spoilerOn
                              ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-white'
                              : 'border-white/10 bg-[#121928] text-[#94a3b8]'
                          }`}
                        >
                          Spoiler {spoilerOn ? 'On' : 'Off'}
                        </button>
                      </div>

                      <div className="font-mono-num flex min-w-[240px] flex-1 items-center gap-3 text-[11px] tabular-nums sm:max-w-md">
                        <div className="flex-1">
                          <div className="flex justify-between text-[#cbd5e1]">
                            <span>Speed</span>
                            <span className="text-[#fbbf24]">{topKmh} km/h</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#f43f5e] to-[#fbbf24]"
                              style={{ width: `${speedPct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between text-[#cbd5e1]">
                            <span>Accel</span>
                            <span>{accelPct}</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#22d3ee]"
                              style={{ width: `${accelPct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between text-[#cbd5e1]">
                            <span>Handling</span>
                            <span>{handlingPct}</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#10b981]"
                              style={{ width: `${handlingPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* WORLD TAB */}
                {activeTab === 'world' && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#94a3b8]">Time</span>
                      <div className="flex gap-1.5">
                        {TIME_OPTIONS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onSetTimeOfDay(t.id)}
                            className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap ${
                              hud.timeOfDay === t.id
                                ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            {renderTimeIcon(t.id)}
                            <span>{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#94a3b8]">Weather</span>
                      <div className="flex gap-1.5">
                        {WEATHER_OPTIONS.map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => onSetWeather(w.id)}
                            className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap ${
                              hud.weather === w.id
                                ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            {w.id === 'clear' && <Sun className="h-3.5 w-3.5 text-[#fde047]" />}
                            {w.id === 'rain' && <CloudRain className="h-3.5 w-3.5 text-[#38bdf8]" />}
                            {w.id === 'storm' && (
                              <CloudLightning className="h-3.5 w-3.5 text-[#c084fc]" />
                            )}
                            <span>{w.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => mapFileRef.current?.click()}
                        disabled={customMap.loading}
                        className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/40 bg-[#102030] px-3 text-xs font-semibold whitespace-nowrap text-[#cffafe] hover:border-[#22d3ee] disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {customMap.loading
                            ? 'Loading 3D Map...'
                            : customMap.active
                              ? 'Replace Custom 3D Map'
                              : 'Import Custom 3D Map'}
                        </span>
                      </button>
                      {customMap.active && customMap.fileName && (
                        <span className="font-mono-num text-[11px] text-[#94a3b8] tabular-nums">
                          {customMap.fileName} ({customMap.widthM}×{customMap.depthM}m)
                        </span>
                      )}
                      {customMap.error && (
                        <span className="text-[11px] text-[#fb7185]">{customMap.error}</span>
                      )}
                    </div>
                  </div>
                )}

                {/* SETTINGS TAB */}
                {activeTab === 'settings' && (
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" />
                      <span className="text-[11px] font-semibold text-[#94a3b8]">Graphics</span>
                      <div className="flex gap-1.5">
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
                            className={`min-h-[36px] cursor-pointer rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                              hud.graphicsQuality === q.id
                                ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                                : 'border-white/10 bg-[#121928] text-[#cbd5e1]'
                            }`}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex min-w-[200px] flex-1 items-center gap-2.5 sm:max-w-xs">
                      <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
                      <span className="text-[11px] font-semibold whitespace-nowrap text-[#94a3b8]">
                        Volume
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        aria-label="Master Volume"
                        value={Math.round(hud.masterVolume * 100)}
                        onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                        className="h-1.5 flex-1 cursor-pointer accent-[#f43f5e]"
                      />
                      <span className="font-mono-num w-10 text-right text-[11px] text-[#e2e8f0] tabular-nums">
                        {hud.muted ? 'Off' : `${Math.round(hud.masterVolume * 100)}%`}
                      </span>
                    </div>

                    <span className="hidden text-[11px] text-[#94a3b8] lg:inline">
                      WASD Move · Mouse Aim/Fire · F Drive · E Interact · H Hide Lobby
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Slim Persistent Dock Bar */}
            <nav
              aria-label="Lobby navigation"
              className="flex items-center justify-between gap-2 px-3 py-1.5 sm:px-6 sm:py-2"
            >
              <div className="flex min-w-0 items-center gap-0.5 overflow-x-auto sm:gap-1">
                {DOCK_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleToggleTab(tab.id)}
                      aria-expanded={isActive}
                      className={`relative flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3.5 ${
                        isActive
                          ? 'bg-white/8 text-white'
                          : 'text-[#cbd5e1] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${isActive ? 'text-[#fb7185]' : 'text-[#94a3b8]'}`} />
                      <span>{tab.label}</span>
                      {isActive && (
                        <span className="absolute inset-x-2.5 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#f43f5e] to-[#fbbf24]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {hud.hasSavedCareer && (
                  <button
                    type="button"
                    onClick={onContinueCareer}
                    className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3 text-xs font-bold whitespace-nowrap text-[#f8fafc] transition-colors hover:bg-white/15 active:scale-[0.98] sm:px-4"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#22d3ee]" />
                    <span>Continue</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStart(selected, spawnId)}
                  className="flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#f43f5e] to-[#f59e0b] px-5 text-xs font-extrabold tracking-wide whitespace-nowrap text-white shadow-lg shadow-[#f43f5e]/25 transition-all hover:brightness-110 active:scale-[0.98] sm:px-7 sm:text-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Play</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
