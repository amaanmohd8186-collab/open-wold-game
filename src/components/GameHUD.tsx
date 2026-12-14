import React, { useEffect, useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BedDouble,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudLightning,
  CloudRain,
  Coffee,
  Compass,
  Crosshair,
  Dices,
  DoorOpen,
  Dumbbell,
  Eye,
  EyeOff,
  Flag,
  Gamepad2,
  Landmark,
  Loader2,
  Map as MapIcon,
  Maximize2,
  Moon,
  Music,
  Pause,
  Radio,
  RotateCw,
  Satellite,
  Scissors,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Smartphone,
  Store,
  Sun,
  Sunrise,
  Sunset,
  Swords,
  Target,
  TrainFront,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Waves,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  EmoteId,
  HairStyleId,
  HudSnapshot,
  InventoryItemId,
  OutfitId,
  ProtagonistId,
  RadioStationId,
  SideJobKind,
  TimeOfDay,
  VehicleKind,
  WeaponAttachmentFlags,
  WeaponId,
} from '../game/types';
import { CHAPTER_MISSIONS } from '../game/world';
import { LifestyleModal } from './LifestyleModal';
import { Minimap } from './Minimap';
import { MobileTouchControls } from './MobileTouchControls';
import { PhoneModal } from './PhoneModal';
import { WorldMapModal } from './WorldMapModal';

interface GameHUDProps {
  hud: HudSnapshot;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onSetDayCycleAuto: (auto: boolean) => void;
  onCycleWeather: () => void;
  onCycleCamera: () => void;
  onCycleRadio: () => void;
  onToggleMute: () => void;
  onSelectChapter: (id: string) => void;
  onSwitchProtagonist: (target?: ProtagonistId) => void;
  onEnterExitVehicle: () => void;
  onInteractSpot: () => void;
  onPause: () => void;
  onAnalogStick: (x: number, y: number) => void;
  onCameraLook: (deltaYaw: number, deltaPitch: number) => void;
  onVirtualControl: (key: 'gas' | 'brake' | 'action', pressed: boolean) => void;
  onJump: () => void;
  onHonk: () => void;
  onSelectWeapon: (id: WeaponId) => void;
  onCycleWeapon: () => void;
  onFire: (firing: boolean) => void;
  onSetAiming: (aiming: boolean) => void;
  onToggleCrouch: () => void;
  onDodgeRoll: () => void;
  onTogglePartnerMode: () => void;
  onReload: () => void;
  onUseItem: (id: InventoryItemId) => void;
  onRequestLandscapeFullscreen: () => void;
  onCloseLifestyleModal: () => void;
  onSleepAtSafehouse: () => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onToggleSunglasses: () => void;
  onToggleHeistMask: () => void;
  onFlightControl: (dir: 'ascend' | 'descend', pressed: boolean) => void;
  onApplyVehicleMod: (
    action: 'color' | 'turbo' | 'neon' | 'spoiler' | 'rim' | 'suspension' | 'tint' | 'horn' | 'truck_art',
  ) => void;
  onSpawnGarageVehicle: (kind: 'pegassi' | 'bike' | 'rickshaw' | 'truck') => void;
  onSpawnSunshineVehicle: (kind: VehicleKind) => void;
  onDeliverImportExport: () => void;
  onStartBankHeist: () => void;
  onBuyWeaponOrAmmo: (id: WeaponId) => void;
  onBuyWeaponAttachment: (mod: keyof WeaponAttachmentFlags) => void;
  onBuyGearPack: (pack: 'armor' | 'medkit') => void;
  onStartSideJob: (kind: SideJobKind) => void;
  onBuyProperty: (id: string) => void;
  onCallPhoneContact: (contact: 'brian' | 'cal' | 'kallu' | 'verma' | 'squad') => void;
  onUploadGlb: (file: File) => void;
  onClearGlb: () => void;
  onSetWaypoint: (x: number, z: number) => void;
  onClearWaypoint: () => void;
  onNitroControl: (pressed: boolean) => void;
  onOpenCasino: () => void;
  onCasinoOutcome: (
    netCashDelta: number,
    respectDelta: number,
    title: string,
    subtitle: string,
  ) => void;
  onCollectEmpireCash: () => void;
  onExecuteCheat: (code: string) => void;
  onDetonateC4: () => void;
  onPostSocialReel: () => void;
  onToggleWeaponWheel: (open: boolean) => void;
  onToggleDualWield: () => void;
  onTriggerHydraulics: () => void;
  onDanceInput: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onToggleHudMinimal: () => void;
  onActivateSpecial: () => void;
  onTriggerEmote: (emote: EmoteId) => void;
  onToggleK9: () => void;
  onRetryLastMission: () => void;
  onFastTravel: (x: number, z: number, label: string, cost?: number) => void;
  onOpenPhotoMode: () => void;
  onOpenStats: () => void;
  onToggleAutoDrs: () => void;
  onToggleFestivalMode: () => void;
  onSwingCricketBat: () => void;
  onTravelToIndiaState: (stateId: string) => void;
  onToggleVipSiren: () => void;
  onSyncRealIndianPlace: (name: string, lat: number, lng: number, isVillageHint?: boolean) => void;
  onToggleRealIndiaSync: () => void;
  onEnterRealWorldLocation: (name: string, lat: number, lng: number, isVillageHint?: boolean) => void;
  onExitRealWorldMode: () => void;
}

const WantedStar: React.FC<{ active: boolean }> = ({ active }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" className="lg:h-4 lg:w-4" aria-hidden="true">
    <polygon
      points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"
      fill={active ? '#f43f5e' : 'none'}
      stroke={active ? '#fda4af' : '#64748b'}
      strokeWidth="1.7"
    />
  </svg>
);

const HAIR_HEX: Record<ProtagonistId, Record<HairStyleId, string>> = {
  jason: { default: '#4a3424', blonde: '#d9a441', crimson: '#7f1d1d', fade: '#18181b' },
  lucia: { default: '#1c1412', blonde: '#c29248', crimson: '#881337', fade: '#09090b' },
};

const OUTFIT_HEX: Record<ProtagonistId, Record<OutfitId, string>> = {
  jason: { vice: '#2f5d50', kurta: '#d97706', tactical: '#18181b', neon: '#0284c7' },
  lucia: { vice: '#e11d48', kurta: '#f59e0b', tactical: '#18181b', neon: '#9333ea' },
};

const ProtagonistPortrait: React.FC<{
  who: ProtagonistId;
  outfit: OutfitId;
  hair: HairStyleId;
  sunglasses: boolean;
  mask: boolean;
  wanted: number;
}> = ({ who, outfit, hair, sunglasses, mask, wanted }) => {
  const skin = who === 'jason' ? '#d29c76' : '#c68863';
  const hairCol = HAIR_HEX[who][hair];
  const topCol = OUTFIT_HEX[who][outfit];
  return (
    <div
      className={`relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border bg-[#0f172a] lg:h-11 lg:w-11 ${
        wanted > 0 ? 'border-[#f43f5e]' : 'border-[#22d3ee]/45'
      }`}
    >
      <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="viceBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={who === 'lucia' ? '#881337' : '#0f766e'} stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" fill="url(#viceBg)" />
        {/* Shoulders */}
        <path d="M5,40 C7,30 13,27 20,27 C27,27 33,30 35,40 Z" fill={topCol} />
        {/* Neck */}
        <rect x="17" y="22" width="6" height="7" rx="2" fill={skin} />
        {/* Ponytail for Lucia */}
        {who === 'lucia' && <ellipse cx="29" cy="18" rx="4" ry="7" fill={hairCol} />}
        {/* Head */}
        <ellipse cx="20" cy="16.5" rx="7.2" ry="8.4" fill={skin} />
        {/* Hair cap */}
        <path d="M12.5,15 C12.5,8.5 16,6.5 20,6.5 C24,6.5 27.5,8.5 27.5,15 C25,11.5 15,11.5 12.5,15 Z" fill={hairCol} />
        {/* Eyes or Sunglasses */}
        {sunglasses ? (
          <g fill="#09090b" stroke="#cbd5e1" strokeWidth="0.6">
            <rect x="13.8" y="13.8" width="5.4" height="3.2" rx="1" />
            <rect x="20.8" y="13.8" width="5.4" height="3.2" rx="1" />
            <line x1="19.2" y1="15" x2="20.8" y2="15" />
          </g>
        ) : (
          <g fill="#0f172a">
            <circle cx="17" cy="15.5" r="1.05" />
            <circle cx="23" cy="15.5" r="1.05" />
          </g>
        )}
        {/* Tactical Mask or Smile */}
        {mask ? (
          <path d="M13.2,17.8 L26.8,17.8 L25.2,23.8 C22,25.2 18,25.2 14.8,23.8 Z" fill="#18181b" />
        ) : (
          <path d="M17.5,20.5 Q20,22 22.5,20.5" stroke="#7c2d12" strokeWidth="1" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};

const isCompactTouchDevice = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth < 1024 ||
    window.innerHeight < 560
  );
};

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  onSetTimeOfDay,
  onSetDayCycleAuto,
  onCycleWeather,
  onCycleCamera,
  onCycleRadio,
  onToggleMute,
  onSelectChapter,
  onSwitchProtagonist,
  onEnterExitVehicle,
  onInteractSpot,
  onPause,
  onAnalogStick,
  onCameraLook,
  onVirtualControl,
  onJump,
  onHonk,
  onSelectWeapon,
  onCycleWeapon,
  onFire,
  onSetAiming,
  onToggleCrouch,
  onDodgeRoll,
  onTogglePartnerMode,
  onReload,
  onUseItem,
  onRequestLandscapeFullscreen,
  onCloseLifestyleModal,
  onSleepAtSafehouse,
  onSetOutfit,
  onSetHairStyle,
  onToggleSunglasses,
  onToggleHeistMask,
  onFlightControl,
  onApplyVehicleMod,
  onSpawnGarageVehicle,
  onSpawnSunshineVehicle,
  onDeliverImportExport,
  onStartBankHeist,
  onBuyWeaponOrAmmo,
  onBuyWeaponAttachment,
  onBuyGearPack,
  onStartSideJob,
  onBuyProperty,
  onCallPhoneContact,
  onUploadGlb,
  onClearGlb,
  onSetWaypoint,
  onClearWaypoint,
  onNitroControl,
  onOpenCasino,
  onCasinoOutcome,
  onCollectEmpireCash,
  onExecuteCheat,
  onDetonateC4,
  onPostSocialReel,
  onToggleWeaponWheel,
  onToggleDualWield,
  onTriggerHydraulics,
  onDanceInput,
  onToggleHudMinimal,
  onActivateSpecial,
  onTriggerEmote,
  onToggleK9,
  onRetryLastMission,
  onFastTravel,
  onOpenPhotoMode,
  onOpenStats,
  onToggleAutoDrs,
  onToggleFestivalMode,
  onSwingCricketBat,
  onTravelToIndiaState,
  onToggleVipSiren,
  onSyncRealIndianPlace,
  onToggleRealIndiaSync,
  onEnterRealWorldLocation,
  onExitRealWorldMode,
}) => {
  const [dockOpen, setDockOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [touchMode, setTouchMode] = useState<boolean>(isCompactTouchDevice);

  useEffect(() => {
    const syncTouchMode = () => {
      if (isCompactTouchDevice()) {
        setTouchMode(true);
      }
    };
    window.addEventListener('resize', syncTouchMode);
    return () => window.removeEventListener('resize', syncTouchMode);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyP' && !e.shiftKey) {
        setPhoneOpen((v) => !v);
      } else if (e.code === 'KeyM') {
        setMapOpen((v) => !v);
      } else if (e.code === 'Escape') {
        setMapOpen(false);
        setPhoneOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const characterLabel = hud.protagonist === 'jason' ? 'Jason Duval' : 'Lucia Caminos';
  const activeWeapon = hud.weapons.find((w) => w.id === hud.equippedWeapon);

  const SpotIcon =
    hud.nearbySpot?.kind === 'gym'
      ? Dumbbell
      : hud.nearbySpot?.kind === 'chai' || hud.nearbySpot?.kind === 'mansion_lounge'
        ? Coffee
        : hud.nearbySpot?.kind === 'arms'
          ? Shield
          : hud.nearbySpot?.kind === 'safehouse' || hud.nearbySpot?.kind === 'mansion'
            ? BedDouble
            : hud.nearbySpot?.kind === 'barber'
              ? Scissors
              : hud.nearbySpot?.kind === 'garage' || hud.nearbySpot?.kind === 'pay_n_spray'
                ? Wrench
                : hud.nearbySpot?.kind === 'street_race'
                  ? Flag
                  : hud.nearbySpot?.kind === 'heist'
                    ? ShieldAlert
                    : hud.nearbySpot?.kind === 'malibu'
                      ? Music
                      : hud.nearbySpot?.kind === 'casino'
                        ? Dices
                        : hud.nearbySpot?.kind === 'ferris'
                          ? Compass
                          : hud.nearbySpot?.kind === 'atm'
                            ? Landmark
                            : hud.nearbySpot?.kind === 'boxing'
                              ? Swords
                              : hud.nearbySpot?.kind === 'yacht_heist'
                                ? Anchor
                                : hud.nearbySpot?.kind === 'metro_station'
                                  ? TrainFront
                                  : hud.nearbySpot?.kind === 'boat_race'
                                    ? Waves
                                    : hud.nearbySpot?.kind === 'shooting_range'
                                      ? Target
                                      : hud.nearbySpot?.kind === 'dance'
                                        ? Music
                                        : hud.nearbySpot?.kind === 'gully_cricket'
                                          ? Trophy
                                          : hud.nearbySpot?.kind === 'kisan_job'
                                            ? Flag
                                            : hud.nearbySpot?.kind === 'cargo_job'
                                              ? Zap
                                              : hud.nearbySpot?.kind === 'patang'
                                                ? Sun
                                                : hud.nearbySpot?.kind === 'interior_exit'
                                                  ? DoorOpen
                                                  : Store;

  const WeatherIcon =
    hud.weather === 'storm' ? CloudLightning : hud.weather === 'rain' ? CloudRain : Sun;
  const weatherLabel =
    hud.weather === 'storm' ? 'Storm' : hud.weather === 'rain' ? 'Rain' : 'Clear';

  const radioLabels: Record<RadioStationId, string> = {
    off: 'Radio Off',
    flash_fm: 'Flash FM',
    fever_105: 'Fever 105',
    vice_rock: 'V-Rock',
    desi_mirchi: 'Desi Mirchi FM',
    punjabi_bass: 'Punjabi Bass FM',
  };
  const radioLabel = radioLabels[hud.radioStation];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:px-4 sm:py-3 lg:p-5">
      {/* Nitro Active Edge Speed Glow */}
      {hud.nitroActive && hud.mode === 'driving' && !hud.outcomeOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 border-[3px] border-[#22d3ee]/45 shadow-[inset_0_0_85px_rgba(34,211,238,0.28)]"
        />
      )}
      {/* Slow-Motion Radial Weapon Wheel Overlay (Hold Q or Wheel button) */}
      {hud.weaponWheelOpen && !hud.outcomeOverlay && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#060911]/70">
          <div className="relative h-[320px] w-[320px] rounded-full border-2 border-[#22d3ee]/45 bg-[#090d16]/90 shadow-2xl sm:h-[360px] sm:w-[360px]">
            {/* Center Hub Info */}
            <div className="absolute top-1/2 left-1/2 flex h-[116px] w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#f43f5e]/55 bg-[#111827] p-2 text-center shadow-lg">
              <div className="text-[9px] font-bold tracking-widest text-[#22d3ee] uppercase">
                SLOW-MO WHEEL
              </div>
              <div className="mt-1 truncate text-xs font-bold text-[#f8fafc]">
                {activeWeapon?.shortName ?? 'FISTS'}
              </div>
              {activeWeapon && !activeWeapon.isMelee && (
                <div className="font-mono-num text-[10px] text-[#fbbf24]">
                  {activeWeapon.ammo}/{activeWeapon.reserveAmmo}
                </div>
              )}
              {(hud.equippedWeapon === 'pistol' || hud.equippedWeapon === 'smg') && (
                <button
                  type="button"
                  onClick={() => onToggleDualWield()}
                  className={`mt-1.5 cursor-pointer rounded px-2 py-0.5 text-[9px] font-bold ${
                    hud.dualWield ? 'bg-[#f43f5e] text-white' : 'bg-[#1e293b] text-[#cbd5e1]'
                  }`}
                >
                  {hud.dualWield ? 'DUAL ON [Z]' : 'DUAL [Z]'}
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleWeaponWheel(false)}
                className="mt-1 cursor-pointer text-[9px] font-semibold text-[#94a3b8] hover:text-white"
              >
                Close
              </button>
            </div>

            {/* Radial Weapon Wedges */}
            {hud.weapons
              .filter((w) => w.unlocked)
              .slice(0, 12)
              .map((w, idx, arr) => {
                const angle = (idx / arr.length) * Math.PI * 2 - Math.PI / 2;
                const radiusPct = 37;
                const left = 50 + Math.cos(angle) * radiusPct;
                const top = 50 + Math.sin(angle) * radiusPct;
                const selected = hud.equippedWeapon === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      onSelectWeapon(w.id);
                      onToggleWeaponWheel(false);
                    }}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    className={`absolute flex h-12 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 text-center transition-transform hover:scale-105 ${
                      selected
                        ? 'border-[#f43f5e] bg-[#f43f5e] text-white shadow-lg'
                        : 'border-white/15 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]'
                    }`}
                  >
                    <span className="truncate text-[10px] font-bold">{w.shortName}</span>
                    {!w.isMelee && (
                      <span className="font-mono-num text-[9px] opacity-85">
                        {w.ammo + w.reserveAmmo}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Malibu Club Neon Dance Floor Rhythm Overlay */}
      {hud.danceMiniGame && !hud.outcomeOverlay && (
        <div className="pointer-events-auto fixed bottom-24 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 rounded-2xl border border-[#f43f5e]/60 bg-[#090d16]/94 px-5 py-3 shadow-2xl">
          <div className="flex w-full items-center justify-between gap-4 text-xs font-bold">
            <span className="text-[#f43f5e]">MALIBU DANCE FLOOR</span>
            <span className="font-mono-num text-[#22d3ee]">Score: {hud.danceMiniGame.score}</span>
            <span className="font-mono-num text-[#facc15]">
              {hud.danceMiniGame.combo}x · {Math.ceil(hud.danceMiniGame.timeLeft)}s
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#f43f5e] transition-[width] duration-75"
              style={{ width: `${Math.round(hud.danceMiniGame.beatProgress * 100)}%` }}
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            {(
              [
                { dir: 'left', keyLabel: 'A', Icon: ArrowLeft },
                { dir: 'up', keyLabel: 'W', Icon: ArrowUp },
                { dir: 'down', keyLabel: 'S', Icon: ArrowDown },
                { dir: 'right', keyLabel: 'D', Icon: ArrowRight },
              ] as const
            ).map(({ dir, keyLabel, Icon }) => {
              const active = hud.danceMiniGame?.targetDir === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  onClick={() => onDanceInput(dir)}
                  className={`flex h-12 w-12 cursor-pointer flex-col items-center justify-center rounded-xl border-2 font-bold transition-transform active:scale-95 ${
                    active
                      ? 'scale-105 border-[#22d3ee] bg-[#f43f5e] text-white shadow-lg'
                      : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[9px]">{keyLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WASTED / BUSTED Slow-Motion Cinematic Overlay */}
      {hud.outcomeOverlay && (
        <div
          className={`pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center ${
            hud.outcomeOverlay.kind === 'wasted' ? 'bg-[#450a0a]/60' : 'bg-[#082f49]/60'
          }`}
          aria-live="assertive"
        >
          <div className="border-y-2 border-white/25 bg-[#090d16]/90 px-10 py-4 text-center shadow-2xl">
            <div
              className={`font-display text-5xl font-black tracking-[0.22em] uppercase sm:text-6xl ${
                hud.outcomeOverlay.kind === 'wasted' ? 'text-[#f43f5e]' : 'text-[#38bdf8]'
              }`}
            >
              {hud.outcomeOverlay.kind === 'wasted' ? 'WASTED' : 'BUSTED'}
            </div>
            <div className="mt-1.5 text-xs font-semibold tracking-wider text-[#e2e8f0] uppercase sm:text-sm">
              {hud.outcomeOverlay.subtitle}
            </div>
          </div>
        </div>
      )}

      {/* High-Speed & Nitro Radial Speed-Lines Overlay (Zero-Lag GPU Composited) */}
      {hud.mode === 'driving' &&
        !hud.outcomeOverlay &&
        (hud.nitroActive || hud.speedKmh >= 120) && (
          <div
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-200"
            style={{
              opacity: hud.nitroActive
                ? 0.42
                : Math.min(0.32, Math.max(0.08, (hud.speedKmh - 115) / 260)),
              backgroundImage: hud.nitroActive
                ? 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(34,211,238,0.38) 0deg 0.7deg, transparent 0.7deg 5.5deg, rgba(244,63,94,0.28) 5.5deg 6.1deg, transparent 6.1deg 11deg)'
                : 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(248,250,252,0.24) 0deg 0.6deg, transparent 0.6deg 9deg)',
              WebkitMaskImage:
                'radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.45) 72%, rgba(0,0,0,1) 100%)',
              maskImage:
                'radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.45) 72%, rgba(0,0,0,1) 100%)',
            }}
            aria-hidden="true"
          />
        )}

      {/* First-Person Cockpit Steering Wheel & Dashboard Overlay */}
      {hud.mode === 'driving' && hud.cameraMode === 'cockpit' && !hud.outcomeOverlay && (
        <div
          className="pointer-events-none fixed bottom-0 left-1/2 z-0 flex -translate-x-1/2 flex-col items-center"
          aria-hidden="true"
        >
          <div className="mb-[-18px] flex items-center gap-3 rounded-t-2xl border border-b-0 border-white/15 bg-[#090d16]/92 px-4 py-1.5 shadow-xl">
            <div className="text-center">
              <div className="font-mono-num text-base font-black leading-none text-[#22d3ee]">
                {hud.speedKmh}
              </div>
              <div className="text-[8px] font-bold tracking-wider text-[#94a3b8]">KM/H</div>
            </div>
            <div className="h-5 w-px bg-white/15" />
            <div className="text-center">
              <div className="font-mono-num text-xs font-bold leading-none text-[#fbbf24]">
                {hud.nitroActive ? 'NOS!' : `${Math.round(hud.nitroFuel)}%`}
              </div>
              <div className="text-[8px] font-bold tracking-wider text-[#94a3b8]">BOOST</div>
            </div>
            {hud.vehicleHp !== null && (
              <>
                <div className="h-5 w-px bg-white/15" />
                <div className="text-center">
                  <div
                    className={`font-mono-num text-xs font-bold leading-none ${
                      hud.vehicleHp < 35 ? 'text-[#f43f5e]' : 'text-[#10b981]'
                    }`}
                  >
                    {hud.vehicleHp}%
                  </div>
                  <div className="text-[8px] font-bold tracking-wider text-[#94a3b8]">HULL</div>
                </div>
              </>
            )}
          </div>
          <svg
            width="156"
            height="92"
            viewBox="0 0 160 96"
            className="opacity-95 drop-shadow-2xl"
          >
            <g
              transform={`translate(80 76) rotate(${(-hud.vehicleSteerAngle * 145).toFixed(1)})`}
            >
              <circle cx="0" cy="0" r="62" fill="none" stroke="#1e293b" strokeWidth="14" />
              <circle cx="0" cy="0" r="62" fill="none" stroke="#0f172a" strokeWidth="9" />
              <path d="M -52,-30 A 60 60 0 0 1 52,-30" fill="none" stroke="#f43f5e" strokeWidth="3.5" />
              <line x1="-58" y1="0" x2="-16" y2="0" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
              <line x1="58" y1="0" x2="16" y2="0" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
              <line x1="0" y1="16" x2="0" y2="58" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
              <circle cx="0" cy="0" r="18" fill="#0f172a" stroke="#475569" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="5" fill="#22d3ee" />
            </g>
          </svg>
        </div>
      )}

      {/* Sniper Scope Optical Overlay */}
      {hud.isSniperScoped && (
        <div
          className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                'radial-gradient(circle at center, transparent 22%, rgba(4, 7, 14, 0.96) 36%)',
            }}
          />
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute h-[58vmin] w-[58vmin]"
          >
            <circle cx="100" cy="100" r="88" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1="8" y1="100" x2="88" y2="100" stroke="#e2e8f0" strokeOpacity="0.75" strokeWidth="0.9" />
            <line x1="112" y1="100" x2="192" y2="100" stroke="#e2e8f0" strokeOpacity="0.75" strokeWidth="0.9" />
            <line x1="100" y1="8" x2="100" y2="88" stroke="#e2e8f0" strokeOpacity="0.75" strokeWidth="0.9" />
            <line x1="100" y1="112" x2="100" y2="192" stroke="#e2e8f0" strokeOpacity="0.75" strokeWidth="0.9" />
            <circle cx="100" cy="100" r="2.2" fill={hud.aimTargetHostile ? '#f43f5e' : '#22d3ee'} />
          </svg>
        </div>
      )}

      {/* Dynamic Center Aim Reticle (On Foot or Drive-By) */}
      {!hud.isSniperScoped &&
        ((hud.mode === 'foot' &&
          !hud.isSwimming &&
          !hud.isParachuting &&
          !hud.isRidingFerris &&
          !hud.isRidingMetro &&
          !hud.workoutActive) ||
          (hud.mode === 'driving' &&
            (hud.equippedWeapon === 'pistol' ||
              hud.equippedWeapon === 'katta' ||
              hud.equippedWeapon === 'taser' ||
              hud.equippedWeapon === 'smg' ||
              hud.equippedWeapon === 'grenade' ||
              hud.equippedWeapon === 'sticky_c4' ||
              hud.equippedWeapon === 'molotov'))) && (
          <div
            className="pointer-events-none fixed top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            <div
              className={`relative rounded-full border transition-all duration-100 ${
                hud.isAiming ? 'h-3.5 w-3.5' : 'h-6 w-6'
              } ${hud.aimTargetHostile ? 'border-[#f43f5e]' : 'border-white/50'}`}
            >
              <div
                className={`absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  hud.aimTargetHostile ? 'bg-[#f43f5e]' : 'bg-white/85'
                }`}
              />
            </div>
          </div>
        )}

      {/* Directional Hit Damage Indicator Arc */}
      {hud.damageIndicator && !hud.outcomeOverlay && (
        <div
          className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div
            className="h-56 w-56 sm:h-72 sm:w-72"
            style={{
              transform: `rotate(${hud.damageIndicator.angleRad}rad)`,
              opacity: Math.min(0.95, hud.damageIndicator.intensity),
            }}
          >
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <path
                d="M 28 12 A 44 44 0 0 1 72 12"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Signature Special Skill Edge Highlight */}
      {hud.specialActive && !hud.outcomeOverlay && (
        <div
          className={`pointer-events-none fixed inset-0 z-0 border-[3px] ${
            hud.protagonist === 'jason' ? 'border-[#22d3ee]/50' : 'border-[#fbbf24]/55'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Floating Action & Reward Popups */}
      {hud.actionPopups.length > 0 && !hud.outcomeOverlay && (
        <div className="pointer-events-none fixed top-36 right-3 z-20 flex flex-col items-end gap-1 sm:right-5">
          {hud.actionPopups.map((pop) => (
            <div
              key={pop.id}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold shadow-lg ${
                pop.tone === 'cash'
                  ? 'border-[#34d399]/60 bg-[#052e16]/90 text-[#6ee7b7]'
                  : pop.tone === 'gold'
                    ? 'border-[#fbbf24]/65 bg-[#0b101a]/92 text-[#fde047]'
                    : pop.tone === 'alert'
                      ? 'border-[#f43f5e]/65 bg-[#450a0a]/90 text-[#fda4af]'
                      : pop.tone === 'cyan'
                        ? 'border-[#22d3ee]/65 bg-[#082f49]/90 text-[#67e8f9]'
                        : 'border-white/25 bg-[#0b101a]/90 text-[#f8fafc]'
              }`}
            >
              {pop.text}
            </div>
          ))}
        </div>
      )}

      {/* Clean / Minimal HUD Restore Pill */}
      {hud.hudMinimal && (
        <div className="pointer-events-auto fixed top-3 right-3 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleHudMinimal}
            className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#22d3ee]/50 bg-[#0b101a]/90 px-3 text-xs font-semibold text-[#ecfeff] shadow-lg"
          >
            <Eye className="h-4 w-4 text-[#22d3ee]" />
            <span>Show HUD (Shift+H)</span>
          </button>
        </div>
      )}

      {/* TOP BAR ROW (GTA San Andreas Compact Layout) */}
      <div
        className={`relative z-10 flex items-start justify-between gap-2 sm:gap-4 ${
          hud.hudMinimal ? 'hidden' : ''
        }`}
      >
        {touchMode ? (
          <Minimap
            playerX={hud.playerX}
            playerZ={hud.playerZ}
            playerHeading={hud.playerHeading}
            district={hud.district}
            blips={hud.blips}
            landmarks={hud.landmarks}
            customWaypoint={hud.customWaypoint}
            realWorldMode={hud.realWorldMode}
            realWorldRoads={hud.realWorldRoads}
            onOpenWorldMap={() => setMapOpen(true)}
          />
        ) : (
          <div className="w-[140px] shrink-0" />
        )}

        {/* Top-Center: Free Fire Quick Bar + Story Dialogue Banner */}
        <div className="flex max-w-[260px] flex-1 flex-col items-center gap-1.5 sm:max-w-md">
          {touchMode && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Open story and settings menu"
                className="flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-xl border border-[#f43f5e]/40 bg-[#0b101a]/88 px-2.5 text-xs font-medium text-[#f8fafc]"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#22d3ee]" />
                <span>Menu</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchProtagonist()}
                aria-label="Switch Jason or Lucia"
                className="flex h-10 items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#0b101a]/88 px-2.5 text-[11px] font-semibold text-[#f8fafc]"
              >
                <Users className="h-3.5 w-3.5 text-[#f43f5e]" />
                <span>{hud.protagonist === 'jason' ? 'Jason' : 'Lucia'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                aria-label="Open World Map"
                className="flex h-10 items-center justify-center gap-1 rounded-xl border border-[#facc15]/45 bg-[#0b101a]/88 px-2.5 text-[11px] font-semibold text-[#facc15]"
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Map</span>
              </button>
              <button
                type="button"
                onClick={() => setPhoneOpen(true)}
                aria-label="Open smartphone"
                className="flex h-10 items-center justify-center gap-1 rounded-xl border border-[#22d3ee]/45 bg-[#0b101a]/88 px-2.5 text-[11px] font-semibold text-[#22d3ee]"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Phone</span>
              </button>
              <button
                type="button"
                onClick={onRequestLandscapeFullscreen}
                aria-label="Fullscreen landscape mode"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#22d3ee]/40 bg-[#0b101a]/88 text-[#22d3ee]"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onPause}
                aria-label="Pause game"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b101a]/88 text-[#f8fafc]"
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>
          )}

          {touchMode && mobileMenuOpen && (
            <div className="pointer-events-auto flex w-[264px] flex-col gap-2 rounded-xl border border-[#f43f5e]/45 bg-[#0b101a]/95 p-3 shadow-2xl">
              <div className="flex items-center justify-between text-[11px] text-[#cbd5e1]">
                <span className="flex items-center gap-1 font-mono-num font-semibold text-[#fbbf24]">
                  <Clock className="h-3.5 w-3.5" />
                  {hud.gameTimeFormatted}
                </span>
                <button
                  type="button"
                  onClick={() => onSetDayCycleAuto(!hud.dayCycleAuto)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                    hud.dayCycleAuto ? 'bg-[#10b981] text-[#052e16]' : 'bg-[#141c2b] text-[#94a3b8]'
                  }`}
                >
                  {hud.dayCycleAuto ? 'Cycle: Auto' : 'Cycle: Paused'}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#141c2b] p-1">
                {(
                  [
                    { id: 'dawn', label: 'Dawn', icon: Sunrise },
                    { id: 'day', label: 'Day', icon: Sun },
                    { id: 'golden', label: 'Sunset', icon: Sunset },
                    { id: 'night', label: 'Night', icon: Moon },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSetTimeOfDay(id)}
                    className={`flex min-h-[36px] flex-col items-center justify-center rounded-md px-1 text-[10px] font-medium ${
                      hud.timeOfDay === id ? 'bg-[#f43f5e] text-white' : 'text-[#e2e8f0]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <select
                aria-label="Select story mission"
                value={hud.activeMission?.id ?? ''}
                onChange={(e) => {
                  if (e.target.value) {
                    onSelectChapter(e.target.value);
                    setMobileMenuOpen(false);
                  }
                }}
                className="min-h-[38px] rounded-lg border border-white/15 bg-[#141c2b] px-2 text-xs font-medium text-[#f8fafc]"
              >
                <option value="">Jump to Mission...</option>
                {CHAPTER_MISSIONS.map((c) => {
                  const medal = hud.missionMedals[c.chapterNum];
                  const badge = medal ? ` [${medal.toUpperCase()}]` : '';
                  return (
                    <option key={c.id} value={c.id}>
                      M{c.chapterNum}: {c.chapterName}
                      {badge}
                    </option>
                  );
                })}
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onCycleWeather}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#22d3ee]/40 bg-[#141c2b] px-1 text-xs font-medium text-[#f8fafc]"
                >
                  <WeatherIcon className="h-3.5 w-3.5 text-[#38bdf8]" />
                  <span>{weatherLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onCycleRadio}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#f43f5e]/40 bg-[#141c2b] px-1 text-xs font-medium text-[#f8fafc]"
                >
                  <Radio className="h-3.5 w-3.5 text-[#f43f5e]" />
                  <span>{radioLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onCycleCamera}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-white/15 bg-[#141c2b] px-1 text-xs font-medium text-[#f8fafc]"
                >
                  <Camera className="h-3.5 w-3.5 text-[#22d3ee]" />
                  <span className="capitalize">{hud.cameraMode}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-white/15 bg-[#141c2b] px-1 text-xs font-medium text-[#f8fafc]"
                >
                  {hud.muted ? (
                    <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#22d3ee]" />
                  )}
                  <span>{hud.muted ? 'Muted' : 'Audio'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPhotoMode();
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#22d3ee]/35 bg-[#141c2b] px-1 text-xs font-medium text-[#67e8f9]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenStats();
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#fbbf24]/35 bg-[#141c2b] px-1 text-xs font-medium text-[#fde68a]"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Stats</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleFestivalMode}
                  className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1 text-xs font-medium ${
                    hud.festivalMode
                      ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-[#fde68a]'
                      : 'border-white/15 bg-[#141c2b] text-[#f8fafc]'
                  }`}
                >
                  <span>Diwali {hud.festivalMode ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleAutoDrs}
                  className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1 text-xs font-medium ${
                    hud.autoDrs
                      ? 'border-[#10b981] bg-[#10b981]/20 text-[#6ee7b7]'
                      : 'border-white/15 bg-[#141c2b] text-[#f8fafc]'
                  }`}
                >
                  <span>60FPS {hud.autoDrs ? 'AUTO' : '100%'}</span>
                </button>
                {hud.mode === 'driving' && (
                  <button
                    type="button"
                    onClick={onToggleVipSiren}
                    className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1 text-xs font-medium ${
                      hud.vipSirenOn
                        ? 'animate-pulse border-[#ef4444] bg-[#ef4444]/25 text-[#fca5a5]'
                        : 'border-white/15 bg-[#141c2b] text-[#fde68a]'
                    }`}
                  >
                    <span>Lal Batti {hud.vipSirenOn ? 'ON' : 'OFF'}</span>
                  </button>
                )}
              </div>
              {hud.lastFailedChapterId && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onRetryLastMission();
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#f43f5e]/55 bg-[#f43f5e]/15 px-2 text-xs font-bold text-[#fda4af]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Retry Last Mission</span>
                </button>
              )}
            </div>
          )}

          {hud.storyBanner && (
            <div
              className={`rounded-lg border px-3 py-1 text-center shadow-lg sm:px-4 sm:py-1.5 ${
                hud.storyBanner.tone === 'neon'
                  ? 'border-[#22d3ee]/50 bg-[#0b101a]/92 text-[#ecfeff]'
                  : hud.storyBanner.tone === 'alert'
                    ? 'border-[#f43f5e]/60 bg-[#0b101a]/92 text-[#ffe4e6]'
                    : 'border-[#fbbf24]/50 bg-[#0b101a]/92 text-[#f8fafc]'
              }`}
            >
              <div className="font-display text-xs font-bold tracking-wide sm:text-sm">
                {hud.storyBanner.title}
              </div>
              <div className="text-[10px] text-[#e2e8f0]/88 sm:text-xs">
                {hud.storyBanner.subtitle}
              </div>
            </div>
          )}

          {hud.npcChatter && (
            <div className="rounded-lg border border-[#22d3ee]/40 bg-[#0b101a]/90 px-3 py-1 text-center shadow-md">
              <span className="text-[10px] font-bold text-[#22d3ee] uppercase">
                {hud.npcChatter.speaker}:{' '}
              </span>
              <span className="text-[11px] text-[#f8fafc]">{hud.npcChatter.line}</span>
            </div>
          )}

          {hud.robberyState && (
            <div className="w-[230px] rounded-xl border border-[#f43f5e]/75 bg-[#0b101a]/94 px-3 py-2 text-center shadow-xl">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#fda4af] uppercase">
                <span>HOLDING UP · {hud.robberyState.storeName}</span>
                <span className="font-mono-num text-[#facc15]">
                  {hud.robberyState.progressPct}%
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#f43f5e] transition-[width] duration-75"
                  style={{ width: `${hud.robberyState.progressPct}%` }}
                />
              </div>
            </div>
          )}

          {hud.activeBoxingMatch && (
            <div className="w-[260px] rounded-xl border border-[#f97316]/75 bg-[#0b101a]/94 px-3 py-2 shadow-xl">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#fdba74] uppercase">
                <span>CHOR BAZAAR · ROUND {hud.activeBoxingMatch.level}</span>
                <span className="font-mono-num text-[#22c55e]">
                  ${hud.activeBoxingMatch.prize.toLocaleString()} PRIZE
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <div className="flex justify-between font-semibold text-[#67e8f9]">
                    <span>YOU</span>
                    <span className="font-mono-num">{Math.round(hud.health)}</span>
                  </div>
                  <div className="mt-0.5 h-1.5 overflow-hidden rounded bg-white/15">
                    <div
                      className="h-full bg-[#22d3ee]"
                      style={{ width: `${Math.min(100, (hud.health / Math.max(100, hud.maxHealth)) * 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-[#fda4af]">
                    <span className="truncate">{hud.activeBoxingMatch.opponentName}</span>
                    <span className="font-mono-num">{hud.activeBoxingMatch.opponentHp}</span>
                  </div>
                  <div className="mt-0.5 h-1.5 overflow-hidden rounded bg-white/15">
                    <div
                      className="h-full bg-[#ef4444]"
                      style={{
                        width: `${Math.min(100, (hud.activeBoxingMatch.opponentHp / Math.max(1, hud.activeBoxingMatch.opponentMaxHp)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {hud.railCrossingClosed && (
            <div className="flex items-center gap-1.5 rounded-lg border border-[#ef4444]/80 bg-[#450a0a]/92 px-3 py-1 text-[11px] font-bold tracking-wide text-[#fecaca] shadow-lg">
              <TrainFront className="h-3.5 w-3.5 text-[#facc15]" />
              <span>RAILWAY PHATAK CLOSED · EXPRESS TRAIN CROSSING</span>
            </div>
          )}

          {hud.gullyCricketState && (
            <div className="pointer-events-auto w-[264px] rounded-xl border border-[#22c55e]/75 bg-[#0b101a]/95 p-3 text-center shadow-2xl">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#34d399] uppercase">
                <span>GULLY CRICKET MATCH</span>
                <span className="font-mono-num text-[#fbbf24]">
                  BALLS LEFT: {hud.gullyCricketState.ballsLeft}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-center gap-2">
                <span className="font-mono-num text-2xl font-black text-[#f8fafc]">
                  {hud.gullyCricketState.runs}
                </span>
                <span className="text-xs font-semibold text-[#94a3b8]">
                  / {hud.gullyCricketState.targetRuns} TARGET · ${hud.gullyCricketState.prize.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={onSwingCricketBat}
                className="mt-2.5 flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#22c55e] text-xs font-extrabold tracking-wide text-[#052e16] uppercase shadow-md hover:bg-[#4ade80] active:scale-[0.98]"
              >
                SWING BAT [SPACE]
              </button>
            </div>
          )}

          {hud.stealthTargetReady && !hud.robberyState && (
            <div className="rounded-lg border border-[#22d3ee]/70 bg-[#0b101a]/92 px-3 py-1 text-[11px] font-bold tracking-wide text-[#67e8f9] shadow-md">
              [LMB / Melee] SILENT STEALTH TAKEDOWN READY
            </div>
          )}

          {hud.realWorldLoading && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-[#10b981]/60 bg-[#052e16]/95 px-3.5 py-2 text-xs font-bold text-[#a7f3d0] shadow-xl">
              <Loader2 className="h-4 w-4 animate-spin text-[#34d399]" />
              <span>Building Live 3D GPS Roads &amp; Houses...</span>
            </div>
          )}

          {hud.realWorldMode && !hud.realWorldLoading && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#10b981]/60 bg-[#0b101a]/92 px-3 py-1.5 shadow-xl">
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#34d399]">
                <Satellite className="h-3.5 w-3.5" />
                <span className="max-w-[160px] truncate">{hud.realWorldPlaceName ?? 'Live GPS 3D'}</span>
              </span>
              <button
                type="button"
                onClick={onExitRealWorldMode}
                className="flex min-h-[28px] cursor-pointer items-center gap-1 rounded-lg border border-[#f43f5e]/55 bg-[#4c0519]/90 px-2.5 text-[11px] font-bold text-[#ffe4e6] hover:bg-[#881337]"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Exit to Bharat</span>
              </button>
            </div>
          )}
        </div>

        {/* Top-Right Compact GTA San Andreas Cluster */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="w-[184px] rounded-xl border border-white/15 bg-[#0b101a]/88 px-2.5 py-2 text-right shadow-lg sm:w-[206px]">
            <div className="flex items-center justify-between gap-1.5">
              {/* SA Weapon Square Icon */}
              <button
                type="button"
                onClick={onCycleWeapon}
                title="Cycle Weapon (Q / Wheel)"
                className="pointer-events-auto flex h-10 min-w-[58px] cursor-pointer flex-col items-center justify-center rounded-lg border border-white/20 bg-[#141c2b] px-1.5 hover:border-[#22d3ee]"
              >
                <span className="max-w-[54px] truncate text-[10px] font-bold tracking-wide text-[#fbbf24] uppercase">
                  {activeWeapon?.shortName ?? 'Fist'}
                </span>
                <span className="font-mono-num text-[9px] text-[#cbd5e1]">
                  {activeWeapon?.isMelee
                    ? 'MELEE'
                    : hud.reloading
                      ? 'RELOAD'
                      : `${activeWeapon?.ammo ?? 0}/${activeWeapon?.reserveAmmo ?? 0}`}
                </span>
              </button>

              <div className="flex items-center gap-1.5">
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-[10px] font-semibold">
                    <span className="font-mono-num text-[#fbbf24]">
                      {hud.realIndiaSync ? `${hud.istTimeFormatted} IST` : hud.gameTimeFormatted}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSwitchProtagonist()}
                      title="Switch Character"
                      className="pointer-events-auto cursor-pointer text-[#22d3ee] uppercase hover:underline"
                    >
                      {hud.protagonist === 'jason' ? 'Jason' : 'Lucia'}
                    </button>
                  </div>
                  <div className="font-mono-num text-base font-extrabold leading-tight tracking-tight text-[#22c55e] sm:text-lg">
                    ${hud.cash.toLocaleString()}
                  </div>
                  {hud.realIndiaSync && hud.realWeatherInfo && (
                    <div className="truncate text-[9px] font-semibold text-[#6ee7b7]">
                      {hud.realWeatherInfo.tempC}°C · {hud.realWeatherInfo.condition}
                    </div>
                  )}
                </div>
                <ProtagonistPortrait
                  who={hud.protagonist}
                  outfit={hud.activeOutfit[hud.protagonist]}
                  hair={hud.activeHair[hud.protagonist]}
                  sunglasses={hud.sunglassesOn[hud.protagonist]}
                  mask={hud.maskOn[hud.protagonist]}
                  wanted={hud.wantedStars}
                />
              </div>
            </div>

            {hud.plantedC4Count > 0 && (
              <button
                type="button"
                onClick={onDetonateC4}
                className="pointer-events-auto mt-1 w-full cursor-pointer rounded border border-[#fda4af] bg-[#e11d48] py-0.5 text-[10px] font-bold tracking-wider text-white uppercase hover:bg-[#be123c]"
              >
                [R] Detonate C4 ×{hud.plantedC4Count}
              </button>
            )}

            {/* Slim GTA SA Vital Bars */}
            <div className="mt-1.5 space-y-1">
              <div className="flex items-center justify-end gap-1.5">
                <span className="font-mono-num text-[9px] font-bold text-rose-300">
                  HP {Math.round(hud.health)}
                </span>
                <div className="h-1.5 w-24 overflow-hidden rounded-sm bg-white/15">
                  <div
                    className="h-full bg-[#ef4444] transition-[width] duration-100"
                    style={{ width: `${Math.min(100, (hud.health / Math.max(100, hud.maxHealth)) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <span className="font-mono-num text-[9px] font-bold text-[#cbd5e1]">
                  ARM {Math.round(hud.armor)}
                </span>
                <div className="h-1.5 w-24 overflow-hidden rounded-sm bg-white/15">
                  <div
                    className="h-full bg-[#94a3b8] transition-[width] duration-100"
                    style={{ width: `${hud.armor}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-[9px] font-bold text-[#67e8f9]">STM</span>
                <div className="h-1.5 w-24 overflow-hidden rounded-sm bg-white/15">
                  <div
                    className="h-full bg-[#22d3ee] transition-[width] duration-100"
                    style={{ width: `${hud.stamina}%` }}
                  />
                </div>
              </div>
              {(hud.isSwimming || hud.isDiving || hud.oxygen < 99) && (
                <div className="flex items-center justify-end gap-1.5">
                  <span className="font-mono-num text-[9px] font-bold text-[#38bdf8]">
                    O2 {hud.oxygen}%
                  </span>
                  <div className="h-1.5 w-24 overflow-hidden rounded-sm bg-white/15">
                    <div
                      className={`h-full transition-[width] duration-100 ${
                        hud.oxygen < 25 ? 'bg-[#f43f5e]' : 'bg-[#38bdf8]'
                      }`}
                      style={{ width: `${hud.oxygen}%` }}
                    />
                  </div>
                </div>
              )}
              {hud.depthMeters > 0.25 && (
                <div className="flex items-center justify-end gap-1.5">
                  <span className="font-mono-num text-[9px] font-bold text-[#38bdf8]">
                    DEPTH -{hud.depthMeters.toFixed(1)}m
                  </span>
                </div>
              )}
            </div>

            {/* Signature Special Skill Trigger */}
            <button
              type="button"
              onClick={onActivateSpecial}
              title="Trigger Signature Skill (T)"
              className={`pointer-events-auto mt-1.5 flex w-full cursor-pointer items-center justify-between gap-1.5 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                hud.specialActive
                  ? 'border-[#fbbf24] bg-[#fbbf24]/25 text-[#fde68a]'
                  : hud.specialMeter >= 100
                    ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                    : 'border-white/10 bg-[#141c2b] text-[#94a3b8]'
              }`}
            >
              <span className="flex items-center gap-1">
                <Zap className="h-3 w-3 text-[#fbbf24]" />
                <span>{hud.protagonist === 'jason' ? 'WHEELMAN [T]' : 'DEADEYE [T]'}</span>
              </span>
              <span className="font-mono-num">
                {hud.specialActive ? 'ACTIVE' : `${Math.round(hud.specialMeter)}%`}
              </span>
            </button>

            {/* 6 Wanted Stars Directly Below Bars */}
            <div
              className="mt-1.5 flex items-center justify-end gap-1"
              aria-label={`Wanted level ${hud.wantedStars} of 6`}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <WantedStar key={n} active={n <= hud.wantedStars} />
              ))}
            </div>

            {(hud.wantedStars >= 6 || hud.policeChopperActive) && (
              <div className="mt-1 flex items-center justify-end gap-1">
                {hud.wantedStars >= 6 && (
                  <span className="rounded border border-[#f59e0b]/80 bg-[#0b101a] px-1 text-[8px] font-bold text-[#fde047] uppercase">
                    ARMY
                  </span>
                )}
                {hud.policeChopperActive && (
                  <span className="rounded border border-[#f43f5e]/70 bg-[#0b101a] px-1 text-[8px] font-bold text-[#fda4af] uppercase">
                    CHOPPER
                  </span>
                )}
              </div>
            )}
          </div>

          {touchMode && hud.mode === 'driving' && (
            <div className="rounded-lg border border-[#22d3ee]/35 bg-[#0b101a]/88 px-2.5 py-1 text-right">
              <div className="flex items-baseline justify-end gap-1.5">
                <span className="font-mono-num text-[10px] font-extrabold text-[#fbbf24]">
                  G{hud.vehicleGear}
                </span>
                <span className="font-mono-num text-sm font-bold text-[#f8fafc]">{hud.speedKmh}</span>
                <span className="text-[10px] font-semibold text-[#22d3ee]">KM/H</span>
              </div>
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full transition-[width] duration-75 ${
                    hud.vehicleRpm > 0.85 ? 'bg-[#f43f5e]' : 'bg-[#22d3ee]'
                  }`}
                  style={{ width: `${Math.round(hud.vehicleRpm * 100)}%` }}
                />
              </div>
              {hud.vehicleHp !== null && (
                <div className="mt-0.5 flex items-center justify-end gap-1.5">
                  <span className="text-[9px] font-semibold text-[#94a3b8] uppercase">Hull</span>
                  <div className="h-1 w-14 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-[width] duration-100 ${
                        hud.vehicleHp > 60
                          ? 'bg-[#10b981]'
                          : hud.vehicleHp >= 32
                            ? 'bg-[#f59e0b]'
                            : 'bg-[#ef4444]'
                      }`}
                      style={{ width: `${hud.vehicleHp}%` }}
                    />
                  </div>
                </div>
              )}
              <div className="mt-0.5 flex items-center justify-end gap-1.5">
                <span className="text-[9px] font-semibold text-[#22d3ee] uppercase">NOS</span>
                <div className="h-1 w-14 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-100 ${
                      hud.nitroActive ? 'bg-[#67e8f9]' : 'bg-[#0284c7]'
                    }`}
                    style={{ width: `${hud.nitroFuel}%` }}
                  />
                </div>
              </div>
              {hud.vehicleFuel !== null && (
                <div className="mt-0.5 flex items-center justify-end gap-1.5">
                  <span className="text-[9px] font-semibold text-[#fbbf24] uppercase">FUEL</span>
                  <div className="h-1 w-14 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-[width] duration-100 ${
                        hud.vehicleFuel < 20 ? 'bg-[#ef4444]' : 'bg-[#f59e0b]'
                      }`}
                      style={{ width: `${hud.vehicleFuel}%` }}
                    />
                  </div>
                </div>
              )}
              {(hud.vehiclePunctured ||
                (hud.vehicleHp !== null && hud.vehicleHp < 28) ||
                (hud.vehicleFuel !== null && hud.vehicleFuel < 18)) && (
                <div className="mt-0.5 text-[9px] font-bold tracking-wider text-[#fb7185] uppercase">
                  {hud.vehiclePunctured
                    ? 'FLAT TIRE'
                    : hud.vehicleHp !== null && hud.vehicleHp < 28
                      ? 'CRITICAL HP'
                      : 'LOW FUEL'}
                </div>
              )}
            </div>
          )}

          {hud.activeMission && (
            <div className="max-w-[165px] rounded-xl border border-[#22d3ee]/45 bg-[#0b101a]/90 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[270px] lg:px-3.5 lg:py-2.5">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-semibold text-[#22d3ee] lg:text-xs">
                <span className="truncate">
                  M.{hud.activeMission.chapterNum} · {hud.activeMission.chapterName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#fb7185]">{hud.activeMission.timeLeft}s</span>
              </div>
              <div className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#f8fafc]/90 lg:mt-1 lg:text-xs">
                {hud.activeMission.objective}
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] text-[#cbd5e1]/75 lg:mt-1 lg:text-[11px]">
                {hud.activeMission.archetype.toUpperCase()} · Step {hud.activeMission.step}/{hud.activeMission.totalSteps}
              </div>
            </div>
          )}

          {hud.activeWorldEvent && (
            <div className="max-w-[175px] rounded-xl border border-[#fbbf24]/55 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[265px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#fbbf24] lg:text-xs">
                <span className="truncate">{hud.activeWorldEvent.title}</span>
                <span className="font-mono-num text-[#fb7185]">
                  {Math.ceil(hud.activeWorldEvent.timeLeft)}s
                </span>
              </div>
              <div className="mt-0.5 line-clamp-2 text-[10px] text-[#e2e8f0]/90 lg:text-[11px]">
                {hud.activeWorldEvent.subtitle}
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] font-semibold text-[#34d399]">
                {hud.activeWorldEvent.progress}/{hud.activeWorldEvent.targetProgress} · +$
                {hud.activeWorldEvent.rewardCash.toLocaleString()}
              </div>
            </div>
          )}

          {hud.activeJob && (
            <div className="max-w-[165px] rounded-xl border border-[#fbbf24]/50 bg-[#0b101a]/90 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[250px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#fbbf24] lg:text-xs">
                <span className="truncate">{hud.activeJob.title}</span>
                <span className="font-mono-num text-[#fb7185]">{Math.ceil(hud.activeJob.timeLeft)}s</span>
              </div>
              <div className="mt-0.5 text-[10px] text-[#f8fafc]/90 lg:text-xs">
                {hud.activeJob.targetLabel}
              </div>
            </div>
          )}

          {hud.rampageActive && (
            <div className="max-w-[175px] rounded-xl border border-[#f43f5e]/75 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[260px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#fb7185] lg:text-xs">
                <span className="truncate">RAMPAGE · {hud.rampageActive.name}</span>
                <span className="font-mono-num text-[#facc15]">{hud.rampageActive.timeLeft}s</span>
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] font-bold text-[#f8fafc] lg:text-xs">
                Kills: {hud.rampageActive.kills}/{hud.rampageActive.targetKills} · $2,500
              </div>
            </div>
          )}

          {hud.activeRace && (
            <div className="max-w-[175px] rounded-xl border border-[#38bdf8]/60 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[260px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#38bdf8] lg:text-xs">
                <span className="truncate">{hud.activeRace.title}</span>
                <span className="font-mono-num text-[#facc15]">{Math.ceil(hud.activeRace.timeLeft)}s</span>
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] text-[#f8fafc]/90 lg:text-xs">
                Pos #{hud.activeRace.position}/{hud.activeRace.totalRacers} · CP {hud.activeRace.checkpoint + 1}/
                {hud.activeRace.totalCheckpoints} · $4,500
              </div>
            </div>
          )}

          {hud.activeBoatRace && (
            <div className="max-w-[175px] rounded-xl border border-[#22d3ee]/60 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[260px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#22d3ee] lg:text-xs">
                <span className="truncate">VICE BAY TIME TRIAL</span>
                <span className="font-mono-num text-[#facc15]">{Math.ceil(hud.activeBoatRace.timeLeft)}s</span>
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] text-[#f8fafc]/90 lg:text-xs">
                Buoy {hud.activeBoatRace.checkpoint + 1}/{hud.activeBoatRace.totalCheckpoints} · $
                {hud.activeBoatRace.prize.toLocaleString()}
              </div>
            </div>
          )}

          {hud.shootingRangeState && (
            <div className="max-w-[175px] rounded-xl border border-[#f43f5e]/60 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[260px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#f43f5e] lg:text-xs">
                <span className="truncate">AMMU-RANGE CHALLENGE</span>
                <span className="font-mono-num text-[#facc15]">{Math.ceil(hud.shootingRangeState.timeLeft)}s</span>
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] text-[#f8fafc]/90 lg:text-xs">
                Hits {hud.shootingRangeState.hits}/{hud.shootingRangeState.targetGoal} · $1,200 + 15% DMG
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM AREA */}
      <div className="flex flex-col gap-2">
        {touchMode ? (
          <MobileTouchControls
            mode={hud.mode}
            vehicleKind={hud.vehicleKind}
            isParachuting={hud.isParachuting}
            parachuteOpen={hud.parachuteOpen}
            isSwimming={hud.isSwimming}
            nearbyVehicleName={hud.nearbyVehicleName}
            nearbySpot={hud.nearbySpot}
            nearbyZiplineLabel={hud.nearbyZiplineLabel}
            workoutActive={hud.workoutActive}
            equippedWeapon={hud.equippedWeapon}
            weapons={hud.weapons}
            reloading={hud.reloading}
            inventory={hud.inventory}
            aimTargetHostile={hud.aimTargetHostile}
            isAiming={hud.isAiming}
            isCrouching={hud.isCrouching}
            partnerMode={hud.partnerMode}
            nitroFuel={hud.nitroFuel}
            nitroActive={hud.nitroActive}
            plantedC4Count={hud.plantedC4Count}
            onAnalogStick={onAnalogStick}
            onCameraLook={onCameraLook}
            onVirtualControl={onVirtualControl}
            onNitroControl={onNitroControl}
            onFlightControl={onFlightControl}
            onJump={onJump}
            onHonk={onHonk}
            onEnterExitVehicle={onEnterExitVehicle}
            onInteractSpot={onInteractSpot}
            onCycleWeapon={onCycleWeapon}
            onFire={onFire}
            onSetAiming={onSetAiming}
            onToggleCrouch={onToggleCrouch}
            onDodgeRoll={onDodgeRoll}
            onTogglePartnerMode={onTogglePartnerMode}
            onReload={onReload}
            onUseItem={onUseItem}
            onOpenPhone={() => setPhoneOpen(true)}
            onDetonateC4={onDetonateC4}
          />
        ) : (
          /* Desktop GTA San Andreas Bottom Layout: Bottom-Left Radar + Compact Bag, Collapsed Controls, Compact Bottom-Right */
          <div className="flex items-end justify-between gap-3">
            {/* Desktop Bottom-Left: Compact SA Minimap + Slim Bag Strip */}
            <div className="flex flex-col items-start gap-1.5">
              <Minimap
                playerX={hud.playerX}
                playerZ={hud.playerZ}
                playerHeading={hud.playerHeading}
                district={hud.district}
                blips={hud.blips}
                landmarks={hud.landmarks}
                customWaypoint={hud.customWaypoint}
                realWorldMode={hud.realWorldMode}
                realWorldRoads={hud.realWorldRoads}
                onOpenWorldMap={() => setMapOpen(true)}
              />
              <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-lg border border-white/12 bg-[#0b101a]/86 px-1.5 py-1 shadow-md">
                {hud.inventory.map((item) => {
                  const hotkeyMap: Record<InventoryItemId, string> = {
                    chai: 'Y',
                    lassi: 'U',
                    medkit: 'I',
                    vest: 'O',
                    disguise: 'K',
                  };
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.count <= 0}
                      onClick={() => onUseItem(item.id)}
                      title={`${item.name} (${item.effectLabel}) [${hotkeyMap[item.id]}]`}
                      className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${
                        item.count > 0
                          ? 'border-white/15 bg-[#141c2b] text-[#f8fafc] hover:border-[#22d3ee]'
                          : 'cursor-not-allowed border-white/5 bg-[#141c2b]/40 text-[#64748b]'
                      }`}
                    >
                      <span className="font-mono-num text-[#94a3b8]">{hotkeyMap[item.id]}</span>{' '}
                      <span className="font-mono-num font-bold text-[#fbbf24]">×{item.count}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onTogglePartnerMode}
                  title="Toggle Partner AI Mode (G)"
                  className="cursor-pointer rounded border border-[#34d399]/40 bg-[#141c2b] px-1.5 py-0.5 text-[10px] font-semibold text-[#6ee7b7] whitespace-nowrap"
                >
                  [G] {hud.partnerMode === 'follow' ? 'Follow' : 'Hold'}
                </button>
                <button
                  type="button"
                  onClick={onToggleCrouch}
                  className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                    hud.isCrouching
                      ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                      : 'border-white/12 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  [X]
                </button>
                <button
                  type="button"
                  onClick={onDodgeRoll}
                  title="Dodge Roll (V)"
                  className="cursor-pointer rounded border border-white/12 bg-[#141c2b] px-1.5 py-0.5 text-[10px] font-semibold text-[#fde68a] whitespace-nowrap"
                >
                  [V]
                </button>
                <button
                  type="button"
                  onClick={onToggleDualWield}
                  title="Toggle Dual-Wield Akimbo (Z)"
                  className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                    hud.dualWield
                      ? 'border-[#f43f5e] bg-[#f43f5e]/25 text-[#fecdd3]'
                      : 'border-white/12 bg-[#141c2b] text-[#e2e8f0]'
                  }`}
                >
                  [Z] Dual
                </button>
                {hud.mode === 'driving' && (
                  <>
                    <button
                      type="button"
                      onClick={onTriggerHydraulics}
                      title="Bounce Car Hydraulics (L)"
                      className="cursor-pointer rounded border border-[#22d3ee]/40 bg-[#141c2b] px-1.5 py-0.5 text-[10px] font-semibold text-[#67e8f9] whitespace-nowrap"
                    >
                      [L] Bounce
                    </button>
                    <button
                      type="button"
                      onClick={onToggleVipSiren}
                      title="Toggle VIP Lal Batti Siren & Traffic Clear (V)"
                      className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                        hud.vipSirenOn
                          ? 'animate-pulse border-[#ef4444] bg-[#ef4444]/25 text-[#fca5a5]'
                          : 'border-white/15 bg-[#141c2b] text-[#fde68a]'
                      }`}
                    >
                      [V] Lal Batti {hud.vipSirenOn ? 'ON' : ''}
                    </button>
                  </>
                )}
                {hud.sharpshooterActive && (
                  <span className="rounded bg-[#facc15]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#fde047]">
                    +15% DMG
                  </span>
                )}
              </div>
            </div>

            <div className="pointer-events-auto flex flex-col items-center">
              <div className={`mb-1 flex flex-wrap items-center justify-center gap-1.5 ${hud.hudMinimal ? 'hidden' : ''}`}>
                <button
                  type="button"
                  onClick={() => onToggleWeaponWheel(!hud.weaponWheelOpen)}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${
                    hud.weaponWheelOpen
                      ? 'border-[#f43f5e] bg-[#f43f5e] text-white'
                      : 'border-[#f43f5e]/40 bg-[#0b101a]/88 text-[#fda4af] hover:border-[#f43f5e]'
                  }`}
                >
                  <Crosshair className="h-3 w-3" />
                  <span>Wheel [Q]</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapOpen(true)}
                  className="cursor-pointer rounded-lg border border-[#facc15]/40 bg-[#0b101a]/88 px-2.5 py-1 text-[10px] font-semibold text-[#facc15] hover:border-[#facc15]"
                >
                  Map [M]
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneOpen(true)}
                  className="cursor-pointer rounded-lg border border-[#22d3ee]/40 bg-[#0b101a]/88 px-2.5 py-1 text-[10px] font-semibold text-[#22d3ee] hover:border-[#22d3ee]"
                >
                  Phone [P]
                </button>
                <button
                  type="button"
                  onClick={onOpenPhotoMode}
                  title="Photo Drone (Shift+P)"
                  className="cursor-pointer rounded-lg border border-white/15 bg-[#0b101a]/88 px-2.5 py-1 text-[10px] font-semibold text-[#e2e8f0] hover:border-[#22d3ee]"
                >
                  Photo
                </button>
                <button
                  type="button"
                  onClick={onOpenStats}
                  title="Career Stats & Trophies"
                  className="cursor-pointer rounded-lg border border-white/15 bg-[#0b101a]/88 px-2.5 py-1 text-[10px] font-semibold text-[#fde68a] hover:border-[#fbbf24]"
                >
                  Stats
                </button>
                <button
                  type="button"
                  onClick={onToggleK9}
                  title="Deploy / Recall K9 Companion Rex (Shift+B)"
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${
                    hud.k9Active
                      ? 'border-[#34d399] bg-[#10b981]/20 text-[#6ee7b7]'
                      : 'border-white/15 bg-[#0b101a]/88 text-[#cbd5e1]'
                  }`}
                >
                  K9 {hud.k9Active ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={onToggleFestivalMode}
                  title="Toggle Diwali Sky Lanterns across Vice City"
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${
                    hud.festivalMode
                      ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-[#fde68a]'
                      : 'border-white/15 bg-[#0b101a]/88 text-[#cbd5e1]'
                  }`}
                >
                  Diwali {hud.festivalMode ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={onToggleAutoDrs}
                  title="Toggle Dynamic Resolution 60 FPS Lock"
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${
                    hud.autoDrs
                      ? 'border-[#10b981] bg-[#10b981]/20 text-[#6ee7b7]'
                      : 'border-white/15 bg-[#0b101a]/88 text-[#cbd5e1]'
                  }`}
                >
                  Auto-DRS {hud.autoDrs ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={onToggleHudMinimal}
                  title="Minimal Clean HUD (Shift+H)"
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-[#0b101a]/88 px-2 py-1 text-[10px] font-medium text-[#cbd5e1] hover:text-white"
                >
                  <EyeOff className="h-3 w-3" />
                  <span>Clean</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDockOpen((v) => !v)}
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/20 bg-[#0b101a]/90 px-2.5 py-1 text-[10px] font-medium text-[#e2e8f0] hover:text-white"
                >
                  {dockOpen ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronUp className="h-3 w-3" />
                  )}
                  <span>{dockOpen ? 'Hide Controls' : 'Controls'}</span>
                </button>
              </div>

              {dockOpen && (
                <div className="flex flex-col items-center gap-1.5 rounded-xl border border-[#f43f5e]/35 bg-[#0b101a]/90 px-3 py-2 shadow-xl">
                  {/* Weapon Slots Row (12 Weapons + Attachments) */}
                  <div className="flex max-w-[740px] flex-wrap items-center justify-center gap-1">
                    {hud.weapons.map((w, idx) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onSelectWeapon(w.id)}
                        className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          hud.equippedWeapon === w.id
                            ? 'border-[#f43f5e] bg-[#f43f5e] text-white'
                            : w.unlocked
                              ? 'border-white/15 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]'
                              : 'border-white/5 bg-[#141c2b]/45 text-[#64748b]'
                        }`}
                      >
                        <span className="font-mono-num text-[10px] opacity-75">
                          {idx === 9 ? '0' : idx === 10 ? '-' : idx === 11 ? '=' : idx + 1}
                        </span>
                        <span>{w.shortName}</span>
                        {!w.isMelee && w.unlocked && (
                          <span className="font-mono-num text-[10px] opacity-90">
                            {w.ammo}/{w.reserveAmmo}
                          </span>
                        )}
                      </button>
                    ))}
                    {activeWeapon && !activeWeapon.isMelee && (
                      <button
                        type="button"
                        onClick={onReload}
                        title="Reload (R)"
                        className="flex cursor-pointer items-center gap-1 rounded-lg border border-[#22d3ee]/40 bg-[#141c2b] px-2 py-1 text-[11px] font-medium text-[#22d3ee] whitespace-nowrap hover:bg-[#1e293b]"
                      >
                        <RotateCw className="h-3 w-3" />
                        <span>{hud.reloading ? 'Reloading' : 'R'}</span>
                      </button>
                    )}
                    {(hud.weaponMods.suppressor ||
                      hud.weaponMods.extMag ||
                      hud.weaponMods.redDot ||
                      hud.weaponMods.goldFinish) && (
                      <div className="flex items-center gap-1 pl-1">
                        {hud.weaponMods.suppressor && (
                          <span className="rounded bg-[#22d3ee]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#67e8f9]">
                            SUP
                          </span>
                        )}
                        {hud.weaponMods.extMag && (
                          <span className="rounded bg-[#10b981]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#6ee7b7]">
                            EXT
                          </span>
                        )}
                        {hud.weaponMods.redDot && (
                          <span className="rounded bg-[#f43f5e]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#fda4af]">
                            RDS
                          </span>
                        )}
                        {hud.weaponMods.goldFinish && (
                          <span className="rounded bg-[#fbbf24]/25 px-1.5 py-0.5 text-[9px] font-bold text-[#fde68a]">
                            GOLD
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Main Controls Row */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSwitchProtagonist()}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/40 bg-[#141c2b] px-2.5 py-1.5 text-xs font-semibold text-[#f8fafc] whitespace-nowrap hover:border-[#22d3ee]"
                    >
                      <Users className="h-3.5 w-3.5 text-[#22d3ee]" />
                      <span>{characterLabel}</span>
                    </button>

                    <div className="flex items-center gap-1 rounded-lg bg-[#141c2b] p-0.5">
                      <button
                        type="button"
                        onClick={() => onSetDayCycleAuto(!hud.dayCycleAuto)}
                        title="Toggle automatic 24h day-night cycle"
                        className={`flex cursor-pointer items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold whitespace-nowrap ${
                          hud.dayCycleAuto
                            ? 'bg-[#10b981] text-[#052e16]'
                            : 'text-[#94a3b8] hover:text-white'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Auto</span>
                      </button>
                      {(
                        [
                          { id: 'dawn', label: 'Dawn', icon: Sunrise },
                          { id: 'day', label: 'Day', icon: Sun },
                          { id: 'golden', label: 'Sunset', icon: Sunset },
                          { id: 'night', label: 'Night', icon: Moon },
                        ] as const
                      ).map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSetTimeOfDay(id)}
                          className={`flex cursor-pointer items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            hud.timeOfDay === id
                              ? 'bg-[#f43f5e] text-white'
                              : 'text-[#e2e8f0]/80 hover:text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={onCycleWeather}
                      title="Cycle Weather (Clear / Rain / Storm)"
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#38bdf8]/40 bg-[#141c2b] px-2.5 py-1.5 text-xs font-medium text-[#f8fafc] whitespace-nowrap hover:border-[#22d3ee]"
                    >
                      <WeatherIcon className="h-3.5 w-3.5 text-[#38bdf8]" />
                      <span>{weatherLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onCycleRadio}
                      title="Cycle Vice FM Car Radio (B)"
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        hud.radioStation !== 'off'
                          ? 'border-[#f43f5e]/60 bg-[#f43f5e]/15 text-[#fda4af]'
                          : 'border-white/10 bg-[#141c2b] text-[#e2e8f0]/80 hover:border-[#f43f5e]/40'
                      }`}
                    >
                      <Radio className="h-3.5 w-3.5 text-[#f43f5e]" />
                      <span>{radioLabel} (B)</span>
                    </button>

                    <button
                      type="button"
                      onClick={onCycleCamera}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#141c2b] px-2.5 py-1.5 text-xs font-medium text-[#f8fafc] whitespace-nowrap hover:border-[#22d3ee]/40"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#22d3ee]" />
                      <span className="capitalize">{hud.cameraMode}</span>
                    </button>

                    <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#141c2b] px-2 py-1">
                      <Compass className="h-3.5 w-3.5 text-[#f43f5e]" />
                      <select
                        aria-label="Start mission"
                        value={hud.activeMission?.id ?? ''}
                        onChange={(e) => {
                          if (e.target.value) onSelectChapter(e.target.value);
                        }}
                        className="cursor-pointer bg-transparent text-xs font-medium text-[#f8fafc] focus:outline-none"
                      >
                        <option value="" className="bg-[#0b101a]">
                          Select Mission...
                        </option>
                        {CHAPTER_MISSIONS.map((c) => {
                          const medal = hud.missionMedals[c.chapterNum];
                          const badge = medal ? ` [${medal.toUpperCase()}]` : '';
                          return (
                            <option key={c.id} value={c.id} className="bg-[#0b101a]">
                              M{c.chapterNum}: {c.chapterName} (+${c.rewardCash.toLocaleString()}){badge}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMapOpen(true)}
                      title="Open Leonida World Atlas (M)"
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#facc15]/50 bg-[#141c2b] px-2.5 py-1.5 text-xs font-semibold text-[#facc15] whitespace-nowrap hover:bg-[#1e293b]"
                    >
                      <MapIcon className="h-3.5 w-3.5" />
                      <span>Map (M)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPhoneOpen(true)}
                      title="Open Smartphone (P)"
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/50 bg-[#141c2b] px-2.5 py-1.5 text-xs font-semibold text-[#22d3ee] whitespace-nowrap hover:bg-[#1e293b]"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>Phone (P)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTouchMode((v) => !v)}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#141c2b] px-2.5 py-1.5 text-xs font-medium text-[#e2e8f0]/80 whitespace-nowrap hover:border-[#22d3ee]/40"
                    >
                      <Gamepad2 className="h-3.5 w-3.5" />
                      <span>Touch</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleMute}
                      aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                      className="cursor-pointer rounded-lg border border-white/10 bg-[#141c2b] p-1.5 text-[#f8fafc] hover:border-[#22d3ee]/40"
                    >
                      {hud.muted ? (
                        <VolumeX className="h-4 w-4 text-rose-400" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-[#22d3ee]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onPause}
                      aria-label="Pause game"
                      className="cursor-pointer rounded-lg border border-white/10 bg-[#141c2b] p-1.5 text-[#f8fafc] hover:border-[#22d3ee]/40"
                    >
                      <Pause className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Speedometer, Store/Gym & Vehicle Prompt */}
            <div className="flex flex-col items-end gap-2">
              {hud.nearbySpot && !hud.workoutActive && (
                <button
                  type="button"
                  onClick={onInteractSpot}
                  className="pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#f97316]/70 bg-[#0b101a]/92 px-3 py-1.5 text-xs font-semibold text-[#fed7aa] shadow-md hover:border-[#fb923c]"
                >
                  <SpotIcon className="h-3.5 w-3.5 text-[#f97316]" />
                  <span>Press E · {hud.nearbySpot.actionLabel}</span>
                </button>
              )}

              {!hud.nearbySpot && hud.nearbyZiplineLabel && !hud.workoutActive && (
                <button
                  type="button"
                  onClick={onInteractSpot}
                  className="pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/75 bg-[#0b101a]/92 px-3 py-1.5 text-xs font-semibold text-[#cffafe] shadow-md hover:border-[#67e8f9]"
                >
                  <Compass className="h-3.5 w-3.5 text-[#22d3ee]" />
                  <span>Press E · {hud.nearbyZiplineLabel}</span>
                </button>
              )}

              {(hud.nearbyVehicleName || hud.mode === 'driving') && !hud.workoutActive && (
                <button
                  type="button"
                  onClick={onEnterExitVehicle}
                  className="pointer-events-auto cursor-pointer rounded-lg border border-[#f43f5e]/50 bg-[#0b101a]/90 px-3 py-1.5 text-xs font-medium text-[#f8fafc] shadow-md hover:border-[#f43f5e]"
                >
                  {hud.mode === 'driving'
                    ? 'Press F to Exit Ride'
                    : `Press F to Drive ${hud.nearbyVehicleName}`}
                </button>
              )}

              {hud.driftCombo > 40 && hud.mode === 'driving' && (
                <div className="rounded-lg border border-[#22d3ee]/45 bg-[#0b101a]/90 px-3 py-1 font-mono-num text-xs font-bold text-[#67e8f9]">
                  DRIFT +{hud.driftCombo}
                </div>
              )}

              <div className="min-w-[144px] rounded-xl border border-[#f43f5e]/35 bg-[#0b101a]/88 px-3.5 py-2.5 text-right shadow-lg">
                {hud.mode === 'driving' ? (
                  <>
                    <div className="flex items-baseline justify-end gap-2">
                      <span className="font-mono-num text-xs font-extrabold text-[#fbbf24]">
                        GEAR {hud.vehicleGear}
                      </span>
                      <div className="font-mono-num text-2xl font-bold leading-none text-[#f8fafc]">
                        {hud.speedKmh} <span className="text-xs font-medium text-[#22d3ee]">KM/H</span>
                      </div>
                    </div>
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-[width] duration-75 ${
                          hud.vehicleRpm > 0.85 ? 'bg-[#f43f5e]' : 'bg-[#22d3ee]'
                        }`}
                        style={{ width: `${Math.round(hud.vehicleRpm * 100)}%` }}
                      />
                    </div>
                    <div className="mt-1 truncate text-[11px] font-medium text-[#cbd5e1]/85">
                      {hud.vehicleName}
                    </div>
                    <button
                      type="button"
                      onClick={onCycleRadio}
                      className="pointer-events-auto mt-1 inline-flex cursor-pointer items-center gap-1 rounded border border-[#f43f5e]/45 bg-[#141c2b] px-1.5 py-0.5 text-[10px] font-semibold text-[#fda4af] hover:border-[#f43f5e]"
                    >
                      <Radio className="h-3 w-3" />
                      <span>{radioLabel}</span>
                    </button>
                    {hud.vehicleHp !== null && (
                      <div className="mt-1.5 flex items-center justify-end gap-1.5">
                        <span className="font-mono-num text-[10px] font-semibold text-[#94a3b8]">
                          HULL {hud.vehicleHp}%
                        </span>
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full transition-[width] duration-100 ${
                              hud.vehicleHp > 60
                                ? 'bg-[#10b981]'
                                : hud.vehicleHp >= 32
                                  ? 'bg-[#f59e0b]'
                                  : 'bg-[#ef4444]'
                            }`}
                            style={{ width: `${hud.vehicleHp}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <div className="mt-1 flex items-center justify-end gap-1.5">
                      <span className="font-mono-num text-[10px] font-semibold text-[#22d3ee]">
                        NOS [N] {Math.round(hud.nitroFuel)}%
                      </span>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-[width] duration-100 ${
                            hud.nitroActive ? 'bg-[#67e8f9]' : 'bg-[#0284c7]'
                          }`}
                          style={{ width: `${hud.nitroFuel}%` }}
                        />
                      </div>
                    </div>
                    {hud.vehicleFuel !== null && (
                      <div className="mt-1 flex items-center justify-end gap-1.5">
                        <span
                          className={`font-mono-num text-[10px] font-semibold ${
                            hud.vehicleFuel < 20 ? 'text-[#fb7185]' : 'text-[#fbbf24]'
                          }`}
                        >
                          FUEL {Math.round(hud.vehicleFuel)}%
                        </span>
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full transition-[width] duration-100 ${
                              hud.vehicleFuel < 20 ? 'bg-[#ef4444]' : 'bg-[#f59e0b]'
                            }`}
                            style={{ width: `${hud.vehicleFuel}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {hud.vehiclePunctured && (
                      <div className="mt-1 text-[10px] font-bold tracking-wider text-[#fb7185] uppercase">
                        TIRES PUNCTURED · Speed Halved
                      </div>
                    )}
                    {hud.vehicleHp !== null && hud.vehicleHp < 28 && (
                      <div className="mt-0.5 text-[10px] font-bold tracking-wider text-[#ef4444] uppercase">
                        CRITICAL HULL · REPAIR SOON
                      </div>
                    )}
                    {hud.vehicleFuel !== null && hud.vehicleFuel < 18 && (
                      <div className="mt-0.5 text-[10px] font-bold tracking-wider text-[#fbbf24] uppercase">
                        LOW FUEL · VISIT RON PUMP
                      </div>
                    )}
                    {hud.vehicleKind === 'helicopter' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#22d3ee]">
                        Space Climb · Shift Descend · F Skydive
                      </div>
                    )}
                    {hud.vehicleKind === 'seaplane' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#22d3ee]">
                        Space Climb · Shift Dive · F Skydive
                      </div>
                    )}
                    {hud.vehicleKind === 'fighter_jet' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#22d3ee]">
                        Space Climb · Shift Dive · LMB Missiles · F Skydive
                      </div>
                    )}
                    {hud.vehicleKind === 'submarine' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#38bdf8]">
                        Space Rise · Shift Dive · Depth -{hud.depthMeters.toFixed(1)}m
                      </div>
                    )}
                    {hud.vehicleKind === 'monster_truck' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#fb923c]">
                        4×4 Monster · Crushes Traffic on Impact
                      </div>
                    )}
                    {hud.vehicleKind === 'mafia_suv' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#94a3b8]">
                        Armored Mafia SUV · 68% Plating
                      </div>
                    )}
                    {hud.vehicleKind === 'superbike' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#fde047]">
                        Superbike · High-Speed Wheelie
                      </div>
                    )}
                    {hud.vehicleKind === 'rhino' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#facc15]">
                        LMB Fire 120mm Cannon · Crush Traffic
                      </div>
                    )}
                    {hud.vehicleKind === 'firetruck' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#38bdf8]">
                        LMB Water Cannon · Douse Street Fires
                      </div>
                    )}
                    {hud.vehicleKind === 'ambulance' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#34d399]">
                        Phone -&gt; Paramedic Job (+Max HP)
                      </div>
                    )}
                    {hud.vehicleKind === 'airboat' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#5eead4]">
                        Swamp &amp; Bay Airboat · Rear Prop Fan
                      </div>
                    )}
                    {hud.vehicleKind !== 'rhino' &&
                      hud.vehicleKind !== 'firetruck' &&
                      hud.vehicleKind !== 'fighter_jet' &&
                      (hud.equippedWeapon === 'pistol' ||
                        hud.equippedWeapon === 'katta' ||
                        hud.equippedWeapon === 'taser' ||
                        hud.equippedWeapon === 'smg' ||
                        hud.equippedWeapon === 'grenade' ||
                        hud.equippedWeapon === 'sticky_c4' ||
                        hud.equippedWeapon === 'molotov') && (
                        <div className="mt-0.5 text-[10px] font-semibold text-[#fda4af]">
                          LMB Drive-By: {activeWeapon?.shortName}
                        </div>
                      )}
                  </>
                ) : hud.isRidingMetro ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#22d3ee]">
                      VICE ELEVATED METRO
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/75">
                      E / F to Hop Off at Nearest Station
                    </div>
                  </>
                ) : hud.isRidingFerris ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#f43f5e]">
                      FERRIS WHEEL
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/75">
                      E / F to Step Off · Vice Bay Skyline
                    </div>
                  </>
                ) : hud.isParachuting ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#22d3ee]">
                      {hud.parachuteOpen ? 'PARACHUTE OPEN' : 'SKYDIVING'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/75">
                      {hud.parachuteOpen
                        ? 'WASD Steer Canopy · Safe Touchdown'
                        : 'Auto-Chute Armed · SPACE to Open Now'}
                    </div>
                  </>
                ) : hud.isZiplining ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#22d3ee]">
                      SKYLINE ZIP-LINE
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/75">
                      80 KM/H Cable Crossing · Vice Skyline
                    </div>
                  </>
                ) : hud.isSwimming ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#22d3ee]">
                      {hud.isDiving ? 'SCUBA DIVING' : 'SWIMMING'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/75">
                      X/Ctrl Dive · Space Rise · Shift Fast · F Boat
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#f8fafc]">
                      {activeWeapon?.name ?? 'ON FOOT'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/75">
                      LMB Fire · Q/Wheel Switch · RMB {hud.equippedWeapon === 'sniper' ? 'Scope' : 'Aim'}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {phoneOpen && (
        <PhoneModal
          hud={hud}
          onClose={() => setPhoneOpen(false)}
          onSwitchProtagonist={onSwitchProtagonist}
          onCallContact={onCallPhoneContact}
          onStartSideJob={onStartSideJob}
          onBuyProperty={onBuyProperty}
          onCollectEmpireCash={onCollectEmpireCash}
          onExecuteCheat={onExecuteCheat}
          onOpenCasino={onOpenCasino}
          onSetOutfit={onSetOutfit}
          onSetHairStyle={onSetHairStyle}
          onToggleSunglasses={onToggleSunglasses}
          onToggleHeistMask={onToggleHeistMask}
          onUploadGlb={onUploadGlb}
          onClearGlb={onClearGlb}
          onPostSocialReel={onPostSocialReel}
          onToggleK9={onToggleK9}
          onTriggerEmote={onTriggerEmote}
          onActivateSpecial={onActivateSpecial}
          onOpenPhotoMode={onOpenPhotoMode}
          onOpenStats={onOpenStats}
        />
      )}

      {hud.activeModal && (
        <LifestyleModal
          hud={hud}
          onClose={onCloseLifestyleModal}
          onSleep={onSleepAtSafehouse}
          onSetOutfit={onSetOutfit}
          onSetHairStyle={onSetHairStyle}
          onToggleSunglasses={onToggleSunglasses}
          onToggleHeistMask={onToggleHeistMask}
          onApplyVehicleMod={onApplyVehicleMod}
          onSpawnGarageVehicle={onSpawnGarageVehicle}
          onSpawnSunshineVehicle={onSpawnSunshineVehicle}
          onDeliverImportExport={onDeliverImportExport}
          onStartBankHeist={onStartBankHeist}
          onBuyWeaponOrAmmo={onBuyWeaponOrAmmo}
          onBuyWeaponAttachment={onBuyWeaponAttachment}
          onBuyGearPack={onBuyGearPack}
          onCasinoOutcome={onCasinoOutcome}
        />
      )}
      {mapOpen && (
        <WorldMapModal
          hud={hud}
          onClose={() => setMapOpen(false)}
          onSetWaypoint={(x, z) => onSetWaypoint(x, z)}
          onClearWaypoint={onClearWaypoint}
          onFastTravel={onFastTravel}
          onTravelToIndiaState={onTravelToIndiaState}
          onSyncRealIndianPlace={onSyncRealIndianPlace}
          onToggleRealIndiaSync={onToggleRealIndiaSync}
          onEnterRealWorldLocation={onEnterRealWorldLocation}
          onExitRealWorldMode={onExitRealWorldMode}
        />
      )}
    </div>
  );
};
